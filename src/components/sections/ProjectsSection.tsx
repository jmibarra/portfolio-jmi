import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import ProjectsGrid from "@/components/sections/ProjectsGrid";
import { profileMetadata, projects } from "@/data/portfolio";

// Sección de proyectos con encabezado en servidor y grilla filtrable en cliente
export default function ProjectsSection() {
  return (
    <section
      id="projects"
      className="border-t border-border-subtle/80 py-16 sm:py-20"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-accent-primary uppercase">
            Portfolio técnico
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Proyectos
          </h2>
          <p className="mt-3 max-w-xl text-base text-text-muted">
            {profileMetadata.projectsRepositoryIntro}
          </p>
        </div>

        <a
          href={profileMetadata.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-border-subtle bg-bg-surface px-5 py-2.5 text-sm font-semibold text-text-primary transition hover:border-accent-primary/60 hover:bg-bg-elevated"
        >
          <GitHubIcon className="h-4 w-4" />
          <span>Mi GitHub</span>
          <ArrowUpRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
        </a>
      </div>

      <ProjectsGrid projects={projects} />
    </section>
  );
}
