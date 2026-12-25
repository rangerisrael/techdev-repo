"use server";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/lib/auth/dal";
import { getSiteThemeRepository } from "@/lib/db/repositories";
import {
  DEFAULT_LIGHT_THEME,
  LIGHT_THEME_FIELDS,
  isHexColor,
  type LightThemeColors,
} from "@/lib/theme/light-theme";

export interface SaveThemeState {
  status: "idle" | "saved" | "error";
  message?: string;
}

export async function saveLightTheme(
  _prev: SaveThemeState,
  formData: FormData
): Promise<SaveThemeState> {
  await requireAdminSession();

  const colors = { ...DEFAULT_LIGHT_THEME };
  for (const { key, label } of LIGHT_THEME_FIELDS) {
    const value = String(formData.get(key) ?? "").trim();
    if (!isHexColor(value)) {
      return { status: "error", message: `${label} must be a hex colour like #2f6fdc.` };
    }
    colors[key] = value.toLowerCase() as LightThemeColors[typeof key];
  }

  try {
    await getSiteThemeRepository().saveLightTheme(colors);
  } catch (error) {
    console.error("[theme] save failed:", error instanceof Error ? error.message : error);
    return { status: "error", message: "Couldn't save the theme — check the database connection." };
  }

  // The palette is emitted by the root layout, so every page needs refreshing.
  revalidatePath("/", "layout");
  return { status: "saved", message: "Saved — light mode now uses these colours." };
}
