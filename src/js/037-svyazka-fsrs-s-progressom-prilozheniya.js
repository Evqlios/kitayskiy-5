/* ---------- связка FSRS с прогрессом приложения ---------- */
const isWordId = id => typeof id === 'string' && id[0] === 'w';
function fmtIv(ms){
  if(ms < 90e3) return '1 мин';
  if(ms < 3600e3) return Math.round(ms / 60e3) + ' мин';
  if(ms < 86400e3) return Math.round(ms / 3600e3) + ' ч';
  return Math.round(ms / 864e5) + ' дн';
}
function cardOf(p){
  if(!p || (p.s == null && !p.n)) return {};                       // новое слово
  if(p.s != null) return { s: p.s, df: p.df, st: p.st, sp: p.sp, lr: p.lr };
  const days = Math.max(1, (INTERVALS[p.b] || 864e5) / 864e5);       // прогресс из старой версии (коробки Лейтнера) переводим в FSRS
  return { s: days, df: 5, st: 2, sp: null, lr: Math.min(Date.now(), (p.d || Date.now()) - days * 864e5) };
}
const lvl = c => c.st !== 2 ? 0 : c.s < 2 ? 1 : c.s < 5 ? 2 : c.s < 14 ? 3 : c.s < 45 ? 4 : c.s < 120 ? 5 : 6;
function fsPreview(id){
  const now = Date.now(), c = cardOf(st.prog[id]), out = {};
  [2, 3, 4].forEach(r => { out[r] = fmtIv(fsReview(c, r, now).due - now); });
  return out;
}

