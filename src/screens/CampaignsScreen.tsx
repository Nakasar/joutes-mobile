import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { createCampaign, getMyCampaigns, type Campaign } from "../api/campaigns";
import { BackHeader } from "../components/BackHeader";
import { InvitePicker, MemberAvatar, refusedLine, type Invitee } from "../components/campaigns/CampaignBits";
import { CalendarIcon, ChevronIcon, LockIcon, PlusIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../store/auth";
import { config } from "../config";
import { inviteTokenFrom } from "../lib/campaign-link";
import { SESSION_ZONE } from "../lib/campaign-session";
import { currentLocale } from "../i18n";

/** Une campagne entre amis se crée ici : un nom, les invités, un lien au besoin. Le jeu se choisit sur le site. */
function CreateCampaignSheet({ onClose, gameId }: { onClose: () => void; gameId?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [invitees, setInvitees] = useState<Invitee[]>([]);
  const [message, setMessage] = useState("");
  const [link, setLink] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Créée, mais des invitations ont été refusées : on le dit avant d'ouvrir la campagne.
  const [created, setCreated] = useState<{ id: string; refused: string[] } | null>(null);

  function open(id: string) {
    onClose();
    navigate(`/campaigns/${id}${invitees.length || link ? "?tab=players" : ""}`);
  }

  async function submit() {
    if (created) {
      open(created.id);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const result = await createCampaign({
        name: name.trim(),
        ...(gameId ? { gameId } : {}),
        invitees: invitees.map((item) => item.key),
        ...(message.trim() ? { message: message.trim() } : {}),
        link,
      });
      if (result.refused?.length) {
        setCreated({ id: result.campaign.id, refused: result.refused.map((item) => refusedLine(t, invitees, item)) });
        setSaving(false);
        return;
      }
      open(result.campaign.id);
    } catch (reason) {
      setError((reason as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("campaigns.create.title")}</h2>
          <p className="muted">{t("campaigns.create.help")}</p>
          <label className="field">
            <span className="field__label">{t("campaigns.create.name")}</span>
            <input value={name} maxLength={80} onChange={(event) => setName(event.currentTarget.value)} />
          </label>
          <span className="field__label">{t("campaigns.create.invite")}</span>
          <InvitePicker value={invitees} onChange={setInvitees} max={20} />
          {invitees.length > 0 && (
            <label className="field">
              <span className="field__label">{t("campaigns.create.message")}</span>
              <textarea rows={2} maxLength={300} value={message} onChange={(event) => setMessage(event.currentTarget.value)} />
            </label>
          )}
          <label className="toggle-row campaign-toggle">
            <input type="checkbox" checked={link} onChange={(event) => setLink(event.currentTarget.checked)} />
            <span>{t("campaigns.create.link")}</span>
          </label>
          {error && <p className="form-error">{error}</p>}
          {created && (
            <div className="form-error" role="alert">
              <p>{t("campaigns.create.createdWithRefusals")}</p>
              {created.refused.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
          <button type="button" className="btn btn--grad btn--block" style={{ marginTop: 10 }} disabled={saving || !name.trim()} onClick={submit}>
            {created ? t("campaigns.create.openCampaign") : saving ? t("common.saving") : invitees.length ? t("campaigns.create.createAndInvite", { count: invitees.length }) : t("campaigns.create.create")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Rejoindre par un lien reçu ailleurs (message, Discord…) : on le colle ici. */
function JoinLinkSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const token = inviteTokenFrom(text);

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="sheet__handle" />
        <div className="sheet__body form-sheet">
          <h2 className="form-sheet__title">{t("campaigns.joinLink.title")}</h2>
          <p className="muted">{t("campaigns.joinLink.help")}</p>
          <label className="field">
            <span className="field__label">{t("campaigns.joinLink.label")}</span>
            <input value={text} autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder={`${config.webUrl}/campaigns/join/…`} onChange={(event) => setText(event.currentTarget.value)} />
          </label>
          {text.trim() && !token && <p className="form-error">{t("campaigns.joinLink.invalid")}</p>}
          <button
            type="button"
            className="btn btn--grad btn--block"
            style={{ marginTop: 10 }}
            disabled={!token}
            onClick={() => {
              onClose();
              navigate(`/campaigns/join/${token}`);
            }}
          >
            {t("campaigns.joinLink.open")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** La prochaine séance, si elle n'est pas encore finie. */
function upcoming(campaign: Campaign): Campaign["nextSession"] {
  const next = campaign.nextSession;
  return next && campaign.status === "active" && Date.parse(next.endsAt) > Date.now() ? next : undefined;
}

/** Les campagnes qui ont une séance prévue d'abord, la plus proche en tête. */
function bySession(a: Campaign, b: Campaign): number {
  const at = (campaign: Campaign) => {
    const next = upcoming(campaign);
    return next ? Date.parse(next.startsAt) : Number.POSITIVE_INFINITY;
  };
  const diff = at(a) - at(b);
  return Number.isNaN(diff) ? 0 : diff;
}

function CampaignRow({ campaign, userId }: { campaign: Campaign; userId: string }) {
  const { t } = useTranslation();
  const isGm = campaign.gmUserId === userId;
  const next = upcoming(campaign);
  const context = [campaign.gameName, campaign.playGroupName, !isGm && campaign.gmName ? t("campaigns.gmName", { name: campaign.gmName }) : null, t("campaigns.sessions", { count: campaign.sessionCount })].filter(Boolean).join(" · ");
  const body = (
    <>
      <div className="list-row__body">
        <p className="list-row__title">
          {campaign.name} <span className={`chip${isGm ? " chip--accent" : ""}`}>{campaign.status === "ended" ? t("campaigns.ended") : isGm ? t("campaigns.gm") : t("campaigns.player")}</span>
        </p>
        <p className="list-row__sub">{context}</p>
        {next && (
          <p className="list-row__sub campaign-row__next">
            <CalendarIcon size={13} />
            {[
              new Date(next.startsAt).toLocaleString(currentLocale(), { timeZone: SESSION_ZONE, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
              next.place,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
      <span className="chevron">
        <ChevronIcon size={18} />
      </span>
    </>
  );
  // Une campagne de groupe se tient dans son groupe, sur le site.
  return campaign.playGroupId ? (
    <a href={`${config.webUrl}/play-groups/${campaign.playGroupId}?view=characters&campaign=${campaign.id}`} target="_blank" rel="noreferrer" className={`list-card list-row list-row--link${campaign.status === "ended" ? " campaign-row--ended" : ""}`}>
      {body}
    </a>
  ) : (
    <Link to={`/campaigns/${campaign.id}`} className={`list-card list-row list-row--link${campaign.status === "ended" ? " campaign-row--ended" : ""}`}>
      {body}
    </Link>
  );
}

function CampaignsContent({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const [creating, setCreating] = useState(params.get("new") === "1");
  const [joining, setJoining] = useState(false);
  const { data, loading, error, reload } = useApi(() => getMyCampaigns(), []);
  const friends = (data?.campaigns ?? []).filter((campaign) => !campaign.playGroupId).sort(bySession);
  const groups = (data?.campaigns ?? []).filter((campaign) => campaign.playGroupId).sort(bySession);

  return (
    <>
      <p className="muted">{t("campaigns.subtitle")}</p>
      <StatusView loading={loading} error={error} onRetry={reload} />
      {(data?.invitations.length ?? 0) > 0 && (
        <>
          <h2 className="section-label">{t("campaigns.invitations")}</h2>
          {data?.invitations.map((invitation) => (
            <Link key={invitation.id} to={`/campaigns/${invitation.campaignId}`} className="list-card list-row list-row--link campaign-invitation">
              <MemberAvatar name={invitation.invitedByName} />
              <div className="list-row__body">
                <p className="list-row__title">{t("campaigns.invitedBy", { name: invitation.invitedByName, campaign: invitation.campaign.name })}</p>
                <p className="list-row__sub">{[invitation.campaign.gameName, t("campaigns.playersCount", { count: Math.max(0, invitation.campaign.players.length - 1) })].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="chip chip--accent">{t("campaigns.seeInvitation")}</span>
            </Link>
          ))}
        </>
      )}
      {data && (
        <>
          <h2 className="section-label">{t("campaigns.friendsTitle")}</h2>
          {friends.length === 0 && <p className="muted">{t("campaigns.friendsEmptyHelp")}</p>}
          {friends.map((campaign) => (
            <CampaignRow key={campaign.id} campaign={campaign} userId={userId} />
          ))}
          {groups.length > 0 && <h2 className="section-label">{t("campaigns.groupsTitle")}</h2>}
          {groups.map((campaign) => (
            <CampaignRow key={campaign.id} campaign={campaign} userId={userId} />
          ))}
        </>
      )}
      <button type="button" className="btn btn--grad btn--block" style={{ marginTop: 12 }} onClick={() => setCreating(true)}>
        <PlusIcon size={18} />
        {t("campaigns.newFriends")}
      </button>
      <button type="button" className="btn btn--outline btn--block" style={{ marginTop: 8 }} onClick={() => setJoining(true)}>
        {t("campaigns.joinLink.button")}
      </button>
      {creating && <CreateCampaignSheet onClose={() => setCreating(false)} gameId={params.get("game") ?? undefined} />}
      {joining && <JoinLinkSheet onClose={() => setJoining(false)} />}
    </>
  );
}

/** Mes campagnes de jeu de rôle : les invitations, celles entre amis, celles de mes groupes. */
export function CampaignsScreen() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  return (
    <div className="screen">
      <BackHeader title={t("campaigns.title")} />
      {isAuthenticated && user ? (
        <CampaignsContent userId={user.id} />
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
