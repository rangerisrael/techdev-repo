import { ExternalLink, Link2, Pin } from "lucide-react";

import { CodeBlock } from "@/components/portfolio/code-block";
import { parseBodyBlock, splitParagraphs } from "@/lib/blog/content";
import { BRAIN_NOTE_KIND_LABELS, type BrainNoteKind } from "@/lib/brain/notes";
import type { BrainNoteRow } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

const KIND_STYLES: Record<BrainNoteKind, string> = {
  note: "border-primary/30 bg-primary/10 text-primary",
  til: "border-amber/30 bg-amber/10 text-amber",
  snippet: "border-emerald-400/30 bg-emerald-400/10 text-emerald-500 dark:text-emerald-400",
  resource: "border-violet-400/30 bg-violet-400/10 text-violet-500 dark:text-violet-300",
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    date
  );
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function brainNoteAnchor(id: number): string {
  return `note-${id}`;
}

/** One "My brain" note, rendered on the server (code blocks are highlighted with shiki). */
export function BrainNoteCard({ note, kind }: { note: BrainNoteRow; kind: BrainNoteKind }) {
  const anchor = brainNoteAnchor(note.id);

  return (
    <article
      id={anchor}
      className={cn(
        "group scroll-mt-28 rounded-xl border bg-card/80 p-5 backdrop-blur-sm transition-colors hover:border-foreground/20 target:border-primary target:ring-2 target:ring-primary/30",
        note.pinned ? "border-primary/40" : "border-line"
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px]">
          <span className={cn("rounded-full border px-2 py-0.5", KIND_STYLES[kind])}>
            {BRAIN_NOTE_KIND_LABELS[kind]}
          </span>
          <span className="truncate text-muted-foreground">{note.topic}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
          {note.pinned ? (
            <Pin className="h-3.5 w-3.5 text-primary" aria-label="Pinned" />
          ) : null}
          <a
            href={`#${anchor}`}
            aria-label={`Link to "${note.title}"`}
            className="rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-primary"
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </header>

      <h2 className="mb-2.5 text-base leading-snug font-semibold text-foreground">{note.title}</h2>

      {note.body ? (
        <div className="flex flex-col gap-3 text-sm leading-relaxed text-foreground/85">
          {splitParagraphs(note.body).map((paragraph, index) => {
            const block = parseBodyBlock(paragraph);
            if (block.type === "code") {
              return (
                <CodeBlock
                  key={index}
                  language={block.language}
                  label={block.label}
                  code={block.code}
                />
              );
            }
            if (block.type === "image") {
              return (
                // eslint-disable-next-line @next/next/no-img-element -- author-entered URL, arbitrary host
                <img
                  key={index}
                  src={block.src}
                  alt={block.alt}
                  loading="lazy"
                  className="rounded-lg border border-line"
                />
              );
            }
            return (
              <p key={index} className="whitespace-pre-line">
                {block.text}
              </p>
            );
          })}
        </div>
      ) : null}

      <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 font-mono text-[11px] text-muted-foreground">
        <time dateTime={note.updatedAt.toISOString()}>{formatDate(note.updatedAt)}</time>
        {note.tags.map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
        {note.sourceUrl ? (
          <a
            href={note.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-foreground/70 transition-colors hover:text-primary"
          >
            {hostname(note.sourceUrl)}
            <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        ) : null}
      </footer>
    </article>
  );
}
