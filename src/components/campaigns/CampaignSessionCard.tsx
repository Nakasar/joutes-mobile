import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { CampaignSessionItem } from "../../api/campaigns";
import { currentLocale } from "../../i18n";
import { SESSION_ZONE } from "../../lib/campaign-session";
import { BookIcon } from "../icons";

function fmt(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(iso).toLocaleString(currentLocale(), { timeZone: SESSION_ZONE, ...options }).replace(".", "");
}

/**
 * Une séance de campagne dans l'agenda (accueil, événements) : la même carte
 * qu'un événement, teintée, avec l'étiquette « Séance ». Elle ouvre la
 * campagne ; une campagne de groupe y renvoie vers son groupe.
 */
export function CampaignSessionCard({ session }: { session: CampaignSessionItem }) {
  const { t } = useTranslation();
  return (
    <div className="event-card event-card--session">
      <Link to={`/campaigns/${session.campaignId}`} className="event-card__link">
        <div className="event-date">
          <span className="event-date__dow">{fmt(session.startsAt, { weekday: "short" })}</span>
          <span className="event-date__day">{fmt(session.startsAt, { day: "numeric" })}</span>
          <span className="event-date__time">{fmt(session.startsAt, { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        <div className="event-card__body">
          <p className="event-card__meta">
            <span className="chip chip--session">
              <BookIcon size={12} />
              {t("campaigns.nextSession.badge")}
            </span>
          </p>
          <h2 className="event-card__name">{session.campaignName}</h2>
          <p className="event-card__where">{[session.place, session.gameName, session.playGroupName].filter(Boolean).join(" · ")}</p>
          <p className="event-card__meta">
            <span className="chip">
              {session.isGm ? t("campaigns.nextSession.sessionGm", { session: session.session }) : t("campaigns.nextSession.sessionNumber", { session: session.session })}
            </span>
          </p>
        </div>
      </Link>
    </div>
  );
}
