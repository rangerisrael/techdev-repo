import {
  Activity,
  AtSign,
  Brain,
  Briefcase,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  Link2,
  Palette,
  PenSquare,
  Settings2,
  type LucideIcon,
} from "lucide-react";

/**
 * Single source of truth for the admin's sections: the sidebar, the top
 * bar's page title and "view on site" link, and the overview cards all
 * read from here, so a new section only needs adding once.
 */
export interface AdminSection {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Where this content appears on the public site. */
  publicHref: string;
}

export interface AdminSectionGroup {
  label: string;
  sections: AdminSection[];
}

export const ADMIN_OVERVIEW: AdminSection = {
  href: "/admin",
  label: "Overview",
  description: "Everything at a glance.",
  icon: LayoutDashboard,
  publicHref: "/",
};

export const ADMIN_SECTION_GROUPS: AdminSectionGroup[] = [
  {
    label: "Homepage",
    sections: [
      { href: "/admin/site-config", label: "Site config", description: "Brand, headline, buttons, footer and contact note.", icon: Settings2, publicHref: "/" },
      { href: "/admin/nav-links", label: "Nav links", description: "The links in the header menu.", icon: Link2, publicHref: "/" },
      { href: "/admin/status-items", label: "Status items", description: "The \"current status\" panel in the hero.", icon: Activity, publicHref: "/" },
      { href: "/admin/stack-layers", label: "Stack layers", description: "The \"How it's put together\" cards.", icon: Layers, publicHref: "/#stack" },
      { href: "/admin/projects", label: "Projects", description: "Entries in the Work section.", icon: FolderKanban, publicHref: "/#work" },
      { href: "/admin/experience", label: "Experience", description: "Your career timeline.", icon: Briefcase, publicHref: "/#experience" },
      { href: "/admin/contact-links", label: "Contact links", description: "Links in the contact section.", icon: AtSign, publicHref: "/#contact" },
    ],
  },
  {
    label: "Writing",
    sections: [
      { href: "/admin/blog", label: "Blog", description: "Articles, comments and reactions.", icon: PenSquare, publicHref: "/blog" },
      { href: "/admin/brain", label: "My brain", description: "Notes, TILs, snippets and resources.", icon: Brain, publicHref: "/brain" },
    ],
  },
  {
    label: "Site",
    sections: [
      { href: "/admin/theme", label: "Theme", description: "Light-mode colours across the site.", icon: Palette, publicHref: "/" },
      { href: "/admin/messages", label: "Messages", description: "What visitors sent through the contact form.", icon: Inbox, publicHref: "/#contact" },
    ],
  },
];

const ALL_SECTIONS = [ADMIN_OVERVIEW, ...ADMIN_SECTION_GROUPS.flatMap((group) => group.sections)];

/** The section a pathname belongs to (longest matching prefix), or the overview. */
export function findAdminSection(pathname: string): AdminSection {
  return (
    ALL_SECTIONS.filter(
      (section) =>
        section.href !== "/admin" &&
        (pathname === section.href || pathname.startsWith(`${section.href}/`))
    ).sort((a, b) => b.href.length - a.href.length)[0] ?? ADMIN_OVERVIEW
  );
}
