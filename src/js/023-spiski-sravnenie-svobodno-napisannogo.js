/* ===== «Списки»: сравнение свободно написанного знака с эталоном =====
   Все координаты — «экранные» 1024×1024, y вниз. У эталона (Hanzi Writer) y вверх, поэтому sy = 900 − y (так рисует и сам Hanzi Writer).
   Знак эталона = медианы черт (средняя линия каждой черты); рисунок ученика = ломаные линии, по одной на касание. */
const WMK = { N: 24, TH: 118, LP: 1.7, LS: .45 };   // N — точек на черту при сравнении; TH — порог «черта совпала» (средний промах в единицах 1024)
const wmDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const wmLen = p => { let s = 0; for(let i = 1; i < p.length; i++) s += wmDist(p[i - 1], p[i]); return s; };
function wmResample(p, n){
  if(p.length === 1) return Array.from({ length: n }, () => p[0].slice());
  const L = [0]; for(let i = 1; i < p.length; i++) L.push(L[i - 1] + wmDist(p[i - 1], p[i]));
  const T = L[L.length - 1]; if(T < 1e-6) return Array.from({ length: n }, () => p[0].slice());
  const out = []; let j = 0;
  for(let k = 0; k < n; k++){
    const t = T * k / (n - 1); while(j < p.length - 2 && L[j + 1] < t) j++;
    const seg = L[j + 1] - L[j], u = seg > 0 ? (t - L[j]) / seg : 0;
    out.push([p[j][0] + (p[j + 1][0] - p[j][0]) * u, p[j][1] + (p[j + 1][1] - p[j][1]) * u]);
  }
  return out;
}
// Венгерский алгоритм (минимальная стоимость назначения, квадратная матрица n×n)
function wmHung(a){
  const n = a.length, INF = 1e18, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for(let i = 1; i <= n; i++){
    p[0] = i; let j0 = 0; const minv = Array(n + 1).fill(INF), used = Array(n + 1).fill(false);
    do{
      used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
      for(let j = 1; j <= n; j++) if(!used[j]){
        const cur = a[i0 - 1][j - 1] - u[i0] - v[j];
        if(cur < minv[j]){ minv[j] = cur; way[j] = j0; }
        if(minv[j] < delta){ delta = minv[j]; j1 = j; }
      }
      for(let j = 0; j <= n; j++){ if(used[j]){ u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    }while(p[j0] !== 0);
    do{ const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; }while(j0);
  }
  const res = Array(n); for(let j = 1; j <= n; j++) res[p[j] - 1] = j - 1; return res;
}
const wmApply = (T, p) => p.map(q => [(q[0] - T.ux) * T.sx + T.rx, (q[1] - T.uy) * T.sy + T.ry]);
// Назначение черт ученика (U, уже в выбранных координатах) эталонным (R): минимизируем сумму промахов; несовпавшая черта «стоит» P = TH/2
function wmAssign(U, R){
  const nu = U.length, nr = R.length, n = nu + nr, P = WMK.TH / 2, C = [], A = [];
  const Us = U.map(s => wmResample(s, WMK.N)), Rs = R.map(s => wmResample(s, WMK.N));
  for(let i = 0; i < nu; i++){ C.push([]); for(let j = 0; j < nr; j++){
    let f = 0, r = 0; for(let k = 0; k < WMK.N; k++){ f += wmDist(Us[i][k], Rs[j][k]); r += wmDist(Us[i][WMK.N - 1 - k], Rs[j][k]); }
    f /= WMK.N; r /= WMK.N; C[i].push({ c: Math.min(f, r), f, r });
  } }
  for(let i = 0; i < n; i++){ A.push([]); for(let j = 0; j < n; j++) A[i].push(i < nu && j < nr ? Math.min(C[i][j].c, 2 * P) : i < nu ? P : j < nr ? P : 0); }
  const as = n ? wmHung(A) : [], pairs = [], mu = Array(nu).fill(-1), mr = Array(nr).fill(-1); let score = 0;
  for(let i = 0; i < nu; i++){ const j = as[i]; if(j < nr && C[i][j].c < WMK.TH){ pairs.push({ i, j, c: C[i][j].c, f: C[i][j].f, r: C[i][j].r, rev: C[i][j].r < C[i][j].f }); mu[i] = j; mr[j] = i; score += C[i][j].c; } else score += P; }
  for(let j = 0; j < nr; j++) if(mr[j] < 0) score += P;
  return { pairs, mu, mr, score, Us, Rs, C };
}
// подгонка размера и положения по каждой оси: r ≈ (q − mq)·k + mr (метод наименьших квадратов по совпавшим парам).
// q = (p − ux)·sx + rx — точка ученика в текущих координатах T, значит p ↦ (p − ux)·sx·k + (rx − mq)·k + mr.
function wmFit(T, A){
  const q = [[], []], r = [[], []];
  A.pairs.forEach(pr => { const u = A.Us[pr.i], e = A.Rs[pr.j]; for(let k = 0; k < WMK.N; k++){ const t = pr.rev ? u[WMK.N - 1 - k] : u[k]; q[0].push(t[0]); q[1].push(t[1]); r[0].push(e[k][0]); r[1].push(e[k][1]); } });
  if(q[0].length < 2 * WMK.N) return null;
  const ax = d => { const o = q[d], e = r[d], n = o.length, mq = o.reduce((a, b) => a + b, 0) / n, mr = e.reduce((a, b) => a + b, 0) / n; let c = 0, v = 0; for(let k = 0; k < n; k++){ c += (o[k] - mq) * (e[k] - mr); v += (o[k] - mq) ** 2; } return { k: v > 1e-6 ? Math.max(.75, Math.min(1.33, c / v)) : 1, mq, mr }; };
  const X = ax(0), Y = ax(1);
  return { ux: T.ux, uy: T.uy, sx: T.sx * X.k, sy: T.sy * Y.k, rx: (T.rx - X.mq) * X.k + X.mr, ry: (T.ry - Y.mq) * Y.k + Y.mr };
}
/* Главная функция. user — массив черт [[x,y],…] в порядке рисования, ref — медианы эталона в экранных координатах.
   Возвращает { ok, pairs, missing, extra, dir, seq, seqOk, T, strokes (черты ученика в координатах эталона) }. */
function wmCompare(user, ref){
  const U0 = user.filter(s => s.length).slice(0, 60);
  const pts = a => a.reduce((o, s) => o.concat(s), []);
  const bb = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
  const rb = bb(pts(ref)), cands = [{ ux: 0, uy: 0, sx: 1, sy: 1, rx: 0, ry: 0 }];   // 1) рисунок как есть
  if(U0.length){
    const ub = bb(pts(U0)), cl = s => Math.max(.5, Math.min(2, s));
    const s1 = cl(Math.max(rb.w / Math.max(ub.w, 1), rb.h / Math.max(ub.h, 1)));
    cands.push({ ux: ub.cx, uy: ub.cy, sx: s1, sy: s1, rx: rb.cx, ry: rb.cy });   // 2) по габаритам, пропорции сохранены
    cands.push({ ux: ub.cx, uy: ub.cy, sx: (ub.w < 80 || rb.w < 80) ? s1 : cl(rb.w / ub.w), sy: (ub.h < 80 || rb.h < 80) ? s1 : cl(rb.h / ub.h), rx: rb.cx, ry: rb.cy });   // 3) по габаритам отдельно по осям
    cands.push({ ux: ub.cx, uy: ub.cy, sx: 1, sy: 1, rx: rb.cx, ry: rb.cy });   // 4) только сдвиг центра
  }
  let best = null;
  // рисунок «как есть» (кандидат 1) предпочитаем, если другой кандидат выигрывает меньше чем на 10 ед.: так при пропуске крайней черты не «растягиваем» остальные
  const tryT = T => { const U = U0.map(s => wmApply(T, s)), A = wmAssign(U, ref); if(!best || A.score < best.A.score - (best.T === cands[0] ? 10 : 1e-9)){ best = { T, U, A }; return true; } return false; };
  cands.forEach(tryT);
  for(let it = 0; it < 3 && U0.length; it++){ const T2 = wmFit(best.T, best.A); if(!T2 || !tryT(T2)) break; }   // уточняем, пока счёт улучшается
  const { A, T, U } = best, pairs = A.pairs, missing = [], extra = [], dir = [], loose = [];
  A.mr.forEach((i, j) => { if(i < 0) missing.push(j); });
  A.mu.forEach((j, i) => { if(j < 0) extra.push(i); });
  // второй проход: «пропущенная» и «лишняя» черта той же формы рядом друг с другом — это неточная черта, а не ошибка
  const cand = [];
  extra.forEach(i => missing.forEach(j => {
    const u = A.Us[i], e = A.Rs[j]; let f = 0, r = 0, mu = [0, 0], me = [0, 0];
    for(let k = 0; k < WMK.N; k++){ mu[0] += u[k][0]; mu[1] += u[k][1]; me[0] += e[k][0]; me[1] += e[k][1]; f += wmDist(u[k], e[k]); r += wmDist(u[WMK.N - 1 - k], e[k]); }
    mu = mu.map(v => v / WMK.N); me = me.map(v => v / WMK.N);
    let sf = 0, sr = 0; for(let k = 0; k < WMK.N; k++){ const a = u[k], b = u[WMK.N - 1 - k], c = e[k]; sf += wmDist([a[0] - mu[0], a[1] - mu[1]], [c[0] - me[0], c[1] - me[1]]); sr += wmDist([b[0] - mu[0], b[1] - mu[1]], [c[0] - me[0], c[1] - me[1]]); }
    const pos = Math.min(f, r) / WMK.N, shape = Math.min(sf, sr) / WMK.N;
    if(pos < WMK.TH * WMK.LP && shape < WMK.TH * WMK.LS) cand.push({ i, j, c: pos, shape, rev: sr < sf, f: f / WMK.N, r: r / WMK.N });
  }));
  cand.sort((a, b) => a.shape - b.shape);
  cand.forEach(c => { if(extra.includes(c.i) && missing.includes(c.j)){ extra.splice(extra.indexOf(c.i), 1); missing.splice(missing.indexOf(c.j), 1); pairs.push({ i: c.i, j: c.j, c: c.c, f: c.f, r: c.r, rev: c.rev, loose: true }); loose.push(c.j); } });
  // Терпимость к манере письма (как в живом почерке): 1) черта в два касания; 2) две соседние черты одним движением; 3) случайное касание.
  const pc = (a, b) => { const x = wmResample(a, WMK.N), y = wmResample(b, WMK.N); let f = 0, r = 0; for(let k = 0; k < WMK.N; k++){ f += wmDist(x[k], y[k]); r += wmDist(x[WMK.N - 1 - k], y[k]); } return Math.min(f, r) / WMK.N; };
  const split = [], merged = [], ignored = [], parts = [], lim = WMK.TH * .9, opts = [];
  extra.forEach((a, x) => extra.forEach((b2, y) => { if(x < y) missing.forEach(j => { const c = pc(U[a].concat(U[b2]), ref[j]); if(c < lim) opts.push({ t: 's', c, a, b: b2, j }); }); }));
  extra.forEach(i => missing.forEach(j => missing.forEach(k => { if(j < k){ const c = pc(U[i], ref[j].concat(ref[k])); if(c < lim) opts.push({ t: 'm', c, i, j, k }); } })));
  // «прилипание»: одна половина разорванной черты (или слитный росчерк) уже совпала с одной эталонной чертой, вторая часть осталась лишней/пропущенной
  pairs.forEach(p => {
    if(p.loose || p.split || p.merged) return;
    extra.forEach(e => { const c = pc(e > p.i ? U[p.i].concat(U[e]) : U[e].concat(U[p.i]), ref[p.j]); if(c < lim && c < p.c - 5) opts.push({ t: 'p', c, p, e }); });
    missing.forEach(k => { const c = pc(U[p.i], p.j < k ? ref[p.j].concat(ref[k]) : ref[k].concat(ref[p.j])); if(c < lim && c < p.c - 5) opts.push({ t: 'q', c, p, k }); });
  });
  opts.sort((p, q) => p.c - q.c).forEach(o => {
    if(o.t === 'p' && extra.includes(o.e) && !o.p.split){ extra.splice(extra.indexOf(o.e), 1); parts.push(o.e); o.p.split = true; o.p.c = o.c; split.push(o.p.j); return; }
    if(o.t === 'q' && missing.includes(o.k) && !o.p.merged){ missing.splice(missing.indexOf(o.k), 1); o.p.merged = true; merged.push([Math.min(o.p.j, o.k), Math.max(o.p.j, o.k)]); pairs.push({ i: o.p.i, j: o.k, c: o.c, f: o.c, r: o.c, rev: false, merged: true }); o.p.c = o.c; return; }
    if(o.t === 's' && extra.includes(o.a) && extra.includes(o.b) && missing.includes(o.j)){
      extra.splice(extra.indexOf(o.a), 1); extra.splice(extra.indexOf(o.b), 1); missing.splice(missing.indexOf(o.j), 1); split.push(o.j); parts.push(o.b);
      pairs.push({ i: o.a, j: o.j, c: o.c, f: o.c, r: o.c, rev: false, split: true });
    } else if(o.t === 'm' && extra.includes(o.i) && missing.includes(o.j) && missing.includes(o.k)){
      extra.splice(extra.indexOf(o.i), 1); missing.splice(missing.indexOf(o.j), 1); missing.splice(missing.indexOf(o.k), 1); merged.push([o.j, o.k]);
      pairs.push({ i: o.i, j: o.j, c: o.c, f: o.c, r: o.c, rev: false, merged: true }, { i: o.i, j: o.k, c: o.c, f: o.c, r: o.c, rev: false, merged: true });
    }
  });
  for(let k = extra.length - 1; k >= 0; k--) if(wmLen(U[extra[k]]) < 40){ ignored.push(extra[k]); extra.splice(k, 1); }   // случайное касание не считаем лишней чертой
  // подсказки о порядке и направлении — только по «уверенным» парам: у черты ученика нет почти такого же по промаху соседа в эталоне
  const sure = pr => !pr.loose && !pr.split && !pr.merged && A.C[pr.i].every((o, j) => j === pr.j || o.c - pr.c >= 30);
  pairs.forEach(pr => { if(sure(pr) && pr.r < pr.f * .7 && pr.f - pr.r > 30 && wmLen(ref[pr.j]) >= 200) dir.push(pr); });
  const seq = pairs.filter(sure).sort((a, b) => a.i - b.i).map(p => p.j);
  const seqOk = seq.every((v, k) => k === 0 || v > seq[k - 1]);
  return { ok: !missing.length && !extra.length, pairs, missing, extra, dir, loose, split, merged, ignored, parts, seq, seqOk, T, strokes: U, score: A.score };
}
/*WM-CORE-END*/
/*WL-UI-START*/
