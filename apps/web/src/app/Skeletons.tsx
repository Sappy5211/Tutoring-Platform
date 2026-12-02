import { useLocation } from "react-router-dom";
import { Skeleton } from "@vidya/ui";

/* Suspense fallbacks shaped like the page they stand in for (motion #7). They fade in
   after a short beat so a fast chunk never flashes one, and the real page fades in over them. */
const row = "h-14 w-full rounded-[12px]";

function Lines() {
  return <><Skeleton className="h-9 w-52" /><Skeleton className="h-4 w-80 max-w-full" /></>;
}
function ListShape() {
  return <><Lines /><Skeleton className="h-11 w-64 rounded-[12px]" />{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className={row} />)}</>;
}
function DashboardShape() {
  return <>
    <Skeleton className="h-9 w-60" />
    <Skeleton className="h-44 w-full rounded-[20px]" />
    <div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-28 rounded-[16px]" /><Skeleton className="h-28 rounded-[16px]" /><Skeleton className="h-28 rounded-[16px]" /></div>
    <Skeleton className="h-48 w-full rounded-[16px]" />
  </>;
}
function ReaderShape() {
  return <><Skeleton className="h-9 w-72 max-w-full" /><Skeleton className="h-11 w-full rounded-[12px]" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-40 w-full rounded-[16px]" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/5" /></>;
}
function SessionShape() {
  return <div className="mx-auto grid w-full max-w-[640px] gap-4"><Skeleton className="h-2 w-full rounded-full" /><Skeleton className="h-8 w-3/4" /><Skeleton className="h-36 w-full rounded-[16px]" /><Skeleton className="h-16 w-full rounded-[12px]" /><Skeleton className="h-16 w-full rounded-[12px]" /></div>;
}
function CalendarShape() {
  return <><Lines /><Skeleton className="h-[360px] w-full rounded-[16px]" /></>;
}

function shapeFor(path: string) {
  if (path.startsWith("/app/home")) return <DashboardShape />;
  if (path.startsWith("/app/practice") || path.startsWith("/app/flashcards")) return <SessionShape />;
  if (path.startsWith("/app/topic") || path.startsWith("/app/notes") || /^\/app\/notebook\/[^/]+/.test(path) || path.startsWith("/app/materials") || path.startsWith("/app/graph")) return <ReaderShape />;
  if (path.startsWith("/app/calendar")) return <CalendarShape />;
  return <ListShape />;
}

export function RouteFallback() {
  const { pathname } = useLocation();
  return (
    <div className="m-skel-page mx-auto grid max-w-[900px] gap-4" role="status" aria-label="Loading">
      {shapeFor(pathname)}
    </div>
  );
}
