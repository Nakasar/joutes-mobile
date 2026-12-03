import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { addCollectionProduct, lookupProductByCode, removeProductEntry } from "../api/products";
import type { BarcodeLookup, ProductByBarcode, ProductCollectionItem } from "../api/types";
import { config } from "../config";
import { useQrScanner } from "../hooks/useQrScanner";
import { JOUTES_HOSTS, normalizeBarcode, parseProductLink } from "../lib/barcode";
import { ProposeProductSheet } from "./ProposeProductSheet";
import { QrScannerOverlay } from "./QrScannerOverlay";
import { ChevronIcon, ScanIcon } from "./icons";

/** Un même code relu dans ce délai est ignoré : un livre resté sous la caméra n'est pas ajouté deux fois. */
const SAME_CODE_COOLDOWN_MS = 3000;

/** Ce que l'écran d'arrivée reçoit, par l'état de navigation, pour ouvrir la fiche. */
export interface ScanNavigationState {
  scannedProduct?: ProductCollectionItem;
  scannedCode?: string;
  /** Sans compte : la recherche à poser sur le catalogue. */
  scannedSearch?: string;
}

interface BurstLine {
  key: number;
  code: string;
  product?: ProductByBarcode;
  entryId?: string;
  status: "added" | "again" | "unknown" | "undone" | "failed";
  rank?: number;
}

type Sheet =
  | { kind: "manual"; error?: string }
  | { kind: "unknown"; code: string; attribute: "isbn" | "ean" }
  | { kind: "choice"; lookup: BarcodeLookup }
  | { kind: "summary" };

function toItem(product: ProductByBarcode): ProductCollectionItem {
  return {
    id: product.id,
    name: product.name,
    kind: product.kind,
    image: product.image,
    setCode: product.setCode,
    quantity: product.owned,
  };
}

/**
 * Scan d'un produit : le scanner natif lit un code-barres (ISBN, EAN) ou le QR
 * code d'une fiche Joutes, et ouvre la fiche, dans ce jeu ou dans le bon. En
 * rafale, chaque code ajoute un exemplaire à la collection et la caméra se
 * rouvre aussitôt ; un bilan s'affiche à la sortie.
 */
export function ProductScanner({
  gameSlug,
  isAuthenticated,
  inCollection,
  onOpenProduct,
  onSearch,
  onAdded,
}: {
  gameSlug: string;
  isAuthenticated: boolean;
  /** L'écran est celui de la collection : un autre jeu s'ouvre aussi dans la collection. */
  inCollection: boolean;
  onOpenProduct: (product: ProductCollectionItem, code?: string) => void;
  /** Sans compte, pas de fiche : le catalogue est filtré sur le titre. */
  onSearch: (search: string) => void;
  onAdded: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const scanner = useQrScanner();

  const [burst, setBurst] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<BurstLine[]>([]);
  /** Code inconnu que l'utilisateur propose d'ajouter au catalogue. */
  const [proposing, setProposing] = useState<{ code: string; attribute: "isbn" | "ean" } | null>(null);
  /** Une boucle de scan tourne : le bouton n'en lance pas une seconde. */
  const [running, setRunning] = useState(false);

  const burstRef = useRef(false);
  /** Le scan a été quitté pour la saisie à la main. */
  const toManualRef = useRef(false);
  const lastCodeRef = useRef<{ code: string; at: number } | null>(null);
  const keyRef = useRef(0);
  const addedRef = useRef(new Map<string, number>());
  const runningRef = useRef(false);
  /** L'écran est toujours là : une rafale ne rouvre pas la caméra après qu'on l'a quitté. */
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  /** Ferme la feuille ; une rafale qui a lu des codes montre son bilan. */
  const dismiss = () => {
    setSheet((current) =>
      current?.kind !== "summary" && keyRef.current > 0 ? { kind: "summary" } : null,
    );
  };

  const open = (product: ProductByBarcode, code: string) => {
    setSheet(null);
    if (!isAuthenticated) {
      // Le QR code d'une fiche ne donne pas le nom : le catalogue du jeu, sans filtre.
      if (product.game.slug === gameSlug) {
        if (product.name) onSearch(product.name);
      } else {
        navigate(`/games/${encodeURIComponent(product.game.slug)}/products`, {
          state: (product.name ? { scannedSearch: product.name } : {}) satisfies ScanNavigationState,
        });
      }
      return;
    }
    if (product.game.slug === gameSlug) {
      onOpenProduct(toItem(product), code);
      return;
    }
    const base = inCollection ? "/collection" : "/games";
    navigate(`${base}/${encodeURIComponent(product.game.slug)}/products`, {
      state: { scannedProduct: toItem(product), scannedCode: code } satisfies ScanNavigationState,
    });
  };

  const add = async (product: ProductByBarcode, code: string) => {
    const key = keyRef.current++;
    // `owned` est relu à chaque recherche et compte déjà les ajouts de la
    // rafale ; sans lui, on compte ceux de la rafale.
    const rank = (product.owned ?? addedRef.current.get(product.id) ?? 0) + 1;
    try {
      const { entryId } = await addCollectionProduct(product.game.slug, {
        productId: product.id,
        ...(product.profile === "books" ? { format: "print" as const } : {}),
      });
      addedRef.current.set(product.id, (addedRef.current.get(product.id) ?? 0) + 1);
      setLines((current) => [{ key, code, product, entryId, status: rank > 1 ? "again" : "added", rank }, ...current]);
      onAdded();
    } catch {
      setLines((current) => [{ key, code, product, status: "failed" }, ...current]);
    }
  };

  const undo = async (line: BurstLine) => {
    if (!line.entryId || !line.product) return;
    try {
      await removeProductEntry(line.entryId);
      const id = line.product.id;
      addedRef.current.set(id, Math.max(0, (addedRef.current.get(id) ?? 1) - 1));
      setLines((current) => current.map((other) => (other.key === line.key ? { ...other, status: "undone" } : other)));
      onAdded();
    } catch {
      // La ligne garde son état : l'ajout est toujours là.
    }
  };

  /**
   * Ce qui suit une lecture. Rend `true` quand une rafale peut reprendre la
   * caméra, `false` quand une fiche, un choix ou un message prend la main.
   */
  const handle = async (raw: string, source: "camera" | "manual"): Promise<boolean> => {
    const link = parseProductLink(raw, [...JOUTES_HOSTS, new URL(config.webUrl).hostname]);
    if (link) {
      if (burstRef.current) return true;
      open(
        { id: link.productId, name: "", kind: "other", game: { id: "", slug: link.gameSlug, name: "" }, profile: "miniatures" },
        "",
      );
      return false;
    }

    const barcode = normalizeBarcode(raw);
    if (!barcode) {
      if (source === "manual") {
        setSheet({ kind: "manual", error: t("products.scan.invalidCode") });
        return false;
      }
      return true;
    }

    const now = Date.now();
    const last = lastCodeRef.current;
    lastCodeRef.current = { code: barcode.code, at: now };
    if (source === "camera" && last && last.code === barcode.code && now - last.at < SAME_CODE_COOLDOWN_MS) {
      return true;
    }

    let lookup: BarcodeLookup;
    setBusy(true);
    try {
      lookup = await lookupProductByCode(barcode.code, gameSlug);
    } catch {
      if (aliveRef.current) setSheet({ kind: "manual", error: t("products.scan.lookupError") });
      return false;
    } finally {
      setBusy(false);
    }
    if (!aliveRef.current) return false;

    if (burstRef.current && isAuthenticated) {
      if (lookup.products.length === 1) {
        await add(lookup.products[0], lookup.code);
        return true;
      }
      if (lookup.products.length === 0) {
        setLines((current) => [{ key: keyRef.current++, code: lookup.code, status: "unknown" }, ...current]);
        return true;
      }
      setSheet({ kind: "choice", lookup });
      return false;
    }

    if (lookup.products.length === 1) open(lookup.products[0], lookup.code);
    else if (lookup.products.length === 0) setSheet({ kind: "unknown", code: lookup.code, attribute: lookup.attribute });
    else setSheet({ kind: "choice", lookup });
    return false;
  };

  /** Ouvre la caméra, et la rouvre après chaque lecture tant que la rafale continue. */
  const scan = async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setRunning(true);
    setSheet(null);
    toManualRef.current = false;
    try {
      for (;;) {
        // Entre deux lectures la page est utilisable : l'écran a pu être quitté.
        if (!aliveRef.current) return;
        const result = await scanner.start("product");
        if (!aliveRef.current) return;
        if (result.status === "unavailable") {
          setSheet({ kind: "manual" });
          return;
        }
        if (result.status === "cancelled") {
          if (toManualRef.current) setSheet({ kind: "manual" });
          else if (keyRef.current > 0) setSheet({ kind: "summary" });
          return;
        }
        const resume = await handle(result.content, "camera");
        if (!resume || !burstRef.current) return;
        // Le scan précédent dépile son entrée d'historique (`history.back()`) :
        // le `popstate` doit passer avant que le suivant empile la sienne, sans
        // quoi il refermerait aussitôt la nouvelle caméra.
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    } finally {
      runningRef.current = false;
      if (aliveRef.current) setRunning(false);
    }
  };

  const startScan = () => {
    if (runningRef.current) return;
    setLines([]);
    addedRef.current = new Map();
    lastCodeRef.current = null;
    keyRef.current = 0;
    void scan();
  };

  const toggleBurst = () => {
    const next = !burstRef.current;
    burstRef.current = next;
    setBurst(next);
  };

  const goManual = () => {
    toManualRef.current = true;
    scanner.cancel();
  };

  const submitManual = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!manual.trim()) return;
    const resume = await handle(manual, "manual");
    if (resume) setSheet(burstRef.current && keyRef.current > 0 ? { kind: "summary" } : null);
    setManual("");
  };

  const pick = async (product: ProductByBarcode, code: string) => {
    if (burstRef.current && isAuthenticated) {
      setSheet(null);
      await add(product, code);
      void scan();
    } else {
      open(product, code);
    }
  };

  const last = lines.find((line) => line.status === "added" || line.status === "again");
  const addedCount = lines.filter((line) => line.status === "added" || line.status === "again").length;

  return (
    <>
      <button
        type="button"
        className="search-row__scan"
        onClick={startScan}
        disabled={running}
        aria-label={t("products.scan.trigger")}
        title={t("products.scan.trigger")}
      >
        <ScanIcon size={20} />
      </button>

      {scanner.scanning && (
        <QrScannerOverlay
          title={t("products.scan.title")}
          onCancel={scanner.cancel}
          variant="barcode"
          hint={t("products.scan.hint")}
          badge={burst && addedCount > 0 ? <span className="qr-scanner__badge">{addedCount}</span> : null}
          top={
            burst && last?.product ? (
              <div className="qr-scanner__added" role="status">
                {last.product.image ? <img src={last.product.image} alt="" /> : null}
                <span className="qr-scanner__added-body">
                  <b>{last.product.name}</b>
                  {last.status === "again"
                    ? t("products.scan.statusAgain", { count: last.rank })
                    : t("products.scan.statusAdded")}
                </span>
                <button type="button" className="qr-scanner__undo" onClick={() => void undo(last)}>
                  {t("products.scan.undo")}
                </button>
              </div>
            ) : null
          }
        >
          {isAuthenticated && (
            <button
              type="button"
              role="switch"
              aria-checked={burst}
              className="qr-scanner__setting"
              onClick={toggleBurst}
            >
              <span className="qr-scanner__switch" aria-hidden />
              <span>{t("products.scan.burst")}</span>
            </button>
          )}
          <button type="button" className="btn btn--block qr-scanner__cancel qr-scanner__manual" onClick={goManual}>
            {t("products.scan.manual")}
          </button>
        </QrScannerOverlay>
      )}

      {/* La caméra est fermée pendant la recherche : le signe d'attente est sur la page. */}
      {busy && !scanner.scanning && (
        <div className="scan-looking" role="status">
          <span className="scan-looking__spinner" aria-hidden />
          {t("products.scan.looking")}
        </div>
      )}

      {sheet && (
        <div className="sheet-overlay" onClick={dismiss}>
          <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="sheet__handle" />
            <div className="sheet__body form-sheet">
              {sheet.kind === "manual" && (
                <form onSubmit={(event) => void submitManual(event)}>
                  <h2 className="form-sheet__title">{t("products.scan.title")}</h2>
                  <label className="field">
                    <span className="field__label">{t("products.scan.manualLabel")}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      className="scan-code"
                      placeholder="978…"
                      value={manual}
                      onChange={(e) => setManual(e.currentTarget.value)}
                      autoFocus
                    />
                  </label>
                  {sheet.error && <p className="form-error">{sheet.error}</p>}
                  <button type="submit" className="btn btn--grad btn--block" disabled={busy || !manual.trim()}>
                    {t("products.scan.search")}
                  </button>
                </form>
              )}

              {sheet.kind === "unknown" && (
                <>
                  <h2 className="form-sheet__title">{t("products.scan.title")}</h2>
                  <div className="scan-result">
                    <span className="muted">{t("products.scan.unknownTitle")}</span>
                    <span className="scan-code">{sheet.code}</span>
                    <span className="muted">{t("products.scan.unknownHint")}</span>
                  </div>
                  {isAuthenticated && (
                    <button
                      type="button"
                      className="btn btn--grad btn--block"
                      onClick={() => {
                        setProposing({ code: sheet.code, attribute: sheet.attribute });
                        setSheet(null);
                      }}
                    >
                      {t("contributions.scan.propose")}
                    </button>
                  )}
                  <button type="button" className="btn btn--outline btn--block" onClick={() => setSheet(null)}>
                    {t("products.scan.searchByTitle")}
                  </button>
                  <button type="button" className="btn btn--grad btn--block" onClick={startScan}>
                    {t("products.scan.scanAgain")}
                  </button>
                </>
              )}

              {sheet.kind === "choice" && (
                <>
                  <h2 className="form-sheet__title">
                    {t("products.scan.choiceTitle", { count: sheet.lookup.products.length })}
                  </h2>
                  <p className="muted scan-code">{sheet.lookup.code}</p>
                  {sheet.lookup.products.map((product) => (
                    <button
                      key={`${product.game.id}:${product.id}`}
                      type="button"
                      className="list-row list-row--link"
                      onClick={() => void pick(product, sheet.lookup.code)}
                    >
                      {product.image ? <img className="list-row__thumb" src={product.image} alt="" /> : null}
                      <span className="list-row__body">
                        <span className="list-row__title">{product.name}</span>
                        <span className="list-row__sub">
                          {[product.game.name, product.category ?? t(`products.kinds.${product.kind}`), product.language]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      <ChevronIcon size={16} />
                    </button>
                  ))}
                  <p className="muted">{t("products.scan.choiceHint")}</p>
                </>
              )}

              {sheet.kind === "summary" && (
                <>
                  <h2 className="form-sheet__title">
                    {t("products.scan.summaryTitle", { count: lines.length })}
                  </h2>
                  {lines.map((line) => (
                    <div key={line.key} className="list-row">
                      {line.product?.image ? <img className="list-row__thumb" src={line.product.image} alt="" /> : null}
                      <span className="list-row__body">
                        <span className={`list-row__title${line.product ? "" : " scan-code"}`}>
                          {line.product?.name ?? line.code}
                        </span>
                        <span className="list-row__sub">
                          {line.product
                            ? line.status === "again" && line.rank
                              ? t("products.scan.alreadyOwned", { count: line.rank - 1 })
                              : line.product.game.name
                            : t("products.scan.unknownLine")}
                        </span>
                      </span>
                      <span className={`scan-status scan-status--${line.status}`}>
                        {line.status === "again"
                          ? t("products.scan.statusAgain", { count: line.rank })
                          : t(`products.scan.status.${line.status}`)}
                      </span>
                    </div>
                  ))}
                  {inCollection ? (
                    <button type="button" className="btn btn--grad btn--block" onClick={() => setSheet(null)}>
                      {t("products.scan.finish")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--grad btn--block"
                      onClick={() => {
                        setSheet(null);
                        navigate(`/collection/${encodeURIComponent(gameSlug)}/products`);
                      }}
                    >
                      {t("products.scan.seeCollection")}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {proposing && (
        <ProposeProductSheet
          gameSlug={gameSlug}
          barcode={proposing}
          onClose={() => setProposing(null)}
          onDone={() => onAdded()}
        />
      )}
    </>
  );
}
