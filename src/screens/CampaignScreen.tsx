import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { closeCampaignSession, getCampaignPage, placeCharacter, previewInviteLink, type CampaignPage, type TableCharacter } from "../api/campaigns";
import { BackHeader } from "../components/BackHeader";
import { CharacterChoice, MemberAvatar, type CharacterPick } from "../components/campaigns/CampaignBits";
import { JoinCard } from "../components/campaigns/JoinCard";
import { PlayersView } from "../components/campaigns/PlayersView";
import { NextSessionBlock, PlanSessionSheet } from "../components/campaigns/NextSession";
import { JournalProvider, JournalView } from "../components/characters/Journal";
import { sheetColor } from "../components/characters/SheetFieldView";
import { LockIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../store/auth";
import { config } from "../config";

type Member = Extract<CampaignPage, { kind: "member" }>;
type Pane = "table" | "journal" | "players";

/** Une fiche de la tablée : nom, joueur, et ses champs « tablée » (PV, états…). */
function TableRow({ entry }: { entry: TableCharacter }) {
  const { t } = useTranslation();
  const { summary, fields } = entry;
  return (
    <Link to={`/characters/${summary.id}?mode=sheet`} className="list-card campaign-table-row">
      <div className="campaign-table-row__head">
        <span className="sheet-portrait sheet-portrait--small">{summary.portrait ? <img src={summary.portrait} alt="" /> : (summary.name || "?").slice(0, 1).toUpperCase()}</span>
        <div>
          <p className="list-row__title">{summary.name || t("characters.unnamed")}</p>
          <p className="list-row__sub">{[summary.subtitle, summary.ownerName].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {fields.length > 0 && (
        <dl className="campaign-table-row__fields">
          {fields.map((field) => (
            <div key={field.key} className="campaign-table-row__field">
              <dt>{field.label}</dt>
              <dd>
                {field.kind === "gauge" ? (
                  <span className="campaign-gauge">
                    {field.max ? (
                      <span className="progress">
                        <span className="progress__bar" style={{ width: `${Math.max(0, Math.min(100, (field.current / field.max) * 100))}%`, background: sheetColor(field.color, field.inverted ? "amber" : "green") }} />
                      </span>
                    ) : null}
                    {field.current}
                    {field.max ? ` / ${field.max}` : ""}
                  </span>
                ) : field.kind === "dots" ? (
                  `${field.current} / ${field.max}`
                ) : (
                  field.text || "—"
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Link>
  );
}

function PlaceSheet({ data, onClose, onDone }: { data: Member; onClose: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [pick, setPick] = useState<CharacterPick>("later");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { campaign } = data;

  async function place() {
    if (pick === "new") {
      navigate(campaign.gameId ? `/characters?new=1&game=${campaign.gameId}` : "/characters?new=1");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await placeCharacter(pick, campaign.id);
      onDone();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("campaigns.page.place")}</h2>
          <p className="muted">{t("campaigns.page.placeHelp")}</p>
          <CharacterChoice gameId={campaign.gameId} campaignId={campaign.id} value={pick} onChange={setPick} />
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn btn--grad btn--block" style={{ marginTop: 10 }} disabled={busy || pick === "later"} onClick={place}>
            {pick === "new" ? t("campaigns.page.createCharacter") : t("campaigns.page.placeConfirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

function CloseSessionSheet({ data, onClose, onDone }: { data: Member; onClose: () => void; onDone: (text: string) => void }) {
  const { t } = useTranslation();
  const [label, setLabel] = useState("");
  const [xp, setXp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Le serveur veut un entier positif ou nul : on le vérifie avant d'envoyer.
  const xpValue = xp.trim() ? Number(xp) : 0;
  const xpValid = Number.isInteger(xpValue) && xpValue >= 0 && xpValue <= 1_000_000;

  async function submit() {
    if (!xpValid) return;
    setBusy(true);
    setError(null);
    try {
      const result = await closeCampaignSession(data.campaign.id, { ...(xpValue ? { xp: xpValue } : {}), ...(label.trim() ? { label: label.trim() } : {}) });
      onDone(t("campaigns.page.sessionClosed", { session: result.session, count: result.characters }));
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("campaigns.page.closeSession")}</h2>
          <p className="muted">{t("campaigns.page.closeSessionHelp", { count: data.table.length })}</p>
          <label className="field">
            <span className="field__label">{t("campaigns.page.sessionLabel")}</span>
            <input value={label} maxLength={80} placeholder={t("campaigns.page.sessionDefault", { session: data.campaign.sessionCount + 1 })} onChange={(event) => setLabel(event.currentTarget.value)} />
          </label>
          <label className="field">
            <span className="field__label">{t("campaigns.page.xp")}</span>
            <input type="number" min={0} step={1} inputMode="numeric" value={xp} aria-invalid={!xpValid} onChange={(event) => setXp(event.currentTarget.value)} />
          </label>
          {!xpValid && <p className="form-error">{t("campaigns.page.xpInvalid")}</p>}
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn btn--grad btn--block" disabled={busy || !xpValid} onClick={submit}>
            {t("campaigns.page.confirmClose")}
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberView({ data, userId, reload }: { data: Member; userId: string; reload: () => void }) {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab");
  const pane: Pane = tab === "journal" || tab === "players" ? tab : "table";
  const [sheet, setSheet] = useState<"place" | "close" | "plan" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { campaign, role, table } = data;
  const members = campaign.members ?? [];
  const active = campaign.status === "active";
  const mine = table.some((entry) => entry.summary.ownerId === userId);

  return (
    <>
      <section className="campaign-head">
        <p className="muted">{[campaign.gameName, t("campaigns.sessions", { count: campaign.sessionCount }), role.isGm ? t("campaigns.page.youGm") : t("campaigns.gmName", { name: campaign.gmName ?? "?" })].filter(Boolean).join(" · ")}</p>
        {!active && <span className="chip chip--danger">{t("campaigns.ended")}</span>}
        <div className="campaign-head__avatars">
          {members.slice(0, 8).map((member) => (
            <MemberAvatar key={member.userId} name={member.name} avatar={member.avatar} small />
          ))}
        </div>
        {active && (!mine || role.isGm) && (
          <div className="chip-set">
            {!mine && (
              <button type="button" className="chip chip--accent" onClick={() => setSheet("place")}>
                {t("campaigns.page.place")}
              </button>
            )}
            {role.isGm && (
              <button type="button" className="chip" onClick={() => setSheet("close")}>
                {t("campaigns.page.closeSession")}
              </button>
            )}
          </div>
        )}
      </section>
      {notice && <p className="muted campaign-notice">{notice}</p>}
      <NextSessionBlock campaign={campaign} canManage={role.canManage} isGm={role.isGm} onPlan={() => setSheet("plan")} onCloseSession={() => setSheet("close")} />
      <div className="segmented" style={{ marginBottom: 12 }}>
        {(["table", "journal", "players"] as const).map((key) => (
          <button key={key} type="button" className={`segmented__item${pane === key ? " segmented__item--active" : ""}`} onClick={() => setParams(key === "table" ? {} : { tab: key }, { replace: true })}>
            {key === "table" ? t("campaigns.page.tableTab", { count: table.length }) : key === "journal" ? t("campaigns.page.journalTab") : t("campaigns.page.playersTab", { count: Math.max(0, members.length - 1) })}
          </button>
        ))}
      </div>
      {pane === "table" && (
        <>
          {table.length === 0 && <p className="muted">{t("campaigns.page.emptyTable")}</p>}
          {table.map((entry) => (
            <TableRow key={entry.summary.id} entry={entry} />
          ))}
          <p className="muted">{role.isGm ? t("campaigns.page.gmHelp") : t("campaigns.page.playerHelp")}</p>
        </>
      )}
      {pane === "journal" && (
        <JournalProvider key={campaign.id} campaignId={campaign.id}>
          <JournalView />
        </JournalProvider>
      )}
      {pane === "players" && <PlayersView data={data} userId={userId} onChange={reload} />}
      {sheet === "place" && (
        <PlaceSheet
          data={data}
          onClose={() => setSheet(null)}
          onDone={() => {
            setSheet(null);
            setNotice(t("campaigns.page.placed"));
            reload();
          }}
        />
      )}
      {sheet === "plan" && (
        <PlanSessionSheet
          campaign={campaign}
          onClose={() => setSheet(null)}
          onDone={(text) => {
            setSheet(null);
            setNotice(text);
            reload();
          }}
        />
      )}
      {sheet === "close" && (
        <CloseSessionSheet
          data={data}
          onClose={() => setSheet(null)}
          onDone={(text) => {
            setSheet(null);
            setNotice(text);
            reload();
          }}
        />
      )}
    </>
  );
}

/** Une campagne de groupe : sa prochaine séance se lit, se fixe et se clôt ici ; le reste se tient sur le site. */
function GroupNextSession({ data, reload }: { data: Member; reload: () => void }) {
  const [planning, setPlanning] = useState(false);
  const [closing, setClosing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <>
      {notice && <p className="muted campaign-notice">{notice}</p>}
      <NextSessionBlock
        campaign={data.campaign}
        canManage={data.role.canManage}
        isGm={data.role.isGm}
        onPlan={() => setPlanning(true)}
        onCloseSession={() => setClosing(true)}
      />
      {closing && (
        <CloseSessionSheet
          data={data}
          onClose={() => setClosing(false)}
          onDone={(text) => {
            setClosing(false);
            setNotice(text);
            reload();
          }}
        />
      )}
      {planning && (
        <PlanSessionSheet
          campaign={data.campaign}
          onClose={() => setPlanning(false)}
          onDone={(text) => {
            setPlanning(false);
            setNotice(text);
            reload();
          }}
        />
      )}
    </>
  );
}

function Gate() {
  const { t } = useTranslation();
  return (
    <div className="card gate">
      <div className="gate__icon">
        <LockIcon size={30} />
      </div>
      <h2 className="gate__title">{t("common.loginRequiredTitle")}</h2>
      <Link to="/login" className="btn btn--grad btn--block">
        {t("common.signIn")}
      </Link>
    </div>
  );
}

/** Une campagne entre amis : la tablée, le journal commun, les joueurs ; ou l'invitation qui y mène. */
export function CampaignScreen() {
  const { campaignId = "" } = useParams();
  // Une autre campagne (ouverte par une notification) repart de zéro : rien de la précédente ne reste affiché.
  return <CampaignBody key={campaignId} campaignId={campaignId} />;
}

function CampaignBody({ campaignId }: { campaignId: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  // Le message laissé par l'entrée (lien, invitation) : la fiche n'a pas pu être posée.
  const [joinNotice, setJoinNotice] = useState<string | null>((location.state as { notice?: string } | null)?.notice ?? null);
  // Lu une fois : on l'ôte de l'historique pour qu'il ne revienne pas au retour sur la campagne.
  useEffect(() => {
    if ((location.state as { notice?: string } | null)?.notice) navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location.pathname, location.search, location.state, navigate]);
  const { data, loading, error, reload } = useApi(() => (isAuthenticated ? getCampaignPage(campaignId) : Promise.resolve(null)), [campaignId, isAuthenticated]);
  const title = data?.kind === "member" ? data.campaign.name : data?.kind === "invited" ? data.invitation.campaign.name : t("campaigns.title");
  return (
    <div className="screen">
      <BackHeader title={title} />
      {!isAuthenticated || !user ? (
        <Gate />
      ) : (
        <>
          <StatusView loading={loading && !data} error={error} onRetry={reload} />
          {joinNotice && <p className="form-error">{joinNotice}</p>}
          {data?.kind === "invited" && (
            <JoinCard
              campaign={data.invitation.campaign}
              invitation={data.invitation}
              onDone={(notice) => {
                setJoinNotice(notice ?? null);
                reload();
              }}
            />
          )}
          {data?.kind === "member" && !data.campaign.friends && <GroupNextSession data={data} reload={reload} />}
          {data?.kind === "member" && !data.campaign.friends && (
            // Une campagne de groupe se tient dans son groupe, sur le site.
            <section className="card">
              <p className="muted">{t("campaigns.page.groupCampaign")}</p>
              <a className="btn btn--grad btn--block" href={`${config.webUrl}/play-groups/${data.campaign.playGroupId}?view=characters&campaign=${data.campaign.id}`} target="_blank" rel="noreferrer">
                {t("campaigns.page.openGroup")}
              </a>
            </section>
          )}
          {data?.kind === "member" && data.campaign.friends && <MemberView data={data} userId={user.id} reload={reload} />}
        </>
      )}
    </div>
  );
}

/** Un lien d'invitation : la campagne, la fiche à amener, et on entre. */
export function CampaignJoinScreen() {
  const { t } = useTranslation();
  const { token = "" } = useParams();
  const { isAuthenticated } = useAuth();
  const { data, loading, error, reload } = useApi(() => (isAuthenticated ? previewInviteLink(token) : Promise.resolve(null)), [token, isAuthenticated]);
  if (data?.member) return <Navigate to={`/campaigns/${data.campaign.id}`} replace />;
  return (
    <div className="screen">
      <BackHeader title={t("campaigns.join.title")} />
      {!isAuthenticated ? (
        <Gate />
      ) : (
        <>
          <StatusView loading={loading && !data} error={error ? t("campaigns.join.expiredHelp") : null} onRetry={reload} />
          {data && !data.member && <JoinCard campaign={data.campaign} token={token} />}
        </>
      )}
    </div>
  );
}
