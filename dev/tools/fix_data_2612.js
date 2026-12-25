// Разовая правка данных по аудиту 24.12.2026 (docs/redesign-2027/audit/03-materials.md, раздел 3.2). Повторный запуск ничего не меняет.
// Меняются только доказуемые ошибки: пиньинь, примечания, знаки препинания. Номера заданий (id) прежние, прогресс не затронут.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../src/data/');
const head = s => s.slice(0, s.indexOf('=') + 1) + ' ';
const load = f => { const s = fs.readFileSync(R + f, 'utf8'); return { s, h: head(s), o: JSON.parse(s.slice(s.indexOf('=') + 1).trim().replace(/;\s*$/, '')), t: /;\s*$/.exec(s)[0] }; };
const A = load('d.js'), B = load('d13.js'), log = {};
const all = k => [...(A.o[k] || []), ...(B.o[k] || [])], hit = k => { log[k] = (log[k] || 0) + 1; };
const set = (o, k, v, why) => { if(o && o[k] !== v){ o[k] = v; hit(why); } };
const by = (k, id) => all(k).find(x => x.id === id);
// 1. пример к 一 противоречил правилу
set(by('chars', 'c045'), 'note', 'перед 4-м тоном — yí (一个 yí gè), перед 1–3-м — yì (一起 yìqǐ)', '一');
// 2. 娜 в 列娜 читается nà
set(by('chars', 'c076'), 'note', '', '娜'); if(A.o.lit['娜']) set(A.o.lit['娜'], 'inb', 'В учебнике — только в 列娜 (Liènà, Лена).', '娜');
// 3. rè по системе Палладия — «жэ»
['words', 'chars', 'sents'].forEach(k => all(k).forEach(x => { if(x.hz.includes('热') && x.rr) set(x, 'rr', x.rr.replace(/Ре-ни-я/g, 'Жэ-ни-я').replace(/(^|\s)ре(?=$|\s)/g, '$1жэ'), 'жэ'); }));
// 4–5. лёгкий тон и 不 перед 4-м тоном в подсказках СГУ
const LIGHT = [['bà', 'bà', 'ba'], ['mā', 'mā', 'ma'], ['mèi', 'mèi', 'mei'], ['yé', 'yé', 'ye'], ['nǎi', 'nǎi', 'nai'], ['xǐ', 'huān', 'huan'], ['piào', 'liàng', 'liang'], ['xiè', 'xiè', 'xie']];
const py = s => { if(typeof s !== 'string') return s; let r = s; LIGHT.forEach(([a, b, c]) => { r = r.replace(new RegExp('(^|[\\s"(])(' + a + ')(\\s?)' + b + '(?=$|[^a-zà-ǿ])', 'gi'), '$1$2$3' + c); }); return r.replace(/(^|\s)([Bb])ù(\s+)(?=[^\sàèìòùǜ]*[àèìòùǜ])/g, '$1$2ú$3'); };
all('sgu').forEach(e => {
  if(e.opy) e.opy = e.opy.map(x => { const y = py(x); if(y !== x) hit('пиньинь СГУ'); return y; });
  ['cpy', 'py'].forEach(k => { if(e[k]){ const y = py(e[k]); if(y !== e[k]){ e[k] = y; hit('пиньинь СГУ'); } } });
});
['g450', 'g473'].forEach(id => { const e = by('sgu', id), i = e.ans[0].indexOf('bù'); if(i >= 0){ e.ans[0][i] = 'bú'; hit('bú shì'); } });
set(by('sgu', 'g450'), 'exp', 'Отрицание 不 стоит перед shì. Обычно bù, но перед 4-м тоном читается bú: tā bú shì xuéshēng, tā shì lǎoshī.', 'bú shì');
set(by('sgu', 'g473'), 'exp', 'Zhè bú shì wǒ de xiàngpí: 不 перед shì (4-й тон) читается bú, wǒ de — «мой».', 'bú shì');
// 7. рамка 是…的 закрывается: либо 从…来, либо 是从…来的
{ const e = by('sgu', 'g292'), n = e.ans.filter(a => a.includes('是') === a.includes('的')); if(n.length !== e.ans.length){ e.ans = n; hit('是…的'); } set(e, 'exp', 'Происхождение: 从……来 или 是从……来的. 是 и 的 ставят только вместе (с. 98). «是中国来» без 从 неверно.', '是…的'); }
// 8. 份 — порция
{ const e = by('sgu', 'g298'); set(e, 'q', e.q.replace('два кусочка пиццы', 'две порции пиццы'), '份'); }
// 9. три разных слога
{ const e = all('phon').find(x => x.id === 'pn36'); set(e, 'q', 'Слоги zōng, cōng, sōng содержат финаль:', 'pn36'); }
// 12. имена собственные с прописной
{ const e = by('sgu', 'g470'); e.ans[0] = e.ans[0].map(t => t === 'wáng' ? 'Wáng' : t === 'wèi' ? 'Wèi' : t); const f = by('sgu', 'g513'); f.ans[0] = f.ans[0].map(t => t === 'zhōngwén' ? 'Zhōngwén' : t); }
// 6, 11, 12. реплики диалогов: китайские знаки препинания, duōshao, пиньинь по словам
// слова, которые в пиньине пишутся слитно. Берём словарь сайта без сочетаний, которые по правилам пишутся раздельно; имя и фамилия — раздельно (Wáng Jiāmíng)
const APART = ['你好', '您好', '我的', '你的', '谁的', '有没有', '是不是', '多大', '王家明', '张小美', '林老师', '王老师', '在一起', '不是', '不在', '好朋友', '北京人', '中国人'];
const words = all('words').map(w => w.hz).concat(['大学生', '中学生', '小学生', '同学们', '朋友们', '名字', '什么', '我们', '你们', '他们', '她们', '家明', '小美', '羽毛球', '篮球']).filter(w => !APART.includes(w)), W = new Set(words);
B.o.dialogs.forEach(d => d.lines.forEach(l => {
  const h = l.hz.replace(/\s*!\s*/g, '！').replace(/\s*,\s*/g, '，').replace(/\s*\?\s*/g, '？').trim(); set(l, 'hz', h, 'знаки препинания');
  let p = l.py.replace(/duō shǎo/g, 'duō shao');
  const syl = p.split(/\s+/), ch = [...h].filter(c => /[㐀-鿿]/.test(c));
  if(syl.length === ch.length && !/\d/.test(h)){           // пиньинь записан по слогам — соединяем слоги в слова
    let i = 0, k = 0; const out = [], cs = [...h];
    while(i < cs.length){
      if(!/[㐀-鿿]/.test(cs[i])){ i++; continue; }
      let n = 4; for(; n > 1; n--) if(W.has(cs.slice(i, i + n).join(''))) break;
      // «有没有妹妹»: 没 относится к вопросу, а не к следующему слову
      if(n === 2 && cs[i] === '没' && cs[i - 1] === '有') n = 1;
      const name = all('words').some(w => w.kind === 'name' && w.hz === cs.slice(i, i + n).join('')) || cs.slice(i, i + n).join('') === '家明' || cs.slice(i, i + n).join('') === '小美';
      let t = syl.slice(k, k + n).map((s, j) => j ? s.toLowerCase() : s).join('');
      const first = !out.length || /[.!?]$/.test(out[out.length - 1]);
      if(name) t = t[0].toUpperCase() + t.slice(1); else if(first) t = t[0].toUpperCase() + t.slice(1); else if(/,$/.test(out[out.length - 1])) t = t[0].toLowerCase() + t.slice(1);
      out.push(t); i += n; k += n;
    }
    p = out.join(' ');
  }
  set(l, 'py', p.replace(/Tóngxué men/g, 'Tóngxuémen'), 'пиньинь реплик');
}));
[['d.js', A], ['d13.js', B]].forEach(([f, x]) => fs.writeFileSync(R + f, x.h.trimEnd() + ' ' + JSON.stringify(x.o) + x.t));
// 10. 𠃍 — это héngzhé, крюк есть у 乛
{ const f = 'theory13.js', s = fs.readFileSync(R + f, 'utf8'), n = s.replace('𠃍 hénggōu (горизонтальная с крюком)', '乛 hénggōu (горизонтальная с крюком)').replace(/héngzhé \(горизонтальная ломаная\)/, '𠃍 héngzhé (горизонтальная ломаная)').replace(/пример черты 𠃍/g, 'пример черты 乛').replace('𠃍 𠃍 héngzhé', '𠃍 héngzhé'); if(n !== s){ fs.writeFileSync(R + f, n); hit('черты'); } }
console.log(JSON.stringify(log));
