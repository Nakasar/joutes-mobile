import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { JOUTES_HOSTS, barcodeLookupValues, normalizeBarcode, parseProductLink } from "./barcode.ts";

describe("normalizeBarcode", () => {
  it("reconnaît un ISBN, avec ou sans tirets, à 10 ou 13 chiffres", () => {
    const isbn = { code: "9782070360024", attribute: "isbn" };
    assert.deepEqual(normalizeBarcode("978-2-07-036002-4"), isbn);
    assert.deepEqual(normalizeBarcode("2070360024"), isbn);
    assert.deepEqual(normalizeBarcode("080442957X"), { code: "9780804429573", attribute: "isbn" });
  });
  it("complète un UPC américain en EAN-13, et retrouve les deux formes", () => {
    const barcode = normalizeBarcode("036000291452");
    assert.deepEqual(barcode, { code: "0036000291452", attribute: "ean" });
    assert.deepEqual(barcodeLookupValues(barcode!), ["0036000291452", "036000291452"]);
  });
  it("écarte une lecture de travers", () => {
    assert.equal(normalizeBarcode("9782070360025"), null);
    assert.equal(normalizeBarcode("12345"), null);
    assert.equal(normalizeBarcode("bonjour"), null);
  });
});

describe("parseProductLink", () => {
  it("lit une fiche produit de Joutes, pas celle d'un autre site", () => {
    assert.deepEqual(parseProductLink("https://www.joutes.app/en/games/swu/products?product=p1", JOUTES_HOSTS), { gameSlug: "swu", productId: "p1" });
    assert.equal(parseProductLink("https://exemple.com/games/swu/products?product=p1", JOUTES_HOSTS), null);
    assert.equal(parseProductLink("https://joutes.app/games/swu/products", JOUTES_HOSTS), null);
  });
});
