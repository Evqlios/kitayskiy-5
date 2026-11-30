/* ---------- 3. «Занятие»: что делать сейчас ---------- */
function nodeAv28(L, n){ return n === 'sgu' ? lessonSgu(L).length > 0 : n === 'gram' ? lessonGram(L).length > 0 : n === 'phon' ? lessonPhon(L).length > 0 : true; }
// Подпись упражнения: если слова урока разбиты на порции, первая называется «Слова, часть 1»
function nodeLabel29(L, n, nm){ return (n === 'intro' && nodeAv7(L, 'intro2')) ? 'Слова, часть 1' : nm; }
function nextNode(){
  const sl = (typeof FEAT30 !== 'undefined' && FEAT30 && st.sl > 1) ? Math.min(NL, st.sl) : 1;   // стартовый урок после стартового теста — пока только на next.html
  const find = from => { for(let L = from; L <= NL; L++) for(const [n, , nm] of NODES){ if(!nodeAv7(L, n)) continue; if(!nodeStars(L, n)) return { L, n, nm: nodeLabel29(L, n, nm) }; } return null; };
  return find(sl) || (sl > 1 ? find(1) : null);   // все уроки с рекомендованного пройдены — возвращаемся к пропущенным
}
const dueCount = () => WORD_DECK.filter(w => st.prog[w.id] && st.prog[w.id].d <= Date.now()).length;
// Сначала повторяем то, что пора (интервальное повторение работает только при вовремя сделанных повторах), иначе идём дальше по курсу.
const plural7 = (n, a, b, c) => { const m = n % 100, d = n % 10; return (m > 10 && m < 20) ? c : d === 1 ? a : (d >= 2 && d <= 4) ? b : c; };
const days7 = n => n + ' ' + plural7(n, 'день', 'дня', 'дней');

