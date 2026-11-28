import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectEntry } from '../data/portfolio';

interface ProjectDrawerProps {
  project: ProjectEntry | null;
  onClose: () => void;
}

/**
 * Right-aligned architectural dossier drawer with focus trapping and Escape dismissal.
 */
export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the drawer container or first focusable button
    const focusTimer = window.setTimeout(() => {
      const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      firstFocusable?.focus();
    }, 10);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [onClose, project]);

  if (!project) return null;

  const handleDemoNavigation = (url: string) => {
    if (url.startsWith('#')) {
      onClose();
      requestAnimationFrame(() => {
        document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div
        ref={drawerRef}
        className="relative z-10 flex h-full w-full max-w-[560px] flex-col overflow-y-auto border-l border-line bg-canvas shadow-2xl"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas/95 px-6 py-4 backdrop-blur-sm">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {project.index} · {project.domain} · {project.year}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project dossier"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-line text-secondary transition-colors hover:border-line-hover hover:text-ink"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-8 px-6 py-8">
          <div>
            <h2
              id="drawer-project-title"
              className="text-2xl font-medium tracking-[-0.025em] text-ink"
            >
              {project.title}
            </h2>
            <p className="mt-2 text-[15px] leading-[1.65] text-secondary">{project.summary}</p>
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              01 / Problem Statement &amp; Context
            </h3>
            <p className="mt-3 text-[15px] leading-[1.65] text-secondary">
              {project.problemStatement}
            </p>
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              02 / System Architecture &amp; Approach
            </h3>
            <ul className="mt-3 space-y-3">
              {project.architecture.map((item, idx) => (
                <li key={item} className="flex gap-3 text-[14px] leading-relaxed text-secondary">
                  <span className="font-mono text-xs tabular-nums text-muted">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              03 / Core Stack
            </h3>
            <p className="mt-3 font-mono text-xs leading-relaxed text-ink">
              {project.stack.join(' · ')}
            </p>
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              04 / Key Technical Outcomes
            </h3>
            <ul className="mt-3 space-y-2.5">
              {project.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-2.5 text-[14px] leading-relaxed text-secondary">
                  <span aria-hidden="true" className="text-signal">
                    —
                  </span>
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="border-t border-line pt-4 font-mono text-[11px] text-muted">
            {project.linkNote}
          </p>
        </div>

        {/* Footer links */}
        <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-line bg-canvas/95 px-6 py-4 backdrop-blur-sm">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded bg-ink px-4 py-2 text-xs font-medium text-canvas transition-opacity hover:opacity-90"
          >
            <span>GitHub Repository</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>

          {project.demoUrl && (
            project.demoUrl.startsWith('#') ? (
              <button
                type="button"
                onClick={() => handleDemoNavigation(project.demoUrl!)}
                className="inline-flex items-center gap-1.5 rounded border border-line px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-line-hover hover:bg-surface"
              >
                <span>{project.demoLabel ?? 'Live Demo'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-signal" strokeWidth={1.5} />
              </button>
            ) : (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-line px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-line-hover hover:bg-surface"
              >
                <span>{project.demoLabel ?? 'Colab / Demo'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
              </a>
            )
          )}
        </div>
      </div>
    </div>
  );
}
