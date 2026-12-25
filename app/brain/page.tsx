import { Brain } from "lucide-react";
import type { Metadata } from "next";

import { BrainExplorer } from "@/components/portfolio/brain-explorer";
import { BrainNoteCard } from "@/components/portfolio/brain-note-card";
import { FadeIn } from "@/components/portfolio/fade-in";
import { PageBackground } from "@/components/portfolio/page-background";
import { SiteFooter } from "@/components/portfolio/site-footer";
import { SiteNav } from "@/components/portfolio/site-nav";
import { deriveBrainTopics, isBrainNoteKind, type BrainNoteIndexEntry } from "@/lib/brain/notes";
import type { BrainNoteRow } from "@/lib/db/schema";
import { getBrainNoteRepository, getPortfolioRepository } from "@/lib/db/repositories";

export const metadata: Metadata = {
  title: "My brain — Israel",
  description:
    "A public second brain: short notes, TILs, code snippets and resources I keep coming back to.",
};

async function loadNotes(): Promise<BrainNoteRow[]> {
  try {
    return await getBrainNoteRepository().list();
  } catch (error) {
    // Unreachable database or the brain_notes migration not applied yet:
    // show the empty state rather than failing the whole page.
    console.error("[brain] failed to load notes:", error instanceof Error ? error.message : error);
    return [];
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    date
  );
}

export default async function BrainPage() {
  const repo = getPortfolioRepository();
  const [siteConfig, navLinks, rows] = await Promise.all([
    repo.getSiteConfig(),
    repo.getNavLinks(),
    loadNotes(),
  ]);

  const notes = rows.flatMap((note) => (isBrainNoteKind(note.kind) ? [{ note, kind: note.kind }] : []));
  const index: BrainNoteIndexEntry[] = notes.map(({ note, kind }) => ({
    id: note.id,
    title: note.title,
    kind,
    topic: note.topic,
    tags: note.tags,
    body: note.body,
  }));
  const topics = deriveBrainTopics(index);
  const lastUpdated = rows.reduce<Date | undefined>(
    (latest, note) => (!latest || note.updatedAt > latest ? note.updatedAt : latest),
    undefined
  );

  return (
    <div className="relative isolate flex flex-1 flex-col overflow-x-clip bg-background font-sans text-foreground">
      <PageBackground />
      <SiteNav brand={siteConfig.brand} links={navLinks} />
      <div className="mx-auto w-full max-w-[1100px] px-6 py-14 sm:px-8">
        <FadeIn className="mb-10">
          <span className="mb-2 block font-mono text-sm text-amber">{"// second brain"}</span>
          <h1 className="mb-3 flex items-center gap-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            My brain
            <Brain className="h-7 w-7 text-primary" aria-hidden />
          </h1>
          <p className="max-w-[62ch] text-muted-foreground">
            Short notes, TILs, snippets and resources I keep coming back to — written down so I
            don&apos;t have to learn them twice. Less polished than the blog, and updated more often.
          </p>
          {notes.length > 0 ? (
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {notes.length} notes · {topics.length} topics
              {lastUpdated ? ` · updated ${formatDate(lastUpdated)}` : null}
            </p>
          ) : null}
        </FadeIn>

        {notes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-card/60 px-6 py-16 text-center">
            <Brain className="mx-auto mb-3 h-8 w-8 text-muted-foreground" aria-hidden />
            <p className="mb-1 font-medium text-foreground">Nothing written down yet.</p>
            <p className="text-sm text-muted-foreground">Notes will show up here soon.</p>
          </div>
        ) : (
          <BrainExplorer
            index={index}
            topics={topics}
            cards={notes.map(({ note, kind }) => ({
              id: note.id,
              card: <BrainNoteCard note={note} kind={kind} />,
            }))}
          />
        )}

        <SiteFooter note={siteConfig.footerNote} />
      </div>
    </div>
  );
}
