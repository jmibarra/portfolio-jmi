import { Mail } from "lucide-react";
import SocialLinks from "@/components/layout/SocialLinks";
import { profileMetadata } from "@/data/portfolio";

// Pie de página estático con correo de contacto y redes sociales
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border-subtle bg-bg-surface/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-text-muted uppercase">
            Contacto
          </p>
          <a
            href={`mailto:${profileMetadata.email}`}
            className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-text-primary transition hover:text-accent-primary"
          >
            <Mail className="h-4 w-4 text-accent-primary" aria-hidden="true" />
            <span>{profileMetadata.email}</span>
          </a>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <SocialLinks />
          <p className="text-xs text-text-muted">
            © {new Date().getUTCFullYear()} {profileMetadata.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
