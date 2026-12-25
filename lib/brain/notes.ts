/**
 * Shared, client-safe helpers for "My brain" notes: the allowed kinds and
 * the pure filtering used by the /brain page's search and topic/kind
 * filters (kept here so it's unit-testable without rendering).
 */
export const BRAIN_NOTE_KINDS = ["note", "til", "snippet", "resource"] as const;
export type BrainNoteKind = (typeof BRAIN_NOTE_KINDS)[number];

export const BRAIN_NOTE_KIND_LABELS: Record<BrainNoteKind, string> = {
  note: "Note",
  til: "TIL",
  snippet: "Snippet",
  resource: "Resource",
};

export function isBrainNoteKind(value: unknown): value is BrainNoteKind {
  return typeof value === "string" && (BRAIN_NOTE_KINDS as readonly string[]).includes(value);
}

/** The searchable shape of a note — what the client filter needs, nothing more. */
export interface BrainNoteIndexEntry {
  id: number;
  title: string;
  kind: BrainNoteKind;
  topic: string;
  tags: string[];
  body: string;
}

export interface BrainNoteFilter {
  query?: string;
  topic?: string;
  kind?: BrainNoteKind;
}

/**
 * Returns the ids of notes matching every active filter. The query matches
 * case-insensitively against title, topic, tags and body; each
 * whitespace-separated word must appear somewhere.
 */
export function filterBrainNotes(
  notes: BrainNoteIndexEntry[],
  { query, topic, kind }: BrainNoteFilter
): number[] {
  const words = (query ?? "").toLowerCase().split(/\s+/).filter(Boolean);

  return notes
    .filter((note) => {
      if (topic && note.topic !== topic) return false;
      if (kind && note.kind !== kind) return false;
      if (words.length === 0) return true;
      const haystack = [note.title, note.topic, ...note.tags, note.body].join(" ").toLowerCase();
      return words.every((word) => haystack.includes(word));
    })
    .map((note) => note.id);
}

export interface TopicCount {
  topic: string;
  count: number;
}

/** Topics with how many notes each has, most-used first, then alphabetical. */
export function deriveBrainTopics(notes: Pick<BrainNoteIndexEntry, "topic">[]): TopicCount[] {
  const counts = new Map<string, number>();
  for (const { topic } of notes) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}
