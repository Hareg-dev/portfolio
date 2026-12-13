import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroScene3D } from './components/HeroScene3D';
import { MetricsStrip } from './components/MetricsStrip';
import { ProjectsSection } from './components/ProjectsSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CvModal } from './components/CvModal';
import { PROFILE, PROJECTS, ProjectCaseStudy } from './data/portfolioData';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);
  const [isCvOpen, setIsCvOpen] = useState(false);

  const handleSelectProjectById = (projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId);
    if (found) setSelectedProject(found);
  };

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F4F6]">
      <Navbar onOpenCv={() => setIsCvOpen(true)} />

      <main>
        <HeroScene3D onSelectProject={handleSelectProjectById} />
        <MetricsStrip />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <ArchitectureSection />
        <AboutSection />
        <ContactSection onOpenCv={() => setIsCvOpen(true)} />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#090A0D]">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-6 py-8 sm:flex-row sm:items-center sm:justify-between text-xs text-[#9CA3AF]">
          <div>
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.university}
          </div>
          <div className="flex items-center gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F4F6] transition-colors"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F4F6] transition-colors"
            >
              LinkedIn
            </a>
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="hover:text-[#FBBF24] transition-colors cursor-pointer"
            >
              View CV
            </button>
          </div>
        </div>
      </footer>

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
    </div>
  );
}
