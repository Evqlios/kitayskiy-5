/* Общий рейтинг (по желанию), сообщения об ошибках в материалах и обезличенная статистика заданий.
   Рейтинг доступен и без аккаунта Google: тогда Firebase выдаёт анонимную запись (токен в hz5guest). Правила записи — firestore.rules. */
const FS_HOST = 'https://firestore.googleapis.com/v1/', FS_ROOT = 'projects/kitayskiy-5/databases/(default)/documents';
let guest = lsJson('hz5guest', null);
const saveGuest = g => { guest = g; if(g) lsSet('hz5guest', JSON.stringify(g)); else lsDel('hz5guest'); };
async function guestToken(){
  if(guest.exp > Date.now() + 60000) return guest.it;
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB_CONF.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(guest.rt) });
  if(!r.ok) throw new Error('guest' + r.status);
  const j = await r.json(); saveGuest({ uid: j.user_id, rt: j.refresh_token, it: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }); return guest.it;
}
async function guestCreate(){
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB_CONF.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  if(!r.ok) throw new Error('guest' + r.status);
  const j = await r.json(); saveGuest({ uid: j.localId, rt: j.refreshToken, it: j.idToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 });
}
const rUser = () => cloud.user || (guest ? { uid: guest.uid, getIdToken: guestToken } : null);
// вошли через Google: строка гостя удаляется, строку аккаунта рейтинг запишет сам
async function guestMerge(){ if(!guest) return; try{ const t = await guestToken(); await fetch(FS_HOST + FS_ROOT + '/leaders/' + guest.uid, { method: 'DELETE', headers: { Authorization: 'Bearer ' + t } }); }catch(e){} saveGuest(null); pub = null; board = null; }
async function fsReq(method, path, body){
  const u = rUser(); if(!u) throw new Error('nouser');
  const r = await fetch(FS_HOST + FS_ROOT + path, { method, headers: { Authorization: 'Bearer ' + await u.getIdToken(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if(!r.ok){ const e = new Error('http' + r.status); e.status = r.status; throw e; }
  const t = await r.text(); return t ? JSON.parse(t) : {};
}
const intF = n => ({ integerValue: String(Math.max(0, Math.round(n))) });
/* Потолок времени: за неделю нельзя показать больше 6 часов плюс реально прошедшее время с первой записи. Клиент сам не шлёт больше. */
let pub = null, pubP = null;
async function pubState(u){
  const w = weekKey(); if(pub && pub.w === w && pub.uid === u.uid) return pub;
  let mode = 'create', s = 0;
  try{ const f = (await fsReq('GET', '/leaders/' + u.uid)).fields || {}; if(f.w && f.w.stringValue === w && f.b && f.s){ mode = 'update'; s = +f.s.integerValue || 0; } }catch(e){ if(e.status !== 404) throw e; }
  return pub = { w, uid: u.uid, mode, s, t: Date.now() };
}
function publishMe(){
  return pubP = pubP || (async () => {
    const u = rUser(); if(!u || !st.rate || !st.nick) return false;
    try{
      const ps = await pubState(u), s = Math.max(0, Math.min(wkSec(), 360000, ps.mode === 'create' ? 21600 : ps.s + Math.floor((Date.now() - ps.t) / 1000)));
      const fields = { n: { stringValue: st.nick }, w: { stringValue: weekKey() }, s: intF(s), k: intF(Math.min(streakNow(), 1000)), m: intF(Math.min(knownCount(), WCAP)), l: intF(Math.min(15, lessonsFull())), p: intF(Math.min(5, topicsDone())), t: intF(Date.now()) };
      const w = { update: { name: FS_ROOT + '/leaders/' + u.uid, fields } };
      if(ps.mode === 'create') w.updateTransforms = [{ fieldPath: 'b', setToServerValue: 'REQUEST_TIME' }]; else w.updateMask = { fieldPaths: ['n', 'g', 'w', 's', 'k', 'm', 'l', 'p', 't'] };
      await fsReq('POST', ':commit', { writes: [w] }); if(ps.mode === 'create') board = null;
      pub = { w: weekKey(), uid: u.uid, mode: 'update', s, t: Date.now() }; return true;
    }catch(e){ pub = null; return false; }
  })().finally(() => { pubP = null; });
}
let board = null;                                // копия списка на 2 минуты
async function loadBoard(){
  const u = rUser(), k = (u ? u.uid : '') + weekKey(); if(board && board.k === k && Date.now() - board.t < 120000) return board.rows;
  const docs = []; let tok = '';
  for(let p = 0; p < 10; p++){ const j = await fsReq('GET', '/leaders?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); docs.push(...(j.documents || [])); tok = j.nextPageToken || ''; if(!tok) break; }
  const rows = docs.map(d => { const f = d.fields || {}, g = x => f[x] && (f[x].integerValue !== undefined ? +f[x].integerValue : f[x].stringValue), l = Math.min(15, +g('l') || 0), p = Math.min(5, +g('p') || 0); return { id: d.name.split('/').pop(), n: String(g('n') || '?').slice(0, 20), s: g('w') === weekKey() ? +g('s') || 0 : 0, m: +g('m') || 0, l, p, r: Math.round((l / 15 + p / 5) * 50) }; });
  board = { k, t: Date.now(), rows }; return rows;
}
const cleanNick = v => String(v || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
async function joinBoard(nick){ st.nick = nick; if(!rUser()) await guestCreate(); st.rate = true; save(); board = null; return publishMe(); }
async function leaveBoard(){ let gone = true; try{ await fsReq('DELETE', '/leaders/' + rUser().uid); }catch(e){ gone = e.status === 404; } st.rate = false; pub = board = null; save(); return gone; }
setInterval(() => { if(!document.hidden && st.rate) publishMe(); }, 60000);

/* «Нашли ошибку»: без входа или без связи запись не уходит, тогда предлагаем скопировать текст. */
const REPORT = [['tr', 'Перевод'], ['py', 'Пиньинь или тон'], ['au', 'Озвучка'], ['hz', 'Иероглиф'], ['alt', 'Мой ответ тоже верен'], ['ot', 'Другое']];
const sendReport = (id, type, text) => putDoc('reports', id + '_' + type, { i: String(id).slice(0, 40), t: type, c: String(text || '').slice(0, 200), d: Date.now(), n: String((cloud.user && cloud.user.displayName || '').split(' ')[0]).slice(0, 40) });
const errDoc = (msg, where) => ({ m: String(msg).slice(0, 300), w: String(where || '').slice(0, 120), b: FILES.ver.slice(0, 40), p: 'app', n: 1, d: Date.now() });

/* Статистика заданий: сколько раз ответили и сколько верно с первого раза. Без имени и номера человека; отправка — только если уже есть вход. */
let tstat = lsJson('hz5ts', {}), tBusy = false; const tBad = {};
if(!tstat || typeof tstat !== 'object' || Array.isArray(tstat)) tstat = {};
const tOk = e => Array.isArray(e) && Number.isInteger(e[0]) && Number.isInteger(e[1]) && e[0] > 0 && e[1] >= 0 && e[1] <= e[0], tSave = () => lsSet('hz5ts', JSON.stringify(tstat));
function statCount(id, ok){ const e = tOk(tstat[id]) ? tstat[id] : (tstat[id] = [0, 0]); e[0]++; if(ok) e[1]++; tSave(); if(Object.values(tstat).reduce((n, x) => n + x[0], 0) >= 20) statFlush(); }
async function statCommit(ids){
  const sent = {}, writes = ids.map(id => { const A = tstat[id][0], a = Math.min(A, 50), c = Math.min(a, Math.round(tstat[id][1] * a / A)); sent[id] = [a, c]; return { update: { name: FS_ROOT + '/taskstats/' + id, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'a', increment: intF(a) }, { fieldPath: 'c', increment: intF(c) }] }; });
  await fsReq('POST', ':commit', { writes });
  ids.forEach(id => { tstat[id][0] -= sent[id][0]; tstat[id][1] -= sent[id][1]; if(tstat[id][0] <= 0) delete tstat[id]; }); tSave();
}
async function statFlush(){
  if(tBusy || !rUser()) return; Object.keys(tstat).forEach(k => { if(!isErrId(k) || !tOk(tstat[k])) delete tstat[k]; });
  const ids = Object.keys(tstat).filter(k => (tBad[k] || 0) < 3).slice(0, 20); if(!ids.length) return;
  tBusy = true;
  try{ await statCommit(ids); }
  catch(e){ if(ids.length > 1 && (e.status === 400 || e.status === 403)){ for(const id of ids) try{ await statCommit([id]); }catch(x){ tBad[id] = (tBad[id] || 0) + 1; if(x.status === 400) delete tstat[id]; } tSave(); } else ids.forEach(k => { tBad[k] = (tBad[k] || 0) + 1; }); }
  finally{ tBusy = false; }
}
setInterval(() => { if(!document.hidden) statFlush(); }, 60000);
