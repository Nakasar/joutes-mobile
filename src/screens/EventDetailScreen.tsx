import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getEvent, toggleEventFavorite } from "../api/events";
import { BackHeader } from "../components/BackHeader";
import { EventRegistrationCard } from "../components/EventRegistrationCard";
import { EventWaitlistCard } from "../components/EventWaitlistCard";
import { ExternalLinkIcon, PinIcon, ScanIcon, StarIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { currentLocale } from "../i18n";
import { isSafeUrl } from "../lib/safe-url";
import { useAuth } from "../store/auth";
import { UserMarkdown } from "../components/UserMarkdown";

const statusLabelKeys: Record<string, string> = {
  "sold-out": "events.statusSoldOut",
  cancelled: "events.statusCancelled",
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString(currentLocale(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function EventDetailScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { eventId = "" } = useParams();
  const { data, loading, error, reload } = useApi(() => getEvent(eventId), [eventId]);
  const [busy, setBusy] = useState(false);

  const myUserId = user?.id;
  const isRegistered = !!myUserId && (data?.participants ?? []).includes(myUserId);
  const isPreRegistered =
    isRegistered && data?.participantRegistrations?.[myUserId ?? ""] === "PRE_REGISTERED";
  const isExcluded =
    isRegistered && data?.participantRegistrations?.[myUserId ?? ""] === "EXCLUDED";
  const isFavorited = !!myUserId && (data?.favoritedBy ?? []).includes(myUserId);
  const waitlist = data?.viewerWaitlist ?? null;

  function toggleFavorite() {
    if (busy) return;
    setBusy(true);
    toggleEventFavorite(eventId)
      .then(reload)
      .catch(() => {
        /* silencieux : échoue si non connecté */
      })
      .finally(() => setBusy(false));
  }

  return (
    <div className="screen">
      <BackHeader
        title={data?.name ?? t("events.detailFallbackTitle")}
        action={
          <button
            type="button"
            className={`icon-button${isFavorited ? " icon-button--primary" : ""}`}
            onClick={toggleFavorite}
            disabled={busy}
            aria-label={t(isFavorited ? "events.unfavorite" : "events.favorite")}
            aria-pressed={isFavorited}
          >
            <StarIcon size={18} filled={isFavorited} />
          </button>
        }
      />
      <StatusView loading={loading} error={error} onRetry={reload} />

      {data && (
        <>
          <p className="list-meta">
            {formatDateTime(data.startDateTime)}
            <br />
            {[data.game?.name ?? data.gameName, data.lair?.name].filter(Boolean).join(" · ")}
          </p>

          <p className="event-card__meta" style={{ marginBottom: 16 }}>
            {isRegistered && (
              <span className="chip chip--accent">
                {t(isPreRegistered ? "events.preRegistered" : "events.registered")}
              </span>
            )}
            {waitlist && (
              <span className="chip chip--warning">
                {waitlist.offer
                  ? t("events.waitlist.yourTurn")
                  : t("events.waitlist.chip", { position: waitlist.position })}
              </span>
            )}
            {data.status && statusLabelKeys[data.status] ? (
              <span className="chip chip--danger">{t(statusLabelKeys[data.status])}</span>
            ) : (
              <span className="chip chip--accent">{t("events.statusOpen")}</span>
            )}
            {typeof data.price === "number" && data.price > 0 && (
              <span className="chip">{data.price} €</span>
            )}
            {typeof data.maxParticipants === "number" && (
              <span className="chip">
                {data.registeredParticipantsCount ?? 0}/{data.maxParticipants}
              </span>
            )}
          </p>

          <EventRegistrationCard event={data} userId={myUserId} onChange={reload} />

          {((isRegistered && !isExcluded) || data.viewerCanCheckIn) && (
            <div className="event-ticket-actions">
              {isRegistered && !isExcluded && (
                <Link to={`/events/${eventId}/ticket`} className="btn btn--grad btn--block">
                  {t("events.ticket.show")}
                </Link>
              )}
              {data.viewerCanCheckIn && (
                <Link to={`/events/${eventId}/check-in`} className="btn btn--outline btn--block">
                  <ScanIcon size={18} />
                  {t("events.checkIn.open")}
                </Link>
              )}
            </div>
          )}

          {myUserId && (
            <EventWaitlistCard event={data} isParticipant={isRegistered} onChange={reload} />
          )}

          {data.lair?.address && (
            <p className="list-meta">
              <PinIcon size={14} /> {data.lair.address}
            </p>
          )}

          {data.description && <UserMarkdown>{data.description}</UserMarkdown>}

          {data.url && isSafeUrl(data.url) && (
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--block"
              style={{ marginTop: 8 }}
            >
              <ExternalLinkIcon size={16} />
              {t("events.externalLink")}
            </a>
          )}
        </>
      )}
    </div>
  );
}
