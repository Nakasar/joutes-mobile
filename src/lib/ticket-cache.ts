import type { EventTicket } from "../api/tickets";

/**
 * Les billets gardés sur l'appareil, pour les montrer à l'accueil sans réseau
 * (salle en sous-sol, forfait épuisé). Un billet est réécrit à chaque lecture
 * réussie, et oublié quand le serveur dit qu'il n'y en a plus (désinscription).
 */

const PREFIX = "joutes.ticket.";

export function saveTicket(eventId: string, ticket: EventTicket): void {
  try {
    localStorage.setItem(PREFIX + eventId, JSON.stringify(ticket));
  } catch {
    // Stockage plein ou refusé : le billet reste affiché, seulement pas gardé.
  }
}

export function loadTicket(eventId: string): EventTicket | null {
  try {
    const raw = localStorage.getItem(PREFIX + eventId);
    return raw ? (JSON.parse(raw) as EventTicket) : null;
  } catch {
    return null;
  }
}

export function forgetTicket(eventId: string): void {
  try {
    localStorage.removeItem(PREFIX + eventId);
  } catch {
    // Rien à faire.
  }
}

/** L'adresse que porte le QR d'un billet. */
export function ticketUrl(webUrl: string, code: string): string {
  return `${webUrl.replace(/\/$/, "")}/b/${code}`;
}
