import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  addJournalNote,
  deleteJournalNote,
  getJournal,
  getJournalChoices,
  JOURNAL_KINDS,
  updateJournalNote,
  type JournalChoices,
  type JournalKind,
  type JournalNote,
  type JournalPage,
  type JournalSource,
  type JournalVisibility,
} from "../../api/journal";
import { currentLocale } from "../../i18n";

type Draft = { text: string; kind: JournalKind; visibility: JournalVisibility };
const EMPTY: Draft = { text: "", kind: "note", visibility: "private" };

type JournalState = {
  /** Absent sur l'écran d'une campagne entre amis : seul le journal de la campagne s'ouvre. */
  characterId?: string;
  choices: JournalChoices | null;
  source: JournalSource;
  setSource: (source: JournalSource) => void;
  page: JournalPage | null;
  error: string | null;
  draft: Draft;
  setDraft: (draft: Draft) => void;
  save: (session?: number) => Promise<boolean>;
  saving: boolean;
  /** Rend vrai si la note a été enregistrée. */
  update: (noteId: string, patch: Parameters<typeof updateJournalNote>[1]) => Promise<boolean>;
  remove: (noteId: string) => Promise<void>;
};

const Context = createContext<JournalState | null>(null);

export function useJournal(): JournalState {
  const value = useContext(Context);
  if (!value) throw new Error("useJournal hors de JournalProvider");
  return value;
}

export function useOptionalJournal(): JournalState | null {
  return useContext(Context);
}

const sourceKey = (characterId: string) => `joutes:journal:${characterId}`;
const draftKey = (characterId: string) => `joutes:journal-draft:${characterId}`;

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage refusé : le choix vaut pour cette visite.
  }
}

/** Les journaux qui ont un envoi en cours (verrou synchrone, une entrée par fournisseur). */
const sending = new Set<string>();
function tryLock(key: string): boolean {
  if (sending.has(key)) return false;
  sending.add(key);
  return true;
}

/**
 * Le carnet du personnage et les journaux de campagne, partagés par la fiche,
 * le panneau Notes et l'onglet Journal. Le personnage lié à une campagne ouvre
 * d'office son journal ; le dernier choix est retenu sur cet appareil. Seul le
 * texte du brouillon reste sur le téléphone si le réseau coupe : la note
 * suivante repart toujours privée.
 */
export function JournalProvider({ characterId, campaignId, children }: { characterId?: string; campaignId?: string; children: ReactNode }) {
  const fallback: JournalSource = campaignId ? { type: "campaign", id: campaignId } : { type: "character", id: characterId ?? "" };
  // Ce que l'appareil retient (journal choisi, brouillon) : par personnage, ou par campagne sans personnage.
  const storeKey = characterId ?? `campaign:${campaignId ?? ""}`;
  const [source, setSourceState] = useState<JournalSource>(fallback);
  const [choices, setChoices] = useState<JournalChoices | null>(null);
  // La page est rangée avec le journal qui l'a produite : pendant un changement de
  // journal, on n'affiche pas les notes de l'ancien comme si elles étaient du nouveau.
  const [loaded, setLoaded] = useState<{ source: JournalSource; page: JournalPage } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rawDraft, setDraftState] = useState<Draft>(() => ({ ...EMPTY, text: readJson<{ text?: string }>(draftKey(storeKey))?.text ?? "" }));
  const [saving, setSaving] = useState(false);
  const current = useRef(source);
  const lockKey = useId();
  const page = useMemo(() => (loaded && loaded.source === source ? loaded.page : null), [loaded, source]);
  // Le résumé n'est permis qu'au MJ du journal ouvert : ailleurs, le brouillon redevient une note privée.
  const canRecap = page?.campaign?.isGm ?? false;
  const draft = useMemo<Draft>(
    () => (rawDraft.kind === "recap" && page && !canRecap ? { ...rawDraft, kind: "note", visibility: "private" } : rawDraft),
    [rawDraft, page, canRecap],
  );
  const setPage = useCallback((change: (value: JournalPage) => JournalPage) => {
    setLoaded((value) => (value ? { ...value, page: change(value.page) } : value));
  }, []);

  useEffect(() => {
    if (!characterId) return;
    let cancelled = false;
    getJournalChoices(characterId)
      .then((next) => {
        if (cancelled) return;
        setChoices(next);
        // Le journal retenu n'est repris qu'une fois les choix connus ; s'il n'est plus
        // ouvert (groupe quitté), on reste sur le choix par défaut (campagne liée ou carnet).
        const stored = readJson<JournalSource>(sourceKey(storeKey));
        if (stored && (stored.type === "character" ? stored.id === characterId : stored.type === "campaign" && next.campaigns.some((campaign) => campaign.id === stored.id))) {
          setSourceState((value) => (value.type === stored.type && value.id === stored.id ? value : stored));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [characterId]);

  useEffect(() => {
    current.current = source;
    let cancelled = false;
    getJournal(source)
      .then((next) => {
        if (!cancelled) {
          setLoaded({ source, page: next });
          setError(null);
        }
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message);
      });
    return () => {
      cancelled = true;
    };
  }, [source]);

  const setDraft = useCallback(
    (next: Draft) => {
      setDraftState(next);
      // Seul le texte est gardé : ni l'étiquette ni le partage ne survivent à un redémarrage.
      writeJson(draftKey(storeKey), next.text ? { text: next.text } : null);
    },
    [storeKey],
  );

  const setSource = useCallback(
    (next: JournalSource) => {
      setSourceState(next);
      writeJson(sourceKey(storeKey), next);
      // Chaque journal repart d'une note privée : rien n'est partagé sans le choisir là.
      setDraftState((value) => ({ ...value, visibility: "private", kind: value.kind === "recap" ? "note" : value.kind }));
    },
    [storeKey],
  );

  const save = useCallback(
    async (session?: number) => {
      const text = draft.text.trim();
      // Verrou synchrone : deux appuis rapides sur Garder ne font qu'une note.
      if (!text || !tryLock(lockKey)) return false;
      setSaving(true);
      const target = current.current;
      try {
        const note = await addJournalNote({
          ...(characterId ? { characterId } : {}),
          ...(target.type === "campaign" ? { campaignId: target.id, ...(session ? { session } : {}) } : {}),
          kind: draft.kind,
          text,
          visibility: draft.visibility,
        });
        if (current.current === target) setPage((value) => ({ ...value, notes: [note, ...value.notes] }));
        // La note suivante repart privée ; ce qu'on a tapé pendant l'envoi est gardé.
        setDraftState((value) => {
          const next = value.text.trim() === text ? EMPTY : { ...value, kind: "note" as const, visibility: "private" as const };
          writeJson(draftKey(storeKey), next.text ? { text: next.text } : null);
          return next;
        });
        setError(null);
        return true;
      } catch (reason) {
        setError((reason as Error).message);
        return false;
      } finally {
        sending.delete(lockKey);
        setSaving(false);
      }
    },
    [characterId, storeKey, draft, setPage, lockKey],
  );

  const update = useCallback<JournalState["update"]>(
    async (noteId, patch) => {
      try {
        const note = await updateJournalNote(noteId, patch);
        setPage((value) => {
          const here = current.current;
          const stays = here.type === "campaign" ? note.campaignId === here.id : !note.campaignId;
          return { ...value, notes: stays ? value.notes.map((item) => (item.id === note.id ? note : item)) : value.notes.filter((item) => item.id !== note.id) };
        });
        setError(null);
        return true;
      } catch (reason) {
        setError((reason as Error).message);
        return false;
      }
    },
    [setPage],
  );

  const remove = useCallback(
    async (noteId: string) => {
      try {
        await deleteJournalNote(noteId);
        setPage((value) => ({ ...value, notes: value.notes.filter((item) => item.id !== noteId) }));
      } catch (reason) {
        setError((reason as Error).message);
      }
    },
    [setPage],
  );

  const value = useMemo<JournalState>(
    () => ({ characterId, choices, source, setSource, page, error, draft, setDraft, save, saving, update, remove }),
    [characterId, choices, source, setSource, page, error, draft, setDraft, save, saving, update, remove],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

function when(iso: string): string {
  const date = new Date(iso);
  const locale = currentLocale();
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(locale, { day: "numeric", month: "short" });
}

export function KindTag({ kind, muted }: { kind: JournalKind; muted?: boolean }) {
  const { t } = useTranslation();
  return <span className={`journal-tag journal-tag--${muted ? "muted" : kind}`}>{t(`journal.kinds.${kind}`)}</span>;
}

/** Où l'on écrit et ce qu'on lit : le carnet du personnage ou le journal d'une campagne de mes groupes. */
export function JournalPicker() {
  const { t } = useTranslation();
  const { choices, source, setSource, page, characterId } = useJournal();
  const name = choices?.character?.name || page?.character?.name || "…";
  // Sans personnage (écran d'une campagne), il n'y a qu'un journal : rien à choisir.
  if (!characterId) return null;
  return (
    <label className="journal-picker">
      <span className="sr-only">{t("journal.picker")}</span>
      <select
        value={`${source.type}:${source.id}`}
        onChange={(event) => {
          const [type, id] = event.target.value.split(":");
          setSource({ type: type as "character" | "campaign", id });
        }}
      >
        <optgroup label={t("journal.notebookGroup")}>
          <option value={`character:${characterId}`}>{t("journal.notebookOf", { name })}</option>
        </optgroup>
        {(choices?.campaigns.length ?? 0) > 0 && (
          <optgroup label={t("journal.campaignsGroup")}>
            {choices?.campaigns.map((campaign) => (
              <option key={campaign.id} value={`campaign:${campaign.id}`}>
                {campaign.name}
                {campaign.playGroupName ? ` · ${campaign.playGroupName}` : ""}
                {campaign.linked ? ` (${t("journal.linked")})` : ""}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}

/** La saisie d'une note : Garder la range dans le carnet ou la séance en cours du journal ouvert. */
export function NoteComposer({ session, autoFocus, onSaved }: { session?: number; autoFocus?: boolean; onSaved?: () => void }) {
  const { t } = useTranslation();
  const { draft, setDraft, save, saving, source, page } = useJournal();
  const inCampaign = source.type === "campaign";
  const kinds = JOURNAL_KINDS.filter((kind) => kind !== "recap" || (inCampaign && page?.campaign?.isGm));
  // Le panneau Notes et la feuille de note peuvent être montés à la fois.
  const fieldId = useId();
  return (
    <form
      className="journal-composer"
      onSubmit={(event) => {
        event.preventDefault();
        void save(session).then((done) => done && onSaved?.());
      }}
    >
      <label className="sr-only" htmlFor={fieldId}>
        {t("journal.composer")}
      </label>
      <textarea
        id={fieldId}
        value={draft.text}
        rows={3}
        maxLength={4000}
        autoFocus={autoFocus}
        placeholder={inCampaign ? t("journal.placeholderCampaign") : t("journal.placeholderNotebook")}
        onChange={(event) => setDraft({ ...draft, text: event.target.value })}
      />
      <div className="journal-kinds" role="group" aria-label={t("journal.kind")}>
        {kinds.map((kind) => (
          <button
            key={kind}
            type="button"
            aria-pressed={draft.kind === kind}
            className={`journal-kind${draft.kind === kind ? " journal-kind--on" : ""}`}
            onClick={() => setDraft({ ...draft, kind, ...(kind === "recap" ? { visibility: "table" as const } : {}) })}
          >
            <KindTag kind={kind} muted={draft.kind !== kind} />
          </button>
        ))}
      </div>
      <div className="journal-composer__foot">
        {inCampaign && draft.kind !== "recap" ? (
          <button
            type="button"
            className="btn btn--outline journal-share"
            aria-pressed={draft.visibility === "table"}
            onClick={() => setDraft({ ...draft, visibility: draft.visibility === "table" ? "private" : "table" })}
          >
            {draft.visibility === "table" ? t("journal.forTable") : t("journal.forMe")}
          </button>
        ) : (
          <span className="muted journal-hint">{draft.kind === "recap" ? t("journal.recapShared") : t("journal.notebookPrivate")}</span>
        )}
        <button type="submit" className="btn btn--grad" disabled={!draft.text.trim() || saving}>
          {t("journal.keep")}
        </button>
      </div>
    </form>
  );
}

/** Une note : son auteur la partage, la range dans un journal, la reprend ou l'efface. */
export function NoteCard({ note, label }: { note: JournalNote; label?: string }) {
  const { t } = useTranslation();
  const { page, choices, update, remove } = useJournal();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note.text);
  const [moving, setMoving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const mine = !page?.viewerId || note.authorId === page.viewerId;
  const shared = note.visibility === "table";
  const who = mine && note.campaignId ? t("journal.me") : note.characterName || note.authorName || "";
  return (
    <article className={label ? "journal-note journal-recap" : "journal-note"}>
      <div className="journal-note__meta">
        <KindTag kind={note.kind} />
        <span>{label ?? when(note.createdAt)}</span>
        {who && <span>· {who}</span>}
        <span className="journal-note__spacer" />
        {note.campaignId && <span>{shared ? t("journal.table") : t("journal.private")}</span>}
      </div>
      {editing ? (
        <form
          className="journal-edit"
          onSubmit={(event) => {
            event.preventDefault();
            // L'éditeur ne se ferme que si la note est bien enregistrée.
            void update(note.id, { text }).then((ok) => ok && setEditing(false));
          }}
        >
          <label className="sr-only" htmlFor={`edit-${note.id}`}>
            {t("journal.edit")}
          </label>
          <textarea id={`edit-${note.id}`} value={text} rows={3} maxLength={4000} onChange={(event) => setText(event.target.value)} />
          <div className="chip-set">
            <button type="button" className="btn btn--outline" onClick={() => setEditing(false)}>
              {t("journal.cancel")}
            </button>
            <button type="submit" className="btn btn--grad" disabled={!text.trim()}>
              {t("journal.keep")}
            </button>
          </div>
        </form>
      ) : (
        <p className="journal-note__text">{note.text}</p>
      )}
      {mine && !editing && (
        <div className="journal-note__actions">
          {note.campaignId && note.kind !== "recap" && (
            <button type="button" className="journal-action" onClick={() => void update(note.id, { visibility: shared ? "private" : "table" })}>
              {shared ? t("journal.unshare") : t("journal.share")}
            </button>
          )}
          {!note.campaignId && (choices?.campaigns.length ?? 0) > 0 && (
            <button type="button" className="journal-action" aria-expanded={moving} onClick={() => setMoving((value) => !value)}>
              {t("journal.move")}
            </button>
          )}
          <button
            type="button"
            className="journal-action"
            onClick={() => {
              setText(note.text);
              setEditing(true);
            }}
          >
            {t("journal.edit")}
          </button>
          {confirm ? (
            <>
              <button type="button" className="journal-action journal-action--danger" onClick={() => void remove(note.id)}>
                {t("journal.confirmDelete")}
              </button>
              <button type="button" className="journal-action" onClick={() => setConfirm(false)}>
                {t("journal.cancel")}
              </button>
            </>
          ) : (
            <button type="button" className="journal-action" onClick={() => setConfirm(true)}>
              {t("journal.delete")}
            </button>
          )}
        </div>
      )}
      {moving && (
        <div className="journal-move">
          <span className="muted">{t("journal.moveHint")}</span>
          {choices?.campaigns.map((campaign) => (
            <button key={campaign.id} type="button" className="btn btn--outline" onClick={() => void update(note.id, { campaignId: campaign.id }).then((ok) => ok && setMoving(false))}>
              {campaign.name}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

/** Le panneau Notes à côté de la fiche : choisir, écrire, relire la séance en cours. */
export function JournalPanel({ autoFocus, onSaved }: { autoFocus?: boolean; onSaved?: () => void }) {
  const { t } = useTranslation();
  const { page, source, error } = useJournal();
  const current = page?.campaign?.currentSession;
  const notes = (page?.notes ?? []).filter((note) => source.type === "character" || note.session === current).slice(0, 30);
  return (
    <div className="journal-panel">
      <JournalPicker />
      {source.type === "campaign" && current && <p className="muted journal-hint">{t("journal.sessionNow", { session: current })}</p>}
      <NoteComposer autoFocus={autoFocus} onSaved={onSaved} />
      {error && <p className="form-error">{error}</p>}
      {page && notes.length === 0 && <p className="muted">{source.type === "campaign" ? t("journal.emptySession") : t("journal.emptyNotebook")}</p>}
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}

type Filter = "all" | "mine" | JournalKind;

/** Le journal en entier : la séance choisie, le résumé du MJ en tête, les notes filtrées par étiquette. */
export function JournalView() {
  const { t } = useTranslation();
  const { page, source, error } = useJournal();
  const campaign = page?.campaign && source.type === "campaign" && page.campaign.id === source.id ? page.campaign : undefined;
  const [picked, setPicked] = useState<{ campaignId: string; session: number } | null>(null);
  const session = campaign ? (picked?.campaignId === campaign.id ? picked.session : campaign.currentSession) : undefined;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const notes = page?.notes ?? [];
  const needle = query.trim().toLowerCase();
  const inSession = campaign ? notes.filter((note) => note.session === session) : notes;
  const recaps = inSession.filter((note) => note.kind === "recap");
  const previous = campaign && session && recaps.length === 0 ? notes.find((note) => note.kind === "recap" && note.session === session - 1) : undefined;
  const listed = inSession
    .filter((note) => note.kind !== "recap")
    .filter((note) => (filter === "all" ? true : filter === "mine" ? note.authorId === page?.viewerId : note.kind === filter))
    .filter((note) => !needle || note.text.toLowerCase().includes(needle));
  const kinds = JOURNAL_KINDS.filter((kind) => kind !== "recap" && inSession.some((note) => note.kind === kind));
  return (
    <div className="journal-view">
      <div className="journal-view__head">
        <JournalPicker />
        {campaign && (
          <label className="journal-session">
            <span className="sr-only">{t("journal.sessionPicker")}</span>
            <select value={session} onChange={(event) => setPicked({ campaignId: campaign.id, session: Number(event.target.value) })}>
              {Array.from({ length: campaign.currentSession }, (_, index) => campaign.currentSession - index).map((at) => (
                <option key={at} value={at}>
                  {t("journal.session", { session: at })}
                  {at === campaign.currentSession ? ` · ${t("journal.ongoing")}` : ""}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {page?.truncated && <p className="muted journal-hint">{t("journal.truncated")}</p>}
      {/* Le MJ reprend ou efface ses résumés d'ici, séances passées comprises. */}
      {recaps.map((note) => (
        <NoteCard key={note.id} note={note} label={t("journal.recapOf", { session: note.session ?? 1 })} />
      ))}
      {previous && <NoteCard note={previous} label={t("journal.previously", { session: previous.session ?? 1 })} />}
      <div className="chip-set journal-filters">
        {(["all", ...(campaign ? (["mine"] as const) : []), ...kinds] as Filter[]).map((value) => (
          <button key={value} type="button" className={`chip${filter === value ? " chip--accent" : ""}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {value === "all" ? t("journal.all") : value === "mine" ? t("journal.mine") : t(`journal.kinds.${value}`)}
          </button>
        ))}
      </div>
      <label className="journal-search">
        <span className="sr-only">{t("journal.search")}</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("journal.search")} />
      </label>
      <NoteComposer session={campaign && session !== campaign.currentSession ? session : undefined} />
      {error && <p className="form-error">{error}</p>}
      {page && listed.length === 0 && <p className="muted">{campaign ? t("journal.emptySession") : t("journal.emptyNotebook")}</p>}
      {listed.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
