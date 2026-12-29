// Copie de joutes-app `lib/sheets/template.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

import { z } from "zod";
import { FormulaError, formulaRefs, MAX_FORMULA_LENGTH, parseFormula } from "./formula.ts";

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
  "zones",
  "note",
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

/** Les colonnes d'un tableau : un sous-ensemble des types simples. */
export const COLUMN_TYPES = ["text", "number", "dice", "select", "checkbox", "dots"] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];

/** Où un champ paraît en plus de la fiche. */
export const FIELD_SHOW = ["session", "table"] as const;
export type FieldShow = (typeof FIELD_SHOW)[number];

/** `rank` : le rang seul, sans total (L'Anneau Unique, L5A, Te Deum). */
export const SKILL_MODES = ["bonus", "pool", "percent", "rank"] as const;
export type SkillMode = (typeof SKILL_MODES)[number];

export const FIELD_COLORS = ["green", "red", "amber", "violet", "cyan", "slate"] as const;
export type FieldColor = (typeof FIELD_COLORS)[number];

/** Les habillages des fiches : celui de Joutes, ou celui d'un jeu (modèles officiels). */
export const SHEET_THEMES = ["joutes", "starwars", "dnd", "cthulhu", "onering", "tedeum", "l5r", "septmer", "alien", "vampire"] as const;
export type SheetTheme = (typeof SHEET_THEMES)[number];

/** Le style des titres de section, pour les modèles de joueurs. */
/** `side` : le titre dans la marge, à la verticale, entre crochets (L5A). */
export const HEADING_STYLES = ["plain", "band", "rule", "frame", "side"] as const;
export type HeadingStyle = (typeof HEADING_STYLES)[number];

/** Présentations possibles, par type de champ (la première est celle par défaut). */
export const FIELD_LOOKS = {
  number: ["plain", "diamond", "ring", "octagon"],
  select: ["menu", "checks"],
  stat: ["card", "medallion", "block", "diamond", "ring", "band", "pips", "octagon"],
  percent: ["card", "triple"],
  gauge: ["bar", "threshold", "track", "diamond", "spiral", "boxes"],
  dots: ["circle", "diamond", "square"],
  skills: ["list", "table", "nested", "columns"],
  table: ["rows", "blocks"],
  zones: ["silhouette", "list"],
} as const satisfies Partial<Record<FieldType, readonly string[]>>;

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const keySchema = z.string().regex(KEY_PATTERN, "Clé : lettres minuscules, chiffres et _, en commençant par une lettre");
const labelSchema = z.string().trim().min(1, "Libellé requis").max(80);
const formulaSchema = z.string().trim().min(1).max(MAX_FORMULA_LENGTH);
const numberOrFormula = z.union([z.number().finite(), formulaSchema]);

const optionSchema = z.string().trim().min(1).max(80);

const columnSchema = z
  .object({
    key: keySchema,
    label: labelSchema,
    type: z.enum(COLUMN_TYPES),
    options: z.array(optionSchema).max(50).optional(),
    /** Colonne en ronds à cocher (`dots`) : leur nombre, 5 par défaut. */
    max: z.number().int().min(1).max(10).optional(),
    width: z.number().int().min(40).max(400).optional(),
    /** Colonne de texte sur plusieurs lignes (retour à la ligne permis). */
    multiline: z.boolean().optional(),
    /** Clé d'une liste de compétences : la saisie propose les compétences de la fiche. */
    suggest: keySchema.optional(),
    /** Colonne gardée mais pas montrée (ce qu'il faut pour annuler une dépense d'expérience). */
    hidden: z.boolean().optional(),
    /**
     * Colonne calculée : la compétence nommée dans la colonne `column` de la
     * ligne (une colonne à `suggest`) donne sa valeur, sa moitié ou son cinquième.
     * Rien n'est saisi ni gardé.
     */
    from: z
      .object({
        column: keySchema,
        part: z.enum(["total", "half", "fifth"]).optional(),
      })
      .strict()
      .optional(),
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
    /** Le groupe de la ligne (compétences de combat, de connaissance…), dans l'ordre où les groupes paraissent. */
    group: z.string().trim().min(1).max(60).optional(),
    /** Ligne mise en avant (valeur dérivée de la caractéristique, Te Deum). */
    strong: z.boolean().optional(),
    /**
     * Valeur calculée de la ligne, qui ne se saisit plus (compétences de base
     * de Te Deum). `@stat` (et `@stat.mod`) lit la caractéristique de la ligne.
     */
    formula: formulaSchema.optional(),
  })
  .strict();

/** Ce qu'un groupe de compétences affiche en plus de ses lignes : une phrase et ses approches (L5A). */
const skillGroupSchema = z
  .object({
    /** Le nom du groupe, tel que les lignes le portent (`row.group`). */
    group: z.string().trim().min(1).max(60),
    hint: z.string().trim().max(120).optional(),
    /** Les approches, chacune liée à une caractéristique dont la valeur s'affiche à côté. */
    approaches: z
      .array(z.object({ label: labelSchema, stat: keySchema }).strict())
      .max(8)
      .optional(),
  })
  .strict();

/** Une zone de localisation (Te Deum : « 13-17. Corps », malus d'Endurance −2). */
const zoneSchema = z
  .object({
    key: keySchema,
    label: labelSchema,
    /** La plage du dé qui désigne la zone (« 13-17 »). */
    range: z.string().trim().max(12).optional(),
    /** Le modificateur de la zone, lu par la formule du champ (`@mod`). */
    mod: z.number().int().min(-20).max(20).optional(),
    /** Zone large (deux colonnes de la silhouette : tête, corps). */
    wide: z.boolean().optional(),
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
  z.object({
    ...fieldBase,
    type: z.literal("text"),
    multiline: z.boolean().optional(),
    default: z.string().max(2000).optional(),
    /** Texte calculé, qui ne se saisit plus (attribut d'une caractéristique de Te Deum). */
    formula: formulaSchema.optional(),
  }).strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("number"),
      look: z.enum(FIELD_LOOKS.number).optional(),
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
      /** `checks` : toutes les options en cases à cocher (la Providence de Te Deum). */
      look: z.enum(FIELD_LOOKS.select).optional(),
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
      look: z.enum(FIELD_LOOKS.stat).optional(),
      /** Listes de compétences dont les lignes liées à cette caractéristique s'affichent dans son bloc (« block », « diamond », « band »). */
      with: z.array(keySchema).max(4).optional(),
      /** Libellé du modificateur (« Seuil de réussite »). */
      modLabel: z.string().trim().min(1).max(40).optional(),
      /** Couleur et signe (un kanji, une lettre) de la présentation « ring ». */
      color: z.enum(FIELD_COLORS).optional(),
      glyph: z.string().trim().min(1).max(3).optional(),
      /** Champs affichés dans le bandeau de la caractéristique (dé, dé négatif, expérience), et plus ailleurs. */
      extras: z.array(keySchema).max(6).optional(),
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
      look: z.enum(FIELD_LOOKS.gauge).optional(),
      /** Présentation « spiral » : une étoile toutes les `major` cases (5 par défaut). */
      major: z.number().int().min(2).max(20).optional(),
      /** Présentation « spiral » : l'effet de chaque étoile ; la dernière étoile porte toujours le dernier. */
      stages: z.array(z.string().trim().min(1).max(120)).max(10).optional(),
      /**
       * Jauge de dégâts superficiels et aggravés (Vampire) : `current` compte
       * toutes les cases marquées, `aggravated` celles barrées d'une croix. Une
       * jauge pleine qui prend un dégât superficiel en change un en aggravé.
       */
      aggravated: z.boolean().optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("dots"),
      count: z.union([z.number().int().min(1).max(30), formulaSchema]),
      /** Cases cochées d'une fiche neuve (Humanité 7 de Vampire). */
      default: z.number().int().min(0).max(30).optional(),
      color: z.enum(FIELD_COLORS).optional(),
      look: z.enum(FIELD_LOOKS.dots).optional(),
    })
    .strict(),
  z
    .object({ ...fieldBase, type: z.literal("percent"), default: z.number().int().min(0).max(100).optional(), look: z.enum(FIELD_LOOKS.percent).optional() })
    .strict(),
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
      columns: z.array(columnSchema).min(1).max(12),
      /** Une colonne de texte affichée sous sa ligne, sur toute la largeur (le « spécial » d'une arme). */
      detail: keySchema.optional(),
      /** `blocks` : un bloc par ligne, trois de front (les Disciplines de Vampire). */
      look: z.enum(FIELD_LOOKS.table).optional(),
    })
    .strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("skills"),
      mode: z.enum(SKILL_MODES),
      rows: z.array(skillRowSchema).min(1).max(80),
      /** Rang maximal (mode bonus et réserve) ; affiché en points jusqu'à 5. */
      rankMax: z.number().int().min(1).max(20).optional(),
      /**
       * Total d'une ligne (mode bonus), avec `@rank`, `@stat` et `@stat.mod`
       * pour la ligne ; les autres clés de la fiche restent lisibles.
       */
      total: formulaSchema.optional(),
      /** Le total est un nombre de dés à lancer (Alien) : « 6D », sans signe. */
      dice: z.boolean().optional(),
      /** Les joueurs peuvent ajouter leurs propres lignes. */
      custom: z.boolean().optional(),
      /** Une case par ligne pour noter une réussite (expérience de l'Appel de Cthulhu). */
      marks: z.boolean().optional(),
      /** Une précision libre par ligne (les spécialités de Vampire). */
      notes: z.boolean().optional(),
      /** Ce que demande cette précision (« Spécialité »). */
      notesLabel: z.string().trim().min(1).max(40).optional(),
      /**
       * `nested` : les lignes s'affichent dans le bloc de leur caractéristique (voir `with`) ;
       * `columns` : une colonne par groupe (Vampire).
       */
      look: z.enum(FIELD_LOOKS.skills).optional(),
      /** Libellé commun des lignes dans le bloc d'une caractéristique (« Sauvegarde »). */
      nestedLabel: labelSchema.optional(),
      /** Libellé de la case de chaque ligne (« Favorite ») ; sans lui, c'est une réussite à noter. */
      marksLabel: z.string().trim().min(1).max(40).optional(),
      /** Phrase et approches par groupe. */
      groups: z.array(skillGroupSchema).max(12).optional(),
    })
    .strict(),
  z.object({ ...fieldBase, type: z.literal("cards"), tags: z.array(optionSchema).max(30).optional() }).strict(),
  z.object({ ...fieldBase, type: z.literal("image") }).strict(),
  z.object({ ...fieldBase, type: z.literal("file") }).strict(),
  z
    .object({
      ...fieldBase,
      type: z.literal("zones"),
      zones: z.array(zoneSchema).min(1).max(20),
      /**
       * Une valeur calculée par zone (Te Deum : « Touché »), avec `@protection`
       * (l'armure saisie dans la zone) et `@mod` (celui de la zone).
       */
      hit: formulaSchema.optional(),
      hitLabel: z.string().trim().min(1).max(40).optional(),
      look: z.enum(FIELD_LOOKS.zones).optional(),
    })
    .strict(),
  /** Un texte fixe du modèle (règle à garder sous les yeux) : rien ne se saisit. */
  z.object({ ...fieldBase, type: z.literal("note"), text: z.string().trim().min(1).max(2000) }).strict(),
]);

export type SheetField = z.infer<typeof fieldSchema>;
export type FieldOf<T extends FieldType> = Extract<SheetField, { type: T }>;

export const sectionSchema = z
  .object({
    key: keySchema,
    title: z.string().trim().max(80),
    columns: z.number().int().min(1).max(4).optional(),
    /** La colonne de page de l'onglet où la section se range (1 à 3) ; 0 : toute la largeur. */
    column: z.number().int().min(0).max(3).optional(),
    /** Commence une nouvelle bande de colonnes : sur téléphone, les sections d'avant passent d'abord. */
    band: z.boolean().optional(),
    /**
     * `pentagon` : les cinq premières caractéristiques de la section en pentagone (les anneaux de L5A) ;
     * `compass` : les quatre premières en losange, chacune entourée de ses compétences (Alien).
     */
    arrange: z.enum(["grid", "pentagon", "compass"]).optional(),
    fields: z.array(fieldSchema).max(80),
  })
  .strict();
export type SheetSection = z.infer<typeof sectionSchema>;

export const tabSchema = z
  .object({
    key: keySchema,
    title: labelSchema,
    /** Colonnes de page (comme les fiches papier) ; une seule sur téléphone. */
    columns: z.number().int().min(1).max(3).optional(),
    /** Largeurs relatives des colonnes de page (1 à 6 chacune). */
    columnWidths: z.array(z.number().int().min(1).max(6)).min(1).max(3).optional(),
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

/**
 * Le mode « expérience » (Te Deum) : l'expérience se range par caractéristique
 * et se dépense pour monter caractéristiques, compétences et Grâces ; chaque
 * dépense va au journal et peut s'annuler.
 */
const experienceSchema = z
  .object({
    /** Pour chaque caractéristique, le nombre qui tient son expérience. */
    pools: z.record(keySchema, keySchema),
    /** Les paliers des caractéristiques : score minimal de chaque niveau et coût pour l'atteindre depuis le précédent. */
    steps: z.array(z.object({ min: z.number().int(), cost: z.number().int().min(0) }).strict()).min(1).max(12),
    /** `level` : le + passe au niveau suivant ; `point` : un point, au prix du niveau suivant. */
    statMode: z.enum(["level", "point"]).optional(),
    /** La liste de compétences : monter d'un rang coûte le rang à atteindre (une compétence nouvelle : 1). */
    skills: keySchema.optional(),
    /** Les Grâces : le nombre déjà acquis, et le coût de la suivante (ce coût × ce nombre), pris dans toutes les réserves. */
    graces: z.object({ count: keySchema, cost: z.number().int().min(1) }).strict().optional(),
    /** Le journal des dépenses (un tableau). */
    log: keySchema,
  })
  .strict();
export type ExperienceRules = z.infer<typeof experienceSchema>;
/** Les colonnes du journal d'expérience : les quatre premières se lisent, les autres servent à annuler. */
export const EXPERIENCE_LOG_COLUMNS = ["quand", "quoi", "cout", "reserve", "cible", "de", "a", "vide", "lot", "pool"] as const;

export const templateBodySchema = z
  .object({
    tabs: z.array(tabSchema).min(1).max(12),
    /** Clés du nom, du sous-titre (classe, niveau…) et du portrait, pour les listes. */
    nameField: keySchema,
    subtitleFields: z.array(keySchema).max(4).optional(),
    portraitField: keySchema.optional(),
    /** Le champ où le MJ verse l'expérience en fin de séance. */
    xpField: keySchema.optional(),
    experience: experienceSchema.optional(),
    rests: z.array(restSchema).max(4).optional(),
    /** L'habillage (les modèles officiels portent celui de leur jeu). */
    theme: z.enum(SHEET_THEMES).optional(),
    /** Couleur d'accent, en #rrggbb. */
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Couleur : #rrggbb").optional(),
    headings: z.enum(HEADING_STYLES).optional(),
  })
  .strict();
export type TemplateBody = z.infer<typeof templateBodySchema>;

/**
 * Les champs qui s'affichent dans un autre : listes de compétences rangées
 * dans les caractéristiques (`nested`), champs d'un bandeau (`extras`).
 */
export function embeddedKeys(fields: SheetField[]): Set<string> {
  const keys = new Set<string>();
  for (const field of fields) {
    if (field.type === "skills" && field.look === "nested") keys.add(field.key);
    if (field.type === "stat") for (const key of field.extras ?? []) keys.add(key);
  }
  return keys;
}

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
    case "zones":
      return field.zones.map((zone) => zone.key);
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
  if ((field.type === "dice" || field.type === "text") && field.formula) found.push({ at: field.key, source: field.formula });
  if (field.type === "skills" && field.total) found.push({ at: `${field.key}.*`, source: field.total });
  if (field.type === "skills") for (const row of field.rows) if (row.formula) found.push({ at: `${field.key}.${row.key}`, source: row.formula });
  if (field.type === "zones" && field.hit) found.push({ at: `${field.key}.*`, source: field.hit });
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
    const pageColumns = tab.columns ?? 1;
    if (tab.columnWidths && tab.columnWidths.length !== pageColumns) {
      issues.push({ path: `tabs.${tab.key}`, message: `Il faut une largeur par colonne de page (${pageColumns})` });
    }
    for (const section of tab.sections) {
      if (sectionKeys.has(section.key)) issues.push({ path: `sections.${section.key}`, message: `Section « ${section.key} » en double` });
      sectionKeys.add(section.key);
      if ((section.column ?? 0) > pageColumns) {
        issues.push({ path: `sections.${section.key}`, message: `L'onglet n'a que ${pageColumns} colonne(s) de page` });
      }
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
        if (column.from) {
          const source = field.columns.find((item) => item.key === column.from!.column);
          if (!source?.suggest) issues.push({ path: `${field.key}.${column.key}`, message: `« ${column.from.column} » n'est pas une colonne qui propose des compétences` });
          else if (source.from) issues.push({ path: `${field.key}.${column.key}`, message: "Une colonne calculée ne se calcule pas depuis une autre" });
        }
      }
      if (field.detail) {
        const detail = field.columns.find((column) => column.key === field.detail);
        if (!detail || detail.type !== "text" || detail.from) issues.push({ path: `${field.key}.detail`, message: `« ${field.detail} » doit être une colonne de texte du tableau` });
      }
    }
    if (field.type === "skills") {
      const seen = new Set<string>();
      for (const row of field.rows) {
        if (seen.has(row.key)) issues.push({ path: `${field.key}.${row.key}`, message: `Ligne « ${row.key} » en double` });
        seen.add(row.key);
      }
      const groups = new Set(field.rows.map((row) => row.group).filter(Boolean));
      for (const info of field.groups ?? []) {
        if (!groups.has(info.group)) issues.push({ path: `${field.key}.groups`, message: `Aucune ligne n'est du groupe « ${info.group} »` });
      }
    }
    if (field.type === "gauge" && field.aggravated && !field.inverted) {
      issues.push({ path: field.key, message: "Une jauge de dégâts aggravés se remplit quand ça va mal (« inverted »)" });
    }
    if (field.type === "zones") {
      const seen = new Set<string>();
      for (const zone of field.zones) {
        if (seen.has(zone.key)) issues.push({ path: `${field.key}.${zone.key}`, message: `Zone « ${zone.key} » en double` });
        seen.add(zone.key);
      }
    }
    if ((field.type === "number" || field.type === "stat" || field.type === "track") && field.min !== undefined && field.max !== undefined && field.min > field.max) {
      issues.push({ path: field.key, message: "Le minimum dépasse le maximum" });
    }
  }

  const nestedIn = new Set<string>();
  for (const field of fields) {
    if (field.type === "stat") {
      for (const key of field.with ?? []) {
        if (byKey.get(key)?.type !== "skills") issues.push({ path: `${field.key}.with`, message: `« ${key} » n'est pas une liste de compétences` });
        else nestedIn.add(key);
      }
      for (const key of field.extras ?? []) {
        const extra = byKey.get(key);
        if (!extra) issues.push({ path: `${field.key}.extras`, message: `Champ « ${key} » introuvable` });
        else if (["skills", "table", "zones", "cards", "stat"].includes(extra.type)) issues.push({ path: `${field.key}.extras`, message: `« ${key} » ne tient pas dans un bandeau` });
      }
    }
    if (field.type === "skills") {
      for (const info of field.groups ?? []) {
        for (const approach of info.approaches ?? []) {
          if (!byKey.has(approach.stat)) issues.push({ path: `${field.key}.groups`, message: `Caractéristique « ${approach.stat} » introuvable` });
        }
      }
    }
    if (field.type !== "table") continue;
    for (const column of field.columns) {
      if (column.suggest && byKey.get(column.suggest)?.type !== "skills") {
        issues.push({ path: `${field.key}.${column.key}`, message: `« ${column.suggest} » n'est pas une liste de compétences` });
      }
    }
  }
  for (const field of fields) {
    if (field.type === "skills" && field.look === "nested" && !nestedIn.has(field.key)) {
      issues.push({ path: field.key, message: "Une liste « dans les caractéristiques » doit être citée par au moins une caractéristique (« with »)" });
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
  if (body.experience) {
    const rules = body.experience;
    const need = (key: string, types: FieldType[], what: string) => {
      const field = byKey.get(key);
      if (!field) issues.push({ path: "experience", message: `${what} : champ « ${key} » introuvable` });
      else if (!types.includes(field.type)) issues.push({ path: "experience", message: `${what} : « ${key} » doit être de type ${types.join(" ou ")}` });
    };
    for (const [stat, pool] of Object.entries(rules.pools)) {
      need(stat, ["stat"], "Caractéristique");
      need(pool, ["number"], "Réserve d'expérience");
    }
    if (rules.skills) need(rules.skills, ["skills"], "Compétences");
    if (rules.graces) need(rules.graces.count, ["number"], "Grâces");
    need(rules.log, ["table"], "Journal");
    const log = byKey.get(rules.log);
    if (log?.type === "table") {
      const missing = EXPERIENCE_LOG_COLUMNS.filter((key) => !log.columns.some((column) => column.key === key));
      if (missing.length) issues.push({ path: "experience", message: `Journal : colonnes manquantes (${missing.join(", ")})` });
    }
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
        if (field.type === "zones" && (key === "protection" || key === "mod")) {
          if (part) issues.push({ path: at, message: `@${key} n'a pas de partie` });
          continue;
        }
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
