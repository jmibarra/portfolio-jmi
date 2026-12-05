import atlassianForgeCsvImage from "@/assets/projects/atlassian-forge-csv.webp";
import chatbotPytorchImage from "@/assets/projects/chatbot-pytorch.webp";
import cryptoFinanceImage from "@/assets/projects/crypto-finance.webp";
import geminiConversationsImage from "@/assets/projects/gemini-conversations.webp";
import misGastosImage from "@/assets/projects/mis-gastos.webp";
import mlPracticeImage from "@/assets/projects/ml-practice.webp";
import portfolioPersonalImage from "@/assets/projects/portfolio-personal.webp";
import snakeIaImage from "@/assets/projects/snake-ia.webp";
import type {
  AccomplishmentMetric,
  NavigationLink,
  ProfileMetadata,
  ProjectItem,
  SocialLink,
  TechnologyCategory,
  TimelineMilestone,
} from "@/types/portfolio";

// Información biográfica principal y enlaces de contacto del autor
export const profileMetadata: ProfileMetadata = {
  name: "Juan M. Ibarra",
  greeting: "Hola, soy Juan Ibarra",
  roleSummary:
    "Licenciado en Sistemas de UADE y Gerente de Servicios Profesionales en Activity Consultoría.",
  specialtySummary:
    "Además me especializo en técnicas de productividad personal y gestión del tiempo.",
  projectsRepositoryIntro: "Podés ver mi repositorio con todos mis proyectos.",
  email: "jmibarra86@gmail.com",
  githubUrl: "https://github.com/jmibarra",
  mediumUrl: "https://jmibarra86.medium.com/",
};

// Enlaces de navegación interna para el encabezado
export const navigationLinks: NavigationLink[] = [
  { label: "Proyectos", href: "#projects" },
  { label: "Artículos", href: "#articles" },
  { label: "Tecnología y habilidades", href: "#tech" },
  { label: "Sobre mí", href: "#about" },
];

// Redes sociales y publicación técnica del autor
export const socialLinks: SocialLink[] = [
  {
    platform: "linkedin",
    url: "https://www.linkedin.com/in/juan-manuel-ibarra-activity/",
    ariaLabel: "Perfil de LinkedIn de Juan Ibarra",
  },
  {
    platform: "github",
    url: "https://github.com/jmibarra/",
    ariaLabel: "Repositorio de GitHub de Juan Ibarra",
  },
  {
    platform: "x",
    url: "https://twitter.com/jibarradev",
    ariaLabel: "Perfil de X (Twitter) de Juan Ibarra",
  },
  {
    platform: "medium",
    url: "https://jmibarra86.medium.com/",
    ariaLabel: "Artículos en Medium de Juan Ibarra",
  },
];

// Catálogo de los 8 proyectos destacados con etiquetas normalizadas
export const projects: ProjectItem[] = [
  {
    id: 1,
    title: "Machine learning practice project",
    description:
      'Proyecto de implementación de algoritmos de machine learning que alimenta la serie de artículos "Machine learning 101".',
    image: mlPracticeImage,
    tags: ["Python", "Machine Learning", "AI"],
    repositoryUrl: "https://github.com/jmibarra/machine-learning-practice-project",
  },
  {
    id: 2,
    title: "Mis conversaciones de Gemini",
    description:
      "Addon de Chrome para agrupar conversaciones de Gemini en carpetas.",
    image: geminiConversationsImage,
    tags: ["JavaScript"],
    repositoryUrl:
      "https://github.com/jmibarra/gemini-conversation-folders-addon",
  },
  {
    id: 3,
    title: "SnakeIA - Reinforcement learning",
    description:
      "Entrenamiento por refuerzo para aprendizaje del juego Snake.",
    image: snakeIaImage,
    tags: ["Python", "Reinforcement Learning", "AI", "PyTorch"],
    repositoryUrl: "https://github.com/jmibarra/reinforcement-learning-ia-snake",
  },
  {
    id: 4,
    title: "Chatbot PyTorch",
    description: "Chatbot en Python entrenado con la biblioteca PyTorch.",
    image: chatbotPytorchImage,
    tags: ["Python", "PyTorch", "Machine Learning"],
    repositoryUrl: "https://github.com/jmibarra/python-pytorch-chatbot",
  },
  {
    id: 5,
    title: "Atlassian Forge CSV Generator",
    description:
      "Prueba de concepto para generar reportes CSV descargables de Jira utilizando Atlassian Forge y React.",
    image: atlassianForgeCsvImage,
    tags: ["React", "Atlassian Forge", "JavaScript"],
    repositoryUrl: "https://github.com/jmibarra/forge-csv-generator-demo",
  },
  {
    id: 6,
    title: "Portfolio personal",
    description:
      "Página web en React con Next.js para presentar mi portfolio personal.",
    image: portfolioPersonalImage,
    tags: ["React", "Next.js", "JavaScript"],
    repositoryUrl: "https://github.com/jmibarra/portfolio-jmi",
  },
  {
    id: 7,
    title: "Crypto finance react app",
    description: "App para el seguimiento de valores de criptomonedas.",
    image: cryptoFinanceImage,
    tags: ["React", "JavaScript", "API"],
    repositoryUrl: "https://github.com/jmibarra/crypto-finance-tracker-app",
  },
  {
    id: 8,
    title: "Mis Gastos App",
    description:
      "Aplicación para el manejo de gastos personales y finanzas.",
    image: misGastosImage,
    tags: ["React", "MongoDB", "API", "Ant Design"],
    repositoryUrl: "https://github.com/jmibarra/gastos-app-next-antd",
  },
];

// Áreas tecnológicas y de gestión consolidadas
export const technologyCategories: TechnologyCategory[] = [
  {
    id: "frontend",
    title: "Front-end",
    iconName: "frontend",
    items: ["React.js", "Redux", "Next.js", "JavaScript", "HTML", "CSS"],
  },
  {
    id: "backend",
    title: "Backend",
    iconName: "backend",
    items: ["Groovy", "Grails", "Java", "Node.js", "Python", "PHP"],
  },
  {
    id: "atlassian",
    title: "Atlassian tools",
    iconName: "atlassian",
    items: [
      "Administración de herramientas de la suite Atlassian",
      "Atlassian Connect",
      "Atlassian Forge",
    ],
  },
  {
    id: "servicenow",
    title: "ServiceNow",
    iconName: "servicenow",
    items: ["ServiceNow Administrator", "ServiceNow Developer"],
  },
  {
    id: "projects",
    title: "Proyectos",
    iconName: "projects",
    items: [
      "Liderazgo de equipos",
      "Management de proyectos",
      "Metodologías ágiles (Scrum y Kanban)",
      "ITIL",
    ],
  },
  {
    id: "database",
    title: "Base de datos",
    iconName: "database",
    items: ["Firebase", "MySQL", "SQL Server", "MongoDB"],
  },
];

// Hitos de trayectoria profesional (2009–2021)
export const timelineMilestones: TimelineMilestone[] = [
  {
    year: 2009,
    description:
      "Inicio de mi vida profesional en Mercado Libre en sector de prevención de fraude.",
  },
  {
    year: 2011,
    description: "Comienzo como Software Engineer en Mercado Libre.",
  },
  {
    year: 2016,
    description: "Finalizo la Licenciatura en Informática en UADE.",
  },
  {
    year: 2017,
    description:
      "Me uno a Activity Consultoría como Líder de equipos y proyectos.",
  },
  {
    year: 2020,
    description:
      "Asumo la gerencia de Servicios Profesionales en Activity Consultoría.",
  },
  {
    year: 2021,
    description:
      "Encabezo la certificación de la empresa en la norma ISO 9001:2015.",
  },
];

// Métricas destacadas de experiencia y transformación digital
export const accomplishmentMetrics: AccomplishmentMetric[] = [
  {
    value: "+15",
    label: "Años de experiencia en desarrollo",
  },
  {
    value: "+70",
    label: "Proyectos de transformación digital",
  },
  {
    value: "+10",
    label: "Años implementando apps de la suite Atlassian",
  },
  {
    value: "+10",
    label: "Años implementando procesos ITIL",
  },
  {
    value: "+5",
    label: "Años implementando ServiceNow",
  },
];
