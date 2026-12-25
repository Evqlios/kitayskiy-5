/* Общие части интерфейса: адреса экранов, пиньинь, кнопка звука, гравюры, сообщения, окна, шапка с разделами. */
const main = $('#main'), wide = matchMedia('(min-width:1000px)');   // wide: горизонтальная шапка и экраны в две колонки
const svg = (d, c, vb) => `<svg class="${c || ''}" viewBox="${vb || '0 0 24 24'}" aria-hidden="true">${d}</svg>`;
const SVG = {
  spk: svg('<path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M17 9.5q2 2.5 0 5M19.8 7q3.700 5 0 10"/>'),
  slow: svg('<path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M18 10v4M21.5 10v4"/>'),
  flag: svg('<path d="M6 21V4h11l-2 4 2 4H6"/>'), stop: svg('<path d="M7 7h10v10H7z"/>'),
  ar: svg('<path d="M2 11h25M18 2l9 9-9 9"/>', 'ar', '0 0 30 22'), up: svg('<path d="M4 18 20 2M7 2h13v13"/>', 'ar', '0 0 24 20'), back: svg('<path d="M28 11H3M12 2l-9 9 9 9"/>', 'ar', '0 0 30 22'),
  ok: svg('<path d="m4 12.5 5.5 5.5L20 6.5"/>'), find: svg('<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5.5 5.5"/>'), fav: svg('<path d="M5 3h14v22l-7-6-7 6z"/>', '', '0 0 24 28'),
  me: svg('<circle cx="12" cy="8" r="4.2"/><path d="M4 21c.6-5 4-7 8-7s7.4 2 8 7"/>')
};
const circ = '<span class="circ">' + SVG.ar + '</span>', tick = '<span class="ck">' + SVG.ok + '</span>';
/* Гравюра из src/app/art. Нет рисунка в списке — пустая строка. Телефону отдаём файл поменьше. Картинки украшают, поэтому alt пустой. */
const bigArt = matchMedia('(min-width:700px)');
const hasArt = n => !!FILES.art[n];
const art = (n, cls, first) => { const a = FILES.art[n]; return a ? `<img class="art ${cls || ''}" src="${bigArt.matches ? a.f : a.m}" width="${a.w}" height="${a.h}" alt="" decoding="async" ${first ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''; };
/* Крупный заголовок с красной точкой. Если название кончается на «!» или «?», красным становится сам знак. Последнее слово и знак не разрываются. */
function dotted(t){
  const m = /^(.*?)([!?])?$/.exec(String(t).trim()), w = m[1].replace(/ —/g, '\u00a0—').replace(/(^| )(с|в|у|на|из|я|и) (?=\S)/gi, '$1$2\u00a0').split(' '), last = w.pop();
  return (w.length ? esc(w.join(' ')) + ' ' : '') + `<span class="nb">${esc(last)}${m[2] ? `<i class="pt">${m[2]}</i>` : '<i class="dot"></i>'}</span>`;
}
const lenCls = t => { const n = String(t).length; return n <= 11 ? 's' : n <= 22 ? 'm' : n <= 30 ? 'l' : 'xl'; };   // длинные названия уроков набираем мельче
/* ---- пиньинь и иероглифы ---- */
const toneOf = s => { const d = String(s).normalize('NFD'); return /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0; };
const SYLL = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![a-zāáǎàēéěèīíǐìōóǒòūúǔù]))?/gi;
// номер тона в классе слога (t1–t4, t0): цветом тоны не красим, на сайте три цвета; буквы, которые не складываются в слог, остаются как есть
const py = s => esc(s).replace(SYLL, m => `<span class="t${toneOf(m)}">${m}</span>`);
// слоги известны точно (w.syl), пробелы и дефисы берём из записи слова (w.disp): zǎoshang hǎo, а не zǎoshanghǎo
const pyW = w => {
  if(!w.syl) return py(pyOf(w));
  const sp = x => `<span class="t${toneOf(x)}">${esc(x)}</span>`; let s = String(w.disp || ''), out = '';
  for(const x of w.syl){ const i = s.toLowerCase().indexOf(x.toLowerCase()); if(i < 0) return w.syl.map(sp).join(''); out += esc(s.slice(0, i)) + sp(s.substr(i, x.length)); s = s.slice(i + x.length); }
  return out + esc(s);
};
const zh = t => `<span class="zh" lang="zh-CN">${esc(t)}</span>`;
const zhWrap = t => esc(t).replace(/[\u3000-\u303f\u3400-\u9fff\uff01-\uff1f…]*[\u3400-\u9fff][\u3000-\u303f\u3400-\u9fff\uff01-\uff1f…]*/g, m => `<span class="zh" lang="zh-CN">${m}</span>`);
const noPy = () => st.pm === 'off';
// фраза с пиньинем над словами; data-c — сколько в слове знаков (для подсветки во время звука)
// знаки препинания держим вместе со словом: с точки или запятой строка не начинается, открывающей кавычкой не заканчивается
const CLOSE_P = /^[，。？！、；：”’）》…,.?!;:)]$/, OPEN_P = /^[“‘（《(]$/;
const ruby = text => {
  const out = []; let hold = '';
  segHz(text).forEach(([t, p]) => {
    const h = HZ_RE.test(t) ? `<ruby data-c="${[...t].length}">${esc(t)}<rt>${p ? py(p) : ''}</rt></ruby>` : `<span>${esc(t)}</span>`;
    if(OPEN_P.test(t)) hold += h; else if(CLOSE_P.test(t) && out.length) out[out.length - 1].push(h); else { out.push(hold ? [hold, h] : [h]); hold = ''; }
  });
  return out.map(a => a.length > 1 ? `<span class="nb">${a.join('')}</span>` : a[0]).join('') + hold;
};
const rubyBox = (text, cls) => `<div class="zh ${cls || ''} ${noPy() ? 'nopy' : ''}" lang="zh-CN">${ruby(text)}</div>`;

/* ---- кнопка звука: одна на весь сайт ---- */
let sayN = 0;
const sayReg = {};
function sayBtn(it, o){
  o = o || {}; const n = ++sayN; sayReg[n] = [it, o]; if(n > 900) delete sayReg[n - 900];
  return `<button type="button" class="ico ${o.cls || ''}" data-say="${n}" data-tag="${esc(o.tag || it.id)}${o.slow ? '~s' : ''}" aria-label="${o.slow ? 'Послушать медленно' : 'Послушать'}${o.label ? ': ' + esc(o.label) : ''}">${o.icon || (o.slow ? SVG.slow : SVG.spk)}</button>`;
}
function saySync(){ $$('[data-say]').forEach(b => { const on = b.dataset.tag === sound.id && sound.state !== 'idle'; ['loading', 'playing', 'error'].forEach(c => b.classList.toggle(c, on && sound.state === c)); if(on && sound.state === 'loading') b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy'); }); }
soundSubs.add(saySync);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if(!b) return;
  const [it, o] = sayReg[b.dataset.say] || []; if(!it) return;
  if(b.dataset.tag === sound.id && sound.state === 'playing') return stopSound();   // повторное нажатие во время звука — стоп
  const box = b.closest('[data-hl]'); play(it, Object.assign({}, o, { tag: b.dataset.tag })); if(box && !o.exam) followText(box, it.id);
});

/* ---- сообщения и окна ---- */
let toastT = 0;
function toast(t){ const b = $('#toast'); b.textContent = t; b.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('show'), Math.max(3200, t.length * 60)); }
const live = t => { const b = $('#live'); b.textContent = ''; setTimeout(() => { b.textContent = t; }, 40); };
/* окно с выбором; возвращает значение нажатой кнопки или null. btns: [[значение, подпись, класс]] */
function ask(title, html, btns){
  return new Promise(res => {
    const d = $('#dlg'); d.innerHTML = `<h2 id="dlgt">${esc(title)}</h2>${html || ''}<div class="btns">${btns.map(([v, t, c]) => `<button type="button" class="${c || 'alt'} wide" data-v="${v}">${esc(t)}</button>`).join('')}</div>`;
    const done = v => { d.onclick = d.onclose = null; if(d.open) d.close(); res(v); };
    d.onclick = e => { const b = e.target.closest('[data-v]'); if(b) done(b.dataset.v); else if(e.target === d) done(null); };
    d.onclose = () => done(null);
    if(d.showModal) d.showModal(); else d.setAttribute('open', '');
  });
}
/* ---- маленькие части разметки ---- */
const sw = (name, cur, opts, label) => `<div class="sw" role="group" aria-label="${esc(label || name)}" data-sw="${name}">${opts.map(([v, t, s]) => `<button type="button" aria-pressed="${String(v) === String(cur)}" data-v="${v}">${esc(t)}${s ? ` <small>${esc(s)}</small>` : ''}</button>`).join('')}</div>`;
const tgl = (name, on, t, s) => `<button type="button" class="tgl" role="switch" aria-checked="${!!on}" data-tgl="${name}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><i></i></button>`;
const sel = (name, cur, opts, label) => `<label class="lb" for="f-${name}">${esc(label)}</label><select class="fld" id="f-${name}" data-sel="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const back = (href, t) => `<a class="back" href="${href}">${SVG.back}${esc(t)}</a>`;
// назад по умолчанию ведёт в корень раздела, а на самом корне кнопки нет
const ROOT = { course: ['#/course', 'Программа'], dict: ['#/dict', 'Словарь'], practice: ['#/practice', 'Практика'], progress: ['#/report', 'Прогресс'] };
const up = () => { const r = ROOT[SEC[location.hash.split('/')[1] || '']]; return r && r[0] !== location.hash ? back(r[0], r[1]) : ''; };
const head = (t, p, href, bt) => (href ? back(href, bt) : up()) + `<header class="head"><h1 tabindex="-1">${redDot(t)}</h1>${p ? `<p>${p}</p>` : ''}</header>`;
// готовая разметка заголовка: к последнему слову добавляем красную точку, если в конце нет своего знака
const redDot = t => /[.!?>]$/.test(t) ? t : t.replace(/(\S+)$/, '<span class="nb">$1<i class="dot"></i></span>');
const empty = (t, p, btn) => `<div class="empty"><b>${esc(t)}</b>${p}</div>${btn || ''}`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const bar = (p, ok) => `<div class="bar ${ok ? 'ok' : ''}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const phrase = (it, o) => `<div class="dl solo" data-hl>${rubyBox(it.hz)}${sayBtn(sayOf(it), Object.assign({ label: it.ru }, o))}<div class="ru">${esc(it.ru)}</div></div>`;
// связать переключатели экрана с обработчиком: on(имя, значение)
function wire(el, on){
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-sw] button'); if(b){ const g = b.parentNode; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); return on(g.dataset.sw, b.dataset.v, b); }
    const t = e.target.closest('[data-tgl]'); if(t){ const v = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', v); on(t.dataset.tgl, v, t); }
  });
  el.addEventListener('change', e => { const s = e.target.closest('[data-sel]'); if(s) on(s.dataset.sel, s.value, s); });
}

/* ---- экраны ----
   screen('lesson/:L', { bare, wide, course, title, view(params, el) }). course: экрану нужно содержание курса; bare: без шапки и разделов; wide: во всю ширину.
   view возвращает разметку или null (если ушли на другой экран); mount вызывается после вставки. leave — перед уходом. */
const ROUTES = [];
const screen = (path, o) => ROUTES.push([path.split('/'), o]);
const place = { hash: '', def: null, tok: 0 }, scrolls = {};
let forward = true;                              // переход по ссылке (а не «Назад»): открываем экран сверху
const go = (h, rep) => { forward = true; if(rep) history.replaceState(null, '', h); else if(location.hash !== h){ location.hash = h; return; } render(); };
function match(h){
  const a = h.replace(/^#\/?/, '').split('/').map(x => { try{ return decodeURIComponent(x); }catch(e){ return x; } });
  for(const [p, o] of ROUTES){ if(p.length !== a.length) continue; const m = {}; if(p.every((x, i) => x[0] === ':' ? (m[x.slice(1)] = a[i]) !== '' : x === a[i])) return [o, m]; }
  return null;
}
const skeleton = '<div class="sk" aria-hidden="true"><i></i><i style="width:92%"></i><i style="width:80%"></i><i style="width:88%"></i></div><p class="sr" role="status">Загрузка</p>';
async function render(keep){
  let h = location.hash || '#/'; if(h === '#oral-a1') h = '#/exam'; if(h === '#taskstats') h = '#/taskstats';
  let m = match(h); if(!m){ history.replaceState(null, '', '#/'); h = '#/'; m = match(h); }
  const [def, p] = m, tok = ++place.tok, same = place.hash === h;
  if(place.hash && !same){ if(place.def && place.def.leave) place.def.leave(); }
  place.at = h;                                    // чей адрес сейчас прокручивается: заглушка нового экрана не должна стереть место на прежнем
  if(!keep) stopSound();
  if(def.course && !D){
    main.innerHTML = skeleton; document.body.toggleAttribute('data-bare', !!def.bare); document.body.toggleAttribute('data-wide', !!def.wide); topSync(); if(!keep) scrollTo(0, 0);
    try{ await needCourse(); }
    catch(e){ if(tok !== place.tok) return; main.innerHTML = head('Не загрузилось') + `<div class="fail"><b>Содержание урока не пришло по сети.</b><p>Прогресс цел. Проверь связь и попробуй ещё раз.</p></div><button class="go" type="button" id="retry">Повторить</button>`; place.hash = h; place.def = def; document.body.removeAttribute('data-bare'); $('#retry').onclick = () => render(); return; }
    if(tok !== place.tok) return;
  }
  place.hash = h; place.def = def; document.body.toggleAttribute('data-bare', !!def.bare); document.body.toggleAttribute('data-wide', !!def.wide); main.onclick = null;
  const el = document.createElement('div'); el.className = def.cls || ''; const html = def.view(p, el); if(html == null) return;
  el.innerHTML = html;
  // длинный экран: первым кадром верстаем только видимое, остальное — сразу после него (отклик на касание короче). При «Назад» верстаем всё: нужна точная высота
  if(forward && !keep){ el.classList.add('cv'); requestAnimationFrame(() => setTimeout(() => el.classList.remove('cv'))); }
  main.replaceChildren(el); if(def.mount) def.mount(p, el); topSync();
  const t = $('h1', el); document.title = (def.title ? def.title(p) : t ? t.textContent : 'HÀNZÌ') + ' · HÀNZÌ';
  if(keep) return;
  scrollTo(0, forward ? 0 : scrolls[h] || 0); if(!first && t){ t.tabIndex = -1; t.focus({ preventScroll: true }); } first = false; forward = false;
}
let first = true;
const refresh = () => render(true);                // перерисовать на месте (пришли данные из облака, поменялась настройка)
addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if(a){ forward = true; if(a.getAttribute('href') === location.hash){ e.preventDefault(); render(); } } }, true);
addEventListener('scroll', () => { if(!first) scrolls[place.at] = scrollY; }, { passive: true });
// поменять адрес, не перерисовывая экран: выбран другой урок или слово в соседнем списке
const setHash = h => { scrolls[h] = scrollY; history.replaceState(null, '', h); place.hash = place.at = h; topSync(); };
wide.addEventListener('change', () => { if(place.def && place.def.split) refresh(); });
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', () => render());
$('#skip').onclick = e => { e.preventDefault(); main.focus(); };

/* ---- тема ---- */
const darkMq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){ const t = st.theme || 'auto', d = t === 'dark' || (t === 'auto' && darkMq.matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; $('meta[name=theme-color]').content = d ? '#101010' : '#F8F7F2'; lsSet('hz5th', t); }
applyTheme(); if(darkMq.addEventListener) darkMq.addEventListener('change', applyTheme);

/* ---- шапка: активный раздел, серия дней, аватар ---- */
const SEC = { '': 'home', course: 'course', lesson: 'course', dict: 'dict', word: 'dict', theory: 'dict', practice: 'practice', cards: 'practice', topics: 'practice', roles: 'practice', situations: 'practice', write: 'practice', speak: 'practice', exam: 'practice', report: 'progress', taskstats: 'progress' };
function topSync(){
  const k = (place.hash || location.hash).replace(/^#\/?/, '').split('/')[0], s = SEC[k];
  $$('#nav a').forEach(a => { if(a.dataset.s === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const n = streakNow(), f = $('#fire'), a = $('#ava'); f.hidden = !n; $('span', f).textContent = wide.matches ? days(n) : n; f.setAttribute('aria-label', 'Серия: ' + days(n));
  const nm = String(st.nick || cloud.user && cloud.user.displayName || '').trim(); $('i', a).innerHTML = nm ? esc([...nm][0].toUpperCase()) : SVG.me;
  if(k === 'settings') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
}
cloudSubs.add(topSync);
