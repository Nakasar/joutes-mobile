import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Bold, Italic, List, ListOrdered, MoreHorizontal, Quote, Heading2, Link2, Spade } from "lucide-react";

import { parseMarkdown, serializeMarkdown } from "../lib/rich-text/markdown";
import { cardHtml, docToHtml, domToDoc, escapeHtml, inlineToHtml, linkInput, type DomNode } from "../lib/rich-text/html";
import type { Block, Inline } from "../lib/rich-text/model";
import { searchCards } from "../api/search";

/*
 * Éditeur de texte enrichi de l'application : même format que le site
 * (Markdown, cartes en `[[Nom]]`), même moteur de conversion
 * (`lib/rich-text`, copié du site). La barre se colle au-dessus du clavier ;
 * « ⋯ » ouvre titres, citation, liste numérotée, lien et la bascule Markdown.
 */

type Mode = "visual" | "markdown";
const MODE_KEY = "joutes:rich-text-mode";

type CardHit = { label: string; sublabel?: string };

function readMode(): Mode {
  try {
    return localStorage.getItem(MODE_KEY) === "markdown" ? "markdown" : "visual";
  } catch {
    return "visual";
  }
}

function exec(command: string, value?: string): boolean {
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

function queryState(command: string): boolean {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

function selectionIn(root: HTMLElement | null): Range | null {
  const selection = window.getSelection();
  if (!root || !selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return root.contains(range.commonAncestorContainer) ? range : null;
}

function blockOf(node: Node | null, root: HTMLElement): HTMLElement {
  let current: Node | null = node;
  while (current && current !== root) {
    if (current.nodeType === Node.ELEMENT_NODE && /^(P|H[1-6]|LI|BLOCKQUOTE|DIV)$/.test((current as HTMLElement).tagName)) {
      return current as HTMLElement;
    }
    current = current.parentNode;
  }
  return root;
}

function textBeforeCaret(root: HTMLElement): string | null {
  const range = selectionIn(root);
  if (!range || !range.collapsed) return null;
  const before = document.createRange();
  before.setStart(blockOf(range.startContainer, root), 0);
  before.setEnd(range.startContainer, range.startOffset);
  return before.toString();
}

function selectBack(count: number) {
  const selection = window.getSelection() as (Selection & { modify?: (a: string, d: string, g: string) => void }) | null;
  for (let i = 0; i < count; i++) selection?.modify?.("extend", "backward", "character");
}

/** Le bas de la zone visible : au-dessus du clavier quand il est ouvert. */
function useKeyboardInset(active: boolean): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    if (!active) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [active]);
  return inset;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  gameSlug,
  disabled = false,
  autoFocus = false,
  id,
  "aria-label": ariaLabel,
  headings = false,
}: {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  /** Recherche de cartes limitée à ce jeu. */
  gameSlug?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
  "aria-label"?: string;
  /**
   * Titres permis (comme l'éditeur complet du site). Sans, le champ suit
   * l'éditeur compact du site, qui n'en écrit pas.
   */
  headings?: boolean;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>(readMode);
  const [focused, setFocused] = useState(false);
  const [more, setMore] = useState(false);
  const [active, setActive] = useState({ bold: false, italic: false, ul: false });
  const [empty, setEmpty] = useState(!value.trim());
  const [cardQuery, setCardQuery] = useState<string | null>(null);
  const [cardHits, setCardHits] = useState<CardHit[]>([]);
  const [linkDraft, setLinkDraft] = useState<{ href: string; range: Range | null } | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const lastEmitted = useRef<string | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const blurTimer = useRef<number | undefined>(undefined);

  const inset = useKeyboardInset(focused);

  useLayoutEffect(() => {
    if (mode !== "visual") return;
    const root = editorRef.current;
    if (!root) return;
    if (lastEmitted.current === value && root.innerHTML) return;
    root.innerHTML = docToHtml(parseMarkdown(value));
    lastEmitted.current = value;
    setEmpty(!value.trim());
  }, [mode, value]);

  useEffect(() => {
    if (mode === "visual") exec("defaultParagraphSeparator", "p");
  }, [mode]);

  useEffect(() => {
    if (!autoFocus) return;
    (mode === "visual" ? editorRef.current : areaRef.current)?.focus();
  }, [autoFocus, mode]);

  const emit = useCallback(() => {
    const root = editorRef.current;
    if (!root) return;
    const markdown = serializeMarkdown(domToDoc(root as unknown as DomNode));
    lastEmitted.current = markdown;
    setEmpty(!markdown.trim() && !root.querySelector("img,hr,table,[data-card],[data-raw-block],[data-gm]"));
    if (markdown !== valueRef.current) onChange(markdown);
  }, [onChange]);
  const emitRef = useRef(emit);
  emitRef.current = emit;

  const refresh = useCallback(() => {
    if (!selectionIn(editorRef.current)) return;
    setActive({ bold: queryState("bold"), italic: queryState("italic"), ul: queryState("insertUnorderedList") });
  }, []);

  useEffect(() => {
    if (mode !== "visual" || !focused) return;
    document.addEventListener("selectionchange", refresh);
    return () => document.removeEventListener("selectionchange", refresh);
  }, [mode, focused, refresh]);

  // Recherche des cartes.
  useEffect(() => {
    if (cardQuery === null || cardQuery.trim().length < 2) {
      setCardHits([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      searchCards(cardQuery, gameSlug)
        .then((cards) => {
          if (cancelled) return;
          const seen = new Set<string>();
          setCardHits(cards.filter((card) => !seen.has(card.label) && seen.add(card.label)).map((card) => ({ label: card.label, sublabel: card.sublabel })));
        })
        .catch(() => !cancelled && setCardHits([]));
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [cardQuery, gameSlug]);

  const run = (command: () => void) => {
    editorRef.current?.focus();
    command();
    emit();
    refresh();
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setMore(false);
    setCardQuery(null);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      // Sans stockage, le choix vaut pour l'écran.
    }
  };

  // --- Mode Markdown : la barre écrit la syntaxe --------------------------
  const insertArea = (before: string, after = "", fallback = "") => {
    const area = areaRef.current;
    if (!area) return;
    area.focus();
    const { selectionStart: start, selectionEnd: end } = area;
    const selected = area.value.slice(start, end) || fallback;
    const text = `${before}${selected}${after}`;
    if (!exec("insertText", text)) {
      area.setRangeText(text, start, end, "end");
      onChange(area.value);
    }
    area.setSelectionRange(start + before.length, start + before.length + selected.length);
  };

  const prefixLine = (prefix: string) => {
    const area = areaRef.current;
    if (!area) return;
    const lineStart = area.value.lastIndexOf("\n", area.selectionStart - 1) + 1;
    area.setSelectionRange(lineStart, lineStart);
    insertArea(prefix);
  };

  // --- Actions de la barre --------------------------------------------------
  const md = mode === "markdown";
  const actions = {
    bold: () => (md ? insertArea("**", "**", t("richText.boldSample")) : run(() => exec("bold"))),
    italic: () => (md ? insertArea("*", "*", t("richText.italicSample")) : run(() => exec("italic"))),
    ul: () => (md ? prefixLine("- ") : run(() => exec("insertUnorderedList"))),
    ol: () => (md ? prefixLine("1. ") : run(() => exec("insertOrderedList"))),
    heading: () => (md ? prefixLine("## ") : run(() => exec("formatBlock", "<h2>"))),
    quote: () => (md ? prefixLine("> ") : run(toggleQuote)),
    card: () => {
      if (md) insertArea("[[");
      else run(() => exec("insertText", "[["));
      setCardQuery("");
    },
    link: () => {
      if (md) {
        insertArea("[", "](https://)", t("richText.linkSample"));
        return;
      }
      setLinkDraft({ href: "", range: selectionIn(editorRef.current)?.cloneRange() ?? null });
    },
  };

  const applyLink = () => {
    if (!linkDraft) return;
    const url = linkInput(linkDraft.href);
    const range = linkDraft.range;
    setLinkDraft(null);
    if (!url) return;
    editorRef.current?.focus();
    if (range) {
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    run(() => {
      if (range && !range.collapsed) exec("createLink", url);
      else exec("insertHTML", `<a href="${escapeHtml(url)}">${escapeHtml(linkDraft.href)}</a>&nbsp;`);
    });
  };

  const pickCard = (name: string) => {
    const length = 2 + (cardQuery?.length ?? 0);
    setCardQuery(null);
    if (md) {
      const area = areaRef.current;
      if (!area) return;
      area.focus();
      area.setSelectionRange(area.selectionStart - length, area.selectionStart);
      insertArea(`[[${name}]] `);
      return;
    }
    editorRef.current?.focus();
    selectBack(length);
    exec("delete");
    run(() => exec("insertHTML", `${cardHtml(name)}&nbsp;`));
  };

  const watch = (before: string | null) => {
    const match = before?.match(/\[\[([^[\]\n]{0,40})$/);
    setCardQuery(match ? match[1] : null);
  };

  const onInput = () => {
    const root = editorRef.current;
    if (!root) return;
    if (!root.firstChild) root.innerHTML = "<p><br></p>";
    emit();
    watch(textBeforeCaret(root));
  };

  /**
   * Citation faite à la main : formatBlock de Chromium (WebView Android)
   * produit un <blockquote> sans paragraphe, dont on ne sort plus avec Entrée.
   */
  const toggleQuote = () => {
    const root = editorRef.current;
    const range = selectionIn(root);
    if (!root || !range) return;
    let node: Node | null = range.startContainer;
    while (node && node !== root && (node as HTMLElement).tagName !== "BLOCKQUOTE") node = node.parentNode;
    if (node && node !== root) {
      const quote = node as HTMLElement;
      const first = quote.firstChild;
      quote.replaceWith(...Array.from(quote.childNodes));
      if (first) caretAt(first);
      return;
    }
    let top: Node = range.startContainer;
    while (top.parentNode && top.parentNode !== root) top = top.parentNode;
    const quote = document.createElement("blockquote");
    if (top === root || top.parentNode !== root) {
      quote.innerHTML = "<p><br></p>";
      root.append(quote);
    } else {
      const block = top as HTMLElement;
      block.before(quote);
      if (/^(H[1-6]|DIV)$/.test(block.tagName)) {
        const paragraph = document.createElement("p");
        while (block.firstChild) paragraph.append(block.firstChild);
        block.remove();
        if (!paragraph.firstChild) paragraph.innerHTML = "<br>";
        quote.append(paragraph);
      } else quote.append(block);
    }
    if (!quote.nextElementSibling) quote.after(Object.assign(document.createElement("p"), { innerHTML: "<br>" }));
    caretAt(quote.firstChild ?? quote);
  };

  // Entrée dans un paragraphe vide en fin de citation : on en sort. Et la limite de longueur.
  useEffect(() => {
    const root = editorRef.current;
    if (!root || mode !== "visual") return;
    const onNativeBeforeInput = (event: InputEvent) => {
      if (maxLength && valueRef.current.length >= maxLength && event.inputType.startsWith("insert") && event.inputType !== "insertParagraph") {
        event.preventDefault();
        return;
      }
      if (event.inputType !== "insertParagraph") return;
      const range = selectionIn(root);
      if (!range || !range.collapsed) return;
      const block = blockOf(range.startContainer, root);
      const container = block.parentElement;
      if (block.tagName !== "P" || block.textContent?.trim() || !container || container.tagName !== "BLOCKQUOTE") return;
      if (block !== container.lastElementChild) return;
      event.preventDefault();
      block.remove();
      const paragraph = document.createElement("p");
      paragraph.innerHTML = "<br>";
      container.after(paragraph);
      if (!container.firstElementChild) container.remove();
      caretAt(paragraph);
      emitRef.current();
    };
    root.addEventListener("beforeinput", onNativeBeforeInput);
    return () => root.removeEventListener("beforeinput", onNativeBeforeInput);
  }, [mode, maxLength]);

  const onBeforeInput = (event: React.FormEvent<HTMLDivElement>) => {
    // `- `, `1. `, `# `, `> ` en début de ligne : la mise en forme correspondante.
    const native = event.nativeEvent as InputEvent;
    if (native.data !== " ") return;
    const root = editorRef.current;
    if (!root) return;
    const before = textBeforeCaret(root);
    const range = selectionIn(root);
    if (before === null || !range || blockOf(range.startContainer, root).tagName === "LI") return;
    let command: (() => void) | null = null;
    if (/^[-*+]$/.test(before)) command = () => exec("insertUnorderedList");
    else if (/^\d{1,3}[.)]$/.test(before)) command = () => exec("insertOrderedList");
    else if (headings && /^#{1,3}$/.test(before)) command = () => exec("formatBlock", `<h${before.length + 1 > 3 ? 3 : 2}>`);
    else if (before === ">") command = toggleQuote;
    if (!command) return;
    event.preventDefault();
    selectBack(before.length);
    exec("delete");
    command();
    emit();
  };

  const onPaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");
    const doc = html
      ? domToDoc(new DOMParser().parseFromString(html, "text/html").body as unknown as DomNode)
      : parseMarkdown(text);
    if (maxLength && valueRef.current.length >= maxLength) return;
    // Pas d'images dans l'application : on ne saurait pas où les déposer.
    const kept = withoutImages(doc);
    if (!kept.length) return;
    const first = kept[0];
    const out = kept.length === 1 && first.type === "paragraph" ? inlineToHtml(first.content) : docToHtml(kept);
    run(() => exec("insertHTML", out));
  };

  const onFocus = () => {
    window.clearTimeout(blurTimer.current);
    setFocused(true);
  };
  const onBlur = () => {
    // La barre prend le doigt un instant : on attend avant de la retirer.
    blurTimer.current = window.setTimeout(() => {
      setFocused(false);
      setMore(false);
      setCardQuery(null);
    }, 150);
    if (mode === "visual") emit();
  };

  const keep = (event: React.PointerEvent | React.MouseEvent) => event.preventDefault();

  const toolbar =
    focused && !disabled
      ? createPortal(
          <div className="rte-dock" style={{ bottom: inset }} onPointerDown={keep} onMouseDown={keep}>
            {cardQuery !== null && (
              <div className="rte-cards" role="listbox">
                {cardQuery.trim().length < 2 ? (
                  <div className="rte-cards__hint">{t("richText.cardSearchHint")}</div>
                ) : cardHits.length === 0 ? (
                  <div className="rte-cards__hint">{t("richText.cardNoResult")}</div>
                ) : (
                  cardHits.map((card) => (
                    <button key={card.label} type="button" className="rte-cards__item" onClick={() => pickCard(card.label)}>
                      <span className="rte-cards__name">{card.label}</span>
                      {card.sublabel && <span className="rte-cards__sub">{card.sublabel}</span>}
                    </button>
                  ))
                )}
              </div>
            )}
            {linkDraft && (
              <form
                className="rte-link"
                onSubmit={(event) => {
                  event.preventDefault();
                  // Un formulaire de la page ne doit pas recevoir cet envoi (les évènements React traversent le portail).
                  event.stopPropagation();
                  applyLink();
                }}
              >
                <input
                  value={linkDraft.href}
                  onChange={(event) => setLinkDraft({ ...linkDraft, href: event.target.value })}
                  placeholder="https://"
                  inputMode="url"
                  autoFocus
                  aria-label={t("richText.linkUrl")}
                  onFocus={onFocus}
                  onBlur={onBlur}
                />
                <button type="submit" className="rte-link__ok">
                  {t("richText.linkApply")}
                </button>
              </form>
            )}
            {more && (
              <div className="rte-more">
                {headings ? (
                  <button type="button" className="rte-tool" onClick={actions.heading} aria-label={t("richText.heading")}>
                    <Heading2 size={20} />
                  </button>
                ) : null}
                <button type="button" className="rte-tool" onClick={actions.quote} aria-label={t("richText.quote")}>
                  <Quote size={20} />
                </button>
                <button type="button" className="rte-tool" onClick={actions.ol} aria-label={t("richText.orderedList")}>
                  <ListOrdered size={20} />
                </button>
                <button type="button" className="rte-tool" onClick={actions.link} aria-label={t("richText.link")}>
                  <Link2 size={20} />
                </button>
                <button type="button" className="rte-mode" onClick={() => switchMode(md ? "visual" : "markdown")}>
                  {md ? t("richText.modeVisual") : t("richText.modeMarkdown")}
                </button>
              </div>
            )}
            <div className="rte-bar" role="toolbar" aria-label={t("richText.toolbar")}>
              <button type="button" className={`rte-tool${!md && active.bold ? " rte-tool--on" : ""}`} onClick={actions.bold} aria-label={t("richText.bold")}>
                <Bold size={20} />
              </button>
              <button type="button" className={`rte-tool${!md && active.italic ? " rte-tool--on" : ""}`} onClick={actions.italic} aria-label={t("richText.italic")}>
                <Italic size={20} />
              </button>
              <button type="button" className={`rte-tool${!md && active.ul ? " rte-tool--on" : ""}`} onClick={actions.ul} aria-label={t("richText.bulletList")}>
                <List size={20} />
              </button>
              <button type="button" className="rte-tool" onClick={actions.card} aria-label={t("richText.card")}>
                <Spade size={20} />
              </button>
              <button type="button" className={`rte-tool${more ? " rte-tool--on" : ""}`} onClick={() => setMore((open) => !open)} aria-label={t("richText.more")}>
                <MoreHorizontal size={20} />
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`rte${focused ? " rte--focused" : ""}${disabled ? " rte--disabled" : ""}`}>
      {md ? (
        <textarea
          ref={areaRef}
          id={id}
          className="rte-area"
          value={value}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={ariaLabel}
          disabled={disabled}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(event) => {
            onChange(event.target.value);
            const area = event.target;
            watch(area.value.slice(area.value.lastIndexOf("\n", area.selectionStart - 1) + 1, area.selectionStart));
          }}
        />
      ) : (
        <div
          ref={editorRef}
          id={id}
          className="rte-editor user-markdown"
          style={{ minHeight: `${rows * 1.55 + 1.5}em` }}
          contentEditable={!disabled}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel}
          data-placeholder={placeholder}
          data-empty={empty ? "" : undefined}
          onInput={onInput}
          onBeforeInput={onBeforeInput}
          onPaste={onPaste}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyUp={refresh}
        />
      )}
      {maxLength ? (
        <div className={`rte-count${value.length > maxLength ? " rte-count--over" : ""}`}>
          {value.length} / {maxLength}
        </div>
      ) : null}
      {toolbar}
    </div>
  );
}

function caretAt(node: Node) {
  const range = document.createRange();
  range.setStart(node, 0);
  range.collapse(true);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/** Le document sans ses images. */
function withoutImages(blocks: Block[]): Block[] {
  const inline = (content: Inline[]) => content.filter((run) => run.kind !== "image");
  return blocks.flatMap((block): Block[] => {
    switch (block.type) {
      case "paragraph":
      case "heading": {
        const content = inline(block.content);
        return content.length ? [{ ...block, content }] : [];
      }
      case "quote":
      case "gm":
        return [{ ...block, blocks: withoutImages(block.blocks) }];
      case "list":
        return [{ ...block, items: block.items.map(withoutImages) }];
      case "table":
        return [{ ...block, rows: block.rows.map((row) => row.map(inline)) }];
      default:
        return [block];
    }
  });
}
