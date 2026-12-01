import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { getUnseenAchievements, markAchievementsSeen } from "../../api/users";
import type { AchievementUnlockNotice } from "../../api/types";
import { useAuth } from "../../store/auth";
import { Medal } from "./Medal";

/**
 * Annonce les succès gagnés, comme le site : un bandeau pour le bronze et
 * l'argent, une célébration plein écran pour l'or et le légendaire (décision
 * du 2026-12-01 ; les mêmes rangs partent aussi en notification push).
 *
 * Interroge `/achievements/unseen` à chaque écran ouvert et au retour de l'app
 * au premier plan, au plus une fois par minute, puis marque vu ce qu'il a
 * reçu. Hors connexion ou sans compte, il ne fait rien.
 *
 * Les annonces font la queue : une célébration à la fois, et le bandeau
 * cumule ce qui arrive pendant qu'il est affiché. Pendant une partie
 * (`paused`), le composant reste monté mais se tait ; ce qu'il a déjà reçu
 * attend le retour à un écran ordinaire.
 */

const EVERY_MS = 60_000;
const BANNER_MS = 5_000;

export function UnlockWatcher({ paused = false }: { paused?: boolean }) {
  const { user } = useAuth();
  const userId = user?.id;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  // Les ors et légendaires à célébrer, un par un, et les autres pour le bandeau.
  const [majors, setMajors] = useState<AchievementUnlockNotice[]>([]);
  const [minors, setMinors] = useState<AchievementUnlockNotice[]>([]);
  const lastCheck = useRef(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  // Le compte au moment de la question : une réponse arrivée après une
  // déconnexion ou un changement de compte est jetée.
  const userRef = useRef(userId);
  userRef.current = userId;

  // Changer de compte efface ce qui restait à annoncer à l'ancien, et la
  // question suivante part tout de suite pour le nouveau.
  useEffect(() => {
    setMajors([]);
    setMinors([]);
    lastCheck.current = 0;
  }, [userId]);

  const celebrating = paused ? null : majors[0] ?? null;
  const banner =
    paused || celebrating || minors.length === 0
      ? null
      : {
          unlock: minors.length === 1 ? minors[0] : undefined,
          count: minors.length,
          points: minors.reduce((sum, unlock) => sum + unlock.points, 0),
        };
  const dismissCelebration = () => setMajors((current) => current.slice(1));

  // Le tableau du joueur est son propre profil, onglet Succès.
  const myAchievements = useCallback(() => {
    if (!user) return;
    navigate(`/users/${encodeURIComponent(user.id)}?tab=achievements`);
  }, [navigate, user]);

  const check = useCallback(async () => {
    if (pausedRef.current) return;
    if (Date.now() - lastCheck.current < EVERY_MS) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    lastCheck.current = Date.now();
    const askedFor = userRef.current;
    try {
      const unlocks = await getUnseenAchievements();
      // Rien n'est marqué vu tant que ce composant ne l'a pas en file pour
      // le bon compte : une annonce perdue reviendra à la question suivante.
      if (unlocks.length === 0 || userRef.current !== askedFor) return;

      const fresh = (list: AchievementUnlockNotice[], add: AchievementUnlockNotice[]) => [
        ...list,
        ...add.filter((unlock) => !list.some((known) => known.id === unlock.id)),
      ];
      setMajors((current) => fresh(current, unlocks.filter((unlock) => unlock.major)));
      setMinors((current) => fresh(current, unlocks.filter((unlock) => !unlock.major)));

      await markAchievementsSeen(unlocks.map((unlock) => unlock.id));
    } catch {
      // Une annonce manquée revient au prochain écran : rien à signaler.
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    const timer = window.setTimeout(() => void check(), 0);
    return () => window.clearTimeout(timer);
  }, [userId, location.pathname, check]);

  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [userId, check]);

  // Le bandeau attend la fin des célébrations : les deux à la fois se
  // marchent dessus, et le bandeau s'effacerait avant d'être lu. Une annonce
  // de plus pendant qu'il est affiché relance son délai.
  const showBanner = banner !== null;
  useEffect(() => {
    if (!showBanner) return;
    const timer = window.setTimeout(() => setMinors([]), BANNER_MS);
    return () => window.clearTimeout(timer);
  }, [showBanner, minors.length]);

  // Revenir d'une partie relance la question, au plus une fois par minute.
  useEffect(() => {
    if (!userId || paused) return;
    const timer = window.setTimeout(() => void check(), 0);
    return () => window.clearTimeout(timer);
  }, [userId, paused, check]);

  return (
    <>
      {banner && (
        <div className="ach-banner" role="status">
          <button
            type="button"
            className="ach-banner__body"
            onClick={() => {
              setMinors([]);
              myAchievements();
            }}
          >
            {banner.unlock ? (
              <>
                <Medal
                  rank={banner.unlock.rank}
                  color={banner.unlock.color}
                  emblem={banner.unlock.emblem}
                  iconImage={banner.unlock.iconImage}
                  icon={banner.unlock.icon}
                  size={34}
                />
                <span className="ach-banner__text">
                  <span className={`ach-eyebrow ach-rank-text--${banner.unlock.rank}`}>
                    {t("achievementBoard.unlock.eyebrow", {
                      rank: t(`achievementBoard.rankWords.${banner.unlock.rank}`),
                    })}
                  </span>
                  <b>{banner.unlock.name}</b>
                  <span className="muted ach-small">
                    {banner.unlock.scopeLabel ? `${banner.unlock.scopeLabel} · ` : ""}
                    {t("achievementBoard.unlock.renown", { points: banner.unlock.points })}
                  </span>
                </span>
              </>
            ) : (
              <span className="ach-banner__text">
                <b>{t("achievementBoard.unlock.many", { count: banner.count })}</b>
                <span className="muted ach-small">
                  {t("achievementBoard.unlock.renown", { points: banner.points })}
                </span>
              </span>
            )}
          </button>
        </div>
      )}

      {celebrating && (
        <div className="sheet-overlay ach-celebrate" onClick={dismissCelebration}>
          <div
            className={`ach-celebrate__card ach-celebrate__card--${celebrating.rank}`}
            role="dialog"
            aria-modal="true"
            aria-label={celebrating.name}
            onClick={(event) => event.stopPropagation()}
          >
            <span className={`ach-eyebrow ach-rank-text--${celebrating.rank}`}>
              {t("achievementBoard.unlock.celebrate")}
            </span>
            <Medal
              rank={celebrating.rank}
              color={celebrating.color}
              emblem={celebrating.emblem}
              iconImage={celebrating.iconImage}
              icon={celebrating.icon}
              size={112}
              className="ach-celebrate__medal"
            />
            <h2 className="ach-sheet__title">{celebrating.name}</h2>
            <span className={`ach-eyebrow ach-rank-text--${celebrating.rank}`}>
              {t(`achievementBoard.ranks.${celebrating.rank}`)}
              {celebrating.scopeLabel ? ` · ${celebrating.scopeLabel}` : ""}
            </span>
            {celebrating.description && <p className="ach-sheet__description">{celebrating.description}</p>}
            <b className="ach-celebrate__renown">
              {t("achievementBoard.unlock.renown", { points: celebrating.points })}
            </b>
            <div className="ach-celebrate__actions">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  dismissCelebration();
                  myAchievements();
                }}
              >
                {t("achievementBoard.unlock.see")}
              </button>
              <button type="button" className="btn btn--grad" onClick={dismissCelebration}>
                {t("achievementBoard.unlock.continue")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
