/* =====================================================================
   v27 — тоны и звук (site38, круг 3, блок C-2).
   1) Раздел «Фонетика» урока 9: 4 задания НА СЛУХ про правила, которые в книге только записаны (изменения тонов):
      3-й + 3-й тон (nǐ hǎo → ní hǎo), 不 перед 4-м тоном / в остальных случаях, 一 (yī / yí / yì).
      Слушаешь фразу (запись уже есть на сайте), выбираешь, как звучит нужный слог. После ошибки — разбор (механизм v26).
   2) Раздел «Пиньинь и тоны» («tone») любого урока: +2 задания «Напиши пиньинь цифрами»
      (nǐ → ni3, hǎo → hao3; лёгкий тон — без цифры; ü пишется как v). Пиньинь на экране не показан: показаны знак, значение и звук.
      Так можно отвечать с любой клавиатуры, где нет значков тонов.
   Новых звуковых файлов не нужно: звучат записи слов и фраз, которые уже есть.
   Откат: убрать вызов patch27.py из build.sh.
   ===================================================================== */
// --- пиньинь цифрами ---
function digits27(syl){          // 'nǐ' → 'ni3', 'qi' → 'qi', 'nǚ' → 'nv3'
  const d = String(syl).normalize('NFD');
  const tone = /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0;
  const letters = d.toLowerCase().replace(/u\u0308[\u0300-\u0304\u030c]?/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return letters + (tone || '');
}
function norm27(s){              // что ввёл ученик → сравнимая строка (без пробелов; ü = v = u:; цифры 0 и 5 = лёгкий тон = без цифры)
  return String(s).toLowerCase().normalize('NFC').replace(/ü/g, 'v').replace(/u:/g, 'v').replace(/[\s.'’\-·,]/g, '').replace(/[05]/g, '');
}
function typeTask27(w){
  const exp = w.syl.map(digits27).join(' ');
  // два 3-х тона подряд: ученик слышит 2-й тон и может записать его (ni2 hao3) — это тоже верно
  const alt = w.syl.map((s, i) => { const d = digits27(s); return (/3$/.test(d) && i + 1 < w.syl.length && /3$/.test(digits27(w.syl[i + 1]))) ? d.replace(/3$/, '2') : d; }).join(' ');
  return { k: 'type', gid: w.id, auto: w, exp, alt, shown: w.syl.join(' '),
    fb: '<div class="ans">' + esc(exp) + '</div><div class="apy">' + esc(w.syl.join(' ')) + '</div>',
    q: '<div class="lbl">Напиши пиньинь цифрами</div><div class="hz hz-big">' + esc(w.hz) + '</div><div class="qtxt">' + esc(w.ru) + '</div><button class="play sm" data-pl="' + w.id + '" aria-label="Звук">🔊</button>' };
}
function renderBuild(t, box){
  if(t.k !== 'type') return renderBuild27.apply(this, arguments);
  box.innerHTML = '<div class="card">' + t.q + '</div>' +
    '<div class="row"><input id="ty27" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Пиньинь цифрами" placeholder="например: ni3 hao3" style="flex:1;min-width:0;font-size:18px;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:inherit"><button class="b pri" id="tyok">Проверить</button></div>' +
    '<p class="small">Тон — цифрой после слога: nǐ → ni3. Лёгкий тон — без цифры. Букву ü пиши как v: nǚ → nv3.</p>';
  const inp = box.querySelector('#ty27');
  box.querySelectorAll('[data-pl]').forEach(el => el.onclick = () => playItem(t.auto));
  playItem(t.auto);
  let done = false;
  const check = () => {
    if(done) return; const v = inp.value.trim(); if(!v){ inp.focus(); return; }
    done = true; inp.disabled = true; box.querySelector('#tyok').disabled = true;
    const noTone = x => norm27(x).replace(/[0-5]/g, ''), ok = norm27(v) === norm27(t.exp) || (t.alt && norm27(v) === norm27(t.alt)) || ((st.nt || 0) >= 1 && noTone(v) === noTone(t.exp));   // st.nt ≥ 1: без тона тоже верно
    afterAnswer(t, ok);
    nextBtn(t, '<div class="ans">' + esc(t.exp) + '</div><div class="apy">' + esc(t.shown) + '</div>' + (ok ? '' : '<div class="why26"><div><b>Ты написал:</b> ' + esc(v) + '</div><div><b>Верно:</b> ' + esc(t.exp) + ' (цифра — тон: 1 ровный, 2 восходящий, 3 низкий, 4 нисходящий; лёгкий — без цифры)</div></div>'), ok);
  };
  box.querySelector('#tyok').onclick = check;
  inp.addEventListener('keydown', e => { if(e.key === 'Enter') check(); });
  inp.focus();
}
// --- задания на слух: изменения тонов (урок 9) ---
const SAND27 = [
  // слог в вопросе, верное звучание, неверное, объяснения (почему верное / почему неверное), id записи
  { id: 'w003', lbl: 'Как звучит первый слог (你)?', ok: 'ní (2-й тон)', bad: ['nǐ (3-й тон)'], exp: 'Два 3-х тона подряд: первый читается как 2-й. Пишем nǐ hǎo, говорим ní hǎo.', why: ['Здесь подряд два 3-х тона (nǐ hǎo), поэтому первый звучит как 2-й, а не как полный 3-й.'] },
  { id: 'w068', lbl: 'Как звучит первый слог (法)?', ok: 'Fá (2-й тон)', bad: ['Fǎ (3-й тон)'], exp: 'Два 3-х тона подряд (Fǎyǔ): первый читается как 2-й → Fáyǔ.', why: ['В слове Fǎyǔ два 3-х тона подряд: первый звучит как 2-й, а не как полный 3-й.'] },
  { id: 's073', lbl: 'Как звучит слог 你?', ok: 'ní (2-й тон)', bad: ['nǐ (3-й тон)'], exp: 'nǐ hǎo: два 3-х тона подряд, первый читается как 2-й → ní hǎo.', why: ['После 你 идёт 好 (3-й тон), поэтому 你 звучит как 2-й, а не как полный 3-й.'] },
  { id: 's074', lbl: 'Как звучит слог 你?', ok: 'ní (2-й тон)', bad: ['nǐ (3-й тон)'], exp: 'nǐ hǎo: два 3-х тона подряд, первый читается как 2-й → ní hǎo.', why: ['После 你 идёт 好 (3-й тон), поэтому 你 звучит как 2-й, а не как полный 3-й.'] },
  { id: 's009', lbl: 'Как читается 不?', ok: 'bú (2-й тон)', bad: ['bù (4-й тон)'], exp: '不 перед 4-м тоном (zài) читается bú.', why: ['Следующий слог zài — 4-й тон, а перед 4-м тоном bù меняется на bú.'] },
  { id: 's085', lbl: 'Как читается 不?', ok: 'bú (2-й тон)', bad: ['bù (4-й тон)'], exp: '不 перед 4-м тоном (shì) читается bú.', why: ['Следующий слог shì — 4-й тон, а перед 4-м тоном bù меняется на bú.'] },
  { id: 's028', lbl: 'Как читается 不?', ok: 'bù (4-й тон)', bad: ['bú (2-й тон)'], exp: 'Перед 3-м тоном (dǎ) 不 не меняется: bù.', why: ['bú бывает только перед 4-м тоном, а здесь следующий слог dǎ — 3-й тон.'] },
  { id: 's047', lbl: 'Как читается 不?', ok: 'bù (4-й тон)', bad: ['bú (2-й тон)'], exp: 'Перед 2-м тоном (xué) 不 не меняется: bù.', why: ['bú бывает только перед 4-м тоном, а здесь следующий слог xué — 2-й тон.'] },
  { id: 's042', lbl: 'Как читается 一?', ok: 'yí (2-й тон)', bad: ['yī (1-й тон)', 'yì (4-й тон)'], exp: '一 перед 4-м тоном (gè) читается yí.', why: ['yī остаётся при счёте и в порядковых числах, а перед словом 个 он меняется.', 'yì ставят перед 1-м, 2-м и 3-м тоном, а 个 — 4-й тон: там yí.'] },
  { id: 's049', lbl: 'Как читается 一?', ok: 'yí (2-й тон)', bad: ['yī (1-й тон)', 'yì (4-й тон)'], exp: '一 перед 4-м тоном (gè) читается yí.', why: ['yī остаётся при счёте и в порядковых числах, а перед словом 个 он меняется.', 'yì ставят перед 1-м, 2-м и 3-м тоном, а 个 — 4-й тон: там yí.'] },
  { id: 's014', lbl: 'Как читается 一 в слове 一起?', ok: 'yì (4-й тон)', bad: ['yī (1-й тон)', 'yí (2-й тон)'], exp: '一 перед 3-м тоном (qǐ) читается yì.', why: ['yī остаётся при счёте и в порядковых числах, а перед 起 он меняется.', 'yí бывает только перед 4-м тоном, а 起 — 3-й тон: там yì.'] },
  { id: 'w105', lbl: 'Как читается 一 в слове 一起?', ok: 'yì (4-й тон)', bad: ['yī (1-й тон)', 'yí (2-й тон)'], exp: '一 перед 3-м тоном (qǐ) читается yì.', why: ['yī остаётся при счёте и в порядковых числах, а перед 起 он меняется.', 'yí бывает только перед 4-м тоном, а 起 — 3-й тон: там yì.'] },
];
function sandTask27(d){
  const it = (typeof sById !== 'undefined' && sById[d.id]) || byId(d.id);
  if(!it) return null;
  const os = shuffle([{ t: d.ok, ok: true, why: '' }].concat(d.bad.map((b, i) => ({ t: b, ok: false, why: d.why[i] }))));
  return { k: 'mc', gid: d.id, auto: it, cols: 1, opts: os,
    q: '<div class="lbl">Послушай и выбери. ' + esc(d.lbl) + '</div><div class="qtxt"><span class="c">' + esc(it.hz) + '</span></div><button class="play" data-pl="' + d.id + '" aria-label="Звук">🔊</button>',
    fb: '<div class="ans">' + esc(d.ok) + '</div><div class="exp">' + esc(d.exp) + '</div>' };
}
function extra27(L, node, out){
  const ex = [];
  if(node === 'phon' && L === 9){
    const pick = (f) => shuffle(SAND27.filter(f))[0];
    [pick(d => /^(w003|w068|s073|s074)$/.test(d.id)), pick(d => /^(s009|s085)$/.test(d.id)), pick(d => /^(s028|s047)$/.test(d.id)), pick(d => /^(s042|s049|s014|w105)$/.test(d.id))].forEach(d => { const t = d && sandTask27(d); if(t) ex.push(t); });
  }
  return ex;
}
function buildSession28(L, node){
  const out = buildSession27.apply(this, arguments);
  try{
    if(typeof RES18 !== 'undefined' && RES18) return out;           // продолжение прерванной сессии: очередь уже готова
    if(Array.isArray(out) && out.length && (node === 'phon' || node === 'tone')){
      if(node === 'phon') return out.concat(extra27(L, node, out));
      // «Тоны»: 2 уже стоящих в разделе задания заменяем заданием «напиши цифрами» на то же слово
      // (длина раздела и «слово не чаще раза» не меняются — тест B2)
      const idx = shuffle(out.map((t, i) => i).filter(i => { const w = out[i].k === 'mc' && out[i].gid && byId(out[i].gid); return w && Array.isArray(w.syl) && w.syl.length <= 3 && w.syl.some(x => /[1-4]$/.test(digits27(x))); }));
      idx.slice(0, 2).forEach(i => { out[i] = typeTask27(byId(out[i].gid)); });
      return out;
    }
  }catch(err){}
  return out;
}

