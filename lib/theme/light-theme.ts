/**
 * Admin-editable light-mode palette. The admin picks a handful of base
 * colours; every other light-mode CSS variable in app/globals.css is derived
 * from them here, so a theme stays internally consistent. Dark mode is not
 * affected (the generated rule is scoped to `html:not(.dark)`).
 *
 * Client-safe (no server imports): used by the admin editor for its live
 * preview and by the root layout to emit the CSS.
 */
export const LIGHT_THEME_FIELDS = [
  { key: "background", label: "Page background", hint: "Behind everything" },
  { key: "foreground", label: "Text", hint: "Headings and body text" },
  { key: "card", label: "Cards", hint: "Panels, cards and inputs" },
  { key: "primary", label: "Primary", hint: "Buttons, links, glows" },
  { key: "primaryForeground", label: "Text on primary", hint: "Button labels" },
  { key: "accent", label: "Accent", hint: "Kicker lines, second glow" },
  { key: "muted", label: "Soft surfaces", hint: "Subtle fills and hovers" },
  { key: "mutedForeground", label: "Secondary text", hint: "Descriptions, captions" },
  { key: "border", label: "Borders", hint: "Lines and outlines" },
] as const;

export type LightThemeKey = (typeof LIGHT_THEME_FIELDS)[number]["key"];
export type LightThemeColors = Record<LightThemeKey, string>;

/** Matches app/globals.css's built-in light theme. */
export const DEFAULT_LIGHT_THEME: LightThemeColors = {
  background: "#f7f5f0",
  foreground: "#1a1b23",
  card: "#ffffff",
  primary: "#3d66c9",
  primaryForeground: "#ffffff",
  accent: "#a86a0a",
  muted: "#efede6",
  mutedForeground: "#64697a",
  border: "#e3e0d6",
};

export const LIGHT_THEME_PRESETS: { id: string; name: string; colors: LightThemeColors }[] = [
  { id: "warm-paper", name: "Warm paper", colors: DEFAULT_LIGHT_THEME },
  {
    id: "sky-blue",
    name: "Sky blue",
    colors: {
      background: "#eef4fd",
      foreground: "#0f2350",
      card: "#ffffff",
      primary: "#2f6fdc",
      primaryForeground: "#ffffff",
      accent: "#4f5fe0",
      muted: "#e3ecf9",
      mutedForeground: "#4d5d7c",
      border: "#d3dfef",
    },
  },
  {
    id: "slate",
    name: "Clean slate",
    colors: {
      background: "#f6f7f9",
      foreground: "#111827",
      card: "#ffffff",
      primary: "#2563eb",
      primaryForeground: "#ffffff",
      accent: "#0f766e",
      muted: "#eceef2",
      mutedForeground: "#5b6474",
      border: "#e1e4ea",
    },
  },
  {
    id: "mint",
    name: "Mint",
    colors: {
      background: "#f1f8f5",
      foreground: "#0f2a22",
      card: "#ffffff",
      primary: "#0b7a56",
      primaryForeground: "#ffffff",
      accent: "#b45309",
      muted: "#e2f0ea",
      mutedForeground: "#4f6a60",
      border: "#d2e5dc",
    },
  },
];

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

/**
 * Reads stored/submitted colours, keeping only valid `#rrggbb` values and
 * filling anything missing or invalid from the default. Never lets an
 * arbitrary string through, since the result is written into a <style> tag.
 */
export function normalizeLightTheme(input: unknown): LightThemeColors {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const result = { ...DEFAULT_LIGHT_THEME };
  for (const { key } of LIGHT_THEME_FIELDS) {
    const value = source[key];
    if (isHexColor(value)) result[key] = value.toLowerCase();
  }
  return result;
}

export function isDefaultLightTheme(colors: LightThemeColors): boolean {
  return LIGHT_THEME_FIELDS.every(({ key }) => colors[key] === DEFAULT_LIGHT_THEME[key]);
}

/** Maps the base colours onto every light-mode CSS variable the UI uses. */
export function lightThemeVariables(colors: LightThemeColors): Record<string, string> {
  const c = normalizeLightTheme(colors);
  return {
    "--background": c.background,
    "--foreground": c.foreground,
    "--card": c.card,
    "--card-foreground": c.foreground,
    "--popover": c.card,
    "--popover-foreground": c.foreground,
    "--primary": c.primary,
    "--primary-foreground": c.primaryForeground,
    "--secondary": c.muted,
    "--secondary-foreground": c.foreground,
    "--muted": c.muted,
    "--muted-foreground": c.mutedForeground,
    "--accent": c.muted,
    "--accent-foreground": c.foreground,
    "--border": c.border,
    "--input": c.border,
    "--ring": c.primary,
    "--sidebar": c.card,
    "--sidebar-foreground": c.foreground,
    "--sidebar-primary": c.primary,
    "--sidebar-primary-foreground": c.primaryForeground,
    "--sidebar-accent": c.muted,
    "--sidebar-accent-foreground": c.foreground,
    "--sidebar-border": c.border,
    "--sidebar-ring": c.primary,
    "--surface-2": c.muted,
    "--amber": c.accent,
  };
}

/**
 * The CSS rule overriding light mode. Empty for the default theme, so the
 * stylesheet's own values apply untouched.
 */
export function buildLightThemeCss(colors: LightThemeColors): string {
  if (isDefaultLightTheme(normalizeLightTheme(colors))) return "";
  const declarations = Object.entries(lightThemeVariables(colors))
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return `html:not(.dark){${declarations}}`;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG contrast ratio between two `#rrggbb` colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Pairs that carry text, checked against WCAG AA (4.5:1) in the admin editor. */
export const LIGHT_THEME_CONTRAST_PAIRS: { text: LightThemeKey; on: LightThemeKey; label: string }[] = [
  { text: "foreground", on: "background", label: "Text on page background" },
  { text: "foreground", on: "card", label: "Text on cards" },
  { text: "mutedForeground", on: "background", label: "Secondary text on page background" },
  { text: "primaryForeground", on: "primary", label: "Button text on primary" },
];
