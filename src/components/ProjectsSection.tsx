import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, ProjectCaseStudy } from '../data/portfolioData';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
}

type FilterOption = 'All Systems' | 'AI & Agents' | 'Fintech & Backend';

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ onSelectProject }) => {
  const [filter, setFilter] = useState<FilterOption>('All Systems');

  const visibleProjects =
    filter === 'All Systems'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="projects" className="mx-auto max-w-[1360px] px-6 py-20 border-b border-white/[0.08]">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#F59E0B]">Selected Products &amp; Systems</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#F4F4F6]">
            From National Programs to Active Testing
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9CA3AF]">
            Products and engineering builds developed collaboratively and independently
            over the past three years, taking ideas from early architecture to real-world
            iteration.
          </p>
        </div>

        {/* Interactive filter segmented control */}
        <div
          role="tablist"
          aria-label="Filter projects by domain"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-[#12141A] p-1 border border-white/[0.08]"
        >
          {(['All Systems', 'AI & Agents', 'Fintech & Backend'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab
                  ? 'bg-[#F59E0B] text-[#090A0D]'
                  : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {visibleProjects.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#12141A] p-7 transition-colors hover:border-[#F59E0B]/45"
          >
            <div>
              {/* Zero-pill metadata line */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9CA3AF]">
                <span className="text-[#F59E0B]">{project.index}</span>
                <span aria-hidden="true">·</span>
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.status}</span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#F4F4F6] group-hover:text-[#FBBF24] transition-colors">
                {project.title}
              </h3>

              <p className="mt-3 text-[15px] leading-relaxed text-[#D1D5DB]">
                {project.summary}
              </p>

              <p className="mt-4 text-xs leading-relaxed text-[#9CA3AF]">
                <span className="font-medium text-[#D1D5DB]">Architecture: </span>
                {project.architecture}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
              <span className="font-mono text-xs text-[#9CA3AF] truncate">
                {project.stack}
              </span>
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24] hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
