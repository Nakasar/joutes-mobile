import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getMyCampaigns } from "../api/campaigns";
import { createCharacter } from "../api/characters";
import { BackHeader } from "../components/BackHeader";
import { usePaperFonts } from "../components/characters/paper-fonts";
import { parseVampireDraft, resumeStep, VampireScene, type VampireText } from "../components/characters/wizard/VampireScene";
import { LockIcon } from "../components/icons";
import { useApi } from "../hooks/useApi";
import { emptyDraft, evaluateDraft, type VampireDraft, type VampireStep } from "../sheets/wizards/vampire/engine.ts";
import { vampireSheetValues, VAMPIRE_TEMPLATE_ID } from "../sheets/wizards/vampire/sheet.ts";
import { useAuth } from "../store/auth";
import "../components/characters/wizard/vampire-wizard.css";
import "./vampire-wizard-screen.css";

/**
 * L'assistant « Crée ton vampire » : les dix écrans du site
 * (`VampireScene`, copié tel quel), avec le stockage, la navigation et l'API
 * de l'app. Le brouillon reste sur l'appareil.
 */

const STORAGE = (userId: string) => `joutes:wizard:vampire:${userId}`;
/** « simple » : les mêmes écrans en formulaire ; sinon la mise en scène plein écran (par défaut). */
const MODE_STORAGE = "joutes:wizard:vampire:mode";

/** Le stockage peut être plein ou refusé : le brouillon reste alors en mémoire. */
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Rien à faire.
  }
}

function initial(userId: string): { draft: VampireDraft; step: VampireStep; resumed: boolean } {
  const saved = parseVampireDraft(read(STORAGE(userId)), emptyDraft());
  return saved?.clan ? { draft: saved, step: resumeStep(saved, evaluateDraft(saved)), resumed: true } : { draft: emptyDraft(), step: "clan", resumed: false };
}

function Wizard({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const gameId = params.get("game");
  const [start] = useState(() => initial(userId));
  const [draft, setDraft] = useState(start.draft);
  const [step, setStep] = useState(start.step);
  const [resumed, setResumed] = useState(start.resumed);
  const [simple, setSimple] = useState(() => read(MODE_STORAGE) === "simple");
  const [campaignId, setCampaignId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const result = useMemo(() => evaluateDraft(draft), [draft]);
  const mine = useApi(() => getMyCampaigns(), []);
  const campaigns = (mine.data?.campaigns ?? [])
    .filter((campaign) => campaign.status !== "ended" && (!campaign.gameId || campaign.gameId === gameId))
    .map((campaign) => ({ id: campaign.id, name: campaign.playGroupName ? `${campaign.name} · ${campaign.playGroupName}` : campaign.name }));
  usePaperFonts("vampire");

  useEffect(() => {
    write(STORAGE(userId), JSON.stringify({ ...draft, step }));
  }, [draft, step, userId]);

  // En mode simple, l'écran défile dans l'app : chaque étape repart du haut.
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    if (simple) host.current?.scrollIntoView({ block: "start" });
  }, [step, simple]);

  const quit = () => navigate(gameId ? `/characters?game=${gameId}` : "/characters", { replace: true });

  async function create() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const { name, values } = vampireSheetValues(draft, result, i18n.language.startsWith("fr"));
      const { id } = await createCharacter({ templateId: VAMPIRE_TEMPLATE_ID, gameId: gameId ?? undefined, name, values, ...(campaignId ? { campaignId } : {}) });
      write(STORAGE(userId), null);
      navigate(`/characters/${id}?mode=sheet`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
      setBusy(false);
    }
  }

  const scene = (
    <div ref={host} className="vampire-host">
      <div className="vampire-host__tokens">
        <VampireScene
          draft={draft}
          setDraft={setDraft}
          result={result}
          t={((key, values) => t(`characters.wizard.vampire.${key}`, values)) as VampireText}
          step={step}
          go={(target) => {
            setStep(target);
            setError(null);
          }}
          simple={simple}
          onSimple={(value) => {
            setSimple(value);
            write(MODE_STORAGE, value ? "simple" : "scene");
          }}
          resumed={resumed}
          onRestart={() => {
            if (!window.confirm(t("characters.wizard.vampire.restartConfirm"))) return;
            setDraft(emptyDraft());
            setResumed(false);
            setStep("clan");
          }}
          onQuit={quit}
          onCreate={create}
          busy={busy}
          campaigns={campaigns}
          campaignId={campaignId}
          onCampaign={setCampaignId}
        />
        {error && (
          <p role="alert" className="vampire-host__error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
  // La scène couvre tout l'écran, barre d'onglets comprise.
  return simple ? scene : createPortal(scene, document.body);
}

export function VampireWizardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  if (user)
    return (
      <div className="screen">
        <Wizard key={user.id} userId={user.id} />
      </div>
    );
  return (
    <div className="screen">
      <BackHeader title={t("characters.wizard.vampire.label")} />
      <div className="card gate">
        <div className="gate__icon">
          <LockIcon size={30} />
        </div>
        <h2 className="gate__title">{t("common.loginRequiredTitle")}</h2>
        <Link to="/login" className="btn btn--grad btn--block">
          {t("common.signIn")}
        </Link>
      </div>
    </div>
  );
}
