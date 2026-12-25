/* Вход через Google и копия прогресса в Firestore (users/{uid}). Правила слияния — в 12-merge.js, порядок действий тот же, что у старой страницы (src/js/101).
   Модуль Firebase (213 КБ) загружается, только если человек уже входил или нажал «Войти». Без входа всё работает на устройстве. */
const FB_CONF = { apiKey: 'AIzaSyCdzaep0UYPiGLEZAkkOIKiCcj_81IEVOA', authDomain: 'kitayskiy-5.firebaseapp.com', projectId: 'kitayskiy-5', appId: '1:960274486088:web:2432aec236d3455cf8997d' };   // открытый ключ веб-приложения, доступ ограничивают правила Firestore
const PUSH_GAP = window.__PUSH_GAP != null ? window.__PUSH_GAP : 30000;
const cloud = { user: null, state: 'off', synced: false, at: 0 };   // state: off | loading | sync | ok | offline | error
const cloudSubs = new Set();
const setCloud = s => { cloud.state = s; cloudSubs.forEach(f => f()); };
let FB = null, fbAuth = null, fbDb = null, sdkP = null;
let pushT = null, pushBusy = false, lastPush = 0, unsent = false, dirtyC = false, pullUid = null, pullTok = 0, fails = 0, retryT = null, retryN = 0, lastPull = Date.now();
let owner = lsGet('hz5uid');                      // чей прогресс лежит на этом устройстве
function loadScript(src){ return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('script')); document.head.appendChild(s); }); }
function bootCloud(){
  return sdkP = sdkP || (window.FB ? Promise.resolve() : loadScript(FILES.firebase)).then(() => {
    FB = window.FB; const app = FB.initializeApp(FB_CONF); fbAuth = FB.getAuth(app); fbDb = FB.getFirestore(app);
    FB.onAuthStateChanged(fbAuth, u => { cloud.user = u; cloud.synced = false; clearTimeout(pushT); lsSet('hz5in', u ? '1' : '0'); if(u){ pullMerge(); guestMerge(); } else setCloud('off'); });
    if(FB.getRedirectResult) FB.getRedirectResult(fbAuth).catch(() => {});
  }).catch(e => { sdkP = null; throw e; });
}
const userRef = () => FB.doc(fbDb, 'users', cloud.user.uid);
async function push(){
  if(!cloud.user || !cloud.synced) return;         // пока слияние не прошло, в облако не пишем: иначе местное состояние затрёт облачное
  if(pushBusy){ dirtyC = true; return; }
  pushBusy = true; dirtyC = false; unsent = false; lastPush = Date.now();
  try{ await FB.setDoc(userRef(), { ts: Date.now(), data: JSON.stringify(Object.assign({}, extraFields, st)) }); fails = 0; cloud.at = Date.now(); if(cloud.user) setCloud('ok'); }
  catch(e){ fails++; dirtyC = true; unsent = true; setCloud('offline'); }
  pushBusy = false;
  if(dirtyC){ clearTimeout(pushT); pushT = setTimeout(push, Math.min(60000, 2000 * 2 ** fails)); }
}
// на устройстве сменился аккаунт: прогресс прежнего человека не вливаем в чужое облако, копию кладём в hz5bak
function wipeLocal(uid){
  if(Object.keys(st.prog).length) lsSet('hz5bak', JSON.stringify({ uid, t: Date.now(), st }));
  Object.keys(st).forEach(k => { if(!LOCAL_ONLY.has(k)) delete st[k]; });
  extraFields = {}; favSet({}); dayWipe(); st.prog = {}; st._ts = 0; lsDel('hz5rs'); lsDel(RS_KEY);
}
const stSig = () => JSON.stringify(st, (k, v) => k === '_ts' || k === 'act' || k === 'wk' ? undefined : v);   // секунды занятия идут всегда, перерисовывать из-за них нечего
const quietRefresh = () => { if(!S && !document.body.hasAttribute('data-bare')) refresh(); };   // занятия, карточки и письмо не перерисовываем: пропал бы начатый ответ
async function pullMerge(){
  if(!cloud.user || pullUid === cloud.user.uid) return;
  const u = cloud.user, tok = ++pullTok; pullUid = u.uid; const stale = () => tok !== pullTok || !cloud.user || cloud.user.uid !== u.uid;
  setCloud('sync');
  try{
    let changed = false;
    // смена аккаунта: новый владелец и пустой прогресс записываются вместе, до запроса в облако. Иначе после перезагрузки чужой прогресс ушёл бы новому владельцу
    if(owner && owner !== u.uid){ if(S || document.body.hasAttribute('data-bare')){ S = null; go('#/'); } wipeLocal(owner); owner = u.uid; lsSet('hz5uid', owner); flushSave(); changed = true; }
    owner = u.uid; lsSet('hz5uid', u.uid);
    const before = stSig(), reset0 = st.reset || 0;
    const snap = await Promise.race([FB.getDoc(userRef()), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]);
    if(stale()) return;
    if(snap.exists()){
      const raw = JSON.parse(snap.data().data || '{}'), remote = cleanState(raw), merged = mergeState(st, remote);   // облако проходит тот же фильтр, что и память браузера
      Object.keys(raw).forEach(k => { if(!KNOWN.has(k) && !(k in extraFields)) extraFields[k] = raw[k]; }); favMerge(raw.fav); dayMerge(raw.days); dayStore();
      Object.keys(st).forEach(k => { if(!(k in merged)) delete st[k]; }); Object.assign(st, merged); st._ts = Math.max(st._ts || 0, remote._ts || 0);
      if((st.reset || 0) > reset0){ lsDel('hz5rs'); lsDel(RS_KEY); }
      saveLocal(); if(stSig() !== before) changed = true;
    }
    cloud.synced = true; retryN = 0; if(changed) quietRefresh();
    await push();
  }catch(e){ if(!stale()){ setCloud(navigator.onLine === false ? 'offline' : 'error'); clearTimeout(retryT); retryT = setTimeout(() => { if(cloud.user && !cloud.synced) pullMerge(); }, Math.min(60000, 3000 * 2 ** retryN++)); } }
  finally{ if(tok === pullTok) pullUid = null; }
  if(cloud.user && cloud.user.uid !== u.uid) pullMerge();
}
onSave = () => { if(cloud.user){ unsent = true; clearTimeout(pushT); pushT = setTimeout(push, Math.max(2000, PUSH_GAP - (Date.now() - lastPush))); } };
adopted = () => { if(document.hidden) quietRefresh(); };   // пока видна другая вкладка, эта молча обновляет числа
const wasIn = () => lsGet('hz5in') === '1' || (lsGet('hz5in') === null && !!lsGet('hz5uid'));
addEventListener('online', () => { if(!FB && wasIn()) bootCloud().catch(() => setCloud('offline')); else if(cloud.user && !cloud.synced) pullMerge(); else if(cloud.user && dirtyC) push(); });
document.addEventListener('visibilitychange', () => {
  if(document.hidden){ if(cloud.user && unsent){ clearTimeout(pushT); push(); } statFlush(); return; }
  if(!cloud.user) return;
  if(!cloud.synced) pullMerge(); else if(!unsent && !S && Date.now() - lastPull > 60000){ lastPull = Date.now(); cloud.synced = false; pullUid = null; pullMerge(); }   // вернулись через минуту: подтягиваем прогресс с другого устройства
});
async function signIn(){
  const was = cloud.state; setCloud('loading');
  try{ await bootCloud(); }catch(e){ setCloud('off'); return toast('Вход не загрузился. Проверь связь и попробуй ещё раз.'); }
  try{ await FB.signInWithPopup(fbAuth, new FB.GoogleAuthProvider()); }
  catch(e){
    const c = e && e.code; setCloud(cloud.user ? was : 'off');
    if(c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment'){ try{ await FB.signInWithRedirect(fbAuth, new FB.GoogleAuthProvider()); }catch(x){ toast('Не удалось войти: ' + (x.code || 'ошибка')); } }
    else if(c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') toast(c === 'auth/network-request-failed' ? 'Нет связи с Google. Попробуй ещё раз.' : 'Не удалось войти: ' + (c || 'ошибка'));
  }
}
async function signOutNow(){
  clearTimeout(pushT); const t0 = Date.now();
  for(let i = 0; i < 3 && cloud.user && cloud.synced && Date.now() - t0 < 5000; i++){ await push(); while(pushBusy && Date.now() - t0 < 5000) await pause(100); if(!dirtyC) break; }
  cloud.synced = false; await FB.signOut(fbAuth);
}
const putDoc = async (col, key, obj) => { if(!cloud.user || !FB) return false; try{ await FB.setDoc(FB.doc(fbDb, col, cloud.user.uid + '_' + key), obj); return true; }catch(e){ return false; } };
// отчёт об ошибке браузера уходит, только если человек разрешил это в настройках (st.er)
let errSent = 0;
function sendError(msg, where){ if(!st.er || !cloud.user || errSent >= 5) return; errSent++; let h = 5381; for(const c of String(msg)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; putDoc('errors', h.toString(36), errDoc(msg, where)); }
if(wasIn()) addEventListener('load', () => later(() => bootCloud().catch(() => setCloud('offline'))));
