import { createBrowserRouter, Navigate } from "react-router-dom";
import type { UserRole } from "@vidya/contracts";
import { Shell } from "./app/Shell";
import { services } from "./lib/services";
import { SurfacePage } from "./features/SurfacePage";
import { GraphPage } from "./features/student/GraphPage";
import { SignInPage } from "./features/auth/SignInPage";
import { FlashcardReview } from "./features/flashcards/FlashcardReview";
import { FolderPage } from "./features/notebook/FolderPage";
import { HandwrittenPage } from "./features/notebook/HandwrittenPage";
import { NotebookIndex } from "./features/notebook/NotebookIndex";
import { NotebookPage } from "./features/notebook/NotebookPage";
import { MaterialPage } from "./features/materials/MaterialPage";
import { HomeDashboard } from "./features/home/HomeDashboard";
import { LearnHub } from "./features/learn/LearnHub";
import {
  HomePage,
  NotesPage,
  SyllabusPage,
  TopicPage,
  TutorPage,
} from "./features/student/StudentPages";
import {
  PracticeComplete,
  PracticePage,
} from "./features/practice/PracticePage";
import { NotFound, RouteError } from "./features/system/NotFound";
import { CalendarPage } from "./features/calendar/CalendarPage";
import {
  AuthorEditorPage,
  OnboardingPage,
  ParentGoalPage,
  TeacherDashboard,
} from "./features/role/RolePages";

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
      {
        path: "/app/syllabus",
        element: <SyllabusPage />,
        loader: () => services.repository.getCurriculum(),
      },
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
      { path: "/app/notebook", element: <NotebookIndex /> },
      { path: "/app/notebook/folder/:folderId", element: <FolderPage /> },
      { path: "/app/notebook/new/handwritten", element: <HandwrittenPage /> },
      { path: "/app/notebook/:docId", element: <NotebookPage /> },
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
        loader: () => services.repository.getPracticeQuestions(),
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
      { path: "/app/flashcards", element: <FlashcardReview /> },
      { path: "/app/tutor", element: <TutorPage /> },
      { path: "/app/graph", element: <GraphPage /> },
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
