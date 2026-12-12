import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getCharacter, type CharacterView } from "../api/characters";
import { BackHeader } from "../components/BackHeader";
import { NARROW_TYPES, SheetFieldView } from "../components/characters/SheetFieldView";
import { useSheetState } from "../components/characters/useSheetState";
import { ExternalLinkIcon, MoonIcon, SunIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { Tabs } from "../components/Tabs";
import { useApi } from "../hooks/useApi";
import { useSearchParam, useSearchParamState } from "../hooks/useSearchParamState";
import { config } from "../config";
import { computeSheet, fieldsShownIn, type ComputedSheet, type SheetValues } from "../sheets/compute";
import type { SheetOp } from "../sheets/ops";
import { embeddedKeys, templateFields, type SheetField } from "../sheets/template";

type Mode = "session" | "sheet";

/** Un texte d'une ligne (nom, espèce) tient dans une demi-largeur. */
function isNarrow(field: SheetField): boolean {
  // Une caractéristique qui porte ses compétences ou ses champs prend toute la largeur.
  if (field.type === "stat" && ((field.with?.length ?? 0) > 0 || (field.extras?.length ?? 0) > 0)) return false;
  return NARROW_TYPES.includes(field.type) || (field.type === "text" && !field.multiline);
}

/** Champs posés en grille : les étroits deux par ligne, les autres sur toute la largeur. */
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
    <div className="sheet-grid">
      {fields.map((field) => (
        <div key={field.key} className={`sheet-grid__cell${isNarrow(field) ? "" : " sheet-grid__cell--wide"}`}>
          <SheetFieldView field={field} computed={computed} values={values} editable={editable(field)} onOps={onOps} big={big} />
        </div>
      ))}
    </div>
  );
}

/** Ordre du mode séance : ce qu'on touche le plus en premier. */
const SESSION_ORDER: SheetField["type"][] = ["gauge", "dots", "track", "zones", "stat", "number", "checkbox", "percent", "select", "dice", "cards", "skills", "table", "text", "image", "file", "note"];

function Sheet({ view, mode }: { view: CharacterView; mode: Mode }) {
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
  const editable = (field: SheetField) => (editableKeys ? editableKeys.has(field.key) : true);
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

  return (
    <>
      <div className="sheet-status" aria-live="polite">
        {status === "saving" && <span className="muted">{t("characters.saving")}</span>}
        {status === "saved" && <span className="muted">{t("characters.saved")}</span>}
      </div>
      {error && <p className="form-error">{error}</p>}

      {access.isOwner && (body.rests ?? []).length > 0 && (
        <div className="chip-set sheet-rests">
          {(body.rests ?? []).map((rest) => (
            <button key={rest.key} type="button" className="btn btn--outline sheet-rest" onClick={() => apply([{ op: "rest", rest: rest.key }])}>
              {rest.key.includes("long") ? <MoonIcon size={16} /> : <SunIcon size={16} />}
              {rest.label}
            </button>
          ))}
        </div>
      )}

      {mode === "session" ? (
        sessionFields.length > 0 ? (
          <FieldGrid fields={sessionFields} computed={computed} values={state.values} editable={editable} onOps={apply} big />
        ) : (
          <p className="muted">{t("characters.noSessionFields")}</p>
        )
      ) : (
        <>
          {body.tabs.length > 1 && (
            <Tabs
              className="sheet-tabs"
              items={body.tabs.map((item) => ({ key: item.key, label: item.title }))}
              current={current.key}
              onSelect={setTab}
            />
          )}
          {current.sections.map((section) => {
            const fields = [
              ...section.fields,
              ...character.extraFields.filter((extra) => extra.section === section.key).map((extra) => extra.field),
            ]
              .filter((field) => !field.private || access.isOwner)
              // Ce qui est rangé dans le bloc d'une caractéristique ne s'affiche pas seul.
              .filter((field) => !embedded.has(field.key));
            if (fields.length === 0) return null;
            return (
              <section key={section.key} className="card sheet-section">
                {section.title && <h2 className="card__title">{section.title}</h2>}
                <FieldGrid fields={fields} computed={computed} values={state.values} editable={editable} onOps={apply} />
              </section>
            );
          })}
          {current.key === body.tabs[0]?.key && loose.length > 0 && (
            <section className="card sheet-section">
              <h2 className="card__title">{t("characters.addedFields")}</h2>
              <FieldGrid fields={loose.map((extra) => extra.field)} computed={computed} values={state.values} editable={editable} onOps={apply} />
            </section>
          )}
          <p className="muted sheet-web-hint">{t("characters.editOnWeb")}</p>
        </>
      )}
    </>
  );
}

/** Une fiche de personnage : le mode séance d'abord, la fiche complète en second. */
export function CharacterScreen() {
  const { t } = useTranslation();
  const { characterId = "" } = useParams();
  const [mode, setMode] = useSearchParamState<Mode>("mode", ["session", "sheet"], "session");
  const { data, loading, error, reload } = useApi(() => getCharacter(characterId), [characterId]);
  const character = data?.character;
  const webUrl = `${config.webUrl.replace(/\/$/, "")}/characters/${encodeURIComponent(characterId)}`;

  return (
    <div className="screen">
      <BackHeader
        title={character?.name || t("characters.title")}
        action={
          <a href={webUrl} target="_blank" rel="noreferrer" className="back-header__button" aria-label={t("characters.openOnWeb")}>
            <ExternalLinkIcon size={18} />
          </a>
        }
      />
      <StatusView loading={loading} error={error} onRetry={reload} />
      {data && character && (
        <>
          <div className="sheet-hero">
            <span className="sheet-portrait">
              {character.portrait ? <img src={character.portrait} alt="" /> : (character.name || "?").slice(0, 1).toUpperCase()}
            </span>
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
          </div>
          <Sheet key={character.id} view={data} mode={mode} />
        </>
      )}
    </div>
  );
}
