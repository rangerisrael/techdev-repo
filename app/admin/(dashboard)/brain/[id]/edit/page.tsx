import Link from "next/link";
import { notFound } from "next/navigation";

import { BrainNoteForm } from "@/components/admin/brain-note-form";
import { deriveBrainTopics } from "@/lib/brain/notes";
import { getBrainNoteRepository } from "@/lib/db/repositories";

import { uploadBlogImageAction } from "../../../blog/actions";
import { deleteBrainNote, updateBrainNote } from "../../actions";

export default async function EditBrainNotePage(props: PageProps<"/admin/brain/[id]/edit">) {
  const { id } = await props.params;
  const repo = getBrainNoteRepository();
  const [note, all] = await Promise.all([repo.get(Number(id)), repo.list()]);
  if (!note) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/brain"
          className="mb-2 inline-block text-sm text-muted-foreground hover:text-foreground"
        >
          ← My brain
        </Link>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">Edit note</h1>
        <p className="text-sm text-muted-foreground">{note.title}</p>
      </div>

      <BrainNoteForm
        note={note}
        topics={deriveBrainTopics(all).map(({ topic }) => topic)}
        action={updateBrainNote}
        deleteAction={deleteBrainNote}
        uploadAction={uploadBlogImageAction}
      />
    </div>
  );
}
