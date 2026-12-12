import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { averageRating, type LibraryResource } from "../api/library";
import { BookIcon, ChevronIcon, HeartIcon, StarIcon } from "./icons";

/** Une ressource de la librairie dans une liste : type, jeu, auteur, note, favoris. */
export function LibraryResourceRow({ resource }: { resource: LibraryResource }) {
  const { t } = useTranslation();
  const rating = averageRating(resource.stats);
  const subtitle = [
    t(`library.kinds.${resource.kind}`),
    resource.game?.name,
    resource.author ? t("library.by", { name: resource.author.name }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link to={`/library/${resource.id}`} className="list-row list-row--link">
      <span className="list-row__icon" style={{ background: "var(--chip)" }}>
        <BookIcon size={20} style={{ color: "var(--primary)" }} />
      </span>
      <div className="list-row__body">
        <p className="list-row__title">{resource.title}</p>
        <p className="list-row__sub">{subtitle}</p>
        <p className="list-row__sub">
          {rating !== undefined && (
            <span style={{ marginRight: 10 }}>
              <StarIcon size={12} /> {rating.toFixed(1)} ({resource.stats.reviewCount})
            </span>
          )}
          <span>
            <HeartIcon size={12} /> {resource.stats.favorites}
          </span>
        </p>
      </div>
      <span className="chevron">
        <ChevronIcon size={18} />
      </span>
    </Link>
  );
}
