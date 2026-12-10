import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { lend, searchBorrowers } from "../api/loans";
import type { LoanBorrower, LoanItemType } from "../api/types";
import { colorFor, initialOf, tintStyle } from "../lib/game-visuals";
import { CheckIcon } from "./icons";

/** Date du jour au format d'un `input[type=date]` (heure locale). */
function todayForInput(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

/**
 * `isoDate` + `days`, en date locale. Relire en UTC (`toISOString`) ferait
 * reculer d'un jour à l'est d'UTC+12 ; une date vide ou invalide rend "".
 */
function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Durées proposées en un geste pour le retour prévu. */
const DURATIONS = [
  { key: "twoWeeks", days: 14 },
  { key: "oneMonth", days: 30 },
  { key: "threeMonths", days: 90 },
] as const;

export function PersonAvatar({ id, name, avatar }: { id: string; name: string; avatar?: string }) {
  return avatar ? (
    <img src={avatar} alt="" className="avatar avatar--xs" loading="lazy" />
  ) : (
    <span className="avatar avatar--xs" style={tintStyle(colorFor(id))}>
      {initialOf(name)}
    </span>
  );
}

/**
 * Prêter un exemplaire : à un ami ou un membre d'un groupe (il le verra dans
 * ses emprunts), ou à quelqu'un sans compte Joutes, par son nom. Même fenêtre
 * que sur le site.
 */
export function LendSheet({
  itemType,
  entryId,
  name,
  detail,
  gameSlug,
  playGroupId,
  onClose,
  onLent,
}: {
  itemType: LoanItemType;
  entryId: string;
  name: string;
  /** « Papier · Très bon », « OGN-202 · Foil » */
  detail?: string;
  gameSlug?: string;
  /** Exemplaire d'un groupe : il se prête aux membres du groupe. */
  playGroupId?: string;
  onClose: () => void;
  onLent: () => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"user" | "free">("user");
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<LoanBorrower[] | null>(null);
  const [picked, setPicked] = useState<LoanBorrower | null>(null);
  const [freeName, setFreeName] = useState("");
  const [lentAt, setLentAt] = useState(todayForInput);
  const [dueAt, setDueAt] = useState("");
  const [note, setNote] = useState("");
  const [remind, setRemind] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "user") return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      searchBorrowers(query, playGroupId)
        .then((data) => {
          if (!cancelled) setPeople(data.people);
        })
        .catch(() => {
          if (!cancelled) setPeople([]);
        });
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mode, query, playGroupId]);

  const borrowerLabel = mode === "user" ? picked?.name : freeName.trim();

  function submit() {
    if (!borrowerLabel) return;
    setSaving(true);
    setError(null);
    lend({
      itemType,
      entryId,
      ...(playGroupId ? { playGroupId } : {}),
      ...(gameSlug ? { gameSlug } : {}),
      ...(mode === "user" && picked
        ? { borrowerUserId: picked.id }
        : { borrowerName: freeName.trim() }),
      // Date effacée : le serveur prend le jour même.
      ...(lentAt ? { lentAt } : {}),
      ...(dueAt ? { dueAt, remind } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    })
      .then(() => {
        onLent();
        onClose();
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t("loans.errors.lend"));
      })
      .finally(() => setSaving(false));
  }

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
          <h2 className="form-sheet__title">{t("loans.lendTitle")}</h2>
          <p className="muted">
            {[name, detail].filter(Boolean).join(" · ")}
          </p>

          <div className="segmented">
            {(["user", "free"] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={`segmented__item${mode === key ? " segmented__item--active" : ""}`}
                onClick={() => setMode(key)}
              >
                {t(key === "user" ? "loans.modeUser" : "loans.modeFree")}
              </button>
            ))}
          </div>

          {mode === "user" ? (
            <>
              <label className="field">
                <span className="field__label">{t("loans.toWhom")}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.currentTarget.value)}
                  placeholder={t("loans.searchPlaceholder")}
                />
              </label>
              {people === null ? (
                <p className="muted">{t("common.loading")}</p>
              ) : people.length === 0 ? (
                <p className="muted">{t("loans.noPeople")}</p>
              ) : (
                people.map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    className={`toggle-row${picked?.id === person.id ? " toggle-row--active" : ""}`}
                    aria-pressed={picked?.id === person.id}
                    onClick={() => setPicked(person)}
                  >
                    <PersonAvatar id={person.id} name={person.name} avatar={person.avatar} />
                    <span className="toggle-row__label">
                      {person.name}
                      <span className="muted">
                        {" · "}
                        {person.relation === "friend"
                          ? t("loans.friend")
                          : person.groups.join(", ")}
                      </span>
                    </span>
                    {picked?.id === person.id && <CheckIcon size={14} />}
                  </button>
                ))
              )}
            </>
          ) : (
            <label className="field">
              <span className="field__label">{t("loans.freeName")}</span>
              <input
                type="text"
                value={freeName}
                maxLength={100}
                onChange={(e) => setFreeName(e.currentTarget.value)}
                placeholder={t("loans.freeNamePlaceholder")}
              />
              <span className="muted product-form__hint">{t("loans.freeNameHint")}</span>
            </label>
          )}

          <div className="card-filters__row">
            <label className="field" style={{ flex: 1, minWidth: 0 }}>
              <span className="field__label">{t("loans.lentAt")}</span>
              <input
                type="date"
                value={lentAt}
                max={todayForInput()}
                onChange={(e) => setLentAt(e.currentTarget.value)}
              />
            </label>
            <label className="field" style={{ flex: 1, minWidth: 0 }}>
              <span className="field__label">{t("loans.dueAt")}</span>
              <input
                type="date"
                value={dueAt}
                min={lentAt || undefined}
                onChange={(e) => setDueAt(e.currentTarget.value)}
              />
            </label>
          </div>
          <div className="chip-set">
            {DURATIONS.map(({ key, days }) => (
              <button
                key={key}
                type="button"
                className={`chip-filter${dueAt === addDays(lentAt || todayForInput(), days) ? " chip-filter--active" : ""}`}
                onClick={() => setDueAt(addDays(lentAt || todayForInput(), days))}
              >
                {t(`loans.durations.${key}`)}
              </button>
            ))}
            <button
              type="button"
              className={`chip-filter${dueAt === "" ? " chip-filter--active" : ""}`}
              onClick={() => setDueAt("")}
            >
              {t("loans.durations.none")}
            </button>
          </div>

          <label className="field">
            <span className="field__label">
              {t(mode === "user" ? "loans.noteShared" : "loans.note")}
            </span>
            <input
              type="text"
              value={note}
              maxLength={300}
              onChange={(e) => setNote(e.currentTarget.value)}
            />
          </label>

          {dueAt && (
            <button
              type="button"
              className={`toggle-row${remind ? " toggle-row--active" : ""}`}
              aria-pressed={remind}
              onClick={() => setRemind((value) => !value)}
            >
              <span className="toggle-row__box">{remind && <CheckIcon size={14} />}</span>
              <span className="toggle-row__label">
                {t(mode === "user" ? "loans.remindBoth" : "loans.remindMe")}
              </span>
            </button>
          )}

          {error && <p className="form-error">{error}</p>}
          <button
            type="button"
            className="btn btn--grad btn--block"
            disabled={saving || !borrowerLabel}
            onClick={submit}
          >
            {saving
              ? t("common.saving")
              : borrowerLabel
                ? t("loans.lendTo", { name: borrowerLabel })
                : t("loans.lend")}
          </button>
        </div>
      </div>
    </div>
  );
}
