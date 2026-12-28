// Copie de joutes-app `lib/sheets/octagon.ts`, à garder identique à l'original.

/**
 * Le cadran octogonal d'Alien : la case, dans un carré de 64, et les deux
 * crochets qui l'entourent (ouverts en haut et en bas, comme sur la feuille).
 */
export const OCTAGON_FILL = "20,6 44,6 58,20 58,44 44,58 20,58 6,44 6,20";
export const OCTAGON_EDGE = "M28 4H19L4 19V45L19 60H28M36 4H45L60 19V45L45 60H36";

/** La place de chaque attribut dans le losange, et le côté où se rangent ses compétences. */
export const COMPASS_SIDES = ["n", "w", "e", "s"] as const;
