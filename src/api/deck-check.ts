import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * Deck check par photo : l'arbitre donne la liste déclarée et photographie les
 * cartes étalées, le site lit les titres et compare. Réservé aux admins, la
 * règle est tenue par le site (`getDeckCheckAccess`).
 */

/** Jeux dont le site sait faire le deck check (repris de `lib/deck-check/games.ts`). */
export const DECK_CHECK_GAME_SLUGS = ["riftbound", "swu", "cp"];

export function isDeckCheckGame(slug: string | undefined): boolean {
  return !!slug && DECK_CHECK_GAME_SLUGS.includes(slug);
}

export interface DeckCheckAccess {
  supported: boolean;
  allowed: boolean;
  maxPhotos: number;
}

/** Une carte lue sur une photo des cartes étalées. */
export interface DeckCheckSeenCard {
  title: string;
  subtitle?: string | null;
  /** Numéro de la photo, à partir de 1. */
  photo: number;
  column?: number | null;
  legible: boolean;
  /** La carte choisie par l'arbitre pour cette lecture ; `__ignore` l'écarte. */
  forcedKey?: string | null;
}

export interface DeckCheckSpreadReading {
  cards: { title: string; subtitle: string | null; column: number | null; legible: boolean }[];
  total: number;
}

export interface DeckCheckRow {
  key: string;
  name: string;
  listed: number;
  seen: number;
  status: "ok" | "missing" | "extra";
}

export interface DeckCheckDoubt {
  index: number;
  read: string;
  photo: number;
  column?: number | null;
  candidates: { key: string; name: string }[];
}

export interface DeckCheckResult {
  rows: DeckCheckRow[];
  doubts: DeckCheckDoubt[];
  renamed: { read: string; name: string }[];
  unknownListNames: string[];
  listedTotal: number;
  seenTotal: number;
  missing: number;
  extra: number;
  conform: boolean;
}

/** Valeur de correction qui écarte une lecture (« ce n'est pas une carte »). */
export const DECK_CHECK_IGNORE = "__ignore";

export function getDeckCheckAccess(gameSlug: string): Promise<DeckCheckAccess> {
  return api.get<DeckCheckAccess>(endpoints.games.deckCheck(gameSlug));
}

export function readDeckCheckListPhoto(gameSlug: string, image: string): Promise<{ text: string }> {
  return api.post<{ text: string }>(endpoints.games.deckCheckReadList(gameSlug), { image });
}

export function readDeckCheckSpreadPhoto(gameSlug: string, image: string): Promise<DeckCheckSpreadReading> {
  return api.post<DeckCheckSpreadReading>(endpoints.games.deckCheckReadSpread(gameSlug), { image });
}

export function compareDeckCheck(
  gameSlug: string,
  list: string,
  seen: DeckCheckSeenCard[],
): Promise<DeckCheckResult> {
  return api.post<DeckCheckResult>(endpoints.games.deckCheckCompare(gameSlug), { list, seen });
}
