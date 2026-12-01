import { Eraser, Pen, Redo2, Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Button, IconButton } from "@vidya/ui";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export interface Point { x: number; y: number; pressure: number }
export interface Stroke { points: Point[]; colour: string; width: number; erase: boolean }

// "accent" is gone from the token contract - near-monochrome means every pen
// colour has to be a real token, so this reaches for "developing" (a warm
// amber) instead of an undefined custom property.
const COLOURS = ["ink", "primary", "developing", "danger"] as const;

interface HandwritingCanvasProps {
  /** Strokes to start from. Read once on mount; the page re-keys to switch pages. */
  initialStrokes?: Stroke[];
  /** Called after every committed change (stroke, undo, redo, clear, restore). */
  onChange?: (strokes: Stroke[]) => void;
}

/** Real stylus input, not a placeholder: pointer events carry `pressure` from a
 *  pen and `pointerType` tells us pen from finger. Coalesced events matter on
 *  high-rate styluses - without them fast strokes come out as polygons. */
export function HandwritingCanvas({ initialStrokes = [], onChange }: HandwritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>(initialStrokes);
  const [undone, setUndone] = useState<Stroke[]>([]);
  // Strokes removed by "Clear page", kept so the clear can be undone.
  const [cleared, setCleared] = useState<Stroke[] | null>(null);
  const [colour, setColour] = useState<string>("ink");
  const [erasing, setErasing] = useState(false);
  const drawing = useRef<Stroke | null>(null);
  const onChangeRef = useRef(onChange);
  const notifiedOnce = useRef(false);

  useEffect(() => { onChangeRef.current = onChange; });

  // Tell the parent about committed changes, but not about the initial value.
  useEffect(() => {
    if (!notifiedOnce.current) { notifiedOnce.current = true; return; }
    onChangeRef.current?.(strokes);
  }, [strokes]);

  const cssVar = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() || "#222";

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const all = drawing.current ? [...strokes, drawing.current] : strokes;
    for (const stroke of all) {
      if (stroke.points.length < 2) continue;
      ctx.globalCompositeOperation = stroke.erase ? "destination-out" : "source-over";
      ctx.strokeStyle = stroke.erase ? "#000" : cssVar(stroke.colour);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < stroke.points.length; i += 1) {
        const a = stroke.points[i - 1]!;
        const b = stroke.points[i]!;
        // Width tracks pressure, which is what makes pen strokes look like ink
        // rather than a constant-width marker.
        ctx.lineWidth = stroke.width * (0.35 + b.pressure * 1.3);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }, [strokes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.getContext("2d")?.scale(dpr, dpr);
      redraw();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [redraw]);

  useEffect(redraw, [redraw]);

  /** Takes the rect from the canvas ref, not from `currentTarget`: coalesced
   *  events have a null currentTarget, so reading it there silently loses every
   *  intermediate sample. */
  const pointFrom = (e: { clientX: number; clientY: number; pressure: number; pointerType: string }): Point => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: e.clientX - (rect?.left ?? 0),
      y: e.clientY - (rect?.top ?? 0),
      // A finger or mouse reports pressure 0 or 0.5; only a pen varies it.
      pressure: e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setCleared(null);
    drawing.current = {
      points: [pointFrom(event)],
      colour, width: erasing ? 18 : 3, erase: erasing,
    };
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const native = event.nativeEvent as unknown as {
      getCoalescedEvents?: () => Array<{ clientX: number; clientY: number; pressure: number; pointerType: string }>;
    };
    // getCoalescedEvents returns an EMPTY array for untrusted (dispatched)
    // events and in some browsers generally - so an empty result must fall back
    // to the event itself, or the stroke records no points at all.
    const coalesced = native.getCoalescedEvents?.() ?? [];
    const samples = coalesced.length > 0 ? coalesced : [event];
    for (const sample of samples) drawing.current.points.push(pointFrom(sample));
    redraw();
  };

  const end = () => {
    // Capture the finished stroke in a local BEFORE clearing the ref. The state
    // update runs later, so reading the ref inside it would push null (crash).
    const finished = drawing.current;
    drawing.current = null;
    if (finished && finished.points.length > 1) {
      setStrokes((prev) => [...prev, finished]);
      setUndone([]);
    }
    redraw();
  };

  const undo = () => {
    const last = strokes[strokes.length - 1];
    if (!last) return;
    setStrokes(strokes.slice(0, -1));
    setUndone([...undone, last]);
  };

  const redo = () => {
    const next = undone[undone.length - 1];
    if (!next) return;
    setUndone(undone.slice(0, -1));
    setStrokes([...strokes, next]);
  };

  const clearPage = () => {
    if (!strokes.length) return;
    setCleared(strokes);
    setStrokes([]);
    setUndone([]);
  };

  const restoreCleared = () => {
    if (!cleared) return;
    setStrokes(cleared);
    setCleared(null);
  };

  return (
    <div className="overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)]">
      <div role="toolbar" aria-label="Handwriting tools" className="flex flex-wrap items-center gap-3 border-b border-[var(--line)] px-3 py-2">
        <div className="flex items-center gap-1">
          <Button size="sm" variant={erasing ? "secondary" : "primary"} onClick={() => setErasing(false)} aria-pressed={!erasing}>
            <Pen size={15} aria-hidden /> Pen
          </Button>
          <Button size="sm" variant={erasing ? "primary" : "secondary"} onClick={() => setErasing(true)} aria-pressed={erasing}>
            <Eraser size={15} aria-hidden /> Erase
          </Button>
        </div>

        <span className="flex items-center gap-1.5" role="group" aria-label="Ink colour">
          {COLOURS.map((c) => (
            <button
              key={c}
              onClick={() => { setColour(c); setErasing(false); }}
              aria-label={`${c} ink`}
              aria-pressed={colour === c && !erasing}
              style={{ backgroundColor: `var(--${c})` }}
              className={cx(
                "size-6 shrink-0 rounded-full border-2 transition-[border-color] motion-reduce:transition-none cursor-pointer",
                colour === c && !erasing ? "border-[var(--ink)]" : "border-transparent",
              )}
            />
          ))}
        </span>

        <span className="ml-auto flex items-center gap-0.5">
          <IconButton label="Undo stroke" onClick={undo} disabled={!strokes.length} className="disabled:opacity-40 disabled:pointer-events-none">
            <Undo2 size={16} />
          </IconButton>
          <IconButton label="Redo stroke" onClick={redo} disabled={!undone.length} className="disabled:opacity-40 disabled:pointer-events-none">
            <Redo2 size={16} />
          </IconButton>
          <IconButton
            label="Clear page"
            onClick={clearPage}
            disabled={!strokes.length}
            className="disabled:opacity-40 disabled:pointer-events-none hover:text-[var(--danger)]"
          >
            <Trash2 size={16} />
          </IconButton>
        </span>
      </div>

      {cleared && (
        <div role="status" className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-3 py-2 text-[14px] text-[var(--muted)]">
          <span>Page cleared.</span>
          <Button size="sm" variant="ghost" onClick={restoreCleared}>
            <Undo2 size={15} aria-hidden /> Undo clear
          </Button>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="h-[min(60vh,480px)] w-full touch-none bg-[var(--surface)]"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        // Without this the browser scrolls the page instead of drawing on touch.
        style={{ touchAction: "none" }}
        aria-label="Handwriting area"
      />

      <p className="border-t border-[var(--line)] px-4 py-3 text-[13px] leading-relaxed text-[var(--muted)]">
        Write with a stylus or finger. Pen pressure changes stroke weight.
        Use Add card above to attach a question card to this page.
      </p>
    </div>
  );
}
