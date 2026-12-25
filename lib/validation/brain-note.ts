import { z } from "zod";

import { BRAIN_NOTE_KINDS } from "@/lib/brain/notes";

/**
 * Validates admin input for a "My brain" note. Server Actions are POST
 * endpoints reachable directly, so this runs server-side even though only
 * the admin form calls them.
 */
export const brainNoteSchema = z.object({
  title: z.string().trim().min(1, { error: "Give the note a title." }).max(200),
  kind: z.enum(BRAIN_NOTE_KINDS, { error: "Pick a kind." }),
  topic: z.string().trim().min(1, { error: "Give the note a topic." }).max(60),
  tags: z
    .string()
    .transform((value) =>
      [...new Set(value.split(",").map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean))]
    ),
  body: z.string().trim().max(20_000),
  sourceUrl: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : value))
    .refine((value) => value === null || /^https?:\/\/\S+$/.test(value), {
      error: "Source must be an http(s) URL.",
    }),
  pinned: z.boolean(),
});

export type BrainNoteInput = z.output<typeof brainNoteSchema>;
