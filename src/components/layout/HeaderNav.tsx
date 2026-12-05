"use client";

import { Menu, Terminal, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { navigationLinks } from "@/data/portfolio";

interface HeaderNavProps {
  socialLinksSlot: ReactNode;
}

// Barra de navegación fija superior con menú móvil accesible y slot de redes renderizado en servidor
export default function HeaderNav({ socialLinksSlot }: HeaderNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Cierra el cajón móvil al presionar Escape
  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-bg-primary/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-text-primary transition hover:text-accent-primary"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-primary/15 text-accent-primary">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Juan Ibarra</span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {navigationLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-sm font-medium text-text-muted transition hover:text-text-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">{socialLinksSlot}</div>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={
              isMobileMenuOpen
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-bg-surface text-text-muted transition hover:text-text-primary md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-border-subtle bg-bg-surface px-5 py-4 md:hidden"
        >
          <nav aria-label="Navegación móvil">
            <ul className="flex flex-col gap-3">
              {navigationLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-bg-elevated"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 border-t border-border-subtle pt-3 sm:hidden">
            {socialLinksSlot}
          </div>
        </div>
      )}
    </header>
  );
}
