// Copie de joutes-app `lib/sheets/wizards/te-deum/sheet.ts` : l'assistant de création Te Deum, pour
// le dérouler sans le serveur. À garder identique à l'original.

import type { SkillsValue } from "../../compute.ts";
import { keyFromLabel } from "../../template.ts";
import { TE_DEUM_DATA } from "./data.ts";
import { formatPurse, splitPurse, statDice, type TeDeumDraft, type TeDeumResult } from "./engine.ts";

export const TE_DEUM_TEMPLATE_ID = "official:te-deum";

/** Clé de chaque caractéristique dans le modèle officiel. */
const STAT_KEYS: Record<string, string> = {
  Savoir: "savoir",
  Sensibilité: "sensibilite",
  Entregent: "entregent",
  Complexion: "complexion",
  Puissance: "puissance",
  Adresse: "adresse",
};

/** Les compétences dont le nom diffère de la ligne imprimée sur la feuille. */
const ROW_ALIASES: Record<string, string> = { "Instrument de musique 1": "instrument" };

/** Une fiche garde au plus 40 compétences ajoutées (`cleanFieldValue`). */
const MAX_EXTRA = 40;

/**
 * Les compétences imprimées sur la feuille officielle (clé, libellé), dans
 * l'ordre du modèle `official:te-deum`. Recopiées ici pour que ce fichier ne
 * dépende pas des modèles (l'app mobile le reprend tel quel) ; un test vérifie
 * qu'elles suivent le modèle.
 */
export const TE_DEUM_SHEET_ROWS: readonly (readonly [key: string, label: string])[] = [
  ["memoriser", "Mémoriser"],
  ["perception", "Perception"],
  ["composition_musicale", "Composition musicale"],
  ["cuisine", "Cuisine"],
  ["dessin", "Dessin"],
  ["enluminure", "Enluminure"],
  ["evaluation", "Évaluation"],
  ["instrument", "Instrument de musique"],
  ["litterature", "Littérature"],
  ["lutherie", "Lutherie"],
  ["maquillage", "Maquillage"],
  ["navigation", "Navigation"],
  ["orientation", "Orientation"],
  ["peinture", "Peinture"],
  ["perspicacite", "Perspicacité"],
  ["pistage", "Pistage"],
  ["sculpture", "Sculpture"],
  ["venerie", "Vénerie"],
  ["charme", "Charme"],
  ["baratin", "Baratin"],
  ["chant", "Chant"],
  ["comedie", "Comédie"],
  ["commander", "Commander"],
  ["criee", "Criée"],
  ["danse", "Danse"],
  ["discretion", "Discrétion"],
  ["dressage", "Dressage"],
  ["eloquence", "Éloquence"],
  ["enseigner", "Enseigner"],
  ["marchandage", "Marchandage"],
  ["mendier", "Mendier"],
  ["pose", "Pose"],
  ["endurance", "Endurance"],
  ["canotage", "Canotage"],
  ["dive_bouteille", "Dive bouteille"],
  ["menuiserie", "Menuiserie"],
  ["natation", "Natation"],
  ["travail_cuir", "Travail du cuir"],
  ["verrerie", "Verrerie"],
  ["bonus_degats", "Bonus aux dégâts"],
  ["armure_lourde", "Port d'armure lourde"],
  ["effort", "Effort"],
  ["armes_hast", "Armes d'hast"],
  ["bagarre", "Bagarre"],
  ["forcer", "Forcer"],
  ["lutte", "Lutte"],
  ["saut", "Saut"],
  ["initiative", "Initiative"],
  ["actions_tour", "Actions par tour"],
  ["course", "Course"],
];

const norm = (label: string) => label.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Rang le plus haut d'une compétence personnelle (celui de la ligne de compétences du modèle). */
export const CUSTOM_RANK_MAX = 20;

/**
 * Pourquoi un nom de compétence personnelle est refusé : vide, déjà une compétence
 * du livre ou une ligne de la feuille, ou déjà ajouté. `null` s'il convient.
 */
export function customSkillProblem(name: string, custom: TeDeumDraft["custom"] = [], ignore?: number): "empty" | "known" | "duplicate" | null {
  const wanted = norm(name);
  if (!wanted) return "empty";
  if (Object.keys(TE_DEUM_DATA.skills).some((skill) => norm(skill) === wanted) || TE_DEUM_SHEET_ROWS.some(([, label]) => norm(label) === wanted)) return "known";
  if (custom.some((item, position) => position !== ignore && norm(item.name) === wanted)) return "duplicate";
  return null;
}

/** Le parcours, âge par âge, en texte pour la description de la fiche. */
export function journalText(result: TeDeumResult): string {
  const lines: string[] = [];
  let stage = "";
  for (const entry of result.journal) {
    if (entry.stage !== stage) {
      stage = entry.stage;
      lines.push("", `${stage}${entry.path ? ` : ${entry.path}` : entry.question ? "" : ` : ${entry.answer}`}`);
      if (!entry.question) continue;
    }
    if (entry.question) lines.push(`- ${entry.question}${/[?:]$/.test(entry.question) ? "" : " :"} ${entry.answer}`);
  }
  return lines.join("\n").trim();
}

/**
 * Les valeurs de la fiche officielle Te Deum pour un personnage terminé :
 * identité, caractéristiques avec leurs dés, compétences (celles que la
 * feuille n'imprime pas s'ajoutent sous leur caractéristique), pécule,
 * trousseau et parcours.
 */
export function teDeumSheetValues(draft: TeDeumDraft, result: TeDeumResult): { name: string; values: Record<string, unknown>; dropped: string[] } {
  const rowByLabel = new Map(TE_DEUM_SHEET_ROWS.map(([key, label]) => [norm(label), key]));
  const taken = new Set(TE_DEUM_SHEET_ROWS.map(([key]) => key));
  const ranks: Record<string, number> = {};
  const extra: NonNullable<SkillsValue["extra"]> = [];
  const dropped: string[] = [];
  const ordered = Object.entries(result.skills).filter(([, rank]) => rank > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  for (const [name, rank] of ordered) {
    const rowKey = ROW_ALIASES[name] ?? rowByLabel.get(norm(name));
    if (rowKey) {
      ranks[rowKey] = rank;
      continue;
    }
    if (extra.length >= MAX_EXTRA) {
      dropped.push(name);
      continue;
    }
    const key = keyFromLabel(name, taken);
    taken.add(key);
    extra.push({ key, label: name, stat: STAT_KEYS[TE_DEUM_DATA.skills[name].stat] });
    ranks[key] = rank;
  }
  // Les compétences personnelles du récapitulatif, sous leur caractéristique.
  for (const item of draft.custom ?? []) {
    const label = item.name.trim();
    const stat = STAT_KEYS[item.stat];
    if (!label || !stat || rowByLabel.has(norm(label)) || extra.some((row) => norm(row.label) === norm(label))) continue;
    if (extra.length >= MAX_EXTRA) {
      dropped.push(label);
      continue;
    }
    const key = keyFromLabel(label, taken);
    taken.add(key);
    extra.push({ key, label, stat });
    ranks[key] = Math.min(CUSTOM_RANK_MAX, Math.max(1, Math.round(item.rank) || 1));
  }

  const values: Record<string, unknown> = {
    nom: draft.name.trim(),
    genre: draft.sex === "H" ? "Homme" : "Femme",
    origine_sociale: result.origin?.name ?? "",
    statut_social: draft.job ?? "",
    competences: { ranks, ...(extra.length ? { extra } : {}) },
  };
  for (const [stat, value] of Object.entries(result.stats)) {
    const key = STAT_KEYS[stat];
    const [plus, minus] = statDice(value);
    values[key] = value;
    values[`de_${key}`] = plus.toLowerCase();
    values[`de_negatif_${key}`] = minus.toLowerCase();
  }
  if (result.purse !== null) {
    const purse = splitPurse(result.purse);
    values.livres = purse.livres;
    values.sous = purse.sols;
    values.deniers = purse.deniers;
  }
  if (result.trousseau.length) values.objets = result.trousseau.map((item) => `${item.skill} : ${item.item}`).join("\n");
  const journal = journalText(result);
  values.description = [journal, result.purse !== null ? `Pécule de départ : ${formatPurse(result.purse)}` : ""].filter(Boolean).join("\n\n");
  return { name: draft.name.trim(), values, dropped };
}
