import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BackHeader } from "../components/BackHeader";
import { SettingsSwitch } from "../components/SettingsList";
import { StatusView } from "../components/StatusView";
import { getGame } from "../api/games";
import { useApi } from "../hooks/useApi";
import { useWakeLock } from "../hooks/useWakeLock";
import {
  DRAFT_BOOSTER_CARDS,
  freeSteps,
  MAX_FREE_MINUTES,
  presetSteps,
  timersForGame,
  type GameTimers as GameTimersConfig,
  type TimerPresetId,
} from "../timers/presets";
import {
  advanceTimer,
  formatCountdown,
  goToStep,
  initialTimer,
  isFinished,
  parseTimerState,
  pauseTimer,
  remainingMs,
  startTimer,
  timerPhases,
  type TimerState,
  type TimerStep,
} from "../timers/sequence";
import { playStepEnd, playTick, unlockSound } from "../timers/sound";

const URGENT_MS = 5000;

type Settings = { sound: boolean; autoAdvance: boolean };
type Saved = { state?: unknown; settings?: Partial<Settings>; minutes?: number; cards?: number };

const storageKey = (gameSlug: string, preset: TimerPresetId) => `joutes.timers.${gameSlug}.${preset}`;

function readSaved(key: string): Saved {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    return typeof parsed === "object" && parsed !== null ? (parsed as Saved) : {};
  } catch {
    return {};
  }
}

/**
 * Les minuteurs d'un jeu, comme `/games/<jeu>/timers` sur le site.
 *
 * Les étapes sont dans le code et les sons sont synthétisés. L'écran n'a besoin
 * que du type du jeu, pour savoir s'il se drafte : `getGame` le lit hors ligne
 * dans la fiche mémorisée ou dans l'export téléchargé.
 */
export function TimersScreen() {
  const { gameSlug = "" } = useParams();
  const { t } = useTranslation();
  const { data: game, loading } = useApi(() => getGame(gameSlug), [gameSlug]);
  // `useApi` garde la fiche précédente le temps de charger la suivante.
  const current = game && (game.slug === gameSlug || game._id === gameSlug) ? game : null;

  return (
    <div className="screen">
      <BackHeader title={t("timers.title")} />
      <p className="screen-subtitle">{t("timers.description")}</p>
      {loading && !current ? (
        <StatusView loading error={null} />
      ) : (
        // Sans fiche du tout, il reste ce que le nom du jeu permet : au moins le minuteur libre.
        <GameTimers
          key={`${gameSlug}:${current?.type ?? ""}`}
          gameSlug={gameSlug}
          config={timersForGame(current?.slug ?? gameSlug, current?.type)}
        />
      )}
    </div>
  );
}

function GameTimers({ gameSlug, config }: { gameSlug: string; config: GameTimersConfig }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<TimerPresetId>(config.presets[0]);

  return (
    <>
      {config.presets.length > 1 && (
        <div className="segmented timers-presets" role="group" aria-label={t("timers.choose")}>
          {config.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`segmented__item${preset === selected ? " segmented__item--active" : ""}`}
              aria-pressed={preset === selected}
              onClick={() => setSelected(preset)}
            >
              {t(`timers.presets.${preset}`)}
            </button>
          ))}
        </div>
      )}

      {/* Tous restent montés : changer d'onglet n'arrête ni ne fait taire celui qui tourne. */}
      {config.presets.map((preset) => (
        <div key={preset} hidden={preset !== selected}>
          <TimerPanel gameSlug={gameSlug} preset={preset} freeMinutes={config.freeMinutes} boosterCards={config.boosterCards} />
        </div>
      ))}
    </>
  );
}

function TimerPanel({
  gameSlug,
  preset,
  freeMinutes,
  boosterCards,
}: {
  gameSlug: string;
  preset: TimerPresetId;
  freeMinutes: number[];
  boosterCards: number;
}) {
  const { t } = useTranslation();
  const key = storageKey(gameSlug, preset);

  // Ce que l'appareil a gardé : un minuteur lancé avant de quitter l'écran a
  // continué de courir, on le retrouve là où il en est.
  const [initial] = useState(() => {
    const saved = readSaved(key);
    const settings: Settings = {
      sound: saved.settings?.sound !== false,
      autoAdvance: saved.settings?.autoAdvance === true,
    };
    const minutes = freeSteps(typeof saved.minutes === "number" ? saved.minutes : freeMinutes[0])[0].seconds / 60;
    const cards = saved.cards && DRAFT_BOOSTER_CARDS.includes(saved.cards) ? saved.cards : boosterCards;
    const steps = presetSteps(preset, { minutes, cards });
    const now = Date.now();
    const restored = parseTimerState(steps, saved.state) ?? initialTimer(steps);
    return { settings, minutes, cards, now, state: advanceTimer(steps, restored, now, settings.autoAdvance) };
  });

  const [minutes, setMinutes] = useState(initial.minutes);
  const [cards, setCards] = useState(initial.cards);
  const [settings, setSettings] = useState(initial.settings);
  const [state, setState] = useState<TimerState>(initial.state);
  const [now, setNow] = useState(initial.now);
  const [fullscreen, setFullscreen] = useState(false);
  const lastTick = useRef("");
  const steps = useMemo(() => presetSteps(preset, { minutes, cards }), [preset, minutes, cards]);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ state, settings, minutes, cards }));
    } catch {
      // Stockage indisponible : le minuteur vit le temps de l'écran.
    }
  }, [cards, key, minutes, settings, state]);

  const running = state.endsAt !== null;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const present = Date.now();
      setNow(present);
      const next = advanceTimer(steps, state, present, settings.autoAdvance);
      if (next !== state) {
        if (settings.sound) playStepEnd();
        setState(next);
        return;
      }
      const left = Math.ceil(remainingMs(state, present) / 1000);
      const tick = `${state.endsAt}:${left}`;
      if (settings.sound && left >= 1 && left <= 3 && lastTick.current !== tick) {
        lastTick.current = tick;
        playTick();
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, settings, state, steps]);

  useWakeLock(running);

  /** Un geste sur le minuteur, à l'heure du toucher. */
  const act = (change: (current: TimerState, present: number) => TimerState) => {
    unlockSound();
    const present = Date.now();
    setNow(present);
    setState((current) => change(advanceTimer(steps, current, present, settings.autoAdvance), present));
  };

  const chooseMinutes = (value: number) => {
    const next = freeSteps(value);
    setMinutes(next[0].seconds / 60);
    setState(initialTimer(next));
  };

  const chooseCards = (value: number) => {
    setCards(value);
    setState(initialTimer(presetSteps(preset, { minutes, cards: value })));
  };

  const step = steps[state.index];
  const left = remainingMs(state, now);
  const finished = isFinished(steps, state);
  const urgent = finished || (running && left <= URGENT_MS);
  /** L'étape n'a pas commencé : elle attend qu'on la lance. */
  const waiting = !running && left === step.seconds * 1000;
  const untouched = waiting && state.index === 0;
  const multiple = steps.length > 1;
  const nextStep = steps[state.index + 1];

  const stepLabel = (target: TimerStep) =>
    target.kind === "pick"
      ? t("timers.pickOf", { pick: target.pick, picks: target.picks })
      : target.kind === "main"
        ? t(`timers.phases.${target.phase}`)
        : t(`timers.steps.${target.kind}`);

  const hint = () => {
    if (finished) return t("timers.finished");
    if (!multiple) return "";
    if (waiting) {
      if (step.kind === "review" || step.kind === "setAside") return t(`timers.hint.${step.kind}`);
      if (step.hold) return t(`timers.hint.${step.phase === "deckBuilding" ? "deckBuilding" : "openBooster"}`);
      return t("timers.hint.ready");
    }
    if (!nextStep) return "";
    return t("timers.next", {
      step: nextStep.phase === step.phase ? stepLabel(nextStep) : t(`timers.phases.${nextStep.phase}`),
    });
  };

  const clock = (
    <section
      aria-label={t(`timers.presets.${preset}`)}
      className={`timer${fullscreen ? " timer--full" : ""}${urgent ? " timer--urgent" : ""}`}
    >
      {multiple && (
        <div>
          <p className="timer__phase">{t(`timers.phases.${step.phase}`)}</p>
          {step.kind !== "main" && (
            <p className="timer__step">
              {stepLabel(step)}
              {step.cards ? ` · ${t("timers.cardsInHand", { count: step.cards })}` : null}
            </p>
          )}
        </div>
      )}

      <div role="timer" className="timer__clock">
        {formatCountdown(left)}
      </div>

      <div className="timer__bar" aria-hidden>
        <div style={{ width: `${(left / (step.seconds * 10)).toFixed(2)}%` }} />
      </div>

      {step.pass && (
        <p className="timer__pass">
          {step.pass === "left" && <span aria-hidden>←</span>}
          {t(step.pass === "left" ? "timers.passLeft" : "timers.passRight")}
          {step.pass === "right" && <span aria-hidden>→</span>}
        </p>
      )}

      {/* L'état seul est annoncé : lire chaque seconde noierait un lecteur d'écran. */}
      <p aria-live="polite" className="timer__hint">
        {hint()}
      </p>

      <div className="timer__main">
        {multiple && (
          <button
            type="button"
            className="btn btn--outline timer__skip"
            aria-label={t("timers.previousStep")}
            disabled={state.index === 0}
            onClick={() => act((current, present) => goToStep(steps, current, current.index - 1, present))}
          >
            <SkipIcon back />
          </button>
        )}
        <button
          type="button"
          className="btn btn--grad timer__go"
          disabled={finished}
          onClick={() => act((current, present) => (running ? pauseTimer(current, present) : startTimer(steps, current, present)))}
        >
          {t(running ? "timers.pause" : waiting || finished ? "timers.start" : "timers.resume")}
        </button>
        {multiple && (
          <button
            type="button"
            className="btn btn--outline timer__skip"
            aria-label={t("timers.nextStep")}
            disabled={state.index === steps.length - 1}
            onClick={() => act((current, present) => goToStep(steps, current, current.index + 1, present))}
          >
            <SkipIcon />
          </button>
        )}
      </div>
      <div className="timer__more">
        <button type="button" className="btn btn--outline" disabled={untouched} onClick={() => act(() => initialTimer(steps))}>
          {t("timers.reset")}
        </button>
        <button type="button" className="btn btn--outline" onClick={() => setFullscreen((value) => !value)}>
          {t(fullscreen ? "timers.exitFullscreen" : "timers.fullscreen")}
        </button>
      </div>
    </section>
  );

  return (
    <>
      {/* En plein écran il sort de l'app : ni la barre d'onglets ni le bandeau hors connexion ne le couvrent. */}
      {fullscreen ? createPortal(clock, document.body) : clock}

      {preset === "free" && (
        <div className="timers-minutes">
          <label className="field">
            <span className="field__label">{t("timers.minutes")}</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_FREE_MINUTES}
              value={minutes}
              disabled={running}
              onChange={(event) => {
                if (event.currentTarget.value !== "") chooseMinutes(Number(event.currentTarget.value));
              }}
            />
          </label>
          <div className="chip-set">
            {freeMinutes.map((value) => (
              <button
                key={value}
                type="button"
                className={`chip-filter${value === minutes ? " chip-filter--active" : ""}`}
                disabled={running}
                onClick={() => chooseMinutes(value)}
              >
                {t("timers.minutesShort", { minutes: value })}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Réglage de départ : en cours de draft, il ferait tout recommencer. */}
      {preset === "draft" && (
        <div className="timers-minutes" role="group" aria-label={t("timers.cardsPerBooster")}>
          <span className="field__label">{t("timers.cardsPerBooster")}</span>
          <div className="chip-set">
            {DRAFT_BOOSTER_CARDS.map((value) => (
              <button
                key={value}
                type="button"
                className={`chip-filter${value === cards ? " chip-filter--active" : ""}`}
                aria-pressed={value === cards}
                disabled={!untouched}
                onClick={() => chooseCards(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="settings-list timers-settings">
        <SettingsSwitch
          title={t("timers.sound")}
          checked={settings.sound}
          onChange={() => setSettings((current) => ({ ...current, sound: !current.sound }))}
        />
        {multiple && (
          <SettingsSwitch
            title={t("timers.autoAdvance")}
            checked={settings.autoAdvance}
            onChange={() => setSettings((current) => ({ ...current, autoAdvance: !current.autoAdvance }))}
          />
        )}
      </div>

      {multiple && (
        <>
          <p className="section-label">{t("timers.phasesTitle")}</p>
          <ol className="timer-phases">
            {timerPhases(steps).map((phase, position) => {
              const current = state.index >= phase.from && state.index <= phase.to;
              const done = state.index > phase.to || (finished && current);
              const pass = steps[phase.from].pass;
              return (
                <li key={phase.phase}>
                  <button
                    type="button"
                    className={`timer-phase${current ? " timer-phase--current" : done ? " timer-phase--done" : ""}`}
                    aria-current={current ? "step" : undefined}
                    onClick={() => act((previous, present) => goToStep(steps, previous, phase.from, present))}
                  >
                    <span className="timer-phase__name">
                      {position + 1}. {t(`timers.phases.${phase.phase}`)}
                      {pass && <small>{t(pass === "left" ? "timers.passLeft" : "timers.passRight")}</small>}
                    </span>
                    <span className="timer-phase__time">{formatCountdown(phase.seconds * 1000)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="muted timers-source">{t(preset === "swuDraft" ? "timers.swuSource" : "timers.draftSource")}</p>
        </>
      )}
    </>
  );
}

function SkipIcon({ back = false }: { back?: boolean }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden style={back ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M5 5.2v13.6c0 .8.9 1.3 1.6.8L16 13v5.5a1.2 1.2 0 0 0 2.4 0v-13a1.2 1.2 0 0 0-2.4 0V11L6.6 4.4C5.9 3.9 5 4.4 5 5.2z" />
    </svg>
  );
}
