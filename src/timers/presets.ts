import type { TimerPhase, TimerStep } from "./sequence.ts";

/**
 * Les minuteurs propres à chaque jeu. Le minuteur libre est commun à tous.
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
const LAST_CARD_SECONDS = 3;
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
    { phase, kind: "lastCard", seconds: LAST_CARD_SECONDS },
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

/**
 * Draft des autres jeux de cartes : trois boosters, passés à gauche, à droite
 * puis à gauche. Les temps sont ceux par défaut du règlement des tournois de
 * Magic (annexe B, tableau relevé en décembre 2026). Riftbound décrit le même
 * déroulé (TR 602.4.b) sans donner de temps. Le nombre de cartes à choisir
 * dépend du jeu : il se règle, et le tableau se lit à partir de lui.
 */
const DRAFT_CARD_SECONDS: readonly [cards: number, seconds: number][] = [
  [15, 40],
  [14, 40],
  [13, 35],
  [12, 30],
  [11, 25],
  [10, 25],
  [9, 20],
  [8, 20],
  [7, 15],
  [6, 10],
  [5, 10],
  [4, 5],
  [3, 5],
  [2, 5],
];
/** Entre deux boosters : une minute, puis trente secondes de plus. */
const DRAFT_REVIEW_SECONDS = [60, 90];
const DRAFT_DECK_BUILDING_SECONDS = 25 * 60;

/** Les tailles de booster proposées, dans les bornes du tableau. */
export const DRAFT_BOOSTER_CARDS: readonly number[] = [10, 11, 12, 13, 14, 15];
const DEFAULT_BOOSTER_CARDS = 14;

export function draftSteps(cards: number): TimerStep[] {
  const size = DRAFT_BOOSTER_CARDS.includes(cards) ? cards : DEFAULT_BOOSTER_CARDS;
  const times = DRAFT_CARD_SECONDS.filter(([left]) => left <= size);
  const booster = (phase: TimerPhase, pass: "left" | "right", reviewSeconds?: number): TimerStep[] => {
    const [first, ...rest] = picks(phase, times, pass);
    return [
      // La table ouvre le booster avant de lancer.
      { ...first, hold: true },
      ...rest,
      { phase, kind: "lastCard", seconds: LAST_CARD_SECONDS },
      ...(reviewSeconds ? [{ phase, kind: "review", seconds: reviewSeconds } as const] : []),
    ];
  };
  return [
    ...booster("booster1", "left", DRAFT_REVIEW_SECONDS[0]),
    ...booster("booster2", "right", DRAFT_REVIEW_SECONDS[1]),
    ...booster("booster3", "left"),
    { phase: "deckBuilding", kind: "main", seconds: DRAFT_DECK_BUILDING_SECONDS, hold: true },
  ];
}

export type TimerPresetId = "swuDraft" | "draft" | "free";

export type GameTimers = {
  presets: TimerPresetId[];
  /** Durées proposées par le minuteur libre, en minutes ; la première sert au départ. */
  freeMinutes: number[];
  /** Cartes à choisir dans un booster, au départ du draft générique. */
  boosterCards: number;
};

/** 55 min : ronde de Star Wars: Unlimited en deux manches gagnantes ; 30 min : construction du deck. */
const SWU_TIMERS: GameTimers = { presets: ["swuDraft", "free"], freeMinutes: [55, 30, 10, 3], boosterCards: DEFAULT_BOOSTER_CARDS };

/** Un booster de Riftbound compte 14 cartes, moins la rune ou le jeton qu'on en retire (TR 602.4.b.2.a). */
const BOOSTER_CARDS = new Map([["riftbound", 13]]);

/** Star Wars: Unlimited a son draft, les autres jeux de cartes le draft générique, tous le minuteur libre. */
export function timersForGame(slug: string | null | undefined, type?: string | null): GameTimers {
  if (slug === "swu") return SWU_TIMERS;
  return {
    presets: type === "TCG" ? ["draft", "free"] : ["free"],
    freeMinutes: [50, 30, 10, 5],
    boosterCards: BOOSTER_CARDS.get(slug ?? "") ?? DEFAULT_BOOSTER_CARDS,
  };
}

export const MAX_FREE_MINUTES = 300;

/** Les étapes du minuteur libre : une seule, de la durée choisie. */
export function freeSteps(minutes: number): TimerStep[] {
  const whole = Number.isFinite(minutes) ? Math.round(minutes) : 1;
  return [{ phase: "free", kind: "main", seconds: Math.min(Math.max(whole, 1), MAX_FREE_MINUTES) * 60 }];
}

/** Les étapes d'un minuteur, avec ce que la table a réglé. */
export function presetSteps(preset: TimerPresetId, { minutes, cards }: { minutes: number; cards: number }): readonly TimerStep[] {
  if (preset === "swuDraft") return SWU_DRAFT_STEPS;
  return preset === "draft" ? draftSteps(cards) : freeSteps(minutes);
}
