/* ---------- картинка сравнения: эталон серым, пропущенные красным, поверх — рисунок ученика (подогнан по размеру и положению) ---------- */
function wlArrow(pts, inv){                              // линия вдоль эталонной черты со стрелкой на конце: куда вести
  const r = wmResample(pts, 14), e = r[13], q = r[10], L = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, ux = (e[0] - q[0]) / L, uy = (e[1] - q[1]) / L, f = v => v.toFixed(0);
  const bx = e[0] - ux * 52, by = e[1] - uy * 52, px = -uy * 28, py = ux * 28;
  return '<path class="wla' + inv + '" d="M' + r.map(t => f(t[0]) + ' ' + f(t[1])).join('L') + '"/><polygon class="wlah' + inv + '" points="' + f(e[0] + ux * 14) + ',' + f(e[1] + uy * 14) + ' ' + f(bx + px) + ',' + f(by + py) + ' ' + f(bx - px) + ',' + f(by - py) + '"/>';
}
const wlD = p => 'M' + p.map(q => q[0].toFixed(0) + ' ' + q[1].toFixed(0)).join('L') + (p.length === 1 ? 'L' + p[0][0].toFixed(0) + ' ' + p[0][1].toFixed(0) : '');
const wlMk = (ref, j, cls) => { const p = ref[j][0]; return '<g><circle class="' + cls + '" cx="' + p[0].toFixed(0) + '" cy="' + p[1].toFixed(0) + '" r="34"/><text class="wlt" x="' + p[0].toFixed(0) + '" y="' + (p[1] + 2).toFixed(0) + '">' + (j + 1) + '</text></g>'; };
const wlGlyph = (c, cls) => '<g transform="translate(0 900) scale(1 -1)">' + HWDATA[c.hz].strokes.map((s, j) => '<path class="wlg ' + (typeof cls === 'function' ? cls(j) : cls) + '" d="' + s + '"/>').join('') + '</g>';
// «Сравнение»: эталон — широкий бледный силуэт; пропущенные черты — пустой красный пунктирный контур; ученик — тонкая яркая линия с обводкой цвета бумаги
function wlCmpSVG(c, res, skipped, thumb){
  const ref = wlRef(c), byU = {}; res.pairs.forEach(p => { byU[p.i] = p; });
  const gl = wlGlyph(c, j => !skipped && res.missing.includes(j) ? 'miss' : '');
  const us = res.strokes.map((p, i) => { const pr = byU[i], cls = (res.ignored || []).includes(i) ? 'ig' : (res.parts || []).includes(i) ? 'ok' : !pr ? 'ex' : (pr.loose || res.dir.some(x => x.i === i)) ? 'nt' : 'ok'; return '<path class="wlh" d="' + wlD(p) + '"/><path class="wlu ' + cls + '" d="' + wlD(p) + '"/>'; }).join('');
  if(thumb) return gl + us;
  const arrows = res.missing.concat(res.dir.map(p => p.j)).map(j => wlArrow(ref[j], '')).join('');
  return gl + us + arrows + res.missing.map(j => wlMk(ref, j, 'wlm')).join('') + res.dir.map(p => wlMk(ref, p.j, 'wlr')).join('');
}
// «Эталон»: просто чистый знак; по нажатию на поле — анимация, как его писать
const wlRefSVG = c => wlGlyph(c, 'solid');
// «Моё»: ровно то, что нарисовано (без подгонки), пером той же толщины
const wlMineSVG = raw => raw.map(p => '<path class="wlu" d="' + wlD(p) + '"/>').join('');

