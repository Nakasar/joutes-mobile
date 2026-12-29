import assert from "node:assert/strict";
import { it } from "node:test";

import { gameFromExport } from "./offline-game.ts";

it("lit la fiche d'un jeu dans son export", () => {
  const game = gameFromExport({
    game: { id: "g1", slug: "swu", name: "Star Wars: Unlimited", type: "TCG", color: "#e0a92b", features: { timers: true } },
  });
  assert.equal(game?._id, "g1");
  assert.deepEqual(game?.features, { timers: true });
});

it("garde la fiche d'un jeu sans fonctionnalité activée", () => {
  assert.ok(gameFromExport({ game: { id: "g1", slug: "x", name: "X", features: {} } }));
});

it("ne fait pas passer un ancien export pour une fiche", () => {
  assert.equal(gameFromExport({ game: { id: "g1", slug: "swu", name: "Star Wars: Unlimited" } }), null);
});
