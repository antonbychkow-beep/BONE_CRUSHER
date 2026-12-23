// Общий шаблон лендинга Bone Crusher. Данные модели — в <model>/data.json.
// Сборка: node build.mjs (из корня репозитория).

// Неразрывные пробелы: короткие слова и предлоги не висят в конце строки.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SHORT = 'в|и|с|к|о|у|а|я|на|по|за|до|от|из|не|ни|для|при|без|под|над|про|или|но|же|как|об|со|во|это|все|всё|ещё|уже';
const reShort = new RegExp(`(^|[\\s(«>])(${SHORT}) `, 'gi');
export const nb = (s = '') => String(s)
  .replace(reShort, (m, a, b) => a + b + ' ')
  .replace(reShort, (m, a, b) => a + b + ' ')
  .replace(/ —/g, ' —')
  .replace(/(\d) (?=[\dА-Яа-яA-Za-z₽])/g, '$1 ')
  .replace(/(\d)–(\d)/g, '$1⁠–⁠$2')
  .replace(/BC (\d{3})/g, 'BC $1');

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const pad = (i) => String(i + 1).padStart(2, '0');
const SH = '../_shared';
// Адрес, по которому опубликован сайт (для canonical, og:image, sitemap). При переезде на домен поменять здесь.
export const SITE = 'https://antonbychkow-beep.github.io/BONE_CRUSHER';
// Метка по содержимому файла: мессенджеры перечитают обложку только когда она изменилась
const hash = (path) => createHash('md5').update(readFileSync(new URL(`../${path}`, import.meta.url))).digest('hex').slice(0, 8);

// Превью ссылки (Telegram, MAX, VK, WhatsApp) и canonical
export const social = (url, title, desc, img, alt) => `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bone Crusher">
<meta property="og:locale" content="ru_RU">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/${img}?v=${hash(img)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">`;

// Разметка товара schema.org. Рейтинг не указываем: отзывы на сайте отобраны вручную.
const jsonLd = (d) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `Измельчитель пищевых отходов Bone Crusher ${d.modelFull}`,
  description: d.meta.description,
  image: [`${SITE}/${d.slug}/img/og.jpg`, `${SITE}/${d.slug}/img/product.webp`],
  brand: { '@type': 'Brand', name: 'Bone Crusher' },
  model: d.modelFull,
  url: `${SITE}/${d.slug}/`,
  offers: ['ozon', 'ym'].map((k) => ({ '@type': 'Offer', url: d.links[k], price: d.price.replace(/\D/g, ''), priceCurrency: 'RUB', seller: { '@type': 'Organization', name: mpName(k) } })),
}).replace(/</g, '\\u003c');

const arrow = `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const down = `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const mpName = (k) => (k === 'ozon' ? 'Ozon' : 'Яндекс Маркет');
const mpImg = (k) => `${SH}/img/${k === 'ozon' ? 'ozon' : 'ymarket'}.webp`;

const yrs = (n) => (/1\d$/.test(n) || !/[1-4]$/.test(n) ? 'лет' : /1$/.test(n) ? 'год' : 'года');
const W = (d) => String(d.warranty || 6);
// Ширина/высота вырезки прибора (img/product.webp)
const PS = (d) => d.productSize || [442, 808];

// Штамп «N лет»: плашка стоит, вращается только пунктирное кольцо с текстом
const stamp = (cls = '', w = 6) => `<div class="stamp ${cls}">
      <svg class="stamp__ring" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="72" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 6"/></svg>
      <b>${w}&nbsp;${yrs(w)}</b><small>гарантия<br>производителя</small>
    </div>`;

const head = (d, title, desc) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0A0A0B">
<link rel="icon" href="${SH}/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${SH}/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geologica:wght@300;400;500;600;700;800;900&family=Golos+Text:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${SH}/css/site.css">`;

export const DOCS = {
  policy: { title: 'Политика в отношении обработки персональных данных' },
  consent: { title: 'Согласие на обработку персональных данных' },
};
// Текст документа как есть; nb() применяется только к тексту между тегами
const legal = (key) => readFileSync(new URL(`./legal/${key}.html`, import.meta.url), 'utf8')
  .split(/(<[^>]+>)/).map((p) => (p.startsWith('<') ? p : nb(p))).join('').trim();

// Текст уведомления — как на bonecrusher.ru
const cookie = () => `<div class="cookie" data-cookie role="dialog" aria-live="polite" aria-labelledby="cookie-title" hidden>
  <p class="cookie__title" id="cookie-title">Мы используем cookie</p>
  <p>${nb('Мы используем файлы Cookies и сервис Яндекс.Метрика, чтобы понимать, как посетители пользуются сайтом, и делать его удобнее.')} Подробнее&nbsp;— в&nbsp;<a href="policy.html" data-policy>${nb('Политике использования Cookies')}</a>.</p>
  <button type="button" class="btn btn--red" data-cookie-ok>Хорошо</button>
</div>`;

const footer = (d) => `<footer class="ftr">
  <div class="wrap">
    <div class="flogo" data-logo="${SH}/img/logo-white.svg">
      <img class="flogo__img" src="${SH}/img/logo-white.svg" alt="Bone Crusher" width="256" height="43">
      <canvas class="flogo__cv" aria-hidden="true"></canvas>
    </div>
    <div class="ftr__cols">
      <div><p class="lbl lbl--mute">Отдел продаж</p><a class="ftr__ph" href="tel:${d.contacts.sales.tel}">${nb(d.contacts.sales.phone)}</a><a href="mailto:${d.contacts.sales.email}">${d.contacts.sales.email}</a></div>
      <div><p class="lbl lbl--mute">Сервис</p><a class="ftr__ph" href="tel:${d.contacts.service.tel}">${nb(d.contacts.service.phone)}</a><a href="mailto:${d.contacts.service.email}">${d.contacts.service.email}</a></div>
      <div><p class="lbl lbl--mute">Купить</p><a href="${esc(d.links.ozon)}" target="_blank" rel="noopener">Ozon ↗</a><a href="${esc(d.links.ym)}" target="_blank" rel="noopener">Яндекс Маркет ↗</a></div>
      <div><p class="lbl lbl--mute">Bone Crusher</p><a href="${esc(d.links.site)}" target="_blank" rel="noopener">bonecrusher.ru ↗</a><span>Измельчители пищевых отходов</span></div>
    </div>
    <div class="ftr__bot">
      <p>${nb(d.legal.copyright)}</p>
      <nav aria-label="Документы"><a href="${esc(d.links.studio || '#')}" target="_blank" rel="noopener">Создание сайта</a><span class="ftr__docs"><a href="policy.html" data-policy>${nb(DOCS.policy.title)}</a><a href="consent.html" data-policy>${nb(DOCS.consent.title)}</a></span></nav>
    </div>
  </div>
</footer>`;

const marquee = (words, cls = '') => {
  const row = words.map((w) => `<span>${nb(w)}</span><i aria-hidden="true"></i>`).join('');
  return `<div class="mq ${cls}" data-mq aria-hidden="true"><div class="mq__t">${row}${row}${row}${row}</div></div>`;
};

export default function render(d) {
  const t = nb;
  const [pw, ph] = PS(d);
  const hots = (d.tech.hots || [[24, 30], [28, 62], [76, 44], [74, 9]]);
  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head(d, d.meta.title, d.meta.description)}
${social(`${SITE}/${d.slug}/`, d.meta.title, d.meta.description, `${d.slug}/img/og.jpg`, `Измельчитель Bone Crusher ${d.modelFull}`)}
<script type="application/ld+json">${jsonLd(d)}</script>
<link rel="preload" as="image" href="img/product.webp">
</head>
<body>
<a class="skip" href="#main">К содержимому</a>

<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="hdr__logo" href="#top" aria-label="Bone Crusher — наверх"><img src="${SH}/img/logo-white.svg" alt="Bone Crusher" width="168" height="28"></a>
    <nav class="hdr__nav" aria-label="Разделы">
      <a href="#tech">Технологии</a><a href="#specs">Характеристики</a><a href="#reviews">Отзывы</a>
    </nav>
    <a class="hdr__phone" href="tel:${d.contacts.sales.tel}">${t(d.contacts.sales.phone)}</a>
    <a class="btn btn--red hdr__buy" href="#buy">Купить <span class="btn__ic">${arrow}</span></a>
  </div>
</header>

<main id="main">

<!-- 01 HERO -->
<section class="hero" id="top" data-hero>
  <div class="wrap hero__in">
    <div class="hero__wm" aria-hidden="true" data-fit><span>BONE</span> <span>CRUSHER</span> <span class="wm-model">${esc(d.model.replace(/^BC\s*/, ''))}</span></div>
    <div class="hero__stage" data-vortex>
      <div class="hero__floor" aria-hidden="true"></div>
      <canvas class="vx-canvas vx-canvas--back" aria-hidden="true"></canvas>
      <div class="hero__product" style="--ar:${pw}/${ph}"><img src="img/product.webp" alt="Измельчитель Bone Crusher ${esc(d.modelFull)}" width="${pw}" height="${ph}" fetchpriority="high"></div>
      <canvas class="vx-canvas vx-canvas--front" aria-hidden="true"></canvas>
      <div class="vx-items" aria-hidden="true">
        ${['bone', 'shrimp', 'apple', 'lemon', 'egg', 'bone', 'apple'].map((n) => `<img class="vx-item vx-item--${n}" src="${SH}/img/${n}.webp" alt="" draggable="false">`).join('\n        ')}
      </div>
      <div class="float float--price" data-float>
        <img src="img/product.webp" alt="" width="${Math.round(80 * pw / ph)}" height="80">
        <div><small>РРЦ · ${t(d.modelFull)}</small><b>${t(d.price)} ₽</b>
        <span class="float__mp"><img src="${SH}/img/ozon.webp" alt="Ozon" width="64" height="14"><img src="${SH}/img/ymarket.webp" alt="Яндекс Маркет" width="74" height="14"></span></div>
      </div>
      ${stamp('stamp--hero', W(d))}
      <div class="float float--sticker" data-float><b>${t(d.hero.sticker[0])}</b><small>${t(d.hero.sticker[1])}</small></div>
    </div>
    <div class="hero__content">
      <ul class="chips">${d.hero.chips.map((c) => `<li>${t(c)}</li>`).join('')}</ul>
      <h1 class="h-hero"><span class="h-hero__kicker">${t(`Измельчитель пищевых отходов Bone Crusher ${d.model}`).replace('Bone Crusher', 'Bone&nbsp;Crusher')}</span><span class="h-hero__main" data-split>${t(d.hero.h1)}</span></h1>
      <p class="lead">${t(d.hero.lead)}</p>
      <ul class="stats">${d.hero.stats.map(([v, l]) => `<li><b data-roll>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
      <div class="cta">${['ozon', 'ym'].map((k) => `<a class="mp-btn" href="${esc(d.links[k])}" target="_blank" rel="noopener"><span>Купить на</span><img src="${mpImg(k)}" alt="${mpName(k)}" width="${k === 'ozon' ? 100 : 116}" height="22">${arrow}</a>`).join('')}</div>
      <p class="hero__price">Цена ${t(d.price)}&nbsp;₽ (РРЦ)</p>
    </div>
  </div>
</section>

${marquee(d.marquee)}

<!-- 02 TECH -->
<section class="sec sec--light tech" id="tech">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="lbl">Внутри</p><h2 class="h2" data-split>${t(d.tech.title)}</h2></div>
      <p class="lead lead--dark">${t(d.tech.lead)}</p>
    </div>
    <div class="tech__grid" data-tech>
      <svg class="tech__lines" aria-hidden="true"></svg>
      <div class="tech__col">${d.tech.items.slice(0, 2).map((x, i) => techCard(x, i)).join('')}</div>
      <div class="tech__center">
        <div class="tech__prod" style="--k:${Math.min(1, (pw / ph) / (442 / 808)).toFixed(3)}"><img src="img/product.webp" alt="" width="${pw}" height="${ph}" loading="lazy">
          <i class="tech__scan" aria-hidden="true"></i>
          ${hots.map(([x, y], i) => `<i class="hot" data-hot="${i}" style="--x:${x}%;--y:${y}%"></i>`).join('')}
        </div>
        <div class="tech__float"><b data-count>${esc(d.tech.float[0])}</b><small>${t(d.tech.float[1])}</small></div>
      </div>
      <div class="tech__col">${d.tech.items.slice(2).map((x, i) => techCard(x, i + 2)).join('')}</div>
    </div>
    <ul class="kpis">${d.tech.materials.map(([v, l]) => `<li data-reveal><b data-roll>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
  </div>
</section>

<!-- 03 CRUSH -->
<section class="sec sec--dark crush" id="crush" data-crush>
  <div class="crush__pin">
    <div class="wrap crush__grid">
      <div class="crush__text">
        <p class="lbl">Дробление</p>
        <h2 class="h2" data-split>${t(d.crush.title)}</h2>
        <p class="lead">${t(d.crush.lead)}</p>
        <ul class="rows">${d.crush.counters.map(([v, l]) => `<li><b data-roll>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
      </div>
      <div class="crush__dial">
        <svg class="dial" viewBox="0 0 500 500" aria-hidden="true">
          <g class="dial__ticks">${Array.from({ length: 60 }, (_, i) => `<line x1="250" y1="${i % 5 ? 4 : 0}" x2="250" y2="${i % 5 ? 10 : 16}" transform="rotate(${i * 6} 250 250)"/>`).join('')}</g>
          <circle class="dial__track" cx="250" cy="250" r="222"/>
          <circle class="dial__bar" cx="250" cy="250" r="222" pathLength="100"/>
        </svg>
        <div class="dial__num"><b data-sixty>60</b><small>секунд на&nbsp;загрузку</small></div>
        <canvas class="bone-canvas" data-bone="${SH}/img/bone.webp" aria-hidden="true"></canvas>
        <div class="dial__cap" aria-live="polite"><small data-cap-n>01</small><b data-cap-t></b><span data-cap-p></span></div>
      </div>
    </div>
    <div class="wrap">
      <ol class="stages">${d.crush.stages.map(([h, p], i) => `<li><i></i><small>${pad(i)}</small><b>${t(h)}</b><span>${t(p)}</span></li>`).join('')}</ol>
    </div>
  </div>
</section>

<!-- 04 ABOUT -->
<section class="sec sec--light about" id="about">
  <div class="wrap about__grid">
    <div class="about__text">
      <p class="lbl">Для кого</p>
      <h2 class="h2" data-split>${t(d.about.title)}</h2>
      <p class="lead lead--dark">${t(d.about.lead)}</p>
      <button type="button" class="video" data-video="${esc(d.links.embed)}" data-reveal>
        <img src="img/${esc(d.about.videoThumb)}" alt="Видео об измельчителе Bone Crusher ${esc(d.model)}" loading="lazy">
        <span class="video__play"><svg viewBox="0 0 16 19" aria-hidden="true"><path d="M0 0 16 9.5 0 19Z" fill="currentColor"/></svg></span>
        <span class="video__t">Видео: ${t(d.model)} <br>в&nbsp;работе</span>
        <span class="video__vk">VK Видео</span>
      </button>
    </div>
    <div class="about__media">
      <div class="about__photo" data-clip><img src="img/${esc(d.about.img)}" alt="Измельчитель под мойкой на кухне" loading="lazy" data-parallax="-8"></div>
      <div class="sticker-red" data-pop><b>${t(d.about.sticker[0])}</b><small>${t(d.about.sticker[1])}</small></div>
    </div>
  </div>
  <div class="wrap">
    <ul class="points">${d.about.points.map(([h, p], i) => `<li data-reveal><small>${pad(i)}</small><b>${t(h)}</b><span>${t(p)}</span></li>`).join('')}</ul>
    ${d.about.extras ? aboutExtras(d.about.extras) : ''}
  </div>
</section>

<!-- 05 SPECS -->
<section class="sec sec--dark specs" id="specs">
  <div class="wrap specs__grid">
    <div class="specs__side">
      <p class="lbl">Характеристики</p>
      <h2 class="h2" data-split>${t(d.specs.title)}</h2>
      <p class="lead">Данные производителя. Полные таблицы — в&nbsp;инструкции и&nbsp;паспорте.</p>
      <figure class="drawing" data-clip><img src="img/${esc(d.specs.drawing)}" alt="Чертёж с размерами ${esc(d.model)}" loading="lazy"><figcaption>Чертёж · мм</figcaption></figure>
      <div class="docs">${d.specs.docs.map((x) => `<a class="doc" href="${esc(x.url)}" target="_blank" rel="noopener"><b>${t(x.title)}</b><small>${t(x.meta)}</small>${down}</a>`).join('')}</div>
    </div>
    <div class="specs__tables">
      ${d.specs.groups.map((g, gi) => `<details class="spec" ${gi === 0 ? 'open' : ''} data-spec>
        <summary><b>${t(g.title)}</b><small>${pad(gi)}</small><i aria-hidden="true"></i></summary>
        <dl>${g.rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>
      </details>`).join('\n      ')}
    </div>
  </div>
  <div class="wrap">
    <ul class="big">${d.specs.big.map(([v, l]) => `<li><b data-roll>${esc(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
    <p class="note">${t(d.specs.note)}</p>
  </div>
</section>

<!-- 06 REVIEWS -->
<section class="sec sec--light reviews${(d.reviews.items || []).length ? '' : ' reviews--empty'}" id="reviews">
  <div class="wrap sec__head">
    <div><p class="lbl">Отзывы</p><h2 class="h2" data-split>${(d.reviews.items || []).length ? 'Говорят те,<br>у&nbsp;кого уже стоит' : 'Что говорят<br>покупатели'}</h2>${(d.reviews.items || []).length ? '' : `<p class="lead lead--dark rv__empty">Реальные отзывы о&nbsp;${t(d.model)} — на&nbsp;карточках товара в&nbsp;Ozon и&nbsp;Яндекс&nbsp;Маркете.</p>`}</div>
    <div class="reviews__all">
      ${['ozon', 'ym'].map((k) => `<a class="pill" href="${esc(d.links[k])}" target="_blank" rel="noopener">Все отзывы на <img src="${mpImg(k)}" alt="${mpName(k)}" width="${k === 'ozon' ? 100 : 116}" height="22">${arrow}</a>`).join('\n      ')}
    </div>
  </div>
${(d.reviews.items || []).length ? `  <div class="rv" data-drag>
    <ul class="rv__track">
      ${d.reviews.items.map((r, i) => `<li class="rv__card ${i === 0 ? 'rv__card--dark' : ''}">
        <span class="rv__q" aria-hidden="true">«</span><small class="rv__m">${esc(r.src)}</small>
        <p>${t(r.text)}</p>
        <div class="rv__who"><i>${esc(r.name[0])}</i><div><b>${t(r.name)}</b><small>Покупатель ${t(d.model)}</small></div></div>
      </li>`).join('\n      ')}
    </ul>
  </div>
  <div class="wrap rv__nav"><div class="rv__bar"><i data-rvbar></i></div>
    <button type="button" class="rv__arr" data-rv="-1" aria-label="Предыдущий отзыв">${down}</button><button type="button" class="rv__arr" data-rv="1" aria-label="Следующий отзыв">${down}</button></div>
` : ''}</section>

${marquee(['Ozon', 'Яндекс Маркет', `Гарантия ${W(d)} ${yrs(W(d))}`, 'Доставка по России', 'Оригинал Bone Crusher'], 'mq--red')}

<!-- 07 BUY -->
<section class="sec sec--dark buy" id="buy">
  <svg class="buy__rings" viewBox="0 0 1200 520" aria-hidden="true"><ellipse cx="600" cy="260" rx="590" ry="250"/><ellipse class="r" cx="600" cy="260" rx="460" ry="195"/><ellipse cx="600" cy="260" rx="330" ry="140"/></svg>
  <div class="wrap">
    <div class="sec__head">
      <div><p class="lbl">Где купить</p><h2 class="h2 h2--xl" data-split>Заберите ${t(d.model)}<br>на&nbsp;маркетплейсе</h2></div>
      <p class="lead">Официальные карточки на&nbsp;Ozon и&nbsp;Яндекс Маркете. Доставка и&nbsp;оплата — по&nbsp;правилам площадки, гарантия — от&nbsp;производителя.</p>
    </div>
    <div class="shops">
      ${['ozon', 'ym'].map((k) => shopCard(d, k)).join('\n      ')}
      ${stamp('stamp--buy', W(d))}
    </div>
    <p class="note">Цена на&nbsp;площадке может отличаться от&nbsp;рекомендованной. <span class="note__q">Вопросы по&nbsp;товару: <a href="tel:${d.contacts.sales.tel}">${t(d.contacts.sales.phone)}</a>.</span></p>
  </div>
</section>

</main>

${footer(d)}

<div class="sbar" data-sbar aria-label="Купить">
  ${['ozon', 'ym'].map((k) => `<a href="${esc(d.links[k])}" target="_blank" rel="noopener"><img src="${mpImg(k)}" alt="Купить на ${mpName(k)}" width="${k === 'ozon' ? 84 : 98}" height="18"></a>`).join('\n  ')}
</div>

<div class="modal" data-modal hidden>
  <div class="modal__bg" data-modal-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-label="Окно">
    <button type="button" class="modal__x" data-modal-close aria-label="Закрыть">×</button>
    <div class="modal__frame"></div>
  </div>
</div>

${cookie()}

<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js" defer></script>
<script src="${SH}/js/site.js" defer></script>
</body>
</html>
`;

  function techCard(x, i) {
    return `<article class="tcard" data-card="${i}" data-reveal>
      <img src="img/${esc(x.img)}" alt="${esc(x.title)}" loading="lazy">
      <div><p class="lbl">${t(x.key)}</p><h3>${t(x.title)}</h3><p>${t(x.text)}</p></div>
    </article>`;
  }
}

function aboutExtras(x) {
  const t = nb;
  return `<div class="extras">
      <article class="xcard xcard--dark" data-reveal>
        <div class="xcard__txt"><p class="lbl">${t(x.scrappy.key)}</p><h3>${t(x.scrappy.title)}</h3>
          <ol>${x.scrappy.items.map(([h, p], i) => `<li><small>${pad(i)}</small><b>${t(h)}</b><span>${t(p)}</span></li>`).join('')}</ol></div>
        <img src="img/${esc(x.scrappy.img)}" alt="Mr. Scrappy" width="${x.scrappy.size[0]}" height="${x.scrappy.size[1]}" loading="lazy">
      </article>
      <article class="xcard" data-reveal><p class="lbl">${t(x.bolts.key)}</p><h3>${t(x.bolts.title)}</h3><p>${t(x.bolts.text)}</p></article>
      <article class="xcard xcard--wide" data-reveal><p class="lbl">${t(x.company.key)}</p><p>${t(x.company.text)}</p></article>
    </div>`;
}

function shopCard(d, k) {
  const ozon = k === 'ozon';
  return `<a class="shop shop--${k}" href="${esc(d.links[k])}" target="_blank" rel="noopener">
        <img class="shop__logo" src="${mpImg(k)}" alt="${mpName(k)}" width="200" height="44">
        <span class="shop__plate"></span><img class="shop__prod" src="img/product.webp" alt="" loading="lazy">
        <small class="lbl lbl--ink">${nb(d.modelFull)} · РРЦ</small>
        <b class="shop__price">${nb(d.price)} ₽</b>
        <ul><li>Доставка по&nbsp;России</li><li>Отзывы покупателей</li><li>Гарантия ${W(d)}&nbsp;${yrs(W(d))}</li></ul>
        <span class="shop__btn">Открыть на&nbsp;${ozon ? 'Ozon' : 'Маркете'} <i>${arrow}</i></span>
      </a>`;
}

// Политика и согласие: тексты дословно с bonecrusher.ru (_shared/legal/*.html)
export function renderLegal(d, key) {
  const doc = DOCS[key];
  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head(d, `${doc.title} — Bone Crusher ${d.model}`, doc.title)}
<meta name="robots" content="noindex">
</head>
<body class="page-doc"><script>if(top!==self)document.documentElement.classList.add("is-embed")</script>
<header class="hdr is-solid">
  <div class="wrap hdr__in">
    <a class="hdr__logo" href="./" aria-label="На главную"><img src="${SH}/img/logo-white.svg" alt="Bone Crusher" width="168" height="28"></a>
    <a class="btn btn--red hdr__buy" href="./#buy">Купить <span class="btn__ic">${arrow}</span></a>
  </div>
</header>
<main class="pdoc wrap">
  <p class="lbl">Документы</p>
  <h1 class="h2">${nb(doc.title)}</h1>
  ${legal(key)}
  <p><a class="pdoc__back" href="./">← Вернуться на&nbsp;сайт</a></p>
</main>
${footer(d)}
${cookie()}
<script src="${SH}/js/site.js" defer></script>
</body>
</html>
`;
}

// Корень сайта: переход на 910 + своя обложка (роботы мессенджеров по переходу не ходят)
export function renderRoot() {
  const title = 'Измельчители пищевых отходов Bone Crusher BC 910, 810, 610';
  const desc = 'Измельчители пищевых отходов Bone Crusher для кухонной мойки: BC 910, BC 810 и BC 610. Купить на Ozon и Яндекс Маркете.';
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${social(`${SITE}/`, title, desc, '_shared/img/og.jpg', 'Измельчители Bone Crusher BC 910, 810 и 610')}
<link rel="icon" href="_shared/img/favicon.svg" type="image/svg+xml">
<meta http-equiv="refresh" content="0; url=910/">
</head>
<body>
<h1>${title}</h1>
<p><a href="910/">Bone Crusher BC 910</a> · <a href="810/">Bone Crusher BC 810</a> · <a href="610/">Bone Crusher BC 610</a></p>
</body>
</html>
`;
}
