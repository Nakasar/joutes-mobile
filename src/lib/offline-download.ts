import { getExportInfo } from "../api/exports";
import { getGame } from "../api/games";
import { getFetch } from "../api/http";
import type { GameExport, OfflineMeta } from "../api/types";
import { prefetchImage } from "./image-cache";
import { gameFromExport } from "./offline-game";
import { saveExport } from "./offline-store";

/**
 * Télécharge et stocke localement les données hors ligne d'un jeu :
 * 1. `GET /games/{slug}/exports` → URL + taille + date du document ;
 * 2. téléchargement du document JSON (règles FR/EN, cartes, erratas) ;
 * 3. écriture dans IndexedDB avec ses métadonnées et la fiche du jeu, dont
 *    l'icône et la bannière sont gardées aussi.
 *
 * Lecture bufferisée (pas de dépendance au streaming de la réponse) pour rester
 * compatible avec le transport HTTP natif de Tauri sur iOS/Android.
 */
export async function downloadGameData(
  slug: string,
  name: string,
): Promise<OfflineMeta> {
  const info = await getExportInfo(slug);

  const fetch = await getFetch();
  const response = await fetch(info.url);
  if (!response.ok) {
    throw new Error(`Téléchargement impossible (${response.status}).`);
  }

  const text = await response.text();
  let data: GameExport;
  try {
    data = JSON.parse(text) as GameExport;
  } catch {
    throw new Error("Document d'export illisible.");
  }

  const meta: OfflineMeta = {
    slug,
    name,
    size: info.size || text.length,
    generatedAt: info.generatedAt,
    downloadedAt: new Date().toISOString(),
    game: gameFromExport(data) ?? undefined,
  };
  await saveExport(meta, data);
  await Promise.all([
    ...[meta.game?.icon, meta.game?.banner].map((url) => (url ? prefetchImage(url) : undefined)),
    // Une fiche déjà mémorisée passe avant celle de l'export : on la met à jour,
    // pour ne pas montrer hors ligne des fonctionnalités d'avant ce téléchargement.
    getGame(slug).catch(() => undefined),
  ]);
  return meta;
}
