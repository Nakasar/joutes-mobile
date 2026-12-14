import { api } from "./client";
import { endpoints } from "./endpoints";
import type { SearchResponse } from "./types";

/**
 * La recherche globale — `GET /search`.
 *
 * **Sans cache** : la question fait toute la réponse, et l'écran ne relance
 * pas deux fois la même frappe. Une question de moins de deux caractères ne
 * part pas : l'API répondrait cinq listes vides, autant se les épargner.
 */
export async function searchAll(query: string): Promise<SearchResponse> {
  const q = query.trim();
  if (q.length < 2) return EMPTY;
  return api.get<SearchResponse>(endpoints.search, { q });
}

export const EMPTY: SearchResponse = { games: [], cards: [], lairs: [], events: [], rules: [] };

/**
 * Les cartes seules, celles d'un jeu si on le donne — `GET /search?only=cards`.
 * C'est la recherche de l'éditeur de texte quand on tape « [[ ».
 */
export async function searchCards(query: string, game?: string): Promise<SearchResponse["cards"]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const params: Record<string, string> = { q, only: "cards" };
  if (game) params.game = game;
  return (await api.get<SearchResponse>(endpoints.search, params)).cards;
}
