import { useEffect, useState } from "react";

/**
 * Le thème de l'app : celui du téléphone (par défaut), ou clair, ou sombre.
 *
 * La feuille de styles garde ses valeurs sombres sous
 * `@media (prefers-color-scheme: dark)`, gardées par
 * `:root:not([data-theme="light"])`, et les répète sous
 * `:root[data-theme="dark"]` : poser l'attribut suffit à forcer l'un ou
 * l'autre, l'enlever rend la main au système.
 *
 * Le choix ne vaut que pour cet appareil : il vit dans le stockage local.
 */
export type ThemePreference = "system" | "light" | "dark";

export const THEME_PREFERENCES: readonly ThemePreference[] = ["system", "light", "dark"];

const STORAGE_KEY = "joutes.theme";
const CHANGE_EVENT = "joutes:theme";

export function readThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

/** Pose l'attribut sur la racine ; à appeler avant le premier rendu. */
export function applyTheme(preference: ThemePreference = readThemePreference()): void {
  const root = document.documentElement;
  if (preference === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", preference);
  void syncNativeTheme(preference);
}

/**
 * Accorde la fenêtre native (icônes de la barre d'état, contrôles du système)
 * au thème choisi. Sans effet hors de Tauri, ou là où la plateforme ne sait
 * pas le faire : le WebView reste juste, seule la barre système peut garder
 * les couleurs du téléphone.
 */
async function syncNativeTheme(preference: ThemePreference): Promise<void> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().setTheme(preference === "system" ? null : preference);
  } catch {
    /* plateforme sans thème de fenêtre */
  }
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    if (preference === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    /* stockage indisponible : le choix vaut pour la session */
  }
  applyTheme(preference);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useThemePreference(): [ThemePreference, (preference: ThemePreference) => void] {
  const [preference, setPreference] = useState<ThemePreference>(readThemePreference);
  useEffect(() => {
    const onChange = () => setPreference(readThemePreference());
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);
  return [preference, setThemePreference];
}
