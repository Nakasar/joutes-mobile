import { useRef, useState, type ChangeEvent } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  compareDeckCheck,
  DECK_CHECK_IGNORE,
  getDeckCheckAccess,
  readDeckCheckListPhoto,
  readDeckCheckSpreadPhoto,
  type DeckCheckResult,
  type DeckCheckSeenCard,
} from "../api/deck-check";
import { BackHeader } from "../components/BackHeader";
import { StatusView } from "../components/StatusView";
import {
  AlertTriangleIcon,
  CheckIcon,
  CrossIcon,
  ImageIcon,
  LockIcon,
  PlusIcon,
} from "../components/icons";
import { useApi } from "../hooks/useApi";
import { shrinkPhoto } from "../lib/photo";

/** Une photo des cartes étalées et ce que le site y a lu. */
type Photo = {
  id: number;
  preview: string;
  status: "reading" | "done" | "error";
  cards: Omit<DeckCheckSeenCard, "photo">[];
  total?: number;
};

/**
 * Deck check par photo, comme sur le site : la liste déclarée, une ou
 * plusieurs photos des cartes étalées (titres visibles), puis la comparaison.
 * L'arbitre corrige une lecture douteuse et la comparaison se refait. Les
 * photos partent au site le temps de leur lecture et n'y sont pas gardées.
 *
 * L'analyse tourne sur le serveur ; le mode « sur l'appareil » viendra après
 * un banc d'essai. L'enregistrement sur la fiche d'un joueur de tournoi reste
 * sur le site, qui seul a la gestion des joueurs.
 */
export function DeckCheckScreen() {
  const { t } = useTranslation();
  const { gameSlug = "" } = useParams();
  const access = useApi(() => getDeckCheckAccess(gameSlug), [gameSlug]);

  const [listText, setListText] = useState("");
  const [listReading, setListReading] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [seen, setSeen] = useState<DeckCheckSeenCard[]>([]);
  const [result, setResult] = useState<DeckCheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(1);
  const listInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const maxPhotos = access.data?.maxPhotos ?? 8;
  const reading = photos.some((p) => p.status === "reading");
  const readCount = photos.reduce((sum, p) => sum + (p.status === "done" ? p.cards.length : 0), 0);

  const message = (err: unknown, fallback: string) =>
    err instanceof Error && err.message ? err.message : fallback;

  async function onListPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setError(null);
    setListReading(true);
    try {
      const { text } = await readDeckCheckListPhoto(gameSlug, await shrinkPhoto(file));
      setListText(text);
    } catch (err) {
      setError(message(err, t("deckCheck.errors.listPhoto")));
    } finally {
      setListReading(false);
    }
  }

  async function onSpreadPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = "";
    setError(null);
    const room = Math.max(0, maxPhotos - photos.length);
    // Une photo après l'autre : chacune est une lecture facturée, et l'arbitre
    // voit les résultats arriver dans l'ordre où il les a prises.
    for (const file of files.slice(0, room)) {
      const id = nextId.current++;
      let image: string;
      try {
        image = await shrinkPhoto(file);
      } catch {
        setError(t("deckCheck.errors.spreadPhoto"));
        continue;
      }
      setPhotos((current) => [...current, { id, preview: image, status: "reading", cards: [] }]);
      try {
        const reading = await readDeckCheckSpreadPhoto(gameSlug, image);
        setPhotos((current) =>
          current.map((p) =>
            p.id === id ? { ...p, status: "done", cards: reading.cards, total: reading.total } : p,
          ),
        );
      } catch (err) {
        setError(message(err, t("deckCheck.errors.spreadPhoto")));
        setPhotos((current) => current.map((p) => (p.id === id ? { ...p, status: "error" } : p)));
      }
    }
  }

  async function compare(cards: DeckCheckSeenCard[]) {
    setBusy(true);
    setError(null);
    try {
      setResult(await compareDeckCheck(gameSlug, listText, cards));
      setSeen(cards);
    } catch (err) {
      setError(message(err, t("deckCheck.errors.compare")));
    } finally {
      setBusy(false);
    }
  }

  function startComparison() {
    // Chaque carte garde le numéro de sa photo, dans l'ordre où elles ont été prises.
    const cards = photos
      .filter((p) => p.status === "done")
      .flatMap((p, i) => p.cards.map((card) => ({ ...card, photo: i + 1 })));
    void compare(cards);
  }

  function correct(index: number, key: string) {
    void compare(seen.map((card, i) => (i === index ? { ...card, forcedKey: key || null } : card)));
  }

  function restart() {
    setResult(null);
    setSeen([]);
    setPhotos([]);
    setListText("");
    setError(null);
  }

  if (access.loading && !access.data) {
    return (
      <div className="screen">
        <BackHeader title={t("deckCheck.title")} />
        <StatusView loading />
      </div>
    );
  }

  if (!access.data?.allowed) {
    return (
      <div className="screen">
        <BackHeader title={t("deckCheck.title")} />
        <div className="card deck-check__locked">
          <LockIcon size={20} />
          <p>{access.data?.supported === false ? t("deckCheck.unsupported") : t("deckCheck.adminOnly")}</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="screen">
        <BackHeader title={t("deckCheck.title")} />
        <DeckCheckResultView
          result={result}
          seen={seen}
          busy={busy}
          onCorrect={correct}
          onEdit={() => setResult(null)}
          onRestart={restart}
        />
        {error && <p className="form-error">{error}</p>}
      </div>
    );
  }

  return (
    <div className="screen">
      <BackHeader title={t("deckCheck.title")} />
      <p className="screen-subtitle" style={{ marginBottom: 14 }}>
        {t("deckCheck.intro")}
      </p>

      <section className="card">
        <h2 className="card__title">{t("deckCheck.listTitle")}</h2>
        <textarea
          className="deck-input"
          placeholder={t("deckCheck.listPlaceholder")}
          value={listText}
          onChange={(e) => setListText(e.currentTarget.value)}
          rows={7}
        />
        <button
          className="btn btn--outline btn--block"
          style={{ marginTop: 10 }}
          disabled={listReading}
          onClick={() => listInput.current?.click()}
        >
          <ImageIcon size={17} />
          {listReading ? t("deckCheck.listReading") : t("deckCheck.listPhoto")}
        </button>
        <input ref={listInput} type="file" accept="image/*" hidden onChange={(e) => void onListPhoto(e)} />
      </section>

      <section className="card">
        <h2 className="card__title">{t("deckCheck.spreadTitle")}</h2>
        <p className="deck-check__hint">{t("deckCheck.spreadHint", { count: maxPhotos })}</p>
        {photos.length > 0 && (
          <div className="deck-check__photos">
            {photos.map((photo, i) => (
              <div key={photo.id} className="deck-check__photo">
                <img src={photo.preview} alt={t("deckCheck.photoAlt", { number: i + 1 })} />
                <span className={`deck-check__photo-status deck-check__photo-status--${photo.status}`}>
                  {photo.status === "reading"
                    ? t("deckCheck.photoReading")
                    : photo.status === "error"
                      ? t("deckCheck.photoError")
                      : t("deckCheck.photoRead", { count: photo.cards.length })}
                </span>
                {photo.status === "done" && photo.total !== undefined && photo.total !== photo.cards.length && (
                  <span className="deck-check__photo-warn">
                    <AlertTriangleIcon size={13} />
                    {t("deckCheck.photoCounted", { count: photo.total })}
                  </span>
                )}
                <button
                  className="deck-check__photo-remove"
                  aria-label={t("deckCheck.photoRemove")}
                  disabled={photo.status === "reading"}
                  onClick={() => setPhotos((current) => current.filter((p) => p.id !== photo.id))}
                >
                  <CrossIcon size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <button
          className="btn btn--outline btn--block"
          style={{ marginTop: 10 }}
          disabled={reading || photos.length >= maxPhotos}
          onClick={() => photoInput.current?.click()}
        >
          <PlusIcon size={17} />
          {reading ? t("deckCheck.photoReading") : t("deckCheck.addPhoto")}
        </button>
        <input
          ref={photoInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => void onSpreadPhotos(e)}
        />
      </section>

      <section className="card" role="radiogroup" aria-label={t("deckCheck.modeTitle")}>
        <h2 className="card__title">{t("deckCheck.modeTitle")}</h2>
        <label className="deck-check__mode-option">
          <input type="radio" name="mode" checked readOnly />
          <span>
            <strong>{t("deckCheck.modeServer")}</strong>
            <small>{t("deckCheck.modeServerHint")}</small>
          </span>
        </label>
        <label className="deck-check__mode-option deck-check__mode-option--off">
          <input type="radio" name="mode" disabled />
          <span>
            <strong>{t("deckCheck.modeDevice")}</strong>
            <small>{t("deckCheck.modeDeviceHint")}</small>
          </span>
        </label>
      </section>

      {error && <p className="form-error">{error}</p>}

      <button
        className="btn btn--grad btn--block"
        disabled={busy || reading || listReading || !listText.trim() || readCount === 0}
        onClick={startComparison}
      >
        {busy ? t("deckCheck.comparing") : t("deckCheck.compare", { count: readCount })}
      </button>
    </div>
  );
}

function DeckCheckResultView({
  result,
  seen,
  busy,
  onCorrect,
  onEdit,
  onRestart,
}: {
  result: DeckCheckResult;
  seen: DeckCheckSeenCard[];
  busy: boolean;
  onCorrect: (index: number, key: string) => void;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const { t } = useTranslation();
  const listed = result.rows.filter((row) => row.listed > 0);
  const gaps = result.rows.filter((row) => row.status !== "ok");
  const okCount = listed.filter((row) => row.status === "ok").reduce((sum, row) => sum + row.listed, 0);

  return (
    <div className={busy ? "deck-check--busy" : undefined}>
      <div className={`deck-check__verdict deck-check__verdict--${result.conform ? "ok" : "bad"}`}>
        {result.conform ? <CheckIcon size={20} /> : <AlertTriangleIcon size={20} />}
        <div>
          <strong>{result.conform ? t("deckCheck.conform") : t("deckCheck.notConform")}</strong>
          <p>{t("deckCheck.verdictLine", { count: okCount, listed: result.listedTotal, seen: result.seenTotal })}</p>
        </div>
      </div>

      <div className="deck-check__stats">
        <Stat label={t("deckCheck.statMissing")} value={result.missing} bad={result.missing > 0} />
        <Stat label={t("deckCheck.statExtra")} value={result.extra} bad={result.extra > 0} />
        <Stat label={t("deckCheck.statDoubts")} value={result.doubts.length} bad={result.doubts.length > 0} />
      </div>

      {result.doubts.length > 0 && (
        <section className="card">
          <h2 className="card__title">{t("deckCheck.doubtsTitle")}</h2>
          <p className="deck-check__hint">{t("deckCheck.doubtsHint")}</p>
          {result.doubts.map((doubt) => (
            <div key={doubt.index} className="deck-check__doubt">
              <p>
                <span className="deck-check__read">« {doubt.read || "…"} »</span>
                <span className="deck-check__where">
                  {t("deckCheck.where", { photo: doubt.photo, column: doubt.column ?? "?" })}
                </span>
              </p>
              <CardPicker
                value=""
                suggested={doubt.candidates}
                listed={listed}
                disabled={busy}
                onChange={(key) => onCorrect(doubt.index, key)}
              />
            </div>
          ))}
        </section>
      )}

      {gaps.length > 0 && (
        <section className="card">
          <h2 className="card__title">{t("deckCheck.gapsTitle")}</h2>
          <ul className="deck-check__rows">
            {gaps.map((row) => (
              <li key={row.key} className="deck-check__row">
                <span className="deck-check__row-name">{row.name}</span>
                <span className={`chip ${row.status === "missing" ? "chip--danger" : "chip--warning"}`}>
                  {row.status === "missing"
                    ? t("deckCheck.missing", { count: row.listed - row.seen })
                    : t("deckCheck.extra", { count: row.seen - row.listed })}
                </span>
                <span className="deck-check__row-count">
                  {t("deckCheck.listedSeen", { listed: row.listed, seen: row.seen })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.renamed.length > 0 && (
        <section className="card">
          <h2 className="card__title">{t("deckCheck.renamedTitle")}</h2>
          <ul className="deck-check__rows">
            {result.renamed.map((item) => (
              <li key={`${item.read}|${item.name}`} className="deck-check__row">
                <span className="deck-check__read">{item.read}</span>
                <span className="deck-check__row-count">= {item.name}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.unknownListNames.length > 0 && (
        <p className="deck-check__warning">
          <AlertTriangleIcon size={15} />
          {t("deckCheck.unknownNames", { names: result.unknownListNames.join(", ") })}
        </p>
      )}

      <details className="card deck-check__reads">
        <summary className="card__title">{t("deckCheck.readsTitle", { count: seen.length })}</summary>
        {seen.map((card, index) => (
          <div key={index} className="deck-check__doubt">
            <p>
              <span className="deck-check__read">
                {card.subtitle ? `${card.title}, ${card.subtitle}` : card.title || "…"}
              </span>
              <span className="deck-check__where">
                {t("deckCheck.where", { photo: card.photo, column: card.column ?? "?" })}
              </span>
            </p>
            <CardPicker
              value={card.forcedKey ?? ""}
              suggested={[]}
              listed={listed}
              disabled={busy}
              automatic
              onChange={(key) => onCorrect(index, key)}
            />
          </div>
        ))}
      </details>

      <p className="deck-check__hint">{t("deckCheck.saveOnWeb")}</p>

      <div className="deck-check__actions">
        <button className="btn btn--outline" onClick={onEdit} disabled={busy}>
          {t("deckCheck.edit")}
        </button>
        <button className="btn btn--ghost" onClick={onRestart} disabled={busy}>
          {t("deckCheck.restart")}
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, bad }: { label: string; value: number; bad: boolean }) {
  return (
    <div className={`deck-check__stat${bad ? " deck-check__stat--bad" : ""}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

/** Choisir la carte qu'une lecture désigne : suggestions d'abord, puis toute la liste. */
function CardPicker({
  value,
  suggested,
  listed,
  disabled,
  automatic = false,
  onChange,
}: {
  value: string;
  suggested: { key: string; name: string }[];
  listed: { key: string; name: string }[];
  disabled: boolean;
  automatic?: boolean;
  onChange: (key: string) => void;
}) {
  const { t } = useTranslation();
  const suggestedKeys = new Set(suggested.map((c) => c.key));
  const others = listed.filter((c) => !suggestedKeys.has(c.key));
  return (
    <select
      className="deck-check__picker"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.currentTarget.value)}
    >
      <option value="">{automatic ? t("deckCheck.pickAutomatic") : t("deckCheck.pickPrompt")}</option>
      {suggested.length > 0 && (
        <optgroup label={t("deckCheck.pickSuggested")}>
          {suggested.map((c) => (
            <option key={c.key} value={c.key}>
              {c.name}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label={t("deckCheck.pickList")}>
        {others.map((c) => (
          <option key={c.key} value={c.key}>
            {c.name}
          </option>
        ))}
      </optgroup>
      <option value={DECK_CHECK_IGNORE}>{t("deckCheck.pickIgnore")}</option>
    </select>
  );
}
