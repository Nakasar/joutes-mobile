import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { SheetValues } from "../sheets/compute.ts";
import { applySheetOps, type SheetOp } from "../sheets/ops.ts";
import type { FieldOf, SheetField, TemplateBody } from "../sheets/template.ts";
import { addSkill, isDerivedSkill, isInputField, markSkill, parseNumber, removeItem, removeSkill, writeItem, writeZone } from "./sheet-edit.ts";

const zones: FieldOf<"zones"> = { key: "corps", label: "Localisations", type: "zones", zones: [{ key: "tete", label: "Tête" }, { key: "bras", label: "Bras" }] };
const table: FieldOf<"table"> = {
  key: "biens",
  label: "Biens",
  type: "table",
  columns: [{ key: "nom", label: "Nom", type: "text" }, { key: "secret", label: "Secret", type: "text", hidden: true }],
};
const cards: FieldOf<"cards"> = { key: "dons", label: "Dons", type: "cards" };
const skills: FieldOf<"skills"> = {
  key: "comp",
  label: "Compétences",
  type: "skills",
  mode: "rank",
  custom: true,
  marks: true,
  rows: [{ key: "chant", label: "Chant" }, { key: "effort", label: "Effort", formula: "1" }],
};
const body = { tabs: [{ key: "t", title: "T", sections: [{ key: "s", title: "S", fields: [zones, table, cards, skills] }] }] } as Pick<TemplateBody, "tabs" | "rests">;
const run = (values: SheetValues, ops: SheetOp[]) => applySheetOps(body, { values, overrides: {} }, ops).values;

describe("modifier un élément de la fiche", () => {
  it("une blessure ne touche pas aux autres localisations", () => {
    const values = run({ corps: { bras: { armor: "Cuir", protection: 1 } } }, writeZone(zones, { corps: { bras: { armor: "Cuir", protection: 1 } } }, "tete", { wounds: "Entaille" }));
    assert.deepEqual(values.corps, { bras: { armor: "Cuir", protection: 1 }, tete: { wounds: "Entaille" } });
  });

  it("une ligne s'ajoute, se modifie sans perdre ses colonnes cachées, et se retire", () => {
    let values: SheetValues = { biens: [{ id: "a", nom: "Corde", secret: "x" }] };
    values = run(values, writeItem(table, values, { id: "b", nom: "Lampe" }));
    values = run(values, writeItem(table, values, { id: "a", nom: "Longue corde", secret: "x" }));
    assert.deepEqual(values.biens, [{ id: "a", nom: "Longue corde", secret: "x" }, { id: "b", nom: "Lampe" }]);
    assert.deepEqual(run(values, removeItem(table, values, "a")).biens, [{ id: "b", nom: "Lampe" }]);
  });

  it("une carte garde son état actif", () => {
    const values: SheetValues = { dons: [{ id: "a", title: "Don", active: true }] };
    assert.deepEqual(run(values, writeItem(cards, values, { id: "a", title: "Don majeur", active: true })).dons, [{ id: "a", title: "Don majeur", active: true }]);
  });

  it("deux compétences ajoutées au même nom ont chacune leur clé, et se retirent avec leur rang", () => {
    let values: SheetValues = { comp: { ranks: { chant: 2 } } };
    values = run(values, addSkill(skills, values, { label: "Épée longue", rank: 3 }));
    values = run(values, addSkill(skills, values, { label: "Épée longue" }));
    values = run(values, markSkill(skills, values, "x_epee_longue", true));
    assert.deepEqual(values.comp, {
      ranks: { chant: 2, x_epee_longue: 3 },
      extra: [{ key: "x_epee_longue", label: "Épée longue" }, { key: "x_epee_longue_2", label: "Épée longue" }],
      marked: ["x_epee_longue"],
    });
    values = run(values, removeSkill(skills, values, "x_epee_longue"));
    assert.deepEqual(values.comp, { ranks: { chant: 2 }, extra: [{ key: "x_epee_longue_2", label: "Épée longue" }] });
  });

  it("une valeur calculée ne se saisit pas, sauf un nombre que le joueur force", () => {
    const number = { key: "ca", label: "CA", type: "number", formula: "10" } as SheetField;
    assert.equal(isInputField(number, true), true);
    assert.equal(isInputField(number, false), false);
    assert.equal(isInputField({ key: "a", label: "A", type: "text", formula: "1" }, true), false);
    assert.equal(isDerivedSkill(skills, "effort"), true);
    assert.equal(isDerivedSkill(skills, "chant"), false);
  });

  it("lit un nombre tapé à la française", () => {
    assert.equal(parseNumber("1,5"), 1.5);
    assert.equal(parseNumber("−2"), -2);
    assert.equal(parseNumber("  "), null);
    assert.equal(parseNumber("deux"), undefined);
  });
});
