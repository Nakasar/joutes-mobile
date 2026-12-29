import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { uploadSheetImage } from "../../api/characters";
import { addSkill, isDerivedSkill, markSkill, newItemId, parseNumber, removeItem, removeSkill, writeItem, writeZone } from "../../lib/sheet-edit";
import { skillRows, type CardValue, type ComputedSheet, type FileValue, type SheetValues, type SkillsValue, type TableRow, type ZonesValue, type ZoneValue } from "../../sheets/compute";
import { formulaNumber } from "../../sheets/formula";
import type { SheetOp } from "../../sheets/ops";
import type { FieldOf, SheetField } from "../../sheets/template";
import { MinusIcon, PlusIcon, TrashIcon } from "../icons";
import { NEW_ITEM, type EditTarget } from "./sheet-editing";

/**
 * Le formulaire d'une valeur de la fiche, dans une feuille en bas d'écran.
 *
 * Rien ne part avant « Enregistrer », et la feuille ne se ferme qu'une fois
 * l'enregistrement confirmé : un texte tapé pendant une coupure reste là, à
 * renvoyer.
 */

type Shared = {
  computed: ComputedSheet;
  values: SheetValues;
  isOwner: boolean;
  /** Envoie les opérations ; rend le message d'erreur, ou `null` si tout est passé. */
  onSave: (ops: SheetOp[]) => Promise<string | null>;
  onClose: () => void;
};
type Props<T extends SheetField = SheetField> = Shared & { field: T; item?: string };

/** Le cadre commun. `build` rend les opérations, ou un message quand la saisie ne va pas. */
function Shell({ title, field, build, remove, onSave, onClose, children }: Pick<Shared, "onSave" | "onClose"> & {
  title: string;
  field: SheetField;
  build: () => SheetOp[] | string;
  remove?: () => SheetOp[];
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const dirty = useRef(false);
  const panel = useRef<HTMLDivElement>(null);

  // Le focus entre dans la feuille (Échap, lecteur d'écran), sans ouvrir le clavier ; il revient d'où il vient.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const send = async (ops: SheetOp[]) => {
    if (ops.length === 0) return onClose();
    setBusy(true);
    setError(null);
    const failure = await onSave(ops);
    if (failure === null) return onClose();
    setError(failure);
    setBusy(false);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const ops = build();
    if (typeof ops === "string") setError(ops);
    else void send(ops);
  };
  /** Toucher à côté ferme la feuille, sauf si l'on y a déjà saisi quelque chose. */
  const dismiss = () => {
    if (!dirty.current && !busy) onClose();
  };

  return createPortal(
    <div className="sheet-overlay" onClick={dismiss}>
      <div
        ref={panel}
        tabIndex={-1}
        className="sheet sheet-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") dismiss();
        }}
      >
        <div className="sheet__handle" />
        <form className="sheet__body form-sheet" onSubmit={submit} noValidate>
          <h2 id={titleId} className="form-sheet__title">
            {title}
          </h2>
          {field.help && <p className="muted sheet-editor__help">{field.help}</p>}
          <div
            className="sheet-editor__fields"
            onInput={() => {
              dirty.current = true;
            }}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("button")) dirty.current = true;
            }}
          >
            {children}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="sheet-editor__actions">
            {remove && (
              <button type="button" className="btn btn--outline sheet-editor__remove" disabled={busy} onClick={() => (confirming ? void send(remove()) : setConfirming(true))}>
                <TrashIcon size={16} /> {confirming ? t("characters.edit.confirmRemove") : t("common.remove")}
              </button>
            )}
            <button type="button" className="btn btn--outline" disabled={busy} onClick={onClose}>
              {t("common.cancel")}
            </button>
            <button type="submit" className="btn btn--grad" disabled={busy}>
              {busy ? t("common.saving") : t("common.save")}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="muted sheet-editor__help">{hint}</span>}
    </label>
  );
}

/** Un nombre : au clavier, ou d'un cran à la fois. */
function NumberRow({ label, hint, value, onChange, min, max, fallback, placeholder }: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  /** D'où partent − et + quand la case est vide. */
  fallback?: number;
  placeholder?: string;
}) {
  const step = (by: number) => {
    const next = (parseNumber(value) ?? fallback ?? 0) + by;
    onChange(String(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next))));
  };
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="sheet-editor__number">
        <button type="button" className="sheet-stepper__btn" aria-label={`${label} −1`} onClick={() => step(-1)}>
          <MinusIcon size={18} />
        </button>
        <input type="number" step="any" aria-label={label} value={value} placeholder={placeholder} onFocus={(event) => event.target.select()} onChange={(event) => onChange(event.target.value)} />
        <button type="button" className="sheet-stepper__btn" aria-label={`${label} +1`} onClick={() => step(1)}>
          <PlusIcon size={18} />
        </button>
      </div>
      {hint && <span className="muted sheet-editor__help">{hint}</span>}
    </div>
  );
}

/** Une valeur calculée que le joueur peut forcer ; case vide : le calcul reprend. */
function useOverride({ node, computed, value }: { node: string; computed: ComputedSheet; value: number }) {
  const { t } = useTranslation();
  const initial = computed.overridden(node) ? String(value) : "";
  const [text, setText] = useState(initial);
  return {
    row: (label: string) => <NumberRow label={label} value={text} onChange={setText} fallback={value} placeholder={String(value)} hint={t("characters.edit.computed")} />,
    ops: (): SheetOp[] => (text === initial ? [] : [{ op: "override", node, value: parseNumber(text) ?? null }]),
  };
}

function TextEditor({ field, values, ...shared }: Props<FieldOf<"text"> | FieldOf<"dice">>) {
  const [text, setText] = useState(typeof values[field.key] === "string" ? (values[field.key] as string) : "");
  const long = field.type === "text" && field.multiline;
  return (
    <Shell {...shared} field={field} title={field.label} build={() => [{ op: "set", key: field.key, value: text.trim() }]}>
      {long ? (
        <textarea aria-label={field.label} rows={8} maxLength={20_000} value={text} onChange={(event) => setText(event.target.value)} />
      ) : (
        <input aria-label={field.label} maxLength={field.type === "dice" ? 60 : 300} placeholder={field.type === "dice" ? "2d6+1" : undefined} value={text} onChange={(event) => setText(event.target.value)} />
      )}
    </Shell>
  );
}

function NumberEditor({ field, computed, values, isOwner, ...shared }: Props<FieldOf<"number"> | FieldOf<"stat"> | FieldOf<"percent"> | FieldOf<"track"> | FieldOf<"dots">>) {
  const { t } = useTranslation();
  const calculated = field.type === "number" && Boolean(field.formula);
  const value = field.type === "dots" ? computed.dots(field.key).checked : formulaNumber(computed.value(field.key));
  const [min, max] = field.type === "dots" ? [0, computed.dots(field.key).max] : field.type === "percent" ? [0, 999] : [field.min, field.max];
  const [text, setText] = useState(String(value));
  const mod = field.type === "stat" ? computed.stat(field.key).mod : null;
  const forced = useOverride({ node: calculated ? field.key : `${field.key}.mod`, computed, value: calculated ? value : (mod ?? 0) });
  const build = () => {
    const ops: SheetOp[] = [];
    if (!calculated) {
      const next = parseNumber(text);
      if (next === undefined) return t("characters.edit.badNumber");
      if (next !== value) ops.push({ op: "set", key: field.key, value: next });
    }
    return [...ops, ...forced.ops()];
  };
  return (
    <Shell {...shared} field={field} title={field.label} build={build}>
      {calculated ? forced.row(field.label) : <NumberRow label={field.type === "stat" ? t("characters.edit.value") : field.label} value={text} onChange={setText} min={min} max={max} />}
      {field.type === "stat" && mod !== null && isOwner && forced.row(field.modLabel ?? t("characters.edit.modifier"))}
    </Shell>
  );
}

function GaugeEditor({ field, computed, values, isOwner, ...shared }: Props<FieldOf<"gauge">>) {
  const { t } = useTranslation();
  const gauge = computed.gauge(field.key);
  const [current, setCurrent] = useState(String(gauge.current));
  const [temp, setTemp] = useState(String(gauge.temp));
  const [aggravated, setAggravated] = useState(String(gauge.aggravated ?? 0));
  const [max, setMax] = useState(gauge.max === null ? "" : String(gauge.max));
  // Un maximum du modèle se force ; un maximum absent du modèle se saisit.
  const typed = field.max === undefined;
  const forced = useOverride({ node: `${field.key}.max`, computed, value: gauge.max ?? 0 });
  const build = () => {
    const ops: SheetOp[] = [];
    const next = { current: parseNumber(current), temp: parseNumber(temp), max: parseNumber(max), aggravated: parseNumber(aggravated) };
    if (next.current === undefined || next.temp === undefined || next.max === undefined || next.aggravated === undefined) return t("characters.edit.badNumber");
    if (typed && next.max !== null && next.max !== gauge.max) ops.push({ op: "part", key: field.key, part: "max", value: next.max });
    if (!typed) ops.push(...forced.ops());
    if (next.current !== null && next.current !== gauge.current) {
      const limit = typed ? next.max : gauge.max;
      const top = ops.length && !typed ? Infinity : (limit ?? Infinity);
      ops.push({ op: "part", key: field.key, part: "current", value: Math.max(0, Math.min(next.current, top)) });
    }
    if (field.temp && (next.temp ?? 0) !== gauge.temp) ops.push({ op: "part", key: field.key, part: "temp", value: next.temp ?? 0 });
    // Après le total : les aggravés en font partie.
    if (field.aggravated && (next.aggravated ?? 0) !== (gauge.aggravated ?? 0)) ops.push({ op: "part", key: field.key, part: "aggravated", value: next.aggravated ?? 0 });
    return ops;
  };
  return (
    <Shell {...shared} field={field} title={field.label} build={build}>
      <NumberRow label={field.aggravated ? t("characters.damage.total") : t("characters.paper.current")} value={current} onChange={setCurrent} min={0} />
      {field.aggravated && <NumberRow label={t("characters.damage.ofWhich")} value={aggravated} onChange={setAggravated} min={0} max={Math.max(0, parseNumber(current) ?? 0)} />}
      {field.temp && <NumberRow label={t("characters.edit.temp")} value={temp} onChange={setTemp} min={0} />}
      {typed ? <NumberRow label={t("characters.edit.max")} value={max} onChange={setMax} min={0} /> : isOwner && forced.row(t("characters.edit.max"))}
    </Shell>
  );
}

function Choice({ type, name, checked, onChange, children }: { type: "checkbox" | "radio"; name?: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="check-row">
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

function SelectEditor({ field, values, ...shared }: Props<FieldOf<"select">>) {
  const { t } = useTranslation();
  const raw = values[field.key];
  const [selected, setSelected] = useState<string[]>(Array.isArray(raw) ? (raw as string[]) : typeof raw === "string" && raw ? [raw] : []);
  const toggle = (option: string) => setSelected((current) => (current.includes(option) ? current.filter((item) => item !== option) : [...current, option]));
  const build = (): SheetOp[] => [{ op: "set", key: field.key, value: field.multiple ? field.options.filter((option) => selected.includes(option)) : (selected[0] ?? null) }];
  return (
    <Shell {...shared} field={field} title={field.label} build={build}>
      {!field.multiple && (
        <Choice type="radio" name={field.key} checked={selected.length === 0} onChange={() => setSelected([])}>
          {t("characters.edit.none")}
        </Choice>
      )}
      {field.options.map((option) => (
        <Choice key={option} type={field.multiple ? "checkbox" : "radio"} name={field.key} checked={selected.includes(option)} onChange={() => (field.multiple ? toggle(option) : setSelected([option]))}>
          {option}
        </Choice>
      ))}
    </Shell>
  );
}

function ZoneEditor({ field, item, values, ...shared }: Props<FieldOf<"zones">>) {
  const { t } = useTranslation();
  const zone = field.zones.find((candidate) => candidate.key === item);
  const stored = ((values[field.key] as ZonesValue | undefined) ?? {})[item ?? ""] ?? {};
  const [wounds, setWounds] = useState(stored.wounds ?? "");
  const [armor, setArmor] = useState(stored.armor ?? "");
  const [protection, setProtection] = useState(String(stored.protection ?? 0));
  if (!zone) return null;
  const build = () => {
    const number = parseNumber(protection);
    if (number === undefined) return t("characters.edit.badNumber");
    const next: ZoneValue = { wounds, armor, ...(number ? { protection: number } : {}) };
    return writeZone(field, values, zone.key, next);
  };
  return (
    <Shell {...shared} field={field} title={zone.label} build={build}>
      <Row label={t("characters.zoneWounds")}>
        <textarea rows={3} maxLength={500} value={wounds} onChange={(event) => setWounds(event.target.value)} />
      </Row>
      <Row label={t("characters.zoneArmor")}>
        <input maxLength={200} value={armor} onChange={(event) => setArmor(event.target.value)} />
      </Row>
      <NumberRow label={t("characters.edit.protection")} value={protection} onChange={setProtection} />
    </Shell>
  );
}

function TableRowEditor({ field, item, values, computed, ...shared }: Props<FieldOf<"table">>) {
  const { t } = useTranslation();
  const listId = useId();
  const rows = Array.isArray(values[field.key]) ? (values[field.key] as TableRow[]) : [];
  const [row] = useState<TableRow>(() => rows.find((candidate) => candidate.id === item) ?? { id: newItemId() });
  const columns = field.columns.filter((column) => !column.hidden && !column.from);
  const [cells, setCells] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(columns.map((column) => [column.key, column.type === "checkbox" ? row[column.key] === true : String(row[column.key] ?? "")])),
  );
  const set = (key: string, value: string | boolean) => setCells((current) => ({ ...current, [key]: value }));
  const build = () => {
    const next: TableRow = { ...row };
    for (const column of columns) {
      const cell = cells[column.key];
      delete next[column.key];
      if (column.type === "number" || column.type === "dots") {
        const number = parseNumber(String(cell));
        if (number === undefined) return `${column.label} : ${t("characters.edit.badNumber")}`;
        if (number !== null && (number || column.type === "number")) next[column.key] = number;
      } else if (typeof cell === "string") {
        if (cell.trim()) next[column.key] = cell.trim();
      } else if (cell) next[column.key] = true;
    }
    if (item === NEW_ITEM && Object.keys(next).length === 1) return t("characters.edit.emptyRow");
    return writeItem(field, values, next);
  };
  return (
    <Shell
      {...shared}
      field={field}
      title={item === NEW_ITEM ? t("characters.edit.addTo", { label: field.label }) : field.label}
      build={build}
      remove={item === NEW_ITEM ? undefined : () => removeItem(field, values, row.id)}
    >
      {columns.map((column) => {
        const cell = cells[column.key];
        if (typeof cell === "boolean")
          return (
            <Choice key={column.key} type="checkbox" checked={cell} onChange={() => set(column.key, !cell)}>
              {column.label}
            </Choice>
          );
        if (column.type === "number") return <NumberRow key={column.key} label={column.label} value={cell} onChange={(value) => set(column.key, value)} />;
        if (column.type === "dots") return <NumberRow key={column.key} label={column.label} value={cell} onChange={(value) => set(column.key, value)} min={0} max={column.max ?? 5} />;
        if (column.type === "select")
          return (
            <Row key={column.key} label={column.label}>
              <select value={cell} onChange={(event) => set(column.key, event.target.value)}>
                <option value="">—</option>
                {(column.options ?? []).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </Row>
          );
        const source = column.suggest ? computed.fields.get(column.suggest) : undefined;
        const names = source?.type === "skills" ? skillRows(source, values[source.key]).map((skill) => skill.label) : [];
        return (
          <Row key={column.key} label={column.label}>
            {column.multiline ? (
              <textarea rows={3} maxLength={2000} value={cell} onChange={(event) => set(column.key, event.target.value)} />
            ) : (
              <input
                maxLength={column.type === "dice" ? 60 : 500}
                list={names.length ? `${listId}-${column.key}` : undefined}
                value={cell}
                onChange={(event) => set(column.key, event.target.value)}
              />
            )}
            {names.length > 0 && (
              <datalist id={`${listId}-${column.key}`}>
                {names.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            )}
          </Row>
        );
      })}
    </Shell>
  );
}

function CardEditor({ field, item, values, ...shared }: Props<FieldOf<"cards">>) {
  const { t } = useTranslation();
  const cards = Array.isArray(values[field.key]) ? (values[field.key] as CardValue[]) : [];
  const [card] = useState<CardValue>(() => cards.find((candidate) => candidate.id === item) ?? { id: newItemId(), title: "" });
  const [title, setTitle] = useState(card.title);
  const [text, setText] = useState(card.text ?? "");
  const [tags, setTags] = useState(card.tags ?? []);
  const build = () => (title.trim() ? writeItem(field, values, { ...card, title: title.trim(), text, tags }) : t("characters.edit.needName"));
  return (
    <Shell
      {...shared}
      field={field}
      title={item === NEW_ITEM ? t("characters.edit.addTo", { label: field.label }) : card.title}
      build={build}
      remove={item === NEW_ITEM ? undefined : () => removeItem(field, values, card.id)}
    >
      <Row label={t("characters.edit.name")}>
        <input maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
      </Row>
      {field.tags?.length ? (
        <div className="chip-set">
          {field.tags.map((tag) => {
            const on = tags.includes(tag);
            return (
              <button key={tag} type="button" aria-pressed={on} className={`chip${on ? " chip--accent" : ""}`} onClick={() => setTags(on ? tags.filter((other) => other !== tag) : [...tags, tag])}>
                {tag}
              </button>
            );
          })}
        </div>
      ) : null}
      <Row label={t("characters.edit.description")}>
        <textarea rows={6} maxLength={4000} value={text} onChange={(event) => setText(event.target.value)} />
      </Row>
    </Shell>
  );
}

function SkillEditor({ field, item = "", values, computed, isOwner, ...shared }: Props<FieldOf<"skills">>) {
  const { t } = useTranslation();
  const value = (values[field.key] as SkillsValue | undefined) ?? { ranks: {} };
  const row = skillRows(field, value).find((candidate) => candidate.key === item);
  const result = computed.skill(field.key, item);
  const wasMarked = (value.marked ?? []).includes(item);
  const [rank, setRank] = useState(String(result.rank));
  const [marked, setMarked] = useState(wasMarked);
  const [note, setNote] = useState(value.notes?.[item] ?? "");
  const forced = useOverride({ node: `${field.key}.${item}`, computed, value: result.total ?? 0 });
  if (!row) return null;
  const derived = isDerivedSkill(field, item);
  const custom = value.extra?.some((extra) => extra.key === item);
  // Au bout du nom d'une sauvegarde, sa caractéristique : « Sauvegarde (Force) ».
  const stat = field.nestedLabel && row.stat ? computed.fields.get(row.stat)?.label : undefined;
  const title = field.nestedLabel ? `${field.nestedLabel}${stat ? ` (${stat})` : ""}` : row.label;
  const build = () => {
    const ops: SheetOp[] = [];
    if (!derived) {
      const next = parseNumber(rank);
      if (next === undefined) return t("characters.edit.badNumber");
      if (next !== result.rank) ops.push({ op: "rank", key: field.key, row: item, value: next });
    }
    // La case s'écrit avec la liste entière : le rang passe après, pour ne pas être repris à l'ancienne valeur.
    if (field.marks && marked !== wasMarked) ops.unshift(...markSkill(field, values, item, marked));
    if (field.notes && note.trim() !== (value.notes?.[item] ?? "")) ops.push({ op: "note", key: field.key, row: item, value: note.trim() || null });
    return field.mode === "bonus" ? [...ops, ...forced.ops()] : ops;
  };
  return (
    <Shell {...shared} field={field} title={title} build={build} remove={custom ? () => removeSkill(field, values, item) : undefined}>
      {!derived && (
        <NumberRow
          label={field.mode === "percent" ? t("characters.edit.value") : t("characters.edit.rank")}
          value={rank}
          onChange={setRank}
          min={0}
          max={field.mode === "percent" ? 999 : (field.rankMax ?? 10)}
          fallback={row.base}
        />
      )}
      {field.notes && (
        <Row label={field.notesLabel ?? t("characters.edit.note")}>
          <input maxLength={120} value={note} onChange={(event) => setNote(event.target.value)} />
        </Row>
      )}
      {field.marks && (
        <Choice type="checkbox" checked={marked} onChange={() => setMarked(!marked)}>
          {field.marksLabel ?? t("characters.edit.mark")}
        </Choice>
      )}
      {field.mode === "bonus" && isOwner && forced.row(t("characters.paper.total"))}
    </Shell>
  );
}

function NewSkillEditor({ field, values, computed, ...shared }: Props<FieldOf<"skills">>) {
  const { t } = useTranslation();
  const [label, setLabel] = useState("");
  const [stat, setStat] = useState("");
  const [group, setGroup] = useState("");
  const [rank, setRank] = useState("0");
  const groups = [...new Set(field.rows.map((row) => row.group).filter((name): name is string => Boolean(name)))];
  // Les caractéristiques que le modèle lie à ses compétences, sinon toutes.
  const linked = [...new Set(field.rows.map((row) => row.stat).filter((key): key is string => Boolean(key && computed.fields.has(key))))];
  const stats = linked.length ? linked : [...computed.fields.values()].filter((candidate) => candidate.type === "stat").map((candidate) => candidate.key);
  const build = () => {
    const number = parseNumber(rank);
    if (!label.trim()) return t("characters.edit.needName");
    if (number === undefined) return t("characters.edit.badNumber");
    return addSkill(field, values, { label: label.trim(), stat, group, rank: number });
  };
  return (
    <Shell {...shared} field={field} title={t("characters.edit.newSkill")} build={build}>
      <Row label={t("characters.edit.name")}>
        <input maxLength={80} value={label} onChange={(event) => setLabel(event.target.value)} />
      </Row>
      {groups.length > 0 && (
        <Row label={t("characters.edit.group")}>
          <select value={group} onChange={(event) => setGroup(event.target.value)}>
            <option value="">—</option>
            {groups.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Row>
      )}
      {field.mode !== "percent" && stats.length > 0 && (
        <Row label={t("characters.edit.stat")}>
          <select value={stat} onChange={(event) => setStat(event.target.value)}>
            <option value="">—</option>
            {stats.map((key) => (
              <option key={key} value={key}>
                {computed.fields.get(key)?.label ?? key}
              </option>
            ))}
          </select>
        </Row>
      )}
      <NumberRow
        label={field.mode === "percent" ? t("characters.edit.value") : t("characters.edit.rank")}
        value={rank}
        onChange={setRank}
        min={0}
        max={field.mode === "percent" ? 999 : (field.rankMax ?? 10)}
      />
    </Shell>
  );
}

function ImageEditor({ field, values, ...shared }: Props<FieldOf<"image"> | FieldOf<"file">>) {
  const { t } = useTranslation();
  const raw = values[field.key];
  const [value, setValue] = useState<FileValue | null>(
    typeof raw === "string" && raw ? { url: raw, name: "" } : raw && typeof raw === "object" && "url" in raw ? (raw as FileValue) : null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setValue(await uploadSheetImage(file));
    } catch (err) {
      setError((err as Error).message || t("common.error"));
    } finally {
      setBusy(false);
    }
  };
  const build = () => {
    if (busy) return t("characters.edit.uploading");
    return [{ op: "set", key: field.key, value: value && (field.type === "image" ? value.url : value) }] satisfies SheetOp[];
  };
  return (
    <Shell {...shared} field={field} title={field.label} build={build}>
      {value && (field.type === "image" ? <img className="sheet-editor__image" src={value.url} alt={field.label} /> : <p className="sheet-text">{value.name}</p>)}
      <label className="btn btn--outline sheet-editor__file">
        {busy ? t("characters.edit.uploading") : t(value ? "characters.edit.changeImage" : "characters.edit.pickImage")}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(event) => {
            void pick(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      {value && !busy && (
        <button type="button" className="btn btn--ghost" onClick={() => setValue(null)}>
          {t("characters.edit.removeImage")}
        </button>
      )}
      {error && <p className="form-error">{error}</p>}
    </Shell>
  );
}

export function SheetEditor({ target, ...shared }: Shared & { target: EditTarget }) {
  const field = shared.computed.fields.get(target.field);
  if (!field) return null;
  const { item } = target;
  switch (field.type) {
    case "text":
    case "dice":
      return <TextEditor {...shared} field={field} />;
    case "number":
    case "stat":
    case "percent":
    case "track":
    case "dots":
      return <NumberEditor {...shared} field={field} />;
    case "gauge":
      return <GaugeEditor {...shared} field={field} />;
    case "select":
      return <SelectEditor {...shared} field={field} />;
    case "zones":
      return <ZoneEditor {...shared} field={field} item={item} />;
    case "table":
      return <TableRowEditor {...shared} field={field} item={item} />;
    case "cards":
      return <CardEditor {...shared} field={field} item={item} />;
    case "skills":
      return item === NEW_ITEM ? <NewSkillEditor {...shared} field={field} /> : <SkillEditor {...shared} field={field} item={item} />;
    case "image":
    case "file":
      return <ImageEditor {...shared} field={field} />;
    default:
      return null;
  }
}
