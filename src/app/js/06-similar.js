/* Подбор неверных вариантов: похожее звучание, общие знаки, общие части знаков. Перенесён из src/js/015, 070, 077, 038. */
const GROUPS = ['一二三四五六七八九十两几', '汉英俄法西语文', '我你他她们', '爸妈', '羽毛球篮打', '这那哪', '马妈吗玛', '明朋', '妮尼', '今天日', '快乐高兴祝', '好早晚', '谁什么哪', '学校师教练同', '在里', '蛋糕吃', '听音乐'];
const nStr = it => it.sc || (cByHz[it.hz] || {}).sc || 0;
// насколько предмет b похож на a: звучание, общие знаки, группа по смыслу, число черт
function sim(a, b){
  let s = 0;
  const A = sylListOf(a).map(parseSyl), B = sylListOf(b).map(parseSyl);
  const sameBase = A.length === B.length && A.every((p, i) => p.b === B[i].b);
  if(sameBase) s += 6;
  if(A[0].b === B[0].b) s += 2;
  if(A[A.length - 1].b === B[B.length - 1].b) s += 1;
  if(A.length === B.length && A.every((p, i) => p.t === B[i].t)) s += 1;
  const ca = [...a.hz], cb = [...b.hz];
  if(ca.some(c => cb.includes(c))) s += 4;
  GROUPS.forEach(g => { if(ca.some(c => g.includes(c)) && cb.some(c => g.includes(c))) s += 4; });
  if(a.hz.length === 1 && b.hz.length === 1 && Math.abs(nStr(a) - nStr(b)) <= 1) s += 2;
  if(a.hz.length === b.hz.length) s += 1;
  if(a.L === b.L) s += 1;
  return s;
}
// «Одинаково звучат» = одинаковый пиньинь с тоном (他 и 她: tā). Знаки у таких слов разные, но на слух их не различить.
const snd10 = it => String(it && !it.tokens ? (it.disp || it.py || '') : '').toLowerCase().replace(/[\s'’\-·]/g, '');
const sameSnd10 = (a, b) => { const x = snd10(a), y = snd10(b); return !!x && x === y; };
// Хитрость: у «омофона» ключ такой же, как у правильного ответа, а генератор пропускает варианты с уже виденным ключом.
const noHom10 = (it, key) => key(it) !== it.hz ? key : (x => (x.id !== it.id && sameSnd10(it, x)) ? key(it) : key(x));
// То же для слов урока (пул задан). Прежние слои distW10 → distW сведены в одну функцию.
// Одно и то же значение: 店 и 商店 — «магазин», 姥姥 и 外婆 — «бабушка со стороны матери». Пояснения в скобках не считаем: по ним верный ответ не выбрать.
const sense10 = {}, senses = it => sense10[it.id] || (sense10[it.id] = String(it.ru || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,/]| или /).map(x => x.trim().replace(/[!?.…]+$/, '')).filter(Boolean));
const sameMean = (a, b) => { const B = senses(b); return senses(a).some(x => B.includes(x)); };
// ear — вопрос на слух: слова, которые звучат одинаково (他 и 她), рядом не ставим, даже если варианты — переводы
function distW(it, n, pool, key, ear){
  key = noHom10(it, key);
  const sc = pool.filter(x => x.id !== it.id && !sameMean(it, x) && !(ear && sameSnd10(it, x))).map(x => ({ x, s: sim(it, x) + Math.random() * 2.5 })).sort((a, b) => b.s - a.s);
  const seen = new Set([key(it)]), out = [];
  for(const { x } of sc){ const k = key(x); if(!seen.has(k)){ seen.add(k); out.push(x); if(out.length === n) break; } }
  return out;
}
const TWIN11 = new Set(['他', '她', '它']);
const twinKey11 = hz => [...hz].map(c => TWIN11.has(c) ? '他' : c).join('');
const hasTwin11 = hz => [...hz].some(c => TWIN11.has(c));
const baseSyl11 = w => { try{ return sylListOf(w).map(x => parseSyl(x).b).join(''); }catch(e){ return ''; } };
// компоненты знака: из разбора (rad, parts) + сам знак как компонент других знаков
const comps11 = ch => { const a = (ANA[ch]) || {}; const s = new Set(a.parts || []); if(a.rad) s.add(a.rad); return s; };
function shape11(x, y){
  // x, y — слова (строки иероглифов); берём лучшую пару знаков
  let best = 0;
  for(const a of x) for(const b of y){
    let s = 0;
    if(a === b) s = 3;                                                   // один и тот же знак внутри разных слов
    else {
      const A = comps11(a), B = comps11(b);
      if(B.has(a) || A.has(b)) s = 2.4;                                  // 也 внутри 他/她, 马 внутри 吗/妈, 门 внутри 们
      else {
        const pa = (ANA[a] || {}).ph, pb = (ANA[b] || {}).ph;
        if(pa && pa === pb) s = 2.2;                                       // один и тот же «звуковой» компонент: 吗/妈/玛 — 马
        else { let share = 0; A.forEach(c => { if(B.has(c)) share++; }); if(share) s = 1.2 + Math.min(1, share * 0.4); }
      }
    }
    if(s > best) best = s;
  }
  return best;
}
function distract11(target, phraseTokens, pool, n, already){
  const tw = wByHz[target]; if(!tw) return [];
  const used = new Set(phraseTokens), tb = baseSyl11(tw), tk = twinKey11(target);
  const sc = pool.filter(x => !used.has(x.hz) && twinKey11(x.hz) !== tk && !(hasTwin11(target) && hasTwin11(x.hz)) && !sameMean(tw, x) && (tw.kind === 'name') === (x.kind === 'name'))
    .map(x => {
      let s = shape11(target, x.hz) * 3;                                // внешнее сходство важнее всего
      if(tb && baseSyl11(x) === tb) s += 2.5;                           // тот же слог (тон другой)
      s += x.hz.length === target.length ? 1.5 : -1;                    // та же длина
      const dl = Math.abs((x.L || 0) - (tw.L || 0)); s += dl === 0 ? 1 : dl === 1 ? 0.5 : 0;   // та же сложность
      return { x, s: s + Math.random() * 1.2 };
    }).sort((a, b) => b.s - a.s);
  const out = [], seen = new Set(); let twinTaken = (already || []).some(hasTwin11);   // 他 и 她 вместе в одном наборе — нечестно
  for(const { x } of sc){
    if(seen.has(x.hz) || (twinTaken && hasTwin11(x.hz))) continue;
    seen.add(x.hz); out.push(x.hz); if(hasTwin11(x.hz)) twinTaken = true; if(out.length === n) break;
  }
  return out;
}
// пул кандидатов для слова: имя ↔ имя, обычное слово — из уроков не дальше Lmax + слова этого же топика
function pool11(tw, Lmax, ctx, taken){
  const base = tw.kind === 'name' ? WORD_DECK.filter(w => w.kind === 'name')
    : WORD_DECK.filter(w => isPlain(w) && w.L <= Lmax).concat(ctx.filter(isPlain));
  return base.filter(x => !taken.has(x.hz));
}
const lmax11 = tokens => Math.max(1, ...tokens.map(t => (wByHz[t] && wByHz[t].L) || 1));
// Ловушки для одной фразы: по одной на нужное слово по кругу, пока в банке не станет 6–8 кнопок.
function clozeBank11(phrase, need, allTokens){
  const Lmax = lmax11(phrase.tokens), ctx = allTokens.map(t => wByHz[t]).filter(Boolean);
  const want = Math.min(8, Math.max(6, need.length + 4)) - need.length;      // сколько ловушек всего
  const picked = [], taken = new Set(phrase.tokens);
  for(let round = 0; round < 4 && picked.length < want; round++){
    for(const t of need){
      const tw = wByHz[t]; if(!tw) continue;
      const d = distract11(t, [...taken], pool11(tw, Lmax, ctx, taken), 1, picked)[0];
      if(d){ picked.push(d); taken.add(d); if(picked.length >= want) break; }
    }
  }
  return picked;
}
