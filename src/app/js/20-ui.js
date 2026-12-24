/* Общие части интерфейса: адреса экранов, пиньинь с тонами, кнопка звука, сообщения, окна, поиск внизу. */
const main = $('#main'), hitsBox = $('#hits'), find = $('#find'), cont = $('#cont');
const SVG = {
  spk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M17.5 9q2.5 3 0 6"/></svg>',
  slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M18 10v4M21.5 10v4"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h11l-2 4 2 4H6"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z"/></svg>'
};
/* ---- пиньинь и иероглифы ---- */
const toneOf = s => { const d = String(s).normalize('NFD'); return /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0; };
const SYLL = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![a-zāáǎàēéěèīíǐìōóǒòūúǔù]))?/gi;
// цвет по тону для каждого слога; буквы, которые не складываются в слог, остаются как есть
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
  return `<button type="button" class="ico ${o.cls || ''}" data-say="${n}" data-tag="${esc(o.tag || it.id)}${o.slow ? '~s' : ''}" aria-label="${o.slow ? 'Послушать медленно' : 'Послушать'}${o.label ? ': ' + esc(o.label) : ''}">${o.slow ? SVG.slow : SVG.spk}</button>`;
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
const back = (href, t) => `<a class="back" href="${href}">← ${esc(t)}</a>`;
const head = (t, p, href, bt) => back(href || '#/', bt || 'Содержание') + `<header class="head"><h1 tabindex="-1">${t}</h1>${p ? `<p>${p}</p>` : ''}</header>`;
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
   screen('lesson/:L', { bare, course, title, view(params, el) }). course: экрану нужно содержание курса; bare: без нижней строки.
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
  if(!keep) stopSound(); closeHits();
  if(def.course && !D){
    main.innerHTML = skeleton; document.body.toggleAttribute('data-bare', !!def.bare); if(!keep) scrollTo(0, 0);
    try{ await needCourse(); }
    catch(e){ if(tok !== place.tok) return; main.innerHTML = head('Не загрузилось') + `<div class="fail"><b>Содержание урока не пришло по сети.</b><p>Прогресс цел. Проверь связь и попробуй ещё раз.</p></div><button class="go" type="button" id="retry">Повторить</button>`; place.hash = h; place.def = def; document.body.removeAttribute('data-bare'); $('#retry').onclick = () => render(); return; }
    if(tok !== place.tok) return;
  }
  place.hash = h; place.def = def; document.body.toggleAttribute('data-bare', !!def.bare); main.onclick = null;
  const el = document.createElement('div'); el.className = def.cls || ''; const html = def.view(p, el); if(html == null) return;
  el.innerHTML = html;
  // длинный экран: первым кадром верстаем только видимое, остальное — сразу после него (отклик на касание короче). При «Назад» верстаем всё: нужна точная высота
  if(forward && !keep){ el.classList.add('cv'); requestAnimationFrame(() => setTimeout(() => el.classList.remove('cv'))); }
  main.replaceChildren(el); if(def.mount) def.mount(p, el); contSync();
  const t = $('h1', el); document.title = (def.title ? def.title(p) : t ? t.textContent : 'Китайский') + ' · Китайский';
  if(keep) return;
  scrollTo(0, forward ? 0 : scrolls[h] || 0); if(!first && t){ t.tabIndex = -1; t.focus({ preventScroll: true }); } first = false; forward = false;
}
let first = true;
const refresh = () => render(true);                // перерисовать на месте (пришли данные из облака, поменялась настройка)
addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if(a){ forward = true; if(a.getAttribute('href') === location.hash){ e.preventDefault(); render(); } } }, true);
addEventListener('scroll', () => { if(!first) scrolls[place.at] = scrollY; }, { passive: true });
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', () => render());
$('#skip').onclick = e => { e.preventDefault(); main.focus(); };

/* ---- тема ---- */
const darkMq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){ const t = st.theme || 'auto', d = t === 'dark' || (t === 'auto' && darkMq.matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; $('meta[name=theme-color]').content = d ? '#14161B' : '#ffffff'; lsSet('hz5th', t); }
applyTheme(); if(darkMq.addEventListener) darkMq.addEventListener('change', applyTheme);

/* ---- нижняя строка: поиск по словам, урокам и разделам; рядом «Продолжить» ---- */
const PLACES = [['Повторение', 'повторить слова срок', '#/task/0/rev'], ['Практика по видам заданий', 'упражнения тренировка слух тоны', '#/practice'], ['Словарь', 'слова знаки иероглифы', '#/dict'], ['Карточки слов', 'флеш учить', '#/cards'], ['Правила', 'грамматика теория', '#/theory'], ['Топики', 'рассказ пересказ наизусть вопросы', '#/topics'], ['Диалоги по ролям', 'роли разговор', '#/roles'],
  ['Ситуации общения', 'приветствие знакомство фразы', '#/situations'], ['Письмо знаков', 'прописи черты писать контрольная', '#/write'], ['Произношение', 'говорить голос запись интонация', '#/speak'], ['Экзамен А1', 'устный подготовка вопросы', '#/exam'], ['Отчёт', 'статистика прогресс серия награды рейтинг', '#/report'], ['Настройки и профиль', 'голос скорость звук тема аккаунт вход семестр', '#/settings']];
function closeHits(){ if(hitsBox.hidden) return; hitsBox.hidden = true; find.value = ''; contSync(); }
async function showHits(){
  const q = find.value.trim().toLowerCase(); if(!q) return closeHits();
  hitsBox.hidden = false; cont.hidden = false; cont.textContent = 'Закрыть'; cont.dataset.x = '1';
  const num = /^(?:урок\s*)?(\d{1,2})$/.exec(q), ls = LESSONS.filter(l => num ? l.L === +num[1] : (l.ru.toLowerCase().includes(q) || l.zh.includes(q))).slice(0, 3);
  const pl = q.length > 1 ? PLACES.filter(x => (x[0] + ' ' + x[1]).toLowerCase().split(' ').some(w => w.startsWith(q)) || x[0].toLowerCase().includes(q)).slice(0, 4) : [];
  if(!D){ $('div', hitsBox).innerHTML = skeleton; try{ await needCourse(); }catch(e){} if(find.value.trim().toLowerCase() !== q || hitsBox.hidden) return; }
  const ws = D && !num ? findItems(q, 12) : [], th = D && q.length > 2 && !num ? THEORY.filter(a => a.t.toLowerCase().includes(q)).slice(0, 3) : [];
  $('div', hitsBox).innerHTML = pl.map(x => `<a class="hit" href="${x[2]}"><span class="mut sm">Раздел</span><span>${esc(x[0])}</span><span></span></a>`).join('') + th.map(a => `<a class="hit" href="#/theory/${a.id}"><span class="mut sm">Правило</span><span>${zhWrap(a.t)}</span><small>ур. ${a.L}</small></a>`).join('')
    + ls.map(l => `<a class="hit" href="#/lesson/${l.L}"><span>Урок ${l.L}</span><span>${esc(l.ru)}</span><span></span></a>`).join('')
    + ws.reverse().map(w => `<a class="hit" href="#/word/${w.id}">${zh(w.hz)}<span>${esc(w.ru)}<br><small class="py">${pyW(w)}</small></span><small>ур. ${w.L}</small></a>`).join('')
    + (ls.length + ws.length + pl.length + th.length ? '' : `<div class="empty"><b>По запросу «${esc(find.value)}» ничего нет</b>В курсе пока уроки 1–${LMAX}. Попробуй пиньинь без тонов, перевод или номер урока.</div>`);
  hitsBox.scrollTop = hitsBox.scrollHeight;
}
find.addEventListener('input', showHits); find.addEventListener('focus', () => { needCourse().catch(() => {}); });
find.addEventListener('keydown', e => { if(e.key === 'Enter'){ const a = $$('.hit', hitsBox).pop(); if(a) a.click(); } if(e.key === 'Escape') closeHits(); });
hitsBox.addEventListener('click', e => { if(e.target.closest('a')) closeHits(); });
/* Куда ведёт «Продолжить»: много просроченного — повторение, иначе следующий раздел. На странице урока — раздел этого урока. */
function nextStep(){
  const m = /^#\/lesson\/(\d+)$/.exec(location.hash);
  if(m && LMETA[m[1]]){ const L = +m[1], n = nodesOf(L).find(([x]) => !nodeStars(L, x)); if(n) return { L, n: n[0], h: `#/task/${L}/${n[0]}`, t: nodePart(L, n[0]) ? 'Продолжить' : 'Начать' }; }
  if(dueAll(curSem()) >= 5 && Date.now() - (+lsGet('hz5rv') || 0) > 20 * 60e3) return { h: '#/task/0/rev', t: 'Повторить' };
  const nx = nextNode() || nextNode(1); if(nx) return Object.assign(nx, { h: `#/task/${nx.L}/${nx.n}`, t: 'Продолжить' });
  return { h: '#/task/0/rev', t: 'Повторить' };
}
// если на экране уже есть своя главная кнопка, вторая внизу только путает: остаётся один поиск
function contSync(){ if(!hitsBox.hidden) return; delete cont.dataset.x; cont.hidden = !!(place.def && place.def.own) || !!$('.go', main); cont.textContent = Object.keys(st.prog).length || Object.keys(st.pt || {}).length ? nextStep().t : 'Начать'; }
cont.onclick = () => { if(cont.dataset.x){ closeHits(); find.blur(); } else go(nextStep().h); };
