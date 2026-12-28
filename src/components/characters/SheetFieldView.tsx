import { useTranslation } from "react-i18next";
import {
  displayValue,
  groupSkillRows,
  signed,
  skillRows,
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
import type { SheetOp } from "../../sheets/ops";
import type { FieldOf, SheetField } from "../../sheets/template";
import { MinusIcon, PlusIcon } from "../icons";

/**
 * Un champ de fiche sur mobile.
 *
 * Tout ce qui bouge pendant une séance se touche ici (jauges, points, pistes,
 * cases, compteurs, cartes actives) ; le reste se lit, et s'écrit sur le site :
 * un clavier de téléphone n'est pas l'endroit où rédiger un historique.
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

function GaugeField({ field, computed, editable, onOps, big }: FieldViewProps & { field: FieldOf<"gauge"> }) {
  const { t } = useTranslation();
  const { current, max, temp } = computed.gauge(field.key);
  const ratio = max ? Math.max(0, Math.min(1, current / max)) : 0;
  const color = sheetColor(field.color, field.inverted ? "amber" : "green");
  const steps = big ? [-5, -1, 1, 5] : [-1, 1];
  return (
    <div className={`sheet-gauge${big ? " sheet-gauge--big" : ""}`}>
      <div className="sheet-gauge__head">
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
              className={`sheet-dot${big ? " sheet-dot--big" : ""}${field.look === "diamond" ? " sheet-dot--diamond" : ""}`}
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
  const value = formulaNumber(computed.value(field.key));
  const span = field.max - field.min + 1;
  return (
    <div>
      <Label field={field}>
        <strong>{value}</strong>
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

/** Une ligne de compétence en lecture : rangs, nom, total (réserve ou valeur). */
function SkillLine({ skills, row, label, result }: { skills: FieldOf<"skills">; row: SkillRowValue; label: string; result: SkillResult }) {
  const rankMax = skills.rankMax ?? (skills.mode === "bonus" ? 2 : 5);
  return (
    <li key={row.key} className="sheet-skills__row">
      {skills.mode !== "percent" && rankMax <= 5 && (
        <span className="sheet-skills__ranks">
          {Array.from({ length: rankMax }, (_, index) => (
            <span key={index} className={`sheet-skills__rank${index < result.rank ? " sheet-skills__rank--on" : ""}`} />
          ))}
        </span>
      )}
      <span className={`sheet-skills__name${skills.rows.some((item) => item.key === row.key && item.strong) ? " sheet-skills__name--strong" : ""}`}>{label}</span>
      {skills.mode === "percent" ? (
        <span className="sheet-skills__total">
          {result.rank} <span className="muted">· {result.half} · {result.fifth}</span>
        </span>
      ) : result.pool ? (
        <PoolDice pool={result.pool} />
      ) : skills.mode === "rank" ? (
        <span className={`sheet-skills__total${result.rank === 0 ? " sheet-skills__total--zero" : ""}`}>{result.rank}</span>
      ) : (
        <span className="sheet-skills__total">{signed(result.total ?? 0)}</span>
      )}
    </li>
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
            <div key={extra.key}>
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
  const { value, mod } = computed.stat(field.key);
  if (field.modLabel && mod !== null) {
    // L'Anneau Unique : la valeur se règle, le seuil de réussite se lit dessous.
    return (
      <div className="sheet-stat">
        <span className="sheet-stat__label">{field.label}</span>
        {editable ? (
          <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
            <span className="sheet-stat__main">{value}</span>
          </Stepper>
        ) : (
          <span className="sheet-stat__main">{value}</span>
        )}
        <span className="sheet-stat__sub">
          {field.modLabel} {mod}
        </span>
      </div>
    );
  }
  return (
    <div className="sheet-stat">
      <span className="sheet-stat__label">{field.label}</span>
      {mod !== null ? (
        <>
          <span className="sheet-stat__main">{signed(mod)}</span>
          <span className="sheet-stat__sub">{value}</span>
        </>
      ) : editable ? (
        <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
          <span className="sheet-stat__main">{value}</span>
        </Stepper>
      ) : (
        <span className="sheet-stat__main">{value}</span>
      )}
    </div>
  );
}

function NumberField({ field, computed, editable, onOps }: FieldViewProps & { field: FieldOf<"number"> }) {
  const value = formulaNumber(computed.value(field.key));
  const text = `${field.signed ? signed(value) : value}${field.unit ? ` ${field.unit}` : ""}`;
  return (
    <div className="sheet-stat">
      <span className="sheet-stat__label">{field.label}</span>
      {editable && !field.formula ? (
        <Stepper label={field.label} onStep={(by) => onOps([{ op: "inc", key: field.key, by }])}>
          <span className="sheet-stat__main">{text}</span>
        </Stepper>
      ) : (
        <span className="sheet-stat__main">{text}</span>
      )}
    </div>
  );
}

function PercentField({ field, computed }: FieldViewProps & { field: FieldOf<"percent"> }) {
  const { value, half, fifth } = computed.percent(field.key);
  return (
    <div className="sheet-stat">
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
                <div key={row.key} className="sheet-skills__marked">
                  <input
                    type="checkbox"
                    aria-label={field.marksLabel ? `${field.marksLabel} : ${row.label}` : t("characters.skillMark", { skill: row.label })}
                    checked={marked.has(row.key)}
                    disabled={!editable}
                    onChange={() => toggle(row.key)}
                  />
                  <SkillLine skills={field} row={row} label={row.label} result={computed.skill(field.key, row.key)} />
                </div>
              ) : (
                <SkillLine key={row.key} skills={field} row={row} label={row.label} result={computed.skill(field.key, row.key)} />
              ),
            )}
          </ul>
        </div>
      ))}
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
              <div className="sheet-zones__head">
                <span className="sheet-zones__name">
                  {zone.range && <span className="muted">{zone.range}. </span>}
                  {zone.label}
                  {zone.mod ? <span className="muted"> ({zone.mod})</span> : null}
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
  const cards = Array.isArray(values[field.key]) ? (values[field.key] as CardValue[]) : [];
  if (cards.length === 0) return <EmptyField field={field} />;
  return (
    <div>
      <Label field={field} />
      <div className="sheet-cards">
        {cards.map((card) => (
          <div key={card.id} className={`sheet-card${card.active ? " sheet-card--active" : ""}`}>
            <div className="sheet-card__head">
              <strong>{card.title}</strong>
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
    </div>
  );
}

function TableField({ field, values, computed }: FieldViewProps & { field: FieldOf<"table"> }) {
  const rows = Array.isArray(values[field.key]) ? (values[field.key] as TableRow[]) : [];
  if (rows.length === 0) return <EmptyField field={field} />;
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
      <ul className="sheet-table">
        {rows.map((row) => (
          <li key={row.id} className="sheet-table__row">
            <strong>{String(row[first.key] ?? "")}</strong>
            <span className="muted">
              {rest
                .map((column) => {
                  const cell = cellOf(row, column);
                  if (cell === undefined || cell === "" || cell === false) return null;
                  return cell === true ? column.label : `${column.label} ${cell}`;
                })
                .filter(Boolean)
                .join(" · ")}
            </span>
            {detail && typeof row[detail.key] === "string" && row[detail.key] && <span className="sheet-table__detail">{String(row[detail.key])}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextField({ field, computed, values }: FieldViewProps & { field: FieldOf<"text"> }) {
  const value = field.formula ? String(computed.value(field.key) ?? "") : typeof values[field.key] === "string" ? (values[field.key] as string) : "";
  if (!value) return <EmptyField field={field} />;
  return (
    <div>
      <Label field={field} />
      <p className={field.multiline ? "sheet-text sheet-text--long" : "sheet-text"}>{value}</p>
    </div>
  );
}

function EmptyField({ field }: { field: SheetField }) {
  return (
    <div>
      <Label field={field} />
      <p className="sheet-text muted">—</p>
    </div>
  );
}

function MediaField({ field, values }: FieldViewProps & { field: FieldOf<"image"> | FieldOf<"file"> }) {
  const raw = values[field.key];
  if (field.type === "image") {
    return typeof raw === "string" && raw ? (
      <div>
        <Label field={field} />
        <img className="sheet-image" src={raw} alt={field.label} />
      </div>
    ) : (
      <EmptyField field={field} />
    );
  }
  const file = raw as FileValue | undefined;
  return file?.url ? (
    <div>
      <Label field={field} />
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
        <div className="sheet-stat">
          <span className="sheet-stat__label">{field.label}</span>
          <span className={field.type === "dice" ? "sheet-text sheet-text--mono" : "sheet-text"}>{text || "—"}</span>
        </div>
      );
    }
  }
}

