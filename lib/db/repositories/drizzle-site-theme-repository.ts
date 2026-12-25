import "server-only";

import { asc, eq } from "drizzle-orm";

import { type Database, getDb } from "../client";
import { siteThemeTable } from "../schema";
import type { SiteThemeRepository } from "./site-theme-repository";
import { normalizeLightTheme, type LightThemeColors } from "@/lib/theme/light-theme";

export class DrizzleSiteThemeRepository implements SiteThemeRepository {
  constructor(private readonly db: Database = getDb()) {}

  async getLightTheme(): Promise<LightThemeColors> {
    const [row] = await this.db
      .select({ light: siteThemeTable.light })
      .from(siteThemeTable)
      .orderBy(asc(siteThemeTable.id))
      .limit(1);
    return normalizeLightTheme(row?.light);
  }

  async saveLightTheme(colors: LightThemeColors): Promise<void> {
    const light = normalizeLightTheme(colors);
    const [row] = await this.db
      .select({ id: siteThemeTable.id })
      .from(siteThemeTable)
      .orderBy(asc(siteThemeTable.id))
      .limit(1);

    if (row) {
      await this.db
        .update(siteThemeTable)
        .set({ light, updatedAt: new Date() })
        .where(eq(siteThemeTable.id, row.id));
    } else {
      await this.db.insert(siteThemeTable).values({ light });
    }
  }
}
