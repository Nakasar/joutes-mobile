import assert from "node:assert/strict";
import { it } from "node:test";

import { forgetPerson } from "./forget-person.ts";

it("efface ce qui est à la personne et garde les réglages du téléphone", () => {
  const kept = new Map([
    ["joutes:journal:1", "x"],
    ["joutes:journal-draft:1", "x"],
    ["joutes:wizard:te-deum:abc", "x"],
    ["joutes.search.recent", "x"],
    ["joutes.place", "x"],
    ["joutes.theme", "x"],
  ]);
  const storage = {
    get length() {
      return kept.size;
    },
    key: (index: number) => [...kept.keys()][index] ?? null,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
    clear: () => kept.clear(),
  };
  Object.assign(globalThis, { localStorage: storage });
  forgetPerson(storage);
  assert.deepEqual([...kept.keys()], ["joutes.theme"]);
});
