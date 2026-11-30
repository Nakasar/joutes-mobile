/**
 * Codes-barres des produits : ce que lit le scanner, ramené à ce que porte le
 * catalogue. Recopie de `lib/products/barcode.ts` du site, qui fait foi (la
 * route `/products/by-code/:code` normalise de la même façon) : ici, il évite
 * seulement d'envoyer une lecture de travers.
 */

/** Ce qu'un code lu devient une fois vérifié. */
export type Barcode = {
  /** Chiffres seuls, à la longueur où le catalogue le range (13 ou 8). */
  code: string;
  /** L'attribut où un produit le porterait. */
  attribute: "isbn" | "ean";
};

/** Somme de contrôle GS1 (EAN-8, UPC-A, EAN-13) : le dernier chiffre. */
function gs1CheckDigit(body: string): number {
  // Poids 3 puis 1 en partant du chiffre le plus proche de la clé.
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const digit = Number(body[body.length - 1 - i]);
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

function hasValidGs1Check(code: string): boolean {
  return gs1CheckDigit(code.slice(0, -1)) === Number(code[code.length - 1]);
}

/** ISBN-10 (clé `X` comprise) vers ISBN-13, ou `null` si la clé est fausse. */
function isbn10To13(isbn10: string): string | null {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const char = isbn10[i];
    const value = char === "X" ? 10 : Number(char);
    if (Number.isNaN(value) || (char === "X" && i !== 9)) return null;
    sum += value * (10 - i);
  }
  if (sum % 11 !== 0) return null;

  const body = `978${isbn10.slice(0, 9)}`;
  return `${body}${gs1CheckDigit(body)}`;
}

/**
 * Un code lu (caméra, douchette, saisie) ramené à la forme du catalogue, ou
 * `null` s'il n'en est pas un.
 *
 * - espaces et tirets sont retirés (`978-2-36328-…`) ;
 * - un UPC-A (12 chiffres, produits américains) devient l'EAN-13 qu'il est
 *   déjà, précédé d'un 0 ;
 * - un ISBN-10 devient l'ISBN-13 imprimé sous le code-barres ;
 * - la clé de contrôle est vérifiée : une lecture de travers ne déclenche pas
 *   de recherche, et encore moins un ajout en rafale.
 */
export function normalizeBarcode(raw: string): Barcode | null {
  const compact = raw.trim().toUpperCase().replace(/[\s-]/g, "");

  if (/^\d{9}[\dX]$/.test(compact)) {
    const isbn13 = isbn10To13(compact);
    return isbn13 ? { code: isbn13, attribute: "isbn" } : null;
  }

  if (!/^\d+$/.test(compact)) return null;

  let code: string;
  if (compact.length === 12) code = `0${compact}`;
  else if (compact.length === 13 || compact.length === 8) code = compact;
  else return null;

  if (!hasValidGs1Check(code)) return null;

  return { code, attribute: /^97[89]/.test(code) ? "isbn" : "ean" };
}

/**
 * Les valeurs sous lesquelles un code peut être rangé. Un import range le
 * code tel quel ; une saisie à la main a pu garder les tirets d'un ISBN ou
 * retirer le 0 de tête d'un UPC.
 */
export function barcodeLookupValues(barcode: Barcode): string[] {
  const values = new Set<string>([barcode.code]);
  if (barcode.code.length === 13 && barcode.code.startsWith("0")) {
    values.add(barcode.code.slice(1));
  }
  return [...values];
}

/** Un produit de Joutes désigné par un lien (QR code). */
export type ProductLink = { gameSlug: string; productId: string };

/**
 * Le produit désigné par un lien Joutes, ou `null` si le contenu lu n'en est
 * pas un. Seuls les liens vers une fiche comptent (`?product=`), avec ou sans
 * préfixe de langue, sur le catalogue comme sur la collection : le QR code
 * d'une boîte mène presque toujours au site de l'éditeur, et celui-là ne dit
 * rien du produit.
 */
export function parseProductLink(content: string, allowedHosts: readonly string[]): ProductLink | null {
  let url: URL;
  try {
    url = new URL(content.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!allowedHosts.includes(url.hostname)) return null;

  const match = url.pathname.match(/^(?:\/[a-z]{2})?\/(?:games|collection)\/([^/]+)\/products\/?$/);
  const productId = url.searchParams.get("product");
  if (!match || !productId) return null;

  return { gameSlug: decodeURIComponent(match[1]), productId };
}

/** Domaines dont un QR code est lu comme un lien Joutes. */
export const JOUTES_HOSTS = ["joutes.app", "www.joutes.app"] as const;
