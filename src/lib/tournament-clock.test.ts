import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deadlineIsPast, formatDeadline } from "./tournament-deadline.ts";
import { formatDuration, formatStopwatch, stopwatchElapsedSeconds, timerIsPaused, timerRemainingSeconds } from "./tournament-timer.ts";

const close = (value: number | null, expected: number) =>
  assert.ok(value !== null && Math.abs(value - expected) < 1, `${value} ≈ ${expected}`);

describe("minuteur de ronde", () => {
  it("écrit les durées, dépassement compris", () => {
    assert.equal(formatDuration(723), "12:03");
    assert.equal(formatDuration(3723), "1:02:03");
    assert.equal(formatDuration(-65), "-01:05");
  });
  it("suit l'heure du serveur, pas celle du téléphone", () => {
    // Le téléphone retarde de dix minutes : le serveur, lui, est déjà plus loin.
    const endsAt = new Date(Date.now() + 30 * 60_000).toISOString();
    close(timerRemainingSeconds({ running: true, endsAt } as never, 10 * 60_000), 20 * 60);
  });
  it("garde le temps restant pendant une pause", () => {
    const paused = { running: false, remainingSeconds: 90 } as never;
    assert.equal(timerRemainingSeconds(paused, 5_000), 90);
    assert.equal(timerIsPaused(paused), true);
    assert.equal(timerRemainingSeconds(null, 0), null);
  });
  it("un chronomètre ne recule jamais et ne montre pas un faux zéro", () => {
    const startedAt = new Date(Date.now() + 5_000).toISOString();
    assert.equal(stopwatchElapsedSeconds({ running: true, startedAt } as never, 0), 0);
    assert.equal(formatStopwatch(null), "—");
  });
});

describe("échéance d'un intervalle", () => {
  const now = Date.parse("2026-08-01T12:00:00Z");
  it("compte en jours, en heures puis en minutes", () => {
    assert.equal(formatDeadline("2026-08-06T12:00:00Z", "fr", now), "dans 5 jours");
    assert.equal(formatDeadline("2026-08-01T10:00:00Z", "fr", now), "il y a 2 heures");
    assert.equal(formatDeadline("2026-08-01T12:30:00Z", "fr", now), "dans 30 minutes");
    assert.equal(formatDeadline("n'importe quoi", "fr", now), "");
  });
  it("sait quand elle est passée", () => {
    assert.equal(deadlineIsPast("2026-08-01T11:59:00Z", now), true);
    assert.equal(deadlineIsPast("2026-08-01T12:01:00Z", now), false);
  });
});
