/* Интонация: высота голоса (F0) и сравнение кривых. Перенесён из src/js/018, 017. */
function f0Track(x, sr){
  const dec = Math.max(1, Math.round(sr / 11025)), n = Math.floor(x.length / dec), y = new Float32Array(n);
  for(let i = 0; i < n; i++){ let a = 0; for(let k = 0; k < dec; k++) a += x[i * dec + k]; y[i] = a / dec; }
  const r = sr / dec, win = Math.round(r * 0.03), hop = Math.round(r * 0.01), lo = Math.floor(r / 400), hi = Math.min(Math.ceil(r / 70), win - 1);
  let peak = 0; for(let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(y[i]));
  const out = [], gate = Math.max(0.01, peak * 0.08);
  for(let st0 = 0; st0 + win + hi <= n || st0 + 2 * win <= n; st0 += hop){
    let e0 = 0; for(let i = 0; i < win; i++) e0 += y[st0 + i] * y[st0 + i];
    if(Math.sqrt(e0 / win) < gate){ out.push(0); continue; }
    const ac = []; let best = 0;
    for(let l = lo; l <= hi && st0 + win + l <= n; l++){
      let c = 0, e1 = 0; for(let i = 0; i < win; i++){ const b = y[st0 + i + l]; c += y[st0 + i] * b; e1 += b * b; }
      const v = c / (Math.sqrt(e0 * e1) || 1); ac.push(v); if(v > best) best = v;
    }
    // самый короткий период, почти не уступающий лучшему (иначе кратный лаг 2T даёт «октаву вниз»): локальный максимум не ниже 0,9 от лучшего
    let bl = 0; for(let k = 1; k < ac.length - 1; k++){ if(ac[k] >= 0.9 * best && ac[k] >= ac[k - 1] && ac[k] >= ac[k + 1]){ bl = lo + k; break; } }
    out.push(best >= 0.5 && bl ? r / bl : 0);
  }
  return out;
}
function f0Contour(f0, N){
  N = N || 60; const v = f0.filter(f => f > 0); if(v.length < 6) return null;
  let s = v.map(f => 12 * Math.log2(f));
  s = s.map((_, i) => { const w = s.slice(Math.max(0, i - 2), i + 3).sort((a, b) => a - b); return w[w.length >> 1]; });   // медиана из 5: убирает «прыжки» на октаву
  const med = s.slice().sort((a, b) => a - b)[s.length >> 1]; s = s.map(t => t - med);
  const sd = Math.max(1.5, Math.sqrt(s.reduce((a, t) => a + t * t, 0) / s.length)); s = s.map(t => t / sd);
  return Array.from({ length: N }, (_, i) => { const p = i * (s.length - 1) / (N - 1), a = Math.floor(p), b = Math.min(s.length - 1, a + 1); return s[a] + (s[b] - s[a]) * (p - a); });
}
function dtwScore(a, b, band){
  const n = a.length, m = b.length, INF = 1e9; band = band || 12;
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  D[0][0] = 0;
  for(let i = 1; i <= n; i++) for(let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++){
    const c = Math.abs(a[i - 1] - b[j - 1]); let p = D[i - 1][j - 1], pl = L[i - 1][j - 1];
    if(D[i - 1][j] < p){ p = D[i - 1][j]; pl = L[i - 1][j]; } if(D[i][j - 1] < p){ p = D[i][j - 1]; pl = L[i][j - 1]; }
    D[i][j] = p + c; L[i][j] = pl + 1;
  }
  const d = D[n][m] / Math.max(1, L[n][m]);
  return { d, pct: Math.round(100 * Math.max(0, 1 - d / 1.2)) };
}
function lcsMark(target, said){
  const n = target.length, m = said.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) dp[i][j] = target[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false); let i = 0, j = 0;
  while(i < n && j < m){ if(target[i] === said[j]){ hit[i] = true; i++; j++; } else if(dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return hit;
}
