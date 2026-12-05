import Link from "next/link";

// Página 404 estática exportada como out/404.html
export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-3xl flex-col items-start justify-center px-6 py-20">
      <p className="font-mono text-sm font-semibold tracking-wider text-accent-primary uppercase">
        Error 404
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Página no encontrada
      </h1>
      <p className="mt-4 text-base leading-relaxed text-text-muted">
        El recurso que estás buscando no existe o fue movido de ubicación.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-full bg-accent-primary px-6 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
