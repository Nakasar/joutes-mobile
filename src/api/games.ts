import { api } from "./client";
import { endpoints } from "./endpoints";
import type { Game, GameLive, GameSocialPost, GameSummary } from "./types";
import { getMeta, listMeta } from "../lib/offline-store";
import { withCache } from "../lib/response-cache";

/** Sans réseau ni liste mémorisée, les jeux téléchargés tiennent lieu de catalogue. */
export function listGames(): Promise<GameSummary[]> {
  return withCache(
    "games:list",
    () => api.get<GameSummary[]>(endpoints.games.list),
    async () => {
      const games = (await listMeta()).flatMap((meta) => (meta.game ? [meta.game] : []));
      return games.length > 0 ? games : null;
    },
  );
}

/** Sans réseau ni fiche mémorisée, celle de l'export téléchargé (`GET /games/{id}/exports`). */
export async function getGame(idOrSlug: string): Promise<Game> {
  const game = await withCache(
    `games:detail:${idOrSlug}`,
    () => api.get<Game>(endpoints.games.detail(idOrSlug)),
    async () => (await getMeta(idOrSlug))?.game ?? null,
  );
  // La liste porte `_id`, la fiche `id` : les écrans lisent `_id`.
  return game._id ? game : { ...game, _id: String(game.id ?? "") };
}

/**
 * Le direct de l'éditeur — `GET /games/{id}/live`.
 *
 * **Sans cache** : c'est le seul contenu périssable de la fiche, et servir un
 * direct terminé depuis IndexedDB serait pire que ne rien montrer.
 */
export function getGameLive(idOrSlug: string): Promise<GameLive | null> {
  return api.get<{ live: GameLive | null }>(endpoints.games.live(idOrSlug)).then((r) => r.live);
}

/**
 * Les publications de l'éditeur — `GET /games/{id}/social-posts`.
 *
 * `withCache` : elles ne bougent que deux fois par jour, au rythme de la
 * collecte, et se relisent hors ligne comme le reste de la fiche. Un jeu sans
 * fanion `socialFeed` répond 404 : l'appelant le sait et ne demande pas.
 */
export function listGameSocialPosts(idOrSlug: string, limit?: number): Promise<GameSocialPost[]> {
  return withCache(`games:social:${idOrSlug}:${limit ?? ""}`, () =>
    api
      .get<{ posts: GameSocialPost[] }>(endpoints.games.socialPosts(idOrSlug), limit ? { limit } : undefined)
      .then((r) => r.posts ?? []),
  );
}
