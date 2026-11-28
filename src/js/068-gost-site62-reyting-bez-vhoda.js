/* ===== гость (site62): рейтинг без входа =====
   Гостю выдаётся анонимная учётная запись Firebase через REST (в подключённой библиотеке анонимного входа нет). Данные рейтинга считаются из
   локального состояния st, поэтому после входа через Google результат переносится сам: строка гостя удаляется, строка аккаунта пишется заново.
   Токен гостя лежит в localStorage (hz5guest). Нужно, чтобы в консоли Firebase был включён вход «Anonymous». */
const GUEST_KEY = 'hz5guest', FB_KEY = 'AIzaSyCdzaep0UYPiGLEZAkkOIKiCcj_81IEVOA';
let GUEST = (() => { try{ return JSON.parse(localStorage.getItem(GUEST_KEY) || 'null'); }catch(e){ return null; } })();
const guestSave = g => { GUEST = g; try{ if(g) localStorage.setItem(GUEST_KEY, JSON.stringify(g)); else localStorage.removeItem(GUEST_KEY); }catch(e){} };
async function guestToken(){
  if(!GUEST) throw new Error('noguest');
  if(GUEST.exp > Date.now() + 60000) return GUEST.it;
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB_KEY, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(GUEST.rt) });
  if(!r.ok) throw new Error('guest' + r.status);
  const j = await r.json(); guestSave({ uid: j.user_id, rt: j.refresh_token, it: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 });
  return GUEST.it;
}
async function guestCreate(){
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  if(!r.ok) throw new Error('guest' + r.status);
  const j = await r.json(); guestSave({ uid: j.localId, rt: j.refreshToken, it: j.idToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 });
  return GUEST;
}
const guestUser13 = () => GUEST ? { uid: GUEST.uid, displayName: '', guest: true, getIdToken: guestToken } : null;
const rUser = () => (window.hzGetUser && window.hzGetUser()) || guestUser13();
// человек вошёл через Google: строку гостя удаляем (токен гостя ещё действует), гостя забываем; строку аккаунта рейтинг запишет сам из локальных данных
window.hzGuestMerge13 = async () => {
  if(!GUEST) return;
  try{ const tok = await guestToken(); await fetch(FS_HOST + FS_ROOT + '/leaders/' + GUEST.uid, { method: 'DELETE', headers: { Authorization: 'Bearer ' + tok } }); }catch(e){}
  guestSave(null); PUB = null;
};
async function fsReq(method, path, body){
  const u = rUser(); if(!u) throw new Error('nouser');
  const tok = await u.getIdToken();
  const r = await fetch(fsBase() + path, { method, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if(!r.ok) throw new Error('http' + r.status);
  return r.status === 204 ? {} : r.json();
}
const intF = n => ({ integerValue: String(Math.max(0, Math.round(n))) });
/* site62: защита рейтинга по времени. В строке есть поле b — серверное время ПЕРВОЙ записи недели (ставит сервер, клиент его не меняет).
   Правила Firestore требуют: s ≤ 21600 с (6 ч «в подарок») + секунды, прошедшие на сервере с b, + 120 с запаса на сеть.
   Значит, за неделю нельзя показать больше «6 ч + реальное время с первой записи». Это потолок, а не доказательство честности.
   Чтобы честный человек не получил отказ, клиент сам не шлёт больше разрешённого: PUB = последнее отправленное s и местное время отправки,
   потолок = PUB.s + прошедшие секунды (по местным часам, поэтому сдвиг часов телефона не мешает). Лишнее «догонит» позже. */
const S_FIRST = 21600;
let PUB = null, PUBP = null;
const FS_FIELDS = ['n', 'g', 'w', 's', 'k', 'm', 'l', 'p', 't'];   // поля, которые меняем при обычной записи (b не трогаем)
// определяем режим: 'create' (строки нет или другая неделя: пишем целиком, сервер ставит новое b) или 'update' (та же неделя: b остаётся)
async function pubState(u){
  const w = weekKey();
  if(PUB && PUB.w === w && PUB.uid === u.uid) return PUB;
  let mode = 'create', s0 = 0;
  try{
    const d = await fsReq('GET', '/' + u.uid), f = d.fields || {};
    if(f.w && f.w.stringValue === w && f.b && f.s){ mode = 'update'; s0 = +f.s.integerValue || 0; }
  }catch(e){ if(!/http404/.test(String(e))) throw e; }   // 404 = строки нет; сеть или 403 — не публикуем, чтобы не затереть чужой результат
  return (PUB = { w, uid: u.uid, mode, s: s0, t: Date.now() });
}
async function publishMe(){
  if(PUBP) return PUBP;                                   // уже идёт отправка (интервал и экран рейтинга не гонятся друг с другом)
  return (PUBP = (async () => {
    const u = rUser(); if(!u || !st.rate || !st.nick) return false;
    try{
      const ps = await pubState(u), want = Math.min(wkSec(), 360000);
      const cap = ps.mode === 'create' ? S_FIRST : ps.s + Math.floor((Date.now() - ps.t) / 1000);
      const s = Math.max(0, Math.min(want, cap)), doc = myDoc(s);
      const w = { update: { name: FS_ROOT + '/leaders/' + u.uid, fields: doc.fields } };
      if(ps.mode === 'create') w.updateTransforms = [{ fieldPath: 'b', setToServerValue: 'REQUEST_TIME' }];   // commit, а не PATCH: нужно серверное время
      else w.updateMask = { fieldPaths: FS_FIELDS };                                                              // b не в маске → остаётся прежним
      const tok = await u.getIdToken();
      const r = await fetch(FS_HOST + FS_ROOT + ':commit', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [w] }) });
      if(!r.ok) throw new Error('http' + r.status);
      if(ps.mode === 'create') BOARDC = null;                // новая строка: в списке её ещё нет
      PUB = { w: weekKey(), uid: u.uid, mode: 'update', s, t: Date.now() };
      return true;
    }catch(e){ PUB = null; return false; }                // при отказе в следующий раз заново узнаем состояние строки
  })().finally(() => { PUBP = null; }));
}
const cleanNick = v => String(v || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const wkLabel = () => { const [, m, d] = weekKey().split('-'); return d + '.' + m; };
function wireRating(){
  const r = $('#rref'); if(r) r.onclick = () => { BOARDC = null; renderRating(); };
  const o = $('#rout'); if(o) o.onclick = async () => { const u = rUser(); if(!u) return; let del = true; try{ await fsReq('DELETE', '/' + u.uid); }catch(e){ del = /http404/.test(String(e)); } st.rate = false; BOARDC = null; PUB = null; save(); renderRating(); toast(del ? 'Ты вышел из рейтинга, твоя запись удалена' : 'Ты вышел из рейтинга, но запись удалить не удалось (нет связи или кода). Она исчезнет сама, когда владелец сменит код'); };
}
// карточка рейтинга — в «Статистике», сразу под заголовком
function route10(){
  route9.apply(this, arguments);
  if(st.tab === 'stats'){ const h = view.querySelector('h1.ptitle'); if(h && !document.getElementById('rating')){ h.insertAdjacentHTML('afterend', '<div class="card" id="rating" style="text-align:left;margin:16px 0"></div>'); renderRating(); } }
}
// пока рейтинг включён, раз в минуту обновляем свою запись
setInterval(() => { if(!document.hidden && st.rate) publishMe(); }, 60000);

