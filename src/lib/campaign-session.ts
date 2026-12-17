/**
 * La prochaine séance d'une campagne, côté application.
 *
 * Les heures se saisissent et se lisent à l'heure de Paris, comme sur le site
 * (et comme les événements) : le MJ et ses joueurs voient la même heure, où
 * que soit leur téléphone. Sans bibliothèque de dates, la conversion passe par
 * `Intl`, qui connaît les changements d'heure.
 */

export const SESSION_ZONE = "Europe/Paris";

/** Le décalage de Paris (en ms) à un instant donné. */
function offsetAt(ms: number): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SESSION_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ms));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(ms / 1000) * 1000;
}

/** « 2026-12-31 » + « 20:00 », heure de Paris → instant (ms), ou null. */
export function parisToInstant(date: string, time: string): number | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const naive = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]));
  // Deux passes : le décalage dépend de l'instant cherché (heure d'été ou d'hiver).
  let guess = naive - offsetAt(naive);
  guess = naive - offsetAt(guess);
  return Number.isNaN(guess) ? null : guess;
}

/** Un instant → sa date et son heure à Paris (« 2026-12-31 », « 20:00 »). */
export function instantToParis(iso: string | number): { date: string; time: string } {
  const ms = typeof iso === "number" ? iso : Date.parse(iso);
  const local = new Date(ms + offsetAt(ms));
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    date: `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`,
    time: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`,
  };
}

/** Début et fin d'une saisie ; une fin plus tôt que le début tombe le lendemain. */
export function sessionSpan(form: { date: string; start: string; end: string }): { start: number; end: number } | null {
  const start = parisToInstant(form.date, form.start);
  let end = parisToInstant(form.date, form.end);
  if (start === null || end === null) return null;
  if (end <= start) {
    const next = new Date(Date.parse(`${form.date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
    end = parisToInstant(next, form.end);
    if (end === null) return null;
  }
  return { start, end };
}

/** Ajoute des heures à « 20:00 » (« 01:00 » pour cinq heures). */
export function plusHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (((h + hours) % 24) + 24) % 24;
  return `${String(total).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Événements et séances sur une même ligne du temps, comme « Ce qui m'attend »
 * sur le site ; à la même heure, la séance passe devant.
 */
export function mergeAgenda<E extends { startDateTime: string }, S extends { startsAt: string; campaignId: string }>(
  events: E[],
  sessions: S[],
): ({ kind: "event"; event: E } | { kind: "session"; session: S })[] {
  const at = (iso: string) => {
    const ms = Date.parse(iso);
    return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
  };
  const items = [
    ...sessions.map((session) => ({ kind: "session" as const, session, at: at(session.startsAt) })),
    ...events.map((event) => ({ kind: "event" as const, event, at: at(event.startDateTime) })),
  ];
  return items.sort((a, b) => a.at - b.at).map(({ at: _at, ...item }) => item);
}
