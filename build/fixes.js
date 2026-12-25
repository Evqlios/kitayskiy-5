/* Правки содержания для новой страницы. Исходные данные (src/data) общие со старой страницей и здесь не меняются:
   вызывается из build/course.js после сборки курса, меняет только то, что увидит новая страница.
   Каждая правка проверяет, что исходный текст на месте: если данные поправили, сборка остановится и скажет, какую правку убрать. */
const must = (ok, what) => { if(!ok) throw new Error('build/fixes.js: исходный текст изменился — ' + what); };
const swap = (o, k, a, b, what) => { must(o && typeof o[k] === 'string' && o[k].includes(a), what); o[k] = o[k].replace(a, b); };

// «5 класс учебник, с.41» → «Учебник, с. 41»; «СГУ с.54, упр.5.4» → «Сборник, с. 54, упр. 5.4»; внутри пояснений — то же без большой буквы
const inText = s => String(s).replace(/([Вв]) СГУ(?! с\.)/g, '$1 сборнике').replace(/Ошибками СГУ/g, 'Ошибками сборник').replace(/5 класс рабочая тетрадь/g, 'рабочая тетрадь').replace(/5 класс учебник/g, 'учебник').replace(/СГУ,? (?=с\.)/g, 'сборник, ').replace(/(^|[^А-Яа-яё])(с|упр|п|ур)\.(?=\d)/g, '$1$2. ');
const srcText = s => inText(s).replace(/^(?=с\. |вводный раздел)/, 'учебник, ').replace(/^[а-яё]/, c => c.toUpperCase());

// Примеры правил, где показан только пиньинь: что должен прочитать диктор
const SPOKEN = { 'mā má mǎ mà': '妈，麻，马，骂', 'wēn wén wěn wèn': '温，闻，吻，问', 'qī qí qǐ qì': '七，骑，起，气', 'yìbiān': '一边', 'yìzhí': '一直', 'yídìng': '一定', 'xiǎoxué / jiàoxué': '小学，教学', 'gēge, dìdi': '哥哥，弟弟', 'xièxie': '谢谢', 'shénme': '什么' };

module.exports = function(c){
  const th = id => { const a = c.theory.find(x => x.id === id); must(a, 'правило ' + id); return a; }, by = (a, id) => a.find(x => x.id === id);
  // источники одним видом
  [c.gram, c.phon, c.sgu, c.sents, c.theory].forEach(a => a.forEach(e => { if(e.src) e.src = srcText(e.src); }));
  c.why.forEach(w => { for(let i = 1; i < w.length; i++) if(/класс учебник|СГУ/.test(w[i])) w[i] = srcText(w[i]); });
  [c.gram, c.phon, c.sgu].forEach(a => a.forEach(e => { if(e.exp) e.exp = inText(e.exp).replace('Образец СГУ', 'Образец сборника'); if(e.q) e.q = inText(e.q); if(e.why) e.why = e.why.map(inText); }));
  c.words.forEach(w => { if(w.src) w.src = srcText(w.src); }); c.gloss.forEach(g => { for(let i = 3; i < g.length; i++) if(typeof g[i] === 'string') g[i] = inText(g[i]); });
  c.theory.forEach(a => { a.r = a.r.map(inText); if(a.n) a.n = inText(a.n); });
  // пиньинь раздельно, как в правилах того же курса: nǐ hǎo, wǒ de, shéi de
  const sp = s => s && s.replace(/([Nn]ǐ)hǎo/g, '$1 hǎo').replace(/([Ww]ǒ|[Ss]héi)de(?![a-zāáǎàēéěèīíǐìōóǒòūúǔù])/g, '$1 de');
  c.words.forEach(w => { if(w.disp) w.disp = sp(w.disp); }); c.sents.forEach(s => { s.py = sp(s.py); }); Object.keys(c.tpy).forEach(k => { c.tpy[k] = sp(c.tpy[k]); });
  // условие не должно содержать ответ: «（跟 … 一起）» при ответе 一起
  ['g551', 'g553'].forEach(id => { const e = by(c.sgu, id); must(e && e.q.includes('（跟 … 一起）') && e.opts[0] === '一起', id); e.q = e.q.replace('（跟 … 一起）', ''); });
  // служебные пометки — человеческим языком
  swap(th('tone3'), 'n', 'Схема выше — краткая запись составителя; в учебнике то же правило словами (с. 4). ', '', 'tone3.n');
  swap(th('sibil'), 'n', 'поставлены составителем сайта', 'поставлены на сайте', 'sibil.n');
  swap(th('tones4').r, 0, 'Расшифровка цифр (составителем): 55', 'Цифра — высота голоса: 55', 'tones4.r');
  swap(th('tones4').r, 0, 'падение от 5 к 1.', 'падение от 5 к 1. В других пособиях третий тон чаще записывают 214: голос начинает чуть выше, опускается и поднимается.', 'tones4.r');
  c.theory.forEach(a => { a.r = a.r.map(x => x.replace(' (пояснение составителя сайта)', '')); if(a.n) a.n = a.n.replace('Замечание составителя: правило', 'Правило'); });
  // 32 черты одним абзацем не прочитать: каждая группа с новой строки
  const s = th('strokes'), i = s.r.findIndex(x => x.startsWith('В прописях')); must(i >= 0, 'strokes'); s.r.splice(i, 1, ...s.r[i].split(/\s(?=С крюком \(|Ломаные \(|Ломаные с крюком|Оговорки книги)/)); must(s.r.length > 6, 'strokes, группы черт');
  s.r = s.r.map(x => x.replace('𠃍 héngzhé', 'héngzhé'));   // этого знака черты нет в шрифтах телефонов: вместо него виден пустой квадрат
  // урок 1: сначала четыре тона, потом изменение третьего
  const L1 = ['tones4', 'tone3', 'order', 'men', 'strokes']; L1.forEach(th); const at = c.theory.findIndex(a => a.L === 1), first = L1.map(th); c.theory = c.theory.filter(a => !L1.includes(a.id)); c.theory.splice(at, 0, ...first);
  // у каждого примера правила — номер записи и текст для диктора: [китайский, пиньинь, перевод, номер, текст]
  c.theory.forEach(a => (a.ex || []).forEach((x, k) => { const t = x[0] ? x[0].replace(/\s*\/\s*/g, '，') : SPOKEN[x[1]]; if(t){ x[3] = 't_' + a.id + '_' + k; x[4] = t; } }));
  c.dialogs.forEach(d => { delete d.split_note; d.lines.forEach(x => { delete x.ru_src; }); });
  return c;
};
