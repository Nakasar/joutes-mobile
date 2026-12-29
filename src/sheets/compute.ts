// Copie de joutes-app `lib/sheets/compute.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

import { evaluateFormula, formulaNumber, parseFormula, type FormulaNode, type FormulaValue } from "./formula.ts";
import { templateFields, type SheetField, type TemplateBody } from "./template.ts";

/**
 * Les valeurs d'une fiche et ce qui s'en calcule.
 *
 * La fiche ne garde que ce que le joueur saisit (`values`) et ce qu'il a
 * forcé (`overrides`, par nœud : `corps.mod`, `ca`, `pv.max`) ; tout le
 * reste — modificateurs, maximums, totaux de compétences — se recalcule à
 * l'affichage. Un modèle corrigé corrige donc toutes ses fiches.
 */

export type GaugeValue = { current: number; temp?: number; max?: number; /** Parmi les cases marquées, celles de dégâts aggravés. */ aggravated?: number };
export type TableRow = { id: string } & Record<string, string | number | boolean>;
export type SkillRowValue = { key: string; label: string; stat?: string; base?: number; group?: string };
export type SkillsValue = { ranks: Record<string, number>; extra?: SkillRowValue[]; /** Lignes cochées (réussites à noter pour l'expérience). */ marked?: string[]; /** Précision libre par ligne (spécialité). */ notes?: Record<string, string> };
export type CardValue = { id: string; title: string; tags?: string[]; text?: string; active?: boolean };
export type FileValue = { url: string; name: string };
/** Une zone de localisation : l'armure portée (texte), sa protection et les blessures. */
export type ZoneValue = { armor?: string; protection?: number; wounds?: string };
export type ZonesValue = Record<string, ZoneValue>;

export type SheetValue =
  | string
  | number
  | boolean
  | string[]
  | GaugeValue
  | TableRow[]
  | SkillsValue
  | CardValue[]
  | FileValue
  | ZonesValue
  | null;

export type SheetValues = Record<string, SheetValue>;
export type SheetOverrides = Record<string, number>;

/** Un champ ajouté à une seule fiche, rangé dans une section du modèle (ou à la fin). */
export type ExtraField = { section?: string; field: SheetField };

const MAX_PARSED = 2000;
const parsed = new Map<string, FormulaNode | null>();
function formula(source: string): FormulaNode | null {
  if (!parsed.has(source)) {
    // Mémoire bornée : les modèles de joueurs apportent des formules sans fin, on repart de zéro au-delà.
    if (parsed.size >= MAX_PARSED) parsed.clear();
    try {
      parsed.set(source, parseFormula(source));
    } catch {
      parsed.set(source, null);
    }
  }
  return parsed.get(source) ?? null;
}

const asNumber = (value: unknown, fallback = 0): number => (typeof value === "number" && Number.isFinite(value) ? value : fallback);
const isGauge = (value: unknown): value is GaugeValue => typeof value === "object" && value !== null && !Array.isArray(value) && "current" in value;

/** Tous les champs d'une fiche : ceux du modèle, puis ceux ajoutés à la fiche seule. */
export function sheetFields(body: Pick<TemplateBody, "tabs">, extra: ExtraField[] = []): SheetField[] {
  return [...templateFields(body), ...extra.map((item) => item.field)];
}

/** Les lignes d'une liste de compétences : celles du modèle, puis celles du joueur. */
export function skillRows(field: Extract<SheetField, { type: "skills" }>, value: SheetValue | undefined): SkillRowValue[] {
  const extra = value && typeof value === "object" && !Array.isArray(value) && "ranks" in value ? ((value as SkillsValue).extra ?? []) : [];
  return [...field.rows, ...(field.custom ? extra : [])];
}

export type SkillResult = { rank: number; total: number | null; pool?: { proficiency: number; ability: number }; half?: number; fifth?: number };

export type ComputedSheet = {
  fields: Map<string, SheetField>;
  /** La valeur d'un champ simple, calculée si besoin (nombre à formule, dés). */
  value: (key: string) => FormulaValue;
  stat: (key: string) => { value: number; mod: number | null };
  gauge: (key: string) => { current: number; max: number | null; temp: number; aggravated?: number };
  dots: (key: string) => { checked: number; max: number };
  percent: (key: string) => { value: number; half: number; fifth: number };
  skill: (fieldKey: string, rowKey: string) => SkillResult;
  /** Une zone de localisation : sa protection et sa valeur calculée (`hit`). */
  zone: (fieldKey: string, zoneKey: string) => { protection: number; hit: number | null };
  /** La compétence d'une liste dont le libellé est écrit dans une cellule (casse et accents ignorés). */
  skillByLabel: (fieldKey: string, label: string) => (SkillResult & { row: SkillRowValue }) | null;
  /** Le nœud a-t-il été forcé par le joueur ? */
  overridden: (node: string) => boolean;
};

/**
 * Calcule une fiche. Les formules se résolvent à la demande, avec mémoire ;
 * une formule qui se cite elle-même (le modèle l'aurait refusée, mais une
 * fiche ancienne peut traîner) rend 0 au lieu de boucler.
 */
export function computeSheet(
  body: Pick<TemplateBody, "tabs">,
  values: SheetValues,
  overrides: SheetOverrides = {},
  extra: ExtraField[] = [],
): ComputedSheet {
  const fields = new Map(sheetFields(body, extra).map((field) => [field.key, field]));
  const memo = new Map<string, FormulaValue>();
  const visiting = new Set<string>();

  const node = (id: string, compute: () => FormulaValue): FormulaValue => {
    if (id in overrides) return overrides[id];
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let result: FormulaValue;
    try {
      result = compute();
    } finally {
      visiting.delete(id);
    }
    memo.set(id, result);
    return result;
  };

  const run = (source: string, local?: (path: string[]) => FormulaValue | undefined): FormulaValue => {
    const tree = formula(source);
    if (!tree) return null;
    return evaluateFormula(tree, (path) => (local ? local(path) : undefined) ?? resolve(path));
  };

  function statMod(field: Extract<SheetField, { type: "stat" }>): number | null {
    if (!field.mod) return null;
    return formulaNumber(node(`${field.key}.mod`, () => run(field.mod!)));
  }
  function statValue(field: Extract<SheetField, { type: "stat" }>): number {
    return asNumber(values[field.key], field.default ?? 0);
  }
  function gaugeMax(field: Extract<SheetField, { type: "gauge" }>): number | null {
    return node(`${field.key}.max`, () => {
      if (typeof field.max === "number") return field.max;
      if (typeof field.max === "string") return formulaNumber(run(field.max));
      const stored = values[field.key];
      return isGauge(stored) && typeof stored.max === "number" ? stored.max : null;
    }) as number | null;
  }
  function dotsMax(field: Extract<SheetField, { type: "dots" }>): number {
    const raw = typeof field.count === "number" ? field.count : formulaNumber(node(`${field.key}.max`, () => run(field.count as string)));
    return Math.max(0, Math.min(30, Math.round(raw)));
  }

  function skill(fieldKey: string, rowKey: string): SkillResult {
    const field = fields.get(fieldKey);
    if (!field || field.type !== "skills") return { rank: 0, total: null };
    const value = values[fieldKey] as SkillsValue | undefined;
    const row = skillRows(field, value).find((candidate) => candidate.key === rowKey);
    if (!row) return { rank: 0, total: null };
    const stored = asNumber(value?.ranks?.[rowKey], NaN);
    if (field.mode === "percent") {
      const total = Number.isNaN(stored) ? (row.base ?? 0) : stored;
      return { rank: total, total, half: Math.floor(total / 2), fifth: Math.floor(total / 5) };
    }
    const rank = Number.isNaN(stored) ? 0 : stored;
    const derived = field.rows.find((candidate) => candidate.key === rowKey)?.formula;
    if (field.mode === "rank" && !derived) return { rank, total: rank };
    const statField = row.stat ? fields.get(row.stat) : undefined;
    const statVal = statField?.type === "stat" ? statValue(statField) : statField ? formulaNumber(resolve([statField.key]) ?? 0) : 0;
    const statModVal = statField?.type === "stat" ? (statMod(statField) ?? statVal) : statVal;
    if (derived) {
      // Ligne calculée (compétence de base de Te Deum) : sa valeur suit la formule, jamais un rang saisi.
      const value = formulaNumber(
        node(`${fieldKey}.${rowKey}`, () =>
          run(derived, (path) => {
            if (path[0] === "rank") return rank;
            if (path[0] === "stat") return path[1] === "mod" ? statModVal : statVal;
            return undefined;
          }),
        ),
      );
      return { rank: value, total: value };
    }
    if (field.mode === "pool") {
      // Réserve narrative (Star Wars) : autant de dés que le plus grand des
      // deux, dont autant de dés de maîtrise que le plus petit.
      const high = Math.max(rank, statVal);
      const low = Math.min(rank, statVal);
      return { rank, total: high, pool: { proficiency: low, ability: high - low } };
    }
    const nodeName = `${fieldKey}.${rowKey}`;
    const total = node(nodeName, () => {
      if (!field.total) return rank + statModVal;
      return run(field.total, (path) => {
        if (path[0] === "rank") return rank;
        if (path[0] === "stat") return path[1] === "mod" ? statModVal : statVal;
        return undefined;
      });
    });
    return { rank, total: formulaNumber(total) };
  }

  function zone(fieldKey: string, zoneKey: string): { protection: number; hit: number | null } {
    const field = fields.get(fieldKey);
    if (!field || field.type !== "zones") return { protection: 0, hit: null };
    const spec = field.zones.find((candidate) => candidate.key === zoneKey);
    const raw = values[fieldKey];
    const stored = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as ZonesValue)[zoneKey] : undefined;
    const protection = asNumber(stored?.protection);
    if (!spec || !field.hit) return { protection, hit: null };
    const hit = node(`${fieldKey}.${zoneKey}`, () =>
      run(field.hit!, (path) => {
        if (path[0] === "protection") return protection;
        if (path[0] === "mod") return spec.mod ?? 0;
        return undefined;
      }),
    );
    return { protection, hit: formulaNumber(hit) };
  }

  function resolve(path: string[]): FormulaValue | undefined {
    const [key, part] = path;
    const field = fields.get(key);
    if (!field) return undefined;
    const raw = values[key];
    switch (field.type) {
      case "number":
        if (field.formula) return node(key, () => run(field.formula!));
        return key in overrides ? overrides[key] : asNumber(raw, field.default ?? 0);
      case "stat":
        return part === "mod" ? statMod(field) : statValue(field);
      case "gauge": {
        if (part === "max") return gaugeMax(field);
        const gauge = isGauge(raw) ? raw : { current: gaugeMax(field) ?? 0 };
        return part === "temp" ? asNumber(gauge.temp) : asNumber(gauge.current);
      }
      case "dots":
        return part === "max" ? dotsMax(field) : asNumber(raw, field.default ?? 0);
      case "percent": {
        const value = asNumber(raw, field.default ?? 0);
        return part === "half" ? Math.floor(value / 2) : part === "fifth" ? Math.floor(value / 5) : value;
      }
      case "track":
        return asNumber(raw, field.default ?? field.min);
      case "checkbox":
        return raw === true;
      case "select":
        return Array.isArray(raw) ? (raw as string[]) : typeof raw === "string" ? raw : "";
      case "text":
        if (field.formula) return node(key, () => run(field.formula!));
        return typeof raw === "string" ? raw : "";
      case "dice":
        return field.formula ? node(key, () => run(field.formula!)) : typeof raw === "string" ? raw : "";
      case "table": {
        const rows = Array.isArray(raw) ? (raw as TableRow[]) : [];
        if (!part) return rows.length;
        return rows.map((row) => {
          const cell = row[part];
          return typeof cell === "boolean" || typeof cell === "number" || typeof cell === "string" ? cell : null;
        });
      }
      case "skills":
        return part ? skill(key, part).total : null;
      case "cards":
        return Array.isArray(raw) ? raw.length : 0;
      case "zones":
        return part ? zone(key, part).hit : null;
      default:
        return undefined;
    }
  }

  return {
    fields,
    value: (key) => resolve([key]) ?? null,
    stat: (key) => {
      const field = fields.get(key);
      if (field?.type !== "stat") return { value: 0, mod: null };
      return { value: statValue(field), mod: statMod(field) };
    },
    gauge: (key) => {
      const field = fields.get(key);
      if (field?.type !== "gauge") return { current: 0, max: null, temp: 0 };
      const max = gaugeMax(field);
      const raw = values[key];
      const current = isGauge(raw) ? asNumber(raw.current) : field.inverted ? 0 : (max ?? 0);
      return {
        current,
        max,
        temp: isGauge(raw) ? asNumber(raw.temp) : 0,
        ...(field.aggravated ? { aggravated: isGauge(raw) ? Math.max(0, Math.min(current, asNumber(raw.aggravated))) : 0 } : {}),
      };
    },
    dots: (key) => {
      const field = fields.get(key);
      if (field?.type !== "dots") return { checked: 0, max: 0 };
      const max = dotsMax(field);
      return { checked: Math.min(max, Math.max(0, asNumber(values[key], field.default ?? 0))), max };
    },
    percent: (key) => {
      const field = fields.get(key);
      const value = field?.type === "percent" ? asNumber(values[key], field.default ?? 0) : 0;
      return { value, half: Math.floor(value / 2), fifth: Math.floor(value / 5) };
    },
    skill,
    zone,
    skillByLabel: (fieldKey, label) => {
      const field = fields.get(fieldKey);
      const wanted = normalizeLabel(label);
      if (field?.type !== "skills" || !wanted) return null;
      const row = skillRows(field, values[fieldKey]).find((candidate) => normalizeLabel(candidate.label) === wanted);
      return row ? { ...skill(fieldKey, row.key), row } : null;
    },
    overridden: (id) => id in overrides,
  };
}

/** Un libellé comparable : sans accents, sans casse, espaces réduits. */
export function normalizeLabel(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Les lignes d'une liste de compétences, rangées comme sur la fiche : par
 * groupe (dans l'ordre où les groupes paraissent dans le modèle, les lignes
 * sans groupe d'abord), puis par ordre alphabétique dans chaque groupe.
 */
export function groupSkillRows<T extends { label: string; group?: string }>(rows: T[], locale: string): { group: string | null; rows: T[] }[] {
  const order: (string | null)[] = [];
  const byGroup = new Map<string | null, T[]>();
  for (const row of rows) {
    const group = row.group ?? null;
    if (!byGroup.has(group)) {
      byGroup.set(group, []);
      order.push(group);
    }
    byGroup.get(group)!.push(row);
  }
  order.sort((a, b) => (a === null ? -1 : b === null ? 1 : 0));
  return order.map((group) => ({
    group,
    rows: [...byGroup.get(group)!].sort((a, b) => a.label.localeCompare(b.label, locale, { sensitivity: "base", numeric: true })),
  }));
}

/** Les valeurs d'une fiche neuve : celles par défaut du modèle. */
export function defaultValues(body: Pick<TemplateBody, "tabs">): SheetValues {
  const values: SheetValues = {};
  for (const field of templateFields(body)) {
    switch (field.type) {
      case "text":
        if (field.default) values[field.key] = field.default;
        break;
      case "number":
        if (!field.formula && field.default !== undefined) values[field.key] = field.default;
        break;
      case "stat":
        if (field.default !== undefined) values[field.key] = field.default;
        break;
      case "percent":
        if (field.default !== undefined) values[field.key] = field.default;
        break;
      case "dots":
        if (field.default !== undefined) values[field.key] = field.default;
        break;
      case "track":
        values[field.key] = field.default ?? field.min;
        break;
    }
  }
  return values;
}

/** Les champs à montrer en mode séance ou sur la tablée du MJ. */
export function fieldsShownIn(body: Pick<TemplateBody, "tabs">, where: "session" | "table", extra: ExtraField[] = []): SheetField[] {
  return sheetFields(body, extra).filter((field) => field.show?.includes(where) && !field.private);
}

/** Un nombre signé à la française : +2, 0, −1. */
export function signed(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return "0";
}

/** Le total d'une compétence : un bonus (+6) ou un nombre de dés (6D). */
export function skillTotal(skills: { dice?: boolean }, total: number | null): string {
  return skills.dice ? `${total ?? 0}D` : signed(total ?? 0);
}

/** Texte court d'une valeur, pour les listes, le MCP et la tablée. */
export function displayValue(computed: ComputedSheet, field: SheetField, values: SheetValues): string {
  switch (field.type) {
    case "stat": {
      const { value, mod } = computed.stat(field.key);
      return mod === null ? String(value) : `${value} (${signed(mod)})`;
    }
    case "gauge": {
      const { current, max, temp, aggravated } = computed.gauge(field.key);
      return `${current}${max !== null ? ` / ${max}` : ""}${temp ? ` (+${temp} temp.)` : ""}${aggravated ? ` (dont ${aggravated} aggravé${aggravated > 1 ? "s" : ""})` : ""}`;
    }
    case "dots": {
      const { checked, max } = computed.dots(field.key);
      return `${checked} / ${max}`;
    }
    case "percent": {
      const { value, half, fifth } = computed.percent(field.key);
      return `${value} % (${half} / ${fifth})`;
    }
    case "number": {
      const value = formulaNumber(computed.value(field.key));
      return `${field.signed ? signed(value) : value}${field.unit ? ` ${field.unit}` : ""}`;
    }
    case "checkbox":
      return values[field.key] === true ? "oui" : "non";
    case "select": {
      const raw = values[field.key];
      return Array.isArray(raw) ? raw.join(", ") : typeof raw === "string" ? raw : "";
    }
    case "table":
      return `${Array.isArray(values[field.key]) ? (values[field.key] as unknown[]).length : 0} ligne(s)`;
    case "cards":
      return `${Array.isArray(values[field.key]) ? (values[field.key] as unknown[]).length : 0} entrée(s)`;
    case "skills":
      return `${field.rows.length} compétences`;
    case "zones": {
      const raw = (values[field.key] ?? {}) as ZonesValue;
      return field.zones
        .filter((zone) => raw[zone.key]?.wounds)
        .map((zone) => `${zone.label} : ${raw[zone.key]!.wounds}`)
        .join(" ; ");
    }
    case "note":
      return field.text;
    case "file": {
      const raw = values[field.key] as FileValue | undefined;
      return raw?.name ?? "";
    }
    default: {
      const value = computed.value(field.key);
      return value === null ? "" : String(value);
    }
  }
}
