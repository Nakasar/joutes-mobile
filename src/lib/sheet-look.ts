import { useState } from "react";

/**
 * L'apparence des fiches de personnage : `simple` (celle de l'app, où tout se
 * règle au doigt) ou `paper` (la fiche du jeu, à lire). Le choix vaut pour
 * toutes les fiches et pour cet appareil seulement : il vit dans le stockage local.
 */
export type SheetLook = "simple" | "paper";

const STORAGE_KEY = "joutes.sheet-look";

function readSheetLook(): SheetLook {
  try {
    return localStorage.getItem(STORAGE_KEY) === "paper" ? "paper" : "simple";
  } catch {
    return "simple";
  }
}

export function useSheetLook(): [SheetLook, (look: SheetLook) => void] {
  const [look, setLook] = useState<SheetLook>(readSheetLook);
  const choose = (next: SheetLook) => {
    setLook(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* stockage indisponible : le choix vaut pour cet écran */
    }
  };
  return [look, choose];
}
