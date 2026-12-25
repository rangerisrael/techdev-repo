"use client";

import { AlertTriangle, Check, RotateCcw } from "lucide-react";
import { useActionState, useState, type CSSProperties } from "react";

import { SubmitButton } from "@/components/admin/submit-button";
import { Button } from "@/components/ui/button";
import type { SaveThemeState } from "@/app/admin/(dashboard)/theme/actions";
import {
  DEFAULT_LIGHT_THEME,
  LIGHT_THEME_CONTRAST_PAIRS,
  LIGHT_THEME_FIELDS,
  LIGHT_THEME_PRESETS,
  contrastRatio,
  isHexColor,
  lightThemeVariables,
  type LightThemeColors,
  type LightThemeKey,
} from "@/lib/theme/light-theme";
import { cn } from "@/lib/utils";

const SWATCH_KEYS: LightThemeKey[] = ["background", "primary", "accent", "foreground"];

function sameColors(a: LightThemeColors, b: LightThemeColors): boolean {
  return LIGHT_THEME_FIELDS.every(({ key }) => a[key] === b[key]);
}

export function LightThemeEditor({
  initialColors,
  action,
}: {
  initialColors: LightThemeColors;
  action: (prev: SaveThemeState, formData: FormData) => Promise<SaveThemeState>;
}) {
  const [colors, setColors] = useState(initialColors);
  // Text typed into the hex boxes, kept separately so a half-typed value
  // doesn't overwrite the colour until it's a complete #rrggbb.
  const [drafts, setDrafts] = useState<Partial<Record<LightThemeKey, string>>>({});
  const [state, formAction] = useActionState(action, { status: "idle" });

  function setColor(key: LightThemeKey, value: string) {
    setColors((current) => ({ ...current, [key]: value.toLowerCase() }));
    setDrafts((current) => ({ ...current, [key]: undefined }));
  }

  function applyPalette(palette: LightThemeColors) {
    setColors(palette);
    setDrafts({});
  }

  const lowContrast = LIGHT_THEME_CONTRAST_PAIRS.map((pair) => ({
    ...pair,
    ratio: contrastRatio(colors[pair.text], colors[pair.on]),
  })).filter(({ ratio }) => ratio < 4.5);

  return (
    <form action={formAction} className="grid max-w-6xl gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-6">
        <section className="space-y-2.5">
          <h2 className="text-sm font-medium text-foreground">Presets</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {LIGHT_THEME_PRESETS.map((preset) => {
              const active = sameColors(colors, preset.colors);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPalette(preset.colors)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border p-3 text-left text-sm transition-colors",
                    active ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-foreground/30"
                  )}
                >
                  <span className="font-medium text-foreground">{preset.name}</span>
                  <span className="flex -space-x-1.5" aria-hidden>
                    {SWATCH_KEYS.map((key) => (
                      <span
                        key={key}
                        className="h-5 w-5 rounded-full border border-black/10"
                        style={{ background: preset.colors[key] }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-sm font-medium text-foreground">Colours</h2>
          <div className="divide-y divide-border rounded-lg border border-border">
            {LIGHT_THEME_FIELDS.map(({ key, label, hint }) => {
              const draft = drafts[key];
              const draftInvalid = draft !== undefined && !isHexColor(draft);
              return (
                <div key={key} className="flex items-center gap-3 px-3 py-2.5">
                  <input
                    type="color"
                    aria-label={`${label} colour picker`}
                    value={colors[key]}
                    onChange={(event) => setColor(key, event.target.value)}
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`hex-${key}`} className="block text-sm text-foreground">
                      {label}
                    </label>
                    <p className="truncate text-xs text-muted-foreground">{hint}</p>
                  </div>
                  <input
                    id={`hex-${key}`}
                    value={draft ?? colors[key]}
                    onChange={(event) => {
                      const value = event.target.value.trim();
                      if (isHexColor(value)) setColor(key, value);
                      else setDrafts((current) => ({ ...current, [key]: value }));
                    }}
                    aria-invalid={draftInvalid || undefined}
                    spellCheck={false}
                    className="h-8 w-24 rounded-md border border-input bg-background px-2 font-mono text-xs text-foreground uppercase outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                  />
                  {/* The submitted value is always the last valid colour. */}
                  <input type="hidden" name={key} value={colors[key]} />
                </div>
              );
            })}
          </div>
        </section>

        {lowContrast.length > 0 ? (
          <div
            role="status"
            className="flex gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-foreground"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
            <div>
              <p className="font-medium">Some text may be hard to read</p>
              <ul className="mt-1 list-disc pl-4 text-xs text-muted-foreground">
                {lowContrast.map(({ label, ratio }) => (
                  <li key={label}>
                    {label}: {ratio.toFixed(1)}:1 (aim for at least 4.5:1)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <SubmitButton pendingLabel="Saving…">Save theme</SubmitButton>
          <Button
            type="button"
            variant="outline"
            onClick={() => applyPalette(initialColors)}
            disabled={sameColors(colors, initialColors)}
          >
            Undo changes
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => applyPalette(DEFAULT_LIGHT_THEME)}
            disabled={sameColors(colors, DEFAULT_LIGHT_THEME)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset to default
          </Button>
          {state.status !== "idle" ? (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className={cn(
                "flex items-center gap-1.5 text-sm",
                state.status === "error" ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {state.status === "saved" ? <Check className="h-4 w-4" aria-hidden /> : null}
              {state.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <h2 className="mb-2.5 text-sm font-medium text-foreground">Preview</h2>
        <ThemePreview colors={colors} />
      </div>
    </form>
  );
}

/** A miniature of the homepage hero, painted with the chosen colours. */
function ThemePreview({ colors }: { colors: LightThemeColors }) {
  const style = { ...lightThemeVariables(colors), colorScheme: "light" } as CSSProperties;

  return (
    <div
      style={style}
      className="relative isolate overflow-hidden rounded-xl border border-border bg-background p-6 text-foreground shadow-sm"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-amber/20 blur-3xl" />
      </div>

      <div className="mb-6 flex items-center justify-between border-b border-border pb-3">
        <span className="text-sm font-semibold">TechDev</span>
        <span className="flex gap-3 font-mono text-[11px] text-muted-foreground">
          <span>Work</span>
          <span>Blog</span>
          <span className="text-primary">My brain</span>
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="mb-2 font-mono text-[11px] text-amber">{"// full-stack developer"}</p>
          <p className="mb-2 font-heading text-2xl leading-tight font-bold tracking-tight">
            Builds the systems <span className="text-primary">behind the interface.</span>
          </p>
          <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
            Secondary text looks like this — descriptions, captions and dates.
          </p>
          <div className="flex gap-2">
            <span className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
              See recent work
            </span>
            <span className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium">
              Get in touch
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3 font-mono text-[11px]">
          <p className="mb-2 flex items-center gap-1.5 text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            current status
          </p>
          {[
            ["role", "Full-Stack"],
            ["focus", "marketplaces"],
            ["stack", "Node · TS"],
          ].map(([label, value]) => (
            <p key={label} className="flex justify-between border-t border-border py-1.5">
              <span className="text-muted-foreground">{label}</span>
              <span>{value}</span>
            </p>
          ))}
          <p className="mt-1 rounded bg-muted px-2 py-1 text-muted-foreground">soft surface</p>
        </div>
      </div>
    </div>
  );
}
