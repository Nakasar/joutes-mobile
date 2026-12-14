// Copie de joutes-app/lib/rich-text/html.ts : à garder identique.
import { normalizeInline, type Block, type Inline, type Marks, type RichDoc, type TableAlign } from "./model";

/*
 * Document ⇄ HTML de la zone d'édition.
 *
 * `docToHtml` remplit la zone d'édition (contentEditable) ; `domToDoc` relit ce
 * que le navigateur en a fait après une frappe, une commande ou un collage.
 * Le DOM est lu par une petite interface (`DomNode`) pour pouvoir le tester sans
 * navigateur, et pour relire aussi bien la zone d'édition qu'un collage venu de
 * Word ou de Google Docs.
 */

export type DomNode = {
  nodeType: number;
  nodeName: string;
  nodeValue: string | null;
  childNodes: ArrayLike<DomNode>;
  getAttribute?: (name: string) => string | null;
};

const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

// ---------------------------------------------------------------------------
// Document → HTML
// ---------------------------------------------------------------------------

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Une adresse qu'on accepte de mettre dans un `href` ou un `src`. */
export function safeUrl(url: string): string {
  // Le navigateur ignore les caractères de contrôle : `java\tscript:` vaut `javascript:`.
  // eslint-disable-next-line no-control-regex
  const trimmed = url.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (/^(https?:|mailto:|tel:|\/|#|\.\/)/i.test(trimmed)) return trimmed;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return "";
}

/**
 * Ce que l'on tape dans le champ d'un lien : `exemple.com` devient
 * `https://exemple.com`, une adresse e-mail un `mailto:`.
 */
export function linkInput(value: string): string {
  // eslint-disable-next-line no-control-regex
  const trimmed = value.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (!trimmed || /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || /^[/#.]/.test(trimmed)) return safeUrl(trimmed);
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(trimmed)) return `mailto:${trimmed}`;
  return safeUrl(`https://${trimmed}`);
}

export function inlineToHtml(content: Inline[]): string {
  let html = "";
  for (const run of normalizeInline(content)) {
    if (run.kind === "break") {
      html += "<br>";
      continue;
    }
    if (run.kind === "raw") {
      html += `<span data-raw="${escapeHtml(run.markdown)}" contenteditable="false" class="rt-raw">${escapeHtml(run.markdown)}</span>`;
      continue;
    }
    let piece: string;
    if (run.kind === "card") {
      piece = cardHtml(run.name);
    } else if (run.kind === "image") {
      piece = `<img src="${escapeHtml(safeUrl(run.src))}" alt="${escapeHtml(run.alt)}">`;
    } else {
      piece = escapeHtml(run.text);
      if (run.code) piece = `<code>${piece}</code>`;
      if (run.italic) piece = `<em>${piece}</em>`;
      if (run.bold) piece = `<strong>${piece}</strong>`;
      if (run.strike) piece = `<s>${piece}</s>`;
    }
    if (run.href) piece = `<a href="${escapeHtml(safeUrl(run.href))}">${piece}</a>`;
    html += piece;
  }
  return html;
}

/** Une carte citée dans la zone d'édition : une pastille insécable. */
export function cardHtml(name: string): string {
  return `<span data-card="${escapeHtml(name)}" contenteditable="false" class="rt-card">${escapeHtml(name)}</span>`;
}

/** Le bloc meneur vide qu'insère la barre d'outils. */
export function gmHtml(inner = "<p><br></p>"): string {
  return `<div data-gm="" class="rt-gm">${inner}</div>`;
}

function blockToHtml(block: Block): string {
  switch (block.type) {
    case "paragraph":
      return `<p>${inlineToHtml(block.content) || "<br>"}</p>`;
    case "heading":
      return `<h${block.level}>${inlineToHtml(block.content) || "<br>"}</h${block.level}>`;
    case "rule":
      return "<hr>";
    case "quote":
      return `<blockquote>${blocksToHtml(block.blocks) || "<p><br></p>"}</blockquote>`;
    case "gm":
      return gmHtml(blocksToHtml(block.blocks) || undefined);
    case "raw":
      return `<div data-raw-block="${escapeHtml(block.markdown)}" contenteditable="false" class="rt-raw-block">${escapeHtml(block.markdown)}</div>`;
    case "list": {
      const tag = block.ordered ? "ol" : "ul";
      const start = block.ordered && block.start !== undefined ? ` start="${block.start}"` : "";
      const items = block.items
        .map((item) => {
          // Le premier paragraphe d'un élément s'écrit à même le <li> : c'est
          // la forme que produisent les commandes d'édition du navigateur.
          const [first, ...rest] = item;
          const head = first?.type === "paragraph" ? inlineToHtml(first.content) : first ? blockToHtml(first) : "";
          return `<li>${head || (rest.length ? "" : "<br>")}${blocksToHtml(rest)}</li>`;
        })
        .join("");
      // L'espacement d'origine (liste serrée ou aérée) survit à l'aller-retour.
      const spacing = block.loose === undefined ? "" : ` data-loose="${block.loose ? 1 : 0}"`;
      return `<${tag}${start}${spacing}>${items}</${tag}>`;
    }
    case "table": {
      const align = (index: number) => (block.align[index] ? ` style="text-align:${block.align[index]}"` : "");
      const rows = block.rows
        .map((row, rowIndex) => {
          const tag = rowIndex === 0 ? "th" : "td";
          return `<tr>${row.map((cell, index) => `<${tag}${align(index)}>${inlineToHtml(cell) || "<br>"}</${tag}>`).join("")}</tr>`;
        })
        .join("");
      return `<table><tbody>${rows}</tbody></table>`;
    }
  }
}

function blocksToHtml(blocks: Block[]): string {
  return blocks.map(blockToHtml).join("");
}

export function docToHtml(doc: RichDoc): string {
  return blocksToHtml(doc) || "<p><br></p>";
}

// ---------------------------------------------------------------------------
// HTML → document
// ---------------------------------------------------------------------------

const BLOCK_TAGS = new Set([
  "P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "BLOCKQUOTE", "HR", "TABLE", "PRE",
  "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE", "FIGURE", "NAV", "DL", "DT", "DD", "ADDRESS",
]);
const SKIPPED_TAGS = new Set(["SCRIPT", "STYLE", "TEMPLATE", "HEAD", "META", "LINK", "TITLE", "NOSCRIPT", "IFRAME", "OBJECT", "BUTTON", "INPUT", "SELECT", "TEXTAREA"]);

function attr(node: DomNode, name: string): string | null {
  return node.getAttribute ? node.getAttribute(name) : null;
}

function style(node: DomNode): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (attr(node, "style") ?? "").split(";")) {
    const [key, ...value] = part.split(":");
    if (key && value.length) out[key.trim().toLowerCase()] = value.join(":").trim().toLowerCase();
  }
  return out;
}

function isBlock(node: DomNode): boolean {
  return node.nodeType === ELEMENT_NODE && (BLOCK_TAGS.has(node.nodeName.toUpperCase()) || attr(node, "data-raw-block") !== null);
}

function hasBlockInside(node: DomNode): boolean {
  if (node.nodeType !== ELEMENT_NODE) return false;
  return children(node).some((child) => isBlock(child) || hasBlockInside(child));
}

function children(node: DomNode): DomNode[] {
  return Array.from(node.childNodes);
}

function textOf(node: DomNode): string {
  if (node.nodeType === TEXT_NODE) return node.nodeValue ?? "";
  if (node.nodeName.toUpperCase() === "BR") return "\n";
  return children(node).map(textOf).join("");
}

function marksOf(node: DomNode, marks: Marks): Marks {
  const tag = node.nodeName.toUpperCase();
  const css = style(node);
  const next: Marks = { ...marks };
  const weight = css["font-weight"];
  if (tag === "B" || tag === "STRONG") next.bold = !(weight === "normal" || weight === "400");
  else if (weight && (weight === "bold" || weight === "bolder" || Number(weight) >= 600)) next.bold = true;
  else if (weight === "normal" || weight === "400") next.bold = false;
  if (tag === "I" || tag === "EM" || css["font-style"] === "italic") next.italic = true;
  if (tag === "S" || tag === "STRIKE" || tag === "DEL" || (css["text-decoration"] ?? css["text-decoration-line"] ?? "").includes("line-through")) {
    next.strike = true;
  }
  if (tag === "CODE" || tag === "KBD" || tag === "TT" || tag === "SAMP") next.code = true;
  if (tag === "A") {
    const href = safeUrl(attr(node, "href") ?? "");
    if (href) next.href = href;
  }
  return next;
}

function cleanMarks(marks: Marks): Marks {
  const out: Marks = {};
  if (marks.bold) out.bold = true;
  if (marks.italic) out.italic = true;
  if (marks.strike) out.strike = true;
  if (marks.code) out.code = true;
  if (marks.href) out.href = marks.href;
  return out;
}

type Reader = { pre: boolean };

function readInline(node: DomNode, marks: Marks, out: Inline[], reader: Reader) {
  if (node.nodeType === TEXT_NODE) {
    let text = (node.nodeValue ?? "").replace(/\u00a0/g, " ").replace(/\u200b/g, "");
    if (!reader.pre && !marks.code) text = text.replace(/[\t\n\r ]+/g, " ");
    if (text) out.push({ kind: "text", text, ...cleanMarks(marks) });
    return;
  }
  if (node.nodeType !== ELEMENT_NODE) return;
  const tag = node.nodeName.toUpperCase();
  if (SKIPPED_TAGS.has(tag)) return;

  const card = attr(node, "data-card");
  if (card !== null) {
    if (card.trim()) out.push({ kind: "card", name: card.trim(), ...(marks.href ? { href: marks.href } : {}) });
    return;
  }
  const raw = attr(node, "data-raw");
  if (raw !== null) {
    if (raw) out.push({ kind: "raw", markdown: raw });
    return;
  }
  if (tag === "BR") {
    out.push({ kind: "break" });
    return;
  }
  if (tag === "IMG") {
    const src = safeUrl(attr(node, "src") ?? "");
    if (src) out.push({ kind: "image", src, alt: attr(node, "alt") ?? "", ...(marks.href ? { href: marks.href } : {}) });
    return;
  }
  const next = marksOf(node, marks);
  for (const child of children(node)) readInline(child, next, out, reader);
}

/** Retire les espaces de début et de fin de ligne, comme le ferait l'affichage. */
function trimLines(content: Inline[]): Inline[] {
  const out = normalizeInline(content).map((run) => ({ ...run }));
  for (let i = 0; i < out.length; i++) {
    const run = out[i];
    if (run.kind !== "text" || run.code) continue;
    if (i === 0 || out[i - 1].kind === "break") run.text = run.text.replace(/^ +/, "");
    if (i === out.length - 1 || out[i + 1].kind === "break") run.text = run.text.replace(/ +$/, "");
  }
  return normalizeInline(out);
}

function hasContent(content: Inline[]): boolean {
  return content.some((run) => run.kind !== "break" && (run.kind !== "text" || run.text.trim() !== "" || !!run.code));
}

function readBlocks(nodes: DomNode[], reader: Reader, marks: Marks = {}): Block[] {
  const blocks: Block[] = [];
  let pending: Inline[] = [];
  const flush = () => {
    const content = trimLines(pending);
    if (hasContent(content)) blocks.push({ type: "paragraph", content });
    pending = [];
  };

  for (const node of nodes) {
    if (!isBlock(node) && hasBlockInside(node)) {
      // Un élément en ligne qui enveloppe des blocs (le <b> de Google Docs) : on le traverse.
      flush();
      blocks.push(...readBlocks(children(node), reader, marksOf(node, marks)));
      continue;
    }
    if (!isBlock(node)) {
      readInline(node, marks, pending, reader);
      continue;
    }
    flush();
    blocks.push(...readBlock(node, reader, marks));
  }
  flush();
  return blocks;
}

function readBlock(node: DomNode, reader: Reader, marks: Marks): Block[] {
  const tag = node.nodeName.toUpperCase();
  const rawBlock = attr(node, "data-raw-block");
  if (rawBlock !== null) return rawBlock.trim() ? [{ type: "raw", markdown: rawBlock }] : [];
  if (attr(node, "data-gm") !== null) return [{ type: "gm", blocks: readBlocks(children(node), reader) }];

  switch (tag) {
    case "P": {
      // Un <p> peut contenir des blocs après un collage maladroit.
      return readBlocks(children(node), reader, marksOf(node, marks));
    }
    case "H1":
    case "H2":
    case "H3":
    case "H4":
    case "H5":
    case "H6": {
      const content: Inline[] = [];
      for (const child of children(node)) readInline(child, marksOf(node, marks), content, reader);
      const trimmed = trimLines(content.map((run) => (run.kind === "break" ? { kind: "text" as const, text: " " } : run)));
      return hasContent(trimmed) ? [{ type: "heading", level: Number(tag[1]) as 1 | 2 | 3 | 4 | 5 | 6, content: trimmed }] : [];
    }
    case "HR":
      return [{ type: "rule" }];
    case "BLOCKQUOTE": {
      const blocks = readBlocks(children(node), reader, marks);
      return blocks.length ? [{ type: "quote", blocks }] : [];
    }
    case "UL":
    case "OL": {
      const items: Block[][] = [];
      let loose: Inline[] = [];
      for (const child of children(node)) {
        if (child.nodeType === ELEMENT_NODE && child.nodeName.toUpperCase() === "LI") {
          if (hasContent(trimLines(loose))) items.push([{ type: "paragraph", content: trimLines(loose) }]);
          loose = [];
          items.push(readBlocks(children(child), reader, marks));
        } else if (child.nodeType === ELEMENT_NODE && (child.nodeName.toUpperCase() === "UL" || child.nodeName.toUpperCase() === "OL")) {
          // Liste imbriquée hors d'un <li> : la forme qu'en fait execCommand.
          const nested = readBlock(child, reader, marks);
          if (items.length) items[items.length - 1].push(...nested);
          else items.push(nested);
        } else {
          readInline(child, marks, loose, reader);
        }
      }
      if (hasContent(trimLines(loose))) items.push([{ type: "paragraph", content: trimLines(loose) }]);
      const kept = items.filter((item) => item.length);
      if (!kept.length) return [];
      const ordered = tag === "OL";
      const start = ordered ? Number(attr(node, "start") ?? "1") : 1;
      const spacing = attr(node, "data-loose");
      return [
        {
          type: "list",
          ordered,
          ...(ordered && Number.isFinite(start) && start !== 1 ? { start } : {}),
          ...(spacing === "1" || spacing === "0" ? { loose: spacing === "1" } : {}),
          items: kept,
        },
      ];
    }
    case "LI":
      return readBlocks(children(node), reader, marks);
    case "TABLE": {
      const rows: Inline[][][] = [];
      const align: TableAlign[] = [];
      const visit = (current: DomNode) => {
        for (const child of children(current)) {
          const name = child.nodeName.toUpperCase();
          if (name === "TR") {
            const row: Inline[][] = [];
            for (const cell of children(child)) {
              const cellName = cell.nodeName.toUpperCase();
              if (cellName !== "TD" && cellName !== "TH") continue;
              if (rows.length === 0) {
                const value = (style(cell)["text-align"] ?? attr(cell, "align") ?? "").toLowerCase();
                align.push(value === "center" || value === "right" || value === "left" ? (value as TableAlign) : null);
              }
              const content: Inline[] = [];
              readCellInline(cell, marks, content, reader);
              row.push(trimLines(content.map((run) => (run.kind === "break" ? { kind: "text" as const, text: " " } : run))));
            }
            rows.push(row);
          } else if (name === "THEAD" || name === "TBODY" || name === "TFOOT") {
            visit(child);
          }
        }
      };
      visit(node);
      if (!rows.length) return [];
      const width = Math.max(...rows.map((row) => row.length));
      return [
        {
          type: "table",
          align: Array.from({ length: width }, (_, index) => align[index] ?? null),
          rows: rows.map((row) => Array.from({ length: width }, (_, index) => row[index] ?? [])),
        },
      ];
    }
    case "PRE": {
      const text = textOf(node).replace(/\n$/, "");
      if (!text.trim()) return [];
      const fence = "`".repeat(Math.max(3, ...(text.match(/`+/g) ?? []).map((run) => run.length + 1)));
      return [{ type: "raw", markdown: `${fence}\n${text}\n${fence}` }];
    }
    default:
      return readBlocks(children(node), reader, marksOf(node, marks));
  }
}

/** Le contenu d'une cellule, ses éventuels paragraphes mis bout à bout. */
function readCellInline(node: DomNode, marks: Marks, out: Inline[], reader: Reader) {
  for (const child of children(node)) {
    if (isBlock(child)) {
      if (out.length) out.push({ kind: "text", text: " " });
      readCellInline(child, marksOf(child, marks), out, reader);
    } else {
      readInline(child, marks, out, reader);
    }
  }
}

/** Relit la zone d'édition (ou un fragment collé) en document. */
export function domToDoc(root: DomNode): RichDoc {
  return readBlocks(children(root), { pre: false });
}
