import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// index.html reads the same key before the page appears, to avoid a flash.
const STORAGE_KEY = "quizicular_theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

// Used when storage is unavailable, e.g. blocked in the browser's settings.
let unsavedChoice: Theme | null = null;

/** The theme the user picked, or null if they never picked one. */
function getChoice(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Fall through to the choice kept in memory.
  }
  return unsavedChoice;
}

/** Until the user picks a theme, follow their device. */
function getTheme(): Theme {
  return getChoice() ?? (systemDark.matches ? "dark" : "light");
}

function apply() {
  document.documentElement.dataset.theme = getTheme();
  listeners.forEach((listener) => listener());
}

export function setTheme(theme: Theme) {
  unsavedChoice = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Not saved, but still applies until the page is closed.
  }
  apply();
}

systemDark.addEventListener("change", apply);
// Keep other open tabs in sync.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) apply();
});
apply();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme);
}
