import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { displayValue, type ComputedSheet, type SheetValues } from "../../sheets/compute";
import type { SheetOp } from "../../sheets/ops";
import type { SheetField } from "../../sheets/template";
import { MinusIcon, PlusIcon, XIcon } from "../icons";

/** Ce qui tient sur une ligne d'état civil ; le reste de la section garde sa place dans la grille. */
export function isIdentityFact(field: SheetField): boolean {
  if (field.type === "text") return !field.multiline;
  if (field.type === "select") return !field.multiple && field.look !== "checks";
  return field.type === "number" && !field.look;
}

/** Le portrait en vignette ; un toucher l'ouvre en grand. */
export function SheetPortrait({ src, name, className }: { src: string; name: string; className: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button type="button" className={`${className} sheet-portrait--button`} aria-label={t("characters.openPortrait")} onClick={() => setOpen(true)}>
        <img src={src} alt="" />
      </button>
      {/* Hors de la fiche : elle mesure sa place (`container`), un élément fixe s'y calerait. */}
      {open && createPortal(
        <div className="sheet-lightbox" role="dialog" aria-modal="true" aria-label={name} onClick={() => setOpen(false)}>
          <img src={src} alt={name} />
          <button ref={close} type="button" className="back-header__button sheet-lightbox__close" aria-label={t("characters.closePortrait")}>
            <XIcon size={18} />
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}

/**
 * L'en-tête de la fiche : le portrait en vignette, l'état civil à côté. Les
 * textes vides ne prennent pas de place, ils s'écrivent sur le site.
 */
export function SheetIdentity({
  portrait,
  name,
  facts,
  computed,
  values,
  editable,
  onOps,
}: {
  portrait?: string;
  name: string;
  facts: SheetField[];
  computed: ComputedSheet;
  values: SheetValues;
  editable: (field: SheetField) => boolean;
  onOps: (ops: SheetOp[]) => void;
}) {
  const shown = facts
    .map((field) => ({ field, value: field.type === "text" && field.formula ? String(computed.value(field.key) ?? "") : field.type === "text" ? String(values[field.key] ?? "") : displayValue(computed, field, values) }))
    .filter(({ field, value }) => value !== "" || field.type === "number");
  if (!portrait && shown.length === 0) return null;
  return (
    <div className="sheet-identity">
      {portrait && <SheetPortrait src={portrait} name={name} className="sheet-identity__portrait" />}
      {shown.length > 0 && (
        <dl className="sheet-identity__facts">
          {shown.map(({ field, value }) => (
            <div key={field.key}>
              <dt>{field.label}</dt>
              <dd>
                {field.type === "number" && !field.formula && editable(field) ? (
                  <span className="sheet-identity__stepper">
                    <button type="button" className="sheet-stepper__btn" aria-label={`${field.label} −1`} onClick={() => onOps([{ op: "inc", key: field.key, by: -1 }])}>
                      <MinusIcon size={14} />
                    </button>
                    {value}
                    <button type="button" className="sheet-stepper__btn" aria-label={`${field.label} +1`} onClick={() => onOps([{ op: "inc", key: field.key, by: 1 }])}>
                      <PlusIcon size={14} />
                    </button>
                  </span>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
