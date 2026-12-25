"use client";

import { Eye } from "lucide-react";
import { usePathname } from "next/navigation";

import { findAdminSection } from "@/lib/admin/sections";

/** Current section title, plus a link to where that content shows on the public site. */
export function AdminTopbar() {
  const section = findAdminSection(usePathname());
  const Icon = section.icon;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-background/80 px-6 py-3 backdrop-blur-md lg:px-10">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{section.label}</p>
          <p className="hidden truncate text-xs text-muted-foreground sm:block">{section.description}</p>
        </div>
      </div>
      <a
        href={section.publicHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-colors hover:border-primary/45 hover:text-primary"
      >
        <Eye className="size-4" aria-hidden />
        <span className="hidden sm:inline">View on site</span>
        <span className="sm:hidden">View</span>
      </a>
    </header>
  );
}
