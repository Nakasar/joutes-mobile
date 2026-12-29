import { useTranslation } from "react-i18next";
import {
  displayValue,
  groupSkillRows,
  signed,
  skillRows,
  skillTotal,
  type CardValue,
  type ComputedSheet,
  type FileValue,
  type SheetValues,
  type SkillResult,
  type SkillRowValue,
  type SkillsValue,
  type TableRow,
  type ZonesValue,
} from "../../sheets/compute";
import { formulaNumber } from "../../sheets/formula";
import { isDerivedSkill } from "../../lib/sheet-edit";
import type { SheetOp } from "../../sheets/ops";
import { spiralStages } from "../../sheets/spiral";
import type { FieldOf, SheetField } from "../../sheets/template";
import { MinusIcon, PencilIcon, PlusIcon } from "../icons";
import { SkillRaise, StatRaise } from "./ExperienceMode";
import { NEW_ITEM, useSheetEditing, useTap } from "./sheet-editing";

/**
 * Un champ de fiche sur mobile.
 *
 * Ce qui bouge pendant une séance se règle sur place (jauges, points, pistes,
 * cases, compteurs, cartes actives) ; toucher une valeur, une localisation ou
 * une ligne ouvre son formulaire (`SheetEditor`).
 */
export interface FieldViewProps {
  field: SheetField;
  computed: ComputedSheet;
  values: SheetValues;
  editable: boolean;
  onOps: (ops: SheetOp[]) => void;
  /** Mode séance : des cibles plus grandes. */
  big?: boolean;
}

const COLORS: Record<string, string> = {
  green: "var(--sheet-green)",
  red: "var(--sheet-red)",
  amber: "var(--sheet-amber)",
  violet: "var(--sheet-violet)",
  cyan: "var(--sheet-cyan)",
  slate: "var(--sheet-slate)",
};

export function sheetColor(color: string | undefined, fallback = "green"): string {
  return COLORS[color ?? fallback] ?? COLORS[fallback];
}

function Label({ field, children }: { field: SheetField; children?: React.ReactNode }) {
  return (
    <div className="sheet-field__label">
      <span>{field.label}</span>
      {children}
    </div>
  );
}

/** Le crayon qui dit qu'une ligne se touche. */
function EditMark({ field }: { field: SheetField }) {
  return useSheetEditing()?.canEdit(field) ? <PencilIcon size={12} className="sheet-edit-mark" /> : null;
}

/** « Ajouter » sous un tableau, une liste de cartes ou de compétences. */
function AddButton({ field, label }: { field: SheetField; label: string }) {
  const editing = useSheetEditing();
  if (!editing?.canEdit(field)) return null;
  return (
    <button type="button" className="btn btn--ghost sheet-add" onClick={() => editing.open({ field: field.key, item: NEW_ITEM })}>
      <PlusIcon size={14} /> {label}
    </button>
  );
}

/**
 * Jauge de dégâts (Vampire) : une croix par dégât aggravé, une barre par
 * superficiel. Toucher une case vide marque un superficiel, une barre le change
 * en aggravé, une croix l'efface.
 */
function DamageField({ field, computed, editable, onOps, big, max }: FieldViewProps & { field: FieldOf<"gauge">; max: number }) {
  const { t } = useTranslation();
  const tap = useTap();
  const { current, aggravated = 0 } = computed.gauge(field.key);
  const pick = (index: number): SheetOp => {
    if (index < aggravated) return { op: "inc", key: field.key, part: "aggravated", by: -1 };
    if (index < current) return { op: "part", key: field.key, part: "aggravated", value: aggravated + 1 };
    return { op: "inc", key: field.key, by: 1 };
  };
  return (
    <div className={`sheet-gauge${big ? " sheet-gauge--big" : ""}`}>
      <div className="sheet-gauge__head" {...tap(field)}>
        <span className="sheet-gauge__label">{field.label}</span>
        <span className="sheet-gauge__value">
          {Math.max(0, max - current)}
          <span className="muted"> / {max}</span>
        </span>
      </div>
      <div className="sheet-damage">
        {Array.from({ length: max }, (_, index) => {
          const state = index < aggravated ? "aggravated" : index < current ? "superficial" : "healthy";
          return (
            <button
              key={index}
              type="button"
              disabled={!editable}
              aria-label={t(`characters.damage.${state}`, { label: field.label, box: index + 1 })}
              className={`sheet-damage__box is-${state}`}
              onClick={() => onOps([pick(index)])}
            />
          );
        })}
      </div>
      {editable && <p className="sheet-damage__hint muted">{t("characters.damage.hint")}</p>}
    </div>
  );
}

function GaugeField(props: FieldViewProps & { field: FieldOf<"gauge"> }) {
  const { max } = props.computed.gauge(props.field.key);
  return props.field.aggravated && max !== null && max >= 1 && max <= 40 ? <DamageField {...props} max={max} /> : <GaugeBar {...props} />;
}

function GaugeBar({ field, computed, editable, onOps, big }: FieldViewProps & { field: FieldOf<"gauge"> }) {
  const { t } = useTranslation();
  const tap = useTap();
  const { current, max, temp } = computed.gauge(field.key);
  const ratio = max ? Math.max(0, Math.min(1, current / max)) : 0;
  const color = sheetColor(field.color, field.inverted ? "amber" : "green");
  // Spirale de la mort (7e Mer) : les effets des étoiles déjà atteintes.
  const major = field.major ?? 5;
  const reached = field.look === "spiral" && max ? spiralStages(field.stages ?? [], max, major).slice(0, Math.floor(current / major)) : [];
  const steps = big ? [-5, -1, 1, 5] : [-1, 1];
  return (
    <div className={`sheet-gauge${big ? " sheet-gauge--big" : ""}`}>
      <div className="sheet-gauge__head" {...tap(field)}>
        <span className="sheet-gauge__label">{field.label}</span>
        <span className="sheet-gauge__value">
          {current}
          {max !== null && <span className="muted"> / {max}</span>}
          {temp > 0 && <span className="sheet-gauge__temp"> +{temp}</span>}
        </span>
      </div>
      {max !== null && (
        <div className="progress">
          <div className="progress__bar" style={{ width: `${ratio * 100}%`, background: color }} />
        </div>
      )}
      {reached.length > 0 && (
        <ul className="sheet-gauge__stages">
          {reached.map((stage) => (
            <li key={stage}>{stage}</li>
          ))}
        </ul>
      )}
      {editable && (
        <div className="sheet-gauge__actions">
          {steps.map((by) => (
            <button
              key={by}
              type="button"
              className="btn btn--outline sheet-gauge__step"
              aria-label={`${by > 0 ? t("characters.raise") : t("characters.lower")} ${Math.abs(by)}`}
              onClick={() => onOps([{ op: "inc", key: field.key, by }])}
            >
              {by > 0 ? `+${by}` : `−${Math.abs(by)}`}
            </button>
          ))}
          {field.temp && (
            <button
              type="button"
              className="btn btn--ghost sheet-gauge__temp-btn"
              onClick={() => onOps([{ op: "part", key: field.key, part: "temp", value: temp + 1 }])}
            >
              {t("characters.addTemp")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function DotsField({ field, computed, editable, onOps, big }: FieldViewProps & { field: FieldOf<"dots"> }) {
  const { checked, max } = computed.dots(field.key);
  const color = sheetColor(field.color, "violet");
  return (
    <div>
      <Label field={field}>
        <span className="muted">
          {checked} / {max}
        </span>
      </Label>
      <div className="sheet-dots">
        {Array.from({ length: max }, (_, index) => {
          const on = index < checked;
          return (
            <button
              key={index}
              type="button"
              disabled={!editable}
              aria-label={`${field.label} ${index + 1}`}
              aria-pressed={on}
              className={`sheet-dot${big ? " sheet-dot--big" : ""}${field.look === "diamond" ? " sheet-dot--diamond" : field.look === "square" ? " sheet-dot--square" : ""}`}
              style={on ? { background: color, borderColor: color } : undefined}
              onClick={() => onOps([{ op: "set", key: field.key, value: on && index === checked - 1 ? index : index + 1 }])}
            />
          );
        })}
      </div>
    </div>
  );
}

function TrackField({ field, computed, editable, onOps }: FieldViewProps & { field: FieldOf<"track"> }) {
  const tap = useTap();
  const value = formulaNumber(computed.value(field.key));
  const span = field.max - field.min + 1;
  return (
    <div>
      <Label field={field}>
        <strong {...tap(field)}>{value}</strong>
      </Label>
      {span <= 30 ? (
        <div className="sheet-track">
          {Array.from({ length: span }, (_, index) => {
            const step = field.min + index;
            const state = step === value ? " sheet-track__step--current" : step < value ? " sheet-track__step--past" : "";
            return (
              <button
                key={step}
                type="button"
                disabled={!editable}
                aria-current={step === value ? "step" : undefined}
                className={`sheet-track__step${state}`}
                onClick={() => onOps([{ op: "set", key: field.key, value: step }])}
              >
                {step}
              </button>
            );
          })}
        </div>
      ) : (
        editable && <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])} />
      )}
    </div>
  );
}

function Stepper({ label, onStep, children }: { label: string; onStep: (by: number) => void; children?: React.ReactNode }) {
  return (
    <div className="sheet-stepper">
      <button type="button" className="sheet-stepper__btn" aria-label={`${label} −1`} onClick={() => onStep(-1)}>
        <MinusIcon size={16} />
      </button>
      {children}
      <button type="button" className="sheet-stepper__btn" aria-label={`${label} +1`} onClick={() => onStep(1)}>
        <PlusIcon size={16} />
      </button>
    </div>
  );
}

/** Une ligne de compétence : rangs, nom, total (réserve ou valeur). */
function SkillLine({ skills, row, label, result, note, as = "li" }: { as?: "li" | "div"; note?: string; skills: FieldOf<"skills">; row: SkillRowValue; label: string; result: SkillResult }) {
  const tap = useTap();
  const rankMax = skills.rankMax ?? (skills.mode === "bonus" ? 2 : 5);
  // Une compétence calculée n'a rien à saisir, sauf sa case.
  const locked = isDerivedSkill(skills, row.key) && !skills.marks;
  const Tag = as;
  return (
    <Tag className="sheet-skills__row" {...(locked ? {} : tap(skills, row.key, label))}>
      {skills.mode !== "percent" && rankMax <= 5 && (
        <span className="sheet-skills__ranks">
          {Array.from({ length: rankMax }, (_, index) => (
            <span key={index} className={`sheet-skills__rank${index < result.rank ? " sheet-skills__rank--on" : ""}`} />
          ))}
        </span>
      )}
      <span className={`sheet-skills__name${skills.rows.some((item) => item.key === row.key && item.strong) ? " sheet-skills__name--strong" : ""}`}>
        {label}
        {note && <span className="sheet-skills__note muted"> {note}</span>}
      </span>
      {skills.mode === "percent" ? (
        <span className="sheet-skills__total">
          {result.rank} <span className="muted">· {result.half} · {result.fifth}</span>
        </span>
      ) : result.pool ? (
        <PoolDice pool={result.pool} />
      ) : skills.mode === "rank" ? (
        <span className={`sheet-skills__total${result.rank === 0 ? " sheet-skills__total--zero" : ""}`}>{result.rank}</span>
      ) : (
        <span className="sheet-skills__total">{skillTotal(skills, result.total)}</span>
      )}
      <SkillRaise skills={skills} rowKey={row.key} label={row.label} />
    </Tag>
  );
}

function PoolDice({ pool }: { pool: { proficiency: number; ability: number } }) {
  return (
    <span className="sheet-skills__pool">
      {Array.from({ length: pool.proficiency }, (_, index) => (
        <span key={`p${index}`} className="sheet-die sheet-die--proficiency" />
      ))}
      {Array.from({ length: pool.ability }, (_, index) => (
        <span key={`a${index}`} className="sheet-die sheet-die--ability" />
      ))}
    </span>
  );
}

function StatField(props: FieldViewProps & { field: FieldOf<"stat"> }) {
  const { field, computed, values } = props;
  const tap = useTap();
  const extras = (field.extras ?? []).map((key) => computed.fields.get(key)).filter((item): item is SheetField => Boolean(item));
  if (!field.with?.length && !extras.length) return <StatBox {...props} />;
  // Bloc (D&D, L'Anneau Unique, Te Deum) : la caractéristique, ses champs, puis ses compétences.
  const nested = (field.with ?? []).map((key) => computed.fields.get(key)).filter((item): item is FieldOf<"skills"> => item?.type === "skills");
  return (
    <div className="sheet-stat-block">
      <StatBox {...props} />
      {extras.length > 0 && (
        <dl className="sheet-stat-extras">
          {extras.map((extra) => (
            <div key={extra.key} {...tap(extra)}>
              <dt>{extra.label}</dt>
              <dd>{displayValue(computed, extra, values) || "—"}</dd>
            </div>
          ))}
        </dl>
      )}
      <ul className="sheet-skills">
        {nested.flatMap((skills) =>
          skillRows(skills, values[skills.key])
            .filter((row) => row.stat === field.key)
            .map((row) => <SkillLine key={`${skills.key}.${row.key}`} skills={skills} row={row} label={skills.nestedLabel ?? row.label} result={computed.skill(skills.key, row.key)} />),
        )}
      </ul>
    </div>
  );
}

function StatBox({ field, computed, editable, onOps }: FieldViewProps & { field: FieldOf<"stat"> }) {
  const tap = useTap();
  const { value, mod } = computed.stat(field.key);
  if (field.modLabel && mod !== null) {
    // L'Anneau Unique : la valeur se règle, le seuil de réussite se lit dessous.
    return (
      <div className="sheet-stat">
        <span className="sheet-stat__label">{field.label}</span>
        {editable ? (
          <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
            <span className="sheet-stat__main" {...tap(field)}>
              {value}
            </span>
          </Stepper>
        ) : (
          <span className="sheet-stat__main">{value}</span>
        )}
        <span className="sheet-stat__sub">
          {field.modLabel} {mod}
        </span>
        <StatRaise field={field} value={value} />
      </div>
    );
  }
  return (
    <div className="sheet-stat" {...(mod !== null ? tap(field) : {})}>
      <span className="sheet-stat__label">{field.label}</span>
      {mod !== null ? (
        <>
          <span className="sheet-stat__main">{signed(mod)}</span>
          <span className="sheet-stat__sub">{value}</span>
        </>
      ) : editable ? (
        <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
          <span className="sheet-stat__main" {...tap(field)}>
            {value}
          </span>
        </Stepper>
      ) : (
        <span className="sheet-stat__main">{value}</span>
      )}
      <StatRaise field={field} value={value} />
    </div>
  );
}

function NumberField({ field, computed, editable, onOps }: FieldViewProps & { field: FieldOf<"number"> }) {
  const tap = useTap();
  const value = formulaNumber(computed.value(field.key));
  const text = `${field.signed ? signed(value) : value}${field.unit ? ` ${field.unit}` : ""}`;
  return (
    <div className="sheet-stat">
      <span className="sheet-stat__label">{field.label}</span>
      {editable && !field.formula ? (
        <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
          <span className="sheet-stat__main" {...tap(field)}>
            {text}
          </span>
        </Stepper>
      ) : (
        <span className="sheet-stat__main" {...tap(field)}>
          {text}
        </span>
      )}
    </div>
  );
}

function PercentField({ field, computed }: FieldViewProps & { field: FieldOf<"percent"> }) {
  const tap = useTap();
  const { value, half, fifth } = computed.percent(field.key);
  return (
    <div className="sheet-stat" {...tap(field)}>
      <span className="sheet-stat__label">{field.label}</span>
      <span className="sheet-stat__main">{value}</span>
      <span className="sheet-stat__sub">
        {half} · {fifth}
      </span>
    </div>
  );
}

function CheckboxField({ field, values, editable, onOps }: FieldViewProps & { field: FieldOf<"checkbox"> }) {
  const on = values[field.key] === true;
  return (
    <label className="sheet-check">
      <input type="checkbox" checked={on} disabled={!editable} onChange={() => onOps([{ op: "set", key: field.key, value: !on }])} />
      <span>{field.label}</span>
    </label>
  );
}

function SkillsField({ field, computed, values, editable, onOps }: FieldViewProps & { field: FieldOf<"skills"> }) {
  const { t, i18n } = useTranslation();
  const value = (values[field.key] as SkillsValue | undefined) ?? { ranks: {} };
  // Rangées dans les blocs des caractéristiques : rien à montrer seul.
  if (field.look === "nested") return null;
  const marked = new Set(value.marked ?? []);
  const toggle = (rowKey: string) => {
    const next = new Set(marked);
    if (next.has(rowKey)) next.delete(rowKey);
    else next.add(rowKey);
    onOps([{ op: "set", key: field.key, value: { ...value, marked: [...next] } }]);
  };
  return (
    <div>
      <Label field={field} />
      {/* Par groupe, puis par ordre alphabétique, comme sur le site. */}
      {groupSkillRows(skillRows(field, value), i18n.language).map(({ group, rows }) => (
        <div key={group ?? "_"} className="sheet-skills__group">
          {group && <h3 className="sheet-skills__group-title">{group}</h3>}
          <SkillGroupInfo field={field} group={group} computed={computed} />
          <ul className="sheet-skills">
            {rows.map((row) =>
              field.marks ? (
                <li key={row.key} className="sheet-skills__marked">
                  <input
                    type="checkbox"
                    aria-label={field.marksLabel ? `${field.marksLabel} : ${row.label}` : t("characters.skillMark", { skill: row.label })}
                    checked={marked.has(row.key)}
                    disabled={!editable}
                    onChange={() => toggle(row.key)}
                  />
                  <SkillLine as="div" skills={field} row={row} label={row.label} note={value.notes?.[row.key]} result={computed.skill(field.key, row.key)} />
                </li>
              ) : (
                <SkillLine key={row.key} skills={field} row={row} label={row.label} note={value.notes?.[row.key]} result={computed.skill(field.key, row.key)} />
              ),
            )}
          </ul>
        </div>
      ))}
      {field.custom && <AddButton field={field} label={t("characters.edit.newSkill")} />}
    </div>
  );
}

/** L5A : la phrase de la famille de compétences et ses approches, avec la valeur de leur anneau. */
function SkillGroupInfo({ field, group, computed }: { field: FieldOf<"skills">; group: string | null | undefined; computed: ComputedSheet }) {
  const info = group ? field.groups?.find((item) => item.group === group) : undefined;
  if (!info?.hint && !info?.approaches?.length) return null;
  return (
    <>
      {info.hint && <p className="sheet-skills__hint muted">{info.hint}</p>}
      {info.approaches?.length ? (
        <ul className="sheet-approaches">
          {info.approaches.map((approach) => {
            const stat = computed.fields.get(approach.stat);
            return (
              <li key={approach.label}>
                {approach.label}{" "}
                <span className="sheet-approaches__value" style={{ background: sheetColor(stat?.type === "stat" ? stat.color : undefined, "slate") }}>
                  {formulaNumber(computed.value(approach.stat))}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}

/** Te Deum : chaque localisation, son armure, sa protection, son Touché et ses blessures. */
function ZonesField({ field, computed, values }: FieldViewProps & { field: FieldOf<"zones"> }) {
  const { t } = useTranslation();
  const tap = useTap();
  const stored = (values[field.key] as ZonesValue | undefined) ?? {};
  return (
    <div>
      <Label field={field} />
      <ul className="sheet-zones">
        {field.zones.map((zone) => {
          const value = stored[zone.key] ?? {};
          const { protection, hit } = computed.zone(field.key, zone.key);
          return (
            <li key={zone.key} className="sheet-zones__row">
              <div {...tap(field, zone.key, zone.label)}>
                <div className="sheet-zones__head">
                  <span className="sheet-zones__name">
                    {zone.range && <span className="muted">{zone.range}. </span>}
                    {zone.label}
                    {zone.mod ? <span className="muted"> ({zone.mod})</span> : null} <EditMark field={field} />
                  </span>
                  {hit !== null && (
                    <span className="sheet-zones__hit">
                      {field.hitLabel ?? t("characters.zoneHit")} <strong>{hit}</strong>
                    </span>
                  )}
                </div>
                <div className="sheet-zones__detail muted">
                  {t("characters.zoneArmor")} : {value.armor || "—"} · {t("characters.zoneProtection")} {protection}
                </div>
                {value.wounds && (
                  <div className="sheet-zones__detail">
                    {t("characters.zoneWounds")} : {value.wounds}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function NoteField({ field }: { field: FieldOf<"note"> }) {
  return (
    <div className="sheet-note">
      <strong>{field.label}</strong>
      <p>{field.text}</p>
    </div>
  );
}

function CardsField({ field, values, editable, onOps }: FieldViewProps & { field: FieldOf<"cards"> }) {
  const { t } = useTranslation();
  const tap = useTap();
  const cards = Array.isArray(values[field.key]) ? (values[field.key] as CardValue[]) : [];
  return (
    <div>
      <Label field={field} />
      {cards.length === 0 && <p className="sheet-text muted">—</p>}
      <div className="sheet-cards">
        {cards.map((card) => (
          <div key={card.id} className={`sheet-card${card.active ? " sheet-card--active" : ""}`}>
            <div className="sheet-card__head">
              <strong {...tap(field, card.id, card.title)}>
                {card.title} <EditMark field={field} />
              </strong>
              {editable && (
                <input
                  type="checkbox"
                  aria-label={card.title}
                  checked={card.active === true}
                  onChange={() =>
                    onOps([{ op: "set", key: field.key, value: cards.map((item) => (item.id === card.id ? { ...item, active: !item.active } : item)) }])
                  }
                />
              )}
            </div>
            {card.tags && card.tags.length > 0 && (
              <div className="chip-set">
                {card.tags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {card.text && <p className="sheet-card__text">{card.text}</p>}
          </div>
        ))}
      </div>
      <AddButton field={field} label={t("characters.edit.add")} />
    </div>
  );
}

function TableField({ field, values, computed }: FieldViewProps & { field: FieldOf<"table"> }) {
  const { t } = useTranslation();
  const tap = useTap();
  const rows = Array.isArray(values[field.key]) ? (values[field.key] as TableRow[]) : [];
  const detail = field.detail ? field.columns.find((column) => column.key === field.detail) : undefined;
  const [first, ...rest] = field.columns.filter((column) => column !== detail && !column.hidden);
  // Une colonne calculée se lit de la compétence nommée dans la ligne.
  const cellOf = (row: TableRow, column: FieldOf<"table">["columns"][number]) => {
    if (!column.from) return row[column.key];
    const source = field.columns.find((item) => item.key === column.from!.column);
    const name = source ? row[source.key] : undefined;
    const found = source?.suggest && typeof name === "string" ? computed.skillByLabel(source.suggest, name) : null;
    if (!found) return undefined;
    if (found.pool) return "◆".repeat(found.pool.proficiency) + "◇".repeat(found.pool.ability);
    const part = column.from.part ?? "total";
    return (part === "half" ? found.half : part === "fifth" ? found.fifth : found.total) ?? undefined;
  };
  return (
    <div>
      <Label field={field} />
      {rows.length === 0 && <p className="sheet-text muted">—</p>}
      <ul className="sheet-table">
        {rows.map((row) => (
          <li key={row.id}>
            <div className="sheet-table__row" {...tap(field, row.id, String(row[first.key] ?? field.label))}>
              <strong>
                {String(row[first.key] ?? "—")} <EditMark field={field} />
              </strong>
              <span className="muted">
                {rest
                  .map((column) => {
                    const cell = cellOf(row, column);
                    if (cell === undefined || cell === "" || cell === false) return null;
                    if (column.type === "dots") return "●".repeat(Number(cell) || 0) + "○".repeat(Math.max(0, (column.max ?? 5) - (Number(cell) || 0)));
                    return cell === true ? column.label : `${column.label} ${cell}`;
                  })
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              {detail && typeof row[detail.key] === "string" && row[detail.key] && <span className="sheet-table__detail">{String(row[detail.key])}</span>}
            </div>
          </li>
        ))}
      </ul>
      <AddButton field={field} label={t("characters.edit.add")} />
    </div>
  );
}

function TextField({ field, computed, values }: FieldViewProps & { field: FieldOf<"text"> }) {
  const tap = useTap();
  const value = field.formula ? String(computed.value(field.key) ?? "") : typeof values[field.key] === "string" ? (values[field.key] as string) : "";
  if (!value) return <EmptyField field={field} />;
  return (
    <div {...tap(field)}>
      <Label field={field}>
        <EditMark field={field} />
      </Label>
      <p className={field.multiline ? "sheet-text sheet-text--long" : "sheet-text"}>{value}</p>
    </div>
  );
}

function EmptyField({ field }: { field: SheetField }) {
  const tap = useTap();
  return (
    <div {...tap(field)}>
      <Label field={field}>
        <EditMark field={field} />
      </Label>
      <p className="sheet-text muted">—</p>
    </div>
  );
}

function MediaField({ field, values }: FieldViewProps & { field: FieldOf<"image"> | FieldOf<"file"> }) {
  const raw = values[field.key];
  const tap = useTap();
  if (field.type === "image") {
    return typeof raw === "string" && raw ? (
      <div {...tap(field)}>
        <Label field={field}>
          <EditMark field={field} />
        </Label>
        <img className="sheet-image" src={raw} alt={field.label} />
      </div>
    ) : (
      <EmptyField field={field} />
    );
  }
  const file = raw as FileValue | undefined;
  return file?.url ? (
    <div>
      <Label field={field}>
        <span {...tap(field)}>
          <EditMark field={field} />
        </span>
      </Label>
      <a className="sheet-text" href={file.url} target="_blank" rel="noreferrer">
        {file.name}
      </a>
    </div>
  ) : (
    <EmptyField field={field} />
  );
}

/** Champs étroits : posés deux par ligne. Les autres prennent la largeur. */
export const NARROW_TYPES: SheetField["type"][] = ["stat", "number", "percent", "checkbox", "select", "dice"];

export function SheetFieldView(props: FieldViewProps) {
  const { field } = props;
  const tap = useTap();
  switch (field.type) {
    case "gauge":
      return <GaugeField {...props} field={field} />;
    case "dots":
      return <DotsField {...props} field={field} />;
    case "track":
      return <TrackField {...props} field={field} />;
    case "stat":
      return <StatField {...props} field={field} />;
    case "number":
      return <NumberField {...props} field={field} />;
    case "percent":
      return <PercentField {...props} field={field} />;
    case "checkbox":
      return <CheckboxField {...props} field={field} />;
    case "skills":
      return <SkillsField {...props} field={field} />;
    case "cards":
      return <CardsField {...props} field={field} />;
    case "table":
      return <TableField {...props} field={field} />;
    case "text":
      return <TextField {...props} field={field} />;
    case "image":
    case "file":
      return <MediaField {...props} field={field} />;
    case "zones":
      return <ZonesField {...props} field={field} />;
    case "note":
      return <NoteField field={field} />;
    default: {
      const text = displayValue(props.computed, field, props.values);
      return (
        <div className="sheet-stat" {...tap(field)}>
          <span className="sheet-stat__label">{field.label}</span>
          <span className={field.type === "dice" ? "sheet-text sheet-text--mono" : "sheet-text"}>{text || "—"}</span>
        </div>
      );
    }
  }
}

