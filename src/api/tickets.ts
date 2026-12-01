import { api } from "./client";
import { endpoints } from "./endpoints";

/**
 * Billets des inscriptions et accueil des évènements (routes du site
 * `/api/events/{id}/ticket` et `/api/events/{id}/check-in`). Les règles
 * (validité, qui peut pointer) vivent côté serveur.
 */

export interface EventTicket {
  /** Code brut, porté par le QR (`https://joutes.app/b/<code>`). */
  code: string;
  /** « 7QK4-MZ2X » */
  display: string;
  validity: "valid" | "pending";
  holder: { name: string; avatar?: string };
  checkedInAt?: string;
  event: {
    id: string;
    name: string;
    startDateTime: string;
    endDateTime: string;
    place?: string;
    price?: number;
  };
}

export function getMyTicket(eventId: string): Promise<{ ticket: EventTicket }> {
  return api.get<{ ticket: EventTicket }>(endpoints.events.ticket(eventId));
}

/** Nouveau code : l'ancien QR ne vaut plus rien. */
export function regenerateMyTicket(eventId: string): Promise<{ ticket: EventTicket }> {
  return api.post<{ ticket: EventTicket }>(endpoints.events.ticket(eventId), {});
}

export interface CheckInParticipant {
  id: string;
  name: string;
  avatar?: string;
  type: "user" | "guest";
  registrationStatus: "REGISTERED" | "PRE_REGISTERED" | "EXCLUDED" | "NOT_REGISTERED";
  registeredAt?: string;
  checkedInAt?: string;
  checkedInMethod?: "scan" | "manual";
}

export interface CheckInBoard {
  participants: CheckInParticipant[];
  present: number;
  total: number;
  tournamentId?: string;
}

export type CheckInOutcome =
  | { kind: "checked-in"; participant: CheckInParticipant }
  | { kind: "already"; participant: CheckInParticipant }
  | { kind: "pending"; participant: CheckInParticipant }
  | { kind: "other-event"; event: { id: string; name: string; startDateTime: string } }
  | { kind: "invalid"; reason: "not-registered" | "excluded"; participant: CheckInParticipant }
  | { kind: "full" }
  | { kind: "unknown" };

export function getCheckInBoard(eventId: string): Promise<CheckInBoard> {
  return api.get<CheckInBoard>(endpoints.events.checkIn(eventId));
}

/** Un billet scanné ou tapé (l'adresse du QR ou le code). */
export function checkInByCode(eventId: string, code: string): Promise<{ outcome: CheckInOutcome }> {
  return api.post<{ outcome: CheckInOutcome }>(endpoints.events.checkIn(eventId), { code });
}

/** Pointage à la main ; `approve` valide d'abord une pré-inscription. */
export function checkInParticipant(
  eventId: string,
  participantId: string,
  approve = false,
): Promise<{ outcome: CheckInOutcome }> {
  return api.post<{ outcome: CheckInOutcome }>(endpoints.events.checkIn(eventId), { participantId, approve });
}

export function undoCheckIn(eventId: string, participantId: string): Promise<{ success: boolean }> {
  return api.delete<{ success: boolean }>(endpoints.events.checkIn(eventId), { participantId });
}
