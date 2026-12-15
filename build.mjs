// Сборка лендингов: для каждой папки модели (910, 810, 610) с data.json
// генерирует index.html по общему шаблону _shared/template.mjs.
// Запуск: node build.mjs
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import render, { renderPolicy } from './_shared/template.mjs';

const ROOT = '.';
const models = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.') && existsSync(join(ROOT, d.name, 'data.json')))
  .map((d) => d.name);

for (const m of models) {
  const data = JSON.parse(readFileSync(join(ROOT, m, 'data.json'), 'utf8'));
  writeFileSync(join(ROOT, m, 'index.html'), render(data));
  writeFileSync(join(ROOT, m, 'policy.html'), renderPolicy(data));
  console.log(`✓ ${m}/index.html, ${m}/policy.html`);
}
