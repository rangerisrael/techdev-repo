import { jsonb, pgTable, serial, timestamp } from "drizzle-orm/pg-core";

/**
 * Singleton table (the app reads the row with the lowest `id`): the
 * admin-chosen light-mode palette, edited at /admin/theme. `light` holds
 * the base colours (`LightThemeColors`); it's always read through
 * `normalizeLightTheme`, so a missing or malformed value falls back to the
 * stylesheet's defaults rather than breaking the page.
 */
export const siteThemeTable = pgTable("site_theme", {
  id: serial("id").primaryKey(),
  light: jsonb("light").notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type SiteThemeRow = typeof siteThemeTable.$inferSelect;
