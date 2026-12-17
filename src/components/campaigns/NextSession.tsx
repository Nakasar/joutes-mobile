import { useState } from "react";
import { useTranslation } from "react-i18next";
import { clearNextSession, setNextSession, type Campaign } from "../../api/campaigns";
import { currentLocale } from "../../i18n";
import { instantToParis, plusHours, SESSION_ZONE, sessionSpan } from "../../lib/campaign-session";
import { CalendarIcon } from "../icons";

const DURATIONS = [3, 4, 5] as const;

function fmt(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(iso).toLocaleString(currentLocale(), { timeZone: SESSION_ZONE, ...options });
}

/**
 * Le bloc « Prochaine séance » au-dessus des onglets d'une campagne. Le MJ (ou
 * un administrateur du groupe) la fixe, la déplace ou l'efface ; passée la
 * fin, il lui est proposé de clore la séance. Les joueurs ne voient la date
 * que tant qu'elle n'est pas finie.
 */
export function NextSessionBlock({
  campaign,
  canManage,
  isGm,
  onPlan,
  onCloseSession,
}: {
  campaign: Campaign;
  canManage: boolean;
  isGm: boolean;
  onPlan: () => void;
  onCloseSession?: () => void;
}) {
  const { t } = useTranslation();
  const next = campaign.nextSession;
  if (campaign.status !== "active") return null;
  const now = Date.now();
  if (next && Date.parse(next.endsAt) > now) {
    const start = instantToParis(next.startsAt);
    const end = instantToParis(next.endsAt);
    const today = instantToParis(now);
    const days = Math.round((Date.parse(`${start.date}T00:00:00Z`) - Date.parse(`${today.date}T00:00:00Z`)) / 86_400_000);
    return (
      <section className="next-session">
        <p className="next-session__title">{t("campaigns.nextSession.title")}</p>
        <div className="next-session__when">
          <span className="next-session__date">
            <b>{fmt(next.startsAt, { day: "numeric" })}</b>
            <span>{fmt(next.startsAt, { month: "short" }).replace(".", "")}</span>
          </span>
          <span>
            <b className="next-session__range">
              {t("campaigns.nextSession.range", {
                start: fmt(next.startsAt, { weekday: "long", hour: "2-digit", minute: "2-digit" }),
                end: start.date === end.date ? end.time : fmt(next.endsAt, { weekday: "long", hour: "2-digit", minute: "2-digit" }),
              })}
            </b>
            <span className="muted next-session__meta">
              {[next.place, t("campaigns.nextSession.sessionNumber", { session: campaign.sessionCount + 1 }), days <= 0 ? t("campaigns.nextSession.today") : t("campaigns.nextSession.inDays", { count: days })]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </span>
        </div>
        {canManage && (
          <button type="button" className="btn btn--block" onClick={onPlan}>
            {t("campaigns.nextSession.edit")}
          </button>
        )}
      </section>
    );
  }
  if (next && canManage) {
    return (
      <section className="next-session next-session--over">
        <p>
          <b>{t("campaigns.nextSession.overTitle")}</b> <span className="muted">{t("campaigns.nextSession.overHelp")}</span>
        </p>
        <div className="chip-set">
          {isGm && onCloseSession && (
            <button type="button" className="chip chip--accent" onClick={onCloseSession}>
              {t("campaigns.nextSession.closeSession")}
            </button>
          )}
          <button type="button" className="chip" onClick={onPlan}>
            {t("campaigns.nextSession.postpone")}
          </button>
        </div>
      </section>
    );
  }
  if (!next && canManage) {
    return (
      <section className="next-session next-session--empty">
        <CalendarIcon size={18} />
        <p>
          <b>{t("campaigns.nextSession.emptyTitle")}</b> <span className="muted">{t("campaigns.nextSession.emptyHelp")}</span>
        </p>
        <button type="button" className="chip chip--accent" onClick={onPlan}>
          {t("campaigns.nextSession.plan")}
        </button>
      </section>
    );
  }
  return null;
}

function initialForm(campaign: Campaign) {
  const next = campaign.nextSession;
  if (next) {
    const start = instantToParis(next.startsAt);
    return { date: start.date, start: start.time, end: instantToParis(next.endsAt).time, place: next.place ?? "", notify: true };
  }
  const tomorrow = instantToParis(Date.now() + 86_400_000);
  return { date: tomorrow.date, start: "20:00", end: plusHours("20:00", 4), place: "", notify: true };
}

/** La feuille « Prochaine séance » : date, début, fin (le lendemain si plus tôt), lieu, prévenir. */
export function PlanSessionSheet({ campaign, onClose, onDone }: { campaign: Campaign; onClose: () => void; onDone: (text: string) => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => initialForm(campaign));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const span = sessionSpan(form);
  const hours = span ? (span.end - span.start) / 3_600_000 : 0;
  const nextDay = span ? instantToParis(span.start).date !== instantToParis(span.end).date : false;

  async function run(action: () => Promise<unknown>, text: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
      onDone(text);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  function save() {
    if (!span) return;
    void run(
      () =>
        setNextSession(campaign.id, {
          startsAt: new Date(span.start).toISOString(),
          endsAt: new Date(span.end).toISOString(),
          ...(form.place.trim() ? { place: form.place.trim() } : {}),
          notify: form.notify,
        }),
      t("campaigns.nextSession.saved"),
    );
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("campaigns.nextSession.dialogTitle")}</h2>
          <p className="muted">{t("campaigns.nextSession.dialogHelp")}</p>
          <label className="field">
            <span className="field__label">{t("campaigns.nextSession.date")}</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.currentTarget.value })} />
          </label>
          <div className="next-session__times">
            <label className="field">
              <span className="field__label">{t("campaigns.nextSession.start")}</span>
              <input type="time" value={form.start} onChange={(event) => setForm({ ...form, start: event.currentTarget.value })} />
            </label>
            <label className="field">
              <span className="field__label">{nextDay ? t("campaigns.nextSession.endNextDay") : t("campaigns.nextSession.end")}</span>
              <input type="time" value={form.end} onChange={(event) => setForm({ ...form, end: event.currentTarget.value })} />
            </label>
          </div>
          <div className="chip-set" style={{ marginBottom: 12 }}>
            {DURATIONS.map((duration) => (
              <button
                key={duration}
                type="button"
                className={`chip-filter${Math.abs(hours - duration) < 0.01 ? " chip-filter--active" : ""}`}
                onClick={() => setForm({ ...form, end: plusHours(form.start, duration) })}
              >
                {t("campaigns.nextSession.hours", { count: duration })}
              </button>
            ))}
          </div>
          <label className="field">
            <span className="field__label">{t("campaigns.nextSession.place")}</span>
            <input value={form.place} maxLength={120} placeholder={t("campaigns.nextSession.placeHint")} onChange={(event) => setForm({ ...form, place: event.currentTarget.value })} />
          </label>
          <label className="toggle-row campaign-toggle">
            <input type="checkbox" checked={form.notify} onChange={(event) => setForm({ ...form, notify: event.currentTarget.checked })} />
            <span>{t("campaigns.nextSession.notify")}</span>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn btn--grad btn--block" disabled={busy || !span} onClick={save}>
            {t("campaigns.nextSession.save")}
          </button>
          {campaign.nextSession && (
            <button type="button" className="btn btn--block next-session__clear" disabled={busy} onClick={() => void run(() => clearNextSession(campaign.id), t("campaigns.nextSession.cleared"))}>
              {t("campaigns.nextSession.clear")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
