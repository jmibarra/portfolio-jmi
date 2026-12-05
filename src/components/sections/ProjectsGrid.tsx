"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectsGridProps {
  projects: ProjectItem[];
}

const ALL_FILTER_LABEL = "Todos";

// Grilla responsiva con filtros acotados a etiquetas presentes en al menos 2 proyectos
export default function ProjectsGrid({ projects }: ProjectsGridProps) {
  const [selectedTag, setSelectedTag] = useState<string>(ALL_FILTER_LABEL);

  const filterTags = useMemo(() => {
    const tagFrequency = new Map<string, number>();

    for (const project of projects) {
      for (const tag of project.tags) {
        tagFrequency.set(tag, (tagFrequency.get(tag) ?? 0) + 1);
      }
    }

    const coreTags = Array.from(tagFrequency.entries())
      .filter(([, count]) => count >= 2)
      .sort((a, b) => {
        if (b[1] !== a[1]) {
          return b[1] - a[1];
        }
        return a[0].localeCompare(b[0], "es");
      })
      .map(([tag]) => tag);

    return [ALL_FILTER_LABEL, ...coreTags];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (selectedTag === ALL_FILTER_LABEL) {
      return projects;
    }
    return projects.filter((project) => project.tags.includes(selectedTag));
  }, [projects, selectedTag]);

  return (
    <div className="mt-8">
      <div
        role="group"
        aria-label="Filtrar proyectos por tecnología"
        className="flex flex-wrap gap-2"
      >
        {filterTags.map((tag) => {
          const isActive = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedTag(tag)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-accent-primary text-slate-950"
                  : "border border-border-subtle bg-bg-surface text-text-muted hover:border-accent-primary/50 hover:text-text-primary"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition hover:border-accent-primary/50"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-bg-elevated">
              <Image
                src={project.image}
                alt={`Captura del proyecto ${project.title}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-text-primary">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {project.description}
                </p>
              </div>

              <div className="mt-5 border-t border-border-subtle/70 pt-4">
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li
                      key={`${project.id}-${tag}`}
                      className="rounded-md bg-bg-elevated px-2.5 py-1 font-mono text-[11px] font-medium text-text-muted"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex justify-end">
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver código fuente de ${project.title} en GitHub`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary transition hover:opacity-80"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>Repositorio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
