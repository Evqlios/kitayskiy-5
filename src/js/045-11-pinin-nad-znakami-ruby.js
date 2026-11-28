/* ---------- 11. Пиньинь над знаками (ruby) ----------
   Текст режем на слова по словарю сайта (самое длинное совпадение), над каждым словом — его пиньинь. */
const rubyOn = () => st.ruby !== false;
function pyTok(t){ const w = wByHz[t]; if(w) return w.disp; if(TPY[t]) return TPY[t]; const c = cByHz[t]; return c ? c.py : ''; }
function segHz(text){
  const a = [...text], out = []; let i = 0;
  while(i < a.length){
    let hit = null;
    for(let L = Math.min(5, a.length - i); L > 0; L--){ const s = a.slice(i, i + L).join(''); if(wByHz[s] || TPY[s] || (L === 1 && cByHz[s])){ hit = s; break; } }
    if(hit){ out.push([hit, pyTok(hit)]); i += [...hit].length; } else { out.push([a[i], '']); i++; }
  }
  return out;
}
function rubyText(text){
  if(!rubyOn()) return esc(text);
  return segHz(text).map(([h, p]) => p ? '<ruby>' + esc(h) + '<rt>' + esc(p) + '</rt></ruby>' : esc(h)).join('');
}
// предложение для топиков: иероглифы (с ruby, если включено) + строка пиньиня, только когда ruby выключен
function sentHP(s){
  return '<div class="sent hz m">' + rubyText(s.hz) + '</div>' + (rubyOn() ? '' : '<div class="py" style="font-size:18px">' + esc(s.py) + '</div>');
}

