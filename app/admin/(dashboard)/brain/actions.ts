"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdminSession } from "@/lib/auth/dal";
import { getBrainNoteRepository } from "@/lib/db/repositories";
import { brainNoteSchema, type BrainNoteInput } from "@/lib/validation/brain-note";

/** The raw form values, echoed back on a validation error so the form can be re-filled. */
export interface BrainNoteFormValues {
  title: string;
  kind: string;
  topic: string;
  tags: string;
  body: string;
  sourceUrl: string;
  pinned: boolean;
}

export interface BrainNoteFormState {
  /** Bumped on every failed submit, so the form re-mounts with `values`. */
  attempt: number;
  values?: BrainNoteFormValues;
  fieldErrors?: Partial<Record<keyof BrainNoteInput, string>>;
  formError?: string;
}

function readValues(formData: FormData): BrainNoteFormValues {
  const text = (key: string) => String(formData.get(key) ?? "");
  return {
    title: text("title"),
    kind: text("kind"),
    topic: text("topic"),
    tags: text("tags"),
    body: text("body"),
    sourceUrl: text("sourceUrl"),
    pinned: formData.get("pinned") === "on",
  };
}

type Parsed =
  | { ok: true; input: BrainNoteInput }
  | { ok: false; state: BrainNoteFormState };

function parse(prev: BrainNoteFormState, formData: FormData): Parsed {
  const values = readValues(formData);
  const result = brainNoteSchema.safeParse(values);
  if (result.success) return { ok: true, input: result.data };

  const fieldErrors: BrainNoteFormState["fieldErrors"] = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof BrainNoteInput;
    fieldErrors[field] ??= issue.message;
  }
  return { ok: false, state: { attempt: prev.attempt + 1, values, fieldErrors } };
}

function revalidateBrain(): void {
  revalidatePath("/admin/brain");
  revalidatePath("/brain");
}

export async function createBrainNote(
  prev: BrainNoteFormState,
  formData: FormData
): Promise<BrainNoteFormState> {
  await requireAdminSession();
  const parsed = parse(prev, formData);
  if (!parsed.ok) return parsed.state;

  try {
    await getBrainNoteRepository().create(parsed.input);
  } catch (error) {
    console.error("[brain] create failed:", error instanceof Error ? error.message : error);
    return {
      attempt: prev.attempt + 1,
      values: readValues(formData),
      formError: "Couldn't save the note — check the database connection and try again.",
    };
  }

  revalidateBrain();
  redirect("/admin/brain");
}

export async function updateBrainNote(
  prev: BrainNoteFormState,
  formData: FormData
): Promise<BrainNoteFormState> {
  await requireAdminSession();
  const id = Number(formData.get("id"));
  const parsed = parse(prev, formData);
  if (!parsed.ok) return parsed.state;

  try {
    await getBrainNoteRepository().update(id, parsed.input);
  } catch (error) {
    console.error("[brain] update failed:", error instanceof Error ? error.message : error);
    return {
      attempt: prev.attempt + 1,
      values: readValues(formData),
      formError: "Couldn't save the note — check the database connection and try again.",
    };
  }

  revalidateBrain();
  redirect("/admin/brain");
}

export async function deleteBrainNote(formData: FormData): Promise<void> {
  await requireAdminSession();
  await getBrainNoteRepository().delete(Number(formData.get("id")));
  revalidateBrain();
  redirect("/admin/brain");
}
