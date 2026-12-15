// Общий шаблон лендинга Bone Crusher. Данные модели — в <model>/data.json.
// Сборка: node build.mjs (из корня репозитория).

// Неразрывные пробелы: короткие слова и предлоги не висят в конце строки.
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

const arrow = `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const down = `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" stroke="currentColor" stroke-width="1.6"/></svg>`;

const mpBtn = (d, kind, cls = '') => {
  const isOzon = kind === 'ozon';
  return `<a class="mp-btn ${cls}" href="${esc(d.links[kind])}" target="_blank" rel="noopener" data-magnetic>
    <span>Купить на</span><img src="${SH}/img/${isOzon ? 'ozon' : 'ymarket'}.webp" alt="${isOzon ? 'Ozon' : 'Яндекс Маркет'}" width="${isOzon ? 100 : 116}" height="${isOzon ? 22 : 22}">${arrow}</a>`;
};

export default function render(d) {
  const t = nb;
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(d.meta.title)}</title>
<meta name="description" content="${esc(d.meta.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(d.meta.title)}">
<meta property="og:description" content="${esc(d.meta.description)}">
<meta property="og:image" content="img/og.jpg">
<meta name="theme-color" content="#0A0A0B">
<link rel="icon" href="${SH}/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geologica:wght@300;400;500;600;700;800;900&family=Golos+Text:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="img/product.webp">
<link rel="stylesheet" href="${SH}/css/site.css">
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
  <div class="hero__wm" aria-hidden="true"><span>BONE</span> <span>CRUSHER</span></div>
  <div class="hero__stage" data-vortex>
    <svg class="drain" viewBox="0 0 1000 420" aria-hidden="true">
      <defs>
        <linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#4a4c50"/><stop offset=".5" stop-color="#d9dbde"/><stop offset="1" stop-color="#3c3e42"/></linearGradient>
        <radialGradient id="hole" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#e8302e" stop-opacity=".55"/><stop offset=".55" stop-color="#2a0505" stop-opacity=".6"/><stop offset="1" stop-color="#050505"/></radialGradient>
      </defs>
      <ellipse class="drain__ring" cx="500" cy="210" rx="490" ry="200"/>
      <ellipse class="drain__ring" cx="500" cy="210" rx="400" ry="163"/>
      <ellipse class="drain__ring drain__ring--red" cx="500" cy="210" rx="315" ry="128"/>
      <ellipse cx="500" cy="210" rx="230" ry="94" fill="url(#steel)"/>
      <ellipse cx="500" cy="212" rx="205" ry="82" fill="url(#hole)"/>
    </svg>
    <canvas class="vx-canvas vx-canvas--back" aria-hidden="true"></canvas>
    <div class="hero__product"><img src="img/product.webp" alt="Измельчитель Bone Crusher ${esc(d.modelFull)}" width="442" height="808" fetchpriority="high"></div>
    <canvas class="vx-canvas vx-canvas--front" aria-hidden="true"></canvas>
    <div class="vx-items" aria-hidden="true">
      ${['bone', 'shrimp', 'apple', 'lemon', 'egg', 'bone'].map((n) => `<img class="vx-item vx-item--${n}" src="${SH}/img/${n}.webp" alt="" draggable="false">`).join('\n      ')}
    </div>
    <div class="float float--price" data-float>
      <img src="img/product.webp" alt="" width="44" height="80">
      <div><small>РРЦ · ${t(d.modelFull)}</small><b>${t(d.price)} ₽</b>
      <span class="float__mp"><img src="${SH}/img/ozon.webp" alt="Ozon" width="64" height="14"><img src="${SH}/img/ymarket.webp" alt="Яндекс Маркет" width="74" height="14"></span></div>
    </div>
    <div class="stamp" data-spin><b>6 лет</b><small>гарантия<br>производителя</small></div>
    <div class="float float--sticker" data-float><b>${t(d.hero.sticker[0])}</b><small>${t(d.hero.sticker[1])}</small></div>
  </div>
  <div class="wrap hero__content">
    <ul class="chips">${d.hero.chips.map((c) => `<li>${t(c)}</li>`).join('')}</ul>
    <h1 class="h-hero" data-split>${t(d.hero.h1)}</h1>
    <p class="lead">${t(d.hero.lead)}</p>
    <ul class="stats">${d.hero.stats.map(([v, l]) => `<li><b>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
    <div class="cta">${mpBtn(d, 'ozon')}${mpBtn(d, 'ym')}</div>
    <p class="hero__price">Цена ${t(d.price)}&nbsp;₽ (РРЦ)</p>
  </div>
  <div class="hero__cue" aria-hidden="true">↓ листайте — заглянем в&nbsp;слив</div>
</section>

<!-- 02 TECH -->
<section class="sec sec--light tech" id="tech">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="lbl">Внутри · 02 / 07</p><h2 class="h2" data-split>${t(d.tech.title)}</h2></div>
      <p class="lead lead--dark">${t(d.tech.lead)}</p>
    </div>
    <div class="tech__grid">
      <div class="tech__col">${d.tech.items.slice(0, 2).map(techCard).join('')}</div>
      <div class="tech__center">
        <div class="tech__prod" data-parallax="-6"><img src="img/product.webp" alt="" width="442" height="808" loading="lazy">
          <i class="hot" style="--x:18%;--y:28%"></i><i class="hot" style="--x:80%;--y:42%"></i><i class="hot" style="--x:22%;--y:55%"></i><i class="hot" style="--x:74%;--y:10%"></i>
        </div>
        <div class="tech__float"><b data-count>${esc(d.tech.float[0])}</b><small>${t(d.tech.float[1])}</small></div>
      </div>
      <div class="tech__col">${d.tech.items.slice(2).map(techCard).join('')}</div>
    </div>
    <ul class="kpis kpis--dark">${d.tech.materials.map(([v, l]) => `<li data-reveal><b>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
  </div>
</section>

<!-- 03 CRUSH -->
<section class="sec sec--dark crush" id="crush" data-crush>
  <div class="crush__pin">
    <div class="wrap crush__grid">
      <div class="crush__text">
        <p class="lbl">Дробление · 03 / 07</p>
        <h2 class="h2" data-split>${t(d.crush.title)}</h2>
        <p class="lead">${t(d.crush.lead)}</p>
        <ul class="rows">${d.crush.counters.map(([v, l]) => `<li><b>${t(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
      </div>
      <div class="crush__dial">
        <svg class="dial" viewBox="0 0 500 500" aria-hidden="true">
          <g class="dial__ticks">${Array.from({ length: 60 }, (_, i) => `<line x1="250" y1="${i % 5 ? 4 : 0}" x2="250" y2="${i % 5 ? 10 : 16}" transform="rotate(${i * 6} 250 250)"/>`).join('')}</g>
          <circle class="dial__track" cx="250" cy="250" r="222"/>
          <circle class="dial__bar" cx="250" cy="250" r="222" pathLength="100"/>
        </svg>
        <div class="dial__num"><b data-sixty>60</b><small>секунд на загрузку</small></div>
        <canvas class="bone-canvas" data-bone="${SH}/img/bone.webp" aria-hidden="true"></canvas>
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
      <p class="lbl">Для кого · 04 / 07</p>
      <h2 class="h2" data-split>${t(d.about.title)}</h2>
      <p class="lead lead--dark">${t(d.about.lead)}</p>
      <a class="video" href="${esc(d.links.video)}" target="_blank" rel="noopener" data-reveal>
        <img src="img/${esc(d.about.videoThumb)}" alt="" loading="lazy">
        <span class="video__play" data-magnetic><svg viewBox="0 0 16 19" aria-hidden="true"><path d="M0 0 16 9.5 0 19Z" fill="currentColor"/></svg></span>
        <span class="video__t">Видео: ${t(d.model)} <br>в&nbsp;работе</span>
        <span class="video__vk">VK Видео ${arrow}</span>
      </a>
    </div>
    <div class="about__media">
      <div class="about__photo" data-clip><img src="img/${esc(d.about.img)}" alt="Измельчитель под мойкой на кухне" loading="lazy" data-parallax="-8"></div>
      <div class="sticker-red" data-pop><b>${t(d.about.sticker[0])}</b><small>${t(d.about.sticker[1])}</small></div>
    </div>
  </div>
  <div class="wrap">
    <ul class="points">${d.about.points.map(([h, p], i) => `<li data-reveal><small>${pad(i)}</small><b>${t(h)}</b><span>${t(p)}</span></li>`).join('')}</ul>
  </div>
</section>

<!-- 05 SPECS -->
<section class="sec sec--dark specs" id="specs">
  <div class="wrap specs__grid">
    <div class="specs__side">
      <p class="lbl">Характеристики · 05 / 07</p>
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
    <ul class="big">${d.specs.big.map(([v, l]) => `<li><b data-count>${esc(v)}</b><span>${t(l)}</span></li>`).join('')}</ul>
    <p class="note">${t(d.specs.note)}</p>
  </div>
</section>

<!-- 06 REVIEWS -->
<section class="sec sec--light reviews" id="reviews">
  <!-- ${esc(d.reviews.note)} -->
  <div class="wrap sec__head">
    <div><p class="lbl">Отзывы · 06 / 07</p><h2 class="h2" data-split>Говорят те,<br>у&nbsp;кого уже стоит</h2></div>
    <div class="reviews__all">
      <a class="pill" href="${esc(d.links.ozon)}" target="_blank" rel="noopener">Все отзывы на <img src="${SH}/img/ozon.webp" alt="Ozon" width="100" height="22">${arrow}</a>
      <a class="pill" href="${esc(d.links.ym)}" target="_blank" rel="noopener">Все отзывы на <img src="${SH}/img/ymarket.webp" alt="Яндекс Маркет" width="116" height="22">${arrow}</a>
    </div>
  </div>
  <div class="rv" data-drag>
    <ul class="rv__track">
      ${d.reviews.items.map((r, i) => `<li class="rv__card ${i === 0 ? 'rv__card--dark' : ''}">
        <span class="rv__q" aria-hidden="true">«</span><small class="rv__m">${t(d.modelFull)}</small>
        <p>${t(r.text)}</p>
        <div class="rv__who"><i>${esc(r.name[0])}</i><div><b>${t(r.name)}</b><small>${t(r.meta)}</small></div></div>
      </li>`).join('\n      ')}
    </ul>
  </div>
  <div class="wrap"><div class="rv__bar"><i data-rvbar></i></div></div>
</section>

<!-- 07 BUY -->
<section class="sec sec--dark buy" id="buy">
  <svg class="buy__rings" viewBox="0 0 1200 520" aria-hidden="true"><ellipse cx="600" cy="260" rx="590" ry="250"/><ellipse class="r" cx="600" cy="260" rx="460" ry="195"/><ellipse cx="600" cy="260" rx="330" ry="140"/></svg>
  <div class="wrap">
    <div class="sec__head">
      <div><p class="lbl">Где купить · 07 / 07</p><h2 class="h2 h2--xl" data-split>Заберите ${t(d.model)}<br>на&nbsp;маркетплейсе</h2></div>
      <p class="lead">Официальные карточки на&nbsp;Ozon и&nbsp;Яндекс Маркете. Доставка и&nbsp;оплата — по&nbsp;правилам площадки, гарантия — от&nbsp;производителя.</p>
    </div>
    <div class="shops">
      ${shopCard(d, 'ozon')}
      <div class="stamp stamp--buy" data-spin><b>6 лет</b><small>гарантия<br>производителя</small></div>
      ${shopCard(d, 'ym')}
    </div>
    <p class="note">Цена на&nbsp;площадке может отличаться от&nbsp;рекомендованной. Вопросы по&nbsp;товару: <a href="tel:${d.contacts.sales.tel}">${t(d.contacts.sales.phone)}</a>.</p>
  </div>
</section>

</main>

<footer class="ftr">
  <div class="wrap">
    <div class="flogo" data-logo>
      <img class="flogo__img" src="${SH}/img/logo-white.svg" alt="Bone Crusher">
      <i class="flogo__glow" style="-webkit-mask-image:url(${SH}/img/logo-white.svg);mask-image:url(${SH}/img/logo-white.svg)"></i>
      <i class="flogo__scan"></i>
    </div>
    <div class="ftr__cols">
      <div><p class="lbl lbl--mute">Отдел продаж</p><a class="ftr__ph" href="tel:${d.contacts.sales.tel}">${t(d.contacts.sales.phone)}</a><a href="mailto:${d.contacts.sales.email}">${d.contacts.sales.email}</a></div>
      <div><p class="lbl lbl--mute">Сервис</p><a class="ftr__ph" href="tel:${d.contacts.service.tel}">${t(d.contacts.service.phone)}</a><a href="mailto:${d.contacts.service.email}">${d.contacts.service.email}</a></div>
      <div><p class="lbl lbl--mute">Купить</p><a href="${esc(d.links.ozon)}" target="_blank" rel="noopener">Ozon ↗</a><a href="${esc(d.links.ym)}" target="_blank" rel="noopener">Яндекс Маркет ↗</a></div>
      <div><p class="lbl lbl--mute">Bone Crusher</p><a href="${esc(d.links.site)}" target="_blank" rel="noopener">bonecrusher.ru ↗</a><span>Измельчители пищевых отходов</span></div>
    </div>
  </div>
</footer>

<div class="sbar" data-sbar aria-label="Купить">
  <a href="${esc(d.links.ozon)}" target="_blank" rel="noopener"><img src="${SH}/img/ozon.webp" alt="Купить на Ozon" width="84" height="18"></a>
  <a href="${esc(d.links.ym)}" target="_blank" rel="noopener"><img src="${SH}/img/ymarket.webp" alt="Купить на Яндекс Маркете" width="98" height="18"></a>
</div>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js" defer></script>
<script src="${SH}/js/site.js" defer></script>
</body>
</html>
`;

  function techCard(x) {
    return `<article class="tcard" data-reveal>
      <img src="img/${esc(x.img)}" alt="" loading="lazy">
      <div><p class="lbl">${t(x.key)}</p><h3>${t(x.title)}</h3><p>${t(x.text)}</p></div>
    </article>`;
  }
}

function shopCard(d, kind) {
  const ozon = kind === 'ozon';
  return `<a class="shop shop--${kind}" href="${esc(d.links[kind])}" target="_blank" rel="noopener" data-tilt>
        <img class="shop__logo" src="../_shared/img/${ozon ? 'ozon' : 'ymarket'}.webp" alt="${ozon ? 'Ozon' : 'Яндекс Маркет'}" width="200" height="44">
        <span class="shop__plate"></span><img class="shop__prod" src="img/product.webp" alt="" loading="lazy">
        <small class="lbl lbl--ink">${nb(d.modelFull)} · РРЦ</small>
        <b class="shop__price">${nb(d.price)} ₽</b>
        <ul><li>Доставка по&nbsp;России</li><li>Отзывы покупателей</li><li>Гарантия 6&nbsp;лет</li></ul>
        <span class="shop__btn" data-magnetic>Открыть на&nbsp;${ozon ? 'Ozon' : 'Маркете'} <i>${'<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.6"/></svg>'}</i></span>
      </a>`;
}
