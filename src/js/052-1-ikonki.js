/* ---------- 1. иконки ---------- */
// Каждая иконка — путь в сетке 24×24, обводка 1.75 px (цвет и размер берутся из текста вокруг).
const IC7 = {
  'volume': '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
  'volume-low': '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9 6l6 6-6 6"/>',
  'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  'x': '<path d="M6 6l12 12M18 6L6 18"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  'x-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  'pen': '<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z"/><path d="M14 7l3 3"/>',
  'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'bulb': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  'sparkle': '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  'grid': '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  'mic': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  'ear': '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 3.5-3 6.5a2.5 2.5 0 0 1-5 0"/><path d="M12 9a1.5 1.5 0 0 1 1.5 1.5"/>',
  'search': '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/>',
  'wave': '<path d="M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/>',
  'note': '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h3"/>',
  'letters': '<path d="M3 18l4-11 4 11M4.5 14h5"/><path d="M14 18v-6a3 3 0 0 1 6 0v6M14 15h6"/>',
  'book': '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  'book-open': '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z"/><path d="M12 6v14.5"/>',
  'flame': '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9z"/>',
  'repeat': '<path d="M4 11V9a3 3 0 0 1 3-3h11l-3-3M20 13v2a3 3 0 0 1-3 3H6l3 3"/>',
  'route': '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  'doc': '<path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  'chart': '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  'cards': '<rect x="4" y="6" width="12" height="14" rx="2"/><path d="M8 6V4h12v14h-2"/>',
  'cloud': '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1-.5 7H7z"/>',
  'dot': '<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
  'ring': '<circle cx="12" cy="12" r="5.5"/>',
  'play': '<path d="M8 5l11 7-11 7z"/>'
};
const icon = n => '<svg class="ic ic-' + n + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.keys(IC7).map(k => '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + IC7[k] + '</symbol>').join('') + '</defs></svg>');

// Какой эмодзи → какая иконка. Старый код пишет эмодзи прямо в текст; ниже они автоматически подменяются.
const EMO7 = { '🔊': 'volume', '▶': 'arrow-right', '◀': 'arrow-left', '✓': 'check', '✗': 'x', '✕': 'x', '✍': 'pen', '👀': 'eye', '✅': 'check-circle',
  '🧠': 'bulb', '❌': 'x-circle', '🎉': 'sparkle', '🧩': 'grid', '⭐': 'dot', '★': 'dot', '☆': 'ring', '🎤': 'mic', '🐢': 'volume-low', '👂': 'ear',
  '🔍': 'search', '🎼': 'wave', '📝': 'note', '🔤': 'letters', '📘': 'book', '🔥': 'flame', '🔁': 'repeat', '🗺': 'route', '📖': 'book-open',
  '📜': 'doc', '📊': 'chart', '🃏': 'cards', '☁': 'cloud' };
const EMO7_RE = new RegExp('(' + Object.keys(EMO7).join('|') + ')\\uFE0F?', 'g');
const EMO7_TEST = new RegExp('(' + Object.keys(EMO7).join('|') + ')');
function iconize(root){
  if(!root) return;
  if(root.nodeType === 3) root = root.parentNode;
  if(!root || root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  const found = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for(let n = w.nextNode(); n; n = w.nextNode()){
    const p = n.parentNode;
    if(!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|INPUT|TITLE)$/.test(p.nodeName) || (p.closest && p.closest('svg'))) continue;
    if(EMO7_TEST.test(n.nodeValue)) found.push(n);
  }
  found.forEach(t => {
    const tpl = document.createElement('template');
    tpl.innerHTML = String(t.nodeValue).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(EMO7_RE, (m, k) => icon(EMO7[k]));
    t.replaceWith(tpl.content);
  });
}
// Итог занятия: вместо трёх звёзд — красная печать 印 (прозрачность зависит от результата) и три точки.
function stampify(n){
  if(!n || n.nodeType !== 1) return;
  const el = n.matches && n.matches('.stars-big') ? n : (n.querySelector && n.querySelector('.stars-big'));
  if(!el) return;
  const on = el.querySelectorAll('span:not(.off)').length;
  const box = document.createElement('div');
  box.innerHTML = '<div class="stamp s' + on + '" role="img" aria-label="Результат: ' + on + ' из 3">印</div><div class="pips">' + [1, 2, 3].map(i => icon(i <= on ? 'dot' : 'ring')).join('') + '</div>';
  el.replaceWith(...box.childNodes);
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { stampify(n); iconize(n); }))).observe(document.body, { childList: true, subtree: true });
iconize(document.body);

