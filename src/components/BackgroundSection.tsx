import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

/**
 * Asymmetric 2-column Swiss layout pairing technical disciplines with a chronological ledger.
 */
export function BackgroundSection() {
  return (
    <section id="background" className="border-b border-line">
      <div className="mx-auto max-w-[880px] px-6 py-24 sm:py-28">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-12">
          {/* Left 5 columns: Disciplines */}
          <div className="md:col-span-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              02 / DISCIPLINES
            </div>

            <div className="mt-8 space-y-8">
              {PORTFOLIO_DATA.disciplines.map((item) => (
                <div key={item.title} className="space-y-2">
                  <h3 className="text-[15px] font-medium text-ink">{item.title}</h3>
                  <p className="text-[14px] leading-relaxed text-secondary">{item.prose}</p>
                  <p className="font-mono text-[11px] leading-relaxed text-muted">{item.terms}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 7 columns: Chronological Ledger */}
          <div className="md:col-span-7">
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              03 / CREDENTIALS &amp; EDUCATION
            </div>

            <div className="mt-8 border-t border-line">
              {PORTFOLIO_DATA.credentials.map((row) => (
                <div
                  key={row.title}
                  className="grid grid-cols-12 gap-3 border-b border-line py-5"
                >
                  <div className="col-span-3 font-mono text-xs tabular-nums text-muted">
                    {row.date}
                  </div>
                  <div className="col-span-9 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[15px] font-medium text-ink">{row.title}</span>
                      {row.credentialUrl && (
                        <a
                          href={row.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`View credential for ${row.title}`}
                          className="shrink-0 text-muted transition-colors hover:text-signal"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                    <div className="text-[13px] text-secondary">{row.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
