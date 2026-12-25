// Список записей диктора, которых нет в основных пакетах: печатает JSON [{id, text, old:false}]. Вход для voice_gen.py.
// Записи с тем же текстом под другим id не генерируем: сборка сделает ссылку на существующую.
const c = require('../../build/course.js')(), norm = s => s.replace(/[，。？！、,.?!\s]/g, ''), byText = {}, ix = c.AIDX.fn;
Object.keys(c.need).forEach(id => { if(ix[id]) byText[norm(c.need[id])] = id; });
console.log(JSON.stringify(Object.keys(c.need).filter(id => !ix[id] && !byText[norm(c.need[id])]).map(id => ({ id, text: c.need[id], old: false }))));
