#!/usr/bin/env node
/* Сборка новой страницы из src/app/ и данных курса.
     node build/app.js                          собрать next.html и папку app/ (тестовая версия)
     node build/app.js --check                  проверить, что готовые файлы совпадают с исходниками (для CI)
     node build/app.js --release 1005 --out DIR собрать боевую site1005.html, app/ и sw-site1005.js в папку DIR
     node build/app.js --glyphs                 напечатать иероглифы курса (для dev/tools/make_fonts.py)
   Имена файлов в app/ содержат хеш содержимого: после обновления браузер не возьмёт старый файл, а неизменившееся останется в кеше.
   Библиотек нет, только Node. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src'), APP = path.join(SRC, 'app');
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, has = n => process.argv.includes(n);
const rel = arg('--release'), OUT = path.resolve(arg('--out') || ROOT), PAGE = rel ? 'site' + rel : 'next';
const rd = p => fs.readFileSync(path.join(APP, p), 'utf8'), hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);
const { course, meta, need, AIDX, ATIM, hw } = require('./course.js')();
const jsFiles = fs.readdirSync(path.join(APP, 'js')).filter(f => f.endsWith('.js')).sort();
const src = jsFiles.map(f => rd('js/' + f)).join('\n');
if(has('--glyphs')){
  const t = JSON.stringify(course) + JSON.stringify(meta) + src + rd('shell.html'), s = new Set((t.match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/g) || []));
  console.log([...s].sort().join('')); process.exit();
}
const files = {}, put = (name, body) => { const b = Buffer.isBuffer(body) ? body : Buffer.from(body), m = /^(.*)\.(\w+)$/.exec(name), out = 'app/' + m[1] + '.' + hash(b) + '.' + m[2]; files[out] = b; return out; };

/* Индексы звука: o[id] = [смещение, длина] (третье число 1 — запись лежит в дополнительном пакете), t[id] — когда звучит каждый знак. */
const EX = path.join(APP, 'audio'), norm = s => s.replace(/[，。？！、,.?!\s]/g, ''), audio = {}, extra = {};
const keys = Object.keys(AIDX).filter(k => /^[fyebj][nms]$/.test(k)).sort(), miss = [];
keys.forEach(k => {
  const o = {}, t = {}, ex = fs.existsSync(path.join(EX, k + '.json')) ? JSON.parse(fs.readFileSync(path.join(EX, k + '.json'), 'utf8')) : { o: {}, t: {} }, byText = {};
  Object.keys(need).forEach(id => { if(AIDX[k][id]) byText[norm(need[id])] = id; });
  Object.keys(need).forEach(id => {
    if(ex.o[id]){ o[id] = [...ex.o[id], 1]; if(ex.t[id]) t[id] = ex.t[id]; return; }
    const from = AIDX[k][id] ? id : byText[norm(need[id])]; if(!from) return miss.push(k + '/' + id);
    o[id] = AIDX[k][from]; if(ATIM[k] && ATIM[k][from]) t[id] = ATIM[k][from];
  });
  audio[k] = put('au-' + k + '.json', JSON.stringify({ o, t }));
  if(Object.keys(ex.o).length) extra[k] = put('ex-' + k + '.mp3', fs.readFileSync(path.join(EX, k + '.mp3')));
});
if(miss.length){ console.error('Нет записей: ' + miss.length + ' (' + miss.slice(0, 8).join(', ') + '…)'); if(!has('--allow-missing')) process.exit(1); }

const font = n => put(n + '.woff2', fs.readFileSync(path.join(APP, 'fonts', n + '.woff2')));
const F = { course: put('course.json', JSON.stringify(course)), strokes: put('strokes.json', JSON.stringify(hw)), writer: put('hanzi-writer.js', fs.readFileSync(path.join(SRC, 'vendor/hanzi-writer.js'))), firebase: put('firebase.js', fs.readFileSync(path.join(SRC, 'vendor/firebase-sdk.js'))), audio, extra };
const sans = font('inter'), noto = font('notosc');
/* Гравюры: src/app/art/art.json перечисляет рисунки (размер и источник), у каждого два файла: имя.webp и имя-m.webp для телефона.
   Рисунка, которого ещё нет, нет и в списке: экран тогда просто не показывает картинку. */
const AR = path.join(APP, 'art'), arts = JSON.parse(fs.readFileSync(path.join(AR, 'art.json'), 'utf8'));
F.art = {}; Object.keys(arts).forEach(n => { F.art[n] = { w: arts[n].w, h: arts[n].h, f: put('art-' + n + '.webp', fs.readFileSync(path.join(AR, n + '.webp'))), m: put('art-' + n + '-m.webp', fs.readFileSync(path.join(AR, n + '-m.webp'))) }; });
const css = ['tokens', 'base', 'components', 'screens', 'practice', 'pages'].map(n => rd('css/' + n + '.css')).join('\n').replace('%SANS%', sans).replace('%NOTO%', noto).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s+/g, '\n').replace(/\n+/g, '\n').trim();
F.ver = hash(JSON.stringify(course) + src);        // версия содержания и кода: снимок занятия другой версии не продолжаем
F.page = PAGE;
const code = "/* Собрано build/app.js из src/app/js. Править исходники, не этот файл. */\n(function(){\n'use strict';\nconst FILES = " + JSON.stringify(F) + ',\nMETA = ' + JSON.stringify(meta) + ';\n' + src.replace(/^'use strict';$/m, '') + '\n})();\n';
const app = put('app.js', code);
const html = rd('shell.html').replace(/<!--(?!\[)[\s\S]*?-->\n?/g, '').replace('%CSS%', () => css).replace(/%APP%/g, app).replace(/%SANS%/g, sans).replace(/%NOTO%/g, noto).replace('%HERO%', F.art.dragon.f).replace('%HEROM%', F.art.dragon.m).replace('%SEAL%', F.art.seal.m).replace('%HW%', F.art.dragon.w).replace('%HH%', F.art.dragon.h).replace('%ROBOTS%', rel ? '' : '<meta name="robots" content="noindex">\n');
const pages = { [PAGE + '.html']: Buffer.from(html) };
if(rel){
  const core = [app, F.course, sans, noto, F.art.dragon.m, F.art.seal.m, F.strokes, F.writer, ...['fm', 'ym'].map(k => audio[k])];
  pages['sw-' + PAGE + '.js'] = Buffer.from(rd('sw.js').replace(/%PAGE%/g, PAGE).replace('%CORE%', JSON.stringify(core)));
}
// файлы app/, которые нужны выпущенным страницам siteNNNN.html (они могут быть старше исходников): не удаляем их и проверяем, что все на месте
const keep = {}; fs.readdirSync(OUT).filter(n => /^site\d+\.html$/.test(n)).forEach(n => { const refs = t => t.match(/app\/[\w-]+\.[0-9a-f]{10}\.\w+/g) || [], add = f => { if(keep[f]) return; keep[f] = n; if(/^app\/app\./.test(f) && fs.existsSync(path.join(OUT, f))) refs(fs.readFileSync(path.join(OUT, f), 'utf8')).forEach(add); }; refs(fs.readFileSync(path.join(OUT, n), 'utf8')).forEach(add); });
const all = Object.assign({}, files, pages), size = b => (b.length / 1024).toFixed(0) + ' КБ';
if(has('--check')){
  const bad = Object.keys(all).filter(n => { try{ return !fs.readFileSync(path.join(OUT, n)).equals(all[n]); }catch(e){ return true; } });
  const old = fs.existsSync(path.join(OUT, 'app')) ? fs.readdirSync(path.join(OUT, 'app')).filter(n => !files['app/' + n] && !keep['app/' + n]) : [], lost = Object.keys(keep).filter(f => !fs.existsSync(path.join(OUT, f)));
  if(lost.length){ console.error('Нет файлов выпущенной страницы: ' + lost.slice(0, 6).map(f => f + ' (' + keep[f] + ')').join(', ')); process.exit(1); }
  if(bad.length || old.length){ console.error('НЕ совпадает с src/app: ' + bad.concat(old.map(n => 'лишний app/' + n)).slice(0, 6).join(', ') + '. Запусти node build/app.js'); process.exit(1); }
  console.log('ok: ' + PAGE + '.html и app/ совпадают с исходниками (' + Object.keys(files).length + ' файлов)');
} else {
  fs.mkdirSync(path.join(OUT, 'app'), { recursive: true });
  if(!rel) fs.readdirSync(path.join(OUT, 'app')).forEach(n => { if(!files['app/' + n] && !keep['app/' + n]) fs.unlinkSync(path.join(OUT, 'app', n)); });   // при выпуске старые файлы оставляем: их могут дочитывать открытые вкладки
  Object.entries(all).forEach(([n, b]) => { const p = path.join(OUT, n); if(!fs.existsSync(p) || !fs.readFileSync(p).equals(b)) fs.writeFileSync(p, b); });
  console.log('собрано: ' + PAGE + '.html ' + size(pages[PAGE + '.html']) + ', app.js ' + size(files[app]) + ', курс ' + size(files[F.course]) + ', файлов в app/: ' + Object.keys(files).length);
}
