// Copie de joutes-app/lib/rich-text/remark.ts : à garder identique.
import type { Root, RootContent, PhrasingContent, Text } from "mdast";

/*
 * Ce que l'éditeur écrit et que tous les rendus doivent lire pareil :
 * - un retour à la ligne dans un paragraphe est un vrai retour à la ligne
 *   (personne ne pense aux deux espaces de fin de ligne du Markdown) ;
 * - `[[Nom de la carte]]` cite une carte.
 *
 * Le motif des cartes est le même que celui de l'éditeur (lib/rich-text/markdown.ts).
 */

export const CARD_MENTION = /\[\[([^[\]\n]+?)\]\]/g;

/** Classe CSS d'une carte citée, partagée par l'éditeur et les rendus. */
export const CARD_MENTION_CLASS = "rt-card-mention font-medium text-blue-600 dark:text-blue-400";

type Parent = { children: RootContent[] | PhrasingContent[] };

function splitText(node: Text, withCards: boolean): PhrasingContent[] {
  const out: PhrasingContent[] = [];
  const lines = node.value.split("\n");
  lines.forEach((line, index) => {
    if (index > 0) out.push({ type: "break" });
    if (!withCards) {
      if (line) out.push({ type: "text", value: line });
      return;
    }
    let last = 0;
    for (const match of line.matchAll(CARD_MENTION)) {
      const start = match.index ?? 0;
      if (start > last) out.push({ type: "text", value: line.slice(last, start) });
      const name = match[1].trim();
      out.push({
        type: "emphasis",
        children: [{ type: "text", value: name }],
        data: { hName: "span", hProperties: { className: CARD_MENTION_CLASS.split(" "), "data-card": name } },
      });
      last = start + match[0].length;
    }
    if (last < line.length) out.push({ type: "text", value: line.slice(last) });
  });
  return out;
}

function walk(parent: Parent, withCards: boolean) {
  const next: (RootContent | PhrasingContent)[] = [];
  for (const child of parent.children) {
    if (child.type === "text" && (child.value.includes("\n") || (withCards && child.value.includes("[[")))) {
      next.push(...splitText(child, withCards));
      continue;
    }
    // Le code garde ses retours à la ligne et ses crochets tels quels.
    if (child.type !== "code" && child.type !== "inlineCode" && "children" in child) walk(child as Parent, withCards);
    next.push(child);
  }
  (parent as { children: unknown[] }).children = next;
}

/**
 * Plugin remark des textes rédigés avec l'éditeur : retours à la ligne et
 * cartes citées. `cards: false` laisse les `[[…]]` à un autre traitement
 * (les textes annotés les résolvent en vraies cartes avant le rendu).
 */
export function remarkRichText(options: { cards?: boolean } = {}) {
  const withCards = options.cards !== false;
  return (tree: Root) => {
    walk(tree as Parent, withCards);
  };
}

/** `[[Nom]]` → `[Nom]`, la forme que lisent les annotations des errata et actualités. */
export function cardMentionsToBrackets(markdown: string): string {
  return markdown.replace(CARD_MENTION, (_, name: string) => `[${name.trim()}]`);
}

/**
 * Pour les champs qui étaient du texte brut et que l'éditeur compact remplit
 * désormais : ce dernier n'écrit jamais de titre, donc un titre lu là vient
 * d'un ancien texte (« # 1 du tournoi », une ligne soulignée de `---`). On le
 * rend tel qu'il a été écrit, en paragraphe.
 */
export function remarkLiteralHeadings() {
  return (tree: Root, file: { value?: unknown }) => {
    const source = typeof file.value === "string" ? file.value : String(file.value ?? "");
    const visit = (parent: { children: RootContent[] }) => {
      parent.children = parent.children.map((node) => {
        if (node.type === "heading") {
          const start = node.position?.start.offset;
          const end = node.position?.end.offset;
          const value = start !== undefined && end !== undefined ? source.slice(start, end) : "";
          return { type: "paragraph", children: [{ type: "text", value }] } as RootContent;
        }
        if ("children" in node && Array.isArray(node.children) && (node.type === "blockquote" || node.type === "list" || node.type === "listItem")) {
          visit(node as { children: RootContent[] });
        }
        return node;
      });
    };
    visit(tree);
  };
}
