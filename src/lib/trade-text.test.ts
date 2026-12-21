import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyTradeText, formatTradeLine, parseTradeText } from "./trade-text.ts";

describe("offre d'échange en texte", () => {
  it("lit la quantité, l'extension et le numéro", () => {
    const { lines, ignored } = parseTradeText("2 Jinx (OGN) 30\n// commentaire\n\nx3 Vi\n0 Rien");
    assert.deepEqual(lines, [
      { quantity: 2, name: "Jinx", setCode: "OGN", collectorNumber: "30" },
      { quantity: 3, name: "Vi" },
    ]);
    assert.deepEqual(ignored, ["0 Rien"]);
    assert.equal(formatTradeLine(lines[0]), "2 Jinx (OGN) 30");
  });
  it("plafonne les exemplaires à 99", () => {
    assert.equal(parseTradeText("90 Jinx\n90 Jinx").lines[0].quantity, 99);
  });
  it("sépare les cartes trouvées, inconnues et en trop", () => {
    const { lines } = parseTradeText("1 Jinx (OGN)\n2 Jinx\n1 Vi\n1 Inconnue");
    const known: Record<string, string> = { Jinx: "jinx", Vi: "vi" };
    const applied = applyTradeText(lines, (line) => (known[line.name] ? { key: known[line.name] } : undefined), 1);
    assert.deepEqual(applied.entries, [{ card: { key: "jinx" }, quantity: 3 }]);
    assert.deepEqual(applied.unmatched, ["1 Inconnue"]);
    assert.equal(applied.dropped, 1);
  });
});
