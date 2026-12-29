import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  advanceTimer,
  formatCountdown,
  goToStep,
  initialTimer,
  isFinished,
  parseTimerState,
  pauseTimer,
  remainingMs,
  startTimer,
  timerPhases,
  type TimerStep,
} from "./sequence.ts";
import { draftSteps, freeSteps, SWU_DRAFT_STEPS, timersForGame } from "./presets.ts";

/** Tests des minuteurs de table. Exécution : `npm run test`. */

const steps: TimerStep[] = [
  { phase: "leaders", kind: "pick", seconds: 15 },
  { phase: "leaders", kind: "pick", seconds: 10 },
  { phase: "booster1", kind: "pick", seconds: 60, hold: true },
  { phase: "booster1", kind: "pick", seconds: 40 },
];

describe("minuteur par étapes", () => {
  it("enchaîne depuis la fin de l'étape, sans dériver", () => {
    const started = startTimer(steps, initialTimer(steps), 1000);
    assert.equal(advanceTimer(steps, started, 15_999, true), started);

    const next = advanceTimer(steps, started, 16_300, true);
    assert.equal(next.index, 1);
    assert.equal(remainingMs(next, 16_300), 9_700);
  });

  it("rattrape les étapes écoulées, et s'arrête devant celle qui attend", () => {
    const started = startTimer(steps, initialTimer(steps), 0);
    const late = advanceTimer(steps, started, 10 * 60_000, true);
    assert.deepEqual(late, { index: 2, endsAt: null, remainingMs: 60_000 });

    const resumed = startTimer(steps, late, 10 * 60_000);
    assert.equal(remainingMs(resumed, 10 * 60_000), 60_000);
  });

  it("sans enchaînement, présente l'étape suivante et attend", () => {
    const started = startTimer(steps, initialTimer(steps), 0);
    const waiting = advanceTimer(steps, started, 20_000, false);
    assert.deepEqual(waiting, { index: 1, endsAt: null, remainingMs: 10_000 });
    assert.equal(startTimer(steps, waiting, 20_000).endsAt, 30_000);
  });

  it("met en pause et reprend sur le temps restant", () => {
    const paused = pauseTimer(startTimer(steps, initialTimer(steps), 0), 5_000);
    assert.equal(remainingMs(paused, 99_000), 10_000);
    assert.equal(startTimer(steps, paused, 100_000).endsAt, 110_000);
  });

  it("saute à une étape sans changer la marche", () => {
    const running = startTimer(steps, initialTimer(steps), 0);
    assert.deepEqual(goToStep(steps, running, 3, 1_000), { index: 3, endsAt: 41_000, remainingMs: 40_000 });
    assert.deepEqual(goToStep(steps, initialTimer(steps), 99, 0), { index: 3, endsAt: null, remainingMs: 40_000 });
  });

  it("finit sur la dernière étape et ne repart pas", () => {
    const last = startTimer(steps, goToStep(steps, initialTimer(steps), 3, 0), 0);
    const done = advanceTimer(steps, last, 40_000, true);
    assert.equal(isFinished(steps, done), true);
    assert.equal(startTimer(steps, done, 50_000), done);
  });

  it("écarte un état enregistré qui ne correspond plus", () => {
    const state = initialTimer(steps);
    assert.deepEqual(parseTimerState(steps, JSON.parse(JSON.stringify(state))), state);
    for (const raw of [null, "x", {}, { ...state, index: 9 }, { ...state, remainingMs: 1e9 }, { ...state, endsAt: "demain" }]) {
      assert.equal(parseTimerState(steps, raw), null);
    }
  });

  it("affiche 0:00 seulement quand c'est fini", () => {
    assert.equal(formatCountdown(1), "0:01");
    assert.equal(formatCountdown(0), "0:00");
    assert.equal(formatCountdown(65_000), "1:05");
    assert.equal(formatCountdown(3_600_000), "1:00:00");
  });
});

describe("draft de Star Wars: Unlimited", () => {
  it("suit les phases du règlement", () => {
    assert.deepEqual(
      timerPhases(SWU_DRAFT_STEPS).map(({ phase, seconds }) => [phase, seconds]),
      [
        ["leaders", 25],
        ["booster1", 358],
        ["booster2", 358],
        ["booster3", 358],
        ["deckBuilding", 1800],
      ],
    );
  });

  it("reprend les étapes d'un booster de swu-draft-timer", () => {
    assert.deepEqual(
      SWU_DRAFT_STEPS.filter((step) => step.phase === "booster2").map((step) => step.seconds),
      [60, 40, 40, 30, 30, 25, 25, 20, 15, 10, 10, 5, 5, 3, 30, 10],
    );
  });

  it("passe les leaders à droite, puis alterne en commençant par la gauche", () => {
    const pass = (phase: string) => SWU_DRAFT_STEPS.find((step) => step.phase === phase)?.pass;
    assert.deepEqual(["leaders", "booster1", "booster2", "booster3"].map(pass), ["right", "left", "right", "left"]);
  });
});

describe("timersForGame", () => {
  it("donne son draft à SWU, le draft générique aux autres TCG et le minuteur libre à tous", () => {
    assert.deepEqual(timersForGame("swu", "TCG").presets, ["swuDraft", "free"]);
    assert.deepEqual(timersForGame("te-deum", "RolePlaying").presets, ["free"]);
    assert.deepEqual(timersForGame("constructor").presets, ["free"]);
    assert.deepEqual(timersForGame(null).presets, ["free"]);
  });

  it("règle le draft générique sur la taille du booster", () => {
    assert.deepEqual(timersForGame("riftbound", "TCG").presets, ["draft", "free"]);
    assert.equal(timersForGame("riftbound", "TCG").boosterCards, 13);
    assert.equal(timersForGame("mtg", "TCG").boosterCards, 14);

    const steps = draftSteps(14);
    const phases = timerPhases(steps);
    assert.deepEqual(phases.map((phase) => phase.phase), ["booster1", "booster2", "booster3", "deckBuilding"]);
    assert.deepEqual(phases.map((phase) => steps[phase.from].pass), ["left", "right", "left", undefined]);
    // 14 cartes : 245 s de choix, 3 s pour la dernière, puis la révision (60 s, 90 s, aucune).
    assert.deepEqual(phases.map((phase) => phase.seconds), [308, 338, 248, 1500]);
    assert.ok(phases.every((phase) => steps[phase.from].hold));
    assert.equal(draftSteps(13)[0].cards, 13);
    assert.deepEqual(draftSteps(99), steps);
  });

  it("borne la durée libre", () => {
    assert.equal(freeSteps(0)[0].seconds, 60);
    assert.equal(freeSteps(Number.NaN)[0].seconds, 60);
    assert.equal(freeSteps(9999)[0].seconds, 300 * 60);
  });
});
