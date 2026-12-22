import { clearSavedPlace } from "./saved-place.ts";

/**
 * Ce que l'appareil garde au nom de la personne : ses notes de séance et ses
 * brouillons de personnage, ses recherches. La langue, le thème et les jeux
 * téléchargés sont ceux du téléphone, ils restent.
 */
const PERSONAL_PREFIXES = ["joutes:journal", "joutes:wizard:", "joutes.search.recent"];

/** À la suppression du compte : une déconnexion, elle, garde les brouillons. */
export function forgetPerson(storage: Storage = localStorage): void {
  try {
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? "");
    for (const key of keys) {
      if (PERSONAL_PREFIXES.some((prefix) => key.startsWith(prefix))) storage.removeItem(key);
    }
  } catch {
    // Un stockage indisponible n'a rien gardé.
  }
  clearSavedPlace();
}
