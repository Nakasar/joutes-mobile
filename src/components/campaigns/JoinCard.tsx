import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { joinByLink, respondToInvitation, type CampaignPreview } from "../../api/campaigns";
import { CharacterChoice, MemberAvatar, type CharacterPick } from "./CampaignBits";

/**
 * L'invitation à une campagne entre amis, reçue (`invitation`) ou ouverte par
 * un lien (`token`) : qui invite, avec qui, et la fiche à amener.
 */
export function JoinCard({
  campaign,
  invitation,
  token,
  onDone,
}: {
  campaign: CampaignPreview;
  invitation?: { invitedByName: string; message?: string };
  token?: string;
  /** Entré : `notice` dit, s'il y a lieu, que la fiche n'a pas pu être posée. */
  onDone?: (notice?: string) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [pick, setPick] = useState<CharacterPick>("later");
  const [busy, setBusy] = useState<"join" | "decline" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const host = invitation?.invitedByName || campaign.gmName;
  const others = campaign.players.filter((player) => player.name !== campaign.gmName);

  async function join() {
    setBusy("join");
    setError(null);
    try {
      const characterId = pick !== "new" && pick !== "later" ? pick : undefined;
      const result = token ? await joinByLink(token, characterId) : await respondToInvitation(campaign.id, true, characterId);
      const notice = characterId && !result.attached ? t("campaigns.join.notAttached") : undefined;
      if (pick === "new") navigate(campaign.gameId ? `/characters?new=1&game=${campaign.gameId}` : "/characters?new=1");
      else if (token) navigate(`/campaigns/${campaign.id}`, { replace: true, state: notice ? { notice } : undefined });
      else onDone?.(notice);
      // Les boutons restent désactivés pendant que la page se recharge : l'invitation est déjà consommée.
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(null);
    }
  }

  async function decline() {
    setBusy("decline");
    setError(null);
    try {
      await respondToInvitation(campaign.id, false);
      navigate("/campaigns", { replace: true });
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(null);
    }
  }

  return (
    <section className="card campaign-join">
      <div className="campaign-join__head">
        <MemberAvatar name={host} />
        <div>
          <p className="muted">{t("campaigns.join.invites", { name: host })}</p>
          <h2 className="campaign-join__title">{campaign.name}</h2>
          <p className="muted">{[campaign.gameName, t("campaigns.gmName", { name: campaign.gmName })].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {others.length > 0 && <p className="muted">{t("campaigns.join.with", { names: others.map((player) => player.name).join(", ") })}</p>}
      {invitation?.message && (
        <blockquote className="campaign-join__message">{t("campaigns.join.message", { message: invitation.message, name: invitation.invitedByName })}</blockquote>
      )}
      <h3 className="section-label">{t("campaigns.join.character")}</h3>
      <CharacterChoice gameId={campaign.gameId} campaignId={campaign.id} value={pick} onChange={setPick} />
      <p className="muted">{t("campaigns.join.privacy")}</p>
      {error && <p className="form-error">{error}</p>}
      <button type="button" className="btn btn--grad btn--block" disabled={busy !== null} onClick={join}>
        {busy === "join" ? t("common.saving") : t("campaigns.join.join")}
      </button>
      {!token && (
        <button type="button" className="btn btn--outline btn--block" style={{ marginTop: 8 }} disabled={busy !== null} onClick={decline}>
          {t("campaigns.join.decline")}
        </button>
      )}
    </section>
  );
}
