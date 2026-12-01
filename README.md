# 2026-debt_hub

**Live demo** https://unctad-infovis.github.io/2026-debt_hub/

## Rights of usage

Contact Teemo Tebest.

## How to build and develop

This is a Vite + React project.

* `npm install`
* `npm run start`

Project should start at: http://localhost:8080

For developing please refer to `package.json`

## Files and folders

All public assets go to folder `public`.

All source code goes to folder `src`.

## Packages

The following packages are used in this project by default.

### Shared UNCTAD packages

* **@unctad-infovis/general-tools** — shared React components (`ButtonAnchor`, `ButtonShare`, `ChartDataWrapper`, `Image`, `ProgressBar`, `Quote`, `Select`, `Tooltip`, `UNCTADSiteHeader`, `BackToTop`, …), helpers (`BasePath`, `LoadFile`, `CsvToJson`, `FormatNr`, `RoundNr`, `UseIsVisible`, …) and base design-token styles
* **@unctad-infovis/map-tools** — Highcharts map helpers (TopoJSON processing, disputed-territory colour resolution, mapline series, chrome styles), used to build the DMFAS country-usage map

These packages are published from the [`un-init-project`](https://github.com/unctad-infovis/un-init-project) monorepo to GitHub Packages, so installing needs an `.npmrc` with `@unctad-infovis:registry=https://npm.pkg.github.com` and a `GITHUB_PACKAGES_TOKEN` environment variable.

### Project specific

Debt Hub is UNCTAD's landing page bringing together its debt-related work — World of Debt (data & analysis), the Borrowers' Platform, and DMFAS (technical cooperation & debt-management software) — in one visual, data-driven place. It is **not** a single-page app: it is 5 independently embeddable Vite entries, each mounting its own React root, meant to be dropped onto a Drupal page as separate blocks alongside native Drupal content (publications, news):

* `hero.html` / `Hero.jsx` — title, strapline, full-bleed image, pill nav
* `featured-charts.html` / `FeaturedCharts.jsx` — World of Debt intro text and three key-figure tiles (from `meta.json`'s `featured_charts`) + a link to the full interactive dashboard
* `solutions.html` / `Solutions.jsx` — the page's core router: an intro with a quote plus 3 product cards linking to World of Debt, the Borrowers' Platform and DMFAS
* `borrowers-platform.html` / `BorrowersPlatform.jsx` — Borrowers' Platform block (intro text and three key-figure tiles from `meta.json`'s `borrowers_platform`)
* `dmfas-highlight.html` / `DmfasHighlight.jsx` — DMFAS intro text, three key-figure tiles + an optional country-usage map + a link out
* `debt-conference.html` / `DebtConference.jsx` — Debt conference block (details, date and image from `meta.json`'s `debt_conference`; `banner.enabled` also shows the event banner under the hero)

Root `index.html` is a **combined demo page** (built and deployed — it's the "Live demo" link above) stacking all 6 entries with dashed placeholder blocks standing in for native Drupal content, so the assembled page can be reviewed without a Drupal instance. It is a demo only: each entry also runs standalone at its own `.html` file, and that's how the real unctad.org page embeds them, never this combined file. See the implementation plan for the full architecture and open questions (DMFAS country dataset, dashboard country-deep-link support) still pending before launch.

**Drupal manifests:** each entry has a `public/assets/drupal-app*.json` (`drupal-app.json` embeds the whole page with all six containers and scripts, so one Drupal media item is enough; `drupal-app.<entry>.json`, including `drupal-app.hero.json`, embed a single section). `scripts/postbuild.js` bumps each `version`, refreshes the `js`/`css` lists from the built entry page, and generates a placeholder SVG thumbnail when the declared one is missing.

### Build & Dev Server

* **vite** — development server with hot module replacement and production bundler, replaces webpack
* **@vitejs/plugin-react** — adds React and JSX support to Vite

### React

* **react** — UI component library
* **react-dom** — renders React components to the DOM

### Formatter & Linter

* **@biomejs/biome** — formats and lints JS, JSX and CSS files on save, replaces ESLint + Prettier

### Minification

* **terser** — minifies the production JavaScript bundle, removes console.logs in production builds

### MDX

* **@mdx-js/rollup** — Vite/Rollup plugin that compiles MDX files into React components
* **@mdx-js/react** — provides React context for MDX components

## Cross-links and photos

`meta.json`'s `pillars` drives the cross-links between the solution cards and the three pillar sections (the card jump buttons). Links only render when the target section exists on the page. Each pillar has an `image_url` and `image_credit` for the chevron-shaped photo (currently unlicensed Shutterstock previews, mockup only – replace before launch); empty values show a neutral placeholder.

## Embedding rules (must not break the host CMS)

Every entry is embedded into a Drupal page, so this code must never affect anything outside its own containers.

* **CSS:** every rule is nested under `.app-root-2026-debt_hub` (the container class from `drupal-app*.json`). No bare element, `html`, `body`, `:root` or generic class selectors at the top level. `@keyframes` names carry a `debt_hub_` prefix.
* **JS selectors and ids:** never look up or create generic ids or classes (`#hero`, `.solutions`, `#map`). Use the project-specific container ids `#app-root-2026-debt_hub-<entry>`, React refs, or ids prefixed with the project name. `meta.json` `target_selector` and `pillar_target` values follow this too.
* **Globals:** add nothing to the host page beyond what is needed. Listeners are removed on unmount; the only intentional global is `window.appRef`, required by general-tools.
* The back-to-top button is rendered once by the hero entry (`position: fixed`), so it only exists on pages that embed the hero.
