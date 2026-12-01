import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Code2, Heading2, Italic, List } from "lucide-react";
import type { ReactNode } from "react";

function ToolbarButton({ editor, label, active, onClick, children }: {
  editor: Editor; label: string; active: boolean; onClick: () => void; children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      disabled={!editor.isEditable}
      className={`grid size-8 place-items-center rounded-[8px] transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)] ${
        active
          ? "bg-[var(--primary-faint)] text-[var(--primary)]"
          : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]"
      }`}
    >
      {children}
    </button>
  );
}

export default function TiptapEditor({ initialContent = "", label = "Note editor", onChange }: {
  initialContent?: string; label?: string; onChange?: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editorProps: { attributes: { class: "tiptap-editor", "aria-label": label } },
    onUpdate: ({ editor: e }) => onChange?.(e.getHTML()),
  });

  if (!editor) return null;

  return (
    <div className="grid gap-3">
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="flex w-fit items-center gap-0.5 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]"
      >
        <ToolbarButton editor={editor} label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          <Code2 size={16} aria-hidden />
        </ToolbarButton>
      </div>
      <EditorContent
        editor={editor}
        className="prose-note min-h-[260px] text-[15px] leading-relaxed text-[var(--ink)] [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--line-strong)] [&_blockquote]:pl-4 [&_blockquote]:text-[var(--ink-soft)] [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-bold [&_p]:my-2.5 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_pre]:my-3 [&_pre]:rounded-[10px] [&_pre]:bg-[var(--surface-strong)] [&_pre]:p-3 [&_pre]:text-[13px] focus-visible:outline-none"
      />
    </div>
  );
}
