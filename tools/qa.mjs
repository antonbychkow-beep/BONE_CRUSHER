// Проверка лендинга: скриншоты десктоп + мобилка и ошибки консоли.
// Запуск: сначала `node build.mjs` и `python3 -m http.server 8765` из корня репозитория, затем `node tools/qa.mjs [модель] [базовый_url]`.
// Нужен Playwright (в облачной среде Claude Code он уже установлен: require('playwright')).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const model = process.argv[2] || '910';
const base = process.argv[3] || 'http://localhost:8765';
const out = new URL(`./qa-out/${model}/`, import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const sections = ['#tech', '#crush', '#about', '#specs', '#reviews', '#buy', '.ftr'];
const browser = await chromium.launch();
for (const [name, viewport, mobile] of [['d', { width: 1440, height: 900 }, false], ['m', { width: 390, height: 844 }, true]]) {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/${model}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500); // интро
  await page.evaluate(() => document.querySelector('[data-cookie-ok]')?.click());
  await page.screenshot({ path: out + name + '_hero.png' });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 300) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
  for (const sel of sections) {
    await page.evaluate((s) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + scrollY + (s === '#crush' && innerWidth > 860 ? 600 : 0)); }, sel);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: out + name + '_' + sel.replace(/[#.]/g, '') + '.png' });
  }
  console.log(name, 'высота', height, 'ошибки:', JSON.stringify(errors));
  await page.close();
}
await browser.close();
console.log('Скриншоты:', out);
