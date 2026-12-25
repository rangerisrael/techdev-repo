"use client";

import { Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  BRAIN_NOTE_KINDS,
  BRAIN_NOTE_KIND_LABELS,
  filterBrainNotes,
  type BrainNoteIndexEntry,
  type BrainNoteKind,
  type TopicCount,
} from "@/lib/brain/notes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Search + kind/topic filtering for /brain. The note cards are rendered on
 * the server (for syntax-highlighted code) and passed in as `cards`; this
 * component only decides which of them are visible.
 */
export function BrainExplorer({
  index,
  topics,
  cards,
}: {
  index: BrainNoteIndexEntry[];
  topics: TopicCount[];
  cards: { id: number; card: ReactNode }[];
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | undefined>();
  const [kind, setKind] = useState<BrainNoteKind | undefined>();
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(
    () => new Set(filterBrainNotes(index, { query: deferredQuery, topic, kind })),
    [index, deferredQuery, topic, kind]
  );
  const kindCounts = useMemo(() => {
    const counts = new Map<BrainNoteKind, number>();
    for (const note of index) counts.set(note.kind, (counts.get(note.kind) ?? 0) + 1);
    return counts;
  }, [index]);

  // "/" focuses search, like GitHub and most docs sites.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.key !== "/" || target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isFiltered = Boolean(query || topic || kind);
  function clearAll() {
    setQuery("");
    setTopic(undefined);
    setKind(undefined);
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-xl border border-line bg-card/80 p-5 backdrop-blur-sm">
          <h2 className="mb-3 font-mono text-xs tracking-wide text-muted-foreground uppercase">
            Topics
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 lg:flex-col lg:gap-1">
            <li>
              <TopicButton active={!topic} onClick={() => setTopic(undefined)} label="All topics" count={index.length} />
            </li>
            {topics.map((item) => (
              <li key={item.topic}>
                <TopicButton
                  active={topic === item.topic}
                  onClick={() => setTopic(topic === item.topic ? undefined : item.topic)}
                  label={item.topic}
                  count={item.count}
                />
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-5 space-y-3">
          <label className="relative block">
            <span className="sr-only">Search notes</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search notes, code, tags…"
              className="h-11 w-full rounded-lg border border-line bg-card/80 pr-12 pl-10 text-sm text-foreground backdrop-blur-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground sm:block">
              /
            </kbd>
          </label>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by kind">
            <KindChip active={!kind} onClick={() => setKind(undefined)} label="All" />
            {BRAIN_NOTE_KINDS.filter((value) => kindCounts.has(value)).map((value) => (
              <KindChip
                key={value}
                active={kind === value}
                onClick={() => setKind(kind === value ? undefined : value)}
                label={`${BRAIN_NOTE_KIND_LABELS[value]} · ${kindCounts.get(value)}`}
              />
            ))}
            <p className="ml-auto font-mono text-xs text-muted-foreground" aria-live="polite">
              {visible.size} of {index.length} notes
              {isFiltered ? (
                <>
                  {" · "}
                  <button type="button" onClick={clearAll} className="text-primary hover:underline">
                    clear
                  </button>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {visible.size === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-card/60 px-6 py-14 text-center">
            <p className="mb-1 text-sm font-medium text-foreground">Nothing matches that yet.</p>
            <p className="mb-4 text-sm text-muted-foreground">Try another word or clear the filters.</p>
            <Button type="button" variant="outline" size="sm" onClick={clearAll}>
              <X aria-hidden />
              Clear filters
            </Button>
          </div>
        ) : null}

        <div className="columns-1 gap-5 md:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid">
          {cards.map(({ id, card }) => (
            <div key={id} hidden={!visible.has(id)}>
              {card}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TopicButton({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left font-mono text-sm transition-colors",
        active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span className="truncate">{label}</span>
      <span className="text-xs opacity-70">{count}</span>
    </button>
  );
}

function KindChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 font-mono text-xs transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-line bg-card/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}
