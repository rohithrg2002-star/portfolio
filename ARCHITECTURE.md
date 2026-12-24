# Portfolio Codebase Architecture & Styling Reference

> **Purpose**: Authoritative technical reference for autonomous coding agents working in `/home/rohith-govind/my_prj/porfolio`. Every file path, CSS token, DOM contract, module lifecycle, and storage key below reflects the refined minimal portfolio on branch `refactor/minimal-portfolio`.

---

## 1. Project Identity & Runtime Model

- **Type**: Zero-build static web application using semantic HTML5, CSS Custom Properties, and native browser ES Modules (`<script type="module">`).
- **Package Metadata** (`package.json`):
  - `"name": "porfolio"`, `"type": "module"`, `"main": "admin.js"`.
  - Single npm dependency: `"@vercel/analytics": "^2.0.1"`.
- **Entry HTML Pages**:
  - `index.html`: Public developer portfolio (`Hero`, `About`, `Experience`, `Projects` + Case Study modal, `Skills`, `Contact`, `Footer`).
  - `admin.html`: Browser-based Admin Dashboard for editing content, toggling section/feature visibility flags, and exporting `data/content.js` or JSON backups. (Not linked from the public footer.)
- **Serving Locally**: Serve over HTTP from the repo root (e.g. `python3 -m http.server 8000` or `npx serve -l 8000 .`). ES module imports fail over `file://`.
- **Analytics**: Both `index.html` and `admin.html` inject `/_vercel/insights/script.js` only when `location.hostname` is neither `localhost` nor `127.0.0.1`, avoiding local 404 console errors. Both pages use an inline SVG `<link rel="icon">`.

---

## 2. File Inventory

### Active Runtime Files
| Path | Role | Loaded By |
| :--- | :--- | :--- |
| `index.html` | Semantic HTML5 shell, SEO/OG/JSON-LD metadata, sections, Case Study modal, footer | Browser entrypoint |
| `css/tokens.css` | Design tokens: neutral dark/light palettes, single blue accent, Inter + mono typography, 4/8px spacing grid, radii, `--container-max: 1280px` | `index.html`, `admin.html` |
| `css/base.css` | Reset, typography, `.skip-link`, `:focus-visible`, `.container`, `.section`, `prefers-reduced-motion` | `index.html`, `admin.html` |
| `css/components.css` | Reusable primitives (`.btn*`, `.badge*`, `.status-indicator`, `.tech-chip`, `.section-header`) | `index.html`, `admin.html` |
| `css/sections.css` | Responsive full-width desktop (`1280px`) section layouts (header, mobile drawer, hero, 2-col about/experience/projects/skills/contact, modal, footer) | `index.html` |
| `data/content.js` | Central `CONTENT` & `DEFAULT_FEATURE_FLAGS` store + `localStorage` `deepMerge`/save/reset helpers | `js/render.js`, `admin.js` |
| `js/main.js` | ES module bootstrapper (`initTheme`, `initNavigation`, `initRender`, `initInteractions`) + `storage` event listener for live Admin sync | `index.html` |
| `js/interactions.js` | Motion & UI interactions: `2px` scroll progress (`scaleX`), sliding `.nav-indicator`, `IntersectionObserver` scroll reveal (12px rise + 60ms project card stagger), smooth dim/brighten tag filter, circular View Transition theme reveal, card-to-modal View Transition, and 2s `"Copied"` email feedback | `js/main.js` |
| `js/theme.js` | `[data-theme="dark"\|"light"]` switcher, `prefers-color-scheme` system listener, `<meta name="theme-color">` sync, optional `onToggle` hook | `js/main.js` |
| `js/nav.js` | Sticky `.site-header.scrolled`, mobile drawer focus trap (`Tab`/`Escape`), `IntersectionObserver` scrollspy (`nav:active-change` event), `.back-to-top` | `js/main.js` |
| `js/render.js` | Hydrates SEO, section headers/titles, Hero, About, Experience, Projects, Skills, Contact, Footer from `getActiveContent()` with `escapeHtml()` + `sanitizeUrl()`, applies all visibility flags, manages Case Study modal | `js/main.js` |
| `js/modal.js` | Accessible dialog controller (`openModal`, `closeModal`, `setModalTransitionHook`) with `requestAnimationFrame` focus trap, `Escape`, backdrop click, trigger focus restoration | `js/render.js`, `js/interactions.js` |
| `admin.html` / `admin.css` / `admin.js` | Full Admin Control Center (8 sidebar tabs, passcode gate + updater, section/header/feature/per-tile visibility toggles, live `localStorage` sync, `content.js` & JSON export/import) | Direct navigation (`/admin.html`) |
| `assets/images/*` | `profile.jpg`, `nexis_erp_thumbnail.png`, `aether_db_thumbnail.png`, `opsflow_thumbnail.png`, `synthanalyze_thumbnail.png` | `data/content.js` |
| `assets/resume.pdf` | Linked by Hero and mobile drawer Resume download buttons (currently a 48-byte placeholder) | `index.html`, `data/content.js` |
| `robots.txt`, `sitemap.xml` | Static SEO directives and section anchor sitemap | Crawlers |

### External CDN Dependencies (`index.html` & `admin.html`)
- **Fonts**: Google Fonts `Inter` (`400;500;600;700`) and `IBM Plex Mono` (`400;500;600`).
- **Icons**: Pinned `https://unpkg.com/lucide@1.96.0/dist/umd/lucide.min.js` (`defer`). Brand icons (`github`, `linkedin`) are inline `<svg>` elements because Lucide v1.x removed brand icons.

---

## 3. Styling Architecture & Design Tokens

### Stylesheet Cascade Order
- `index.html`: `css/tokens.css` → `css/base.css` → `css/components.css` → `css/sections.css`
- `admin.html`: `css/tokens.css` → `css/base.css` → `css/components.css` → `admin.css`

### Design Tokens (`css/tokens.css`)
- **Layout**: `--container-max: 1280px` (full desktop viewport width with `32px` side padding; mobile single-column stacking to desktop 2-column grids for `#about`, `#experience`, `#projects`, `#skills`, `#contact`), `--header-height: 64px`.
- **Typography**:
  - `--font-sans`: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif`
  - `--font-mono`: `'IBM Plex Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace` (used only for `.tech-chip`, `.logo-tag`, and `<code>`)
  - Weights: `--font-normal` (`400`), `--font-medium` (`500`), `--font-semibold` (`600`), `--font-bold` (`700`).
- **Spacing (4/8px grid)**: `--space-1` (`4px`) through `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`), `--space-24` (`96px`).
- **Theme Palettes** (`data-theme="dark"` default or `data-theme="light"`, auto-detected via `prefers-color-scheme` when no explicit preference is stored):
  - **Dark**: neutral surfaces (`--bg: #0a0a0b`, `--surface: #131316`, `--surface-raised: #1a1a1f`, `--surface-hover: #222228`), thin borders (`--border: #27272a`), single accent (`--accent: #3b82f6`, `--accent-hover: #60a5fa`).
  - **Light**: neutral surfaces (`--bg: #fafafa`, `--surface: #ffffff`, `--surface-raised: #f4f4f5`, `--surface-hover: #e4e4e7`), borders (`--border: #e4e4e7`), single accent (`--accent: #2563eb`, `--accent-hover: #1d4ed8`).
  - **Semantic Status**: `--success`, `--warning`, `--error`, `--danger` (`var(--error)`).
  - **Timing Tokens (`css/tokens.css`)**: `--duration-fast` (`150ms`), `--duration-base` (`220ms`), `--duration-slow` (`320ms`), `--duration-theme` (`350ms`), `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`), `--ease-in-out` (`cubic-bezier(0.4, 0, 0.2, 1)`), and `--transition-fast`/`--transition-base`/`--transition-slow`.
  - **Visual Restraint & Motion**: Zero gradients, glows, or `backdrop-filter` glassmorphism; thin `1px` borders, hover effects gated behind `@media (hover: hover)`, `:active` press scale (`0.97`), Hero staggered entrance (`0/80/160/240ms`, finishes `560ms`), View Transitions API for circular theme reveal and card-to-modal morphing (fade fallback where unsupported), and motion strictly limited to `transform` and `opacity` with content visible if JS fails.

### Responsive Breakpoints
- `640px`: 2-column `.projects-grid`, horizontal `.footer-inner`, 2-column admin `.form-2col`.
- `768px`: shows `.desktop-nav` / hides `.mobile-menu-btn`; scales section vertical padding (`--space-16`) and `h1`/`h2`; expands `.about-layout` (`1.6fr 0.8fr`), `.timeline-item` (`260px 1fr`), `.skills-list-card` (2-col grid), and `.contact-card` (`1.5fr 1fr`).
- `900px` (`admin.css`): collapses `.admin-sidebar` to `72px` icon rail.

### Accessibility
- `.skip-link` jumps to `#about`; `section[id]` sets `scroll-margin-top` to clear the sticky 64px header on anchor navigation.
- `:focus-visible` draws a `2px solid var(--accent)` outline.
- `@media (prefers-reduced-motion: reduce)` sets `scroll-behavior: auto`, collapses transitions/animations, disables `::view-transition-*` movement, and prevents JS View Transitions / scroll-reveal hiding.
- `#case-study-modal` (with tech chips and `← Prev` / `Next →` project navigation) and `.mobile-drawer` trap `Tab`/`Shift+Tab` focus, dismiss on `Escape` or backdrop click, and restore focus to the triggering element.

---

## 4. HTML DOM Contracts (`index.html`)

- `<header class="site-header">`: `.site-logo`, `.desktop-nav` (`#about`..`#contact`), `#theme-toggle`, `.mobile-menu-btn`.
- `.mobile-drawer-overlay` -> `.mobile-drawer`: `.mobile-drawer-close`, `.mobile-nav-links`, `.mobile-drawer-footer` (Resume link).
- `<main id="main-content">`:
  - `#hero`: `.hero-status-pill`, `h1.hero-title`, `.hero-role`, `.hero-value-prop`, `.hero-actions` (`#projects` primary button, `#hero-resume-btn` secondary download button), `.hero-socials` (`[data-social="github"|"linkedin"|"email"]`).
  - `#about`: `#about-content` (hydrated with `.about-layout` splitting `.about-bio` and `.about-meta`).
  - `#experience`: `#experience-list` (hydrated with `.timeline-item` cards splitting `.timeline-header` and `.timeline-body`).
  - `#projects`: `#projects-filter` (tag chips populated by `js/interactions.js`), `#projects-grid` (hydrated with `.project-card` items and `.case-study-btn[data-project]`).
  - `#skills`: `#skills-container` (hydrated with `.skills-list-card` / `.skills-group-row` compact grouped list).
  - `#contact`: `#contact-heading`, `#contact-description`, `#contact-mailto-btn`, `#contact-github-link`, `#contact-linkedin-link`, `#contact-email-display`, `#contact-copy-btn` (one-click clipboard copy), `#contact-location-display`.
- `#case-study-modal`: `#modal-case-study-body`.
- `<footer class="site-footer">`: `#footer-copyright`, `#footer-github-link`, `#footer-linkedin-link`, `sitemap.xml`, `.back-to-top`.

---

## 5. Data Store, Admin CMS & Storage Keys

### `data/content.js` Schema
- `CONTENT`:
  - `seo`: `{ title, description, canonicalUrl }`
  - `profile`: `{ name, title, roleTag, location, availability, email, github, linkedin, resumeUrl }`
  - `hero`: `{ valueProp, projectsCtaText, resumeCtaText }`
  - `sections`: `{ about, experience, projects, skills, contact }` each with `{ label, title }`
  - `about`: `{ paragraphs: string[] }`
  - `experience`: `[{ visible, period, role, company, location, bullets: string[], skills: string[] }]`
  - `projects`: `[{ id, visible, title, category, summary, role, outcome, thumbnail, github, tags: string[], caseStudy: { problem, solution, architecture, results: string[] } }]`
  - `skills`: `Record<string, string[]>`
  - `contact`: `{ heading, description, ctaText, email, location }`
  - `footer`: `{ copyright }`
- `DEFAULT_FEATURE_FLAGS`:
  - `sections`: `{ hero, about, experience, projects, skills, contact }`
  - `sectionHeaders`: `{ about, experience, projects, skills, contact }` each with `{ showLabel, showTitle }`
  - `features`: `{ availabilityBadge, heroProjectsBtn, resumeDownload, heroSocials, aboutMeta, projectThumbnails, caseStudyModal, contactSocials, themeToggle, footer, footerSitemap, footerBackToTop }`
  - `hiddenSkills`: `Record<string, boolean>` (`true` hides a skill category tile)
- `getActiveContent()` / `getActiveFeatureFlags()` recursively `deepMerge()` `localStorage` overrides onto defaults (arrays replace whole-array).

### Browser Storage Keys
| Key | Storage | Owner | Purpose |
| :--- | :--- | :--- | :--- |
| `portfolio_custom_content` | `localStorage` | `data/content.js`, `admin.js` | User edits to `CONTENT` |
| `portfolio_feature_flags` | `localStorage` | `data/content.js`, `admin.js` | Visibility toggle overrides |
| `portfolio_admin_auth` | `sessionStorage` | `admin.js` | `'true'` when authenticated |
| `portfolio_admin_passcode` | `localStorage` | `admin.js` | Optional custom passcode (default fallback `'admin123'`) |
| `alex_carter_theme` | `localStorage` | `js/theme.js` | `'dark'` or `'light'` |

### Admin Control Center (`admin.html` / `admin.js`)
- 8 keyboard-accessible `<button role="tab">` tabs (horizontal scrollable bar on `<= 900px`): `toggles` (master sections, per-section labels/titles + show/hide switches, 12 UI element toggles), `hero`, `about`, `experience` (with per-card `visible` switch), `projects` (with per-tile `visible` switch), `skills` (with per-category `visible` switch), `contact` (Contact & Footer), `publish` (SEO metadata, passcode updater, `content.js` download, JSON v3.1.0 export/import, factory reset).
- Live Sync: `js/main.js` listens to the browser `storage` event and re-runs `initRender()` when `admin.html` updates `localStorage` in another tab.

---

## 6. Current Placeholders & Maintenance Rules

- **Placeholder Content Notice**: `data/content.js`, `index.html`, `robots.txt`, `sitemap.xml`, and `assets/resume.pdf` currently still hold the original `"Alex Carter"` / `https://alexcarter.dev/` placeholder copy and demo experience/projects until real details are supplied.
- **Security**: Always route dynamic text through `escapeHtml()` and URLs through `sanitizeUrl()` when rendering inside `innerHTML`.
- **Styling**: Keep changes inside `css/tokens.css`, `css/base.css`, `css/components.css`, `css/sections.css`, and `admin.css`; verify dark + light themes at `375px`, `768px`, and `1280px` with zero console errors.
