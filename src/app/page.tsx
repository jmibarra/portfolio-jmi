import AccomplishmentsSection from "@/components/sections/AccomplishmentsSection";
import ArticlesSection from "@/components/sections/ArticlesSection";
import HeroSection from "@/components/sections/HeroSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import TechnologiesSection from "@/components/sections/TechnologiesSection";
import TimelineSection from "@/components/sections/TimelineSection";

// Página principal compilada estáticamente con todas las secciones del portfolio
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
      <HeroSection />
      <ProjectsSection />
      <ArticlesSection />
      <TechnologiesSection />
      <TimelineSection />
      <AccomplishmentsSection />
    </main>
  );
}
