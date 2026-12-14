import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  averageRating,
  getLibraryResource,
  libraryFileUrl,
  listLibraryReviews,
  setLibraryFavorite,
  splitGmBlocks,
  type ResourceFile,
} from "../api/library";
import { BackHeader } from "../components/BackHeader";
import { CachedImage } from "../components/CachedImage";
import { DownloadIcon, ExternalLinkIcon, EyeIcon, EyeOffIcon, HeartIcon, LockIcon, StarIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { UserMarkdown } from "../components/UserMarkdown";
import { useApi } from "../hooks/useApi";
import { currentLocale } from "../i18n";
import { isSafeUrl } from "../lib/safe-url";
import { useAuth } from "../store/auth";

function formatBytes(bytes: number): string {
  const units = ["o", "Ko", "Mo", "Go"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toLocaleString(currentLocale(), { maximumFractionDigits: unit === 0 ? 0 : 1 })} ${units[unit]}`;
}

/**
 * La fiche d'une ressource : sa table (joueurs, séances, durée), ses fichiers
 * à télécharger, son texte — passages du meneur repliés — et ses avis. Le
 * cœur la met en favori ; publier, modifier et noter se font sur le site.
 */
export function LibraryResourceScreen() {
  const { t } = useTranslation();
  const { resourceId = "" } = useParams();
  // Une ressource « par lien » s'ouvre avec la clé de son adresse de partage.
  const shareKey = useSearchParams()[0].get("k") ?? undefined;
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(() => getLibraryResource(resourceId, shareKey), [resourceId, shareKey]);
  const reviews = useApi(() => listLibraryReviews(resourceId, shareKey), [resourceId, shareKey]);
  const [favorite, setFavorite] = useState(false);
  const [favorites, setFavorites] = useState(0);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [showGmFiles, setShowGmFiles] = useState(false);

  useEffect(() => {
    if (!data) return;
    setFavorite(data.favorite);
    setFavorites(data.resource.stats.favorites);
  }, [data]);

  if (!data) {
    return (
      <div className="screen">
        <BackHeader title={t("library.title")} />
        <StatusView loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const { resource } = data;
  const rating = averageRating(resource.stats);
  const play = resource.play;
  const span = (min?: number, max?: number) =>
    min && max && min !== max ? `${min}–${max}` : min || max ? String(min ?? max) : null;
  const facts = [
    span(play?.playersMin, play?.playersMax) ? t("library.players", { value: span(play?.playersMin, play?.playersMax) }) : null,
    span(play?.sessionsMin, play?.sessionsMax) ? t("library.sessions", { value: span(play?.sessionsMin, play?.sessionsMax) }) : null,
    span(play?.hoursMin, play?.hoursMax) ? t("library.hours", { value: span(play?.hoursMin, play?.hoursMax) }) : null,
    play?.era,
    play?.level,
  ].filter(Boolean) as string[];

  const toggleFavorite = async () => {
    const next = !favorite;
    setFavorite(next);
    try {
      const result = await setLibraryFavorite(resource.id, next, shareKey);
      setFavorites(result.count);
    } catch {
      setFavorite(!next);
    }
  };

  const playerFiles = resource.files.filter((file) => !file.gmOnly);
  const gmFiles = resource.files.filter((file) => file.gmOnly);
  const segments = resource.body ? splitGmBlocks(resource.body) : [];

  return (
    <div className="screen">
      <BackHeader
        title={t(`library.kinds.${resource.kind}`)}
        action={
          user ? (
            <button
              className="glass-btn glass-btn--icon"
              aria-label={favorite ? t("library.unfavorite") : t("library.favorite")}
              onClick={() => void toggleFavorite()}
            >
              <HeartIcon size={20} filled={favorite} style={{ color: favorite ? "var(--primary)" : undefined }} />
            </button>
          ) : undefined
        }
      />

      {resource.coverUrl && <CachedImage src={resource.coverUrl} alt="" className="content-detail__banner" />}

      <article className="content-detail">
        <h1 className="content-detail__title">{resource.title}</h1>
        <p className="content-detail__meta">
          {[
            resource.game?.name,
            resource.author ? t("library.by", { name: resource.author.name }) : null,
            t("library.version", { version: resource.version }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="content-detail__meta">
          {rating !== undefined && (
            <span style={{ marginRight: 12 }}>
              <StarIcon size={13} /> {rating.toFixed(1)} · {t("library.reviews", { count: resource.stats.reviewCount })}
            </span>
          )}
          <span>
            <HeartIcon size={13} /> {favorites}
          </span>
          {resource.visibility !== "public" && (
            <span style={{ marginLeft: 12 }}>
              <LockIcon size={13} /> {t(`library.visibility.${resource.visibility}`)}
            </span>
          )}
        </p>

        {resource.summary && <p className="content-detail__summary">{resource.summary}</p>}

        {facts.length > 0 && (
          <div className="chip-set" style={{ marginBottom: 12 }}>
            {facts.map((fact) => (
              <span key={fact} className="chip">
                {fact}
              </span>
            ))}
            {(play?.themes ?? []).map((theme) => (
              <span key={theme} className="chip chip--accent">
                {theme}
              </span>
            ))}
          </div>
        )}

        {resource.files.length > 0 && (
          <section style={{ marginBottom: 16 }}>
            <p className="section-label">{t("library.files")}</p>
            {playerFiles.map((file) => (
              <FileRow key={file.id} resourceId={resource.id} shareKey={shareKey} file={file} />
            ))}
            {gmFiles.length > 0 &&
              (showGmFiles ? (
                gmFiles.map((file) => <FileRow key={file.id} resourceId={resource.id} shareKey={shareKey} file={file} gm />)
              ) : (
                <button className="btn btn--outline btn--block" onClick={() => setShowGmFiles(true)}>
                  <EyeIcon size={16} /> {t("library.gmFiles", { count: gmFiles.length })}
                </button>
              ))}
          </section>
        )}

        {segments.map((segment, index) =>
          segment.gm ? (
            <div key={index} className="card" style={{ marginBottom: 12 }}>
              <p className="card__title">{t("library.gmBlock")}</p>
              {revealed.has(index) ? (
                <UserMarkdown>{segment.text}</UserMarkdown>
              ) : (
                <p className="muted">{t("library.gmHint")}</p>
              )}
              <button
                className="btn btn--ghost"
                onClick={() =>
                  setRevealed((current) => {
                    const next = new Set(current);
                    if (next.has(index)) next.delete(index);
                    else next.add(index);
                    return next;
                  })
                }
              >
                {revealed.has(index) ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}{" "}
                {revealed.has(index) ? t("library.hide") : t("library.show")}
              </button>
            </div>
          ) : (
            <UserMarkdown key={index}>{segment.text}</UserMarkdown>
          ),
        )}

        {resource.links.filter((link) => isSafeUrl(link.url)).map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--block" style={{ marginTop: 8 }}>
            <ExternalLinkIcon size={16} /> {link.label}
          </a>
        ))}

        <section style={{ marginTop: 20 }}>
          <p className="section-label">{t("library.reviewsTitle")}</p>
          {(reviews.data?.reviews ?? []).map((review) => (
            <div key={review.id} className="card" style={{ marginBottom: 8 }}>
              <p className="card__title">
                {review.author.name} · <StarIcon size={12} /> {review.rating}/5
              </p>
              {review.tags.length > 0 && (
                <p className="muted">{review.tags.map((tag) => t(`library.reviewTags.${tag}`)).join(" · ")}</p>
              )}
              {review.text && <UserMarkdown headings={false}>{review.text}</UserMarkdown>}
            </div>
          ))}
          <StatusView
            loading={reviews.loading}
            error={reviews.error}
            onRetry={reviews.reload}
            empty={reviews.data && reviews.data.reviews.length === 0 ? t("library.noReviews") : undefined}
          />
          <p className="muted" style={{ marginTop: 8 }}>{t("library.reviewOnSite")}</p>
        </section>
      </article>
    </div>
  );
}

function FileRow({
  resourceId,
  shareKey,
  file,
  gm = false,
}: {
  resourceId: string;
  shareKey?: string;
  file: ResourceFile;
  gm?: boolean;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  // L'adresse se demande au site au moment d'ouvrir : il vérifie l'accès et compte le téléchargement.
  const open = async () => {
    setBusy(true);
    try {
      const url = await libraryFileUrl(resourceId, file.id, shareKey);
      if (isSafeUrl(url)) window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      // Fichier retiré ou plus accessible : rien à ouvrir.
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      className="list-row list-row--link"
      onClick={() => void open()}
      disabled={busy}
      style={{ width: "100%", textAlign: "left", border: "none", font: "inherit" }}
    >
      <span className="list-row__icon" style={{ background: "var(--chip)" }}>
        <DownloadIcon size={20} style={{ color: "var(--primary)" }} />
      </span>
      <div className="list-row__body">
        <p className="list-row__title">{file.label ?? file.name}</p>
        <p className="list-row__sub">
          {[formatBytes(file.size), gm ? t("library.gmFile") : null].filter(Boolean).join(" · ")}
        </p>
      </div>
    </button>
  );
}
