import type { SkillsValue } from "../../compute.ts";
import type { VampireDraft, VampireResult } from "./engine.ts";

export const VAMPIRE_TEMPLATE_ID = "official:vampire-5";

/** Une ligne d'avantage tient cinq points sur la feuille : au-delà, le nom les dit. */
const SHEET_DOTS = 5;

/**
 * Les valeurs de la fiche officielle pour un vampire terminé. `french` : la
 * fiche sera créée avec le modèle français (la liste Genre suit sa langue).
 */
export function vampireSheetValues(draft: VampireDraft, result: VampireResult, french = true): { name: string; values: Record<string, unknown> } {
  const text = (key: keyof VampireDraft["identity"]) => draft.identity[key]?.trim() ?? "";
  const name = text("name");
  const notes = Object.fromEntries(Object.entries(result.specialties).map(([key, list]) => [key, [...new Set(list)].join(", ").slice(0, 80)]));
  const values: Record<string, unknown> = {
    nom: name,
    concept: text("concept"),
    predateur: result.predator?.predator.name ?? "",
    chronique: text("chronicle"),
    ambition: text("ambition"),
    clan: result.clan?.name ?? "",
    sire: text("sire"),
    desir: text("desire"),
    generation: result.generation ?? "",
    ...result.attributes,
    competences: { ranks: result.skills, notes } satisfies Partial<SkillsValue>,
    disciplines: result.disciplines.map((item, index) => ({
      id: `d${index + 1}`,
      nom: item.name,
      niveau: item.level,
      pouvoirs: [...item.powers, ...(item.name === "Sorcellerie du sang" && draft.ritual?.trim() ? [`Rituel : ${draft.ritual.trim()}`] : [])].join("\n"),
    })),
    humanite: result.humanity,
    puissance_sang: result.bloodPotency,
    bonus_sante: result.healthBonus,
    attaches: draft.touchstones
      .filter((item) => item.who.trim())
      .slice(0, 3)
      .map((item) => `${item.who.trim()}${item.conviction.trim() ? `\n  Conviction : ${item.conviction.trim()}` : ""}`)
      .join("\n"),
    avantages: result.traits.map((trait, index) => ({
      id: `a${index + 1}`,
      nom: `${trait.name}${trait.detail ? ` (${trait.detail})` : ""}${trait.level > SHEET_DOTS ? `, ${trait.level} points` : ""}`,
      genre: trait.kind === "merit" ? (french ? "Avantage" : "Advantage") : french ? "Handicap" : "Flaw",
      niveau: Math.min(trait.level, SHEET_DOTS),
    })),
    experience_totale: result.xp.total,
    experience_depensee: result.xp.spent,
    age_veritable: text("trueAge"),
    age_apparent: text("apparentAge"),
    apparence: text("looks"),
    historique: text("story"),
  };
  for (const [key, value] of Object.entries(values)) if (value === "") delete values[key];
  return { name, values };
}
