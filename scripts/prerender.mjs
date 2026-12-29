// Builds both pages: injects the markup and head into the Vite template.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage } from '../dist-ssr/prerender.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const htmlTag = '<html lang="en" data-theme="dark" data-locale="en">';
const rootTag = '<div id="root"></div>';

for (const marker of [htmlTag, rootTag, '</head>']) {
  if (!template.includes(marker)) {
    throw new Error(`template marker not found: ${marker}`);
  }
}

for (const locale of ['en', 'ru']) {
  const page = renderPage(locale);
  const html = template
    .replace(htmlTag, `<html lang="${page.lang}" data-theme="dark" data-locale="${page.lang}">`)
    .replace(rootTag, `<div id="root">${page.markup}</div>`)
    .replace('</head>', `${page.head}\n  </head>`);

  const target = locale === 'ru' ? join(dist, 'ru', 'index.html') : join(dist, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  console.log(`${target.slice(root.length + 1)}: ${html.length} bytes`);
}
