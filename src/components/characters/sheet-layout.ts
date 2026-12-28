import type { SheetField, SheetSection, SheetTab } from "../../sheets/template";

/**
 * Les sections d'un onglet à plusieurs colonnes de page, comme sur le site :
 * une section de toute la largeur (`column: 0`) coupe la page ; entre deux
 * coupures, chaque section va dans sa colonne. `band: true` commence une
 * nouvelle bande.
 */
export type PageBlock = { kind: "full"; section: SheetSection } | { kind: "band"; columns: SheetSection[][] };

export function pageBlocks(tab: SheetTab): PageBlock[] {
  const count = tab.columns ?? 1;
  if (count === 1) return tab.sections.map((section) => ({ kind: "full", section }));
  const blocks: PageBlock[] = [];
  let band: SheetSection[][] | null = null;
  for (const section of tab.sections) {
    const column = section.column ?? 1;
    if (column === 0) {
      band = null;
      blocks.push({ kind: "full", section });
      continue;
    }
    if (!band || section.band) {
      band = Array.from({ length: count }, () => []);
      blocks.push({ kind: "band", columns: band });
    }
    band[Math.min(column, count) - 1].push(section);
  }
  return blocks;
}

/** Une caractéristique qui porte ses compétences ou ses champs : un bloc entier, pas un pavé. */
export function isStatBlock(field: SheetField): boolean {
  return field.type === "stat" && ((field.with?.length ?? 0) > 0 || (field.extras?.length ?? 0) > 0);
}
