import Link from "next/link";

import { BrainNoteForm } from "@/components/admin/brain-note-form";
import { deriveBrainTopics } from "@/lib/brain/notes";
import { getBrainNoteRepository } from "@/lib/db/repositories";

import { uploadBlogImageAction } from "../../blog/actions";
import { createBrainNote } from "../actions";

export default async function NewBrainNotePage() {
  const topics = deriveBrainTopics(await getBrainNoteRepository().list()).map(({ topic }) => topic);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/brain"
          className="mb-2 inline-block text-sm text-muted-foreground hover:text-foreground"
        >
          ← My brain
        </Link>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">New note</h1>
      </div>

      <BrainNoteForm topics={topics} action={createBrainNote} uploadAction={uploadBlogImageAction} />
    </div>
  );
}
