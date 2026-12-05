import { accomplishmentMetrics } from "@/data/portfolio";

// Sección de métricas cuantitativas de carrera
export default function AccomplishmentsSection() {
  return (
    <section
      id="accomplishments"
      className="border-t border-border-subtle/80 py-16 sm:py-20"
    >
      <p className="font-mono text-xs font-semibold tracking-wider text-accent-primary uppercase">
        Impacto
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Logros personales
      </h2>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {accomplishmentMetrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-border-subtle bg-bg-surface p-7"
          >
            <p className="font-mono text-4xl font-extrabold tracking-tight text-accent-primary sm:text-5xl">
              {metric.value}
            </p>
            <p className="mt-3 text-base font-medium text-text-muted">
              {metric.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
