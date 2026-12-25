import "server-only";

import { getSiteThemeRepository } from "@/lib/db/repositories";

import { DEFAULT_LIGHT_THEME, type LightThemeColors } from "./light-theme";

const TIMEOUT_MS = 3000;

/**
 * The saved light-mode palette for the root layout. Every page renders
 * through the layout, so this must never fail or hang the page: on a
 * database error, a missing table or a slow response it quietly returns the
 * default palette (the stylesheet's own colours).
 */
export async function loadLightTheme(): Promise<LightThemeColors> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      getSiteThemeRepository().getLightTheme(),
      new Promise<LightThemeColors>((resolve) => {
        timer = setTimeout(() => {
          console.warn("[theme] light theme load timed out, using defaults");
          resolve(DEFAULT_LIGHT_THEME);
        }, TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    console.warn(
      "[theme] failed to load light theme, using defaults:",
      error instanceof Error ? error.message : error
    );
    return DEFAULT_LIGHT_THEME;
  } finally {
    clearTimeout(timer);
  }
}
