// Общий помощник тестов: определяет текущую версию сайта по index.html (например site68.html)
// и отдаёт путь к файлу и file://-адрес. Так тесты не ломаются при смене версии.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const m = /url=([\w-]+\.html)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
if (!m) throw new Error('index.html не указывает на siteNN.html');
const FILE = path.join(ROOT, m[1]);
module.exports = { ROOT, FILE, URL: 'file://' + FILE, NAME: m[1] };

// «Старая тестовая» страница: те же исходники src/js, но с флагом NEXT. Раньше это был файл next.html; теперь next.html — новая страница из src/app
// (её проверяют тесты app_*.js), поэтому прежний вариант собираем во временный файл, чтобы проверки старых функций не потерять.
module.exports.oldNext = () => {
  const f = path.join(require('os').tmpdir(), 'kitayskiy-old-next-' + process.pid + '.html');
  fs.writeFileSync(f, fs.readFileSync(FILE, 'utf8').replace("VERSION25 = '" + m[1].replace(/\.html$/, '') + "'", "VERSION25 = 'Next'"));
  process.on('exit', () => { try { fs.unlinkSync(f); } catch (e) {} });
  return f;
};
