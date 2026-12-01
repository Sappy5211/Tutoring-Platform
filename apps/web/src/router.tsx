import { createBrowserRouter, createMemoryRouter, Navigate } from "react-router-dom";
import type { UserRole } from "@vidya/contracts";
import { Shell } from "./app/Shell";
import { services } from "./lib/services";
import { SurfacePage } from "./features/SurfacePage";
import { SignInPage } from "./features/auth/SignInPage";
import { FlashcardReview } from "./features/flashcards/FlashcardReview";
import { NotebookIndex } from "./features/notebook/NotebookIndex";
import { NotebookPage } from "./features/notebook/NotebookPage";
import { MaterialPage } from "./features/materials/MaterialPage";
import { HomeDashboard } from "./features/home/HomeDashboard";
import { LearnHub } from "./features/learn/LearnHub";
import { CalendarPage } from "./features/calendar/CalendarPage";
import { OnboardingPage, ParentGoalPage } from "./features/role/RolePages";

const surface = (id: string, role: UserRole) => async () =>
  services.repository.getSurface(id, role);

// Focus-app pivot (planning/PIVOT_FOCUS_APP.md): notes, flashcards, the AI coach bubble, calendar,
// and a parent area. Practice, graph, teacher booking and the teacher/author consoles were cut
// (recoverable from the `pre-pivot-vidya-tutoring` git tag).
const routes = [
  { path: "/", element: <Navigate to="/onboarding" replace /> },
  { path: "/onboarding", element: <OnboardingPage /> },
  { path: "/signin", element: <SignInPage /> },
  {
    element: <Shell />,
    children: [
      {
        path: "/app/home",
        element: <HomeDashboard />,
        loader: () => services.repository.getDashboard(),
      },
      { path: "/app/learn", element: <LearnHub /> },
      { path: "/app/notebook", element: <NotebookIndex /> },
      { path: "/app/notebook/:docId", element: <NotebookPage /> },
      { path: "/app/materials/:materialId", element: <MaterialPage /> },
      { path: "/app/flashcards", element: <FlashcardReview /> },
      {
        path: "/app/calendar",
        element: <CalendarPage />,
        loader: () => services.repository.getCalendarEvents(),
      },
      {
        path: "/app/settings",
        element: <SurfacePage />,
        loader: surface("settings", "student"),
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
      {
        path: "/parent/plan",
        element: <SurfacePage />,
        loader: surface("upgrade", "parent"),
      },
    ],
  },
  { path: "*", element: <Navigate to="/app/home" replace /> },
];

// A hosted preview (no server-side route fallback) builds with VITE_MEMORY_ROUTER=1.
export const router = import.meta.env.VITE_MEMORY_ROUTER
  ? createMemoryRouter(routes, { initialEntries: ["/app/home"] })
  : createBrowserRouter(routes);
