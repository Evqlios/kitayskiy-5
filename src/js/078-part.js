/* ---------------------------------------------------------------------
   1. Озвучка нажатием + подсветка читаемого
   • Тап по иероглифу, фразе или карточке — озвучка (как кнопка 🔊, только кнопка теперь меньше).
   • Пока звучит запись, читаемое слово подсвечивается; уже прочитанное — бледнее.
   • Подсветка работает везде, где есть озвучка: топики, карточки, списки, задания (после ответа), «Послушать всё».
   Как: перехватываем tryPlay (его вызывают все кнопки и цепочки), по id записи находим иероглифы на экране
   и двигаем подсветку по времени аудио (currentTime ÷ duration). Для голоса системы — по оценке времени.
   Подсветка через CSS Custom Highlight API (не меняет DOM); без него — мягкая рамка вокруг всей строки.
   --------------------------------------------------------------------- */
const HLSEL11 = '.sent, .hz, .chz, .ans';
const HAS_HL11 = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined' && typeof Range !== 'undefined';
let HL11 = null, HLPREF11 = null, LC11 = null;

// иероглифы элемента (кроме пиньиня в <rt>) с привязкой к текстовым узлам
function scan11(el){
  const pts = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while((n = w.nextNode())){
    if(n.parentElement && n.parentElement.closest('rt,rp')) continue;
    const t = n.nodeValue; for(let i = 0; i < t.length; i++) if(HZ11.test(t[i])) pts.push({ n, i, c: t[i] });
  }
  return pts;
}
// что звучит → какие иероглифы искать на экране
function target11(id, text){
  let it = null; try{ it = byId(id); }catch(e){}
  return onlyHz11(it && it.hz ? it.hz : (text || ''));
}
const visible11 = el => { try{ return el.isConnected && !el.closest('[hidden]') && getComputedStyle(el).display !== 'none'; }catch(e){ return true; } };
function carriers14(target){
  const list = [];
  document.querySelectorAll(HLSEL11).forEach(el => {
    if(!visible11(el)) return;
    const pts = scan11(el); if(pts.length && pts.map(p => p.c).join('') === target) list.push({ el, pts });
  });
  // слова-кнопки в шторке предложения: .tk по очереди (каждое — своя единица)
  const seenP = new Set();
  document.querySelectorAll('.tk').forEach(b => {
    const p = b.parentElement; if(!p || seenP.has(p) || !visible11(p)) return; seenP.add(p);
    const toks = [...p.querySelectorAll('.tk')], str = toks.map(t => onlyHz11((t.querySelector('.h') || t).textContent)).join('');
    if(str === target) list.push({ el: p, toks });
  });
  return list;
}
function pick11(target){
  const now = performance.now();
  if(HLPREF11 && now - HLPREF11.t < 900 && HLPREF11.el.isConnected){        // нажали на сам иероглиф/карточку
    const pts = scan11(HLPREF11.el); if(pts.length) return { el: HLPREF11.el, pts, loose: pts.map(p => p.c).join('') !== target };
  }
  const all = carriers11(target); if(!all.length) return null;
  if(LC11 && now - LC11.time < 900 && LC11.t && LC11.t.closest){            // нажали кнопку 🔊 — берём строку из той же карточки
    const box = LC11.t.closest('.card, .t10line, .crow, .box, .srow, #sheet, #view') || document;
    const near = all.find(c => box.contains(c.el)); if(near) return near;
  }
  const inView = all.find(c => { try{ const r = c.el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }catch(e){ return false; } });
  return inView || all[0];
}

function hlClear11(){
  if(HAS_HL11){ try{ CSS.highlights.delete('hz-now'); CSS.highlights.delete('hz-read'); }catch(e){} }
  document.querySelectorAll('.hl-live,.hl-now,.hl-read').forEach(e => e.classList.remove('hl-live', 'hl-now', 'hl-read'));
}
function hlStop11(){
  if(!HL11) return;
  cancelAnimationFrame(HL11.raf); clearTimeout(HL11.to);
  if(HL11.btn) HL11.btn.classList.remove('spk-on');
  hlClear11(); HL11 = null;
}
// единицы подсветки: слова (по словарю сайта); c0..c1 — номера знаков, которые слово занимает
function units11(car, target){
  if(car.toks){ let c = 0; return car.toks.map((t, k) => { const w = Math.max(1, onlyHz11(t.textContent).length); const u = { tok: t, w, k, c0: c, c1: c + w }; c += w; return u; }); }
  const n = car.pts.length, words = car.loose ? [target || car.pts.map(p => p.c).join('')] : segHz(target).map(x => x[0]);
  if(car.loose || words.reduce((s, w) => s + [...w].length, 0) !== n) return [{ a: 0, b: n, w: n, c0: 0, c1: n }];
  const out = []; let a = 0;
  words.forEach(w => { const l = [...w].length; out.push({ a, b: a + l, w: l, c0: a, c1: a + l }); a += l; });
  return out;
}
// k: номер звучащего слова; -1 — ещё не началось; U.length — всё прочитано
function hlShow11(car, U, k){
  if(car.toks){ U.forEach((u, i) => { u.tok.classList.toggle('hl-now', i === k); u.tok.classList.toggle('hl-read', i < k); }); return; }
  if(!HAS_HL11) return;
  const rng = (a, b) => { const r = new Range(); r.setStart(car.pts[a].n, car.pts[a].i); r.setEnd(car.pts[b - 1].n, car.pts[b - 1].i + 1); return r; };
  try{
    if(k >= 0 && k < U.length) CSS.highlights.set('hz-now', new Highlight(rng(U[k].a, U[k].b))); else CSS.highlights.delete('hz-now');
    if(k > 0) CSS.highlights.set('hz-read', new Highlight(rng(U[0].a, U[Math.min(k, U.length) - 1].b))); else CSS.highlights.delete('hz-read');
  }catch(e){}
}
/* Тайминг. ATIM[темп][id] = [старт знака 1, старт знака 2, …, конец речи] в сотых долях секунды (tools/align.py:
   найдены по громкости записи — без тишины в начале и конца, с паузами на запятых).
   Нет записи в таблице (голос системы, редкие id) — делим по длине аудио / оценке времени, как раньше. */
