import { useCallback, useRef, useState } from "react";
import { patchCharacter } from "../../api/characters";
import type { ExtraField } from "../../sheets/compute";
import { applySheetOps, type SheetOp, type SheetState, type SheetWriter } from "../../sheets/ops";
import type { TemplateBody } from "../../sheets/template";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * L'état d'une fiche à l'écran, comme sur le site : chaque touche s'applique
 * tout de suite (le même calcul que le serveur), puis part dans une file, dans
 * l'ordre. Le serveur rejoue les opérations sur la dernière révision : le
 * joueur et son MJ ne s'écrasent pas. Un refus remet l'état confirmé.
 */
export function useSheetState(
  characterId: string,
  body: TemplateBody,
  initial: SheetState,
  { writer, extra }: { writer: SheetWriter; extra: ExtraField[] },
) {
  const [state, setStateRaw] = useState<SheetState>(initial);
  const latest = useRef<SheetState>(initial);
  const confirmed = useRef<SheetState>(initial);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const setState = useCallback((next: SheetState | ((current: SheetState) => SheetState)) => {
    latest.current = typeof next === "function" ? next(latest.current) : next;
    setStateRaw(latest.current);
  }, []);

  const apply = useCallback(
    (ops: SheetOp[]) => {
      let next: SheetState;
      try {
        next = applySheetOps(body, latest.current, ops, { writer, extra });
      } catch (err) {
        setError((err as Error).message);
        return;
      }
      setError(null);
      setState(next);
      setStatus("saving");
      pending.current += 1;
      queue.current = queue.current.then(async () => {
        try {
          const result = await patchCharacter(characterId, ops);
          confirmed.current = { values: result.values, overrides: result.overrides };
          pending.current -= 1;
          if (pending.current === 0) {
            // Le MJ ne reçoit que les champs publics : il garde ce qu'il voit déjà.
            setState((current) =>
              writer === "owner" ? confirmed.current : { values: { ...current.values, ...result.values }, overrides: current.overrides },
            );
            setStatus("saved");
          }
        } catch (err) {
          pending.current -= 1;
          setError((err as Error).message);
          setState(confirmed.current);
          setStatus("error");
        }
      });
    },
    [body, writer, extra, characterId, setState],
  );

  return { state, status, error, apply };
}
