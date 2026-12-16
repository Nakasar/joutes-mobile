import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * Le carnet d'un personnage et le journal d'une campagne (même forme que
 * lib/types/Journal.ts du site). Une note est à son auteur seul par défaut ;
 * dans un journal, elle se partage avec la table au cas par cas.
 */
export const JOURNAL_KINDS = ["note", "npc", "place", "clue", "loot", "recap"] as const;
export type JournalKind = (typeof JOURNAL_KINDS)[number];
export type JournalVisibility = "private" | "table";

export interface JournalNote {
  id: string;
  authorId: string;
  authorName?: string;
  characterId?: string;
  characterName?: string;
  campaignId?: string;
  session?: number;
  kind: JournalKind;
  text: string;
  visibility: JournalVisibility;
  createdAt: string;
  updatedAt: string;
}

export type JournalSource = { type: "character"; id: string } | { type: "campaign"; id: string };

export interface JournalPage {
  viewerId: string;
  notes: JournalNote[];
  campaign?: {
    id: string;
    name: string;
    playGroupId: string;
    playGroupName?: string;
    gmUserId: string;
    gmName?: string;
    currentSession: number;
    isGm: boolean;
  };
  character?: { id: string; name: string };
  /** Vrai quand les plus anciennes notes n'ont pas été chargées. */
  truncated?: boolean;
}

export interface JournalChoices {
  character?: { id: string; name: string; campaignId?: string };
  campaigns: { id: string; name: string; playGroupName: string; linked: boolean }[];
}

export function getJournal(source: JournalSource): Promise<JournalPage> {
  return api.get<JournalPage>(endpoints.journal.list, source.type === "campaign" ? { campaignId: source.id } : { characterId: source.id });
}

export function getJournalChoices(characterId: string): Promise<JournalChoices> {
  return api.get<JournalChoices>(endpoints.journal.choices, { characterId });
}

export async function addJournalNote(input: {
  characterId?: string;
  campaignId?: string;
  session?: number;
  kind: JournalKind;
  text: string;
  visibility: JournalVisibility;
}): Promise<JournalNote> {
  return (await api.post<{ note: JournalNote }>(endpoints.journal.list, input)).note;
}

export async function updateJournalNote(
  noteId: string,
  patch: { text?: string; kind?: JournalKind; visibility?: JournalVisibility; campaignId?: string; session?: number },
): Promise<JournalNote> {
  return (await api.patch<{ note: JournalNote }>(endpoints.journal.note(noteId), patch)).note;
}

export function deleteJournalNote(noteId: string): Promise<unknown> {
  return api.delete(endpoints.journal.note(noteId));
}
