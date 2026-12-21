import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyDeckText, mergeDeckText, normalizeCardName, parseDeckText, stringifyDeckText } from "./deck-text.ts";
import { getDeckZones, isZoneCompliant, zoneCounterLabel, zoneRuleKey } from "./deck-zones.ts";

const zones = getDeckZones("riftbound");
const catalog: Record<string, string> = { jinx: "Jinx", eclat: "Éclat de Faille", rune: "Rune de Fureur" };
const idOf = (name: string) => Object.keys(catalog).find((id) => normalizeCardName(catalog[id]) === normalizeCardName(name));

describe("liste de deck en texte", () => {
  it("lit les en-têtes français et anglais, et les quantités de toutes formes", () => {
    const parsed = parseDeckText("Légende :\n1 Jinx\n\nMainDeck\n3x Éclat de Faille\n- Jinx\nRunes:\n12 Rune de Fureur", zones);
    assert.deepEqual(parsed.sections, ["legend", "maindeck", "runes"]);
    assert.deepEqual(parsed.lines.map((line) => [line.zone, line.name, line.quantity]), [
      ["legend", "Jinx", 1],
      ["maindeck", "Éclat de Faille", 3],
      ["maindeck", "Jinx", 1],
      ["runes", "Rune de Fureur", 12],
    ]);
  });
  it("fond les exemplaires listés un par un", () => {
    const parsed = parseDeckText("1 Jinx\n1 jinx\n2 Jinx", zones);
    assert.equal(parsed.lines.length, 1);
    assert.equal(parsed.lines[0].quantity, 4);
    assert.equal(parsed.lines[0].inferred, true);
  });
  it("relit ce qu'elle écrit", () => {
    const cards = { legend: [{ cardId: "jinx", quantity: 1 }], maindeck: [{ cardId: "eclat", quantity: 3 }] };
    const text = stringifyDeckText(cards, zones, (id) => catalog[id]);
    const applied = applyDeckText(parseDeckText(text, zones), idOf);
    assert.deepEqual(applied.cards, cards);
    assert.deepEqual(applied.unmatched, []);
  });
  it("signale une carte inconnue et accepte un nom sans accents", () => {
    const applied = applyDeckText(parseDeckText("2 eclat  de faille\n1 Inconnue", zones), idOf);
    assert.deepEqual(applied.cards.maindeck, [{ cardId: "eclat", quantity: 2 }]);
    assert.deepEqual(applied.unmatched, ["Inconnue"]);
  });
  it("ne remplace que les zones que la liste nomme", () => {
    const current = { maindeck: [{ cardId: "eclat", quantity: 3 }], runes: [{ cardId: "rune", quantity: 12 }] };
    const parsed = parseDeckText("Deck principal :\n1 Jinx", zones);
    const merged = mergeDeckText(current, applyDeckText(parsed, idOf).cards, parsed, zones);
    assert.deepEqual(merged, { maindeck: [{ cardId: "jinx", quantity: 1 }], runes: current.runes });
  });
});

describe("zones d'un deck", () => {
  it("les réglages du jeu passent devant, une liste vide ne compte pas", () => {
    const custom = [{ key: "maindeck" as const, label: "Deck", short: "Deck", min: 50 }];
    assert.deepEqual(getDeckZones({ slug: "swu", deckBuilder: { zones: custom } }), custom);
    assert.deepEqual(getDeckZones({ slug: "riftbound", deckBuilder: { zones: [] } }), zones);
  });
  it("juge et raconte les bornes", () => {
    const runes = zones.find((zone) => zone.key === "runes")!;
    const main = zones.find((zone) => zone.key === "maindeck")!;
    assert.equal(isZoneCompliant(runes, 11), false);
    assert.equal(isZoneCompliant(runes, 12), true);
    assert.equal(zoneCounterLabel(runes, 12), "12 / 12");
    assert.equal(zoneCounterLabel(main, 40, 1), "39 + 1 = 40");
    assert.deepEqual(zoneRuleKey(runes), { key: "exact", min: 12 });
  });
});
