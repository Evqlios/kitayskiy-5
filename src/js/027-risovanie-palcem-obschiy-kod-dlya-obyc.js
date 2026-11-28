/* ---------- рисование пальцем: общий код для обычного и хард-режима ---------- */
function wlBindPad(strokes){
  let cur = null, pid = null;
  const svg = $('#wlsvg'), g = $('#wlg'), NS = 'http://www.w3.org/2000/svg';
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 1024 / r.width, (e.clientY - r.top) * 1024 / r.height]; };
  const dpath = p => 'M' + p.map(q => q[0].toFixed(0) + ' ' + q[1].toFixed(0)).join('L') + (p.length === 1 ? 'L' + p[0][0].toFixed(0) + ' ' + p[0][1].toFixed(0) : '');
  let el = null;
  svg.onpointerdown = e => {
    if(pid !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pid = e.pointerId; try{ svg.setPointerCapture(pid); }catch(x){}
    cur = [pt(e)]; el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'wlu'); el.setAttribute('d', dpath(cur)); g.appendChild(el); e.preventDefault();
  };
  svg.onpointermove = e => {
    if(e.pointerId !== pid || !cur) return;
    (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => { const p = pt(ev), l = cur[cur.length - 1]; if(Math.hypot(p[0] - l[0], p[1] - l[1]) >= 4) cur.push(p); });
    el.setAttribute('d', dpath(cur)); e.preventDefault();
  };
  const up = e => { if(e.pointerId !== pid || !cur) return; strokes.push(cur); cur = null; pid = null; el = null; };
  svg.onpointerup = up; svg.onpointercancel = up;
  $('#wlundo').onclick = () => { if(strokes.length){ strokes.pop(); g.removeChild(g.lastChild); } };
  $('#wlclr').onclick = () => { strokes.length = 0; g.innerHTML = ''; };
}

