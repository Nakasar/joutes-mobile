import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { getEvent } from "../api/events";
import {
  checkInByCode,
  checkInParticipant,
  getCheckInBoard,
  undoCheckIn,
  type CheckInOutcome,
  type CheckInParticipant,
} from "../api/tickets";
import { BackHeader } from "../components/BackHeader";
import { AlertTriangleIcon, CheckIcon, CrossIcon, ScanIcon } from "../components/icons";
import { QrScannerOverlay } from "../components/QrScannerOverlay";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useQrScanner } from "../hooks/useQrScanner";
import { currentLocale } from "../i18n";

const EVENT_ZONE = "Europe/Paris";
const PAGE_SIZE = 20;

type Result = CheckInOutcome | { kind: "error"; message?: string };
type Filter = "all" | "absent" | "present";

function formatTime(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString(currentLocale(), { hour: "2-digit", minute: "2-digit", timeZone: EVENT_ZONE });
}

/**
 * L'accueil d'un évènement, pour l'organisation : la caméra lit les billets et
 * pointe les joueurs ; un résultat s'affiche après chaque scan, avec « Scanner
 * le suivant ». En dessous, la liste pour pointer à la main.
 */
export function EventCheckInScreen() {
  const { t } = useTranslation();
  const { eventId = "" } = useParams();
  const scanner = useQrScanner();
  const event = useApi(() => getEvent(eventId), [eventId]);
  const board = useApi(() => getCheckInBoard(eventId), [eventId]);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(PAGE_SIZE);
  const reloadBoard = board.reload;
  const resultRef = useRef<HTMLDivElement>(null);

  const run = useCallback(
    async (call: () => Promise<{ outcome: CheckInOutcome }>) => {
      setBusy(true);
      try {
        const { outcome } = await call();
        setResult(outcome);
        if (outcome.kind === "checked-in") navigator.vibrate?.(80);
        reloadBoard();
        return outcome;
      } catch (error) {
        const message = error instanceof ApiError ? error.message : undefined;
        setResult({ kind: "error", message });
        return null;
      } finally {
        setBusy(false);
        resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    },
    [reloadBoard],
  );

  function scan() {
    setScanError(null);
    scanner
      .start()
      .then((scanResult) => {
        if (scanResult.status === "cancelled") return;
        if (scanResult.status === "unavailable") {
          setScanError(t("events.checkIn.scanUnavailable"));
          return;
        }
        void run(() => checkInByCode(eventId, scanResult.content));
      })
      .catch(() => setScanError(t("events.checkIn.scanUnavailable")));
  }

  async function undo(participantId: string) {
    setBusy(true);
    try {
      await undoCheckIn(eventId, participantId);
      setResult(null);
      reloadBoard();
    } catch {
      setResult({ kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  const participants = useMemo(
    () => (board.data?.participants ?? []).filter((p) => p.registrationStatus !== "EXCLUDED" && p.registrationStatus !== "NOT_REGISTERED"),
    [board.data],
  );
  const present = participants.filter((p) => p.checkedInAt).length;
  const total = board.data?.total ?? participants.length;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return participants
      .filter((p) => (filter === "present" ? p.checkedInAt : filter === "absent" ? !p.checkedInAt : true))
      .filter((p) => !q || p.name.toLowerCase().includes(q));
  }, [participants, query, filter]);

  if (board.errorCode || (board.error && !board.data)) {
    return (
      <div className="screen">
        <BackHeader title={t("events.checkIn.title")} />
        <StatusView loading={false} error={board.error} onRetry={board.reload} />
      </div>
    );
  }

  return (
    <div className="screen check-in">
      <BackHeader
        title={t("events.checkIn.title")}
        action={<span className="check-in__count">{present}/{total}</span>}
      />
      {event.data && (
        <p className="list-meta">
          {event.data.name}
          {event.data.lair?.name ? ` · ${event.data.lair.name}` : ""}
        </p>
      )}

      <button type="button" className="btn btn--grad btn--block check-in__scan" onClick={scan} disabled={busy}>
        <ScanIcon size={20} />
        {result ? t("events.checkIn.scanNext") : t("events.checkIn.scan")}
      </button>
      {scanError && <p className="form-error">{scanError}</p>}

      <div ref={resultRef}>
        {result && (
          <OutcomeCard
            result={result}
            busy={busy}
            onUndo={(id) => void undo(id)}
            onApprove={(id) => void run(() => checkInParticipant(eventId, id, true))}
          />
        )}
      </div>

      <form
        className="check-in__code"
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          void run(() => checkInByCode(eventId, code)).then(() => setCode(""));
        }}
      >
        <label htmlFor="check-in-code" className="sr-only">{t("events.checkIn.codeLabel")}</label>
        <input
          id="check-in-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t("events.checkIn.codePlaceholder")}
          autoCapitalize="characters"
          autoComplete="off"
        />
        <button type="submit" className="btn btn--outline" disabled={busy || !code.trim()}>
          {t("events.checkIn.verify")}
        </button>
      </form>

      <section className="card check-in__list">
        <p className="check-in__progress-label">
          <strong>{present}</strong> {t("events.checkIn.presentOf", { total })}
        </p>
        <div className="check-in__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={present}>
          <div style={{ width: total ? `${(present / total) * 100}%` : "0%" }} />
        </div>
        {board.data?.tournamentId && <p className="list-meta">{t("events.checkIn.tournamentSync")}</p>}
        <input
          type="search"
          aria-label={t("events.checkIn.searchLabel")}
          placeholder={t("events.checkIn.searchPlaceholder")}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShown(PAGE_SIZE);
          }}
        />
        <div className="check-in__filters" role="group" aria-label={t("events.checkIn.filterLabel")}>
          {(["all", "absent", "present"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={`chip${filter === key ? " chip--accent" : ""}`}
              onClick={() => {
                setFilter(key);
                setShown(PAGE_SIZE);
              }}
            >
              {key === "all"
                ? t("events.checkIn.filters.all")
                : key === "absent"
                  ? t("events.checkIn.filters.absent", { count: participants.length - present })
                  : t("events.checkIn.filters.present", { count: present })}
            </button>
          ))}
        </div>

        {board.loading && !board.data ? (
          <p className="status muted">{t("common.loading")}</p>
        ) : filtered.length === 0 ? (
          <p className="list-meta">{participants.length === 0 ? t("events.checkIn.empty") : t("events.checkIn.noMatch")}</p>
        ) : (
          <ul className="check-in__rows">
            {filtered.slice(0, shown).map((participant) => (
              <Row
                key={participant.id}
                participant={participant}
                busy={busy}
                onCheckIn={() =>
                  void run(() =>
                    checkInParticipant(eventId, participant.id, participant.registrationStatus === "PRE_REGISTERED"),
                  )
                }
                onUndo={() => void undo(participant.id)}
              />
            ))}
          </ul>
        )}
        {filtered.length > shown && (
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            {t("events.checkIn.more", { count: filtered.length - shown })}
          </button>
        )}
      </section>

      {scanner.scanning && (
        <QrScannerOverlay
          title={t("events.checkIn.title")}
          hint={t("events.checkIn.scanHint")}
          badge={<span className="check-in__count">{present}/{total}</span>}
          onCancel={scanner.cancel}
        />
      )}
    </div>
  );
}

function Row({
  participant,
  busy,
  onCheckIn,
  onUndo,
}: {
  participant: CheckInParticipant;
  busy: boolean;
  onCheckIn: () => void;
  onUndo: () => void;
}) {
  const { t } = useTranslation();
  const pending = participant.registrationStatus === "PRE_REGISTERED";
  return (
    <li className="check-in__row">
      <div className="check-in__row-main">
        <span className="check-in__name">
          {participant.name}
          {pending && <span className="chip chip--warning">{t("events.checkIn.preRegistered")}</span>}
          {participant.type === "guest" && <span className="chip">{t("events.checkIn.guest")}</span>}
        </span>
        <span className={`check-in__state${participant.checkedInAt ? " check-in__state--in" : ""}`}>
          {participant.checkedInAt
            ? t(participant.checkedInMethod === "scan" ? "events.checkIn.presentScan" : "events.checkIn.presentManual", {
                time: formatTime(participant.checkedInAt),
              })
            : t("events.checkIn.notArrived")}
        </span>
      </div>
      {participant.checkedInAt ? (
        <button type="button" className="btn btn--outline check-in__action" disabled={busy} onClick={onUndo}>
          {t("events.checkIn.undo")}
        </button>
      ) : (
        <button type="button" className="btn btn--grad check-in__action" disabled={busy} onClick={onCheckIn}>
          {pending ? t("events.checkIn.approveAndCheckIn") : t("events.checkIn.checkIn")}
        </button>
      )}
    </li>
  );
}

function OutcomeCard({
  result,
  busy,
  onUndo,
  onApprove,
}: {
  result: Result;
  busy: boolean;
  onUndo: (participantId: string) => void;
  onApprove: (participantId: string) => void;
}) {
  const { t } = useTranslation();
  let tone: "ok" | "warn" | "bad" = "bad";
  let title = "";
  let detail: React.ReactNode = null;
  let action: React.ReactNode = null;

  switch (result.kind) {
    case "checked-in":
      tone = "ok";
      title = t("events.checkIn.outcome.checkedIn", { name: result.participant.name });
      detail = t("events.checkIn.outcome.checkedInDetail", { time: formatTime(result.participant.checkedInAt) });
      action = (
        <button type="button" className="btn btn--outline" disabled={busy} onClick={() => onUndo(result.participant.id)}>
          {t("events.checkIn.undo")}
        </button>
      );
      break;
    case "already":
      tone = "warn";
      title = t("events.checkIn.outcome.already", { name: result.participant.name });
      detail = t("events.checkIn.outcome.alreadyDetail", { time: formatTime(result.participant.checkedInAt) });
      break;
    case "pending":
      tone = "warn";
      title = t("events.checkIn.outcome.pending", { name: result.participant.name });
      detail = t("events.checkIn.outcome.pendingDetail");
      action = (
        <button type="button" className="btn btn--grad" disabled={busy} onClick={() => onApprove(result.participant.id)}>
          {t("events.checkIn.approveAndCheckIn")}
        </button>
      );
      break;
    case "other-event":
      title = t("events.checkIn.outcome.otherEvent", { name: result.event.name });
      detail = <Link to={`/events/${result.event.id}`}>{t("events.checkIn.outcome.openEvent")}</Link>;
      break;
    case "invalid":
      title = t(result.reason === "excluded" ? "events.checkIn.outcome.excluded" : "events.checkIn.outcome.notRegistered", {
        name: result.participant.name,
      });
      detail = t("events.checkIn.outcome.invalidDetail");
      break;
    case "full":
      title = t("events.checkIn.outcome.full");
      break;
    case "unknown":
      title = t("events.checkIn.outcome.unknown");
      detail = t("events.checkIn.outcome.unknownDetail");
      break;
    case "error":
      title = result.message || t("events.checkIn.outcome.error");
      break;
  }

  const Icon = tone === "ok" ? CheckIcon : tone === "warn" ? AlertTriangleIcon : CrossIcon;
  return (
    <div className={`check-in__result check-in__result--${tone}`} role="status" aria-live="polite">
      <span className="check-in__result-icon">
        <Icon size={24} />
      </span>
      <div className="check-in__result-text">
        <p className="check-in__result-title">{title}</p>
        {detail && <p className="check-in__result-detail">{detail}</p>}
      </div>
      {action && <div className="check-in__result-action">{action}</div>}
    </div>
  );
}
