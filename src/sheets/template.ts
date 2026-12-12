// Copie de joutes-app `lib/sheets/template.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

import { z } from "zod";
import { FormulaError, formulaRefs, parseFormula } from "./formula.ts";

/**
 * Le modèle d'une fiche : sa forme, jamais ses valeurs.
 *
 * Onglets → sections (posées sur une grille de 1 à 4 colonnes) → champs.
 * Chaque champ a une **clé** stable : la fiche range sa valeur sous cette
 * clé, les formules la citent (`@corps`), et la mise à jour d'un modèle
 * reprend les valeurs clé par clé. Changer un libellé ne casse rien ;
 * changer une clé, si (c'est un autre champ).
 */

export const FIELD_TYPES = [
  "text",
  "number",
  "select",
  "checkbox",
  "stat",
  "gauge",
  "dots",
  "percent",
  "dice",
  "track",
  "table",
  "skills",
  "cards",
  "image",
  "file",
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

/** Les colonnes d'un tableau : un sous-ensemble des types simples. */
export const COLUMN_TYPES = ["text", "number", "dice", "select", "checkbox"] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];

/** Où un champ paraît en plus de la fiche. */
export const FIELD_SHOW = ["session", "table"] as const;
export type FieldShow = (typeof FIELD_SHOW)[number];

export const SKILL_MODES = ["bonus", "pool", "percent"] as const;
export type SkillMode = (typeof SKILL_MODES)[number];

export const FIELD_COLORS = ["green", "red", "amber", "violet", "cyan", "slate"] as const;
export type FieldColor = (typeof FIELD_COLORS)[number];

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const keySchema = z.string().regex(KEY_PATTERN, "Clé : lettres minuscules, chiffres et _, en commençant par une lettre");
const labelSchema = z.string().trim().min(1, "Libellé requis").max(80);
const formulaSchema = z.string().trim().min(1).max(300);
const numberOrFormula = z.union([z.number().finite(), formulaSchema]);

const optionSchema = z.string().trim().min(1).max(80);

const columnSchema = z
  .object({
    key: keySchema,
    label: labelSchema,
    type: z.enum(COLUMN_TYPES),
    options: z.array(optionSchema).max(50).optional(),
    width: z.number().int().min(40).max(400).optional(),
    /** Colonne de texte sur plusieurs lignes (retour à la ligne permis). */
    multiline: z.boolean().optional(),
    /** Clé d'une liste de compétences : la saisie propose les compétences de la fiche. */
    suggest: keySchema.optional(),
  })
  .strict();

const skillRowSchema = z
  .object({
    key: keySchema,
    label: labelSchema,
    /** La caractéristique liée (clé d'un champ `stat` ou `number`). */
    stat: keySchema.optional(),
    /** Valeur de base d'une compétence en pourcentage (Cthulhu). */
    base: z.number().int().min(0).max(100).optional(),
  })
  .strict();

const fieldBase = {
  key: keySchema,
  label: labelSchema,
  help: z.string().trim().max(200).optional(),
  /** Largeur dans la grille de la section, en colonnes (défaut 1). */
  span: z.number().int().min(1).max(4).optional(),
  show: z.array(z.enum(FIELD_SHOW)).max(FIELD_SHOW.length).optional(),
  /** Visible du seul propriétaire de la fiche. */
  private: z.boolean().optional(),
  /** Le MJ de la campagne peut le modifier (PV, états, ressources). */
  gmEdit: z.boolean().optional(),
};

export const fieldSchema = z.discriminatedUnion("type", [
  z.object({ ...fieldBase, type: z.literal("text"), multiline: z.boolean().optional(), default: z.string().max(2000).optional() }).strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("number"),
      min: z.number().finite().optional(),
      max: z.number().finite().optional(),
      default: z.number().finite().optional(),
      /** Un nombre calculé : la fiche ne le saisit pas (le joueur peut le forcer). */
      formula: formulaSchema.optional(),
      /** Affiche le signe (+2, −1), pour un bonus. */
      signed: z.boolean().optional(),
      unit: z.string().trim().max(12).optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("select"),
      options: z.array(optionSchema).min(1).max(80),
      multiple: z.boolean().optional(),
    })
    .strict(),
  z.object({ ...fieldBase, type: z.literal("checkbox") }).strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("stat"),
      min: z.number().int().optional(),
      max: z.number().int().optional(),
      default: z.number().int().optional(),
      /** Le modificateur, en formule ; sans elle, la caractéristique n'en a pas. */
      mod: formulaSchema.optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("gauge"),
      /** Le maximum : un nombre, une formule, ou saisi sur la fiche s'il est absent. */
      max: numberOrFormula.optional(),
      temp: z.boolean().optional(),
      color: z.enum(FIELD_COLORS).optional(),
      /** Une jauge qui monte quand ça va mal (stress, blessures). */
      inverted: z.boolean().optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("dots"),
      count: z.union([z.number().int().min(1).max(30), formulaSchema]),
      color: z.enum(FIELD_COLORS).optional(),
    })
    .strict(),
  z.object({ ...fieldBase, type: z.literal("percent"), default: z.number().int().min(0).max(100).optional() }).strict(),
  z.object({ ...fieldBase, type: z.literal("dice"), formula: formulaSchema.optional() }).strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("track"),
      min: z.number().int().min(-100).max(100),
      max: z.number().int().min(-100).max(200),
      default: z.number().int().optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("table"),
      columns: z.array(columnSchema).min(1).max(8),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("skills"),
      mode: z.enum(SKILL_MODES),
      rows: z.array(skillRowSchema).min(1).max(80),
      /** Rang maximal (mode bonus et réserve) ; affiché en points jusqu'à 5. */
      rankMax: z.number().int().min(1).max(10).optional(),
      /**
       * Total d'une ligne (mode bonus), avec `@rank`, `@stat` et `@stat.mod`
       * pour la ligne ; les autres clés de la fiche restent lisibles.
       */
      total: formulaSchema.optional(),
      /** Les joueurs peuvent ajouter leurs propres lignes. */
      custom: z.boolean().optional(),
    })
    .strict(),
  z.object({ ...fieldBase, type: z.literal("cards"), tags: z.array(optionSchema).max(30).optional() }).strict(),
  z.object({ ...fieldBase, type: z.literal("image") }).strict(),
  z.object({ ...fieldBase, type: z.literal("file") }).strict(),
]);

export type SheetField = z.infer<typeof fieldSchema>;
export type FieldOf<T extends FieldType> = Extract<SheetField, { type: T }>;

export const sectionSchema = z
  .object({
    key: keySchema,
    title: z.string().trim().max(80),
    columns: z.number().int().min(1).max(4).optional(),
    fields: z.array(fieldSchema).max(80),
  })
  .strict();
export type SheetSection = z.infer<typeof sectionSchema>;

export const tabSchema = z
  .object({
    key: keySchema,
    title: labelSchema,
    sections: z.array(sectionSchema).max(30),
  })
  .strict();
export type SheetTab = z.infer<typeof tabSchema>;

/** Un repos (court, long…) : ce qu'il remet à zéro ou au maximum. */
export const restSchema = z
  .object({
    key: keySchema,
    label: labelSchema,
    resets: z
      .array(
        z
          .object({
            field: keySchema,
            /** `max` : jauge pleine, points tous libres ; `empty` : à zéro ; un nombre : de combien remonter. */
            to: z.union([z.literal("max"), z.literal("empty"), z.number().int().min(-100).max(100)]),
          })
          .strict(),
      )
      .min(1)
      .max(40),
  })
  .strict();
export type SheetRest = z.infer<typeof restSchema>;

export const templateBodySchema = z
  .object({
    tabs: z.array(tabSchema).min(1).max(12),
    /** Clés du nom, du sous-titre (classe, niveau…) et du portrait, pour les listes. */
    nameField: keySchema,
    subtitleFields: z.array(keySchema).max(4).optional(),
    portraitField: keySchema.optional(),
    /** Le champ où le MJ verse l'expérience en fin de séance. */
    xpField: keySchema.optional(),
    rests: z.array(restSchema).max(4).optional(),
  })
  .strict();
export type TemplateBody = z.infer<typeof templateBodySchema>;

/** Toutes les clés de champ d'un modèle, dans l'ordre. */
export function templateFields(body: Pick<TemplateBody, "tabs">): SheetField[] {
  return body.tabs.flatMap((tab) => tab.sections.flatMap((section) => section.fields));
}

/** Parties lisibles d'un champ dans une formule (`@cle.partie`). */
export function fieldParts(field: SheetField): string[] {
  switch (field.type) {
    case "stat":
      return field.mod ? ["mod"] : [];
    case "gauge":
      return ["current", "max", "temp"];
    case "dots":
      return ["max"];
    case "percent":
      return ["half", "fifth"];
    case "table":
      return field.columns.map((column) => column.key);
    case "skills":
      return field.rows.map((row) => row.key);
    default:
      return [];
  }
}

export type TemplateIssue = { path: string; message: string };

/** Les formules d'un champ, avec l'endroit où elles vivent. */
function fieldFormulas(field: SheetField): { at: string; source: string }[] {
  const found: { at: string; source: string }[] = [];
  if (field.type === "number" && field.formula) found.push({ at: field.key, source: field.formula });
  if (field.type === "stat" && field.mod) found.push({ at: `${field.key}.mod`, source: field.mod });
  if (field.type === "gauge" && typeof field.max === "string") found.push({ at: `${field.key}.max`, source: field.max });
  if (field.type === "dots" && typeof field.count === "string") found.push({ at: `${field.key}.max`, source: field.count });
  if (field.type === "dice" && field.formula) found.push({ at: field.key, source: field.formula });
  if (field.type === "skills" && field.total) found.push({ at: `${field.key}.*`, source: field.total });
  return found;
}

/**
 * Ce qui ne va pas dans un modèle, au-delà de sa forme (que le schéma
 * vérifie) : clés en double, formules illisibles, références à des clés
 * absentes, formules qui tournent en rond, champs spéciaux introuvables.
 */
export function validateTemplate(body: TemplateBody): TemplateIssue[] {
  const issues: TemplateIssue[] = [];
  const fields = templateFields(body);
  const byKey = new Map<string, SheetField>();
  const sectionKeys = new Set<string>();
  const tabKeys = new Set<string>();

  for (const tab of body.tabs) {
    if (tabKeys.has(tab.key)) issues.push({ path: `tabs.${tab.key}`, message: `Onglet « ${tab.key} » en double` });
    tabKeys.add(tab.key);
    for (const section of tab.sections) {
      if (sectionKeys.has(section.key)) issues.push({ path: `sections.${section.key}`, message: `Section « ${section.key} » en double` });
      sectionKeys.add(section.key);
    }
  }
  for (const field of fields) {
    if (byKey.has(field.key)) issues.push({ path: field.key, message: `Clé « ${field.key} » en double` });
    byKey.set(field.key, field);
    if (field.type === "table") {
      const seen = new Set<string>();
      for (const column of field.columns) {
        if (seen.has(column.key)) issues.push({ path: `${field.key}.${column.key}`, message: `Colonne « ${column.key} » en double` });
        seen.add(column.key);
        if (column.type === "select" && !column.options?.length) issues.push({ path: `${field.key}.${column.key}`, message: "Une colonne à choix a besoin d'options" });
        if ((column.multiline || column.suggest) && column.type !== "text") issues.push({ path: `${field.key}.${column.key}`, message: "Seule une colonne de texte s'écrit sur plusieurs lignes ou propose des compétences" });
      }
    }
    if (field.type === "skills") {
      const seen = new Set<string>();
      for (const row of field.rows) {
        if (seen.has(row.key)) issues.push({ path: `${field.key}.${row.key}`, message: `Ligne « ${row.key} » en double` });
        seen.add(row.key);
      }
    }
    if ((field.type === "number" || field.type === "stat" || field.type === "track") && field.min !== undefined && field.max !== undefined && field.min > field.max) {
      issues.push({ path: field.key, message: "Le minimum dépasse le maximum" });
    }
  }

  for (const field of fields) {
    if (field.type !== "table") continue;
    for (const column of field.columns) {
      if (column.suggest && byKey.get(column.suggest)?.type !== "skills") {
        issues.push({ path: `${field.key}.${column.key}`, message: `« ${column.suggest} » n'est pas une liste de compétences` });
      }
    }
  }

  const special: [string, string | undefined, FieldType[]][] = [
    ["nameField", body.nameField, ["text"]],
    ["portraitField", body.portraitField, ["image"]],
    ["xpField", body.xpField, ["number"]],
  ];
  for (const [path, key, types] of special) {
    if (!key) continue;
    const field = byKey.get(key);
    if (!field) issues.push({ path, message: `Champ « ${key} » introuvable` });
    else if (!types.includes(field.type)) issues.push({ path, message: `« ${key} » doit être de type ${types.join(" ou ")}` });
    else if (field.private && path !== "xpField") issues.push({ path, message: `« ${key} » est réservé au joueur : il ne peut pas servir dans les listes` });
  }
  for (const key of body.subtitleFields ?? []) {
    const field = byKey.get(key);
    if (!field) issues.push({ path: "subtitleFields", message: `Champ « ${key} » introuvable` });
    else if (field.private) issues.push({ path: "subtitleFields", message: `« ${key} » est réservé au joueur : il ne peut pas servir dans les listes` });
  }
  for (const rest of body.rests ?? []) {
    for (const reset of rest.resets) {
      const field = byKey.get(reset.field);
      if (!field) issues.push({ path: `rests.${rest.key}`, message: `Champ « ${reset.field} » introuvable` });
      else if (!["gauge", "dots", "number", "track"].includes(field.type)) {
        issues.push({ path: `rests.${rest.key}`, message: `« ${reset.field} » ne se remet pas à zéro (jauge, points, nombre ou piste)` });
      }
    }
  }

  // Formules : lecture, références, puis cycles entre nœuds calculés.
  const edges = new Map<string, string[]>();
  for (const field of fields) {
    for (const { at, source } of fieldFormulas(field)) {
      let refs: string[];
      try {
        refs = formulaRefs(parseFormula(source));
      } catch (error) {
        issues.push({ path: at, message: error instanceof FormulaError ? `Formule : ${error.message}` : "Formule illisible" });
        continue;
      }
      const deps: string[] = [];
      for (const ref of refs) {
        const [key, part] = ref.split(".");
        if (field.type === "skills" && (key === "rank" || key === "stat")) {
          if (key === "rank" && part) issues.push({ path: at, message: "@rank n'a pas de partie" });
          if (key === "stat" && part && part !== "mod") issues.push({ path: at, message: "@stat n'a que .mod" });
          continue;
        }
        const target = byKey.get(key);
        if (!target) {
          issues.push({ path: at, message: `@${ref} : champ introuvable` });
          continue;
        }
        if (part && !fieldParts(target).includes(part)) {
          issues.push({ path: at, message: `@${ref} : « ${target.label} » n'a pas de partie « ${part} »` });
          continue;
        }
        deps.push(nodeId(target, part));
      }
      if (field.type === "skills") {
        for (const row of field.rows) {
          if (row.stat) {
            const stat = byKey.get(row.stat);
            if (!stat) issues.push({ path: `${field.key}.${row.key}`, message: `Caractéristique « ${row.stat} » introuvable` });
            else if (stat.type === "stat" && stat.mod) deps.push(`${stat.key}.mod`);
          }
        }
      }
      edges.set(at === `${field.key}.*` ? field.key : at, deps);
    }
  }
  const cycle = findCycle(edges);
  if (cycle) issues.push({ path: cycle[0], message: `Les formules tournent en rond : ${cycle.join(" → ")}` });
  return issues;
}

/** Le nœud de calcul qu'une référence lit. */
function nodeId(field: SheetField, part: string | undefined): string {
  if (field.type === "stat" && part === "mod") return `${field.key}.mod`;
  if (field.type === "gauge" && part === "max") return `${field.key}.max`;
  if (field.type === "dots" && part === "max") return `${field.key}.max`;
  return field.key;
}

function findCycle(edges: Map<string, string[]>): string[] | null {
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];
  const visit = (node: string): string[] | null => {
    const current = state.get(node);
    if (current === "done") return null;
    if (current === "visiting") return [...stack.slice(stack.indexOf(node)), node];
    state.set(node, "visiting");
    stack.push(node);
    for (const next of edges.get(node) ?? []) {
      const found = visit(next);
      if (found) return found;
    }
    stack.pop();
    state.set(node, "done");
    return null;
  };
  for (const node of edges.keys()) {
    const found = visit(node);
    if (found) return found;
  }
  return null;
}

/** Une clé lisible depuis un libellé : « Points de vie » → `points_de_vie`. */
export function keyFromLabel(label: string, taken: Iterable<string> = []): string {
  const base =
    label
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .replace(/^[0-9_]+/, "")
      .slice(0, 32) || "champ";
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let n = 2; ; n += 1) {
    const candidate = `${base}_${n}`;
    if (!used.has(candidate)) return candidate;
  }
}

export const isFieldKey = (value: string) => KEY_PATTERN.test(value);
