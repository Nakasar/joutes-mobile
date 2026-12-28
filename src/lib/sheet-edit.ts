import { skillRows, type CardValue, type SheetValues, type SkillRowValue, type SkillsValue, type TableRow, type ZonesValue, type ZoneValue } from "../sheets/compute.ts";
import type { SheetOp } from "../sheets/ops.ts";
import type { FieldOf, SheetField } from "../sheets/template.ts";

/**
 * Les opérations qui modifient un élément d'un champ : une localisation, une
 * ligne de tableau, une carte, une compétence. Le moteur ne connaît que la
 * valeur entière de ces champs ; on la reprend telle qu'elle est au moment
 * d'enregistrer, et seul l'élément touché change.
 */

export const newItemId = () => Math.random().toString(36).slice(2, 10);

/** Un champ qui se saisit : ni texte du modèle, ni valeur calculée (le joueur peut forcer un nombre calculé, pas le MJ). */
export function isInputField(field: SheetField, isOwner: boolean): boolean {
  if (field.type === "note") return false;
  if ((field.type === "text" || field.type === "dice") && field.formula) return false;
  if (field.type === "number" && field.formula) return isOwner;
  return true;
}

/** Une compétence calculée (Te Deum) suit sa caractéristique : son rang ne se saisit pas. */
export function isDerivedSkill(skills: FieldOf<"skills">, rowKey: string): boolean {
  return Boolean(skills.rows.find((row) => row.key === rowKey)?.formula);
}

/** Un nombre tapé au clavier ; `null` : case vide, `undefined` : illisible. */
export function parseNumber(text: string): number | null | undefined {
  const clean = text.trim().replace(",", ".").replace("−", "-");
  if (!clean) return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : undefined;
}

const rowsOf = <T,>(values: SheetValues, key: string): T[] => (Array.isArray(values[key]) ? (values[key] as unknown as T[]) : []);
const skillsOf = (values: SheetValues, key: string): SkillsValue => (values[key] as SkillsValue | undefined) ?? { ranks: {} };

export function writeZone(field: FieldOf<"zones">, values: SheetValues, zone: string, value: ZoneValue): SheetOp[] {
  const stored = (values[field.key] as ZonesValue | undefined) ?? {};
  return [{ op: "set", key: field.key, value: { ...stored, [zone]: value } }];
}

/** Remplace la ligne ou la carte de même identifiant, ou l'ajoute à la fin. */
export function writeItem(field: FieldOf<"table"> | FieldOf<"cards">, values: SheetValues, item: TableRow | CardValue): SheetOp[] {
  const items = rowsOf<TableRow | CardValue>(values, field.key);
  const known = items.some((other) => other.id === item.id);
  return [{ op: "set", key: field.key, value: known ? items.map((other) => (other.id === item.id ? item : other)) : [...items, item] }];
}

export function removeItem(field: FieldOf<"table"> | FieldOf<"cards">, values: SheetValues, id: string): SheetOp[] {
  return [{ op: "set", key: field.key, value: rowsOf<{ id: string }>(values, field.key).filter((item) => item.id !== id) }];
}

export function markSkill(field: FieldOf<"skills">, values: SheetValues, row: string, on: boolean): SheetOp[] {
  const value = skillsOf(values, field.key);
  const others = (value.marked ?? []).filter((key) => key !== row);
  return [{ op: "set", key: field.key, value: { ...value, marked: on ? [...others, row] : others } }];
}

/** Ajoute une compétence du joueur ; sa clé se tire du nom, sans jamais reprendre celle d'une autre. */
export function addSkill(
  field: FieldOf<"skills">,
  values: SheetValues,
  { label, stat, group, rank }: { label: string; stat?: string; group?: string; rank?: number | null },
): SheetOp[] {
  const value = skillsOf(values, field.key);
  const base = label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30);
  const taken = new Set(skillRows(field, value).map((row) => row.key));
  let key = `x_${base || newItemId()}`;
  for (let n = 2; taken.has(key); n++) key = `x_${base.slice(0, 27)}_${n}`;
  const row: SkillRowValue = { key, label, ...(stat ? { stat } : {}), ...(group ? { group } : {}) };
  const ranks = rank ? { ...value.ranks, [key]: rank } : value.ranks;
  return [{ op: "set", key: field.key, value: { ...value, ranks, extra: [...(value.extra ?? []), row] } }];
}

export function removeSkill(field: FieldOf<"skills">, values: SheetValues, row: string): SheetOp[] {
  const value = skillsOf(values, field.key);
  const ranks = Object.fromEntries(Object.entries(value.ranks).filter(([key]) => key !== row));
  return [
    {
      op: "set",
      key: field.key,
      value: { ...value, ranks, extra: (value.extra ?? []).filter((item) => item.key !== row), marked: (value.marked ?? []).filter((key) => key !== row) },
    },
  ];
}
