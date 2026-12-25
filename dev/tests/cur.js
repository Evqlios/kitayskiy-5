// Общий помощник тестов старой страницы: отдаёт путь к файлу и file://-адрес. С 25.12.2026 index.html ведёт на новую страницу (site1005 и дальше,
// её проверяют тесты t_app_*), а старая остаётся для отката и собирается из src/ под именем site1004.html.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const m = [0, 'site1004.html'];
const FILE = path.join(ROOT, m[1]);
module.exports = { ROOT, FILE, URL: 'file://' + FILE, NAME: m[1], INDEX: '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' + m[1] + '">' };   // INDEX — index.html, который ведёт на старую страницу

// «Старая тестовая» страница: те же исходники src/js, но с флагом NEXT. Раньше это был файл next.html; теперь next.html — новая страница из src/app
// (её проверяют тесты app_*.js), поэтому прежний вариант собираем во временный файл, чтобы проверки старых функций не потерять.
module.exports.oldNext = () => {
  const f = path.join(require('os').tmpdir(), 'kitayskiy-old-next-' + process.pid + '.html');
  fs.writeFileSync(f, fs.readFileSync(FILE, 'utf8').replace("VERSION25 = '" + m[1].replace(/\.html$/, '') + "'", "VERSION25 = 'Next'"));
  process.on('exit', () => { try { fs.unlinkSync(f); } catch (e) {} });
  return f;
};
