import type { BrainNoteRow } from "@/lib/db/schema";
import type { BrainNoteInput } from "@/lib/validation/brain-note";

/**
 * "My brain" notes: authored in the admin, read by the public /brain page.
 * Its own repository (like ContactMessageRepository) rather than more
 * methods on the already-large portfolio repositories.
 */
export interface BrainNoteRepository {
  /** Pinned first, then most recently updated. */
  list(): Promise<BrainNoteRow[]>;
  get(id: number): Promise<BrainNoteRow | undefined>;
  create(input: BrainNoteInput): Promise<void>;
  update(id: number, input: BrainNoteInput): Promise<void>;
  delete(id: number): Promise<void>;
}
