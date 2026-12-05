# Portfolio Personal — Juan M. Ibarra

Sitio web estático de portfolio personal desarrollado con **Next.js 15 (App Router)**, **React 19**, **TypeScript 5** y **Tailwind CSS v4**, configurado con exportación estática (`output: "export"`) para **GitHub Pages**.

## Requisitos locales

* Node.js `>= 22.0.0` (22 LTS recomendado)
* `npm`

## Comandos principales

```bash
# Instalar dependencias
npm ci

# Servidor de desarrollo local
npm run dev

# Actualizar snapshot de artículos desde Medium (@jmibarra86)
npm run sync:articles

# Análisis estático y verificación de tipos
npm run lint
npm run typecheck

# Pruebas unitarias y cobertura sobre el parser RSS
npm test
npm run test:coverage

# Compilación estática en ./out/
npm run build
```

Para validar localmente la exportación estática simulando la subruta de GitHub Pages:

```bash
NEXT_PUBLIC_BASE_PATH=/portfolio-jmi npm run build
npx serve out
```

## Sincronización de artículos de Medium

La sección **Artículos Recientes** se renderiza estáticamente a partir de `src/data/medium-articles.json`.

* Las compilaciones disparadas por `push` a `master` son deterministas y leen exclusivamente el snapshot versionado en Git.
* El script `scripts/sync-medium-feed.mjs` se ejecuta de forma programada mediante GitHub Actions (`schedule`, los lunes a las 08:00 UTC) o de forma manual (`workflow_dispatch`). Si detecta artículos nuevos válidos, realiza un commit sobre `src/data/medium-articles.json` y despliega el sitio actualizado; si no hay novedades o Medium devuelve un error (por ejemplo, `403`), conserva el snapshot existente y finaliza sin sobrescribir el sitio publicado.

## Configuración obligatoria de GitHub Pages (Cutover)

Antes de fusionar esta versión en `master`, verificá estos dos ajustes en la configuración del repositorio en GitHub:

1. **Origen de despliegue**: en **Settings → Pages → Build and deployment → Source**, seleccionar **GitHub Actions** (en reemplazo de la rama heredada `gh-pages`).
2. **Permiso de rama en el entorno**: en **Settings → Environments → `github-pages` → Deployment branches**, habilitar la rama `master` (o eliminar la restricción exclusiva a `gh-pages`).

Para revertir al sitio anterior sin realizar nuevos commits de código, basta con volver a seleccionar la rama `gh-pages` en **Settings → Pages → Source**.
