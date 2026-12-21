import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatOpeningTime, readOpeningState, weekOf } from "./lair-hours.ts";

// Le 3 août 2026 est un lundi. Heure locale, comme l'horloge du téléphone.
const at = (day: number, hour: number, minute = 0) => new Date(2026, 7, 2 + day, hour, minute);
const split = [
  { day: 1, open: "14:00", close: "19:00" },
  { day: 1, open: "10:00", close: "12:00" },
];

describe("horaires d'un lieu", () => {
  it("annonce la fermeture de la plage en cours", () => {
    assert.deepEqual([readOpeningState(split, "fr", at(1, 11)).isOpen, readOpeningState(split, "fr", at(1, 11)).closesAt], [true, "12h"]);
    assert.equal(readOpeningState(split, "fr", at(1, 13)).isOpen, false);
    assert.equal(readOpeningState(split, "fr", at(1, 15)).closesAt, "19h");
  });
  it("reste ouvert après minuit quand la soirée déborde", () => {
    const late = [{ day: 6, open: "20:00", close: "02:00" }];
    assert.equal(readOpeningState(late, "fr", at(6, 23)).isOpen, true);
    assert.equal(readOpeningState(late, "fr", at(7, 1)).isOpen, true);
    assert.equal(readOpeningState(late, "fr", at(7, 3)).isOpen, false);
  });
  it("le débordement passe aussi du dimanche au lundi, jour 0 compris", () => {
    assert.equal(readOpeningState([{ day: 0, open: "20:00", close: "02:00" }], "fr", at(1, 1)).isOpen, true);
  });
  it("dit « inconnu » plutôt que « fermé » sans horaires", () => {
    assert.equal(readOpeningState([], "fr", at(1, 11)).isOpen, null);
  });
  it("range la semaine et écrit l'heure dans la langue", () => {
    assert.deepEqual(weekOf(split)[0].ranges.map((range) => range.open), ["10:00", "14:00"]);
    assert.equal(formatOpeningTime("19:30", "fr"), "19h30");
    assert.match(formatOpeningTime("19:30", "en")!, /7:30\sPM/);
    assert.equal(formatOpeningTime("25:00", "fr"), null);
  });
});
