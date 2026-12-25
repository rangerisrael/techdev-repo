import "server-only";

import type { BlogEngagementRepository } from "./blog-engagement-repository";
import type { BrainNoteRepository } from "./brain-note-repository";
import type { ContactMessageRepository } from "./contact-message-repository";
import { DrizzleBlogEngagementRepository } from "./drizzle-blog-engagement-repository";
import { DrizzleBrainNoteRepository } from "./drizzle-brain-note-repository";
import { DrizzleSiteThemeRepository } from "./drizzle-site-theme-repository";
import type { SiteThemeRepository } from "./site-theme-repository";
import { DrizzleContactMessageRepository } from "./drizzle-contact-message-repository";
import { DrizzlePortfolioAdminRepository } from "./drizzle-portfolio-admin-repository";
import { FallbackPortfolioRepository } from "./fallback-portfolio-repository";
import type { PortfolioAdminRepository } from "./portfolio-admin-repository";
import type { PortfolioRepository } from "./portfolio-repository";

export type { PortfolioRepository } from "./portfolio-repository";
export { DrizzlePortfolioRepository } from "./drizzle-portfolio-repository";
export { FallbackPortfolioRepository } from "./fallback-portfolio-repository";
export type {
  PortfolioAdminRepository,
  SiteConfigInput,
  NavLinkInput,
  StatusItemInput,
  StackLayerInput,
  ProjectInput,
  ExperienceInput,
  ContactLinkInput,
  BlogPostInput,
} from "./portfolio-admin-repository";
export { DrizzlePortfolioAdminRepository } from "./drizzle-portfolio-admin-repository";
export type { ContactMessageRepository } from "./contact-message-repository";
export { DrizzleContactMessageRepository } from "./drizzle-contact-message-repository";
export type { BlogCommentInput, BlogEngagementRepository } from "./blog-engagement-repository";
export { DrizzleBlogEngagementRepository } from "./drizzle-blog-engagement-repository";
export type { BrainNoteRepository } from "./brain-note-repository";
export { DrizzleBrainNoteRepository } from "./drizzle-brain-note-repository";
export type { SiteThemeRepository } from "./site-theme-repository";
export { DrizzleSiteThemeRepository } from "./drizzle-site-theme-repository";

/**
 * Composition root for the portfolio DAL. Pages/Server Components should
 * call this instead of `new DrizzlePortfolioRepository()` directly, so the
 * concrete implementation stays swappable in one place (Dependency
 * Inversion). Returns a `FallbackPortfolioRepository`, which reads from
 * Drizzle/Supabase but falls back to the static content in
 * lib/data/portfolio-data.ts when `DATABASE_URL` is unset or the database
 * is unreachable.
 */
export function getPortfolioRepository(): PortfolioRepository {
  return new FallbackPortfolioRepository();
}

/**
 * Composition root for the admin (write-side) DAL, used only by
 * app/admin/**. No fallback here on purpose — see
 * PortfolioAdminRepository's doc comment.
 */
export function getPortfolioAdminRepository(): PortfolioAdminRepository {
  return new DrizzlePortfolioAdminRepository();
}

/**
 * Composition root for visitor contact messages — written by the public
 * contact form, read/managed by the admin dashboard.
 */
export function getContactMessageRepository(): ContactMessageRepository {
  return new DrizzleContactMessageRepository();
}

/**
 * Composition root for visitor blog engagement (comments, reactions,
 * views) — written and read entirely from the public blog pages. No
 * fallback: if the database is unreachable there's nothing meaningful to
 * fall back to, so callers handle the failure themselves.
 */
export function getBlogEngagementRepository(): BlogEngagementRepository {
  return new DrizzleBlogEngagementRepository();
}

/**
 * Composition root for "My brain" notes — authored in the admin, read by
 * the public /brain page (which handles a database failure itself).
 */
export function getBrainNoteRepository(): BrainNoteRepository {
  return new DrizzleBrainNoteRepository();
}

/**
 * Composition root for the admin-chosen light-mode palette. Read on every
 * page by the root layout (via lib/theme/load-light-theme.ts, which falls
 * back to the defaults on failure) and written from /admin/theme.
 */
export function getSiteThemeRepository(): SiteThemeRepository {
  return new DrizzleSiteThemeRepository();
}
