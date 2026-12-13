import React from 'react';
import { METRICS } from '../data/portfolioData';

export const MetricsStrip: React.FC = () => {
  return (
    <section
      aria-label="Engineering summary metrics"
      className="w-full border-b border-white/[0.08] bg-[#0E1015]"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
        {METRICS.map((metric) => (
          <div key={metric.label} className="px-6 py-7">
            <div className="font-display text-2xl font-semibold tracking-tight text-[#F4F4F6] tabular-nums">
              {metric.value}
            </div>
            <div className="mt-1 text-sm font-medium text-[#F59E0B]">{metric.label}</div>
            <div className="mt-1 text-xs text-[#9CA3AF]">{metric.detail}</div>
          </div>
        ))}
      </div>
    </section>
  );
};
