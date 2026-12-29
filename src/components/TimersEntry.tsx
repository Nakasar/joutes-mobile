import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlarmIcon, ChevronIcon } from "./icons";

/**
 * L'entrée des minuteurs hors de la fiche d'un jeu. Elle ne dépend d'aucune
 * réponse du serveur : c'est par elle qu'on les ouvre dans une salle sans réseau.
 */
export function TimersEntry({ gameSlug = "swu" }: { gameSlug?: string }) {
  const { t } = useTranslation();
  return (
    <Link to={`/games/${gameSlug}/timers`} className="hub-tournament">
      <span className="hub-tournament__icon">
        <AlarmIcon size={20} />
      </span>
      <span className="play-deck__body">
        <b>{t("timers.title")}</b>
        <span className="muted play-small">{t("timers.entrySub")}</span>
      </span>
      <ChevronIcon size={18} />
    </Link>
  );
}
