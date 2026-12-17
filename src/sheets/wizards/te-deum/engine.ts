// Copie de joutes-app `lib/sheets/wizards/te-deum/engine.ts` : l'assistant de création Te Deum, pour
// le dérouler sans le serveur. À garder identique à l'original.

import { TE_DEUM_DATA } from "./data.ts";
import type { Sex, SkillEntry, TeDeumData, TeDeumJob, TeDeumQuestionnaire } from "./types.ts";

/**
 * Assistant de création de Te Deum : le personnage se recalcule entièrement
 * depuis la suite des choix (`TeDeumDraft`), comme les scripts d'origine le
 * construisaient pas à pas. Rien n'est gardé d'un calcul à l'autre : revenir
 * sur une réponse refait tout ce qui suit, et une réponse devenue impossible
 * (plafond dépassé, parcours fermé) est simplement ignorée et redemandée.
 */

export type TeDeumAnswer = { option: number; picks?: string[] };

export type TeDeumStageDraft = {
  path: string;
  /** Les deux caractéristiques choisies parmi les trois du questionnaire. */
  stats: string[];
  /** Choix des compétences acquises « au choix », par position dans la liste. */
  picks: Record<string, string[]>;
  /** Une réponse par question, dans l'ordre (null : pas encore répondu). */
  answers: (TeDeumAnswer | null)[];
};

export type TeDeumDraft = {
  v: 1;
  name: string;
  sex: Sex;
  /** Suivre les restrictions du livre (parcours et métiers réservés à un sexe). */
  restricted: boolean;
  origin?: string;
  stages: TeDeumStageDraft[];
  job?: string;
  /** Choix des compétences « au choix » du métier, par position dans la liste. */
  jobPicks: Record<string, string[]>;
  /** Points bonus placés, par compétence. */
  bonus: Record<string, number>;
  /** Finitions du portrait de la mise en scène (teint, cheveux, signe distinctif) : sans effet sur la fiche. */
  look?: { skin?: number; hair?: number; mark?: number };
  /** Compétences personnelles, hors du livre, ajoutées aux points bonus : elles prennent les points de leur caractéristique. */
  custom?: TeDeumCustomSkill[];
};

/** Une compétence inventée par le joueur : son nom et sa caractéristique (nom du livre). */
export type TeDeumCustomSkill = { name: string; stat: string };

/** La caractéristique d'une compétence, du livre ou personnelle. */
export function skillStat(name: string, draft: Pick<TeDeumDraft, "custom">, data: TeDeumData = TE_DEUM_DATA): string | undefined {
  return data.skills[name]?.stat ?? draft.custom?.find((item) => item.name === name)?.stat;
}

export const emptyDraft = (): TeDeumDraft => ({ v: 1, name: "", sex: "F", restricted: true, stages: [], jobPicks: {}, bonus: {} });

/** Les étapes de l'assistant, dans l'ordre. */
export const TE_DEUM_STEPS = ["identity", "origin", "stage0", "stage1", "stage2", "job", "bonus", "sheet"] as const;
export type TeDeumStep = (typeof TE_DEUM_STEPS)[number];

/** Parcours que le livre réserve aux hommes (les scripts les refusent aux femmes). */
const MEN_ONLY_PATHS = new Set(["Éducation d'un maître d'armes", "Collège", "Université"]);

/** Le questionnaire d'un parcours, selon l'âge et le sexe (écuyer ou demoiselle, moine ou nonne…). */
const QUESTIONNAIRES: Record<string, string | Record<Sex, string>> = {
  "Mise en nourrice": "Q1_Nourrice",
  "Jupes maternelles": "Q1_Jupes",
  "Liberté à la campagne": "Q1_Campagne",
  "Les enfants trouvés": "Q1_Enfants",
  "La misère urbaine": "Q1_Misere",
  "Éducation d'un précepteur": "Q2_Precepteur",
  "Éducation d'un maître d'armes": "Q2_Maitre",
  Collège: "Q2_College",
  "Travail familial": "Q2_Famillial",
  "École buissonnière": "Q2_EcoleBuiss",
  "Écuyer / Demoiselle de compagnie": { H: "Q3_Ecuyer", F: "Q3_Demoiselle" },
  Université: "Q3_Universite",
  Noviciat: { H: "Q3_Moine", F: "Q3_Nonne" },
  Apprentissage: { H: "Q3_Apprentissage_H", F: "Q3_Apprentissage_F" },
  "Petite délinquance": { H: "Q3_Delinquance_H", F: "Q3_Delinquance_F" },
};

export function questionnaireFor(path: string, sex: Sex, data: TeDeumData = TE_DEUM_DATA): TeDeumQuestionnaire | null {
  const ref = QUESTIONNAIRES[path];
  if (!ref) return null;
  return data.questionnaires[typeof ref === "string" ? ref : ref[sex]] ?? null;
}

/** Combien de compétences une entrée donne, et lesquelles une fois les choix faits (null : choix incomplet). */
export function resolveEntry(entry: SkillEntry, sex: Sex, picks: string[] | undefined): string[] | null {
  if (typeof entry === "string") return [entry];
  if ("bySex" in entry) return [entry.bySex[sex]];
  const chosen = [...new Set((picks ?? []).filter((name) => entry.from.includes(name)))];
  return chosen.length === entry.pick ? chosen : null;
}

/**
 * Dé positif et dé négatif d'une valeur de caractéristique. Les scripts ne
 * connaissent les dés que de 1 à 6 : au-delà, la valeur reste telle quelle et
 * les dés sont laissés vides, à remplir sur la fiche.
 */
/**
 * Le palier d'un score dans la table du livre de base : 1, 2, 3, 4 à 6, 7 à 11,
 * 12 et plus (le script d'origine lisait un palier par point, de 1 à 6).
 */
export function scoreStep(value: number): number {
  if (value < 1) return -1;
  const step = [2, 3, 4, 7, 12].findIndex((limit) => value < limit);
  return step === -1 ? 5 : step;
}

export function statDice(value: number, data: TeDeumData = TE_DEUM_DATA): [string, string] {
  const row = data.dice[scoreStep(value)];
  return row ? [row[0], row[1]] : ["", ""];
}

export function statLevel(stat: string, value: number, data: TeDeumData = TE_DEUM_DATA): string {
  return data.statLevels[stat]?.[scoreStep(value)] ?? "";
}

export type OptionCheck = { allowed: boolean; reason?: "cap" };

export type StageView = {
  index: number;
  /** Parcours proposés à cet âge, avec ceux que la restriction ferme. */
  paths: { path: string; open: boolean; reason?: "sex" }[];
  path?: string;
  questionnaire?: TeDeumQuestionnaire;
  /** Pour chaque question, ce que chaque réponse permet au moment d'y répondre. */
  checks: OptionCheck[][];
  /** Réponses retenues (les autres sont à redemander). */
  answered: boolean[];
  statsOk: boolean;
  picksOk: boolean;
  complete: boolean;
};

export type JournalEntry = { stage: string; path?: string; question?: string; answer: string; skills: string[] };

export type TeDeumResult = {
  stats: Record<string, number>;
  /** Rang de chaque compétence, dans l'ordre où le personnage les a acquises. */
  skills: Record<string, number>;
  /** Rangs avant les points bonus (les plafonds des points bonus s'y lisent). */
  beforeBonus: Record<string, number>;
  /** Pécule en deniers (null tant que l'origine n'est pas choisie). */
  purse: number | null;
  origin?: (typeof TE_DEUM_DATA.origins)[number];
  stages: StageView[];
  jobs: { job: string; open: boolean; reason?: "sex" }[];
  job?: TeDeumJob;
  jobPicksOk: boolean;
  bonusPools: Record<string, { points: number; used: number }>;
  journal: JournalEntry[];
  /** Ce que donne une compétence à 4 ou plus : la phrase du livre, et l'objet seul. */
  trousseau: { skill: string; text: string; item: string }[];
  done: Record<TeDeumStep, boolean>;
  /** La première étape à compléter. */
  current: TeDeumStep;
};

/** Plafond des points bonus : une compétence ne dépasse pas 5 à cette étape. */
export const BONUS_CAP = 5;

export function evaluateDraft(draft: TeDeumDraft, data: TeDeumData = TE_DEUM_DATA): TeDeumResult {
  const stats: Record<string, number> = Object.fromEntries(data.stats.map((stat) => [stat, 1]));
  const skills: Record<string, number> = Object.fromEntries(data.commonSkills.map((name) => [name, 1]));
  const add = (name: string) => {
    if (data.skills[name]) skills[name] = (skills[name] ?? 0) + 1;
  };
  const journal: JournalEntry[] = [];
  const stages: StageView[] = [];
  const sex = draft.sex;
  const open = (path: string) => !(draft.restricted && sex === "F" && MEN_ONLY_PATHS.has(path));

  const origin = data.origins.find((item) => item.id === draft.origin);
  let purse: number | null = null;
  if (origin) {
    for (const stat of origin.stats) stats[stat] += 1;
    purse = origin.purse;
  }

  let chainOk = Boolean(origin);
  let previous: string | undefined;
  for (let index = 0; index < data.stages.length; index++) {
    const stage = data.stages[index];
    const view: StageView = { index, paths: [], checks: [], answered: [], statsOk: false, picksOk: false, complete: false };
    stages.push(view);
    if (!chainOk || !origin) continue;
    const offered = origin.paths[index] ?? [];
    const reachable = index === 0 ? offered : offered.filter((path) => data.stages[index - 1].next?.[previous!]?.includes(path));
    view.paths = reachable.map((path) => (open(path) ? { path, open: true } : { path, open: false, reason: "sex" as const }));
    const stageDraft = draft.stages[index];
    const questionnaire = stageDraft && view.paths.some((item) => item.open && item.path === stageDraft.path) ? questionnaireFor(stageDraft.path, sex, data) : null;
    if (!stageDraft || !questionnaire) {
      chainOk = false;
      continue;
    }
    view.path = stageDraft.path;
    view.questionnaire = questionnaire;
    const label = `${stage.title}`;

    const chosenStats = [...new Set(stageDraft.stats.filter((stat) => questionnaire.stats.includes(stat)))].slice(0, 2);
    for (const stat of chosenStats) stats[stat] += 1;
    view.statsOk = chosenStats.length === 2;

    view.picksOk = true;
    const acquired: string[] = [];
    questionnaire.skills.forEach((entry, position) => {
      const names = resolveEntry(entry, sex, stageDraft.picks[String(position)]);
      if (!names) {
        view.picksOk = false;
        return;
      }
      for (const name of names) {
        add(name);
        acquired.push(name);
      }
    });
    journal.push({ stage: label, path: stageDraft.path, answer: stageDraft.path, skills: acquired });

    let allAnswered = true;
    questionnaire.questions.forEach((question, position) => {
      const checks = question.options.map((option): OptionCheck => {
        if (stage.cap === null) return { allowed: true };
        if (typeof option.skill === "object" && "pick" in option.skill) {
          const room = option.skill.from.filter((name) => (skills[name] ?? 0) < stage.cap!).length;
          return room >= option.skill.pick ? { allowed: true } : { allowed: false, reason: "cap" };
        }
        const [name] = resolveEntry(option.skill, sex, undefined) ?? [""];
        return (skills[name] ?? 0) < stage.cap ? { allowed: true } : { allowed: false, reason: "cap" };
      });
      view.checks.push(checks);
      const answer = stageDraft.answers[position];
      const option = answer ? question.options[answer.option] : undefined;
      let names = option && checks[answer!.option]?.allowed ? resolveEntry(option.skill, sex, answer!.picks) : null;
      if (names && stage.cap !== null && names.some((name) => (skills[name] ?? 0) >= stage.cap!)) names = null;
      if (!names || !option) {
        view.answered.push(false);
        allAnswered = false;
        return;
      }
      view.answered.push(true);
      for (const name of names) add(name);
      journal.push({ stage: label, question: question.text, answer: option.text, skills: names });
    });

    view.complete = view.statsOk && view.picksOk && allAnswered;
    if (!view.complete) chainOk = false;
    previous = stageDraft.path;
  }

  // L'âge viril : le métier.
  const lastPath = chainOk ? stages[stages.length - 1]?.path : undefined;
  const jobs = (lastPath ? data.jobsAfter[lastPath] ?? [] : [])
    .filter((item) => data.jobs[item.job])
    .map((item) => (!item.only || item.only === sex || !draft.restricted ? { job: item.job, open: true } : { job: item.job, open: false, reason: "sex" as const }));
  const job = draft.job && jobs.some((item) => item.open && item.job === draft.job) ? data.jobs[draft.job] : undefined;
  let jobPicksOk = false;
  if (job) {
    jobPicksOk = true;
    for (const stat of job.stats) stats[stat] += 1;
    const gained: string[] = [];
    job.skills.forEach((entry, position) => {
      const names = resolveEntry(entry, sex, draft.jobPicks[String(position)]);
      if (!names) {
        jobPicksOk = false;
        return;
      }
      for (const name of names) {
        add(name);
        gained.push(name);
      }
    });
    if (purse !== null) purse = Math.floor((purse * job.purseFactor[0]) / job.purseFactor[1]);
    journal.push({ stage: "L'âge viril", answer: draft.job!, skills: gained });
  }

  // Points bonus : autant que la compétence de base de la caractéristique (Mémoriser, Perception…),
  // c'est-à-dire son niveau de 1 à 6 (livre p. 46), dans ses compétences, sans dépasser 5.
  const beforeBonus = { ...skills };
  const bonusPools: Record<string, { points: number; used: number }> = Object.fromEntries(data.stats.map((stat) => [stat, { points: job && jobPicksOk ? scoreStep(stats[stat]) + 1 : 0, used: 0 }]));
  if (job && jobPicksOk) {
    for (const [name, wanted] of Object.entries(draft.bonus)) {
      const stat = skillStat(name, draft, data);
      const pool = stat ? bonusPools[stat] : undefined;
      if (!pool || !Number.isInteger(wanted) || wanted <= 0) continue;
      const base = skills[name] ?? 0;
      const room = Math.max(0, BONUS_CAP - base);
      const given = Math.min(wanted, room, pool.points - pool.used);
      if (given <= 0) continue;
      pool.used += given;
      skills[name] = base + given;
    }
  }
  const bonusDone = Boolean(job && jobPicksOk) && Object.values(bonusPools).every((pool) => pool.used === pool.points);

  const trousseau = Object.entries(skills)
    .filter(([name, rank]) => rank >= 4 && data.skills[name]?.trousseau)
    .map(([name]) => ({ skill: name, text: data.skills[name].trousseau, item: trousseauItem(data.skills[name].trousseau) }));

  const done: Record<TeDeumStep, boolean> = {
    identity: draft.name.trim().length > 0,
    origin: Boolean(origin),
    stage0: stages[0]?.complete ?? false,
    stage1: stages[1]?.complete ?? false,
    stage2: stages[2]?.complete ?? false,
    job: Boolean(job) && jobPicksOk,
    bonus: bonusDone,
    sheet: false,
  };
  done.sheet = TE_DEUM_STEPS.slice(0, -1).every((step) => done[step]);
  const current = TE_DEUM_STEPS.find((step) => !done[step]) ?? "sheet";

  return { stats, skills, beforeBonus, purse, origin, stages, jobs, job, jobPicksOk, bonusPools, journal, trousseau, done, current };
}

/** « Un personnage qui possède un score initial de 4 ou plus en X possède un astrolabe. » → « un astrolabe ». */
export function trousseauItem(text: string): string {
  const match = /possède .*?possède (.+)$/s.exec(text) ?? /possède (.+)$/s.exec(text);
  return (match ? match[1] : text).replace(/\.$/, "").trim();
}

/** Pécule en livres, sols et deniers. */
export function splitPurse(deniers: number): { livres: number; sols: number; deniers: number } {
  return { livres: Math.floor(deniers / 240), sols: Math.floor((deniers % 240) / 12), deniers: deniers % 12 };
}

export function formatPurse(deniers: number): string {
  const parts = splitPurse(deniers);
  const out: string[] = [];
  if (parts.livres) out.push(`${parts.livres} ${parts.livres > 1 ? "livres" : "livre"}`);
  if (parts.sols) out.push(`${parts.sols} ${parts.sols > 1 ? "sols" : "sol"}`);
  if (parts.deniers || !out.length) out.push(`${parts.deniers} ${parts.deniers > 1 ? "deniers" : "denier"}`);
  return out.join(" ");
}

/** Les compétences d'une caractéristique, triées par nom. */
export function skillsOfStat(stat: string, data: TeDeumData = TE_DEUM_DATA): string[] {
  return Object.entries(data.skills)
    .filter(([, info]) => info.stat === stat)
    .map(([name]) => name)
    .sort((a, b) => a.localeCompare(b, "fr"));
}

/**
 * Répartit au hasard les points bonus encore libres (bouton « Répartir »),
 * d'abord dans les compétences que le personnage a déjà.
 */
export function autoBonus(draft: TeDeumDraft, random: () => number = Math.random, data: TeDeumData = TE_DEUM_DATA): Record<string, number> {
  const bonus = { ...draft.bonus };
  for (let guard = 0; guard < 60; guard++) {
    const result = evaluateDraft({ ...draft, bonus }, data);
    const stat = data.stats.find((name) => result.bonusPools[name].used < result.bonusPools[name].points);
    if (!stat) break;
    const owned = skillsOfStat(stat, data).filter((name) => (result.skills[name] ?? 0) > 0 && (result.skills[name] ?? 0) < BONUS_CAP);
    const pool = owned.length ? owned : skillsOfStat(stat, data).filter((name) => (result.skills[name] ?? 0) < BONUS_CAP);
    if (!pool.length) break;
    const name = pool[Math.floor(random() * pool.length)];
    bonus[name] = (bonus[name] ?? 0) + 1;
  }
  return bonus;
}

/** Réponses au hasard pour un âge (bouton « Répondre au hasard »), en respectant les plafonds. */
export function randomStage(draft: TeDeumDraft, index: number, random: () => number = Math.random, data: TeDeumData = TE_DEUM_DATA): TeDeumDraft {
  let next = structuredClone(draft);
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
  const view = evaluateDraft(next, data).stages[index];
  if (!view) return draft;
  const path = view.path ?? pick(view.paths.filter((item) => item.open))?.path;
  if (!path) return draft;
  const questionnaire = questionnaireFor(path, next.sex, data);
  if (!questionnaire) return draft;
  const stage: TeDeumStageDraft = next.stages[index] && next.stages[index].path === path ? next.stages[index] : { path, stats: [], picks: {}, answers: [] };
  if (stage.stats.length !== 2) stage.stats = [...questionnaire.stats].sort(() => random() - 0.5).slice(0, 2);
  questionnaire.skills.forEach((entry, position) => {
    if (typeof entry === "object" && "pick" in entry && !resolveEntry(entry, next.sex, stage.picks[String(position)])) {
      stage.picks[String(position)] = [...entry.from].sort(() => random() - 0.5).slice(0, entry.pick);
    }
  });
  next.stages = [...next.stages.slice(0, index), stage];
  for (let position = 0; position < questionnaire.questions.length; position++) {
    const current = evaluateDraft(next, data).stages[index];
    if (current.answered[position]) continue;
    const options = current.checks[position].map((check, option) => (check.allowed ? option : -1)).filter((option) => option >= 0);
    if (!options.length) continue;
    const option = pick(options);
    const entry = questionnaire.questions[position].options[option].skill;
    const answer: TeDeumAnswer = { option };
    if (typeof entry === "object" && "pick" in entry) {
      const cap = data.stages[index].cap ?? Infinity;
      const free = entry.from.filter((name) => (evaluateDraft(next, data).skills[name] ?? 0) < cap);
      answer.picks = free.sort(() => random() - 0.5).slice(0, entry.pick);
    }
    const answers = [...stage.answers];
    answers[position] = answer;
    stage.answers = answers;
    next = { ...next, stages: [...next.stages.slice(0, index), { ...stage }] };
  }
  return next;
}
