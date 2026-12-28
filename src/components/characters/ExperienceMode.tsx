import { createContext, useContext, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { skillRows, type ComputedSheet, type SheetValues } from "../../sheets/compute";
import { gracePlan, lastSpend, pools, skillRaise, spendOnGrace, spendOnSkill, spendOnStat, statRaise, undoLastSpend, type Raise } from "../../sheets/experience";
import type { SheetOp } from "../../sheets/ops";
import type { ExperienceRules, FieldOf } from "../../sheets/template";
import { MinusIcon, PlusIcon, SparklesIcon, UndoIcon } from "../icons";

/**
 * Le mode expérience d'une fiche (Te Deum), comme sur le site : les
 * caractéristiques et les compétences montent en payant leur prix, chaque
 * dépense s'écrit au journal et la dernière s'annule.
 *
 * Une dépense attend la réponse du serveur avant la suivante : un double
 * toucher ne paie pas deux fois.
 */

type Notice = { text: string; failed?: boolean };

export type ExperienceState = {
  rules: ExperienceRules;
  computed: ComputedSheet;
  values: SheetValues;
  busy: boolean;
  notice: Notice | null;
  say: (text: string) => void;
  /** Envoie une dépense et annonce `done` une fois le serveur d'accord. */
  run: (ops: SheetOp[], done?: string) => void;
};

/** Absent (`null`) hors du mode expérience. */
export const ExperienceContext = createContext<ExperienceState | null>(null);
export const useExperience = () => useContext(ExperienceContext);

export function useExperienceState(
  rules: ExperienceRules | null,
  computed: ComputedSheet,
  values: SheetValues,
  onSave: (ops: SheetOp[]) => Promise<string | null>,
): ExperienceState | null {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  // L'état React arrive un rendu trop tard pour arrêter un second toucher.
  const sending = useRef(false);
  return useMemo(() => {
    if (!rules) return null;
    const run = async (ops: SheetOp[], done?: string) => {
      if (sending.current || ops.length === 0) return;
      sending.current = true;
      setBusy(true);
      try {
        const failure = await onSave(ops);
        setNotice(failure !== null ? { text: failure, failed: true } : done ? { text: done } : null);
      } finally {
        sending.current = false;
        setBusy(false);
      }
    };
    return { rules, computed, values, busy, notice, say: (text) => setNotice({ text }), run: (ops, done) => void run(ops, done) };
  }, [rules, computed, values, busy, notice, onSave]);
}

/** Le jour, écrit au journal comme sur le site (jj/mm/aaaa). */
function today(): string {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
}

function poolLabel(state: ExperienceState, pool: string): string {
  const stat = Object.entries(state.rules.pools).find(([, key]) => key === pool)?.[0];
  return (stat && state.computed.fields.get(stat)?.label) || pool;
}

/** Le bouton qui dépense : la valeur à atteindre et son prix. Faute d'expérience, il dit ce qui manque. */
function RaiseButton({ state, raise, label, onSpend }: { state: ExperienceState; raise: Raise; label: string; onSpend: () => void }) {
  const { t } = useTranslation();
  const { from, to, cost, available, affordable } = raise;
  const pool = poolLabel(state, raise.pool);
  const title = affordable ? t("characters.xp.raiseTitle", { label, from, to, cost, pool, available }) : t("characters.xp.short", { cost, pool, available });
  return (
    <button
      type="button"
      className="sheet-xp-raise"
      aria-disabled={!affordable || state.busy}
      aria-label={title}
      onClick={() => (affordable ? onSpend() : state.say(title))}
    >
      {t("characters.xp.raise", { to, cost })}
    </button>
  );
}

/** En mode expérience, la caractéristique se monte en payant. */
export function StatRaise({ field, value }: { field: FieldOf<"stat">; value: number }) {
  const { t } = useTranslation();
  const state = useExperience();
  if (!state?.rules.pools[field.key]) return null;
  const raise = statRaise(state.rules, field, value, state.values);
  if (!raise) return <span className="sheet-xp-max">{t("characters.xp.max")}</span>;
  const what = `${field.label} ${raise.from} → ${raise.to}`;
  return (
    <RaiseButton
      state={state}
      raise={raise}
      label={field.label}
      onSpend={() =>
        state.run(
          spendOnStat(state.rules, field.key, raise, state.values, { what, pool: poolLabel(state, raise.pool), when: today() }),
          t("characters.xp.spent", { what, cost: raise.cost }),
        )
      }
    />
  );
}

/** Une compétence se monte en payant son score à atteindre ; rien faute d'expérience, pour ne pas noyer la liste. */
export function SkillRaise({ skills, rowKey, label }: { skills: FieldOf<"skills">; rowKey: string; label: string }) {
  const { t } = useTranslation();
  const state = useExperience();
  const raise = state && skillRaise(state.rules, skills, rowKey, state.computed, state.values);
  if (!state || !raise?.affordable) return null;
  const what = `${label} ${raise.from} → ${raise.to}`;
  return (
    <RaiseButton
      state={state}
      raise={raise}
      label={label}
      onSpend={() =>
        state.run(
          spendOnSkill(state.rules, skills.key, rowKey, raise, state.values, { what, pool: poolLabel(state, raise.pool), when: today() }),
          t("characters.xp.spent", { what, cost: raise.cost }),
        )
      }
    />
  );
}

/** Le panneau du mode : l'expérience de chaque caractéristique et la prochaine Grâce. */
export function ExperiencePanel() {
  const { t } = useTranslation();
  const state = useExperience();
  if (!state) return null;
  const { rules, values, computed, busy, run } = state;
  const plan = gracePlan(rules, values);
  const graceWhat = plan ? t("characters.xp.graceWhat", { n: plan.count + 1 }) : "";
  return (
    <section className="card sheet-xp" aria-label={t("characters.xp.mode")}>
      <p className="muted sheet-xp__intro">{t("characters.xp.intro")}</p>
      <ul className="sheet-xp__pools">
        {pools(rules, values).map(({ stat, pool, amount }) => {
          const label = computed.fields.get(stat)?.label ?? stat;
          return (
            <li key={pool}>
              <span className="sheet-stat__label">{label}</span>
              <span className="sheet-stepper">
                <button type="button" className="sheet-stepper__btn" aria-label={t("characters.xp.loss", { stat: label })} disabled={busy || amount <= 0} onClick={() => run([{ op: "inc", key: pool, by: -1 }])}>
                  <MinusIcon size={16} />
                </button>
                <strong className="sheet-xp__amount">{amount}</strong>
                <button type="button" className="sheet-stepper__btn" aria-label={t("characters.xp.gain", { stat: label })} disabled={busy} onClick={() => run([{ op: "inc", key: pool, by: 1 }])}>
                  <PlusIcon size={16} />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      {plan && (
        <div className="sheet-xp__grace">
          <button
            type="button"
            className="btn btn--outline"
            disabled={busy || !plan.affordable}
            onClick={() =>
              run(
                spendOnGrace(rules, plan, values, { what: graceWhat, pool: (pool) => poolLabel(state, pool), when: today() }),
                t("characters.xp.spent", { what: graceWhat, cost: plan.cost }),
              )
            }
          >
            <SparklesIcon size={16} /> {t("characters.xp.grace", { cost: plan.cost })}
          </button>
          <span className="muted">
            {plan.affordable
              ? t("characters.xp.graceHelp", { from: plan.take.map((part) => `${poolLabel(state, part.pool)} ${part.amount}`).join(", ") })
              : t("characters.xp.graceShort")}
          </span>
        </div>
      )}
    </section>
  );
}

/** Le bandeau qui suit le défilement : ce qui vient de se passer, et l'annulation de la dernière dépense. */
export function ExperienceBar() {
  const { t } = useTranslation();
  const state = useExperience();
  if (!state) return null;
  const { rules, values, computed, busy, notice, run } = state;
  const last = lastSpend(rules, values);
  const what = last ? String(last[0].quoi ?? "") : "";
  const rowExists = (skillsKey: string, rowKey: string) => {
    const field = computed.fields.get(skillsKey);
    return field?.type === "skills" && skillRows(field, values[skillsKey]).some((row) => row.key === rowKey);
  };
  return (
    <div className={`sheet-xp-bar${notice?.failed ? " sheet-xp-bar--failed" : ""}`}>
      <span role="status">{notice?.text ?? (last ? t("characters.xp.last", { what }) : t("characters.xp.nothing"))}</span>
      {last && (
        <button type="button" className="btn btn--outline" disabled={busy} aria-label={t("characters.xp.undo", { what })} onClick={() => run(undoLastSpend(rules, values, rowExists), t("characters.xp.undone", { what }))}>
          <UndoIcon size={16} /> {t("common.cancel")}
        </button>
      )}
    </div>
  );
}
