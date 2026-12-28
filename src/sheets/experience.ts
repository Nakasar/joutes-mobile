// Copie de joutes-app `lib/sheets/experience.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

import type { ComputedSheet, SheetValues, SkillsValue, TableRow } from "./compute.ts";
import type { SheetOp } from "./ops.ts";
import type { ExperienceRules, SheetField } from "./template.ts";
export { EXPERIENCE_LOG_COLUMNS as LOG_COLUMNS } from "./template.ts";

/**
 * Le mode « expérience » (Te Deum, livre de base p. 291-292) : chaque
 * caractéristique garde son expérience, qui paie ses propres montées et celles
 * de ses compétences ; une Grâce se paie dans toutes les réserves. Chaque
 * dépense écrit une ou plusieurs lignes au journal, qui disent comment
 * l'annuler. Rien ici ne touche au serveur : on rend des opérations.
 */


/** Une montée possible : d'où, vers où, combien, et dans quelle réserve. */
export type Raise = { from: number; to: number; cost: number; pool: string; available: number; affordable: boolean };

/** Ce que coûte la prochaine Grâce, et dans quelles réserves on le prend. */
export type GracePlan = { count: number; cost: number; take: { pool: string; amount: number }[]; affordable: boolean };

const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/** Les réserves d'expérience et leur contenu. */
export function pools(rules: ExperienceRules, values: SheetValues): { stat: string; pool: string; amount: number }[] {
  return Object.entries(rules.pools).map(([stat, pool]) => ({ stat, pool, amount: Math.max(0, num(values[pool])) }));
}

/** La prochaine montée d'une caractéristique, ou null au plus haut. */
export function statRaise(rules: ExperienceRules, field: Extract<SheetField, { type: "stat" }>, value: number, values: SheetValues): Raise | null {
  const pool = rules.pools[field.key];
  // Sous 1, la caractéristique n'a pas de niveau : le livre ne dit pas comment l'atteindre.
  if (!pool || value < 1) return null;
  const next = rules.steps.find((step) => step.min > value);
  if (!next) return null;
  const to = rules.statMode === "point" ? value + 1 : next.min;
  if (field.max !== undefined && to > field.max) return null;
  const available = Math.max(0, num(values[pool]));
  return { from: value, to, cost: next.cost, pool, available, affordable: available >= next.cost };
}

/** La prochaine montée d'une compétence (le rang à atteindre), ou null pour une ligne calculée. */
export function skillRaise(rules: ExperienceRules, skills: Extract<SheetField, { type: "skills" }>, rowKey: string, computed: ComputedSheet, values: SheetValues): Raise | null {
  if (rules.skills !== skills.key) return null;
  const row = skills.rows.find((item) => item.key === rowKey);
  if (row?.formula) return null;
  const stat = row?.stat ?? (values[skills.key] as SkillsValue | undefined)?.extra?.find((item) => item.key === rowKey)?.stat;
  const pool = stat ? rules.pools[stat] : undefined;
  if (!pool) return null;
  const from = computed.skill(skills.key, rowKey).rank;
  const to = from + 1;
  if (to > (skills.rankMax ?? 5)) return null;
  const available = Math.max(0, num(values[pool]));
  return { from, to, cost: to, pool, available, affordable: available >= to };
}

/** La prochaine Grâce : son coût, pris d'abord dans les réserves les mieux garnies. */
export function gracePlan(rules: ExperienceRules, values: SheetValues): GracePlan | null {
  if (!rules.graces) return null;
  const count = Math.max(1, num(values[rules.graces.count]) || 1);
  const cost = rules.graces.cost * count;
  const take: { pool: string; amount: number }[] = [];
  let left = cost;
  for (const { pool, amount } of [...pools(rules, values)].sort((a, b) => b.amount - a.amount)) {
    if (left <= 0) break;
    const amountTaken = Math.min(amount, left);
    if (amountTaken > 0) take.push({ pool, amount: amountTaken });
    left -= amountTaken;
  }
  return { count, cost, take, affordable: left <= 0 };
}

function logRows(values: SheetValues, rules: ExperienceRules): TableRow[] {
  return Array.isArray(values[rules.log]) ? (values[rules.log] as TableRow[]) : [];
}

const newId = () => Math.random().toString(36).slice(2, 10);

/** Une ligne du journal. `what` est lisible ; le reste sert à annuler (`vide` : la valeur n'était pas saisie). */
function logRow(lot: string, when: string, what: string, cost: number, poolLabel: string, target: string, from: number, to: number, pool: string, empty = false): TableRow {
  return { id: newId(), quand: when, quoi: what, cout: cost, reserve: poolLabel, cible: target, de: from, a: to, lot, pool, ...(empty ? { vide: true } : {}) };
}

/** Les opérations d'une montée de caractéristique. */
export function spendOnStat(rules: ExperienceRules, statKey: string, raise: Raise, values: SheetValues, labels: { what: string; pool: string; when: string }): SheetOp[] {
  const lot = newId();
  return [
    { op: "set", key: statKey, value: raise.to },
    { op: "inc", key: raise.pool, by: -raise.cost },
    { op: "set", key: rules.log, value: [...logRows(values, rules), logRow(lot, labels.when, labels.what, raise.cost, labels.pool, `stat:${statKey}`, raise.from, raise.to, raise.pool)] },
  ];
}

/** Les opérations d'une montée de compétence. */
export function spendOnSkill(rules: ExperienceRules, skillsKey: string, rowKey: string, raise: Raise, values: SheetValues, labels: { what: string; pool: string; when: string }): SheetOp[] {
  const lot = newId();
  const empty = !((values[skillsKey] as SkillsValue | undefined)?.ranks && rowKey in (values[skillsKey] as SkillsValue).ranks);
  return [
    { op: "rank", key: skillsKey, row: rowKey, value: raise.to },
    { op: "inc", key: raise.pool, by: -raise.cost },
    { op: "set", key: rules.log, value: [...logRows(values, rules), logRow(lot, labels.when, labels.what, raise.cost, labels.pool, `skill:${skillsKey}.${rowKey}`, raise.from, raise.to, raise.pool, empty)] },
  ];
}

/** Les opérations d'une Grâce : une ligne de journal par réserve entamée. */
export function spendOnGrace(rules: ExperienceRules, plan: GracePlan, values: SheetValues, labels: { what: string; pool: (pool: string) => string; when: string }): SheetOp[] {
  if (!rules.graces || !plan.affordable) return [];
  const lot = newId();
  const rows = plan.take.map((part) => logRow(lot, labels.when, labels.what, part.amount, labels.pool(part.pool), "grace", plan.count, plan.count + 1, part.pool));
  return [
    { op: "set", key: rules.graces.count, value: plan.count + 1 },
    ...plan.take.map((part): SheetOp => ({ op: "inc", key: part.pool, by: -part.amount })),
    { op: "set", key: rules.log, value: [...logRows(values, rules), ...rows] },
  ];
}

/** Une ligne écrite par une dépense (le joueur peut ajouter des lignes à la main, sans lot ni cible). */
const isSpend = (row: TableRow) => typeof row.lot === "string" && row.lot !== "" && typeof row.cible === "string" && row.cible !== "";

/** La dernière dépense du journal (toutes les lignes de son lot), ou null. */
export function lastSpend(rules: ExperienceRules, values: SheetValues): TableRow[] | null {
  const rows = logRows(values, rules);
  const last = rows.findLast(isSpend);
  if (!last) return null;
  return rows.filter((row) => isSpend(row) && row.lot === last.lot);
}

/**
 * Les opérations qui annulent la dernière dépense : la valeur revient, l'expérience aussi.
 * `rowExists` dit si la compétence est encore sur la fiche : une compétence retirée
 * depuis ne bloque pas l'annulation, l'expérience est rendue quand même.
 */
export function undoLastSpend(rules: ExperienceRules, values: SheetValues, rowExists: (skillsKey: string, rowKey: string) => boolean = () => true): SheetOp[] {
  const spend = lastSpend(rules, values);
  if (!spend) return [];
  const first = spend[0];
  const target = String(first.cible ?? "");
  const from = num(first.de);
  const ops: SheetOp[] = [];
  if (target.startsWith("stat:")) ops.push({ op: "set", key: target.slice(5), value: from });
  else if (target.startsWith("skill:")) {
    const [skillsKey, rowKey] = target.slice(6).split(".");
    if (rowExists(skillsKey, rowKey)) ops.push({ op: "rank", key: skillsKey, row: rowKey, value: first.vide === true ? null : from });
  } else if (target === "grace" && rules.graces) ops.push({ op: "set", key: rules.graces.count, value: from });
  for (const row of spend) if (typeof row.pool === "string" && row.pool) ops.push({ op: "inc", key: row.pool, by: num(row.cout) });
  const lot = first.lot;
  ops.push({ op: "set", key: rules.log, value: logRows(values, rules).filter((row) => !(isSpend(row) && row.lot === lot)) });
  return ops;
}
