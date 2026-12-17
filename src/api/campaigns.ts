import { api } from "./client";
import { endpoints } from "./endpoints";
import type { CharacterSummary } from "./characters";

/**
 * Campagnes de jeu de rôle entre amis : sans groupe de jeu, le MJ y invite des
 * joueurs Joutes. Les campagnes de groupe s'ouvrent dans leur groupe sur le site.
 */

export interface CampaignMember {
  userId: string;
  name: string;
  tag?: string;
  avatar?: string;
  isGm: boolean;
  joinedAt: string;
}

export interface Campaign {
  id: string;
  playGroupId?: string;
  playGroupName?: string;
  friends: boolean;
  name: string;
  gameId?: string;
  gameSlug?: string;
  gameName?: string;
  gmUserId: string;
  gmName?: string;
  status: "active" | "ended";
  sessionCount: number;
  members?: CampaignMember[];
  invitesByPlayers?: boolean;
  /** La prochaine séance, si le MJ l'a fixée ; « Clore la séance » l'efface. */
  nextSession?: CampaignNextSession;
}

/** La date de la prochaine séance (instants ISO, en UTC). */
export interface CampaignNextSession {
  startsAt: string;
  endsAt: string;
  place?: string;
}

/**
 * Une séance de campagne dans l'agenda (accueil, événements) : seulement
 * celles où je joue ou que je mène. `GET /feed` les sert dans `campaignSessions`.
 */
export interface CampaignSessionItem extends CampaignNextSession {
  campaignId: string;
  campaignName: string;
  /** Le numéro de cette séance : celles déjà closes, plus un. */
  session: number;
  isGm: boolean;
  friends: boolean;
  playGroupId?: string;
  playGroupName?: string;
  gameId?: string;
  gameName?: string;
  gameSlug?: string;
  gameIcon?: string;
  /** La page de la campagne sur le site. */
  href: string;
}

export interface CampaignRole {
  member: boolean;
  isGm: boolean;
  canManage: boolean;
  canInvite: boolean;
}

export interface CampaignInvitation {
  id: string;
  campaignId: string;
  userId: string;
  name: string;
  tag?: string;
  avatar?: string;
  invitedById: string;
  invitedByName: string;
  message?: string;
  createdAt: string;
}

export interface CampaignPreview {
  id: string;
  name: string;
  gameId?: string;
  gameName?: string;
  gameSlug?: string;
  gmName: string;
  sessionCount: number;
  players: { name: string; avatar?: string }[];
}

export interface MyCampaignInvitation extends CampaignInvitation {
  campaign: CampaignPreview;
}

export type TableField =
  | { key: string; label: string; kind: "gauge"; current: number; max: number | null; temp: number; inverted: boolean; color?: string }
  | { key: string; label: string; kind: "dots"; current: number; max: number; color?: string }
  | { key: string; label: string; kind: "text"; text: string };

export interface TableCharacter {
  summary: CharacterSummary;
  fields: TableField[];
}

export interface InviteLink {
  token: string;
  expiresAt: string;
  uses: number;
}

export type CampaignPage =
  | {
      kind: "member";
      campaign: Campaign;
      role: CampaignRole;
      table: TableCharacter[];
      invitations: CampaignInvitation[];
      link: InviteLink | null;
      seats: { taken: number; limit: number } | null;
    }
  | { kind: "invited"; invitation: MyCampaignInvitation };

export interface InviteOutcome {
  invited: CampaignInvitation[];
  refused: { identifier: string; reason: string }[];
}

export function getMyCampaigns(): Promise<{ campaigns: Campaign[]; invitations: MyCampaignInvitation[] }> {
  return api.get(endpoints.campaigns.list);
}

export function getCampaignPage(campaignId: string): Promise<CampaignPage> {
  return api.get(endpoints.campaigns.detail(campaignId));
}

/** `invitees` : identifiants de comptes (amis) ou pseudo#1234. */
export function createCampaign(input: { name: string; gameId?: string; invitees?: string[]; message?: string; link?: boolean }): Promise<{ campaign: Campaign } & InviteOutcome> {
  return api.post(endpoints.campaigns.list, input);
}

export function updateCampaign(campaignId: string, input: { gmUserId?: string; status?: "active" | "ended"; invitesByPlayers?: boolean }): Promise<Campaign> {
  return api.put(endpoints.campaigns.detail(campaignId), input);
}

export function deleteCampaign(campaignId: string): Promise<unknown> {
  return api.delete(endpoints.campaigns.detail(campaignId));
}

export function respondToInvitation(campaignId: string, accept: boolean, characterId?: string): Promise<{ attached?: boolean }> {
  return api.post(endpoints.campaigns.respond(campaignId), { accept, ...(characterId ? { characterId } : {}) });
}

export function previewInviteLink(token: string): Promise<{ campaign: CampaignPreview; member: boolean }> {
  return api.get(endpoints.campaigns.join(token));
}

export function joinByLink(token: string, characterId?: string): Promise<{ campaign: { id: string }; attached: boolean }> {
  return api.post(endpoints.campaigns.join(token), characterId ? { characterId } : {});
}

export function inviteToCampaign(campaignId: string, invitees: string[], message?: string): Promise<InviteOutcome> {
  return api.post(endpoints.campaigns.invitations(campaignId), { invitees, ...(message ? { message } : {}) });
}

export function cancelInvitation(campaignId: string, invitationId: string): Promise<unknown> {
  return api.delete(endpoints.campaigns.invitation(campaignId, invitationId));
}

export function remindInvitation(campaignId: string, invitationId: string): Promise<unknown> {
  return api.post(endpoints.campaigns.remind(campaignId, invitationId));
}

/** Retire un joueur (MJ) ; `me` pour quitter la campagne. */
export function removeMember(campaignId: string, userId: string | "me"): Promise<unknown> {
  return api.delete(endpoints.campaigns.member(campaignId, userId));
}

export function renewInviteLink(campaignId: string): Promise<InviteLink> {
  return api.post(endpoints.campaigns.link(campaignId));
}

export function disableInviteLink(campaignId: string): Promise<unknown> {
  return api.delete(endpoints.campaigns.link(campaignId));
}

export function closeCampaignSession(campaignId: string, input: { xp?: number; label?: string }): Promise<{ session: number; characters: number }> {
  return api.post(endpoints.campaigns.closeSession(campaignId), input);
}

/** Fixe ou déplace la prochaine séance (MJ, ou administrateur du groupe). */
export function setNextSession(campaignId: string, input: { startsAt: string; endsAt: string; place?: string; notify?: boolean }): Promise<Campaign> {
  return api.put(endpoints.campaigns.nextSession(campaignId), input);
}

export function clearNextSession(campaignId: string): Promise<Campaign> {
  return api.delete(endpoints.campaigns.nextSession(campaignId));
}

/** Pose une de mes fiches à la table de la campagne. */
export function placeCharacter(characterId: string, campaignId: string): Promise<unknown> {
  return api.put(endpoints.characters.detail(characterId), { campaignId });
}
