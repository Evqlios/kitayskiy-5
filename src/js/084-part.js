/* =====================================================================
   site62: новый «Путь». Прогресс, звёзды, порядок выдачи и рейтинг не меняются: меняется то, как уроки показаны.
   1) Названия уроков и страницы — по оглавлению и урокам учебника (Сизова А.А. и др., «Китайский язык. 5 класс. Учебник», 2019).
   2) «Цель урока» — что ученик сможет сказать после урока; сформулирована по разбору предложений и комментариям урока в книге.
   3) Внутри урока четыре этапа: «Слова» → «Звучание» → «Правило и фразы» → «Проверка». Порядок разделов в курсе:
      фонетика теперь стоит перед грамматикой (звучание — до правила); «Занятие» и кнопка «Продолжить» идут в этом же порядке.
   4) К этапу «Правило и фразы» добавлены ссылки на статьи «Теории» этого урока.
   5) Следующий рекомендованный шаг урока подсвечен меткой «Дальше». Жёстких замков нет: можно открыть любой раздел.
   ===================================================================== */
const LESSON13 = {
  1: { ru: 'Привет!', zh: '你好！', goal: 'Поздороваться с учителем и классом: 你好, 老师好, 同学们好.', pg: 'с. 2–4' },
  2: { ru: 'Меня зовут Ван Цзямин', zh: '我是王家明', goal: 'Назвать своё имя и представить других: 我叫…, 他/她是….', pg: 'с. 8–10' },
  3: { ru: 'Спасибо!', zh: '谢谢！', goal: 'Поблагодарить, ответить на благодарность, попрощаться и спросить имя: 谢谢, 不客气, 再见, 你叫什么名字?', pg: 'с. 15–17' },
  4: { ru: 'Они — учащиеся?', zh: '她们是学生吗？', goal: 'Задать вопрос «да/нет» с 吗 и ответить с 不: 她们是学生吗? 不, 他不是老师.', pg: 'с. 21–23' },
  5: { ru: 'Они — мои друзья', zh: '他们是我的朋友', goal: 'Сказать, кто есть кто, с 是 и 的: 他们是我的朋友.', pg: 'с. 28–30' },
  6: { ru: 'Кто он?', zh: '他是谁？', goal: 'Спросить, кто это, и ответить, во что он играет: 他是谁? 他也打羽毛球吗? 不, 他打篮球.', pg: 'с. 40–42' },
  7: { ru: 'Кто твой хороший друг?', zh: '谁是你的好朋友？', goal: 'Рассказать о друзьях и о том, что у тебя есть: 有, 没有, 都, 和.', pg: 'с. 47–49' },
  8: { ru: 'Сколько у тебя дисков на китайском языке?', zh: '你有几张中文光盘？', goal: 'Спросить и назвать количество, показать «это / то» и спросить «чьё»: 几, 多少, 这, 那, 谁的.', pg: 'с. 53–55' },
  9: { ru: 'Поздравляем с днём рождения!', zh: '祝你生日快乐！', goal: 'Спросить, где кто находится, и поздравить с днём рождения: 在, 哪里, 祝你生日快乐.', pg: 'с. 61–63' },
  10: { ru: 'Я сегодня очень рад', zh: '今天我很高兴', goal: 'Сказать о настроении и о том, с кем ты: 很高兴, 跟…一起, 大家.', pg: 'с. 68–70' },
};
if(typeof D13 !== 'undefined'){
  Object.assign(LESSON13, D13.lesson13 || {});
  (D13.theory || []).forEach(a => THEORY13.push(a));
  THEORY13.sort((a, b) => b.lv - a.lv || a.L - b.L);   // сначала трудные, внутри уровня по урокам
}
const STAGES13 = [
  ['Слова', 'Услышь, увидь и запомни значение слов и знаков урока.', ['intro', 'intro2', 'intro3', 'intro4', 'listen', 'sign']],
  ['Звучание', 'Тоны слов урока и звуки по учебнику: фонетика книги не всегда про слова этого урока.', ['tone', 'phon']],
  ['Правило и фразы', 'Прочитай правило, проверь его в заданиях и собери фразы урока.', ['gram', 'sent']],
  ['Проверка', 'Задания из сборника и итоговый тест: слова, знаки, правило и фразы урока.', ['sgu', 'test']],
];
// звучание — до правила: меняем местами «Грамматику» и «Фонетику» в порядке курса (по ним идут «Продолжить» и «Занятие»)
(() => { const g = NODES.findIndex(n => n[0] === 'gram'), f = NODES.findIndex(n => n[0] === 'phon'); if(g > -1 && f > g){ const t = NODES[g]; NODES[g] = NODES[f]; NODES[f] = t; } })();
// в какой этап урока попадает статья теории: 0 — «Слова» (знаки), 1 — «Звучание», по умолчанию 2 — «Правило и фразы»
const THSTAGE13 = { strokes: 0, strokeorder: 0, tone3: 1, tones4: 1, bu: 1, yi: 1, sibil: 1, light: 1 };
// «Разминка»: 5 слов прошлого урока + до 3 слов из более ранних уроков, которые пора повторить. В зачёт урока не идёт.
// site66: повторение правил по интервалам. Для каждого задания по грамматике (gr) и фонетике (pn) уже хранится срок следующего повтора (st.prog[id].d, тот же FSRS, что у слов).
// «Разминка» берёт до 3 таких заданий из прошлых уроков, у которых срок наступил, самые просроченные первыми.
function gramDue66(L, n){
  const now = Date.now(), out = [];
  Object.keys(st.prog || {}).forEach(id => {
    if(!/^(gr|pn)\d/.test(id)) return;
    const p = st.prog[id], it = p && p.d > 0 && p.d <= now && errEntry56(id);
    if(it && it.L < L) out.push([p.d, it]);
  });
  return out.sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
function warmSession13(L){
  if(L < 2) return [];
  const pool = poolUpTo(L - 1), prev = shuffle(lessonWords(L - 1)).slice(0, 5);
  const due = WORD_DECK.filter(w => w.L < L - 1 && isPlain(w) && st.prog[w.id] && st.prog[w.id].d <= Date.now()).slice(0, 3);
  const modes = ['ru', 'listen', 'hz'];
  const words = prev.concat(due).map((w, i) => mcWord(L - 1, w, modes[i % 3], pool)).filter(Boolean);
  return words.concat(gramDue66(L, 3).map(e => sguTask(e)).filter(Boolean));
}
const STGOPEN13 = {};
document.addEventListener('click', e => {
  const h = e.target.closest && e.target.closest('.stg13 > h4'); if(!h) return;
  const sec = h.parentNode, k = sec.dataset.stk, open = sec.classList.contains('col13');
  STGOPEN13[k] = open; sec.classList.toggle('col13', !open); h.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', e => { if((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.stg13 > h4')){ e.preventDefault(); e.target.click(); } });
function decoratePath13(){
  const nx = typeof nextNode === 'function' ? nextNode() : null;
  const ti = view.querySelector('h2.ptitle');
  if(ti && /Уроки/.test(ti.textContent) && !ti.dataset.p13){
    ti.dataset.p13 = '1'; ti.textContent = 'Путь по учебнику';
    ti.insertAdjacentHTML('afterend', '<details class="how23 how13"><summary>Как устроен урок</summary><ol>' + STAGES13.map(x => '<li><b>' + x[0] + '.</b> ' + esc(x[1]) + '</li>').join('') +
      '</ol><p>Названия уроков и страницы взяты из оглавления и уроков учебника. Закрытых разделов нет: можно открыть любой, но кнопка «Продолжить» ведёт по этому порядку.</p></details>');
  }
  const act = (kind, L, ic, t, sm) => '<button class="node act13" data-act13="' + kind + ':' + L + '"><span class="ni2">' + ic + '</span><span class="nt13"><b>' + esc(t) + '</b><small>' + esc(sm) + '</small></span></button>';
  view.querySelectorAll('.les').forEach(sec => {
    const lh = sec.querySelector('.lh'); if(!lh || sec.dataset.p13) return;
    const L = +lh.dataset.les, info = LESSON13[L];
    const sp = lh.querySelector('.lt > span');
    if(info && sp) sp.innerHTML = esc(info.ru) + ' <span class="zh13 hz">' + esc(info.zh) + '</span>';
    const nodes = sec.querySelector('.nodes'); if(!nodes) return;
    sec.dataset.p13 = '1';
    const btn = {};
    nodes.querySelectorAll('.node').forEach(b => {
      const n = (b.dataset.go || '').split(':')[1]; btn[n] = b;
      const nb = b.querySelector('b'), sm = b.querySelector('small'), ic = b.querySelector('.ni2');
      if(nb && sm && ic && !b.querySelector('.nt13')){
        const w = document.createElement('span'); w.className = 'nt13'; b.insertBefore(w, nb); w.appendChild(nb); w.appendChild(sm);
        const pt = b.querySelector('.part17'); if(pt) w.appendChild(pt);
      }
      if(nx && nx.L === L && nx.n === n){ b.classList.add('next13'); b.insertAdjacentHTML('beforeend', '<span class="nl13">Дальше</span>'); }
    });
    // узел, которого нет ни в одном этапе (появится в NODES позже), не теряем: он уходит в последний этап
    const placed = new Set(); STAGES13.forEach(x => x[2].forEach(k => placed.add(k)));
    const extra = Object.keys(btn).filter(k => !placed.has(k));
    const stageKeys = STAGES13.map((x, i) => i === STAGES13.length - 1 ? x[2].concat(extra) : x[2]);
    const th = typeof THEORY13 !== 'undefined' ? THEORY13.filter(a => a.L === L) : [];
    const hasSents = typeof lessonSents === 'function' && lessonSents(L).length > 0;
    let h = info ? '<div class="goal13"><b>Цель урока</b><span>' + esc(info.goal) + '</span><i>Учебник, ' + esc(info.pg) + ' (слова, текст, комментарии)</i></div>' : '';
    // site66: этапы сворачиваются. Открыт этап, где лежит кнопка «Дальше»; нет её здесь — первый не пройденный до конца; всё пройдено — первый. Выбор ученика (нажатие на заголовок) помнится, пока страница открыта
    const stDone = i => { const own = stageKeys[i].filter(k => btn[k] && !btn[k].classList.contains('off')); return own.length > 0 && own.every(k => btn[k].classList.contains('done')); };
    let openIdx = nx && nx.L === L ? stageKeys.findIndex(ks => ks.includes(nx.n)) : -1;
    if(openIdx < 0) openIdx = STAGES13.findIndex((_, i) => stageKeys[i].some(k => btn[k]) && !stDone(i));
    if(openIdx < 0) openIdx = 0;
    h += '<div class="stgs13">' + STAGES13.map(([nm, ds], i) => {
      const keys = stageKeys[i], own = keys.filter(k => btn[k] && !btn[k].classList.contains('off'));
      const hasTh = th.some(a => (THSTAGE13[a.id] ?? 2) === i), hasAct = (i === 0 || i === 2);
      if(!keys.some(k => btn[k]) && !hasTh && !hasAct) return '';
      const cnt = own.length ? '<small>' + own.filter(k => btn[k].classList.contains('done')).length + ' из ' + own.length + '</small>' : '';
      const open = STGOPEN13[L + ':' + i] !== undefined ? STGOPEN13[L + ':' + i] : i === openIdx;
      return '<section class="stg13' + (open ? '' : ' col13') + '" data-stk="' + L + ':' + i + '"><h4 role="button" tabindex="0" aria-expanded="' + open + '"><span class="sn13">' + (i + 1) + '</span>' + nm + cnt + '<i class="chev13" aria-hidden="true">⌄</i></h4><div class="stgb13"><p>' + esc(ds) + '</p><div class="nodes" data-stg13="' + i + '"></div></div></section>';
    }).join('') + '</div>';
    const holder = document.createElement('div'); holder.innerHTML = h;
    holder.querySelectorAll('.nodes').forEach(box => {
      const i = +box.dataset.stg13;
      const addTh = () => th.filter(a => (THSTAGE13[a.id] ?? 2) === i).forEach(a => box.insertAdjacentHTML('beforeend', '<button class="node th13go" data-th13="' + a.id + '"><span class="ni2">📖</span><span class="nt13"><b>Правило: ' + esc(a.t) + '</b><small>' + esc(a.s) + '</small></span></button>'));
      if(i === 0 && L >= 2 && lessonWords(L - 1).length) box.insertAdjacentHTML('beforeend', act('warm', L, '🔥', 'Разминка: слова и правила', 'слова урока ' + (L - 1) + ' перед новым' + (gramDue66(L, 3).length ? ' и правила, которые пора повторить' : '') + '; в зачёт не идёт'));
      if(i === 2){
        if(dlgOf13(L)) box.insertAdjacentHTML('beforeend', act('roles', L, '🎭', 'Читать по ролям', 'текст урока из учебника: выбери роль и проговори свои реплики'));
        if(hasSents) box.insertAdjacentHTML('beforeend', act('dlg', L, '📜', 'Фразы урока: читать и слушать', 'строки учебника и тренировочные; источник под каждой'));
        addTh();   // правило читаем ДО заданий этапа; справка по звукам и знакам — после
      }
      stageKeys[i].forEach(k => { if(btn[k]) box.appendChild(btn[k]); });
      if(i !== 2) addTh();
      if(i === 0) box.insertAdjacentHTML('beforeend', act('write', L, '✍️', 'Напиши знаки урока', 'письмо по чертам: только знаки урока ' + L));
      if(i === 2) box.insertAdjacentHTML('beforeend', act('voice', L, '🎤', 'Скажи вслух', 'читаешь фразы урока вслух; нужно распознавание речи (Chrome на Android)'));
    });
    // beta: строка-подсказка под заголовком этапа (видна только когда этап свёрнут): названия разделов внутри, чтобы «Грамматика» и «СГУ» не прятались за стрелкой
    holder.querySelectorAll('.stg13').forEach(sg => {
      const names = []; sg.querySelectorAll('.nodes .node b').forEach(b => { const n = b.textContent.replace(/^Правило:.*/, 'Правило').split(':')[0].trim(); if(n && !names.includes(n)) names.push(n); });
      if(names.length) sg.querySelector('h4').insertAdjacentHTML('afterend', '<p class="stgsum13">' + esc(names.join(' · ')) + '</p>');
    });
    const parent = nodes.parentNode, frag = document.createDocumentFragment(); while(holder.firstChild) frag.appendChild(holder.firstChild);
    parent.replaceChild(frag, nodes);
  });
}
const viewPath13src = viewPath;
viewPath = function(){ const r = viewPath13src.apply(this, arguments); try{ decoratePath13(); }catch(e){ console.error('decoratePath13', e); } return r; };
// значок ⚑ в шапке задания: форма жалобы открывается под шапкой (тот же обработчик .rep13, что у карточки слова)
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('.top13'); if(!t) return;
  e.stopPropagation();
  const hd = t.closest('.sh'), old = view.querySelector('.rep13top'); if(old){ old.remove(); t.dispatchEvent(new Event('report-form-toggled')); return; }
  const q = (typeof SS !== 'undefined' && SS && SS.q && SS.q[0]) || {}, id = String(q.gid || q.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  if(!id){ toast('Не удалось определить задание'); return; }
  hd.insertAdjacentHTML('afterend', '<div class="rep13 rep13top" data-rep13="' + id + '"></div>');
  const host = view.querySelector('.rep13top');
  host.innerHTML = '<div class="rf13"><div class="rl13">Что не так?</div><div class="rt13">' + REP13.map(([k, n]) => '<button data-rp="type" data-k="' + k + '">' + n + '</button>').join('') + '</div>' +
    '<textarea maxlength="200" rows="2" placeholder="Что именно, по желанию (до 200 знаков)"></textarea><div class="ra13"><button class="b pri" data-rp="send" disabled>Отправить</button><button class="b" data-rp="cancel">Отмена</button></div></div>';
  t.dispatchEvent(new Event('report-form-toggled'));
}, true);
// плитки «Текст и фразы», «Скажи вслух», «Напиши знаки": data-act13="вид:урок"
const DLG13 = { L: 1 };
function viewDialog13(){
  const L = DLG13.L, ss = lessonSents(L), info = LESSON13[L] || {};
  view.innerHTML = '<button class="b" data-d13="back" style="margin-bottom:10px">‹ К уроку ' + L + '</button>' +
    '<section class="box"><h3>Фразы урока ' + L + '</h3><div class="small">' + esc(info.ru || '') + '. Читай вслух вместе с записью. Строк: ' + ss.length + '. Под каждой указан источник: учебник, топик или «Для тренировки» (составлено по образцу книги, не из книги).</div><div class="row" style="margin-top:10px"><button class="b pri" data-d13="all">▶ Слушать всё</button></div></section>' +
    ss.map((x, k) => '<div class="card t10line">' + sentHP(x) + '<div class="ru">' + esc(x.ru) + '</div><span class="small">' + esc(x.src || '') + '</span><button class="play sm" data-d13k="' + k + '" aria-label="Звук">🔊</button></div>').join('');
  view.onclick = e => {
    const k = e.target.closest('[data-d13k]'); if(k){ playItem(ss[+k.dataset.d13k]); return; }
    const d = e.target.closest('[data-d13]'); if(!d) return;
    if(d.dataset.d13 === 'all') playChain(ss);
    else { stopAll(); st.tab = 'path'; st.open = L; save(); route(); }
  };
}

