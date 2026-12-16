import type { UndoAsk, UndoEnd } from "./useGameSocket";
import type { EngineAction, EngineTold, EngineUpdate } from "../engine/types";

/**
 * Ce que la table reçoit, d'où que vienne la partie : le moteur chargé dans le
 * navigateur (contre l'IA) ou le serveur de parties (en ligne).
 */
export type GameFeed = {
  status: "loading" | "ready" | "reconnecting" | "error";
  /** Message du moteur ou du serveur, tel quel. */
  error: string | null;
  update: EngineUpdate | null;
  /** Tout le récit depuis le début de la partie. */
  journal: EngineTold[];
  /** Mon siège, ou `null` pour un spectateur. */
  seat: number | null;
  /** Sièges dont le joueur est déconnecté (en ligne seulement). */
  away: number[];
  act: (action: EngineAction) => void;
  /**
   * La table raconte encore ce qui vient de se passer : les robots joués dans
   * le navigateur attendent avant leur coup suivant. Absent en ligne, où la
   * partie avance au rythme du serveur.
   */
  hold?: (busy: boolean) => void;
  /**
   * Fait jouer tout de suite le coup suivant d'une IA, même retenue : le pas à
   * pas d'une partie entre IA mise en pause. Absent en ligne.
   */
  step?: () => void;
  /**
   * Annule mon dernier coup : tout de suite contre l'IA, après l'accord des
   * autres joueurs en ligne. Absent quand il n'y a rien à annuler.
   */
  undo?: () => void;
  /** En ligne : la demande d'annulation en cours, et ma réponse à celle-ci. */
  undoAsk?: UndoAsk | null;
  answerUndo?: (accept: boolean) => void;
  /** En ligne : la dernière demande close (coup annulé ou refusé). */
  undoEnd?: UndoEnd | null;
  /** Change à chaque annulation : le récit repart de l'état rouvert. */
  epoch?: number;
};

/** Le journal ne garde que ce qui se raconte. */
export function appendJournal(journal: EngineTold[], events: EngineTold[]): EngineTold[] {
  const told = events.filter((event) => event.text);
  return told.length === 0 ? journal : [...journal, ...told];
}
