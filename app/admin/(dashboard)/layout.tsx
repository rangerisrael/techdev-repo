import { LogOut } from "lucide-react";
import type { ReactNode } from "react";

import { AdminSidebar } from "@/components/admin/shell/admin-sidebar";
import { AdminTopbar } from "@/components/admin/shell/admin-topbar";
import { SubmitButton } from "@/components/admin/submit-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { requireAdminSession } from "@/lib/auth/dal";
import { getContactMessageRepository, getPortfolioRepository } from "@/lib/db/repositories";

import { logout } from "../login/actions";

// Every page here sits behind an admin-only auth check and reads live data
// (unread message count, table contents) — it should never be attempted as
// a static build-time page. Without this, `next build` tries to prerender
// these routes anyway, and the auth/DB calls made during that attempt can
// hang the build (see the "took more than 60 seconds" failures this fixes).
export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdminSession();

  let unreadCount = 0;
  try {
    unreadCount = (await getContactMessageRepository().list()).filter(
      (message) => !message.read
    ).length;
  } catch (error) {
    console.warn(
      "[admin] failed to load unread message count:",
      error instanceof Error ? error.message : error
    );
  }

  const { brand } = await getPortfolioRepository().getSiteConfig();

  const footer = (
    <div className="flex items-center gap-2">
      <ThemeToggle />
      <form action={logout} className="flex-1">
        <SubmitButton variant="outline" size="sm" className="w-full" pendingLabel="Logging out…">
          <LogOut aria-hidden />
          Log out
        </SubmitButton>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      <AdminSidebar brand={brand} unreadCount={unreadCount} footer={footer} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar />
        <main className="flex-1 overflow-x-auto px-6 py-8 lg:px-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
