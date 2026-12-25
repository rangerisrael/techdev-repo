/**
 * Decorative orbit rings behind the hero avatar (the page-wide glows and dot
 * grid live in PageBackground). Purely visual — hidden from assistive tech
 * and ignores pointer events. Colours come from theme tokens, so it adapts to
 * light and dark mode. Spans the full viewport width even though the hero sits
 * inside the page's max-width container.
 */
export function HeroBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden"
    >
      {/* Orbit rings behind the avatar (desktop layout) */}
      <div className="absolute top-[42%] left-[calc(50%+330px)] hidden h-160 w-160 -translate-x-1/2 -translate-y-1/2 lg:block">
        <svg viewBox="0 0 640 640" className="h-full w-full text-primary">
          <circle cx="320" cy="320" r="300" fill="none" stroke="currentColor" strokeOpacity="0.12" />
          <circle
            cx="320"
            cy="320"
            r="235"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="4 10"
          />
          <circle cx="320" cy="320" r="170" fill="none" stroke="currentColor" strokeOpacity="0.1" />
        </svg>

        {/* Small planets riding the rings, slowly rotating */}
        <div className="absolute inset-0 motion-safe:animate-[spin_60s_linear_infinite]">
          <span className="absolute top-[13.3%] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_12px_2px] shadow-primary/60" />
        </div>
        <div className="absolute inset-0 motion-safe:animate-[spin_90s_linear_infinite_reverse]">
          <span className="absolute bottom-[3.1%] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-amber shadow-[0_0_10px_2px] shadow-amber/60" />
        </div>
      </div>
    </div>
  );
}
