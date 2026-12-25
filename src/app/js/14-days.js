/* Дневник занятий для раздела «Прогресс»: сколько секунд и ответов было в каждый день. В прогрессе hz5v1 таких данных нет, есть только недели.
   Лежит в своём ключе hz5days: { 'ГГГГ-ММ-ДД': [секунды, ответы, верные с первого раза] }. Старая страница чужой ключ не трогает.
   Копия идёт в облако вместе с прогрессом (extraFields.days). Две копии одного дня сливаем по большему числу. */
let dayLog = {};
const DAYS_MAX = 400;
const dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
function dayClean(o){
  const out = {}; if(!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).filter(k => /^20\d\d-[01]\d-[0-3]\d$/.test(k) && Array.isArray(o[k])).sort().slice(-DAYS_MAX).forEach(k => {
    const a = [0, 1, 2].map(i => Math.max(0, Math.min(86400, Math.round(+o[k][i]) || 0))); a[2] = Math.min(a[1], a[2]); if(a[0] || a[1]) out[k] = a;
  });
  return out;
}
function dayMerge(o){ const a = dayClean(o); Object.keys(a).forEach(k => { const b = dayLog[k]; dayLog[k] = b ? a[k].map((v, i) => Math.max(v, b[i])) : a[k]; }); }
function dayStore(){
  dayMerge(lsJson('hz5days', {})); dayLog = dayClean(dayLog);           // вторая вкладка могла записать своё
  if(Object.keys(dayLog).length){ lsSet('hz5days', JSON.stringify(dayLog)); extraFields.days = dayLog; } else dayWipe();
}
function dayWipe(){ dayLog = {}; lsDel('hz5days'); delete extraFields.days; }
const dayRow = () => { const k = dayKey(); return dayLog[k] || (dayLog[k] = [0, 0, 0]); };
let dayTicks = 0;
function daySecond(){ const r = dayRow(); r[0] = Math.max(r[0] + 1, actSec()); if(++dayTicks % 10 === 0) dayStore(); }
function dayAnswer(ok){ const r = dayRow(); r[1]++; if(ok) r[2]++; dayStore(); }
addEventListener('pagehide', dayStore);
dayMerge(extraFields.days); dayStore();
// время, набранное сегодня до появления дневника, известно из st.act
if(actSec() > 0){ dayRow()[0] = Math.max(dayRow()[0], actSec()); dayStore(); }
