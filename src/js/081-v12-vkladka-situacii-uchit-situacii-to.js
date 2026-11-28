// ===== v12: вкладка «Ситуации» (учить → Ситуации). Только материал учебника: фразы из SENTS и имена из слов. Ничего не выдумано. =====
// Ситуации заданы списками id предложений (s001…) — подбор вручную по учебнику, порядок = порядок в учебнике/диалоге.
const SIT12 = [
  { k: 'greet', t: 'Приветствие', d: 'Поздороваться с классом, учителем, одноклассником', ids: ['s001','s002','s003','s073','s074','s004','s005','s075','s006'] },
  { k: 'thanks', t: 'Поблагодарить', d: 'Сказать «спасибо» и ответить на него', ids: ['s081','s082','s068'] },
  { k: 'meet', t: 'Знакомство', d: 'Спросить и сказать, как зовут; кто это', ids: ['s083','s063','s023','s058','s078','s079','s084','s076','s077','s064','s069','s089','s091'] },
  { k: 'find', t: 'Кого ты ищешь?', d: 'Искать людей и спросить, где они', ids: ['s007','s008','s009','s010','s011','s056','s057'] },
  { k: 'school', t: 'Школа: кто есть кто', d: 'Ученик, учитель, директор, одноклассники', ids: ['s080','s085','s086','s087','s088','s090','s092','s024','s043','s046','s053','s054','s055','s065','s070','s072'] },
  { k: 'sport', t: 'Спорт и языки', d: 'Кто во что играет и что изучает', ids: ['s025','s028','s029','s030','s031','s018','s033','s034','s039','s044','s047','s048','s020'] },
  { k: 'friends', t: 'Друзья, семья, вещи', d: 'Рассказать о друзьях, родителях и своих вещах', ids: ['s026','s027','s041','s042','s045','s032','s035','s036','s038','s040','s049','s050','s051','s052','s066','s067','s071'] },
  { k: 'bday', t: 'День рождения', d: 'Поздравить и рассказать о празднике', ids: ['s012','s013','s014','s015','s016','s017','s021','s022','s019','s059','s060','s061','s062'] }
];
// Персонажи: ключ — иероглифы имени; ищем предложения учебника, где это имя стоит в тексте.
const CHAR12 = [
  { hz: '玛丽', n: 'Мэри', m: ['玛丽'] }, { hz: '季马', n: 'Дима', m: ['季马'] }, { hz: '米沙', n: 'Миша', m: ['米沙'] },
  { hz: '列娜', n: 'Лена', m: ['列娜'] }, { hz: '热尼亚', n: 'Женя', m: ['热尼亚'] }, { hz: '张明', n: 'Чжан Мин', m: ['张明'] },
  { hz: '马光', n: 'Ма Гуан', m: ['马光'] }, { hz: '张丽', n: 'Чжан Ли', m: ['张丽'] }, { hz: '安妮', n: 'Энни', m: ['安妮'] },
  { hz: '王兴', n: 'Ван Син', m: ['王兴'] }, { hz: '王老师', n: 'Учитель Ван', m: ['王老师'] }, { hz: '林老师', n: 'Учитель Линь', m: ['林老师'] }
];
const SIT12ST = { mode: 'home', key: '' };
function sentsOf12(ids){ return ids.map(id => sById[id]).filter(s => s && !s.dup); }
function sentsOfChar12(c){ return SENTS.filter(s => !s.dup && c.m.some(m => s.hz.includes(m))); }
function viewSit12(){
  const ST = SIT12ST;
  if(ST.mode === 'sit'){
    const x = SIT12.find(a => a.k === ST.key), ss = sentsOf12(x.ids);
    view.innerHTML = '<button class="b" data-sback="1" style="margin-bottom:10px">‹ Все ситуации</button><section class="box"><h3>' + esc(x.t) + '</h3><div class="small">' + esc(x.d) + ' · ' + ss.length + ' ' + plural7(ss.length, 'фраза', 'фразы', 'фраз') + '. Нажми на фразу — она прозвучит; нажми на 🔊 или ›, чтобы открыть разбор.</div></section>' + ss.map(s => sentRow(s, '')).join('');
  } else if(ST.mode === 'ch'){
    const c = CHAR12.find(a => a.hz === ST.key), ss = sentsOfChar12(c), w = (typeof wByHz !== 'undefined') ? wByHz[c.hz] : null;
    view.innerHTML = '<button class="b" data-sback="1" style="margin-bottom:10px">‹ Все ситуации</button><section class="box"><h3>' + esc(c.n) + ' · <span class="chz hz" style="display:inline">' + esc(c.hz) + '</span></h3><div class="small">' + (w ? esc(w.py) + ' · ' : '') + 'Фразы учебника, где встречается это имя: ' + ss.length + '.</div></section>' + ss.map(s => sentRow(s, '')).join('');
  } else {
    view.innerHTML = '<section class="box"><h3>Ситуации</h3><div class="small">Фразы из учебника, собранные по случаю: выбери, где ты хочешь заговорить.</div></section>' +
      '<div class="sit12">' + SIT12.map(x => { const n = sentsOf12(x.ids).length; return '<button class="sc12" data-sit="' + x.k + '"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span><i>' + n + ' ' + plural7(n, 'фраза', 'фразы', 'фраз') + '</i></button>'; }).join('') + '</div>' +
      '<section class="box" style="margin-top:14px"><h3>Персонажи</h3><div class="small">Кто есть кто в твоих текстах. Нажми на имя — увидишь все фразы с ним.</div><div class="ch12">' +
      CHAR12.map(c => '<button class="cc12" data-ch="' + c.hz + '"><span class="hz">' + esc(c.hz) + '</span><b>' + esc(c.n) + '</b></button>').join('') + '</div></section>';
  }
  view.onclick = e => {
    const a = e.target.closest('[data-sit]'); if(a){ ST.mode = 'sit'; ST.key = a.dataset.sit; viewSit12(); window.scrollTo(0, 0); return; }
    const b = e.target.closest('[data-ch]'); if(b){ ST.mode = 'ch'; ST.key = b.dataset.ch; viewSit12(); window.scrollTo(0, 0); return; }
    if(e.target.closest('[data-sback]')){ ST.mode = 'home'; ST.key = ''; viewSit12(); window.scrollTo(0, 0); }
  };
}
if(!SUBS7.some(a => a[0] === 'sit')) SUBS7.push(['sit', 'Ситуации']);

