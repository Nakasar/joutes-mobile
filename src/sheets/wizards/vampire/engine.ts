import {
  BLOOD_SORCERY,
  CAITIFF,
  FLAW_POINTS,
  MERIT_POINTS,
  SORCERY_CLANS,
  SPECIALTY_SKILLS,
  THIN_BLOOD,
  VAMPIRE_AGES,
  VAMPIRE_ATTRIBUTE_GROUPS,
  VAMPIRE_ATTRIBUTE_QUOTAS,
  VAMPIRE_CLANS,
  VAMPIRE_DISCIPLINES,
  VAMPIRE_PREDATORS,
  VAMPIRE_SKILL_GROUPS,
  VAMPIRE_SPREADS,
  VAMPIRE_TRAITS,
} from "./data.ts";
import type { VampireAge, VampireClan, VampireGain, VampirePower, VampirePredator, VampireTrait } from "./types.ts";

/**
 * Le moteur de l'assistant « Crée ton vampire ». Le brouillon ne garde que les
 * choix du joueur ; tout le reste (points restants, Disciplines, Santé,
 * expérience…) se recalcule par `evaluateDraft`. Un choix devenu impossible
 * après un changement plus haut ne compte plus, sans être effacé.
 * Copié tel quel dans l'app mobile : aucune dépendance hors de ce dossier.
 */
export const VAMPIRE_STEPS = ["clan", "attributes", "skills", "embrace", "predation", "identity", "disciplines", "touchstones", "traits", "sheet"] as const;
export type VampireStep = (typeof VAMPIRE_STEPS)[number];

export type VampirePurchase =
  | { type: "attribute"; key: string }
  | { type: "skill"; key: string }
  | { type: "specialty"; key: string; name: string }
  | { type: "discipline"; name: string; power: string }
  | { type: "merit"; name: string; points: number };

export type VampirePredatorDraft = {
  id: string;
  specialty?: number;
  specialtyName?: string;
  discipline?: string;
  /** Points donnés au premier trait de chaque partage. */
  splits?: (number | undefined)[];
  flaw?: number;
};

export type VampireDraft = {
  v: 1;
  /** L'étape où le joueur s'est arrêté. */
  step?: VampireStep;
  want?: number;
  clan?: string;
  attributes: Record<string, number>;
  spread?: string;
  skills: Record<string, number>;
  /** Spécialités des quatre compétences qui en donnent une. */
  specialties: Record<string, string>;
  freeSpecialty?: { skill: string; name: string };
  age?: string;
  generation?: string;
  predator?: VampirePredatorDraft;
  identity: Partial<Record<VampireIdentityKey, string>>;
  disciplines: string[];
  powers: Record<string, string[]>;
  ritual?: string;
  touchstones: { who: string; conviction: string }[];
  traits: Record<string, { level: number; detail?: string }>;
  customTraits: { id: string; name: string; kind: "merit" | "flaw"; level: number }[];
  purchases: VampirePurchase[];
};

export const VAMPIRE_IDENTITY_KEYS = ["name", "concept", "sire", "chronicle", "ambition", "desire", "trueAge", "apparentAge", "looks", "story"] as const;
export type VampireIdentityKey = (typeof VAMPIRE_IDENTITY_KEYS)[number];

export const emptyDraft = (): VampireDraft => ({ v: 1, attributes: {}, skills: {}, specialties: {}, identity: {}, disciplines: [], powers: {}, touchstones: [], traits: {}, customTraits: [], purchases: [] });

export const ATTRIBUTE_KEYS = VAMPIRE_ATTRIBUTE_GROUPS.flatMap((group) => group.items.map(([key]) => key));
export const SKILL_KEYS = VAMPIRE_SKILL_GROUPS.flatMap((group) => group.items.map(([key]) => key));
const LABELS = new Map([...VAMPIRE_ATTRIBUTE_GROUPS, ...VAMPIRE_SKILL_GROUPS].flatMap((group) => group.items));
export const labelOf = (key: string): string => LABELS.get(key) ?? key;
export const clanOf = (id: string | undefined): VampireClan | undefined => VAMPIRE_CLANS.find((clan) => clan.id === id);
export const predatorOf = (id: string | undefined): VampirePredator | undefined => VAMPIRE_PREDATORS.find((item) => item.id === id);
export const powersOf = (discipline: string): VampirePower[] => VAMPIRE_DISCIPLINES.find((item) => item.name === discipline)?.powers ?? [];

/* ---------------------------------------------------------------- niveaux */

const countAt = (levels: Record<string, number>, level: number) => Object.values(levels).filter((value) => value === level).length;

/**
 * Donne un niveau à une ligne en respectant la répartition. Niveau complet :
 * la dernière ligne qui l'a échange avec celle-ci. Toucher le niveau déjà en
 * place l'enlève.
 */
export function assignLevel(levels: Record<string, number>, quotas: Record<number, number>, key: string, level: number): Record<string, number> {
  const next = { ...levels };
  const before = next[key];
  if (before === level) {
    delete next[key];
    return next;
  }
  if (!quotas[level]) return levels;
  if (countAt(next, level) >= quotas[level]) {
    const holder = Object.keys(next).filter((other) => other !== key && next[other] === level).pop();
    if (holder) {
      delete next[holder];
      if (before) next[holder] = before;
    }
  }
  delete next[key];
  next[key] = level;
  return next;
}

/** Ramène des niveaux dans une autre répartition : chacun garde le sien, ou le plus haut niveau libre au-dessous. */
export function refitLevels(levels: Record<string, number>, quotas: Record<number, number>): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [key, level] of Object.entries(levels).sort((a, b) => b[1] - a[1])) {
    for (let wanted = level; wanted > 0; wanted--) {
      if (countAt(next, wanted) < (quotas[wanted] ?? 0)) {
        next[key] = wanted;
        break;
      }
    }
  }
  return next;
}

export function setAttribute(draft: VampireDraft, key: string, level: number): VampireDraft {
  return { ...draft, attributes: assignLevel(draft.attributes, VAMPIRE_ATTRIBUTE_QUOTAS, key, level) };
}

export function setSpread(draft: VampireDraft, id: string): VampireDraft {
  const spread = VAMPIRE_SPREADS.find((item) => item.id === id);
  return spread ? { ...draft, spread: id, skills: refitLevels(draft.skills, spread.quotas) } : draft;
}

export function setSkill(draft: VampireDraft, key: string, level: number): VampireDraft {
  const spread = VAMPIRE_SPREADS.find((item) => item.id === draft.spread);
  return spread ? { ...draft, skills: assignLevel(draft.skills, spread.quotas, key, level) } : draft;
}

export type Quota = { level: number; used: number; total: number };
const quotaView = (levels: Record<string, number>, quotas: Record<number, number>): Quota[] =>
  Object.entries(quotas)
    .map(([level, total]) => ({ level: Number(level), total, used: countAt(levels, Number(level)) }))
    .sort((a, b) => b.level - a.level);

/* ------------------------------------------------------------- étreinte */

export function agesFor(clan: string | undefined): { age: VampireAge; open: boolean; generations: string[]; bloodPotency: number }[] {
  const thin = clan === THIN_BLOOD;
  return VAMPIRE_AGES.map((age) => ({
    age,
    open: !thin || Boolean(age.thinGenerations),
    generations: thin && age.thinGenerations ? age.thinGenerations : age.generations,
    bloodPotency: thin ? 0 : age.bloodPotency,
  }));
}

/* ------------------------------------------------------------ prédation */

export const predatorOpen = (predator: VampirePredator, clan: string | undefined) => !predator.bannedClans?.includes(clan ?? "");

/** Disciplines que cette prédation propose à ce clan : aucune pour un Sang Clair. */
export function predatorDisciplines(predator: VampirePredator, clan: string | undefined): string[] {
  if (clan === THIN_BLOOD) return [];
  return predator.disciplines.filter((name) => name !== BLOOD_SORCERY || SORCERY_CLANS.includes(clan ?? ""));
}

/** Ce que la prédation choisie apporte, et si tous ses choix sont faits. */
function readPredator(draft: VampireDraft) {
  const predator = predatorOf(draft.predator?.id);
  const picks = draft.predator;
  if (!predator || !picks || !predatorOpen(predator, draft.clan)) return null;
  const offered = predatorDisciplines(predator, draft.clan);
  const discipline = picks.discipline && offered.includes(picks.discipline) ? picks.discipline : offered.length === 1 ? offered[0] : undefined;
  const gains: VampireGain[] = [...predator.gains];
  let complete = !offered.length || Boolean(discipline);
  for (const [index, split] of (predator.splits ?? []).entries()) {
    const first = picks.splits?.[index];
    if (first === undefined || first < 0 || first > split.points) {
      complete = false;
      continue;
    }
    for (const [name, level] of [[split.between[0], first], [split.between[1], split.points - first]] as const) if (level > 0) gains.push({ name, kind: split.kind, level });
  }
  if (predator.flaws) {
    const flaw = predator.flaws[picks.flaw ?? -1];
    if (flaw) gains.push(flaw);
    else complete = false;
  }
  const option = predator.specialties[picks.specialty ?? -1];
  const specialty = option ? { skill: option.skill, name: (option.ask && picks.specialtyName?.trim()) || option.name } : undefined;
  if (!specialty || (option.ask && !picks.specialtyName?.trim())) complete = false;
  return { predator, discipline, gains, specialty, complete };
}

/* ------------------------------------------------------------- avantages */

const traitById = new Map(VAMPIRE_TRAITS.map((trait) => [trait.id, trait]));
export const TRAIT_MAX_CUSTOM = 5;

/** Pourquoi un trait du tutoriel ne peut pas être pris : un autre l'exclut, ou il lui en faut un. */
export function traitBlock(trait: VampireTrait, taken: ReadonlySet<string>): { reason: "excludes" | "needs"; name: string } | null {
  const against = [...taken].find((id) => id !== trait.id && (trait.excludes?.includes(id) || traitById.get(id)?.excludes?.includes(trait.id)));
  if (against) return { reason: "excludes", name: traitById.get(against)!.name };
  if (trait.needs && !taken.has(trait.needs)) return { reason: "needs", name: traitById.get(trait.needs)!.name };
  return null;
}

/** Change le niveau d'un trait ; 0 le retire, avec ceux qui en dépendent. */
export function setTrait(draft: VampireDraft, id: string, level: number): VampireDraft {
  const traits = { ...draft.traits };
  if (level <= 0) delete traits[id];
  else traits[id] = { ...traits[id], level };
  return { ...draft, traits };
}

export type SheetTrait = VampireGain & { id?: string; from: "choice" | "predation" | "xp" };

/* ------------------------------------------------------------ expérience */

/** Prix du livre de base : le niveau acheté fois ce facteur. */
export const XP_COSTS = { attribute: 5, skill: 3, specialty: 3, clanDiscipline: 5, otherDiscipline: 7, caitiffDiscipline: 6, merit: 3 };

function disciplineFactor(name: string, clan: VampireClan | undefined): number {
  if (clan?.id === CAITIFF) return XP_COSTS.caitiffDiscipline;
  return clan?.disciplines.includes(name) ? XP_COSTS.clanDiscipline : XP_COSTS.otherDiscipline;
}

/* ------------------------------------------------------------- résultat */

export type SheetDiscipline = { name: string; level: number; powers: string[]; from: ("clan" | "predation" | "xp")[] };

export type VampireResult = {
  clan?: VampireClan;
  age?: VampireAge;
  generation?: string;
  predator: ReturnType<typeof readPredator>;
  attributeQuotas: Quota[];
  skillQuotas: Quota[];
  /** Compétences qui attendent encore leur spécialité. */
  missingSpecialties: string[];
  attributes: Record<string, number>;
  skills: Record<string, number>;
  /** Spécialités par compétence, prédation et expérience comprises. */
  specialties: Record<string, string[]>;
  /** Disciplines avant l'expérience : ce que l'étape Disciplines remplit. */
  startDisciplines: SheetDiscipline[];
  disciplines: SheetDiscipline[];
  needsRitual: boolean;
  traits: SheetTrait[];
  /** Traits comptés pour les exclusions, prédation comprise. */
  takenTraits: ReadonlySet<string>;
  merits: { used: number; total: number };
  flaws: { used: number; total: number };
  health: number;
  healthBonus: number;
  willpower: number;
  humanity: number;
  bloodPotency: number;
  xp: { total: number; spent: number; left: number; costs: (number | null)[] };
  done: Record<VampireStep, boolean>;
  current: VampireStep;
};

/** Les disciplines que le clan laisse choisir au départ. */
export function startingChoices(clan: VampireClan | undefined): string[] {
  if (!clan || clan.id === THIN_BLOOD) return [];
  return clan.id === CAITIFF ? VAMPIRE_DISCIPLINES.map((item) => item.name) : clan.disciplines;
}

const levelsOf = (list: SheetDiscipline[]) => new Map(list.map((item) => [item.name, item.level]));

/** Un pouvoir se prend si son niveau et, pour un amalgame, l'autre Discipline le permettent. */
export function powerOpen(power: VampirePower, disciplineLevel: number, levels: ReadonlyMap<string, number>): boolean {
  return power.level <= disciplineLevel && (!power.needs || (levels.get(power.needs.discipline) ?? 0) >= power.needs.level);
}

/** Les pouvoirs gardés pour une discipline : ceux du brouillon que son niveau permet, un par point. */
function keepPowers(name: string, level: number, chosen: string[] | undefined, levels: ReadonlyMap<string, number>): string[] {
  const known = new Map(powersOf(name).map((power) => [power.name, power]));
  const kept = [...new Set((chosen ?? []).map((item) => item.trim()).filter(Boolean))].filter((item) => {
    const power = known.get(item);
    return !power || powerOpen(power, level, levels);
  });
  return kept.slice(0, level);
}

export function evaluateDraft(draft: VampireDraft): VampireResult {
  const clan = clanOf(draft.clan);
  const ageView = agesFor(draft.clan).find((item) => item.age.id === draft.age && item.open);
  const age = ageView?.age;
  const generation = ageView && draft.generation && ageView.generations.includes(draft.generation) ? draft.generation : undefined;
  const predator = readPredator(draft);
  const spread = VAMPIRE_SPREADS.find((item) => item.id === draft.spread);

  const attributes = { ...draft.attributes };
  const skills = spread ? { ...draft.skills } : {};
  const attributeQuotas = quotaView(attributes, VAMPIRE_ATTRIBUTE_QUOTAS);
  const skillQuotas = spread ? quotaView(skills, spread.quotas) : [];

  const specialties: Record<string, string[]> = {};
  const addSpecialty = (skill: string, name: string) => {
    if (name.trim()) (specialties[skill] ??= []).push(name.trim());
  };
  const missingSpecialties = SPECIALTY_SKILLS.filter((key) => (skills[key] ?? 0) > 0 && !draft.specialties[key]?.trim());
  for (const key of SPECIALTY_SKILLS) if ((skills[key] ?? 0) > 0) addSpecialty(key, draft.specialties[key] ?? "");
  const free = draft.freeSpecialty;
  const freeOk = Boolean(free && (skills[free.skill] ?? 0) > 0 && free.name.trim());
  if (free && freeOk) addSpecialty(free.skill, free.name);
  if (predator?.specialty) addSpecialty(predator.specialty.skill, predator.specialty.name);

  // Disciplines de départ : deux points dans la première, un dans la seconde, un de la prédation.
  const choices = startingChoices(clan);
  const picked = [...new Set(draft.disciplines)].filter((name) => choices.includes(name)).slice(0, 2);
  const start: SheetDiscipline[] = picked.map((name, index) => ({ name, level: index === 0 ? 2 : 1, powers: [], from: ["clan"] }));
  if (predator?.discipline) {
    const same = start.find((item) => item.name === predator.discipline);
    if (same) {
      same.level += 1;
      same.from.push("predation");
    } else start.push({ name: predator.discipline, level: 1, powers: [], from: ["predation"] });
  }
  const startLevels = levelsOf(start);
  for (const item of start) item.powers = keepPowers(item.name, item.level, draft.powers[item.name], startLevels);
  const needsRitual = start.some((item) => item.name === BLOOD_SORCERY);

  // Avantages : ceux du joueur, puis ceux de la prédation, hors budget.
  const predatorIds = (predator?.gains ?? []).flatMap((gain) => VAMPIRE_TRAITS.filter((trait) => trait.name === gain.name && trait.kind === gain.kind).map((trait) => trait.id));
  const taken = new Set([...Object.keys(draft.traits).filter((id) => traitById.has(id)), ...predatorIds]);
  const traits: SheetTrait[] = [];
  for (const [id, pick] of Object.entries(draft.traits)) {
    const trait = traitById.get(id);
    if (!trait || traitBlock(trait, taken)) continue;
    const level = Math.min(Math.max(pick.level, trait.range[0]), trait.range[1]);
    traits.push({ id, name: trait.name, kind: trait.kind, level, from: "choice", ...(pick.detail?.trim() ? { detail: pick.detail.trim() } : {}) });
  }
  for (const item of draft.customTraits) if (item.name.trim()) traits.push({ id: item.id, name: item.name.trim(), kind: item.kind, level: item.level, from: "choice" });
  const sum = (kind: "merit" | "flaw") => traits.filter((trait) => trait.kind === kind).reduce((total, trait) => total + trait.level, 0);
  const merits = { used: sum("merit"), total: MERIT_POINTS + (age?.merits ?? 0) };
  const flaws = { used: sum("flaw"), total: FLAW_POINTS + (age?.flaws ?? 0) };
  traits.push(...(predator?.gains ?? []).map((gain): SheetTrait => ({ ...gain, from: "predation" })));

  // Expérience : chaque achat s'applique dans l'ordre, s'il est possible et payé.
  const disciplines = start.map((item) => ({ ...item, powers: [...item.powers], from: [...item.from] }));
  const xpTotal = age?.xp ?? 0;
  let spent = 0;
  const costs = draft.purchases.map((purchase) => {
    const cost = purchaseCost(purchase, { attributes, skills, disciplines, clan });
    if (cost === null || spent + cost > xpTotal) return null;
    spent += cost;
    if (purchase.type === "attribute") attributes[purchase.key] += 1;
    else if (purchase.type === "skill") skills[purchase.key] = (skills[purchase.key] ?? 0) + 1;
    else if (purchase.type === "specialty") addSpecialty(purchase.key, purchase.name);
    else if (purchase.type === "merit") traits.push({ name: purchase.name.trim(), kind: "merit", level: purchase.points, from: "xp" });
    else {
      const known = disciplines.find((item) => item.name === purchase.name);
      if (known) {
        known.level += 1;
        known.powers.push(purchase.power.trim());
        known.from.push("xp");
      } else disciplines.push({ name: purchase.name, level: 1, powers: [purchase.power.trim()], from: ["xp"] });
    }
    return cost;
  });

  const healthBonus = disciplines.find((item) => item.name === "Force d'âme" && item.powers.includes("Résilience"))?.level ?? 0;
  const identity = (key: VampireIdentityKey) => Boolean(draft.identity[key]?.trim());
  const touchstones = draft.touchstones.filter((item) => item.who.trim() || item.conviction.trim());

  const done = {
    clan: Boolean(clan),
    attributes: attributeQuotas.every((quota) => quota.used === quota.total),
    skills: skillQuotas.length > 0 && skillQuotas.every((quota) => quota.used === quota.total) && !missingSpecialties.length && freeOk,
    embrace: Boolean(age && generation),
    predation: Boolean(predator?.complete),
    identity: identity("name"),
    disciplines: picked.length === Math.min(2, choices.length) && start.every((item) => item.powers.length === item.level) && (!needsRitual || Boolean(draft.ritual?.trim())),
    touchstones: touchstones.length > 0 && touchstones.length <= 3 && touchstones.every((item) => item.who.trim() && item.conviction.trim()),
    // Des points peuvent rester à placer (la page le rappelle), jamais en trop.
    traits: merits.used <= merits.total && flaws.used <= flaws.total,
    sheet: false,
  } satisfies Record<VampireStep, boolean>;
  const current = VAMPIRE_STEPS.find((step) => !done[step]) ?? "sheet";

  return {
    clan, age, generation, predator, attributeQuotas, skillQuotas, missingSpecialties, attributes, skills, specialties,
    startDisciplines: start, disciplines, needsRitual, traits, takenTraits: taken, merits, flaws,
    health: (attributes.vigueur ?? 0) + 3 + healthBonus,
    healthBonus,
    willpower: (attributes.sang_froid ?? 0) + (attributes.resolution ?? 0),
    humanity: 7 + (age?.humanity ?? 0) + (predator?.predator.humanity ?? 0),
    bloodPotency: (ageView?.bloodPotency ?? 1) + (predator?.predator.bloodPotency ?? 0),
    xp: { total: xpTotal, spent, left: xpTotal - spent, costs },
    done: { ...done, sheet: current === "sheet" },
    current,
  };
}

/** Prix d'un achat dans l'état donné ; `null` s'il est impossible. */
export function purchaseCost(purchase: VampirePurchase, state: Pick<VampireResult, "attributes" | "skills" | "disciplines"> & { clan?: VampireClan }): number | null {
  switch (purchase.type) {
    case "attribute": {
      const next = (state.attributes[purchase.key] ?? 0) + 1;
      return ATTRIBUTE_KEYS.includes(purchase.key) && next > 1 && next <= 5 ? next * XP_COSTS.attribute : null;
    }
    case "skill": {
      const next = (state.skills[purchase.key] ?? 0) + 1;
      return SKILL_KEYS.includes(purchase.key) && next <= 5 ? next * XP_COSTS.skill : null;
    }
    case "specialty":
      return purchase.name.trim() && (state.skills[purchase.key] ?? 0) > 0 ? XP_COSTS.specialty : null;
    case "discipline": {
      // Un Sang Clair n'apprend pas les Disciplines ainsi : son cas est dans le livre.
      if (!purchase.power.trim() || state.clan?.id === THIN_BLOOD || !powersOf(purchase.name).length) return null;
      const known = state.disciplines.find((item) => item.name === purchase.name);
      const next = (known?.level ?? 0) + 1;
      const power = powersOf(purchase.name).find((item) => item.name === purchase.power.trim());
      const levels = new Map(state.disciplines.map((item) => [item.name, item.level])).set(purchase.name, next);
      if (next > 5 || known?.powers.includes(purchase.power.trim()) || (power && !powerOpen(power, next, levels))) return null;
      return next * disciplineFactor(purchase.name, state.clan);
    }
    case "merit":
      return purchase.name.trim() && purchase.points >= 1 && purchase.points <= 5 ? purchase.points * XP_COSTS.merit : null;
  }
}
