import {
  ClipboardList,
  Database,
  Kanban,
  Layers,
  Server,
  Workflow,
} from "lucide-react";
import { technologyCategories } from "@/data/portfolio";
import type { TechnologyIconName } from "@/types/portfolio";

// Mapa de íconos lucide-react por categoría tecnológica
const categoryIconMap: Record<TechnologyIconName, typeof Layers> = {
  frontend: Layers,
  backend: Server,
  atlassian: Kanban,
  servicenow: Workflow,
  projects: ClipboardList,
  database: Database,
};

// Grilla de tecnologías y capacidades de gestión profesional
export default function TechnologiesSection() {
  return (
    <section
      id="tech"
      className="border-t border-border-subtle/80 py-16 sm:py-20"
    >
      <p className="font-mono text-xs font-semibold tracking-wider text-accent-primary uppercase">
        Stack y gestión
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Tecnología y habilidades
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-muted">
        He trabajado como desarrollador por +15 años tanto en frontend como en
        backend, integrando plataformas empresariales y liderando equipos.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {technologyCategories.map((category) => {
          const Icon = categoryIconMap[category.iconName];

          return (
            <div
              key={category.id}
              className="rounded-2xl border border-border-subtle bg-bg-surface p-6"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-primary/15 text-accent-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-text-primary">
                  {category.title}
                </h3>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2">
                {category.items.map((item) => (
                  <li
                    key={`${category.id}-${item}`}
                    className="rounded-lg border border-border-subtle bg-bg-elevated/70 px-3 py-1 text-xs font-medium text-text-muted"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
