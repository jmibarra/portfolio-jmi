import { timelineMilestones } from "@/data/portfolio";

// Línea de tiempo vertical semántica reemplazando el carrusel horizontal previo
export default function TimelineSection() {
  return (
    <section
      id="about"
      className="border-t border-border-subtle/80 py-16 sm:py-20"
    >
      <p className="font-mono text-xs font-semibold tracking-wider text-accent-primary uppercase">
        Trayectoria
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Sobre mí
      </h2>
      <p className="mt-3 max-w-2xl text-base text-text-muted">
        Un breve repaso de mi carrera y experiencia.
      </p>

      <ol className="relative mt-10 space-y-6 border-l border-border-subtle pl-6 sm:pl-8">
        {timelineMilestones.map((milestone) => (
          <li key={milestone.year} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-bg-primary bg-accent-primary sm:-left-[39px]"
            />
            <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
              <span className="inline-block rounded-md bg-accent-primary/15 px-2.5 py-0.5 font-mono text-xs font-bold text-accent-primary">
                {milestone.year}
              </span>
              <p className="mt-2 text-sm leading-relaxed text-text-primary sm:text-base">
                {milestone.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
