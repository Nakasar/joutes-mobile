/** Un avantage ou un handicap donné d'office par la prédation. */
export type VampireGain = { name: string; kind: "merit" | "flaw"; level: number; detail?: string };

export type VampireClan = { id: string; name: string; want: number; text: string; disciplines: string[]; epitaph: string };

export type VampirePredator = {
  id: string;
  name: string;
  text: string;
  group: number;
  /** Une spécialité parmi celles-ci ; `ask` : le joueur précise la sienne. */
  specialties: { skill: string; name: string; ask?: boolean }[];
  /** Un point de Discipline parmi celles-ci. */
  disciplines: string[];
  gains: VampireGain[];
  /** Des points à partager entre deux traits. */
  splits?: { kind: "merit" | "flaw"; points: number; between: [string, string] }[];
  /** Un handicap parmi ceux-ci. */
  flaws?: VampireGain[];
  humanity?: number;
  bloodPotency?: number;
  bannedClans?: string[];
};

export type VampirePower = { name: string; level: number; text: string; needs?: { discipline: string; level: number } };
export type VampireDiscipline = { name: string; powers: VampirePower[] };

export type VampireTrait = {
  id: string;
  name: string;
  category: number;
  kind: "merit" | "flaw";
  /** Niveaux possibles : [2] pour un trait fixe, [1, 5] pour un intervalle. */
  range: [number, number];
  text: string;
  excludes?: string[];
  needs?: string;
  /** Le joueur peut préciser (langue parlée, nom de l'ennemi…). */
  ask?: boolean;
};

export type VampireSpread = { id: string; name: string; quotas: Record<number, number> };
export type VampireAge = {
  id: string;
  name: string;
  phrase: string;
  generations: string[];
  /** Les générations du Sang Clair, si ce clan peut prendre cet âge. */
  thinGenerations?: string[];
  bloodPotency: number;
  xp: number;
  merits: number;
  flaws: number;
  humanity: number;
};
