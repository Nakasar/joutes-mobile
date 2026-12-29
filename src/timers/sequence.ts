/**
 * Un minuteur de table : une suite d'étapes chronométrées qui s'enchaînent.
 *
 * L'état retient l'**heure de fin** de l'étape en cours plutôt qu'un compteur
 * qu'on décrémente : un onglet en arrière-plan, un téléphone verrouillé ou un
 * rechargement ne font donc pas dériver le temps, et `advance` rattrape d'un
 * coup les étapes écoulées entre-temps.
 *
 * Module pur : l'heure est toujours donnée par l'appelant.
 */

export type TimerPhase = "leaders" | "booster1" | "booster2" | "booster3" | "deckBuilding" | "free";

/** Ce qu'on fait pendant une étape ; `main` pour une phase d'un seul tenant. */
export type TimerStepKind = "pick" | "lastCard" | "review" | "setAside" | "main";

export type TimerStep = {
  phase: TimerPhase;
  kind: TimerStepKind;
  seconds: number;
  /** Cartes que chacun a en main au début du choix. */
  cards?: number;
  /** Rang du choix dans la phase, et combien elle en compte. */
  pick?: number;
  picks?: number;
  /** Vers qui l'on passe le reste après ce choix. */
  pass?: "left" | "right";
  /**
   * L'étape attend qu'on la lance, même en enchaînement automatique : la table
   * a quelque chose à faire avant (ouvrir un booster, changer de place).
   */
  hold?: boolean;
};

export type TimerState = {
  index: number;
  /** Heure de fin de l'étape (ms), tant que le minuteur tourne. */
  endsAt: number | null;
  /** Temps restant (ms) quand il ne tourne pas. */
  remainingMs: number;
};

export function initialTimer(steps: readonly TimerStep[]): TimerState {
  return stoppedAt(steps, 0);
}

function stoppedAt(steps: readonly TimerStep[], index: number): TimerState {
  return { index, endsAt: null, remainingMs: steps[index].seconds * 1000 };
}

function runningAt(steps: readonly TimerStep[], index: number, from: number): TimerState {
  const remainingMs = steps[index].seconds * 1000;
  return { index, endsAt: from + remainingMs, remainingMs };
}

export function remainingMs(state: TimerState, now: number): number {
  return state.endsAt === null ? state.remainingMs : Math.max(0, state.endsAt - now);
}

/** La dernière étape est allée à son terme. */
export function isFinished(steps: readonly TimerStep[], state: TimerState): boolean {
  return state.endsAt === null && state.remainingMs === 0 && state.index === steps.length - 1;
}

/** Lance ou reprend. */
export function startTimer(steps: readonly TimerStep[], state: TimerState, now: number): TimerState {
  if (state.endsAt !== null || isFinished(steps, state)) return state;
  return { ...state, endsAt: now + state.remainingMs };
}

export function pauseTimer(state: TimerState, now: number): TimerState {
  if (state.endsAt === null) return state;
  return { ...state, endsAt: null, remainingMs: remainingMs(state, now) };
}

/** Va au début d'une étape ; un minuteur qui tournait continue de tourner. */
export function goToStep(steps: readonly TimerStep[], state: TimerState, index: number, now: number): TimerState {
  const target = Math.min(Math.max(index, 0), steps.length - 1);
  return state.endsAt === null ? stoppedAt(steps, target) : runningAt(steps, target, now);
}

/**
 * Fait passer le temps. Rend le même objet tant qu'aucune étape n'est échue.
 * Sans enchaînement automatique, l'étape suivante s'affiche et attend qu'on la
 * lance : la table a le temps de se passer les cartes. Avec, elle part de la
 * fin de la précédente, pas de l'instant du rendu : les retards ne s'additionnent pas.
 */
export function advanceTimer(
  steps: readonly TimerStep[],
  state: TimerState,
  now: number,
  autoAdvance: boolean,
): TimerState {
  let current = state;
  while (current.endsAt !== null && current.endsAt <= now) {
    const next = current.index + 1;
    if (next >= steps.length) {
      return { index: current.index, endsAt: null, remainingMs: 0 };
    }
    if (!autoAdvance || steps[next].hold) return stoppedAt(steps, next);
    current = runningAt(steps, next, current.endsAt);
  }
  return current;
}

/** Les phases dans l'ordre, avec la place et la durée de chacune. */
export function timerPhases(steps: readonly TimerStep[]): { phase: TimerPhase; from: number; to: number; seconds: number }[] {
  const phases: { phase: TimerPhase; from: number; to: number; seconds: number }[] = [];
  steps.forEach((step, index) => {
    const last = phases[phases.length - 1];
    if (last?.phase === step.phase) {
      last.to = index;
      last.seconds += step.seconds;
    } else {
      phases.push({ phase: step.phase, from: index, to: index, seconds: step.seconds });
    }
  });
  return phases;
}

/** Relit un état enregistré ; `null` s'il ne correspond plus à ces étapes. */
export function parseTimerState(steps: readonly TimerStep[], raw: unknown): TimerState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { index, endsAt, remainingMs: rest } = raw as Record<string, unknown>;
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= steps.length) return null;
  const max = steps[index].seconds * 1000;
  if (typeof rest !== "number" || !(rest >= 0 && rest <= max)) return null;
  if (endsAt !== null && (typeof endsAt !== "number" || !Number.isFinite(endsAt))) return null;
  return { index, endsAt, remainingMs: rest };
}

/** « 1:05 », arrondi à la seconde supérieure : 0:00 veut dire que c'est fini. */
export function formatCountdown(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}
