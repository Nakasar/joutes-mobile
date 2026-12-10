import { useState } from "react";
import { useTranslation } from "react-i18next";
import { remindBorrower, returnEntry, returnLoan } from "../api/loans";
import { addMySellListItem, removeSellListItem } from "../api/sell-lists";
import type { Loan, LoanItemType } from "../api/types";
import { currentLocale } from "../i18n";
import { BellIcon, HandIcon, TagIcon, UndoIcon } from "./icons";
import { LendSheet } from "./LendSheet";

const CURRENCIES = ["EUR", "USD", "GBP", "JPY", "CNY"];

/** Ce qu'un exemplaire (carte ou produit) dit de son prêt et de sa vente. */
export interface LoanSaleEntry {
  id: string;
  /** Ancien « prêté à » en texte libre, ou nom de l'emprunteur. */
  borrowedBy?: string;
  loan?: Pick<Loan, "id" | "borrowerName" | "borrowerUserId" | "lentAt" | "dueAt">;
  forSale?: { itemId: string; sellListId: string; price?: number; currency?: string };
}

/**
 * Les dates d'un prêt (`lentAt`, `dueAt`, `wantedUntil`) sont des jours
 * `YYYY-MM-DD`, lus en date locale ; `returnedAt` est un horodatage, lu tel quel.
 */
function shortDate(value: string): string {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value).toLocaleDateString(
    currentLocale(),
    { day: "numeric", month: "short", year: "numeric" },
  );
}

function isLate(dueAt?: string): boolean {
  if (!dueAt) return false;
  return new Date(`${dueAt.slice(0, 10)}T23:59:59`).getTime() < Date.now();
}

/** Pastilles « Prêté à Tom · depuis le 3 déc. · retour le 3 janv. » et « En vente · 25 EUR ». */
export function LoanSaleBadges({ entry }: { entry: LoanSaleEntry }) {
  const { t } = useTranslation();
  const borrower = entry.loan?.borrowerName ?? entry.borrowedBy;
  return (
    <>
      {borrower && (
        <span className={`chip${isLate(entry.loan?.dueAt) ? " chip--danger" : ""}`}>
          {t("loans.lentToShort", { name: borrower })}
          {entry.loan?.lentAt ? ` · ${t("loans.since", { date: shortDate(entry.loan.lentAt) })}` : ""}
          {entry.loan?.dueAt ? ` · ${t("loans.dueOn", { date: shortDate(entry.loan.dueAt) })}` : ""}
        </span>
      )}
      {entry.forSale && (
        <span className="chip chip--accent">
          {entry.forSale.price !== undefined
            ? t("loans.forSalePrice", {
                price: `${entry.forSale.price} ${entry.forSale.currency ?? "EUR"}`,
              })
            : t("loans.forSale")}
        </span>
      )}
    </>
  );
}

/**
 * Prêter, rendre, relancer, mettre en vente ou retirer de la vente un
 * exemplaire. Un exemplaire prêté ne se vend pas, un exemplaire en vente ne se
 * prête pas, et un PDF ne fait ni l'un ni l'autre.
 */
export function CopyLoanSaleActions({
  itemType,
  entry,
  name,
  detail,
  gameSlug,
  pdf = false,
  onChanged,
  sellable = true,
  locked = false,
}: {
  itemType: LoanItemType;
  entry: LoanSaleEntry;
  name: string;
  detail?: string;
  gameSlug: string;
  pdf?: boolean;
  onChanged: () => void;
  /** Faux pour les écrans où la vente se fait ailleurs. */
  sellable?: boolean;
  /** Une autre action de l'écran est en cours sur cet exemplaire. */
  locked?: boolean;
}) {
  const { t } = useTranslation();
  const [lending, setLending] = useState(false);
  const [listing, setListing] = useState(false);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [note, setNote] = useState("");
  const [working, setWorking] = useState(false);
  const busy = working || locked;
  const [error, setError] = useState<string | null>(null);
  const [reminded, setReminded] = useState(false);

  const lent = Boolean(entry.loan || entry.borrowedBy);

  function run(action: () => Promise<unknown>, after?: () => void) {
    setWorking(true);
    setError(null);
    action()
      .then(() => {
        after?.();
        onChanged();
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t("common.error"));
      })
      .finally(() => setWorking(false));
  }

  function giveBack() {
    run(() =>
      entry.loan ? returnLoan(entry.loan.id) : returnEntry({ itemType, entryId: entry.id }),
    );
  }

  function remind() {
    if (!entry.loan) return;
    run(
      () => remindBorrower(entry.loan!.id),
      () => setReminded(true),
    );
  }

  function submitListing() {
    const trimmed = price.trim();
    const parsed = trimmed ? Number(trimmed) : undefined;
    if (parsed !== undefined && (!Number.isFinite(parsed) || parsed < 0)) {
      setError(t("sellLists.invalidPrice"));
      return;
    }
    run(
      () =>
        addMySellListItem({
          collectionEntryId: entry.id,
          itemType,
          gameSlug,
          ...(parsed !== undefined ? { price: parsed, currency } : {}),
          ...(note.trim() ? { note: note.trim() } : {}),
        }),
      () => setListing(false),
    );
  }

  function unlist() {
    if (!entry.forSale) return;
    const sale = entry.forSale;
    run(() => removeSellListItem(sale.sellListId, sale.itemId));
  }

  // Un PDF ne se prête ni ne se vend, mais un exemplaire passé en PDF alors
  // qu'il était prêté ou en vente doit encore pouvoir être rendu ou retiré.
  if (pdf && !lent && !entry.forSale) {
    return <p className="muted product-form__hint">{t("loans.pdfLocked")}</p>;
  }

  return (
    <>
      <div className="product-entry__actions">
        {lent ? (
          <>
            <button type="button" className="btn btn--outline" disabled={busy} onClick={giveBack}>
              <UndoIcon size={16} />
              {t("loans.returned")}
            </button>
            {entry.loan?.borrowerUserId && (
              <button
                type="button"
                className="btn btn--outline"
                disabled={busy || reminded}
                onClick={remind}
              >
                <BellIcon size={16} />
                {reminded ? t("loans.reminded") : t("loans.remind")}
              </button>
            )}
          </>
        ) : (
          !entry.forSale &&
          !pdf && (
            <button
              type="button"
              className="btn btn--outline"
              disabled={busy}
              onClick={() => setLending(true)}
            >
              <HandIcon size={16} />
              {t("loans.lend")}
            </button>
          )
        )}
        {sellable &&
          !lent &&
          (entry.forSale ? (
            <button type="button" className="btn btn--outline" disabled={busy} onClick={unlist}>
              {t("sellLists.unlistAction")}
            </button>
          ) : (
            !pdf && (
            <button
              type="button"
              className="btn btn--outline"
              disabled={busy}
              aria-expanded={listing}
              onClick={() => setListing((open) => !open)}
            >
              <TagIcon size={16} />
              {t("sellLists.listForSaleAction")}
            </button>
            )
          ))}
      </div>

      {listing && !entry.forSale && !lent && (
        <div className="product-form">
          <div className="field">
            <span className="field__label">{t("sellLists.priceLabel")}</span>
            <div className="card-filters__row">
              <input
                type="number"
                min={0}
                max={1000000}
                step="0.01"
                inputMode="decimal"
                value={price}
                placeholder={t("sellLists.noPricePlaceholder")}
                onChange={(e) => setPrice(e.currentTarget.value)}
                style={{ flex: 1, minWidth: 0 }}
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.currentTarget.value)}
                style={{ flex: "0 0 auto" }}
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <label className="field">
            <span className="field__label">{t("sellLists.noteLabel")}</span>
            <input
              type="text"
              value={note}
              maxLength={300}
              onChange={(e) => setNote(e.currentTarget.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn--grad btn--block"
            disabled={busy}
            onClick={submitListing}
          >
            {busy ? t("common.saving") : t("sellLists.confirmListing")}
          </button>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      {lending && (
        <LendSheet
          itemType={itemType}
          entryId={entry.id}
          name={name}
          detail={detail}
          gameSlug={gameSlug}
          onClose={() => setLending(false)}
          onLent={() => {
            setLending(false);
            onChanged();
          }}
        />
      )}
    </>
  );
}
