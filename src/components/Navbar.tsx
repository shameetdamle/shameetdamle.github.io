import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

export type ThemeMode = 'dark' | 'light';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenCommandMenu: () => void;
}

const NAV_ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Kinematics', href: '#kinematics' },
  { label: 'Background', href: '#background' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Sticky single-row architectural navigation bar.
 */
export function Navbar({ theme, onToggleTheme, onOpenCommandMenu }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-line transition-colors duration-150 ${
        scrolled ? 'bg-canvas/85 backdrop-blur-md' : 'bg-canvas'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-[880px] items-center justify-between px-6"
      >
        <a
          href="#top"
          className="text-sm font-medium tracking-tight text-ink transition-colors hover:text-secondary"
        >
          {PORTFOLIO_DATA.identity.shortName}
        </a>

        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[13px] text-secondary transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommandMenu}
              aria-label="Open command menu"
              className="inline-flex items-center rounded border border-line px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:border-line-hover hover:text-ink"
            >
              ⌘K
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Gallery Paper (Light)' : 'Matte Obsidian (Dark)'}
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-line text-secondary transition-colors hover:border-line-hover hover:text-ink"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-line text-secondary transition-colors hover:border-line-hover hover:text-ink md:hidden"
            >
              {mobileOpen ? (
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile hairline drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-canvas md:hidden">
          <ul className="mx-auto max-w-[880px] px-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className="border-b border-line last:border-b-0">
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3.5 text-sm text-secondary transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
