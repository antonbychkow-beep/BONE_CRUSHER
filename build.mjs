// Сборка лендингов: для каждой папки модели в Bone-Crusher/ с data.json
// генерирует index.html по общему шаблону Bone-Crusher/_shared/template.mjs.
// Запуск: node build.mjs
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import render from './Bone-Crusher/_shared/template.mjs';

const ROOT = 'Bone-Crusher';
const models = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && existsSync(join(ROOT, d.name, 'data.json')))
  .map((d) => d.name);

for (const m of models) {
  const data = JSON.parse(readFileSync(join(ROOT, m, 'data.json'), 'utf8'));
  writeFileSync(join(ROOT, m, 'index.html'), render(data));
  console.log(`✓ ${ROOT}/${m}/index.html`);
}
