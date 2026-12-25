import "server-only";

import { desc, eq } from "drizzle-orm";

import { type Database, getDb } from "../client";
import { brainNotesTable } from "../schema";
import type { BrainNoteRepository } from "./brain-note-repository";
import type { BrainNoteInput } from "@/lib/validation/brain-note";

export class DrizzleBrainNoteRepository implements BrainNoteRepository {
  constructor(private readonly db: Database = getDb()) {}

  async list() {
    return this.db
      .select()
      .from(brainNotesTable)
      .orderBy(desc(brainNotesTable.pinned), desc(brainNotesTable.updatedAt));
  }

  async get(id: number) {
    const [row] = await this.db
      .select()
      .from(brainNotesTable)
      .where(eq(brainNotesTable.id, id))
      .limit(1);
    return row;
  }

  async create(input: BrainNoteInput): Promise<void> {
    await this.db.insert(brainNotesTable).values(input);
  }

  async update(id: number, input: BrainNoteInput): Promise<void> {
    await this.db
      .update(brainNotesTable)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(brainNotesTable.id, id));
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(brainNotesTable).where(eq(brainNotesTable.id, id));
  }
}
