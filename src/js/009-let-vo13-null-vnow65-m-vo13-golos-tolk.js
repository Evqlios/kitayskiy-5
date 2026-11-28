let VO13 = null, VNOW65 = 'm';   // VO13 — голос только для этой реплики (роль), VNOW65 — голос последнего запроса (нужен голосу системы)
const binP = {}, blobU = {};
let playSeq = 0, spOverride = null;
/* Адрес звуковых пакетов. Пусто — пакеты лежат рядом со страницей (как раньше). Чтобы вынести аудио в отдельный репозиторий (GitHub Pages) —
   прописать его адрес с «/» на конце, например 'https://evqlios.github.io/kitayskiy-audio/'; в CSP (connect-src) этот хост уже разрешён,
   сервис-воркер берёт пакеты с него так же, как с этого сайта. Тесты подставляют адрес через window.__AUDIO_BASE. */
const AUDIO_BASE = typeof window.__AUDIO_BASE === 'string' ? window.__AUDIO_BASE : (location.hostname === 'evqlios.github.io' ? 'https://evqlios.github.io/kitayskiy-audio/' : '');   // на боевом сайте — отдельный репозиторий аудио; локально, в тестах и в откатных копиях — рядом со страницей
const packUrl = sp => AUDIO_BASE + 'pack2_' + sp + '.mp3';
function loadBin(sp){
  if(!binP[sp]) binP[sp] = fetch(packUrl(sp)).then(r => { if(!r.ok) throw new Error('нет файла'); return r.arrayBuffer(); }).catch(e => { delete binP[sp]; throw e; });
  return binP[sp];
}
const curSpeed = () => st.speed || 'm';
function audioUrls(id, sp0, vo){
  const sp = sp0 || curSpeed(), v = vo || VO13 || voiceNow65(); VNOW65 = v;
  // site66: у каждого голоса полный набор записей на три скорости (префикс по VK66); нужной скорости нет — обычная
  const c = VK66[voiceId66(v)], ks = [c + sp, c + 'n'];
  const seen = {}; return ks.map(k => [k, id]).filter(x => !seen[x[0]] && (seen[x[0]] = 1));
}
// пробует записи по очереди, потом голос браузера
// id: имя записи, text: чем озвучить, если записи нет
function playAudio0(id, text, sp){ chainTok++; stopAll(); spOverride = sp || null; tryPlay(audioUrls(id, sp), 0, text); }
function playItem(it){
  if(it.tokens) return playAudio(it.id, it.hz);                  // предложение
  if(isChar(it)){
    if(it.own) return playAudio(it.id, it.hz);                   // знак: своя запись, звучит только он
    const w = wById[it.rep]; return playAudio(w.id, w.tts || w.hz); // нейтральный/многозначный: слышно в слове
  }
  playAudio(it.id, it.tts || it.hz);                             // слово
}

