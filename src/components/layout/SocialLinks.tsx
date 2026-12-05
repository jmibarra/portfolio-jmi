import {
  GitHubIcon,
  LinkedInIcon,
  MediumIcon,
  XTwitterIcon,
} from "@/components/icons/BrandIcons";
import { socialLinks } from "@/data/portfolio";
import type { SocialPlatform } from "@/types/portfolio";

// Mapa de íconos por plataforma social para renderizado uniforme
const platformIconMap: Record<SocialPlatform, typeof GitHubIcon> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  x: XTwitterIcon,
  medium: MediumIcon,
};

// Enlaces sociales reutilizables en cabecera y pie de página (Server Component puro)
export default function SocialLinks() {
  return (
    <ul className="flex items-center gap-2">
      {socialLinks.map((social) => {
        const Icon = platformIconMap[social.platform];
        return (
          <li key={social.platform}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.ariaLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
            >
              <Icon className="h-5 w-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
