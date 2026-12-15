import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listDailySubscriptions, type DailySubscriptionItem } from "../api/dailyQuiz";
import { BackHeader } from "../components/BackHeader";
import { DailySubscribeCard } from "../components/DailySubscribeCard";
import { FlameIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";

/**
 * Réglages › Quiz et mini-jeux : les rendez-vous auxquels le joueur est abonné
 * (le quiz de règles du jour de chaque jeu), leurs canaux et leur heure.
 * On s'abonne depuis la page du quiz d'un jeu.
 */
export function SettingsDailyQuizScreen() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useApi(() => listDailySubscriptions(), []);
  const [items, setItems] = useState<DailySubscriptionItem[]>([]);

  useEffect(() => setItems(data?.items ?? []), [data]);

  return (
    <div className="screen settings-screen">
      <BackHeader title={t("dailyQuiz.settings.title")} />
      <p className="muted daily-settings__intro">{t("dailyQuiz.settings.intro")}</p>

      <StatusView
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data && items.length === 0 ? t("dailyQuiz.settings.empty") : undefined}
      />

      {items.map((item) => (
        <div key={item.gameId} className="daily-settings__item">
          <DailySubscribeCard
            compact
            gameId={item.gameId}
            gameName={item.game?.name ?? t("dailyQuiz.title")}
            subscription={item}
            onChange={(next) =>
              setItems((current) =>
                next
                  ? current.map((entry) => (entry.gameId === item.gameId ? { ...entry, ...next } : entry))
                  : current.filter((entry) => entry.gameId !== item.gameId),
              )
            }
          />
          <div className="daily-settings__meta">
            {item.streak && item.streak.current > 0 && (
              <span className="daily-streak__main">
                <FlameIcon size={14} /> {t("dailyQuiz.streak", { count: item.streak.current })}
              </span>
            )}
            {item.game && (
              <Link to={`/games/${item.game.slug}/daily-quiz`} className="daily-settings__link">
                {t("dailyQuiz.todayLink")}
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
