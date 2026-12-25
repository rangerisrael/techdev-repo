import { describe, expect, it } from "vitest";

import { brainNoteSchema } from "../brain-note";

const valid = {
  title: "  Promise.all fails fast ",
  kind: "til",
  topic: "JavaScript",
  tags: "async, #promises, , async",
  body: "Rejects on the first error.",
  sourceUrl: "",
  pinned: false,
};

describe("brainNoteSchema", () => {
  it("trims text, de-duplicates tags, strips # and turns an empty source into null", () => {
    const result = brainNoteSchema.parse(valid);
    expect(result.title).toBe("Promise.all fails fast");
    expect(result.tags).toEqual(["async", "promises"]);
    expect(result.sourceUrl).toBeNull();
  });

  it("keeps an http(s) source URL", () => {
    expect(brainNoteSchema.parse({ ...valid, sourceUrl: "https://example.com/a" }).sourceUrl).toBe(
      "https://example.com/a"
    );
  });

  it("rejects a non-http source URL", () => {
    const result = brainNoteSchema.safeParse({ ...valid, sourceUrl: "javascript:alert(1)" });
    expect(result.success).toBe(false);
  });

  it("requires a title and topic, and a known kind", () => {
    expect(brainNoteSchema.safeParse({ ...valid, title: "  " }).success).toBe(false);
    expect(brainNoteSchema.safeParse({ ...valid, topic: "" }).success).toBe(false);
    expect(brainNoteSchema.safeParse({ ...valid, kind: "essay" }).success).toBe(false);
  });
});
