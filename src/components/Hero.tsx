import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

/**
 * Editorial hero statement aligned to the 880px Swiss monograph grid.
 */
export function Hero() {
  return (
    <section id="top" className="border-b border-line">
      <div className="mx-auto max-w-[880px] px-6 py-24 sm:py-32">
        {/* Top metadata line */}
        <div className="mb-7 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full bg-signal"
          />
          <span>{PORTFOLIO_DATA.identity.locationLabel}</span>
        </div>

        {/* Architectural headline */}
        <h1
          style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
          className="font-medium leading-[1.08] tracking-[-0.035em] text-ink"
        >
          {PORTFOLIO_DATA.identity.headline}
        </h1>

        {/* Tight 2-sentence engineering overview */}
        <p className="mt-6 max-w-[60ch] text-[15px] leading-[1.65] text-secondary sm:text-base">
          {PORTFOLIO_DATA.identity.subcopy}
        </p>

        {/* Minimal action row */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded bg-ink px-4 py-2.5 text-[13px] font-medium text-canvas transition-opacity hover:opacity-90"
            >
              <span>Selected Work</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>

            <a
              href={PORTFOLIO_DATA.links.resumePdf}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-line px-4 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-line-hover hover:bg-surface"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
            </a>
          </div>

          <div className="flex items-center gap-5 text-[13px] text-secondary">
            <a
              href={PORTFOLIO_DATA.links.github}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-ink"
            >
              GitHub
            </a>
            <a
              href={PORTFOLIO_DATA.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-ink"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${PORTFOLIO_DATA.links.email}`}
              className="transition-colors hover:text-ink"
            >
              Email
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
