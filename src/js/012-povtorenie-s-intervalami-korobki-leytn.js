/* ===== повторение с интервалами (коробки Лейтнера) ===== */
const INTERVALS = [0, 3*60e3, 30*60e3, 6*3600e3, 24*3600e3, 3*24*3600e3, 7*24*3600e3];
let lastId = null;
function pickNext(items){
  const now = Date.now();
  const seen = items.filter(i => st.prog[i.id]);
  const unseen = items.filter(i => !st.prog[i.id]);
  let due = seen.filter(i => st.prog[i.id].d <= now && i.id !== lastId);
  let pool;
  if(due.length >= 5 || !unseen.length) pool = due;
  else pool = due.concat([unseen[0]]);            // новые вводим по одному, в порядке учебника
  if(!pool.length){
    const w = seen.filter(i => i.id !== lastId).sort((a, b) => st.prog[a.id].d - st.prog[b.id].d);
    return w[0] || items[rnd(items.length)];
  }
  // чем ниже коробка, тем выше шанс
  const ws = pool.map(i => st.prog[i.id] ? 6 - st.prog[i.id].b : 3);
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for(let k = 0; k < pool.length; k++){ r -= ws[k]; if(r <= 0) return pool[k]; }
  return pool[0];
}

