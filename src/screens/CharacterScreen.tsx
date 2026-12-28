import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getCharacter, type CharacterView } from "../api/characters";
import { BackHeader } from "../components/BackHeader";
import { ExperienceBar, ExperienceContext, ExperiencePanel, useExperienceState } from "../components/characters/ExperienceMode";
import { NARROW_TYPES, SheetFieldView } from "../components/characters/SheetFieldView";
import { isIdentityFact, SheetIdentity, SheetPortrait } from "../components/characters/SheetIdentity";
import { SheetEditor } from "../components/characters/SheetEditor";
import { SheetEditingContext, type EditTarget, type SheetEditing } from "../components/characters/sheet-editing";
import { isStatBlock, pageBlocks } from "../components/characters/sheet-layout";
import { useSheetState } from "../components/characters/useSheetState";
import { ChevronIcon, ExternalLinkIcon, MaximizeIcon, MinimizeIcon, MoonIcon, PanelLeftIcon, PencilIcon, ScrollIcon, SunIcon, TrendingUpIcon, XIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { JournalPanel, JournalPicker, JournalProvider, JournalView, NoteComposer, useOptionalJournal } from "../components/characters/Journal";
import { Tabs } from "../components/Tabs";
import { useApi } from "../hooks/useApi";
import { useWakeLock } from "../hooks/useWakeLock";
import { useSearchParam, useSearchParamState } from "../hooks/useSearchParamState";
import { config } from "../config";
import { isInputField } from "../lib/sheet-edit";
import { useSheetLook } from "../lib/sheet-look";
import { computeSheet, displayValue, fieldsShownIn, type ComputedSheet, type SheetValues } from "../sheets/compute";
import type { SheetOp } from "../sheets/ops";
import { embeddedKeys, templateFields, type SheetField, type SheetSection } from "../sheets/template";

/** La fiche du jeu, ses styles et ses polices : chargés quand on la demande. */
const PaperSheet = lazy(() => import("../components/characters/PaperSheet").then((module) => ({ default: module.PaperSheet })));

type Mode = "session" | "sheet" | "journal";

/** Un texte d'une ligne (nom, espèce) tient dans une demi-largeur. */
function isNarrow(field: SheetField): boolean {
  // Une caractéristique qui porte ses compétences ou ses champs prend toute la largeur.
  if (isStatBlock(field)) return false;
  return NARROW_TYPES.includes(field.type) || (field.type === "text" && !field.multiline);
}

/**
 * Champs posés en grille : les étroits deux par ligne (quatre quand la place le
 * permet), les autres sur toute la largeur. Les blocs de caractéristique, de
 * hauteurs très inégales, coulent en colonnes.
 */
function FieldGrid({
  fields,
  computed,
  values,
  editable,
  onOps,
  big,
}: {
  fields: SheetField[];
  computed: ComputedSheet;
  values: SheetValues;
  editable: (field: SheetField) => boolean;
  onOps: (ops: SheetOp[]) => void;
  big?: boolean;
}) {
  return (
    <div className={`sheet-grid${fields.every(isStatBlock) ? " sheet-grid--blocks" : ""}`}>
      {fields.map((field) => (
        <div key={field.key} className={`sheet-grid__cell${isNarrow(field) ? "" : " sheet-grid__cell--wide"}${field.type === "text" ? " sheet-grid__cell--text" : ""}`}>
          <SheetFieldView field={field} computed={computed} values={values} editable={editable(field)} onOps={onOps} big={big} />
        </div>
      ))}
    </div>
  );
}

/** Ordre du mode séance : ce qu'on touche le plus en premier. */
const SESSION_ORDER: SheetField["type"][] = ["gauge", "dots", "track", "zones", "stat", "number", "checkbox", "percent", "select", "dice", "cards", "skills", "table", "text", "image", "file", "note"];

/** Les champs rappelés sur le tiroir Séance fermé : des valeurs courtes. */
const SUMMARY_TYPES = new Set<SheetField["type"]>(["gauge", "number", "stat", "dots", "track", "percent", "select"]);

function Sheet({ view, mode, fullscreen, onExit, onHeader }: { view: CharacterView; mode: Mode; fullscreen: boolean; onExit: () => void; onHeader: () => void }) {
  const { t } = useTranslation();
  const { character, body, access } = view;
  const writer = access.isOwner ? "owner" : "gm";
  const editableKeys = useMemo(() => {
    if (access.isOwner) return null;
    if (!access.isGm || !character.gmCanEdit) return new Set<string>();
    return new Set(
      [...body.tabs.flatMap((tab) => tab.sections.flatMap((section) => section.fields)), ...character.extraFields.map((extra) => extra.field)]
        .filter((field) => field.gmEdit)
        .map((field) => field.key),
    );
  }, [access, body, character]);
  const { state, status, error, apply, sync } = useSheetState(
    character.id,
    body,
    { values: character.values, overrides: character.overrides },
    { writer, extra: character.extraFields },
  );
  const computed = useMemo(
    () => computeSheet(body, state.values, state.overrides, character.extraFields),
    [body, state, character.extraFields],
  );
  // La fiche relue (retour du réseau) entre dans l'état sans remonter l'écran.
  useEffect(() => {
    sync({ values: character.values, overrides: character.overrides });
  }, [character.rev, character.values, character.overrides, sync]);
  // Le propriétaire seul : le MJ ne touche ni aux caractéristiques ni à l'expérience.
  const [xpMode, setXpMode] = useState(false);
  const hasXp = access.isOwner && Boolean(body.experience);
  const rules = (hasXp && xpMode && (fullscreen || mode === "sheet") && body.experience) || null;
  const editable = useCallback(
    (field: SheetField) => {
      // En mode expérience, caractéristiques et compétences montent en payant : elles ne se saisissent plus.
      if (rules && (rules.pools[field.key] || rules.skills === field.key)) return false;
      return editableKeys ? editableKeys.has(field.key) : true;
    },
    [editableKeys, rules],
  );
  const [target, setTarget] = useState<EditTarget | null>(null);
  const canEditAny = access.isOwner || (editableKeys?.size ?? 0) > 0;
  /** Le nom, le sous-titre et le portrait des listes se tirent de la fiche, côté serveur. */
  const save = useCallback(
    async (ops: SheetOp[]) => {
      const failure = await apply(ops);
      const header = [body.nameField, body.portraitField, ...(body.subtitleFields ?? [])];
      if (failure === null && ops.some((op) => "key" in op && header.includes(op.key))) onHeader();
      return failure;
    },
    [apply, body, onHeader],
  );
  const experience = useExperienceState(rules, computed, state.values, save);
  const editing = useMemo<SheetEditing>(
    () => ({
      canEdit: (field) => editable(field) && isInputField(field, access.isOwner),
      open: (next) => {
        // Une case à cocher n'a pas de formulaire : la toucher la bascule.
        if (computed.fields.get(next.field)?.type === "checkbox") void save([{ op: "set", key: next.field, value: state.values[next.field] !== true }]);
        else setTarget(next);
      },
    }),
    [editable, access.isOwner, computed, state.values, save],
  );
  // L'onglet vit dans l'URL : une relecture ou un retour arrière le retrouve.
  const [tab, setTab] = useSearchParam("tab");
  const current = body.tabs.find((item) => item.key === tab) ?? body.tabs[0];
  const loose = character.extraFields.filter(
    (extra) => !extra.section || !body.tabs.some((item) => item.sections.some((section) => section.key === extra.section)),
  );

  const embedded = useMemo(() => embeddedKeys(templateFields(body)), [body]);
  const sessionFields = useMemo(
    () => [...fieldsShownIn(body, "session", character.extraFields)].sort((a, b) => SESSION_ORDER.indexOf(a.type) - SESSION_ORDER.indexOf(b.type)),
    [body, character.extraFields],
  );

  const statusLine = (
    <div className="sheet-status" aria-live="polite">
      {status === "saving" && <span className="muted">{t("characters.saving")}</span>}
      {status === "saved" && <span className="muted">{t("characters.saved")}</span>}
    </div>
  );
  const rests = access.isOwner && (body.rests ?? []).length > 0 && (
    <div className="chip-set sheet-rests">
      {(body.rests ?? []).map((rest) => (
        <button key={rest.key} type="button" className="btn btn--outline sheet-rest" onClick={() => apply([{ op: "rest", rest: rest.key }])}>
          {rest.key.includes("long") ? <MoonIcon size={16} /> : <SunIcon size={16} />}
          {rest.label}
        </button>
      ))}
    </div>
  );
  const session = sessionFields.length > 0 ? (
    <FieldGrid fields={sessionFields} computed={computed} values={state.values} editable={editable} onOps={save} big />
  ) : null;
  // La fiche du jeu n'existe que pour les modèles officiels ; les autres gardent celle de l'app.
  const [look, setLook] = useSheetLook();
  const hasPaper = Boolean(body.theme && body.theme !== "joutes");
  const paper = hasPaper && look === "paper";
  const firstTab = current.key === body.tabs[0]?.key;
  /** Le portrait est déjà en tête d'écran, ou dans l'en-tête de la fiche : pas une seconde fois en grand. */
  const portrait = (body.portraitField && access.isOwner ? (state.values[body.portraitField] as string | undefined) : undefined) ?? character.portrait;
  const portraitField = body.portraitField ? computed.fields.get(body.portraitField) : undefined;
  const editPortrait = portraitField && editing.canEdit(portraitField) ? () => setTarget({ field: portraitField.key }) : undefined;
  const fieldsOf = (section: SheetSection) =>
    [...section.fields, ...character.extraFields.filter((extra) => extra.section === section.key).map((extra) => extra.field)]
      .filter((field) => !field.private || access.isOwner)
      // Ce qui est rangé dans le bloc d'une caractéristique ne s'affiche pas seul.
      .filter((field) => !embedded.has(field.key) && field.key !== body.portraitField);
  const identityKey = firstTab ? current.sections.find((section) => section.fields.some((field) => field.key === body.nameField))?.key : undefined;
  const renderSection = (section: SheetSection) => {
    let fields = fieldsOf(section);
    let identity: React.ReactNode = null;
    if (section.key === identityKey) {
      const facts = fields.filter(isIdentityFact);
      fields = fields.filter((field) => !isIdentityFact(field));
      identity = (
        <SheetIdentity
          portrait={fullscreen ? portrait : undefined}
          onEditPortrait={fullscreen || !character.portrait ? editPortrait : undefined}
          name={character.name || t("characters.unnamed")}
          facts={facts.filter((field) => field.key !== body.nameField || editing.canEdit(field))}
          computed={computed}
          values={state.values}
          editable={editable}
          onOps={save}
        />
      );
    }
    if (fields.length === 0 && !identity) return null;
    return (
      <section key={section.key} className="card sheet-section">
        {section.title && <h2 className="card__title">{section.title}</h2>}
        {identity}
        {fields.length > 0 && <FieldGrid fields={fields} computed={computed} values={state.values} editable={editable} onOps={save} />}
      </section>
    );
  };
  const looseFields = firstTab ? loose.map((extra) => extra.field).filter((field) => !field.private || access.isOwner) : [];
  const sheet = (
    <div className="sheet-body">
      {(body.tabs.length > 1 || hasPaper || hasXp) && (
        <div className={`sheet-body__head${hasXp ? " sheet-body__head--xp" : ""}`}>
          {body.tabs.length > 1 && (
            <Tabs
              className="sheet-tabs"
              items={body.tabs.map((item) => ({ key: item.key, label: item.title }))}
              current={current.key}
              onSelect={setTab}
            />
          )}
          {hasXp && (
            <button type="button" className={`btn ${xpMode ? "btn--grad" : "btn--outline"} sheet-look`} aria-pressed={xpMode} onClick={() => setXpMode((on) => !on)}>
              <TrendingUpIcon size={16} /> {t("characters.xp.mode")}
            </button>
          )}
          {hasPaper && (
            <button
              type="button"
              className={`btn ${paper ? "btn--grad" : "btn--outline"} sheet-look`}
              aria-pressed={paper}
              onClick={() => setLook(paper ? "simple" : "paper")}
            >
              <ScrollIcon size={16} /> {t("characters.gameSheet")}
            </button>
          )}
        </div>
      )}
      <ExperiencePanel />
      <ExperienceBar />
      {paper ? (
        <Suspense fallback={<StatusView loading error={null} />}>
          <PaperSheet
            body={body}
            tab={current}
            computed={computed}
            values={state.values}
            extraFields={character.extraFields}
            loose={looseFields}
            embedded={embedded}
            isOwner={access.isOwner}
          />
        </Suspense>
      ) : (
        <>
          {pageBlocks(current).map((block, index) => {
            if (block.kind === "full") return renderSection(block.section);
            // Une colonne dont il ne reste rien (celle du portrait) ne garde pas sa place.
            const columns = block.columns.filter((sections) => sections.some((section) => section.key === identityKey || fieldsOf(section).length > 0));
            return (
              <div key={`band-${index}`} className={`sheet-columns${columns.length > 2 ? " sheet-columns--flow" : ""}`}>
                {columns.map((sections) => (
                  <div key={sections[0].key}>{sections.map(renderSection)}</div>
                ))}
              </div>
            );
          })}
          {looseFields.length > 0 && (
            <section className="card sheet-section">
              <h2 className="card__title">{t("characters.addedFields")}</h2>
              <FieldGrid fields={looseFields} computed={computed} values={state.values} editable={editable} onOps={save} />
            </section>
          )}
        </>
      )}
      {canEditAny && <p className="muted sheet-web-hint">{t("characters.edit.hint")}</p>}
    </div>
  );

  const withEditor = (content: React.ReactNode) => (
    <SheetEditingContext.Provider value={editing}>
      <ExperienceContext.Provider value={experience}>{content}</ExperienceContext.Provider>
      {target && (
        <SheetEditor
          key={`${target.field}.${target.item ?? ""}`}
          target={target}
          computed={computed}
          values={state.values}
          isOwner={access.isOwner}
          onSave={save}
          onClose={() => setTarget(null)}
        />
      )}
    </SheetEditingContext.Provider>
  );

  if (fullscreen) {
    const summary = sessionFields
      .filter((field) => SUMMARY_TYPES.has(field.type))
      .slice(0, 3)
      .map((field) => ({ key: field.key, label: field.label, value: displayValue(computed, field, state.values) }))
      .filter((item) => item.value !== "");
    return withEditor(
      <FullscreenSheet
        name={character.name || t("characters.unnamed")}
        subtitle={character.subtitle}
        status={statusLine}
        error={error}
        summary={summary}
        onExit={onExit}
        session={session || rests ? <>{rests}{session}</> : null}
      >
        {sheet}
      </FullscreenSheet>,
    );
  }

  return withEditor(
    <>
      {statusLine}
      {error && <p className="form-error">{error}</p>}
      {rests}
      {mode === "journal" && access.isOwner ? <JournalView /> : mode === "session" ? (session ?? <p className="muted">{t("characters.noSessionFields")}</p>) : sheet}
    </>,
  );
}

/**
 * La fiche en plein écran : plus de barre d'onglets ni d'en-tête, une barre
 * fine en haut, le panneau Séance en colonne à gauche en paysage, en tiroir en
 * bas sinon. L'écran reste allumé là où l'appareil le permet.
 */
function FullscreenSheet({
  name,
  subtitle,
  status,
  error,
  summary,
  session,
  onExit,
  children,
}: {
  name: string;
  subtitle?: string;
  status: React.ReactNode;
  error: string | null;
  summary: { key: string; label: string; value: string }[];
  session: React.ReactNode | null;
  onExit: () => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const journal = useOptionalJournal();
  const [panel, setPanel] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState<"sheet" | "journal">("sheet");
  const [tab, setTab] = useState<"session" | "notes">(session ? "session" : "notes");
  const [noteSheet, setNoteSheet] = useState(false);
  const [focusNotes, setFocusNotes] = useState(0);
  useWakeLock(true);
  /** Nouvelle note : dans le panneau Notes en paysage, dans une feuille par-dessus la fiche sinon. */
  const newNote = () => {
    if (window.matchMedia("(orientation: landscape) and (min-width: 44rem)").matches && view === "sheet") {
      setPanel(true);
      setTab("notes");
      setFocusNotes((value) => value + 1);
    } else {
      setDrawer(false);
      setNoteSheet(true);
    }
  };
  const showPanel = view === "sheet" && panel && (session || journal);
  const panelContent =
    session && journal ? (
      <>
        <div className="segmented sheet-full__tabs" role="tablist">
          {(["session", "notes"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              className={`segmented__item${tab === value ? " segmented__item--active" : ""}`}
              onClick={() => setTab(value)}
            >
              {value === "session" ? t("characters.sessionPanel") : t("journal.notes")}
            </button>
          ))}
        </div>
        {tab === "session" ? session : <JournalPanel key={focusNotes} autoFocus={focusNotes > 0} />}
      </>
    ) : (
      session ?? <JournalPanel key={focusNotes} autoFocus={focusNotes > 0} />
    );
  return (
    <div className="sheet-full" role="region" aria-label={t("characters.fullscreenLabel", { name })}>
      <header className="sheet-full__bar">
        <button type="button" className="back-header__button" onClick={onExit} aria-label={t("characters.exitFullscreen")}>
          <MinimizeIcon size={18} />
        </button>
        <div className="sheet-full__title">
          <strong>{name}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        {status}
        {journal && (
          <div className="segmented sheet-full__switch" role="group" aria-label={t("journal.switch")}>
            {(["sheet", "journal"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                className={`segmented__item${view === value ? " segmented__item--active" : ""}`}
                onClick={() => setView(value)}
              >
                {value === "sheet" ? t("journal.sheet") : t("journal.journal")}
              </button>
            ))}
          </div>
        )}
        {(session || journal) && view === "sheet" && (
          <button
            type="button"
            className={`btn ${panel ? "btn--grad" : "btn--outline"} sheet-full__toggle`}
            aria-pressed={panel}
            aria-label={t("journal.panel")}
            onClick={() => setPanel((value) => !value)}
          >
            <PanelLeftIcon size={16} />
          </button>
        )}
      </header>
      {error && <p className="form-error">{error}</p>}
      <div className="sheet-full__body">
        {showPanel && (
          <aside className="sheet-full__panel" aria-label={t("journal.panel")}>
            {panelContent}
          </aside>
        )}
        <main className={`sheet-full__main${session && view === "sheet" ? " sheet-full__main--drawer" : ""}`}>
          {view === "journal" && journal ? <JournalView /> : children}
        </main>
      </div>
      {journal && !noteSheet && view === "sheet" && (
        <button
          type="button"
          className={`btn btn--grad sheet-full__note${session && view === "sheet" ? " sheet-full__note--raised" : ""}`}
          onClick={newNote}
        >
          <PencilIcon size={18} /> {t("journal.newNote")}
        </button>
      )}
      {journal && noteSheet && (
        <div className="sheet-full__note-zone">
          <button type="button" className="sheet-full__backdrop" aria-label={t("journal.closeNote")} onClick={() => setNoteSheet(false)} />
          <section className="sheet-full__drawer sheet-full__drawer--open sheet-full__note-sheet" role="dialog" aria-modal="true" aria-label={t("journal.newNote")}>
            <div className="sheet-full__note-head">
              <strong>{t("journal.newNote")}</strong>
              <button type="button" className="back-header__button" onClick={() => setNoteSheet(false)} aria-label={t("journal.closeNote")}>
                <XIcon size={18} />
              </button>
            </div>
            <JournalPicker />
            <NoteComposer autoFocus onSaved={() => setNoteSheet(false)} />
          </section>
        </div>
      )}
      {session && view === "sheet" && !noteSheet && (
        <div className="sheet-full__drawer-zone">
          {drawer && <button type="button" className="sheet-full__backdrop" aria-label={t("characters.closeSession")} onClick={() => setDrawer(false)} />}
          <section className={`sheet-full__drawer${drawer ? " sheet-full__drawer--open" : ""}`} aria-label={t("characters.sessionPanel")}>
            <button type="button" className="sheet-full__handle" aria-expanded={drawer} onClick={() => setDrawer((value) => !value)}>
              <span className="sheet-full__handle-label">{t("characters.sessionPanel")}</span>
              <span className="sheet-full__summary">
                {!drawer &&
                  summary.map((item) => (
                    <span key={item.key}>
                      <span className="muted">{item.label}</span> <strong>{item.value}</strong>
                    </span>
                  ))}
              </span>
              <ChevronIcon size={18} className={drawer ? "sheet-full__chevron--down" : "sheet-full__chevron--up"} />
              <span className="sr-only">{drawer ? t("characters.closeSession") : t("characters.openSession")}</span>
            </button>
            {drawer && <div className="sheet-full__drawer-body">{session}</div>}
          </section>
        </div>
      )}
    </div>
  );
}

/** Une fiche de personnage : le mode séance d'abord, la fiche complète en second. */
export function CharacterScreen() {
  const { t } = useTranslation();
  const { characterId = "" } = useParams();
  const [mode, setMode] = useSearchParamState<Mode>("mode", ["session", "sheet", "journal"], "session");
  // Le plein écran vit dans l'URL : la barre d'onglets de l'app le lit aussi pour se cacher.
  // On y entre par une nouvelle entrée d'historique : le geste retour d'Android en sort.
  const [view, setView] = useSearchParam("view");
  const fullscreen = view === "fullscreen";
  const location = useLocation();
  const navigate = useNavigate();
  const enterFullscreen = () => {
    const params = new URLSearchParams(location.search);
    params.set("view", "fullscreen");
    navigate({ search: params.toString() }, { state: { sheetFullscreen: true } });
  };
  const exitFullscreen = () => {
    if ((location.state as { sheetFullscreen?: boolean } | null)?.sheetFullscreen) navigate(-1);
    else setView(null);
  };
  const { data: loaded, loading, error, reload } = useApi(() => getCharacter(characterId), [characterId]);
  // Après un changement de nom ou de portrait, l'en-tête se relit seul, sans recharger l'écran.
  const [header, setHeader] = useState<Pick<CharacterView["character"], "id" | "name" | "subtitle" | "portrait"> | null>(null);
  const refreshHeader = useCallback(() => {
    getCharacter(characterId)
      .then(({ character: { id, name, subtitle, portrait } }) => setHeader({ id, name, subtitle, portrait }))
      .catch(() => undefined); // L'en-tête garde l'ancien nom jusqu'à la prochaine ouverture.
  }, [characterId]);
  const data = useMemo(
    () => (loaded && header?.id === loaded.character.id ? { ...loaded, character: { ...loaded.character, ...header } } : loaded),
    [loaded, header],
  );
  const character = data?.character;
  const webUrl = `${config.webUrl.replace(/\/$/, "")}/characters/${encodeURIComponent(characterId)}`;

  return (
    <div className="screen">
      <BackHeader
        title={character?.name || t("characters.title")}
        action={
          <span className="sheet-header-actions">
            {data && (
              <button type="button" className="back-header__button" onClick={enterFullscreen} aria-label={t("characters.fullscreen")}>
                <MaximizeIcon size={18} />
              </button>
            )}
            <a href={webUrl} target="_blank" rel="noreferrer" className="back-header__button" aria-label={t("characters.openOnWeb")}>
              <ExternalLinkIcon size={18} />
            </a>
          </span>
        }
      />
      <StatusView loading={loading} error={error} onRetry={reload} />
      {data && character && (
        <>
          <div className="sheet-hero">
            {character.portrait ? (
              <SheetPortrait src={character.portrait} name={character.name || t("characters.unnamed")} className="sheet-portrait" />
            ) : (
              <span className="sheet-portrait">{(character.name || "?").slice(0, 1).toUpperCase()}</span>
            )}
            <div className="sheet-hero__body">
              {character.subtitle && <p className="sheet-hero__sub">{character.subtitle}</p>}
              <div className="chip-set">
                <span className="chip">{data.templateName}</span>
                {character.campaignName ? (
                  <span className="chip chip--accent">{character.campaignName}</span>
                ) : character.playGroupName ? (
                  <span className="chip chip--accent">{character.playGroupName}</span>
                ) : null}
                {!data.access.isOwner && character.ownerName && <span className="chip">{character.ownerName}</span>}
              </div>
            </div>
          </div>
          {data.update && data.access.isOwner && (
            <p className="card sheet-update">
              {t("characters.templateUpdate", { version: data.update.version })}{" "}
              <a href={webUrl} target="_blank" rel="noreferrer">
                {t("characters.openOnWeb")}
              </a>
            </p>
          )}
          <div className="segmented sheet-mode">
            <button
              type="button"
              className={`segmented__item${mode === "session" ? " segmented__item--active" : ""}`}
              onClick={() => setMode("session")}
            >
              {t("characters.session")}
            </button>
            <button
              type="button"
              className={`segmented__item${mode === "sheet" ? " segmented__item--active" : ""}`}
              onClick={() => setMode("sheet")}
            >
              {t("characters.sheet")}
            </button>
            {data.access.isOwner && (
              <button
                type="button"
                className={`segmented__item${mode === "journal" ? " segmented__item--active" : ""}`}
                onClick={() => setMode("journal")}
              >
                {t("journal.journal")}
              </button>
            )}
          </div>
          {data.access.isOwner ? (
            <JournalProvider key={character.id} characterId={character.id} campaignId={character.campaignId}>
              <Sheet view={data} mode={mode} fullscreen={fullscreen} onExit={exitFullscreen} onHeader={refreshHeader} />
            </JournalProvider>
          ) : (
            <Sheet key={character.id} view={data} mode={mode} fullscreen={fullscreen} onExit={exitFullscreen} onHeader={refreshHeader} />
          )}
        </>
      )}
    </div>
  );
}
