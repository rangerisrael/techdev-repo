import Link from "next/link";

import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BRAIN_NOTE_KIND_LABELS, isBrainNoteKind } from "@/lib/brain/notes";
import { getBrainNoteRepository } from "@/lib/db/repositories";

import { deleteBrainNote } from "./actions";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    date
  );
}

export default async function BrainAdminPage() {
  const rows = await getBrainNoteRepository().list();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">My brain</h1>
          <p className="text-sm text-muted-foreground">
            Notes, TILs, snippets and resources shown at /brain.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/brain/new" />}>
          Add note
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes yet.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-0" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="max-w-xs">
                    <Link
                      href={`/admin/brain/${row.id}/edit`}
                      className="font-medium text-foreground hover:text-primary hover:underline"
                    >
                      {row.pinned ? "📌 " : ""}
                      {row.title}
                    </Link>
                    {row.tags.length > 0 ? (
                      <div className="font-mono text-xs text-muted-foreground">
                        {row.tags.map((tag) => `#${tag}`).join(" ")}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs">
                      {isBrainNoteKind(row.kind) ? BRAIN_NOTE_KIND_LABELS[row.kind] : row.kind}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{row.topic}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(row.updatedAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/admin/brain/${row.id}/edit`} />}
                      >
                        Edit
                      </Button>
                      <form action={deleteBrainNote}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmSubmitButton
                          type="submit"
                          variant="destructive"
                          size="sm"
                          confirmMessage={`Delete "${row.title}"? This can't be undone.`}
                        >
                          Delete
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
