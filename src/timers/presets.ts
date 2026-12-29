import type { TimerPhase, TimerStep } from "./sequence.ts";

/**
 * Les minuteurs propres à chaque jeu. Un jeu qui active la fonctionnalité sans
 * figurer ici garde le minuteur libre, commun à tous.
 *
 * Copie de `lib/timers/` du site (joutes-app) : une étape changée là-bas se
 * reprend ici. Tout est dans le code pour marcher sans réseau.
 */

/**
 * Draft de Star Wars: Unlimited. Les étapes d'un booster sont celles du
 * dépôt Nakasar/swu-draft-timer ; les temps de choix,
 * de révision, des leaders et de construction du deck sont ceux du jeu
 * compétitif dans le règlement des tournois v1.4 (11/07/2025), sections 2.3.2 et 2.3.2.1.
 */
const SWU_LEADER_SECONDS: readonly [cards: number, seconds: number][] = [
  [3, 15],
  [2, 10],
];
const SWU_CARD_SECONDS: readonly [cards: number, seconds: number][] = [
  [14, 60],
  [13, 40],
  [12, 40],
  [11, 30],
  [10, 30],
  [9, 25],
  [8, 25],
  [7, 20],
  [6, 15],
  [5, 10],
  [4, 10],
  [3, 5],
  [2, 5],
];
/** La dernière carte se prend sans choisir. */
const SWU_LAST_CARD_SECONDS = 3;
/** Pour revoir les cartes déjà choisies. */
const SWU_REVIEW_SECONDS = 30;
/** Cartes mises de côté, prise du booster suivant. */
const SWU_SET_ASIDE_SECONDS = 10;
const SWU_DECK_BUILDING_SECONDS = 30 * 60;

function picks(phase: TimerPhase, times: readonly [cards: number, seconds: number][], pass: "left" | "right"): TimerStep[] {
  return times.map(([cards, seconds], index) => ({
    phase,
    kind: "pick",
    seconds,
    cards,
    pick: index + 1,
    picks: times.length,
    pass,
  }));
}

function swuBooster(phase: TimerPhase, pass: "left" | "right"): TimerStep[] {
  return [
    ...picks(phase, SWU_CARD_SECONDS, pass),
    { phase, kind: "lastCard", seconds: SWU_LAST_CARD_SECONDS },
    { phase, kind: "review", seconds: SWU_REVIEW_SECONDS },
    { phase, kind: "setAside", seconds: SWU_SET_ASIDE_SECONDS },
  ];
}

const [firstPick, ...restOfFirstBooster] = swuBooster("booster1", "left");

export const SWU_DRAFT_STEPS: readonly TimerStep[] = [
  ...picks("leaders", SWU_LEADER_SECONDS, "right"),
  { ...firstPick, hold: true },
  ...restOfFirstBooster,
  ...swuBooster("booster2", "right"),
  ...swuBooster("booster3", "left"),
  { phase: "deckBuilding", kind: "main", seconds: SWU_DECK_BUILDING_SECONDS, hold: true },
];

export type TimerPresetId = "swuDraft" | "free";

export type GameTimers = {
  presets: TimerPresetId[];
  /** Durées proposées par le minuteur libre, en minutes ; la première sert au départ. */
  freeMinutes: number[];
};

const GAME_TIMERS = new Map<string, GameTimers>([
  // 55 min : ronde en deux manches gagnantes ; 30 min : construction du deck.
  ["swu", { presets: ["swuDraft", "free"], freeMinutes: [55, 30, 10, 3] }],
]);

export function timersForGame(slug: string | null | undefined): GameTimers {
  return GAME_TIMERS.get(slug ?? "") ?? { presets: ["free"], freeMinutes: [50, 30, 10, 5] };
}

/** Un jeu dont les minuteurs vont au-delà du minuteur libre. */
export function hasOwnTimers(slug: string): boolean {
  return GAME_TIMERS.has(slug);
}

export const MAX_FREE_MINUTES = 300;

/** Les étapes du minuteur libre : une seule, de la durée choisie. */
export function freeSteps(minutes: number): TimerStep[] {
  const whole = Number.isFinite(minutes) ? Math.round(minutes) : 1;
  return [{ phase: "free", kind: "main", seconds: Math.min(Math.max(whole, 1), MAX_FREE_MINUTES) * 60 }];
}
