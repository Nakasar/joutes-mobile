import { currentLocale } from "../i18n";
import { shrinkToFile } from "../lib/photo";
import type { ExtraField, SheetOverrides, SheetValues } from "../sheets/compute";
import type { SheetOp } from "../sheets/ops";
import type { TemplateBody } from "../sheets/template";
import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * Fiches de personnages de jeu de rôle.
 *
 * Rien n'est mis en cache : une fiche change à chaque coup reçu, et une copie
 * gardée en réserve rendrait des points de vie d'une autre séance.
 */

export type CharacterVisibility = "private" | "group" | "link" | "public";

export interface CharacterSummary {
  id: string;
  ownerId: string;
  ownerName?: string;
  name: string;
  subtitle?: string;
  portrait?: string;
  gameId?: string;
  gameSlug?: string;
  gameName?: string;
  visibility: CharacterVisibility;
  playGroupId?: string;
  playGroupName?: string;
  campaignId?: string;
  campaignName?: string;
  pregen: boolean;
  archived: boolean;
  updatedAt: string;
  templateName: string;
  gauge?: { label: string; current: number; max: number | null; inverted?: boolean; color?: string };
}

export interface Character extends CharacterSummary {
  template: { id: string; version: number; locale?: "fr" | "en" };
  values: SheetValues;
  overrides: SheetOverrides;
  extraFields: ExtraField[];
  gmCanEdit: boolean;
  rev: number;
}

export interface CharacterView {
  character: Character;
  body: TemplateBody;
  access: { isOwner: boolean; isGm: boolean; canCopy: boolean };
  /** Une version plus récente du modèle existe (elle s'applique sur le site). */
  update?: { version: number };
  templateName: string;
}

export interface SheetTemplateInfo {
  id: string;
  official: boolean;
  name: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  gameId?: string;
  gameName?: string;
  version: number;
  usageCount: number;
}

/**
 * Les modèles officiels ont leurs libellés en VF et en VO : l'API lit la
 * langue dans cet en-tête (ses routes ne portent pas de langue).
 */
function localeHeader(): Record<string, string> {
  return { "x-joutes-locale": currentLocale().slice(0, 2) };
}

export async function getMyCharacters(): Promise<CharacterSummary[]> {
  const result = await api.get<{ characters: CharacterSummary[] }>(endpoints.characters.list, undefined, localeHeader());
  return result.characters;
}

export function getCharacter(characterId: string): Promise<CharacterView> {
  return api.get<CharacterView>(endpoints.characters.detail(characterId), undefined, localeHeader());
}

/** Applique des opérations ; le serveur les rejoue sur la dernière révision et rend l'état. */
export function patchCharacter(
  characterId: string,
  ops: SheetOp[],
): Promise<{ rev: number; values: SheetValues; overrides: SheetOverrides }> {
  return api.patch(endpoints.characters.detail(characterId), { ops });
}

/** Dépose une image et rend son adresse, à ranger ensuite dans la fiche par une opération `set`. */
export async function uploadSheetImage(file: File): Promise<{ url: string; name: string }> {
  const form = new FormData();
  // La route refuse au-delà de 4 Mo : une photo de téléphone se réduit d'abord.
  form.append("file", file.size > 3_500_000 ? await shrinkToFile(file) : file);
  return api.upload<{ url: string; name: string }>(endpoints.characters.images, form);
}

export async function getSheetTemplates(): Promise<SheetTemplateInfo[]> {
  const result = await api.get<{ templates: SheetTemplateInfo[] }>(endpoints.characters.templates, undefined, localeHeader());
  return result.templates;
}

export function createCharacter(input: { templateId: string; gameId?: string; name?: string; values?: Record<string, unknown>; campaignId?: string }): Promise<{ id: string }> {
  return api.post<{ id: string }>(endpoints.characters.list, input, undefined, localeHeader());
}
