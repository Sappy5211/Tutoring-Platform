import { useAppStore } from "../lib/store";

/** Theme preference. Settings (SurfacePage) and the header toggle both write `vidya:theme-mode`
 *  ("system" | "light" | "dark"); "system" follows `prefers-color-scheme` live. D17: stored on this device. */
export type ThemeMode = "system" | "light" | "dark";
export const THEME_MODE_KEY = "vidya:theme-mode";
const LEGACY_KEY = "vidya:theme";

function read(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

export function readThemeMode(): ThemeMode {
  const stored = read(THEME_MODE_KEY) ?? read(LEGACY_KEY);
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

export function writeThemeMode(mode: ThemeMode) {
  try { window.localStorage.setItem(THEME_MODE_KEY, mode); } catch { /* storage blocked: applies this session only */ }
}

export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveTheme(mode: ThemeMode): "light" | "dark" {
  return mode === "system" ? (systemPrefersDark() ? "dark" : "light") : mode;
}

/** Runs once at import, before the first render, so a returning dark-mode student never sees a light flash. */
export function applyInitialTheme() {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(readThemeMode());
  document.documentElement.dataset.theme = resolved;
  useAppStore.setState({ theme: resolved });
}
