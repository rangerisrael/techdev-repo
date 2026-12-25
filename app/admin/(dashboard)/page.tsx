import { ArrowUpRight, Brain, ExternalLink, Palette, PenSquare, Plus } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { ADMIN_SECTION_GROUPS } from "@/lib/admin/sections";
import { checkDatabaseConnection } from "@/lib/db/check-connection";
import {
  getBrainNoteRepository,
  getContactMessageRepository,
  getPortfolioAdminRepository,
} from "@/lib/db/repositories";
import { cn } from "@/lib/utils";

/** A count that shows "—" instead of failing the page when the database can't answer. */
async function count(load: () => Promise<unknown[]>): Promise<number | null> {
  try {
    return (await load()).length;
  } catch {
    return null;
  }
}

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Manila" }).format(
      new Date()
    )
  );
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function AdminHomePage() {
  const admin = getPortfolioAdminRepository();
  const [connection, projects, posts, notes, messages] = await Promise.all([
    checkDatabaseConnection(),
    count(() => admin.listProjects()),
    count(() => admin.listBlogPosts()),
    count(() => getBrainNoteRepository().list()),
    getContactMessageRepository()
      .list()
      .catch(() => null),
  ]);
  const unread = messages ? messages.filter((message) => !message.read).length : null;

  const stats = [
    { label: "Projects", value: projects, href: "/admin/projects" },
    { label: "Blog posts", value: posts, href: "/admin/blog" },
    { label: "Brain notes", value: notes, href: "/admin/brain" },
    {
      label: "Unread messages",
      value: unread,
      href: "/admin/messages",
      highlight: Boolean(unread),
    },
  ];

  const quickActions = [
    { href: "/admin/blog/new", label: "Write a blog post", icon: PenSquare },
    { href: "/admin/brain/new", label: "Add a brain note", icon: Brain },
    { href: "/admin/theme", label: "Change colours", icon: Palette },
  ];

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {greeting()} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything you change here goes live on your site right away.
          </p>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium",
            connection.connected
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          <span
            className={cn(
              "size-2 rounded-full",
              connection.connected ? "bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20" : "bg-destructive"
            )}
            aria-hidden
          />
          {connection.connected ? "Database connected" : "Database unreachable"}
        </div>
      </section>

      {!connection.connected ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {connection.error}. The public site is showing its built-in fallback content until this is
          fixed.
        </p>
      ) : null}

      <section aria-label="At a glance" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={cn(
              "group rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--primary)_45%,transparent)] motion-reduce:hover:translate-y-0",
              stat.highlight ? "border-primary/40" : "border-border"
            )}
          >
            <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
            <p
              className={cn(
                "mt-1.5 font-heading text-3xl font-bold tracking-tight tabular-nums",
                stat.highlight ? "text-primary" : "text-foreground"
              )}
            >
              {stat.value ?? "—"}
            </p>
          </Link>
        ))}
      </section>

      <section aria-labelledby="quick-actions" className="space-y-3">
        <h2 id="quick-actions" className="text-sm font-semibold text-foreground">
          Quick actions
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              className={buttonVariants({ variant: index === 0 ? "default" : "outline" })}
            >
              {index === 0 ? <Plus aria-hidden /> : <Icon aria-hidden />}
              {label}
            </Link>
          ))}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "ghost" })}
          >
            Open the live site
            <ExternalLink aria-hidden />
          </a>
        </div>
      </section>

      {ADMIN_SECTION_GROUPS.map((group) => (
        <section key={group.label} aria-labelledby={`group-${group.label}`} className="space-y-3">
          <h2 id={`group-${group.label}`} className="text-sm font-semibold text-foreground">
            {group.label}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.sections.map(({ href, label, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-3.5 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--primary)_45%,transparent)] motion-reduce:hover:translate-y-0"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 font-semibold text-foreground">
                    {label}
                    {href === "/admin/messages" && unread ? (
                      <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[11px] leading-none font-semibold text-primary-foreground">
                        {unread} new
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{description}</span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden
                />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
