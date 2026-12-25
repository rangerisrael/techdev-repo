import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * "My brain" — a public second brain of short notes, TILs, snippets and
 * saved resources, managed from app/admin/(dashboard)/brain and shown at
 * /brain. Lighter than a blog post: no slug, cover, comments or reactions.
 *
 * `kind` is one of `BRAIN_NOTE_KINDS` (lib/brain/notes.ts), validated at
 * the edge rather than with a Postgres enum so new kinds don't need a
 * migration. `body` uses the same blank-line-separated format as blog
 * posts (fenced code blocks, `![alt](url)` images — see lib/blog/content.ts).
 * `pinned` notes sort first.
 */
export const brainNotesTable = pgTable("brain_notes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("note"),
  topic: text("topic").notNull(),
  tags: text("tags").array().notNull().default([]),
  body: text("body").notNull().default(""),
  sourceUrl: text("source_url"),
  pinned: boolean("pinned").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type BrainNoteRow = typeof brainNotesTable.$inferSelect;
export type NewBrainNoteRow = typeof brainNotesTable.$inferInsert;
