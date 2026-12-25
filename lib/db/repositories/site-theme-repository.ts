import type { LightThemeColors } from "@/lib/theme/light-theme";

/** The admin-chosen light-mode palette (a singleton row). */
export interface SiteThemeRepository {
  /** The saved palette, or the defaults when nothing has been saved. */
  getLightTheme(): Promise<LightThemeColors>;
  saveLightTheme(colors: LightThemeColors): Promise<void>;
}
