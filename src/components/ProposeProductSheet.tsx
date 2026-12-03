import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  getProposalContext,
  proposeProduct,
  uploadContributionImage,
  type FieldValue,
  type ProductSnapshot,
  type ProposalContext,
  type ProposalField,
  type ProposeOutcome,
} from "../api/contributions";
import { PRODUCT_KIND_KEYS } from "../lib/products";

/** Une valeur stockée vers ce que montre un champ de saisie. */
function toInput(value: FieldValue | undefined | null): string | boolean {
  if (value === undefined || value === null) return "";
  if (typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

/** Une saisie vers la valeur stockée ; `null` pour un champ vidé (ou un nombre illisible). */
function fromInput(field: ProposalField, raw: string | boolean): FieldValue | null {
  if (field.type === "boolean") return raw === true ? true : null;
  const value = String(raw).trim();
  if (!value) return null;
  if (field.type === "number") {
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (field.type === "list") {
    const items = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length > 0 ? items : null;
  }
  return value;
}

function same(a: FieldValue | undefined, b: FieldValue | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/** Les champs du formulaire qui diffèrent de la fiche publiée. */
function changedPaths(base: ProductSnapshot | null, next: ProductSnapshot): string[] {
  if (!base) return ["name"];
  const paths: string[] = [];
  for (const key of ["name", "kind", "setCode", "image"] as const) {
    if (!same(base[key], next[key])) paths.push(key);
  }
  const keys = new Set([...Object.keys(base.attributes), ...Object.keys(next.attributes)]);
  for (const key of keys) {
    if (!same(base.attributes[key], next.attributes[key])) paths.push(`attributes.${key}`);
  }
  return paths;
}

/**
 * Proposer une fiche produit : la créer depuis un code-barres inconnu, ou
 * corriger une fiche existante. La proposition part en relecture sur le site,
 * sauf pour un contributeur en confiance qui corrige une fiche existante.
 */
export function ProposeProductSheet({
  gameSlug,
  productId,
  barcode,
  onClose,
  onDone,
}: {
  gameSlug: string;
  /** Absent pour une création. */
  productId?: string;
  /** Le code-barres scanné d'un produit inconnu. */
  barcode?: { code: string; attribute: "isbn" | "ean" };
  onClose: () => void;
  onDone?: (outcome: ProposeOutcome) => void;
}) {
  const { t } = useTranslation();
  const [context, setContext] = useState<ProposalContext | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [kind, setKind] = useState("box");
  const [setCode, setSetCode] = useState("");
  const [image, setImage] = useState("");
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [source, setSource] = useState("");
  const [message, setMessage] = useState("");
  const [addToCollection, setAddToCollection] = useState(Boolean(barcode));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<ProposeOutcome | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProposalContext(gameSlug, productId)
      .then((data) => {
        if (cancelled) return;
        const start: ProductSnapshot = data.product?.snapshot ?? {
          name: "",
          kind: data.game.profile === "books" ? "book" : "box",
          attributes: barcode ? { [barcode.attribute]: barcode.code } : {},
        };
        setContext(data);
        setName(start.name);
        setKind(start.kind);
        setSetCode(start.setCode ?? "");
        setImage(start.image ?? "");
        setValues(Object.fromEntries(data.fields.map((field) => [field.key, toInput(start.attributes[field.key])])));
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : t("contributions.loadError"));
      });
    return () => {
      cancelled = true;
    };
  }, [gameSlug, productId, barcode, t]);

  const base = context?.product?.snapshot ?? null;
  const isCreate = !productId;

  /** Les nombres saisis qu'on ne sait pas lire : la proposition attend qu'on les corrige. */
  const invalid = (context?.fields ?? []).filter(
    (field) => field.type === "number" && String(values[field.key] ?? "").trim() !== "" && fromInput(field, values[field.key] ?? "") === null,
  );

  const snapshot = useMemo<ProductSnapshot>(() => {
    const attributes: Record<string, FieldValue> = { ...(base?.attributes ?? {}) };
    if (!base && barcode) attributes[barcode.attribute] = barcode.code;
    for (const field of context?.fields ?? []) {
      const raw = values[field.key] ?? "";
      // Un champ qu'on n'a pas touché garde sa valeur telle quelle (une liste dont un
      // élément contient une virgule, un `false` enregistré…).
      if (base && raw === toInput(base.attributes[field.key])) continue;
      const value = fromInput(field, raw);
      if (value === null) delete attributes[field.key];
      else attributes[field.key] = value;
    }
    return {
      name: name.trim(),
      kind,
      setCode: setCode.trim() || undefined,
      image: image || undefined,
      attributes,
    };
  }, [base, barcode, context?.fields, values, name, kind, setCode, image]);

  const changes = useMemo(() => changedPaths(base, snapshot), [base, snapshot]);
  const locked = changes.filter((path) => context?.lockedPaths.includes(path));
  const fieldLabel = (key: string) =>
    t(`contributions.fields.${key}`, { defaultValue: key.charAt(0).toUpperCase() + key.slice(1) });

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      setImage(await uploadContributionImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("contributions.form.uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!context) return;
    setBusy(true);
    setError(null);
    try {
      const result = await proposeProduct({
        gameId: context.game.id,
        productId,
        // Le serveur applique la proposition sur la fiche en place : un attribut vidé s'envoie à `null`.
        snapshot: {
          ...snapshot,
          attributes: {
            ...Object.fromEntries(Object.keys(base?.attributes ?? {}).map((key) => [key, null])),
            ...snapshot.attributes,
          },
        },
        source: source.trim(),
        message: message.trim() || undefined,
        ...(isCreate && addToCollection ? { addToCollection: true } : {}),
      });
      setOutcome(result);
      onDone?.(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("contributions.form.submitFailed"));
    } finally {
      setBusy(false);
    }
  };

  const blocked = context?.suspended || context?.mineOpen;
  const canSubmit =
    !busy &&
    !uploading &&
    !blocked &&
    invalid.length === 0 &&
    snapshot.name.length > 0 &&
    source.trim().length > 0 &&
    changes.length > 0 &&
    locked.length === 0;

  return (
    <div
      className="sheet-overlay"
      onClick={(e) => {
        // Ouverte depuis une autre fiche : ne fermer que celle-ci.
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">
            {isCreate ? t("contributions.form.createTitle") : t("contributions.form.editTitle")}
          </h2>

          {loadError && (
            <>
              <p className="form-error">{loadError}</p>
              <button type="button" className="btn btn--outline btn--block" onClick={onClose}>
                {t("contributions.form.close")}
              </button>
            </>
          )}
          {!context && !loadError && <p className="muted">{t("contributions.loading")}</p>}

          {outcome && (
            <>
              <p>
                {outcome.status === "published"
                  ? t("contributions.form.published", { count: outcome.points })
                  : t("contributions.form.pending")}
              </p>
              <Link to="/contributions" className="btn btn--outline btn--block" onClick={onClose}>
                {t("contributions.mine.title")}
              </Link>
              <button type="button" className="btn btn--grad btn--block" onClick={onClose}>
                {t("contributions.form.close")}
              </button>
            </>
          )}

          {context && !outcome && (
            <form className="product-form" onSubmit={submit}>
              <p className="muted">
                {context.game.name}
                {context.product ? ` · ${context.product.name}` : ""}
              </p>
              {context.suspended && <p className="form-error">{t("contributions.form.suspended")}</p>}
              {context.mineOpen && <p className="form-error">{t("contributions.form.mineOpen")}</p>}
              {barcode && (
                <p className="muted">
                  {t("products.scan.code")} : <span className="scan-code">{barcode.code}</span>
                </p>
              )}

              <label className="field">
                <span className="field__label">{fieldLabel("name")}</span>
                <input type="text" value={name} onChange={(e) => setName(e.currentTarget.value)} required />
              </label>

              <div className="field">
                <span className="field__label">{fieldLabel("kind")}</span>
                <div className="chip-set">
                  {PRODUCT_KIND_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`chip-filter${kind === key ? " chip-filter--active" : ""}`}
                      aria-pressed={kind === key}
                      onClick={() => setKind(key)}
                    >
                      {t(`products.kinds.${key}`)}
                    </button>
                  ))}
                </div>
              </div>

              <label className="field">
                <span className="field__label">{fieldLabel("setCode")}</span>
                <input type="text" value={setCode} onChange={(e) => setSetCode(e.currentTarget.value)} />
              </label>

              <div className="field">
                <span className="field__label">{fieldLabel("image")}</span>
                {image && <img src={image} alt="" className="product-thumb" />}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    if (file) void upload(file);
                  }}
                />
                {uploading && <span className="muted">{t("contributions.form.uploading")}</span>}
              </div>

              {context.fields.map((field) =>
                field.type === "boolean" ? (
                  <label key={field.key} className="toggle-row">
                    <span>{fieldLabel(field.key)}</span>
                    <input
                      type="checkbox"
                      checked={values[field.key] === true}
                      onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.currentTarget.checked }))}
                    />
                  </label>
                ) : (
                  <label key={field.key} className="field">
                    <span className="field__label">
                      {fieldLabel(field.key)}
                      {field.type === "list" ? ` (${t("contributions.form.commaSeparated")})` : ""}
                    </span>
                    {field.type === "text" ? (
                      <textarea
                        rows={4}
                        value={String(values[field.key] ?? "")}
                        onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.currentTarget.value }))}
                      />
                    ) : (
                      <input
                        type="text"
                        inputMode={field.barcode ? "numeric" : field.type === "number" ? "decimal" : undefined}
                        list={field.suggestions?.length ? `suggest-${field.key}` : undefined}
                        className={field.barcode ? "scan-code" : undefined}
                        value={String(values[field.key] ?? "")}
                        onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.currentTarget.value }))}
                      />
                    )}
                    {field.suggestions?.length ? (
                      <datalist id={`suggest-${field.key}`}>
                        {field.suggestions.map((option) => (
                          <option key={option} value={option} />
                        ))}
                      </datalist>
                    ) : null}
                  </label>
                ),
              )}

              <label className="field">
                <span className="field__label">{t("contributions.form.source")}</span>
                <input
                  type="text"
                  value={source}
                  placeholder={t("contributions.form.sourceHint")}
                  onChange={(e) => setSource(e.currentTarget.value)}
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">{t("contributions.form.message")}</span>
                <textarea rows={2} value={message} onChange={(e) => setMessage(e.currentTarget.value)} />
              </label>

              {isCreate && (
                <label className="toggle-row">
                  <span>{t("contributions.form.addToCollection")}</span>
                  <input
                    type="checkbox"
                    checked={addToCollection}
                    onChange={(e) => setAddToCollection(e.currentTarget.checked)}
                  />
                </label>
              )}

              {locked.length > 0 && (
                <p className="form-error">
                  {t("contributions.form.locked", { fields: locked.map((p) => fieldLabel(p.replace(/^attributes\./, ""))).join(", ") })}
                </p>
              )}
              {invalid.length > 0 && (
                <p className="form-error">
                  {t("contributions.form.invalidNumber", { fields: invalid.map((field) => fieldLabel(field.key)).join(", ") })}
                </p>
              )}
              {!isCreate && changes.length === 0 && <p className="muted">{t("contributions.form.noChange")}</p>}
              <p className="muted">
                {context.direct ? t("contributions.form.directHint") : t("contributions.form.reviewHint")}
              </p>
              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="btn btn--grad btn--block" disabled={!canSubmit}>
                {busy ? t("contributions.form.sending") : t("contributions.form.submit")}
              </button>
              <button type="button" className="btn btn--outline btn--block" onClick={onClose}>
                {t("contributions.form.cancel")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
