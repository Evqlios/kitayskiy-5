const TH13ST = { open: '' };
const TH13LV = { 3: ['Трудно', 'bad'], 2: ['Средне', 'warn'], 1: ['Базово', 'good'] };
function viewTheory13(){
  const ST = TH13ST, a = ST.open && THEORY13.find(x => x.id === ST.open);
  const lv = x => '<span class="thl13 ' + TH13LV[x.lv][1] + '">' + TH13LV[x.lv][0] + '</span>';
  if(a){
    const i = THEORY13.indexOf(a), prev = THEORY13[i - 1], next = THEORY13[i + 1];
    view.innerHTML = '<button class="b" data-thback="1" style="margin-bottom:10px">‹ Все статьи</button>' +
      '<article class="box th13a"><div class="th13m">' + lv(a) + '<span>Урок ' + a.L + '</span></div><h3>' + esc(a.t) + '</h3>' +
      a.r.map(p => '<p>' + esc(p) + '</p>').join('') +
      '<div class="th13s">' + esc(a.sc) + '</div>' +
      '<div class="th13e">' + a.ex.map(e => '<div class="ex13">' + (e[0] ? '<span class="hz">' + esc(e[0]) + '</span>' : '') + '<i>' + esc(e[1]) + '</i><span>' + esc(e[2]) + '</span></div>').join('') + '</div>' +
      (a.n ? '<p class="th13n">' + esc(a.n) + '</p>' : '') +
      '<div class="th13src">Источник: ' + (/^СГУ/.test(a.src) ? '' : 'учебник, ') + esc(a.src) + '</div><div class="rep13" data-rep13="th_' + esc(a.id) + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div></article>' +
      '<div class="row th13nav">' + (prev ? '<button class="b" data-th="' + prev.id + '">‹ ' + esc(prev.t) + '</button>' : '') + (next ? '<button class="b" data-th="' + next.id + '">' + esc(next.t) + ' ›</button>' : '') + '</div>';
  } else {
    view.innerHTML = '<section class="box"><h3>Теория</h3><div class="small">Правила из учебника, пересказанные коротко, в порядке уроков.</div></section>' +
      '<div class="th13l">' + THEORY13.map((x, i) => [x, i]).sort((p, q) => p[0].L - q[0].L || p[1] - q[1]).map(([x], i, arr) => (i && arr[i - 1][0].L === x.L ? '' : '<h4 class="th114">Урок ' + x.L + '</h4>') + '<button class="th13c" data-th="' + x.id + '"><b>' + esc(x.t) + '</b><span class="th13d">' + esc(x.s) + '</span></button>').join('') + '</div>';
  }
  view.onclick = e => {
    const o = e.target.closest('[data-th]'); if(o){ ST.open = o.dataset.th; viewTheory13(); window.scrollTo(0, 0); return; }
    if(e.target.closest('[data-thback]')){ const id = ST.open; ST.open = ''; viewTheory13(); const el = id && view.querySelector('[data-th="' + id + '"]'); if(el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0); }
  };
}
if(!SUBS7.some(a => a[0] === 'theory')) SUBS7.push(['theory', 'Теория']);

// site62: подвкладки в одну строку. Активную вкладку ставим по центру (прокруткой самой полосы, страница не двигается),
// а классы .fl / .fr показывают, есть ли ещё вкладки слева / справа (по ним CSS гасит край полосы).
function wireSub13(){
  const seg = document.querySelector('#sub .seg'); if(!seg) return;
  const upd = () => { seg.classList.toggle('fl', seg.scrollLeft > 2); seg.classList.toggle('fr', seg.scrollLeft + seg.clientWidth < seg.scrollWidth - 2); };
  const on = seg.querySelector('button.on');
  if(on) seg.scrollLeft = Math.max(0, on.offsetLeft - (seg.clientWidth - on.offsetWidth) / 2);
  seg.addEventListener('scroll', upd, { passive: true }); upd();
}
const renderSub13 = renderSub;
renderSub = function(){ renderSub13(); wireSub13(); };
addEventListener('resize', () => { const seg = document.querySelector('#sub .seg'); if(seg) seg.dispatchEvent(new Event('scroll')); });

