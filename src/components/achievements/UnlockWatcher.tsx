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
 * montré. Hors connexion ou sans compte, il ne fait rien.
 */

const EVERY_MS = 60_000;
const BANNER_MS = 5_000;

type Banner = { unlock?: AchievementUnlockNotice; count: number; points: number };

export function UnlockWatcher() {
  const { user } = useAuth();
  const userId = user?.id;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [celebrating, setCelebrating] = useState<AchievementUnlockNotice | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);
  const lastCheck = useRef(0);

  // Le tableau du joueur est son propre profil, onglet Succès.
  const myAchievements = useCallback(() => {
    if (!user) return;
    navigate(`/users/${encodeURIComponent(user.id)}?tab=achievements`);
  }, [navigate, user]);

  const check = useCallback(async () => {
    if (Date.now() - lastCheck.current < EVERY_MS) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    lastCheck.current = Date.now();
    try {
      const unlocks = await getUnseenAchievements();
      if (unlocks.length === 0) return;

      const major = unlocks.filter((unlock) => unlock.major);
      const minor = unlocks.filter((unlock) => !unlock.major);
      if (major[0]) setCelebrating(major[0]);
      // Au-delà de la célébration, un seul bandeau résume le reste.
      const rest = [...major.slice(1), ...minor];
      if (rest.length > 0) {
        setBanner({
          unlock: rest.length === 1 ? rest[0] : undefined,
          count: rest.length,
          points: rest.reduce((sum, unlock) => sum + unlock.points, 0),
        });
      }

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

  // Le bandeau attend la fin de la célébration : les deux à la fois se
  // marchent dessus, et le bandeau s'effacerait avant d'être lu.
  useEffect(() => {
    if (!banner || celebrating) return;
    const timer = window.setTimeout(() => setBanner(null), BANNER_MS);
    return () => window.clearTimeout(timer);
  }, [banner, celebrating]);

  return (
    <>
      {banner && !celebrating && (
        <div className="ach-banner" role="status">
          <button
            type="button"
            className="ach-banner__body"
            onClick={() => {
              setBanner(null);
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
                      rank: t(`achievementBoard.ranks.${banner.unlock.rank}`).toLowerCase(),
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
        <div className="sheet-overlay ach-celebrate" onClick={() => setCelebrating(null)}>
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
                  setCelebrating(null);
                  myAchievements();
                }}
              >
                {t("achievementBoard.unlock.see")}
              </button>
              <button type="button" className="btn btn--grad" onClick={() => setCelebrating(null)}>
                {t("achievementBoard.unlock.continue")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
