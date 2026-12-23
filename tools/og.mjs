// Обложки для превью ссылок (1200×630): <модель>/img/og.jpg и _shared/img/og.jpg.
// Запуск: node tools/og.mjs && node build.mjs (нужен playwright). Заодно делает apple-touch-icon.png.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const MODELS = ['910', '810', '610'];
const data = MODELS.map((m) => JSON.parse(readFileSync(`${m}/data.json`, 'utf8')));
const page = (body) => `<!DOCTYPE html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geologica:wght@600;800;900&family=Golos+Text:wght@500;600&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0A0A0B;color:#fff;font-family:'Golos Text',sans-serif}
.glow{position:absolute;width:820px;height:820px;right:-180px;top:-90px;background:radial-gradient(closest-side,rgba(232,48,46,.6),rgba(232,48,46,0))}
.logo{position:absolute;left:64px;top:56px;width:300px}
.col{position:absolute;left:64px;top:160px;width:660px}
.kick{font-weight:600;font-size:25px;letter-spacing:.05em;text-transform:uppercase;color:#C9CCD1}
.model{font:900 150px/1 Geologica,sans-serif;letter-spacing:-.04em;margin:10px 0 14px;white-space:nowrap}
.h{font:800 48px/1.08 Geologica,sans-serif;color:#F2F0EC}
.tags{position:absolute;left:64px;bottom:52px;display:flex;gap:12px}
.tags span{font-weight:600;font-size:24px;padding:12px 22px;border-radius:99px;border:2px solid rgba(255,255,255,.22);white-space:nowrap}
.tags span.red{background:#E8302E;border-color:#E8302E}
.prod{position:absolute;filter:drop-shadow(0 30px 40px rgba(0,0,0,.7))}
</style>${body}`;
const logo = '<img class="logo" src="_shared/img/logo-white.svg">';

const covers = data.map((d, i) => [`${MODELS[i]}/img/og.jpg`, `<div class="glow"></div>${logo}
<div class="col"><p class="kick">Измельчитель пищевых отходов</p><p class="model">${d.model}</p><p class="h">${d.hero.h1}</p></div>
<div class="tags"><span class="red">Гарантия ${d.warranty || 6} ${(d.warranty || 6) < 5 ? 'года' : 'лет'}</span><span>Ozon</span><span>Яндекс Маркет</span></div>
<img class="prod" src="${MODELS[i]}/img/product.webp" style="height:550px;right:80px;top:40px">`]);
covers.push(['_shared/img/og.jpg', `<div class="glow"></div>${logo}
<div class="col" style="width:600px"><p class="h" style="font-size:66px;margin-top:30px">Измельчители пищевых отходов</p><p class="kick" style="margin-top:28px">BC 910 · BC 810 · BC 610</p></div>
<div class="tags"><span class="red">Ozon</span><span class="red">Яндекс Маркет</span></div>
${MODELS.map((m, i) => `<img class="prod" src="${m}/img/product.webp" style="height:${[430, 390, 340][i]}px;right:${[360, 190, 36][i]}px;bottom:52px">`).join('')}`]);

const proxy = process.env.HTTPS_PROXY;
const b = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = resolve('.og-tmp.html');
for (const [file, body] of covers) {
  writeFileSync(tmp, page(body));
  await p.goto(`file://${tmp}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (!(await p.evaluate(() => document.fonts.check('800 40px Geologica')))) throw new Error('шрифт не загрузился');
  await p.screenshot({ path: file, type: 'jpeg', quality: 88 });
  console.log('✓', file);
}
await p.setViewportSize({ width: 180, height: 180 });
writeFileSync(tmp, `<body style="margin:0;background:#E8302E"><img src="_shared/img/favicon.svg" width="180" height="180" style="display:block"></body>`);
await p.goto(`file://${tmp}`);
await p.screenshot({ path: '_shared/img/apple-touch-icon.png' });
unlinkSync(tmp);
await b.close();
