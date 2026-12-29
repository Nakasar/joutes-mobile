// Copie de joutes-app `lib/sheets/ops.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

import { z } from "zod";
import { computeSheet, sheetFields, skillRows, type CardValue, type ExtraField, type GaugeValue, type SheetOverrides, type SheetValue, type SheetValues, type SkillsValue, type TableRow, type ZoneValue, type ZonesValue } from "./compute.ts";
import { isFieldKey, type SheetField, type TemplateBody } from "./template.ts";

/**
 * Modifier une fiche : une liste d'opérations, jamais la fiche entière.
 *
 * En séance, le joueur retire des PV pendant que le MJ coche un état : les
 * deux écrivent sur la même fiche en même temps. Chaque opération touche un
 * champ, et le serveur les rejoue sur la dernière version de la fiche (voir
 * `lib/db/characters.ts`) : deux joueurs qui modifient deux champs ne se
 * marchent jamais dessus, et deux « −1 PV » font bien −2.
 */

const key = z.string().refine(isFieldKey, "Clé invalide");
const finite = z.number().finite();

export const sheetOpSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("set"), key, value: z.unknown() }).strict(),
  z.object({ op: z.literal("part"), key, part: z.enum(["current", "temp", "max", "aggravated"]), value: finite }).strict(),
  z.object({ op: z.literal("inc"), key, part: z.enum(["current", "temp", "aggravated"]).optional(), by: finite.min(-10_000).max(10_000) }).strict(),
  z.object({ op: z.literal("rank"), key, row: key, value: finite.nullable() }).strict(),
  z.object({ op: z.literal("note"), key, row: key, value: z.string().max(200).nullable() }).strict(),
  z.object({ op: z.literal("override"), node: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)?$/), value: finite.nullable() }).strict(),
  z.object({ op: z.literal("rest"), rest: key }).strict(),
]);
export type SheetOp = z.infer<typeof sheetOpSchema>;
export const sheetOpsSchema = z.array(sheetOpSchema).min(1).max(100);

export class SheetOpError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SheetOpError";
  }
}

const MAX_TEXT = 20_000;
const MAX_ROWS = 200;

const clamp = (value: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));
const str = (value: unknown, max = 500) => (typeof value === "string" ? value.slice(0, max) : undefined);
const newId = () => Math.random().toString(36).slice(2, 10);

/** Les dégâts aggravés font partie des cases marquées : jamais plus qu'elles, et rien à garder s'il n'y en a pas. */
function settleDamage(gauge: GaugeValue): GaugeValue {
  const aggravated = clamp(Math.round(gauge.aggravated ?? 0), 0, Math.max(0, gauge.current));
  if (aggravated > 0) gauge.aggravated = aggravated;
  else delete gauge.aggravated;
  return gauge;
}

/** Nettoie la valeur entière d'un champ, ou lève `SheetOpError`. */
export function cleanFieldValue(field: SheetField, value: unknown): SheetValue {
  if (value === null) return null;
  switch (field.type) {
    case "text": {
      const text = str(value, field.multiline ? MAX_TEXT : 300);
      if (text === undefined) throw new SheetOpError(`${field.label} : texte attendu`);
      return text;
    }
    case "number":
    case "stat":
    case "percent":
    case "track": {
      if (typeof value !== "number" || !Number.isFinite(value)) throw new SheetOpError(`${field.label} : nombre attendu`);
      if (field.type === "percent") return clamp(Math.round(value), 0, 999);
      if (field.type === "track") return clamp(Math.round(value), field.min, field.max);
      if (field.type === "stat") return clamp(Math.round(value), field.min, field.max);
      return clamp(value, field.min, field.max);
    }
    case "dots":
      if (typeof value !== "number" || !Number.isFinite(value)) throw new SheetOpError(`${field.label} : nombre attendu`);
      return clamp(Math.round(value), 0, 30);
    case "checkbox":
      if (typeof value !== "boolean") throw new SheetOpError(`${field.label} : oui ou non attendu`);
      return value;
    case "select": {
      const options = new Set(field.options);
      if (field.multiple) {
        if (!Array.isArray(value)) throw new SheetOpError(`${field.label} : liste attendue`);
        return [...new Set(value.filter((item): item is string => typeof item === "string" && options.has(item)))];
      }
      if (typeof value !== "string" || (value !== "" && !options.has(value))) throw new SheetOpError(`${field.label} : choix inconnu`);
      return value;
    }
    case "dice": {
      const text = str(value, 60);
      if (text === undefined) throw new SheetOpError(`${field.label} : notation de dés attendue`);
      return text;
    }
    case "gauge": {
      if (typeof value !== "object" || Array.isArray(value)) throw new SheetOpError(`${field.label} : jauge attendue`);
      const raw = value as Record<string, unknown>;
      const gauge: GaugeValue = { current: typeof raw.current === "number" && Number.isFinite(raw.current) ? raw.current : 0 };
      if (typeof raw.temp === "number" && Number.isFinite(raw.temp) && raw.temp > 0) gauge.temp = raw.temp;
      if (field.max === undefined && typeof raw.max === "number" && Number.isFinite(raw.max)) gauge.max = Math.max(0, raw.max);
      if (field.aggravated && typeof raw.aggravated === "number" && Number.isFinite(raw.aggravated)) gauge.aggravated = raw.aggravated;
      return settleDamage(gauge);
    }
    case "table": {
      if (!Array.isArray(value)) throw new SheetOpError(`${field.label} : lignes attendues`);
      if (value.length > MAX_ROWS) throw new SheetOpError(`${field.label} : ${MAX_ROWS} lignes au plus`);
      return value.map((item) => {
        const raw = (item ?? {}) as Record<string, unknown>;
        const row: TableRow = { id: str(raw.id, 20) || newId() };
        for (const column of field.columns) {
          // Une colonne calculée ne se garde pas : elle se relit de la compétence.
          if (column.from) continue;
          const cell = raw[column.key];
          if (cell === undefined || cell === null || cell === "") continue;
          if (column.type === "dots") {
            if (typeof cell === "number" && Number.isFinite(cell) && cell > 0) row[column.key] = clamp(Math.round(cell), 0, column.max ?? 5);
          } else if (column.type === "number") {
            if (typeof cell === "number" && Number.isFinite(cell)) row[column.key] = cell;
          } else if (column.type === "checkbox") {
            if (typeof cell === "boolean") row[column.key] = cell;
          } else if (column.type === "select") {
            if (typeof cell === "string" && column.options?.includes(cell)) row[column.key] = cell;
          } else if (typeof cell === "string") {
            row[column.key] = cell.slice(0, column.type === "dice" ? 60 : column.multiline ? 2000 : 500);
          }
        }
        return row;
      });
    }
    case "skills": {
      if (typeof value !== "object" || Array.isArray(value)) throw new SheetOpError(`${field.label} : compétences attendues`);
      const raw = value as Record<string, unknown>;
      const extra = field.custom && Array.isArray(raw.extra)
        ? raw.extra
            .slice(0, 40)
            .map((item) => {
              const row = (item ?? {}) as Record<string, unknown>;
              const label = str(row.label, 80)?.trim();
              const rowKey = str(row.key, 40);
              if (!label || !rowKey || !isFieldKey(rowKey) || field.rows.some((base) => base.key === rowKey)) return null;
              const group = str(row.group, 60);
              return {
                key: rowKey,
                label,
                ...(str(row.stat, 40) ? { stat: str(row.stat, 40) } : {}),
                // Seulement un groupe que le modèle connaît déjà.
                ...(group && field.rows.some((base) => base.group === group) ? { group } : {}),
              };
            })
            .filter((row): row is NonNullable<typeof row> => row !== null)
        : undefined;
      const allowed = new Set([...field.rows.map((row) => row.key), ...(extra ?? []).map((row) => row.key)]);
      const ranks: Record<string, number> = {};
      const rawRanks = (raw.ranks ?? {}) as Record<string, unknown>;
      for (const [rowKey, rank] of Object.entries(rawRanks)) {
        if (allowed.has(rowKey) && typeof rank === "number" && Number.isFinite(rank)) {
          ranks[rowKey] = clamp(Math.round(rank), 0, field.mode === "percent" ? 999 : (field.rankMax ?? 10));
        }
      }
      const marked = field.marks && Array.isArray(raw.marked)
        ? [...new Set(raw.marked.filter((rowKey): rowKey is string => typeof rowKey === "string" && allowed.has(rowKey)))]
        : [];
      const notes = field.notes && raw.notes && typeof raw.notes === "object"
        ? Object.fromEntries(
            Object.entries(raw.notes as Record<string, unknown>)
              .map(([rowKey, note]) => [rowKey, str(note, 200)?.trim()] as const)
              .filter((entry): entry is readonly [string, string] => allowed.has(entry[0]) && Boolean(entry[1])),
          )
        : {};
      return { ranks, ...(extra?.length ? { extra } : {}), ...(marked.length ? { marked } : {}), ...(Object.keys(notes).length ? { notes } : {}) } satisfies SkillsValue;
    }
    case "cards": {
      if (!Array.isArray(value)) throw new SheetOpError(`${field.label} : entrées attendues`);
      if (value.length > MAX_ROWS) throw new SheetOpError(`${field.label} : ${MAX_ROWS} entrées au plus`);
      return value.map((item) => {
        const raw = (item ?? {}) as Record<string, unknown>;
        const card: CardValue = { id: str(raw.id, 20) || newId(), title: str(raw.title, 120)?.trim() || "Sans titre" };
        const tags = Array.isArray(raw.tags) ? raw.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 10).map((tag) => tag.slice(0, 40)) : [];
        if (tags.length) card.tags = tags;
        const text = str(raw.text, 4000);
        if (text) card.text = text;
        if (raw.active === true) card.active = true;
        return card;
      });
    }
    case "image": {
      const url = str(value, 1000);
      if (url === undefined || (url && !/^https:\/\//.test(url))) throw new SheetOpError(`${field.label} : adresse d'image invalide`);
      return url;
    }
    case "file": {
      const raw = value as Record<string, unknown>;
      const url = str(raw?.url, 1000);
      const name = str(raw?.name, 200);
      if (!url || !/^https:\/\//.test(url) || !name) throw new SheetOpError(`${field.label} : fichier invalide`);
      return { url, name };
    }
    case "zones": {
      if (typeof value !== "object" || Array.isArray(value)) throw new SheetOpError(`${field.label} : zones attendues`);
      const raw = value as Record<string, unknown>;
      const zones: ZonesValue = {};
      for (const spec of field.zones) {
        const item = raw[spec.key];
        if (!item || typeof item !== "object" || Array.isArray(item)) continue;
        const cell = item as Record<string, unknown>;
        const zone: ZoneValue = {};
        const armor = str(cell.armor, 200)?.trim();
        if (armor) zone.armor = armor;
        if (typeof cell.protection === "number" && Number.isFinite(cell.protection)) zone.protection = clamp(Math.round(cell.protection), -99, 999);
        const wounds = str(cell.wounds, 500)?.trim();
        if (wounds) zone.wounds = wounds;
        if (Object.keys(zone).length) zones[spec.key] = zone;
      }
      return zones;
    }
    case "note":
      throw new SheetOpError(`${field.label} : texte du modèle, rien à saisir`);
  }
}

/**
 * Encaisser ou soigner sur une jauge à deux sortes de dégâts (Vampire). Un
 * dégât prend une case libre ; quand il n'y en a plus, il change un dégât
 * superficiel en aggravé. Soigner n'ôte que la sorte demandée.
 */
function takeDamage(gauge: GaugeValue, by: number, aggravated: boolean, max: number): GaugeValue {
  const amount = Math.round(by);
  let marked = clamp(gauge.current, 0, max);
  let crossed = clamp(gauge.aggravated ?? 0, 0, marked);
  if (amount >= 0) {
    const placed = Math.min(amount, max - marked);
    marked += placed;
    crossed += aggravated ? amount : amount - placed;
  } else {
    const healed = Math.min(-amount, aggravated ? crossed : marked - crossed);
    marked -= healed;
    if (aggravated) crossed -= healed;
  }
  return settleDamage({ ...gauge, current: marked, aggravated: crossed });
}

export type SheetState = { values: SheetValues; overrides: SheetOverrides };

/** Qui écrit : le propriétaire peut tout, le MJ seulement les champs `gmEdit`. */
export type SheetWriter = "owner" | "gm";

/**
 * Rejoue des opérations sur l'état d'une fiche et rend le nouvel état.
 * Pure : le serveur, l'app hors ligne et les tests l'appellent pareil.
 */
export function applySheetOps(
  body: Pick<TemplateBody, "tabs" | "rests">,
  state: SheetState,
  ops: SheetOp[],
  { writer = "owner", extra = [] }: { writer?: SheetWriter; extra?: ExtraField[] } = {},
): SheetState {
  const fields = new Map(sheetFields(body, extra).map((field) => [field.key, field]));
  const values: SheetValues = { ...state.values };
  const overrides: SheetOverrides = { ...state.overrides };

  const fieldFor = (fieldKey: string): SheetField => {
    const field = fields.get(fieldKey);
    if (!field) throw new SheetOpError(`Champ « ${fieldKey} » introuvable`);
    if (writer === "gm" && !field.gmEdit) throw new SheetOpError(`« ${field.label} » n'est pas modifiable par le MJ`);
    return field;
  };
  const gaugeOf = (field: Extract<SheetField, { type: "gauge" }>): GaugeValue => {
    const current = values[field.key];
    if (current && typeof current === "object" && !Array.isArray(current) && "current" in current) return { ...(current as GaugeValue) };
    const computed = computeSheet(body, values, overrides, extra).gauge(field.key);
    return { current: computed.current };
  };

  for (const op of ops) {
    switch (op.op) {
      case "set": {
        const field = fieldFor(op.key);
        let cleaned = cleanFieldValue(field, op.value);
        if (field.type === "skills" && cleaned && typeof cleaned === "object" && "ranks" in cleaned && (cleaned as SkillsValue).extra) {
          // Une compétence ajoutée ne se rattache qu'à une caractéristique de la fiche.
          const statKind = (key: string) => fields.get(key)?.type;
          const skillsValue = cleaned as SkillsValue;
          cleaned = { ...skillsValue, extra: skillsValue.extra!.map(({ stat, ...row }) => (stat && (statKind(stat) === "stat" || statKind(stat) === "number") ? { ...row, stat } : row)) };
        }
        if (cleaned === null || cleaned === "") delete values[op.key];
        else values[op.key] = cleaned;
        break;
      }
      case "part": {
        const field = fieldFor(op.key);
        if (field.type !== "gauge") throw new SheetOpError(`« ${field.label} » n'est pas une jauge`);
        if (op.part === "max" && field.max !== undefined) throw new SheetOpError(`Le maximum de « ${field.label} » vient du modèle : forcez-le plutôt`);
        const gauge = gaugeOf(field);
        if (op.part === "temp") {
          if (op.value > 0) gauge.temp = op.value;
          else delete gauge.temp;
        } else if (op.part === "max") {
          // Un maximum saisi pour la première fois remplit la jauge (PV d'un nouveau personnage).
          const first = gauge.max === undefined && gauge.current === 0 && !field.inverted;
          gauge.max = Math.max(0, op.value);
          if (first) gauge.current = gauge.max;
        } else if (op.part === "aggravated") {
          if (!field.aggravated) throw new SheetOpError(`« ${field.label} » ne compte pas de dégâts aggravés`);
          gauge.aggravated = op.value;
        } else gauge[op.part] = op.value;
        values[op.key] = settleDamage(gauge);
        break;
      }
      case "inc": {
        const field = fieldFor(op.key);
        if (field.type === "gauge") {
          const gauge = gaugeOf(field);
          if (op.part === "aggravated" && !field.aggravated) throw new SheetOpError(`« ${field.label} » ne compte pas de dégâts aggravés`);
          if (field.aggravated && op.part !== "temp") {
            values[op.key] = takeDamage(gauge, op.by, op.part === "aggravated", computeSheet(body, values, overrides, extra).gauge(field.key).max ?? Infinity);
            break;
          }
          if (op.part === "temp") {
            const temp = Math.max(0, (gauge.temp ?? 0) + op.by);
            if (temp > 0) gauge.temp = temp;
            else delete gauge.temp;
          } else if (op.by < 0 && !field.inverted && gauge.temp) {
            // Les points temporaires partent en premier (D&D, et la plupart des jeux).
            const absorbed = Math.min(gauge.temp, -op.by);
            gauge.temp -= absorbed;
            if (!gauge.temp) delete gauge.temp;
            gauge.current += op.by + absorbed;
          } else {
            gauge.current += op.by;
          }
          const max = computeSheet(body, { ...values, [field.key]: gauge }, overrides, extra).gauge(field.key).max;
          if (max !== null) gauge.current = Math.min(gauge.current, max);
          gauge.current = Math.max(0, gauge.current);
          values[op.key] = gauge;
        } else if (field.type === "dots") {
          const { max } = computeSheet(body, values, overrides, extra).dots(field.key);
          values[op.key] = clamp(Math.round((typeof values[op.key] === "number" ? (values[op.key] as number) : (field.default ?? 0)) + op.by), 0, max);
        } else if (field.type === "number" || field.type === "track" || field.type === "stat" || field.type === "percent") {
          if (field.type === "number" && field.formula) throw new SheetOpError(`« ${field.label} » est calculé`);
          const computed = computeSheet(body, values, overrides, extra);
          const current = Number(computed.value(field.key)) || 0;
          values[op.key] = cleanFieldValue(field, current + op.by);
        } else throw new SheetOpError(`« ${field.label} » ne s'incrémente pas`);
        break;
      }
      case "rank": {
        const field = fieldFor(op.key);
        if (field.type !== "skills") throw new SheetOpError(`« ${field.label} » n'est pas une liste de compétences`);
        const current = (values[op.key] as SkillsValue | undefined) ?? { ranks: {} };
        if (!skillRows(field, current).some((row) => row.key === op.row)) throw new SheetOpError(`Compétence « ${op.row} » introuvable`);
        const ranks = { ...current.ranks };
        if (op.value === null) delete ranks[op.row];
        else ranks[op.row] = clamp(Math.round(op.value), 0, field.mode === "percent" ? 999 : (field.rankMax ?? 10));
        values[op.key] = { ...current, ranks };
        break;
      }
      case "note": {
        const field = fieldFor(op.key);
        if (field.type !== "skills" || !field.notes) throw new SheetOpError(`« ${field.label} » ne prend pas de précision`);
        const current = (values[op.key] as SkillsValue | undefined) ?? { ranks: {} };
        if (!skillRows(field, current).some((row) => row.key === op.row)) throw new SheetOpError(`Compétence « ${op.row} » introuvable`);
        const { notes: before, ...rest } = current;
        const notes = { ...before };
        const text = op.value?.trim();
        if (text) notes[op.row] = text;
        else delete notes[op.row];
        values[op.key] = { ...rest, ...(Object.keys(notes).length ? { notes } : {}) };
        break;
      }
      case "override": {
        if (writer === "gm") throw new SheetOpError("Le MJ ne force pas de valeur calculée");
        const [fieldKey] = op.node.split(".");
        if (!fields.has(fieldKey)) throw new SheetOpError(`Champ « ${fieldKey} » introuvable`);
        if (op.value === null) delete overrides[op.node];
        else overrides[op.node] = op.value;
        break;
      }
      case "rest": {
        // Un repos touche des ressources que le MJ n'a pas forcément le droit de modifier : il reste au joueur.
        if (writer === "gm") throw new SheetOpError("Seul le joueur lance un repos");
        const rest = body.rests?.find((candidate) => candidate.key === op.rest);
        if (!rest) throw new SheetOpError(`Repos « ${op.rest} » inconnu`);
        const computed = computeSheet(body, values, overrides, extra);
        for (const reset of rest.resets) {
          const field = fields.get(reset.field);
          if (!field) continue;
          if (field.type === "gauge") {
            const gauge = gaugeOf(field);
            const { max } = computed.gauge(field.key);
            const full = field.inverted ? 0 : (max ?? gauge.current);
            if (reset.to === "max") gauge.current = full;
            else if (reset.to === "empty") gauge.current = field.inverted ? (max ?? 0) : 0;
            else gauge.current = field.inverted ? Math.max(0, gauge.current - reset.to) : Math.min(full, gauge.current + reset.to);
            delete gauge.temp;
            values[field.key] = settleDamage(gauge);
          } else if (field.type === "dots") {
            // Des points « dépensés » : le repos les rend (remet à zéro les cochés).
            const checked = typeof values[field.key] === "number" ? (values[field.key] as number) : 0;
            values[field.key] = reset.to === "max" || reset.to === "empty" ? 0 : Math.max(0, checked - reset.to);
          } else if (field.type === "number" || field.type === "track") {
            if (typeof reset.to === "number") values[field.key] = cleanFieldValue(field, (Number(computed.value(field.key)) || 0) + reset.to);
            else if (reset.to === "empty") values[field.key] = cleanFieldValue(field, field.type === "track" ? field.min : 0);
          }
        }
        break;
      }
    }
  }
  return { values, overrides };
}

/** Ne garde, pour un lecteur autre que le propriétaire, que les champs qu'il a le droit de voir. */
export function publicValues(body: Pick<TemplateBody, "tabs">, values: SheetValues, extra: ExtraField[] = []): SheetValues {
  const hidden = privateKeys(body, extra);
  return Object.fromEntries(Object.entries(values).filter(([fieldKey]) => !hidden.has(fieldKey)));
}

/** Les valeurs forcées que voit un autre que le propriétaire (`cle` ou `cle.mod` d'un champ public). */
export function publicOverrides(body: Pick<TemplateBody, "tabs">, overrides: SheetOverrides, extra: ExtraField[] = []): SheetOverrides {
  const hidden = privateKeys(body, extra);
  return Object.fromEntries(Object.entries(overrides).filter(([node]) => !hidden.has(node.split(".")[0])));
}

function privateKeys(body: Pick<TemplateBody, "tabs">, extra: ExtraField[]): Set<string> {
  return new Set(sheetFields(body, extra).filter((field) => field.private).map((field) => field.key));
}
