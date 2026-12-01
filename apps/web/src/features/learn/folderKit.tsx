import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { LayoutGrid, List } from "lucide-react";
import type { ArtRecipe } from "../../components/GlassFolder";

export type ViewMode = "folders" | "list";

/** Persisted Folders | List choice (device-local, D17). */
export function useViewMode(key: string): [ViewMode, (mode: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(() => {
    try {
      return window.localStorage.getItem(key) === "list" ? "list" : "folders";
    } catch {
      return "folders";
    }
  });
  const choose = (next: ViewMode) => {
    setMode(next);
    try {
      window.localStorage.setItem(key, next);
    } catch {
      /* private mode: the choice just will not persist */
    }
  };
  return [mode, choose];
}

/** Follows the app theme: `data-theme="dark"` on <html> means smoked glass. */
export function useGlassTone(): "light" | "dark" {
  const read = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  const [tone, setTone] = useState<"light" | "dark">(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setTone(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  return tone;
}

/** Low-end phones and data-saver users get plain frosted backs (no canvas painting). */
export function useLowPower(): boolean {
  return useMemo(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    return (nav.hardwareConcurrency ?? 8) <= 4 || nav.connection?.saveData === true;
  }, []);
}

/** Measured width of an element (callback ref, so it works when the element mounts late). */
export function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!el) return;
    const update = () => setWidth(Math.floor(el.getBoundingClientRect().width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, width] as const;
}

/** On phones the opened folder's files fan out past the folder's own edges, so the grid keeps this much
 *  room on each side (>= the fan spread plus tilt) instead of letting the fan clip at the screen edge. */
const FAN_PAD = 28;
export function fanPad(container: number): number {
  return container > 0 && container < 640 ? FAN_PAD : 0;
}

/** One folder per row on phones (never squeezed, centred with room for the fan); 300 wide in a grid above. */
export function folderWidth(container: number): number {
  if (container <= 0) return 300;
  return container < 640 ? Math.min(container - 2 * FAN_PAD, 328) : 300;
}

/** Resolve a design token to the hex the art canvas needs. Tokens stay the single source of colour. */
function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Calm recipes built from VIDYA's own palette: moss (primary), sand (developing), stone (neutral). */
export function folderRecipes(tone: "light" | "dark"): ArtRecipe[] {
  void tone; // tokens already differ per theme; the argument keys the memo
  const t = token;
  return [
    { style: "streak", colors: [t("--primary-faint"), t("--primary-soft"), t("--primary"), t("--primary-strong"), t("--surface")], scale: 0.7, warp: 1.5, angle: -0.5, gloss: 0.2, veins: 0 },
    { style: "marble", colors: [t("--developing-soft"), t("--developing"), t("--surface-soft"), t("--developing-ink"), t("--surface")], scale: 0.75, warp: 2.2, angle: 0.6, gloss: 0.3, veins: 0.15 },
    { style: "streak", colors: [t("--surface-soft"), t("--line-strong"), t("--muted"), t("--surface-strong"), t("--surface")], scale: 0.7, warp: 1.4, angle: 0.3, gloss: 0.2, veins: 0 },
    { style: "marble", colors: [t("--secure-soft"), t("--secure"), t("--primary-soft"), t("--secure-ink"), t("--surface")], scale: 0.7, warp: 2.4, angle: 2.0, gloss: 0.3, veins: 0.15 },
  ];
}

export function ViewToggle({ mode, onChange }: { mode: ViewMode; onChange: (mode: ViewMode) => void }) {
  const item = (value: ViewMode, label: string, icon: ReactNode) => (
    <button
      type="button"
      onClick={() => onChange(value)}
      aria-pressed={mode === value}
      className={[
        "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[14px] font-semibold transition-colors motion-reduce:transition-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
        mode === value ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_0_0_1px_var(--line)]" : "text-[var(--muted)] hover:text-[var(--ink)]",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <div role="group" aria-label="View" className="inline-flex w-fit gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-1">
      {item("folders", "Folders", <LayoutGrid size={15} aria-hidden />)}
      {item("list", "List", <List size={15} aria-hidden />)}
    </div>
  );
}
