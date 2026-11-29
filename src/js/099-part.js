/* =====================================================================
   v28 — «Слова» урока 6 делятся на две части (site39, круг 4).
   В уроке 6 16 слов (около 34 экранов в одном разделе — много). Теперь: «Слова» = первая половина слов, новый раздел
   «Слова, часть 2» (intro2) = вторая половина + имена из урока. В остальных уроках раздела «часть 2» нет
   (скрыт на «Пути», не входит в счётчики). Порядок на «Пути»: Слова → Слова, часть 2 → Слушай и выбирай → …
   Устройство: сессию «Слова» собирает прежний код целиком, затем она режется по границам групп по 4 слова.
   Откат: убрать вызов patch28.py из build.sh.
   ===================================================================== */
// Раздел «Слова» режется на порции (до 4 частей по ~8 слов): раньше в уроках 8, 12, 13 это был один раздел на 40–58 экранов.
['intro4', 'intro3', 'intro2'].forEach((n, i) => NODES.splice(1, 0, [n, '🃏', 'Слова, часть ' + (4 - i), 'следующая порция слов урока']));
// Настройка «Тоны в заданиях» (st.nt): 1 — не показывать и не требовать раздел «Пиньинь и тоны»; 2 — ещё и «Фонетику». Скрытый раздел не мешает кнопке «Продолжить» и зачёту урока; накопленные звёзды не стираются
const nodeHid = n => { const t = st.nt || 0; return (t >= 1 && n === 'tone') || (t >= 2 && n === 'phon'); };   // раздел скрыт настройкой
// Разрезаем полный список раздела по границам групп по 4 слова: порции по 2 группы, последняя порция забирает ещё и имена
function introParts29(L){
  const full = buildSession28.call(this, L, 'intro'), chunks = [], names = [];
  full.forEach(t => {
    if(t.name){ names.push(t); return; }
    const last = chunks[chunks.length - 1];
    if(!last || (t.k === 'show' && last.some(x => x.k !== 'show'))) chunks.push([t]); else last.push(t);
  });
  // хвост из 1–2 слов не делаем отдельной порцией: присоединяем к предыдущей группе
  if(chunks.length > 1 && chunks[chunks.length - 1].filter(x => x.k === 'show').length <= 2){ const tl = chunks.pop(); chunks[chunks.length - 1] = chunks[chunks.length - 1].concat(tl); }
  const P = Math.max(1, Math.min(4, Math.ceil(chunks.length / 2))), parts = [];
  for(let k = 0; k < P; k++) parts.push([].concat.apply([], chunks.slice(Math.round(k * chunks.length / P), Math.round((k + 1) * chunks.length / P))).concat(k === P - 1 ? names : []));
  return parts;
}
const introN29 = L => { try{ return introParts29(L).length; }catch(e){ return 1; } };
const partNo29 = n => n === 'intro' ? 1 : /^intro[2-4]$/.test(n) ? +n.slice(5) : 0;
// Раздел доступен, если в уроке есть такая порция. Число порций считаем один раз на урок (слова не меняются)
const INTN29 = {};
function nodeAv7(L, n){ if(nodeHid(n)) return false; if(/^intro[2-4]$/.test(n)){ if(!(L in INTN29)) INTN29[L] = introN29(L); return partNo29(n) <= INTN29[L]; } return nodeAv28(L, n); }
function buildSession(L, node){
  if(/^intro[2-4]?$/.test(node) && !RES18){
    const parts = introParts29(L), k = partNo29(node) - 1;
    return parts[k] || [];
  }
  return buildSession28.apply(this, arguments);
}
// Урок, пройденный ДО разбиения на порции: «Слова» тогда были одним разделом. Если «Слова» и «Слушай и выбирай» засчитаны,
// остальные порции засчитываем сами (иначе урок перестал бы считаться пройденным). Хранимых данных не меняем.
function nodeStars(L, n){ return (/^intro[2-4]$/.test(n) && !nodeStars28(L, n) && nodeStars28(L, 'intro') && nodeStars28(L, 'listen')) ? 3 : nodeStars28(L, n); }

