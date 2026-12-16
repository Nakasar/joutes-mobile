import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { searchCards } from "../api/cards";
import {
  answerDailyQuestion,
  confirmDailyQuestion,
  contestDailyQuestion,
  dailyQuizErrorKey,
  isPartAnswered,
  parseNumberAnswer,
  toServerAnswers,
  type DailyAnswerResponse,
  type DailyAnswerValue,
  type DailyCard,
  type DailyCorrection,
  type DailyPart,
  type DailyQuestion,
} from "../api/dailyQuiz";
import { useAuth } from "../store/auth";
import { AnnotatedMarkdown } from "./AnnotatedMarkdown";
import { CachedImage } from "./CachedImage";
import { CheckIcon, CrossIcon } from "./icons";

type Props = {
  question: DailyQuestion;
  cards: Record<string, DailyCard>;
  cardIdByName: Map<string, string>;
  gameSlug: string;
  /** Réponse enregistrée : l'écran reprend la question corrigée, la série et les cartes. */
  onAnswered: (response: DailyAnswerResponse) => void;
  /** Confirmation ou contestation enregistrée. */
  onReaction: (mine: NonNullable<DailyQuestion["mine"]>, reveal?: DailyQuestion["reveal"]) => void;
  onCardClick: (cardId: string, name: string) => void;
};

/**
 * Une question du quiz du jour : la situation, ses sous-questions (un choix,
 * plusieurs choix, oui/non, nombre, texte, carte), puis, une fois la réponse
 * envoyée — une seule fois, sans retour arrière —, la correction, l'explication,
 * les règles citées, le taux de réussite, et « Je confirme » / « Contester ».
 */
export function DailyQuestionCard({
  question,
  cards,
  cardIdByName,
  gameSlug,
  onAnswered,
  onReaction,
  onCardClick,
}: Props) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [answers, setAnswers] = useState<Record<string, DailyAnswerValue>>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contesting, setContesting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const answered = !!question.mine;
  const reveal = question.reveal;
  const complete = question.parts.every((part) => isPartAnswered(part, answers[part.id]));
  const markdown = (content: string) => (
    <AnnotatedMarkdown
      content={content}
      cardIdByName={cardIdByName}
      gameSlug={gameSlug}
      onCardClick={onCardClick}
    />
  );

  async function submit() {
    if (!complete || sending) return;
    setSending(true);
    setError(null);
    try {
      onAnswered(await answerDailyQuestion(question.id, toServerAnswers(question.parts, answers)));
    } catch (err) {
      setError(t(dailyQuizErrorKey(err)));
    } finally {
      setSending(false);
    }
  }

  async function confirm() {
    if (!question.mine || confirming) return;
    setConfirming(true);
    setError(null);
    try {
      const { created } = await confirmDailyQuestion(question.id);
      onReaction(
        { ...question.mine, confirmed: true },
        created && reveal ? { ...reveal, confirmations: reveal.confirmations + 1 } : undefined,
      );
    } catch (err) {
      setError(t(dailyQuizErrorKey(err)));
    } finally {
      setConfirming(false);
    }
  }

  const rate =
    reveal && reveal.stats.answered > 0
      ? Math.round((reveal.stats.found / reveal.stats.answered) * 100)
      : null;

  return (
    <article className="daily-question">
      <header className="daily-question__head">
        <h2 className="daily-question__title">{question.title}</h2>
        <div className="chip-set">
          <span className="chip">{t(`dailyQuiz.difficulty.${question.difficulty}`)}</span>
          {question.expertOnly && <span className="chip chip--grad">Joutes Expert</span>}
        </div>
      </header>

      {question.machineTranslated && <p className="muted daily-question__note">{t("dailyQuiz.machineTranslated")}</p>}

      {question.situation && <div className="daily-question__situation">{markdown(question.situation)}</div>}

      {question.parts.map((part, index) => (
        <PartView
          key={part.id}
          part={part}
          index={question.parts.length > 1 ? index + 1 : null}
          value={answered ? question.mine?.answers[part.id] : answers[part.id]}
          onChange={(value) => setAnswers((current) => ({ ...current, [part.id]: value }))}
          disabled={answered || sending}
          result={question.mine?.results[part.id]}
          correction={reveal?.corrections[part.id]}
          cards={cards}
          gameSlug={gameSlug}
          markdown={markdown}
          onCardClick={onCardClick}
        />
      ))}

      {!answered &&
        (isAuthenticated ? (
          <div className="quiz-submit">
            <button type="button" className="btn btn--grad" disabled={!complete || sending} onClick={() => void submit()}>
              {sending ? t("common.loading") : t("dailyQuiz.submit")}
            </button>
            <p className="muted daily-question__hint">{t("dailyQuiz.oneShot")}</p>
          </div>
        ) : (
          <div className="daily-question__gate">
            <p className="muted">{t("dailyQuiz.signInToAnswer")}</p>
            <Link to="/login" className="btn btn--grad">
              {t("common.signIn")}
            </Link>
          </div>
        ))}

      {question.mine && (
        <div
          className={`quiz-feedback quiz-feedback--${question.mine.found ? "correct" : "incorrect"}`}
          role="status"
        >
          {question.mine.found ? <CheckIcon size={16} /> : <CrossIcon size={16} />}
          <div className="quiz-feedback__text">
            <strong>{t(question.mine.found ? "dailyQuiz.found" : "dailyQuiz.missed")}</strong>
            {!question.mine.counted && <span className="muted"> · {t("dailyQuiz.notCounted")}</span>}
          </div>
        </div>
      )}

      {reveal && (
        <section className="daily-question__reveal">
          {reveal.explanation && (
            <>
              <h3 className="daily-question__subtitle">{t("dailyQuiz.explanation")}</h3>
              {markdown(reveal.explanation)}
            </>
          )}
          {reveal.ruleRefs.length > 0 && (
            <p className="muted daily-question__rules">
              {t("dailyQuiz.rules")} {reveal.ruleRefs.join(", ")}
            </p>
          )}
          <p className="muted daily-question__stats">
            {rate === null
              ? t("dailyQuiz.firstToAnswer")
              : t("dailyQuiz.successRate", { rate, count: reveal.stats.answered })}
            {reveal.source.kind === "ruling" && ` · ${t("dailyQuiz.fromRuling")}`}
            {reveal.confirmations > 0 && ` · ${t("dailyQuiz.confirmations", { count: reveal.confirmations })}`}
          </p>

          {question.mine && (
            <div className="daily-question__reactions">
              {question.mine.contested ? (
                <p className="muted">{t("dailyQuiz.contest.sent")}</p>
              ) : question.mine.confirmed ? (
                <p className="muted">{t("dailyQuiz.confirmed")}</p>
              ) : (
                <>
                  <button type="button" className="btn btn--outline" disabled={confirming} onClick={() => void confirm()}>
                    {t("dailyQuiz.confirm")}
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => setContesting(true)}>
                    {t("dailyQuiz.contest.action")}
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      )}

      {error && <p className="form-error">{error}</p>}

      {contesting && question.mine && (
        <ContestSheet
          questionId={question.id}
          onClose={() => setContesting(false)}
          onSent={() => {
            setContesting(false);
            if (question.mine) onReaction({ ...question.mine, contested: true });
          }}
        />
      )}
    </article>
  );
}

function PartView({
  part,
  index,
  value,
  onChange,
  disabled,
  result,
  correction,
  cards,
  gameSlug,
  markdown,
  onCardClick,
}: {
  part: DailyPart;
  index: number | null;
  value: DailyAnswerValue | undefined;
  onChange: (value: DailyAnswerValue) => void;
  disabled: boolean;
  result?: boolean;
  correction?: DailyCorrection;
  cards: Record<string, DailyCard>;
  gameSlug: string;
  markdown: (content: string) => ReactNode;
  onCardClick: (cardId: string, name: string) => void;
}) {
  const { t } = useTranslation();
  const correctOptions = correction?.correctOptionIds ?? [];
  // Un nombre illisible serait écarté par le serveur : on le signale avant l'envoi, qui est définitif.
  const numberInvalid =
    part.type === "number" && !disabled && typeof value === "string" && value.trim() !== "" && parseNumberAnswer(value) === null;

  return (
    <div className="quiz-question daily-part">
      <div className="quiz-question__prompt daily-part__prompt">
        {index !== null && <span className="daily-part__index">{index}.</span>}
        <div className="daily-part__text">{markdown(part.prompt)}</div>
      </div>

      {(part.type === "single" || part.type === "multiple") && (
        <div className="quiz-question__options">
          {(part.options ?? []).map((option) => {
            const checked =
              part.type === "single"
                ? value === option.id
                : Array.isArray(value) && value.includes(option.id);
            const good = correction ? correctOptions.includes(option.id) : false;
            const state = correction ? (good ? " daily-option--good" : checked ? " daily-option--bad" : "") : "";
            return (
              <label key={option.id} className={`quiz-option${checked ? " quiz-option--checked" : ""}${state}`}>
                <input
                  type={part.type === "single" ? "radio" : "checkbox"}
                  name={part.id}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => {
                    if (part.type === "single") return onChange(option.id);
                    const current = Array.isArray(value) ? value : [];
                    onChange(
                      current.includes(option.id)
                        ? current.filter((id) => id !== option.id)
                        : [...current, option.id],
                    );
                  }}
                />
                <span className="quiz-option__text">{markdown(option.text)}</span>
              </label>
            );
          })}
        </div>
      )}

      {part.type === "boolean" && (
        <div className="segmented daily-part__yesno">
          {[true, false].map((choice) => {
            const good = correction?.correctBoolean === choice;
            const result = correction ? (good ? " daily-option--good" : value === choice ? " daily-option--bad" : "") : "";
            return (
              <button
                key={String(choice)}
                type="button"
                disabled={disabled}
                aria-pressed={value === choice}
                className={`segmented__item${value === choice ? " segmented__item--active" : ""}${result}`}
                onClick={() => onChange(choice)}
              >
                {t(choice ? "dailyQuiz.yes" : "dailyQuiz.no")}
              </button>
            );
          })}
        </div>
      )}

      {(part.type === "number" || part.type === "text") && (
        <input
          type="text"
          inputMode={part.type === "number" ? "decimal" : "text"}
          className="quiz-question__input"
          value={value === undefined ? "" : String(value)}
          disabled={disabled}
          maxLength={300}
          onChange={(e) => onChange(e.currentTarget.value)}
          placeholder={t("quizzes.answerPlaceholder")}
          aria-invalid={numberInvalid || undefined}
          aria-describedby={numberInvalid ? `${part.id}-error` : undefined}
        />
      )}
      {numberInvalid && (
        <p id={`${part.id}-error`} className="daily-question__field-error">
          {t("dailyQuiz.errors.number")}
        </p>
      )}

      {part.type === "card" && (
        <CardChoice
          part={part}
          value={typeof value === "string" ? value : undefined}
          onChange={onChange}
          disabled={disabled}
          cards={cards}
          correct={correction?.correctCardIds}
          gameSlug={gameSlug}
          onCardClick={onCardClick}
        />
      )}

      {result !== undefined && correction && (
        <div className={`quiz-feedback quiz-feedback--${result ? "correct" : "incorrect"}`}>
          {result ? <CheckIcon size={16} /> : <CrossIcon size={16} />}
          <div className="quiz-feedback__text">
            {result ? t("quizzes.correct") : <ExpectedAnswer part={part} correction={correction} cards={cards} />}
          </div>
        </div>
      )}
    </div>
  );
}

/** La bonne réponse en clair, sous une sous-question manquée. */
function ExpectedAnswer({
  part,
  correction,
  cards,
}: {
  part: DailyPart;
  correction: DailyCorrection;
  cards: Record<string, DailyCard>;
}) {
  const { t } = useTranslation();
  let text = "";
  if (part.type === "single" || part.type === "multiple") {
    text = (part.options ?? [])
      .filter((option) => correction.correctOptionIds?.includes(option.id))
      .map((option) => option.text)
      .join(", ");
  } else if (part.type === "boolean") {
    text = t(correction.correctBoolean ? "dailyQuiz.yes" : "dailyQuiz.no");
  } else if (part.type === "number") {
    text = String(correction.correctNumber ?? "");
  } else if (part.type === "text") {
    text = correction.correctText ?? "";
  } else {
    text = [...new Set((correction.correctCardIds ?? []).map((id) => cards[id]?.name).filter(Boolean))].join(", ");
  }
  return <>{t("dailyQuiz.expected", { answer: text })}</>;
}

/**
 * Sous-question « carte » : parmi une sélection (vignettes), ou dans tout le
 * catalogue du jeu (recherche par nom).
 */
function CardChoice({
  part,
  value,
  onChange,
  disabled,
  cards,
  correct,
  gameSlug,
  onCardClick,
}: {
  part: DailyPart;
  value?: string;
  onChange: (value: string) => void;
  disabled: boolean;
  cards: Record<string, DailyCard>;
  correct?: string[];
  gameSlug: string;
  onCardClick: (cardId: string, name: string) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DailyCard[]>([]);
  const [picked, setPicked] = useState<DailyCard | null>(null);
  const selection = part.cardIds ?? [];

  useEffect(() => {
    if (selection.length || disabled || query.trim().length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      searchCards(gameSlug, { searchQuery: query.trim(), limit: 12 })
        .then((page) => {
          if (cancelled) return;
          // Une seule impression par nom : la bonne réponse les accepte toutes.
          const seen = new Set<string>();
          setResults(
            page.cards
              .filter((card) => (seen.has(card.name) ? false : (seen.add(card.name), true)))
              .map((card) => ({ id: card.id, name: card.name, image: card.image })),
          );
        })
        .catch(() => !cancelled && setResults([]));
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, gameSlug, disabled, selection.length]);

  const chosen = value ? (cards[value] ?? (picked?.id === value ? picked : null)) : null;
  const correctSet = useMemo(() => new Set(correct ?? []), [correct]);

  if (selection.length) {
    return (
      <div className="daily-cards">
        {selection.map((id) => {
          const card = cards[id];
          const good = correct ? correctSet.has(id) : false;
          const bad = !!correct && !good && value === id;
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              aria-pressed={value === id}
              className={`daily-card${value === id ? " daily-card--checked" : ""}${good ? " daily-card--good" : ""}${bad ? " daily-card--bad" : ""}`}
              onClick={() => onChange(id)}
            >
              {card?.image ? <CachedImage src={card.image} alt="" className="daily-card__image" /> : <span className="daily-card__image" />}
              <span className="daily-card__name">{card?.name ?? id}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="daily-card-search">
      {chosen && (
        <button type="button" className="daily-card-search__chosen" onClick={() => onCardClick(chosen.id, chosen.name)}>
          {chosen.image && <CachedImage src={chosen.image} alt="" className="daily-card-search__thumb" />}
          <span>{chosen.name}</span>
        </button>
      )}
      {!disabled && (
        <>
          <input
            type="search"
            className="quiz-question__input"
            value={query}
            placeholder={t("dailyQuiz.cardSearch")}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(e) => setQuery(e.currentTarget.value)}
          />
          {results.length > 0 && (
            <div className="daily-card-search__results">
              {results.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className={`list-row daily-card-search__row${value === card.id ? " daily-card-search__row--checked" : ""}`}
                  onClick={() => {
                    setPicked(card);
                    onChange(card.id);
                    setQuery("");
                  }}
                >
                  {card.image && <CachedImage src={card.image} alt="" className="daily-card-search__thumb" />}
                  <span className="list-row__title">{card.name}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Contester la réponse : ce qui semble faux, et la réponse proposée. */
function ContestSheet({
  questionId,
  onClose,
  onSent,
}: {
  questionId: string;
  onClose: () => void;
  onSent: () => void;
}) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [proposed, setProposed] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = reason.trim().length >= 10;
  const titleId = `contest-title-${questionId}`;
  // Pendant l'envoi, la feuille reste ouverte : sa réponse (ou son erreur) doit se voir.
  const close = () => {
    if (!saving) onClose();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  function submit() {
    if (!valid || saving) return;
    setSaving(true);
    setError(null);
    contestDailyQuestion(questionId, {
      reason: reason.trim(),
      ...(proposed.trim() ? { proposed: proposed.trim() } : {}),
    })
      .then(onSent)
      .catch((err: unknown) => setError(t(dailyQuizErrorKey(err))))
      .finally(() => setSaving(false));
  }

  return (
    <div className="sheet-overlay" onClick={close}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 id={titleId} className="form-sheet__title">{t("dailyQuiz.contest.title")}</h2>
          <p className="muted">{t("dailyQuiz.contest.intro")}</p>
          <label className="field">
            <span className="field__label">{t("dailyQuiz.contest.reason")}</span>
            <textarea
              rows={5}
              value={reason}
              maxLength={2000}
              onChange={(e) => setReason(e.currentTarget.value)}
              placeholder={t("dailyQuiz.contest.reasonPlaceholder")}
            />
          </label>
          <label className="field">
            <span className="field__label">{t("dailyQuiz.contest.proposed")}</span>
            <input type="text" value={proposed} maxLength={500} onChange={(e) => setProposed(e.currentTarget.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn btn--grad" disabled={!valid || saving} onClick={submit}>
            {saving ? t("common.loading") : t("dailyQuiz.contest.submit")}
          </button>
          <p className="muted form-sheet__note">{t("dailyQuiz.contest.note")}</p>
        </div>
      </div>
    </div>
  );
}
