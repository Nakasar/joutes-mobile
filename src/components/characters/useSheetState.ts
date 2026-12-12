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
 * joueur et son MJ ne s'écrasent pas.
 *
 * L'écran montre toujours l'état confirmé par le serveur plus les lots encore
 * sans réponse, rejoués : un refus n'efface que le lot refusé.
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
  const pending = useRef<SheetOp[][]>([]);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const setState = useCallback((next: SheetState) => {
    latest.current = next;
    setStateRaw(next);
  }, []);

  const replay = useCallback(() => {
    let next = confirmed.current;
    for (const ops of pending.current) {
      try {
        next = applySheetOps(body, next, ops, { writer, extra });
      } catch {
        // Le serveur le refusera aussi : l'écran ne le montre plus.
      }
    }
    setState(next);
  }, [body, writer, extra, setState]);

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
      pending.current.push(ops);
      queue.current = queue.current.then(async () => {
        try {
          const result = await patchCharacter(characterId, ops);
          // Le MJ ne reçoit que les champs publics, ceux qu'il voit déjà : la réponse remplace l'état confirmé.
          confirmed.current = { values: result.values, overrides: result.overrides };
          pending.current.shift();
          replay();
          if (pending.current.length === 0) setStatus("saved");
        } catch (err) {
          pending.current.shift();
          setError((err as Error).message);
          replay();
          setStatus("error");
        }
      });
    },
    [body, writer, extra, characterId, setState, replay],
  );

  /**
   * Une relecture de la fiche (retour du réseau) : prise seulement quand rien
   * n'attend de réponse, sinon elle ferait reculer l'écran ; la réponse en
   * attente apportera de toute façon l'état du serveur.
   */
  const sync = useCallback(
    (next: SheetState) => {
      if (pending.current.length > 0) return;
      confirmed.current = next;
      setState(next);
    },
    [setState],
  );

  return { state, status, error, apply, sync };
}
