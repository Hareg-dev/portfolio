import React from 'react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  onOpenCv: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCv }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#090A0D]/95 border-b border-white/[0.08]">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#F4F4F6] whitespace-nowrap shrink-0 hover:text-[#FBBF24] transition-colors"
        >
          {PROFILE.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]"
        >
          <a
            href="#architecture"
            className="hover:text-[#F4F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            Architecture
          </a>
          <a
            href="#projects"
            className="hover:text-[#F4F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            Projects
          </a>
          <a
            href="#about"
            className="hover:text-[#F4F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            About
          </a>
          <a
            href="#contact"
            className="hover:text-[#F4F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCv}
            className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#090A0D] hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            View CV
          </button>
        </div>
      </div>
    </header>
  );
};
