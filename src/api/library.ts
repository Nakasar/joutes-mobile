import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * La librairie de ressources partagées : scénarios maison, aides de jeu,
 * guides, plans, prétirés… La v1 mobile lit, télécharge et met en favori ;
 * publier et noter se font sur le site (décision du 2026-12-12).
 *
 * Pas de cache : une liste filtrée s'empile page par page, et une fiche se
 * relit pour avoir ses compteurs à jour.
 */

export const RESOURCE_KINDS = [
  "scenario",
  "aid",
  "guide",
  "houseRules",
  "maps",
  "pregens",
  "sheetTemplate",
  "mission",
] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export const LIBRARY_SORTS = ["popular", "recent", "rating", "favorites"] as const;
export type LibrarySort = (typeof LIBRARY_SORTS)[number];

export interface AuthorRef {
  id: string;
  name: string;
  avatar?: string;
  path: string;
}

export interface ResourceFile {
  id: string;
  name: string;
  /** Montrée à l'auteur seulement : les autres passent par `libraryFileUrl`. */
  url?: string;
  size: number;
  kind: "pdf" | "image" | "zip";
  label?: string;
  gmOnly?: boolean;
}

export interface LibraryResource {
  id: string;
  authorId: string;
  author?: AuthorRef;
  kind: ResourceKind;
  title: string;
  summary?: string;
  body?: string;
  gameId?: string;
  game?: { id: string; name: string; slug?: string };
  language: string;
  visibility: "public" | "unlisted" | "group" | "private";
  status: "published" | "pending" | "rejected";
  license: string;
  play?: {
    playersMin?: number;
    playersMax?: number;
    sessionsMin?: number;
    sessionsMax?: number;
    hoursMin?: number;
    hoursMax?: number;
    era?: string;
    level?: string;
    themes?: string[];
  };
  tags: string[];
  coverUrl?: string;
  files: ResourceFile[];
  links: { url: string; label: string }[];
  version: string;
  stats: { favorites: number; downloads: number; reviewCount: number; ratingSum: number };
  updatedAt: string;
}

export interface ResourcePage {
  resources: LibraryResource[];
  total: number;
  page: number;
  totalPages: number;
}

export interface LibraryReview {
  id: string;
  rating: number;
  tags: string[];
  text?: string;
  role?: "gm" | "player" | "reader";
  updatedAt: string;
  author: AuthorRef;
}

export interface CollectionEntry {
  type: "resource" | "product";
  note?: string;
  resource?: LibraryResource;
  product?: { id: string; name: string; image?: string; gameSlug?: string; gameId: string; gameName?: string };
}

export interface LibraryCollection {
  id: string;
  title: string;
  description?: string;
  owner?: AuthorRef;
  followers: number;
  /** Les entrées brutes, au propriétaire seulement ; `itemCount` pour tous. */
  items: unknown[];
  itemCount?: number;
  entries?: CollectionEntry[];
}

export interface SearchLibraryParams {
  q?: string;
  gameId?: string;
  kind?: ResourceKind;
  sort?: LibrarySort;
  page?: number;
  limit?: number;
}

export function searchLibrary(params: SearchLibraryParams): Promise<ResourcePage> {
  return api.get<ResourcePage>(endpoints.library.resources, { ...params });
}

/** La clé `k` d'un lien de partage « par lien », ajoutée à l'adresse si on l'a. */
function withKey(path: string, shareKey?: string): string {
  return shareKey ? `${path}?k=${encodeURIComponent(shareKey)}` : path;
}

export function getLibraryResource(
  resourceId: string,
  shareKey?: string,
): Promise<{
  resource: LibraryResource;
  favorite: boolean;
  isAuthor: boolean;
}> {
  return api.get(endpoints.library.resource(resourceId), shareKey ? { k: shareKey } : undefined);
}

export function setLibraryFavorite(
  resourceId: string,
  favorite: boolean,
  shareKey?: string,
): Promise<{ favorite: boolean; count: number }> {
  return favorite
    ? api.put(withKey(endpoints.library.favorite(resourceId), shareKey))
    : api.delete(endpoints.library.favorite(resourceId));
}

export function listLibraryReviews(resourceId: string, shareKey?: string): Promise<{ reviews: LibraryReview[]; total: number }> {
  return api.get(endpoints.library.reviews(resourceId), shareKey ? { k: shareKey } : undefined);
}

/**
 * L'adresse d'un fichier, demandée au site au moment de l'ouvrir : il vérifie
 * l'accès (groupe, lien, fichier meneur) et compte le téléchargement.
 */
export async function libraryFileUrl(resourceId: string, fileId: string, shareKey?: string): Promise<string> {
  const { url } = await api.get<{ url: string }>(endpoints.library.file(resourceId, fileId), {
    format: "json",
    ...(shareKey ? { k: shareKey } : {}),
  });
  return url;
}

export function listLibraryCollections(q?: string): Promise<{ collections: LibraryCollection[]; total: number }> {
  return api.get(endpoints.library.collections, q ? { q } : undefined);
}

export function getLibraryCollection(
  collectionId: string,
  shareKey?: string,
): Promise<{ collection: LibraryCollection; following: boolean }> {
  return api.get(endpoints.library.collection(collectionId), shareKey ? { k: shareKey } : undefined);
}

export function averageRating(stats: LibraryResource["stats"]): number | undefined {
  return stats.reviewCount > 0 ? Math.round((stats.ratingSum / stats.reviewCount) * 10) / 10 : undefined;
}

/**
 * Le texte découpé en passages ; ceux entre `:::meneur` (ou `:::mj`, `:::gm`)
 * et `:::` sont réservés au meneur. Même règle que le site
 * (`lib/library/model.ts`) : un bloc jamais refermé court jusqu'à la fin.
 */
export function splitGmBlocks(body: string): { gm: boolean; text: string }[] {
  const segments: { gm: boolean; text: string }[] = [];
  let current: string[] = [];
  let gm = false;
  const flush = () => {
    const text = current.join("\n").trim();
    if (text) segments.push({ gm, text });
    current = [];
  };
  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!gm && /^:::\s*(meneur|mj|gm)\s*$/i.test(trimmed)) {
      flush();
      gm = true;
      continue;
    }
    if (gm && trimmed === ":::") {
      flush();
      gm = false;
      continue;
    }
    current.push(line);
  }
  flush();
  return segments;
}
