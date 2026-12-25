/* Главная: текущий урок с драконом и три карточки «На сегодня». */
const MIN_PER = 12 / 60;                         // оценка: около 12 секунд на одно задание
const mins = n => Math.max(1, Math.round(n * MIN_PER));
const NTASK = { gram: 7, phon: 6, sent: 9, sgu: 12, test: 20, listen: 10, sign: 10, tone: 10 };   // сколько в разделе заданий, в среднем: только для оценки времени
const nodeTime = (L, n) => { const k = isIntro(n) ? Math.min(16, 2 * Math.ceil(LMETA[L].words / Math.max(1, LMETA[L].av.filter(isIntro).length))) : NTASK[n] || 8; return Math.max(1, Math.round(mins(k) * (1 - nodePart(L, n) / 100 * 0.9))); };
/* Сколько новых слов в части урока. Повторяет деление из introParts (08-tasks): группы по 4, хвост из 1–2 слов идёт к последней.
   Считаем по номеру урока, не дожидаясь загрузки курса. Имена (они только показываются) в число не входят. */
function partWords(L, k){
  const n = LMETA[L].words, g = []; for(let i = 0; i < n; i += 4) g.push(Math.min(4, n - i));
  if(g.length > 1 && g[g.length - 1] <= 2) g[g.length - 2] += g.pop();
  const P = Math.max(1, Math.min(4, Math.ceil(g.length / 2)));
  return g.slice(Math.round((k - 1) * g.length / P), Math.round(k * g.length / P)).reduce((a, b) => a + b, 0);
}
// ближайший непройденный раздел одного вида, начиная с текущего урока
function nextOf(test){ const nx = nextNode() || nextNode(1); if(!nx) return null; for(const l of lessonsOf(semOf(nx.L))) if(l.L >= nx.L) for(const [n] of nodesOf(l.L)) if(test(n) && !nodeStars(l.L, n)) return { L: l.L, n }; return null; }
/* Три дела на сегодня. Числа те же, что откроются в занятии: слова считает partWords, очередь повторения — revPlan. */
function todayPlan(){
  const w = nextOf(isIntro), a = nextOf(n => n === 'listen'), rp = revPlan(curSem()), due = dueAll(curSem()), rn = rp.w + rp.r;
  return [
    w ? { k: 'words', t: 'Новые слова', s: count(partWords(w.L, partNo(w.n)), 'слово', 'слова', 'слов') + ', урок ' + w.L, h: `#/task/${w.L}/${w.n}`, art: 'cup' } : { k: 'words', t: 'Новые слова', s: 'все слова пройдены', h: '#/cards', art: 'cup' },
    a ? { k: 'listen', t: 'Аудирование', s: count(nodeTime(a.L, 'listen'), 'минута', 'минуты', 'минут') + ', урок ' + a.L, h: `#/task/${a.L}/listen`, art: 'mic' } : { k: 'listen', t: 'Аудирование', s: 'разделы пройдены, есть практика', h: '#/practice', art: 'mic' },
    rn ? { k: 'rev', t: 'Повторение', s: [rp.w ? count(rp.w, 'слово', 'слова', 'слов') : '', rp.r ? count(rp.r, 'правило', 'правила', 'правил') : ''].filter(Boolean).join(' и ') + (due > rn ? ' из ' + due : ''), h: '#/task/0/rev', art: 'slips' } : { k: 'rev', t: 'Повторение', s: seenIds().length ? 'на сегодня всё' : 'пока нечего', h: '#/cards', art: 'slips' }
  ];
}
function markDay(k){ const o = lsJson('hz5day', {}), a = o.d === today() ? o.k || [] : []; if(!a.includes(k)) a.push(k); lsSet('hz5day', JSON.stringify({ d: today(), k: a })); }
const p2n = n => String(n).padStart(2, '0');
// полоса урока: сколько разделов пройдено
const lessonBar = L => { const x = lessonState(L); return `<div class="cnt"><span>${x.done} из ${count(x.total, 'задания', 'заданий', 'заданий')}</span><span>${pct(x.done, x.total)}%</span></div>`; };
let prePic = $('#pre .pic');   // гравюра, которую показала сама страница до загрузки кода
screen('', { wide: true, title: () => 'Главная', view(){
  const nx = nextNode() || nextNode(1), L = nx ? nx.L : LMAX, l = LMETA[L], x = lessonState(L), fresh = !Object.keys(st.prog).length && !Object.keys(st.pt || {}).length, p = todayPlan(), a = Math.floor(actSec() / 60);
  const go1 = nx ? `<a class="go" href="#/task/${L}/${nx.n}">${x.started ? 'Продолжить' : 'Начать'}${SVG.ar}</a>` : `<a class="go" href="#/task/0/rev">Повторить${SVG.ar}</a>`;
  return `<section class="hero"><div class="pic" aria-hidden="true"><div class="mv" data-mv="-5">${art('seal', 'sealb', true)}</div><div class="sky"></div><div class="mv" data-mv="9">${art('dragon', 'dragon', true)}</div></div>
    <div class="tx"><p class="eye">Урок ${p2n(L)}&nbsp; /&nbsp; A1</p><h1 class="ttl ${lenCls(l.ru)}" tabindex="-1">${dotted(l.ru)}</h1>
    <p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>${bar(pct(x.done, x.total))}${lessonBar(L)}${go1}
    ${fresh ? `<div class="more1"><a class="lnk" href="#/task/0/place">Уже учил: найти свой урок</a><button class="lnk" type="button" data-in>Войти через Google</button></div>` : ''}</div></section>
    <div class="dayh"><h2>На сегодня</h2>${fresh ? '' : `<span class="mut sm">Сегодня ${count(a, 'минута', 'минуты', 'минут')} из ${goalMin()}</span>`}<a class="lnk" href="#/lesson/${L}/tasks">Все задания${SVG.up}</a></div>
    <div class="day">${p.map(c => `<a class="tc" href="${c.h}" data-k="${c.k}">${art(c.art, 'a-' + c.art)}<h3>${c.t}</h3><p>${esc(c.s)}</p>${circ}</a>`).join('')}</div>`;
}, mount(p, el){
  el.addEventListener('click', e => { if(e.target.closest('[data-in]')) signIn(); });
  if(prePic){ const pic = $('.pic', el); prePic.insertBefore($('.sky', pic), prePic.lastElementChild); pic.replaceWith(prePic); prePic = null; }
  // облака только украшают, поэтому приходят последними: когда страница загрузилась
  const sky = () => { $('.sky', el).innerHTML = art('cloud2', 'c1') + art('cloud3', 'c2'); }; document.readyState === 'complete' ? sky() : addEventListener('load', sky, { once: true });
  // лёгкий параллакс: печать и дракон чуть смещаются за указателем. Только мышь и только если система не просит «меньше движения»
  const hero = $('.hero', el), mv = $$('[data-mv]', hero); if(calm.matches || !matchMedia('(hover:hover)').matches) return;
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; mv.forEach(m => { m.style.transform = `translate(${(x * m.dataset.mv).toFixed(1)}px,${(y * m.dataset.mv).toFixed(1)}px)`; }); }, { passive: true });
} });
