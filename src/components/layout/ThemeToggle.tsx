"use client";

import { Moon, Sun } from "lucide-react";

// Botón de alternancia de tema sin estado React para evitar desajustes de hidratación
export default function ThemeToggle() {
  const handleToggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    } catch {
      // Ignora restricciones de almacenamiento en navegadores con privacidad estricta
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleTheme}
      aria-label="Cambiar tema de color"
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-bg-surface text-text-muted transition hover:border-accent-primary/50 hover:text-text-primary"
    >
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
      <Moon className="block h-4 w-4 dark:hidden" aria-hidden="true" />
    </button>
  );
}
