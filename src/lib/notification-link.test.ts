import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { notificationDestination, toMobileRoute } from "./notification-link.ts";

/** Exécution : `npm test`. */

describe("liens des notifications", () => {
  it("mène au quiz du jour de l'application", () => {
    assert.equal(toMobileRoute("/games/riftbound/quizz/du-jour"), "/games/riftbound/daily-quiz");
    assert.equal(toMobileRoute("/games/riftbound/quizz/du-jour/0123456789abcdef01234567"), "/games/riftbound/daily-quiz/0123456789abcdef01234567");
    assert.equal(toMobileRoute("/games/riftbound/quizz/du-jour?ref=push"), "/games/riftbound/daily-quiz");
  });

  it("garde les autres liens et retombe sur la liste sinon", () => {
    assert.equal(toMobileRoute("/events/abc"), "/events/abc");
    assert.equal(toMobileRoute("/account?tab=contributions"), "/contributions");
    assert.equal(notificationDestination("/lairs/abc"), "/notifications");
    assert.equal(toMobileRoute("https://joutes.app/events/abc"), null);
  });

  it("mène aux campagnes entre amis", () => {
    assert.equal(toMobileRoute("/campaigns/0123456789abcdef01234567"), "/campaigns/0123456789abcdef01234567");
    assert.equal(toMobileRoute("/campaigns"), "/campaigns");
  });
});
