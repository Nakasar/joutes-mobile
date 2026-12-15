import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  deleteDailySubscription,
  saveDailySubscription,
  type DailySubscription,
  type DailySubscriptionChannels,
} from "../api/dailyQuiz";
import { ApiError } from "../api/client";
import { BellIcon } from "./icons";

const DEFAULT_HOUR = 9;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

/**
 * L'abonnement au quiz du jour d'un jeu : notification de l'app et/ou message
 * privé Discord, à l'heure choisie (heure de Paris). Désactiver les deux canaux
 * revient à se désabonner.
 */
export function DailySubscribeCard({
  gameId,
  gameName,
  subscription,
  onChange,
  compact = false,
}: {
  gameId: string;
  gameName?: string;
  subscription: Pick<DailySubscription, "channels" | "hour"> | null;
  onChange: (next: Pick<DailySubscription, "channels" | "hour"> | null) => void;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(channels: DailySubscriptionChannels, hour: number) {
    setSaving(true);
    setError(null);
    try {
      if (!channels.push && !channels.discord) {
        await deleteDailySubscription(gameId);
        onChange(null);
      } else {
        const { subscription: saved } = await saveDailySubscription({ gameId, channels, hour });
        onChange({ channels: saved.channels, hour: saved.hour });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("dailyQuiz.error"));
    } finally {
      setSaving(false);
    }
  }

  if (!subscription) {
    return (
      <div className={`daily-subscribe${compact ? " daily-subscribe--compact" : ""}`}>
        <div className="daily-subscribe__text">
          <p className="daily-subscribe__title">{t("dailyQuiz.subscription.title")}</p>
          <p className="muted">{t("dailyQuiz.subscription.pitch", { hour: DEFAULT_HOUR })}</p>
        </div>
        <button
          type="button"
          className="btn btn--grad"
          disabled={saving}
          onClick={() => void save({ push: true, discord: false }, DEFAULT_HOUR)}
        >
          <BellIcon size={16} /> {t("dailyQuiz.subscription.subscribe")}
        </button>
        {error && <p className="form-error">{error}</p>}
      </div>
    );
  }

  const { channels, hour } = subscription;
  return (
    <div className={`daily-subscribe daily-subscribe--on${compact ? " daily-subscribe--compact" : ""}`}>
      {gameName && <p className="daily-subscribe__title">{gameName}</p>}
      {!gameName && <p className="daily-subscribe__title">{t("dailyQuiz.subscription.subscribed")}</p>}
      <label className="toggle-row">
        <span className="toggle-row__label">{t("dailyQuiz.subscription.push")}</span>
        <input
          type="checkbox"
          role="switch"
          className="switch"
          checked={channels.push}
          disabled={saving}
          onChange={() => void save({ ...channels, push: !channels.push }, hour)}
        />
      </label>
      <label className="toggle-row">
        <span className="toggle-row__label">
          {t("dailyQuiz.subscription.discord")}
          <span className="muted">{t("dailyQuiz.subscription.discordHint")}</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          className="switch"
          checked={channels.discord}
          disabled={saving}
          onChange={() => void save({ ...channels, discord: !channels.discord }, hour)}
        />
      </label>
      <label className="field daily-subscribe__hour">
        <span className="field__label">{t("dailyQuiz.subscription.hour")}</span>
        <select value={hour} disabled={saving} onChange={(e) => void save(channels, Number(e.currentTarget.value))}>
          {HOURS.map((value) => (
            <option key={value} value={value}>
              {t("dailyQuiz.subscription.hourValue", { hour: value })}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="btn btn--ghost daily-subscribe__off"
        disabled={saving}
        onClick={() => void save({ push: false, discord: false }, hour)}
      >
        {t("dailyQuiz.subscription.unsubscribe")}
      </button>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
