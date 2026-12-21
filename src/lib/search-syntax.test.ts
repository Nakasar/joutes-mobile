import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyTokenSuggestion, buildSearchFields, parseSearchSyntax, removeSearchWord } from "./search-syntax.ts";

const fields = buildSearchFields(
  [
    { key: "energy", type: "number", min: 0, max: 10 },
    { key: "domain", type: "value", values: ["Fury", "Calm"] },
  ],
  { setCodes: ["OGN"], types: ["Unit"], languages: ["en"] },
);

describe("syntaxe de recherche de cartes", () => {
  it("sépare le texte libre des filtres", () => {
    const parsed = parseSearchSyntax("jinx domain:fury energy<=3 set:ogn", fields);
    assert.equal(parsed.text, "jinx");
    assert.deepEqual(parsed.criteria.values, { domain: ["Fury"] });
    assert.deepEqual(parsed.criteria.ranges, { energy: { max: 3 } });
    assert.equal(parsed.setCode, "OGN");
    assert.equal(parsed.tokens.length, 3);
  });
  it("garde en texte un mot qui n'est pas un champ, et signale une valeur fausse", () => {
    assert.equal(parseSearchSyntax("inconnu:test", fields).text, "inconnu:test");
    assert.deepEqual(parseSearchSyntax("energy<=beaucoup", fields).rejected.map((token) => token.reason), ["number"]);
  });
  it("retire une pastille et complète le mot en cours", () => {
    assert.equal(removeSearchWord("jinx domain:fury", "domain:fury").trim(), "jinx");
    assert.equal(applyTokenSuggestion("jinx dom", "domain:Fury"), "jinx domain:Fury ");
  });
});
