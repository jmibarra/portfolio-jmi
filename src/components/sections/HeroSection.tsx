import { ArrowRight } from "lucide-react";
import HeroBackgroundSvg from "@/components/sections/HeroBackgroundSvg";
import { profileMetadata } from "@/data/portfolio";

// Sección de portada con presentación profesional y accesos directos
export default function HeroSection() {
  return (
    <section className="relative grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
      <div className="relative z-10">
        <span className="inline-flex items-center rounded-full border border-border-subtle bg-bg-surface px-3.5 py-1 font-mono text-xs font-medium text-accent-primary">
          Software Engineering &amp; Delivery
        </span>

        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
          {profileMetadata.greeting}
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-muted sm:text-xl">
          {profileMetadata.roleSummary}
        </p>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-muted sm:text-lg">
          {profileMetadata.specialtySummary}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#projects"
            className="inline-flex items-center gap-2 rounded-full bg-accent-primary px-6 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
          >
            <span>Ver proyectos</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#about"
            className="inline-flex items-center rounded-full border border-border-subtle bg-bg-surface px-6 py-3 text-sm font-semibold text-text-primary transition hover:border-accent-primary/60 hover:bg-bg-elevated"
          >
            Más sobre mí
          </a>
        </div>
      </div>

      <div className="hidden justify-center lg:flex">
        <HeroBackgroundSvg />
      </div>
    </section>
  );
}
