import { api } from "./client";
import { endpoints } from "./endpoints";
import { currentLocale } from "../i18n";

/**
 * Quiz du jour : chaque jour, une question de règles par jeu (minuit, heure de
 * Paris), plus une question bonus réservée à Joutes Expert. Le serveur ne rend
 * les bonnes réponses qu'une fois la réponse donnée ; une question passée se
 * rejoue depuis les archives, sans compter pour la série.
 */

export type DailyPartType = "single" | "multiple" | "boolean" | "number" | "text" | "card";

export interface DailyPart {
  id: string;
  type: DailyPartType;
  prompt: string;
  options?: { id: string; text: string }[];
  /** Sous-question « carte » : la sélection proposée ; vide = tout le catalogue. */
  cardIds?: string[];
}

export interface DailyCorrection {
  correctOptionIds?: string[];
  correctBoolean?: boolean;
  correctNumber?: number;
  correctText?: string;
  correctCardIds?: string[];
}

export type DailyAnswerValue = string | string[] | number | boolean;

export interface DailyQuestion {
  id: string;
  gameId: string;
  title: string;
  situation: string;
  parts: DailyPart[];
  difficulty: 1 | 2 | 3;
  expertOnly: boolean;
  usedOn?: string;
  lang: string;
  machineTranslated: boolean;
  originalLang: string;
  reveal?: {
    explanation: string;
    ruleRefs: string[];
    corrections: Record<string, DailyCorrection>;
    source: { kind: "manual" } | { kind: "ruling"; errataId: string };
    stats: { answered: number; found: number };
    confirmations: number;
  };
  mine?: {
    answers: Record<string, DailyAnswerValue>;
    results: Record<string, boolean>;
    found: boolean;
    counted: boolean;
    confirmed: boolean;
    contested: boolean;
  };
}

export interface DailyCard {
  id: string;
  name: string;
  image?: string;
}

export interface DailyStreak {
  current: number;
  best: number;
  answered: number;
  found: number;
}

export interface DailySubscriptionChannels {
  push: boolean;
  discord: boolean;
}

export interface DailySubscription {
  kind: "daily-rules-quiz";
  gameId: string;
  channels: DailySubscriptionChannels;
  /** Heure d'envoi, de 0 à 23, heure de Paris. */
  hour: number;
}

export interface DailyToday {
  game: { id: string; slug: string; name: string; icon?: string };
  day: string;
  question: DailyQuestion | null;
  /** Question bonus Joutes Expert du jour : verrouillée pour qui n'est pas abonné. */
  expert: { locked: true } | { locked: false; question: DailyQuestion } | null;
  streak: DailyStreak | null;
  subscription: DailySubscription | null;
  cards: Record<string, DailyCard>;
  cardIdByName?: Record<string, string>;
  isExpert: boolean;
}

export interface DailyQuestionResponse {
  question: DailyQuestion;
  cards: Record<string, DailyCard>;
  cardIdByName?: Record<string, string>;
}

export interface DailyAnswerResponse extends DailyQuestionResponse {
  already: boolean;
  streak: DailyStreak | null;
}

export interface DailyArchiveItem {
  id: string;
  title: string;
  day: string;
  difficulty: 1 | 2 | 3;
  expertOnly: boolean;
  successRate: number | null;
  answered: number;
  mine: { found: boolean } | null;
}

export interface DailyArchivePage {
  items: DailyArchiveItem[];
  next: string | null;
  prev: string | null;
  total: number;
}

export interface DailySubscriptionItem extends DailySubscription {
  game: { id: string; slug: string; name: string; icon?: string } | null;
  streak: { current: number; best: number } | null;
}

const lang = () => currentLocale().slice(0, 2);

export function getDailyToday(gameIdOrSlug: string): Promise<DailyToday> {
  return api.get<DailyToday>(endpoints.dailyQuiz.today(gameIdOrSlug), { lang: lang() });
}

/** Archives, plus récentes d'abord, par curseur (`after` = page suivante). */
export function listDailyArchive(
  gameIdOrSlug: string,
  after: string | null,
  limit = 20,
): Promise<DailyArchivePage> {
  return api.get<DailyArchivePage>(endpoints.dailyQuiz.archive(gameIdOrSlug), {
    lang: lang(),
    limit,
    after: after ?? undefined,
  });
}

export function getDailyQuestion(questionId: string): Promise<DailyQuestionResponse> {
  return api.get<DailyQuestionResponse>(endpoints.dailyQuiz.question(questionId), { lang: lang() });
}

export function answerDailyQuestion(
  questionId: string,
  answers: Record<string, DailyAnswerValue>,
): Promise<DailyAnswerResponse> {
  return api.post<DailyAnswerResponse>(endpoints.dailyQuiz.answer(questionId), { answers }, {
    lang: lang(),
  });
}

export function confirmDailyQuestion(questionId: string): Promise<{ confirmed: true }> {
  return api.post<{ confirmed: true }>(endpoints.dailyQuiz.confirm(questionId));
}

export function contestDailyQuestion(
  questionId: string,
  input: { reason: string; proposed?: string },
): Promise<{ contested: true }> {
  return api.post<{ contested: true }>(endpoints.dailyQuiz.contest(questionId), input);
}

export function listDailySubscriptions(): Promise<{ items: DailySubscriptionItem[] }> {
  return api.get<{ items: DailySubscriptionItem[] }>(endpoints.dailyQuiz.subscriptions);
}

export function saveDailySubscription(
  input: Omit<DailySubscription, "kind">,
): Promise<{ subscription: DailySubscription }> {
  return api.put<{ subscription: DailySubscription }>(endpoints.dailyQuiz.subscriptions, {
    kind: "daily-rules-quiz",
    ...input,
  });
}

export function deleteDailySubscription(gameId: string): Promise<{ deleted: boolean }> {
  return api.delete<{ deleted: boolean }>(endpoints.dailyQuiz.subscriptions, {
    kind: "daily-rules-quiz",
    gameId,
  });
}

/** Une sous-question a-t-elle reçu une réponse exploitable ? */
export function isPartAnswered(part: DailyPart, value: DailyAnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (part.type === "multiple") return Array.isArray(value) && value.length > 0;
  if (part.type === "boolean") return typeof value === "boolean";
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}
