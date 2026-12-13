import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Printer, X } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CvModal: React.FC<CvModalProps> = ({ isOpen, onClose }) => {
  const [viewMode, setViewMode] = useState<'pdf' | 'summary'>('pdf');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        id="printable-cv"
        className="relative flex w-full max-w-4xl max-h-[92vh] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#12141A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="print-hide flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] px-6 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <h2
                id="cv-modal-title"
                className="font-display text-xl font-semibold text-[#F4F4F6]"
              >
                {PROFILE.name} — Curriculum Vitae
              </h2>
              <p className="font-mono text-xs text-[#9CA3AF]">
                {PROFILE.location} · {PROFILE.phone} · {PROFILE.email}
              </p>
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#090A0D] p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-[#F59E0B] text-[#090A0D]'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                }`}
              >
                PDF Resume
              </button>
              <button
                type="button"
                onClick={() => setViewMode('summary')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'summary'
                    ? 'bg-[#F59E0B] text-[#090A0D]'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                }`}
              >
                Structured View
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={PROFILE.cvPdfUrl}
              download="Abel_Getachew_CV.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#090A0D] hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>

            {viewMode === 'pdf' ? (
              <a
                href={PROFILE.cvPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#171A21] px-3 py-2 text-xs font-medium text-[#D1D5DB] hover:text-[#F4F4F6] transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Tab</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#171A21] px-3 py-2 text-xs font-medium text-[#D1D5DB] hover:text-[#F4F4F6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV view"
              className="rounded-lg border border-white/10 bg-[#171A21] p-2 text-[#9CA3AF] hover:text-[#F4F4F6] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {viewMode === 'pdf' ? (
          <div className="flex-1 bg-[#090A0D] p-4 min-h-[68vh]">
            <object
              data={PROFILE.cvPdfUrl}
              type="application/pdf"
              aria-label="Abel Getachew CV PDF"
              className="h-[68vh] w-full rounded-lg border border-white/10 bg-[#171A21]"
            >
              <iframe
                src={PROFILE.cvPdfUrl}
                title="Abel Getachew CV PDF"
                className="h-[68vh] w-full rounded-lg border border-white/10 bg-[#171A21]"
              />
            </object>
            <p className="mt-2.5 text-center text-xs text-[#9CA3AF]">
              If the PDF preview does not display in your browser,{' '}
              <a
                href={PROFILE.cvPdfUrl}
                download="Abel_Getachew_CV.pdf"
                className="text-[#FBBF24] underline hover:text-[#F59E0B]"
              >
                download Abel_Getachew_CV.pdf directly
              </a>{' '}
              or switch to Structured View above.
            </p>
          </div>
        ) : (
          <div className="overflow-y-auto p-7 md:p-9">
            <div className="border-b border-white/[0.1] pb-5">
              <h3 className="font-display text-2xl md:text-3xl font-semibold text-[#F4F4F6]">
                {PROFILE.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#F59E0B]">
                {PROFILE.role} · {PROFILE.availability}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs text-[#9CA3AF]">
                <span>{PROFILE.location}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.phone}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.email}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.githubHandle}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.linkedinHandle}</span>
              </div>
            </div>

            <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#D1D5DB]">
              <section>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
                  Professional Summary
                </h4>
                <p className="mt-2">
                  Software Engineering student at Bahir Dar University and AI Engineer
                  &amp; Product Builder with approximately three years of independent
                  learning and hands-on software development. Focused on AI/ML
                  engineering, Python and FastAPI backend development, LLM applications,
                  and LangChain agentic systems. Seeking an AI Engineering Internship
                  to contribute to production projects while learning from experienced
                  engineers.
                </p>
              </section>

              <section>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
                  Core Technical Skills
                </h4>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[#F4F4F6]">Backend &amp; APIs: </span>
                    Python, FastAPI, REST API Design, Async Workflows, Pydantic
                  </div>
                  <div>
                    <span className="font-semibold text-[#F4F4F6]">AI &amp; Agents: </span>
                    LangChain Ecosystem, LLM Applications, Agentic Workflows, ML Pipelines
                  </div>
                </div>
              </section>

              <section>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
                  Selected Products &amp; Programs
                </h4>
                <div className="mt-3 space-y-4">
                  {PROJECTS.map((proj) => (
                    <div
                      key={proj.id}
                      className="border-b border-white/[0.06] pb-3 last:border-none"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-semibold text-[#F4F4F6]">{proj.title}</span>
                        <span className="font-mono text-xs text-[#9CA3AF]">
                          {proj.programContext}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#D1D5DB]">{proj.summary}</p>
                      <div className="mt-1 font-mono text-[11px] text-[#9CA3AF]">
                        {proj.stack}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#9CA3AF]">
                  Education
                </h4>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#F4F4F6]">
                    Bahir Dar University — B.Sc. in Software Engineering (In Progress)
                  </span>
                  <span className="font-mono text-xs text-[#9CA3AF]">
                    3+ Years Independent Engineering
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
