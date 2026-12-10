import { useTranslation } from "react-i18next";
import { getOwnedCopies } from "../api/collection";
import type { CardDetail, CollectionCardEntry } from "../api/types";
import { useApi } from "../hooks/useApi";
import { CopyLoanSaleActions, LoanSaleBadges } from "./CopyLoanSale";
import { StatusView } from "./StatusView";

/**
 * Mes exemplaires d'une carte : les prêter, les rendre, les mettre en vente.
 */
interface ListForSaleSheetProps {
  card: CardDetail;
  gameSlug: string;
  onClose: () => void;
}

function CopyRow({
  entry,
  card,
  gameSlug,
  onChanged,
}: {
  entry: CollectionCardEntry;
  card: CardDetail;
  gameSlug: string;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const detail = [
    card.setCode && card.collectorNumber ? `${card.setCode}-${card.collectorNumber}` : card.setCode,
    entry.printingName,
    entry.foil ? t("printings.foil") : null,
    entry.language,
    entry.condition,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="product-entry">
      <div className="copy-badges">
        {entry.foil && (
          <span className="chip chip--accent">{t("printings.foil")}</span>
        )}
        {entry.printingName && (
          <span className="chip">{entry.printingName}</span>
        )}
        {entry.language && <span className="chip">{entry.language}</span>}
        {entry.condition && <span className="chip">{entry.condition}</span>}
        <LoanSaleBadges entry={entry} />
      </div>
      <CopyLoanSaleActions
        itemType="card"
        entry={entry}
        name={card.name}
        detail={detail}
        gameSlug={gameSlug}
        onChanged={onChanged}
      />
    </div>
  );
}

export function ListForSaleSheet({
  card,
  gameSlug,
  onClose,
}: ListForSaleSheetProps) {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useApi(
    () => getOwnedCopies(card.id),
    [card.id],
  );

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("loans.myCopies")}</h2>
          <StatusView loading={loading} error={error} onRetry={reload} />
          {data && data.cards.length === 0 && (
            <p className="status muted">{t("sellLists.notOwned")}</p>
          )}
          {data?.cards.map((entry) => (
            <CopyRow
              key={entry.id}
              entry={entry}
              card={card}
              gameSlug={gameSlug}
              onChanged={reload}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
