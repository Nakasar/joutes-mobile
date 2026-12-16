/**
 * Annuler son dernier coup dans une partie jouée dans le navigateur.
 *
 * Le journal d'une partie (`record.actions`, une paire `[siège, action]` par
 * réponse donnée au moteur) suffit à la refaire à l'identique. Annuler, c'est
 * le couper juste avant le dernier coup du joueur, réponses des robots
 * comprises, puis rouvrir la partie depuis ce journal raccourci.
 *
 * Un coup peut demander plusieurs réponses (jouer une carte, choisir sa cible,
 * payer). On note donc, à chaque réponse du joueur, si elle ouvrait un coup
 * (`marks`, places dans le journal) : l'annulation revient au dernier de ces
 * débuts, et non au milieu d'une déclaration.
 */

export type RecordedAction = readonly [number, unknown];

/**
 * Les questions qui ouvrent un coup, jeu par jeu (le nom de la question du
 * moteur, en minuscules et sans soulignés). Les autres (cible, paiement,
 * « peut ») ne font que le compléter.
 */
export const MOVE_STARTS = {
  riftbound: ["mulligan", "priority"],
  swu: ["initiative", "mulligan", "setupresource", "turn", "regroupresource", "whofirst"],
  cyberpunk: ["firstplayer", "mulligan", "rollin", "main", "react"],
  neuro: ["mulligan", "drawinstall", "forcequit", "deploy", "swift", "attackers", "blockers"],
  dnp: ["fighter", "support", "announce"],
} as const satisfies Record<string, readonly string[]>;

export type UndoGame = keyof typeof MOVE_STARTS;

/** Le nom d'une question du moteur : `"priority"`, `{ priority: … }`, `"PlayLocation"`… */
export function questionName(kind: unknown): string | null {
  const raw =
    typeof kind === "string" ? kind : kind && typeof kind === "object" ? (Object.keys(kind)[0] ?? null) : null;
  return raw ? raw.replace(/_/g, "").toLowerCase() : null;
}

/** La réponse à cette question ouvre-t-elle un coup ? */
export function opensMove(game: UndoGame, kind: unknown): boolean {
  const name = questionName(kind);
  return name !== null && (MOVE_STARTS[game] as readonly string[]).includes(name);
}

/**
 * Note la réponse que le joueur vient de donner. `at` est la place qu'elle a
 * prise dans le journal (sa longueur avant la réponse).
 */
export function noteMove(marks: readonly number[], at: number, opening: boolean): number[] {
  const kept = marks.filter((mark) => mark < at);
  return opening ? [...kept, at] : kept;
}

/**
 * Où couper le journal pour annuler le dernier coup de `seat` : la longueur à
 * garder, ou `null` s'il n'a encore rien joué. Sans repère (partie commencée
 * avant cette fonction), on recule d'une réponse à la fois.
 */
export function undoPoint(
  actions: readonly RecordedAction[],
  seat: number,
  marks: readonly number[] = [],
): number | null {
  let last = -1;
  for (let at = actions.length - 1; at >= 0; at -= 1) {
    if (actions[at]?.[0] === seat) {
      last = at;
      break;
    }
  }
  if (last < 0) return null;
  // Le dernier début de coup avant (ou à) la dernière réponse du joueur.
  for (let index = marks.length - 1; index >= 0; index -= 1) {
    const mark = marks[index];
    if (mark <= last && actions[mark]?.[0] === seat) return mark;
  }
  return last;
}

/** Les repères qui restent valables dans un journal coupé à `length`. */
export function marksWithin(marks: readonly number[] | undefined, length: number): number[] {
  return (marks ?? []).filter((mark) => Number.isInteger(mark) && mark >= 0 && mark < length);
}
