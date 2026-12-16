import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { createCharacter } from "../api/characters";
import { BackHeader } from "../components/BackHeader";
import { CheckIcon, LockIcon, MinusIcon, PlusIcon, RefreshIcon } from "../components/icons";
import { useAuth } from "../store/auth";
import { TE_DEUM_DATA as DATA } from "../sheets/wizards/te-deum/data.ts";
import {
  autoBonus,
  BONUS_CAP,
  emptyDraft,
  evaluateDraft,
  formatPurse,
  randomStage,
  resolveEntry,
  skillsOfStat,
  statDice,
  TE_DEUM_STEPS,
  type TeDeumDraft,
  type TeDeumResult,
  type TeDeumStageDraft,
  type TeDeumStep,
} from "../sheets/wizards/te-deum/engine.ts";
import { CUSTOM_RANK_MAX, customSkillProblem, teDeumSheetValues, TE_DEUM_TEMPLATE_ID } from "../sheets/wizards/te-deum/sheet.ts";
import type { Sex, SkillEntry } from "../sheets/wizards/te-deum/types.ts";
import { originCardSvg, portraitSvg, PORTRAIT_HAIRS, PORTRAIT_MARKS, PORTRAIT_SKINS, sceneSvg, vignetteSvg } from "../sheets/wizards/te-deum/art.ts";

/**
 * L'assistant de création Te Deum : les questionnaires du livre, de la
 * naissance au premier métier, puis la fiche officielle remplie.
 *
 * Même moteur que le site (`src/sheets/wizards/te-deum/`). Sur téléphone, les
 * questions d'un âge passent une à une ; le brouillon reste sur l'appareil.
 */

type SetDraft = (change: (draft: TeDeumDraft) => TeDeumDraft) => void;

const STORAGE = (userId: string) => `joutes:wizard:te-deum:${userId}`;
/** « simple » : l'assistant en formulaire ; sinon la mise en scène illustrée (par défaut). */
const MODE_STORAGE = "joutes:wizard:te-deum:mode";
const STAGE_FALLBACK = ["identity", "Collège", "Université"];

/**
 * Une illustration du module `art` : chaîne SVG produite par le code, sans texte du joueur.
 * Un `span` pour pouvoir vivre dans un bouton ; décorative sauf si `label` la décrit.
 */
function Art({ svg, className, label }: { svg: string; className?: string; label?: string }) {
  return <span className={className} style={{ display: "block" }} role={label ? "img" : undefined} aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Le portrait du personnage et ses finitions (teint, cheveux, signe distinctif). */
function Portrait({ draft, setDraft, job }: { draft: TeDeumDraft; setDraft?: SetDraft; job?: string }) {
  const { t } = useTranslation();
  const look = draft.look ?? {};
  const svg = useMemo(() => portraitSvg({ origin: draft.origin, job, sex: draft.sex, look: draft.look }), [draft.origin, job, draft.sex, draft.look]);
  const set = (key: "skin" | "hair" | "mark", value: number) => setDraft?.((current) => ({ ...current, look: { ...current.look, [key]: value } }));
  return (
    <div className="tdw-portrait">
      <Art svg={svg} className="tdw-portrait__art" label={t("characters.wizard.scene.portraitLabel", { name: draft.name.trim(), who: [result_origin(draft), job].filter(Boolean).join(", ") })} />
      <p className="tdw-portrait__plate">
        <strong>{draft.name.trim()}</strong>
        <em>{[result_origin(draft), job].filter(Boolean).join(", ")}</em>
      </p>
      {setDraft && (
        <div className="tdw-look">
          {(["skin", "hair"] as const).map((key) => (
            <div key={key} className="tdw-look__row" role="group" aria-label={t(key === "skin" ? "characters.wizard.scene.lookSkin" : "characters.wizard.scene.lookHair")}>
              {(key === "skin" ? PORTRAIT_SKINS : PORTRAIT_HAIRS).map((color, k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={(look[key] ?? 1) === k}
                  aria-label={`${t(key === "skin" ? "characters.wizard.scene.lookSkin" : "characters.wizard.scene.lookHair")} ${k + 1}`}
                  className="tdw-swatch"
                  style={{ background: color }}
                  onClick={() => set(key, k)}
                />
              ))}
            </div>
          ))}
          <div className="tdw-look__row" role="group" aria-label={t("characters.wizard.scene.lookMark")}>
            {Array.from({ length: PORTRAIT_MARKS }, (_, k) => (
              <button key={k} type="button" aria-pressed={(look.mark ?? 0) === k} className="tdw-mark" onClick={() => set("mark", k)}>
                {t(`characters.wizard.scene.mark${k}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function result_origin(draft: TeDeumDraft): string | undefined {
  return DATA.origins.find((origin) => origin.id === draft.origin)?.name;
}
const SHORT: Record<string, string> = { Savoir: "Sav", Sensibilité: "Sen", Entregent: "Ent", Complexion: "Com", Puissance: "Pui", Adresse: "Adr" };

function loadDraft(userId: string): TeDeumDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE(userId));
    const parsed = raw ? (JSON.parse(raw) as TeDeumDraft) : null;
    return parsed && parsed.v === 1 ? parsed : null;
  } catch {
    return null;
  }
}

function entryLabel(entry: SkillEntry, sex: Sex): string {
  if (typeof entry === "string") return entry;
  if ("bySex" in entry) return entry.bySex[sex];
  return entry.from.join(" / ");
}

const isPick = (entry: SkillEntry): entry is { pick: number; from: string[] } => typeof entry === "object" && "pick" in entry;

function Chips({ children }: { children: ReactNode }) {
  return <div className="tdw-chips">{children}</div>;
}

function Chip({ on, disabled, onClick, children }: { on?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} className={`chip-filter${on ? " chip-filter--active" : ""}`} onClick={onClick}>
      {children}
    </button>
  );
}

function PickSkills({ from, count, picked, cap, skills, onChange }: { from: string[]; count: number; picked: string[]; cap?: number | null; skills: Record<string, number>; onChange: (picks: string[]) => void }) {
  const { t } = useTranslation();
  return (
    <div className="tdw-picks">
      <p className="muted">{t("characters.wizard.pickSkills", { count })}</p>
      <Chips>
        {from.map((name) => {
          const on = picked.includes(name);
          const full = cap != null && (skills[name] ?? 0) >= cap && !on;
          return (
            <Chip key={name} on={on} disabled={full} onClick={() => onChange(on ? picked.filter((item) => item !== name) : count === 1 ? [name] : [...picked, name].slice(-count))}>
              {name}
            </Chip>
          );
        })}
      </Chips>
    </div>
  );
}

function IdentityStep({ draft, setDraft, resumed }: { draft: TeDeumDraft; setDraft: SetDraft; resumed: boolean }) {
  const { t } = useTranslation();
  // Changer de sexe change les questionnaires et les métiers : les âges déjà répondus repartent de zéro.
  const setSex = (sex: Sex) => setDraft((value) => (value.sex === sex ? value : { ...value, sex, stages: [], job: undefined, jobPicks: {}, bonus: {} }));
  return (
    <>
      <p className="muted">{t("characters.wizard.intro")}</p>
      {resumed && <p className="tdw-note">{t("characters.wizard.resumed")}</p>}
      <label className="field">
        <span className="field__label">{t("characters.create.name")}</span>
        <input
          value={draft.name}
          maxLength={120}
          onChange={(event) => {
            const name = event.currentTarget.value;
            setDraft((value) => ({ ...value, name }));
          }}
        />
      </label>
      <p className="field__label">{t("characters.wizard.sex")}</p>
      <Chips>
        {(["F", "H"] as const).map((sex) => (
          <Chip key={sex} on={draft.sex === sex} onClick={() => setSex(sex)}>
            {t(sex === "H" ? "characters.wizard.male" : "characters.wizard.female")}
          </Chip>
        ))}
      </Chips>
      <label className="tdw-check">
        <input
          type="checkbox"
          checked={draft.restricted}
          onChange={(event) => {
            const restricted = event.currentTarget.checked;
            setDraft((value) => ({ ...value, restricted }));
          }}
        />
        <span>{t("characters.wizard.restricted")}</span>
      </label>
    </>
  );
}

function OriginStep({ draft, setDraft, staged }: { draft: TeDeumDraft; setDraft: SetDraft; staged: boolean }) {
  const { t } = useTranslation();
  const choose = (id: string) => setDraft((value) => (value.origin === id ? value : { ...value, origin: id, stages: [], job: undefined, jobPicks: {}, bonus: {} }));
  if (staged) {
    const chosen = DATA.origins.find((origin) => origin.id === draft.origin);
    return (
      <>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => choose(DATA.origins[Math.floor(Math.random() * DATA.origins.length)].id)}>
          <RefreshIcon size={16} /> {t("characters.wizard.scene.fate")}
        </button>
        {chosen && (
          <div className="tdw-parchment">
            <p className="tdw-option__title">{chosen.name}</p>
            <p className="tdw-option__gain">{t("characters.wizard.plusOne", { stats: chosen.stats.join(", ") })}</p>
            <p className="muted">{t("characters.wizard.purse", { purse: formatPurse(chosen.purse) })}</p>
          </div>
        )}
        <div className="tdw-cards">
          {DATA.origins.map((origin) => {
            const on = draft.origin === origin.id;
            return (
              <button key={origin.id} type="button" aria-pressed={on} className={`tdw-card${on ? " tdw-card--on" : ""}`} onClick={() => choose(origin.id)}>
                <Art svg={originCardSvg(origin.id)} className="tdw-card__art" />
                <span className="tdw-card__name">{origin.name}</span>
              </button>
            );
          })}
        </div>
      </>
    );
  }
  return (
    <>
      <p className="muted">{t("characters.wizard.originIntro", { count: DATA.commonSkills.length })}</p>
      {DATA.origins.map((origin) => {
        const on = draft.origin === origin.id;
        return (
          <button
            key={origin.id}
            type="button"
            aria-pressed={on}
            className={`tdw-option${on ? " tdw-option--on" : ""}`}
            onClick={() => setDraft((value) => (value.origin === origin.id ? value : { ...value, origin: origin.id, stages: [], job: undefined, jobPicks: {}, bonus: {} }))}
          >
            <span className="tdw-option__title">
              {origin.name}
              {on && <CheckIcon size={16} />}
            </span>
            <span className="tdw-option__gain">{t("characters.wizard.plusOne", { stats: origin.stats.join(", ") })}</span>
            <span className="muted">{t("characters.wizard.purse", { purse: formatPurse(origin.purse) })}</span>
          </button>
        );
      })}
    </>
  );
}

function StageStep({
  index,
  question,
  setQuestion,
  draft,
  setDraft,
  result,
  staged,
  onGain,
}: {
  index: number;
  question: number;
  setQuestion: (q: number) => void;
  draft: TeDeumDraft;
  setDraft: SetDraft;
  result: TeDeumResult;
  staged: boolean;
  onGain: (text: string) => void;
}) {
  const { t } = useTranslation();
  const stage = DATA.stages[index];
  const view = result.stages[index];
  const stageDraft = draft.stages[index];
  const questionnaire = view.questionnaire;
  const [showIntro, setShowIntro] = useState(false);

  const update = (change: (stage: TeDeumStageDraft) => TeDeumStageDraft) =>
    setDraft((value) => {
      const current = value.stages[index];
      if (!current) return value;
      const stages = [...value.stages];
      stages[index] = change(current);
      return { ...value, stages };
    });
  const choosePath = (path: string) =>
    setDraft((value) =>
      value.stages[index]?.path === path ? value : { ...value, stages: [...value.stages.slice(0, index), { path, stats: [], picks: {}, answers: [] }], job: undefined, jobPicks: {}, bonus: {} },
    );

  if (question >= 0 && questionnaire && stageDraft) {
    const item = questionnaire.questions[question];
    const answer = stageDraft.answers[question];
    const chosen = answer ? item.options[answer.option] : undefined;
    const next = () => setQuestion(question + 1 < questionnaire.questions.length ? question + 1 : -2);
    return (
      <>
        <p className="tdw-kicker">{t("characters.wizard.questionOf", { stage: stage.title, n: question + 1, total: questionnaire.questions.length })}</p>
        <h2 className="tdw-question">{item.text}</h2>
        {item.options.map((option, optionIndex) => {
          const check = view.checks[question]?.[optionIndex];
          const on = answer?.option === optionIndex;
          return (
            <button
              key={optionIndex}
              type="button"
              disabled={!check?.allowed}
              aria-pressed={on}
              className={`tdw-option${on ? " tdw-option--on" : ""}`}
              onClick={() => {
                update((value) => {
                  const answers = [...value.answers];
                  answers[question] = { option: optionIndex };
                  return { ...value, answers };
                });
                if (!isPick(option.skill)) {
                  onGain(`+1 ${entryLabel(option.skill, draft.sex)}`);
                  next();
                }
              }}
            >
              <span className="tdw-option__text">{option.text}</span>
              <span className="tdw-option__gain">+1 {entryLabel(option.skill, draft.sex)}</span>
              {!check?.allowed && <span className="muted">{t("characters.wizard.cap", { cap: stage.cap ?? 4 })}</span>}
            </button>
          );
        })}
        {chosen && isPick(chosen.skill) && (
          <PickSkills
            from={chosen.skill.from}
            count={chosen.skill.pick}
            cap={stage.cap}
            picked={answer?.picks ?? []}
            skills={result.beforeBonus}
            onChange={(picks) =>
              update((value) => {
                const answers = [...value.answers];
                answers[question] = { option: answer!.option, picks };
                return { ...value, answers };
              })
            }
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="tdw-row">
        <div>
          <p className="tdw-kicker">{stage.ages}</p>
          <h2 className="tdw-title">{stage.title}</h2>
        </div>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          disabled={!view.paths.some((item) => item.open)}
          onClick={() => {
            setDraft((value) => ({ ...randomStage(value, index), job: undefined, jobPicks: {}, bonus: {} }));
            setQuestion(-2);
          }}
        >
          <RefreshIcon size={16} /> {t("characters.wizard.random")}
        </button>
      </div>
      <div className="tdw-parchment">
        <button type="button" className="tdw-link" onClick={() => setShowIntro((value) => !value)}>
          {showIntro ? t("characters.wizard.hideIntro") : t("characters.wizard.readIntro")}
        </button>
        {showIntro && <p className="tdw-prose">{stage.intro}</p>}
      </div>
      <p className="field__label">{t("characters.wizard.path")}</p>
      {staged ? (
        <div className="tdw-paths">
          {view.paths.map((item) => {
            const on = stageDraft?.path === item.path;
            return (
              <button key={item.path} type="button" aria-pressed={on} disabled={!item.open} className={`tdw-card tdw-card--wide${on ? " tdw-card--on" : ""}`} onClick={() => choosePath(item.path)}>
                <Art svg={sceneSvg(item.path)} className="tdw-card__art" />
                <span className="tdw-card__name">{item.path}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <Chips>
          {view.paths.map((item) => (
            <Chip key={item.path} on={stageDraft?.path === item.path} disabled={!item.open} onClick={() => choosePath(item.path)}>
              {item.path}
            </Chip>
          ))}
        </Chips>
      )}
      {view.paths.some((item) => !item.open) && <p className="muted">{t("characters.wizard.closedPaths")}</p>}
      {questionnaire && stageDraft && (
        <>
          {questionnaire.description && <p className="tdw-parchment tdw-prose">{questionnaire.description}</p>}
          <p className="field__label">{t("characters.wizard.stats")}</p>
          <Chips>
            {questionnaire.stats.map((stat) => {
              const on = stageDraft.stats.includes(stat);
              return (
                <Chip key={stat} on={on} onClick={() => update((value) => ({ ...value, stats: on ? value.stats.filter((item) => item !== stat) : [...value.stats, stat].slice(-2) }))}>
                  {stat} {result.stats[stat]}
                </Chip>
              );
            })}
          </Chips>
          <p className="field__label">{t("characters.wizard.acquired")}</p>
          <p className="tdw-option__gain">
            {questionnaire.skills
              .filter((entry) => !isPick(entry))
              .map((entry) => `+1 ${entryLabel(entry, draft.sex)}`)
              .join(" · ")}
          </p>
          {questionnaire.skills.map((entry, position) =>
            isPick(entry) ? (
              <PickSkills
                key={position}
                from={entry.from}
                count={entry.pick}
                picked={stageDraft.picks[String(position)] ?? []}
                skills={result.beforeBonus}
                onChange={(picks) => update((value) => ({ ...value, picks: { ...value.picks, [String(position)]: picks } }))}
              />
            ) : null,
          )}
          <p className="field__label">{t("characters.wizard.questions", { count: questionnaire.questions.length, answered: view.answered.filter(Boolean).length })}</p>
          {questionnaire.questions.map((item, position) => {
            const answer = stageDraft.answers[position];
            const gained = answer && view.answered[position] ? resolveEntry(item.options[answer.option].skill, draft.sex, answer.picks) : null;
            return (
              <button key={position} type="button" className="tdw-answer" onClick={() => setQuestion(position)}>
                <span className="muted">
                  {position + 1}. {item.text}
                </span>
                {answer && gained ? (
                  <span>
                    {item.options[answer.option].text} <span className="tdw-option__gain">+1 {gained.join(", ")}</span>
                  </span>
                ) : (
                  <span className="tdw-link">{t("characters.wizard.answer")}</span>
                )}
              </button>
            );
          })}
        </>
      )}
    </>
  );
}

function JobStep({ draft, setDraft, result, staged }: { draft: TeDeumDraft; setDraft: SetDraft; result: TeDeumResult; staged: boolean }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const base = result.origin?.purse ?? 0;
  const needle = query.trim().toLowerCase();
  const matches = (job: string) => !needle || job.toLowerCase().includes(needle) || DATA.jobs[job].skills.some((entry) => entryLabel(entry, draft.sex).toLowerCase().includes(needle));
  const open = result.jobs.filter((item) => item.open && matches(item.job));
  const closed = result.jobs.filter((item) => !item.open);
  const job = draft.job ? DATA.jobs[draft.job] : undefined;
  return (
    <>
      <p className="tdw-kicker">{t("characters.wizard.jobAges")}</p>
      {staged && <Portrait draft={draft} setDraft={setDraft} job={draft.job} />}
      <p className="muted">{t("characters.wizard.jobIntro")}</p>
      {job &&
        job.skills.map((entry, position) =>
          isPick(entry) ? (
            <PickSkills
              key={position}
              from={entry.from}
              count={entry.pick}
              picked={draft.jobPicks[String(position)] ?? []}
              skills={result.beforeBonus}
              onChange={(picks) => setDraft((value) => ({ ...value, jobPicks: { ...value.jobPicks, [String(position)]: picks }, bonus: {} }))}
            />
          ) : null,
        )}
      <label className="field">
        <input placeholder={t("characters.wizard.jobSearch")} value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
      </label>
      {open.map(({ job: name }) => {
        const info = DATA.jobs[name];
        const on = draft.job === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={on}
            className={`tdw-option${on ? " tdw-option--on" : ""}`}
            onClick={() => setDraft((value) => (value.job === name ? value : { ...value, job: name, jobPicks: {}, bonus: {} }))}
          >
            <span className="tdw-option__title">
              {name}
              {on && <CheckIcon size={16} />}
            </span>
            <span className="tdw-option__gain">{t("characters.wizard.plusOne", { stats: info.stats.join(", ") })}</span>
            <span className="muted">{info.skills.map((entry) => entryLabel(entry, draft.sex)).join(", ")}</span>
            <span>{t("characters.wizard.purse", { purse: formatPurse(Math.floor((base * info.purseFactor[0]) / info.purseFactor[1])) })}</span>
            {info.fanAddition && <span className="muted">{t("characters.wizard.fan")}</span>}
          </button>
        );
      })}
      {closed.length > 0 && (
        <p className="muted">
          {t(draft.sex === "F" ? "characters.wizard.closedJobsH" : "characters.wizard.closedJobsF", { count: closed.length })} : {closed.map((item) => item.job).join(", ")}
        </p>
      )}
    </>
  );
}

function BonusStep({ draft, setDraft, result }: { draft: TeDeumDraft; setDraft: SetDraft; result: TeDeumResult }) {
  const { t } = useTranslation();
  const left = Object.values(result.bonusPools).reduce((sum, pool) => sum + pool.points - pool.used, 0);
  const setPoints = (name: string, delta: number) =>
    setDraft((value) => {
      const bonus = { ...value.bonus, [name]: Math.max(0, (value.bonus[name] ?? 0) + delta) };
      if (!bonus[name]) delete bonus[name];
      return { ...value, bonus };
    });
  return (
    <>
      <p className="muted">
        {t("characters.wizard.bonusIntro")} <strong>{t("characters.wizard.left", { count: left })}</strong>
      </p>
      <div className="tdw-row">
        <button type="button" className="btn btn--outline btn--sm" onClick={() => setDraft((value) => ({ ...value, bonus: autoBonus(value) }))}>
          <RefreshIcon size={16} /> {t("characters.wizard.auto")}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDraft((value) => ({ ...value, bonus: {} }))}>
          {t("characters.wizard.reset")}
        </button>
      </div>
      {DATA.stats.map((stat) => {
        const pool = result.bonusPools[stat];
        const all = skillsOfStat(stat);
        const shown = all.filter((name) => (result.beforeBonus[name] ?? 0) > 0 || draft.bonus[name]);
        shown.sort((a, b) => (result.skills[b] ?? 0) - (result.skills[a] ?? 0) || a.localeCompare(b, "fr"));
        const others = all.filter((name) => !shown.includes(name));
        const full = pool.used >= pool.points;
        return (
          <section key={stat} className="card tdw-pool">
            <div className="tdw-row">
              <strong>
                {stat} {result.stats[stat]}
              </strong>
              <span className={full ? "tdw-option__gain" : "tdw-warn"}>{t("characters.wizard.placed", { used: pool.used, points: pool.points })}</span>
            </div>
            {shown.map((name) => {
              const rank = result.skills[name] ?? 0;
              const added = rank - (result.beforeBonus[name] ?? 0);
              return (
                <div key={name} className="tdw-skill">
                  <span className="tdw-skill__name">{name}</span>
                  <button type="button" className="btn btn--outline btn--sm" aria-label={t("characters.wizard.removePoint", { skill: name })} disabled={!draft.bonus[name]} onClick={() => setPoints(name, -1)}>
                    <MinusIcon size={14} />
                  </button>
                  <span className="tdw-skill__rank">
                    {rank}
                    {added > 0 && <small> +{added}</small>}
                  </span>
                  <button type="button" className="btn btn--outline btn--sm" aria-label={t("characters.wizard.addPoint", { skill: name })} disabled={full || rank >= BONUS_CAP} onClick={() => setPoints(name, 1)}>
                    <PlusIcon size={14} />
                  </button>
                </div>
              );
            })}
            {others.length > 0 && !full && (
              <select aria-label={t("characters.wizard.addSkill", { stat })} value="" onChange={(event) => event.currentTarget.value && setPoints(event.currentTarget.value, 1)}>
                <option value="">+ {t("characters.wizard.addSkill", { stat })}</option>
                {others.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </section>
        );
      })}
    </>
  );
}

function SheetStep({ draft, setDraft, result, gameId, staged }: { draft: TeDeumDraft; setDraft: SetDraft; result: TeDeumResult; gameId: string | null; staged: boolean }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function create() {
    setSaving(true);
    setError(null);
    try {
      const { name, values } = teDeumSheetValues(draft, result);
      const { id } = await createCharacter({ templateId: TE_DEUM_TEMPLATE_ID, gameId: gameId ?? undefined, name, values });
      if (user) window.localStorage.removeItem(STORAGE(user.id));
      navigate(`/characters/${id}?mode=sheet`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
      setSaving(false);
    }
  }
  return (
    <>
      {staged && (
        <>
          <Portrait draft={draft} job={draft.job} />
          <h2 className="tdw-title">{t("characters.wizard.scene.epilogue")}</h2>
          {result.stages.map((stage, index) => {
            if (!stage.path) return null;
            return (
              <section key={index} className="tdw-chapter">
                <Art svg={vignetteSvg(index)} className="tdw-chapter__art" />
                <div>
                  <p className="tdw-option__title">
                    {DATA.stages[index].title} · {stage.path}
                  </p>
                  {result.journal
                    .filter((entry) => entry.question && entry.stage === DATA.stages[index].title)
                    .map((entry, position) => (
                      <p key={position} className="tdw-prose">
                        <em className="muted">{entry.question}</em> — {entry.answer}
                      </p>
                    ))}
                </div>
              </section>
            );
          })}
        </>
      )}
      <div className="tdw-parchment">
        <p className="tdw-kicker">{[t(draft.sex === "H" ? "characters.wizard.male" : "characters.wizard.female"), result.origin?.name, draft.job].filter(Boolean).join(" · ")}</p>
        <h2 className="tdw-name">{draft.name.trim() || t("characters.unnamed")}</h2>
        {DATA.stats.map((stat) => {
          const [plus, minus] = statDice(result.stats[stat]);
          const skills = Object.entries(result.skills)
            .filter(([name, rank]) => rank > 0 && DATA.skills[name]?.stat === stat)
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
          return (
            <div key={stat} className="tdw-recap">
              <p>
                <strong>
                  {stat} {result.stats[stat]}
                </strong>{" "}
                <span className="muted">
                  {plus} / {minus}
                </span>
              </p>
              <p className="tdw-prose">
                {[...skills.map(([name, rank]) => `${name} ${rank}`), ...(draft.custom ?? []).filter((item) => item.stat === stat && item.name.trim()).map((item) => `${item.name.trim()} ${item.rank}`)].join(" · ")}
              </p>
            </div>
          );
        })}
        {result.trousseau.length > 0 && (
          <div className="tdw-recap">
            <p>
              <strong>{t("characters.wizard.trousseau")}</strong>
            </p>
            {result.trousseau.map((item) => (
              <p key={item.skill} className="tdw-prose">
                {item.item}
              </p>
            ))}
          </div>
        )}
        {result.purse !== null && (
          <p className="tdw-recap">
            <strong>{t("characters.wizard.purseLabel")}</strong> {formatPurse(result.purse)}
          </p>
        )}
      </div>
      <CustomSkills draft={draft} setDraft={setDraft} />
      <p className="muted">{t("characters.wizard.mapping")}</p>
      {error && <p className="form-error">{error}</p>}
      <button type="button" className="btn btn--grad btn--block" disabled={saving || !draft.name.trim()} onClick={create}>
        {saving ? t("common.saving") : t("characters.wizard.create", { name: draft.name.trim() })}
      </button>
    </>
  );
}

/** Les compétences personnelles : hors du livre, ajoutées à la main avant de créer la fiche. */
function CustomSkills({ draft, setDraft }: { draft: TeDeumDraft; setDraft: SetDraft }) {
  const { t } = useTranslation();
  const custom = draft.custom ?? [];
  const [name, setName] = useState("");
  const [stat, setStat] = useState<string>(DATA.stats[0]);
  const [rank, setRank] = useState(1);
  const problem = name.trim() ? customSkillProblem(name, custom) : null;
  const clamp = (value: number) => Math.min(CUSTOM_RANK_MAX, Math.max(1, Math.round(value) || 1));
  const change = (position: number, patch: Partial<{ stat: string; rank: number }>) =>
    setDraft((value) => ({ ...value, custom: (value.custom ?? []).map((item, k) => (k === position ? { ...item, ...patch } : item)) }));
  function add() {
    if (customSkillProblem(name, custom)) return;
    setDraft((value) => ({ ...value, custom: [...(value.custom ?? []), { name: name.trim(), stat, rank: clamp(rank) }] }));
    setName("");
    setRank(1);
  }
  return (
    <section className="tdw-custom">
      <p className="field__label">{t("characters.wizard.customTitle")}</p>
      <p className="muted">{t("characters.wizard.customHint")}</p>
      {custom.map((item, position) => (
        <div key={`${item.name}-${position}`} className="tdw-custom__row">
          <strong>{item.name}</strong>
          <select aria-label={t("characters.wizard.customStat")} value={item.stat} onChange={(event) => change(position, { stat: event.currentTarget.value })}>
            {DATA.stats.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <input
            aria-label={t("characters.wizard.customRank")}
            type="number"
            inputMode="numeric"
            min={1}
            max={CUSTOM_RANK_MAX}
            value={item.rank}
            onChange={(event) => change(position, { rank: clamp(Number(event.currentTarget.value)) })}
          />
          <button
            type="button"
            className="btn btn--outline btn--sm"
            aria-label={t("characters.wizard.customRemove", { name: item.name })}
            onClick={() => setDraft((value) => ({ ...value, custom: (value.custom ?? []).filter((_, k) => k !== position) }))}
          >
            <MinusIcon size={16} />
          </button>
        </div>
      ))}
      <form
        className="tdw-custom__add"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <label className="field">
          <input placeholder={t("characters.wizard.customName")} aria-label={t("characters.wizard.customName")} maxLength={80} value={name} onChange={(event) => setName(event.currentTarget.value)} aria-invalid={!!problem} />
        </label>
        {problem && <p className="form-error">{t(problem === "known" ? "characters.wizard.customKnown" : "characters.wizard.customDuplicate")}</p>}
        <div className="tdw-custom__row">
          <select aria-label={t("characters.wizard.customStat")} value={stat} onChange={(event) => setStat(event.currentTarget.value)}>
            {DATA.stats.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <input aria-label={t("characters.wizard.customRank")} type="number" inputMode="numeric" min={1} max={CUSTOM_RANK_MAX} value={rank} onChange={(event) => setRank(clamp(Number(event.currentTarget.value)))} />
          <button type="submit" className="btn btn--outline btn--sm" disabled={!name.trim() || !!problem}>
            <PlusIcon size={16} /> {t("characters.wizard.customAdd")}
          </button>
        </div>
      </form>
    </section>
  );
}

function Wizard({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const gameId = params.get("game");
  const [saved] = useState(() => loadDraft(userId));
  const [draft, setDraftState] = useState<TeDeumDraft>(() => saved ?? emptyDraft());
  const result = useMemo(() => evaluateDraft(draft), [draft]);
  const [step, setStep] = useState<TeDeumStep>(() => (saved ? evaluateDraft(saved).current : "identity"));
  // Dans un âge : -2 = le parcours et ses choix, puis une question par écran.
  const [question, setQuestion] = useState(-2);
  const setDraft: SetDraft = (change) => setDraftState((value) => change(value));
  const [simple, setSimple] = useState(() => {
    try {
      return window.localStorage.getItem(MODE_STORAGE) === "simple";
    } catch {
      return false;
    }
  });
  const switchMode = (value: boolean) => {
    setSimple(value);
    try {
      window.localStorage.setItem(MODE_STORAGE, value ? "simple" : "scene");
    } catch {
      // Le choix vaut pour cette visite seulement.
    }
  };
  const [gain, setGain] = useState<{ text: string; key: number } | null>(null);
  useEffect(() => {
    if (!gain) return;
    const timer = window.setTimeout(() => setGain(null), 1600);
    return () => window.clearTimeout(timer);
  }, [gain]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE(userId), JSON.stringify(draft));
    } catch {
      // Stockage plein ou refusé : le brouillon reste en mémoire.
    }
  }, [draft, userId]);

  // Chaque étape ou question repart du haut, quel que soit ce qui défile (page ou conteneur de l'app).
  const top = useRef<HTMLDivElement>(null);
  // Le focus va au titre : le bouton qui l'avait vient de disparaître avec l'étape.
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
    const heading = top.current?.querySelector<HTMLElement>(".tdw-title, h2, h3");
    if (heading && document.activeElement && document.activeElement !== document.body && top.current?.contains(document.activeElement) === false) return;
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }, [step, question]);

  const position = TE_DEUM_STEPS.indexOf(step);
  const stageIndex = step === "stage0" ? 0 : step === "stage1" ? 1 : step === "stage2" ? 2 : -1;
  const go = (target: TeDeumStep) => {
    setStep(target);
    setQuestion(-2);
  };
  const canNext = result.done[step];
  const back = () => {
    if (stageIndex >= 0 && question >= 0) setQuestion(question === 0 ? -2 : question - 1);
    else go(TE_DEUM_STEPS[Math.max(position - 1, 0)]);
  };
  const next = () => {
    const questions = stageIndex >= 0 ? result.stages[stageIndex].questionnaire?.questions.length ?? 0 : 0;
    if (stageIndex >= 0 && question >= 0 && question + 1 < questions) setQuestion(question + 1);
    else if (stageIndex >= 0 && question === -2 && !canNext && result.stages[stageIndex].questionnaire && result.stages[stageIndex].statsOk && result.stages[stageIndex].picksOk) {
      const firstOpen = result.stages[stageIndex].answered.findIndex((answered) => !answered);
      setQuestion(firstOpen >= 0 ? firstOpen : 0);
    } else go(TE_DEUM_STEPS[Math.min(position + 1, TE_DEUM_STEPS.length - 1)]);
  };
  const stageReady = stageIndex >= 0 && question === -2 && !!result.stages[stageIndex].questionnaire && result.stages[stageIndex].statsOk && result.stages[stageIndex].picksOk;
  const nextEnabled = canNext || (stageIndex >= 0 && (stageReady || question >= 0));
  const staged = !simple;
  // Le décor de la mise en scène : la scène du parcours choisi, sinon celle de l'étape.
  const backdrop =
    stageIndex >= 0
      ? (draft.stages[stageIndex]?.path ?? STAGE_FALLBACK[stageIndex])
      : step === "identity"
        ? "identity"
        : step === "origin"
          ? "origin"
          : step === "job" || step === "bonus"
            ? "job"
            : "epilogue";

  return (
    <div className={staged ? "tdw tdw--scene" : "tdw"} ref={top}>
      {staged && (
        <div className="tdw-hero">
          <Art key={backdrop} svg={sceneSvg(backdrop)} className="tdw-hero__art" />
          <span className="sr-only" aria-live="polite">
            {gain?.text}
          </span>
          {gain && (
            <span key={gain.key} className="tdw-gain" aria-hidden="true">
              {gain.text}
            </span>
          )}
        </div>
      )}
      <div className="tdw-progress">
        <span>{t("characters.wizard.stepOf", { n: position + 1, total: TE_DEUM_STEPS.length, step: t(`characters.wizard.steps.${step}`) })}</span>
        <button
          type="button"
          className="tdw-link"
          onClick={() => {
            if (!window.confirm(t("characters.wizard.restartConfirm"))) return;
            setDraftState(emptyDraft());
            go("identity");
          }}
        >
          {t("characters.wizard.restart")}
        </button>
        <button type="button" className="tdw-link" onClick={() => switchMode(staged)}>
          {t(staged ? "characters.wizard.scene.simple" : "characters.wizard.scene.staged")}
        </button>
      </div>
      <div className="tdw-bar" aria-hidden>
        <span style={{ width: `${((position + 1) / TE_DEUM_STEPS.length) * 100}%` }} />
      </div>
      {step !== "identity" && step !== "origin" && (
        <p className="tdw-stats">{DATA.stats.map((stat) => `${SHORT[stat]} ${result.stats[stat]}`).join(" · ")}</p>
      )}

      {step === "identity" && <IdentityStep draft={draft} setDraft={setDraft} resumed={!!saved} />}
      {step === "origin" && <OriginStep draft={draft} setDraft={setDraft} staged={staged} />}
      {stageIndex >= 0 && <StageStep index={stageIndex} question={question} setQuestion={setQuestion} draft={draft} setDraft={setDraft} result={result} staged={staged} onGain={(text) => setGain({ text, key: Date.now() })} />}
      {step === "job" && <JobStep draft={draft} setDraft={setDraft} result={result} staged={staged} />}
      {step === "bonus" && <BonusStep draft={draft} setDraft={setDraft} result={result} />}
      {step === "sheet" && <SheetStep draft={draft} setDraft={setDraft} result={result} gameId={gameId} staged={staged} />}

      <div className="tdw-nav">
        {(position > 0 || question >= 0) && (
          <button type="button" className="btn btn--outline" onClick={back}>
            {t("common.back")}
          </button>
        )}
        {step !== "sheet" && (
          <button type="button" className="btn btn--grad" disabled={!nextEnabled || (step === "identity" && !draft.name.trim())} onClick={next}>
            {t("characters.wizard.next")}
          </button>
        )}
      </div>
    </div>
  );
}

/** L'assistant de création Te Deum, pour un joueur connecté. */
export function TeDeumWizardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  return (
    <div className="screen">
      <BackHeader title={t("characters.wizard.title")} />
      {user ? (
        <Wizard userId={user.id} />
      ) : (
        <div className="card gate">
          <div className="gate__icon">
            <LockIcon size={30} />
          </div>
          <h2 className="gate__title">{t("common.loginRequiredTitle")}</h2>
          <Link to="/login" className="btn btn--grad btn--block">
            {t("common.signIn")}
          </Link>
        </div>
      )}
    </div>
  );
}
