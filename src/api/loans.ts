import { api } from "./client";
import { endpoints } from "./endpoints";
import type {
  Loan,
  LoanBorrower,
  LoanItemType,
  LoanRequest,
  LoansOverview,
  SocialOwner,
} from "./types";

/**
 * Prêts suivis (cartes et produits) et demandes d'emprunt.
 *
 * Rien n'est mis en cache : un prêt se rend ou se crée d'une touche, et une
 * réponse gardée en réserve montrerait un exemplaire encore prêté.
 */

export interface LendInput {
  itemType: LoanItemType;
  entryId: string;
  /** Exemplaire d'un groupe de jeu : c'est le groupe qui prête. */
  playGroupId?: string;
  gameSlug?: string;
  /** Un joueur Joutes, ami ou membre d'un groupe commun… */
  borrowerUserId?: string;
  /** …ou quelqu'un sans compte, par son nom. */
  borrowerName?: string;
  /** `YYYY-MM-DD` */
  lentAt?: string;
  dueAt?: string;
  note?: string;
  remind?: boolean;
}

export function getLoans(): Promise<LoansOverview> {
  return api.get<LoansOverview>(endpoints.loans.list);
}

export function lend(input: LendInput): Promise<Loan> {
  return api.post<Loan>(endpoints.loans.list, input);
}

/** Rendre un prêt, ou un ancien « prêté à » (`legacy:…`). */
export function returnLoan(loanId: string): Promise<{ success: true }> {
  return api.post<{ success: true }>(endpoints.loans.returnLoan(loanId));
}

/** Rendre un exemplaire, sans connaître son prêt. */
export function returnEntry(input: {
  itemType: LoanItemType;
  entryId: string;
  playGroupId?: string;
}): Promise<{ success: true }> {
  return api.post<{ success: true }>(endpoints.loans.returnEntry, input);
}

/** Relancer l'emprunteur (une fois par jour au plus ; 429 sinon). */
export function remindBorrower(loanId: string): Promise<{ success: true }> {
  return api.post<{ success: true }>(endpoints.loans.remind(loanId));
}

export function searchBorrowers(
  q: string,
  playGroupId?: string,
): Promise<{ people: LoanBorrower[] }> {
  return api.get<{ people: LoanBorrower[] }>(endpoints.loans.borrowers, {
    q,
    playGroupId,
  });
}

export function requestLoan(input: {
  ownerId: string;
  itemType: LoanItemType;
  itemId: string;
  gameSlug?: string;
  wantedUntil?: string;
  message?: string;
}): Promise<LoanRequest> {
  return api.post<LoanRequest>(endpoints.loans.requests, input);
}

/** Le propriétaire accepte (le prêt se crée) ou refuse ; le demandeur annule. */
export function answerLoanRequest(
  requestId: string,
  action: "accept" | "decline" | "cancel",
  options: { dueAt?: string; remind?: boolean } = {},
): Promise<unknown> {
  return api.post(endpoints.loans.request(requestId), { action, ...options });
}

export type OwnershipTarget =
  | { itemType: "card"; cardId: string }
  | { itemType: "product"; gameSlug: string; productId: string; anyLanguage?: boolean };

export function getSocialOwnership(
  target: OwnershipTarget,
): Promise<{ owners: SocialOwner[] }> {
  return api.get<{ owners: SocialOwner[] }>(
    endpoints.socialOwnership,
    target.itemType === "card"
      ? { itemType: "card", cardId: target.cardId }
      : {
          itemType: "product",
          game: target.gameSlug,
          productId: target.productId,
          anyLanguage: target.anyLanguage ? "1" : undefined,
        },
  );
}
