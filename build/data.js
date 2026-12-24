// Читает исходные данные курса (src/data/*.js и таблицы внутри src/js) и отдаёт их одним объектом.
// Один источник правды: и старая страница site1004.html, и новая собираются из одних и тех же файлов.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const read = p => fs.readFileSync(path.join(SRC, p), 'utf8');
// выполнить файл с данными и вернуть его объявления верхнего уровня (const → var, иначе они не видны снаружи)
function run(code, name){
  const box = vm.createContext({});
  try{ vm.runInContext(code.replace(/^((?:\/\*[^\n]*?\*\/)?)\s*(?:const|let) /gm, '$1var '), box); }
  catch(e){ throw new Error(name + ': ' + String(e.message).slice(0, 200)); }
  return box;
}
// вырезать одно объявление `const ИМЯ = …;` из файла с кодом (таблицы, которые лежат рядом с логикой старой страницы)
function table(file, name){
  const s = read('js/' + file), a = s.indexOf('const ' + name + ' = '); if(a < 0) throw new Error(file + ': нет ' + name);
  let i = a + ('const ' + name + ' = ').length, depth = 0, q = '';
  const b = i;
  for(; i < s.length; i++){
    const c = s[i];
    if(q){ if(c === '\\') i++; else if(c === q) q = ''; continue; }
    if(c === '/' && s[i + 1] === '/'){ i = s.indexOf('\n', i); continue; }
    if(c === "'" || c === '"' || c === '`') q = c;
    else if('[{('.includes(c)) depth++;
    else if(']})'.includes(c)) depth--;
    else if(c === ';' && !depth) break;
  }
  return vm.runInNewContext('(' + s.slice(b, i) + ')');
}
const js = fs.readdirSync(path.join(SRC, 'js'));
const file = n => js.find(f => f.startsWith(n));
module.exports = { read, run, table, file, SRC };
