import React from 'react';
import { STACK_DOMAINS } from '../data/portfolioData';

export const ArchitectureSection: React.FC = () => {
  return (
    <section
      id="architecture"
      className="mx-auto max-w-[1360px] px-6 py-20 border-b border-white/[0.08]"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs text-[#F59E0B]">Technical Focus &amp; Stack</p>
        <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#F4F4F6]">
          Backend Foundations for Agentic AI
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#9CA3AF]">
          I primarily build with Python, FastAPI, and the LangChain ecosystem—focusing
          on turning AI/ML capabilities into reliable, well-structured backend products.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {STACK_DOMAINS.map((domain) => (
          <div
            key={domain.index}
            className="rounded-xl border border-white/[0.08] bg-[#12141A] p-7"
          >
            <div className="font-mono text-xs text-[#F59E0B]">{domain.index}</div>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#F4F4F6]">
              {domain.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              {domain.subtitle}
            </p>

            <div className="mt-6 space-y-4 border-t border-white/[0.08] pt-5">
              {domain.items.map((item) => (
                <div key={item.name}>
                  <div className="text-sm font-medium text-[#F4F4F6]">{item.name}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
