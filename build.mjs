// Сборка лендингов: для каждой папки модели (910, 810, 610) с data.json
// генерирует index.html, policy.html, consent.html по общему шаблону _shared/template.mjs.
// Запуск: node build.mjs
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import render, { renderLegal, renderRoot, DOCS, SITE } from './_shared/template.mjs';

const ROOT = '.';
const models = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.') && existsSync(join(ROOT, d.name, 'data.json')))
  .map((d) => d.name);

for (const m of models) {
  const data = JSON.parse(readFileSync(join(ROOT, m, 'data.json'), 'utf8'));
  const V = Date.now().toString(36);
  const bust = (h) => h.replace(/((?:src|href)="(?!https?:|\/\/|data:)[^"?#]+\.(?:css|js|webp|svg|jpg|png))"/g, `$1?v=${V}"`);
  writeFileSync(join(ROOT, m, 'index.html'), bust(render(data)));
  for (const key of Object.keys(DOCS)) writeFileSync(join(ROOT, m, `${key}.html`), bust(renderLegal(data, key)));
  console.log(`✓ ${m}/index.html, ${m}/policy.html, ${m}/consent.html`);
}

writeFileSync(join(ROOT, 'index.html'), renderRoot());
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${models.map((m) => `  <url><loc>${SITE}/${m}/</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('✓ index.html, sitemap.xml, robots.txt');
