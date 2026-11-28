// ===== v16: «Занятие» ведёт по курсу, а не крутит одно и то же повторение =====
// Раньше: любая «просроченная» слово (а после ответа «не знаю»/«трудно» слово снова становится просроченным через минуты) → «Занятие» запускало повторение
// тех же 10 слов, даже если ни одно не просрочено (в список попадали и непросроченные). До новых уроков дело не доходило.
// Теперь: повторение запускается, только если просрочено ≥5 слов И с прошлого повторения прошло ≥20 минут. Иначе — следующий раздел курса.
// В повторение берутся только просроченные слова. Время последнего повторения хранится на устройстве (hz5rv), в облако не уходит.
const RV16 = 'hz5rv', RV16_GAP = 20 * 60e3, RV16_MIN = 5;
const rvLast16 = () => { try{ return +localStorage.getItem(RV16) || 0; }catch(e){ return 0; } };
const rvStamp16 = () => { try{ localStorage.setItem(RV16, String(Date.now())); }catch(e){} };
const dueWords16 = () => WORD_DECK.filter(w => isPlain(w) && st.prog[w.id] && st.prog[w.id].d <= Date.now());
function goNow(){
  const due = dueAll17();   // аудит 5.2: слова и вопросы грамматики
  if(due >= RV16_MIN && Date.now() - rvLast16() >= RV16_GAP) return startSession(0, 'rev');
  const nx = nextNode();
  if(nx) return startSession(nx.L, nx.n);
  startSession(0, 'rev');                                       // курс пройден целиком — остаётся повторение
}
/* аудит арх. 5.2 «Повторение сегодня»: к просроченным словам (до 10) добавляются просроченные вопросы грамматики и фонетики (до 5; раньше они попадали только в «Разминку»
   следующего урока). Просрочен вопрос, если его срок st.prog[id].d наступил и по нему была ошибка (st.err), как у gramDue66. */
const GR_REV17 = 5;
const dueGram17 = () => gramDue66(NL + 1, 99);
const dueAll17 = () => dueWords16().length + dueGram17().length;
function reviewSession(){
  const maxL = Math.max(1, ...Object.keys(st.pt || {}).map(k => +k.split(':')[0]));
  const items = dueWords16().sort((a, b) => st.prog[a.id].d - st.prog[b.id].d).slice(0, 10);
  const gram = dueGram17().slice(0, GR_REV17).map(e => sguTask(e)).filter(Boolean);
  if(!items.length && !gram.length) return reviewSession16.apply(this, arguments);   // кнопка «Повторить» вручную, когда ничего не просрочено — как раньше
  const words = items.length ? (() => { const pool = poolUpTo(Math.max(maxL, ...items.map(w => w.L))); return items.map((w, i) => mcWord(maxL, w, ['ru', 'listen', 'hz'][i % 3], pool)).filter(Boolean); })() : [];
  return words.concat(gram);
}
function startSession17(L, node){ if(node === 'rev') rvStamp16(); return startSession16.apply(this, arguments); }

