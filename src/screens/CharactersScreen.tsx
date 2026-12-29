import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { createCharacter, getMyCharacters, getSheetTemplates, type CharacterSummary } from "../api/characters";
import { BackHeader } from "../components/BackHeader";
import { sheetColor } from "../components/characters/SheetFieldView";
import { LockIcon, PlayIcon, PlusIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../store/auth";

/** Créer une fiche : un modèle et un nom ; le reste se remplit sur la fiche. */
function CreateCharacterSheet({ onClose, gameId }: { onClose: () => void; gameId?: string | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const templates = useApi(() => getSheetTemplates(), []);
  const [picked, setPicked] = useState("");
  // Ouvert depuis l'écran d'un jeu : son modèle officiel est proposé d'office.
  const preferred = gameId
    ? (templates.data?.find((template) => template.gameId === gameId && template.official) ??
      templates.data?.find((template) => template.gameId === gameId))
    : undefined;
  const templateId = picked || preferred?.id || "";
  const setTemplateId = setPicked;
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = templates.data?.find((template) => template.id === templateId);

  async function submit() {
    if (!chosen) return;
    setSaving(true);
    setError(null);
    try {
      const { id } = await createCharacter({ templateId: chosen.id, gameId: chosen.gameId, name: name.trim() || undefined });
      onClose();
      navigate(`/characters/${id}?mode=sheet`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
      setSaving(false);
    }
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("characters.create.title")}</h2>
          <StatusView loading={templates.loading} error={templates.error} onRetry={templates.reload} />
          <label className="field">
            <span className="field__label">{t("characters.create.template")}</span>
            <select value={templateId} onChange={(event) => setTemplateId(event.currentTarget.value)}>
              <option value="">{t("characters.create.templatePlaceholder")}</option>
              {(templates.data ?? []).map((template) => (
                <option key={template.id} value={template.id}>
                  {template.official ? `★ ${template.name}` : template.ownerName ? `${template.name} · ${template.ownerName}` : template.name}
                </option>
              ))}
            </select>
          </label>
          {chosen?.description && <p className="muted">{chosen.description}</p>}
          <label className="field">
            <span className="field__label">{t("characters.create.name")}</span>
            <input value={name} maxLength={120} onChange={(event) => setName(event.currentTarget.value)} />
          </label>
          <p className="muted">{t("characters.create.hint")}</p>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn--grad btn--block" style={{ marginTop: 10 }} disabled={saving || !chosen} onClick={submit}>
            {saving ? t("common.saving") : t("characters.create.submit")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CharacterRow({ character }: { character: CharacterSummary }) {
  const { t } = useTranslation();
  const gauge = character.gauge;
  const color = sheetColor(gauge?.color, gauge?.inverted ? "amber" : "green");
  const context = [character.subtitle, character.campaignName ?? character.playGroupName].filter(Boolean).join(" · ");
  return (
    <div className="list-card character-row">
      <Link to={`/characters/${character.id}?mode=sheet`} className="character-row__main">
        <span className="sheet-portrait sheet-portrait--small">
          {character.portrait ? <img src={character.portrait} alt="" /> : (character.name || "?").slice(0, 1).toUpperCase()}
        </span>
        <div className="character-row__body">
          <p className="list-row__title">{character.name || t("characters.unnamed")}</p>
          <p className="list-row__sub">{context || character.templateName}</p>
          {gauge && gauge.max ? (
            <div
              className="progress character-row__gauge"
              role="progressbar"
              aria-label={gauge.label}
              aria-valuemin={0}
              aria-valuemax={gauge.max}
              aria-valuenow={gauge.current}
            >
              <div
                className="progress__bar"
                style={{ width: `${Math.max(0, Math.min(100, (gauge.current / gauge.max) * 100))}%`, background: color }}
              />
            </div>
          ) : null}
        </div>
      </Link>
      <Link to={`/characters/${character.id}?mode=session`} className="btn btn--outline character-row__play" aria-label={t("characters.play")}>
        <PlayIcon size={16} />
        {t("characters.play")}
      </Link>
    </div>
  );
}

/** Les assistants de création, chacun lié au jeu de son modèle officiel. */
const WIZARDS = [
  { templateId: "official:te-deum", path: "/characters/wizard/te-deum", label: "characters.wizard.entry" },
  { templateId: "official:vampire-5", path: "/characters/wizard/vampire", label: "characters.wizard.vampire.entry" },
];

function CharactersContent() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useApi(() => getMyCharacters(), []);
  // `?game=<id>` : ouvert depuis l'écran d'un jeu, la liste ne garde que ses
  // personnages ; `?new=1` ouvre la création, son modèle déjà choisi.
  const [params] = useSearchParams();
  const gameId = params.get("game");
  const [game, setGame] = useState<string | null>(null);
  const [creating, setCreating] = useState(params.get("new") === "1");
  // Un assistant de création s'offre quand la liste n'est pas celle d'un autre jeu.
  const templates = useApi(() => getSheetTemplates(), []);
  const wizards = WIZARDS.flatMap(({ templateId, path, label }) => {
    const game = templates.data?.find((template) => template.id === templateId)?.gameId;
    return game && (!gameId || gameId === game) ? [{ to: `${path}?game=${game}`, label }] : [];
  });
  const games = useMemo(() => {
    const seen = new Map<string, string>();
    for (const character of data ?? []) {
      if (!gameId || character.gameId === gameId) seen.set(character.templateName, character.templateName);
    }
    return [...seen.keys()];
  }, [data, gameId]);
  const shown = (data ?? []).filter(
    (character) => (!gameId || character.gameId === gameId) && (!game || character.templateName === game),
  );

  return (
    <>
      {games.length > 1 && (
        <div className="chip-row">
          <button type="button" className={`chip-filter${game === null ? " chip-filter--active" : ""}`} onClick={() => setGame(null)}>
            {t("characters.all")}
          </button>
          {games.map((name) => (
            <button key={name} type="button" className={`chip-filter${game === name ? " chip-filter--active" : ""}`} onClick={() => setGame(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <StatusView loading={loading} error={error} onRetry={reload} empty={data && data.length === 0 ? t("characters.empty") : undefined} />
      {shown.map((character) => (
        <CharacterRow key={character.id} character={character} />
      ))}
      <button type="button" className="btn btn--grad btn--block" onClick={() => setCreating(true)}>
        <PlusIcon size={18} />
        {t("characters.new")}
      </button>
      <Link to="/campaigns" className="btn btn--outline btn--block" style={{ marginTop: 10 }}>
        {t("campaigns.title")}
      </Link>
      {wizards.map((wizard) => (
        <Link key={wizard.to} to={wizard.to} className="btn btn--outline btn--block" style={{ marginTop: 10 }}>
          {t(wizard.label)}
        </Link>
      ))}
      {creating && <CreateCharacterSheet onClose={() => setCreating(false)} gameId={gameId} />}
    </>
  );
}

/** Mes personnages de jeu de rôle. */
export function CharactersScreen() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  return (
    <div className="screen">
      <BackHeader title={t("characters.title")} />
      {isAuthenticated ? (
        <CharactersContent />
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
