import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { instantToParis, mergeAgenda, parisToInstant, plusHours, sessionSpan } from "./campaign-session.ts";

/** Exécution : `npm test`. */
describe("heures de séance à Paris", () => {
  it("lit une heure d'hiver et une heure d'été", () => {
    assert.equal(new Date(parisToInstant("2026-12-31", "20:00")!).toISOString(), "2026-12-31T19:00:00.000Z");
    assert.equal(new Date(parisToInstant("2026-07-14", "20:00")!).toISOString(), "2026-07-14T18:00:00.000Z");
  });
  it("revient à la date et à l'heure saisies", () => {
    assert.deepEqual(instantToParis("2026-12-31T19:00:00.000Z"), { date: "2026-12-31", time: "20:00" });
    assert.deepEqual(instantToParis("2027-03-28T01:30:00.000Z"), { date: "2027-03-28", time: "03:30" });
  });
  it("met une fin plus tôt au lendemain", () => {
    const span = sessionSpan({ date: "2026-12-31", start: "20:00", end: "01:00" })!;
    assert.equal(new Date(span.end).toISOString(), "2027-01-01T00:00:00.000Z");
    assert.equal((span.end - span.start) / 3_600_000, 5);
  });
  it("refuse une saisie illisible", () => {
    assert.equal(sessionSpan({ date: "", start: "20:00", end: "23:00" }), null);
  });
  it("ajoute des heures en passant minuit", () => {
    assert.equal(plusHours("20:00", 5), "01:00");
    assert.equal(plusHours("09:30", 4), "13:30");
  });
});

describe("mergeAgenda", () => {
  it("range séances et événements par date, la séance devant à égalité", () => {
    const items = mergeAgenda(
      [{ startDateTime: "2026-12-31T19:00:00Z", id: "e1" }, { startDateTime: "2026-12-30T10:00:00Z", id: "e2" }],
      [{ startsAt: "2026-12-31T19:00:00Z", campaignId: "c1" }],
    );
    assert.deepEqual(
      items.map((item) => (item.kind === "event" ? item.event.id : item.session.campaignId)),
      ["e2", "c1", "e1"],
    );
  });
});
