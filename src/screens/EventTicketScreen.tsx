import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import QRCode from "qrcode";
import { ApiError } from "../api/client";
import { getMyTicket, regenerateMyTicket, type EventTicket } from "../api/tickets";
import { BackHeader } from "../components/BackHeader";
import { CheckIcon, RefreshIcon } from "../components/icons";
import { config } from "../config";
import { currentLocale } from "../i18n";
import { forgetTicket, loadTicket, saveTicket, ticketUrl } from "../lib/ticket-cache";

const EVENT_ZONE = "Europe/Paris";

function formatDay(iso: string): { month: string; day: string } {
  const date = new Date(iso);
  return {
    month: date.toLocaleDateString(currentLocale(), { month: "short", timeZone: EVENT_ZONE }).toUpperCase(),
    day: date.toLocaleDateString(currentLocale(), { day: "numeric", timeZone: EVENT_ZONE }),
  };
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(currentLocale(), { hour: "2-digit", minute: "2-digit", timeZone: EVENT_ZONE });
}

/**
 * Le billet d'une inscription, à montrer à l'accueil. Gardé sur l'appareil à
 * chaque lecture : sans réseau, c'est la dernière version connue qui s'affiche.
 */
export function EventTicketScreen() {
  const { t } = useTranslation();
  const { eventId = "" } = useParams();
  const [ticket, setTicket] = useState<EventTicket | null>(() => loadTicket(eventId));
  const [offline, setOffline] = useState(false);
  const [missing, setMissing] = useState(false);
  const [qr, setQr] = useState("");
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getMyTicket(eventId)
      .then(({ ticket: fresh }) => {
        if (cancelled) return;
        saveTicket(eventId, fresh);
        setTicket(fresh);
        setOffline(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
          forgetTicket(eventId);
          setTicket(null);
          setMissing(true);
        } else {
          setOffline(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  useEffect(() => {
    if (!ticket) return;
    QRCode.toDataURL(ticketUrl(config.webUrl, ticket.code), {
      width: 520,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#04121b", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => setQr(""));
  }, [ticket]);

  async function regenerate() {
    setBusy(true);
    try {
      const { ticket: fresh } = await regenerateMyTicket(eventId);
      saveTicket(eventId, fresh);
      setTicket(fresh);
      setConfirmRegenerate(false);
    } catch {
      // Sans réseau, on garde l'ancien billet.
    } finally {
      setBusy(false);
    }
  }

  const day = ticket ? formatDay(ticket.event.startDateTime) : null;
  const pending = ticket?.validity === "pending";

  return (
    <div className="screen ticket-screen">
      <BackHeader
        title={t("events.ticket.title")}
        action={
          ticket && !offline ? (
            <span className="ticket-screen__saved">
              <CheckIcon size={14} />
              {t("events.ticket.savedOffline")}
            </span>
          ) : undefined
        }
      />

      {missing && !ticket && (
        <div className="card">
          <p className="list-meta">{t("events.ticket.none")}</p>
          <Link to={`/events/${eventId}`} className="btn btn--outline btn--block">
            {t("events.ticket.backToEvent")}
          </Link>
        </div>
      )}
      {!missing && !ticket && <p className="status muted">{offline ? t("events.ticket.offlineNone") : t("common.loading")}</p>}

      {ticket && day && (
        <>
          {offline && <p className="ticket-screen__offline">{t("events.ticket.offline")}</p>}
          <article className="ticket">
            <header className="ticket__head">
              <div className="ticket__date">
                <span>{day.month}</span>
                <strong>{day.day}</strong>
              </div>
              <div className="ticket__event">
                <p className="ticket__name">{ticket.event.name}</p>
                <p className="ticket__meta">
                  {formatTime(ticket.event.startDateTime)} – {formatTime(ticket.event.endDateTime)}
                </p>
                {ticket.event.place && <p className="ticket__meta">{ticket.event.place}</p>}
              </div>
            </header>
            <div className="ticket__cut" />
            <div className="ticket__qr-block">
              <div className="ticket__qr">
                {qr && <img src={qr} alt={t("events.ticket.qrAlt", { name: ticket.holder.name })} />}
              </div>
              <span className="ticket__code">{ticket.display}</span>
              <span className="ticket__hint">{t("events.ticket.codeHelp")}</span>
            </div>
            <div className="ticket__cut" />
            <footer className="ticket__holder">
              <div>
                <p className="ticket__holder-name">{ticket.holder.name}</p>
                <p className="ticket__meta">
                  {ticket.checkedInAt
                    ? t("events.ticket.checkedInAt", { time: formatTime(ticket.checkedInAt) })
                    : typeof ticket.event.price === "number" && ticket.event.price > 0
                      ? t("events.ticket.price", { price: ticket.event.price })
                      : t("events.ticket.brightness")}
                </p>
              </div>
              <span className={`chip ${pending ? "chip--warning" : "chip--accent"}`}>
                {pending ? t("events.ticket.statusPending") : t("events.ticket.statusValid")}
              </span>
            </footer>
          </article>

          {confirmRegenerate ? (
            <div className="card">
              <p className="list-meta">{t("events.ticket.regenerateConfirm")}</p>
              <div className="ticket-screen__actions">
                <button type="button" className="btn btn--outline" onClick={() => setConfirmRegenerate(false)} disabled={busy}>
                  {t("common.cancel")}
                </button>
                <button type="button" className="btn btn--grad" onClick={() => void regenerate()} disabled={busy}>
                  {t("events.ticket.regenerate")}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={() => setConfirmRegenerate(true)}
              disabled={offline}
            >
              <RefreshIcon size={16} />
              {t("events.ticket.regenerate")}
            </button>
          )}
        </>
      )}
    </div>
  );
}
