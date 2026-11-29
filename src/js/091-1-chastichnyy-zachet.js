/* ---------- 1. частичный зачёт ---------- */
// st.pp = { "урок:раздел": процент 1..99 } — лучший частичный результат. Отдельно от st.pt: по ключам st.pt код ищет
// «самый дальний пройденный урок» (повторение), и частичные записи сдвигали бы его.
// Доля раздела: 1, если пройден до конца; иначе процент / 100.
const nodeFrac17 = (L, n) => nodeStars(L, n) ? 1 : ((st.pp && st.pp[nodeKey(L, n)]) || 0) / 100;
// Число для экрана: одна цифра после запятой, по-русски («5,4»; целое без «,0»). Округляем ВНИЗ: 4,95 → «4,9», иначе
// недопройденный урок выглядел бы как «5 из 5». 1e-9 — чтобы 0,3 + 0,6 (= 0,8999…) не потеряло десятую из-за двоичных дробей.
const fmt17 = x => String(Math.floor(x * 10 + 1e-9) / 10).replace('.', ',');
// Сумма долей разделов урока
const partsFrac17 = L => lessonParts(L).reduce((a, [n]) => a + nodeFrac17(L, n), 0);
// Подпись на разделе в Пути: «начат · 50%» (только пока раздел не пройден до конца)
const partBadge17 = (L, n, stars) => {
  const p = !stars && st.pp && st.pp[nodeKey(L, n)];
  return p ? '<span class="part17" aria-label="Начат, выполнено ' + p + '%">начат · ' + p + '%</span>' : '';
};

// Доля = «сколько проверочных заданий раздела выполнено ВЕРНО с первого раза» ((SS.first − SS.shows) из (SS.total − SS.shows)). Неверный ответ долю не двигает, повтор
// ошибки (задание возвращается в конец очереди) тоже: так нельзя набрать зачёт, нажимая что попало.
// Итоговый тест — экзамен (зачёт ≥80% с первого раза), повторение уже сохраняет ответы в памяти слов: им доли не нужны.
function commitPartial17(){
  const S = SS;
  if(!S || !/^(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu)$/.test(S.node) || !(S.L >= 1) || !S.total || !S.answered) return;   // только разделы урока (не повторение, не итоговый тест, не прочие сессии)
  if(nodeStars(S.L, S.node)) return;                                   // раздел уже пройден — доля не нужна
  // Карточки «Запомнил» (SS.shows, раздел «Слова») верными ответами не считаются — иначе, пролистав их и тыкая наугад в проверках,
  // получишь ≈55%. Так же считает итог раздела (endSession). Если в разделе одни карточки — доля = сколько просмотрено.
  const sh = S.shows || 0, nt = S.total - sh;
  const p = Math.min(99, Math.floor(100 * (nt > 0 ? (S.first - sh) / nt : S.first / S.total)));   // 100% бывает только у пройденного (звёзды)
  st.pp = st.pp || {};
  const k = nodeKey(S.L, S.node);
  if(p > (st.pp[k] || 0)){ st.pp[k] = p; save(); }                     // только растёт: повторная попытка не снижает
}
// Когда сохраняем: после ответа, при показе следующего задания, при ЛЮБОМ выходе (stopAll вызывает и ✕, и вкладки,
// и route) и при уходе со страницы / сворачивании (на телефоне это и есть «закрыл браузер») — с немедленной записью на диск.
function renderTask18(){ commitPartial17(); return renderTask17.apply(this, arguments); }
// Остановка звука и записи прогресса раздела (три прежних слоя stopAll11 → stopAll17 → stopAll сведены в один)
function stopAll(){ commitPartial17(); hlStop11(); playSeq++; try{ if(curAudio){ curAudio.pause(); curAudio = null; } }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }
addEventListener('pagehide', () => { commitPartial17(); flushSave(); });
document.addEventListener('visibilitychange', () => { if(document.hidden){ commitPartial17(); flushSave(); } });

