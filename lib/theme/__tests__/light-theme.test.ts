import { describe, expect, it } from "vitest";

import {
  DEFAULT_LIGHT_THEME,
  LIGHT_THEME_CONTRAST_PAIRS,
  LIGHT_THEME_PRESETS,
  buildLightThemeCss,
  contrastRatio,
  normalizeLightTheme,
} from "../light-theme";

describe("normalizeLightTheme", () => {
  it("falls back to defaults for missing or malformed input", () => {
    expect(normalizeLightTheme(null)).toEqual(DEFAULT_LIGHT_THEME);
    expect(normalizeLightTheme("nope")).toEqual(DEFAULT_LIGHT_THEME);
  });

  it("keeps valid hex colours (lower-cased) and drops anything else", () => {
    const result = normalizeLightTheme({
      primary: "#2F6FDC",
      background: "red",
      foreground: "#fff",
      card: "#ffffff;}body{display:none",
    });
    expect(result.primary).toBe("#2f6fdc");
    expect(result.background).toBe(DEFAULT_LIGHT_THEME.background);
    expect(result.foreground).toBe(DEFAULT_LIGHT_THEME.foreground);
    expect(result.card).toBe(DEFAULT_LIGHT_THEME.card);
  });
});

describe("buildLightThemeCss", () => {
  it("emits nothing for the default theme", () => {
    expect(buildLightThemeCss(DEFAULT_LIGHT_THEME)).toBe("");
  });

  it("scopes overrides to light mode and derives related variables", () => {
    const css = buildLightThemeCss({ ...DEFAULT_LIGHT_THEME, primary: "#2f6fdc", accent: "#4f5fe0" });
    expect(css.startsWith("html:not(.dark){")).toBe(true);
    expect(css).toContain("--primary:#2f6fdc");
    expect(css).toContain("--ring:#2f6fdc");
    expect(css).toContain("--amber:#4f5fe0");
    expect(css).not.toMatch(/[<>]/);
  });
});

describe("contrastRatio", () => {
  it("matches known WCAG values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });

  it.each(LIGHT_THEME_PRESETS)("preset $name keeps every text pair at WCAG AA", ({ colors }) => {
    for (const { text, on } of LIGHT_THEME_CONTRAST_PAIRS) {
      expect(contrastRatio(colors[text], colors[on])).toBeGreaterThanOrEqual(4.5);
    }
  });
});
