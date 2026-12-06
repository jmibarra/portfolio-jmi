# Portfolio Personal — Juan M. Ibarra

Sitio web estático de portfolio personal desarrollado con **Next.js 15 (App Router)**, **React 19**, **TypeScript 5**, **Tailwind CSS v4** y `lucide-react`, configurado con exportación estática (`output: "export"`) para **GitHub Pages** (`https://jmibarra.github.io/portfolio-jmi` o dominio personalizado).

La especificación arquitectónica completa del rediseño está documentada en [docs/designs/portfolio-reengineering.md](./docs/designs/portfolio-reengineering.md).

## Estructura del proyecto y dónde editar contenido

* `src/data/portfolio.ts`: fuente única de contenido del sitio (datos de perfil, enlaces de navegación, redes sociales, los 8 proyectos, categorías de tecnología y habilidades, hitos de trayectoria y logros personales).
* `src/types/portfolio.ts`: contratos e interfaces TypeScript de todo el contenido.
* `src/assets/projects/*.webp`: miniaturas de proyectos pre-optimizadas en formato WebP `16:9` e importadas estáticamente para `next/image`.
* `src/data/medium-articles.json`: snapshot versionado de los últimos artículos publicados en Medium (`@jmibarra86`).
* `scripts/sync-medium-feed.mjs`: script Node.js ESM que descarga, valida y actualiza `src/data/medium-articles.json` desde el feed RSS de Medium.
* `src/app/globals.css`: tokens de diseño, variantes de tema claro/oscuro (`.dark` por defecto), márgenes de desplazamiento por anclas y reglas de accesibilidad (`:focus-visible`, `prefers-reduced-motion`).
* `src/app/layout.tsx` y `src/app/page.tsx`: shell HTML en español, tipografías (`Plus Jakarta Sans` y `JetBrains Mono` vía `next/font/google`) y composición vertical de secciones.
* `src/components/layout/` y `src/components/sections/`: componentes de navegación, cambio de tema (`ThemeToggle`), pie de página y las 6 secciones de la página principal.
* `tests/sync-medium-feed.test.mjs`: pruebas unitarias con `node:test` sobre la validación de URLs y el parseo XML del feed RSS.
* `.github/workflows/deploy.yml`: pipeline CI/CD de verificación, sincronización programada y despliegue en GitHub Pages.

## Requisitos locales e instalación

* **Node.js** `>= 22.0.0` (22 LTS recomendado) y **npm** (definido en `engines` de `package.json`).
* Acceso a red durante `npm run build` para que `next/font/google` descargue las fuentes `Plus Jakarta Sans` y `JetBrains Mono` (una vez cacheadas en `.next/`, las compilaciones sucesivas pueden reutilizarlas).

```bash
# Instalar dependencias exactas del lockfile
npm ci
```

*(Si agregás o actualizás una dependencia en `package.json`, ejecutá `npm install` para regenerar `package-lock.json`.)*

## Cómo probar en desarrollo local

Iniciá el servidor de desarrollo con recarga en caliente:

```bash
npm run dev
```

Abrí `http://localhost:3000` en el navegador. Los cambios sobre `src/data/portfolio.ts`, componentes o estilos en `src/app/globals.css` se reflejan de inmediato.

## Cómo testear y validar localmente

### 1. Linter, verificación de tipos y pruebas unitarias

```bash
# Análisis estático (ESLint 9 con eslint-config-next) — debe finalizar sin errores ni warnings
npm run lint

# Generación de tipos de Next.js + chequeo estricto de TypeScript
npm run typecheck

# Pruebas unitarias del parser RSS (node:test)
npm test

# Pruebas unitarias con reporte de cobertura de líneas y ramas
npm run test:coverage
```

### 2. Compilación estática completa (checklist previo a `git push`)

Este es el mismo conjunto de validaciones que ejecuta el workflow de GitHub Actions:

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run build
```

Al finalizar `npm run build`, comprobá en la salida de consola que `First Load JS` para `/` se mantenga por debajo de `130 KB` y que se hayan generado `./out/index.html` y `./out/404.html`.

### 3. Previsualizar localmente el sitio estático compilado (`./out/`)

Como `next.config.ts` usa `output: "export"` y `basePath` dinámico mediante `NEXT_PUBLIC_BASE_PATH`, hay dos formas de previsualizar la carpeta `./out/` según cómo sirvas el sitio:

* **Simulando dominio personalizado en raíz (`/`)**:

  ```bash
  npm run build
  npx serve out
  ```

  Abrí `http://localhost:3000`.

* **Simulando la subruta de GitHub Pages (`/portfolio-jmi`)**:

  Si servís `out/` directamente con `npx serve out` cuando compilaste con `NEXT_PUBLIC_BASE_PATH=/portfolio-jmi`, el servidor local buscará los archivos bajo `/portfolio-jmi/` y devolverá `404`. Para previsualizar exactamente la ruta de producción en local:

  ```bash
  NEXT_PUBLIC_BASE_PATH=/portfolio-jmi npm run build
  mkdir -p /tmp/gh-preview
  ln -sfn "$(pwd)/out" /tmp/gh-preview/portfolio-jmi
  npx serve /tmp/gh-preview
  ```

  Abrí `http://localhost:3000/portfolio-jmi/`.

### 4. Checklist de verificación visual en navegador

* En móvil (`375px`) y escritorio (`1440px`), verificá que no haya desbordamiento horizontal ni errores `404` en la pestaña Network/Console de DevTools.
* Confirmá que carguen las 8 miniaturas `.webp` de proyectos, los artículos recientes y el `favicon.ico`.
* Probá los filtros por etiqueta en **Proyectos** y verificá que el botón de tema claro/oscuro cambie la paleta y conserve la elección al recargar la página.
* Navegá a una ruta inexistente (por ejemplo `/ruta-inexistente`) para comprobar la página `404` en español.

## Sincronización de artículos de Medium (`@jmibarra86`)

La sección **Artículos Recientes** se compila estáticamente a partir de `src/data/medium-articles.json` sin realizar peticiones desde el navegador del visitante.

* **Actualización manual en local**:

  ```bash
  npm run sync:articles
  ```

  Descarga hasta 10 artículos con categorías desde `https://medium.com/feed/@jmibarra86`, filtra comentarios/respuestas sin `<category>` y valida URLs `https://`. Si Medium responde con error o bloqueo (`403`), conserva intacto `src/data/medium-articles.json` y emite una advertencia sin fallar. Si hay artículos nuevos, incluí `src/data/medium-articles.json` en tu commit.

* **Actualización automática en CI**:
  * Las ejecuciones disparadas por `push` a `master` son deterministas y compilan únicamente con el snapshot ya guardado en `src/data/medium-articles.json`.
  * El disparador programado (`schedule`, todos los lunes a las `08:00 UTC`) y el manual (`workflow_dispatch`) corren `npm run sync:articles`: si detectan cambios reales en `src/data/medium-articles.json`, crean un commit automático en `master` y despliegan la nueva versión; si no hay novedades o Medium devuelve `403`, finalizan sin reconstruir ni sobrescribir el sitio publicado.
  * **Nota sobre inactividad de 60 días**: GitHub Actions desactiva automáticamente los workflows `schedule` en repositorios públicos tras 60 días sin commits. Si ocurre, reactivá el workflow desde la pestaña **Actions** y ejecutalo manualmente con **Run workflow** (`workflow_dispatch`).

## Cómo desplegar cambios en GitHub Pages

El método anterior (`npm run deploy` con `git subtree` hacia la rama `gh-pages`) fue reemplazado por GitHub Actions (`.github/workflows/deploy.yml`). Además, `/out/` y `/.next/` están excluidos en `.gitignore`, por lo que nunca debés commitear archivos compilados.

### Configuración inicial del repositorio en GitHub (una sola vez)

Antes de hacer `push` o merge a `master`, verificá estos dos ajustes en **Settings** del repositorio en GitHub:

1. **Origen de publicación**: en **Settings → Pages → Build and deployment → Source**, seleccioná **GitHub Actions** (en reemplazo de *Deploy from a branch* `gh-pages`).
2. **Permiso de rama en el entorno**: en **Settings → Environments → `github-pages` → Deployment branches and tags**, habilitá la rama `master` (o quitá la restricción exclusiva a `gh-pages`).
3. **Dominio personalizado (opcional)**: si configurás un dominio propio en **Settings → Pages → Custom domain**, `actions/configure-pages` detectará automáticamente `basePath` como vacío (`""`) en lugar de `"/portfolio-jmi"`, sin cambios en el código.

### Despliegue habitual de cambios

1. Validá tus cambios localmente (`npm run lint && npm run typecheck && npm run test:coverage && npm run build`).
2. Subí tus cambios a `master`:

   ```bash
   git status
   git add -A
   git commit -m "chore: descripción del cambio"
   git push origin master
   ```

3. Seguí la ejecución del workflow **Despliegue estático a GitHub Pages** en la pestaña **Actions** del repositorio; al finalizar el paso `actions/deploy-pages`, la nueva versión quedará publicada con la URL final del sitio.

### Reversión (Rollback)

Si necesitás volver rápidamente a la versión histórica previa sin realizar commits de código, cambiá nuevamente **Settings → Pages → Build and deployment → Source** a la rama `gh-pages`.
