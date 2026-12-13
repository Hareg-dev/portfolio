import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ProjectCaseStudy } from '../data/portfolioData';

interface CaseStudyModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/15 bg-[#12141A] p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9CA3AF]">
              <span className="text-[#F59E0B]">{project.index}</span>
              <span aria-hidden="true">·</span>
              <span>{project.programContext}</span>
            </div>
            <h2
              id="case-study-title"
              className="mt-2 font-display text-2xl md:text-3xl font-semibold text-[#F4F4F6]"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="rounded-lg border border-white/10 bg-[#171A21] p-2 text-[#9CA3AF] hover:text-[#F4F4F6] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6 text-[15px] leading-relaxed text-[#D1D5DB]">
          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
              Overview
            </h3>
            <p className="mt-1.5">{project.summary}</p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
              Problem Space
            </h3>
            <p className="mt-1.5">{project.problem}</p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
              System Architecture
            </h3>
            <p className="mt-1.5">{project.architecture}</p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
              Engineering Highlights
            </h3>
            <ul className="mt-2 space-y-2 text-sm text-[#D1D5DB]">
              {project.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#F59E0B] mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <div className="font-mono text-xs text-[#9CA3AF]">
              Stack: <span className="text-[#F4F4F6]">{project.stack}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
