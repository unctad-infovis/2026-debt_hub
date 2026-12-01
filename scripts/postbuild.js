import fs from 'node:fs';
import path from 'node:path';

const distDir = 'dist';
const entries = ['hero', 'featured-charts', 'solutions', 'borrowers-platform', 'dmfas-highlight', 'debt-conference'];

// index.html isn't a Vite entry (see vite.config.js for why), so dist/index.html doesn't
// exist yet — assemble it from the project's root index.html template, using the exact
// <link>/<script> tags Vite already generated for each of the 5 real entries (never
// hand-typed/guessed, so it stays correct if chunking or filenames ever change).
const collectedTags = new Map();
for (const entry of entries) {
  const html = fs.readFileSync(path.join(distDir, `${entry}.html`), 'utf8');
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  // <link> is a void element (self-closing); <script> is not — its regex must also
  // capture the closing tag, or the browser parses everything after it as inert text
  // inside one giant unclosed <script> (script content is raw text until a literal
  // </script>, unlike normal HTML elements).
  for (const tag of head.match(/<script[^>]*>[\s\S]*?<\/script>|<link[^>]*>/g) ?? []) {
    const attr = tag.match(/(?:href|src)="([^"]+)"/);
    if (attr) collectedTags.set(attr[1], tag);
  }
}

// The template's own <script type="module" src="/src/jsx/Index*.jsx"> tags only work
// under `vite`'s dev server (live JSX transform) — drop them; the collected tags above
// already include each entry's real, built <script> alongside its stylesheets/preloads.
const indexHtml = fs
  .readFileSync('index.html', 'utf8')
  .replace(/\s*<script type="module" src="\/src\/jsx\/Index\w*\.jsx"><\/script>\n/g, '\n')
  .replace('</head>', `    ${[...collectedTags.values()].join('\n    ')}\n  </head>`);

fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml);

// Rewrite absolute asset paths to relative in every built HTML file (including the one
// just written above) so the site works when served from a subpath, e.g. GitHub Pages'
// https://unctad-infovis.github.io/2026-debt_hub/ rather than domain root.
for (const file of fs.readdirSync(distDir).filter(f => f.endsWith('.html'))) {
  const filePath = path.join(distDir, file);
  const html = fs
    .readFileSync(filePath, 'utf8')
    .replace(/href="\/(?!\/)/g, 'href="./')
    .replace(/src="\/(?!\/)/g, 'src="./');
  fs.writeFileSync(filePath, html);
}

// Fix CSS: convert absolute asset URLs to relative so they resolve correctly at subpaths
// (e.g. url('/assets/img/x.png') -> url('../assets/img/x.png') since CSS lives in dist/css/).
for (const file of fs.readdirSync(path.join(distDir, 'css'))) {
  const cssPath = path.join(distDir, 'css', file);
  const css = fs.readFileSync(cssPath, 'utf8');
  fs.writeFileSync(cssPath, css.replace(/url\(['"]?\/assets\//g, match => match.replace('/assets/', '../assets/')));
}

// A plain branded SVG, no image library needed: it renders fine as an <img> thumbnail
// anywhere Drupal's app picker shows one, and keeps the build dependency-free.
const buildPlaceholderThumbnail = title => {
  const safeTitle = String(title ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#004987"/>
  <rect width="1200" height="12" fill="#009edb"/>
  <text x="60" y="340" fill="#ffffff" font-family="Arial, sans-serif" font-size="56" font-weight="bold">${safeTitle}</text>
  <text x="60" y="390" fill="#ffffff" font-family="Arial, sans-serif" font-size="24">UNCTAD</text>
</svg>
`;
};

// Drupal app manifests: one per embeddable entry (public/assets/drupal-app*.json; Drupal
// detects them by their "schema" key, not their filename). On every build each manifest
// gets its version bumped, its js/css lists refreshed from the tags Vite generated for its
// entry page (shared chunk stylesheets can change), and a placeholder thumbnail generated
// when the declared image doesn't exist. The source copy in public/ keeps the version
// counter; the copy in dist/ (already copied by Vite) gets the same content.
const manifestDir = 'public/assets';
const manifestNames = fs
  .readdirSync(manifestDir, { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.endsWith('.json'))
  .map(entry => entry.name)
  .filter(name => {
    try {
      return 'schema' in JSON.parse(fs.readFileSync(`${manifestDir}/${name}`, 'utf8'));
    } catch {
      return false;
    }
  });

for (const name of manifestNames) {
  const manifestSource = `${manifestDir}/${name}`;
  const manifest = JSON.parse(fs.readFileSync(manifestSource, 'utf8'));
  manifest.version = String((Number.parseInt(manifest.version, 10) || 0) + 1);

  const entryPage = path.join(distDir, path.basename(manifest.index));
  if (fs.existsSync(entryPage)) {
    const head = fs.readFileSync(entryPage, 'utf8').match(/<head>([\s\S]*?)<\/head>/)[1];
    const stylesheets = [...head.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="\.\/css\/([^"]+)"/g)].map(match => `../css/${match[1]}`);
    // Entry pages carry one module script; the combined index.html carries all of them.
    const scripts = [...head.matchAll(/<script[^>]*src="\.\/(js\/[^"]+)"/g)].map(match => `../${match[1]}`);
    if (scripts.length) manifest.js = scripts;
    manifest.css = ['font/fonts.css', ...stylesheets];
  }

  // Never overwrites a real thumbnail: only fills in when the declared file is missing.
  if (manifest.thumbnail) {
    const declaredPath = path.join(manifestDir, manifest.thumbnail);
    if (!fs.existsSync(declaredPath)) {
      const svgRelative = manifest.thumbnail.replace(/\.(png|jpe?g)$/i, '.svg');
      const svgPath = path.join(manifestDir, svgRelative);
      fs.mkdirSync(path.dirname(svgPath), { recursive: true });
      fs.writeFileSync(svgPath, buildPlaceholderThumbnail(manifest.title));
      manifest.thumbnail = svgRelative;
      fs.mkdirSync(path.dirname(`${distDir}/assets/${svgRelative}`), { recursive: true });
      fs.copyFileSync(svgPath, `${distDir}/assets/${svgRelative}`);
    }
  }

  const manifestJson = `${JSON.stringify(manifest, null, 2)}\n`;
  fs.writeFileSync(manifestSource, manifestJson);
  fs.writeFileSync(`${distDir}/assets/${name}`, manifestJson);
}
