/* =====================================================================
   Иероглифы вместо «голого» пиньиня в заданиях «Собери…» (запрос владельца 28.11):
   в СГУ много заданий, записанных только пиньинем (e.pyp): плитки «zhè bù shì qiānbǐ…», слова никто не объяснил, иероглифов нет.
   Если у задания есть запись ответа иероглифами (e.hza) и её удаётся разложить на плитки, задание собирается ИЗ ИЕРОГЛИФОВ,
   пиньинь — над плиткой или скрыт (переключатель «拼»). Id задания, прогресс и статистика не меняются.
   Как раскладываем: пиньинь плитки без тонов (ü → v) должен равняться склейке слогов подряд идущих знаков; слоги знака берутся из словаря сайта
   (знаки CHARS и слова WORDS). Неоднозначно или не получилось — задание остаётся прежним (пиньиневым).
   Лишние плитки (extra): ищем знак/слово с тем же пиньинем С ТОНОМ; не нашли — плитку не берём.
   ===================================================================== */
const pyNorm103 = s => String(s || '').replace(/[üǖǘǚǜÜ]/g, 'v').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const pyExact103 = s => String(s || '').toLowerCase().replace(/[\s.·'’]/g, '');
let SYL103 = null, EXACT103 = null;
function syl103(){
  if(SYL103) return SYL103;
  SYL103 = {}; EXACT103 = {};
  const add = (c, py) => { const n = pyNorm103(py); if(n){ (SYL103[c] = SYL103[c] || new Set()).add(n); } };
  CHARS.forEach(c => String(c.py || '').split(/[\/,;]| или /).forEach(p => add(c.hz, p)));
  // знаки, которых нет в словаре сайта, но они есть в записях заданий иероглифами (слоги проверены по pypinyin)
  const FALL = { 万: 'wan', 下: 'xia', 伊: 'yi', 刘: 'liu', 卫: 'wei', 开: 'kai', 板: 'ban', 看: 'kan', 说: 'shuo', 课: 'ke', 黑: 'hei' };
  Object.keys(FALL).forEach(c => { if(!SYL103[c]) add(c, FALL[c]); });
  WORDS.forEach(w => { const a = [...w.hz]; if(w.syl && w.syl.length === a.length) a.forEach((c, i) => add(c, w.syl[i])); });
  // точное соответствие «пиньинь с тоном → знак/слово» для лишних плиток; раньше берём слова нижних уроков и «core»
  const cand = [];
  WORDS.forEach(w => cand.push({ hz: w.hz, py: pyExact103(w.disp || w.py), L: w.L, core: !!w.core }));
  CHARS.forEach(c => cand.push({ hz: c.hz, py: pyExact103(c.py), L: c.L, core: !!c.core }));
  cand.sort((a, b) => (b.core - a.core) || (a.L - b.L) || (a.hz.length - b.hz.length));
  cand.forEach(x => { if(x.py && !EXACT103[x.py]) EXACT103[x.py] = x.hz; });
  return SYL103;
}
// сколько знаков из chars (начиная с j) занимает плитка tn (пиньинь без тонов); 0 — не сошлось
function span103(tn, chars, j){
  const S = syl103();
  const dfs = (pos, rest) => {
    if(!rest) return pos;
    if(pos >= chars.length) return 0;
    for(const s of (S[chars[pos]] || [])) if(rest.startsWith(s)){ const r = dfs(pos + 1, rest.slice(s.length)); if(r) return r; }
    return 0;
  };
  const end = dfs(j, tn); return end ? end - j : 0;
}
// {пиньинь-плитка: иероглифы} для ответа e.ans[0] по записи e.hza; null — не получилось
function hzMap103(e){
  const chars = ([...(e.hza || '')]).filter(c => /[一-鿿]/.test(c)), map = {}; let j = 0;
  for(const t of e.ans[0]){
    const k = span103(pyNorm103(t), chars, j); if(!k) return null;
    const hz = chars.slice(j, j + k).join(''); j += k;
    if(map[t] && map[t] !== hz) return null;      // один и тот же пиньинь — разные знаки: не рискуем
    map[t] = hz;
  }
  return j === chars.length ? map : null;
}
const isPy103 = w => /^[A-Za-zÀ-ɏ̀-ͯ]+$/.test(w);
function convertPyp103(e){
  if(!(e && e.t === 'build' && e.pyp && e.hza && Array.isArray(e.ans) && e.ans.length)) return null;
  syl103();
  const map = hzMap103(e); if(!map) return null;
  const toHz = t => map[t] || EXACT103[pyExact103(t)] || null;
  const ans = [];
  // запасные порядки могут содержать слова, которых нет в основном ответе (nín в «老师好»): берём их из словаря по пиньиню с тоном
  for(const a of e.ans){ const r = a.map(t => map[t] || EXACT103[pyExact103(t)] || null); if(r.some(x => !x)) return null; ans.push(r); }
  const extra = (e.extra || []).map(t => toHz(t)).filter(x => x && !ans[0].includes(x));
  // условие: слова пиньинем внутри русской инструкции — только если ВСЕ переводятся (иначе оставляем как есть)
  let q = e.q;
  const m = /^(.*?):\s+(.+)$/.exec(e.q || '');
  if(m){ const words = m[2].match(/\S+/g) || []; if(words.length && words.every(w => isPy103(w.replace(/[.,!?…«»]/g, '')))){ const out = words.map(w => toHz(w.replace(/[.,!?…«»]/g, ''))); if(out.every(Boolean)) q = m[1] + ':  ' + out.join(' '); } }
  return Object.assign({}, e, { pyp: false, ans, extra, q, hzs: e.hzs, _cv103: true });
}
{
  const sguTask_cv = sguTask;
  sguTask = function(e){
    let cv = null; try{ cv = convertPyp103(e); }catch(err){ cv = null; }
    if(!cv) return sguTask_cv.apply(this, arguments);
    const orig = sguTask_cv.call(this, e), t = sguTask_cv.call(this, cv);   // orig — ради записи диктора (по пиньиню или по тексту)
    if(orig && orig.audio) t.audio = orig.audio; else t.audio = { id: e.id, text: e.hza };
    t.cv103 = true;
    return t;
  };
}
