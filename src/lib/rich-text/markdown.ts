// Copie de joutes-app/lib/rich-text/markdown.ts : à garder identique.
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfm } from "micromark-extension-gfm";
import { gfmFromMarkdown } from "mdast-util-gfm";
import {
  inlineText,
  normalizeInline,
  type Block,
  type Inline,
  type Marks,
  type RichDoc,
  type TableAlign,
  type TextRun,
} from "./model";

/*
 * Markdown ⇄ document de l'éditeur.
 *
 * La lecture passe par micromark, le lecteur Markdown des rendus du site
 * (react-markdown) : l'éditeur voit donc exactement ce que verra le lecteur de
 * la page. Ce que l'éditeur ne sait pas montrer (bloc de code, HTML, note de
 * bas de page…) devient un bloc ou un morceau `raw` recopié tel quel à
 * l'écriture : un aller-retour ne perd rien.
 *
 * L'écriture est faite ici, sans dépendance.
 *
 * Un saut de ligne dans un paragraphe est un vrai retour à la ligne : c'est ce
 * qu'attend quelqu'un qui écrit dans un champ, et les rendus de Joutes le
 * montrent ainsi (`remarkLineBreaks`).
 */

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------

type Point = { offset?: number };
type MdNode = {
  type: string;
  value?: string;
  url?: string;
  alt?: string | null;
  depth?: number;
  ordered?: boolean | null;
  start?: number | null;
  align?: (TableAlign | undefined)[] | null;
  children?: MdNode[];
  position?: { start: Point; end: Point };
};

const GM_OPEN = /^:::\s*(meneur|mj|gm)\s*$/i;
const CARD_MENTION = /\[\[([^[\]\n]+?)\]\]/g;

export function parseMarkdown(markdown: string): RichDoc {
  return parseSource(markdown.replace(/\r\n?/g, "\n"));
}

/** Découpe les blocs `:::` (lus ligne à ligne, comme lib/library/model.ts) puis lit le reste. */
function parseSource(source: string): Block[] {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let pending: string[] = [];
  const flush = () => {
    if (pending.some((line) => line.trim())) blocks.push(...parseMdast(pending.join("\n")));
    pending = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed.startsWith(":::") || trimmed === ":::") {
      pending.push(lines[i]);
      continue;
    }
    let end = i + 1;
    while (end < lines.length && lines[end].trim() !== ":::") end++;
    if (end >= lines.length) {
      pending.push(lines[i]);
      continue;
    }
    flush();
    if (GM_OPEN.test(trimmed)) blocks.push({ type: "gm", blocks: parseSource(lines.slice(i + 1, end).join("\n")) });
    else blocks.push({ type: "raw", markdown: lines.slice(i, end + 1).join("\n") });
    i = end;
  }
  flush();
  return blocks;
}

function parseMdast(source: string): Block[] {
  const tree = fromMarkdown(source, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] }) as MdNode;
  return readBlocks(tree.children ?? [], source);
}

function slice(node: MdNode, source: string): string {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  return start === undefined || end === undefined ? "" : source.slice(start, end);
}

function readBlocks(nodes: MdNode[], source: string): Block[] {
  const blocks: Block[] = [];
  for (const node of nodes) {
    switch (node.type) {
      case "paragraph":
        blocks.push({ type: "paragraph", content: readInline(node.children ?? [], source, {}) });
        break;
      case "heading":
        blocks.push({
          type: "heading",
          level: Math.min(Math.max(node.depth ?? 2, 1), 6) as 1 | 2 | 3 | 4 | 5 | 6,
          content: readInline(node.children ?? [], source, {}),
        });
        break;
      case "list": {
        const items = (node.children ?? []).map((item) => readBlocks(item.children ?? [], source));
        // Une case à cocher (`- [ ]`) ne se montre pas : la liste reste telle quelle.
        if ((node.children ?? []).some((item) => typeof (item as { checked?: unknown }).checked === "boolean")) {
          blocks.push({ type: "raw", markdown: slice(node, source) });
          break;
        }
        const start = node.ordered && node.start != null && node.start !== 1 ? node.start : undefined;
        blocks.push({ type: "list", ordered: !!node.ordered, ...(start !== undefined ? { start } : {}), items });
        break;
      }
      case "blockquote":
        blocks.push({ type: "quote", blocks: readBlocks(node.children ?? [], source) });
        break;
      case "thematicBreak":
        blocks.push({ type: "rule" });
        break;
      case "table": {
        const rows = (node.children ?? []).map((row) => (row.children ?? []).map((cell) => readInline(cell.children ?? [], source, {})));
        const width = Math.max(1, ...rows.map((row) => row.length));
        blocks.push({
          type: "table",
          align: Array.from({ length: width }, (_, index) => node.align?.[index] ?? null),
          rows,
        });
        break;
      }
      default: {
        const raw = slice(node, source);
        if (raw.trim()) blocks.push({ type: "raw", markdown: raw });
      }
    }
  }
  return blocks;
}

function marked(marks: Marks): Marks {
  const out: Marks = {};
  if (marks.bold) out.bold = true;
  if (marks.italic) out.italic = true;
  if (marks.strike) out.strike = true;
  if (marks.code) out.code = true;
  if (marks.href) out.href = marks.href;
  return out;
}

function readText(value: string, marks: Marks, out: Inline[]) {
  value.split("\n").forEach((line, index) => {
    if (index > 0) out.push({ kind: "break" });
    let last = 0;
    for (const match of line.matchAll(CARD_MENTION)) {
      if (match.index! > last) out.push({ kind: "text", text: line.slice(last, match.index), ...marked(marks) });
      out.push({ kind: "card", name: match[1].trim(), ...(marks.href ? { href: marks.href } : {}) });
      last = match.index! + match[0].length;
    }
    if (last < line.length) out.push({ kind: "text", text: line.slice(last), ...marked(marks) });
  });
}

function readInline(nodes: MdNode[], source: string, marks: Marks): Inline[] {
  const out: Inline[] = [];
  for (const node of nodes) {
    switch (node.type) {
      case "text":
        readText(node.value ?? "", marks, out);
        break;
      case "break":
        out.push({ kind: "break" });
        break;
      case "strong":
        out.push(...readInline(node.children ?? [], source, { ...marks, bold: true }));
        break;
      case "emphasis":
        out.push(...readInline(node.children ?? [], source, { ...marks, italic: true }));
        break;
      case "delete":
        out.push(...readInline(node.children ?? [], source, { ...marks, strike: true }));
        break;
      case "inlineCode":
        out.push({ kind: "text", text: node.value ?? "", ...marked(marks), code: true });
        break;
      case "link": {
        const href = node.url ?? "";
        const label = readInline(node.children ?? [], source, { ...marks, href });
        out.push(...(label.length ? label : [{ kind: "text" as const, text: href, ...marked({ ...marks, href }) }]));
        break;
      }
      case "image":
        out.push({ kind: "image", src: node.url ?? "", alt: node.alt ?? "", ...(marks.href ? { href: marks.href } : {}) });
        break;
      default: {
        // HTML en ligne, référence de lien, note… : recopiés tels quels.
        const raw = slice(node, source);
        if (raw) out.push({ kind: "raw", markdown: raw });
      }
    }
  }
  return normalizeInline(out);
}

/** Lit un seul paragraphe de Markdown en ligne. */
export function parseInline(text: string): Inline[] {
  const block = parseMdast(text)[0];
  return block && (block.type === "paragraph" || block.type === "heading") ? block.content : [];
}

const PUNCTUATION = /[!-/:-@[-`{-~]/;

function isPunctuation(char: string | undefined): boolean {
  return char !== undefined && /[\p{P}\p{S}]/u.test(char);
}

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && /[\p{L}\p{N}]/u.test(char);
}

// ---------------------------------------------------------------------------
// Écriture
// ---------------------------------------------------------------------------

export function serializeMarkdown(doc: RichDoc): string {
  return serializeBlocks(doc).replace(/\n{3,}/g, "\n\n").trim();
}

function serializeBlocks(blocks: Block[], separator = "\n\n"): string {
  const parts: string[] = [];
  blocks.forEach((block, index) => {
    const text = serializeBlock(block);
    if (text === null) return;
    // Deux listes de même sorte côte à côte se fondraient en une seule.
    const previous = blocks[index - 1];
    if (previous?.type === "list" && block.type === "list" && previous.ordered === block.ordered && parts.length) {
      parts.push("<!-- -->");
    }
    parts.push(text);
  });
  return parts.join(separator);
}

function serializeBlock(block: Block): string | null {
  switch (block.type) {
    case "paragraph": {
      const text = serializeInline(block.content, "paragraph");
      return text.trim() ? text : null;
    }
    case "heading":
      // Un `#` final serait lu comme la fermeture du titre.
      return `${"#".repeat(block.level)} ${serializeInline(block.content, "heading").replace(/\n/g, " ").trimEnd().replace(/(^|\s)(#+)$/, "$1\\$2")}`.trimEnd();
    case "rule":
      return "---";
    case "raw":
      return block.markdown;
    case "quote": {
      const inner = serializeBlocks(block.blocks);
      if (!inner.trim()) return null;
      return inner
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
    }
    case "gm":
      return `:::meneur\n${serializeBlocks(block.blocks)}\n:::`;
    case "list": {
      const start = block.start ?? 1;
      const loose = block.items.some((item) => item.filter((child) => child.type !== "list").length > 1);
      const items = block.items.map((item, index) => {
        const marker = block.ordered ? `${start + index}.` : "-";
        const indent = " ".repeat(marker.length + 1);
        const body = serializeBlocks(item, loose ? "\n\n" : "\n");
        const lines = (body || "").split("\n");
        return lines.map((line, lineIndex) => (lineIndex === 0 ? `${marker} ${line}`.trimEnd() : line ? indent + line : "")).join("\n");
      });
      return items.join(loose ? "\n\n" : "\n");
    }
    case "table": {
      const width = Math.max(1, ...block.rows.map((row) => row.length));
      const cell = (content: Inline[] | undefined) =>
        serializeInline(content ?? [], "table").replace(/\n/g, " ").replace(/\|/g, "\\|") || " ";
      const line = (row: Inline[][]) => `| ${Array.from({ length: width }, (_, index) => cell(row[index])).join(" | ")} |`;
      const separator = Array.from({ length: width }, (_, index) => {
        const align = block.align[index] ?? null;
        if (align === "center") return ":---:";
        if (align === "right") return "---:";
        if (align === "left") return ":---";
        return "---";
      });
      const [header = [], ...body] = block.rows;
      return [line(header), `| ${separator.join(" | ")} |`, ...body.map(line)].join("\n");
    }
  }
}

type Context = "paragraph" | "heading" | "table";

/** Échappe ce qui, dans du texte, serait lu comme de la syntaxe. */
function escapeText(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const before = text[i - 1];
    const after = text[i + 1];
    if (char === "\\" && (after === undefined || PUNCTUATION.test(after))) {
      out += "\\\\";
    } else if (char === "*" || char === "`") {
      out += "\\" + char;
    } else if (char === "_" && (!isWordChar(before) || !isWordChar(after))) {
      out += "\\_";
    } else if (char === "~") {
      out += "\\~";
    } else if (char === "]" && after === "(") {
      out += "\\" + char;
    } else if (char === "<" && /[a-zA-Z/!]/.test(after ?? "")) {
      out += "\\<";
    } else {
      out += char;
    }
  }
  return out;
}

/** Échappe le début d'une ligne qui ouvrirait un bloc. */
function escapeLineStart(line: string): string {
  if (/^ *(#{1,6}(\s|$)|>|[-+*](\s|$)|\d{1,9}[.)](\s|$)|={2,}\s*$|-{2,}\s*$|:::|```|~~~)/.test(line)) {
    const match = /^( *)(\d{1,9})([.)])/.exec(line);
    if (match) return `${match[1]}${match[2]}\\${match[3]}${line.slice(match[0].length)}`;
    const lead = /^ */.exec(line)![0];
    return `${lead}\\${line.slice(lead.length)}`;
  }
  return line;
}

function codeSpan(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longest + 1);
  const pad = text.trim() && (text.startsWith("`") || text.endsWith("`") || /^ .* $/.test(text)) ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

function linkDestination(href: string): string {
  return /[\s()<>]/.test(href) ? `<${href.replace(/[<>]/g, encodeURIComponent)}>` : href;
}

export function serializeInline(content: Inline[], context: Context = "paragraph"): string {
  const runs = prepareInline(content);

  // Les liens d'abord : un morceau continu de même adresse fait un lien.
  let out = "";
  let i = 0;
  while (i < runs.length) {
    const href = runHref(runs[i]);
    if (!href) {
      const start = i;
      while (i < runs.length && !runHref(runs[i])) i++;
      out += serializeMarked(runs.slice(start, i));
      continue;
    }
    const start = i;
    while (i < runs.length && runHref(runs[i]) === href) i++;
    const label = serializeMarked(runs.slice(start, i).map(stripHref));
    // Un `!` juste avant ferait du lien une image.
    if (/(^|[^\\])!$/.test(out)) out = out.slice(0, -1) + "\\!";
    out += `[${label || href}](${linkDestination(href)})`;
  }

  const lines = out.split("\n");
  // Les espaces en début de ligne ne se voient pas, et quatre feraient du code.
  return lines.map((line) => line.replace(/^[ \t]+/, "")).map((line, index) => (context === "paragraph" || index > 0 || context === "table" ? escapeLineStart(line) : line)).join(context === "paragraph" ? "\n" : " ");
}

/**
 * Le contenu tel qu'il sera écrit : espaces et ponctuation de bord sortis des
 * mises en forme. Exporté pour les tests.
 */
export function prepareInline(content: Inline[]): Inline[] {
  let runs = normalizeInline(content);
  // Sortir une ponctuation peut découvrir un espace, et inversement.
  for (let pass = 0; pass < 4; pass++) {
    const next = splitFlankingPunctuation(splitEdgeSpaces(runs));
    if (JSON.stringify(next) === JSON.stringify(runs)) break;
    runs = next;
  }
  return runs;
}

function runHref(run: Inline): string | undefined {
  return run.kind === "break" || run.kind === "raw" ? undefined : run.href;
}

function stripHref(run: Inline): Inline {
  if (run.kind === "break" || run.kind === "raw") return run;
  const copy = { ...run };
  delete copy.href;
  return copy;
}

/** Sort les espaces de bord des morceaux mis en forme : `** gras**` n'est pas du gras. */
function splitEdgeSpaces(runs: Inline[]): Inline[] {
  const out: Inline[] = [];
  for (const run of runs) {
    if (run.kind !== "text" || run.code || !(run.bold || run.italic || run.strike)) {
      out.push(run);
      continue;
    }
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(run.text)!;
    const plain = (text: string): TextRun => ({ kind: "text", text, ...(run.href ? { href: run.href } : {}) });
    if (match[1]) out.push(plain(match[1]));
    if (match[2]) out.push({ ...run, text: match[2] });
    if (match[3]) out.push(plain(match[3]));
  }
  return out;
}

function edgeChar(run: Inline | undefined, side: "start" | "end"): string | undefined {
  if (!run || run.kind === "break") return undefined;
  if (run.kind === "card") return "[";
  if (run.kind === "raw") return side === "start" ? run.markdown[0] : run.markdown[run.markdown.length - 1];
  if (run.kind === "image") return side === "start" ? "!" : ")";
  if (run.code) return "`";
  return side === "start" ? run.text[0] : run.text[run.text.length - 1];
}

/**
 * Une ponctuation au bord d'un passage mis en forme, collée à une lettre,
 * empêche le délimiteur de s'ouvrir ou de se fermer (règle CommonMark) : on la
 * sort de la mise en forme, ce qui ne se voit presque pas.
 */
function splitFlankingPunctuation(runs: Inline[]): Inline[] {
  const out: Inline[] = [];
  runs.forEach((run, index) => {
    if (run.kind === "text" && run.code && (run.bold || run.italic || run.strike)) {
      // Un code collé à une lettre ne peut pas porter de gras : la marque tombe.
      if (isWordChar(edgeChar(out[out.length - 1], "end")) || isWordChar(edgeChar(runs[index + 1], "start"))) {
        out.push({ kind: "text", text: run.text, code: true, ...(run.href ? { href: run.href } : {}) });
        return;
      }
    }
    if (run.kind !== "text" || run.code || !(run.bold || run.italic || run.strike)) {
      out.push(run);
      return;
    }
    const plain = (text: string): TextRun => ({ kind: "text", text, ...(run.href ? { href: run.href } : {}) });
    let text = run.text;
    let lead = "";
    let tail = "";
    if (isWordChar(edgeChar(out[out.length - 1], "end"))) {
      while (text && isPunctuation(text[0])) {
        lead += text[0];
        text = text.slice(1);
      }
    }
    if (isWordChar(edgeChar(runs[index + 1], "start"))) {
      while (text && isPunctuation(text[text.length - 1])) {
        tail = text[text.length - 1] + tail;
        text = text.slice(0, -1);
      }
    }
    if (lead) out.push(plain(lead));
    if (text) out.push({ ...run, text });
    if (tail) out.push(plain(tail));
  });
  return out;
}

const MARK_ORDER = ["bold", "italic", "strike"] as const;
const DELIMITER: Record<(typeof MARK_ORDER)[number], string> = { bold: "**", italic: "*", strike: "~~" };

function serializeMarked(runs: Inline[]): string {
  let out = "";
  const open: { mark: (typeof MARK_ORDER)[number]; delimiter: string }[] = [];

  // Combien de morceaux à partir de `index` portent la marque : la marque qui
  // dure le plus longtemps s'ouvre la première, à l'extérieur.
  const extent = (index: number, mark: (typeof MARK_ORDER)[number]) => {
    let length = 0;
    while (index + length < runs.length) {
      const run = runs[index + length];
      if (run.kind !== "text" || !run[mark]) break;
      length++;
    }
    return length;
  };

  const closeFrom = (index: number) => {
    while (open.length > index) out += open.pop()!.delimiter;
  };

  runs.forEach((run, index) => {
    if (run.kind === "break") {
      closeFrom(0);
      out += "\n";
      return;
    }
    const wanted = run.kind === "text" ? MARK_ORDER.filter((mark) => run[mark]) : [];
    // Garder ouvertes les marques communes au bas de la pile.
    let keep = 0;
    while (keep < open.length && wanted.includes(open[keep].mark)) keep++;
    closeFrom(keep);
    const toOpen = wanted
      .filter((mark) => !open.some((entry) => entry.mark === mark))
      .sort((a, b) => extent(index, b) - extent(index, a));
    for (const mark of toOpen) {
      const delimiter = DELIMITER[mark];
      open.push({ mark, delimiter });
      out += delimiter;
    }

    if (run.kind === "raw") out += run.markdown;
    else if (run.kind === "card") out += `[[${run.name}]]`;
    else if (run.kind === "image") out += `![${run.alt.replace(/[[\]]/g, "\\$&")}](${linkDestination(run.src)})`;
    else if (run.code) out += codeSpan(run.text);
    else out += escapeText(run.text);
  });
  closeFrom(0);
  return out;
}

/**
 * Le texte nu d'un Markdown, pour un extrait, une balise meta ou une notification :
 * sans syntaxe, les blocs séparés par un saut de ligne.
 */
export function markdownToText(markdown: string | null | undefined): string {
  if (!markdown) return "";
  const lines: string[] = [];
  const visit = (blocks: Block[]) => {
    for (const block of blocks) {
      switch (block.type) {
        case "paragraph":
        case "heading":
          lines.push(inlineText(block.content));
          break;
        case "quote":
        case "gm":
          visit(block.blocks);
          break;
        case "list":
          for (const item of block.items) visit(item);
          break;
        case "table":
          for (const row of block.rows) lines.push(row.map(inlineText).join(" · "));
          break;
        case "raw":
          lines.push(block.markdown.replace(/^(`{3,}|~{3,}|:::).*$/gm, "").trim());
          break;
        case "rule":
          break;
      }
    }
  };
  visit(parseMarkdown(markdown));
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
