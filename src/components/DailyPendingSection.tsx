import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { DailyPendingItem } from "../api/dailyQuiz";
import { colorFor, initialsOf, tintStyle } from "../lib/game-visuals";
import { CachedImage } from "./CachedImage";
import { Movement } from "./Movement";
import { ChevronIcon, FlameIcon } from "./icons";

/**
 * Les quiz du jour qui attendent une réponse, pour les jeux auxquels le joueur
 * est abonné — comme la tuile « Quiz du jour » de l'accueil du site.
 *
 * La section ne s'affiche que s'il reste un quiz à faire : un quiz répondu n'a
 * plus rien à demander ici. Les séries en cours passent devant (le serveur
 * trie), puisque ce sont elles qu'une journée oubliée ferait tomber.
 */
export function DailyPendingSection({ items }: { items: DailyPendingItem[] }) {
  const { t } = useTranslation();
  if (items.length === 0) return null;

  return (
    <section className="home-section">
      <Movement section title={t("home.dailyQuiz.title")} aside={t("home.dailyQuiz.toDo", { count: items.length })} />
      {items.map(({ game, questions, streak }) => {
        const free = questions.find((question) => !question.expert);
        const bonus = questions.some((question) => question.expert);
        // La série ne se joue que sur la question gratuite : répondue, elle est sauve.
        const run = free ? streak : 0;
        return (
          <Link key={game.id} to={`/games/${game.slug ?? game.id}/daily-quiz`} className="registry-row daily-pending">
            {game.icon ? (
              <CachedImage src={game.icon} alt="" className="sigil-lair sigil-lair--sm" loading="lazy" />
            ) : (
              <span className="sigil-lair sigil-lair--sm" style={tintStyle(colorFor(game.id))}>
                {initialsOf(game.name)}
              </span>
            )}
            <span className="registry-row__body">
              <span className="daily-pending__game">{game.name}</span>
              <span className="daily-pending__title">{free ? free.title : t("home.dailyQuiz.bonusOnly")}</span>
              {(run > 0 || (bonus && free)) && (
                <span className="daily-pending__meta">
                  {run > 0 && (
                    <span className="daily-streak__main">
                      <FlameIcon size={13} />
                      {t("dailyQuiz.streak", { count: run })}
                    </span>
                  )}
                  {bonus && free && <span className="daily-pending__bonus">{t("home.dailyQuiz.bonus")}</span>}
                </span>
              )}
            </span>
            <ChevronIcon size={18} />
          </Link>
        );
      })}
    </section>
  );
}
