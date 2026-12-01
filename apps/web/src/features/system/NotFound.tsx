import { Compass, RotateCcw, Search } from "lucide-react";
import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { Button } from "@vidya/ui";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

/** Not-found content. Used for unknown URLs and for unknown topic ids (the router loader throws a 404). */
export function NotFound({ what = "page" }: { what?: string }) {
  return (
    <div className="mx-auto grid max-w-[460px] justify-items-center gap-4 px-2 py-16 text-center" role="alert">
      <span className="grid size-12 place-items-center rounded-full bg-[var(--surface-soft)] text-[var(--muted)]">
        <Compass size={22} aria-hidden />
      </span>
      <h1 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--ink)]">
        We can&rsquo;t find that {what}
      </h1>
      <p className="text-[14px] leading-relaxed text-[var(--muted)]">
        The link may be old or mistyped. Go back to Learn, or search for what you were after.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link to="/app/learn"><Button>Back to Learn</Button></Link>
        <Button variant="secondary" onClick={() => window.dispatchEvent(new Event("vidya:open-search"))}>
          <Search size={15} aria-hidden /> Search
        </Button>
      </div>
    </div>
  );
}

/** Router `errorElement`: 404 responses show Not Found; anything thrown while rendering shows a calm recover screen. */
export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  // Logged for developers; the student only sees plain words.
  console.error("VIDYA route error", error);
  return (
    <div className="mx-auto grid max-w-[460px] justify-items-center gap-4 px-4 py-16 text-center" role="alert">
      <span className="grid size-12 place-items-center rounded-full bg-[var(--surface-soft)] text-[var(--muted)]">
        <RotateCcw size={22} aria-hidden />
      </span>
      <h1 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--ink)]">
        Something went wrong
      </h1>
      <p className="text-[14px] leading-relaxed text-[var(--muted)]">
        This page hit a problem. What you saved on this device is still here. Reload to try again.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        <a
          href="/app/home"
          className={`inline-flex min-h-11 items-center rounded-[10px] border border-[var(--line-strong)] px-4 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-soft)] ${focusRing}`}
        >
          Go to Home
        </a>
      </div>
    </div>
  );
}
