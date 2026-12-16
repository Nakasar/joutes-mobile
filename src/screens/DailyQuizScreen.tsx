import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  getDailyQuestion,
  getDailyToday,
  type DailyAnswerResponse,
  type DailyCard,
  type DailyQuestion,
  type DailyStreak,
  type DailyToday,
} from "../api/dailyQuiz";
import { BackHeader } from "../components/BackHeader";
import { CardDetailModal } from "../components/CardDetailModal";
import { DailyQuestionCard } from "../components/DailyQuestionCard";
import { DailySubscribeCard } from "../components/DailySubscribeCard";
import { ChevronIcon, FlameIcon, LockIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { toCardIdByName } from "../lib/errata-markdown";
import { useAuth } from "../store/auth";

type Preview = { cardId: string; name: string } | null;

/** La série du joueur pour ce jeu : jours répondus d'affilée, record, trouvées. */
function StreakBar({ streak }: { streak: DailyStreak }) {
  const { t } = useTranslation();
  return (
    <div className="daily-streak">
      <span className="daily-streak__main">
        <FlameIcon size={18} />
        {t("dailyQuiz.streak", { count: streak.current })}
      </span>
      <span className="muted">
        {t("dailyQuiz.best", { count: streak.best })} · {t("dailyQuiz.foundTotal", { count: streak.found, answered: streak.answered })}
      </span>
    </div>
  );
}

/**
 * Le quiz du jour d'un jeu : la question du jour, la question bonus Joutes
 * Expert, la série et l'abonnement. Lien vers les archives.
 */
export function DailyQuizScreen() {
  const { t } = useTranslation();
  const { gameSlug = "" } = useParams();
  const { isAuthenticated } = useAuth();
  const { data, loading, error, reload } = useApi(() => getDailyToday(gameSlug), [gameSlug, isAuthenticated]);
  const [today, setToday] = useState<DailyToday | null>(null);
  const [preview, setPreview] = useState<Preview>(null);

  useEffect(() => setToday(data), [data]);

  const cardIdByName = useMemo(() => toCardIdByName(today?.cardIdByName), [today?.cardIdByName]);

  function replaceQuestion(next: DailyQuestion, response?: DailyAnswerResponse) {
    setToday((current) => {
      if (!current) return current;
      const cards: Record<string, DailyCard> = { ...current.cards, ...(response?.cards ?? {}) };
      const isBonus = current.expert && !current.expert.locked && current.expert.question.id === next.id;
      return {
        ...current,
        cards,
        cardIdByName: { ...(current.cardIdByName ?? {}), ...(response?.cardIdByName ?? {}) },
        streak: response?.streak ?? current.streak,
        question: isBonus ? current.question : next,
        expert: isBonus ? { locked: false, question: next } : current.expert,
      };
    });
  }

  const bonus = today?.expert && !today.expert.locked ? today.expert.question : null;

  const card = (question: DailyQuestion) => (
    <DailyQuestionCard
      key={question.id}
      question={question}
      cards={today?.cards ?? {}}
      cardIdByName={cardIdByName}
      gameSlug={gameSlug}
      onAnswered={(response) => replaceQuestion(response.question, response)}
      onReaction={(mine, reveal) => replaceQuestion({ ...question, mine, ...(reveal ? { reveal } : {}) })}
      onCardClick={(cardId, name) => setPreview({ cardId, name })}
    />
  );

  return (
    <div className="screen">
      <BackHeader title={t("dailyQuiz.title")} />
      {today?.game.name && <p className="screen-subtitle">{today.game.name}</p>}

      <StatusView loading={loading && !today} error={today ? null : error} onRetry={reload} />

      {today && (
        <>
          {today.streak && <StreakBar streak={today.streak} />}

          {today.question ? card(today.question) : <p className="muted daily-empty">{t("dailyQuiz.noQuestion")}</p>}

          {bonus && (
            <>
              <h2 className="section-title">{t("dailyQuiz.bonus")}</h2>
              {card(bonus)}
            </>
          )}
          {today.expert?.locked && (
            <div className="daily-locked">
              <LockIcon size={18} />
              <div>
                <p className="daily-locked__title">{t("dailyQuiz.expertLockedTitle")}</p>
                <p className="muted">{t("dailyQuiz.expertLockedText")}</p>
              </div>
            </div>
          )}

          {isAuthenticated && (
            <DailySubscribeCard
              gameId={today.game.id}
              subscription={today.subscription}
              onChange={(next) =>
                setToday((current) =>
                  current
                    ? {
                        ...current,
                        subscription: next ? { kind: "daily-rules-quiz", gameId: current.game.id, ...next } : null,
                      }
                    : current,
                )
              }
            />
          )}

          <Link to={`/games/${gameSlug}/daily-quiz/archives`} className="list-row list-row--link">
            <div className="list-row__body">
              <p className="list-row__title">{t("dailyQuiz.archives")}</p>
              <p className="list-row__sub">{t("dailyQuiz.archivesHint")}</p>
            </div>
            <span className="chevron">
              <ChevronIcon size={18} />
            </span>
          </Link>
        </>
      )}

      {preview && (
        <CardDetailModal
          gameSlug={gameSlug}
          cardId={preview.cardId}
          fallbackName={preview.name}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}

/** Une question passée, depuis les archives : à rejouer pour réviser, sans compter pour la série. */
export function DailyQuizQuestionScreen() {
  const { t } = useTranslation();
  const { gameSlug = "", questionId = "" } = useParams();
  const { isAuthenticated } = useAuth();
  const { data, loading, error, errorCode, reload } = useApi(
    () => getDailyQuestion(questionId),
    [questionId, isAuthenticated],
  );
  const [state, setState] = useState(data);
  const [preview, setPreview] = useState<Preview>(null);

  useEffect(() => setState(data), [data]);
  const cardIdByName = useMemo(() => toCardIdByName(state?.cardIdByName), [state?.cardIdByName]);

  return (
    <div className="screen">
      <BackHeader title={t("dailyQuiz.title")} />

      {errorCode === "expert-only" ? (
        <div className="daily-locked">
          <LockIcon size={18} />
          <div>
            <p className="daily-locked__title">{t("dailyQuiz.expertLockedTitle")}</p>
            <p className="muted">{t("dailyQuiz.expertLockedText")}</p>
          </div>
        </div>
      ) : (
        <StatusView loading={loading && !state} error={state ? null : error} onRetry={reload} />
      )}

      {state && (
        <DailyQuestionCard
          question={state.question}
          cards={state.cards}
          cardIdByName={cardIdByName}
          gameSlug={gameSlug}
          onAnswered={(response) =>
            setState((current) => ({
              question: response.question,
              cards: { ...(current?.cards ?? {}), ...response.cards },
              cardIdByName: { ...(current?.cardIdByName ?? {}), ...(response.cardIdByName ?? {}) },
            }))
          }
          onReaction={(mine, reveal) =>
            setState((current) => (current ? { ...current, question: { ...current.question, mine, ...(reveal ? { reveal } : {}) } } : current))
          }
          onCardClick={(cardId, name) => setPreview({ cardId, name })}
        />
      )}

      {preview && (
        <CardDetailModal
          gameSlug={gameSlug}
          cardId={preview.cardId}
          fallbackName={preview.name}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
