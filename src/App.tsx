import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_DATA, type ProjectEntry } from './data/portfolio';
import { Navbar, type ThemeMode } from './components/Navbar';
import { Hero } from './components/Hero';
import { KinematicsInstrument } from './components/KinematicsInstrument';
import { WorkSection } from './components/WorkSection';
import { ProjectDrawer } from './components/ProjectDrawer';
import { BackgroundSection } from './components/BackgroundSection';
import { CommandMenu } from './components/CommandMenu';
import { Footer } from './components/Footer';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    const current = document.documentElement.getAttribute('data-theme');
    return current === 'light' ? 'light' : 'dark';
  });

  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('shameet-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleCopyEmail = useCallback(() => {
    const email = PORTFOLIO_DATA.links.email;
    const markCopied = () => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(markCopied, markCopied);
    } else {
      markCopied();
    }
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenCommandMenu={() => setCommandOpen(true)}
      />

      <main>
        <Hero />
        <KinematicsInstrument />
        <WorkSection onSelectProject={setSelectedProject} />
        <BackgroundSection />
      </main>

      <Footer copiedEmail={copiedEmail} onCopyEmail={handleCopyEmail} />

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CommandMenu
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onCopyEmail={handleCopyEmail}
      />
    </div>
  );
}

export default App;
