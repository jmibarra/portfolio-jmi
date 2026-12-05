import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import HeaderNav from "@/components/layout/HeaderNav";
import SocialLinks from "@/components/layout/SocialLinks";
import { profileMetadata } from "@/data/portfolio";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: true,
});

// Metadatos SEO y OpenGraph del sitio estático
export const metadata: Metadata = {
  metadataBase: new URL("https://jmibarra.github.io"),
  title: `${profileMetadata.name} | Portfolio`,
  description: `${profileMetadata.roleSummary} ${profileMetadata.specialtySummary}`,
  openGraph: {
    type: "website",
    locale: "es_AR",
    title: `${profileMetadata.name} | Portfolio`,
    description: `${profileMetadata.roleSummary} ${profileMetadata.specialtySummary}`,
  },
};

// Script síncrono previo al primer pintado para aplicar la preferencia de tema sin parpadeo
const themeInitScript = `
(function() {
  try {
    var storedTheme = localStorage.getItem("portfolio-theme");
    if (storedTheme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`dark ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-bg-primary font-sans text-text-primary antialiased selection:bg-accent-primary/25 selection:text-text-primary">
        <div className="flex min-h-screen flex-col">
          <HeaderNav socialLinksSlot={<SocialLinks />} />
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </body>
    </html>
  );
}
