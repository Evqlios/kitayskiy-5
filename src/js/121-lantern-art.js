/* =====================================================================
   121 — иллюстрации «Фонари и панда» (раунд 3). Построчный перенос docs/design-options/src/art.py
   (ветка claude/optimistic-shannon-kmcxca, коммит eeb2523): те же пути, координаты и цвета; цвет облака и отверстия монеты — токены CSS,
   поэтому рисунки работают в обеих темах. Библиотеки не нужны: функции возвращают строку SVG.
   Панда — role="img" с подписью; фонари, монета, облако — декор (aria-hidden).
   ===================================================================== */
function lpPanda(pose, w){
  // pose: 'hold' — держит кисть; 'cheer' — руки вверх; 'think' — задумалась (рука у щеки)
  const robe = '#D9453B', robe2 = '#B8322B', gold = '#EFA24E', ink = '#2C2839';
  let arms, extra = '', mouth, brush = '';
  if(pose === 'cheer'){
    arms = '<ellipse cx="40" cy="104" rx="14" ry="32" transform="rotate(-28 40 104)" fill="' + ink + '"/><ellipse cx="160" cy="104" rx="14" ry="32" transform="rotate(28 160 104)" fill="' + ink + '"/>';
    extra = '<g fill="' + gold + '" class="lp-spark"><circle cx="22" cy="48" r="5"/><circle cx="180" cy="44" r="4"/><circle cx="14" cy="86" r="3"/><circle cx="188" cy="84" r="3.5"/></g>';
    mouth = '<path d="M88 100 Q100 114 112 100 Q100 106 88 100Z" fill="#7A1F2B"/><path d="M93 106 Q100 111 107 106" fill="none" stroke="#FF8F8F" stroke-width="2.4" stroke-linecap="round"/>';
  }else if(pose === 'think'){
    arms = '<ellipse cx="50" cy="140" rx="14" ry="30" transform="rotate(14 50 140)" fill="' + ink + '"/><ellipse cx="124" cy="114" rx="14" ry="27" transform="rotate(48 124 114)" fill="' + ink + '"/>';
    mouth = '<path d="M92 101 Q100 104 108 100" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>';
  }else{
    arms = '<ellipse cx="50" cy="142" rx="14" ry="30" transform="rotate(16 50 142)" fill="' + ink + '"/><ellipse cx="146" cy="128" rx="14" ry="29" transform="rotate(-32 146 128)" fill="' + ink + '"/>';
    mouth = '<path d="M91 99 Q100 108 109 99" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>';
    brush = '<g transform="rotate(24 158 128)"><rect x="154" y="86" width="6" height="64" rx="3" fill="#7A3B22"/><path d="M154 86 Q157 62 160 86Z" fill="' + ink + '"/><rect x="154" y="92" width="6" height="5" fill="' + gold + '"/></g>';
  }
  return '<svg class="lp-panda lp-panda-' + pose + '" width="' + w + '" height="' + Math.round(w * 212 / 200) + '" viewBox="0 0 200 212" role="img" aria-label="Панда-талисман Сяо Мао">' +
    '<ellipse cx="100" cy="203" rx="62" ry="7" fill="#000" opacity=".13"/>' +
    '<ellipse cx="64" cy="184" rx="27" ry="19" fill="' + ink + '"/><ellipse cx="136" cy="184" rx="27" ry="19" fill="' + ink + '"/>' +
    '<ellipse cx="64" cy="186" rx="11" ry="8" fill="#FF9C94" opacity=".55"/><ellipse cx="136" cy="186" rx="11" ry="8" fill="#FF9C94" opacity=".55"/>' +
    '<path d="M44 132 Q100 112 156 132 L162 176 Q100 198 38 176Z" fill="#FFFFFF"/>' +
    '<path d="M46 126 Q100 106 154 126 L160 174 Q100 196 40 174Z" fill="' + robe + '"/>' +
    '<path d="M46 126 Q100 106 154 126 L152 138 Q100 120 48 138Z" fill="' + robe2 + '" opacity=".55"/>' +
    '<path d="M62 120 Q100 142 138 120" fill="none" stroke="' + gold + '" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="46" y="156" width="108" height="13" rx="6.5" fill="' + gold + '"/><circle cx="100" cy="162.5" r="9" fill="#F7C27A"/><circle cx="100" cy="162.5" r="4" fill="' + robe + '"/>' +
    arms + brush +
    '<circle cx="50" cy="52" r="18" fill="' + ink + '"/><circle cx="150" cy="52" r="18" fill="' + ink + '"/><circle cx="50" cy="52" r="8" fill="#5A4F68"/><circle cx="150" cy="52" r="8" fill="#5A4F68"/>' +
    '<ellipse cx="100" cy="84" rx="58" ry="49" fill="#FFFFFF"/>' +
    '<ellipse cx="76" cy="84" rx="14" ry="19" transform="rotate(24 76 84)" fill="' + ink + '"/><ellipse cx="124" cy="84" rx="14" ry="19" transform="rotate(-24 124 84)" fill="' + ink + '"/>' +
    '<circle cx="79" cy="81" r="6.2" fill="#fff"/><circle cx="121" cy="81" r="6.2" fill="#fff"/><circle cx="80" cy="82" r="3.4" fill="' + ink + '"/><circle cx="120" cy="82" r="3.4" fill="' + ink + '"/><circle cx="81.2" cy="80.6" r="1.2" fill="#fff"/><circle cx="121.2" cy="80.6" r="1.2" fill="#fff"/>' +
    '<path d="M92 94 Q100 90 108 94 Q106 101 100 102 Q94 101 92 94Z" fill="' + ink + '"/>' +
    mouth +
    '<ellipse cx="66" cy="102" rx="9" ry="6" fill="#FF8F8A" opacity=".45"/><ellipse cx="134" cy="102" rx="9" ry="6" fill="#FF8F8A" opacity=".45"/>' +
    extra + '</svg>';
}
let LPUID = 0;   // id градиентов внутри SVG должны быть уникальны на странице
function lpLantern(w, long){
  const uid = 'lpl' + (++LPUID), tail = long ? 34 : 20, H = 126 + tail;
  return '<svg class="lp-lantern" width="' + w + '" height="' + Math.round(w * H / 80) + '" viewBox="0 0 80 ' + H + '" aria-hidden="true" focusable="false">' +
    '<line x1="40" y1="0" x2="40" y2="24" stroke="#C9A24A" stroke-width="2"/>' +
    '<rect x="29" y="22" width="22" height="9" rx="2.5" fill="#E2B04F"/>' +
    '<ellipse cx="40" cy="64" rx="35" ry="35" fill="#C8342C"/>' +
    '<ellipse cx="40" cy="64" rx="35" ry="35" fill="url(#lg' + uid + ')"/>' +
    '<path d="M40 29 Q18 64 40 99 Q62 64 40 29Z" fill="none" stroke="#9F241E" stroke-width="2"/><path d="M40 29 Q30 64 40 99" fill="none" stroke="#9F241E" stroke-width="1.6" opacity=".8"/><path d="M40 29 Q50 64 40 99" fill="none" stroke="#9F241E" stroke-width="1.6" opacity=".8"/>' +
    '<ellipse cx="29" cy="48" rx="7" ry="12" fill="#fff" opacity=".13" transform="rotate(18 29 48)"/>' +
    '<rect x="29" y="96" width="22" height="9" rx="2.5" fill="#E2B04F"/>' +
    '<line x1="40" y1="105" x2="40" y2="' + (105 + tail) + '" stroke="#E2B04F" stroke-width="2.2"/>' +
    '<path d="M33 ' + (105 + tail) + ' L47 ' + (105 + tail) + ' L50 ' + (111 + tail) + ' L30 ' + (111 + tail) + 'Z" fill="#E2B04F"/><path d="M33 ' + (111 + tail) + ' v8 M38 ' + (111 + tail) + ' v10 M43 ' + (111 + tail) + ' v10 M47 ' + (111 + tail) + ' v8" stroke="#E2B04F" stroke-width="1.8" stroke-linecap="round"/>' +
    '<defs><radialGradient id="lg' + uid + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#E8574B" stop-opacity=".9"/><stop offset="1" stop-color="#A52620" stop-opacity=".0"/></radialGradient></defs></svg>';
}
function lpCoin(w, knot){
  if(knot === undefined) knot = true;
  const uid = 'lpc' + (++LPUID);
  return '<svg class="lp-coin" width="' + w + '" height="' + Math.round(w * (knot ? 70 : 40) / 40) + '" viewBox="0 0 40 ' + (knot ? 70 : 40) + '" aria-hidden="true" focusable="false">' +
    (knot ? '<line x1="20" y1="0" x2="20" y2="8" stroke="#C9A24A" stroke-width="2"/>' : '') +
    '<g transform="translate(0,' + (knot ? 8 : 0) + ')"><circle cx="20" cy="20" r="17" fill="url(#cg' + uid + ')" stroke="#C98A2E" stroke-width="2"/><circle cx="20" cy="20" r="13" fill="none" stroke="#C98A2E" stroke-width="1.2" opacity=".7"/><rect x="14" y="14" width="12" height="12" rx="1.5" fill="var(--lp-coinhole,#FFF3EC)" stroke="#C98A2E" stroke-width="1.8"/></g>' +
    (knot ? '<path d="M20 44 l-5 6 l5 -2 l5 2Z" fill="#D9453B"/><path d="M20 48 v10 M16 54 v8 M24 54 v8" stroke="#D9453B" stroke-width="2" stroke-linecap="round"/>' : '') +
    '<defs><linearGradient id="cg' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8D07A"/><stop offset="1" stop-color="#E2993A"/></linearGradient></defs></svg>';
}
function lpCloud(w){
  return '<svg class="lp-cloud" width="' + w + '" height="' + Math.round(w / 3) + '" viewBox="0 0 180 60" aria-hidden="true" focusable="false"><path d="M10 52 Q6 36 24 34 Q26 16 46 20 Q58 4 78 14 Q96 2 112 18 Q134 10 142 30 Q170 28 168 52Z" fill="var(--lp-cloud)"/><path d="M40 44 Q46 36 56 40 M92 40 Q100 30 110 36" fill="none" stroke="var(--lp-cloud2)" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
// Гирлянда сверху экрана: два фонаря и монета, как в макете (path.png / result.png)
function lpGarland(){
  return '<div class="lp-garland" aria-hidden="true"><span class="lp-lan l1">' + lpLantern(52) + '</span><span class="lp-lan l2">' + lpLantern(40, true) + '</span><span class="lp-coins">' + lpCoin(26) + '</span></div>';
}
// Кольцо прогресса как в макете (opts3 .ring): дорожка и дуга, подпись в центре
function lpRing(pc, label, size){
  const C = 2 * Math.PI * 26, p = Math.max(0, Math.min(1, pc || 0));
  return '<span class="lp-ring" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="rt" cx="32" cy="32" r="26"/><circle class="rv" cx="32" cy="32" r="26" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - p)).toFixed(1) + '"/></svg><b class="lp-num">' + label + '</b></span>';
}
// Пиньинь по тонам: каждый слог в свой цвет (t1–t4, t0 — нейтральный). Смысл несёт диакритика, цвет — подсказка.
const LPTONE = { 'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'ǖ':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǘ':2,'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'ǚ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4,'ǜ':4 };
function lpToneOf(s){ for(const c of s.toLowerCase()) if(LPTONE[c]) return LPTONE[c]; return 0; }
