import React, { useState } from 'react';
import { User } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export const AboutSection: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="mx-auto max-w-[1360px] px-6 py-20 border-b border-white/[0.08]"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
        {/* Left: Portrait Frame */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative h-full min-h-[380px] overflow-hidden rounded-xl border border-white/10 bg-[#12141A]">
            {!imgError ? (
              <img
                src={PROFILE.photoUrl}
                alt="Portrait of Abel Getachew, AI Engineer and Bahir Dar University Software Engineering student"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#12141A] p-8 text-center">
                <User className="h-12 w-12 text-[#F59E0B]" />
                <p className="mt-3 font-display text-lg font-semibold text-[#F4F4F6]">
                  {PROFILE.name}
                </p>
                <p className="mt-1 text-xs text-[#9CA3AF]">{PROFILE.university}</p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090A0D]/90 via-[#090A0D]/40 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5">
              <div className="font-display text-lg font-semibold text-[#F4F4F6]">
                {PROFILE.name}
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#FBBF24]">
                {PROFILE.university}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Authentic Story & Internship Pitch */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#12141A] p-8 md:p-10">
          <div>
            <p className="font-mono text-xs text-[#F59E0B]">
              About Me &amp; Internship Pitch
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F6]">
              Active Learner Ready to Contribute on a Real Engineering Team
            </h2>

            <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#D1D5DB]">
              <p>
                Hello, my name is <strong className="font-semibold text-[#F4F4F6]">Abel Getachew</strong>.
                I am a Software Engineering student at Bahir Dar University and an AI
                Engineer and Product Builder with approximately three years of
                independent learning and hands-on development experience.
              </p>
              <p>
                My technical interests focus on AI/ML engineering, backend development,
                LLM applications, and agentic systems—primarily working with Python,
                FastAPI, and the LangChain ecosystem.
              </p>
              <p>
                During my journey, I have built software products, participated in
                hackathons, and learned what it takes to move ideas from concept to
                implementation inside national programs. With my team, I helped build
                machine-learning-based <strong className="font-medium text-[#F4F4F6]">Procurement Intelligence</strong>,
                developed <strong className="font-medium text-[#F4F4F6]">MemarAI</strong> (an
                objective-based learning studio for higher education students currently
                in testing), and built <strong className="font-medium text-[#F4F4F6]">EfoyPOS</strong> for
                the local market—participating in last year’s national FinWise fintech
                acceleration program.
              </p>
              <p>
                I know I still have much to learn, and I bring the same active-learner
                commitment that has driven me for the past three years. I am looking for
                an <strong className="font-medium text-[#FBBF24]">AI Engineering Internship</strong> where
                I can contribute my existing skills to real engineering projects while
                learning production practices from experienced developers.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div>
              <div className="font-mono text-xs text-[#9CA3AF]">Education</div>
              <div className="mt-1 text-sm font-medium text-[#F4F4F6]">
                Bahir Dar University
              </div>
              <div className="text-xs text-[#9CA3AF]">Software Engineering</div>
            </div>
            <div>
              <div className="font-mono text-xs text-[#9CA3AF]">Core Focus</div>
              <div className="mt-1 text-sm font-medium text-[#F4F4F6]">
                Backend &amp; Agentic AI
              </div>
              <div className="text-xs text-[#9CA3AF]">Python · FastAPI · LangChain</div>
            </div>
            <div>
              <div className="font-mono text-xs text-[#9CA3AF]">Target Role</div>
              <div className="mt-1 text-sm font-medium text-[#FBBF24]">
                AI Engineering Intern
              </div>
              <div className="text-xs text-[#9CA3AF]">Ready to learn &amp; ship</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
