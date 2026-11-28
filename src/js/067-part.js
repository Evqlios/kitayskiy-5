/* =====================================================================
   Рейтинг группы. Участие — по желанию: ник + минуты за неделю + серия + число запомненных слов.
   Данные лежат в коллекции leaders/{uid} (Firestore), читать могут вошедшие, писать — только владелец (правила в HANDOFF).
   Обращаемся к Firestore по REST с токеном пользователя (без пересборки SDK): CSP разрешает *.googleapis.com.
   ===================================================================== */
/* site62: общий рейтинг лежит в leaders/{uid}. Читать и писать могут все, у кого есть вход: Google или гостевой (анонимный). */
const FS_ROOT = 'projects/kitayskiy-5/databases/(default)/documents';
const FS_HOST = 'https://firestore.googleapis.com/v1/';
const fsBase = () => FS_HOST + FS_ROOT + '/leaders';
const p2 = n => String(n).padStart(2, '0');
// неделя = дата её понедельника (ГГГГ-ММ-ДД): по этому ключу считаются «минуты за неделю»
function weekKey(){ const d = new Date(), wd = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - wd); return m.getFullYear() + '-' + p2(m.getMonth() + 1) + '-' + p2(m.getDate()); }
/* site57: личная динамика. st.wk = { w, s, m } — текущая неделя (секунды активности и сколько слов помнишь, m обновляется раз в 30 с);
   st.wh = { 'ГГГГ-ММ-ДД недели': { s, m } } — прошлые недели (не больше 12). При смене недели старая уходит в st.wh. */
function trimWh57(h){ const ks = Object.keys(h).sort(); ks.slice(0, Math.max(0, ks.length - 12)).forEach(k => delete h[k]); }   // 12 недель; число — внутри функции: cleanState зовёт её при загрузке, до объявления const ниже
function archiveWeek57(){
  const o = st.wk; if(!o || !o.s) return;
  const h = st.wh || (st.wh = {}), p = h[o.w];
  h[o.w] = { s: Math.max(o.s, p ? p.s : 0), m: Math.max(o.m || 0, p ? p.m : 0) }; trimWh57(h);
}
function wkTick(){ const w = weekKey(); if(!st.wk || st.wk.w !== w){ archiveWeek57(); st.wk = { w, s: 0 }; } st.wk.s++; }
function wkKnown57(){ if(st.wk && st.wk.w === weekKey()) st.wk.m = Math.min(knownCount(), WCAP); }
const wkSec = () => (st.wk && st.wk.w === weekKey()) ? st.wk.s : 0;
const knownCount = () => WORD_DECK.filter(w => memState(w.id) === 'know').length;
