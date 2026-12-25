import { describe, expect, it } from "vitest";

import {
  deriveBrainTopics,
  filterBrainNotes,
  isBrainNoteKind,
  type BrainNoteIndexEntry,
} from "../notes";

const notes: BrainNoteIndexEntry[] = [
  { id: 1, title: "Promise.all fails fast", kind: "til", topic: "JavaScript", tags: ["async"], body: "Rejects on the first error." },
  { id: 2, title: "Debounce hook", kind: "snippet", topic: "React", tags: ["hooks"], body: "```ts\nuseDebounce()\n```" },
  { id: 3, title: "Postgres indexes", kind: "note", topic: "Databases", tags: ["sql", "perf"], body: "B-tree by default." },
  { id: 4, title: "Event loop talk", kind: "resource", topic: "JavaScript", tags: [], body: "" },
];

describe("filterBrainNotes", () => {
  it("returns every note when no filter is active", () => {
    expect(filterBrainNotes(notes, {})).toEqual([1, 2, 3, 4]);
  });

  it("filters by topic and kind together", () => {
    expect(filterBrainNotes(notes, { topic: "JavaScript" })).toEqual([1, 4]);
    expect(filterBrainNotes(notes, { topic: "JavaScript", kind: "til" })).toEqual([1]);
  });

  it("matches the query case-insensitively across title, topic, tags and body", () => {
    expect(filterBrainNotes(notes, { query: "PROMISE" })).toEqual([1]);
    expect(filterBrainNotes(notes, { query: "databases" })).toEqual([3]);
    expect(filterBrainNotes(notes, { query: "perf" })).toEqual([3]);
    expect(filterBrainNotes(notes, { query: "usedebounce" })).toEqual([2]);
  });

  it("requires every word of the query to match", () => {
    expect(filterBrainNotes(notes, { query: "  sql   b-tree " })).toEqual([3]);
    expect(filterBrainNotes(notes, { query: "sql react" })).toEqual([]);
  });
});

describe("deriveBrainTopics", () => {
  it("counts topics, most used first then alphabetically", () => {
    expect(deriveBrainTopics(notes)).toEqual([
      { topic: "JavaScript", count: 2 },
      { topic: "Databases", count: 1 },
      { topic: "React", count: 1 },
    ]);
  });
});

describe("isBrainNoteKind", () => {
  it("accepts known kinds only", () => {
    expect(isBrainNoteKind("til")).toBe(true);
    expect(isBrainNoteKind("essay")).toBe(false);
    expect(isBrainNoteKind(undefined)).toBe(false);
  });
});
