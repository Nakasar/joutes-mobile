import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listDailyArchive, type DailyArchiveItem } from "../api/dailyQuiz";
import { BackHeader } from "../components/BackHeader";
import { CheckIcon, ChevronIcon, CrossIcon, LockIcon, QuizIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { currentLocale } from "../i18n";
import { useAuth } from "../store/auth";

const PAGE_SIZE = 20;

function formatDay(day: string): string {
  // Jour de Paris « AAAA-MM-JJ » : lu à midi pour ne pas glisser d'un jour selon le fuseau.
  return new Date(`${day}T12:00:00`).toLocaleDateString(currentLocale(), {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Les questions déjà posées d'un jeu, plus récentes d'abord, en défilement infini. */
export function DailyQuizArchiveScreen() {
  const { t } = useTranslation();
  const { gameSlug = "" } = useParams();
  const { ready } = useAuth();
  const [items, setItems] = useState<DailyArchiveItem[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);
  const sentinel = useRef<HTMLDivElement | null>(null);

  const load = useCallback(
    async (cursor: string | null) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        const page = await listDailyArchive(gameSlug, cursor, PAGE_SIZE);
        setItems((current) => (cursor ? [...current, ...page.items] : page.items));
        setNext(page.next);
        setTotal(page.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("dailyQuiz.error"));
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [gameSlug, t],
  );

  useEffect(() => {
    if (ready) void load(null);
  }, [ready, load]);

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

  return (
    <div className="screen">
      <BackHeader title={t("dailyQuiz.archives")} />
      {total !== null && <p className="screen-subtitle">{t("dailyQuiz.archivesCount", { count: total })}</p>}

      <StatusView
        loading={loading && items.length === 0}
        error={items.length === 0 ? error : null}
        onRetry={() => void load(null)}
        empty={!loading && total === 0 ? t("dailyQuiz.archivesEmpty") : undefined}
      />

      {items.map((item) => (
        <Link key={item.id} to={`/games/${gameSlug}/daily-quiz/${item.id}`} className="list-row list-row--link">
          <span
            className={`list-row__icon daily-archive__icon${item.mine ? (item.mine.found ? " daily-archive__icon--found" : " daily-archive__icon--missed") : ""}`}
          >
            {item.mine ? item.mine.found ? <CheckIcon size={16} /> : <CrossIcon size={16} /> : item.expertOnly ? <LockIcon size={16} /> : <QuizIcon size={16} />}
          </span>
          <div className="list-row__body">
            <p className="list-row__title">{item.title}</p>
            <p className="list-row__sub">
              {[
                formatDay(item.day),
                t(`dailyQuiz.difficulty.${item.difficulty}`),
                item.successRate !== null ? t("dailyQuiz.successRateShort", { rate: item.successRate }) : null,
                item.expertOnly ? "Joutes Expert" : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className="chevron">
            <ChevronIcon size={18} />
          </span>
        </Link>
      ))}

      {items.length > 0 && error && (
        <button type="button" className="btn btn--outline" onClick={() => void load(next)}>
          {t("common.retry")}
        </button>
      )}
      {items.length > 0 && loading && <p className="muted daily-empty">{t("common.loading")}</p>}
      <div ref={sentinel} />
    </div>
  );
}
