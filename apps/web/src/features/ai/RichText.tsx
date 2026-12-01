import katex from "katex";
import { Fragment, type ReactNode } from "react";

/** Renders tutor text: `$inline$` and `$$display$$` KaTeX, **bold**, "- " bullets and "1. " lists.
 *  Text is always React nodes (never raw HTML); only KaTeX's own output is injected. An unfinished
 *  `$` while streaming stays plain text until its closing `$` arrives. */
function math(latex: string, display: boolean, key: string) {
  const html = katex.renderToString(latex, { throwOnError: false, displayMode: display });
  return display
    ? <div key={key} className="overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: html }} />
    : <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
}

function inline(text: string, keyBase: string): ReactNode[] {
  return text.split(/(\$[^$\n]+\$|\*\*[^*]+\*\*)/).filter(Boolean).map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return math(part.slice(1, -1), false, key);
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={key} className="font-semibold">{part.slice(2, -2)}</strong>;
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(<Tag key={`l${blocks.length}`} className={`${list.ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5`}>{list.items.map((it, i) => <li key={i}>{inline(it, `li${blocks.length}-${i}`)}</li>)}</Tag>);
    list = null;
  };
  lines.forEach((raw, i) => {
    const line = raw.trim();
    const num = /^\d+\.\s+(.*)$/.exec(line);
    const bullet = /^[-•]\s+(.*)$/.exec(line);
    if (num || bullet) {
      const ordered = Boolean(num);
      if (list && list.ordered !== ordered) flush();
      list ??= { ordered, items: [] };
      list.items.push((num ?? bullet)![1]!);
      return;
    }
    flush();
    if (!line) return;
    const display = /^\$\$([\s\S]+)\$\$$/.exec(line);
    if (display) blocks.push(math(display[1]!, true, `m${i}`));
    else blocks.push(<p key={`p${i}`}>{inline(line, `p${i}`)}</p>);
  });
  flush();
  return <div className="space-y-2">{blocks}</div>;
}
