// Copie de joutes-app `lib/sheets/wizards/te-deum/types.ts` : l'assistant de création Te Deum, pour
// le dérouler sans le serveur. À garder identique à l'original.

/** Une compétence gagnée : nommée, à choisir parmi plusieurs, ou selon le sexe. */
export type SkillEntry = string | { pick: number; from: string[] } | { bySex: { H: string; F: string } };

export type Sex = "H" | "F";

export type TeDeumOrigin = {
  id: string;
  name: string;
  /** Les deux caractéristiques qui gagnent 1. */
  stats: string[];
  /** Pécule de base, en deniers (1 livre = 20 sols = 240 deniers). */
  purse: number;
  purseLabel: string;
  /** Les parcours ouverts à chaque âge, dans l'ordre du livre. */
  paths: string[][];
};

export type TeDeumQuestion = { text: string; options: { text: string; skill: SkillEntry }[] };

export type TeDeumQuestionnaire = {
  id: string;
  description: string;
  /** Deux à choisir parmi ces trois. */
  stats: string[];
  /** Compétences acquises d'office (ou à choisir). */
  skills: SkillEntry[];
  questions: TeDeumQuestion[];
};

export type TeDeumStage = {
  key: string;
  title: string;
  ages: string;
  intro: string;
  /** Rang qu'une réponse ne peut pas dépasser à cet âge (aucun pour la pouponnière). */
  cap: number | null;
  /** Les parcours de l'âge suivant ouverts par chaque parcours de cet âge. */
  next?: Record<string, string[]>;
};

export type TeDeumJob = {
  stats: string[];
  skills: SkillEntry[];
  /** Multiplicateur du pécule, en fraction [numérateur, dénominateur]. */
  purseFactor: [number, number];
  purseLabel: string;
  /** Métier ajouté par l'auteur des scripts, absent du livre. */
  fanAddition?: boolean;
};

export type TeDeumData = {
  source: string;
  stats: string[];
  /** Le qualificatif de chaque valeur, de 1 à 6. */
  statLevels: Record<string, string[]>;
  /** Dé et dé négatif de chaque valeur, de 1 à 6. */
  dice: string[][];
  commonSkills: string[];
  skills: Record<string, { stat: string; description: string; trousseau: string }>;
  origins: TeDeumOrigin[];
  stages: TeDeumStage[];
  questionnaires: Record<string, TeDeumQuestionnaire>;
  jobs: Record<string, TeDeumJob>;
  /** Les métiers ouverts par chaque parcours du dernier âge, avec leur restriction éventuelle. */
  jobsAfter: Record<string, { job: string; only?: Sex }[]>;
};
