import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  CAITIFF,
  FLAW_POINTS,
  SPECIALTY_SKILLS,
  THIN_BLOOD,
  VAMPIRE_ATTRIBUTE_GROUPS,
  VAMPIRE_CLANS,
  VAMPIRE_CONVICTIONS,
  VAMPIRE_CREDIT,
  VAMPIRE_DISCIPLINES,
  VAMPIRE_PREDATOR_GROUPS,
  VAMPIRE_PREDATORS,
  VAMPIRE_RITUALS,
  VAMPIRE_SKILL_GROUPS,
  VAMPIRE_SPREADS,
  VAMPIRE_TOUCHSTONES,
  VAMPIRE_TRAIT_CATEGORIES,
  VAMPIRE_TRAITS,
  VAMPIRE_WANTS,
} from "../../../sheets/wizards/vampire/data.ts";
import {
  agesFor,
  labelOf,
  powerOpen,
  powersOf,
  predatorDisciplines,
  predatorOpen,
  purchaseCost,
  setAttribute,
  setSkill,
  setSpread,
  setTrait,
  startingChoices,
  TRAIT_MAX_CUSTOM,
  traitBlock,
  VAMPIRE_STEPS,
  type Quota,
  type SheetDiscipline,
  type VampireDraft,
  type VampireIdentityKey,
  type VampirePurchase,
  type VampireResult,
  type VampireStep,
} from "../../../sheets/wizards/vampire/engine.ts";
import { emblemSvg, vampireSceneSvg } from "../../../sheets/wizards/vampire/art.ts";
import type { VampireTrait } from "../../../sheets/wizards/vampire/types.ts";

/**
 * Les dix écrans de l'assistant « Crée ton vampire ». Le composant ne connaît
 * ni le routeur, ni la traduction, ni l'API : le site et l'app mobile lui
 * passent les leurs, et gardent ce fichier et sa feuille de style identiques.
 */
export type VampireText = (key: string, values?: Record<string, string | number>) => string;
type SetDraft = (change: (draft: VampireDraft) => VampireDraft) => void;
type StepProps = { draft: VampireDraft; setDraft: SetDraft; result: VampireResult; t: VampireText };

export type VampireSceneProps = StepProps & {
  step: VampireStep;
  go: (step: VampireStep) => void;
  simple: boolean;
  onSimple: (simple: boolean) => void;
  resumed: boolean;
  onRestart: () => void;
  onQuit: () => void;
  onCreate: () => void;
  busy: boolean;
  campaigns: { id: string; name: string }[];
  campaignId: string;
  onCampaign: (id: string) => void;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Une illustration produite par le code (`art.ts`), toujours décorative. */
function Art({ svg, className }: { svg: string; className?: string }) {
  return <span aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function VampireScene(props: VampireSceneProps) {
  const { draft, result, step, go, simple, onSimple, resumed, onRestart, onQuit, onCreate, busy, t } = props;
  const dialog = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [resumedStep] = useState(resumed ? step : null);
  const index = VAMPIRE_STEPS.indexOf(step);
  const reach = VAMPIRE_STEPS.indexOf(result.current);

  // Pas de défilement de la page derrière la scène.
  useEffect(() => {
    if (simple) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [simple]);

  // Chaque étape repart du haut, et le focus va à son titre.
  const first = useRef(true);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    if (simple && first.current) {
      first.current = false;
      return;
    }
    first.current = false;
    const heading = body.current?.querySelector<HTMLElement>("h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: !simple });
  }, [step, simple]);

  // Le focus reste dans la scène ; Échap quitte (le brouillon est gardé).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (simple || !dialog.current) return;
    if (event.key === "Escape") {
      event.preventDefault();
      onQuit();
      return;
    }
    if (event.key !== "Tab") return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const active = document.activeElement;
    const [from, to] = event.shiftKey ? [items[0], items[items.length - 1]] : [items[items.length - 1], items[0]];
    if (active === from || !dialog.current.contains(active)) {
      event.preventDefault();
      to.focus();
    }
  };

  const Step = SCREENS[step];
  const next = () => (step === "sheet" ? onCreate() : go(VAMPIRE_STEPS[index + 1]));
  const ready = step === "sheet" ? result.done.sheet && !busy : result.done[step];

  return (
    <div ref={dialog} onKeyDown={onKeyDown} className={`vw vw--${step}${simple ? " vw--simple" : ""}`} {...(simple ? {} : { role: "dialog", "aria-modal": true, "aria-label": t("label") })}>
      {!simple && (
        <>
          <Art key={step} svg={vampireSceneSvg(step, draft.clan)} className="vw-art" />
          <span aria-hidden="true" className="vw-shade" />
        </>
      )}
      <header className="vw-head">
        <button type="button" className="vw-btn vw-btn--small" onClick={onQuit}>
          {t("quit")}
        </button>
        <p className="vw-progress">
          <span>{t("stepOf", { current: index + 1, count: VAMPIRE_STEPS.length })}</span>
          <span aria-hidden="true" className="vw-progress-bar">
            <span style={{ width: `${((index + 1) / VAMPIRE_STEPS.length) * 100}%` }} />
          </span>
        </p>
        <ol className="vw-steps" aria-label={t("stepsLabel")}>
          {VAMPIRE_STEPS.map((item, position) => (
            <li key={item}>
              <button type="button" disabled={position > reach} aria-current={item === step ? "step" : undefined} className={position < index ? "is-past" : undefined} onClick={() => go(item)}>
                <span aria-hidden="true" />
                {t(`steps.${item}`)}
              </button>
            </li>
          ))}
        </ol>
        <div className="vw-head-actions">
          <button type="button" className="vw-btn vw-btn--small" onClick={onRestart}>
            {t("restart")}
          </button>
          <button type="button" className="vw-btn vw-btn--small" onClick={() => onSimple(!simple)}>
            {t(simple ? "staged" : "simple")}
          </button>
        </div>
      </header>

      <div ref={body} className="vw-body">
        <div key={step} className="vw-screen">
          {resumedStep === step && <p className="vw-resumed">{t("resumed")}</p>}
          <Step {...props} />
        </div>
      </div>

      <footer className="vw-foot">
        {index > 0 && (
          <button type="button" className="vw-btn" onClick={() => go(VAMPIRE_STEPS[index - 1])}>
            {t("previous")}
          </button>
        )}
        <p aria-live="polite">{step === "sheet" ? VAMPIRE_CREDIT : footText(step, result, t)}</p>
        <button type="button" className="vw-btn vw-btn--main" disabled={!ready} onClick={next}>
          {step === "sheet" ? t(busy ? "creating" : "create") : step === "clan" ? t("joinClan") : step === "traits" ? t("seeSheet") : t("continue")}
        </button>
      </footer>
    </div>
  );
}

/** Ce qui reste à faire à cette étape, ou ce qu'elle vient de décider. */
function footText(step: VampireStep, result: VampireResult, t: VampireText): string {
  const left = (quotas: Quota[]) =>
    quotas
      .filter((quota) => quota.used < quota.total)
      .map((quota) => t("foot.leftAt", { count: quota.total - quota.used, level: quota.level }))
      .join(", ");
  switch (step) {
    case "clan":
      if (!result.clan) return t("foot.clan");
      if (result.clan.id === THIN_BLOOD) return t("foot.thin");
      return t(result.clan.id === CAITIFF ? "foot.caitiff" : "foot.clanChosen", { clan: result.clan.name });
    case "attributes":
      return result.done.attributes ? t("foot.attributesDone") : t("foot.left", { list: left(result.attributeQuotas) });
    case "skills": {
      if (!result.skillQuotas.length) return t("foot.spread");
      const rest = left(result.skillQuotas);
      if (rest) return t("foot.left", { list: rest });
      if (result.missingSpecialties.length) return t("foot.specialty", { list: result.missingSpecialties.map(labelOf).join(", ") });
      return result.done.skills ? t("foot.skillsDone") : t("foot.freeSpecialty");
    }
    case "embrace":
      return result.age ? (result.generation ? t("foot.embraceDone", { generation: result.generation, potency: result.bloodPotency }) : t("foot.generation")) : t("foot.embrace");
    case "predation":
      if (!result.predator) return t("foot.predation");
      return result.predator.complete ? t("foot.predationDone", { name: result.predator.predator.name }) : t("foot.predationChoices");
    case "identity":
      return result.done.identity ? t("foot.identityDone") : t("foot.identity");
    case "disciplines":
      if (result.clan?.id === THIN_BLOOD) return t("foot.thinDisciplines");
      if (!result.startDisciplines.length) return t("foot.disciplines");
      return `${result.startDisciplines.map((item) => `${item.name} ${item.level}`).join(", ")}. ${result.done.disciplines ? "" : t("foot.powers")}`.trim();
    case "touchstones":
      return result.done.touchstones ? t("foot.touchstonesDone") : t("foot.touchstones");
    case "traits": {
      const merits = result.merits.total - result.merits.used;
      const flaws = result.flaws.total - result.flaws.used;
      if (merits < 0 || flaws < 0) return t("foot.traitsOver");
      if (merits || flaws) return t("foot.traitsLeft", { merits, flaws });
      return result.xp.total ? t("foot.xp", { xp: result.xp.total }) : t("foot.traitsDone");
    }
    default:
      return "";
  }
}

/* --------------------------------------------------------------- briques */

function Title({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="vw-title">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

/** Des ronds à toucher ; sans `onPick`, une simple lecture. */
function Dots({ label, value, max = 5, open, onPick, flaw }: { label: string; value: number; max?: number; open?: (level: number) => boolean; onPick?: (level: number) => void; flaw?: boolean }) {
  const className = `vw-dots${flaw ? " vw-dots--flaw" : ""}`;
  if (!onPick) {
    return (
      <span className={className} role="img" aria-label={`${label} : ${value}`}>
        {Array.from({ length: max }, (_, index) => (
          <span key={index} className={index < value ? "is-on" : undefined} />
        ))}
      </span>
    );
  }
  return (
    <span className={className} role="group" aria-label={`${label} : ${value} / ${max}`}>
      {Array.from({ length: max }, (_, index) => (
        <button key={index} type="button" aria-label={`${label} ${index + 1}`} aria-pressed={index < value} disabled={open ? !open(index + 1) : false} className={index < value ? "is-on" : undefined} onClick={() => onPick(index + 1)} />
      ))}
    </span>
  );
}

function Pick({ on, disabled, title, onClick, children, className = "" }: { on?: boolean; disabled?: boolean; title?: string; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={Boolean(on)} disabled={disabled} title={title} className={`vw-pick ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

function Choices<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T | undefined; onChange: (value: T) => void }) {
  return (
    <fieldset className="vw-choices">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <Pick key={option.value} on={option.value === value} onClick={() => onChange(option.value)}>
            {option.label}
          </Pick>
        ))}
      </div>
    </fieldset>
  );
}

function Field({ label, value, onChange, multiline, max = 120, list, placeholder, hint }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; max?: number; list?: string[]; placeholder?: string; hint?: string }) {
  const id = useId();
  const shared = { id, value, maxLength: max, placeholder, onChange: (event: { target: { value: string } }) => onChange(event.target.value) };
  return (
    <div className="vw-field">
      <label htmlFor={id}>{label}</label>
      {multiline ? <textarea rows={4} {...shared} /> : <input type="text" autoComplete="off" {...shared} list={list ? `${id}-list` : undefined} />}
      {hint && <small>{hint}</small>}
      {list && (
        <datalist id={`${id}-list`}>
          {list.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      )}
    </div>
  );
}

function Quotas({ quotas, t }: { quotas: Quota[]; t: VampireText }) {
  return (
    <ul className="vw-quotas" aria-label={t("quotas")}>
      {quotas.map((quota) => (
        <li key={quota.level} className={quota.used === quota.total ? "is-full" : undefined}>
          <Dots label={t("level")} value={quota.level} max={quota.level} />
          <span>{t("usedOf", { used: quota.used, total: quota.total })}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- étapes */

function ClanScreen({ draft, setDraft, t }: StepProps) {
  const chosenWant = draft.want;
  const clans = VAMPIRE_CLANS.filter((clan) => chosenWant === undefined || clan.want === chosenWant);
  const wantId = useId();
  const list = useRef<HTMLUListElement>(null);
  // Sur téléphone, les cartes glissent : on montre d'abord celle du clan choisi.
  useEffect(() => {
    const row = list.current;
    const card = row?.querySelector<HTMLElement>('[aria-pressed="true"]')?.parentElement;
    if (row && card && row.scrollWidth > row.clientWidth) row.scrollLeft = card.offsetLeft - row.offsetLeft - (row.clientWidth - card.clientWidth) / 2;
  }, [chosenWant]);
  const setWant = (want: number | undefined) => setDraft((value) => ({ ...value, want }));
  return (
    <div className="vw-clan">
      <section>
        <Title title={t("clan.title")}>{t("clan.intro")}</Title>
        <ul className="vw-wants">
          {VAMPIRE_WANTS.map((want, index) => (
            <li key={want}>
              <Pick on={chosenWant === index} onClick={() => setWant(chosenWant === index ? undefined : index)}>
                {want}
              </Pick>
            </li>
          ))}
        </ul>
        <div className="vw-field vw-wants-select">
          <label htmlFor={wantId}>{t("clan.want")}</label>
          <select id={wantId} value={chosenWant ?? ""} onChange={(event) => setWant(event.target.value === "" ? undefined : Number(event.target.value))}>
            <option value="">{t("clan.all")}</option>
            {VAMPIRE_WANTS.map((want, index) => (
              <option key={want} value={index}>
                {want}
              </option>
            ))}
          </select>
        </div>
      </section>
      <ul ref={list} className="vw-clans" aria-label={t("clan.list")}>
        {clans.map((clan) => (
          <li key={clan.id}>
            <Pick on={draft.clan === clan.id} className="vw-card" onClick={() => setDraft((value) => ({ ...value, clan: clan.id }))}>
              <Art svg={emblemSvg(clan.id)} className="vw-emblem" />
              <strong>{clan.name}</strong>
              <span>{clan.text}</span>
              <em>{clan.disciplines.length ? clan.disciplines.join(", ") : t(clan.id === CAITIFF ? "clan.anyDiscipline" : "clan.noDiscipline")}</em>
            </Pick>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AttributesScreen({ draft, setDraft, result, t }: StepProps) {
  return (
    <div className="vw-attributes">
      <Title title={t("attributes.title")}>{t("attributes.intro")}</Title>
      <Quotas quotas={result.attributeQuotas} t={t} />
      <div className="vw-columns">
        {VAMPIRE_ATTRIBUTE_GROUPS.map((group) => (
          <section key={group.name} className="vw-panel">
            <h2>{group.name}</h2>
            <ul className="vw-lines vw-lines--tall">
              {group.items.map(([key, label]) => {
                const level = draft.attributes[key] ?? 0;
                return (
                  <li key={key}>
                    <span>
                      {label}
                      {(level === 4 || level === 1) && <small>{t(level === 4 ? "attributes.strong" : "attributes.weak")}</small>}
                    </span>
                    <Dots label={label} value={level} open={(wanted) => wanted < 5} onPick={(wanted) => setDraft((value) => setAttribute(value, key, wanted))} />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <dl className="vw-vitals vw-panel">
        {(
          [
            ["health", draft.attributes.vigueur ? String(result.health - result.healthBonus) : "?"],
            ["willpower", draft.attributes.sang_froid && draft.attributes.resolution ? String(result.willpower) : "?"],
            ["humanity", String(result.humanity)],
          ] as const
        ).map(([key, value]) => (
          <div key={key}>
            <dt>
              {t(`vitals.${key}`)}
              <small>{t(`vitals.${key}Hint`)}</small>
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const quotaText = (quotas: Record<number, number>, t: VampireText) =>
  Object.entries(quotas)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([level, count]) => t("skills.quota", { count, level }))
    .join(", ");

function SkillsScreen({ draft, setDraft, result, t }: StepProps) {
  const spread = VAMPIRE_SPREADS.find((item) => item.id === draft.spread);
  const free = draft.freeSpecialty;
  const freeId = useId();
  const known = VAMPIRE_SKILL_GROUPS.flatMap((group) => group.items).filter(([key]) => (result.skills[key] ?? 0) > 0);
  const forced = SPECIALTY_SKILLS.filter((key) => (draft.skills[key] ?? 0) > 0);
  return (
    <div className="vw-skills">
      <Title title={t("skills.title")}>{t("skills.intro")}</Title>
      <ul className="vw-spreads">
        {VAMPIRE_SPREADS.map((item) => (
          <li key={item.id}>
            <Pick on={draft.spread === item.id} onClick={() => setDraft((value) => setSpread(value, item.id))}>
              <strong>{item.name}</strong>
              <span>{quotaText(item.quotas, t)}</span>
            </Pick>
          </li>
        ))}
      </ul>
      {spread && (
        <>
          <Quotas quotas={result.skillQuotas} t={t} />
          <div className="vw-columns">
            {VAMPIRE_SKILL_GROUPS.map((group) => (
              <section key={group.name} className="vw-panel">
                <h2>{group.name}</h2>
                <ul className="vw-lines">
                  {group.items.map(([key, label]) => (
                    <li key={key} className={draft.skills[key] ? undefined : "is-empty"}>
                      <span>
                        {label}
                        {result.specialties[key] && <i>{result.specialties[key].join(", ")}</i>}
                      </span>
                      <Dots label={label} value={draft.skills[key] ?? 0} open={(level) => Boolean(spread.quotas[level])} onPick={(level) => setDraft((value) => setSkill(value, key, level))} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <section className="vw-panel vw-specialties">
            <h2>{t("skills.specialties")}</h2>
            <p>{t("skills.specialtiesHint")}</p>
            <div className="vw-fields">
              <div className="vw-field">
                <label htmlFor={freeId}>{t("skills.free")}</label>
                <select id={freeId} value={free?.skill ?? ""} onChange={(event) => setDraft((value) => ({ ...value, freeSpecialty: event.target.value ? { skill: event.target.value, name: value.freeSpecialty?.name ?? "" } : undefined }))}>
                  <option value="">{t("skills.pickSkill")}</option>
                  {known.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              {free && <Field label={t("skills.specialtyOf", { skill: labelOf(free.skill) })} value={free.name} max={60} onChange={(name) => setDraft((value) => ({ ...value, freeSpecialty: { skill: free.skill, name } }))} />}
              {forced.map((key) => (
                <Field key={key} label={t("skills.offered", { skill: labelOf(key) })} value={draft.specialties[key] ?? ""} max={60} onChange={(name) => setDraft((value) => ({ ...value, specialties: { ...value.specialties, [key]: name } }))} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function EmbraceScreen({ draft, setDraft, t }: StepProps) {
  return (
    <div className="vw-embrace">
      <Title title={t("embrace.title")}>{t("embrace.intro")}</Title>
      <ul className="vw-ages">
        {agesFor(draft.clan).map(({ age, open, generations, bloodPotency }) => {
          const on = draft.age === age.id;
          return (
            <li key={age.id}>
              <Pick on={on} disabled={!open} className="vw-age" onClick={() => setDraft((value) => (value.age === age.id ? value : { ...value, age: age.id, generation: generations.includes(value.generation ?? "") ? value.generation : undefined }))}>
                <em>« {age.phrase} »</em>
                <strong>{age.name}</strong>
                {open ? (
                  <span>
                    {t("embrace.generations", { from: generations[0], to: generations[generations.length - 1] })}
                    <br />
                    {t("embrace.potency", { value: bloodPotency })}
                    {age.xp > 0 && (
                      <>
                        <br />
                        {t("embrace.xp", { value: age.xp })}
                      </>
                    )}
                    {age.merits > 0 && (
                      <>
                        <br />
                        {t("embrace.extra", { merits: age.merits, flaws: age.flaws })}
                      </>
                    )}
                    {age.humanity !== 0 && (
                      <>
                        <br />
                        {t("embrace.humanity", { value: Math.abs(age.humanity) })}
                      </>
                    )}
                  </span>
                ) : (
                  <span>{t("embrace.closed")}</span>
                )}
              </Pick>
              {on && open && <Choices label={t("embrace.generation")} options={generations.map((value) => ({ value, label: value }))} value={draft.generation} onChange={(generation) => setDraft((value) => ({ ...value, generation }))} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const gainText = (gain: { name: string; level: number; detail?: string }) => `${gain.name} ${gain.level}${gain.detail ? ` (${gain.detail})` : ""}`;

function PredationScreen({ draft, setDraft, result, t }: StepProps) {
  const picks = draft.predator;
  const predator = VAMPIRE_PREDATORS.find((item) => item.id === picks?.id && predatorOpen(item, draft.clan));
  const change = (patch: Partial<NonNullable<VampireDraft["predator"]>>) => setDraft((value) => (value.predator ? { ...value, predator: { ...value.predator, ...patch } } : value));
  const detail = useRef<HTMLElement>(null);
  const offered = predator ? predatorDisciplines(predator, draft.clan) : [];
  const option = predator?.specialties[picks?.specialty ?? -1];
  const effects = predator
    ? [
        ...predator.gains.map(gainText),
        ...(predator.humanity ? [t(predator.humanity > 0 ? "predation.humanityUp" : "predation.humanityDown")] : []),
        ...(predator.bloodPotency ? [t("predation.potencyUp")] : []),
      ]
    : [];
  const choose = (id: string) => {
    setDraft((value) => (value.predator?.id === id ? value : { ...value, predator: { id } }));
    // Sur téléphone, les choix sont sous la liste : on y descend.
    window.requestAnimationFrame(() => {
      const panel = detail.current;
      if (panel && window.matchMedia("(max-width: 1023px)").matches) panel.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  return (
    <div className="vw-predation">
      <Title title={t("predation.title")}>{t("predation.intro")}</Title>
      <div className="vw-predation-layout">
        <div className="vw-predators">
          {VAMPIRE_PREDATOR_GROUPS.map((group, index) => (
            <section key={group}>
              <h2>{group}</h2>
              <ul>
                {VAMPIRE_PREDATORS.filter((item) => item.group === index).map((item) => {
                  const open = predatorOpen(item, draft.clan);
                  return (
                    <li key={item.id}>
                      <Pick on={predator?.id === item.id} disabled={!open} onClick={() => choose(item.id)}>
                        <strong>{item.name}</strong>
                        <span>{open ? item.text : t("predation.banned")}</span>
                      </Pick>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <aside ref={detail} className="vw-panel" aria-live="polite">
          {!predator || !picks ? (
            <p>{t("predation.choose")}</p>
          ) : (
            <>
              <h2>{predator.name}</h2>
              <Choices label={t("predation.specialty")} options={predator.specialties.map((item, value) => ({ value, label: item.ask ? labelOf(item.skill) : `${labelOf(item.skill)} (${item.name})` }))} value={picks.specialty} onChange={(specialty) => change({ specialty })} />
              {option?.ask && <Field label={t("predation.specialtyName", { skill: labelOf(option.skill) })} value={picks.specialtyName ?? ""} max={60} placeholder={option.name} onChange={(specialtyName) => change({ specialtyName })} />}
              {offered.length > 1 && <Choices label={t("predation.discipline")} options={offered.map((value) => ({ value, label: value }))} value={result.predator?.discipline} onChange={(discipline) => change({ discipline })} />}
              {offered.length === 1 && <p>{t("predation.oneDiscipline", { discipline: offered[0] })}</p>}
              {offered.length === 0 && <p>{t("predation.thin")}</p>}
              {predator.splits?.map((split, index) => (
                <Choices
                  key={index}
                  label={t(split.kind === "merit" ? "predation.splitMerit" : "predation.splitFlaw", { points: split.points })}
                  options={Array.from({ length: split.points + 1 }, (_, step) => split.points - step).map((value) => ({
                    value,
                    label: [value ? `${split.between[0]} ${value}` : "", split.points - value ? `${split.between[1]} ${split.points - value}` : ""].filter(Boolean).join(", "),
                  }))}
                  value={picks.splits?.[index]}
                  onChange={(value) => change({ splits: predator.splits!.map((_, position) => (position === index ? value : picks.splits?.[position])) })}
                />
              ))}
              {predator.flaws && <Choices label={t("predation.flaw")} options={predator.flaws.map((flaw, value) => ({ value, label: gainText(flaw) }))} value={picks.flaw} onChange={(flaw) => change({ flaw })} />}
              {effects.length > 0 && (
                <div className="vw-gains">
                  <h3>{t("predation.gains")}</h3>
                  <p>{effects.join(", ")}</p>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function IdentityScreen({ draft, setDraft, t }: StepProps) {
  const field = (key: VampireIdentityKey, more: { multiline?: boolean; max?: number; hint?: string } = {}) => (
    <Field label={t(`identity.${key}`)} value={draft.identity[key] ?? ""} {...more} onChange={(text) => setDraft((value) => ({ ...value, identity: { ...value.identity, [key]: text } }))} />
  );
  return (
    <div className="vw-identity">
      <Title title={t("identity.title")}>{t("identity.intro")}</Title>
      <div className="vw-panel">
        <div className="vw-fields">
          {field("name")}
          {field("concept", { hint: t("identity.conceptHint") })}
          {field("sire", { hint: t("identity.sireHint") })}
          {field("chronicle")}
          {field("ambition", { max: 200, hint: t("identity.ambitionHint") })}
          {field("desire", { max: 200, hint: t("identity.desireHint") })}
          {field("trueAge", { max: 40 })}
          {field("apparentAge", { max: 40 })}
        </div>
        <div className="vw-fields">
          {field("looks", { multiline: true, max: 1500 })}
          {field("story", { multiline: true, max: 4000 })}
        </div>
      </div>
    </div>
  );
}

function PowerList({ item, setDraft, levels, t }: { item: SheetDiscipline; setDraft: SetDraft; levels: ReadonlyMap<string, number>; t: VampireText }) {
  const [custom, setCustom] = useState("");
  const known = powersOf(item.name);
  const others = item.powers.filter((name) => !known.some((power) => power.name === name));
  const full = item.powers.length >= item.level;
  const write = (powers: string[]) => setDraft((value) => ({ ...value, powers: { ...value.powers, [item.name]: powers } }));
  // Un seul point : toucher un autre pouvoir le remplace.
  const toggle = (name: string) => write(item.powers.includes(name) ? item.powers.filter((power) => power !== name) : full ? [...item.powers.slice(0, item.level - 1), name] : [...item.powers, name]);
  return (
    <>
      <ul className="vw-powers">
        {known.map((power) => {
          const open = powerOpen(power, item.level, levels);
          return (
            <li key={power.name}>
              <Pick on={item.powers.includes(power.name)} disabled={!open} onClick={() => toggle(power.name)}>
                <strong>
                  {power.name}
                  <Dots label={t("level")} value={power.level} max={power.level} />
                </strong>
                <span>
                  {power.text}
                  {power.needs && ` (${t("disciplines.needs", { discipline: power.needs.discipline, level: power.needs.level })})`}
                </span>
              </Pick>
            </li>
          );
        })}
        {others.map((name) => (
          <li key={name}>
            <Pick on onClick={() => toggle(name)}>
              <strong>{name}</strong>
              <span>{t("disciplines.fromBook")}</span>
            </Pick>
          </li>
        ))}
      </ul>
      <form
        className="vw-add"
        onSubmit={(event) => {
          event.preventDefault();
          const name = custom.trim();
          if (!name || item.powers.includes(name)) return;
          toggle(name);
          setCustom("");
        }}
      >
        <Field label={t("disciplines.other")} value={custom} max={80} onChange={setCustom} />
        <button type="submit" className="vw-btn" disabled={!custom.trim()}>
          {t("add")}
        </button>
      </form>
    </>
  );
}

function DisciplinesScreen({ draft, setDraft, result, t }: StepProps) {
  const choices = startingChoices(result.clan);
  const levels = new Map(result.startDisciplines.map((item) => [item.name, item.level]));
  const chosen = result.startDisciplines.filter((item) => item.from.includes("clan")).map((item) => item.name);
  const extra = result.startDisciplines.find((item) => !item.from.includes("clan"));
  const toggle = (name: string) => setDraft((value) => ({ ...value, disciplines: chosen.includes(name) ? chosen.filter((item) => item !== name) : [...chosen.slice(0, 1), name] }));
  const caitiff = result.clan?.id === CAITIFF;
  const shown = choices.filter((name) => !caitiff || chosen.includes(name));
  if (result.clan?.id === THIN_BLOOD) {
    return (
      <div className="vw-disciplines">
        <Title title={t("disciplines.title")}>{t("disciplines.thin")}</Title>
      </div>
    );
  }
  return (
    <div className="vw-disciplines">
      <Title title={t("disciplines.title")}>{t(caitiff ? "disciplines.introCaitiff" : "disciplines.intro")}</Title>
      {caitiff && (
        <ul className="vw-chips" aria-label={t("steps.disciplines")}>
          {choices.map((name) => (
            <li key={name}>
              <Pick on={chosen.includes(name)} onClick={() => toggle(name)}>
                {name}
              </Pick>
            </li>
          ))}
        </ul>
      )}
      <div className="vw-columns">
        {[...shown, ...(extra ? [extra.name] : [])].filter((name, index, list) => list.indexOf(name) === index).map((name) => {
          const item = result.startDisciplines.find((entry) => entry.name === name);
          const rank = chosen.indexOf(name);
          return (
            <section key={name} className={`vw-panel${item ? " is-chosen" : ""}`}>
              <header>
                <h2>{name}</h2>
                <span>{item ? t("disciplines.powers", { count: item.level }) : ""}</span>
              </header>
              {choices.includes(name) && !caitiff && (
                <Pick on={rank >= 0} className="vw-take" onClick={() => toggle(name)}>
                  {rank < 0 ? t("disciplines.take") : t(rank === 0 ? "disciplines.first" : "disciplines.second")}
                </Pick>
              )}
              {item?.from.includes("predation") && <p className="vw-note">{t("disciplines.predation")}</p>}
              {item ? (
                <PowerList item={item} setDraft={setDraft} levels={levels} t={t} />
              ) : (
                <ul className="vw-powers">
                  {VAMPIRE_DISCIPLINES.find((entry) => entry.name === name)?.powers.map((power) => (
                    <li key={power.name} className="vw-power-preview">
                      <strong>
                        {power.name}
                        <Dots label={t("level")} value={power.level} max={power.level} />
                      </strong>
                      <span>{power.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      {result.needsRitual && (
        <section className="vw-panel vw-ritual">
          <h2>{t("disciplines.ritual")}</h2>
          <p>{t("disciplines.ritualHint")}</p>
          <ul className="vw-powers">
            {VAMPIRE_RITUALS.map((ritual) => (
              <li key={ritual.name}>
                <Pick on={draft.ritual === ritual.name} onClick={() => setDraft((value) => ({ ...value, ritual: ritual.name }))}>
                  <strong>{ritual.name}</strong>
                  <span>{ritual.text}</span>
                </Pick>
              </li>
            ))}
          </ul>
          <Field label={t("disciplines.otherRitual")} value={VAMPIRE_RITUALS.some((ritual) => ritual.name === draft.ritual) ? "" : (draft.ritual ?? "")} max={80} onChange={(ritual) => setDraft((value) => ({ ...value, ritual }))} />
        </section>
      )}
    </div>
  );
}

function TouchstonesScreen({ draft, setDraft, t }: StepProps) {
  const rows = draft.touchstones.length ? draft.touchstones : [{ who: "", conviction: "" }];
  const write = (next: VampireDraft["touchstones"]) => setDraft((value) => ({ ...value, touchstones: next }));
  const change = (index: number, patch: Partial<VampireDraft["touchstones"][number]>) => write(rows.map((row, position) => (position === index ? { ...row, ...patch } : row)));
  const examples = (key: "who" | "conviction", list: string[]) => (
    <details className="vw-examples">
      <summary>{t(`touchstones.${key}Examples`)}</summary>
      <ul>
        {list.map((item) => {
          const target = rows.findIndex((row) => !row[key].trim());
          const used = rows.some((row) => row[key] === item);
          return (
            <li key={item}>
              <Pick on={used} onClick={() => change(used ? rows.findIndex((row) => row[key] === item) : target < 0 ? rows.length - 1 : target, { [key]: used ? "" : item })}>
                {item}
              </Pick>
            </li>
          );
        })}
      </ul>
    </details>
  );
  return (
    <div className="vw-touchstones">
      <Title title={t("touchstones.title")}>{t("touchstones.intro")}</Title>
      <ol>
        {rows.map((row, index) => (
          <li key={index} className="vw-panel">
            <Field label={t("touchstones.who", { number: index + 1 })} value={row.who} max={160} onChange={(who) => change(index, { who })} />
            <Field label={t("touchstones.conviction")} value={row.conviction} max={200} onChange={(conviction) => change(index, { conviction })} />
            {rows.length > 1 && (
              <button type="button" className="vw-link" onClick={() => write(rows.filter((_, position) => position !== index))}>
                {t("touchstones.remove")}
              </button>
            )}
          </li>
        ))}
      </ol>
      {rows.length < 3 && (
        <button type="button" className="vw-btn" onClick={() => write([...rows, { who: "", conviction: "" }])}>
          {t("touchstones.add")}
        </button>
      )}
      <div className="vw-examples-row">
        {examples("who", VAMPIRE_TOUCHSTONES)}
        {examples("conviction", VAMPIRE_CONVICTIONS)}
      </div>
    </div>
  );
}

function TraitLine({ trait, draft, setDraft, result, t }: StepProps & { trait: VampireTrait }) {
  const pick = draft.traits[trait.id];
  const block = traitBlock(trait, result.takenTraits);
  const given = !pick && trait.range[0] === trait.range[1] && result.takenTraits.has(trait.id);
  const counter = trait.kind === "merit" ? result.merits : result.flaws;
  const level = pick && !block ? pick.level : 0;
  const room = counter.total - counter.used + level;
  const [min, max] = trait.range;
  return (
    <li className={block || given ? "is-blocked" : undefined}>
      <span>
        {trait.name}
        <small>{given ? t("traits.given") : block ? t(`traits.${block.reason}`, { name: block.name }) : trait.text}</small>
      </span>
      <Dots
        label={trait.name}
        value={level}
        max={max}
        flaw={trait.kind === "flaw"}
        open={(wanted) => !given && (wanted === level || (!block && Math.max(wanted, min) <= room))}
        onPick={(wanted) => setDraft((value) => setTrait(value, trait.id, Math.max(wanted, min) === level ? 0 : Math.max(wanted, min)))}
      />
    </li>
  );
}

function TraitsScreen(props: StepProps) {
  const { draft, setDraft, result, t } = props;
  const [category, setCategory] = useState(0);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"merit" | "flaw">("merit");
  const [level, setLevel] = useState(1);
  const categoryId = useId();
  const inCategory = VAMPIRE_TRAITS.filter((trait) => trait.category === category);
  const lists = (["merit", "flaw"] as const).map((side) => [side, inCategory.filter((trait) => trait.kind === side)] as const).filter(([, list]) => list.length);
  const left = { merit: result.merits.total - result.merits.used, flaw: result.flaws.total - result.flaws.used };
  const remove = (id: string | undefined) => setDraft((value) => (id && value.traits[id] ? setTrait(value, id, 0) : { ...value, customTraits: value.customTraits.filter((item) => item.id !== id) }));
  return (
    <div className="vw-traits">
      <div className="vw-traits-head">
        <Title title={t("traits.title")}>{t("traits.intro", { flaws: FLAW_POINTS })}</Title>
        <p className="vw-left">
          <strong>{left.merit}</strong> {t("traits.meritsLeft", { count: left.merit, total: result.merits.total })}
        </p>
        <p className="vw-left">
          <strong>{left.flaw}</strong> {t("traits.flawsLeft", { count: left.flaw, total: result.flaws.total })}
        </p>
      </div>
      <div className="vw-traits-layout">
        <ul className="vw-categories">
          {VAMPIRE_TRAIT_CATEGORIES.map((label, index) => (
            <li key={label}>
              <Pick on={category === index} onClick={() => setCategory(index)}>
                {label}
              </Pick>
            </li>
          ))}
        </ul>
        <div className="vw-field vw-categories-select">
          <label htmlFor={categoryId}>{t("traits.category")}</label>
          <select id={categoryId} value={category} onChange={(event) => setCategory(Number(event.target.value))}>
            {VAMPIRE_TRAIT_CATEGORIES.map((label, index) => (
              <option key={label} value={index}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <section className="vw-panel">
          {lists.map(([side, list]) => (
            <div key={side} className={side === "flaw" ? "vw-flaws" : undefined}>
              <h2>{t(side === "merit" ? "traits.merits" : "traits.flaws")}</h2>
              <ul className="vw-lines">
                {list.map((trait) => (
                  <TraitLine key={trait.id} trait={trait} {...props} />
                ))}
              </ul>
            </div>
          ))}
        </section>
        <aside className="vw-panel">
          <h2>{t("traits.mine")}</h2>
          {result.traits.filter((trait) => trait.from !== "xp").length === 0 && <p>{t("traits.none")}</p>}
          <ul className="vw-lines vw-mine">
            {result.traits
              .filter((trait) => trait.from !== "xp")
              .map((trait, index) => {
                const known = VAMPIRE_TRAITS.find((item) => item.id === trait.id);
                return (
                  <li key={trait.id ?? `p${index}`}>
                    <span>
                      {trait.name}
                      {trait.from === "predation" && <small>{[trait.detail, t("traits.fromPredation")].filter(Boolean).join(", ")}</small>}
                      {known?.ask && (
                        <input
                          type="text"
                          className="vw-detail"
                          aria-label={t("traits.detail", { name: trait.name })}
                          placeholder={t("traits.detailHint")}
                          maxLength={80}
                          value={draft.traits[known.id]?.detail ?? ""}
                          onChange={(event) => setDraft((value) => ({ ...value, traits: { ...value.traits, [known.id]: { ...value.traits[known.id], detail: event.target.value } } }))}
                        />
                      )}
                    </span>
                    <Dots label={trait.name} value={trait.level} max={trait.level} flaw={trait.kind === "flaw"} />
                    {trait.from === "choice" && (
                      <button type="button" className="vw-remove" aria-label={t("traits.remove", { name: trait.name })} onClick={() => remove(trait.id)}>
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
          </ul>
          <details className="vw-examples">
            <summary>{t("traits.other")}</summary>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!name.trim() || level > left[kind]) return;
                setDraft((value) => ({ ...value, customTraits: [...value.customTraits, { id: `c${Date.now().toString(36)}`, name: name.trim(), kind, level }] }));
                setName("");
                setLevel(1);
              }}
            >
              <Field label={t("traits.otherName")} value={name} max={80} onChange={setName} />
              <Choices label={t("traits.kind")} options={[{ value: "merit", label: t("traits.merit") }, { value: "flaw", label: t("traits.flaw") }]} value={kind} onChange={setKind} />
              <Choices label={t("traits.points")} options={Array.from({ length: TRAIT_MAX_CUSTOM }, (_, index) => ({ value: index + 1, label: String(index + 1) }))} value={level} onChange={setLevel} />
              {level > left[kind] && <p className="vw-note">{t("traits.noRoom")}</p>}
              <button type="submit" className="vw-btn" disabled={!name.trim() || level > left[kind]}>
                {t("add")}
              </button>
            </form>
          </details>
        </aside>
      </div>
    </div>
  );
}

/** Première phrase de l'histoire du joueur, sinon l'épitaphe de son clan. */
function epitaph(draft: VampireDraft, result: VampireResult): string {
  const story = draft.identity.story?.trim() ?? "";
  const sentence = story.match(/^[^.!?…\n]{12,200}[.!?…]/)?.[0];
  return sentence ?? result.clan?.epitaph ?? "";
}

function SheetScreen({ draft, setDraft, result, campaigns, campaignId, onCampaign, t }: VampireSceneProps) {
  const [spending, setSpending] = useState(draft.purchases.length > 0);
  const campaign = useId();
  const strong = Object.entries(draft.attributes).find(([, level]) => level === 4)?.[0];
  const weak = Object.entries(draft.attributes).find(([, level]) => level === 1)?.[0];
  const stones = draft.touchstones.filter((item) => item.who.trim());
  const rows: [string, string][] = [
    [t("sheet.clan"), [result.clan?.name, result.generation && t("sheet.generation", { value: result.generation })].filter(Boolean).join(", ")],
    [t("sheet.predation"), result.predator?.predator.name ?? ""],
    [t("sheet.embrace"), result.age ? `${result.age.name}, « ${result.age.phrase} »` : ""],
    [t("sheet.sire"), draft.identity.sire?.trim() ?? ""],
    [t("sheet.points"), strong && weak ? `${labelOf(strong)} ${result.attributes[strong]}, ${labelOf(weak)} ${result.attributes[weak]}` : ""],
    [t("sheet.disciplines"), result.disciplines.map((item) => `${item.name} ${item.level}`).join(", ")],
    [t("sheet.vitals"), `${result.health}, ${result.willpower}, ${result.humanity}`],
    [t("sheet.potency"), String(result.bloodPotency)],
    [t("sheet.touchstones"), stones.map((item) => item.who.trim()).join(" ; ")],
    [t("sheet.convictions"), stones.map((item) => item.conviction.trim()).filter(Boolean).join(" ; ")],
    [t("sheet.traits"), result.traits.map(gainText).join(", ")],
  ];
  return (
    <div className="vw-epilogue">
      <div className="vw-title">
        <h1>{draft.identity.name?.trim()}</h1>
        <p className="vw-quote">« {epitaph(draft, result)} »</p>
      </div>
      <dl>
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      {result.xp.total > 0 && (
        <section className="vw-xp">
          <p>
            {t("xp.left", { count: result.xp.left })} {t("xp.later")}
          </p>
          <button type="button" className="vw-btn" aria-expanded={spending} onClick={() => setSpending(!spending)}>
            {t(spending ? "xp.hide" : "xp.spend")}
          </button>
          {spending && <Purchases draft={draft} setDraft={setDraft} result={result} t={t} />}
        </section>
      )}
      {campaigns.length > 0 && (
        <div className="vw-field vw-campaign">
          <label htmlFor={campaign}>{t("sheet.campaign")}</label>
          <select id={campaign} value={campaignId} onChange={(event) => onCampaign(event.target.value)}>
            <option value="">{t("sheet.noCampaign")}</option>
            {campaigns.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

const PURCHASES = ["attribute", "skill", "specialty", "discipline", "merit"] as const;

function Purchases({ draft, setDraft, result, t }: StepProps) {
  const [type, setType] = useState<(typeof PURCHASES)[number]>("skill");
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [points, setPoints] = useState(1);
  const targetId = useId();
  const groups = type === "attribute" ? VAMPIRE_ATTRIBUTE_GROUPS : VAMPIRE_SKILL_GROUPS;
  const targets = type === "discipline" ? VAMPIRE_DISCIPLINES.map((item) => [item.name, item.name] as [string, string]) : type === "merit" ? [] : groups.flatMap((group) => group.items);
  const level = (item: string) => (type === "attribute" ? result.attributes[item] : type === "discipline" ? result.disciplines.find((entry) => entry.name === item)?.level : result.skills[item]) ?? 0;
  const purchase: VampirePurchase =
    type === "attribute" || type === "skill" ? { type, key }
    : type === "specialty" ? { type, key, name }
    : type === "discipline" ? { type, name: key, power: name }
    : { type, name, points };
  const cost = purchaseCost(purchase, result);
  const label = (item: VampirePurchase) =>
    item.type === "attribute" || item.type === "skill" ? labelOf(item.key)
    : item.type === "specialty" ? `${labelOf(item.key)} (${item.name})`
    : item.type === "discipline" ? `${item.name} (${item.power})`
    : `${item.name} ${item.points}`;
  const kinds = PURCHASES.filter((item) => item !== "discipline" || result.clan?.id !== THIN_BLOOD);
  return (
    <div className="vw-purchases vw-panel">
      {draft.purchases.length > 0 && (
        <ul className="vw-lines vw-mine">
          {draft.purchases.map((item, index) => (
            <li key={index} className={result.xp.costs[index] === null ? "is-blocked" : undefined}>
              <span>
                {label(item)}
                <small>{result.xp.costs[index] === null ? t("xp.impossible") : t(`xp.${item.type}`)}</small>
              </span>
              <span>{result.xp.costs[index] === null ? "" : t("xp.cost", { count: result.xp.costs[index]! })}</span>
              <button type="button" className="vw-remove" aria-label={t("traits.remove", { name: label(item) })} onClick={() => setDraft((value) => ({ ...value, purchases: value.purchases.filter((_, position) => position !== index) }))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (cost === null || cost > result.xp.left) return;
          setDraft((value) => ({ ...value, purchases: [...value.purchases, purchase] }));
          setName("");
        }}
      >
        <Choices
          label={t("xp.what")}
          options={kinds.map((value) => ({ value, label: t(`xp.${value}`) }))}
          value={type}
          onChange={(value) => {
            setType(value);
            setKey("");
            setName("");
          }}
        />
        <div className="vw-fields">
          {type !== "merit" && (
            <div className="vw-field">
              <label htmlFor={targetId}>{t("xp.target")}</label>
              <select id={targetId} value={key} onChange={(event) => setKey(event.target.value)}>
                <option value="">{t("xp.pick")}</option>
                {targets.map(([value, text]) => (
                  <option key={value} value={value}>
                    {`${text} ${level(value)}`}
                  </option>
                ))}
              </select>
            </div>
          )}
          {type === "specialty" && <Field label={t("xp.specialtyName")} value={name} max={60} onChange={setName} />}
          {type === "discipline" && key && <Field label={t("xp.power")} value={name} max={80} list={powersOf(key).map((power) => power.name)} onChange={setName} />}
          {type === "merit" && <Field label={t("traits.otherName")} value={name} max={80} list={VAMPIRE_TRAITS.filter((trait) => trait.kind === "merit").map((trait) => trait.name)} onChange={setName} />}
        </div>
        {type === "merit" && <Choices label={t("traits.points")} options={[1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }))} value={points} onChange={setPoints} />}
        <button type="submit" className="vw-btn" disabled={cost === null || cost > result.xp.left}>
          {cost === null ? t("xp.buy") : cost > result.xp.left ? t("xp.tooMuch", { count: cost }) : t("xp.buyFor", { count: cost })}
        </button>
      </form>
    </div>
  );
}

const SCREENS: Record<VampireStep, (props: VampireSceneProps) => ReactNode> = {
  clan: ClanScreen,
  attributes: AttributesScreen,
  skills: SkillsScreen,
  embrace: EmbraceScreen,
  predation: PredationScreen,
  identity: IdentityScreen,
  disciplines: DisciplinesScreen,
  touchstones: TouchstonesScreen,
  traits: TraitsScreen,
  sheet: SheetScreen,
};

/** Relit un brouillon enregistré ; `null` s'il manque ou s'il est illisible. */
export function parseVampireDraft(raw: string | null, empty: VampireDraft): VampireDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as VampireDraft;
    return parsed && parsed.v === 1 ? { ...empty, ...parsed } : null;
  } catch {
    return null;
  }
}

/** L'étape où reprendre : celle du brouillon, sans dépasser la première qui reste à finir. */
export function resumeStep(draft: VampireDraft, result: VampireResult): VampireStep {
  const saved = VAMPIRE_STEPS.indexOf(draft.step ?? "clan");
  return VAMPIRE_STEPS[Math.max(0, Math.min(saved, VAMPIRE_STEPS.indexOf(result.current)))];
}
