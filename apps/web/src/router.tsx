import { lazy, useEffect } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import type { UserRole } from "@vidya/contracts";
import { Shell } from "./app/Shell";
import { services } from "./lib/services";
import { SurfacePage } from "./features/SurfacePage";
import { SignInPage } from "./features/auth/SignInPage";
import { HomeDashboard } from "./features/home/HomeDashboard";
import { LearnHub } from "./features/learn/LearnHub";
import { CardsPage } from "./features/learn/CardsPage";
import { toPracticeQuestions } from "./features/practice/content";
import { ensureClass6 } from "./features/content/class6";
import { NotFound, RouteError } from "./features/system/NotFound";

// Heavy routes load on demand (D19) so the initial bundle stays small; <Suspense> lives in the Shell.
const lazyNamed = <M extends Record<string, unknown>, K extends keyof M>(load: () => Promise<M>, name: K) =>
  lazy(async () => ({ default: (await load())[name] as React.ComponentType }));
const NotesPage = lazyNamed(() => import("./features/student/StudentPages"), "NotesPage");
const TopicPage = lazyNamed(() => import("./features/learn/TopicPage"), "TopicPage");
const PracticePage = lazyNamed(() => import("./features/practice/PracticePage"), "PracticePage");
const PracticeComplete = lazyNamed(() => import("./features/practice/PracticePage"), "PracticeComplete");
const GraphPage = lazyNamed(() => import("./features/student/GraphPage"), "GraphPage");
const FlashcardReview = lazyNamed(() => import("./features/flashcards/FlashcardReview"), "FlashcardReview");
const FolderPage = lazyNamed(() => import("./features/notebook/FolderPage"), "FolderPage");
const HandwrittenPage = lazyNamed(() => import("./features/notebook/HandwrittenPage"), "HandwrittenPage");
const NotebookIndex = lazyNamed(() => import("./features/notebook/NotebookIndex"), "NotebookIndex");
const NotebookPage = lazyNamed(() => import("./features/notebook/NotebookPage"), "NotebookPage");
const MaterialPage = lazyNamed(() => import("./features/materials/MaterialPage"), "MaterialPage");
const LeaguePage = lazy(() => import("./features/league/LeaguePage"));
const CalendarPage = lazyNamed(() => import("./features/calendar/CalendarPage"), "CalendarPage");
const OnboardingPage = lazyNamed(() => import("./features/role/RolePages"), "OnboardingPage");
const ParentGoalPage = lazyNamed(() => import("./features/role/RolePages"), "ParentGoalPage");
const TeacherDashboard = lazyNamed(() => import("./features/role/RolePages"), "TeacherDashboard");
const AuthorEditorPage = lazyNamed(() => import("./features/role/RolePages"), "AuthorEditorPage");

/** `/app/tutor` is gone: one Ask surface (D5). Land on Learn and open the Ask drawer. */
function OpenAsk() {
  useEffect(() => {
    const id = window.setTimeout(() => window.dispatchEvent(new Event("vidya:open-ai")), 0);
    return () => window.clearTimeout(id);
  }, []);
  return <Navigate to="/app/learn" replace />;
}

/** Routes that read the Class 6 course outline / sample cards wait for the content chunk instead of flashing empty. */
const withClass6 = async () => { await ensureClass6(); return null; };

const surface = (id: string, role: UserRole) => async () =>
  services.repository.getSurface(id, role);
export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/onboarding" replace /> },
  { path: "/onboarding", element: <OnboardingPage />, errorElement: <RouteError /> },
  { path: "/signin", element: <SignInPage />, errorElement: <RouteError /> },
  {
    element: <Shell />,
    errorElement: <RouteError />,
    children: [
      // Errors thrown by a page render inside the shell, so the nav stays usable.
      {
        errorElement: <RouteError />,
        children: [
      {
        path: "/app/home",
        element: <HomeDashboard />,
        loader: () => services.repository.getDashboard(),
      },
      // Learn is the hub: Materials, Practice and Flashcards are reached through
      // it rather than from the nav (design/IA_RESTRUCTURE.md). The old routes
      // stay resolvable so nothing that links to them breaks.
      { path: "/app/learn", element: <LearnHub /> },
      { path: "/app/cards", element: <CardsPage />, loader: withClass6 },
      { path: "/app/syllabus", element: <Navigate to="/app/learn" replace /> },
      {
        path: "/app/topic/:skillId",
        element: <TopicPage />,
        // The fixture repository falls back to a default topic for unknown ids; a bad link must say so instead.
        loader: async ({ params }) => {
          const id = params.skillId ?? "";
          const curriculum = await services.repository.getCurriculum();
          const known = curriculum.some((g) => g.chapters.some((c) => c.topics.some((t) => t.skill.id === id)));
          if (!known) throw new Response("Topic not found", { status: 404 });
          return services.repository.getTopic(id);
        },
      },
      { path: "/app/notebook", element: <NotebookIndex />, loader: withClass6 },
      { path: "/app/notebook/folder/:folderId", element: <FolderPage />, loader: withClass6 },
      { path: "/app/notebook/new/handwritten", element: <HandwrittenPage /> },
      { path: "/app/notebook/:docId", element: <NotebookPage />, loader: withClass6 },
      { path: "/app/materials/:materialId", element: <MaterialPage /> },
      {
        path: "/app/notes/:noteId?",
        element: <NotesPage />,
        loader: ({ params }) =>
          services.repository.getNote(params.noteId ?? "note-lines"),
      },
      {
        path: "/app/practice",
        element: <PracticePage />,
        loader: async () => toPracticeQuestions(await services.repository.getPracticeQuestions()),
      },
      { path: "/app/practice/complete", element: <PracticeComplete /> },
      {
        path: "/app/assessment",
        element: <SurfacePage />,
        loader: surface("assessment", "student"),
      },
      {
        path: "/app/assessment/review",
        element: <SurfacePage />,
        loader: surface("assessment-review", "student"),
      },
      {
        path: "/app/diagnostic",
        element: <SurfacePage />,
        loader: surface("diagnostic", "student"),
      },
      { path: "/app/flashcards", element: <FlashcardReview />, loader: withClass6 },
      { path: "/app/tutor", element: <OpenAsk /> },
      { path: "/app/graph", element: <GraphPage /> },
      { path: "/app/league", element: <LeaguePage /> },
      {
        path: "/app/progress",
        element: <SurfacePage />,
        loader: surface("progress", "student"),
      },
      // Teachers/booking is dormant (D14): page code stays in the repo, routes redirect.
      { path: "/app/teachers", element: <Navigate to="/app/learn" replace /> },
      { path: "/app/teachers/:teacherId/book", element: <Navigate to="/app/learn" replace /> },
      {
        path: "/app/settings",
        element: <SurfacePage />,
        loader: surface("settings", "student"),
      },
      {
        path: "/app/calendar",
        element: <CalendarPage />,
        loader: () => services.repository.getCalendarEvents(),
      },
      {
        path: "/app/upgrade",
        element: <SurfacePage />,
        loader: surface("upgrade", "student"),
      },
      {
        path: "/parent/overview",
        element: <SurfacePage />,
        loader: surface("parent-overview", "parent"),
      },
      { path: "/parent/goals", element: <ParentGoalPage /> },
      { path: "/parent/bookings", element: <Navigate to="/parent/overview" replace /> },
      {
        path: "/parent/plan",
        element: <SurfacePage />,
        loader: surface("upgrade", "parent"),
      },
      {
        path: "/teacher/dashboard",
        element: <TeacherDashboard />,
        loader: surface("teacher-assignments", "teacher"),
      },
      {
        path: "/teacher/classes",
        element: <SurfacePage />,
        loader: surface("teacher-classes", "teacher"),
      },
      {
        path: "/teacher/assignments",
        element: <SurfacePage />,
        loader: surface("teacher-assignments", "teacher"),
      },
      {
        path: "/teacher/availability",
        element: <SurfacePage />,
        loader: surface("teacher-availability", "teacher"),
      },
      {
        path: "/teacher/reports",
        element: <SurfacePage />,
        loader: surface("progress", "teacher"),
      },
      {
        path: "/author/library",
        element: <SurfacePage />,
        loader: surface("author-library", "author"),
      },
      { path: "/author/editor", element: <AuthorEditorPage /> },
      {
        path: "/author/questions",
        element: <SurfacePage />,
        loader: surface("author-questions", "author"),
      },
      {
        path: "/author/review",
        element: <SurfacePage />,
        loader: surface("author-review", "author"),
      },
      {
        path: "/author/ingest",
        element: <SurfacePage />,
        loader: surface("author-ingest", "author"),
      },
      { path: "/app", element: <Navigate to="/app/home" replace /> },
      { path: "/parent", element: <Navigate to="/parent/overview" replace /> },
      { path: "/teacher", element: <Navigate to="/teacher/dashboard" replace /> },
      { path: "/author", element: <Navigate to="/author/library" replace /> },
      // Unknown URLs say so (instead of silently landing on Home).
      { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

// Motion #1: every in-app navigation runs inside a native View Transition when the browser has them
// (the CSS fallback in styles.css fades the page in otherwise). Reduced motion keeps only a fade.
if (typeof document !== "undefined" && "startViewTransition" in document) {
  document.documentElement.setAttribute("data-vt", "");
  const navigate = router.navigate.bind(router) as (to: unknown, opts?: Record<string, unknown>) => Promise<void>;
  (router as unknown as { navigate: typeof navigate }).navigate = (to, opts) =>
    typeof to === "number" ? navigate(to, opts) : navigate(to, { unstable_viewTransition: true, ...opts });
}
