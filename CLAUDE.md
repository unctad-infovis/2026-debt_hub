# Project rules

This project is embedded into the UNCTAD Drupal CMS. It must NEVER break or affect the host site.

* All CSS must be nested under `.app-root-2026-debt_hub`; no global, element, `html`, `body` or `:root` selectors; prefix `@keyframes` with `debt_hub_`.
* JS must only touch its own DOM: use project-specific selectors (`#app-root-2026-debt_hub-<entry>`), refs, or project-prefixed ids. Never use generic ids/classes such as `#hero` or `.solutions`, including in `meta.json` selectors.
* Clean up any global listeners on unmount.
* Build with `npm run build`; deploy with commit, push, `npm run sync-gh-pages`. See README.md.
