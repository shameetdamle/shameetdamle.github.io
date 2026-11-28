import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectEntry, type WorkDomain } from '../data/portfolio';

interface WorkSectionProps {
  onSelectProject: (project: ProjectEntry) => void;
}

const FILTER_TABS: Array<'All' | WorkDomain> = ['All', 'Robotics', 'Vision & ML', 'Automation'];

/**
 * Editorial architectural index of engineering projects separated by 1px hairlines.
 */
export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | WorkDomain>('All');

  const projects = useMemo(() => {
    if (activeFilter === 'All') return PORTFOLIO_DATA.projects;
    return PORTFOLIO_DATA.projects.filter((item) => item.domain === activeFilter);
  }, [activeFilter]);

  return (
    <section id="work" className="border-b border-line">
      <div className="mx-auto max-w-[880px] px-6 py-24 sm:py-28">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              01 / SELECTED WORK
            </div>
            <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-[28px]">
              Engineering Index
            </h2>
          </div>

          <div role="tablist" aria-label="Filter projects by domain" className="flex flex-wrap gap-4">
            {FILTER_TABS.map((tab) => {
              const selected = activeFilter === tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab)}
                  className={`border-b pb-1 font-mono text-xs transition-colors ${
                    selected
                      ? 'border-signal text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline Index List */}
        <div className="border-t border-line">
          {projects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group grid w-full grid-cols-12 items-baseline gap-3 border-b border-line py-6 text-left transition-colors hover:bg-surface/70 sm:px-3"
            >
              <span className="col-span-2 font-mono text-xs tabular-nums text-muted sm:col-span-1">
                {project.index}
              </span>

              <div className="col-span-10 sm:col-span-7">
                <div className="text-[16px] font-medium tracking-tight text-ink transition-transform duration-200 ease-out group-hover:translate-x-1">
                  {project.title}
                </div>
                <p className="mt-1 text-[14px] leading-relaxed text-secondary">
                  {project.summary}
                </p>
              </div>

              <span className="col-span-5 col-start-3 font-mono text-[11px] text-muted sm:col-span-2 sm:col-start-auto sm:text-right">
                {project.domain}
              </span>

              <span className="col-span-5 font-mono text-[11px] tabular-nums text-muted sm:col-span-1 sm:text-right">
                {project.year}
              </span>

              <span className="col-span-2 flex justify-end sm:col-span-1">
                <ArrowUpRight
                  className="h-4 w-4 text-muted transition-colors group-hover:text-signal"
                  strokeWidth={1.5}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
