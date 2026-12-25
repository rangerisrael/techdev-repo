import { ArrowRight } from "lucide-react";
import Image from "next/image";

import avatar from "@/public/avatar.jpeg";
import { buttonVariants } from "@/components/ui/button";
import { HeroBackground } from "@/components/portfolio/hero-background";
import { FadeIn } from "@/components/portfolio/fade-in";
import { StatusPanel } from "@/components/portfolio/status-panel";
import type { SiteConfig, StatusItem } from "@/lib/types/portfolio";

interface HeroSectionProps {
  config: SiteConfig;
  statusItems: StatusItem[];
}

/**
 * Splits the headline so one phrase can be coloured with the primary
 * colour. Wrap the phrase in *asterisks* in Admin → Site config to choose
 * it; otherwise the last three words are highlighted.
 */
function splitHeadline(headline: string): { lead: string; highlight: string } {
  const marked = headline.match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (marked) return { lead: marked[1], highlight: `${marked[2]}${marked[3]}` };

  const words = headline.trim().split(/\s+/);
  if (words.length <= 4) return { lead: headline, highlight: "" };
  return { lead: `${words.slice(0, -3).join(" ")} `, highlight: words.slice(-3).join(" ") };
}

export function HeroSection({ config, statusItems }: HeroSectionProps) {
  const headline = splitHeadline(config.headline);

  return (
    <header className="relative isolate grid grid-cols-1 items-start gap-12 lg:items-center py-14 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
      <HeroBackground />
      <FadeIn>
        <p className="mb-4.5 font-mono text-[13px] text-amber">{config.kicker}</p>
        <h1 className="mb-5 font-heading text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[54px] lg:text-[64px]">
          {headline.lead}
          {headline.highlight ? <span className="text-primary">{headline.highlight}</span> : null}
        </h1>
        <p className="mb-8 max-w-[46ch] text-lg text-muted-foreground">
          {config.subheadline}
        </p>
        <div className="flex flex-wrap gap-3.5">
          <a
            href={config.primaryCta.href}
            className={buttonVariants({ size: "lg" })}
          >
            {config.primaryCta.label}
            <ArrowRight
              className="group-hover/button:translate-x-0.5 motion-reduce:group-hover/button:translate-x-0"
              aria-hidden
            />
          </a>
          <a
            href={config.secondaryCta.href}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            {config.secondaryCta.label}
          </a>
        </div>
      </FadeIn>

      <FadeIn delay={0.15} className="flex flex-col gap-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-line bg-card shadow-[0_20px_60px_-20px] shadow-primary/40">
          <Image
            src={avatar}
            alt="Portrait illustration of Israel"
            fill
            preload
            sizes="(min-width: 1024px) 400px, 100vw"
            className="object-cover object-[center_30%]"
          />
        </div>
        <StatusPanel items={statusItems} />
      </FadeIn>
    </header>
  );
}
