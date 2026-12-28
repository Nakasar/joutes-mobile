// Copie de joutes-app `lib/sheets/spiral.ts`, à garder identique à l'original.

/**
 * La spirale de la mort de 7e Mer : une jauge qui se remplit case par case, du
 * bord vers le centre ; chaque `major`-ième case est une étoile (une Blessure
 * dramatique) dont l'effet s'écrit à côté.
 */
export type SpiralPoint = { x: number; y: number; star: boolean };

/** L'écart entre deux tours, en cases : assez pour que les étoiles ne se touchent pas. */
const TURN_GAP = 1.45;
/** Le rayon de la dernière case, en cases. */
const INNER = 0.95;
/** L'angle de la première case, en degrés (à gauche, un peu bas). */
const START = 160;

/**
 * Les cases, de la première (dehors) à la dernière (au centre), régulièrement
 * espacées. `x` et `y` vont de 0 à 1 dans un cadre de rapport `ratio`
 * (largeur / hauteur) ; `size` est le diamètre d'une case, en part de la largeur.
 */
export function spiralPoints(count: number, major: number): { points: SpiralPoint[]; size: number; ratio: number } {
  if (count < 1) return { points: [], size: 1, ratio: 1 };
  // Du centre vers le bord, un pas d'une case à la fois, puis on retourne la liste.
  const polar: { r: number; a: number }[] = [];
  let angle = 0;
  for (let index = 0; index < count; index++) {
    const r = INNER + (TURN_GAP * angle) / (2 * Math.PI);
    polar.push({ r, a: -angle });
    angle += 2 * Math.asin(Math.min(1, 0.5 / r));
  }
  polar.reverse();
  const turn = (START * Math.PI) / 180 - polar[0].a;
  const raw = polar.map(({ r, a }) => ({ x: r * Math.cos(a + turn), y: r * Math.sin(a + turn) }));
  const margin = 0.65;
  const left = Math.min(...raw.map((point) => point.x)) - margin;
  const top = Math.min(...raw.map((point) => point.y)) - margin;
  const width = Math.max(...raw.map((point) => point.x)) + margin - left;
  const height = Math.max(...raw.map((point) => point.y)) + margin - top;
  return {
    points: raw.map((point, index) => ({ x: (point.x - left) / width, y: (point.y - top) / height, star: (index + 1) % major === 0 })),
    size: 0.86 / width,
    ratio: width / height,
  };
}

/**
 * Les effets des étoiles : la dernière étoile porte toujours le dernier effet
 * (« sans défense »), les autres prennent les premiers dans l'ordre. Une spirale
 * allongée (Dur à cuir) découvre ainsi l'effet intermédiaire.
 */
export function spiralStages(stages: string[], count: number, major: number): string[] {
  const stars = Math.floor(count / major);
  if (stages.length <= stars || stars < 1) return stages.slice(0, stars);
  return [...stages.slice(0, stars - 1), stages[stages.length - 1]];
}

/** Le tracé d'une étoile à huit branches, dans un carré de 100. */
export const SPIRAL_STAR = Array.from({ length: 16 }, (_, index) => {
  const r = index % 2 === 0 ? 50 : 29;
  const a = (index * Math.PI) / 8 - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");
