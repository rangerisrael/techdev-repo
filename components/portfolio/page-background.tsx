/**
 * Decorative backdrop for a whole page: soft gradient glows spread down the
 * page (alternating sides, so every section gets some colour) over a faint
 * dot grid. Purely visual — hidden from assistive tech, ignores pointer
 * events. Colours come from theme tokens, so it adapts to light and dark mode.
 *
 * The parent must be `relative isolate` (so `-z-10` stays above the parent's
 * own background) and should clip horizontal overflow (`overflow-x-clip`).
 */
const GLOWS = [
  "top-[-8rem] right-[-10%] h-130 w-130 bg-primary/20 sm:right-[5%]",
  "top-[18%] left-[-15%] h-120 w-120 bg-amber/12 sm:left-[-5%]",
  "top-[38%] right-[-15%] h-140 w-140 bg-primary/15 sm:right-[-5%]",
  "top-[58%] left-[-10%] h-120 w-120 bg-primary/12 sm:left-[0%]",
  "top-[75%] right-[-10%] h-120 w-120 bg-amber/10 sm:right-[5%]",
  "bottom-[-6rem] left-1/2 h-110 w-[70%] -translate-x-1/2 bg-primary/15",
];

export function PageBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {GLOWS.map((position) => (
        <div key={position} className={`absolute rounded-full blur-[120px] ${position}`} />
      ))}

      {/* Dot grid, faded towards the left and right edges */}
      <svg className="absolute inset-0 h-full w-full text-foreground/7 mask-[linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
        <defs>
          <pattern id="page-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#page-dots)" />
      </svg>
    </div>
  );
}
