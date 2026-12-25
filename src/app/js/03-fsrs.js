/* Планировщик повторений FSRS и состояние памяти слова. Перенесён без изменений из src/js/036, 037, 012, 042: расчёт сроков обязан совпадать со старой страницей. */
const FS = {
  w: [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542],
  DR: 0.9,                              // нужная вероятность вспомнить к моменту повтора
  LS: [60e3, 600e3], RS: [600e3],       // шаги обучения (1 мин, 10 мин) и переучивания (10 мин)
  DAY: 864e5, MAXI: 36500,
};
FS.DECAY = -FS.w[20];
FS.FACTOR = Math.pow(0.9, 1 / FS.DECAY) - 1;
const fsClampD = d => Math.min(Math.max(d, 1), 10);
const fsClampS = s => Math.max(s, 0.001);
const fsInitS = r => fsClampS(FS.w[r - 1]);
const fsInitD = (r, clamp) => { const d = FS.w[4] - Math.exp(FS.w[5] * (r - 1)) + 1; return clamp ? fsClampD(d) : d; };
const fsInterval = s => Math.min(FS.MAXI, Math.max(1, Math.round(s / FS.FACTOR * (Math.pow(FS.DR, 1 / FS.DECAY) - 1))));
const fsShortS = (s, r) => {
  let inc = Math.exp(FS.w[17] * (r - 3 + FS.w[18])) * Math.pow(s, -FS.w[19]);
  if(r >= 2) inc = Math.max(inc, 1);
  return fsClampS(s * inc);
};
const fsNextD = (d, r) => {
  const delta = -(FS.w[6] * (r - 3)), arg2 = d + (10 - d) * delta / 9, arg1 = fsInitD(4, false);
  return fsClampD(FS.w[7] * arg1 + (1 - FS.w[7]) * arg2);
};
const fsR = (c, now) => { const t = Math.max(0, Math.floor((now - c.lr) / FS.DAY)); return Math.pow(1 + FS.FACTOR * t / c.s, FS.DECAY); };
const fsNextS = (c, r, now) => {
  const D = c.df, S = c.s, R = fsR(c, now);
  if(r === 1){
    const lt = FS.w[11] * Math.pow(D, -FS.w[12]) * (Math.pow(S + 1, FS.w[13]) - 1) * Math.exp((1 - R) * FS.w[14]);
    const st = S / Math.exp(FS.w[17] * FS.w[18]);
    return fsClampS(Math.min(lt, st));
  }
  const hp = r === 2 ? FS.w[15] : 1, eb = r === 4 ? FS.w[16] : 1;
  return fsClampS(S * (1 + Math.exp(FS.w[8]) * (11 - D) * Math.pow(S, -FS.w[9]) * (Math.exp((1 - R) * FS.w[10]) - 1) * hp * eb));
};
/* Одно повторение. Возвращает { c: новая карточка, due: когда показать снова (мс) }. Исходную карточку не меняет. */
function fsReview(c0, r, now){
  const c = Object.assign({ s: null, df: null, st: 1, sp: 0, lr: null }, c0);
  const dsl = c.lr != null ? Math.floor((now - c.lr) / FS.DAY) : null;
  let iv;
  const toReview = () => { c.st = 2; c.sp = null; iv = fsInterval(c.s) * FS.DAY; };
  if(c.st === 2){
    c.s = (dsl != null && dsl < 1) ? fsShortS(c.s, r) : fsNextS(c, r, now);
    c.df = fsNextD(c.df, r);
    if(r === 1 && FS.RS.length){ c.st = 3; c.sp = 0; iv = FS.RS[0]; } else toReview();
  } else {
    const steps = c.st === 1 ? FS.LS : FS.RS;
    if(c.st === 1 && (c.s == null || c.df == null)){ c.s = fsInitS(r); c.df = fsInitD(r, true); }
    else if(dsl != null && dsl < 1){ c.s = fsShortS(c.s, r); c.df = fsNextD(c.df, r); }
    else { c.s = fsNextS(c, r, now); c.df = fsNextD(c.df, r); }
    if(steps.length === 0 || (c.sp >= steps.length && r >= 2)) toReview();
    else if(r === 1){ c.sp = 0; iv = steps[0]; }
    else if(r === 2){ iv = (c.sp === 0 && steps.length === 1) ? steps[0] * 1.5 : (c.sp === 0 && steps.length >= 2) ? (steps[0] + steps[1]) / 2 : steps[c.sp]; }
    else if(r === 3){ if(c.sp + 1 === steps.length) toReview(); else { c.sp++; iv = steps[c.sp]; } }
    else toReview();
  }
  c.lr = now;
  return { c, due: now + iv };
}


const INTERVALS = [0, 3*60e3, 30*60e3, 6*3600e3, 24*3600e3, 3*24*3600e3, 7*24*3600e3];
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
const KNOW_DAYS = 3;
function memState(id){
  const p = st.prog[id]; if(!p) return 'new';
  const c = cardOf(p);                                  // cardOf — из new.js: прогресс → карточка планировщика
  return (c.st === 2 && c.s >= KNOW_DAYS) ? 'know' : 'learn';
}
// замена старой stat(): раньше «выучено» = 3-я «коробка» (≥ 5 дней), поэтому после первого дня всегда было 0
function stat(items){
  let nw = 0, lrn = 0, kn = 0;
  items.forEach(i => { const m = memState(i.id); if(m === 'new') nw++; else if(m === 'know') kn++; else lrn++; });
  return { nw, lrn, kn, n: items.length };
}
