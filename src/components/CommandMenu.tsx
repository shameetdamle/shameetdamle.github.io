import { useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import type { ThemeMode } from './Navbar';

interface CommandMenuProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onCopyEmail: () => void;
}

interface CommandAction {
  id: string;
  label: string;
  meta: string;
  run: () => void;
}

/**
 * Minimal Linear-style keyboard command menu (Cmd/Ctrl+K).
 */
export function CommandMenu({
  open,
  onClose,
  theme,
  onToggleTheme,
  onCopyEmail,
}: CommandMenuProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const scrollTo = (selector: string) => {
      onClose();
      requestAnimationFrame(() => {
        document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
      });
    };

    return [
      { id: 'nav-top', label: 'Overview', meta: '#top', run: () => scrollTo('#top') },
      {
        id: 'nav-kinematics',
        label: '2-DOF Kinematics Instrument',
        meta: '#kinematics',
        run: () => scrollTo('#kinematics'),
      },
      { id: 'nav-work', label: 'Selected Work', meta: '#work', run: () => scrollTo('#work') },
      {
        id: 'nav-background',
        label: 'Disciplines & Credentials',
        meta: '#background',
        run: () => scrollTo('#background'),
      },
      { id: 'nav-contact', label: 'Contact', meta: '#contact', run: () => scrollTo('#contact') },
      {
        id: 'act-theme',
        label: theme === 'dark' ? 'Switch to Gallery Paper (Light)' : 'Switch to Matte Obsidian (Dark)',
        meta: 'Theme',
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-email',
        label: `Copy Email (${PORTFOLIO_DATA.links.email})`,
        meta: 'Clipboard',
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'act-resume',
        label: 'Open Resume PDF',
        meta: 'PDF',
        run: () => {
          onClose();
          window.open(PORTFOLIO_DATA.links.resumePdf, '_blank', 'noopener,noreferrer');
        },
      },
    ];
  }, [onClose, onCopyEmail, onToggleTheme, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) => item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (event.key === 'Enter' && filtered[selectedIndex]) {
        event.preventDefault();
        filtered[selectedIndex].run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered, onClose, open, selectedIndex]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24 sm:pt-32"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[520px] overflow-hidden rounded border border-line bg-canvas shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section or run action..."
            aria-label="Filter commands"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <span className="font-mono text-[10px] text-muted">ESC</span>
        </div>

        <div className="max-h-72 overflow-y-auto py-1.5">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center font-mono text-xs text-muted">
              NO MATCHING COMMAND
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.run}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] transition-colors ${
                    active ? 'bg-surface text-ink' : 'text-secondary hover:bg-surface/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-signal' : 'bg-transparent'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-muted">{item.meta}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
