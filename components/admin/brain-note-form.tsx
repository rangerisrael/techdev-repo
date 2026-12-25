"use client";

import Link from "next/link";
import { useActionState } from "react";

import { BlogBodyField } from "@/components/admin/blog-body-field";
import type { UploadImageResult } from "@/components/admin/blog-cover-image-field";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAIN_NOTE_KINDS, BRAIN_NOTE_KIND_LABELS } from "@/lib/brain/notes";
import type { BrainNoteRow } from "@/lib/db/schema";

import type {
  BrainNoteFormState,
  BrainNoteFormValues,
} from "@/app/admin/(dashboard)/brain/actions";

function initialValues(note?: BrainNoteRow): BrainNoteFormValues {
  return {
    title: note?.title ?? "",
    kind: note?.kind ?? "note",
    topic: note?.topic ?? "",
    tags: note?.tags.join(", ") ?? "",
    body: note?.body ?? "",
    sourceUrl: note?.sourceUrl ?? "",
    pinned: note?.pinned ?? false,
  };
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="text-xs text-destructive">
      {message}
    </p>
  ) : null;
}

export function BrainNoteForm({
  note,
  topics,
  action,
  deleteAction,
  uploadAction,
}: {
  note?: BrainNoteRow;
  /** Existing topics, offered as suggestions so notes stay grouped consistently. */
  topics: string[];
  action: (prev: BrainNoteFormState, formData: FormData) => Promise<BrainNoteFormState>;
  deleteAction?: (formData: FormData) => void;
  uploadAction: (formData: FormData) => Promise<UploadImageResult>;
}) {
  const [state, formAction] = useActionState(action, { attempt: 0 });
  const values = state.values ?? initialValues(note);
  const errors = state.fieldErrors ?? {};

  return (
    // Keyed on `attempt`: React resets a form after its action runs, so on a
    // validation error the form re-mounts with the submitted values instead
    // of losing what was typed.
    <form key={state.attempt} action={formAction} className="max-w-3xl space-y-5" noValidate>
      {note ? <input type="hidden" name="id" value={note.id} /> : null}

      {state.formError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {state.formError}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          defaultValue={values.title}
          placeholder="Why Promise.all fails fast"
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="kind">Kind</Label>
          <select
            id="kind"
            name="kind"
            defaultValue={values.kind}
            className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {BRAIN_NOTE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {BRAIN_NOTE_KIND_LABELS[kind]}
              </option>
            ))}
          </select>
          <FieldError id="kind-error" message={errors.kind} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="topic">Topic</Label>
          <Input
            id="topic"
            name="topic"
            list="brain-topics"
            defaultValue={values.topic}
            placeholder="JavaScript"
            aria-invalid={errors.topic ? true : undefined}
            aria-describedby={errors.topic ? "topic-error" : undefined}
          />
          <datalist id="brain-topics">
            {topics.map((topic) => (
              <option key={topic} value={topic} />
            ))}
          </datalist>
          <FieldError id="topic-error" message={errors.topic} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags</Label>
          <Input id="tags" name="tags" defaultValue={values.tags} placeholder="async, promises" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sourceUrl">Source link</Label>
        <Input
          id="sourceUrl"
          name="sourceUrl"
          type="url"
          defaultValue={values.sourceUrl}
          placeholder="Optional — article, docs page or video this came from"
          aria-invalid={errors.sourceUrl ? true : undefined}
          aria-describedby={errors.sourceUrl ? "sourceUrl-error" : undefined}
        />
        <FieldError id="sourceUrl-error" message={errors.sourceUrl} />
      </div>

      <BlogBodyField defaultValue={values.body} uploadAction={uploadAction} />
      <FieldError id="body-error" message={errors.body} />

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="pinned"
          defaultChecked={values.pinned}
          className="h-4 w-4 accent-primary"
        />
        Pin to the top of /brain
      </label>

      <div className="flex items-center gap-2">
        <SubmitButton pendingLabel="Saving…">{note ? "Save changes" : "Add note"}</SubmitButton>
        <Link href="/admin/brain" className="text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </Link>
        {note && deleteAction ? (
          <ConfirmSubmitButton
            type="submit"
            formAction={deleteAction}
            variant="destructive"
            className="ml-auto"
            confirmMessage={`Delete "${note.title}"? This can't be undone.`}
          >
            Delete
          </ConfirmSubmitButton>
        ) : null}
      </div>
    </form>
  );
}
