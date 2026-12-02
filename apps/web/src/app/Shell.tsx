import {
  BookOpen, Bot, BrainCircuit, CalendarDays, ChevronDown, CircleUserRound, FilePenLine,
  FileText, GraduationCap, Home, LibraryBig, Menu as MenuIcon, Moon, NotebookPen, PanelLeftClose, PanelLeftOpen,
  Search, Settings, Sparkles, Sun, Target, Trophy, UsersRound, X,
} from "lucide-react";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import type { TopicSummary, UserRole } from "@vidya/contracts";
import { IconButton, Menu, MenuItem, Skeleton } from "@vidya/ui";
import { useAppStore } from "../lib/store";
import { services } from "../lib/services";
import { ensureClass6 } from "../features/content/class6";
import { DOCS } from "../features/notebook/data";
import { materialRoute } from "../features/materials/data";
import { applyInitialTheme, readThemeMode, resolveTheme, writeThemeMode } from "./theme";
const AiCoachDrawer = lazy(() => import("../features/student/AiCoachDrawer").then((m) => ({ default: m.AiCoachDrawer })));
import { recordCheckIn } from "../lib/points";
import { SubjectSwitcher } from "./SubjectSwitcher";
import { FocusTimerButton } from "../features/focus/FocusTimerButton";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

// Read the saved theme (incl. "System") before the first render so there is no light flash.
applyInitialTheme();

// Low-end devices (<= 4 cores) and Save-Data get solid surfaces instead of blurred glass (G4).
if (typeof document !== "undefined") {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || conn?.saveData) document.documentElement.dataset.lite = "";
}

const PREVIEW_ROLES: UserRole[] = ["student", "parent", "teacher", "author"];

const nav: Record<UserRole, Array<{ to: string; label: string; icon: typeof Home }>> = {
  // Cut from ten destinations to five per design/IA_RESTRUCTURE.md: Materials, Practice and
  // Flashcards now live inside the Learn hub; Ask VIDYA is the floating bubble only; Settings
  // moved into the account menu in the top bar.
  student: [
    { to: "/app/home", label: "Home", icon: Home },
    { to: "/app/learn", label: "Learn", icon: LibraryBig },
    { to: "/app/progress", label: "Progress", icon: BrainCircuit },
    { to: "/app/calendar", label: "Schedule", icon: CalendarDays },
  ],
  parent: [{ to: "/parent/overview", label: "Overview", icon: Home }, { to: "/parent/goals", label: "Exam goals", icon: CalendarDays }, { to: "/parent/plan", label: "Plan", icon: Sparkles }],
  teacher: [{ to: "/teacher/dashboard", label: "Dashboard", icon: Home }, { to: "/teacher/classes", label: "Classes", icon: UsersRound }, { to: "/teacher/assignments", label: "Assignments", icon: FilePenLine }, { to: "/teacher/availability", label: "Calls & availability", icon: CalendarDays }, { to: "/teacher/reports", label: "Reports", icon: BrainCircuit }],
  author: [{ to: "/author/library", label: "Library", icon: LibraryBig }, { to: "/author/editor", label: "Editor", icon: FilePenLine }, { to: "/author/questions", label: "Questions", icon: GraduationCap }, { to: "/author/review", label: "Review queue", icon: Sparkles }, { to: "/author/ingest", label: "Upload & ingest", icon: BookOpen }],
  admin: [{ to: "/author/library", label: "Platform", icon: Home }]
};

/** Quiet placeholder while a lazy route chunk loads (no spinner, no layout jump). */
function RouteFallback() {
  return <div className="mx-auto grid max-w-[900px] gap-4" role="status" aria-label="Loading"><Skeleton className="h-9 w-52" /><Skeleton className="h-40 w-full rounded-[16px]" /></div>;
}

const startFor: Record<UserRole, string> = { student: "/app/home", parent: "/parent/overview", teacher: "/teacher/dashboard", author: "/author/library", admin: "/author/library" };

// Materials, Practice, Flashcards and Settings are no longer nav destinations for students —
// they live inside Learn or the account menu. The command palette is now the fast path to them,
// so list them here for search even though they are absent from `nav.student`.
const STUDENT_QUICK_PAGES: Array<{ to: string; label: string; icon: typeof Home }> = [
  { to: "/app/notebook", label: "Materials", icon: NotebookPen },
  { to: "/app/practice", label: "Practice", icon: Sparkles },
  { to: "/app/cards", label: "Cards", icon: BookOpen },
  { to: "/app/league", label: "League", icon: Trophy },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

// Routes that hide header, sidebar, bottom nav and the Ask FAB (focus-mode contract with the practice page).
const FOCUS_PREFIXES = ["/app/practice", "/app/flashcards", "/app/assessment", "/app/diagnostic"];

// Reading routes start with the sidebar as a 64px icon rail so the note gets the room (G1).
// An explicit toggle is remembered and always wins over this default.
const READING_PREFIXES = ["/app/notebook", "/app/materials/", "/app/topic/"];
const SIDEBAR_KEY = "vidya:sidebar";
const isReadingRoute = (path: string) => READING_PREFIXES.some((p) => path.startsWith(p));
function readSidebarPref(): boolean | null {
  try { const v = localStorage.getItem(SIDEBAR_KEY); return v === "collapsed" ? true : v === "expanded" ? false : null; } catch { return null; }
}

type TopicEntry = { skill: TopicSummary["skill"]; grade: number; chapter: string };

/** Every word in the query must start a word in (or sit inside) the text. "fract" finds "Fractions". */
function matches(text: string, q: string) {
  if (!q) return true;
  const hay = text.toLowerCase();
  return q.split(/\s+/).every((token) => hay.includes(token));
}

type PaletteItem = { id: string; label: string; hint: string; icon: typeof Home; onSelect: () => void; index: number };
type PaletteGroup = { title: string; items: PaletteItem[] };

export function Shell() {
  const { theme, setTheme, role, setRole, gradeLevel } = useAppStore();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrefill, setAiPrefill] = useState("");
  const location = useLocation(); const navigate = useNavigate();
  // Read before first paint (lazy initialiser) so nothing jumps on load. null = no explicit choice yet.
  const [sidebarPref, setSidebarPref] = useState<boolean | null>(readSidebarPref);
  const sidebarCollapsed = sidebarPref ?? isReadingRoute(location.pathname);
  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarPref(next);
    try { localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "expanded"); } catch { /* per-viewer convenience only */ }
  };
  const toggleSidebarRef = useRef(toggleSidebar); toggleSidebarRef.current = toggleSidebar;
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    // "System" mode follows the OS live; an explicit Light/Dark choice is left alone.
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => { if (readThemeMode() === "system") setTheme(resolveTheme("system")); };
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [setTheme]);
  /** Header/palette toggle: an explicit choice, stored on this device. */
  const toggleTheme = () => { const next = theme === "light" ? "dark" : "light"; writeThemeMode(next); setTheme(next); };
  useEffect(() => { const routeRole: UserRole = location.pathname.startsWith("/parent/") ? "parent" : location.pathname.startsWith("/teacher/") ? "teacher" : location.pathname.startsWith("/author/") ? "author" : "student"; if (routeRole !== role) setRole(routeRole); }, [location.pathname, role, setRole]);
  // Daily check-in points (D23): once per day, when a student opens any /app page. Idempotent.
  const inStudentApp = location.pathname.startsWith("/app/");
  useEffect(() => { if (inStudentApp) recordCheckIn(); }, [inStudentApp]);
  // Class 6 content is its own chunk: fetch it once the first screen has painted so counts and search fill in.
  useEffect(() => {
    if (!inStudentApp) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => void ensureClass6()) : window.setTimeout(() => void ensureClass6(), 400);
    return () => { if (!w.requestIdleCallback) window.clearTimeout(id); };
  }, [inStudentApp]);
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [location.pathname]);
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((value) => {
          if (!value) lastFocusedRef.current = document.activeElement as HTMLElement;
          return !value;
        });
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  useEffect(() => {
    const openCoach = (event: Event) => {
      setAiPrefill((event as CustomEvent<{ prompt?: string } | undefined>).detail?.prompt ?? "");
      setAiOpen(true);
    };
    const openSearch = () => { lastFocusedRef.current = document.activeElement as HTMLElement; setPalette(true); };
    window.addEventListener("vidya:open-ai", openCoach);
    window.addEventListener("vidya:open-search", openSearch);
    return () => { window.removeEventListener("vidya:open-ai", openCoach); window.removeEventListener("vidya:open-search", openSearch); };
  }, []);
  useEffect(() => { const alt = (event: KeyboardEvent) => { if (event.altKey && event.key.toLowerCase() === "s") { event.preventDefault(); toggleSidebarRef.current(); } }; window.addEventListener("keydown", alt); return () => window.removeEventListener("keydown", alt); }, []);
  useEffect(() => { if (palette) { setQuery(""); setActiveIndex(0); } }, [palette]);

  const chooseRole = (next: UserRole) => { setRole(next); navigate(startFor[next]); };

  // Mobile bottom bar: the same destinations as the sidebar (student: Home, Learn, Progress, Schedule).
  const bottomNavItems = role === "student"
    ? [nav.student[0]!, nav.student[1]!, nav.student[2]!, nav.student[3]!]
    : nav[role].slice(0, 5);

  const openPalette = () => { lastFocusedRef.current = document.activeElement as HTMLElement; setPalette(true); };
  const closePalette = () => { setPalette(false); lastFocusedRef.current?.focus?.(); };

  // Topics for search: every grade in the curriculum, loaded the first time the palette opens.
  const [topics, setTopics] = useState<TopicEntry[]>([]);
  useEffect(() => {
    if (!palette || topics.length > 0) return;
    let cancelled = false;
    void services.repository.getCurriculum().then((curriculum) => {
      if (cancelled) return;
      setTopics(curriculum.flatMap((g) => g.chapters.flatMap((c) => c.topics.map((t) => ({ skill: t.skill, grade: g.grade, chapter: c.title })))));
    }).catch(() => { /* search still works for pages and notes */ });
    return () => { cancelled = true; };
  }, [palette, topics.length]);
  const personalNotes = useAppStore((s) => s.personalNotes);

  const paletteGroups = useMemo<PaletteGroup[]>(() => {
    const q = query.trim().toLowerCase();
    const pages = [...nav[role], ...(role === "student" ? STUDENT_QUICK_PAGES : [])]
      .filter((item) => matches(item.label, q))
      .map((item) => ({ id: `page:${item.to}`, label: item.label, hint: "Go to page", icon: item.icon, onSelect: () => navigate(item.to) }));
    const topicItems = role !== "student" || !q ? [] : topics
      .filter((t) => matches(`${t.skill.title} ${t.chapter}`, q))
      .slice(0, 6)
      .map((t) => ({ id: `topic:${t.skill.id}`, label: t.skill.title, hint: `Class ${t.grade} · ${t.chapter}`, icon: Target, onSelect: () => navigate(`/app/topic/${t.skill.id}`) }));
    const noteItems = role !== "student" || !q ? [] : [
      ...personalNotes.map((n) => ({ id: `note:${n.noteId}`, label: n.title || "Untitled", hint: "My note", to: `/app/notebook/${n.noteId}` })),
      ...DOCS.map((d) => ({ id: `note:${d.docId}`, label: d.title, hint: d.path[d.path.length - 1] ?? "Notes", to: materialRoute(d.docId) })),
    ].filter((n) => matches(n.label, q)).slice(0, 5)
      .map((n) => ({ id: n.id, label: n.label, hint: n.hint, icon: FileText, onSelect: () => navigate(n.to) }));
    const actions = [
      {
        id: "action:theme", label: theme === "light" ? "Switch to dark theme" : "Switch to light theme",
        hint: "Toggle", icon: theme === "light" ? Moon : Sun,
        onSelect: toggleTheme,
      },
      ...(role === "student" ? [
        { id: "action:ask-vidya", label: "Ask VIDYA", hint: "Open AI coach", icon: Bot, onSelect: () => { setAiPrefill(""); setAiOpen(true); } },
        { id: "action:practice", label: "Start practice", hint: "Questions", icon: Sparkles, onSelect: () => navigate("/app/practice") },
        { id: "action:cards", label: "Review due cards", hint: "Flashcards", icon: BookOpen, onSelect: () => navigate("/app/flashcards") },
      ] : []),
    ].filter((item) => matches(item.label, q));

    let cursor = 0;
    const withIndex = (items: Omit<PaletteItem, "index">[]): PaletteItem[] => items.map((item) => ({ ...item, index: cursor++ }));
    return [
      { title: "Topics", items: withIndex(topicItems) },
      { title: "Notes", items: withIndex(noteItems) },
      { title: "Pages", items: withIndex(pages) },
      { title: "Quick actions", items: withIndex(actions) },
    ].filter((group) => group.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, role, theme, navigate, topics, personalNotes]);

  const flatPaletteItems = useMemo(() => paletteGroups.flatMap((group) => group.items), [paletteGroups]);
  const activeIndexSafe = flatPaletteItems.length === 0 ? -1 : Math.min(activeIndex, flatPaletteItems.length - 1);
  const activeItem = activeIndexSafe >= 0 ? flatPaletteItems[activeIndexSafe] : undefined;

  useEffect(() => {
    if (!palette || !activeItem) return;
    document.getElementById(`palette-option-${activeItem.id}`)?.scrollIntoView({ block: "nearest" });
  }, [palette, activeItem]);

  const runPaletteItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    item.onSelect();
    closePalette();
  };

  const handlePaletteKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") { closePalette(); return; }
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((i) => Math.min(i + 1, flatPaletteItems.length - 1)); return; }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); return; }
    if (event.key === "Enter") { event.preventDefault(); runPaletteItem(activeItem); }
  };

  // Study-session routes get a chrome-free shell (SYNTHESIS D6): the page draws its own session bar.
  const isFocus = FOCUS_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));

  return <div className={cx("app-shell", sidebarCollapsed && "is-sidebar-collapsed", isFocus && "is-focus")}>
    <a
      className="fixed z-[1000] -translate-y-24 rounded-[10px] bg-[var(--ink)] px-4 py-2.5 text-[13px] font-semibold text-[var(--bg)] transition-transform focus:left-4 focus:top-4 focus:translate-y-0 motion-reduce:transition-none"
      href="#main-content"
    >
      Skip to content
    </a>

    <header className="topbar">
      <IconButton
        className="md:hidden"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        label={open ? "Close navigation" : "Open navigation"}
      >
        {open ? <X size={20} /> : <MenuIcon size={20} />}
      </IconButton>

      <span className="sidebar-toggle-wrap hidden md:inline-flex">
        <IconButton
          className="sidebar-toggle"
          onClick={toggleSidebar}
          aria-expanded={!sidebarCollapsed}
          label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </IconButton>
        <span className="sidebar-tip" role="tooltip">{sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} · <kbd>⌥</kbd><kbd>S</kbd></span>
      </span>

      <NavLink to={startFor[role]} className="topbar__brand flex shrink-0 items-center gap-2" aria-label="VIDYA home">
        <span aria-hidden className="grid size-7 place-items-center rounded-[10px] bg-[var(--ink)] font-display text-[13px] font-extrabold text-[var(--bg)]">V</span>
        <span className="font-display text-[18px] font-bold tracking-tight text-[var(--ink)]">VIDYA</span>
      </NavLink>

      {role === "student" && <SubjectSwitcher />}

      <div className="flex flex-1 justify-center px-1 max-md:hidden">
        <button
          type="button"
          onClick={openPalette}
          className="hidden h-9 w-full max-w-[420px] cursor-pointer items-center gap-2.5 rounded-[10px] border border-[var(--line)] bg-[var(--surface-soft)] px-3 text-left text-[13px] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)] md:flex motion-reduce:transition-none"
        >
          <Search size={16} aria-hidden />
          <span className="flex-1 truncate">Search anything</span>
          <kbd className="rounded-[6px] border border-[var(--line-strong)] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--muted)]">⌘K</kbd>
        </button>
      </div>

      <div className="topbar__actions flex shrink-0 items-center gap-1.5 max-md:ml-auto">
        {role === "student" && <FocusTimerButton />}
        <IconButton className="md:hidden" label="Search topics, notes and pages" onClick={openPalette}>
          <Search size={19} />
        </IconButton>
        <IconButton
          className="max-md:hidden"
          label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          onClick={toggleTheme}
        >
          {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
        </IconButton>
        {/* Account/persona menu: also where Settings lives now that it is out of the student
            nav (design/IA_RESTRUCTURE.md). */}
        <div className="hidden sm:block">
          <Menu
            align="end"
            label="Account menu"
            trigger={() => (
              <span className="flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] pl-2.5 pr-2.5 hover:border-[var(--line-strong)]">
                <CircleUserRound size={16} aria-hidden className="text-[var(--muted)]" />
                <span className="text-[13px] font-semibold text-[var(--ink)]">{role[0]!.toUpperCase()}{role.slice(1)}</span>
                <ChevronDown size={13} aria-hidden className="text-[var(--muted)]" />
              </span>
            )}
          >
            {role === "student" && (
              <>
                <MenuItem onClick={() => navigate("/app/settings")}>
                  <Settings size={15} aria-hidden /> Settings
                </MenuItem>
                <div role="separator" className="my-1 h-px bg-[var(--line)]" />
              </>
            )}
            <p className="px-2.5 pb-1 pt-1 text-[12px] font-semibold tracking-wide text-[var(--muted)]">Preview as</p>
            {PREVIEW_ROLES.map((r) => (
              <MenuItem key={r} onClick={() => chooseRole(r)} aria-current={r === role ? "true" : undefined}>
                <CircleUserRound size={15} aria-hidden />
                {r[0]!.toUpperCase()}{r.slice(1)}{r === role ? " · Current" : ""}
              </MenuItem>
            ))}
          </Menu>
        </div>
      </div>
    </header>

    <aside
      className={cx("sidebar", open && "is-open")}
      aria-label="Primary navigation"
    >
      <div className="mb-3 flex items-center gap-2.5 border-b border-[var(--line)] px-2 pb-4 pt-1">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[var(--surface-soft)] text-[13px] font-bold text-[var(--ink)]">
          {role === "student" ? "AS" : role === "parent" ? "PS" : role === "teacher" ? "MI" : "AU"}
        </span>
        <div className="grid min-w-0 gap-0.5">
          <strong className="truncate text-[13px] font-semibold text-[var(--ink)]">
            {role === "student" ? "Aarav Sharma" : role === "parent" ? "Priya Sharma" : role === "teacher" ? "Meera Iyer" : "Content team"}
          </strong>
          <span className="truncate text-[12px] text-[var(--muted)]">
            {role === "student" ? `CBSE · Class ${gradeLevel}` : `${role[0]!.toUpperCase()}${role.slice(1)} workspace`}
          </span>
        </div>
      </div>
      <nav>
        {nav[role].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={sidebarCollapsed ? label : undefined}
            aria-label={sidebarCollapsed ? label : undefined}
            className={({ isActive }) => isActive ? "active" : ""}
          >
            <Icon size={19} aria-hidden />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {/* Phone only: the header carries just menu/logo/subject/search (D4), so theme and persona live here. */}
      <div className="sidebar__account mt-auto grid gap-1 border-t border-[var(--line)] pt-3 md:hidden">
        <button type="button" className="sidebar__action" onClick={toggleTheme}>
          {theme === "light" ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />}
          <span>Switch to {theme === "light" ? "dark" : "light"} theme</span>
        </button>
        {role === "student" && (
          <button type="button" className="sidebar__action" onClick={() => navigate("/app/settings")}>
            <Settings size={18} aria-hidden /> <span>Settings</span>
          </button>
        )}
        <p className="px-3 pb-0.5 pt-2 text-[12px] font-semibold tracking-wide text-[var(--muted)]">Preview as</p>
        {PREVIEW_ROLES.filter((r) => r !== role).map((r) => (
          <button key={r} type="button" className="sidebar__action" onClick={() => chooseRole(r)}>
            <CircleUserRound size={18} aria-hidden /> <span>{r[0]!.toUpperCase()}{r.slice(1)}</span>
          </button>
        ))}
      </div>
    </aside>

    <main id="main-content" className="main-content" tabIndex={-1}><Suspense fallback={<RouteFallback />}><Outlet /></Suspense></main>

    <nav className="bottom-nav" aria-label="Mobile navigation">
      {bottomNavItems.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to}>
          <Icon size={21} aria-hidden />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>

    {role === "student" && <>
      {!isFocus && location.pathname !== "/app/tutor" && (
        <button type="button" className="ai-fab" onClick={() => { setAiPrefill(""); setAiOpen(true); }} aria-label="Ask VIDYA">
          <Bot size={20} aria-hidden /><span>Ask VIDYA</span>
        </button>
      )}
      {aiOpen && <Suspense fallback={null}><AiCoachDrawer open prefill={aiPrefill} onClose={() => setAiOpen(false)} /></Suspense>}
    </>}

    {palette && (
      <div
        role="presentation"
        className="fixed inset-0 z-[100] flex justify-center bg-[color-mix(in_srgb,var(--ink)_45%,transparent)] px-4 pt-[10vh] backdrop-blur-sm"
        onMouseDown={closePalette}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onMouseDown={(event) => event.stopPropagation()}
          className="glass h-fit w-full max-w-[600px] overflow-hidden rounded-[16px] border border-[var(--line)] shadow-[var(--shadow)]"
        >
          <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-4 py-3">
            <Search size={18} aria-hidden className="text-[var(--muted)]" />
            <input
              autoFocus
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }}
              onKeyDown={handlePaletteKeyDown}
              placeholder="Search topics, notes and pages…"
              role="combobox"
              aria-expanded
              aria-controls="command-palette-listbox"
              aria-activedescendant={activeItem ? `palette-option-${activeItem.id}` : undefined}
              className="flex-1 border-0 bg-transparent text-[16px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
            />
            <kbd className="rounded-[6px] border border-[var(--line-strong)] px-1.5 py-0.5 text-[12px] text-[var(--muted)]">esc</kbd>
          </div>

          <div id="command-palette-listbox" role="listbox" aria-label="Results" className="max-h-[60vh] overflow-y-auto p-2">
            {flatPaletteItems.length === 0 ? (
              <div className="grid justify-items-center gap-2 px-3 py-8 text-center">
                <p className="text-[14px] text-[var(--muted)]">No matches for &ldquo;{query}&rdquo;.</p>
                {role === "student" && (
                  <button
                    type="button"
                    className="min-h-11 cursor-pointer rounded-[10px] border border-[var(--line-strong)] px-3 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                    onClick={() => { const prompt = query.trim(); setPalette(false); setAiPrefill(prompt); setAiOpen(true); }}
                  >
                    Ask VIDYA about &ldquo;{query.trim()}&rdquo;
                  </button>
                )}
              </div>
            ) : (
              paletteGroups.map((group) => (
                <div key={group.title} className="mb-1 last:mb-0">
                  <p className="px-3 pb-1 pt-2 text-[12px] font-semibold tracking-wide text-[var(--muted)]">{group.title}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const selected = item.index === activeIndexSafe;
                    return (
                      <button
                        key={item.id}
                        id={`palette-option-${item.id}`}
                        role="option"
                        aria-selected={selected}
                        type="button"
                        tabIndex={-1}
                        onMouseEnter={() => setActiveIndex(item.index)}
                        onClick={() => runPaletteItem(item)}
                        className={cx(
                          "flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[14px]",
                          selected ? "bg-[var(--surface-soft)] text-[var(--ink)]" : "text-[var(--ink-soft)]",
                        )}
                      >
                        <Icon size={17} aria-hidden className="shrink-0 text-[var(--muted)]" />
                        <span className="flex-1 truncate">{item.label}</span>
                        <span className="shrink-0 text-[12px] text-[var(--muted)]">{item.hint}</span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center gap-4 border-t border-[var(--line)] px-4 py-2 text-[12px] text-[var(--muted)]">
            <span className="flex items-center gap-1"><kbd className="rounded border border-[var(--line)] px-1">↑</kbd><kbd className="rounded border border-[var(--line)] px-1">↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="rounded border border-[var(--line)] px-1">↵</kbd> select</span>
            <span className="flex items-center gap-1"><kbd className="rounded border border-[var(--line)] px-1">esc</kbd> close</span>
          </div>
        </div>
      </div>
    )}
  </div>;
}
