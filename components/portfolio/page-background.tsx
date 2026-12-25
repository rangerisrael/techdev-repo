/**
 * Decorative backdrop for a whole page. Purely visual — hidden from
 * assistive tech, ignores pointer events. Colours come from theme tokens
 * (--primary, --amber/accent), so it follows the admin-chosen light theme.
 *
 * - Light mode: an edge-free gradient mesh on the first screen (strongest
 *   top-right and bottom-right, behind the avatar side), quieter glows down
 *   the page, and a faint grain texture.
 * - Dark mode: blurred glows spread down the page over a faint dot grid.
 *
 * The parent must be `relative isolate` (so `-z-10` stays above the parent's
 * own background) and should clip horizontal overflow (`overflow-x-clip`).
 */
const DARK_GLOWS = [
  "top-[-8rem] right-[-10%] h-130 w-130 bg-primary/20 sm:right-[5%]",
  "top-[18%] left-[-15%] h-120 w-120 bg-amber/12 sm:left-[-5%]",
  "top-[38%] right-[-15%] h-140 w-140 bg-primary/15 sm:right-[-5%]",
  "top-[58%] left-[-10%] h-120 w-120 bg-primary/12 sm:left-[0%]",
  "top-[75%] right-[-10%] h-120 w-120 bg-amber/10 sm:right-[5%]",
  "bottom-[-6rem] left-1/2 h-110 w-[70%] -translate-x-1/2 bg-primary/15",
];

const mix = (token: string, percent: number) =>
  `color-mix(in oklab, var(${token}) ${percent}%, transparent)`;

/**
 * Light-mode "mesh" for the first screen: overlapping radial gradients with
 * no hard edges, weighted to the right and the corners so the colour sits
 * behind the avatar side and never fights the headline. Inline styles (not
 * Tailwind classes) so it renders correctly even from a stale stylesheet.
 */
const LIGHT_HERO_MESH = [
  `radial-gradient(55% 60% at 88% 8%, ${mix("--primary", 26)}, transparent 70%)`,
  `radial-gradient(40% 45% at 100% 78%, ${mix("--amber", 55)}, transparent 72%)`,
  `radial-gradient(35% 40% at 70% 62%, ${mix("--primary", 14)}, transparent 70%)`,
  `radial-gradient(45% 40% at 6% 4%, rgb(255 255 255 / 0.85), transparent 70%)`,
  `radial-gradient(40% 35% at 18% 96%, ${mix("--primary", 10)}, transparent 70%)`,
].join(", ");

/** Quieter glows further down the page, alternating sides. */
const LIGHT_LOWER_GLOWS: { top: string; side: "left" | "right"; token: string; percent: number }[] = [
  { top: "115vh", side: "left", token: "--primary", percent: 14 },
  { top: "185vh", side: "right", token: "--amber", percent: 18 },
  { top: "255vh", side: "left", token: "--primary", percent: 12 },
  { top: "325vh", side: "right", token: "--primary", percent: 14 },
];

/** Tiny fractal-noise tile used for the film-grain texture. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function PageBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Light mode */}
      <div className="absolute inset-0 dark:hidden">
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: "125vh",
            backgroundImage: LIGHT_HERO_MESH,
            maskImage: "linear-gradient(to bottom, black 65%, transparent)",
          }}
        />

        {LIGHT_LOWER_GLOWS.map(({ top, side, token, percent }) => (
          <div
            key={top}
            className="absolute"
            style={{
              top,
              [side]: "-20vw",
              width: "max(60vw, 560px)",
              height: "max(60vw, 560px)",
              backgroundImage: `radial-gradient(closest-side, ${mix(token, percent)}, transparent)`,
            }}
          />
        ))}

        {/* Film grain */}
        {/* Opacity and blend are inline on purpose: if the stylesheet is ever
            stale or missing, the noise tile must still stay a faint texture
            rather than covering the page. */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: GRAIN,
            backgroundSize: "180px 180px",
            opacity: 0.05,
            mixBlendMode: "multiply",
          }}
        />
      </div>

      {/* Dark mode */}
      <div className="absolute inset-0 hidden dark:block">
        {DARK_GLOWS.map((position) => (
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
    </div>
  );
}
