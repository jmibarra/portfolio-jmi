# Portfolio Website Re-engineering and Dependency Upgrade

*   **Author**: Juan M. Ibarra
*   **Status**: Proposed
*   **Date**: 2026-12-05

--------------------------------------------------------------------------------

## Overview

`portfolio-jmi` is Juan M. Ibarra's personal portfolio website, published as a static site on GitHub Pages (`https://jmibarra.github.io/portfolio-jmi` or a configured custom domain). It presents his professional summary, eight software and AI projects, recent Medium articles, six technology skill areas, a career timeline from 2009 to 2021, and career metrics.

This project replaces the outdated codebase and overlapping UI libraries with a single static web stack, removes committed build outputs from the source tree, moves external article fetching from the visitor's browser to scheduled CI synchronization, and redesigns the visual layout while keeping all existing portfolio sections and career facts intact.

## The Problem

The current portfolio has four structural issues that increase page load weight, complicate maintenance, and degrade content discoverability:

1.  **End-of-life framework and disabled compiler toolchain**: The site runs on Next.js `12.3.4` (locked from `^12.0.2` in `package.json`) and React `17.0.2`, relies on the removed `next export` command, and includes a custom `.babelrc` for `styled-components` that disables Next.js's SWC compiler. Upgrading packages in place breaks the build without reworking routing, static export configuration, and styling.
2.  **Multiple overlapping UI and styling libraries on one static page**: The bundle ships `styled-components` v5, `antd` v5 (used for three `<Button>` instances across `Projects.js` and `Articles.js`), `bootstrap` v5 (whose global CSS is imported in `src/pages/_app.js` across every view, contributing 0 B of JS), `react-bootstrap` v2 (unused), and `react-slick` plus `slick-carousel`. Loading multiple component and styling systems inflates JavaScript and CSS payloads and introduces competing global style resets.
3.  **Unreliable browser-side article loading and repository clutter**:
    *   The Medium articles section queries a third-party proxy (`api.rss2json.com`) from the visitor's browser on every visit, renders unstyled loading text (`Loading articles...`) while waiting, triggers a blocking `window.alert()` dialog when valid JSON returns `status !== "ok"`, and leaves an unhandled promise rejection (keeping `Loading articles...` on screen) on network errors or non-JSON responses.
    *   The repository root mixes source code with committed build outputs (`index.html`, `404.html`, `_next/`, `out/`), duplicated image folders (`images/` and `public/images/`), two lockfiles (`package-lock.json` and `yarn.lock`), an empty `next.config.js`, and a manual `git subtree` deploy script.
4.  **Low content discoverability and editorial inconsistencies**:
    *   Seven of the eight portfolio projects are hidden inside a single-slide auto-advancing carousel, and the career timeline uses a horizontal scroll strip whose `resize` event listener is never cleaned up.
    *   Existing copy mixes Spanish and English headings (`About` and `About me` alongside Spanish titles), contains spelling errors (`repositorío`, `articulos`, `protfolio`, `Ademas`, `Podes`, `Pagina`, `mas`), uses inconsistent tag casing (`JavaScript` vs. `javascript`, `Next Js` vs. `Next.Js`, `Pytorch`, `react`), and states conflicting experience counts (`15` years in accomplishments versus `mas de 10 años` in technologies).

## Goals

*   **Consolidate onto a single stack**: Migrate the project to Next.js 15, React 19, TypeScript 5, and Tailwind CSS v4, removing `antd`, `bootstrap`, `react-bootstrap`, `react-slick`, `slick-carousel`, `styled-components`, `styled-normalize`, and `.babelrc`.
*   **Preserve all existing content sections and facts with editorial cleanup**: Retain all 6 content sections (Hero, Projects, Recent Articles, Technologies, Career Timeline, Personal Accomplishments) plus Header and Footer social/email links, correcting spelling mistakes, unifying section titles in Spanish (`Sobre mí`), normalizing technology labels, and aligning experience figures (`+15` years).
*   **Improve content discoverability and visual hierarchy**: Replace the single-card project carousel and horizontal scroll timeline with a responsive multi-column project grid (supporting technology tag filtering) and a vertical career timeline readable across mobile and desktop viewports, paired with dark and light theme support (defaulting to dark).
*   **Eliminate runtime third-party RSS failures**: Synchronize `@jmibarra86` Medium articles into a Git-committed JSON snapshot on scheduled CI runs and serve pre-rendered static HTML to visitors with zero browser calls to `api.rss2json.com` and zero blocking alerts.
*   **Clean the repository and automate static deployment**: Remove committed build artifacts, duplicate image directories, and `yarn.lock` from `HEAD`, standardize on `npm`, and deploy static builds to GitHub Pages (supporting both `/portfolio-jmi` subpath and custom domain roots) via GitHub Actions.

## Non-Goals

*   **Adding backend servers, databases, or dynamic APIs**: The portfolio remains a static export hosted on GitHub Pages with no server runtime, contact form backend, or analytics database.
*   **Authoring new career milestones, new projects, or a local blog CMS**: Articles continue to be authored and hosted on Medium; adding post-2021 career entries or unlisted projects is out of scope for this re-engineering effort.
*   **Multi-language internationalization (i18n)**: The site targets Spanish only; adding an English/Spanish language switcher is out of scope.
*   **User authentication or admin dashboards**: All static portfolio data remains version-controlled in source files.

## Open Questions

None.

## Critical User Journeys (CUJs)

### CUJ 1: Visitor Explores Portfolio Projects and Career History

*   **Given**: A visitor opens the deployed GitHub Pages site on either a mobile phone (375px width) or desktop browser (1440px width).
*   **When**: The visitor scrolls through the page, clicks a technology filter tag (such as `Python` or `React`) in the Projects section, and toggles between dark and light themes in the header.
*   **Then**: All sections render in Spanish without horizontal overflow or broken image paths; the project grid filters matching cards in place without page reload; the career timeline displays all 6 milestones vertically; and the selected color theme updates contrast tokens across the entire page.

### CUJ 2: Visitor Reads Recent Medium Articles Without External Proxy Dependency

*   **Given**: The static site has been built and deployed to GitHub Pages, and `api.rss2json.com` or `medium.com` is slow or unreachable from the visitor's network.
*   **When**: The visitor navigates to the `Artículos Recientes` section.
*   **Then**: Up to 10 recent Medium articles (title, formatted publication date in Spanish, category tags, and external link) render immediately from static HTML with no loading placeholder, no layout shift, and no `alert()` popups, alongside a working link to `https://jmibarra86.medium.com/`.

### CUJ 3: Push Builds Stay Deterministic While Scheduled Sync Updates Medium Feed Safely

*   **Given**: A GitHub Actions workflow runs either on a `push` to `master` or on its scheduled (`schedule`) / manual (`workflow_dispatch`) trigger.
*   **When**:
    *   On `push` to `master`, the workflow skips network RSS fetching and builds deterministically from the Git-committed `src/data/medium-articles.json` snapshot.
    *   On `schedule` or `workflow_dispatch`, the sync step requests `https://medium.com/feed/@jmibarra86` and checks whether valid new articles update `src/data/medium-articles.json`.
*   **Then**: If the feed is unchanged or encounters a Cloudflare `403` / timeout / parse error, the job logs a warning, preserves the committed snapshot, and exits early without rebuilding or overwriting the live deployment; if valid updates arrive, the job commits and pushes `src/data/medium-articles.json` to `master` and completes the static build and GitHub Pages deployment within the same run.

## Technical Plan (Architecture)

### High-Level System Data Flow

The architecture separates scheduled Medium feed synchronization from deterministic static site builds. Code pushes compile directly from Git-committed data (`src/data/portfolio.ts` and `src/data/medium-articles.json`), while scheduled runs commit valid RSS updates before rebuilding. Visitors receive pre-rendered HTML, self-hosted font files, and compiled Tailwind CSS with client-side JavaScript limited to three interactive islands.

```mermaid
flowchart LR
    subgraph SyncFlow["Scheduled / Manual Sync (GitHub Actions schedule)"]
        RSS["Medium RSS XML (@jmibarra86)"] -->|"fetch + XML parse"| SyncScript["scripts/sync-medium-feed.mjs"]
        SyncScript -->|"HTTP 403 / timeout / unchanged"| ExitEarly["Exit early (keep live site untouched)"]
        SyncScript -->|"valid diff detected"| CommitSnap["Commit & push src/data/medium-articles.json"]
    end

    subgraph BuildFlow["Deterministic Static Build (push to master or post-sync)"]
        Snapshot["src/data/medium-articles.json"] --> NextBuild["next build (output: export)"]
        StaticData["src/data/portfolio.ts + WebP assets"] --> NextBuild
        NextBuild --> OutDir["Static Bundle (./out)"]
    end

    CommitSnap --> Snapshot

    subgraph Hosting["GitHub Pages"]
        OutDir -->|"actions/deploy-pages"| CDN["Static HTML + CSS + Assets"]
    end

    subgraph Browser["Visitor Browser"]
        CDN --> HTML["Pre-rendered Sections (Hero, Articles, Tech, Timeline, Metrics)"]
        CDN --> Islands["Client Islands (HeaderNav, ThemeToggle, ProjectsGrid)"]
    end
```

### Runtime, Static Export, and Native Asset Resolution

*   **Framework & Toolchain**: Next.js 15 (App Router in `src/app/`), React 19, TypeScript 5, and Tailwind CSS v4 via PostCSS, managed exclusively with `npm`. Custom Babel configuration (`.babelrc` and `babel-plugin-transform-define`) and `env-config.js` are deleted so Next.js uses its default SWC compiler.
*   **Static Export & Base Path**: `next.config.ts` enables static export (`output: 'export'`, trailing slashes, and `images: { unoptimized: true }`) and reads `NEXT_PUBLIC_BASE_PATH` resolved dynamically in CI by `actions/configure-pages` (supporting both custom domain roots and `/portfolio-jmi` subpaths).
*   **Native Asset & Favicon Handling**: Instead of custom string-concatenation helpers (`src/lib/assets.ts`), the 8 active project thumbnails are pre-converted once to `16:9` `.webp` assets under `src/assets/projects/` and imported statically as `StaticImageData` into `next/image`. Next.js automatically resolves `basePath` and injects intrinsic dimensions (`CLS = 0`). Placing `favicon.ico` inside `src/app/favicon.ico` alongside `metadataBase` in `layout.tsx` ensures App Router handles subpath icon and metadata resolution natively.

### Typed Content and Data Layer

All portfolio copy currently spread across legacy JavaScript modules consolidates into typed TypeScript contracts:

*   `src/types/portfolio.ts`: Declares strict interfaces for `ProfileMetadata` (including `projectsRepositoryIntro`), `NavigationLink`, `SocialLink`, `ProjectItem` (collapsing duplicated `source`/`visit` URLs into a single `repositoryUrl` and typing `image` as `StaticImageData`), `ArticleItem`, `ArticleFeedSnapshot`, `TechnologyCategory`, `TimelineMilestone`, and `AccomplishmentMetric`.
*   `src/data/portfolio.ts`: Exports typed constants migrating all existing Spanish content, fixing spelling errors, translating English headings to `Sobre mí`, normalizing technology tags (`JavaScript`, `Next.js`, `PyTorch`), and aligning experience metrics (`+15 años`).
*   `src/data/medium-articles.json`: Stores the normalized Medium feed snapshot committed to `master` as the single source of truth for static builds.

### Scheduled Medium RSS Sync Contract (`scripts/sync-medium-feed.mjs`)

A standalone Node.js ESM script keeps `src/data/medium-articles.json` current without client-side proxies:

1.  Fetches `https://medium.com/feed/@jmibarra86` with a bounded timeout and byte-size cap.
2.  Parses XML with entity expansion disabled and attributes ignored (ensuring `<guid isPermaLink="false">` resolves to a plain string), validating every URL via `new URL()` for `https:` protocol and a non-empty hostname.
3.  **Two-Tier Validation Policy**: Drops individual `<item>` entries that represent comment replies (lacking `<category>` tags) or fail URL/date validation; throws and exits non-destructively (preserving the committed JSON snapshot) if the XML payload is malformed, the channel `profileUrl` fails validation, or zero valid articles remain.

### Component Boundaries (Server vs. Client Split)

Components default to React Server Components, isolating `"use client"` strictly to interactive controls:

*   **Server Components**:
    *   `src/app/layout.tsx`: HTML shell (`lang="es"`), SEO/OpenGraph metadata (`metadataBase`), self-hosted Google fonts (`next/font/google` with fallback metrics adjustment), an inline pre-paint theme script reading `localStorage` inside `try/catch` (defaulting to `'dark'`), and persistent page chrome (`HeaderNav` receiving `<SocialLinks />` as a `ReactNode` slot prop, plus `Footer`).
    *   `src/app/page.tsx`: Composes the vertical page flow across the 6 content sections.
    *   `HeroSection`, `HeroBackgroundSvg`, `ProjectsSection`, `ArticlesSection` (formatting dates deterministically at build time in Spanish UTC), `TechnologiesSection`, `TimelineSection`, `AccomplishmentsSection`, `Footer`, and `SocialLinks`: Pre-rendered at build time with zero client component JavaScript.
*   **Client Components (`"use client"`)**:
    *   `HeaderNav`: Sticky navigation bar with anchor links, responsive mobile drawer, `ThemeToggle`, and the server-rendered `socialLinksSlot` prop.
    *   `ThemeToggle`: Stateless CSS theme switcher rendering both sun and moon icons toggled via `.dark` utility classes and updating `document.documentElement.classList` and `localStorage` inside `try/catch`, avoiding React 19 hydration mismatches.
    *   `ProjectsGrid`: Filter bar (`Todos` plus core tags shared across 2 or more projects) and responsive multi-column grid of `ProjectItem` cards using `next/image`.

### Visual Design System and Accessibility

*   **Design Tokens (`src/app/globals.css`)**: CSS custom properties mapped via Tailwind CSS v4 `@theme inline` tokens for light and `.dark` themes (backgrounds, elevated surfaces, borders, high-contrast text hierarchy, and cyan/indigo accents), sticky-header anchor scroll offsets, `:focus-visible` outlines, and `prefers-reduced-motion` safeguards.
*   **Layout Replacements**: Replaces the 1-slide `react-slick` carousel with a multi-column `16:9` card grid, replaces the horizontal scroll timeline and uncleaned `resize` listener with a semantic `<ol>` vertical timeline, and replaces `react-icons` with `lucide-react` UI icons plus dedicated SVG components (`BrandIcons`).

### Repository Cleanup and Automated Deployment

*   **Source Tree Cleanup**: Removes committed root build outputs (`index.html`, `404.html`, `_next/`, `out/`, `.nojekyll`, `vercel.svg`), removes duplicate `images/` and unused tutorial assets, removes `yarn.lock`, consolidates project thumbnails into `src/assets/projects/*.webp`, and deletes all legacy `src/pages/`, `src/layout/`, `src/styles/`, `src/themes/`, `src/services/`, and `src/components/` files.
*   **GitHub Actions Workflow (`.github/workflows/deploy.yml`)**: Runs offline deterministic builds on `push` to `master`, and runs conditional RSS sync -> change check -> commit/push (`contents: write`) -> build/deploy on `schedule` and `workflow_dispatch` using `actions/configure-pages` and `actions/deploy-pages`.

## Alternatives Considered

### Alternative A: Upgrade Existing UI Libraries In-Place (`antd`, `bootstrap`, `react-slick`, `styled-components`)

*   **Pros**: Allows incremental component edits instead of rewriting view templates from scratch; preserves familiar styled-component APIs.
*   **Cons**: Retains overlapping styling and component systems for a single six-section static page; ships hundreds of kilobytes of JavaScript and CSS resets; requires client-component wrappers and SSR registry boilerplate to make `styled-components` and `react-slick` work under Next.js App Router and React 19.
*   **Reason for Rejection**: Keeping redundant UI frameworks contradicts the re-engineering goal and bloats the static bundle when six presentational sections can be built on a single styling system.

### Alternative B: Migrate to Astro + TypeScript + Tailwind CSS v4

*   **Pros**: Ships zero client-side framework JavaScript by default; includes built-in static image optimization compatible with GitHub Pages without a server runtime.
*   **Cons**: Replaces the React and Next.js codebase with `.astro` templates, creating a mismatch between the portfolio repository itself and the author's stated React/Next.js specialization highlighted in the Technologies and Projects sections.
*   **Reason for Rejection**: Retaining Next.js and React keeps the public portfolio source aligned with the author's primary frontend stack while still achieving static export via `output: 'export'`.

### Alternative C: Next.js (App Router, Static Export) + TypeScript + Native CSS Modules

*   **Pros**: Zero external styling build plugins beyond Next.js defaults; keeps class lists short inside JSX templates.
*   **Cons**: Requires authoring and maintaining custom CSS files, responsive media queries, dark/light theme overrides, and spacing scales manually across every section component.
*   **Reason for Rejection**: Tailwind CSS v4 provides a unified design token and utility system, speeding up responsive layout and dark/light theme construction across all sections.

### Alternative D: Hybrid Static Snapshot + Browser-Side Medium Refresh (`api.rss2json.com`)

*   **Pros**: Displays newly published Medium articles immediately in the visitor's browser without waiting for a scheduled GitHub Actions build.
*   **Cons**: Continues making third-party network requests from every visitor's browser to `api.rss2json.com`; remains vulnerable to free-tier rate limits or service shutdown; can cause visible list updates after client hydration.
*   **Reason for Rejection**: Scheduled build-time RSS synchronization paired with a Git-committed JSON snapshot eliminates external browser dependencies and client hydration shifts.

### Alternative E: Manually Curated Static Articles Module (No RSS Sync)

*   **Pros**: Eliminates XML parsing, build-time network requests, Cloudflare `403` edge cases, and scheduled cron jobs.
*   **Cons**: Requires manually editing TypeScript files and pushing a Git commit whenever a new article is published on Medium.
*   **Reason for Rejection**: Conditional scheduled RSS synchronization keeps the Recent Articles section updated automatically via workflow commits whenever Medium returns new articles.

## Risks & Mitigations

*   **Medium / Cloudflare `403` Blocking on CI Runners**: Medium sits behind Cloudflare, which may return HTTP `403` to GitHub Actions IP ranges. *Mitigation*: `sync:articles` logs a warning and exits without modifying `src/data/medium-articles.json`; the `schedule` workflow exits early via `git diff --quiet` without rebuilding or overwriting the live site, and `npm run sync:articles` can be run locally if CI IPs remain blocked.
*   **GitHub Actions 60-Day Schedule Suspension**: GitHub automatically disables `on: schedule` triggers in public repositories after 60 days without repository commits. *Mitigation*: Valid feed updates committed automatically by the workflow reset the activity timer; if 60 days pass without new articles or code commits, the workflow can be re-enabled in the Actions tab and triggered manually via `workflow_dispatch`.
*   **GitHub Pages Cutover Branch Protection**: Repositories previously deploying from `gh-pages` often restrict the `github-pages` environment to the `gh-pages` branch, causing `actions/deploy-pages` on `master` to fail. *Mitigation*: Before merging to `master`, switch *Settings -> Pages -> Source* to `GitHub Actions` and allow `master` under *Settings -> Environments -> github-pages -> Deployment branches*.
*   **Unoptimized Static Image Payload (`images: { unoptimized: true }`)**: Displaying all 8 project thumbnails simultaneously in a grid increases image bytes if raw PNGs are served. *Mitigation*: Pre-convert all 8 thumbnails once to `16:9` `.webp` assets and set `loading="lazy"` and `decoding="async"` on `next/image`.

## Non-Functional Requirements

*   **Security & Input Sanitization**:
    *   `scripts/sync-medium-feed.mjs` parses untrusted external XML with entity expansion disabled (`processEntities: false`), a `1 MB` payload cap, plain-text extraction only (never rendering raw RSS HTML via `dangerouslySetInnerHTML`), and `new URL()` validation requiring `https:` and a non-empty hostname on every retained `link` and `profileUrl`.
    *   All external anchor tags (`target="_blank"`) must include `rel="noopener noreferrer"`.
*   **Performance & Payload Budget**:
    *   Total first-load client JavaScript bundle transferred (measured in `gzip` from native `next build` route output) must remain under `130 KB`, achieved by removing `antd`, `react-bootstrap`, `react-slick`, `styled-components`, and `react-icons` barrel imports, and keeping 5 of the 6 content sections as Server Components (alongside passing `<SocialLinks />` as a server slot).
    *   Zero Cumulative Layout Shift (`CLS = 0`) on initial load: fonts self-hosted via `next/font/google` with `display: 'swap'` and `adjustFontFallback: true`, intrinsic dimensions via `StaticImageData` on `next/image`, and inline `try/catch` theme initialization script before first paint.
*   **Rollout & Rollback**:
    *   Pre-merge repository settings required for cutover: (1) *Settings -> Pages -> Build and deployment -> Source* set to `GitHub Actions`, and (2) *Settings -> Environments -> github-pages -> Deployment branches* configured to allow `master`.
    *   Rollback restores the prior deployment by reverting the Pages source setting back to the untouched historical `gh-pages` branch without needing a new code commit (subject to GitHub Pages deployment propagation). Failed lint, typecheck, test, or build steps in GitHub Actions abort prior to `actions/deploy-pages`, leaving the currently live deployment intact.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

All code comments inside newly created TypeScript and JavaScript files must be written in Spanish, while all variable, function, interface, type, and component identifiers must be written in English. All file paths below are relative to the repository root.

### Phase 1: Repository Cleanup & Toolchain Configuration

#### 1. Legacy Configuration, Lockfiles, Build Outputs, and Unused Assets (Delete)

*   **Files**:
    *   Legacy config & lockfile: `./.babelrc`, `./env-config.js`, `./next.config.js`, `./yarn.lock`
    *   Committed root build artifacts: `./index.html`, `./404.html`, `./.nojekyll`, `./favicon.ico`, `./vercel.svg`, `./_next/**` (14 files)
    *   Committed `./out/**` directory (38 files): `./out/.nojekyll`, `./out/404.html`, `./out/favicon.ico`, `./out/index.html`, `./out/vercel.svg`, `./out/_next/static/**` (20 files), `./out/images/**` (13 files)
    *   Duplicate root `./images/**` directory (14 files): `./images/1.png`, `./images/2.png`, `./images/3.jpg`, `./images/4.jpg`, `./images/all-projects.png`, `./images/atlassian-forge.png`, `./images/chatbot-project.png`, `./images/gastos-app.png`, `./images/gemini-conversation-app.png`, `./images/medium.jpeg`, `./images/portfolio.png`, `./images/profile.jpeg`, `./images/projects.jpeg`, `./images/snake_ia_project.png`
    *   Unused/relocated `./public/` files (after moving `./public/favicon.ico` to `./src/app/favicon.ico` and converting the 8 active project images to `./src/assets/projects/*.webp` in Phase 2): `./public/vercel.svg`, `./public/favicon.ico`, `./public/images/**` (`2.png`, `all-projects.png`, `atlassian-forge.png`, `big-data-and-artificial-intelligenc.jpg`, `chatbot-project.png`, `crypto-app.png`, `gastos-app.png`, `gemini-conversation-app.png`, `medium.jpeg`, `portfolio.png`, `productivity-ts-app.png`, `react-note-app.png`, `snake_ia_project.png`)
*   **Rationale**: Removes 76 stale tracked build artifacts, duplicate directories, and unused tutorial assets (including unused `all-projects.png`) from the `HEAD` working tree.

#### 2. Legacy Pages Router, Styled-Components, and Unused UI Modules (Delete)

*   **Files**:
    *   Pages & API: `./src/pages/_app.js`, `./src/pages/_document.js`, `./src/pages/index.js`, `./src/pages/api/hello.js`
    *   Layout, Theme & Global Styled-Components: `./src/layout/Layout.js`, `./src/layout/LayoutStyles.js`, `./src/styles/globals.js`, `./src/styles/theme.js`, `./src/styles/GlobalComponents/index.js`, `./src/styles/GlobalComponents/Button.js`, `./src/themes/default.js`
    *   Legacy Data & Services: `./src/constants/constants.js`, `./src/services/medium-feed.js`
    *   Legacy Section & Unused Components: `./src/components/Acomplishments/Acomplishments.js`, `./src/components/Acomplishments/AcomplishmentsStyles.js`, `./src/components/Articles/Articles.js`, `./src/components/Articles/ArticlesStyles.js`, `./src/components/BackgrooundAnimation/BackgroundAnimation.js` (read geometry before deleting for `#23`), `./src/components/Footer/Footer.js`, `./src/components/Footer/FooterStyles.js`, `./src/components/Header/Header.js`, `./src/components/Header/HeaderStyles.js`, `./src/components/Hero/Hero.js`, `./src/components/Hero/HeroStyles.js`, `./src/components/NavDropDown/NavDropDown.js`, `./src/components/NavDropDown/index.js`, `./src/components/Projects/Projects.js`, `./src/components/Projects/ProjectsStyles.js`, `./src/components/SocialMedia/SocialMedia.jsx`, `./src/components/SocialMedia/SocialMediaStyles.js`, `./src/components/Technologies/Technologies.js`, `./src/components/Technologies/TechnologiesStyles.js`, `./src/components/TimeLine/TimeLine.js`, `./src/components/TimeLine/TimeLineStyles.js`
*   **Rationale**: Removes React 17 / Next 12 Pages Router code, `styled-components` files, unused `NavDropDown`, and client-side `rss2json` service before creating the App Router tree so no route collisions occur.

#### 3. `./.gitignore` (Modify)

*   **Type / Scope**: Git Ignore Rules
*   **Proposed Changes**: Append `/out/`, `next-env.d.ts`, and `*.tsbuildinfo`. Rationale: prevents Next.js static exports (such as the 38 files previously committed under `./out/**`) and TypeScript build info from being tracked in Git.

#### 4. `./package.json` & `./package-lock.json` (Modify)

*   **Type / Scope**: Package Manifest, Build Scripts & Lockfile
*   **Proposed Changes**:
    *   Remove `antd`, `bootstrap`, `gh-pages`, `react-bootstrap`, `react-icons`, `react-slick`, `slick-carousel`, `styled-components`, `styled-normalize`, and `babel-plugin-transform-define`.
    *   Add runtime dependencies `next` (`^15`), `react` (`^19`), `react-dom` (`^19`), and `lucide-react`.
    *   Add development dependencies `typescript` (`^5`), `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss` (`^4`), `@tailwindcss/postcss`, `postcss`, `eslint` (`^9`), `eslint-config-next` (`^15`), `@eslint/eslintrc`, and `fast-xml-parser`.
    *   Pin `"engines": { "node": ">=22.0.0" }`.
    *   Replace scripts with: `dev` (`next dev`), `sync:articles` (`node ./scripts/sync-medium-feed.mjs`), `build` (`next build`), `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `test` (`node --test ./tests/sync-medium-feed.test.mjs`), and `test:coverage` (`node --test --experimental-test-coverage ./tests/sync-medium-feed.test.mjs`).
    *   Regenerate `./package-lock.json` via `npm install`.

#### 5. `./tsconfig.json` (Create)

*   **Type / Scope**: TypeScript Configuration
*   **Proposed Changes**: Configure `strict: true`, `noEmit: true`, `target: "ES2022"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `esModuleInterop: true`, `isolatedModules: true`, `jsx: "preserve"`, Next.js compiler plugin, and path alias `"@/*": ["./src/*"]`. Rationale: enables JSON module imports (`medium-articles.json`) and strict TypeScript checking.

#### 6. `./next.config.ts` (Create)

*   **Type / Scope**: Next.js Static Export Configuration
*   **Proposed Changes**: Export `NextConfig` with `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`, and `basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined`. Rationale: replaces the empty `./next.config.js` and supports both custom domain roots (`undefined`) and GitHub Pages subpaths (`"/portfolio-jmi"`).

#### 7. `./postcss.config.mjs` (Create)

*   **Type / Scope**: CSS Build Configuration
*   **Proposed Changes**: Export PostCSS plugin map containing `"@tailwindcss/postcss": {}`.

#### 8. `./eslint.config.mjs` (Create)

*   **Type / Scope**: Static Analysis Configuration
*   **Proposed Changes**: Use `FlatCompat` from `@eslint/eslintrc` (with `import.meta.dirname`) to extend `"next/core-web-vitals"` and `"next/typescript"`, plus top-level `ignores: [".next/**", "out/**", "next-env.d.ts"]`.

*   **Phase 1 Checkpoint**: `npm ci` succeeds and `npm run lint` runs cleanly on the configuration baseline.

---

### Phase 2: Domain Types, Portfolio Data, WebP Assets & Medium RSS Sync

#### 9. `./src/types/portfolio.ts` (Create)

*   **Type / Scope**: TypeScript Domain Schemas
*   **Proposed Changes**: Export exact interfaces and union types (importing `StaticImageData` from `"next/image"`):
    *   `ProfileMetadata`: `{ name: string; greeting: string; roleSummary: string; specialtySummary: string; projectsRepositoryIntro: string; email: string; githubUrl: string; mediumUrl: string }`
    *   `NavigationLink`: `{ label: string; href: string }`
    *   `SocialPlatform`: `"linkedin" | "github" | "x" | "medium"`
    *   `SocialLink`: `{ platform: SocialPlatform; url: string; ariaLabel: string }`
    *   `ProjectItem`: `{ id: number; title: string; description: string; image: StaticImageData; tags: string[]; repositoryUrl: string }`
    *   `ArticleItem`: `{ guid: string; title: string; link: string; publishedAt: string; categories: string[] }`
    *   `ArticleFeedSnapshot`: `{ fetchedAt: string; profileUrl: string; articles: ArticleItem[] }`
    *   `TechnologyIconName`: `"frontend" | "backend" | "atlassian" | "servicenow" | "projects" | "database"`
    *   `TechnologyCategory`: `{ id: string; title: string; iconName: TechnologyIconName; items: string[] }`
    *   `TimelineMilestone`: `{ year: number; description: string }`
    *   `AccomplishmentMetric`: `{ value: string; label: string }`

#### 10. `./src/assets/projects/*.webp` (Create from existing `./public/images/`)

*   **Type / Scope**: Pre-Optimized Static Image Assets
*   **Proposed Changes**: Pre-convert the 8 active project images once to `16:9` `.webp` (`max width 960px`) in `./src/assets/projects/`: `ml-practice.webp`, `gemini-conversations.webp`, `snake-ia.webp`, `chatbot-pytorch.webp`, `atlassian-forge-csv.webp`, `portfolio-personal.webp`, `crypto-finance.webp`, and `mis-gastos.webp`. Rationale: reduces image transfer size and enables native `StaticImageData` resolution without adding `sharp` to CI.

#### 11. `./src/data/portfolio.ts` (Create)

*   **Type / Scope**: Static Portfolio Content Module
*   **Proposed Changes**: Export typed constants `profileMetadata`, `navigationLinks`, `socialLinks`, `projects`, `technologyCategories`, `timelineMilestones`, and `accomplishmentMetrics`. Migrate all copy from `./src/constants/constants.js`, `./src/components/Hero/Hero.js`, `./src/components/Technologies/Technologies.js`, `./src/components/SocialMedia/SocialMedia.jsx`, `./src/components/Footer/Footer.js`, `./src/components/Header/Header.js`, `./src/components/TimeLine/TimeLine.js`, and `./src/components/Acomplishments/Acomplishments.js`. Fix all typos (`repositorio`, `artículos`, `portfolio`, `Además`, `Podés`, `Página`, `más`, `Next.js`, `PHP`, `ServiceNow`, `PyTorch`, `React`), canonicalize tag casing (`JavaScript`, `Next.js`, `PyTorch`), translate `About` / `About me` to `Sobre mí`, and align experience counts to `+15 años`.

#### 12. `./src/data/medium-articles.json` (Create)

*   **Type / Scope**: Git-Committed Article Snapshot
*   **Proposed Changes**: Commit initial valid JSON matching `ArticleFeedSnapshot` (`fetchedAt`, `profileUrl: "https://jmibarra86.medium.com"`, `articles: ArticleItem[]`) populated from `@jmibarra86`. Rationale: isolates the `Artículos Recientes` section from external network failures during builds and visitor sessions.

#### 13. `./scripts/sync-medium-feed.mjs` (Create)

*   **Type / Scope**: Scheduled RSS Ingestion Script
*   **Proposed Changes**:
    *   Export `isSafeHttpsUrl(candidateUrl)` (`new URL(candidateUrl)` checking `protocol === "https:" && Boolean(parsed.hostname)`), `parseMediumRssXml(xmlContent, maxArticles = 10)`, and `syncMediumFeed()`.
    *   Guard CLI execution with `import.meta.url === pathToFileURL(process.argv[1]).href` so importing in unit tests never triggers a network call.
    *   Fetch `https://medium.com/feed/@jmibarra86` with `AbortSignal.timeout(10_000)`, `Accept: application/rss+xml, application/xml`, and a `1 MB` maximum response size guard.
    *   Instantiate `XMLParser` (`fast-xml-parser`) with `{ ignoreAttributes: true, processEntities: false, trimValues: true }`.
    *   Drop individual `<item>` nodes lacking non-empty `<category>` (filtering out Medium comment replies), valid `pubDate`, or valid HTTPS `link`.
    *   Throw an error if XML is malformed, `profileUrl` fails `isSafeHttpsUrl`, or `0` valid articles remain after filtering. In `syncMediumFeed()`, catch all fetch/parse/validation errors, log a warning to `stderr`, leave `./src/data/medium-articles.json` untouched, and exit with code `0`.

#### 14. `./tests/sync-medium-feed.test.mjs` (Create)

*   **Type / Scope**: Unit Test Suite (`node:test`)
*   **Proposed Changes**: Cover `100%` of branches in `isSafeHttpsUrl` and `parseMediumRssXml`: valid multi-item RSS XML, single-string vs. array `<category>`, filtering out comment `<item>` entries without `<category>`, filtering out individual items with `javascript:` / `http:` / malformed `link` or invalid `pubDate`, `maxArticles` truncation, and throwing on malformed/empty XML, invalid channel `link`, or zero remaining valid articles.

*   **Phase 2 Checkpoint**: `npm test`, `npm run test:coverage` (`100%` branch coverage on `scripts/sync-medium-feed.mjs`), and `npm run typecheck` pass.

---

### Phase 3: App Router, Design System & UI Sections

#### 15. `./src/app/favicon.ico` (Relocate from `./public/favicon.ico`)

*   **Type / Scope**: App Router Native Icon
*   **Proposed Changes**: Place `favicon.ico` at `./src/app/favicon.ico` so Next.js automatically resolves `basePath` (`/portfolio-jmi` or `/`).

#### 16. `./src/app/globals.css` (Create)

*   **Type / Scope**: Global Design System & Tailwind v4 Tokens
*   **Proposed Changes**:
    *   Declare `@import "tailwindcss";` and `@custom-variant dark (&:where(.dark, .dark *));`.
    *   Declare `@theme inline` mapping `--color-bg-primary: var(--bg-primary)`, `--color-bg-surface: var(--bg-surface)`, `--color-bg-elevated: var(--bg-elevated)`, `--color-text-primary: var(--text-primary)`, `--color-text-muted: var(--text-muted)`, `--color-border-subtle: var(--border-subtle)`, `--color-accent-primary: var(--accent-primary)`, `--color-accent-secondary: var(--accent-secondary)`, `--font-sans: var(--font-sans)`, and `--font-mono: var(--font-mono)`.
    *   Define `:root` light tokens (`--bg-primary: #f8fafc`, `--bg-surface: #ffffff`, `--bg-elevated: #f1f5f9`, `--text-primary: #0f172a`, `--text-muted: #475569`, `--border-subtle: #e2e8f0`, `--accent-primary: #0284c7`, `--accent-secondary: #4f46e5`) and `.dark` tokens (`--bg-primary: #0b0f19`, `--bg-surface: #111827`, `--bg-elevated: #1e293b`, `--text-primary: #f8fafc`, `--text-muted: #94a3b8`, `--border-subtle: #1e293b`, `--accent-primary: #38bdf8`, `--accent-secondary: #818cf8`).
    *   Add `scroll-margin-top` for sticky header anchor targets, visible `:focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)` rules.

#### 17. `./src/app/layout.tsx` (Create)

*   **Type / Scope**: Root App Router Layout (Server Component)
*   **Proposed Changes**: Export `metadata` (configuring `metadataBase`, Spanish title, description, and OpenGraph tags) and `RootLayout`. Render `<html lang="es" className="dark" suppressHydrationWarning>`, load `Plus_Jakarta_Sans` (`--font-sans`) and `JetBrains_Mono` (`--font-mono`) via `next/font/google` (`display: "swap"`, `adjustFontFallback: true`), inject an inline synchronous `<script>` wrapped in `try/catch` reading `localStorage.getItem("portfolio-theme")` (defaulting to `"dark"`) to set/remove `.dark` before first paint, and pass `<SocialLinks />` into `HeaderNav` via `socialLinksSlot` prop alongside `Footer`.

#### 18. `./src/app/page.tsx` & `./src/app/not-found.tsx` (Create)

*   **Type / Scope**: Home & Static 404 Routes (Server Components)
*   **Proposed Changes**: `page.tsx` composes `<main>` with `HeroSection`, `ProjectsSection`, `ArticlesSection`, `TechnologiesSection`, `TimelineSection`, and `AccomplishmentsSection`. `not-found.tsx` renders a Spanish 404 message and return-home `<Link href="/">` so `next build` generates `./out/404.html`.

#### 19. `./src/components/icons/BrandIcons.tsx` & `./src/components/layout/SocialLinks.tsx` (Create)

*   **Type / Scope**: SVG Social Icons & Links (Server Components)
*   **Proposed Changes**: `BrandIcons.tsx` exports `GitHubIcon`, `LinkedInIcon`, `XTwitterIcon`, and `MediumIcon` (`SVGProps<SVGSVGElement>`). `SocialLinks.tsx` maps `socialLinks` from `./src/data/portfolio.ts` with `target="_blank"`, `rel="noopener noreferrer"`, and Spanish `aria-label` attributes.

#### 20. `./src/components/layout/ThemeToggle.tsx` (Create)

*   **Type / Scope**: Interactive Control (`"use client"`)
*   **Proposed Changes**: Export stateless CSS `ThemeToggle` (zero `useState`/`useEffect`, avoiding React 19 hydration mismatches) rendering both `Sun` (`hidden dark:block`) and `Moon` (`block dark:hidden`) icons from `lucide-react` with static Spanish `aria-label="Cambiar tema de color"`. On click, toggle `document.documentElement.classList.toggle("dark")` and persist `"dark"` / `"light"` in `localStorage` inside `try/catch`.

#### 21. `./src/components/layout/HeaderNav.tsx` (Create)

*   **Type / Scope**: Sticky Header & Mobile Drawer (`"use client"`)
*   **Proposed Changes**: Accept `{ socialLinksSlot: ReactNode }` prop so `SocialLinks` remains server-only. Render brand link (`<Link href="/">` updated from Next 12 `<Link><a>` syntax), desktop anchor links (`Proyectos`, `Artículos`, `Tecnologías`, `Sobre mí`), `socialLinksSlot`, `ThemeToggle`, and responsive mobile drawer closing on link click or `Escape`.

#### 22. `./src/components/layout/Footer.tsx` (Create)

*   **Type / Scope**: Page Footer (Server Component)
*   **Proposed Changes**: Render contact link (`mailto:jmibarra86@gmail.com`), `SocialLinks`, and brief Spanish attribution.

#### 23. `./src/components/sections/HeroBackgroundSvg.tsx` & `./src/components/sections/HeroSection.tsx` (Create)

*   **Type / Scope**: Hero Section (Server Components)
*   **Proposed Changes**: `HeroBackgroundSvg.tsx` adapts the existing pure SVG geometry from `./src/components/BackgrooundAnimation/BackgroundAnimation.js` (fixing `fill="#46737"` on line 57, adding `aria-hidden="true"`, and binding stroke/fill opacity to theme CSS variables). `HeroSection.tsx` renders `profileMetadata` greeting, role summary, personal productivity specialization copy, anchor CTAs (`#projects` and `#about`), and `HeroBackgroundSvg`.

#### 24. `./src/components/sections/ProjectsSection.tsx` & `./src/components/sections/ProjectsGrid.tsx` (Create)

*   **Type / Scope**: Projects Section (Server Wrapper + `"use client"` Filter Grid)
*   **Proposed Changes**: `ProjectsSection.tsx` renders `<section id="projects">`, heading, `profileMetadata.projectsRepositoryIntro` CTA linking to `profileMetadata.githubUrl`, and `<ProjectsGrid projects={projects} />`. `ProjectsGrid.tsx` derives filter buttons starting with `"Todos"` followed by canonical tags appearing in `>= 2` projects (sorted by frequency descending, then alphabetically), renders `aria-pressed` filter controls, and displays matching cards in a 1/2/3-column grid using `next/image` (`StaticImageData`, `loading="lazy"`, `decoding="async"`), description, tag badges, and single `repositoryUrl` GitHub link.

#### 25. `./src/components/sections/ArticlesSection.tsx` (Create)

*   **Type / Scope**: Medium Articles Section (Server Component)
*   **Proposed Changes**: Import `./src/data/medium-articles.json`, inline `Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })` (returning `""` if `Number.isNaN(Date.parse(...))`), render `<section id="articles">` with 1/2-column article cards and bottom CTA link (`Ver todos mis artículos`) to `profileUrl`.

#### 26. `./src/components/sections/TechnologiesSection.tsx`, `TimelineSection.tsx`, & `AccomplishmentsSection.tsx` (Create)

*   **Type / Scope**: Skill Grid, Career Timeline & Accomplishments (Server Components)
*   **Proposed Changes**: `TechnologiesSection.tsx` renders `<section id="tech">` with `+15 años` summary and a 1/2/3-column grid of the 6 `technologyCategories` using `lucide-react` icons mapped by `iconName` and skill chips. `TimelineSection.tsx` renders `<section id="about">` titled `Sobre mí` with a semantic `<ol>` vertical timeline for the 6 `timelineMilestones` (`2009`–`2021`). `AccomplishmentsSection.tsx` renders `<section id="accomplishments">` titled `Logros personales` for `accomplishmentMetrics`.

*   **Phase 3 Checkpoint**: `npm run lint`, `npm run typecheck`, `npm run build` (empty `NEXT_PUBLIC_BASE_PATH`), and `NEXT_PUBLIC_BASE_PATH=/portfolio-jmi npm run build` all pass with zero warnings/errors.

---

### Phase 4: CI/CD, Documentation & E2E Verification

#### 27. `./.github/workflows/deploy.yml` (Create)

*   **Type / Scope**: CI/CD GitHub Actions Workflow
*   **Proposed Changes**: Configure `pages: write`, `id-token: write`, and `contents: write` permissions, concurrency group `"pages"`, and triggers on `push` (`branches: [master]`), `workflow_dispatch`, and `schedule` (`cron: "0 8 * * 1"`).
    *   On `schedule` / `workflow_dispatch`: run `npm ci`, run `npm run sync:articles`, check `git diff --quiet src/data/medium-articles.json`; if unchanged, end the job without building or deploying. If changed, commit and push `src/data/medium-articles.json` to `master`, then proceed to verification, build, and deploy.
    *   On `push` (and after sync commit): run `actions/configure-pages@v5` (`id: pages`), `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run build` (with `NEXT_PUBLIC_BASE_PATH: ${{ steps.pages.outputs.base_path }}`), `actions/upload-pages-artifact@v3` (`path: ./out`), and `actions/deploy-pages@v4`.

#### 28. `./README.md` (Modify)

*   **Type / Scope**: Project Documentation
*   **Proposed Changes**: Rewrite local setup, verification commands (`lint`, `typecheck`, `test:coverage`, `build`), Medium RSS sync usage, and GitHub Pages deployment instructions in Spanish, explicitly documenting the pre-merge GitHub Settings cutover steps (`Settings -> Pages -> Source: GitHub Actions` and `Settings -> Environments -> github-pages -> Deployment branches: master`).

*   **Phase 4 Checkpoint**: Serve `./out` locally and complete E2E visual and functional verification.

### Verification Plan

*   **Compilation & Bundle Budget**:
    *   `npm run build` outputs `./out/index.html` and `./out/404.html`, and native `next build` First Load JS (`gzip`) for `/` measures under `130 KB`.
    *   `NEXT_PUBLIC_BASE_PATH=/portfolio-jmi npm run build` succeeds and prefixes static chunk, WebP image, and `favicon.ico` references in `./out/index.html` with `/portfolio-jmi/`.
*   **Unit Tests & Coverage**: `npm test` and `npm run test:coverage` (`node --test --experimental-test-coverage ./tests/sync-medium-feed.test.mjs`) pass with `100%` branch coverage on `isSafeHttpsUrl` and `parseMediumRssXml` in `./scripts/sync-medium-feed.mjs`.
*   **Static Analysis & Linting**: `npm run typecheck` (`tsc --noEmit`) and `npm run lint` (`eslint .`) exit with zero errors and zero warnings.
*   **E2E / Integration**: Serve `./out` locally (`npx serve out`) and verify across mobile (`375px`) and desktop (`1440px`) viewports that: (1) all 6 sections, 8 WebP project images, and Medium articles render without console errors or `404` network requests; (2) project tag filtering updates visible cards; and (3) `ThemeToggle` switches dark/light themes and persists across page reload.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with the Elephant-Goldfish Model (EGM)*
