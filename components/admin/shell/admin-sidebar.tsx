"use client";

import { ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ADMIN_OVERVIEW, ADMIN_SECTION_GROUPS, type AdminSection } from "@/lib/admin/sections";
import { cn } from "@/lib/utils";

function NavItem({
  section,
  active,
  badge,
}: {
  section: AdminSection;
  active: boolean;
  badge?: number;
}) {
  const Icon = section.icon;
  return (
    <Link
      href={section.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", active ? "text-primary" : "opacity-70 group-hover:opacity-100")}
        aria-hidden
      />
      <span className="truncate">{section.label}</span>
      {badge ? (
        <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[11px] leading-none font-semibold text-primary-foreground tabular-nums">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * Admin navigation. A fixed sidebar from `lg` up; on smaller screens it
 * becomes a header with a horizontally scrolling row of sections.
 */
export function AdminSidebar({
  brand,
  unreadCount,
  footer,
}: {
  brand: string;
  unreadCount: number;
  /** Bottom area: theme toggle and log out (rendered by the server layout). */
  footer: ReactNode;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="flex shrink-0 flex-col border-b border-border bg-card/70 backdrop-blur-sm lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 lg:px-5 lg:pt-5">
        <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
          <Image src="/logo.jpg" alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
          <span className="min-w-0">
            <span className="block truncate font-heading text-sm font-bold tracking-tight text-foreground">
              {brand}
            </span>
            <span className="block text-[11px] text-muted-foreground">Admin</span>
          </span>
        </Link>
        <div className="lg:hidden">{footer}</div>
      </div>

      <div className="px-3 pb-3 lg:px-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
        >
          View live site
          <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </div>

      <nav
        aria-label="Admin sections"
        className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-5 lg:overflow-y-auto lg:px-4 lg:pb-4"
      >
        <div className="flex gap-1 lg:flex-col">
          <NavItem section={ADMIN_OVERVIEW} active={isActive(ADMIN_OVERVIEW.href)} />
        </div>
        {ADMIN_SECTION_GROUPS.map((group) => (
          <div key={group.label} className="flex gap-1 lg:flex-col">
            <p className="hidden px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase lg:block">
              {group.label}
            </p>
            {group.sections.map((section) => (
              <NavItem
                key={section.href}
                section={section}
                active={isActive(section.href)}
                badge={section.href === "/admin/messages" ? unreadCount : undefined}
              />
            ))}
          </div>
        ))}
      </nav>

      <div className="hidden border-t border-border p-4 lg:block">{footer}</div>
    </aside>
  );
}
