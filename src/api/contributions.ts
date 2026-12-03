import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * Contributions au catalogue : proposer un produit (depuis un code-barres
 * inconnu), corriger une fiche, et suivre ses propositions. La relecture reste
 * sur le site ; les règles (rang, confiance, suspension) sont celles du serveur.
 */

export type FieldValue = string | number | boolean | string[];

export interface ProductSnapshot {
  name: string;
  kind: string;
  setCode?: string;
  image?: string;
  text?: string;
  attributes: Record<string, FieldValue>;
}

export type ProposalFieldType = "string" | "number" | "boolean" | "list" | "text";

export interface ProposalField {
  key: string;
  type: ProposalFieldType;
  suggestions?: string[];
  barcode?: boolean;
}

/** Ce que le formulaire doit savoir de la fiche, du jeu et de son auteur. */
export interface ProposalContext {
  game: { id: string; name: string; slug: string; profile: string };
  product?: { id: string; name: string; snapshot: ProductSnapshot };
  fields: ProposalField[];
  lockedPaths: string[];
  mineOpen: boolean;
  direct: boolean;
  suspended: boolean;
}

export type ProposalKind =
  | "product.create"
  | "product.edit"
  | "product.cover"
  | "product.code"
  | "card.edit"
  | "card.translation"
  | "errata";

export type ProposalStatus = "pending" | "changesRequested" | "published" | "rejected" | "reverted" | "withdrawn";

export type ContributorRank = "page" | "squire" | "knight" | "banneret" | "herald" | "constable";

export interface FieldChange {
  before: FieldValue | null;
  after: FieldValue | null;
}

export interface Proposal {
  id: string;
  kind: ProposalKind;
  status: ProposalStatus;
  game: { id: string; name: string; slug: string };
  targetName: string;
  productId?: string;
  cardId?: string;
  lang?: string;
  changes: Record<string, FieldChange>;
  source: string;
  score: { for: number; against: number };
  points?: number;
  createdAt: string;
  decision?: { reason?: string; message?: string; dueAt?: string };
}

export interface ContributorStanding {
  reputation: number;
  rank: ContributorRank;
  next: ContributorRank | null;
  toNext: number;
  ratio: number;
  published: number;
  reviews: number;
  trusted: boolean;
  suspended: boolean;
  canReview: boolean;
}

export interface MyContributionsPage {
  items: Proposal[];
  next: string | null;
  /** Seulement avec la première page. */
  standing?: ContributorStanding;
  counts?: Partial<Record<ProposalStatus, number>>;
}

export interface ProposeOutcome {
  id: string;
  status: ProposalStatus;
  kind: ProposalKind;
  direct: boolean;
  points: number;
  fields: number;
}

export function getProposalContext(gameSlug: string, productId?: string): Promise<ProposalContext> {
  return api.get<ProposalContext>(endpoints.contributions.list, { view: "context", game: gameSlug, product: productId });
}

export function proposeProduct(input: {
  gameId: string;
  productId?: string;
  /** Appliquée sur la fiche en place : un attribut absent reste tel quel, `null` le vide. */
  snapshot: Omit<ProductSnapshot, "attributes"> & { attributes: Record<string, FieldValue | null> };
  source: string;
  message?: string;
  addToCollection?: boolean;
}): Promise<ProposeOutcome> {
  return api.post<ProposeOutcome>(endpoints.contributions.list, { type: "product", ...input });
}

export function listMyContributions(cursor?: string | null): Promise<MyContributionsPage> {
  return api.get<MyContributionsPage>(endpoints.contributions.list, { cursor: cursor ?? undefined });
}

export function withdrawContribution(proposalId: string): Promise<{ ok: true }> {
  return api.delete<{ ok: true }>(endpoints.contributions.detail(proposalId));
}

/** Dépose une couverture proposée ; rend son adresse, à mettre dans la fiche. */
export async function uploadContributionImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const { url } = await api.upload<{ url: string }>(endpoints.contributions.upload, form);
  return url;
}
