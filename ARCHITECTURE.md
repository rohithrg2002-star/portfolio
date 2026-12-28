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
| `css/tokens.css` | Design tokens: "Graphite and Emerald" dark/light palettes, Inter + mono (dates & tech tags), 4/8px spacing grid, 8px/12px radii, `--container-max: 1280px` | `index.html`, `admin.html` |
| `css/base.css` | Reset, typography, `.skip-link`, `:focus-visible`, `.container`, `.section`, `prefers-reduced-motion` | `index.html`, `admin.html` |
| `css/components.css` | Reusable primitives (`.btn*`, `.badge*`, `.status-indicator`, `.tech-chip`, `.section-header`) | `index.html`, `admin.html` |
| `css/sections.css` | Responsive full-width desktop (`1280px`) section layouts (header, mobile drawer, hero, 2-col about/experience/projects/skills/contact, modal, footer) | `index.html` |
| `data/content.js` | Central `CONTENT` & `DEFAULT_FEATURE_FLAGS` store + `localStorage` `deepMerge`/save/reset helpers | `js/render.js`, `admin.js` |
| `js/main.js` | ES module bootstrapper (`initTheme`, `initNavigation`, `initRender`, `initInteractions`) + `storage` event listener for live Admin sync | `index.html` |
| `js/interactions.js` | Motion & UI interactions: `2px` scroll progress (`scaleX` using cached scroll metrics), Hero gentle scroll fade, sliding soft-pill `.nav-indicator` behind active desktop nav link, one-shot `IntersectionObserver` (`threshold: 0.05`, `rootMargin: '0px 0px 120px 0px'`) scroll reveal (16px headings + accent line draw, 12px text/cards/skills staggered 100ms max 5 items, thumbnail `1.04 -> 1` scale without transforming `.project-card` or parents, batched DOM reads), `rAF`-throttled section card cursor glow, smooth dim/brighten tag filter, circular View Transition theme reveal, card-to-modal View Transition, and 2s `"Copied"` email feedback | `js/main.js` |
| `js/theme.js` | `[data-theme="dark"\|"light"]` switcher, `prefers-color-scheme` system listener, `<meta name="theme-color">` synced from CSS `--bg`, optional `onToggle` hook | `js/main.js` |
| `js/nav.js` | Fixed always-visible header scroll compactness/shadow, mobile dropdown panel focus trap (`Tab`/`Escape`), `IntersectionObserver` scrollspy (`nav:active-change` event), `.back-to-top` | `js/main.js` |
| `js/render.js` | Hydrates SEO, section headers/titles, Hero, About, Experience, Projects, Skills, Contact, Footer from `getActiveContent()` with `escapeHtml()` + `sanitizeUrl()`, applies all visibility flags, manages Case Study modal | `js/main.js` |
| `js/modal.js` | Accessible dialog controller (`openModal`, `closeModal`, `setModalTransitionHook`) with `requestAnimationFrame` focus trap, `Escape`, backdrop click, trigger focus restoration | `js/render.js`, `js/interactions.js` |
| `admin.html` / `admin.css` / `admin.js` | Full Admin Control Center (8 sidebar tabs, passcode gate + updater, section/header/feature/per-tile visibility toggles, live `localStorage` sync, `content.js` & JSON export/import) | Direct navigation (`/admin.html`) |
| `assets/images/*` | `profile.jpg`, `nexis_erp_thumbnail.png`, `aether_db_thumbnail.png`, `opsflow_thumbnail.png`, `synthanalyze_thumbnail.png` | `data/content.js` |
| `assets/resume.pdf` | Valid PDF resume generated from placeholder `CONTENT` store; linked by desktop header, Hero, and mobile panel Resume download buttons | `index.html`, `data/content.js` |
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
  - `--font-sans`: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif` (`16.5px` body, `1.6` line-height, `70ch` max line width; hero title `clamp(2.25rem, 5vw, 3.5rem)` with `-0.03em` tracking)
  - `--font-mono`: `'IBM Plex Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace` (used strictly for `.tech-chip` tech tags and `.timeline-meta span:first-child` dates)
  - Weights: `--font-normal` (`400`), `--font-medium` (`500`), `--font-semibold` (`600`), `--font-bold` (`700`).
- **Spacing & Radii**: `--space-8` (`32px`) gap between main section cards; `--space-6` (`24px`) mobile / `--space-12` (`48px`) desktop padding inside `.section > .container` (`--surface`, `1px solid var(--border)`, `16px` radius `--radius-2xl`, while `#hero` remains open on `--bg`); inner cards (`.about-meta`, `.timeline-item`, `.project-card`, `.skills-group-row`, `.contact-card`) use `--bg` with `12px` radius; buttons/inputs use `8px` radius.
- **Theme Palettes (Warm Editorial Light & Graphite and Emerald Dark)** (`data-theme="dark"` default or `data-theme="light"`, auto-detected via `prefers-color-scheme` when no explicit preference is stored):
  - **Dark**: `--bg: #0C0E0D`, `--surface: #141716`, `--border: #262B29`, `--text: #ECEFED`, `--text-muted: #A3ACA7`, `--accent: #34D399`, `--accent-contrast: #0C0E0D`, `--link: #34D399`, `--status-dot: #34D399`, `--hero-gradient` (`rgba(52, 211, 153, 0.15)` glow fading into `--bg`).
  - **Light**: `--bg: #FFFBF0`, `--surface: #FFFEFA`, `--surface-card: #FFFFFF`, `--border: #F3EAD3`, `--text: #0A0A0A`, `--text-muted: #55504A`, `--accent: #0A0A0A`, `--accent-contrast: #FFFFFF`, `--link: #B45309`, `--link-active: #92400E`, `--status-dot: #F97316`, `--hero-gradient` (`#FFEBC4` glow fading into `--bg`).
  - **Accent Discipline**: `--accent` styles primary buttons (`.btn-primary`) with white text; `--link` styles links (always underlined in Light mode), focus rings, active nav pills, kickers, and highlights. All colours live in `css/tokens.css`.
  - **Semantic Status**: `--success`, `--warning`, `--error`, `--danger` (`var(--error)`).
  - **Timing Tokens (`css/tokens.css`)**: `--ease-smooth` (`cubic-bezier(0.25, 0.8, 0.25, 1)`), `--duration-press` (`120ms`), `--duration-fast` (`250ms`), `--duration-medium` (`450ms`), `--duration-slow` (`800ms`), and `--transition-press`/`--transition-fast`/`--transition-medium`/`--transition-slow`.
  - **Visual Restraint & Motion**: Minimal shadows (`--shadow-sm: none`), no gradients except the `6%` `--accent-glow` radial cursor spotlight inside `.section > .container::before` (with `overflow: clip` so sticky descendants still work, gated behind `@media (hover: hover)` and disabled under `prefers-reduced-motion`) and the floating `.site-header` / mobile panel backdrop-blurred `--header-bg` (`var(--surface)` fallback where `backdrop-filter` is unsupported), hover effects gated behind `@media (hover: hover)` (only `.project-card` lifts on hover; section cards brighten border only), `:active` press scale (`0.97` in `120ms`), Hero staggered entrance (`0/100/200/300/400ms`, finishes `1.2s`) + gentle scroll fade, View Transitions API (`450ms`) for circular theme reveal and card-to-modal morphing (fade fallback where unsupported), and scroll reveals strictly limited to `transform` and `opacity` (`800ms`, `100ms` stagger, `threshold: 0.05`, `rootMargin: '0px 0px 120px 0px'`, never transforming `.project-card` or its parents during reveal, with content visible if JS fails).

### Responsive Breakpoints
- `640px`: 2-column `.projects-grid`, horizontal `.footer-inner`, 2-column admin `.form-2col`.
- `768px`: scales section vertical padding (`--space-16`) and `h1`/`h2`; expands `.about-layout` (`1.6fr 0.8fr`), `.timeline-item` (`260px 1fr`), `.skills-list-card` (2-col grid), and `.contact-card` (`1.5fr 1fr`).
- `900px`: switches header from mobile pill (`54px`, `12px` edge gap, Name + theme + menu, `24px`-radius dropdown panel) to desktop pill (`60px`, `24px` left / `8px` right, `1fr auto 1fr` grid, `8px 10px` nav links, icon-only `44px` Resume button); in `admin.css`, collapses `.admin-sidebar` to `72px` icon rail.
- `1024px`: expands desktop nav link padding to `8px 16px` and displays full `Resume` label button.

### Accessibility
- `.skip-link` jumps to `#about`; `section[id]`, `.section`, and `.project-card` set `scroll-margin-top: var(--header-clearance)` (`calc(12px + safe-area-inset-top + --header-height + 16px)`) so headings and cards clear the floating top bar.
- `:focus-visible` draws a `2px solid var(--accent)` outline.
- `@media (prefers-reduced-motion: reduce)` sets `scroll-behavior: auto`, collapses transitions/animations, disables `::view-transition-*` movement, and prevents JS View Transitions / scroll-reveal hiding.
- `#case-study-modal` (with tech chips and `← Prev` / `Next →` project navigation) and `.mobile-drawer` trap `Tab`/`Shift+Tab` focus, dismiss on `Escape` or backdrop click, and restore focus to the triggering element.

---

## 4. HTML DOM Contracts (`index.html`)

- `<header class="site-header">`: `.site-logo`, `.desktop-nav` (`#about`..`#contact`), `#theme-toggle`, `#header-resume-btn`, `.mobile-menu-btn`.
- `.mobile-drawer-overlay` -> `#mobile-menu-panel.mobile-drawer`: `.mobile-nav-links`, `.mobile-drawer-footer` (`#mobile-resume-btn`).
- `<main id="main-content">`:
  - `#hero`: `.hero-stage` (editorial layout with `.hero-greeting`, centered `#hero-photo` backed by a soft `--accent` radial gradient and bottom alpha fade, `.hero-status-pill`, `.hero-specialties`, single `h1.hero-headline` containing `.hero-name-lockup` + `.hero-role-editorial`) above `.hero-footer-bar` (`.hero-actions` with `#hero-projects-btn` + `#hero-contact-btn`, `.hero-socials`).
  - `#about`: `#about-content` (hydrated with `.about-layout` splitting `.about-bio` + `.about-chips` and `.about-meta` Location box).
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
