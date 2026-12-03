import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  listMyContributions,
  withdrawContribution,
  type ContributorStanding,
  type FieldValue,
  type MyContributionsPage,
  type Proposal,
  type ProposalStatus,
} from "../api/contributions";
import { BackHeader } from "../components/BackHeader";
import { StatusView } from "../components/StatusView";
import { config } from "../config";
import { currentLocale } from "../i18n";
import { useAuth } from "../store/auth";

const OPEN: ProposalStatus[] = ["pending", "changesRequested"];

function formatValue(value: FieldValue | null): string {
  if (value === null) return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return "✓";
  const text = String(value);
  return text.length > 80 ? `${text.slice(0, 77)}…` : text;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(currentLocale(), { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Mes contributions : la situation du contributeur (rang, Réputation) et ses
 * propositions, chargées au fil du défilement. La relecture se fait sur le site.
 */
export function MyContributionsScreen() {
  const { t } = useTranslation();
  const { ready, isAuthenticated } = useAuth();
  const [items, setItems] = useState<Proposal[]>([]);
  const [standing, setStanding] = useState<ContributorStanding | null>(null);
  const [counts, setCounts] = useState<MyContributionsPage["counts"]>({});
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  /** La proposition dont on demande de confirmer le retrait, définitif. */
  const [confirming, setConfirming] = useState<string | null>(null);
  const [withdrawError, setWithdrawError] = useState<{ id: string; message: string } | null>(null);
  const sentinel = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const load = useCallback(
    async (cursor: string | null) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        const page = await listMyContributions(cursor);
        setItems((current) => (cursor ? [...current, ...page.items] : page.items));
        if (page.standing) setStanding(page.standing);
        if (page.counts) setCounts(page.counts);
        setNext(page.next);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("contributions.loadError"));
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (ready && isAuthenticated) void load(null);
  }, [ready, isAuthenticated, load]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !next) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void load(next);
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [next, load]);

  const withdraw = async (proposal: Proposal) => {
    setWithdrawing(proposal.id);
    setWithdrawError(null);
    try {
      await withdrawContribution(proposal.id);
      setItems((current) =>
        current.map((item) => (item.id === proposal.id ? { ...item, status: "withdrawn" } : item)),
      );
      setCounts((current) => ({
        ...current,
        [proposal.status]: Math.max(0, (current?.[proposal.status] ?? 0) - 1),
        withdrawn: (current?.withdrawn ?? 0) + 1,
      }));
      setConfirming(null);
    } catch (err) {
      setWithdrawError({
        id: proposal.id,
        message: err instanceof Error ? err.message : t("contributions.mine.withdrawFailed"),
      });
    } finally {
      setWithdrawing(null);
    }
  };

  if (ready && !isAuthenticated) {
    return (
      <div className="screen">
        <BackHeader title={t("contributions.mine.title")} />
        <section className="card">
          <p className="muted">{t("contributions.mine.signedOut")}</p>
        </section>
      </div>
    );
  }

  const progress = standing ? (standing.next ? Math.min(1, Math.max(0, standing.ratio)) : 1) : 0;

  return (
    <div className="screen">
      <BackHeader title={t("contributions.mine.title")} />

      {standing && (
        <section className="card">
          <h2 className="card__title">
            {t(`contributions.ranks.${standing.rank}`)}
            {standing.trusted ? ` · ${t("contributions.mine.trusted")}` : ""}
          </h2>
          <p>{t("contributions.mine.reputation", { count: standing.reputation })}</p>
          <div className="progress" aria-hidden="true">
            <div className="progress__bar" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="muted">
            {standing.next
              ? t("contributions.mine.toNext", { count: standing.toNext, rank: t(`contributions.ranks.${standing.next}`) })
              : t("contributions.mine.topRank")}
          </p>
          <p className="muted">
            {t("contributions.mine.summary", { published: standing.published, reviews: standing.reviews })}
            {(counts?.pending ?? 0) > 0 ? ` · ${t("contributions.mine.pendingCount", { count: counts?.pending ?? 0 })}` : ""}
          </p>
          {standing.suspended && <p className="form-error">{t("contributions.form.suspended")}</p>}
          {standing.canReview && (
            <a className="btn btn--outline btn--block" href={`${config.webUrl}/contributions/relire`} target="_blank" rel="noreferrer">
              {t("contributions.mine.reviewOnWeb")}
            </a>
          )}
        </section>
      )}

      {items.length === 0 && !loading && !error && (
        <section className="card">
          <p className="muted">{t("contributions.mine.empty")}</p>
          <Link to="/games" className="btn btn--outline btn--block">
            {t("contributions.mine.browse")}
          </Link>
        </section>
      )}

      {items.map((proposal) => (
        <section key={proposal.id} className="card contribution-row">
          <div className="contribution-row__head">
            <span className="card__title">
              {proposal.targetName}
              {proposal.lang ? ` → ${proposal.lang}` : ""}
            </span>
            <span className={`chip contribution-status contribution-status--${proposal.status}`}>
              {t(`contributions.statuses.${proposal.status}`)}
            </span>
          </div>
          <p className="muted">
            {[t(`contributions.kinds.${proposal.kind.replace(".", "_")}`), proposal.game.name, formatDate(proposal.createdAt)].join(" · ")}
            {proposal.status === "published" && proposal.points ? ` · +${proposal.points}` : ""}
          </p>
          <ul className="contribution-row__changes">
            {Object.entries(proposal.changes)
              .slice(0, 4)
              .map(([path, change]) => (
                <li key={path}>
                  <strong>
                    {t(`contributions.fields.${path.replace(/^attributes\./, "")}`, {
                      defaultValue: path.replace(/^attributes\./, ""),
                    })}
                  </strong>{" "}
                  {change.before !== null ? `${formatValue(change.before)} → ` : ""}
                  {formatValue(change.after)}
                </li>
              ))}
          </ul>
          {proposal.status === "pending" && proposal.score.for + proposal.score.against > 0 && (
            <p className="muted">
              {t("contributions.mine.score", { for: proposal.score.for, against: proposal.score.against })}
            </p>
          )}
          {proposal.decision?.message && (
            <p className={proposal.status === "changesRequested" ? "form-error" : "muted"}>
              « {proposal.decision.message} »
            </p>
          )}
          {proposal.status === "changesRequested" && (
            <p className="muted">{t("contributions.mine.fixOnWeb")}</p>
          )}
          {withdrawError?.id === proposal.id && <p className="form-error">{withdrawError.message}</p>}
          {OPEN.includes(proposal.status) &&
            (confirming === proposal.id ? (
              <>
                <p className="muted">{t("contributions.mine.withdrawConfirm")}</p>
                <button
                  type="button"
                  className="btn btn--grad btn--block"
                  disabled={withdrawing === proposal.id}
                  onClick={() => void withdraw(proposal)}
                >
                  {t("contributions.mine.withdraw")}
                </button>
                <button type="button" className="btn btn--outline btn--block" onClick={() => setConfirming(null)}>
                  {t("contributions.form.cancel")}
                </button>
              </>
            ) : (
              <button type="button" className="btn btn--outline btn--block" onClick={() => setConfirming(proposal.id)}>
                {t("contributions.mine.withdraw")}
              </button>
            ))}
        </section>
      ))}

      <StatusView loading={loading} error={error} onRetry={() => void load(items.length > 0 ? next : null)} />
      {next && <div ref={sentinel} style={{ height: 1 }} />}
    </div>
  );
}
