import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inviteTokenFrom } from "./campaign-link.ts";

/** Exécution : `npm test`. */
describe("inviteTokenFrom", () => {
  const token = "4d50d7d1de1dbc465a5909eb29e6701f";
  it("lit le jeton d'une adresse du site, avec ou sans langue", () => {
    assert.equal(inviteTokenFrom(`https://joutes.app/campaigns/join/${token}`), token);
    assert.equal(inviteTokenFrom(`  https://joutes.app/fr/campaigns/join/${token.toUpperCase()}?x=1 `), token);
  });
  it("accepte le jeton seul", () => {
    assert.equal(inviteTokenFrom(token), token);
  });
  it("refuse le reste", () => {
    assert.equal(inviteTokenFrom("https://joutes.app/campaigns/abc"), null);
    assert.equal(inviteTokenFrom(`https://joutes.app/campaigns/join/${token}ff`), null);
    assert.equal(inviteTokenFrom(""), null);
  });
});
