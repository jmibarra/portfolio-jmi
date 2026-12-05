import type { StaticImageData } from "next/image";

// Metadatos principales del perfil y enlaces globales del portfolio
export interface ProfileMetadata {
  name: string;
  greeting: string;
  roleSummary: string;
  specialtySummary: string;
  projectsRepositoryIntro: string;
  email: string;
  githubUrl: string;
  mediumUrl: string;
}

// Elemento de navegación superior por anclas
export interface NavigationLink {
  label: string;
  href: string;
}

// Plataformas sociales soportadas en cabecera y pie de página
export type SocialPlatform = "linkedin" | "github" | "x" | "medium";

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
  ariaLabel: string;
}

// Tarjeta de proyecto con miniatura estática WebP y enlace al repositorio
export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  image: StaticImageData;
  tags: string[];
  repositoryUrl: string;
}

// Artículo individual extraído desde el feed RSS de Medium
export interface ArticleItem {
  guid: string;
  title: string;
  link: string;
  publishedAt: string;
  categories: string[];
}

// Instantánea del feed de Medium persistida para compilaciones estáticas deterministas
export interface ArticleFeedSnapshot {
  fetchedAt: string;
  profileUrl: string;
  articles: ArticleItem[];
}

// Identificadores de íconos disponibles para las categorías tecnológicas
export type TechnologyIconName =
  | "frontend"
  | "backend"
  | "atlassian"
  | "servicenow"
  | "projects"
  | "database";

export interface TechnologyCategory {
  id: string;
  title: string;
  iconName: TechnologyIconName;
  items: string[];
}

// Hito cronológico de la sección Sobre mí
export interface TimelineMilestone {
  year: number;
  description: string;
}

// Indicador cuantitativo de logros profesionales
export interface AccomplishmentMetric {
  value: string;
  label: string;
}
