import { createContext, useContext, type HTMLAttributes, type KeyboardEvent, type SyntheticEvent } from "react";
import { useTranslation } from "react-i18next";
import type { SheetField } from "../../sheets/template";

/** L'élément « à créer » d'un tableau, d'une liste de cartes ou de compétences. */
export const NEW_ITEM = "+";

/** Ce qu'on modifie : un champ, ou un élément d'un champ (zone, ligne, carte, compétence). */
export type EditTarget = { field: string; item?: string };

export type SheetEditing = {
  canEdit: (field: SheetField) => boolean;
  open: (target: EditTarget) => void;
};

/** Absent (`null`) pour qui ne fait que lire la fiche. */
export const SheetEditingContext = createContext<SheetEditing | null>(null);
export const useSheetEditing = () => useContext(SheetEditingContext);

/**
 * De quoi rendre une valeur touchable : à étaler sur l'élément qui l'affiche.
 * Rend un objet vide quand le lecteur ne peut pas la modifier.
 */
export function useTap() {
  const editing = useSheetEditing();
  const { t } = useTranslation();
  return (field: SheetField, item?: string, label = field.label): HTMLAttributes<HTMLElement> & { "data-tap"?: "" } => {
    if (!editing?.canEdit(field)) return {};
    const open = (event: SyntheticEvent) => {
      event.stopPropagation();
      editing.open({ field: field.key, item });
    };
    return {
      "data-tap": "",
      role: "button",
      tabIndex: 0,
      title: t("characters.edit.title", { label }),
      onClick: open,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        open(event);
      },
    };
  };
}
