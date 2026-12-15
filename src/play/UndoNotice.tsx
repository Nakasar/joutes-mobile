import { useEffect, useState } from "react";

import type { UndoAsk, UndoEnd } from "./useGameSocket";
import { usePlayT } from "./t";

/** Combien de temps reste affichée la fin d'une demande (coup annulé ou refusé). */
const END_SHOWN_MS = 6_000;

/**
 * En ligne : la demande d'annulation du dernier coup d'un joueur, en haut de la
 * table. Ceux dont la réponse est attendue acceptent ou refusent ; les autres
 * voient qui elle attend.
 */
export function UndoNotice({
  seat,
  ask,
  end,
  answer,
  names,
}: {
  seat: number | null;
  ask: UndoAsk | null | undefined;
  end: UndoEnd | null | undefined;
  answer: ((accept: boolean) => void) | undefined;
  names: string[];
}) {
  const t = usePlayT("Play.undo");
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!end) return;
    setNow(Date.now());
    const timer = window.setTimeout(() => setNow(Date.now()), END_SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [end]);

  const name = (at: number) => names[at] ?? `#${at + 1}`;

  if (ask) {
    const waiting = ask.waiting.map(name).join(", ");
    if (seat !== null && ask.waiting.includes(seat) && answer) {
      return (
        <div className="pt-undo" role="alert">
          <p>{t("asked", { name: name(ask.seat) })}</p>
          <div className="pt-row-wrap">
            <button type="button" className="btn btn--grad" onClick={() => answer(true)}>
              {t("accept")}
            </button>
            <button type="button" className="btn btn--outline" onClick={() => answer(false)}>
              {t("refuse")}
            </button>
          </div>
        </div>
      );
    }
    return (
      <p className="pt-undo" role="status">
        {seat === ask.seat ? t("sent", { names: waiting }) : t("pending", { name: name(ask.seat), names: waiting })}
      </p>
    );
  }
  if (end && now - end.at < END_SHOWN_MS) {
    return (
      <p className="pt-undo" role="status">
        {end.accepted ? t("done", { name: name(end.seat) }) : t("refused", { name: name(end.seat) })}
      </p>
    );
  }
  return null;
}
