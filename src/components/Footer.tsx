import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface FooterProps {
  copiedEmail: boolean;
  onCopyEmail: () => void;
}

/**
 * Minimal contact section and architectural colophon with live Pune IST clock.
 */
export function Footer({ copiedEmail, onCopyEmail }: FooterProps) {
  const [istTime, setIstTime] = useState(() => getPuneTimeString());

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstTime(getPuneTimeString());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer id="contact" className="mx-auto max-w-[880px] px-6 pb-12 pt-24 sm:pt-28">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          04 / CONTACT
        </div>

        <p className="mt-4 max-w-[46ch] text-xl font-medium leading-snug tracking-[-0.02em] text-ink sm:text-2xl">
          {PORTFOLIO_DATA.contact.closingStatement}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={onCopyEmail}
            className="group inline-flex items-baseline gap-3 border-b border-line pb-1.5 text-left transition-colors hover:border-line-hover"
          >
            <span className="text-lg font-medium tracking-tight text-ink sm:text-xl">
              {PORTFOLIO_DATA.links.email}
            </span>
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
                copiedEmail ? 'text-signal' : 'text-muted group-hover:text-ink'
              }`}
            >
              {copiedEmail ? 'COPIED TO CLIPBOARD' : 'COPY'}
            </span>
          </button>

          <a
            href={`mailto:${PORTFOLIO_DATA.links.email}`}
            className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-ink"
          >
            <span>mailto</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Bottom colophon bar */}
      <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center">
        <span>© 2026 {PORTFOLIO_DATA.identity.fullName}</span>

        <span className="tabular-nums">
          {istTime} IST · {PORTFOLIO_DATA.identity.coordinates}
        </span>

        <div className="flex items-center gap-4">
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
            href={PORTFOLIO_DATA.links.resumePdf}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-ink"
          >
            Resume
          </a>
        </div>
      </div>
    </footer>
  );
}

function getPuneTimeString(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}
