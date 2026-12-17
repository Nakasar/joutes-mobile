import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { config } from "../../config";
import {
  cancelInvitation,
  deleteCampaign,
  disableInviteLink,
  inviteToCampaign,
  remindInvitation,
  removeMember,
  renewInviteLink,
  updateCampaign,
  type CampaignPage,
} from "../../api/campaigns";
import { currentLocale } from "../../i18n";
import { CopyIcon } from "../icons";
import { InvitePicker, MemberAvatar, refusedLine, type Invitee } from "./CampaignBits";

const formatDate = (iso: string) => new Date(iso).toLocaleDateString(currentLocale(), { day: "numeric", month: "short", year: "numeric" });

type Member = Extract<CampaignPage, { kind: "member" }>;

/** L'onglet Joueurs : qui joue, qui est invité, le lien, et ce que le MJ peut y faire. */
export function PlayersView({ data, userId, onChange }: { data: Member; userId: string; onChange: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { campaign, role, table, invitations, link, seats } = data;
  const [invitees, setInvitees] = useState<Invitee[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const members = campaign.members ?? [];
  const room = seats ? Math.max(0, seats.limit - seats.taken) : 0;
  const linkUrl = link ? `${config.webUrl}/campaigns/join/${link.token}` : null;

  async function act(run: () => Promise<unknown>, done?: string, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await run();
      if (done) setNotice(done);
      onChange();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function leaveOrDelete(kind: "leave" | "delete") {
    if (!window.confirm(kind === "leave" ? `${t("campaigns.players.confirmLeave")}\n${t("campaigns.players.leaveHelp")}` : `${t("campaigns.players.confirmDelete")}\n${t("campaigns.players.confirmDeleteHelp")}`)) return;
    setBusy(true);
    try {
      if (kind === "leave") await removeMember(campaign.id, "me");
      else await deleteCampaign(campaign.id);
      navigate("/campaigns", { replace: true });
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  async function invite() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await inviteToCampaign(campaign.id, invitees.map((item) => item.key), message.trim() || undefined);
      // Les noms choisis, lus avant de vider la liste : le serveur ne rend que la clé envoyée.
      const refused = result.refused.map((item) => refusedLine(t, invitees, item)).join("\n");
      setInvitees([]);
      setMessage("");
      if (result.invited.length) setNotice(t("campaigns.players.invited", { count: result.invited.length }));
      if (refused) setError(refused);
      onChange();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="campaign-players">
      {notice && <p className="muted campaign-notice">{notice}</p>}
      {error && <p className="form-error">{error}</p>}
      <section className="card">
        <div className="campaign-players__head">
          <h3 className="section-label">{t("campaigns.players.atTable", { count: members.length })}</h3>
          {seats && <span className="muted">{t("campaigns.players.seats", { taken: seats.taken, limit: seats.limit })}</span>}
        </div>
        {members.map((member) => {
          const sheet = table
            .filter((entry) => entry.summary.ownerId === member.userId)
            .map((entry) => entry.summary.name)
            .join(", ");
          return (
            <div key={member.userId} className="campaign-member">
              <MemberAvatar name={member.name} avatar={member.avatar} />
              <div className="campaign-member__body">
                <p className="list-row__title">
                  {member.userId === userId ? t("campaigns.players.you") : member.name}
                  {member.isGm && <span className="chip chip--accent campaign-member__gm">{t("campaigns.gm")}</span>}
                </p>
                <p className="list-row__sub">{sheet || t("campaigns.players.noSheet")}</p>
                {role.isGm && !member.isGm && (
                  <div className="chip-set">
                    <button type="button" className="chip" disabled={busy} onClick={() => act(() => updateCampaign(campaign.id, { gmUserId: member.userId }), t("campaigns.players.gmPassed", { name: member.name }), `${t("campaigns.players.confirmGm", { name: member.name })}\n${t("campaigns.players.confirmGmHelp")}`)}>
                      {t("campaigns.players.passGm")}
                    </button>
                    <button type="button" className="chip chip--danger" disabled={busy} onClick={() => act(() => removeMember(campaign.id, member.userId), t("campaigns.players.removed", { name: member.name }), `${t("campaigns.players.confirmRemove", { name: member.name })}\n${t("campaigns.players.confirmRemoveHelp")}`)}>
                      {t("campaigns.players.remove")}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {invitations.length > 0 && (
        <section className="card">
          <h3 className="section-label">{t("campaigns.players.pending", { count: invitations.length })}</h3>
          {invitations.map((invitation) => (
            <div key={invitation.id} className="campaign-member">
              <MemberAvatar name={invitation.name} avatar={invitation.avatar} />
              <div className="campaign-member__body">
                <p className="list-row__title">{invitation.tag ?? invitation.name}</p>
                <p className="list-row__sub">{t("campaigns.players.invitedByOn", { name: invitation.invitedByName, date: formatDate(invitation.createdAt) })}</p>
                {/* Relancer demande le droit d'inviter ; annuler reste permis au MJ et à qui a envoyé l'invitation. */}
                {(role.canInvite || role.isGm || invitation.invitedById === userId) && (
                  <div className="chip-set">
                    {role.canInvite && (
                      <button type="button" className="chip" disabled={busy} onClick={() => act(() => remindInvitation(campaign.id, invitation.id), t("campaigns.players.reminded"))}>
                        {t("campaigns.players.remind")}
                      </button>
                    )}
                    {(role.isGm || invitation.invitedById === userId) && (
                      <button type="button" className="chip" disabled={busy} onClick={() => act(() => cancelInvitation(campaign.id, invitation.id))}>
                        {t("campaigns.players.cancel")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {role.canInvite && campaign.status === "active" && (
        <section className="card">
          <h3 className="section-label">{t("campaigns.players.invite")}</h3>
          {room === 0 && seats ? (
            <p className="muted">{seats.limit < 20 ? t("campaigns.players.fullExpert", { limit: seats.limit }) : t("campaigns.players.full", { limit: seats.limit })}</p>
          ) : (
            <>
              <InvitePicker value={invitees} onChange={setInvitees} max={room} />
              {invitees.length > 0 && (
                <>
                  <label className="field">
                    <span className="field__label">{t("campaigns.players.message")}</span>
                    <textarea rows={2} maxLength={300} value={message} onChange={(event) => setMessage(event.currentTarget.value)} />
                  </label>
                  <button type="button" className="btn btn--grad btn--block" disabled={busy} onClick={invite}>
                    {t("campaigns.players.send", { count: invitees.length })}
                  </button>
                </>
              )}
            </>
          )}
        </section>
      )}

      {role.canInvite && (
        <section className="card">
          <h3 className="section-label">{t("campaigns.players.link")}</h3>
          {link && linkUrl ? (
            <>
              <button type="button" className="campaign-link" onClick={() => navigator.clipboard.writeText(linkUrl).then(() => setNotice(t("campaigns.players.copied")), () => {})}>
                <span className="campaign-link__url">{linkUrl}</span>
                <CopyIcon size={16} />
              </button>
              <p className="muted">{t("campaigns.players.linkInfo", { date: formatDate(link.expiresAt), count: link.uses })}</p>
            </>
          ) : (
            <p className="muted">{t("campaigns.players.noLink")}</p>
          )}
          {role.isGm && (
            <div className="chip-set">
              <button type="button" className="chip" disabled={busy} onClick={() => act(() => renewInviteLink(campaign.id))}>
                {link ? t("campaigns.players.newLink") : t("campaigns.players.createLink")}
              </button>
              {link && (
                <button type="button" className="chip" disabled={busy} onClick={() => act(() => disableInviteLink(campaign.id))}>
                  {t("campaigns.players.disableLink")}
                </button>
              )}
            </div>
          )}
          {role.isGm && (
            <label className="toggle-row campaign-toggle">
              <input type="checkbox" checked={Boolean(campaign.invitesByPlayers)} disabled={busy} onChange={(event) => act(() => updateCampaign(campaign.id, { invitesByPlayers: event.currentTarget.checked }))} />
              <span>{t("campaigns.players.playersInvite")}</span>
            </label>
          )}
        </section>
      )}

      <section className="card">
        <h3 className="section-label">{t("campaigns.players.campaign")}</h3>
        {role.isGm ? (
          <>
            <p className="muted">{campaign.status === "active" ? t("campaigns.players.endHelp") : t("campaigns.players.reopenHelp")}</p>
            <button type="button" className="btn btn--outline btn--block" disabled={busy} onClick={() => act(() => updateCampaign(campaign.id, { status: campaign.status === "active" ? "ended" : "active" }))}>
              {campaign.status === "active" ? t("campaigns.players.end") : t("campaigns.players.reopen")}
            </button>
            <button type="button" className="btn btn--danger btn--block" style={{ marginTop: 8 }} disabled={busy} onClick={() => leaveOrDelete("delete")}>
              {t("campaigns.players.delete")}
            </button>
          </>
        ) : (
          <>
            <p className="muted">{t("campaigns.players.leaveHelp")}</p>
            <button type="button" className="btn btn--outline btn--block" disabled={busy} onClick={() => leaveOrDelete("leave")}>
              {t("campaigns.players.leave")}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
