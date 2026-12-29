import { createContext, Fragment, useContext, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  displayValue,
  groupSkillRows,
  signed,
  skillRows,
  skillTotal,
  type CardValue,
  type ComputedSheet,
  type ExtraField,
  type FileValue,
  type SheetValues,
  type SkillRowValue,
  type SkillsValue,
  type TableRow,
  type ZonesValue,
} from "../../sheets/compute";
import { formulaNumber } from "../../sheets/formula";
import { COMPASS_SIDES, OCTAGON_EDGE, OCTAGON_FILL } from "../../sheets/octagon";
import { SPIRAL_STAR, spiralPoints, spiralStages } from "../../sheets/spiral";
import type { FieldOf, SheetField, SheetSection, SheetTab, TemplateBody } from "../../sheets/template";
import { sheetColor } from "./SheetFieldView";
import { isDerivedSkill } from "../../lib/sheet-edit";
import { PlusIcon } from "../icons";
import { SkillRaise, StatRaise } from "./ExperienceMode";
import { usePaperFonts } from "./paper-fonts";
import { NEW_ITEM, useSheetEditing, useTap } from "./sheet-editing";
import { isStatBlock, pageBlocks } from "./sheet-layout";
import "./paper.css";
import "./paper-themes.css";

/**
 * La fiche telle que le jeu l'imprime : l'habillage des modèles officiels du
 * site (cadres, polices, bandeaux, localisations autour de la silhouette).
 *
 * Aucune case de saisie ne s'y pose : la feuille reste propre et tient sur un
 * téléphone. Toucher une valeur ouvre son formulaire (`SheetEditor`). La mise
 * en page suit `components/characters/SheetFields.tsx` et `SheetView.tsx` de
 * joutes-app.
 */

type FieldProps<T extends SheetField = SheetField> = { field: T; computed: ComputedSheet; values: SheetValues };

/** Le titre de la section : un champ qui porte le même libellé ne le répète pas. */
const SectionTitle = createContext("");

function Label({ field, children }: { field: SheetField; children?: ReactNode }) {
  const repeated = useContext(SectionTitle).trim().toLowerCase() === field.label.trim().toLowerCase();
  if (repeated && !children) return null;
  return (
    <div className="paper-label">
      <span>{repeated ? "" : field.label}</span>
      {children}
    </div>
  );
}

/** Une valeur sur sa ligne, comme écrite à la main dans la case. */
function Line({ field, value, mono }: { field: SheetField; value: string; mono?: boolean }) {
  const long = field.type === "text" && field.multiline;
  return (
    <div>
      <Label field={field} />
      <p className={`paper-line${long ? " paper-line--long" : ""}${mono ? " paper-mono" : ""}`}>{value || "\u00a0"}</p>
    </div>
  );
}

function Diamond({ size, strong, children }: { size: "md" | "lg"; strong?: boolean; children: ReactNode }) {
  return (
    <span className={`paper-diamond is-${size}${strong ? " is-strong" : ""}`}>
      <span className="paper-shape-value">{children}</span>
    </span>
  );
}

/** Un nombre dans un cercle tracé au pinceau (un ensō, L5A). */
function Enso({ children }: { children: ReactNode }) {
  return (
    <span className="paper-enso">
      <svg viewBox="0 0 64 64" aria-hidden>
        <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="147 164" transform="rotate(-70 32 32)" opacity=".85" />
        <circle cx="32" cy="32" r="24.5" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="80 164" transform="rotate(40 32 32)" opacity=".45" />
      </svg>
      <span className="paper-shape-value">{children}</span>
    </span>
  );
}

/** Un cadran octogonal entre deux crochets (Alien). */
function Octagon({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`paper-octagon is-${size}`}>
      <svg viewBox="0 0 64 64" aria-hidden>
        <polygon points={OCTAGON_FILL} />
        <path d={OCTAGON_EDGE} />
      </svg>
      <span className="paper-octagon-value">{children}</span>
    </span>
  );
}

function PaperNumber({ field, computed, values }: FieldProps<FieldOf<"number">>) {
  const text = displayValue(computed, field, values);
  if (field.look === "octagon") {
    return (
      <div className="paper-plate">
        <span className="paper-plate-label">{field.label}</span>
        <Octagon size="sm">{text}</Octagon>
      </div>
    );
  }
  if (field.look === "diamond" || field.look === "ring") {
    return (
      <div className="paper-shape">
        {field.look === "diamond" ? <Diamond size="md">{text}</Diamond> : <Enso>{text}</Enso>}
        <span className="paper-shape-label">{field.label}</span>
      </div>
    );
  }
  if (field.formula) {
    return (
      <div className="paper-box">
        <span className="paper-box__label">{field.label}</span>
        <strong className="paper-box__value">{text}</strong>
      </div>
    );
  }
  return <Line field={field} value={values[field.key] === undefined && field.default === undefined ? "" : text} />;
}

function PaperSelect({ field, values, computed }: FieldProps<FieldOf<"select">>) {
  if (field.look !== "checks") return <Line field={field} value={displayValue(computed, field, values)} />;
  const raw = values[field.key];
  const selected = new Set(Array.isArray(raw) ? (raw as string[]) : typeof raw === "string" ? [raw] : []);
  return (
    <div>
      <Label field={field} />
      <ul className={`paper-checks${field.multiple ? " paper-checks--row" : ""}`}>
        {field.options.map((option) => (
          <li key={option} className={selected.has(option) ? "is-on" : undefined}>
            <Tick on={selected.has(option)} label={option} round={!field.multiple} />
            {option}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tick({ on, label, round }: { on: boolean; label: string; round?: boolean }) {
  return (
    <span role="img" aria-label={`${label} : ${on ? "✓" : "—"}`} className={`paper-mark${round ? " paper-mark--round" : ""}${on ? " is-on" : ""}`}>
      {on && <span className="paper-mark-check">✓</span>}
    </span>
  );
}

function Ranks({ rank, max }: { rank: number; max: number }) {
  if (max > 6) return <span className="paper-rank-number">{rank}</span>;
  return (
    <span className="paper-ranks" role="img" aria-label={`${rank} / ${max}`}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className={`paper-rank${index < rank ? " is-on" : ""}`} />
      ))}
    </span>
  );
}

function PoolDice({ pool }: { pool: { proficiency: number; ability: number } }) {
  const { t } = useTranslation();
  return (
    <span className="paper-pool" role="img" aria-label={t("characters.paper.pool", pool)}>
      {Array.from({ length: pool.proficiency }, (_, index) => (
        <span key={`p${index}`} className="paper-die is-proficiency" />
      ))}
      {Array.from({ length: pool.ability }, (_, index) => (
        <span key={`a${index}`} className="paper-die" />
      ))}
    </span>
  );
}

const rankMaxOf = (skills: FieldOf<"skills">) => skills.rankMax ?? (skills.mode === "bonus" ? 2 : 5);

function SkillMark({ skills, row, values }: { skills: FieldOf<"skills">; row: SkillRowValue; values: SheetValues }) {
  if (!skills.marks) return null;
  const on = ((values[skills.key] as SkillsValue | undefined)?.marked ?? []).includes(row.key);
  return <Tick on={on} label={row.label} />;
}

/** « Ajouter » sous un tableau, une liste de cartes ou de compétences. */
function AddButton({ field, label }: { field: SheetField; label: string }) {
  const editing = useSheetEditing();
  if (!editing?.canEdit(field)) return null;
  return (
    <button type="button" className="paper-add" onClick={() => editing.open({ field: field.key, item: NEW_ITEM })}>
      <PlusIcon size={13} /> {label}
    </button>
  );
}

/** Rend une ligne de compétence touchable, sauf si elle n'est que calculée. */
function useSkillTap() {
  const tap = useTap();
  return (skills: FieldOf<"skills">, row: SkillRowValue, label = row.label) =>
    isDerivedSkill(skills, row.key) && !skills.marks ? {} : tap(skills, row.key, label);
}

/** La précision d'une compétence (spécialité de Vampire), sur sa ligne pointillée. */
const skillNote = (skills: FieldOf<"skills">, row: SkillRowValue, values: SheetValues) => (values[skills.key] as SkillsValue | undefined)?.notes?.[row.key] ?? "";

/** Une ligne de compétence : case, nom, rangs, total. */
function SkillLine({ skills, row, label, computed, values, stat }: Omit<FieldProps, "field"> & { skills: FieldOf<"skills">; row: SkillRowValue; label?: string; stat?: string }) {
  const tap = useSkillTap();
  const result = computed.skill(skills.key, row.key);
  const rankMax = rankMaxOf(skills);
  const strong = skills.rows.find((item) => item.key === row.key)?.strong;
  const dotted = skills.mode === "rank" && rankMax > 6;
  const name = (
    <span className={`paper-skill-name${dotted ? " paper-skill-dotted" : ""}${strong ? " is-strong" : ""}`}>
      <span>
        {label ?? row.label}
        {stat && <small> ({stat})</small>}
      </span>
    </span>
  );
  if (skills.mode === "bonus") {
    return (
      <div className="paper-skill-line" {...tap(skills, row, label)}>
        <SkillMark skills={skills} row={row} values={values} />
        <Ranks rank={result.rank} max={rankMax} />
        <span className="paper-skill-total">{skillTotal(skills, result.total)}</span>
        {name}
        <SkillRaise skills={skills} rowKey={row.key} label={row.label} />
      </div>
    );
  }
  return (
    <div className={`paper-skill-line${skills.notes ? " has-note" : ""}`} {...tap(skills, row, label)}>
      <SkillMark skills={skills} row={row} values={values} />
      {name}
      {skills.notes && <span className="paper-skill-note">{skillNote(skills, row, values)}</span>}
      {skills.mode === "percent" ? (
        <span className="paper-skill-total">
          {result.rank}
          <small>
            {" "}
            {result.half} · {result.fifth}
          </small>
        </span>
      ) : (
        <>
          <Ranks rank={result.rank} max={rankMax} />
          {result.pool && <PoolDice pool={result.pool} />}
        </>
      )}
      <SkillRaise skills={skills} rowKey={row.key} label={row.label} />
    </div>
  );
}

/** Les compétences rangées sous leur caractéristique, dans l'ordre de la feuille. */
function NestedSkills({ field, computed, values }: FieldProps<FieldOf<"stat">>) {
  return (field.with ?? [])
    .map((key) => computed.fields.get(key))
    .filter((item): item is FieldOf<"skills"> => item?.type === "skills")
    .flatMap((skills) =>
      skillRows(skills, values[skills.key])
        .filter((row) => row.stat === field.key)
        .map((row) => <SkillLine key={`${skills.key}.${row.key}`} skills={skills} row={row} label={skills.nestedLabel} computed={computed} values={values} />),
    );
}

function StatRing({ field, computed }: FieldProps<FieldOf<"stat">>) {
  const tap = useTap();
  const color = RING_COLORS[field.color ?? "slate"] ?? RING_COLORS.slate;
  return (
    <div className="paper-ring" {...tap(field)} style={{ "--ring": color } as CSSProperties}>
      <span className="paper-ring__disc">
        <span className="paper-ring__value">{computed.stat(field.key).value}</span>
        {field.glyph && <span className="paper-ring__glyph">{field.glyph}</span>}
      </span>
      <span className="paper-ring__label">{field.label}</span>
    </div>
  );
}

/** L'attribut dans son cadran, son nom dessous (Alien). */
function OctagonStat({ field, computed }: FieldProps<FieldOf<"stat">>) {
  const tap = useTap();
  return (
    <div className="paper-octagon-stat" {...tap(field)}>
      <Octagon size="lg">{computed.stat(field.key).value}</Octagon>
      <span className="paper-octagon-label">{field.label}</span>
    </div>
  );
}

/** Les compétences d'un attribut, chacune sur sa plaque : le niveau dans le cadran, les dés à lancer sous le nom. */
function OctagonSkills({ field, computed, values }: FieldProps<FieldOf<"stat">>) {
  const tap = useSkillTap();
  return (field.with ?? [])
    .map((key) => computed.fields.get(key))
    .filter((item): item is FieldOf<"skills"> => item?.type === "skills")
    .flatMap((skills) =>
      skillRows(skills, values[skills.key])
        .filter((row) => row.stat === field.key)
        .map((row) => {
          const { rank, total } = computed.skill(skills.key, row.key);
          return (
            <div key={`${skills.key}.${row.key}`} className="paper-plate is-skill" {...tap(skills, row)}>
              <span className="paper-plate-label">
                {row.label}
                {skills.mode !== "rank" && <small className="paper-plate-dice">{skillTotal(skills, total)}</small>}
              </span>
              <Octagon size="sm">{rank}</Octagon>
            </div>
          );
        }),
    );
}

/** Les quatre attributs en losange, chacun bordé de ses compétences (Alien) ; sur un téléphone, les compétences passent dessous. */
function CompassStats({ fields, computed, values }: { fields: FieldOf<"stat">[]; computed: ComputedSheet; values: SheetValues }) {
  return (
    <div className="paper-compass">
      <div className="paper-compass-grid">
        <div className="paper-compass-core">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M50 20L20 50L50 80L80 50Z" vectorEffect="non-scaling-stroke" />
          </svg>
          {fields.map((field, index) => (
            <div key={field.key} className={`is-${COMPASS_SIDES[index]}`}>
              <OctagonStat field={field} computed={computed} values={values} />
            </div>
          ))}
        </div>
        {fields.map((field, index) => (
          <div key={field.key} className={`paper-compass-side is-${COMPASS_SIDES[index]}`}>
            <span className="paper-compass-title">{field.label}</span>
            <div className="paper-compass-group">
              <OctagonSkills field={field} computed={computed} values={values} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const RING_COLORS: Record<string, string> = {
  green: "#5f7f58",
  red: "#b4443a",
  amber: "#c46f35",
  violet: "#8b78a8",
  cyan: "#4a7d9b",
  slate: "#2e2e2b",
};

function PaperStat(props: FieldProps<FieldOf<"stat">>) {
  const { field, computed, values } = props;
  const { t } = useTranslation();
  const tap = useTap();
  const { value, mod } = computed.stat(field.key);
  switch (field.look) {
    case "medallion":
      return (
        <div className="paper-medallion" {...tap(field)}>
          <span className="paper-medallion-value">{mod !== null ? signed(mod) : value}</span>
          <span className="paper-medallion-label">{field.label}</span>
        </div>
      );
    case "block":
      return (
        <div>
          <div className="paper-block-title">{field.label}</div>
          <div className="paper-block-head" {...tap(field)}>
            <span className="paper-block-mod">{mod !== null ? signed(mod) : value}</span>
            {mod !== null && <span className="paper-block-value">{value}</span>}
          </div>
          <NestedSkills {...props} />
        </div>
      );
    case "diamond":
      return (
        <div>
          <div className="paper-block-title">{field.label}</div>
          <div className="paper-diamonds" {...tap(field)}>
            <div className="paper-shape">
              <Diamond size="md">{value}</Diamond>
              <span className="paper-shape-label">{t("characters.paper.value")}</span>
            </div>
            {mod !== null && (
              <div className="paper-shape">
                <Diamond size="lg" strong>
                  {mod}
                </Diamond>
                {field.modLabel && <span className="paper-shape-label">{field.modLabel}</span>}
              </div>
            )}
          </div>
          <NestedSkills {...props} />
        </div>
      );
    case "ring":
      return <StatRing {...props} />;
    case "octagon":
      return (
        <div className="paper-octagon-block">
          <OctagonStat {...props} />
          {field.with?.length ? (
            <div className="paper-compass-group">
              <OctagonSkills {...props} />
            </div>
          ) : null}
        </div>
      );
    case "pips": {
      const max = Math.min(field.max ?? 5, 10);
      return (
        <div className="paper-pips">
          <div className="paper-pips__line" {...tap(field)}>
            <span>
              {field.label}
              {mod !== null && ` (${signed(mod)})`}
            </span>
            <Ranks rank={value} max={max} />
          </div>
          <StatRaise field={field} value={value} />
        </div>
      );
    }
    case "band": {
      const extras = (field.extras ?? []).map((key) => computed.fields.get(key)).filter((item): item is SheetField => Boolean(item));
      return (
        <div className="paper-band">
          <div className="paper-band__head">
            <div className="paper-band-title" {...tap(field)}>
              {field.label} ({value})
            </div>
            <StatRaise field={field} value={value} />
            <dl className="paper-band__extras">
              {extras.map((extra) => (
                <div key={extra.key} {...tap(extra)}>
                  <dt>{extra.label}</dt>
                  <dd>{displayValue(computed, extra, values) || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="paper-band__skills">
            <NestedSkills {...props} />
          </div>
        </div>
      );
    }
    default:
      return (
        <div>
          <div className="paper-box" {...tap(field)}>
            <span className="paper-box__label">{field.label}</span>
            <strong className="paper-box__value">{mod !== null ? signed(mod) : value}</strong>
            {mod !== null && <span className="paper-box__sub">{value}</span>}
          </div>
          <NestedSkills {...props} />
        </div>
      );
  }
}

function PaperPercent({ field, computed }: FieldProps<FieldOf<"percent">>) {
  const { value, half, fifth } = computed.percent(field.key);
  return (
    <div className="paper-triple">
      <span className="paper-triple__label">{field.label}</span>
      <strong className="paper-triple__value">{value}</strong>
      <span className="paper-triple__parts">
        <span>{half}</span>
        <span>{fifth}</span>
      </span>
    </div>
  );
}

function NumberTrack({ label, min, max, value }: { label: string; min: number; max: number; value: number }) {
  return (
    <div className="paper-track" role="img" aria-label={`${label} : ${value} / ${max}`}>
      {Array.from({ length: Math.max(0, max - min + 1) }, (_, index) => {
        const step = min + index;
        return (
          // Un `button` éteint : les habillages dessinent la valeur cerclée sur lui.
          <button key={step} type="button" disabled className={step === value ? "is-current" : step < value ? "is-past" : "is-future"}>
            {String(step).padStart(max >= 10 ? 2 : 1, "0")}
          </button>
        );
      })}
    </div>
  );
}

/** Spirale (7e Mer) : les cases vont du bord au centre, chaque étoile porte un effet. */
function Spiral({ field, current, max }: { field: FieldOf<"gauge">; current: number; max: number }) {
  const major = field.major ?? 5;
  const { points, size, ratio } = spiralPoints(max, major);
  const stages = spiralStages(field.stages ?? [], max, major);
  const reached = Math.floor(current / major);
  return (
    <div className="paper-spiral__body">
      <div className="paper-spiral__figure" style={{ aspectRatio: ratio }} role="img" aria-label={`${field.label} : ${current} / ${max}`}>
        {points.map((point, index) => (
          <span
            key={index}
            className={`paper-spiral-step${point.star ? " is-star" : ""}${index < current ? " is-on" : ""}`}
            style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%`, width: `${size * (point.star ? 135 : 100)}%` }}
          >
            <svg viewBox="-6 -6 112 112" aria-hidden>
              {point.star ? <polygon points={SPIRAL_STAR} /> : <circle cx="50" cy="50" r="42" />}
              {point.star && (
                <text x="50" y="52" textAnchor="middle" dominantBaseline="middle">
                  {(index + 1) / major}
                </text>
              )}
            </svg>
          </span>
        ))}
      </div>
      {stages.length > 0 && (
        <ul className="paper-spiral-stages">
          {stages.map((stage, index) => (
            <li key={index} className={index < reached ? "is-reached" : undefined}>
              <strong>{index + 1}.</strong> {stage}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Une rangée de cases carrées (Alien). */
function BoxRow({ label, count, filled }: { label: string; count: number; filled: number }) {
  return (
    <div className="paper-boxes" role="img" aria-label={`${label} : ${filled} / ${count}`}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={`paper-box-step${index < filled ? " is-on" : ""}`} />
      ))}
    </div>
  );
}

/** Une jauge de dégâts (Vampire) : une croix par dégât aggravé, puis une barre par superficiel. */
function DamageRow({ label, max, current, aggravated }: { label: string; max: number; current: number; aggravated: number }) {
  const { t } = useTranslation();
  return (
    <div className="paper-boxes" role="img" aria-label={t("characters.damage.summary", { label, superficial: current - aggravated, aggravated, max })}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className={`paper-box-step${index < aggravated ? " is-aggravated" : index < current ? " is-superficial" : ""}`} />
      ))}
    </div>
  );
}

function PaperGauge({ field, computed }: FieldProps<FieldOf<"gauge">>) {
  const { t } = useTranslation();
  const { current, max, temp, aggravated = 0 } = computed.gauge(field.key);
  if (field.aggravated && max !== null && max >= 1 && max <= 40) {
    return (
      <div>
        <Label field={field}>
          <span>
            {Math.max(0, max - current)} / {max}
          </span>
        </Label>
        <DamageRow label={field.label} max={max} current={current} aggravated={aggravated} />
      </div>
    );
  }
  if (field.look === "threshold") {
    return (
      <div className="paper-threshold">
        <div className="paper-threshold__title">{field.label}</div>
        <div className="paper-threshold__cells">
          <strong>{max ?? "—"}</strong>
          <strong>{current}</strong>
          <span className="paper-threshold-label is-max">{t("characters.paper.threshold")}</span>
          <span className="paper-threshold-label is-current">{t("characters.paper.current")}</span>
        </div>
      </div>
    );
  }
  if (field.look === "diamond") {
    return (
      <div>
        <Label field={field} />
        <div className="paper-diamonds">
          <div className="paper-shape">
            <Diamond size="md">{max ?? "—"}</Diamond>
            <span className="paper-shape-label">{t("characters.paper.max")}</span>
          </div>
          <div className="paper-shape">
            <Diamond size="lg" strong>
              {current}
            </Diamond>
            <span className="paper-shape-label">{t("characters.paper.current")}</span>
          </div>
        </div>
      </div>
    );
  }
  if (field.look === "boxes" && max !== null && max >= 1 && max <= 40) {
    return (
      <div>
        <Label field={field}>
          <span>
            {current} / {max}
          </span>
        </Label>
        <BoxRow label={field.label} count={max} filled={current} />
      </div>
    );
  }
  const head = (
    <div className="paper-gauge__head">
      <strong>{field.label}</strong>
      <span>
        <strong>{current}</strong>
        {max !== null && ` / ${max}`}
        {temp > 0 && ` +${temp}`}
      </span>
    </div>
  );
  if (field.look === "track" && max !== null && max <= 120) {
    return (
      <div>
        {head}
        <NumberTrack label={field.label} min={0} max={max} value={current} />
      </div>
    );
  }
  if (field.look === "spiral" && max !== null && max >= 1 && max <= 60) {
    return (
      <div className="paper-spiral">
        {head}
        <Spiral field={field} current={current} max={max} />
      </div>
    );
  }
  return (
    <div className="paper-gauge">
      {head}
      {max !== null && (
        <div className="paper-gauge__bar">
          <span style={{ width: `${max ? Math.max(0, Math.min(1, current / max)) * 100 : 0}%`, background: sheetColor(field.color, field.inverted ? "amber" : "green") }} />
        </div>
      )}
    </div>
  );
}

function PaperDots({ field, computed }: FieldProps<FieldOf<"dots">>) {
  const { checked, max } = computed.dots(field.key);
  const color = sheetColor(field.color, "violet");
  return (
    <div>
      <Label field={field}>
        <span>
          {checked} / {max}
        </span>
      </Label>
      {field.look === "square" ? <BoxRow label={field.label} count={max} filled={checked} /> : <div className="paper-dots">
        {Array.from({ length: max }, (_, index) => (
          <span key={index} className={`paper-dot${field.look === "diamond" ? " is-diamond" : ""}`} style={index < checked ? { background: color, borderColor: color } : undefined} />
        ))}
      </div>}
    </div>
  );
}

function PaperSkills({ field, computed, values }: FieldProps<FieldOf<"skills">>) {
  const { t, i18n } = useTranslation();
  const tap = useSkillTap();
  const adder = field.custom && <AddButton field={field} label={t("characters.edit.newSkill")} />;
  // Rangées dans le bloc de chaque caractéristique : rien à afficher ici.
  if (field.look === "nested") return null;
  const groups = groupSkillRows(skillRows(field, values[field.key]), i18n.language);
  const statLabel = (key?: string) => (key ? computed.fields.get(key)?.label.slice(0, 3) : undefined);
  if (field.look === "table") {
    const total = field.mode === "pool" ? t("characters.paper.dicePool") : t("characters.paper.total");
    const columns = 1 + (field.mode === "percent" ? 0 : 1) + (field.mode === "rank" ? 0 : 1);
    return (
      <div className="paper-skills-table">
        <table>
          <thead>
            <tr>
              <th>{field.label}</th>
              {field.mode !== "percent" && <th className="is-ranks">{t("characters.paper.ranks")}</th>}
              {field.mode !== "rank" && <th className="is-total">{total}</th>}
            </tr>
          </thead>
          <tbody>
            {groups.map(({ group, rows }) => (
              <Fragment key={group ?? "_"}>
                {group && (
                  <tr className="paper-skill-group">
                    <td colSpan={columns}>{group}</td>
                  </tr>
                )}
                {rows.map((row) => {
                  const result = computed.skill(field.key, row.key);
                  return (
                    <tr key={row.key}>
                      <td>
                        <span className="paper-skill-cell" {...tap(field, row)}>
                          <SkillMark skills={field} row={row} values={values} />
                          <span>
                            {row.label}
                            {row.stat && <small> ({statLabel(row.stat)})</small>}
                          </span>
                        </span>
                        <SkillRaise skills={field} rowKey={row.key} label={row.label} />
                      </td>
                      {field.mode !== "percent" && (
                        <td className="is-ranks">
                          <Ranks rank={result.rank} max={rankMaxOf(field)} />
                        </td>
                      )}
                      {field.mode !== "rank" && (
                        <td className="is-total">{result.pool ? <PoolDice pool={result.pool} /> : <strong>{field.mode === "percent" ? result.rank : skillTotal(field, result.total)}</strong>}</td>
                      )}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
        {adder}
      </div>
    );
  }
  if (field.look === "columns") {
    // Une colonne par groupe (Vampire), dans l'ordre du modèle.
    return (
      <div>
        <Label field={field} />
        <div className="paper-skill-groups">
          {groups.map(({ group, rows }) => (
            <div key={group ?? "_"}>
              {group && <div className="paper-skill-group-title">{group}</div>}
              {rows.map((row) => (
                <SkillLine key={row.key} skills={field} row={row} computed={computed} values={values} stat={statLabel(row.stat)} />
              ))}
            </div>
          ))}
        </div>
        {adder}
      </div>
    );
  }
  return (
    <div>
      <Label field={field} />
      {groups.map(({ group, rows }) => {
        const info = group ? field.groups?.find((item) => item.group === group) : undefined;
        const lines = rows.map((row) => <SkillLine key={row.key} skills={field} row={row} computed={computed} values={values} stat={statLabel(row.stat)} />);
        return (
          <div key={group ?? "_"} className={`paper-skill-family${info?.approaches?.length ? " has-approaches" : ""}`} data-group={group ?? undefined}>
            <div>
              {group && (
                <div className="paper-skill-group-title">
                  <span>{group}</span>
                </div>
              )}
              {info?.hint && <p className="paper-skill-hint">{info.hint}</p>}
              <div className={rows.length > 8 ? "paper-skill-columns" : undefined}>{lines}</div>
            </div>
            {info?.approaches?.length ? (
              <div>
                <div className="paper-skill-group-title">
                  <span>{t("characters.paper.approaches")}</span>
                </div>
                <ul className="paper-approaches">
                  {info.approaches.map((approach) => {
                    const stat = computed.fields.get(approach.stat);
                    return (
                      <li key={approach.label}>
                        <span>{approach.label}</span>
                        <span className="paper-approach-value" style={{ background: RING_COLORS[(stat?.type === "stat" && stat.color) || "slate"] }}>
                          {formulaNumber(computed.value(approach.stat))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })}
      {adder}
    </div>
  );
}

/** Un tableau en blocs (Disciplines de Vampire) : le nom et les ronds en tête, les autres colonnes dessous. */
function PaperBlocks({ field, values }: FieldProps<FieldOf<"table">>) {
  const { t } = useTranslation();
  const tap = useTap();
  const rows = Array.isArray(values[field.key]) ? (values[field.key] as TableRow[]) : [];
  const shown = field.columns.filter((column) => !column.hidden && !column.from);
  const title = shown.find((column) => column.type === "text" && column.key !== field.detail) ?? shown[0];
  const text = (row: TableRow, key: string) => (row[key] === undefined ? "" : String(row[key]));
  return (
    <div>
      <Label field={field} />
      {rows.length === 0 && <p className="paper-line">{t("characters.paper.emptyTable")}</p>}
      <div className="paper-table-blocks">
        {rows.map((row) => (
          <div key={row.id} className="paper-table-block" {...tap(field, row.id, text(row, title.key))}>
            <div className="paper-table-block-head">
              <strong>{text(row, title.key) || "—"}</strong>
              {shown
                .filter((column) => column.type === "dots")
                .map((column) => (
                  <Ranks key={column.key} rank={Number(row[column.key]) || 0} max={column.max ?? 5} />
                ))}
            </div>
            {shown
              .filter((column) => column !== title && column.type !== "dots")
              .map((column) => (
                <p key={column.key}>{text(row, column.key)}</p>
              ))}
          </div>
        ))}
      </div>
      <AddButton field={field} label={t("characters.edit.add")} />
    </div>
  );
}

function PaperTable({ field, computed, values }: FieldProps<FieldOf<"table">>) {
  const { t } = useTranslation();
  const tap = useTap();
  const rows = Array.isArray(values[field.key]) ? (values[field.key] as TableRow[]) : [];
  const detail = field.detail ? field.columns.find((column) => column.key === field.detail) : undefined;
  const columns = field.columns.filter((column) => !column.hidden && column !== detail);
  const cellOf = (row: TableRow, column: (typeof columns)[number]): ReactNode => {
    if (column.from) {
      const source = field.columns.find((item) => item.key === column.from?.column);
      const name = source ? row[source.key] : undefined;
      const found = source?.suggest && typeof name === "string" ? computed.skillByLabel(source.suggest, name) : null;
      if (!found) return "—";
      if (found.pool) return <PoolDice pool={found.pool} />;
      const part = column.from.part ?? "total";
      return (part === "half" ? found.half : part === "fifth" ? found.fifth : found.total) ?? "—";
    }
    const cell = row[column.key];
    if (column.type === "dots") return <Ranks rank={Number(cell) || 0} max={column.max ?? 5} />;
    return cell === true ? "✓" : cell === false || cell === undefined ? "" : String(cell);
  };
  return (
    <div>
      <Label field={field} />
      <div className="paper-table">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} style={column.width ? { width: column.width } : undefined}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <Fragment key={row.id}>
                {/* Toute la ligne se touche ; au clavier, c'est sa première case qui l'ouvre. */}
                <tr onClick={tap(field, row.id).onClick}>
                  {columns.map((column, index) => (
                    <td key={column.key} className={column.type === "dice" ? "paper-mono" : undefined}>
                      {index === 0 ? <span {...tap(field, row.id)}>{cellOf(row, column) || "—"}</span> : cellOf(row, column)}
                    </td>
                  ))}
                </tr>
                {detail && row[detail.key] && (
                  <tr className="paper-table__detail">
                    <td colSpan={columns.length}>{String(row[detail.key])}</td>
                  </tr>
                )}
              </Fragment>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="paper-table__empty">
                  {t("characters.paper.emptyTable")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <AddButton field={field} label={t("characters.edit.add")} />
    </div>
  );
}

function PaperCards({ field, values }: FieldProps<FieldOf<"cards">>) {
  const { t } = useTranslation();
  const tap = useTap();
  const cards = Array.isArray(values[field.key]) ? (values[field.key] as CardValue[]) : [];
  return (
    <div>
      <Label field={field} />
      {cards.length === 0 && <p className="paper-line">—</p>}
      <div className="paper-cards">
        {cards.map((card) => (
          <div key={card.id} className={`paper-card${card.active === false ? " is-off" : ""}`} {...tap(field, card.id, card.title)}>
            <div className="paper-card__head">
              <strong>{card.title}</strong>
              {card.tags?.length ? <small>{card.tags.join(" · ")}</small> : null}
            </div>
            {card.text && <p>{card.text}</p>}
          </div>
        ))}
      </div>
      <AddButton field={field} label={t("characters.edit.add")} />
    </div>
  );
}

/** Les localisations (Te Deum) : une carte par zone, autour d'une silhouette tracée en traits. */
function PaperZones({ field, computed, values }: FieldProps<FieldOf<"zones">>) {
  const { t } = useTranslation();
  const tap = useTap();
  const stored = (values[field.key] as ZonesValue | undefined) ?? {};
  const silhouette = field.look !== "list";
  return (
    <div>
      <Label field={field} />
      <div className={`paper-zones${silhouette ? " has-silhouette" : ""}`}>
        {silhouette && (
          <svg aria-hidden viewBox="0 0 200 260" className="paper-silhouette" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="100" cy="30" r="18" />
            <path d="M100 48v10M70 64q30-10 60 0l-4 72q-26 8-52 0z" />
            <path d="M70 66 38 112 26 150M130 66l32 46 12 38" />
            <path d="M78 138l-8 60-4 52M122 138l8 60 4 52M100 140v30" />
          </svg>
        )}
        {field.zones.map((zone) => {
          const value = stored[zone.key] ?? {};
          const { protection, hit } = computed.zone(field.key, zone.key);
          return (
            <div key={zone.key} className={`paper-zone${silhouette && zone.wide ? " is-wide" : ""}`} {...tap(field, zone.key, zone.label)}>
              <div className="paper-zone-title">
                {zone.range ? `${zone.range}. ` : ""}
                {zone.label}
              </div>
              <dl>
                <div>
                  <dt>{t("characters.zoneArmor")}</dt>
                  <dd>{value.armor || "—"}</dd>
                  <dd className="paper-zone__number">{protection}</dd>
                </div>
                {hit !== null && (
                  <div>
                    <dt>
                      {field.hitLabel ?? t("characters.zoneHit")}
                      {zone.mod ? ` (${signed(zone.mod)})` : ""}
                    </dt>
                    <dd className="paper-zone__number paper-zone-hit">{hit}</dd>
                  </div>
                )}
                <div>
                  <dt>{t("characters.zoneWounds")}</dt>
                  <dd>{value.wounds || "—"}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PaperField(props: FieldProps) {
  const { t } = useTranslation();
  const tap = useTap();
  const { field, computed, values } = props;
  switch (field.type) {
    case "number":
      return <PaperNumber {...props} field={field} />;
    case "select":
      return <PaperSelect {...props} field={field} />;
    case "checkbox":
      return (
        <div className="paper-checkbox">
          <Tick on={values[field.key] === true} label={field.label} />
          {field.label}
        </div>
      );
    case "stat":
      return (
        <>
          <PaperStat {...props} field={field} />
          {/* Le bandeau place lui-même son bouton, sous son titre. */}
          {field.look !== "band" && <StatRaise field={field} value={computed.stat(field.key).value} />}
        </>
      );
    case "percent":
      return <PaperPercent {...props} field={field} />;
    case "gauge":
      return <PaperGauge {...props} field={field} />;
    case "dots":
      return <PaperDots {...props} field={field} />;
    case "track": {
      const value = formulaNumber(computed.value(field.key));
      if (field.max - field.min > 120) return <Line field={field} value={String(value)} />;
      return (
        <div>
          <Label field={field}>
            <strong>{value}</strong>
          </Label>
          <NumberTrack label={field.label} min={field.min} max={field.max} value={value} />
        </div>
      );
    }
    case "skills":
      return <PaperSkills {...props} field={field} />;
    case "table":
      return field.look === "blocks" ? <PaperBlocks {...props} field={field} /> : <PaperTable {...props} field={field} />;
    case "cards":
      return <PaperCards {...props} field={field} />;
    case "zones":
      return <PaperZones {...props} field={field} />;
    case "note":
      return (
        <div className="paper-note">
          <div className="paper-note-title">{field.label}</div>
          <p>{field.text}</p>
        </div>
      );
    case "image": {
      const url = values[field.key];
      return (
        <div>
          <Label field={field} />
          <div className="paper-image">{typeof url === "string" && url ? <img src={url} alt={field.label} /> : null}</div>
        </div>
      );
    }
    case "file": {
      const file = values[field.key] as FileValue | undefined;
      return (
        <div>
          <Label field={field}>
            <span {...tap(field)}>{t("characters.edit.changeImage")}</span>
          </Label>
          <p className="paper-line">
            {file?.url ? (
              <a href={file.url} target="_blank" rel="noreferrer">
                {file.name}
              </a>
            ) : (
              "—"
            )}
          </p>
        </div>
      );
    }
    default: {
      const value = field.formula ? String(computed.value(field.key) ?? "") : typeof values[field.key] === "string" ? (values[field.key] as string) : "";
      return <Line field={field} value={value} mono={field.type === "dice"} />;
    }
  }
}

const WIDE: SheetField["type"][] = ["table", "skills", "cards", "zones"];

/** Ces champs ont leurs propres cibles (une ligne, une zone…) ; la case entière des autres se touche. */
const OWN_TARGETS: SheetField["type"][] = [...WIDE, "stat", "file"];

export function PaperSheet({
  body,
  tab,
  computed,
  values,
  extraFields,
  loose,
  embedded,
  isOwner,
}: {
  body: TemplateBody;
  tab: SheetTab;
  computed: ComputedSheet;
  values: SheetValues;
  extraFields: ExtraField[];
  /** Les champs ajoutés sans section, montrés au bas du premier onglet. */
  loose: SheetField[];
  embedded: Set<string>;
  isOwner: boolean;
}) {
  const theme = body.theme ?? "joutes";
  usePaperFonts(theme);
  const tap = useTap();

  const renderFields = (all: SheetField[], columns: number) => (
    <div className={`paper-grid is-${columns}${all.some(isStatBlock) ? " is-stacked" : ""}`}>
      {all.map((field) => {
        const span = Math.min(field.span ?? 1, columns);
        const wide = WIDE.includes(field.type) || (span > 1 && span >= columns);
        return (
          <div key={field.key} className={wide ? "is-wide" : span > 1 ? "is-span" : undefined} {...(OWN_TARGETS.includes(field.type) ? {} : tap(field))}>
            <PaperField field={field} computed={computed} values={values} />
          </div>
        );
      })}
    </div>
  );

  const renderSection = (section: SheetSection) => {
    let fields = [...section.fields, ...extraFields.filter((extra) => extra.section === section.key).map((extra) => extra.field)]
      .filter((field) => !field.private || isOwner)
      .filter((field) => !embedded.has(field.key) && !(field.type === "skills" && field.look === "nested"));
    if (fields.length === 0) return null;
    // Les cinq anneaux de L5A en pentagone, les quatre attributs d'Alien en losange ; le reste en grille dessous.
    const shaped = section.arrange === "pentagon" ? 5 : section.arrange === "compass" ? 4 : 0;
    const rings = fields.filter((field): field is FieldOf<"stat"> => field.type === "stat").slice(0, shaped);
    fields = fields.filter((field) => !rings.some((ring) => ring.key === field.key));
    return (
      <section key={section.key} data-section={section.key} className="paper-section">
        {section.title && <h3 className="paper-title">{section.title}</h3>}
        <SectionTitle.Provider value={section.title ?? ""}>
          {rings.length > 0 && section.arrange === "compass" && <CompassStats fields={rings} computed={computed} values={values} />}
          {rings.length > 0 && section.arrange === "pentagon" && (
            <div className="paper-pentagon">
              {rings.map((ring) => (
                <StatRing key={ring.key} field={ring} computed={computed} values={values} />
              ))}
            </div>
          )}
          {fields.length > 0 && renderFields(fields, section.columns ?? 2)}
        </SectionTitle.Provider>
      </section>
    );
  };

  const count = tab.columns ?? 1;
  const widths = (tab.columnWidths ?? Array.from({ length: count }, () => 1)).map((width) => `minmax(0, ${width}fr)`).join(" ");
  return (
    <div className="paper">
      <div
        className="paper-root"
        data-sheet-theme={theme}
        data-headings={body.headings}
        style={body.accent ? ({ "--sheet-accent": body.accent } as CSSProperties) : undefined}
      >
        <div className="paper-page">
          {pageBlocks(tab).map((block, index) =>
            block.kind === "full" ? (
              renderSection(block.section)
            ) : (
              <div key={`band-${index}`} className={`paper-columns is-${count}`} style={{ "--paper-columns": widths } as CSSProperties}>
                {block.columns.map((sections, column) => (
                  <div key={column}>{sections.map(renderSection)}</div>
                ))}
              </div>
            ),
          )}
          {loose.length > 0 && <section className="paper-section">{renderFields(loose, 2)}</section>}
        </div>
      </div>
    </div>
  );
}
