import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  AchievementBoard as Board,
  AchievementBoardEntry as BoardEntry,
  AchievementFamily,
  AchievementRank,
} from "../../api/types";
import { currentLocale } from "../../i18n";
import { CheckIcon, CrossIcon, LockIcon } from "../icons";
import { Medal } from "./Medal";

/**
 * Le tableau des succès, comme sur le site : la Renommée, les médailles par
 * rang, ce qui est à portée de main, puis toutes les médailles par famille.
 * La fiche d'un succès s'ouvre au toucher, en feuille.
 *
 * `owner` (le joueur sur son propre profil) voit tout le catalogue, ses succès
 * secrets et sa progression, et choisit sa vitrine ; `visitor` ne voit que ce
 * qui est gagné — c'est le serveur qui fait ce tri, pas cet écran.
 */

const RANKS: AchievementRank[] = ["bronze", "silver", "gold", "legendary"];
const FAMILIES: AchievementFamily[] = [
  "collection",
  "decks",
  "play",
  "events",
  "community",
  "hobby",
  "contribution",
  "joutes",
  "season",
];

type Filter = "all" | "won" | "toWin";

export function useAchievementFormat() {
  const { t, i18n } = useTranslation();
  const locale = currentLocale();
  return useMemo(() => {
    const number = new Intl.NumberFormat(locale);
    const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
    const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" });
    return {
      number: (value: number) => number.format(value),
      date: (iso: string) => {
        const value = new Date(iso);
        return Number.isNaN(value.getTime()) ? "" : date.format(value);
      },
      dayMonth: (month: number, day: number) =>
        dayMonth.format(new Date(Date.UTC(2001, month - 1, day))),
      percent: (share: number) =>
        new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: share > 0 && share < 0.01 ? 1 : 0,
        }).format(share),
      // Pas d'unité devant un seuil de 1 : « 1 decks » ne s'écrit dans aucune langue.
      unit: (entry: BoardEntry, target?: number) => {
        if (target !== undefined && target <= 1) return "";
        const key = `achievementBoard.units.${(entry.metric ?? "").replace(/\./g, "_")}`;
        return entry.metric && i18n.exists(key) ? t(key) : entry.unit ?? "";
      },
    };
  }, [locale, t, i18n]);
}

export function AchievementBoard({
  board,
  viewer,
  showcase,
}: {
  board: Board;
  viewer: "owner" | "visitor";
  /** Le choix de la vitrine, pour le joueur lui-même. */
  showcase?: { chosen: string[]; save: (ids: string[]) => Promise<void> };
}) {
  const { t } = useTranslation();
  const format = useAchievementFormat();
  const [filter, setFilter] = useState<Filter>("all");
  const [family, setFamily] = useState<AchievementFamily | "all">("all");
  const [open, setOpen] = useState<BoardEntry | null>(null);
  const [choosing, setChoosing] = useState(false);

  const families = FAMILIES.filter((key) => board.entries.some((entry) => entry.family === key));
  const shown = board.entries.filter(
    (entry) =>
      (family === "all" || entry.family === family) &&
      (filter === "all" || (filter === "won" ? entry.topRank !== null : entry.topRank === null)),
  );
  const groups = families
    .map((key) => ({ key, entries: shown.filter((entry) => entry.family === key) }))
    .filter((group) => group.entries.length > 0);

  return (
    <div className="ach-board">
      <section className="card ach-renown">
        <div>
          <span className="ach-eyebrow">{t("achievementBoard.renown")}</span>
          <span className="ach-renown__value">{format.number(board.renown)}</span>
          <p className="ach-renown__hint">{t("achievementBoard.renownHint")}</p>
        </div>
        <ul className="ach-ranks">
          {[...RANKS].reverse().map((rank) => (
            <li key={rank}>
              <Medal rank={rank} color="#3c4656" emblem="star" size={28} />
              <span>
                <b>{format.number(board.rankCounts[rank] ?? 0)}</b>
                <small>{t(`achievementBoard.rankWords.${rank}`)}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {viewer === "owner" && board.nearby.length > 0 && (
        <section className="ach-section">
          <h3 className="ach-heading">{t("achievementBoard.nearby")}</h3>
          {board.nearby.map((entry) =>
            entry.progress ? (
              <button
                key={entry.id}
                type="button"
                className="card ach-nearby"
                onClick={() => setOpen(entry)}
              >
                <Medal
                  rank={entry.progress.rank}
                  color={entry.color}
                  emblem={entry.emblem}
                  iconImage={entry.iconImage}
                  icon={entry.icon}
                  size={42}
                />
                <span className="ach-nearby__body">
                  <span className="ach-nearby__title">
                    {t("achievementBoard.nextRank", {
                      name: entry.name,
                      rank:
                        entry.progress.scopeLabel ??
                        t(`achievementBoard.rankWords.${entry.progress.rank}`),
                    })}
                  </span>
                  <ProgressBar value={entry.progress.value ?? 0} target={entry.progress.target} />
                  <span className="ach-nearby__meta">
                    <span>
                      {t("achievementBoard.progress", {
                        value: format.number(entry.progress.value ?? 0),
                        target: format.number(entry.progress.target),
                        unit: format.unit(entry, entry.progress.target),
                      })}
                    </span>
                    <span className={`ach-rank-text--${entry.progress.rank}`}>
                      {t("achievementBoard.points", { points: entry.progress.points })}
                    </span>
                  </span>
                </span>
              </button>
            ) : null,
          )}
        </section>
      )}

      <section className="ach-section">
        <div className="ach-section__head">
          <h3 className="ach-heading">
            {t("achievementBoard.medals")}
            <span className="ach-heading__count">
              {t("achievementBoard.medalsCount", { unlocked: board.unlocked, total: board.total })}
            </span>
          </h3>
          {showcase && (
            <button type="button" className="btn btn--outline btn--sm" onClick={() => setChoosing(true)}>
              {t("achievementBoard.showcase.choose")}
            </button>
          )}
        </div>

        {viewer === "owner" && (
          <div className="chip-row">
            {(["all", "won", "toWin"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                className={`chip-filter${filter === key ? " chip-filter--active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {t(
                  key === "all"
                    ? "achievementBoard.filterAll"
                    : key === "won"
                      ? "achievementBoard.filterWon"
                      : "achievementBoard.filterToWin",
                )}
              </button>
            ))}
          </div>
        )}
        {families.length > 1 && (
          <div className="chip-row">
            <button
              type="button"
              aria-pressed={family === "all"}
              className={`chip-filter${family === "all" ? " chip-filter--active" : ""}`}
              onClick={() => setFamily("all")}
            >
              {t("achievementBoard.allFamilies")}
            </button>
            {families.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={family === key}
                className={`chip-filter${family === key ? " chip-filter--active" : ""}`}
                onClick={() => setFamily(key)}
              >
                {t(`achievementBoard.families.${key}`)}
              </button>
            ))}
          </div>
        )}

        {board.entries.length === 0 ? (
          <p className="muted">{t("achievementBoard.empty")}</p>
        ) : groups.length === 0 ? (
          <p className="muted">{t("achievementBoard.emptyFilter")}</p>
        ) : (
          groups.map((group) => (
            <div key={group.key} className="ach-family">
              <h4 className="ach-eyebrow">{t(`achievementBoard.families.${group.key}`)}</h4>
              <ul className="ach-grid">
                {group.entries.map((entry) => (
                  <li key={entry.id}>
                    <MedalCard entry={entry} onOpen={() => setOpen(entry)} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      {open && <AchievementSheet entry={open} onClose={() => setOpen(null)} />}
      {showcase && choosing && (
        <ShowcaseChooser
          onClose={() => setChoosing(false)}
          entries={board.entries.filter((entry) => entry.topRank !== null && !entry.secret)}
          chosen={showcase.chosen}
          save={showcase.save}
        />
      )}
    </div>
  );
}

/** Les trois médailles de la vitrine, en tête de profil. */
export function AchievementShowcase({
  entries,
  onOpen,
}: {
  entries: BoardEntry[];
  onOpen: (entry: BoardEntry) => void;
}) {
  const { t } = useTranslation();
  const format = useAchievementFormat();
  return (
    <ul className="ach-showcase">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" className="card ach-showcase__item" onClick={() => onOpen(entry)}>
            <Medal
              rank={entry.topRank}
              color={entry.color}
              emblem={entry.emblem}
              iconImage={entry.iconImage}
              icon={entry.icon}
              size={54}
            />
            <span className="ach-card__name">{entry.name}</span>
            <span className={`ach-card__caption ach-rank-text--${entry.topRank ?? "none"}`}>
              {entry.topRank ? t(`achievementBoard.ranks.${entry.topRank}`) : ""}
              {entry.rarity !== null ? ` · ${format.percent(entry.rarity)}` : ""}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ProgressBar({ value, target }: { value: number; target: number }) {
  const percent = target > 0 ? Math.max(0, Math.min(100, Math.round((value / target) * 100))) : 0;
  return (
    <span
      className="ach-progress"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${percent}%` }} />
    </span>
  );
}

/** La ligne sous le nom d'une médaille : rang et rareté, progression, ou saison. */
function useCaption(entry: BoardEntry): string {
  const { t } = useTranslation();
  const format = useAchievementFormat();
  if (entry.secret) return t("achievementBoard.secretHint");
  if (entry.topRank) {
    const rank = t(`achievementBoard.ranks.${entry.topRank}`);
    const rarity = entry.rarity !== null ? ` · ${format.percent(entry.rarity)}` : "";
    if (entry.season && entry.scopes[0]) {
      return `${t("achievementBoard.seasonYear", { year: entry.scopes[0].label })}${rarity}`;
    }
    return `${rank}${rarity}`;
  }
  if (entry.retired) return t("achievementBoard.retired");
  const progress = entry.progress;
  const parts: string[] = [];
  if (progress) {
    parts.push(
      progress.value !== undefined
        ? t("achievementBoard.progress", {
            value: format.number(progress.value),
            target: format.number(progress.target),
            unit: format.unit(entry, progress.target),
          })
        : t("achievementBoard.goal", {
            target: format.number(progress.target),
            unit: format.unit(entry, progress.target),
          }),
    );
  }
  if (entry.season?.endsAt) {
    parts.push(t("achievementBoard.until", { date: format.date(entry.season.endsAt) }));
  }
  if (parts.length === 0) return t(`achievementBoard.ranks.${entry.tiers[0]?.rank ?? "bronze"}`);
  return parts.join(" · ");
}

function MedalCard({ entry, onOpen }: { entry: BoardEntry; onOpen: () => void }) {
  const { t } = useTranslation();
  const caption = useCaption(entry);
  const locked = entry.topRank === null;
  const repeat = entry.scopes.length;

  return (
    <button
      type="button"
      className={`card ach-card${locked ? " ach-card--locked" : ""}`}
      onClick={onOpen}
      disabled={entry.secret}
    >
      {repeat > 1 && (
        <span className="ach-card__times">{t("achievementBoard.times", { count: repeat })}</span>
      )}
      <Medal
        rank={entry.topRank}
        color={entry.color}
        emblem={entry.emblem}
        iconImage={entry.iconImage}
        icon={entry.icon}
        secret={entry.secret}
        size={52}
      />
      <span className="ach-card__name">{entry.secret ? t("achievementBoard.secret") : entry.name}</span>
      <span className={`ach-card__caption ach-rank-text--${entry.topRank ?? "none"}`}>{caption}</span>
      {entry.progress && entry.progress.value !== undefined && (
        <ProgressBar value={entry.progress.value} target={entry.progress.target} />
      )}
    </button>
  );
}

/** La fiche d'un succès : ses rangs, sa progression, là où il a été gagné. */
export function AchievementSheet({ entry, onClose }: { entry: BoardEntry; onClose: () => void }) {
  const { t } = useTranslation();
  const format = useAchievementFormat();

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={entry.name}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet__handle" />
        <button type="button" className="sheet__close" aria-label={t("achievementBoard.close")} onClick={onClose}>
          <CrossIcon size={18} />
        </button>
        <div className="sheet__body ach-sheet">
          <div className="ach-sheet__head">
            <Medal
              rank={entry.topRank}
              color={entry.color}
              emblem={entry.emblem}
              iconImage={entry.iconImage}
              icon={entry.icon}
              size={68}
            />
            <div>
              <span className="ach-eyebrow">
                {t(`achievementBoard.families.${entry.family}`)}
                {entry.topRank && ` · ${t(`achievementBoard.ranks.${entry.topRank}`)}`}
              </span>
              <h2 className="ach-sheet__title">{entry.name}</h2>
              <p className="ach-sheet__description">{entry.description}</p>
            </div>
          </div>

          {entry.season && (
            <p className="muted ach-small">
              {t("achievementBoard.seasonEvery", {
                from: format.dayMonth(entry.season.month, entry.season.fromDay),
                to: format.dayMonth(entry.season.month, entry.season.toDay),
              })}
              {entry.season.endsAt &&
                ` · ${t("achievementBoard.until", { date: format.date(entry.season.endsAt) })}`}
            </p>
          )}
          {entry.retired && <p className="muted ach-small">{t("achievementBoard.retired")}</p>}

          <h4 className="ach-eyebrow">{t("achievementBoard.tiers")}</h4>
          <ul className="ach-tiers">
            {entry.tiers.map((tier) => (
              <li key={tier.rank} className={tier.won ? "" : "ach-tiers__todo"}>
                <Medal
                  rank={tier.won ? tier.rank : null}
                  color={entry.color}
                  emblem={entry.emblem}
                  iconImage={entry.iconImage}
                  icon={entry.icon}
                  size={28}
                />
                <span className="ach-tiers__body">
                  <span className="ach-tiers__title">
                    {tier.threshold !== undefined && !entry.repeatable
                      ? t("achievementBoard.tierLine", {
                          rank: t(`achievementBoard.ranks.${tier.rank}`),
                          threshold: format.number(tier.threshold),
                          unit: format.unit(entry, tier.threshold),
                        })
                      : t(`achievementBoard.ranks.${tier.rank}`)}
                  </span>
                  <span className="ach-small muted">
                    {tier.won
                      ? tier.unlockedAt
                        ? t("achievementBoard.wonOn", { date: format.date(tier.unlockedAt) })
                        : t("achievementBoard.filterWon")
                      : t("achievementBoard.toWin")}
                    {tier.rarity !== null &&
                      ` · ${t("achievementBoard.rarity", { percent: format.percent(tier.rarity) })}`}
                  </span>
                </span>
                <span className={`ach-tiers__points ach-rank-text--${tier.rank}`}>
                  {t("achievementBoard.points", { points: tier.points })}
                </span>
                {tier.won ? <CheckIcon size={16} className="ach-tiers__won" /> : <LockIcon size={16} className="muted" />}
              </li>
            ))}
          </ul>
          {entry.mode === "manual" && <p className="muted ach-small">{t("achievementBoard.manual")}</p>}

          {entry.progress && (
            <div className="ach-sheet__progress">
              <ProgressBar value={entry.progress.value ?? 0} target={entry.progress.target} />
              <span className="muted ach-small">
                {entry.progress.scopeLabel && `${entry.progress.scopeLabel} · `}
                {entry.progress.value !== undefined
                  ? t("achievementBoard.progress", {
                      value: format.number(entry.progress.value),
                      target: format.number(entry.progress.target),
                      unit: format.unit(entry, entry.progress.target),
                    })
                  : t("achievementBoard.goal", {
                      target: format.number(entry.progress.target),
                      unit: format.unit(entry, entry.progress.target),
                    })}
              </span>
            </div>
          )}

          {entry.scopes.length > 0 && (
            <>
              <h4 className="ach-eyebrow">{t("achievementBoard.scopes")}</h4>
              <ul className="ach-scopes">
                {entry.scopes.map((scope) => (
                  <li key={scope.scope}>
                    <span>{scope.label}</span>
                    <span className="muted">{scope.unlockedAt ? format.date(scope.unlockedAt) : ""}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ShowcaseChooser({
  onClose,
  entries,
  chosen,
  save,
}: {
  onClose: () => void;
  entries: BoardEntry[];
  chosen: string[];
  save: (ids: string[]) => Promise<void>;
}) {
  const { t } = useTranslation();
  // Un succès de la vitrine qui n'est plus proposé (retiré, effacé) ne compte
  // pas : il prendrait une des trois places sans bouton pour la libérer.
  const [picked, setPicked] = useState<string[]>(() =>
    chosen.filter((id) => entries.some((entry) => entry.id === id)),
  );
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : current.length >= 3
          ? current
          : [...current, id],
    );

  const submit = async (ids: string[]) => {
    setPending(true);
    setFailed(false);
    try {
      await save(ids);
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={t("achievementBoard.showcase.title")}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet__handle" />
        <div className="sheet__body ach-sheet">
          <h2 className="ach-sheet__title">{t("achievementBoard.showcase.title")}</h2>
          <p className="muted ach-small">{t("achievementBoard.showcase.hint")}</p>
          {entries.length === 0 ? (
            <p className="muted">{t("achievementBoard.empty")}</p>
          ) : (
            <ul className="ach-grid ach-grid--chooser">
              {entries.map((entry) => {
                const selected = picked.includes(entry.id);
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      className={`card ach-card${selected ? " ach-card--selected" : ""}`}
                      onClick={() => toggle(entry.id)}
                    >
                      {selected && <span className="ach-card__order">{picked.indexOf(entry.id) + 1}</span>}
                      <Medal
                        rank={entry.topRank}
                        color={entry.color}
                        emblem={entry.emblem}
                        iconImage={entry.iconImage}
                        icon={entry.icon}
                        size={44}
                      />
                      <span className="ach-card__name">{entry.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {failed && <p className="form-error">{t("achievementBoard.showcase.failed")}</p>}
          <div className="ach-sheet__actions">
            <span className="muted ach-small">
              {t("achievementBoard.showcase.count", { count: picked.length })}
            </span>
            <button type="button" className="btn btn--ghost" disabled={pending} onClick={() => void submit([])}>
              {t("achievementBoard.showcase.rarest")}
            </button>
            <button type="button" className="btn btn--grad" disabled={pending} onClick={() => void submit(picked)}>
              {t("achievementBoard.showcase.save")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
