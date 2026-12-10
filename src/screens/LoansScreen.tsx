import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  answerLoanRequest,
  getLoans,
  remindBorrower,
  returnLoan,
} from "../api/loans";
import type { Loan, LoanRequest } from "../api/types";
import { BackHeader } from "../components/BackHeader";
import { BellIcon, BookIcon, LockIcon, UndoIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { Tabs } from "../components/Tabs";
import { useApi } from "../hooks/useApi";
import { currentLocale } from "../i18n";
import { useAuth } from "../store/auth";

type Tab = "incoming" | "lent" | "borrowed" | "history";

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

/** Jours de retard d'un prêt, 0 s'il n'en a pas. */
function lateDays(loan: Loan): number {
  if (!loan.dueAt || loan.returnedAt) return 0;
  const due = new Date(`${loan.dueAt.slice(0, 10)}T23:59:59`).getTime();
  const late = Math.floor((Date.now() - due) / 86_400_000) + 1;
  return Date.now() > due ? Math.max(1, late) : 0;
}

function itemHref(item: { itemType: string; itemId: string; gameSlug?: string }) {
  return item.itemType === "card" && item.gameSlug
    ? `/games/${item.gameSlug}/cards/${item.itemId}`
    : null;
}

function Thumb({ image }: { image?: string }) {
  return image ? (
    <img src={image} alt="" className="product-thumb" loading="lazy" />
  ) : (
    <span className="product-thumb product-thumb--empty">
      <BookIcon size={18} />
    </span>
  );
}

function ItemTitle({ item }: { item: Loan | LoanRequest }) {
  const href = itemHref(item);
  return (
    <p className="list-row__title">
      {href ? <Link to={href}>{item.name}</Link> : item.name}
    </p>
  );
}

function LoanRow({
  loan,
  side,
  onChanged,
}: {
  loan: Loan;
  side: "lent" | "borrowed" | "history";
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [reminded, setReminded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const late = lateDays(loan);

  function run(action: () => Promise<unknown>, after?: () => void) {
    setBusy(true);
    setError(null);
    action()
      .then(() => {
        after?.();
        onChanged();
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t("common.error")))
      .finally(() => setBusy(false));
  }

  // L'historique mêle ce que j'ai prêté et ce qu'on m'a prêté.
  const borrowedByMe = side === "borrowed" || (Boolean(user) && loan.borrowerUserId === user?.id);
  const who =
    borrowedByMe
      ? t("loans.lentBy", { name: loan.ownerName ?? "" })
      : t("loans.lentToShort", { name: loan.borrowerName });
  const dates =
    side === "history" && loan.returnedAt
      ? t("loans.period", { from: shortDate(loan.lentAt), to: shortDate(loan.returnedAt) })
      : loan.legacy
        ? t("loans.noDates")
        : [
            t("loans.since", { date: shortDate(loan.lentAt) }),
            loan.dueAt ? t("loans.dueOn", { date: shortDate(loan.dueAt) }) : null,
          ]
            .filter(Boolean)
            .join(" · ");

  return (
    <div className="product-entry">
      <div className="list-row">
        <Thumb image={loan.image} />
        <div className="list-row__body">
          <ItemTitle item={loan} />
          <p className="list-row__sub">
            {[loan.detail, who].filter(Boolean).join(" · ")}
          </p>
          <div className="copy-badges">
            <span className="muted product-entry__meta">{dates}</span>
            {late > 0 && (
              <span className="chip chip--danger">{t("loans.late", { count: late })}</span>
            )}
            {side === "lent" && !loan.borrowerUserId && (
              <span className="chip">{t("loans.offJoutes")}</span>
            )}
          </div>
          {loan.note && <p className="muted product-form__hint">{loan.note}</p>}
        </div>
      </div>
      {side === "lent" && (
        <div className="product-entry__actions">
          <button
            type="button"
            className="btn btn--outline"
            disabled={busy}
            onClick={() => run(() => returnLoan(loan.id))}
          >
            <UndoIcon size={16} />
            {t("loans.returned")}
          </button>
          {loan.borrowerUserId && (
            <button
              type="button"
              className="btn btn--outline"
              disabled={busy || reminded}
              onClick={() => run(() => remindBorrower(loan.id), () => setReminded(true))}
            >
              <BellIcon size={16} />
              {reminded ? t("loans.reminded") : t("loans.remind")}
            </button>
          )}
        </div>
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

function RequestRow({
  request,
  side,
  onChanged,
}: {
  request: LoanRequest;
  side: "incoming" | "outgoing";
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function answer(action: "accept" | "decline" | "cancel") {
    setBusy(true);
    setError(null);
    answerLoanRequest(
      request.id,
      action,
      action === "accept" && request.wantedUntil ? { dueAt: request.wantedUntil } : {},
    )
      .then(onChanged)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t("common.error")))
      .finally(() => setBusy(false));
  }

  return (
    <div className="product-entry">
      <div className="list-row">
        <Thumb image={request.image} />
        <div className="list-row__body">
          <ItemTitle item={request} />
          <p className="list-row__sub">
            {[
              side === "incoming"
                ? t("loans.requestFrom", { name: request.requesterName ?? "" })
                : t("loans.askedTo", { name: request.ownerName ?? "" }),
              request.wantedUntil
                ? t("loans.until", { date: shortDate(request.wantedUntil) })
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {request.message && <p className="muted product-form__hint">« {request.message} »</p>}
        </div>
      </div>
      <div className="product-entry__actions">
        {side === "incoming" ? (
          <>
            <button
              type="button"
              className="btn btn--grad"
              disabled={busy}
              onClick={() => answer("accept")}
            >
              {t("loans.accept")}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              disabled={busy}
              onClick={() => answer("decline")}
            >
              {t("loans.decline")}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn--ghost"
            disabled={busy}
            onClick={() => answer("cancel")}
          >
            {t("loans.cancelRequest")}
          </button>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

function LoansContent() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useApi(() => getLoans());
  const [tab, setTab] = useState<Tab | null>(null);

  // Une demande reçue attend une réponse : l'onglet s'ouvre sur elle.
  const current: Tab = tab ?? ((data?.incoming.length ?? 0) > 0 ? "incoming" : "lent");
  const count = (n: number) => (n > 0 ? ` (${n})` : "");

  return (
    <>
      <p className="muted">{t("loans.subtitle")}</p>
      <Tabs<Tab>
        items={[
          { key: "incoming", label: `${t("loans.tabs.incoming")}${count(data?.incoming.length ?? 0)}` },
          { key: "lent", label: `${t("loans.tabs.lent")}${count(data?.lent.length ?? 0)}` },
          {
            key: "borrowed",
            label: `${t("loans.tabs.borrowed")}${count((data?.borrowed.length ?? 0) + (data?.outgoing.length ?? 0))}`,
          },
          { key: "history", label: t("loans.tabs.history") },
        ]}
        current={current}
        onSelect={setTab}
      />
      <StatusView loading={loading && !data} error={error} onRetry={reload} />
      {data && current === "incoming" && (
        data.incoming.length === 0 ? (
          <p className="status muted">{t("loans.empty.incoming")}</p>
        ) : (
          data.incoming.map((request) => (
            <RequestRow key={request.id} request={request} side="incoming" onChanged={reload} />
          ))
        )
      )}
      {data && current === "lent" && (
        data.lent.length === 0 ? (
          <p className="status muted">{t("loans.empty.lent")}</p>
        ) : (
          data.lent.map((loan) => (
            <LoanRow key={loan.id} loan={loan} side="lent" onChanged={reload} />
          ))
        )
      )}
      {data && current === "borrowed" && (
        <>
          {data.borrowed.length === 0 ? (
            <p className="status muted">{t("loans.empty.borrowed")}</p>
          ) : (
            data.borrowed.map((loan) => (
              <LoanRow key={loan.id} loan={loan} side="borrowed" onChanged={reload} />
            ))
          )}
          {data.outgoing.length > 0 && (
            <section className="product-section">
              <h3 className="product-section__title">{t("loans.myRequests")}</h3>
              {data.outgoing.map((request) => (
                <RequestRow key={request.id} request={request} side="outgoing" onChanged={reload} />
              ))}
            </section>
          )}
        </>
      )}
      {data && current === "history" && (
        data.history.length === 0 ? (
          <p className="status muted">{t("loans.empty.history")}</p>
        ) : (
          data.history.map((loan) => (
            <LoanRow key={loan.id} loan={loan} side="history" onChanged={reload} />
          ))
        )
      )}
    </>
  );
}

/** Mes prêts : ce que je prête, ce qu'on me prête, les demandes d'emprunt. */
export function LoansScreen() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <div className="screen">
      <BackHeader title={t("loans.title")} />
      {isAuthenticated ? (
        <LoansContent />
      ) : (
        <div className="card gate">
          <div className="gate__icon">
            <LockIcon size={30} />
          </div>
          <h2 className="gate__title">{t("common.loginRequiredTitle")}</h2>
          <Link to="/login" className="btn btn--grad btn--block">
            {t("common.signIn")}
          </Link>
        </div>
      )}
    </div>
  );
}
