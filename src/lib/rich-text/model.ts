// Copie de joutes-app/lib/rich-text/model.ts : à garder identique.
/**
 * Le document de l'éditeur de texte enrichi.
 *
 * Le texte enrichi est toujours enregistré en Markdown : ce modèle ne sert qu'à
 * passer du Markdown à l'éditeur visuel et retour (`markdown.ts`, `html.ts`).
 * Il ne couvre qu'une partie du Markdown, celle que l'éditeur sait afficher ;
 * tout le reste (bloc de code, HTML, syntaxe inconnue) devient un bloc `raw`
 * gardé mot pour mot, pour qu'un aller-retour dans l'éditeur ne perde rien.
 */

/** Un morceau de texte et ses mises en forme. */
export type TextRun = {
  kind: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  code?: boolean;
  /** L'adresse du lien qui porte ce morceau. */
  href?: string;
};

/** Une carte citée : `[[Nom de la carte]]`. */
export type CardRun = { kind: "card"; name: string; href?: string };

export type ImageRun = { kind: "image"; src: string; alt: string; href?: string };

/** Un retour à la ligne dans un paragraphe. */
export type BreakRun = { kind: "break" };

/** Du Markdown en ligne que l'éditeur ne sait pas montrer (HTML, référence…), gardé tel quel. */
export type RawRun = { kind: "raw"; markdown: string };

export type Inline = TextRun | CardRun | ImageRun | BreakRun | RawRun;

export type Block =
  | { type: "paragraph"; content: Inline[] }
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; content: Inline[] }
  | { type: "list"; ordered: boolean; start?: number; loose?: boolean; items: Block[][] }
  | { type: "quote"; blocks: Block[] }
  | { type: "rule" }
  | { type: "table"; align: TableAlign[]; rows: Inline[][][] }
  /** Un passage réservé au meneur (`:::meneur` … `:::`), voir lib/library/model.ts. */
  | { type: "gm"; blocks: Block[] }
  /** Du Markdown que l'éditeur ne sait pas montrer, gardé tel quel. */
  | { type: "raw"; markdown: string };

export type TableAlign = "left" | "center" | "right" | null;

export type RichDoc = Block[];

export type Marks = Pick<TextRun, "bold" | "italic" | "strike" | "code" | "href">;

export function sameMarks(a: Marks, b: Marks): boolean {
  return (
    !!a.bold === !!b.bold &&
    !!a.italic === !!b.italic &&
    !!a.strike === !!b.strike &&
    !!a.code === !!b.code &&
    (a.href ?? "") === (b.href ?? "")
  );
}

/** Regroupe les morceaux de texte voisins qui portent les mêmes marques. */
export function normalizeInline(content: Inline[]): Inline[] {
  const out: Inline[] = [];
  for (const run of content) {
    if (run.kind === "text") {
      if (!run.text) continue;
      const last = out[out.length - 1];
      if (last?.kind === "text" && sameMarks(last, run)) {
        out[out.length - 1] = { ...last, text: last.text + run.text };
        continue;
      }
    }
    out.push(run);
  }
  // Un retour à la ligne en fin de paragraphe ne se voit pas : le garder
  // ferait naître une ligne vide à chaque aller-retour.
  while (out.length && out[out.length - 1].kind === "break") out.pop();
  return out;
}

/** Le texte brut d'un contenu en ligne, pour compter ou comparer. */
export function inlineText(content: Inline[]): string {
  return content
    .map((run) => {
      if (run.kind === "text") return run.text;
      if (run.kind === "card") return run.name;
      if (run.kind === "image") return run.alt;
      if (run.kind === "raw") return run.markdown;
      return "\n";
    })
    .join("");
}
