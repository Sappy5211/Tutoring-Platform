import { ArrowLeft, FileText } from "lucide-react";
import { Suspense, lazy } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, EmptyState } from "@vidya/ui";
import { useAppStore } from "../../lib/store";
import { DOCS } from "./data";
import { materialRoute } from "../materials/data";

const Editor = lazy(() => import("../role/TiptapEditor"));

/** A note the user wrote. Course material opens in the materials reader instead. */
export function NotebookPage() {
  const { docId = "" } = useParams();
  const navigate = useNavigate();
  const note = useAppStore((s) => s.personalNotes.find((n) => n.noteId === docId));
  const updateNote = useAppStore((s) => s.updatePersonalNote);
  const material = DOCS.find((d) => d.docId === docId);

  if (!note) {
    return (
      <div className="mx-auto w-full max-w-[760px] pb-16">
        <EmptyState
          icon={<FileText size={26} aria-hidden />}
          title="Note not found"
          body="It may have been deleted, or it belongs to another browser."
          action={
            <Button size="sm" onClick={() => navigate(material ? materialRoute(material.docId) : "/app/notebook")}>
              {material ? "Open material" : "Back to notes"}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[760px] pb-16">
      <Link to="/app/notebook" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
        <ArrowLeft size={14} aria-hidden /> Notes
      </Link>
      <input
        value={note.title}
        onChange={(e) => updateNote(note.noteId, { title: e.target.value })}
        aria-label="Note title"
        placeholder="Untitled note"
        className="mb-4 w-full !border-0 !bg-transparent !p-0 font-display !text-[30px] font-bold leading-tight tracking-tight text-[var(--ink)] !shadow-none outline-none placeholder:text-[var(--faint)]"
      />
      <Suspense fallback={<p className="text-[13px] text-[var(--muted)]">Loading editor…</p>}>
        <Editor
          key={note.noteId}
          initialContent={note.html ?? ""}
          label={`Editing ${note.title || "note"}`}
          onChange={(html) => updateNote(note.noteId, { html })}
        />
      </Suspense>
      <p className="mt-3 text-[12px] text-[var(--faint)]">Saved automatically in this browser.</p>
    </div>
  );
}
