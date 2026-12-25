/* Собрано build/app.js из src/app/js. Править исходники, не этот файл. */
(function(){
'use strict';
const FILES = {"course":"app/course.47f1b35a28.json","strokes":"app/strokes.1bca319fb1.json","writer":"app/hanzi-writer.17b11a1e02.js","firebase":"app/firebase.03535cd7e0.js","audio":{"bm":"app/au-bm.39059fb832.json","bn":"app/au-bn.ecb1ec49d6.json","bs":"app/au-bs.c0e446b1ce.json","em":"app/au-em.9a07347356.json","en":"app/au-en.d1f1c3f9ba.json","es":"app/au-es.4695d7d2a7.json","fm":"app/au-fm.d14d8fd877.json","fn":"app/au-fn.ad07099360.json","fs":"app/au-fs.a606b5824a.json","jm":"app/au-jm.a77f75374c.json","jn":"app/au-jn.756f2836ea.json","js":"app/au-js.7c69b2aa5f.json","ym":"app/au-ym.670bd7b4c1.json","yn":"app/au-yn.e1fd610747.json","ys":"app/au-ys.079b9320d1.json"},"extra":{"bm":"app/ex-bm.3f91f6c693.mp3","bn":"app/ex-bn.dd2cb1e4f9.mp3","bs":"app/ex-bs.14268949ba.mp3","em":"app/ex-em.e0a046451d.mp3","en":"app/ex-en.49f29b76e2.mp3","es":"app/ex-es.22341e32d5.mp3","fm":"app/ex-fm.0188949af2.mp3","fn":"app/ex-fn.27bccd6b6f.mp3","fs":"app/ex-fs.8143348914.mp3","jm":"app/ex-jm.4aedbe6d5a.mp3","jn":"app/ex-jn.b3dd002644.mp3","js":"app/ex-js.7f8cdc713f.mp3","ym":"app/ex-ym.168f7097df.mp3","yn":"app/ex-yn.8f359cd6d0.mp3","ys":"app/ex-ys.26490aa050.mp3"},"art":{"dragon":{"w":1521,"h":997,"f":"app/art-dragon.978f156e7f.webp","m":"app/art-dragon-m.bf274514f4.webp"},"seal":{"w":900,"h":900,"f":"app/art-seal.02368cba89.webp","m":"app/art-seal-m.02368cba89.webp"},"tiger":{"w":1400,"h":588,"f":"app/art-tiger.1cb839fb93.webp","m":"app/art-tiger-m.dc8a6174db.webp"},"cliff":{"w":900,"h":712,"f":"app/art-cliff.58282ee6fd.webp","m":"app/art-cliff-m.364ba61731.webp"},"cliff2":{"w":900,"h":772,"f":"app/art-cliff2.fdf33a2f34.webp","m":"app/art-cliff2-m.20c7ff057a.webp"},"pavilion":{"w":900,"h":700,"f":"app/art-pavilion.1836264b79.webp","m":"app/art-pavilion-m.8b38e68852.webp"},"cup":{"w":560,"h":755,"f":"app/art-cup.1d2a98054a.webp","m":"app/art-cup-m.04e908b525.webp"},"tea":{"w":1000,"h":710,"f":"app/art-tea.82b5fe204d.webp","m":"app/art-tea-m.1d82451f8a.webp"},"mic":{"w":460,"h":765,"f":"app/art-mic.0f82f53d22.webp","m":"app/art-mic-m.10dc90abdb.webp"},"cloud1":{"w":700,"h":107,"f":"app/art-cloud1.1c990114d4.webp","m":"app/art-cloud1-m.7615b6b100.webp"},"cloud2":{"w":700,"h":208,"f":"app/art-cloud2.06160aa1f8.webp","m":"app/art-cloud2-m.4a28044acc.webp"},"cloud3":{"w":700,"h":143,"f":"app/art-cloud3.8716546af7.webp","m":"app/art-cloud3-m.a70598602d.webp"},"les1":{"w":1040,"h":693,"f":"app/art-les1.a604ce916e.webp","m":"app/art-les1-m.4f012b33fb.webp"},"les2":{"w":1040,"h":693,"f":"app/art-les2.5e00429a35.webp","m":"app/art-les2-m.67a488ed28.webp"},"les3":{"w":1040,"h":693,"f":"app/art-les3.ca65855e61.webp","m":"app/art-les3-m.c44f25e3a7.webp"},"les4":{"w":1040,"h":693,"f":"app/art-les4.364ac23ee3.webp","m":"app/art-les4-m.1ae285b367.webp"},"les5":{"w":1040,"h":693,"f":"app/art-les5.5e56b84760.webp","m":"app/art-les5-m.61f2711333.webp"},"les6":{"w":1040,"h":693,"f":"app/art-les6.e1b54e31a8.webp","m":"app/art-les6-m.6ee45fd740.webp"},"les7":{"w":1040,"h":693,"f":"app/art-les7.d861f19a5d.webp","m":"app/art-les7-m.f054b26f67.webp"},"les8":{"w":1040,"h":693,"f":"app/art-les8.1ccfe9656b.webp","m":"app/art-les8-m.5af3cf7e50.webp"},"les9":{"w":1040,"h":693,"f":"app/art-les9.d9dbccd7f6.webp","m":"app/art-les9-m.50de135e0c.webp"},"les10":{"w":1040,"h":693,"f":"app/art-les10.7ea6b08c97.webp","m":"app/art-les10-m.41e7e7380e.webp"},"les11":{"w":1040,"h":693,"f":"app/art-les11.21a2836ecc.webp","m":"app/art-les11-m.95d0035790.webp"},"les12":{"w":1040,"h":693,"f":"app/art-les12.3b1ba4f4bf.webp","m":"app/art-les12-m.b62e2cc473.webp"},"les13":{"w":1040,"h":693,"f":"app/art-les13.3227d05071.webp","m":"app/art-les13-m.892a2d4b4a.webp"},"les14":{"w":1040,"h":693,"f":"app/art-les14.d68a24223f.webp","m":"app/art-les14-m.51f46c35da.webp"},"les15":{"w":1040,"h":693,"f":"app/art-les15.75f488323e.webp","m":"app/art-les15-m.da20e3f7bb.webp"},"slips":{"w":620,"h":465,"f":"app/art-slips.2eeef2e9ea.webp","m":"app/art-slips-m.5c6009d492.webp"}},"ver":"f2d1b93812","page":"site1005"},
META = {"lessons":[{"L":1,"ru":"Привет!","zh":"你好！","goal":"Поздороваться с учителем и классом: 你好, 老师好, 同学们好.","pg":"с. 2–4","words":12,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":2,"ru":"Меня зовут Ван Цзямин","zh":"我是王家明","goal":"Назвать своё имя и представить других: 我叫…, 他/她是….","pg":"с. 8–10","words":6,"av":["intro","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":3,"ru":"Спасибо!","zh":"谢谢！","goal":"Поблагодарить, ответить на благодарность, попрощаться и спросить имя: 谢谢, 不客气, 再见, 你叫什么名字?","pg":"с. 15–17","words":7,"av":["intro","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":4,"ru":"Они — учащиеся?","zh":"她们是学生吗？","goal":"Задать вопрос «да/нет» с 吗 и ответить с 不: 她们是学生吗? 不, 他不是老师.","pg":"с. 21–23","words":7,"av":["intro","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":5,"ru":"Они — мои друзья","zh":"他们是我的朋友","goal":"Сказать, кто есть кто, с 是 и 的: 他们是我的朋友.","pg":"с. 28–30","words":14,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"text"},{"L":6,"ru":"Кто он?","zh":"他是谁？","goal":"Спросить, кто это, и ответить, во что он играет: 他是谁? 他也打羽毛球吗? 不, 他打篮球.","pg":"с. 40–42","words":21,"av":["intro","intro2","intro3","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":1,"dlg":"dialog"},{"L":7,"ru":"Кто твой хороший друг?","zh":"谁是你的好朋友？","goal":"Рассказать о друзьях и о том, что у тебя есть: 有, 没有, 都, 和.","pg":"с. 47–49","words":14,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":2,"dlg":"dialog"},{"L":8,"ru":"Сколько у тебя дисков на китайском языке?","zh":"你有几张中文光盘？","goal":"Спросить и назвать количество, показать «это / то» и спросить «чьё»: 几, 多少, 这, 那, 谁的.","pg":"с. 53–55","words":20,"av":["intro","intro2","intro3","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":3,"dlg":"dialog"},{"L":9,"ru":"Поздравляем с днём рождения!","zh":"祝你生日快乐！","goal":"Спросить, где кто находится, и поздравить с днём рождения: 在, 哪里, 祝你生日快乐.","pg":"с. 61–63","words":11,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":4,"dlg":"dialog"},{"L":10,"ru":"Я сегодня очень рад","zh":"今天我很高兴","goal":"Сказать о настроении и о том, с кем ты: 很高兴, 跟…一起, 大家.","pg":"с. 68–70","words":14,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":5,"dlg":"text"},{"L":11,"ru":"Сколько тебе лет?","zh":"你多大？","goal":"Спросить и назвать возраст и спросить о сестре или брате: 你多大？, 我15岁, 她几岁？, 你有没有妹妹？","pg":"с. 79–81","words":13,"av":["intro","intro2","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":12,"ru":"Из какой ты страны?","zh":"你从哪里来？","goal":"Познакомиться с новым человеком и пригласить в гости: 我姓…, 你呢？, 你从哪里来？, 欢迎你来我家玩.","pg":"с. 85–87","words":28,"av":["intro","intro2","intro3","intro4","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":13,"ru":"Я живу на улице Байшуцзе","zh":"我住在柏树街","goal":"Сделать заказ по телефону и назвать адрес: 您要什么？, 我要一份比萨饼, 我住在柏树街54号.","pg":"с. 93–95","words":23,"av":["intro","intro2","intro3","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":14,"ru":"Сколько человек в твоей семье?","zh":"你家有几口人？","goal":"Рассказать о составе семьи и о домашних животных: 你家有几口人？, 我家有三口人, 一只大狗, 还有一只小猫.","pg":"с. 100–102","words":9,"av":["intro","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"dialog"},{"L":15,"ru":"Мой папа — врач","zh":"我爸爸是医生","goal":"Рассказать о семье, профессии и о том, кому что нравится: 我爸爸是医生, 它们很喜欢…, 可是…不喜欢, 我还有….","pg":"с. 106–108","words":19,"av":["intro","intro2","intro3","listen","sign","tone","phon","gram","sent","sgu","test"],"topic":0,"dlg":"text"}],"words":[[1,1,""],[2,1,""],[3,1,""],[4,1,""],[5,1,""],[6,1,""],[7,1,""],[8,1,""],[9,1,""],[10,1,""],[11,1,"n"],[12,1,"n"],[13,1,"n"],[14,1,"s"],[15,1,"s"],[16,2,""],[17,2,""],[18,2,""],[19,2,""],[20,2,""],[21,2,""],[22,2,"n"],[23,2,"n"],[24,3,""],[25,3,""],[26,3,""],[27,3,""],[28,4,""],[29,4,""],[30,4,""],[31,4,""],[32,4,""],[33,4,""],[34,4,""],[35,5,""],[36,5,""],[37,5,""],[38,5,""],[39,5,""],[40,5,""],[41,5,""],[42,6,""],[43,6,""],[44,6,""],[45,6,""],[46,6,""],[47,6,""],[48,6,""],[49,6,""],[50,6,""],[51,6,""],[52,6,""],[53,6,""],[54,6,""],[55,6,""],[56,6,""],[57,6,""],[58,6,"s"],[59,6,"n"],[60,6,"n"],[61,7,""],[62,7,""],[63,7,""],[64,7,""],[65,7,""],[66,7,""],[67,7,""],[68,7,""],[69,7,"n"],[70,7,""],[71,7,""],[72,7,""],[73,7,"n"],[74,7,"n"],[75,8,""],[76,8,""],[77,8,""],[78,8,""],[79,8,""],[80,8,""],[81,8,""],[82,8,""],[83,8,""],[84,8,""],[85,8,""],[86,8,""],[87,8,""],[88,8,"n"],[89,9,""],[90,9,""],[91,9,""],[92,9,""],[93,9,""],[94,9,""],[95,9,""],[96,9,""],[97,9,"n"],[98,9,""],[99,9,""],[100,9,""],[101,10,""],[102,10,""],[103,10,""],[104,10,""],[105,10,""],[106,10,""],[107,10,""],[108,10,""],[109,10,""],[110,10,""],[111,10,""],[112,10,"s"],[113,10,"n"],[114,10,"n"],[115,11,""],[116,11,""],[117,11,""],[118,11,""],[119,11,""],[120,11,""],[121,11,""],[122,11,""],[123,11,""],[124,11,""],[125,11,""],[126,11,""],[127,11,""],[128,12,""],[129,12,""],[130,12,""],[131,12,""],[132,12,""],[133,12,""],[134,12,"n"],[135,12,"n"],[136,12,""],[137,12,""],[138,12,""],[139,12,""],[140,12,""],[141,12,""],[142,12,""],[143,12,""],[144,12,""],[145,12,""],[146,12,""],[147,12,""],[148,12,""],[149,12,""],[150,12,""],[151,12,""],[152,12,""],[153,12,""],[154,12,""],[155,12,""],[156,12,""],[157,12,""],[158,13,""],[159,13,""],[160,13,""],[161,13,""],[162,13,""],[163,13,""],[164,13,""],[165,13,""],[166,13,""],[167,13,""],[168,13,""],[169,13,""],[170,13,"n"],[171,13,""],[172,13,""],[173,13,""],[174,13,""],[175,13,""],[176,13,""],[177,13,""],[178,13,""],[179,13,""],[180,13,""],[181,14,""],[182,14,""],[183,14,""],[184,14,""],[185,14,""],[186,14,""],[187,14,""],[188,14,""],[189,14,""],[190,15,""],[191,15,""],[192,15,""],[193,15,""],[194,15,"n"],[195,15,"n"],[196,15,"n"],[197,15,"n"],[198,15,""],[199,15,""],[200,15,""],[201,15,""],[202,15,""],[203,15,""],[204,15,""],[205,15,""],[206,15,""],[207,15,""],[208,15,""],[209,15,""],[210,15,""],[211,15,""],[212,15,""],[213,1,""],[214,1,""],[215,3,""],[216,3,""],[217,3,""],[218,5,""],[219,5,""],[220,5,""],[221,5,""],[222,5,""],[223,5,""],[224,5,""],[225,6,""],[226,6,""],[227,6,""],[228,6,""],[229,6,""],[230,7,""],[231,7,""],[232,7,""],[233,8,""],[234,8,""],[235,8,""],[236,8,""],[237,8,""],[238,8,""],[239,8,""],[240,10,""],[241,10,""],[242,10,""],[243,13,""]],"rules":{"gr01":1,"gr02":1,"gr03":1,"gr04":1,"gr05":2,"gr06":2,"gr07":2,"gr08":2,"gr09":3,"gr10":3,"gr11":3,"gr12":3,"gr13":4,"gr14":4,"gr15":4,"gr16":4,"gr17":4,"gr18":5,"gr19":5,"gr20":5,"gr21":5,"gr22":6,"gr23":6,"gr24":6,"gr25":6,"gr26":7,"gr27":7,"gr28":7,"gr29":8,"gr30":8,"gr31":9,"gr32":9,"gr33":9,"gr34":10,"gr35":10,"gr36":10,"gr37":10,"gr38":11,"gr39":11,"gr40":11,"gr41":11,"gr42":11,"gr43":12,"gr44":12,"gr45":12,"gr46":12,"gr47":12,"gr48":13,"gr49":13,"gr50":13,"gr51":13,"gr52":13,"gr53":14,"gr54":14,"gr55":14,"gr56":14,"gr57":14,"gr58":15,"gr59":15,"gr60":15,"gr61":15,"gr62":15,"gr63":1,"gr64":1,"gr65":1,"gr66":1,"gr67":2,"gr68":2,"gr69":2,"gr70":2,"gr71":3,"gr72":3,"gr73":3,"gr74":3,"gr75":4,"gr76":4,"gr77":4,"gr78":5,"gr79":5,"gr80":5,"gr81":5,"gr82":6,"gr83":6,"gr84":6,"gr85":7,"gr86":7,"gr87":7,"gr88":7,"gr89":7,"gr90":8,"gr91":8,"gr92":8,"gr93":8,"gr94":8,"gr95":8,"gr96":9,"gr97":9,"gr98":9,"gr99":9,"gr100":9,"gr101":10,"gr102":10,"gr103":10,"gr104":10,"gr105":11,"gr106":11,"gr107":11,"gr108":12,"gr109":12,"gr110":12,"gr111":13,"gr112":13,"gr113":13,"gr114":14,"gr115":14,"gr116":14,"gr117":15,"gr118":15,"gr119":15,"pn01":2,"pn02":2,"pn03":2,"pn04":2,"pn05":2,"pn06":2,"pn07":2,"pn08":2,"pn09":3,"pn10":3,"pn11":3,"pn12":3,"pn13":3,"pn14":3,"pn15":3,"pn16":4,"pn17":4,"pn18":4,"pn19":4,"pn20":4,"pn21":4,"pn22":4,"pn23":5,"pn24":6,"pn25":6,"pn26":5,"pn27":6,"pn28":5,"pn29":5,"pn30":6,"pn31":6,"pn32":6,"pn33":6,"pn34":6,"pn35":6,"pn36":6,"pn37":7,"pn38":7,"pn39":7,"pn40":7,"pn41":7,"pn42":8,"pn43":8,"pn44":8,"pn45":8,"pn46":9,"pn47":9,"pn48":9,"pn49":9,"pn50":9,"pn51":9,"pn52":10,"pn53":10,"pn54":10,"pn55":10,"pn56":10,"pn58":11,"pn59":11,"pn60":11,"pn61":12,"pn63":12,"pn64":12,"pn65":12,"pn66":13,"pn67":13,"pn68":13,"pn69":13,"pn70":14,"pn71":14,"pn72":14,"pn73":14,"pn74":15,"pn75":15,"pn76":15,"pn77":15,"pn78":15,"pn79":1,"pn80":1,"pn81":1,"pn82":1,"pn83":1,"pn84":1},"parts":[[1,5,"Давайте познакомимся","我们认识一下儿"],[6,10,"Мои друзья","我的朋友"],[11,15,"Я и моя семья","我和我的家"]],"n":{"sgu":566,"gram":119,"phon":82,"sents":179}};

/* Мелкие помощники, которыми пользуются все остальные файлы. Библиотек нет. */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// plural(5, 'слово', 'слова', 'слов') → 'слов'; count(5, …) → '5 слов'
const plural = (n, a, b, c) => { const m = n % 100, d = n % 10; return (m > 10 && m < 20) ? c : d === 1 ? a : (d >= 2 && d <= 4) ? b : c; };
const count = (n, a, b, c) => n + ' ' + plural(n, a, b, c);
const days = n => count(n, 'день', 'дня', 'дней');
const p2 = n => String(n).padStart(2, '0');
const calm = matchMedia('(prefers-reduced-motion: reduce)');           // «меньше движения» в системе
const later = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200));

/* Уроки и семестры. Уроки 16–30 зарезервированы: пока материалов нет, семестр показан как «готовится». */
const SEMS = [{ id: 1, t: '1 семестр', full: '2 курс, 1 семестр', from: 1, to: 15 }, { id: 2, t: '2 семестр', full: '2 курс, 2 семестр', from: 16, to: 30 }];
const LESSONS = META.lessons, NL = 15, LMAX = Math.max(...LESSONS.map(l => l.L));   // NL — уроков первого семестра (на это число рассчитан рейтинг), LMAX — последний урок с материалами
const LMETA = {}; LESSONS.forEach(l => { LMETA[l.L] = l; });
const semOf = L => (SEMS.find(s => L >= s.from && L <= s.to) || SEMS[0]).id;
const lessonsOf = sem => LESSONS.filter(l => semOf(l.L) === sem);

/* Прогресс ученика. Ключ hz5v1 и формат те же, что у старой страницы: обе читают одни и те же данные.
   Всё, что приходит из памяти браузера, облака или из файла, проходит cleanState: только ожидаемые ключи и границы. */
let quotaAt = 0;                                  // когда последний раз предупреждали о переполненной памяти
const mem = {};                                   // запасная память, если localStorage недоступен (приватный режим)
function lsGet(k){ try{ const v = localStorage.getItem(k); return v === null ? (mem[k] === undefined ? null : mem[k]) : v; }catch(e){ return mem[k] === undefined ? null : mem[k]; } }
const lsDel = k => { delete mem[k]; try{ localStorage.removeItem(k); }catch(e){} };
const lsJson = (k, d) => { try{ const v = JSON.parse(lsGet(k)); return v == null ? d : v; }catch(e){ return d; } };
const WCAP = 300;                                 // потолок «слов помню» в рейтинге (так записано в правилах Firestore)
const OLDTAB = { learn: ['words', 'learn'], quiz: ['practice', 'quiz'], build: ['practice', 'build'], voice: ['practice', 'voice'], write: ['words', 'write'] };
function trimWh57(h){ const ks = Object.keys(h).sort(); ks.slice(0, Math.max(0, ks.length - 12)).forEach(k => delete h[k]); }
// всё, что приходит из localStorage или из кода импорта, проходит проверку: только ожидаемые ключи и типы
const clampN = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
// ключи: w — слова, c — знаки, s — фразы, g — СГУ, gr — грамматика, pn — фонетика. До 24.12.2026 gr и pn здесь отбрасывались:
// после каждой перезагрузки срок повторения правил пропадал, хотя «Разминка» и «Повторение» на него рассчитывают.
function cleanProg(o){
  const out = {}; if(!o || typeof o !== 'object') return out; let n = 0;
  for(const k of Object.keys(o)){
    if(!/^(?:[wcsg]\d{3}|gr\d{2,3}|pn\d{2,3})$/.test(k)) continue; const p = o[k]; if(!p || typeof p !== 'object') continue;
    out[k] = { b: clampN(p.b, 6), d: clampN(p.d, 4e12), n: clampN(p.n, 1e6), c: clampN(p.c, 1e6) };
    // поля FSRS: s — стабильность и df — сложность (дробные числа), st — состояние, sp — шаг, lr — время последнего повторения
    if(Number.isFinite(p.s)){
      out[k].s = Math.max(0, Math.min(36500, p.s)); out[k].df = Number.isFinite(p.df) ? Math.max(0, Math.min(10, p.df)) : 5;
      out[k].st = clampN(p.st, 3); out[k].sp = Number.isFinite(p.sp) ? clampN(p.sp, 9) : null; out[k].lr = clampN(p.lr, 4e12);
    }
    if(++n > 3000) break;
  }
  return out;
}
function cleanMap(o, keyRe, f){
  const out = {}; if(!o || typeof o !== 'object') return out; let n = 0;
  for(const k of Object.keys(o)){ if(!keyRe.test(k)) continue; const v = f(o[k]); if(v !== null){ out[k] = v; if(++n > 3000) break; } }
  return out;
}
// site56: st.err = { id задания gram/phon/СГУ: время последней ошибки, мс } (не больше 60), st.errx = { id: время, когда ошибку исправили верным ответом }.
// errx нужен слиянию с облаком: запись, исправленная на одном устройстве, не «воскресает» с другого (побеждает большее время). Оба поля не больше 60 записей.
const ERR_RE = /^(gr\d{2,3}|pn\d{2}|g\d{3})$/, ERR_MAX = 60;
const isErrId = id => typeof id === 'string' && ERR_RE.test(id);
function trimErr(m){ const ks = Object.keys(m); if(ks.length > ERR_MAX) ks.sort((a, b) => m[b] - m[a]).slice(ERR_MAX).forEach(k => delete m[k]); return m; }   // при переполнении уходят самые старые
function cleanErr(o){
  const out = {}; if(!o || typeof o !== 'object' || Array.isArray(o)) return out; const lim = Date.now() + 5 * 60e3;   // время из будущего (больше 5 минут вперёд) отбрасываем
  for(const k of Object.keys(o)){ const v = o[k]; if(ERR_RE.test(k) && Number.isFinite(v) && v > 0 && v <= lim) out[k] = Math.floor(v); }
  return trimErr(out);
}
function cleanState(o){
  const s = {}; if(!o || typeof o !== 'object') return s;
  const pickIn = (v, set) => set.includes(v) ? v : undefined, bool = v => typeof v === 'boolean' ? v : undefined;
  let tab = o.tab, sw = o.sw, sp = o.sp;
  if(OLDTAB[tab]){ if(tab === 'learn' || tab === 'write') sw = OLDTAB[tab][1]; else sp = OLDTAB[tab][1]; tab = OLDTAB[tab][0]; }
  const put = (k, v) => { if(v !== undefined) s[k] = v; };
  put('tab', pickIn(tab, ['path', 'study', 'words', 'practice', 'topic', 'stats'])); put('theme', pickIn(o.theme, ['auto', 'light', 'dark'])); put('ls', pickIn(o.ls, ['hub', 'dict', 'learn', 'write', 'wlist', 'quiz', 'build', 'voice', 'topic', 'sit', 'theory', 'dialog13', 'roles13'])); put('sw', pickIn(sw, ['learn', 'write'])); put('sp', pickIn(sp, ['quiz', 'build', 'voice']));
  put('pm', pickIn(o.pm, ['on', 'off']));   // единый переключатель пиньиня
  put('deck', pickIn(o.deck, ['char', 'word'])); put('speed', pickIn(o.speed, ['s', 'm', 'n'])); put('voice', pickIn(o.voice, ['m', 'f'])); put('vf', pickIn(o.vf, ['f1', 'f4'])); put('vm', pickIn(o.vm, ['m6', 'm3', 'm5'])); put('qmode', pickIn(o.qmode, ['mix', 'py', 'tone', 'ru', 'hz', 'listen']));
  if(typeof o.scope === 'string' && /^(core|prog|all|opt|l[1-9]\d?)$/.test(o.scope)) s.scope = o.scope;
  ['tiles', 'extra', 'listenMode', 'auto', 'qhint', 'tcum', 'ruby', 'rr', 'sfx'].forEach(k => put(k, bool(o[k])));
  ['idx', 'widx'].forEach(k => { if(Number.isFinite(o[k])) s[k] = clampN(o[k], 999); });
  if(Number.isFinite(o.ttopic)) s.ttopic = Math.max(1, Math.min(5, Math.floor(o.ttopic)));
  if(o.act && typeof o.act.d === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.act.d)) s.act = { d: o.act.d, s: clampN(o.act.s, 86400) };
  if(typeof o.nick === 'string') s.nick = o.nick.replace(/[<>&"'`]/g, '').trim().slice(0, 20);
  if(typeof o.rate === 'boolean') s.rate = o.rate;
  if(o.wk && typeof o.wk.w === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.wk.w)) { s.wk = { w: o.wk.w, s: clampN(o.wk.s, 604800) }; if(Number.isFinite(o.wk.m) && o.wk.m > 0) s.wk.m = clampN(o.wk.m, WCAP); }   // m (site57) — слов помню на неделе
  if(o.ach) s.ach = cleanMap(o.ach, /^[a-z0-9]{2,12}$/, v => Number.isFinite(v) ? clampN(v, 4e12) : null);   // награды: id → время получения
  if(o.tl) s.tl = cleanMap(o.tl, /^[1-5]$/, v => v && typeof v === 'object' ? { s: clampN(v.s, 4), d: clampN(v.d, 4e12), p: clampN(v.p, 100) } : null);
  if(Number.isFinite(o.xp)) s.xp = clampN(o.xp, 1e7);
  if(Number.isFinite(o.open)) s.open = Math.max(-1, Math.min(99, Math.floor(o.open)));
  if(o.sk && typeof o.sk.d === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.d)) { s.sk = { d: o.sk.d, n: clampN(o.sk.n, 9999) }; if(typeof o.sk.f === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.sk.f)) s.sk.f = o.sk.f; }   // f (site57) — день, закрытый заморозкой
  if(o.wh){ const h = cleanMap(o.wh, /^\d{4}-\d{2}-\d{2}$/, v => v && typeof v === 'object' && v.s > 0 ? { s: clampN(v.s, 604800), m: clampN(v.m, WCAP) } : null); trimWh57(h); if(Object.keys(h).length) s.wh = h; }   // site57: прошлые недели
  if(Number.isFinite(o.reset) && o.reset > 0) s.reset = clampN(o.reset, 4e12);   // site44: метка сброса прогресса (мс)
  if(Number.isFinite(o._ts)) s._ts = o._ts;   // время последнего изменения — нужно для слияния с облаком
  if(o.prog) s.prog = cleanProg(o.prog);
  ['err', 'errx'].forEach(k => { if(o[k]){ const e = cleanErr(o[k]); if(Object.keys(e).length) s[k] = e; } });   // site56
  // «Списки» (письмо по памяти): wl = { id знака: { l — время последней верной попытки, f — неверной (мс), n — попыток, k — верных } }; wlm/wlk/wls/wlr — настройки экрана
  if(o.wl) s.wl = cleanMap(o.wl, /^c\d{3}$/, v => v && typeof v === 'object' && (v.l > 0 || v.f > 0) ? { l: clampN(v.l, 4e12), f: clampN(v.f, 4e12), n: clampN(v.n, 9999), k: clampN(v.k, 9999) } : null);
  if(Number.isFinite(o.sl) && o.sl >= 2) s.sl = Math.min(99, Math.floor(o.sl));   // «стартовый урок» после стартового теста: «Продолжить» ведёт с него (2–15)
  if([3, 5, 10, 15].includes(o.gm)) s.gm = o.gm;   // цель на день, минут (по умолчанию 6)
  if(o.er === true) s.er = true;   // «Отправлять автору отчёты об ошибках» (по желанию, выключено по умолчанию)
  if(Number.isFinite(o.nt)) s.nt = Math.max(0, Math.min(2, Math.floor(o.nt)));   // «Тоны в заданиях» (0–2)
  put('wlm', pickIn(o.wlm, ['py', 'ru', 'snd'])); put('wlg', pickIn(o.wlg, ['mi', 'tian', 'cell', 'none'])); put('wlt', pickIn(o.wlt, ['auto', 'paper'])); put('wlr', bool(o.wlr)); if(Number.isFinite(o.wlk)) s.wlk = Math.max(1, Math.min(NL, Math.floor(o.wlk))); if(Number.isFinite(o.wls)) s.wls = clampN(o.wls, 999); if(Number.isFinite(o.wlh)) s.wlh = clampN(o.wlh, 999);
  if(o.wr) s.wr = cleanMap(o.wr, /^[cw]\d{3}$/, v => Number.isFinite(v) ? clampN(v, 9999) : null);
  if(o.pt) s.pt = cleanMap(o.pt, /^\d{1,2}:(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu|test)$/, v => v && typeof v === 'object' ? { s: clampN(v.s, 3), n: clampN(v.n, 9999) } : null);
  if(o.pp) s.pp = cleanMap(o.pp, /^\d{1,2}:(intro|intro[2-4]|listen|sign|tone|gram|phon|sent|sgu)$/, v => { const c = Number.isFinite(v) ? clampN(v, 99) : 0; return c > 0 ? c : null; });   // v17: доли начатых разделов (0 и мусор не храним)
  if(o.tp) s.tp = cleanMap(o.tp, /^[a-z]{2,8}\|[0-9]\|[01]$/, v => v && typeof v === 'object' ? { best: clampN(v.best, 999), total: clampN(v.total, 999) } : null);
  return s;
}
const KNOWN = new Set(['deck', 'scope', 'tab', 'sw', 'sp', 'ls', 'idx', 'widx', 'prog', 'tiles', 'extra', 'listenMode', 'qmode', 'auto', 'qhint', 'tcum', 'ruby', 'rr', 'sfx', 'theme', 'pm', 'speed', 'voice', 'vf', 'vm', 'ttopic', 'act', 'nick', 'rate',
  'wk', 'ach', 'tl', 'xp', 'open', 'sk', 'wh', 'reset', '_ts', 'err', 'errx', 'wl', 'sl', 'gm', 'er', 'nt', 'wlm', 'wlg', 'wlt', 'wlr', 'wlk', 'wls', 'wlh', 'wr', 'pt', 'pp', 'tp']);
let st = { deck: 'char', scope: 'core', tab: 'path', sw: 'learn', sp: 'quiz', idx: 0, prog: {}, tiles: true, extra: false, listenMode: false, qmode: 'mix', auto: true };
let extraFields = {};                             // поля, которых эта версия не знает: не показываем, но и не теряем при записи
const notes = [];                                 // сообщения, которые нужно показать после запуска
(function loadState(){
  const raw = lsGet('hz5v1'); if(!raw) return;
  let o = null, bad = '';
  if(raw.length >= 2e6) bad = 'слишком большой'; else { try{ o = JSON.parse(raw); }catch(e){ bad = 'не читается'; } }
  if(bad){                                        // повреждённую запись сначала копируем (hz5bad, затем hz5bad2) и только потом начинаем с чистого листа
    let slot = '';
    try{ const k = localStorage.getItem('hz5bad') === null ? 'hz5bad' : 'hz5bad2'; localStorage.setItem(k, raw); if(localStorage.getItem(k) === raw) slot = k; }catch(e){}
    errLog('state', 'hz5v1 ' + bad + ', длина ' + raw.length + (slot ? ', копия ' + slot : ', копию сохранить не удалось'), 'load');
    notes.push(slot ? 'Сохранённый прогресс повреждён. Копия лежит в браузере, начинаем с чистого листа.' : 'Сохранённый прогресс повреждён, копию сохранить не удалось.');
    return;
  }
  if(!o || typeof o !== 'object' || Array.isArray(o)) return;
  if(lsGet('hz5pre2027') === null && raw.length > 200) lsSet('hz5pre2027', raw);   // копия прогресса до первого запуска новой страницы: для отката
  Object.keys(o).forEach(k => { if(!KNOWN.has(k)) extraFields[k] = o[k]; });
  Object.assign(st, cleanState(o));
})();
let saveT = null, onSave = null;                  // onSave ставит облако: отправить копию
let seenRaw = lsGet('hz5v1');                      // что лежало в памяти браузера, когда мы читали или писали в последний раз
function flushSave(){
  clearTimeout(saveT); saveT = null;
  const raw = lsGet('hz5v1'); if(raw && raw !== seenRaw) adopt(raw);   // за это время записала другая вкладка: сначала вливаем её прогресс
  let was = {}; try{ was = cleanState(JSON.parse(seenRaw)); }catch(e){}
  Object.keys(st).forEach(k => { if(plainSet(k, st[k]) && st[k] !== was[k]) mySet[k] = { was: was[k], t: Date.now() }; });
  seenRaw = JSON.stringify(Object.assign({}, extraFields, st)); lsSet('hz5v1', seenRaw);
}
/* Память браузера доходит до соседней вкладки не мгновенно: та может записать прогресс, ещё не увидев новую настройку.
   Поэтому 3 секунды помним, что было до нашей смены: если пришло именно старое значение, это опоздавшая запись, а не чужой выбор. */
const mySet = {}, plainSet = (k, v) => k !== 'xp' && k !== 'reset' && k !== '_ts' && !isObj(v);
/* Прогресс, записанный другой вкладкой этого же браузера. Слова, разделы и очки сливаем по тем же правилам, что и с облаком (12-merge.js);
   настройку берём у той вкладки, которая её изменила с последней общей записи (seenRaw); если изменили обе — у более поздней. Возвращает true, если здесь было что-то, чего нет в той записи. */
function adopt(raw){
  let o, src, base = {}; try{ src = JSON.parse(raw); o = cleanState(src); }catch(e){ return false; } try{ base = cleanState(JSON.parse(seenRaw)); }catch(e){} seenRaw = raw;
  let again = false;                              // пришла опоздавшая запись: нашу настройку нужно записать ещё раз
  const who = lsGet('hz5uid'), alien = !!(owner && who && who !== owner), newer = (o._ts || 0) > (st._ts || 0);   // alien: в другой вкладке вошёл другой человек
  const mine = JSON.stringify(st), ahead = (st._ts || 0) > (o._ts || 0), m = alien ? o : mergeState(st, o); if(alien) owner = who;
  new Set(Object.keys(st).concat(Object.keys(o))).forEach(k => { if(!plainSet(k, st[k]) || isObj(o[k])) return;
    const p = mySet[k], late = !alien && p && o[k] === p.was && o[k] !== st[k] && Date.now() - p.t < 3000; if(late) again = true;
    const from = alien || (!late && o[k] !== base[k] && (st[k] === base[k] || newer)) ? o : st; if(k in from) m[k] = from[k]; else delete m[k]; });
  Object.keys(st).forEach(k => { if(!(k in m)) delete st[k]; }); Object.assign(st, m); st.prog = st.prog || {}; st._ts = Math.max(st._ts || 0, o._ts || 0);
  Object.keys(src).forEach(k => { if(!KNOWN.has(k) && (alien || !(k in extraFields))) extraFields[k] = src[k]; });
  if(JSON.stringify(st) !== mine && adopted) adopted();
  const sig = x => JSON.stringify(Object.keys(x).filter(k => k !== '_ts' && (ahead || k === 'xp' || isObj(x[k]))).sort().map(k => [k, isObj(x[k]) ? Object.keys(x[k]).sort().map(i => [i, x[k][i]]) : x[k]]));
  return again || sig(cleanState(JSON.parse(JSON.stringify(st)))) !== sig(o);
}
let adopted = null;                               // экран ставит сюда перерисовку
function saveLocal(){ if(!saveT) saveT = setTimeout(flushSave, 300); }
function save(){ st._ts = Date.now(); saveLocal(); if(onSave) onSave(); }
addEventListener('pagehide', () => { if(saveT) flushSave(); });
document.addEventListener('visibilitychange', () => { if(document.hidden && saveT) flushSave(); });
// запись другой вкладки вливаем сразу; если у нас есть что добавить, пишем общий результат. Страница, возвращённая из кеша «Назад», событий не получала — сверяемся при показе
addEventListener('storage', e => { if(e.key === 'hz5v1' && e.newValue && e.newValue !== seenRaw && adopt(e.newValue)) saveLocal(); });
addEventListener('pageshow', e => { if(!e.persisted) return; const raw = lsGet('hz5v1'); if(raw && raw !== seenRaw && adopt(raw)) saveLocal(); });

/* Журнал ошибок: последние 20 записей, только на устройстве (hz5err). */
function errLog(kind, msg, where){
  try{
    const a = lsJson('hz5err', []), m = String(msg === undefined ? 'без текста' : msg).slice(0, 300), last = a[a.length - 1];
    if(last && last.k === kind && last.m === m) last.n = (last.n || 1) + 1; else a.push({ t: new Date().toISOString().slice(0, 19), k: kind, m, w: String(where || '').slice(0, 120) });
    while(a.length > 20){ const i = a.findIndex(x => x.k !== 'state' && x.k !== 'storage'); a.splice(i < 0 ? 0 : i, 1); }
    lsSet('hz5err', JSON.stringify(a));
  }catch(e){}
  if(kind === 'error' || kind === 'promise') sendError(msg, where);
}
addEventListener('error', e => { if(e.message) errLog('error', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno); });
addEventListener('unhandledrejection', e => errLog('promise', e.reason && e.reason.message || e.reason, ''));

/* Запись. Прогресс важнее снимков незаконченных занятий: если места не хватило, удаляем снимки и пишем ещё раз. */
function lsSet(k, v){
  mem[k] = v;
  try{ localStorage.setItem(k, v); return true; }catch(e){}
  if(k !== 'hz5v1') return false;
  try{ ['hz5rs2', 'hz5rs', 'hz5bak'].forEach(x => localStorage.removeItem(x)); localStorage.setItem(k, v); return true; }catch(e){}
  if(Date.now() - quotaAt > 60000){
    quotaAt = Date.now(); let dead = false;
    try{ localStorage.setItem('hz5t', '1'); localStorage.removeItem('hz5t'); }catch(e){ dead = !/quota/i.test(String(e && (e.name + e.message))); }
    if(typeof toast === 'function') toast(dead ? 'В этом режиме браузер ничего не сохраняет: прогресс живёт, пока открыта вкладка.' : 'Память браузера заполнена: прогресс может не сохраниться. Освободи место или войди через Google.');
  }
  return false;
}

/* Семестр: выбор и место, где остановился, хранятся отдельно (hz5sem), чтобы старая страница их не стёрла.
   Прогресс уроков семестру не принадлежит: он привязан к номеру урока, поэтому семестры не могут испортить друг другу данные. */
const semState = (() => { const o = lsJson('hz5sem', null) || {}; return { v: 1, cur: o.cur === 2 ? 2 : 1, last: o.last && typeof o.last === 'object' ? o.last : {} }; })();
const semSave = () => lsSet('hz5sem', JSON.stringify(semState));
function setSem(id){ semState.cur = id === 2 ? 2 : 1; semSave(); }
function setLastLesson(L){ if(!LMETA[L]) return; semState.last[semOf(L)] = L; st.open = Math.min(L, NL); semSave(); saveLocal(); }
const curSem = () => lessonsOf(semState.cur).length ? semState.cur : 1;   // семестр для занятий: пока во втором уроков нет, занимаемся по первому

/* Планировщик повторений FSRS и состояние памяти слова. Перенесён без изменений из src/js/036, 037, 012, 042: расчёт сроков обязан совпадать со старой страницей. */
const FS = {
  w: [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542],
  DR: 0.9,                              // нужная вероятность вспомнить к моменту повтора
  LS: [60e3, 600e3], RS: [600e3],       // шаги обучения (1 мин, 10 мин) и переучивания (10 мин)
  DAY: 864e5, MAXI: 36500,
};
FS.DECAY = -FS.w[20];
FS.FACTOR = Math.pow(0.9, 1 / FS.DECAY) - 1;
const fsClampD = d => Math.min(Math.max(d, 1), 10);
const fsClampS = s => Math.max(s, 0.001);
const fsInitS = r => fsClampS(FS.w[r - 1]);
const fsInitD = (r, clamp) => { const d = FS.w[4] - Math.exp(FS.w[5] * (r - 1)) + 1; return clamp ? fsClampD(d) : d; };
const fsInterval = s => Math.min(FS.MAXI, Math.max(1, Math.round(s / FS.FACTOR * (Math.pow(FS.DR, 1 / FS.DECAY) - 1))));
const fsShortS = (s, r) => {
  let inc = Math.exp(FS.w[17] * (r - 3 + FS.w[18])) * Math.pow(s, -FS.w[19]);
  if(r >= 2) inc = Math.max(inc, 1);
  return fsClampS(s * inc);
};
const fsNextD = (d, r) => {
  const delta = -(FS.w[6] * (r - 3)), arg2 = d + (10 - d) * delta / 9, arg1 = fsInitD(4, false);
  return fsClampD(FS.w[7] * arg1 + (1 - FS.w[7]) * arg2);
};
const fsR = (c, now) => { const t = Math.max(0, Math.floor((now - c.lr) / FS.DAY)); return Math.pow(1 + FS.FACTOR * t / c.s, FS.DECAY); };
const fsNextS = (c, r, now) => {
  const D = c.df, S = c.s, R = fsR(c, now);
  if(r === 1){
    const lt = FS.w[11] * Math.pow(D, -FS.w[12]) * (Math.pow(S + 1, FS.w[13]) - 1) * Math.exp((1 - R) * FS.w[14]);
    const st = S / Math.exp(FS.w[17] * FS.w[18]);
    return fsClampS(Math.min(lt, st));
  }
  const hp = r === 2 ? FS.w[15] : 1, eb = r === 4 ? FS.w[16] : 1;
  return fsClampS(S * (1 + Math.exp(FS.w[8]) * (11 - D) * Math.pow(S, -FS.w[9]) * (Math.exp((1 - R) * FS.w[10]) - 1) * hp * eb));
};
/* Одно повторение. Возвращает { c: новая карточка, due: когда показать снова (мс) }. Исходную карточку не меняет. */
function fsReview(c0, r, now){
  const c = Object.assign({ s: null, df: null, st: 1, sp: 0, lr: null }, c0);
  const dsl = c.lr != null ? Math.floor((now - c.lr) / FS.DAY) : null;
  let iv;
  const toReview = () => { c.st = 2; c.sp = null; iv = fsInterval(c.s) * FS.DAY; };
  if(c.st === 2){
    c.s = (dsl != null && dsl < 1) ? fsShortS(c.s, r) : fsNextS(c, r, now);
    c.df = fsNextD(c.df, r);
    if(r === 1 && FS.RS.length){ c.st = 3; c.sp = 0; iv = FS.RS[0]; } else toReview();
  } else {
    const steps = c.st === 1 ? FS.LS : FS.RS;
    if(c.st === 1 && (c.s == null || c.df == null)){ c.s = fsInitS(r); c.df = fsInitD(r, true); }
    else if(dsl != null && dsl < 1){ c.s = fsShortS(c.s, r); c.df = fsNextD(c.df, r); }
    else { c.s = fsNextS(c, r, now); c.df = fsNextD(c.df, r); }
    if(steps.length === 0 || (c.sp >= steps.length && r >= 2)) toReview();
    else if(r === 1){ c.sp = 0; iv = steps[0]; }
    else if(r === 2){ iv = (c.sp === 0 && steps.length === 1) ? steps[0] * 1.5 : (c.sp === 0 && steps.length >= 2) ? (steps[0] + steps[1]) / 2 : steps[c.sp]; }
    else if(r === 3){ if(c.sp + 1 === steps.length) toReview(); else { c.sp++; iv = steps[c.sp]; } }
    else toReview();
  }
  c.lr = now;
  return { c, due: now + iv };
}


const INTERVALS = [0, 3*60e3, 30*60e3, 6*3600e3, 24*3600e3, 3*24*3600e3, 7*24*3600e3];
const isWordId = id => typeof id === 'string' && id[0] === 'w';
function fmtIv(ms){
  if(ms < 90e3) return '1 мин';
  if(ms < 3600e3) return Math.round(ms / 60e3) + ' мин';
  if(ms < 86400e3) return Math.round(ms / 3600e3) + ' ч';
  return Math.round(ms / 864e5) + ' дн';
}
function cardOf(p){
  if(!p || (p.s == null && !p.n)) return {};                       // новое слово
  if(p.s != null) return { s: p.s, df: p.df, st: p.st, sp: p.sp, lr: p.lr };
  const days = Math.max(1, (INTERVALS[p.b] || 864e5) / 864e5);       // прогресс из старой версии (коробки Лейтнера) переводим в FSRS
  return { s: days, df: 5, st: 2, sp: null, lr: Math.min(Date.now(), (p.d || Date.now()) - days * 864e5) };
}
const lvl = c => c.st !== 2 ? 0 : c.s < 2 ? 1 : c.s < 5 ? 2 : c.s < 14 ? 3 : c.s < 45 ? 4 : c.s < 120 ? 5 : 6;
const KNOW_DAYS = 3;
function memState(id){
  const p = st.prog[id]; if(!p) return 'new';
  const c = cardOf(p);                                  // cardOf — из new.js: прогресс → карточка планировщика
  return (c.st === 2 && c.s >= KNOW_DAYS) ? 'know' : 'learn';
}
// замена старой stat(): раньше «выучено» = 3-я «коробка» (≥ 5 дней), поэтому после первого дня всегда было 0
function stat(items){
  let nw = 0, lrn = 0, kn = 0;
  items.forEach(i => { const m = memState(i.id); if(m === 'new') nw++; else if(m === 'know') kn++; else lrn++; });
  return { nw, lrn, kn, n: items.length };
}

/* Пиньинь: разбор слогов, тоны, сандхи, проверка ввода. Перенесён из src/js/013, 076, 015, 098. */
const HZ_RE = /[\u3400-\u9fff]/, isChar = it => !!it && !it.tokens && it.id[0] === 'c', pyOf = it => it.disp || it.py;
const MARK = {};
[['a','āáǎà'],['e','ēéěè'],['i','īíǐì'],['o','ōóǒò'],['u','ūúǔù'],['v','ǖǘǚǜ']].forEach(([b, s]) => [...s].forEach((c, k) => MARK[c] = [b, k + 1]));
function parseSyl(s){
  let b = '', t = 0;
  for(const ch of s.toLowerCase()){ if(MARK[ch]){ b += MARK[ch][0]; t = MARK[ch][1]; } else b += ch; }
  return { b: b.replace(/ü/g, 'v'), t };
}
// Only apply character-specific readings where each syllable has a known character.
function toneCharacters(it){
  const parts = it.tokens ? it.tokens.map(hz => wByHz[hz]) : [it];
  return parts.flatMap(part => {
    const chars = Array.from(part.hz || '');
    const count = sylListOf(part).length;
    return chars.length === count && chars.every(c => /[\u3400-\u9fff]/.test(c))
      ? chars : Array(count).fill(null);
  });
}
function allowedTones(P, i, chars){
  const {b, t} = P[i], next = P[i + 1]?.t, tones = new Set([t]);
  if(t === 3 && next === 3) tones.add(2);
  if(chars?.[i] === '不' && b === 'bu' && [2, 4].includes(t) && next === 4){
    tones.add(2); tones.add(4);
  }
  if(chars?.[i] === '一' && b === 'yi' && [1, 2, 4].includes(t) && next){
    tones.add(1); tones.add(next === 4 ? 2 : 4);
  }
  return tones;
}
function variants(sylList, chars){
  const P = sylList.map(parseSyl); let res = [''];
  P.forEach((p, i) => {
    const o = allowedTones(P, i, chars);
    const nx = []; res.forEach(r => o.forEach(t => nx.push(r + p.b + (t ? t : '')))); res = nx.slice(0, 512);
  });
  return res;
}
function sylListOf(it){
  if(it.tokens) return [].concat(...it.tokens.map(t => wByHz[t].syl));
  if(isChar(it)) return [it.py];
  return it.syl;
}
// Разбор ввода: letters — только латинские буквы (ü → v), tones[i] — тон, найденный на i-й букве.
// Знак тона стоит на гласной (nǐ), цифра — после слога (ni3): цифра «прилипает» к последней букве перед ней.
function parseInput11(s){
  const letters = [], tones = []; let last = -1;
  const src = String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/u:/g, 'v');
  for(const ch of src){
    if(MARK[ch]){ letters.push(MARK[ch][0]); tones.push(MARK[ch][1]); last = letters.length - 1; }
    else if(ch === 'ü'){ letters.push('v'); tones.push(0); last = letters.length - 1; }
    else if(ch >= 'a' && ch <= 'z'){ letters.push(ch); tones.push(0); last = letters.length - 1; }
    else if(ch >= '0' && ch <= '5'){ if(last >= 0 && !tones[last]) tones[last] = ch === '0' ? 5 : +ch; }
    // всё остальное (пробел, точка, запятая, апостроф, дефис, кавычки, ！？…) — просто разделитель
  }
  return { letters: letters.join(''), tones };
}
// Сопоставление с ожидаемыми слогами: идём по эталону слог за слогом и ищем его буквы в вводе.
// Возвращает: marks[i] = 'ok' (слог и тон верны) | 'tone' (буквы верны, тон нет) | 'bad'; extra — лишние буквы в конце.
function alignSyl11(sylList, input, chars){
  const P = sylList.map(parseSyl), u = parseInput11(input), L = u.letters, marks = [];
  let pos = 0;
  for(let i = 0; i < P.length; i++){
    const b = P[i].b, hit = L.startsWith(b, pos);
    if(hit){
      let t = 0; for(let k = pos; k < pos + b.length; k++) if(u.tones[k]){ t = u.tones[k]; break; }
      if(t === 5) t = 0;                                   // «5» и «0» = нейтральный тон
      const want = allowedTones(P, i, chars);
      // нейтральный тон (в эталоне 0): цифра/знак необязательны; тон 1–4 в эталоне: без тона — «буквы верные, тон нет»
      marks.push(want.has(t) ? 'ok' : 'tone'); pos += b.length;
    } else {
      // слог не найден: пробуем «пересинхронизироваться» — следующий слог эталона может стоять чуть дальше (лишняя/потерянная буква)
      marks.push('bad');
      const nb = P[i + 1] && P[i + 1].b;
      if(nb){ const j = L.indexOf(nb, pos); if(j >= 0 && j - pos <= b.length + 2) pos = j; else pos = Math.min(L.length, pos + b.length); }
    }
  }
  const rest = L.slice(pos), extra = rest ? Math.max(1, (rest.match(/[aeiouv]+/g) || []).length) : 0;   // лишнее в конце — считаем в слогах
  const lettersOk = marks.every(m => m !== 'bad') && extra === 0;
  return { E: sylList, marks, extra, lettersOk, good: lettersOk && marks.every(m => m === 'ok') };
}
// Эталон иероглифами (без знаков препинания)
const expectedHz11 = it => (it.tokens ? it.tokens.join('') : String(it.hz || '')).replace(/[^\u3400-\u9fff]/g, '');
const onlyHz11 = s => [...String(s)].filter(c => HZ_RE.test(c)).join('');
// Упражнение «По памяти» (stRecall) использует checkPy: ok | tone | bad.
function checkPy(it, input){
  const v = String(input == null ? '' : input).trim(); if(!v) return 'bad';
  if(HZ_RE.test(v)) return onlyHz11(v) === expectedHz11(it) ? 'ok' : 'bad';   // написал знаками — это тоже правильный ответ
  const r = alignSyl11(sylListOf(it), v, toneCharacters(it));
  return r.good ? 'ok' : (r.lettersOk ? ((st.nt || 0) >= 1 ? 'ok' : 'tone') : 'bad');   // st.nt ≥ 1: буквы верны, тон не проверяем
}
// «Диктовка»: слоги — по эталону, а не по пробелам, поэтому «ni3hao3» и «nǐhǎo» тоже читаются.
function checkSyl(s, input){
  const r = alignSyl11(sylListOf(s), input, toneCharacters(s));
  return { E: r.E, marks: r.marks, extra: r.extra, good: r.good };
}
// Знаки в диктовке: сравниваем по наибольшей общей подпоследовательности, а не «позиция в позицию»:
// пропущенный или лишний знак больше не сдвигает и не «краснит» всё остальное предложение.
function checkHzIn(s, input){
  const want = [...expectedHz11(s)], got = [...onlyHz11(input)];
  const n = want.length, m = got.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) D[i][j] = want[i] === got[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const marks = new Array(n).fill('bad'); let i = 0, j = 0;
  while(i < n && j < m){ if(want[i] === got[j]){ marks[i] = 'ok'; i++; j++; } else if(D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  const lcs = D[0][0];
  return { E: want, marks, extra: Math.max(0, m - lcs), good: lcs === n && m === n, hz: true };
}
// знак тона над слогом: b = основа, t = тон 1..4
function markSyl(b, t){
  const s = b.replace(/v/g, 'ü'); if(!t) return s;
  let k = -1; const V = 'aeiouü';
  if(s.includes('a')) k = s.indexOf('a'); else if(s.includes('e')) k = s.indexOf('e'); else if(s.includes('ou')) k = s.indexOf('ou');
  else for(let i = s.length - 1; i >= 0; i--) if(V.includes(s[i])){ k = i; break; }
  if(k < 0) return s;
  const base = s[k] === 'ü' ? 'v' : s[k];
  const rep = Object.keys(MARK).find(c => MARK[c][0] === base && MARK[c][1] === t);
  return s.slice(0, k) + rep + s.slice(k + 1);
}
// варианты «какой тон верный»: те же слоги, но с другими тонами
function toneOptions(it){
  let P; try{ P = sylListOf(it).map(parseSyl); }catch(e){ return null; }
  if(P.length > 3 || P.every(p => !p.t)) return null;
  const good = variants(sylListOf(it), toneCharacters(it));
  const dig = ts => P.map((p, i) => p.b + (ts[i] || '')).join('');
  const show = ts => P.map((p, i) => markSyl(p.b, ts[i])).join(' ');
  const base = P.map(p => p.t); const cand = [];
  P.forEach((p, i) => { if(!p.t) return; [1, 2, 3, 4].forEach(x => { if(x !== p.t){ const ts = base.slice(); ts[i] = x; if(!good.includes(dig(ts))) cand.push(ts); } }); });
  if(cand.length < 2) return null;
  const pick = shuffle(cand).slice(0, 3);
  return shuffle([{ ok: true, show: show(base), dig: P.map((p, i) => p.b + (base[i] || '')).join(' ') }]
    .concat(pick.map(ts => ({ ok: false, show: show(ts), dig: P.map((p, i) => p.b + (ts[i] || '')).join(' ') }))));
}
// --- пиньинь цифрами ---
function digits27(syl){          // 'nǐ' → 'ni3', 'qi' → 'qi', 'nǚ' → 'nv3'
  const d = String(syl).normalize('NFD');
  const tone = /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0;
  const letters = d.toLowerCase().replace(/u\u0308[\u0300-\u0304\u030c]?/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return letters + (tone || '');
}
function norm27(s){              // что ввёл ученик → сравнимая строка (без пробелов; ü = v = u:; цифры 0 и 5 = лёгкий тон = без цифры)
  return String(s).toLowerCase().normalize('NFC').replace(/ü/g, 'v').replace(/u:/g, 'v').replace(/[\s.'’\-·,]/g, '').replace(/[05]/g, '');
}

/* Содержание курса. Файл course.*.json загружается после первого показа страницы; экраны, которым он нужен, ждут needCourse().
   Здесь же индексы: слово по id и по иероглифам, фраза по id, где слово встречается. */
let D = null, WORDS = [], CHARS = [], SENTS = [], WORD_DECK = [], GRAM = [], PHON = [], SG = [], THEORY = [], DIALOGS = [], ANA = {}, LIT = {}, TPY = {};
const [wById, wByHz, cByHz, cById, sById, eById] = Array.from({ length: 6 }, () => Object.create(null));   // без прототипа: адрес #/word/constructor не должен находить «слово»
const isPlain = w => w.kind !== 'name' && w.kind !== 'sample';
let coursePromise = null;
function needCourse(){
  if(coursePromise) return coursePromise;
  return coursePromise = getJson(FILES.course).then(setCourse).catch(e => { coursePromise = null; throw e; });
}
// загрузка с двумя повторами: на мобильной сети первый запрос часто обрывается
async function getJson(url, tries, ms){
  for(let i = 0; ; i++){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 45000);   // зависшее соединение не должно держать экран вечно
    try{ const r = await fetch(url, { signal: ctl.signal }); if(!r.ok) throw new Error('http ' + r.status); return await r.json(); }
    catch(e){ if(ctl.signal.aborted) e = new Error('timeout'); if(i >= (tries == null ? 2 : tries)) throw e; await new Promise(z => setTimeout(z, 600 * (i + 1))); }
    finally{ clearTimeout(t); }
  }
}
function setCourse(o){
  D = o; WORDS = o.words; CHARS = o.chars; SENTS = o.sents; GRAM = o.gram; PHON = o.phon; SG = o.sgu; THEORY = o.theory; DIALOGS = o.dialogs; ANA = o.ana; LIT = o.lit; TPY = o.tpy;
  WORDS.forEach(w => { wById[w.id] = w; wByHz[w.hz] = w; });
  CHARS.forEach(c => { cById[c.id] = c; cByHz[c.hz] = c; });
  SENTS.forEach(s => { s.L = Math.max(...s.tokens.map(t => wByHz[t].L)); sById[s.id] = s; });
  GRAM.concat(PHON, SG).forEach(e => { eById[e.id] = e; });
  WORDS.forEach(w => { if(!TPY[w.hz]) TPY[w.hz] = w.disp; });
  WORD_DECK = WORDS.filter(w => w.kind !== 'sample');
  return o;
}
const byId = id => wById[id] || cById[id] || sById[id] || null;
const lessonWords = L => WORD_DECK.filter(w => w.L === L && isPlain(w));
const lessonNames = L => WORDS.filter(w => w.L === L && w.kind === 'name');
const lessonGram = L => GRAM.filter(e => e.L === L), lessonPhon = L => PHON.filter(e => e.L === L), lessonSgu = L => SG.filter(e => e.L === L);
const lessonSents = L => SENTS.filter(s => !s.dup && s.L === L);
const lessonTheory = (L, stage) => THEORY.filter(a => a.L === L && (stage == null || (D.thstage[a.id] ?? 2) === stage));
const dialogOf = L => DIALOGS.find(d => d.L === L && d.lines && d.lines.length) || null;
const poolUpTo = L => { const p = WORD_DECK.filter(w => w.L <= L && isPlain(w)); return p.length >= 8 ? p : WORD_DECK.filter(isPlain); };

/* Текст → слова по словарю курса (самое длинное совпадение), у каждого слова его пиньинь. */
function pyTok(t){ const w = wByHz[t]; if(w) return w.disp; if(TPY[t]) return TPY[t]; const c = cByHz[t]; return c ? c.py : ''; }
function segHz(text){
  const a = [...text], out = []; let i = 0;
  while(i < a.length){
    let hit = null;
    for(let L = Math.min(5, a.length - i); L > 0; L--){ const s = a.slice(i, i + L).join(''); if(wByHz[s] || TPY[s] || (L === 1 && cByHz[s])){ hit = s; break; } }
    if(hit){ out.push([hit, pyTok(hit)]); i += [...hit].length; } else { out.push([a[i], '']); i++; }
  }
  return out;
}
const normHz = t => String(t).replace(/[，。？！、,.?!\s]/g, '');
// до трёх фраз учебника с этим словом: сначала законченные, из учебника, короткие
function examplesFor(it){
  if(!it || it.tokens || !it.hz) return [];
  const seen = new Set();
  return SENTS.filter(s => !s.dup && s.hz.includes(it.hz))
    .sort((a, b) => (/[。？！?!]$/.test(a.hz) ? 0 : 1) - (/[。？！?!]$/.test(b.hz) ? 0 : 1) || (a.kind === 'book' ? 0 : 1) - (b.kind === 'book' ? 0 : 1) || a.hz.length - b.hz.length)
    .filter(s => !seen.has(s.hz) && seen.add(s.hz)).slice(0, 3);
}
// разбор: у знака — состав, смысл, звук, как запомнить; у слова — значения знаков. Возвращает пары [подпись, html]
function analysis(it){
  if(!it || it.tokens) return [];
  const a = ANA[it.hz], name = x => `<span class="zh">${esc(x)}</span>` + (D.kru[x] ? ' ' + esc(D.kru[x]) : ''), rows = [];
  if(a){
    if(a.parts && !(a.sem || a.ph)) rows.push(['Состав', a.parts.map(name).join(' + ')]);
    if(a.sem) rows.push(['Смысл', name(a.sem)]);
    if(a.ph) rows.push(['Звучание', name(a.ph) + ', читается похоже']);
    if(a.hint) rows.push(['Как запомнить', zhWrap(a.hint)]);
    if(a.rad && !(a.parts && a.parts.includes(a.rad)) && a.rad !== a.sem) rows.push(['Ключ', name(a.rad)]);
  } else if(it.hz.length > 1){
    const cs = [...it.hz]; if(cs.every(c => cByHz[c])) [...new Set(cs)].forEach(c => rows.push([`<span class="zh">${esc(c)}</span>`, py(cByHz[c].py) + ' ' + esc(LIT[c] ? LIT[c].m : cByHz[c].ru)]));
  }
  return rows;
}
const whyFor = hz => D.why.filter(w => new RegExp(w[0]).test(hz)).slice(0, 2);

/* Поиск: иероглифы, русское значение, пиньинь без тонов («lanqiu»). */
const bare = s => String(s).normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
function findItems(q, n){
  q = q.trim().toLowerCase(); if(!q) return [];
  const b = bare(q), hz = HZ_RE.test(q), out = [];
  const rank = w => {
    if(hz) return w.hz === q ? 0 : w.hz.startsWith(q) ? 1 : w.hz.includes(q) ? 2 : 9;
    if(b){ const p = bare(pyOf(w)); return p === b ? 0 : p.startsWith(b) ? 1 : (b.length > 2 && p.includes(b)) ? 3 : 9; }
    const r = w.ru.toLowerCase(); return r === q ? 0 : r.startsWith(q) ? 1 : r.includes(q) ? 3 : 9;
  };
  WORD_DECK.concat(CHARS.filter(c => !wByHz[c.hz])).forEach(w => { const r = rank(w); if(r < 9) out.push([r + w.L / 100, w]); });
  return out.sort((x, y) => x[0] - y[0]).slice(0, n || 12).map(x => x[1]);
}

/* Подбор неверных вариантов: похожее звучание, общие знаки, общие части знаков. Перенесён из src/js/015, 070, 077, 038. */
const GROUPS = ['一二三四五六七八九十两几', '汉英俄法西语文', '我你他她们', '爸妈', '羽毛球篮打', '这那哪', '马妈吗玛', '明朋', '妮尼', '今天日', '快乐高兴祝', '好早晚', '谁什么哪', '学校师教练同', '在里', '蛋糕吃', '听音乐'];
const nStr = it => it.sc || (cByHz[it.hz] || {}).sc || 0;
// насколько предмет b похож на a: звучание, общие знаки, группа по смыслу, число черт
function sim(a, b){
  let s = 0;
  const A = sylListOf(a).map(parseSyl), B = sylListOf(b).map(parseSyl);
  const sameBase = A.length === B.length && A.every((p, i) => p.b === B[i].b);
  if(sameBase) s += 6;
  if(A[0].b === B[0].b) s += 2;
  if(A[A.length - 1].b === B[B.length - 1].b) s += 1;
  if(A.length === B.length && A.every((p, i) => p.t === B[i].t)) s += 1;
  const ca = [...a.hz], cb = [...b.hz];
  if(ca.some(c => cb.includes(c))) s += 4;
  GROUPS.forEach(g => { if(ca.some(c => g.includes(c)) && cb.some(c => g.includes(c))) s += 4; });
  if(a.hz.length === 1 && b.hz.length === 1 && Math.abs(nStr(a) - nStr(b)) <= 1) s += 2;
  if(a.hz.length === b.hz.length) s += 1;
  if(a.L === b.L) s += 1;
  return s;
}
// «Одинаково звучат» = одинаковый пиньинь с тоном (他 и 她: tā). Знаки у таких слов разные, но на слух их не различить.
const snd10 = it => String(it && !it.tokens ? (it.disp || it.py || '') : '').toLowerCase().replace(/[\s'’\-·]/g, '');
const sameSnd10 = (a, b) => { const x = snd10(a), y = snd10(b); return !!x && x === y; };
// Хитрость: у «омофона» ключ такой же, как у правильного ответа, а генератор пропускает варианты с уже виденным ключом.
const noHom10 = (it, key) => key(it) !== it.hz ? key : (x => (x.id !== it.id && sameSnd10(it, x)) ? key(it) : key(x));
// То же для слов урока (пул задан). Прежние слои distW10 → distW сведены в одну функцию.
// Одно и то же значение: 店 и 商店 — «магазин», 姥姥 и 外婆 — «бабушка со стороны матери». Пояснения в скобках не считаем: по ним верный ответ не выбрать.
const sense10 = {}, senses = it => sense10[it.id] || (sense10[it.id] = String(it.ru || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,/]| или /).map(x => x.trim().replace(/[!?.…]+$/, '')).filter(Boolean));
const sameMean = (a, b) => { const B = senses(b); return senses(a).some(x => B.includes(x)); };
// ear — вопрос на слух: слова, которые звучат одинаково (他 и 她), рядом не ставим, даже если варианты — переводы
function distW(it, n, pool, key, ear){
  key = noHom10(it, key);
  const sc = pool.filter(x => x.id !== it.id && !sameMean(it, x) && !(ear && sameSnd10(it, x))).map(x => ({ x, s: sim(it, x) + Math.random() * 2.5 })).sort((a, b) => b.s - a.s);
  const seen = new Set([key(it)]), out = [];
  for(const { x } of sc){ const k = key(x); if(!seen.has(k)){ seen.add(k); out.push(x); if(out.length === n) break; } }
  return out;
}
const TWIN11 = new Set(['他', '她', '它']);
const twinKey11 = hz => [...hz].map(c => TWIN11.has(c) ? '他' : c).join('');
const hasTwin11 = hz => [...hz].some(c => TWIN11.has(c));
const baseSyl11 = w => { try{ return sylListOf(w).map(x => parseSyl(x).b).join(''); }catch(e){ return ''; } };
// компоненты знака: из разбора (rad, parts) + сам знак как компонент других знаков
const comps11 = ch => { const a = (ANA[ch]) || {}; const s = new Set(a.parts || []); if(a.rad) s.add(a.rad); return s; };
function shape11(x, y){
  // x, y — слова (строки иероглифов); берём лучшую пару знаков
  let best = 0;
  for(const a of x) for(const b of y){
    let s = 0;
    if(a === b) s = 3;                                                   // один и тот же знак внутри разных слов
    else {
      const A = comps11(a), B = comps11(b);
      if(B.has(a) || A.has(b)) s = 2.4;                                  // 也 внутри 他/她, 马 внутри 吗/妈, 门 внутри 们
      else {
        const pa = (ANA[a] || {}).ph, pb = (ANA[b] || {}).ph;
        if(pa && pa === pb) s = 2.2;                                       // один и тот же «звуковой» компонент: 吗/妈/玛 — 马
        else { let share = 0; A.forEach(c => { if(B.has(c)) share++; }); if(share) s = 1.2 + Math.min(1, share * 0.4); }
      }
    }
    if(s > best) best = s;
  }
  return best;
}
function distract11(target, phraseTokens, pool, n, already){
  const tw = wByHz[target]; if(!tw) return [];
  const used = new Set(phraseTokens), tb = baseSyl11(tw), tk = twinKey11(target);
  const sc = pool.filter(x => !used.has(x.hz) && twinKey11(x.hz) !== tk && !(hasTwin11(target) && hasTwin11(x.hz)) && !sameMean(tw, x) && (tw.kind === 'name') === (x.kind === 'name'))
    .map(x => {
      let s = shape11(target, x.hz) * 3;                                // внешнее сходство важнее всего
      if(tb && baseSyl11(x) === tb) s += 2.5;                           // тот же слог (тон другой)
      s += x.hz.length === target.length ? 1.5 : -1;                    // та же длина
      const dl = Math.abs((x.L || 0) - (tw.L || 0)); s += dl === 0 ? 1 : dl === 1 ? 0.5 : 0;   // та же сложность
      return { x, s: s + Math.random() * 1.2 };
    }).sort((a, b) => b.s - a.s);
  const out = [], seen = new Set(); let twinTaken = (already || []).some(hasTwin11);   // 他 и 她 вместе в одном наборе — нечестно
  for(const { x } of sc){
    if(seen.has(x.hz) || (twinTaken && hasTwin11(x.hz))) continue;
    seen.add(x.hz); out.push(x.hz); if(hasTwin11(x.hz)) twinTaken = true; if(out.length === n) break;
  }
  return out;
}
// пул кандидатов для слова: имя ↔ имя, обычное слово — из уроков не дальше Lmax + слова этого же топика
function pool11(tw, Lmax, ctx, taken){
  const base = tw.kind === 'name' ? WORD_DECK.filter(w => w.kind === 'name')
    : WORD_DECK.filter(w => isPlain(w) && w.L <= Lmax).concat(ctx.filter(isPlain));
  return base.filter(x => !taken.has(x.hz));
}
const lmax11 = tokens => Math.max(1, ...tokens.map(t => (wByHz[t] && wByHz[t].L) || 1));
// Ловушки для одной фразы: по одной на нужное слово по кругу, пока в банке не станет 6–8 кнопок.
function clozeBank11(phrase, need, allTokens){
  const Lmax = lmax11(phrase.tokens), ctx = allTokens.map(t => wByHz[t]).filter(Boolean);
  const want = Math.min(8, Math.max(6, need.length + 4)) - need.length;      // сколько ловушек всего
  const picked = [], taken = new Set(phrase.tokens);
  for(let round = 0; round < 4 && picked.length < want; round++){
    for(const t of need){
      const tw = wByHz[t]; if(!tw) continue;
      const d = distract11(t, [...taken], pool11(tw, Lmax, ctx, taken), 1, picked)[0];
      if(d){ picked.push(d); taken.add(d); if(picked.length >= want) break; }
    }
  }
  return picked;
}

/* Разделы урока, зачёты, «что дальше», серия дней, недели, уровни и награды. Правила прежние (src/js/038, 055, 056, 067, 084, 088, 099, 107, 109). */
const NODES = [['intro', 'Слова'], ['intro2', 'Слова, часть 2'], ['intro3', 'Слова, часть 3'], ['intro4', 'Слова, часть 4'], ['listen', 'На слух'], ['sign', 'Знак и значение'],
  ['tone', 'Пиньинь и тоны'], ['phon', 'Фонетика'], ['gram', 'Правило урока'], ['sent', 'Собрать фразы'], ['sgu', 'Задания сборника'], ['test', 'Проверка урока']];
const STAGES = [['Слова', ['intro', 'intro2', 'intro3', 'intro4', 'listen', 'sign']], ['Звучание', ['tone', 'phon']], ['Правило и фразы', ['gram', 'sent']], ['Проверка', ['sgu', 'test']]];
const nodeKey = (L, n) => L + ':' + n;
const isIntro = n => /^intro[2-4]?$/.test(n), partNo = n => n === 'intro' ? 1 : isIntro(n) ? +n.slice(5) : 0;
const toneOff = () => st.nt || 0;                                    // «Тоны в заданиях»: 0 — как в учебнике, 1 — тон не проверяем, 2 — ещё и без фонетики
const nodeHid = n => (toneOff() >= 1 && n === 'tone') || (toneOff() >= 2 && n === 'phon');
const nodeAv = (L, n) => !!LMETA[L] && !nodeHid(n) && LMETA[L].av.includes(n);
const nodesOf = L => NODES.filter(([n]) => nodeAv(L, n));
const nodeName = (L, n) => n === 'intro' && nodeAv(L, 'intro2') ? 'Слова, часть 1' : (NODES.find(x => x[0] === n) || [n, n])[1];
const stars0 = (L, n) => (st.pt && st.pt[nodeKey(L, n)] && st.pt[nodeKey(L, n)].s) || 0;
// урок, пройденный до деления слов на части: если «Слова» и «На слух» зачтены, остальные части тоже считаются зачтёнными
const nodeStars = (L, n) => (/^intro[2-4]$/.test(n) && !stars0(L, n) && stars0(L, 'intro') && stars0(L, 'listen')) ? 3 : stars0(L, n);
const nodePart = (L, n) => nodeStars(L, n) ? 100 : (st.pp && st.pp[nodeKey(L, n)]) || 0;      // процент начатого раздела
const lessonState = L => { const ns = nodesOf(L), done = ns.filter(([n]) => nodeStars(L, n)).length; return { done, total: ns.length, full: ns.length > 0 && done === ns.length, started: ns.some(([n]) => nodePart(L, n) > 0) }; };
const lessonsFull = sem => LESSONS.filter(l => (!sem || semOf(l.L) === sem) && lessonState(l.L).full).length;
const doneNodes = () => LESSONS.reduce((a, l) => a + lessonState(l.L).done, 0);

/* Следующий раздел: внутри выбранного семестра, с урока, который предложил стартовый тест; если дальше всё пройдено — первый пропущенный. */
function nextNode(sem){
  const ls = lessonsOf(sem || curSem()), from = st.sl > 1 ? st.sl : 1;
  const find = a => { for(const l of a) for(const [n] of nodesOf(l.L)) if(!nodeStars(l.L, n)) return { L: l.L, n }; return null; };
  return find(ls.filter(l => l.L >= from)) || find(ls);
}

/* Повторение: слова и правила, у которых наступил срок. */
const deckIds = META.words.filter(w => w[2] !== 's');                // [номер, урок, вид]: s — слово-образец, n — имя
const idOf = w => 'w' + String(w[0]).padStart(3, '0');
const isDue = id => { const p = st.prog[id]; return !!p && p.d <= Date.now(); };
const inSem = (L, sem) => !sem || semOf(L) === sem;
const dueWordIds = sem => deckIds.filter(w => w[2] !== 'n' && inSem(w[1], sem) && isDue(idOf(w))).map(idOf).sort((a, b) => st.prog[a].d - st.prog[b].d);
const dueRuleIds = (sem, maxL) => Object.keys(st.prog).filter(id => /^(gr|pn)\d/.test(id) && META.rules[id] && inSem(META.rules[id], sem) && (!maxL || META.rules[id] < maxL) && st.prog[id].d > 0 && isDue(id)).sort((a, b) => st.prog[a].d - st.prog[b].d);
const dueAll = sem => dueWordIds(sem).length + dueRuleIds(sem).length;
const seenIds = sem => deckIds.filter(w => inSem(w[1], sem) && st.prog[idOf(w)]).map(idOf);
const knownCount = sem => deckIds.filter(w => inSem(w[1], sem) && memState(idOf(w)) === 'know').length;
const errIds = () => Object.keys(st.err || {}).filter(id => META.rules[id] || /^g\d{3}$/.test(id)).sort((a, b) => st.err[b] - st.err[a]);

/* Одно повторение предмета. r: 1 забыл, 2 трудно, 3 нормально, 4 легко. */
function grade(id, ok, rating){
  const now = Date.now(), r = rating || (ok ? 3 : 1), p = st.prog[id] || (st.prog[id] = { b: 0, d: 0, n: 0, c: 0 }), o = fsReview(cardOf(p), r, now);
  p.n++; if(r > 1) p.c++;
  p.s = o.c.s; p.df = o.c.df; p.st = o.c.st; p.sp = o.c.sp; p.lr = o.c.lr; p.d = o.due; p.b = lvl(o.c);
  save();
}
// ошибки в заданиях: неверный ответ записывает время, верный гасит запись (и помнит, что исправлено, для слияния с другим устройством)
function errMark(id, ok){
  const now = Date.now();
  if(!ok){ (st.err = st.err || {})[id] = now; if(st.errx) delete st.errx[id]; trimErr(st.err); }
  else if(st.err && st.err[id]){ delete st.err[id]; (st.errx = st.errx || {})[id] = now; trimErr(st.errx); }
}

/* Серия дней: день засчитан, когда набрана норма минут. Один пропуск раз в 7 дней серию не рвёт. */
function today(){ const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
const dayNo = d => { const p = String(d).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
const dayOf = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const skGap = sk => sk ? dayNo(today()) - dayNo(sk.d) : null;
const freezeReady = sk => !sk || !sk.f || dayNo(sk.d) + 1 - dayNo(sk.f) >= 7;
function streakNow(){ const sk = st.sk; if(!sk) return 0; const g = skGap(sk); return (g >= 0 && (g <= 1 || (g === 2 && freezeReady(sk)))) ? sk.n : 0; }
function bumpStreak(){
  const t = today(), sk = st.sk || { d: '', n: 0 }; if(sk.d === t) return;
  const g = sk.d ? dayNo(t) - dayNo(sk.d) : 0, mk = (n, f) => f ? { d: t, n, f } : { d: t, n };
  st.sk = g === 1 ? mk(sk.n + 1, sk.f) : (g === 2 && freezeReady(sk)) ? mk(sk.n + 1, dayOf(dayNo(sk.d) + 1)) : mk(1);
}
const goalMin = () => st.gm || 6, goalSec = () => goalMin() * 60;
const actSec = () => (st.act && st.act.d === today()) ? st.act.s : 0;
function weekKey(){ const d = new Date(), wd = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - wd); return m.getFullYear() + '-' + p2(m.getMonth() + 1) + '-' + p2(m.getDate()); }
const wkSec = () => (st.wk && st.wk.w === weekKey()) ? st.wk.s : 0;
function weekTick(){
  const w = weekKey();
  if(!st.wk || st.wk.w !== w){
    const o = st.wk; if(o && o.s){ const h = st.wh || (st.wh = {}), p = h[o.w]; h[o.w] = { s: Math.max(o.s, p ? p.s : 0), m: Math.max(o.m || 0, p ? p.m : 0) }; trimWh57(h); }
    st.wk = { w, s: 0 };
  }
  st.wk.s++;
}
const weekKnown = () => { if(st.wk && st.wk.w === weekKey()) st.wk.m = Math.min(knownCount(), WCAP); };
// секунда идёт, если вкладка видна и человек что-то делал за последние 20 с
let lastInput = Date.now();
['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if(document.hidden || Date.now() - lastInput > 20000) return;
  st.act = { d: today(), s: actSec() + 1 }; weekTick(); daySecond();
  if(actSec() >= goalSec() && !(st.sk && st.sk.d === today())){
    const saved = streakNow() > 0 && skGap(st.sk) === 2; bumpStreak(); weekKnown(); save(); awards();
    toast('Норма на сегодня есть. ' + (streakNow() > 1 ? days(streakNow()) + ' подряд' : 'Серия началась') + (saved ? ': вчерашний пропуск закрыт' : ''));
  } else if(actSec() % 30 === 0){ weekKnown(); save(); }
}, 1000);

const LEVELS = [[0, 'Новичок'], [60, 'Ученик'], [160, 'Знаток слов'], [320, 'Говорящий'], [560, 'Читатель'], [900, 'Знаток'], [1400, 'Мастер'], [2100, 'Наставник'], [3000, 'Мудрец'], [4200, 'Легенда']];
function level(xp){ let i = 0; while(i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; const nx = LEVELS[i + 1]; return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: nx ? nx[0] : null }; }

const topicsDone = () => [1, 2, 3, 4, 5].filter(t => st.tl && st.tl[t] && st.tl[t].d).length;
const ACHS = [['first', 'Первый раздел', () => doneNodes() >= 1], ['perfect', 'Раздел без ошибок', () => Object.values(st.pt || {}).some(x => x.s === 3)], ['sec10', '10 разделов', () => doneNodes() >= 10], ['sec50', '50 разделов', () => doneNodes() >= 50],
  ['les1', 'Урок целиком', () => lessonsFull() >= 1], ['les5', '5 уроков', () => lessonsFull() >= 5], ['les15', '15 уроков', () => lessonsFull() >= 15], ['str3', '3 дня подряд', () => streakNow() >= 3], ['str7', '7 дней подряд', () => streakNow() >= 7], ['str30', '30 дней подряд', () => streakNow() >= 30],
  ['w25', '25 слов в памяти', () => knownCount() >= 25], ['w100', '100 слов в памяти', () => knownCount() >= 100], ['w200', '200 слов в памяти', () => knownCount() >= 200], ['xp100', '100 очков', () => (st.xp || 0) >= 100], ['xp500', '500 очков', () => (st.xp || 0) >= 500], ['top1', 'Топик наизусть', () => topicsDone() >= 1]];
// новые награды; при самом первом запуске всё уже заслуженное записываем молча
function awards(){
  const first = !st.ach, a = st.ach || (st.ach = {}), got = ACHS.filter(([k, , f]) => { let ok = false; try{ ok = !a[k] && f(); }catch(e){} return ok; });
  got.forEach(([k]) => { a[k] = Date.now(); });
  if(got.length) save();
  return first ? [] : got.map(x => x[1]);
}

/* Сборка заданий. Задание — простые данные (без HTML), рисует их экран занятия. Правила отбора прежние (src/js/038, 084, 088, 095, 098, 099, 103, 104, 112, 117).
   Виды: show — карточка до вопросов (what: word | char | new | rule | tones), mc — выбор, build — собрать из плиток, type — ввод пиньиня.
   Поля: gid — что оцениваем; ask — что сделать; hz/py/ru/q/ctx — условие; play {id,text} — кнопка звука; auto — звучит сразу; opts [{t, zh, py, ok, why}]; fb — разбор; src — источник; say — что звучит после ответа. */
const sayOf = it => ({ id: it.id, text: it.hz });
const fbOf = it => ({ hz: it.hz, py: pyOf(it), ru: it.ru });
// слово или знак в одном из режимов; null — если для слова такой вопрос не составить
function wordTask(it, mode, pool){
  const near = key => shuffle([it].concat(distW(it, 3, pool, key, mode === 'listen' || mode === 'lru'))), base = { k: 'mc', gid: it.id, fb: fbOf(it), say: sayOf(it) };
  const asHz = near2 => near2.map(o => ({ t: o.hz, zh: true, py: pyOf(o), ok: o.id === it.id })), asRu = a => a.map(o => ({ t: o.ru, ok: o.id === it.id }));
  if(mode === 'listen') return Object.assign(base, { ask: 'Какое слово звучит?', play: sayOf(it), ear: true, auto: true, opts: asHz(near(x => x.hz)) });
  if(mode === 'lru') return Object.assign(base, { ask: 'Что значит то, что звучит?', play: sayOf(it), ear: true, auto: true, opts: asRu(near(x => x.ru)) });
  if(mode === 'ru') return Object.assign(base, { ask: 'Что это значит?', hz: it.hz, py: pyOf(it), play: sayOf(it), auto: true, opts: asRu(near(x => x.ru)) });
  if(mode === 'hz') return Object.assign(base, { ask: 'Как это по-китайски?', q: it.ru, opts: asHz(near(x => x.hz)) });
  if(mode === 'spell') return spellTask(it, pool);
  if(mode === 'ear') return Object.assign(base, { k: 'type', ask: 'Запиши на слух пиньинем', play: sayOf(it), ear: true, auto: true, ru: '', loose: true, exp: it.syl.map(digits27).join(' '), shown: it.syl.join(' ') });
  const O = toneOptions(it); if(!O) return null;
  const opts = O.map(o => ({ t: o.show, py2: true, ok: o.ok }));
  return mode === 'tonel' ? Object.assign(base, { ask: 'Какой тон ты слышишь?', play: sayOf(it), ear: true, auto: true, ru: it.ru, opts }) : Object.assign(base, { ask: 'Какой тон правильный?', hz: it.hz, ru: it.ru, opts });
}
// собрать слово из знаков: к нужным добавляем два похожих
function spellTask(it, pool){
  const cs = [...it.hz]; if(cs.length < 2 || !cs.every(c => cByHz[c])) return null;
  const near = distW(it, 4, pool, x => x.hz).concat(shuffle(pool)).reduce((a, w) => a.concat([...w.hz]), []);
  const extra = [...new Set(near)].filter(c => !cs.includes(c) && cByHz[c] && !(TWIN11.has(c) && cs.some(x => TWIN11.has(x)))).slice(0, 2);
  return { k: 'build', gid: it.id, ask: 'Собери слово из знаков', q: it.ru, tiles: shuffle(cs.concat(extra)).map(t => ({ t, py: cByHz[t].py })), acc: [cs], hz: it.hz, py: pyOf(it), fb: fbOf(it), say: sayOf(it) };
}
function charTask(c, mode, pool){
  const os = shuffle([c].concat(distW(c, 3, pool, mode ? x => x.hz : x => x.ru))), base = { k: 'mc', gid: c.id, fb: fbOf(c), say: sayOf(c) };
  return mode ? Object.assign(base, { ask: 'Какой это знак?', q: c.ru, opts: os.map(o => ({ t: o.hz, zh: true, py: o.py, ok: o.id === c.id })) })
    : Object.assign(base, { ask: 'Что значит знак?', hz: c.hz, py: c.py, play: sayOf(c), opts: os.map(o => ({ t: o.ru, ok: o.id === c.id })) });
}
// «напиши пиньинь цифрами»: ni3 hao3; два 3-х тона подряд можно записать и как слышно (ni2 hao3)
function typeTask(w){
  const dg = w.syl.map(digits27), alt = dg.map((d, i) => /3$/.test(d) && /3$/.test(dg[i + 1] || '') ? d.replace(/3$/, '2') : d).join(' ');
  return { k: 'type', gid: w.id, ask: 'Напиши пиньинь, после слога цифра тона', hz: w.hz, ru: w.ru, play: sayOf(w), auto: true, exp: dg.join(' '), alt, shown: w.syl.join(' '), fb: fbOf(w), say: sayOf(w) };
}
// вопрос «да/нет» можно задать короче: 是不是 → 是, 有没有 → 有; такие ответы тоже верны
function qVariants(tok, q){
  const out = []; if(!/\?\s*$/.test(String(q || ''))) return out;
  for(let i = 0; i < tok.length - 1; i++){
    if(tok[i + 1] === '不' && tok[i] === tok[i + 2]) out.push(tok.slice(0, i + 1).concat(tok.slice(i + 3)));
    if(tok[i] === '有' && tok[i + 1] === '没有') out.push(tok.slice(0, i + 1).concat(tok.slice(i + 2)));
  }
  return out;
}
function sentTask(s, pool){
  const base = { gid: s.id, fb: { hz: s.hz, py: s.py, ru: s.ru, why: true }, src: s.src, say: sayOf(s) }, ok = x => !x.dup && x.id !== s.id;
  if(s.tokens.length < 2){
    const pick = a => shuffle(a.filter(x => x.tokens.length < 3)).concat(shuffle(a.filter(x => x.tokens.length >= 3)));
    let o = pick(SENTS.filter(x => ok(x) && x.hz !== s.hz && x.L <= s.L)).slice(0, 3);
    if(o.length < 3) o = o.concat(pick(SENTS.filter(x => ok(x) && x.hz !== s.hz && !o.includes(x))).slice(0, 3 - o.length));
    return Object.assign(base, { k: 'mc', ask: 'Как это по-китайски?', q: s.ru, opts: shuffle([s].concat(o)).map(x => ({ t: x.hz, zh: true, py: x.py, ok: x.id === s.id })) });
  }
  const same = SENTS.filter(x => ok(x) && x.ru === s.ru).map(x => x.tokens), have = new Set(s.tokens.concat(...same));   // лишняя плитка не должна складываться в другой верный перевод
  const ex = shuffle(pool.filter(w => !have.has(w.hz) && !s.tokens.some(t => sameMean(wByHz[t], w)))).slice(0, 2);
  return Object.assign(base, { k: 'build', ask: 'Собери фразу', q: s.ru, tiles: shuffle(s.tokens.map(t => ({ t, py: wByHz[t].disp })).concat(ex.map(w => ({ t: w.hz, py: w.disp })))), acc: [s.tokens].concat(same, qVariants(s.tokens, s.ru)), hz: s.tokens.join(''), py: s.py });
}
const pyKey = s => String(s).toLowerCase().replace(/[\s,.!?，。！？'’\-·]/g, '');
let PYMAP = null;                                 // пиньинь без пробелов → запись слова или фразы
const pyMap = () => { if(!PYMAP){ PYMAP = {}; WORD_DECK.concat(SENTS.filter(s => !s.dup)).forEach(x => { const k = pyKey(x.py || ''); if(k && !PYMAP[k]) PYMAP[k] = sayOf(x); }); } return PYMAP; };
// в вариантах спрашивают сам пиньинь: подсказку над знаками показывать нельзя
const asksPinyin = e => (e.opts || []).some(o => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(o) || (/\d/.test(o) && /[a-z]/.test(o)));
const ZHONLY = /^(?=.*[\u3400-\u9fff])[^A-Za-zА-Яа-яЁё+…_/]+$/;   // вариант ответа целиком на китайском
// задание сборника, грамматики или фонетики
function bookTask(e0){
  if(!e0) return null;
  const e = e0.t === 'build' && e0.pyp && convertPyp(e0) || e0, base = { gid: e.id, src: e.src, ctx: e.ctx || '', cpy: e.cpy || '', bare: asksPinyin(e) };
  const heard = e0.pyp ? pyMap()[pyKey(e0.ans[0].join(''))] || (e0.hza ? { id: e.id, text: e0.hza } : null) : null;
  const cn = e.t === 'mc' && (!!e.hz || ZHONLY.test(e.opts[0]));
  if(e.t === 'mc') return Object.assign(base, { k: 'mc', ask: '', q: e.q, opts: shuffle(e.opts.map((o, k) => ({ t: o, zh: ZHONLY.test(o), py: e.opy ? e.opy[k] : '', ok: k === 0, why: k && e.why ? e.why[k - 1] || '' : '' }))),
    fb: { hz: cn ? e.opts[0] : '', py: cn && e.opy ? e.opy[0] : '', ru: cn ? '' : e.opts[0], exp: e.exp }, say: cn ? { id: e.id, text: e.opts[0] } : null });
  const a0 = e.ans[0], text = a0.join(''), say = heard || (e0.pyp ? null : { id: e.id, text });
  if(a0.length === 1) return Object.assign(base, { k: 'mc', ask: '', q: e.q, opts: shuffle([a0[0]].concat(e.extra.slice(0, 3)).map((t, k) => ({ t, zh: HZ_RE.test(t), py: '', ok: k === 0 }))), fb: { hz: a0[0], exp: e.exp }, say });
  return Object.assign(base, { k: 'build', ask: '', q: e.q, pyp: !!e.pyp, tiles: shuffle(a0.concat(e.extra).map(t => ({ t, py: e.pyp ? '' : pyTok(t) }))), acc: e.pyp ? e.ans : e.ans.concat(qVariants(a0, e.q)), hz: e.pyp ? a0.join(' ') : text, py: e.pyp ? '' : a0.map(pyTok).join(' '),
    fb: { hz: e.pyp ? '' : text, py: e.pyp ? a0.join(' ') : a0.map(pyTok).join(' '), exp: e.exp }, say });
}
/* Часть заданий сборника записана только пиньинем. Если есть запись ответа иероглифами и она однозначно раскладывается по плиткам, показываем иероглифы. */
let SYL = null, EXACT = null;
const pyNorm = s => String(s || '').replace(/[üǖǘǚǜÜ]/g, 'v').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''), pyExact = s => String(s || '').toLowerCase().replace(/[\s.·'’]/g, '');
function sylTable(){
  if(SYL) return; SYL = {}; EXACT = {};
  const add = (c, p) => { const n = pyNorm(p); if(n) (SYL[c] = SYL[c] || new Set()).add(n); };
  CHARS.forEach(c => String(c.py || '').split(/[\/,;]| или /).forEach(p => add(c.hz, p)));
  Object.entries({ 万: 'wan', 下: 'xia', 伊: 'yi', 刘: 'liu', 卫: 'wei', 开: 'kai', 板: 'ban', 看: 'kan', 说: 'shuo', 课: 'ke', 黑: 'hei' }).forEach(([c, p]) => { if(!SYL[c]) add(c, p); });
  WORDS.forEach(w => { const a = [...w.hz]; if(w.syl && w.syl.length === a.length) a.forEach((c, i) => add(c, w.syl[i])); });
  WORDS.map(w => [w.hz, pyExact(w.disp || w.py), w.L]).concat(CHARS.map(c => [c.hz, pyExact(c.py), c.L])).sort((a, b) => a[2] - b[2] || a[0].length - b[0].length).forEach(([hz, p]) => { if(p && !EXACT[p]) EXACT[p] = hz; });
}
function convertPyp(e){
  if(!e.hza || !e.ans || !e.ans.length) return null; sylTable();
  const chars = [...e.hza].filter(c => HZ_RE.test(c)), map = {}; let j = 0;
  const span = (pos, rest) => { if(!rest) return pos; if(pos >= chars.length) return 0; for(const s of (SYL[chars[pos]] || [])) if(rest.startsWith(s)){ const r = span(pos + 1, rest.slice(s.length)); if(r) return r; } return 0; };
  for(const t of e.ans[0]){ const end = span(j, pyNorm(t)); if(!end) return null; const hz = chars.slice(j, end).join(''); j = end; if(map[t] && map[t] !== hz) return null; map[t] = hz; }
  if(j !== chars.length) return null;
  const toHz = t => map[t] || EXACT[pyExact(t)] || null, ans = e.ans.map(a => a.map(toHz)); if(ans.some(a => a.some(x => !x))) return null;
  let q = e.q; const m = /^(.*?):\s+(.+)$/.exec(q || '');
  if(m){ const ws = (m[2].match(/\S+/g) || []).map(w => w.replace(/[.,!?…«»]/g, '')); if(ws.length && ws.every(w => /^[A-Za-zÀ-ɏ\u0300-\u036f]+$/.test(w))){ const o = ws.map(toHz); if(o.every(Boolean)) q = m[1] + ': ' + o.join(' '); } }
  return Object.assign({}, e, { pyp: false, ans, extra: (e.extra || []).map(toHz).filter(x => x && !ans[0].includes(x)), q });
}

/* Слова задания, которые курс вводит позже (или которых нет в словаре): их объясняем до вопросов. */
let FIRST = null;
function newWords(t, L){
  if(!FIRST){ FIRST = {}; WORDS.forEach(w => [...w.hz].forEach(c => { FIRST[c] = Math.min(FIRST[c] || 99, w.L); })); CHARS.forEach(c => { FIRST[c.hz] = Math.min(FIRST[c.hz] || 99, c.L); }); }
  const text = [t.ctx, t.q, t.hz].concat((t.opts || []).map(o => o.t), (t.tiles || []).map(x => x.t)).join(' '), late = new Set((text.match(/[\u3400-\u9fff]/g) || []).filter(c => (FIRST[c] || 99) > L));
  if(!late.size) return [];
  const used = new Set(), out = [], G = D.gloss.map(g => ({ hz: g[0], py: g[1], ru: g[3], src: g[4], own: !g[4] }));
  G.concat(WORDS.map(w => ({ hz: w.hz, py: w.disp, ru: w.ru }))).filter(w => w.hz.length > 1 && text.includes(w.hz) && [...w.hz].some(c => late.has(c))).sort((a, b) => b.hz.length - a.hz.length)
    .forEach(w => { if([...w.hz].some(c => late.has(c) && !used.has(c))){ out.push(w); [...w.hz].forEach(c => used.add(c)); } });
  late.forEach(c => { if(used.has(c)) return; const k = cByHz[c], g = G.find(x => x.hz === c); if(k) out.push({ hz: c, py: k.py, ru: k.ru }); else if(g) out.push(g); });
  return out;
}

/* Слова урока: по 4 новых (показ, затем проверка значения). Больше восьми слов делим на части, имена — в конце последней. */
function introParts(L){
  const pool = poolUpTo(L), lw = lessonWords(L), groups = [];
  for(let i = 0; i < lw.length; i += 4) groups.push(lw.slice(i, i + 4));
  const tail = groups.length > 1 && groups[groups.length - 1].length <= 2 ? groups.pop() : null;
  const tasks = groups.map((ch, gi) => { const f = c => c.map(w => ({ k: 'show', what: 'word', gid: w.id })).concat(shuffle(c).map((w, i) => (i % 4 === 3 ? spellTask(w, pool) : null) || wordTask(w, 'ru', pool))); return tail && gi === groups.length - 1 ? f(ch).concat(f(tail)) : f(ch); });
  const P = Math.max(1, Math.min(4, Math.ceil(tasks.length / 2))), parts = [];
  for(let k = 0; k < P; k++) parts.push([].concat(...tasks.slice(Math.round(k * tasks.length / P), Math.round((k + 1) * tasks.length / P))));
  parts[P - 1].push(...lessonNames(L).slice(0, 4).map(w => ({ k: 'show', what: 'word', gid: w.id, name: true })));
  return parts;
}
// расстановка, при которой одно слово не стоит два раза подряд
function spread(src){
  const rest = src.slice(), res = [];
  while(rest.length){
    const cnt = {}; rest.forEach(x => { cnt[x.id] = (cnt[x.id] || 0) + 1; });
    let c = rest.filter(x => !res.length || x.id !== res[res.length - 1].id); if(!c.length) c = rest;
    const mx = Math.max(...c.map(x => cnt[x.id])), top = c.filter(x => cnt[x.id] === mx), p = top[rnd(top.length)]; rest.splice(rest.indexOf(p), 1); res.push(p);
  }
  return res;
}
const WMODES = { listen: ['listen', 'lru', 'ear'], sign: ['hz', 'ru', 'spell'], tone: ['tone', 'tonel'] };
function wordDrill(L, node){
  const pool = poolUpTo(L), lw = lessonWords(L).filter(w => node !== 'tone' || toneOptions(w)); if(!lw.length) return [];
  let src = lw.slice(); while(src.length < 8) src = src.concat(lw);
  if(src.length < 12 && lw.length > 4) src = src.concat(lw);
  const turn = {}, out = spread(shuffle(src).slice(0, Math.min(12, Math.max(8, lw.length * 2)))).map((w, i) => {
    const m = WMODES[node], n = turn[w.id] = (turn[w.id] == null ? i : turn[w.id] + 1);   // у повтора слова — другой вид вопроса
    return wordTask(w, m[n % m.length], pool) || wordTask(w, m[0], pool);
  }).filter(Boolean);
  if(node === 'tone') shuffle(out.map((t, i) => i).filter(i => { const w = wById[out[i].gid]; return w.syl.length <= 3 && w.syl.some(x => /[1-4]$/.test(digits27(x))); })).slice(0, 3).forEach(i => { out[i] = typeTask(wById[out[i].gid]); });
  return out;
}
function testTasks(L){
  const pool = poolUpTo(L), modes = toneOff() ? ['ru', 'hz', 'listen', 'spell'] : ['ru', 'hz', 'listen', 'tone', 'spell'], lw = shuffle(lessonWords(L)).slice(0, 10), out = [];
  lw.forEach((w, i) => out.push(wordTask(w, modes[i % modes.length], pool) || wordTask(w, 'ru', pool)));
  const have = new Set(lw.map(w => w.hz)), cp = CHARS.filter(c => c.L <= L), ch = shuffle(CHARS.filter(c => c.L === L && !have.has(c.hz))).slice(0, 6);
  ch.forEach((c, i) => out.push(charTask(c, i % 2, cp.length >= 6 ? cp : CHARS)));
  for(let i = 0; out.length < 8 && lw.length && i < 12; i++) out.push(wordTask(lw[i % lw.length], modes[(i + 1) % 3], pool));
  const dl = dialogOf(L), ds = dl ? dl.lines.map(x => SENTS.find(q => normHz(q.hz) === normHz(x.hz))).filter((q, i, a) => q && !q.dup && q.L === L && a.indexOf(q) === i) : [];
  const gr = shuffle(lessonGram(L)).slice(0, 3).map(bookTask), sn = shuffle(ds.length >= 2 ? ds : lessonSents(L)).slice(0, 2).map(q => sentTask(q, pool));
  return ch.map((c, i) => ({ k: 'show', what: 'char', cid: c.id, pos: i + 1, of: ch.length })).concat(shuffle(out.concat(gr, sn).filter(Boolean)));
}
/* Изменение тонов на слух (урок 9): что слышно в записи. */
function sandTask(d){
  const it = byId(d.id); if(!it) return null;
  return { k: 'mc', gid: d.id, ask: 'Послушай. ' + d.lbl, hz: it.hz, bare: true, play: sayOf(it), auto: true, opts: shuffle([{ t: d.ok, ok: true, why: '' }].concat(d.bad.map((b, i) => ({ t: b, ok: false, why: d.why[i] })))), fb: { hz: '', ru: d.ok, exp: d.exp }, say: sayOf(it) };
}
const seenRules = new Set(), seenNew = new Set();                  // уже показанное в этой вкладке второй раз не показываем
function buildTasks(L, node){
  if(node === 'rev') return reviewTasks();
  if(node === 'warm') return warmTasks(L);
  if(node === 'err') return errIds().slice(0, 10).map(id => bookTask(eById[id])).filter(Boolean);
  if(node === 'place') return placeTasks();
  if(isIntro(node)){ const p = introParts(L)[partNo(node) - 1] || []; return L === 1 && node === 'intro' ? [{ k: 'show', what: 'tones' }].concat(p) : p; }
  if(WMODES[node]) return wordDrill(L, node);
  if(node === 'test') return testTasks(L);
  let out = [];
  if(node === 'gram') out = lessonGram(L).map(bookTask);
  if(node === 'phon'){
    out = lessonPhon(L).map(bookTask);
    if(L === 9) [/^(w003|w068|s073|s074)$/, /^(s009|s085)$/, /^(s028|s047)$/, /^(s042|s049|s014|w105)$/].forEach(re => out.push(sandTask(shuffle(D.sand.filter(d => re.test(d.id)))[0])));
  }
  if(node === 'sent') out = shuffle(lessonSents(L)).slice(0, 10).map(s => sentTask(s, poolUpTo(L)));
  if(node === 'sgu'){ const all = lessonSgu(L); out = (all.length > 12 ? shuffle(all).slice(0, 12).sort((a, b) => a.id < b.id ? -1 : 1) : all).map(bookTask); }
  out = out.filter(Boolean); if(!out.length) return out;
  const pre = [], rule = lessonTheory(L, node === 'phon' ? 1 : 2).find(a => !seenRules.has(a.id));
  if(node !== 'sgu' && rule) pre.push({ k: 'show', what: 'rule', rule: rule.id });
  const nw = [], seen = new Set(); out.forEach(t => newWords(t, L).forEach(x => { if(!seen.has(x.hz) && !seenNew.has(x.hz)){ seen.add(x.hz); nw.push(x); } }));
  if(nw.length) pre.push({ k: 'show', what: 'new', list: nw });
  return pre.concat(out);
}
// сколько войдёт в одно занятие: до 10 слов и до 5 правил. Главная страница обещает ровно это
const REV_W = 10, REV_R = 5;
const revPlan = sem => ({ w: Math.min(REV_W, dueWordIds(sem).length), r: Math.min(REV_R, dueRuleIds(sem).length) });
function reviewTasks(){
  const sem = curSem(), maxL = Math.max(1, ...seenIds().map(id => wById[id] ? wById[id].L : 1)), RM = ['ru', 'listen', 'hz', 'spell'];
  let ids = dueWordIds(sem).slice(0, REV_W); const rules = dueRuleIds(sem).slice(0, REV_R);
  if(!ids.length && !rules.length) ids = seenIds(sem).filter(id => isPlain(wById[id])).sort((a, b) => st.prog[a].d - st.prog[b].d).slice(0, 10);   // ничего не просрочено: берём то, чей срок ближе
  const pool = poolUpTo(maxL);
  return ids.map((id, i) => wordTask(wById[id], RM[i % 4], pool) || wordTask(wById[id], 'ru', pool)).concat(rules.map(id => bookTask(eById[id]))).filter(Boolean);
}
function warmTasks(L){
  if(L < 2 || semOf(L - 1) !== semOf(L)) return [];
  const pool = poolUpTo(L - 1), M = ['ru', 'listen', 'hz'], ws = shuffle(lessonWords(L - 1)).slice(0, 5).concat(WORD_DECK.filter(w => w.L < L - 1 && isPlain(w) && isDue(w.id)).slice(0, 3));
  return ws.map((w, i) => wordTask(w, M[i % 3], pool)).concat(dueRuleIds(0, L).slice(0, 3).map(id => bookTask(eById[id]))).filter(Boolean);
}
/* Стартовый тест: по 2 слова из уроков 1, 3, 5, 7, 10, 13. Начинать предлагаем после последней группы, где угаданы оба слова. */
const PLACE = [1, 3, 5, 7, 10, 13];
function placeTasks(){ return [].concat(...PLACE.map(L => shuffle(lessonWords(L)).slice(0, 2).map(w => Object.assign(wordTask(w, 'ru', poolUpTo(L)), { gid: null, once: true, grp: L })))); }
function placeStart(pl){ for(let k = 0; k < PLACE.length; k++) if((pl[PLACE[k]] || 0) < 2) return k ? PLACE[k - 1] + 1 : 1; return 14; }

/* Ход занятия: очередь заданий, ответы, зачёт раздела, снимок для продолжения. Экран занятия вызывает answer(), showDone(), nextTask(). */
const RS_KEY = 'hz5rs2', RS_TTL = 7 * 864e5, RS_MAX = 10;           // снимки незаконченных разделов, только на устройстве
const isCourseNode = n => NODES.some(x => x[0] === n);
let S = null;                                    // текущее занятие
const rsAll = () => { const o = lsJson(RS_KEY, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
function rsPut(o){ const ks = Object.keys(o).sort((a, b) => o[b].t - o[a].t); ks.slice(RS_MAX).forEach(k => delete o[k]); if(ks.length) lsSet(RS_KEY, JSON.stringify(o)); else lsDel(RS_KEY); }
const rsDel = k => { const o = rsAll(); if(o[k]){ delete o[k]; rsPut(o); } };
function snapshot(){
  if(!S || !isCourseNode(S.node)) return;
  const k = nodeKey(S.L, S.node), q = S.q.filter((t, i) => !(i === 0 && t.done));
  if(!q.length || !S.answered) return rsDel(k);
  const o = rsAll(); o[k] = { t: Date.now(), v: FILES.ver, total: S.total, answered: S.answered, first: S.first, shows: S.shows, skip: S.skip, graded: S.graded, miss: S.miss, past: S.past, q }; rsPut(o);
}
function restore(L, node){
  if(!isCourseNode(node)) return null;
  const k = nodeKey(L, node), r = rsAll()[k]; if(!r) return null;
  const ok = r.v === FILES.ver && Date.now() - r.t < RS_TTL && Array.isArray(r.q) && r.q.length && r.first <= r.answered && r.q.filter(t => !t.counted).length === r.total - r.answered;
  if(!ok){ rsDel(k); return null; }
  return r;
}
// открыть раздел; fresh — начать заново. Возвращает false, если заданий нет
function openSession(L, node, fresh){
  const r = fresh ? null : restore(L, node); if(fresh && isCourseNode(node)) rsDel(nodeKey(L, node));
  const q = r ? r.q : buildTasks(L, node); if(!q.length) return false;
  if(node === 'rev') lsSet('hz5rv', String(Date.now()));
  S = { L, node, q, total: r ? r.total : q.length, answered: r ? r.answered : 0, first: r ? r.first : 0, shows: r ? r.shows : 0, graded: r ? r.graded : {}, miss: r ? r.miss : [], past: r ? r.past : [], pl: {}, skip: r && r.skip || 0, resumed: !!r, t0: Date.now(), end: null };
  if(isCourseNode(node)) setLastLesson(L);
  return true;
}
// доля начатого раздела: только растёт, до зачёта не больше 99 %
function partial(){
  if(!S || !isCourseNode(S.node) || nodeStars(S.L, S.node)) return;
  const n = S.total - S.shows, p = n > 0 ? Math.min(99, Math.floor(100 * (S.first - S.shows) / n)) : 0, k = nodeKey(S.L, S.node);
  if(p > ((st.pp && st.pp[k]) || 0)){ (st.pp = st.pp || {})[k] = p; }
}
function showDone(){
  const t = S.q[0]; t.done = true;
  if(!t.counted){
    t.counted = true; S.answered++; S.first++; S.shows++;
    if(t.what === 'word' && !st.prog[t.gid]) st.prog[t.gid] = { b: 0, d: Date.now() + 3 * 60e3, n: 0, c: 0 };   // слово показано: первый повтор через 3 минуты
    if(t.what === 'rule') seenRules.add(t.rule);
    if(t.what === 'new') t.list.forEach(x => seenNew.add(x.hz));
  }
  save(); nextTask();
}
// ok — верно ли. retried — фразу собрали со второй попытки (в зачёт идёт как ошибка)
function answer(ok, line, retried){
  const t = S.q[0]; if(t.done) return; t.done = true;
  const clean = ok && !retried;
  if(!t.counted){
    t.counted = true; S.answered++; if(clean) S.first++; else S.miss.push(t);
    dayAnswer(clean);
    if(t.grp) S.pl[t.grp] = (S.pl[t.grp] || 0) + (clean ? 1 : 0);
    if(t.gid){
      if(!isWordId(t.gid) || !clean || !S.graded[t.gid]) grade(t.gid, clean);   // слово оцениваем один раз за занятие, ошибку — всегда
      S.graded[t.gid] = 1;
      if(isErrId(t.gid)) errMark(t.gid, clean);
      if(isErrId(t.gid) && S.node !== 'fix') statCount(t.gid, clean);
    }
  }
  if(!clean && !t.once) S.q.push(Object.assign({}, t, { done: false, counted: true, again: true, opts: t.opts ? shuffle(t.opts) : undefined }));
  S.past.push([line, clean]); S.past = S.past.slice(-2);
  partial(); save(); snapshot();
  if(!S.q.some(x => !x.done)) finish();            // последний ответ дан: раздел засчитан сразу, даже если с разбора уйдут «Назад» или закроют вкладку
}
function nextTask(){ S.q.shift(); while(S.q.length && S.q[0].done) S.q.shift(); if(S.q.length){ snapshot(); return true; } if(!S.end) finish(); return false; }
const allowErr = n => Math.max(1, Math.round(n * 0.2));             // проверка урока: до 20 % ошибок, но не меньше одной
function finish(){
  const n = S.total - S.shows, first = S.first - S.shows, acc = n > 0 ? first / n : 1, errs = n - first, stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1, k = nodeKey(S.L, S.node), course = isCourseNode(S.node);
  const need = S.node === 'test' ? n - allowErr(n) : (course && !isIntro(S.node)) ? Math.ceil(n / 2) : 0, pass = (n > 0 ? first >= need : !course || isIntro(S.node)) && !(course && S.skip > n);   // больше половины пропущено («не могу слушать») — раздел не засчитываем
  let xp = 0;
  if(S.node !== 'place'){ xp = /^(err|fix|drill)$/.test(S.node) ? 2 * first : (pass ? 10 : 0) + 2 * first; st.xp = (st.xp || 0) + xp; }
  if(course){
    rsDel(k);
    if(pass){ const o = (st.pt = st.pt || {})[k] || { s: 0, n: 0 }; st.pt[k] = { s: Math.max(o.s, stars), n: o.n + 1 }; if(st.pp) delete st.pp[k]; }
  }
  save(); flushSave();
  S.end = { n, first, acc, errs, need, pass, stars, xp, miss: S.miss, skip: S.skip, sec: Math.round((Date.now() - S.t0) / 1000), got: S.node === 'place' ? [] : awards(), start: S.node === 'place' ? placeStart(S.pl) : 0 };
  if(S.node === 'rev') markDay('rev');
}

/* Короткие сигналы ответа (Web Audio, без файлов). Выключаются в настройках. */
let AC = null;
function sfx(kind){
  if(st.sfx === false) return;
  try{
    const C = window.AudioContext || window.webkitAudioContext; if(!C) return; AC = AC || new C(); if(AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime, vol = 0.16 * soundPrefs.vol / 100, tone = (f, at, d) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d); o.connect(g); g.connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02); };
    if(kind === 'ok'){ tone(660, 0, 0.12); tone(880, 0.08, 0.16); } else if(kind === 'no') tone(220, 0, 0.2); else [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.24));
  }catch(e){}
}

/* Звук. Всё, что звучит на сайте, идёт через play(): один проигрыватель, одно правило «новое нажатие отменяет старое».
   Записи диктора лежат пакетами pack2_<голос><скорость>.mp3; из пакета берём только нужный кусок (Range, 10–20 КБ).
   Порядок поиска клипа: память → кеш браузера → скачанный пакет → сеть (с повтором) → голос системы.
   Громкость меняем в самих MP3-кадрах (поле global_gain, шаг 1,5 дБ): на iPhone свойство volume у страницы не работает,
   а записи пяти голосов отличаются на 7 дБ, поэтому без выравнивания при смене голоса звук «прыгал» бы. */
const VOICES = [['m', 'm6', 'y', 'Юньян', 1, 92], ['m', 'm3', 'j', 'Юньцзянь', 0, 62], ['m', 'm5', 'b', 'Брайан', -2, 50], ['f', 'f1', 'f', 'Сяосяо', -3, 51], ['f', 'f4', 'e', 'Эмма', -4, 56]];   // пол, код в настройках, буква пакета, имя, выравнивание (шаги по 1,5 дБ), МБ
const SPEEDS = [['s', 'Медленно', '0,6×'], ['m', 'Спокойно', '0,8×'], ['n', 'Обычно', '1×']];
const soundPrefs = (() => { const o = lsJson('hz5snd', null) || {}; return { vol: [25, 50, 75, 100].includes(o.vol) ? o.vol : 100, rep: [1, 2, 3].includes(o.rep) ? o.rep : 1 }; })();
const saveSound = () => { lsSet('hz5snd', JSON.stringify(soundPrefs)); clipUrls.forEach(u => URL.revokeObjectURL(u)); clipUrls.clear(); };
const autoOn = () => st.auto !== false;
const voiceOf = g => { const code = g === 'f' ? (st.vf || 'f1') : (st.vm || 'm6'); return VOICES.find(v => v[1] === code); };
const voiceNow = () => voiceOf(st.voice === 'f' ? 'f' : 'm');
const speedNow = () => st.speed || 'm';
const AUDIO_BASE = window.__AUDIO_BASE != null ? window.__AUDIO_BASE : /(^|\.)evqlios\.github\.io$/.test(location.hostname) ? 'https://evqlios.github.io/kitayskiy-audio/' : './';
const packUrl = key => new URL(AUDIO_BASE + 'pack2_' + key + '.mp3', location.href).href;
const EXAM_URL = { f: 'assets/a1/mandarin-v8-female.mp3', m: 'assets/a1/mandarin-v8-male.mp3' };

/* Индексы: где в пакете лежит запись и когда звучит каждый знак. Грузятся только для выбранного голоса и скорости. */
const aidx = {};
function needIndex(key){ return aidx[key] || (aidx[key] = getJson(FILES.audio[key], 1, 12000).catch(e => { delete aidx[key]; throw e; })); }
// знак без собственной записи звучит как слово, из которого он взят
const clipId = id => { const c = cById[id]; return c && !c.own && c.rep ? c.rep : id; };

/* Громкость: прибавить n шагов к global_gain каждого кадра. Кадры: MPEG-1/2/2.5, Layer III. */
function mp3Gain(buf, n){
  if(!n) return buf;
  const b = new Uint8Array(buf.slice(0)), BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SR = [44100, 48000, 32000];
  const bits = (pos, len) => { let v = 0; for(let k = 0; k < len; k++) v = v * 2 + ((b[(pos + k) >> 3] >> (7 - ((pos + k) & 7))) & 1); return v; };
  const put = (pos, v) => { for(let k = 0; k < 8; k++){ const i = (pos + k) >> 3, m = 1 << (7 - ((pos + k) & 7)); if((v >> (7 - k)) & 1) b[i] |= m; else b[i] &= ~m; } };
  let i = 0, frames = 0;
  while(i + 40 < b.length){
    if(b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0){ i++; continue; }
    const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, br = b[i + 2] >> 4, sr = (b[i + 2] >> 2) & 3;
    if(ver === 1 || layer !== 1 || !br || br === 15 || sr === 3){ i++; continue; }
    const v1 = ver === 3, rate = SR[sr] / (v1 ? 1 : ver === 2 ? 2 : 4), len = Math.floor((v1 ? 144 : 72) * (v1 ? BR1 : BR2)[br] * 1000 / rate) + ((b[i + 2] >> 1) & 1);
    const mono = (b[i + 3] >> 6) === 3, ch = mono ? 1 : 2, side = (i + 4 + ((b[i + 1] & 1) ? 0 : 2)) * 8, gr = v1 ? 2 : 1, step = v1 ? 59 : 63, head = v1 ? 9 + (mono ? 5 : 3) + 4 * ch : 8 + (mono ? 1 : 2);
    for(let g = 0; g < gr * ch; g++){ const p = side + head + g * step; if(bits(p, 12)) put(p + 21, Math.max(0, Math.min(255, bits(p + 21, 8) + n))); }
    frames++; i += len;
  }
  return frames ? b.buffer : buf;
}
const volSteps = () => ({ 25: -8, 50: -4, 75: -2, 100: 0 }[soundPrefs.vol]);

/* Клип → адрес blob:. Ключ памяти включает громкость, поэтому при её смене память очищается. */
const clipUrls = new Map(), wholePack = {};      // wholePack: пакеты, для которых сервер не умеет Range, — держим целиком
const CLIPS = 'hz5-clips', PACKS = 'hz5-static';
const cacheOpen = n => (window.caches ? caches.open(n).catch(() => null) : Promise.resolve(null));
async function rawClip(key, id, signal){
  const ix = await needIndex(key), e = ix.o[clipId(id)]; if(!e) throw new Error('noclip');
  const url = e[2] ? new URL(FILES.extra[key], location.href).href : packUrl(key);
  return rawBytes(url, e[0], e[1], signal);
}
async function rawBytes(url, off, len, signal){
  const cache = await cacheOpen(CLIPS), ck = 'https://clip.local/' + encodeURIComponent(url) + '/' + off + '-' + len;
  if(cache){ const hit = await cache.match(ck).catch(() => null); if(hit) return hit.arrayBuffer(); }
  if(wholePack[url]) return (await wholePack[url]).slice(off, off + len);
  const packs = await cacheOpen(PACKS), full = packs && await packs.match(url).catch(() => null);
  if(full){ const bl = await full.blob(); if(bl.size >= off + len) return bl.slice(off, off + len).arrayBuffer(); }
  for(let i = 0; ; i++){
    const ctl = new AbortController(), stop = () => ctl.abort(), t = setTimeout(stop, 9000);
    if(signal){ if(signal.aborted){ clearTimeout(t); throw new DOMException('', 'AbortError'); } signal.addEventListener('abort', stop); }
    try{
      const r = await fetch(url, { headers: { Range: 'bytes=' + off + '-' + (off + len - 1) }, signal: ctl.signal });
      if(r.status === 206){ const b = await r.arrayBuffer(); if(cache) cache.put(ck, new Response(b, { headers: { 'Content-Type': 'audio/mpeg' } })).catch(() => {}); return b; }
      if(!r.ok) throw new Error('http ' + r.status);
      clearTimeout(t); wholePack[url] = r.arrayBuffer(); wholePack[url].catch(() => { delete wholePack[url]; }); return (await wholePack[url]).slice(off, off + len);
    }catch(e){ if(signal && signal.aborted) throw e; if(i >= 1) throw ctl.signal.aborted ? new Error('timeout') : e; await new Promise(z => setTimeout(z, 500)); }
    finally{ clearTimeout(t); if(signal) signal.removeEventListener('abort', stop); }
  }
}
async function clipUrl(k, get, gain){
  const have = clipUrls.get(k); if(have){ clipUrls.delete(k); clipUrls.set(k, have); return have; }
  const u = URL.createObjectURL(new Blob([mp3Gain(await get(), gain)], { type: 'audio/mpeg' })), dup = clipUrls.get(k);
  if(dup){ URL.revokeObjectURL(u); return dup; }
  clipUrls.set(k, u);
  if(clipUrls.size > 60){ const [old, ou] = clipUrls.entries().next().value; if(ou !== player.src){ clipUrls.delete(old); URL.revokeObjectURL(ou); } }
  return u;
}

/* Один элемент <audio>: Safari разрешает звук только тому элементу, который впервые запустили по касанию. */
const player = new Audio(); player.preload = 'auto';
let unlocked = false;
function unlock(){
  if(unlocked) return; unlocked = true;
  if(player.src) return;
  const n = 400, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  player.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); player.play().catch(() => {});
}
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, once: true }));

const sound = { seq: 0, ctl: null, id: null, state: 'idle', end: null, sys: false };   // state: idle | loading | playing | error | blocked
const soundSubs = new Set();                     // кто перерисовывает кнопки
function setSound(state, id){ sound.state = state; if(id !== undefined) sound.id = id; soundSubs.forEach(f => f(state, sound.id)); }
function stopSound(){
  sound.seq++; if(sound.ctl){ sound.ctl.abort(); sound.ctl = null; }
  try{ player.pause(); }catch(e){} try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
  const end = sound.end; sound.end = null; if(end) end();      // тот, кто ждал конца записи («Слушать подряд»), узнаёт об остановке
  if(sound.state !== 'idle') setSound('idle', null);
}
// сколько звучит один проход клипа: ждём окончания или отмены
const playOnce = (url, rate, my) => new Promise((res, rej) => {
  sound.end = res; player.onended = () => res(); player.onerror = () => { if(my === sound.seq) rej(new Error('decode')); };
  player.src = url; player.playbackRate = rate || 1; if('preservesPitch' in player) player.preservesPitch = true;
  const p = player.play(); if(p && p.then) p.then(() => { if(my === sound.seq) setSound('playing'); }, rej);
});
const pause = ms => new Promise(z => setTimeout(z, ms));
/* Проиграть запись. it: {id, text}; o: voice — пол голоса реплики, slow — медленный вариант, rep — сколько раз, exam — запись раздела «Экзамен», rate — темп экзамена.
   Возвращает true, если дослушали до конца. */
async function play(it, o){
  o = o || {}; stopSound();
  const my = sound.seq, ctl = sound.ctl = new AbortController(), v = o.voice ? voiceOf(o.voice) : voiceNow(), sp = o.slow ? 's' : speedNow(), key = v[2] + sp, tag = o.tag || it.id;
  sound.sys = false; sound.key = key; setSound('loading', tag);
  const rep = o.rep || soundPrefs.rep;
  try{
    const g = v[0], url = o.exam ? await clipUrl('a1' + g + it.text, async () => { const e = D.a1idx[g][normHz(it.text)]; if(!e) throw new Error('noclip'); return rawBytes(new URL(EXAM_URL[g], location.href).href, e[0], e[1], ctl.signal); }, volSteps())
      : await clipUrl(key + it.id, () => rawClip(key, it.id, ctl.signal), v[4] + volSteps());
    for(let i = 0; i < rep; i++){ if(i) await pause(450); if(my !== sound.seq) return false; await playOnce(url, o.rate, my); if(my !== sound.seq) return false; }
    setSound('idle', null); return true;
  }catch(e){
    if(my !== sound.seq) return false;                 // отменили новым нажатием. Таймаут сети сюда не относится: ниже читает голос системы
    if(e && e.name === 'NotAllowedError'){ setSound('blocked'); return false; }                 // браузер ждёт касания
    return speakSystem(it.text, v[0], sp, my, o.rate);
  }
}
/* Запасной путь: голос системы. Пол голоса подбираем по имени, если система его сообщает. */
let sysTold = false;
function speakSystem(text, g, sp, my, rate){
  return new Promise(res => {
    sound.end = () => res(false); const fail = m => { if(my === sound.seq) setSound('error'); if(!sysTold){ sysTold = true; toast(m); } res(false); };
    if(!window.speechSynthesis || !text) return fail('Звук не загрузился. Проверь связь и нажми ещё раз.');
    const vs = speechSynthesis.getVoices().filter(x => /^zh/i.test(x.lang) && !/HK|TW/i.test(x.lang)), male = /yunyang|yunjian|yunxi|kangkang|li-?mu|male/i, fem = /xiaoxiao|huihui|yaoyao|ting-?ting|female/i;
    if(!vs.length) return fail('Запись не загрузилась, а китайского голоса в системе нет. Проверь связь и нажми ещё раз.');
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.voice = vs.find(x => (g === 'm' ? male.test(x.name) && !/female/i.test(x.name) : fem.test(x.name))) || vs[0]; u.rate = rate || { s: 0.6, m: 0.8, n: 1 }[sp]; u.volume = soundPrefs.vol / 100;
    sound.sys = true; if(!sysTold && navigator.onLine === false){ sysTold = true; toast('Нет связи: читает голос телефона.'); }
    u.onstart = () => { if(my === sound.seq) setSound('playing'); }; u.onend = () => { if(my === sound.seq) setSound('idle', null); res(my === sound.seq); }; u.onerror = () => { if(my === sound.seq) setSound('error'); res(false); };
    speechSynthesis.speak(u);
  });
}
// подряд: список {id, text, voice}; onLine(i) — какая строка звучит
async function playAll(list, onLine){
  for(let i = 0; i < list.length; i++){ if(onLine) onLine(i); if(!await play(list[i], { voice: list[i].voice, rep: 1, tag: list[i].tag || list[i].id })) { if(onLine) onLine(-1); return false; } const my = sound.seq; await pause(350); if(my !== sound.seq){ if(onLine) onLine(-1); return false; } }
  if(onLine) onLine(-1); return true;
}
/* Заранее загрузить записи ближайших заданий. На медленной связи и в режиме экономии трафика — не больше одной. */
let preCtl = null;
async function preload(items){
  if(preCtl) preCtl.abort(); const c = preCtl = new AbortController(), net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '');
  const v = voiceNow(), key = v[2] + speedNow();
  for(const it of items.filter(Boolean).slice(0, slow ? 1 : 4)){ if(c.signal.aborted) return; try{ await clipUrl(key + it.id, () => rawClip(key, it.id, c.signal), v[4] + volSteps()); }catch(e){ if(e && e.name === 'AbortError') return; } }
}
addEventListener('online', () => { sysTold = false; });

/* Скачать голос для занятий без сети: три пакета целиком в кеш, который не чистится при обновлении сайта. */
async function packSaved(v){ const c = await cacheOpen(PACKS); if(!c) return false; for(const s of SPEEDS) if(!await c.match(packUrl(v[2] + s[0])).catch(() => null)) return false; return true; }
async function savePacks(v, onPart){
  const c = await cacheOpen(PACKS); if(!c) throw new Error('нет кеша'); let got = 0;
  for(const s of SPEEDS){
    const u = packUrl(v[2] + s[0]); if(await c.match(u)) { got += v[5] * 1e6 / 3; onPart(got / (v[5] * 1e6)); continue; }
    const r = await fetch(u); if(!r.ok || !r.body) throw new Error('http ' + r.status);
    const rd = r.body.getReader(), parts = [];
    for(;;){ const x = await rd.read(); if(x.done) break; parts.push(x.value); got += x.value.length; onPart(Math.min(0.99, got / (v[5] * 1e6))); }
    await c.put(u, new Response(new Blob(parts, { type: 'audio/mpeg' }), { headers: { 'Content-Type': 'audio/mpeg' } }));
  }
}
async function dropPacks(v){ const c = await cacheOpen(PACKS); if(c) for(const s of SPEEDS) await c.delete(packUrl(v[2] + s[0])); }

/* Подсветка слова, которое сейчас звучит: в индексе записано, в какую сотую секунды начинается каждый знак. */
let hlRaf = 0;
function followText(el, id){
  cancelAnimationFrame(hlRaf); const ws = $$('[data-c]', el); if(!ws.length || sound.sys) return;
  needIndex(sound.key).then(ix => {
    const T = ix.t[clipId(id)], my = sound.seq; if(!T) return;
    let c = 0; const at = ws.map(w => { const a = c; c += +w.dataset.c; return a; }); if(c !== T.length - 1) return;
    const lag = (+lsGet('hz5hlo') || 0) / 1000; let prev = null;
    const tick = () => {
      if(my !== sound.seq || sound.state === 'idle' || sound.state === 'error'){ if(prev) prev.classList.remove('on'); return; }
      const t = (player.currentTime - lag + 0.04) * 100; let k = -1; if(t >= T[0] && t < T[T.length - 1]) for(let i = 0; i < at.length; i++) if(t >= T[at[i]]) k = i;
      const w = k < 0 ? null : ws[k]; if(w !== prev){ if(prev) prev.classList.remove('on'); if(w) w.classList.add('on'); prev = w; }
      hlRaf = requestAnimationFrame(tick);
    };
    tick();
  }).catch(() => {});
}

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

/* Слияние прогресса двух устройств. Перенесено без изменений из src/js/101: правила обязаны совпадать со старой страницей. */
const LOCAL_ONLY = new Set(['tab','idx','deck','scope','listenMode','qmode','auto','tiles','extra','sw','sp','ls','theme','speed','open','_ts','wlm','wlk','wls','wlr','wlh','wlg','wlt']);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
// карточка слова: берём ту, что повторялась позже (lr), при равенстве — где больше повторений (n)
function pickCard(a, b){
  if(!a) return b; if(!b) return a;
  const la = a.lr || 0, lb = b.lr || 0;
  if(la !== lb) return la > lb ? a : b;
  return (b.n || 0) > (a.n || 0) ? b : a;
}
function mergeProg(a, b){
  const out = Object.assign({}, a);
  Object.keys(b).forEach(id => { out[id] = pickCard(a[id], b[id]); });
  return out;
}
// универсальное слияние вложенных объектов: числа — максимум, объекты — рекурсивно
function mergeDeep(a, b, bNewer){
  if(typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if(isObj(a) && isObj(b)){
    const out = Object.assign({}, a);
    Object.keys(b).forEach(k => { out[k] = (k in a) ? mergeDeep(a[k], b[k], bNewer) : b[k]; });
    return out;
  }
  return bNewer ? b : a;
}
// v19: серия {d: 'Г-М-Д', n}. Дата одна — больше n. Даты разные: берём более позднюю; если дни подряд, серия
// продолжается (n раннего + 1), но не меньше n позднего. Так «30 дней в облаке + занялся до входа» даёт 31, а не 1.
const dayNum = d => { const p = String(d).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
// site57: мягкая серия. Поле f — пропущенный день, закрытый заморозкой (не чаще раза в 7 дней). Дни через один (разрыв 2) тоже
// продолжают серию, если у раннего устройства заморозка свободна; тогда f = пропущенный день. Поле f не пишем, если его нет.
const dayStr = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const laterF = (x, y) => !x ? y : !y ? x : (dayNum(x) >= dayNum(y) ? x : y);
const mkSk = (d, n, f) => f ? { d, n, f } : { d, n };
function mergeSk(a, b){
  if(!a) return b; if(!b) return a;
  const da = dayNum(a.d), db = dayNum(b.d);
  if(!(da >= 0) || !(db >= 0)) return (a.n || 0) >= (b.n || 0) ? a : b;
  if(da === db) return mkSk(a.d, Math.max(a.n || 0, b.n || 0), laterF(a.f, b.f));
  const early = da < db ? a : b, late = da < db ? b : a, gap = Math.abs(da - db);
  if(gap === 1) return mkSk(late.d, Math.max(late.n || 0, (early.n || 0) + 1), laterF(early.f, late.f));
  if(gap === 2 && (!early.f || dayNum(early.d) + 1 - dayNum(early.f) >= 7)) return mkSk(late.d, Math.max(late.n || 0, (early.n || 0) + 1), laterF(late.f, dayStr(dayNum(early.d) + 1)));
  return mkSk(late.d, late.n || 0, late.f);
}
// site57: история недель wh = { 'ГГГГ-ММ-ДД': { s, m } } (12 последних). По неделям — максимум s и m; неделя, проигравшая в слиянии wk
// (другая неделя у другой стороны), не пропадает, а уходит в wh.
function mergeWh(L, R, wk){
  const W = {};
  const add = (w, s, m) => { if(!(s > 0)) return; const p = W[w]; W[w] = { s: Math.max(s, p ? p.s : 0), m: Math.max(m || 0, p ? p.m : 0) }; };
  [L, R].forEach(S => {
    Object.keys(S.wh || {}).forEach(w => { const v = S.wh[w]; if(v) add(w, v.s, v.m); });
    if(S.wk && S.wk.w && (!wk || S.wk.w !== wk.w)) add(S.wk.w, S.wk.s, S.wk.m);
  });
  const ks = Object.keys(W).sort(); ks.slice(0, Math.max(0, ks.length - 12)).forEach(k => delete W[k]);
  return W;
}
// site44: метка сброса st.reset (мс). Кнопка «Сбросить прогресс» ставит её; при слиянии сторона с более ранней меткой
// (или без метки) теряет всё, что старше метки: иначе с другого устройства прогресс «воскресал».
// Сохраняем только то, у чего есть собственное время и оно позже сброса: карточки слов (lr) и топики (d).
// Зачёты разделов, доли, xp, серия, письмо, лучшие результаты топиков времени не имеют — у старой стороны они отбрасываются целиком.
function afterReset(S, T){
  const o = Object.assign({}, S), P = S.prog || {}, TL = S.tl || {};
  o.prog = {}; Object.keys(P).forEach(id => { if(P[id] && (P[id].lr || 0) > T) o.prog[id] = P[id]; });
  o.tl = {}; Object.keys(TL).forEach(t => { if(TL[t] && (TL[t].d || 0) > T) o.tl[t] = TL[t]; });
  o.pt = {}; o.pp = {}; o.tp = {}; o.wr = {};
  o.wl = {}; Object.keys(S.wl || {}).forEach(id => { const v = S.wl[id]; if(v && Math.max(v.l || 0, v.f || 0) > T) o.wl[id] = v; });   // «Списки»: только записи со временем позже сброса
  delete o.xp; delete o.sk;
  // site56: ошибки заданий (err) и пометки «исправлено» (errx) — только записи со временем позже сброса
  ['err', 'errx'].forEach(f => { const M = S[f] || {}, r = {}; Object.keys(M).forEach(id => { if((M[id] || 0) > T) r[id] = M[id]; }); if(Object.keys(r).length) o[f] = r; else delete o[f]; });
  return o;
}
// site56: err = { id задания: время последней ошибки }, errx = { id: время исправления верным ответом }. По ключам — большее время;
// ошибка гасится, если исправление не раньше неё (иначе исправленное на одном устройстве воскресало бы с другого). Не больше 60 записей в каждом.
function mergeErr(L, R){
  const e = {}, x = {};
  [L, R].forEach(S => {
    Object.keys(S.err || {}).forEach(k => { e[k] = Math.max(e[k] || 0, S.err[k] || 0); });
    Object.keys(S.errx || {}).forEach(k => { x[k] = Math.max(x[k] || 0, S.errx[k] || 0); });
  });
  Object.keys(e).forEach(k => { if((x[k] || 0) >= e[k]) delete e[k]; });
  [e, x].forEach(m => { const ks = Object.keys(m); if(ks.length > ERR_MAX) ks.sort((a, b) => m[b] - m[a]).slice(ERR_MAX).forEach(k => delete m[k]); });
  return { err: e, errx: x };
}
function mergeState(L, R){
  const bNewer = (R._ts || 0) > (L._ts || 0);
  const rl = L.reset || 0, rr = R.reset || 0, T = Math.max(rl, rr);
  if(rl !== rr){ if(rl < T) L = afterReset(L, T); else R = afterReset(R, T); }
  const out = Object.assign({}, L);
  Object.keys(R).forEach(k => {
    if(LOCAL_ONLY.has(k) || k === 'err' || k === 'errx' || k === 'wh') return;   // err/errx и wh — ниже, отдельными блоками
    if(k === 'prog') out.prog = mergeProg(L.prog || {}, R.prog || {});
    else if(k === 'sk') out.sk = mergeSk(L.sk, R.sk);   // v19: серия дней — по датам, а не «от более свежей стороны»
    else if(k === 'act'){ const a = L.act, b = R.act; out.act = !a ? b : !b ? a : a.d === b.d ? { d: a.d, s: Math.max(a.s, b.s) } : (bNewer ? b : a); }   // минуты за день: тот же день — больше, разные дни — от свежей стороны
    else if(k === 'tl'){ const a = L.tl || {}, b = R.tl || {}, o = {}; Object.keys(Object.assign({}, a, b)).forEach(t => { const x = a[t], y = b[t]; o[t] = !x ? y : !y ? x : ((y.d || 0) > (x.d || 0) || ((y.d || 0) === (x.d || 0) && (y.s || 0) > (x.s || 0))) ? y : x; }); out.tl = o; }   // выученные топики: берём запись с более поздней датой (или дальше по шагам)
    else if(k === 'wk'){ const a = L.wk, b = R.wk; out.wk = !a ? b : !b ? a : a.w === b.w ? (a.m || b.m ? { w: a.w, s: Math.max(a.s, b.s), m: Math.max(a.m || 0, b.m || 0) } : { w: a.w, s: Math.max(a.s, b.s) }) : (a.w > b.w ? a : b); }   // минуты за неделю: та же неделя — больше, разные — более поздняя (m — слов помню, site57)
    else if(!(k in L)) out[k] = R[k];
    else out[k] = mergeDeep(L[k], R[k], bNewer);
  });
  if(L.err || R.err || L.errx || R.errx){ const m = mergeErr(L, R); ['err', 'errx'].forEach(f => { if(Object.keys(m[f]).length) out[f] = m[f]; else delete out[f]; }); }   // site56
  if(L.wh || R.wh || (L.wk && R.wk)){ const W = mergeWh(L, R, out.wk); if(Object.keys(W).length) out.wh = W; else delete out.wh; }   // site57
  if(T) out.reset = T;
  return out;
}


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

/* Дневник занятий для раздела «Прогресс»: сколько секунд и ответов было в каждый день. В прогрессе hz5v1 таких данных нет, есть только недели.
   Лежит в своём ключе hz5days: { 'ГГГГ-ММ-ДД': [секунды, ответы, верные с первого раза] }. Старая страница чужой ключ не трогает.
   Копия идёт в облако вместе с прогрессом (extraFields.days). Две копии одного дня сливаем по большему числу. */
let dayLog = {};
const DAYS_MAX = 400;
const dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
function dayClean(o){
  const out = {}; if(!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).filter(k => /^20\d\d-[01]\d-[0-3]\d$/.test(k) && Array.isArray(o[k])).sort().slice(-DAYS_MAX).forEach(k => {
    const a = [0, 1, 2].map(i => Math.max(0, Math.min(86400, Math.round(+o[k][i]) || 0))); a[2] = Math.min(a[1], a[2]); if(a[0] || a[1]) out[k] = a;
  });
  return out;
}
function dayMerge(o){ const a = dayClean(o); Object.keys(a).forEach(k => { const b = dayLog[k]; dayLog[k] = b ? a[k].map((v, i) => Math.max(v, b[i])) : a[k]; }); }
function dayStore(){
  dayMerge(lsJson('hz5days', {})); dayLog = dayClean(dayLog);           // вторая вкладка могла записать своё
  if(Object.keys(dayLog).length){ lsSet('hz5days', JSON.stringify(dayLog)); extraFields.days = dayLog; } else dayWipe();
}
function dayWipe(){ dayLog = {}; lsDel('hz5days'); delete extraFields.days; }
const dayRow = () => { const k = dayKey(); return dayLog[k] || (dayLog[k] = [0, 0, 0]); };
let dayTicks = 0;
function daySecond(){ const r = dayRow(); r[0] = Math.max(r[0] + 1, actSec()); if(++dayTicks % 10 === 0) dayStore(); }
function dayAnswer(ok){ const r = dayRow(); r[1]++; if(ok) r[2]++; dayStore(); }
addEventListener('pagehide', dayStore);
dayMerge(extraFields.days); dayStore();
// время, набранное сегодня до появления дневника, известно из st.act
if(actSec() > 0){ dayRow()[0] = Math.max(dayRow()[0], actSec()); dayStore(); }

/* ===== «Списки»: сравнение свободно написанного знака с эталоном =====
   Все координаты — «экранные» 1024×1024, y вниз. У эталона (Hanzi Writer) y вверх, поэтому sy = 900 − y (так рисует и сам Hanzi Writer).
   Знак эталона = медианы черт (средняя линия каждой черты); рисунок ученика = ломаные линии, по одной на касание. */
const WMK = { N: 24, TH: 118, LP: 1.7, LS: .45 };   // N — точек на черту при сравнении; TH — порог «черта совпала» (средний промах в единицах 1024)
const wmDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const wmLen = p => { let s = 0; for(let i = 1; i < p.length; i++) s += wmDist(p[i - 1], p[i]); return s; };
function wmResample(p, n){
  if(p.length === 1) return Array.from({ length: n }, () => p[0].slice());
  const L = [0]; for(let i = 1; i < p.length; i++) L.push(L[i - 1] + wmDist(p[i - 1], p[i]));
  const T = L[L.length - 1]; if(T < 1e-6) return Array.from({ length: n }, () => p[0].slice());
  const out = []; let j = 0;
  for(let k = 0; k < n; k++){
    const t = T * k / (n - 1); while(j < p.length - 2 && L[j + 1] < t) j++;
    const seg = L[j + 1] - L[j], u = seg > 0 ? (t - L[j]) / seg : 0;
    out.push([p[j][0] + (p[j + 1][0] - p[j][0]) * u, p[j][1] + (p[j + 1][1] - p[j][1]) * u]);
  }
  return out;
}
// Венгерский алгоритм (минимальная стоимость назначения, квадратная матрица n×n)
function wmHung(a){
  const n = a.length, INF = 1e18, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for(let i = 1; i <= n; i++){
    p[0] = i; let j0 = 0; const minv = Array(n + 1).fill(INF), used = Array(n + 1).fill(false);
    do{
      used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
      for(let j = 1; j <= n; j++) if(!used[j]){
        const cur = a[i0 - 1][j - 1] - u[i0] - v[j];
        if(cur < minv[j]){ minv[j] = cur; way[j] = j0; }
        if(minv[j] < delta){ delta = minv[j]; j1 = j; }
      }
      for(let j = 0; j <= n; j++){ if(used[j]){ u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    }while(p[j0] !== 0);
    do{ const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; }while(j0);
  }
  const res = Array(n); for(let j = 1; j <= n; j++) res[p[j] - 1] = j - 1; return res;
}
const wmApply = (T, p) => p.map(q => [(q[0] - T.ux) * T.sx + T.rx, (q[1] - T.uy) * T.sy + T.ry]);
// Назначение черт ученика (U, уже в выбранных координатах) эталонным (R): минимизируем сумму промахов; несовпавшая черта «стоит» P = TH/2
function wmAssign(U, R){
  const nu = U.length, nr = R.length, n = nu + nr, P = WMK.TH / 2, C = [], A = [];
  const Us = U.map(s => wmResample(s, WMK.N)), Rs = R.map(s => wmResample(s, WMK.N));
  for(let i = 0; i < nu; i++){ C.push([]); for(let j = 0; j < nr; j++){
    let f = 0, r = 0; for(let k = 0; k < WMK.N; k++){ f += wmDist(Us[i][k], Rs[j][k]); r += wmDist(Us[i][WMK.N - 1 - k], Rs[j][k]); }
    f /= WMK.N; r /= WMK.N; C[i].push({ c: Math.min(f, r), f, r });
  } }
  for(let i = 0; i < n; i++){ A.push([]); for(let j = 0; j < n; j++) A[i].push(i < nu && j < nr ? Math.min(C[i][j].c, 2 * P) : i < nu ? P : j < nr ? P : 0); }
  const as = n ? wmHung(A) : [], pairs = [], mu = Array(nu).fill(-1), mr = Array(nr).fill(-1); let score = 0;
  for(let i = 0; i < nu; i++){ const j = as[i]; if(j < nr && C[i][j].c < WMK.TH){ pairs.push({ i, j, c: C[i][j].c, f: C[i][j].f, r: C[i][j].r, rev: C[i][j].r < C[i][j].f }); mu[i] = j; mr[j] = i; score += C[i][j].c; } else score += P; }
  for(let j = 0; j < nr; j++) if(mr[j] < 0) score += P;
  return { pairs, mu, mr, score, Us, Rs, C };
}
// подгонка размера и положения по каждой оси: r ≈ (q − mq)·k + mr (метод наименьших квадратов по совпавшим парам).
// q = (p − ux)·sx + rx — точка ученика в текущих координатах T, значит p ↦ (p − ux)·sx·k + (rx − mq)·k + mr.
function wmFit(T, A){
  const q = [[], []], r = [[], []];
  A.pairs.forEach(pr => { const u = A.Us[pr.i], e = A.Rs[pr.j]; for(let k = 0; k < WMK.N; k++){ const t = pr.rev ? u[WMK.N - 1 - k] : u[k]; q[0].push(t[0]); q[1].push(t[1]); r[0].push(e[k][0]); r[1].push(e[k][1]); } });
  if(q[0].length < 2 * WMK.N) return null;
  const ax = d => { const o = q[d], e = r[d], n = o.length, mq = o.reduce((a, b) => a + b, 0) / n, mr = e.reduce((a, b) => a + b, 0) / n; let c = 0, v = 0; for(let k = 0; k < n; k++){ c += (o[k] - mq) * (e[k] - mr); v += (o[k] - mq) ** 2; } return { k: v > 1e-6 ? Math.max(.75, Math.min(1.33, c / v)) : 1, mq, mr }; };
  const X = ax(0), Y = ax(1);
  return { ux: T.ux, uy: T.uy, sx: T.sx * X.k, sy: T.sy * Y.k, rx: (T.rx - X.mq) * X.k + X.mr, ry: (T.ry - Y.mq) * Y.k + Y.mr };
}
/* Главная функция. user — массив черт [[x,y],…] в порядке рисования, ref — медианы эталона в экранных координатах.
   Возвращает { ok, pairs, missing, extra, dir, seq, seqOk, T, strokes (черты ученика в координатах эталона) }. */
function wmCompare(user, ref){
  const U0 = user.filter(s => s.length).slice(0, 60);
  const pts = a => a.reduce((o, s) => o.concat(s), []);
  const bb = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
  const rb = bb(pts(ref)), cands = [{ ux: 0, uy: 0, sx: 1, sy: 1, rx: 0, ry: 0 }];   // 1) рисунок как есть
  if(U0.length){
    const ub = bb(pts(U0)), cl = s => Math.max(.5, Math.min(2, s));
    const s1 = cl(Math.max(rb.w / Math.max(ub.w, 1), rb.h / Math.max(ub.h, 1)));
    cands.push({ ux: ub.cx, uy: ub.cy, sx: s1, sy: s1, rx: rb.cx, ry: rb.cy });   // 2) по габаритам, пропорции сохранены
    cands.push({ ux: ub.cx, uy: ub.cy, sx: (ub.w < 80 || rb.w < 80) ? s1 : cl(rb.w / ub.w), sy: (ub.h < 80 || rb.h < 80) ? s1 : cl(rb.h / ub.h), rx: rb.cx, ry: rb.cy });   // 3) по габаритам отдельно по осям
    cands.push({ ux: ub.cx, uy: ub.cy, sx: 1, sy: 1, rx: rb.cx, ry: rb.cy });   // 4) только сдвиг центра
  }
  let best = null;
  // рисунок «как есть» (кандидат 1) предпочитаем, если другой кандидат выигрывает меньше чем на 10 ед.: так при пропуске крайней черты не «растягиваем» остальные
  const tryT = T => { const U = U0.map(s => wmApply(T, s)), A = wmAssign(U, ref); if(!best || A.score < best.A.score - (best.T === cands[0] ? 10 : 1e-9)){ best = { T, U, A }; return true; } return false; };
  cands.forEach(tryT);
  for(let it = 0; it < 3 && U0.length; it++){ const T2 = wmFit(best.T, best.A); if(!T2 || !tryT(T2)) break; }   // уточняем, пока счёт улучшается
  const { A, T, U } = best, pairs = A.pairs, missing = [], extra = [], dir = [], loose = [];
  A.mr.forEach((i, j) => { if(i < 0) missing.push(j); });
  A.mu.forEach((j, i) => { if(j < 0) extra.push(i); });
  // второй проход: «пропущенная» и «лишняя» черта той же формы рядом друг с другом — это неточная черта, а не ошибка
  const cand = [];
  extra.forEach(i => missing.forEach(j => {
    const u = A.Us[i], e = A.Rs[j]; let f = 0, r = 0, mu = [0, 0], me = [0, 0];
    for(let k = 0; k < WMK.N; k++){ mu[0] += u[k][0]; mu[1] += u[k][1]; me[0] += e[k][0]; me[1] += e[k][1]; f += wmDist(u[k], e[k]); r += wmDist(u[WMK.N - 1 - k], e[k]); }
    mu = mu.map(v => v / WMK.N); me = me.map(v => v / WMK.N);
    let sf = 0, sr = 0; for(let k = 0; k < WMK.N; k++){ const a = u[k], b = u[WMK.N - 1 - k], c = e[k]; sf += wmDist([a[0] - mu[0], a[1] - mu[1]], [c[0] - me[0], c[1] - me[1]]); sr += wmDist([b[0] - mu[0], b[1] - mu[1]], [c[0] - me[0], c[1] - me[1]]); }
    const pos = Math.min(f, r) / WMK.N, shape = Math.min(sf, sr) / WMK.N;
    if(pos < WMK.TH * WMK.LP && shape < WMK.TH * WMK.LS) cand.push({ i, j, c: pos, shape, rev: sr < sf, f: f / WMK.N, r: r / WMK.N });
  }));
  cand.sort((a, b) => a.shape - b.shape);
  cand.forEach(c => { if(extra.includes(c.i) && missing.includes(c.j)){ extra.splice(extra.indexOf(c.i), 1); missing.splice(missing.indexOf(c.j), 1); pairs.push({ i: c.i, j: c.j, c: c.c, f: c.f, r: c.r, rev: c.rev, loose: true }); loose.push(c.j); } });
  // Терпимость к манере письма (как в живом почерке): 1) черта в два касания; 2) две соседние черты одним движением; 3) случайное касание.
  const pc = (a, b) => { const x = wmResample(a, WMK.N), y = wmResample(b, WMK.N); let f = 0, r = 0; for(let k = 0; k < WMK.N; k++){ f += wmDist(x[k], y[k]); r += wmDist(x[WMK.N - 1 - k], y[k]); } return Math.min(f, r) / WMK.N; };
  const split = [], merged = [], ignored = [], parts = [], lim = WMK.TH * .9, opts = [];
  extra.forEach((a, x) => extra.forEach((b2, y) => { if(x < y) missing.forEach(j => { const c = pc(U[a].concat(U[b2]), ref[j]); if(c < lim) opts.push({ t: 's', c, a, b: b2, j }); }); }));
  extra.forEach(i => missing.forEach(j => missing.forEach(k => { if(j < k){ const c = pc(U[i], ref[j].concat(ref[k])); if(c < lim) opts.push({ t: 'm', c, i, j, k }); } })));
  // «прилипание»: одна половина разорванной черты (или слитный росчерк) уже совпала с одной эталонной чертой, вторая часть осталась лишней/пропущенной
  pairs.forEach(p => {
    if(p.loose || p.split || p.merged) return;
    extra.forEach(e => { const c = pc(e > p.i ? U[p.i].concat(U[e]) : U[e].concat(U[p.i]), ref[p.j]); if(c < lim && c < p.c - 5) opts.push({ t: 'p', c, p, e }); });
    missing.forEach(k => { const c = pc(U[p.i], p.j < k ? ref[p.j].concat(ref[k]) : ref[k].concat(ref[p.j])); if(c < lim && c < p.c - 5) opts.push({ t: 'q', c, p, k }); });
  });
  opts.sort((p, q) => p.c - q.c).forEach(o => {
    if(o.t === 'p' && extra.includes(o.e) && !o.p.split){ extra.splice(extra.indexOf(o.e), 1); parts.push(o.e); o.p.split = true; o.p.c = o.c; split.push(o.p.j); return; }
    if(o.t === 'q' && missing.includes(o.k) && !o.p.merged){ missing.splice(missing.indexOf(o.k), 1); o.p.merged = true; merged.push([Math.min(o.p.j, o.k), Math.max(o.p.j, o.k)]); pairs.push({ i: o.p.i, j: o.k, c: o.c, f: o.c, r: o.c, rev: false, merged: true }); o.p.c = o.c; return; }
    if(o.t === 's' && extra.includes(o.a) && extra.includes(o.b) && missing.includes(o.j)){
      extra.splice(extra.indexOf(o.a), 1); extra.splice(extra.indexOf(o.b), 1); missing.splice(missing.indexOf(o.j), 1); split.push(o.j); parts.push(o.b);
      pairs.push({ i: o.a, j: o.j, c: o.c, f: o.c, r: o.c, rev: false, split: true });
    } else if(o.t === 'm' && extra.includes(o.i) && missing.includes(o.j) && missing.includes(o.k)){
      extra.splice(extra.indexOf(o.i), 1); missing.splice(missing.indexOf(o.j), 1); missing.splice(missing.indexOf(o.k), 1); merged.push([o.j, o.k]);
      pairs.push({ i: o.i, j: o.j, c: o.c, f: o.c, r: o.c, rev: false, merged: true }, { i: o.i, j: o.k, c: o.c, f: o.c, r: o.c, rev: false, merged: true });
    }
  });
  for(let k = extra.length - 1; k >= 0; k--) if(wmLen(U[extra[k]]) < 40){ ignored.push(extra[k]); extra.splice(k, 1); }   // случайное касание не считаем лишней чертой
  // подсказки о порядке и направлении — только по «уверенным» парам: у черты ученика нет почти такого же по промаху соседа в эталоне
  const sure = pr => !pr.loose && !pr.split && !pr.merged && A.C[pr.i].every((o, j) => j === pr.j || o.c - pr.c >= 30);
  pairs.forEach(pr => { if(sure(pr) && pr.r < pr.f * .7 && pr.f - pr.r > 30 && wmLen(ref[pr.j]) >= 200) dir.push(pr); });
  const seq = pairs.filter(sure).sort((a, b) => a.i - b.i).map(p => p.j);
  const seqOk = seq.every((v, k) => k === 0 || v > seq[k - 1]);
  return { ok: !missing.length && !extra.length, pairs, missing, extra, dir, loose, split, merged, ignored, parts, seq, seqOk, T, strokes: U, score: A.score };
}


/* Интонация: высота голоса (F0) и сравнение кривых. Перенесён из src/js/018, 017. */
function f0Track(x, sr){
  const dec = Math.max(1, Math.round(sr / 11025)), n = Math.floor(x.length / dec), y = new Float32Array(n);
  for(let i = 0; i < n; i++){ let a = 0; for(let k = 0; k < dec; k++) a += x[i * dec + k]; y[i] = a / dec; }
  const r = sr / dec, win = Math.round(r * 0.03), hop = Math.round(r * 0.01), lo = Math.floor(r / 400), hi = Math.min(Math.ceil(r / 70), win - 1);
  let peak = 0; for(let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(y[i]));
  const out = [], gate = Math.max(0.01, peak * 0.08);
  for(let st0 = 0; st0 + win + hi <= n || st0 + 2 * win <= n; st0 += hop){
    let e0 = 0; for(let i = 0; i < win; i++) e0 += y[st0 + i] * y[st0 + i];
    if(Math.sqrt(e0 / win) < gate){ out.push(0); continue; }
    const ac = []; let best = 0;
    for(let l = lo; l <= hi && st0 + win + l <= n; l++){
      let c = 0, e1 = 0; for(let i = 0; i < win; i++){ const b = y[st0 + i + l]; c += y[st0 + i] * b; e1 += b * b; }
      const v = c / (Math.sqrt(e0 * e1) || 1); ac.push(v); if(v > best) best = v;
    }
    // самый короткий период, почти не уступающий лучшему (иначе кратный лаг 2T даёт «октаву вниз»): локальный максимум не ниже 0,9 от лучшего
    let bl = 0; for(let k = 1; k < ac.length - 1; k++){ if(ac[k] >= 0.9 * best && ac[k] >= ac[k - 1] && ac[k] >= ac[k + 1]){ bl = lo + k; break; } }
    out.push(best >= 0.5 && bl ? r / bl : 0);
  }
  return out;
}
function f0Contour(f0, N){
  N = N || 60; const v = f0.filter(f => f > 0); if(v.length < 6) return null;
  let s = v.map(f => 12 * Math.log2(f));
  s = s.map((_, i) => { const w = s.slice(Math.max(0, i - 2), i + 3).sort((a, b) => a - b); return w[w.length >> 1]; });   // медиана из 5: убирает «прыжки» на октаву
  const med = s.slice().sort((a, b) => a - b)[s.length >> 1]; s = s.map(t => t - med);
  const sd = Math.max(1.5, Math.sqrt(s.reduce((a, t) => a + t * t, 0) / s.length)); s = s.map(t => t / sd);
  return Array.from({ length: N }, (_, i) => { const p = i * (s.length - 1) / (N - 1), a = Math.floor(p), b = Math.min(s.length - 1, a + 1); return s[a] + (s[b] - s[a]) * (p - a); });
}
function dtwScore(a, b, band){
  const n = a.length, m = b.length, INF = 1e9; band = band || 12;
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  D[0][0] = 0;
  for(let i = 1; i <= n; i++) for(let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++){
    const c = Math.abs(a[i - 1] - b[j - 1]); let p = D[i - 1][j - 1], pl = L[i - 1][j - 1];
    if(D[i - 1][j] < p){ p = D[i - 1][j]; pl = L[i - 1][j]; } if(D[i][j - 1] < p){ p = D[i][j - 1]; pl = L[i][j - 1]; }
    D[i][j] = p + c; L[i][j] = pl + 1;
  }
  const d = D[n][m] / Math.max(1, L[n][m]);
  return { d, pct: Math.round(100 * Math.max(0, 1 - d / 1.2)) };
}
function lcsMark(target, said){
  const n = target.length, m = said.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) dp[i][j] = target[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false); let i = 0, j = 0;
  while(i < n && j < m){ if(target[i] === said[j]){ hit[i] = true; i++; j++; } else if(dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return hit;
}

/* Общие части интерфейса: адреса экранов, пиньинь, кнопка звука, гравюры, сообщения, окна, шапка с разделами. */
const main = $('#main'), wide = matchMedia('(min-width:1000px)');   // wide: горизонтальная шапка и экраны в две колонки
const svg = (d, c, vb) => `<svg class="${c || ''}" viewBox="${vb || '0 0 24 24'}" aria-hidden="true">${d}</svg>`;
const SVG = {
  spk: svg('<path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M17 9.5q2 2.5 0 5M19.8 7q3.700 5 0 10"/>'),
  slow: svg('<path d="M4 9v6h4l6 4V5L8 9z"/><path class="w" d="M18 10v4M21.5 10v4"/>'),
  flag: svg('<path d="M6 21V4h11l-2 4 2 4H6"/>'), stop: svg('<path d="M7 7h10v10H7z"/>'),
  ar: svg('<path d="M2 11h25M18 2l9 9-9 9"/>', 'ar', '0 0 30 22'), up: svg('<path d="M4 18 20 2M7 2h13v13"/>', 'ar', '0 0 24 20'), back: svg('<path d="M28 11H3M12 2l-9 9 9 9"/>', 'ar', '0 0 30 22'),
  ok: svg('<path d="m4 12.5 5.5 5.5L20 6.5"/>'), find: svg('<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5.5 5.5"/>'), fav: svg('<path d="M5 3h14v22l-7-6-7 6z"/>', '', '0 0 24 28'),
  me: svg('<circle cx="12" cy="8" r="4.2"/><path d="M4 21c.6-5 4-7 8-7s7.4 2 8 7"/>')
};
const circ = '<span class="circ">' + SVG.ar + '</span>', tick = '<span class="ck">' + SVG.ok + '</span>';
/* Гравюра из src/app/art. Нет рисунка в списке — пустая строка. Телефону отдаём файл поменьше. Картинки украшают, поэтому alt пустой. */
const bigArt = matchMedia('(min-width:700px)');
const hasArt = n => !!FILES.art[n];
const art = (n, cls, first) => { const a = FILES.art[n]; return a ? `<img class="art ${cls || ''}" src="${bigArt.matches ? a.f : a.m}" width="${a.w}" height="${a.h}" alt="" decoding="async" ${first ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''; };
/* Крупный заголовок с красной точкой. Если название кончается на «!» или «?», красным становится сам знак. Последнее слово и знак не разрываются. */
function dotted(t){
  const m = /^(.*?)([!?])?$/.exec(String(t).trim()), w = m[1].replace(/ —/g, '\u00a0—').replace(/(^| )(с|в|у|на|из|я|и) (?=\S)/gi, '$1$2\u00a0').split(' '), last = w.pop();
  return (w.length ? esc(w.join(' ')) + ' ' : '') + `<span class="nb">${esc(last)}${m[2] ? `<i class="pt">${m[2]}</i>` : '<i class="dot"></i>'}</span>`;
}
const lenCls = t => { const n = String(t).length; return n <= 11 ? 's' : n <= 22 ? 'm' : n <= 30 ? 'l' : 'xl'; };   // длинные названия уроков набираем мельче
/* ---- пиньинь и иероглифы ---- */
const toneOf = s => { const d = String(s).normalize('NFD'); return /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0; };
const SYLL = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![a-zāáǎàēéěèīíǐìōóǒòūúǔù]))?/gi;
// номер тона в классе слога (t1–t4, t0): цветом тоны не красим, на сайте три цвета; буквы, которые не складываются в слог, остаются как есть
const py = s => esc(s).replace(SYLL, m => `<span class="t${toneOf(m)}">${m}</span>`);
// слоги известны точно (w.syl), пробелы и дефисы берём из записи слова (w.disp): zǎoshang hǎo, а не zǎoshanghǎo
const pyW = w => {
  if(!w.syl) return py(pyOf(w));
  const sp = x => `<span class="t${toneOf(x)}">${esc(x)}</span>`; let s = String(w.disp || ''), out = '';
  for(const x of w.syl){ const i = s.toLowerCase().indexOf(x.toLowerCase()); if(i < 0) return w.syl.map(sp).join(''); out += esc(s.slice(0, i)) + sp(s.substr(i, x.length)); s = s.slice(i + x.length); }
  return out + esc(s);
};
const zh = t => `<span class="zh" lang="zh-CN">${esc(t)}</span>`;
const zhWrap = t => esc(t).replace(/[\u3000-\u303f\u3400-\u9fff\uff01-\uff1f…]*[\u3400-\u9fff][\u3000-\u303f\u3400-\u9fff\uff01-\uff1f…]*/g, m => `<span class="zh" lang="zh-CN">${m}</span>`);
const noPy = () => st.pm === 'off';
// фраза с пиньинем над словами; data-c — сколько в слове знаков (для подсветки во время звука)
// знаки препинания держим вместе со словом: с точки или запятой строка не начинается, открывающей кавычкой не заканчивается
const CLOSE_P = /^[，。？！、；：”’）》…,.?!;:)]$/, OPEN_P = /^[“‘（《(]$/;
const ruby = text => {
  const out = []; let hold = '';
  segHz(text).forEach(([t, p]) => {
    const h = HZ_RE.test(t) ? `<ruby data-c="${[...t].length}">${esc(t)}<rt>${p ? py(p) : ''}</rt></ruby>` : `<span>${esc(t)}</span>`;
    if(OPEN_P.test(t)) hold += h; else if(CLOSE_P.test(t) && out.length) out[out.length - 1].push(h); else { out.push(hold ? [hold, h] : [h]); hold = ''; }
  });
  return out.map(a => a.length > 1 ? `<span class="nb">${a.join('')}</span>` : a[0]).join('') + hold;
};
const rubyBox = (text, cls) => `<div class="zh ${cls || ''} ${noPy() ? 'nopy' : ''}" lang="zh-CN">${ruby(text)}</div>`;

/* ---- кнопка звука: одна на весь сайт ---- */
let sayN = 0;
const sayReg = {};
function sayBtn(it, o){
  o = o || {}; const n = ++sayN; sayReg[n] = [it, o]; if(n > 900) delete sayReg[n - 900];
  return `<button type="button" class="ico ${o.cls || ''}" data-say="${n}" data-tag="${esc(o.tag || it.id)}${o.slow ? '~s' : ''}" aria-label="${o.slow ? 'Послушать медленно' : 'Послушать'}${o.label ? ': ' + esc(o.label) : ''}">${o.icon || (o.slow ? SVG.slow : SVG.spk)}</button>`;
}
function saySync(){ $$('[data-say]').forEach(b => { const on = b.dataset.tag === sound.id && sound.state !== 'idle'; ['loading', 'playing', 'error'].forEach(c => b.classList.toggle(c, on && sound.state === c)); if(on && sound.state === 'loading') b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy'); }); }
soundSubs.add(saySync);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if(!b) return;
  const [it, o] = sayReg[b.dataset.say] || []; if(!it) return;
  if(b.dataset.tag === sound.id && sound.state === 'playing') return stopSound();   // повторное нажатие во время звука — стоп
  const box = b.closest('[data-hl]'); play(it, Object.assign({}, o, { tag: b.dataset.tag })); if(box && !o.exam) followText(box, it.id);
});

/* ---- сообщения и окна ---- */
let toastT = 0;
function toast(t){ const b = $('#toast'); b.textContent = t; b.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('show'), Math.max(3200, t.length * 60)); }
const live = t => { const b = $('#live'); b.textContent = ''; setTimeout(() => { b.textContent = t; }, 40); };
/* окно с выбором; возвращает значение нажатой кнопки или null. btns: [[значение, подпись, класс]] */
function ask(title, html, btns){
  return new Promise(res => {
    const d = $('#dlg'); d.innerHTML = `<h2 id="dlgt">${esc(title)}</h2>${html || ''}<div class="btns">${btns.map(([v, t, c]) => `<button type="button" class="${c || 'alt'} wide" data-v="${v}">${esc(t)}</button>`).join('')}</div>`;
    const done = v => { d.onclick = d.onclose = null; if(d.open) d.close(); res(v); };
    d.onclick = e => { const b = e.target.closest('[data-v]'); if(b) done(b.dataset.v); else if(e.target === d) done(null); };
    d.onclose = () => done(null);
    if(d.showModal) d.showModal(); else d.setAttribute('open', '');
  });
}
/* ---- маленькие части разметки ---- */
const sw = (name, cur, opts, label) => `<div class="sw" role="group" aria-label="${esc(label || name)}" data-sw="${name}">${opts.map(([v, t, s]) => `<button type="button" aria-pressed="${String(v) === String(cur)}" data-v="${v}">${esc(t)}${s ? ` <small>${esc(s)}</small>` : ''}</button>`).join('')}</div>`;
const tgl = (name, on, t, s) => `<button type="button" class="tgl" role="switch" aria-checked="${!!on}" data-tgl="${name}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><i></i></button>`;
const sel = (name, cur, opts, label) => `<label class="lb" for="f-${name}">${esc(label)}</label><select class="fld" id="f-${name}" data-sel="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const back = (href, t) => `<a class="back" href="${href}">${SVG.back}${esc(t)}</a>`;
// назад по умолчанию ведёт в корень раздела, а на самом корне кнопки нет
const ROOT = { course: ['#/course', 'Программа'], dict: ['#/dict', 'Словарь'], practice: ['#/practice', 'Практика'], progress: ['#/report', 'Прогресс'] };
const up = () => { const r = ROOT[SEC[location.hash.split('/')[1] || '']]; return r && r[0] !== location.hash ? back(r[0], r[1]) : ''; };
const head = (t, p, href, bt) => (href ? back(href, bt) : up()) + `<header class="head"><h1 tabindex="-1">${redDot(t)}</h1>${p ? `<p>${p}</p>` : ''}</header>`;
// готовая разметка заголовка: к последнему слову добавляем красную точку, если в конце нет своего знака
const redDot = t => /[.!?>]$/.test(t) ? t : t.replace(/(\S+)$/, '<span class="nb">$1<i class="dot"></i></span>');
const empty = (t, p, btn) => `<div class="empty"><b>${esc(t)}</b>${p}</div>${btn || ''}`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const bar = (p, ok) => `<div class="bar ${ok ? 'ok' : ''}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const phrase = (it, o) => `<div class="dl solo" data-hl>${rubyBox(it.hz)}${sayBtn(sayOf(it), Object.assign({ label: it.ru }, o))}<div class="ru">${esc(it.ru)}</div></div>`;
// связать переключатели экрана с обработчиком: on(имя, значение)
function wire(el, on){
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-sw] button'); if(b){ const g = b.parentNode; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); return on(g.dataset.sw, b.dataset.v, b); }
    const t = e.target.closest('[data-tgl]'); if(t){ const v = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', v); on(t.dataset.tgl, v, t); }
  });
  el.addEventListener('change', e => { const s = e.target.closest('[data-sel]'); if(s) on(s.dataset.sel, s.value, s); });
}

/* ---- экраны ----
   screen('lesson/:L', { bare, wide, course, title, view(params, el) }). course: экрану нужно содержание курса; bare: без шапки и разделов; wide: во всю ширину.
   view возвращает разметку или null (если ушли на другой экран); mount вызывается после вставки. leave — перед уходом. */
const ROUTES = [];
const screen = (path, o) => ROUTES.push([path.split('/'), o]);
const place = { hash: '', def: null, tok: 0 }, scrolls = {};
let forward = true;                              // переход по ссылке (а не «Назад»): открываем экран сверху
const go = (h, rep) => { forward = true; if(rep) history.replaceState(null, '', h); else if(location.hash !== h){ location.hash = h; return; } render(); };
function match(h){
  const a = h.replace(/^#\/?/, '').split('/').map(x => { try{ return decodeURIComponent(x); }catch(e){ return x; } });
  for(const [p, o] of ROUTES){ if(p.length !== a.length) continue; const m = {}; if(p.every((x, i) => x[0] === ':' ? (m[x.slice(1)] = a[i]) !== '' : x === a[i])) return [o, m]; }
  return null;
}
const skeleton = '<div class="sk" aria-hidden="true"><i></i><i style="width:92%"></i><i style="width:80%"></i><i style="width:88%"></i></div><p class="sr" role="status">Загрузка</p>';
async function render(keep){
  let h = location.hash || '#/'; if(h === '#oral-a1') h = '#/exam'; if(h === '#taskstats') h = '#/taskstats';
  let m = match(h); if(!m){ history.replaceState(null, '', '#/'); h = '#/'; m = match(h); }
  const [def, p] = m, tok = ++place.tok, same = place.hash === h;
  if(place.hash && !same){ if(place.def && place.def.leave) place.def.leave(); }
  place.at = h;                                    // чей адрес сейчас прокручивается: заглушка нового экрана не должна стереть место на прежнем
  if(!keep) stopSound();
  if(def.course && !D){
    main.innerHTML = skeleton; document.body.toggleAttribute('data-bare', !!def.bare); document.body.toggleAttribute('data-wide', !!def.wide); topSync(); if(!keep) scrollTo(0, 0);
    try{ await needCourse(); }
    catch(e){ if(tok !== place.tok) return; main.innerHTML = head('Не загрузилось') + `<div class="fail"><b>Содержание урока не пришло по сети.</b><p>Прогресс цел. Проверь связь и попробуй ещё раз.</p></div><button class="go" type="button" id="retry">Повторить</button>`; place.hash = h; place.def = def; document.body.removeAttribute('data-bare'); $('#retry').onclick = () => render(); return; }
    if(tok !== place.tok) return;
  }
  place.hash = h; place.def = def; document.body.toggleAttribute('data-bare', !!def.bare); document.body.toggleAttribute('data-wide', !!def.wide); main.onclick = null;
  const el = document.createElement('div'); el.className = def.cls || ''; const html = def.view(p, el); if(html == null) return;
  el.innerHTML = html;
  // длинный экран: первым кадром верстаем только видимое, остальное — сразу после него (отклик на касание короче). При «Назад» верстаем всё: нужна точная высота
  if(forward && !keep){ el.classList.add('cv'); requestAnimationFrame(() => setTimeout(() => el.classList.remove('cv'))); }
  main.replaceChildren(el); if(def.mount) def.mount(p, el); topSync();
  const t = $('h1', el); document.title = (def.title ? def.title(p) : t ? t.textContent : 'HÀNZÌ') + ' · HÀNZÌ';
  if(keep) return;
  scrollTo(0, forward ? 0 : scrolls[h] || 0); if(!first && t){ t.tabIndex = -1; t.focus({ preventScroll: true }); } first = false; forward = false;
}
let first = true;
const refresh = () => render(true);                // перерисовать на месте (пришли данные из облака, поменялась настройка)
addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if(a){ forward = true; if(a.getAttribute('href') === location.hash){ e.preventDefault(); render(); } } }, true);
addEventListener('scroll', () => { if(!first) scrolls[place.at] = scrollY; }, { passive: true });
// поменять адрес, не перерисовывая экран: выбран другой урок или слово в соседнем списке
const setHash = h => { scrolls[h] = scrollY; history.replaceState(null, '', h); place.hash = place.at = h; topSync(); };
wide.addEventListener('change', () => { if(place.def && place.def.split) refresh(); });
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', () => render());
$('#skip').onclick = e => { e.preventDefault(); main.focus(); };

/* ---- тема ---- */
const darkMq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){ const t = st.theme || 'auto', d = t === 'dark' || (t === 'auto' && darkMq.matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; $('meta[name=theme-color]').content = d ? '#101010' : '#F8F7F2'; lsSet('hz5th', t); }
applyTheme(); if(darkMq.addEventListener) darkMq.addEventListener('change', applyTheme);

/* ---- шапка: активный раздел, серия дней, аватар ---- */
const SEC = { '': 'home', course: 'course', lesson: 'course', dict: 'dict', word: 'dict', theory: 'dict', practice: 'practice', cards: 'practice', topics: 'practice', roles: 'practice', situations: 'practice', write: 'practice', speak: 'practice', exam: 'practice', report: 'progress', taskstats: 'progress' };
function topSync(){
  const k = (place.hash || location.hash).replace(/^#\/?/, '').split('/')[0], s = SEC[k];
  $$('#nav a').forEach(a => { if(a.dataset.s === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const n = streakNow(), f = $('#fire'), a = $('#ava'); f.hidden = !n; $('span', f).textContent = wide.matches ? days(n) : n; f.setAttribute('aria-label', 'Серия: ' + days(n));
  const nm = String(st.nick || cloud.user && cloud.user.displayName || '').trim(); $('i', a).innerHTML = nm ? esc([...nm][0].toUpperCase()) : SVG.me;
  if(k === 'settings') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
}
cloudSubs.add(topSync);

/* Части экрана задания: верхняя строка с отрезками прогресса, скалы в углах и чёрный проигрыватель с волной.
   Волна настоящая: запись декодируется, высота столбика — громкость этого куска. Звук по-прежнему запускает только play(). */
SVG.play = svg('<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>', 'i1'); SVG.halt = svg('<path d="M6.500 6.500h11v11h-11z" fill="currentColor"/>', 'i2');
SVG.mic = svg('<path d="M20 5a8 8 0 0 0-8 8v14a8 8 0 0 0 16 0V13a8 8 0 0 0-8-8zM5 25v2a15 15 0 0 0 30 0v-2M20 42v8M12 51h16"/>', '', '0 0 40 56');

/* ---- верхняя строка: назад, прогресс, пиньинь ---- */
// переключатель пиньиня; onPy(включён ли) вызывается после смены
const pyTgl = () => `<button type="button" class="pyt" role="switch" aria-checked="${!noPy()}" data-pyt><span>Пиньинь</span><i></i></button>`;
const topBar = (href, name, o) => { o = o || {}; return `<div class="tb"><a class="back" href="${href}" ${o.id ? `id="${o.id}"` : ''}>${SVG.back}<span>${name}</span></a><div class="pgr"><span class="sg" id="sg"></span><span id="tn" class="num"></span></div><div class="rt">${o.py ? pyTgl() : ''}${o.right || ''}</div></div>`; };
// отрезки: по одному на задание, до 24; если заданий больше — одна сплошная полоса
function segs(done, total){
  const b = $('#sg'); if(!b) return; const many = total > 24, n = many ? 1 : total; b.hidden = !total;
  if(b.children.length !== n || b.dataset.n !== String(total)){ b.dataset.n = total; b.innerHTML = '<i><b></b></i>'.repeat(n); }
  $$('b', b).forEach((x, i) => { x.style.transform = `scaleX(${many ? done / total : i < done ? 1 : 0})`; });
}
const prog = (i, n) => { $('#tn').textContent = Math.min(i + 1, n) + ' из ' + n; segs(i, n); };
/* Скалы и беседка по нижним углам. На телефоне места под них нет: там рисунки грузим только на просторных экранах (big). */
const scene = (n, big) => bigArt.matches || big ? `<div class="scn ${big ? 'big' : ''}" aria-hidden="true">${art(n % 2 ? 'cliff' : 'cliff2', 'l')}${art('pavilion', 'r')}</div>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pyt]'); if(!b) return;
  setPinyin(noPy()); pySync(b.closest('main') || document);
});
function pySync(el){ const off = noPy(); $$('[data-pyt]', el).forEach(b => b.setAttribute('aria-checked', !off)); $$('.pyx', el).forEach(x => x.classList.toggle('nopy', off)); $$('.pyx .zh', el).forEach(x => { if($('ruby', x)) x.classList.toggle('nopy', off); }); }

/* ---- проигрыватель ---- */
const spLabel = () => SPEEDS.find(s => s[0] === speedNow())[2], clock = s => Math.floor(s / 60) + ':' + p2(Math.floor(s % 60));
const player1 = (it, o) => { o = o || {}; const n = bigArt.matches ? 60 : 32; return `<div class="plr" data-plr>${sayBtn(it, Object.assign({ cls: 'pl', icon: SVG.play + SVG.halt }, o))}<span class="wv" aria-hidden="true">${'<i></i>'.repeat(n)}</span><span class="tm num" aria-hidden="true"></span><button type="button" class="spd" data-spd aria-label="Скорость речи ${spLabel()}, сменить">${spLabel()}</button></div>`; };
const waves = new Map();                          // ключ записи → { a: громкость по отрезкам 0…1, d: длина в секундах }
async function waveOf(key, v, it, n){
  const k = key + it.id + '|' + n; if(waves.has(k)) return waves.get(k);
  const url = await clipUrl(key + it.id, () => rawClip(key, it.id), v[4] + volSteps()), C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const buf = await new Promise(async (r, j) => new C(1, 1, 44100).decodeAudioData(await (await fetch(url)).arrayBuffer(), r, j)), x = buf.getChannelData(0), step = x.length / n, a = [];
  for(let i = 0; i < n; i++){ let s = 0, m = 0; for(let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j += 4){ s += x[j] * x[j]; m++; } a.push(Math.sqrt(s / Math.max(1, m))); }
  const top = Math.max(...a) || 1, w = { a: a.map(q => q / top), d: buf.duration }; waves.set(k, w); if(waves.size > 80) waves.delete(waves.keys().next().value); return w;
}
/* Волну рисуем после того, как запись уже пошла: иначе один и тот же кусок скачался бы дважды. */
async function plrLoad(p){
  const b = $('[data-say]', p), [it, o] = sayReg[b.dataset.say] || [], bars = $$('.wv i', p); if(!it) return;
  for(let i = 0; i < 40 && sound.state === 'loading'; i++) await pause(100);
  if(!p.isConnected) return; const v = o.voice ? voiceOf(o.voice) : voiceNow(), key = v[2] + speedNow();
  try{ const w = await waveOf(key, v, it, bars.length); if(!p.isConnected || key !== v[2] + speedNow()) return; p.dataset.d = w.d; bars.forEach((x, i) => { x.style.height = Math.round(8 + 92 * w.a[i]) + '%'; }); p.classList.add('on1'); $('.tm', p).textContent = clock(Math.max(1, Math.round(w.d))); }
  catch(e){ p.classList.remove('on1'); $('.tm', p).textContent = ''; }     // записи нет: читает голос системы, волны и времени не показываем
}
const plrInit = el => $$('[data-plr]', el).forEach(p => plrLoad(p));
let plrRaf = 0;
soundSubs.add(state => {
  cancelAnimationFrame(plrRaf); const all = $$('[data-plr]'); if(!all.length) return;
  const paint = (p, k) => { const bars = $$('.wv i', p), n = Math.round(k * bars.length); bars.forEach((x, i) => x.classList.toggle('p', i < n)); if(p.dataset.d) $('.tm', p).textContent = clock(k ? Math.min(+p.dataset.d, player.currentTime) : Math.max(1, Math.round(+p.dataset.d))); };
  const cur = all.find(p => $('[data-say]', p).dataset.tag === sound.id); all.forEach(p => { if(p !== cur || state !== 'playing') paint(p, 0); });
  if(!cur || state !== 'playing' || sound.sys) return; const my = sound.seq;
  const tick = () => { if(my !== sound.seq || sound.state !== 'playing' || !cur.isConnected) return; const d = player.duration; if(d) paint(cur, Math.min(1, player.currentTime / d)); plrRaf = requestAnimationFrame(tick); }; tick();
});
// скорость: по кругу 0,8 → 0,6 → 1. Это та же настройка, что в «Настройках»
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spd]'); if(!b) return; const p = b.closest('[data-plr]');
  st.speed = { m: 's', s: 'n', n: 'm' }[speedNow()]; save(); $$('[data-spd]').forEach(x => { x.textContent = spLabel(); x.setAttribute('aria-label', `Скорость речи ${spLabel()}, сменить`); });
  stopSound(); $('[data-say]', p).click(); plrInit(main);
});
/* Крупная китайская фраза. --n: сколько знаков в строке, по нему CSS подбирает кегль, чтобы строка заняла ширину экрана.
   data-c у каждого слова нужен подсветке во время звука. */
const bigZh = (t, tag, cls) => { const n = [...String(t)].length, k = n > 9 ? Math.ceil(n / 2) + 1 : Math.max(n, 2); return `<${tag || 'p'} class="fz zh ${cls || ''}" lang="zh-CN" style="--n:${k};--m:${Math.max(n, 2)}">${segHz(t).map(([x]) => HZ_RE.test(x) ? `<span data-c="${[...x].length}">${esc(x)}</span>` : esc(x)).join('')}</${tag || 'p'}>`; };

/* Курс: программа двух семестров и урок из четырёх шагов. Каждый шаг — свой экран: Слова, Правила, Диалог, Задания. */
// чтение названий уроков; совпадение со словарём курса проверяет dev/tests/t_app_nav.js
const TITLE_PY = { 1: 'Nǐ hǎo', 2: 'Wǒ shì Wáng Jiāmíng', 3: 'Xièxie', 4: 'Tāmen shì xuésheng ma', 5: 'Tāmen shì wǒ de péngyou', 6: 'Tā shì shéi', 7: 'Shéi shì nǐ de hǎo péngyou', 8: 'Nǐ yǒu jǐ zhāng Zhōngwén guāngpán', 9: 'Zhù nǐ shēngrì kuàilè', 10: 'Jīntiān wǒ hěn gāoxìng', 11: 'Nǐ duōdà', 12: 'Nǐ cóng nǎlǐ lái', 13: 'Wǒ zhù zài Bǎishùjiē', 14: 'Nǐ jiā yǒu jǐ kǒu rén', 15: 'Wǒ bàba shì yīshēng' };
/* Шаги урока. Разделы с зачётом (NODES) разложены по шагам в том же порядке, в каком их предлагает «Продолжить»,
   поэтому «пройдено» и «следующий шаг» считаются по настоящему прогрессу. */
const STEPS = [['words', 'Слова', n => isIntro(n) || n === 'listen' || n === 'sign'], ['rules', 'Правила', n => /^(tone|phon|gram)$/.test(n)], ['dialog', 'Диалог', n => n === 'sent'], ['tasks', 'Задания', n => n === 'sgu' || n === 'test']];
const stepName = (L, k) => k === 'dialog' && LMETA[L].dlg === 'text' ? 'Текст' : STEPS.find(s => s[0] === k)[1];
function stepsOf(L){
  let nx = false;
  return STEPS.map(([k, , f], i) => { const ns = nodesOf(L).filter(([n]) => f(n)).map(([n]) => n), done = ns.filter(n => nodeStars(L, n)).length, full = done === ns.length, next = !full && !nx; if(next) nx = true; return { k, i: i + 1, t: stepName(L, k), ns, done, full, next, node: ns.find(n => !nodeStars(L, n)) }; });
}
const nodeNote = (L, n) => { const s = nodeStars(L, n), p = nodePart(L, n); return s ? (s === 3 ? 'на отлично' : s === 2 ? 'хорошо' : 'пройдено') : p ? p + ' %' : ''; };
const lesOf = x => /^\d{1,2}$/.test(x) && LMETA[x] || null;   // урок из адреса: только число; «constructor» и подобное не проходит
const nextIn = L => { const s = stepsOf(L).find(x => x.next); return s ? s.node : null; };

/* ---- программа ---- */
const crs = { L: 0 };                            // выбранный урок; пока человек не выбирал, стоит текущий
const crsPick = () => { const nx = nextNode(), ls = lessonsOf(semState.cur); return ls.some(l => l.L === crs.L) ? crs.L : nx && semOf(nx.L) === semState.cur ? nx.L : ls.length ? ls[ls.length - 1].L : 0; };
const semSwitch = () => `<div class="seg" role="group" aria-label="Семестр" data-sem>${SEMS.map(s => `<button type="button" aria-pressed="${s.id === semState.cur}" data-id="${s.id}">${s.t}</button>`).join('')}</div>`;
function semBody(cur){
  const s = SEMS[semState.cur - 1], ls = lessonsOf(s.id);
  if(!ls.length) return `<div class="empty" style="padding-inline:12px"><b>Уроки ${s.from}–${s.to} готовятся</b><p>Сайт составлен по учебнику, а следующая книга ещё не добавлена. Прогресс первого семестра на месте.</p></div>`;
  return META.parts.filter(p => p[0] >= s.from && p[0] <= s.to).map(p => `<li class="part">${esc(p[2])} ${zh(p[3])}</li>` + ls.filter(l => l.L >= p[0] && l.L <= p[1]).map(l => {
    const x = lessonState(l.L), on = l.L === cur;
    return `<li class="${on ? 'cur' : ''}"><button type="button" class="lb0" data-l="${l.L}" aria-pressed="${on}"><span class="n">${p2n(l.L)}</span><span class="t">${esc(l.ru)}${x.started && !x.full ? `<small>${x.done} из ${x.total}</small>` : ''}</span><span class="s">${on ? circ : x.full ? tick : ''}</span>${x.full ? '<span class="sr">пройден</span>' : ''}</button></li>`;
  }).join('')).join('');
}
function lessonCard(L){
  const l = LMETA[L], x = lessonState(L), n = nextIn(L), sc = 'les' + L, long = l.ru.length > 24;
  return `<div class="in"><div class="sc">${hasArt(sc) ? art(sc, '', true) : `<div class="big zh" lang="zh-CN" aria-hidden="true" style="font-size:clamp(34px,${[...l.zh].length > 6 ? '3.6' : '6'}vw,${[...l.zh].length > 6 ? 58 : 96}px)">${esc(l.zh)}</div>`}</div><div class="tx"><p class="eye">Урок ${p2n(L)}</p><h2 class="${long ? 'xl' : ''}">${esc(l.ru)}</h2><p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>
    ${lessonBar(L)}${bar(pct(x.done, x.total))}<div class="btns"><a class="go" href="${n ? `#/task/${L}/${n}` : `#/lesson/${L}/tasks`}">${n ? (x.started ? 'Продолжить' : 'Начать') : 'Повторить'}${SVG.ar}</a><a class="alt" href="#/lesson/${L}">Открыть урок</a></div></div></div>`;
}
screen('course', { wide: true, split: true, title: () => 'Программа', view(){
  const L = crsPick();
  return `<div class="crs"><div class="ph"><p class="eye">2 курс&nbsp; /&nbsp; A1</p><h1 tabindex="-1">${dotted('Программа')}</h1></div><div class="cs">${semSwitch()}</div><ol class="lsn" id="toc">${semBody(L)}</ol></div>`;
}, mount(p, el){
  // карточка одна: на широком экране стоит справа, на телефоне раскрывается в списке под выбранным уроком
  const card = document.createElement('article'); card.className = 'lcard'; card.setAttribute('aria-label', 'Выбранный урок');
  const put = (L, scroll) => {
    $('#toc').innerHTML = semBody(L); if(!L){ card.remove(); return; }
    card.innerHTML = lessonCard(L); if(wide.matches) $('.cs', el).append(card); else { const li = $('#toc .cur', el); li.append(card); if(scroll && li.getBoundingClientRect().top < 0) li.scrollIntoView({ block: 'start' }); }
  };
  put(crsPick());
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-sem] button'), b = e.target.closest('[data-l]');
    if(s){ setSem(+s.dataset.id); $$('[data-sem] button', el).forEach(x => x.setAttribute('aria-pressed', x === s)); crs.L = 0; put(crsPick()); }
    if(b){ const L = +b.dataset.l; if(b.getAttribute('aria-pressed') === 'true') return go('#/lesson/' + L); crs.L = L; put(L, true); const f = $(`[data-l="${L}"]`, el); f.focus({ preventScroll: true }); live('Урок ' + L + '. ' + LMETA[L].ru); }
  });
} });

/* ---- урок: обзор шагов ---- */
const lessonTop = L => `<div class="lh">${back('#/course', 'Программа')}</div>`;
screen('lesson/:L', { wide: true, title: p => 'Урок ' + p.L + '. ' + LMETA[p.L].ru, view(p){
  const l = lesOf(p.L); if(!l){ go('#/course', true); return null; }
  const L = l.L, x = lessonState(L), n = nextIn(L), prev = LMETA[L - 1], next = LMETA[L + 1]; setLastLesson(L); crs.L = L;
  const about = { words: count(l.words, 'новое слово', 'новых слова', 'новых слов'), rules: 'грамматика и звуки', dialog: l.dlg === 'text' ? 'читать и слушать' : 'читать, слушать, по ролям', tasks: 'задания сборника и проверка' };
  return lessonTop(L) + `<div class="lsn1"><div class="l"><p class="eye">Урок ${p2n(L)}&nbsp; /&nbsp; A1</p><h1 class="ttl ${lenCls(l.ru)}" tabindex="-1">${dotted(l.ru)}</h1><p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>
    <p class="goal" style="margin-top:16px">${zhWrap(l.goal)}</p><div style="max-width:500px;margin-top:22px">${lessonBar(L)}<div style="height:8px"></div>${bar(pct(x.done, x.total))}</div>
    <div class="btns"><a class="go" href="${n ? `#/task/${L}/${n}` : next ? '#/lesson/' + next.L : '#/task/0/rev'}">${n ? (x.started ? 'Продолжить' : 'Начать') : next ? 'Урок ' + next.L : 'Повторить'}${SVG.ar}</a></div><p class="src" style="margin-top:18px">Учебник, ${esc(l.pg)}</p></div>
    <div><ol class="steps">${stepsOf(L).map(s => `<li class="${s.next ? 'nx' : ''}"><a href="#/lesson/${L}/${s.k}" ${s.next ? 'aria-current="step"' : ''}><span class="n" aria-hidden="true">${s.i}</span><span><b>${s.t}</b><small>${s.next ? 'Следующий шаг: ' + s.done + '\u00a0из\u00a0' + s.ns.length : s.full ? 'пройдено' : about[s.k] + (s.done ? `, ${s.done} из ${s.ns.length}` : '')}</small></span>${s.next ? circ : s.full ? tick : ''}</a></li>`).join('')}</ol>
    <div class="btns" style="justify-content:space-between">${prev ? `<a class="lnk" href="#/lesson/${prev.L}">${SVG.back}Урок ${prev.L}</a>` : '<span></span>'}${next ? `<a class="lnk" href="#/lesson/${next.L}">Урок ${next.L}${SVG.ar}</a>` : ''}</div></div></div>`;
} });

/* ---- части урока ---- */
// пример правила: [китайский, пиньинь, перевод, номер записи, текст для диктора]; у примеров на звуки и тоны иероглифов нет, показываем пиньинь
// перечисление «再 / 中 / 见» берёт пиньинь из самого правила: часть этих знаков есть только в примерах
const exRuby = x => { const a = x[0].split(/\s*\/\s*/), b = String(x[1]).split(/\s*\/\s*/); return a.length > 1 && a.length === b.length ? `<div class="zh ${noPy() ? 'nopy' : ''}" lang="zh-CN">${a.map((t, i) => `<ruby data-c="${normHz(t).length}">${esc(t)}<rt>${py(b[i])}</rt></ruby>`).join('<span class="mut"> / </span>')}</div>` : rubyBox(x[0]); };
const exHtml = x => `<div class="ex" data-hl><div>${x[0] ? exRuby(x) : `<div class="py big-py">${py(x[1])}</div>`}${x[3] ? sayBtn({ id: x[3], text: x[4] }, { label: x[2] }) : ''}</div><small>${esc(x[2])}</small></div>`;
const ruleHtml = (a, id, tag) => `<${tag || 'h2'} ${id ? `id="${id}"` : ''}>${zhWrap(a.t)}</${tag || 'h2'}>` + ruleBody(a);
const ruleBody = a => `<p><b>${zhWrap(a.s)}</b></p>${(a.r || []).map(x => `<p>${zhWrap(x)}</p>`).join('')}${a.sc && a.sc.length ? schema(a.sc) : ''}${(a.ex || []).map(exHtml).join('')}${a.n ? `<p>${zhWrap(a.n)}</p>` : ''}<p class="src" style="margin-top:12px">${esc(a.src)}</p>`;
// схема правила: части предложения — рамками, варианты через «;» — строками
const schema = sc => String(sc).split(/;\s+/).map(v => `<div class="sch">${(/[А-ЯЁ]{4}/.test(v) ? v.split(/\s\+\s/) : v.split(/\s+·\s+/)).map(x => `<span>${zhWrap(x)}</span>`).join('')}</div>`).join('');
const whoName = (L, who) => { const r = (dialogOf(L).roles || []).find(x => x.who === who); return r ? r.name.replace(/\s*\(.*\)/, '') : String(who).split('、').map(x => String((wByHz[x] || {}).ru || x).replace(/\s*\(.*\)/, '')).join(', '); };   // реплику могут говорить несколько человек сразу
const lineItem = (x, L, i) => { const s = SENTS.find(q => normHz(q.hz) === normHz(x.hz)); return { id: s ? s.id : 'd' + L + '_' + i, text: x.hz, voice: x.g, tag: 'd' + L + '_' + i }; };
const lineHtml = (x, L, i) => `<div class="dl ${x.who ? '' : 'solo'}" data-hl data-i="${i}">${x.who ? `<b>${esc(whoName(L, x.who))}</b>` : ''}${rubyBox(x.hz)}${sayBtn(lineItem(x, L, i), { voice: x.g, tag: 'd' + L + '_' + i, label: x.ru })}<div class="ru">${esc(x.ru)}</div></div>`;
const nodeRow = (L, n) => `<a class="row" href="#/task/${L}/${n}"><span>${nodeName(L, n)}</span>${nodeStars(L, n) ? `<span class="m">${nodeNote(L, n)}</span>` : `<span class="m">${nodeNote(L, n) || nodeTime(L, n) + ' мин'}</span>`}</a>`;
const STEP = {
  words: { h: 'Слова', html(L, l){
    const ws = lessonWords(L).concat(lessonNames(L)), cs = CHARS.filter(c => c.L === L);
    return `<p class="sub">Закрой столбец и проверь себя. Касание открывает одну ячейку.</p><div class="sw" style="margin-top:14px"><button type="button" aria-pressed="false" data-cov="py">Закрыть пиньинь</button><button type="button" aria-pressed="false" data-cov="ru">Закрыть перевод</button></div>
      <table class="wt"><tbody>${ws.map(w => `<tr><td class="w"><a class="zh" lang="zh-CN" href="#/word/${w.id}">${esc(w.hz)}</a><button type="button" class="cell py">${pyW(w)}</button></td><td><button type="button" class="cell ru">${esc(w.ru)}</button></td><td>${sayBtn(sayOf(w), { label: w.ru })}</td></tr>`).join('')}</tbody></table>
      ${cs.length ? `<h2>Знаки урока</h2><p class="chs" lang="zh-CN">${cs.map(c => `<a class="zh" href="#/word/${c.id}">${esc(c.hz)}</a>`).join('')}</p><p><a class="lnk" href="#/write/l/${L}">Писать эти знаки${SVG.ar}</a></p>` : ''}`;
  } },
  rules: { h: 'Правила', html(L){
    const th = lessonTheory(L);
    return th.length ? `<div class="doc">${th.slice(0, 2).map((a, i) => ruleHtml(a)).join('')}${th.slice(2).map(a => `<details class="more"><summary><b>${zhWrap(a.t)}</b><small>${zhWrap(a.s)}</small></summary>${ruleBody(a)}</details>`).join('')}</div>` : `<p class="sub">Новых правил в этом уроке нет. Упражнения закрепляют то, что уже было.</p><p><a class="lnk" href="#/theory">Все правила курса${SVG.ar}</a></p>`;
  } },
  dialog: { h: 'Диалог', html(L){
    const dl = dialogOf(L); if(!dl) return `<p class="sub">Диалога в этом уроке нет.</p>`;
    return `<p class="sub">${zhWrap(dl.intro)}</p><div class="sw" style="margin:14px 0"><button type="button" data-all aria-pressed="false">Слушать подряд</button><button type="button" data-py aria-pressed="${!noPy()}">Пиньинь</button></div><div id="dl">${dl.lines.map((q, i) => lineHtml(q, L, i)).join('')}</div>${dl.kind === 'dialog' ? `<p style="margin-top:10px"><a class="lnk" href="#/roles/${L}">Прочитать по ролям${SVG.ar}</a></p>` : ''}<p class="src">Учебник, с. ${dl.pg}. Перевод составлен для сайта.</p>`;
  } },
  tasks: { h: 'Задания', html(L, l){
    const x = lessonState(L);
    return `<p class="sub">Пройдено ${x.done} из ${x.total}. Их можно делать в любом порядке.</p>${L > 1 && LMETA[L - 1] ? `<div class="list" style="margin-top:18px"><a class="row" href="#/task/${L}/warm"><span>Разминка<small>слова прошлого урока, в зачёт не идёт</small></span><span class="m">2 мин</span></a></div>` : ''}
      ${STAGES.map(([t, ns]) => { const a = nodesOf(L).filter(([n]) => ns.includes(n)); return a.length ? `<h3>${t}</h3><div class="list">${a.map(([n]) => nodeRow(L, n)).join('')}</div>` : ''; }).join('')}${l.topic ? `<p style="margin-top:14px"><a class="lnk" href="#/topics/${l.topic}">Топик ${l.topic} к этому уроку${SVG.ar}</a></p>` : ''}`;
  } }
};
screen('lesson/:L/:step', { wide: true, course: true, title: p => stepName(p.L, p.step) + ', урок ' + p.L, view(p){
  const l = lesOf(p.L), def = Object.prototype.hasOwnProperty.call(STEP, p.step) ? STEP[p.step] : null; if(!l || !def){ go(l ? '#/lesson/' + l.L : '#/course', true); return null; }   // шаг берём только из списка
  const L = l.L, all = stepsOf(L), s = all.find(x => x.k === p.step), nx = all[s.i], any = p.step === 'tasks' ? nextIn(L) : s.node; setLastLesson(L); crs.L = L;
  const cta = any ? `<a class="go" href="#/task/${L}/${any}">Дальше: ${esc(nodeName(L, any).toLowerCase())}${SVG.ar}</a>` : nx ? `<a class="go" href="#/lesson/${L}/${nx.k}">Дальше: ${nx.t.toLowerCase()}${SVG.ar}</a>` : LMETA[L + 1] ? `<a class="go" href="#/lesson/${L + 1}">Урок ${L + 1}${SVG.ar}</a>` : `<a class="go" href="#/task/0/rev">Повторить${SVG.ar}</a>`;
  return `<div class="lh">${back('#/lesson/' + L, `Урок ${L}. ${l.ru}`)}</div><nav class="tabs idx" aria-label="Шаги урока">${all.map(x => `<a href="#/lesson/${L}/${x.k}" ${x === s ? 'aria-current="page"' : ''}>${x.full ? SVG.ok + '<span class="sr">пройдено: </span>' : ''}${x.t}</a>`).join('')}</nav>
    <div class="stp"><div class="mn"><h1 tabindex="-1">${dotted(s.t)}</h1>${def.html(L, l)}</div><aside class="side">${p.step === 'tasks' ? `<div class="wo"><h2>Следующее</h2>${lessonBar(L)}<div style="height:8px"></div>${bar(pct(lessonState(L).done, lessonState(L).total))}</div>` : `<div class="ls"><h2>Упражнения шага</h2><div class="list">${s.ns.map(n => nodeRow(L, n)).join('')}</div></div>`}<div class="cta">${cta}</div></aside></div>`;
}, mount(p, el){
  const L = +p.L, dl = dialogOf(L);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.cov){ const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $$('.wt .cell.' + b.dataset.cov, el).forEach(x => x.classList.toggle('cov', on)); }
    else if(b.classList.contains('cov')) b.classList.remove('cov');
    else if('py' in b.dataset){ setPinyin(noPy()); b.setAttribute('aria-pressed', !noPy()); $$('.zh', el).forEach(x => { if($('ruby', x)) x.classList.toggle('nopy', noPy()); }); }
    else if('all' in b.dataset){ seqPlay(b, dl.lines.map((x, i) => lineItem(x, L, i)), $$('#dl .dl', el), () => markDay('dlg' + L)); }
  });
} });
const setPinyin = on => { st.pm = on ? 'on' : 'off'; save(); };

/* Главная: текущий урок с драконом и три карточки «На сегодня». */
const MIN_PER = 12 / 60;                         // оценка: около 12 секунд на одно задание
const mins = n => Math.max(1, Math.round(n * MIN_PER));
const NTASK = { gram: 7, phon: 6, sent: 9, sgu: 12, test: 20, listen: 10, sign: 10, tone: 10 };   // сколько в разделе заданий, в среднем: только для оценки времени
const nodeTime = (L, n) => { const k = isIntro(n) ? Math.min(16, 2 * Math.ceil(LMETA[L].words / Math.max(1, LMETA[L].av.filter(isIntro).length))) : NTASK[n] || 8; return Math.max(1, Math.round(mins(k) * (1 - nodePart(L, n) / 100 * 0.9))); };
/* Сколько новых слов в части урока. Повторяет деление из introParts (08-tasks): группы по 4, хвост из 1–2 слов идёт к последней.
   Считаем по номеру урока, не дожидаясь загрузки курса. Имена (они только показываются) в число не входят. */
function partWords(L, k){
  const n = LMETA[L].words, g = []; for(let i = 0; i < n; i += 4) g.push(Math.min(4, n - i));
  if(g.length > 1 && g[g.length - 1] <= 2) g[g.length - 2] += g.pop();
  const P = Math.max(1, Math.min(4, Math.ceil(g.length / 2)));
  return g.slice(Math.round((k - 1) * g.length / P), Math.round(k * g.length / P)).reduce((a, b) => a + b, 0);
}
// ближайший непройденный раздел одного вида, начиная с текущего урока
function nextOf(test){ const nx = nextNode() || nextNode(1); if(!nx) return null; for(const l of lessonsOf(semOf(nx.L))) if(l.L >= nx.L) for(const [n] of nodesOf(l.L)) if(test(n) && !nodeStars(l.L, n)) return { L: l.L, n }; return null; }
/* Три дела на сегодня. Числа те же, что откроются в занятии: слова считает partWords, очередь повторения — revPlan. */
function todayPlan(){
  const w = nextOf(isIntro), a = nextOf(n => n === 'listen'), rp = revPlan(curSem()), due = dueAll(curSem()), rn = rp.w + rp.r;
  return [
    w ? { k: 'words', t: 'Новые слова', s: count(partWords(w.L, partNo(w.n)), 'слово', 'слова', 'слов') + ', урок ' + w.L, h: `#/task/${w.L}/${w.n}`, art: 'cup' } : { k: 'words', t: 'Новые слова', s: 'все слова пройдены', h: '#/cards', art: 'cup' },
    a ? { k: 'listen', t: 'Аудирование', s: count(nodeTime(a.L, 'listen'), 'минута', 'минуты', 'минут') + ', урок ' + a.L, h: `#/task/${a.L}/listen`, art: 'mic' } : { k: 'listen', t: 'Аудирование', s: 'разделы пройдены, есть практика', h: '#/practice', art: 'mic' },
    rn ? { k: 'rev', t: 'Повторение', s: [rp.w ? count(rp.w, 'слово', 'слова', 'слов') : '', rp.r ? count(rp.r, 'правило', 'правила', 'правил') : ''].filter(Boolean).join(' и ') + (due > rn ? ' из ' + due : ''), h: '#/task/0/rev', art: 'slips' } : { k: 'rev', t: 'Повторение', s: seenIds().length ? 'на сегодня всё' : 'пока нечего', h: '#/cards', art: 'slips' }
  ];
}
function markDay(k){ const o = lsJson('hz5day', {}), a = o.d === today() ? o.k || [] : []; if(!a.includes(k)) a.push(k); lsSet('hz5day', JSON.stringify({ d: today(), k: a })); }
const p2n = n => String(n).padStart(2, '0');
// полоса урока: сколько разделов пройдено
const lessonBar = L => { const x = lessonState(L); return `<div class="cnt"><span>${x.done} из ${count(x.total, 'задания', 'заданий', 'заданий')}</span><span>${pct(x.done, x.total)}%</span></div>`; };
let prePic = $('#pre .pic');   // гравюра, которую показала сама страница до загрузки кода
screen('', { wide: true, title: () => 'Главная', view(){
  const nx = nextNode() || nextNode(1), L = nx ? nx.L : LMAX, l = LMETA[L], x = lessonState(L), fresh = !Object.keys(st.prog).length && !Object.keys(st.pt || {}).length, p = todayPlan(), a = Math.floor(actSec() / 60);
  const go1 = nx ? `<a class="go" href="#/task/${L}/${nx.n}">${x.started ? 'Продолжить' : 'Начать'}${SVG.ar}</a>` : `<a class="go" href="#/task/0/rev">Повторить${SVG.ar}</a>`;
  return `<section class="hero"><div class="pic" aria-hidden="true"><div class="mv" data-mv="-5">${art('seal', 'sealb', true)}</div><div class="sky"></div><div class="mv" data-mv="9">${art('dragon', 'dragon', true)}</div></div>
    <div class="tx"><p class="eye">Урок ${p2n(L)}&nbsp; /&nbsp; A1</p><h1 class="ttl ${lenCls(l.ru)}" tabindex="-1">${dotted(l.ru)}</h1>
    <p class="zp">${zh(l.zh)}<span class="py">${esc(TITLE_PY[L])}</span></p>${bar(pct(x.done, x.total))}${lessonBar(L)}${go1}
    ${fresh ? `<div class="more1"><a class="lnk" href="#/task/0/place">Уже учил: найти свой урок</a><button class="lnk" type="button" data-in>Войти через Google</button></div>` : ''}</div></section>
    <div class="dayh"><h2>На сегодня</h2>${fresh ? '' : `<span class="mut sm">Сегодня ${count(a, 'минута', 'минуты', 'минут')} из ${goalMin()}</span>`}<a class="lnk" href="#/lesson/${L}/tasks">Все задания${SVG.up}</a></div>
    <div class="day">${p.map(c => `<a class="tc" href="${c.h}" data-k="${c.k}">${art(c.art, 'a-' + c.art)}<h3>${c.t}</h3><p>${esc(c.s)}</p>${circ}</a>`).join('')}</div>`;
}, mount(p, el){
  el.addEventListener('click', e => { if(e.target.closest('[data-in]')) signIn(); });
  if(prePic){ const pic = $('.pic', el); prePic.insertBefore($('.sky', pic), prePic.lastElementChild); pic.replaceWith(prePic); prePic = null; }
  // облака только украшают, поэтому приходят последними: когда страница загрузилась
  const sky = () => { $('.sky', el).innerHTML = art('cloud2', 'c1') + art('cloud3', 'c2'); }; document.readyState === 'complete' ? sky() : addEventListener('load', sky, { once: true });
  // лёгкий параллакс: печать и дракон чуть смещаются за указателем. Только мышь и только если система не просит «меньше движения»
  const hero = $('.hero', el), mv = $$('[data-mv]', hero); if(calm.matches || !matchMedia('(hover:hover)').matches) return;
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; mv.forEach(m => { m.style.transform = `translate(${(x * m.dataset.mv).toFixed(1)}px,${(y * m.dataset.mv).toFixed(1)}px)`; }); }, { passive: true });
} });

/* Экран занятия: сверху возврат, отрезки прогресса и пиньинь, в центре название задания и крупная фраза, внизу главная кнопка. Разделов сайта здесь нет. */
const NODE_T = { rev: 'Повторение', err: 'Разбор ошибок', place: 'Найти свой урок', warm: 'Разминка', fix: 'Ошибки занятия', drill: 'Практика' };
let taskEl = null, pickI = -1, chosen = [], tries = 0, checked = false, okT = 0;
const T = () => S && S.q[0];
const taskHome = () => S && S.L && S.node !== 'drill' ? '#/lesson/' + S.L : S && S.node === 'drill' ? '#/practice/kinds' : '#/';
// ближайшие записи: чтобы звук следующего задания уже был на месте
const ahead = () => preload(S.q.slice(0, 4).map(t => t.play || t.say || (t.what === 'word' && wById[t.gid] ? sayOf(wById[t.gid]) : null)));

screen('task/:L/:node', { bare: true, wide: true, course: true, cls: 'task', title: p => +p.L ? nodeName(+p.L, p.node) + ', урок ' + p.L : NODE_T[p.node] || 'Занятие', view(p){
  const L = +p.L, node = p.node, keepRun = S && !S.end && S.L === L && S.node === node && (node === 'fix' || node === 'drill');
  if((node === 'fix' || node === 'drill') && !keepRun){ go(L ? '#/lesson/' + L : '#/practice/kinds', true); return null; }
  if(!keepRun && isCourseNode(node) && !nodeAv(L, node)){ go(LMETA[L] ? '#/lesson/' + L : '#/', true); return null; }
  if(!keepRun && !openSession(L, node)){
    document.body.removeAttribute('data-bare');
    return head(NODE_T[node] || 'Заданий нет') + (node === 'rev' ? empty('Повторять пока нечего', 'Пройди первый раздел со словами: они сами придут на повторение, когда начнут забываться.') : node === 'err' ? empty('Ошибок не осталось', 'Сюда попадают задания по правилам и сборнику, где первый ответ был неверным.') : empty('Заданий пока нет', 'Для этого раздела материалов в уроке нет.')) + '<div class="btns"><a class="go" href="#/">На главную</a></div>';
  }
  return topBar(taskHome(), L && node !== 'drill' ? 'Урок ' + L : 'Выйти', { id: 'quit', py: true, right: `<button type="button" class="ico" id="flag" aria-label="Сообщить об ошибке в задании">${SVG.flag}</button>` })
    + `<p id="past" role="status"></p><div class="sheet pyx" id="sheet"></div><div class="dn"><button class="go" type="button" id="ok">Проверить</button></div>${scene(L)}`;
}, mount(p, el){
  if(!$('#sheet', el)) return; taskEl = el;
  $('#ok', el).onclick = okClick; $('#flag', el).onclick = () => reportDlg(T());
  $('#sheet', el).addEventListener('click', sheetClick); $('#sheet', el).addEventListener('input', e => { if(e.target.id === 'tw') okState(!!e.target.value.trim()); });
  if(S.resumed){ S.resumed = false; S.note = 'Продолжаем с места, где ты вышел'; }
  drawTask();
}, leave(){ taskEl = null; if(S && !S.end) snapshot(); if(S && !(S.end && location.hash === '#/end')) S = null; } });

const up1 = s => String(s).replace(/^[а-яё]/, c => c.toUpperCase()).replace(/[,;]$/, '');   // фразы вырезаны из диалогов: с большой буквы и без запятой в конце
const okState = (on, t) => { const b = $('#ok', taskEl); b.disabled = !on; if(t) b.textContent = t; };
const optHtml = o => o.zh ? `<span class="zh" lang="zh-CN">${esc(o.t)}</span>` : /[a-zü]/i.test(o.t) && !/[а-яё\u3400-\u9fff]/i.test(o.t) ? `<span class="py">${esc(o.t)}</span>` : zhWrap(o.t);
// кегль названия задания: короткое крупно, вопрос из учебника мельче
const askCls = t => { const n = String(t).length; return n <= 24 ? 's' : n <= 48 ? 'm' : 'l'; };
const askH = t => `<h1 class="ask ${askCls(t)}">${/[\u3400-\u9fff_]/.test(t) ? zhWrap(t) : dotted(t.replace(/\.$/, ''))}</h1>`;
// варианты из одного-двух знаков стоят плитками по два, остальные строкой
const optCls = o => o.every(x => (x.zh || !/[а-яё]/i.test(x.t)) && [...x.t].length <= 4) ? o.some(x => [...x.t].length === 4) ? 'sq w4' : 'sq' : '';   // w4: четыре знака в ряд, на телефоне мельче
function drawTask(){
  const t = T(); if(!t) return go('#/end', true);
  pickI = -1; chosen = []; tries = 0; checked = false;
  const hp = !t.bare;                             // в задании спрашивают сам пиньинь: подсказку не показываем и переключатель убираем
  $('#tn', taskEl).textContent = t.again ? 'ещё раз' : Math.min(S.answered + 1, S.total) + ' из ' + S.total; segs(S.answered, S.total);
  $('#past', taskEl).textContent = S.note || ''; S.note = '';
  const box = $('#sheet', taskEl); box.classList.remove('held'); box.classList.toggle('show', t.k === 'show'); $('.pyt', taskEl).style.visibility = hp ? '' : 'hidden';
  if(t.k === 'show'){ box.innerHTML = '<div>' + showHtml(t) + '</div>'; okState(true, 'Дальше'); }
  else {
    const card = t.hz && t.k !== 'build', plays = t.play && (t.ear || wide.matches);
    const cond = (t.ask ? askH(t.ask) : '')
      + (t.ctx ? `<p class="ctx">${zhWrap(t.ctx)}</p>${t.cpy && hp ? `<p class="py mut sm hp">${esc(t.cpy)}</p>` : ''}` : '')
      + (card ? bigZh(t.hz) + (t.py && hp ? `<p class="py fp hp">${py(t.py)}</p>` : '') : '')
      + (t.q ? (t.ask ? `<p class="qq">${zhWrap(up1(t.q))}</p>` : askH(up1(t.q))) : '') + (t.ru && t.k !== 'build' ? `<p class="fr">${esc(t.ru)}</p>` : '')
      + (plays ? player1(t.play) : t.play && card ? `<p>${sayBtn(t.play, { cls: 'red' })}</p>` : '') + (t.ear ? noSoundLink(t) : '');
    const ans = t.k === 'mc' ? `<ol class="ch ${optCls(t.opts)}">${t.opts.map((o, i) => `<li><button type="button" aria-pressed="false" data-i="${i}"><em>${i + 1}</em><span><span class="o">${optHtml(o)}</span>${o.py && hp && o.zh ? `<small class="py hp">${esc(o.py)}</small>` : ''}</span></button></li>`).join('')}</ol>`
      : t.k === 'build' ? `<div class="lineup" id="lineup" aria-label="Твой ответ"></div><div class="pool" id="pool">${t.tiles.map((x, i) => `<button type="button" class="tl ${HZ_RE.test(x.t) ? 'zh' : 'lat'}" data-p="${i}" ${HZ_RE.test(x.t) ? 'lang="zh-CN"' : ''}>${esc(x.t)}${x.py && hp ? `<small class="hp">${esc(x.py)}</small>` : ''}</button>`).join('')}</div>`
      : `<div><label class="sr" for="tw">Пиньинь</label><input class="tw" id="tw" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${/ma/.test(t.exp) ? 'например, shu4' : 'например, ma1'}"></div>`;
    box.innerHTML = `<div class="cond" data-hl>${cond}</div><div id="ans">${ans}</div>`; okState(false, 'Проверить'); reserve();
    if(t.k === 'type') $('#tw').focus({ preventScroll: true });
  }
  pySync(taskEl); scrollTo(0, 0); saySync();
  const a = t.k === 'show' ? (t.what === 'word' ? sayOf(wById[t.gid]) : t.what === 'char' ? sayOf(cById[t.cid]) : null) : t.auto ? t.play : null;
  if(a && autoOn()) play(a, { tag: a.id }); else stopSound();
  plrInit(box); ahead();
}
/* Разбор появляется под ответами. Чтобы варианты при этом не прыгали, заранее оставляем под ними до 150 px свободного места, а перед показом разбора закрепляем их положение. */
const HOLD = 150;
function reserve(){ const a = $('#ans'), q = a.previousElementSibling; a.style.marginBottom = Math.max(0, Math.min(HOLD, a.getBoundingClientRect().top - q.getBoundingClientRect().bottom - 28)) + 'px'; }
function hold(){ const a = $('#ans'), q = a.previousElementSibling; a.style.marginTop = Math.max(0, a.getBoundingClientRect().top - q.getBoundingClientRect().bottom) + 'px'; a.style.marginBottom = 0; $('#sheet').classList.add('held'); }
// занимаешься без звука — задание на слух можно пропустить без ошибки
const noSoundLink = t => '<button type="button" class="lnk" data-mute>Не могу слушать сейчас</button>';
// карточка слова или знака: крупно, с проигрывателем; ниже разбор и пример
const showCard = (h, w, p, an, ex) => `<div class="wcard"><div class="cond" data-hl><h1 class="ask s">${dotted(h)}</h1>${bigZh(w.hz)}<p class="py fp">${p}</p><p class="fr">${esc(w.ru)}</p>${player1(sayOf(w))}</div>
  ${an.length || ex ? `<div class="two">${an.length ? `<dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${ex ? `<div class="ex" data-hl><div>${rubyBox(ex.hz)}${sayBtn(sayOf(ex), { label: ex.ru })}</div><small>${esc(ex.ru)}</small></div>` : ''}</div>` : ''}</div>`;
function showHtml(t){
  if(t.what === 'word'){
    const w = wById[t.gid], ex = examplesFor(w)[0], an = analysis(w), kn = st.prog[w.id];
    return showCard(t.name ? 'Имя из урока' : kn && kn.n ? 'Вспомни слово' : 'Новое слово', w, pyW(w), an, ex);
  }
  if(t.what === 'char'){ const c = cById[t.cid]; return showCard(`Знак ${t.pos} из ${t.of}`, c, py(c.py), analysis(c)); }
  if(t.what === 'rule') return `<div class="doc rul"><p class="eye">Правило перед заданиями</p>${ruleHtml(THEORY.find(a => a.id === t.rule), '', 'h1')}</div>`;
  if(t.what === 'new') return `<h1 class="ask m">${dotted('Слова для этого раздела')}</h1><p class="fr">Они встретятся в заданиях раньше, чем в словаре курса</p><div class="list lst">${t.list.map(x => `<div class="hit">${zh(x.hz)}<span>${esc(x.ru)}<br><small class="py">${py(x.py || '')}</small>${x.own ? '<br><small>пояснение сайта</small>' : ''}</span>${sayBtn(newSay(x))}</div>`).join('')}</div>`;
  const TN = [['mā', '妈', 'мама', 'ровный, высокий'], ['má', '麻', 'конопля', 'вверх, как вопрос «а?»'], ['mǎ', '马', 'лошадь', 'вниз и вверх'], ['mà', '骂', 'ругать', 'резко вниз, как «а!»']];
  return `<h1 class="ask m">${dotted('Как читать по-китайски')}</h1><p class="fr l">Пиньинь записывает звучание латиницей: <span class="py">${py('nǐ hǎo')}</span>. Знак над гласной показывает тон. Тонов четыре, и они меняют значение слова. Послушай каждый:</p><div class="list lst">${TN.map((x, i) => `<div class="hit" style="align-items:center"><span class="py" style="font-size:26px">${py(x[0])}</span><span>${zh(x[1])} ${x[2]}<br><small>${i + 1}-й тон: ${x[3]}</small></span>${sayBtn({ id: 'nw' + x[1], text: x[1] }, { label: x[2] })}</div>`).join('')}</div>`;
}
const newSay = x => wByHz[x.hz] ? sayOf(wByHz[x.hz]) : cByHz[x.hz] ? sayOf(cByHz[x.hz]) : { id: 'nw' + x.hz, text: x.hz };

function sheetClick(e){
  const t = T(); if(!t) return;
  if(e.target.closest('[data-mute]')){ S.q.shift(); const cut = x => { if(!x.counted){ S.total--; S.skip++; } }; cut(t); S.q = S.q.filter(x => { const m = x.ear && !x.done; if(m) cut(x); return !m; }); if(!S.q.length && S.total - S.shows <= 0){ toast('Здесь все задания на слух. Вернись к ним, когда сможешь слушать'); rsDel(nodeKey(S.L, S.node)); const h = taskHome(); S = null; return go(h, true); } toast('Задания на слух в этом занятии пропущены'); if(!S.q.length) finish(); return drawTask(); }
  if(checked) return;
  const c = e.target.closest('.ch button');
  if(c){ const i = +c.dataset.i; if(i === pickI) return okClick(); pickI = i; $$('.ch button', taskEl).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); okState(true); if(t.opts[i].zh && t.opts[i].say) play(t.opts[i].say); return; }
  const p = e.target.closest('[data-p]'), l = e.target.closest('[data-l]');
  if(p && !p.classList.contains('used')){ chosen.push(+p.dataset.p); lineup(p); } else if(l){ const i = chosen.splice(+l.dataset.l, 1)[0]; lineup(null, i); }
}
function lineup(from, freed){
  const t = T(), box = $('#lineup'), r0 = from && from.getBoundingClientRect(); box.classList.remove('err');
  box.innerHTML = chosen.map((i, k) => `<button type="button" class="tl ${HZ_RE.test(t.tiles[i].t) ? 'zh' : 'lat'}" data-l="${k}" aria-label="${esc(t.tiles[i].t)}, убрать">${esc(t.tiles[i].t)}</button>`).join('');
  $$('#pool .tl').forEach((b, i) => { const u = chosen.includes(i); b.classList.toggle('used', u); b.disabled = u; }); okState(chosen.length > 0);
  if(from && !calm.matches && box.lastChild.animate){ const r = box.lastChild.getBoundingClientRect(); box.lastChild.animate([{ transform: `translate(${r0.left - r.left}px,${r0.top - r.top}px)` }, { transform: 'none' }], { duration: 160, easing: 'cubic-bezier(.2,.7,.3,1)' }); }
  if(freed != null){ const b = $(`#pool [data-p="${freed}"]`); if(b) b.focus({ preventScroll: true }); }
}
function okClick(){
  const t = T(); if(!t || Date.now() - okT < 220) return; okT = Date.now();   // защита от двойного касания: второе нажатие не пролистывает разбор
  if(t.k === 'show'){ stopSound(); showDone(); return drawTask(); }
  if(checked){ stopSound(); nextTask(); return drawTask(); }
  if(t.k === 'mc'){ if(pickI < 0) return; const o = t.opts[pickI]; $$('.ch li', taskEl).forEach((li, i) => { if(t.opts[i].ok) li.className = 'r'; else if(i === pickI) li.className = 'e'; $('button', li).setAttribute('aria-disabled', 'true'); }); return verdict(o.ok, o.ok ? '' : o.why); }
  if(t.k === 'build'){
    const got = chosen.map(i => t.tiles[i].t), ok = t.acc.some(a => a.length === got.length && a.every((x, k) => x === got[k])), box = $('#lineup');
    if(ok || tries){ box.classList.add(ok ? 'fix' : 'err'); $$('button', taskEl).forEach(b => { if(b.classList.contains('tl')) b.disabled = true; }); return verdict(ok, '', ok && tries > 0); }
    tries = 1; box.classList.add('err'); const a = t.acc.slice().sort((x, y) => pre(y, got) - pre(x, got))[0], n = pre(a, got);
    $$('.tl', box).forEach((b, k) => b.classList.add(k < n ? 'v' : 'x')); okState(false); sfx('no');
    const h = $('.note', taskEl); if(h) h.remove(); hold(); $('#ans').insertAdjacentHTML('beforeend', `<div class="note f" role="status"><b>Пока не так</b><p>${got.length < a.length && n === got.length ? 'Начало верное, не хватает слов.' : n ? `Верно ${count(n, 'первая плитка', 'первые плитки', 'первых плиток').replace(/^1 /, '')}, дальше поменяй порядок.` : 'На первом месте должно быть другое слово.'} Есть ещё одна попытка.</p></div>`); return;
  }
  const v = $('#tw').value, w = wById[t.gid], r = checkPy(w, v), ok = r === 'ok' || (t.alt && norm27(v) === norm27(t.alt)) || (t.loose && r === 'tone');
  $('#tw').readOnly = true; $('#tw').classList.add(ok ? 'fix' : 'err'); verdict(ok, r === 'tone' && !ok ? 'Буквы верны, ошибка только в тоне.' : r === 'tone' ? 'Звуки верны. Тоны: ' + t.shown + '.' : '');
}
const pre = (a, g) => { let n = 0; while(n < a.length && n < g.length && a[n] === g[n]) n++; return n; };
function verdict(ok, why, retried){
  const t = T(), f = t.fb || {}; checked = true;
  const line = f.hz ? zh(f.hz) + ' ' + esc(f.ru || f.py || '') : zhWrap(String(f.ru || t.q || '').slice(0, 60));
  const ex = [why, f.exp].filter(Boolean).map(x => `<p>${zhWrap(x)}</p>`).join('') + (f.why ? whyFor(f.hz).map(w => `<p>${zhWrap(w[1])}</p>`).join('') : '');
  $('#sheet', taskEl).querySelectorAll('.note').forEach(n => n.remove()); hold();
  $('#ans').insertAdjacentHTML('beforeend', `<div class="note ${ok ? '' : 'f'}" data-hl><b>${ok ? (retried ? 'Верно со второй попытки' : 'Верно') : 'Неверно'}</b>${f.hz ? `<div class="q">${zh(f.hz)}${t.say ? sayBtn(t.say) : ''}</div>${f.py ? `<p class="py">${py(f.py)}</p>` : ''}` : ''}${f.ru && (!ok || f.hz) ? `<p>${zhWrap(f.ru)}</p>` : ''}${ex}${t.src ? `<p class="src">${esc(t.src)}</p>` : ''}${!ok && t.k !== 'mc' ? '<button class="lnk" type="button" data-alt>Мой ответ тоже верен</button>' : ''}</div>`);
  const al = $('[data-alt]', taskEl); if(al) al.onclick = () => reportDlg(t, 'alt');
  answer(ok, line, retried); sfx(ok ? 'ok' : 'no'); okState(true, 'Дальше'); live(ok ? 'Верно' : 'Неверно. Правильно: ' + (f.hz || f.ru || ''));
  const n = $('.note', taskEl), r = n.getBoundingClientRect(), lim = innerHeight - 100; if(r.bottom > lim) scrollBy({ top: Math.min(r.bottom - lim, r.top - 70), behavior: calm.matches ? 'auto' : 'smooth' });
  if(t.say && autoOn() && !t.ear) play(t.say, { tag: t.say.id });
  $('#ok').focus({ preventScroll: true });
}
document.addEventListener('keydown', e => {
  if(!taskEl || !T() || $('#dlg').open || e.metaKey || e.ctrlKey || e.altKey) return;
  if(e.key === 'Enter' && (e.target.id === 'tw' || !e.target.closest('button,a') || e.target.closest('.ch') && pickI >= 0)){ if(!$('#ok').disabled){ e.preventDefault(); okClick(); } }
  else if(/^[1-9]$/.test(e.key) && e.target.id !== 'tw' && !checked){ const b = $$('.ch button', taskEl)[+e.key - 1]; if(b && +b.dataset.i !== pickI) b.click(); }
  else if(e.key === ' ' && !e.target.closest('button,a,input')){ const b = $('[data-say]', $('#sheet')); if(b){ e.preventDefault(); b.click(); } }
  else if(e.key === 'Backspace' && e.target.id !== 'tw' && T().k === 'build' && chosen.length && !checked){ const i = chosen.pop(); lineup(null, i); }
});

/* Сообщить об ошибке в материале. */
async function reportDlg(t, type){
  if(!t) return; const id = t.gid || t.cid || t.rule || (t.list ? 'new' : 'task'), what = (t.hz || t.q || (t.fb && (t.fb.hz || t.fb.ru)) || id);
  const k = type || await ask('Что не так?', `<p class="mut sm">Задание ${esc(id)}: ${zhWrap(String(what).slice(0, 80))}</p>`, REPORT.filter(r => r[0] !== 'alt' || t.k === 'build' || t.k === 'type').map(r => [r[0], r[1]])); if(!k) return;
  const mine = t.k === 'build' ? chosen.map(i => t.tiles[i].t).join(' ') : t.k === 'type' && $('#tw') ? $('#tw').value : pickI >= 0 && t.opts ? t.opts[pickI].t : '';
  const text = String(what).slice(0, 90) + (mine ? ' | ответ: ' + mine : '');
  if(await sendReport(id, k, text)) return toast('Отправлено, спасибо');
  const full = `Ошибка в задании ${id} (${(REPORT.find(r => r[0] === k) || [])[1]}): ${text}`;
  try{ await navigator.clipboard.writeText(full); toast('Без входа в аккаунт сообщение не уходит. Текст скопирован, пришли его преподавателю.'); }catch(e){ ask('Сообщение не ушло', `<p>Нужен вход через Google. Можно переслать текст самому:</p><p class="ex">${esc(full)}</p>`, [['x', 'Понятно']]); }
}

/* Повторить ошибки занятия: зачёт раздела не меняется. */
function startExtra(node, L, tasks){ S = { L, node, q: tasks.map(t => Object.assign({}, t, { done: false, counted: false, again: false, opts: t.opts ? shuffle(t.opts) : undefined })), total: tasks.length, answered: 0, first: 0, shows: 0, graded: {}, miss: [], past: [], pl: {}, t0: Date.now(), end: null }; go(`#/task/${L || 0}/${node}`); }

const E3 = a => `<div class="n3">${a.map(([b, t]) => `<p><b>${b}</b><span>${t}</span></p>`).join('')}</div>`;   // крупные числа через вертикальные линии
screen('end', { bare: true, wide: true, course: true, cls: 'end', title: () => 'Итог', view(){
  if(!S || !S.end){ go('#/', true); return null; }
  const E = S.end, L = S.L, node = S.node, intro = isIntro(node), course = isCourseNode(node); taskEl = null;
  const eye = L ? `Урок ${p2n(L)}&nbsp; /&nbsp; ${esc(course ? nodeName(L, node) : NODE_T[node] || 'Практика')}` : NODE_T[node] || 'Практика', pic = `<div class="ep" aria-hidden="true">${art('seal', 'sealb')}${art('tiger', 'tg')}</div>`;
  if(node === 'place'){
    const s = E.start; return `<div class="el"><p class="eye">${eye}</p><h1 tabindex="-1">${dotted(s > 1 ? 'Начни с урока ' + s : 'Начни с первого урока')}</h1><p>Верно ${E.first} из ${E.n}. Тест берёт по два слова из уроков ${PLACE.join(', ')}; отсчёт идёт от последней пары, где ты знаешь оба слова.</p><p class="mut">Уроки до него останутся открытыми: к ним можно вернуться.</p><div class="btns"><button class="go" type="button" data-start="${s}">Урок ${s}${SVG.ar}</button>${s > 1 ? '<button class="alt" type="button" data-start="1">Начать с урока 1</button>' : ''}</div></div>${pic}`;
  }
  const miss = E.miss.filter((t, i, a) => a.findIndex(x => (x.gid || x.q) === (t.gid || t.q)) === i);   // одно слово, спрошенное дважды, показываем один раз
  const rows = miss.map(t => { const f = t.fb || {}; return `<li>${f.hz ? zh(f.hz) : ''}<span>${f.hz && f.py ? `<span class="py">${py(f.py)}</span><br>` : ''}${zhWrap(f.ru || f.exp || '')}</span>${t.say ? sayBtn(t.say) : ''}</li>`; }).join('');
  const nx = course ? (() => { const a = nodesOf(L), i = a.findIndex(x => x[0] === node), n = a.slice(i + 1).find(([x]) => !nodeStars(L, x)) || a.find(([x]) => !nodeStars(L, x)); return n ? { h: `#/task/${L}/${n[0]}`, t: nodeName(L, n[0]) } : LMETA[L + 1] && semOf(L + 1) === semOf(L) ? { h: '#/lesson/' + (L + 1), t: 'Урок ' + (L + 1) } : null; })() : null;
  const h1 = !E.pass ? 'Пока не засчитано' : intro ? 'Слова просмотрены' : course ? (lessonState(L).full && E.pass ? 'Урок ' + L + ' пройден' : 'Раздел пройден') : 'Готово';
  const math = E.n > 0 ? `Точность: ${E.first} : ${E.n} × 100 = ${pct(E.first, E.n)}%. Считается первый ответ на каждое задание.` : 'Все карточки просмотрены.';
  const why = E.skip > E.n ? ` Пропущено на слух: ${E.skip}. Раздел зачтётся, когда сделаешь больше половины заданий.` : !E.pass ? ` Для зачёта нужно ${E.need}: не хватило ${E.need - E.first}.` : '';
  return `<div class="el"><p class="eye">${eye}</p><h1 tabindex="-1">${dotted(h1)}</h1>
    ${E3([...(E.n > 0 ? [[`${E.first}<small>/${E.n}</small>`, 'верно сразу'], [pct(E.first, E.n) + '<small>%</small>', 'точность']] : []), [E.sec < 60 ? E.sec + '<small> с</small>' : Math.round(E.sec / 60) + '<small> мин</small>', 'время']])}
    <p>${math}${why}</p><p class="mut sm">+${E.xp} очков${E.xp ? ` (${E.xp - 2 * E.first ? '10 за раздел и ' : ''}2 × ${E.first} верных)` : ''}.</p>
    ${E.got.length ? `<p class="aw">${tick}<b>${E.got.length > 1 ? 'Награды' : 'Награда'}: ${E.got.map(esc).join(', ')}</b></p>` : ''}
    <div class="btns">${!E.pass && E.miss.length ? '<button class="go" type="button" data-fix>Повторить ошибки</button><button class="alt" type="button" data-again>Пройти заново</button>'
      : (nx ? `<a class="go" href="${nx.h}">Дальше: ${esc(nx.t.replace(/^[А-ЯЁ](?=[а-яё])/, c => /^Урок/.test(nx.t) ? c : c.toLowerCase()))}${SVG.ar}</a>` : node === 'drill' ? `<a class="go" href="#/practice">К практике${SVG.ar}</a>` : `<a class="go" href="#/">На главную${SVG.ar}</a>`) + (E.miss.length ? '<button class="alt" type="button" data-fix>Повторить ошибки</button>' : course ? '<button class="alt" type="button" data-again>Пройти ещё раз</button>' : '')}
      ${L && node !== 'drill' ? `<a class="lnk" href="#/lesson/${L}">К уроку ${L}</a>` : ''}</div></div>
    ${rows ? `<section class="blk er"><h2>Ошибки: ${miss.length}</h2><ul>${rows}</ul><p class="sm">Эти слова и правила вернутся в повторение раньше остальных.</p></section>` : pic}`;
}, mount(p, el){
  if(S && S.end) sfx(S.end.pass ? 'win' : 'no');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b || !S) return;
    if('fix' in b.dataset) startExtra('fix', S.L, S.end.miss);
    if('again' in b.dataset){ const { L, node } = S; rsDel(nodeKey(L, node)); S = null; go(`#/task/${L}/${node}`); }
    if(b.dataset.start){ st.sl = +b.dataset.start; if(st.sl < 2) delete st.sl; save(); S = null; go('#/lesson/' + b.dataset.start); }
  });
}, leave(){ if(S && S.end) S = null; } });

/* Практика: один вид заданий по уроку или по всему пройденному. В зачёт урока не идёт, повторение слов учитывает. */
const DRILL = [['listen', 'На слух'], ['sign', 'Знак и значение'], ['tone', 'Тоны'], ['py', 'Написать пиньинь'], ['spell', 'Собрать слово'], ['sent', 'Собрать фразу'], ['dict', 'Диктант пиньинем'], ['gram', 'Правила'], ['phon', 'Фонетика'], ['sgu', 'Сборник'], ['mix', 'Всё вперемешку']];
const drill = { kind: 'mix', scope: 'done' };
const doneLs = () => { const a = lessonsOf(curSem()).filter(l => lessonState(l.L).started).map(l => l.L); return a.length ? a : [lessonsOf(curSem())[0].L]; };
function drillTasks(kind, scope){
  const Ls = scope === 'done' ? doneLs() : scope === 'all' ? lessonsOf(curSem()).map(l => l.L) : [+scope], inL = x => Ls.includes(x.L), pool = poolUpTo(Math.max(...Ls)), W = () => shuffle(WORD_DECK.filter(w => inL(w) && isPlain(w)));
  const w = (m, n) => W().map((x, i) => wordTask(x, m[i % m.length], pool)).filter(Boolean).slice(0, n || 12), book = (a, n) => shuffle(a.filter(inL)).slice(0, n || 12).map(bookTask).filter(Boolean);
  const K = { listen: () => w(['listen', 'lru']), sign: () => w(['ru', 'hz']), tone: () => w(['tone', 'tonel']), py: () => W().filter(x => x.syl.length <= 3).slice(0, 12).map(typeTask), spell: () => w(['spell']), dict: () => w(['ear']), sent: n => shuffle(SENTS.filter(s => !s.dup && inL(s))).slice(0, n || 10).map(s => sentTask(s, pool)), gram: n => book(GRAM, n), phon: n => book(PHON, n), sgu: n => book(SG, n) };
  if(kind !== 'mix') return K[kind]();
  return shuffle([].concat(w(['ru', 'listen', 'hz', 'spell', 'ear'], 7), K.sent(3), K.gram(3), K.sgu(3)));
}
/* Раздел «Практика»: сверху то, что ждёт сегодня, ниже четыре группы по смыслу. Крупный знак — действие: слушать, писать, говорить, проверять. */
const HUB = [['听', 'Слушать', [['#/practice/kinds/listen', 'Слова на слух', 'услышать и выбрать'], ['#/practice/kinds/dict', 'Диктант', 'услышать и записать пиньинем']]],
  ['说', 'Говорить', [['#/speak', 'Говорение', 'повторить фразу и сравнить интонацию'], ['#/topics', 'Топики', 'пять текстов наизусть'], ['#/roles', 'Роли', 'диалоги с диктором'], ['#/situations', 'Ситуации', 'готовые фразы по случаю']]],
  ['写', 'Писать', [['#/write', 'Письмо по чертам', 'порядок черт, затем по памяти'], ['#/practice/kinds/sent', 'Собрать фразу', 'порядок слов']]],
  ['考', 'Проверить себя', [['#/exam', 'Экзамен А1', '30 устных вопросов с ответами'], ['#/practice/kinds', 'Все виды заданий', 'один вид подряд по любому уроку']]]];
screen('practice', { wide: true, title: () => 'Практика', view(){
  const rp = revPlan(curSem()), n = rp.w + rp.r, due = dueAll(curSem()), er = errIds().length, seen = seenIds().length;
  const c1 = n ? [n, [rp.w ? count(rp.w, 'слово', 'слова', 'слов') : '', rp.r ? count(rp.r, 'правило', 'правила', 'правил') : ''].filter(Boolean).join(' и ') + ` на это занятие${due > n ? ', всего к сроку ' + due : ''}`, '#/task/0/rev', 'Повторить'] : seen ? [0, 'На сегодня всё повторено. Можно пройти карточки', '#/cards', 'К карточкам'] : [0, 'Слова придут сюда после первого раздела урока', '#/task/1/intro', 'Начать урок 1'];
  return `<div class="ph"><h1 tabindex="-1">${dotted('Практика')}</h1></div><div class="hub">
    <a class="hc blk" href="${c1[2]}">${art('slips', 'a-slips')}<h2>Повторение</h2><p class="nn">${c1[0]}</p><p class="ds">${c1[1]}</p><span class="go">${c1[3]}${SVG.ar}</span></a>
    <a class="hc" href="#/task/0/err"><h2>Работа над ошибками</h2><p class="nn">${er}</p><p class="ds">${er ? plural(er, 'задание, где', 'задания, где', 'заданий, где') + ' первый ответ был неверным' : 'Ошибок в заданиях сейчас нет'}</p>${circ}</a>
    <a class="hc" href="#/cards"><h2>Карточки</h2><p class="nn">${seen}</p><p class="ds">${plural(seen, 'слово начато', 'слова начато', 'слов начато')}: вспомни и оцени себя</p>${circ}</a></div>
    <div class="hg">${HUB.map(([z, t, a]) => `<section><h2>${zh(z)}<span>${t}</span></h2><div class="list">${a.map(x => `<a class="row" href="${x[0]}"><span>${x[1]}<small>${x[2]}</small></span>${SVG.ar}</a>`).join('')}</div></section>`).join('')}</div>`;
} });
const kindsScreen = { wide: true, course: true, title: () => 'По видам заданий', view(p){
  if(p.k){ if(!DRILL.some(x => x[0] === p.k)){ go('#/practice/kinds', true); return null; } drill.kind = p.k; }   // вид берём только из списка
  return head('По видам заданий', 'Один вид заданий подряд, 10–16 штук. Зачёт уроков не меняется, а ошибки попадают в повторение.') + `<div class="pg"><div class="mn"><h2>Вид</h2>${sw('kind', drill.kind, DRILL, 'Вид заданий')}</div>
    <aside class="sd blk"><h2>Откуда брать</h2>${sel('scope', drill.scope, [['done', 'Начатые уроки: ' + doneLs().join(', ')], ['all', 'Все уроки семестра']].concat(lessonsOf(curSem()).map(l => [l.L, `Урок ${l.L}. ${l.ru}`])), 'Уроки')}<button class="go wide" type="button" id="dgo">Начать${SVG.ar}</button></aside></div>`;
}, mount(p, el){
  if(!$('#dgo', el)) return; wire(el, (k, v) => { drill[k] = v; });
  $('#dgo', el).onclick = () => { const t = drillTasks(drill.kind, drill.scope); if(t.length < 2) return toast('В этом уроке таких заданий нет. Выбери другой вид или урок.'); startExtra('drill', drill.scope > 0 ? +drill.scope : 0, t); };
} };
screen('practice/kinds', kindsScreen); screen('practice/kinds/:k', kindsScreen);

/* Словарь: слева список, справа карточка. На телефоне карточка открывается отдельным экраном. Ниже: карточки для запоминания и ситуации. */
const MEM = { new: 'не начато', learn: 'учу', know: 'помню' };
const memOf = id => { const m = memState(id); return m === 'new' || m === 'know' ? m : 'learn'; };
const dictF = { kind: 'w', L: 'all', mem: 'all', q: '' };
const semItems = (kind, L) => (kind === 'c' ? CHARS : WORD_DECK).filter(x => L === 'all' ? true : L === 'sem' ? semOf(x.L) === semState.cur : x.L === +L);
const lesOpts = first => first.concat(LESSONS.map(l => [l.L, `Урок ${l.L}. ${l.ru}`]));

/* Избранное: { id слова или знака: время }, отрицательное время — отметка снята. Лежит в своём ключе hz5fav: старая страница
   незнакомые поля прогресса стирает, а чужой ключ не трогает. Копия идёт в облако вместе с прогрессом (extraFields.fav). */
let favs = {};
function favClean(o){ const out = {}; if(o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 2000).forEach(k => { if(/^[wc]\d{3}$/.test(k) && Number.isFinite(o[k])) out[k] = Math.round(o[k]); }); return out; }
function favSet(o){ favs = o; if(Object.keys(o).length) lsSet('hz5fav', JSON.stringify(o)); else lsDel('hz5fav'); if(Object.keys(o).length) extraFields.fav = o; else delete extraFields.fav; }
// две копии сливаем по времени: побеждает последнее действие
function favMerge(o){ const a = favClean(o), m = Object.assign({}, favs); Object.keys(a).forEach(k => { if(!m[k] || Math.abs(a[k]) > Math.abs(m[k])) m[k] = a[k]; }); favSet(m); }
favs = favClean(lsJson('hz5fav', {})); favMerge(extraFields.fav);
const isFav = id => favs[id] > 0;
function favToggle(id){ const m = Object.assign({}, favs); m[id] = isFav(id) ? -Date.now() : Date.now(); favSet(m); save(); return isFav(id); }

/* ---- список ---- */
const glyphs = w => [...w.hz].length;
const wordRow = (w, cur) => `<a class="wr" href="#/word/${w.id}" data-id="${w.id}" ${w.id === cur ? 'aria-current="true"' : ''}><span class="zh ${glyphs(w) > 3 ? 'k' : ''}" lang="zh-CN">${esc(w.hz)}</span><span class="py">${pyW(w)}</span><span class="r">${esc(w.ru)}${memOf(w.id) === 'new' ? '' : `<small>${MEM[memOf(w.id)]}</small>`}</span></a>`;
const dictItems = () => semItems(dictF.kind, dictF.L).filter(x => dictF.mem === 'all' || (dictF.mem === 'fav' ? isFav(x.id) : memOf(x.id) === dictF.mem));
const NONE = { know: 'Слово попадает сюда, когда удалось вспомнить его через три дня и позже.', fav: 'Открой слово и нажми на закладку: оно появится здесь.' };
/* Поиск идёт по всему курсу: слова и знаки, а ещё уроки, правила и разделы сайта. */
const PLACES = [['Повторение', 'повторить слова срок', '#/task/0/rev'], ['Практика по видам заданий', 'упражнения тренировка слух тоны', '#/practice'], ['Карточки слов', 'флеш учить', '#/cards'], ['Правила', 'грамматика теория', '#/theory'], ['Топики', 'рассказ пересказ наизусть вопросы', '#/topics'], ['Диалоги по ролям', 'роли разговор', '#/roles'],
  ['Ситуации общения', 'приветствие знакомство фразы', '#/situations'], ['Письмо знаков', 'прописи черты писать контрольная', '#/write'], ['Произношение', 'говорить голос запись интонация', '#/speak'], ['Экзамен А1', 'устный подготовка вопросы', '#/exam'], ['Прогресс', 'отчёт статистика серия награды рейтинг', '#/report'], ['Настройки и аккаунт', 'голос скорость звук тема профиль вход семестр', '#/settings']];
function findHtml(q0, cur){
  const q = q0.trim().toLowerCase(), num = /^(?:урок\s*)?(\d{1,2})$/.exec(q), ls = LESSONS.filter(l => num ? l.L === +num[1] : (l.ru.toLowerCase().includes(q) || l.zh.includes(q))).slice(0, 3);
  const pl = q.length > 1 ? PLACES.filter(x => (x[0] + ' ' + x[1]).toLowerCase().split(' ').some(w => w.startsWith(q)) || x[0].toLowerCase().includes(q)).slice(0, 4) : [];
  const ws = num ? [] : findItems(q, 30), th = q.length > 2 && !num ? THEORY.filter(a => a.t.toLowerCase().includes(q)).slice(0, 3) : [], more = (h, t, s) => `<a class="row" href="${h}"><span>${t}</span><span class="m">${s}</span></a>`;
  if(!(ws.length + ls.length + pl.length + th.length)) return empty(`По запросу «${q0.trim()}» ничего нет`, `В курсе уроки 1–${LMAX}. Попробуй пиньинь без тонов, перевод или номер урока.`);
  return ws.map(w => wordRow(w, cur)).join('') + (ls.length + pl.length + th.length ? `<h3 class="gr">На сайте</h3><div class="list">${ls.map(l => more('#/lesson/' + l.L, esc(l.ru), 'урок ' + l.L)).join('') + th.map(a => more('#/theory/' + a.id, zhWrap(a.t), 'правило')).join('') + pl.map(x => more(x[2], esc(x[0]), 'раздел')).join('')}</div>` : '');
}
function dictList(cur){
  if(dictF.q.trim()) return findHtml(dictF.q, cur);
  const a = dictItems(); let L = 0;
  if(!a.length) return semItems(dictF.kind, dictF.L).length ? empty(dictF.mem === 'fav' ? 'В избранном пусто' : 'Таких слов здесь нет', NONE[dictF.mem] || 'Попробуй другой фильтр.') : empty('Слова этого семестра готовятся', 'Они появятся вместе с уроками 16–30.');
  return a.map(x => (x.L !== L ? `<h3 class="gr">Урок ${L = x.L}. ${esc(LMETA[L].ru)}</h3>` : '') + wordRow(x, cur)).join('');
}

/* ---- карточка слова ---- */
const when = ms => { const d = ms - Date.now(); return d <= 0 ? 'пора повторить' : d < 36e5 ? 'через ' + count(Math.max(1, Math.round(d / 6e4)), 'минуту', 'минуты', 'минут') : d < 864e5 ? 'через ' + count(Math.round(d / 36e5), 'час', 'часа', 'часов') : 'через ' + days(Math.round(d / 864e5)); };
const exmHtml = s => `<div class="exm"><div class="zh" lang="zh-CN">${esc(s.hz)}</div>${sayBtn(sayOf(s), { label: s.ru })}${s.py && !noPy() ? `<p class="py">${esc(s.py)}</p>` : ''}<p>${esc(s.ru)}</p></div>`;
function wordHtml(w, h){
  const an = analysis(w), ex = examplesFor(w), q = st.prog[w.id], n = glyphs(w), one = n === 1, inW = WORD_DECK.filter(x => x.hz !== w.hz && (one ? x.hz.includes(w.hz) : false)).slice(0, 10), cs = one ? [] : [...w.hz].map(c => cByHz[c]).filter(Boolean), c = one ? cByHz[w.hz] : null, l = LIT[w.hz], on = isFav(w.id);
  const mini = (x, ru) => `<a class="hit" href="#/word/${x.id}" data-id="${x.id}">${zh(x.hz)}<span>${esc(ru)}<br><small class="py">${pyW(x)}</small></span><small>ур. ${x.L}</small></a>`;
  return `<article class="wc" data-w="${w.id}"><div class="top1"><button type="button" class="fav" aria-pressed="${on}" aria-label="В избранное">${SVG.fav}</button>${hasArt('tea') ? `<div class="pic1" aria-hidden="true">${art('seal', 'sealb')}${art('tea', 'cup')}</div>` : ''}
    <${h} class="zh hz n${Math.min(5, n)}" lang="zh-CN" ${h === 'h1' ? 'tabindex="-1"' : ''}>${esc(w.hz)}</${h}><div class="pr"><span class="py">${pyW(w)}</span>${sayBtn(sayOf(w), { cls: 'red' })}${sayBtn(sayOf(w), { slow: true })}</div><p class="ru1 ${w.ru.length > 16 ? 'l' : ''}">${esc(w.ru)}</p>
    <p class="meta">Урок ${w.L}${w.p ? ', учебник, с. ' + w.p : ''}. ${q && q.n ? `Отвечал ${count(q.n, 'раз', 'раза', 'раз')}, верно ${q.c}; ${isDue(w.id) ? '' : 'повторить '}${when(q.d)}.` : 'Ещё не повторял.'}</p></div>
    ${ex.length ? '<hr>' + ex.map(exmHtml).join('') : ''}<hr>
    ${an.length ? `<h3 style="margin-top:0">Из чего состоит</h3><dl class="kv">${an.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${c && c.sc ? `<p class="mut sm">Черт: ${c.sc}</p>` : ''}
    ${l ? `<p>${zhWrap(l.m)}</p>${(l.ex || []).map(x => `<div class="ex"><div>${zh(x[0])}</div><small><span class="py">${py(x[1])}</span> ${esc(x[2])}</small></div>`).join('')}${l.inb ? `<p class="mut sm">${zhWrap(l.inb)}</p>` : ''}` : ''}
    ${w.note ? `<p>${zhWrap(w.note)}</p>` : ''}
    ${inW.length ? `<h3>Слова с этим знаком</h3><div class="list">${inW.map(x => mini(x, x.ru)).join('')}</div>` : ''}
    ${cs.length ? `<h3>Знаки слова</h3><div class="list">${cs.map(x => mini(x, LIT[x.hz] ? LIT[x.hz].m : x.ru)).join('')}</div>` : ''}
    <div class="btns">${[...w.hz].some(x => cByHz[x]) ? `<a class="alt" href="#/write/${encodeURIComponent(w.hz)}">Писать по чертам</a>` : ''}<a class="alt" href="#/speak/${w.id}">Сказать вслух</a></div><p style="margin-top:8px"><button type="button" class="lnk" data-rep>Сообщить об ошибке</button></p></article>`;
}

/* ---- экран: одна разметка для #/dict, #/dict/chars, #/word/…, #/theory и #/theory/… ---- */
const dictTabs = k => `<nav class="tabs" aria-label="Что показать">${[['w', '#/dict', 'Слова'], ['c', '#/dict/chars', 'Знаки'], ['t', '#/theory', 'Правила']].map(([v, h, t]) => `<a href="${h}" ${v === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
function dictView(k, w){
  const one = !!w && !wide.matches; dictF.kind = k;
  if(one) return `<div class="dct one"><div class="cd">${back(k === 'c' ? '#/dict/chars' : '#/dict', 'Словарь')}${wordHtml(w, 'h1')}</div></div>`;
  const cur = w || (wide.matches ? dictItems()[0] : null);
  return `<div class="dct"><div class="hd1"><div class="ph"><h1 tabindex="-1">${dotted('Словарь')}</h1></div><div class="tools"><label class="find">${SVG.find}<span class="sr">Поиск по словам, урокам и разделам</span><input class="fld" id="find" type="search" placeholder="Найти слово" value="${esc(dictF.q)}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>
    <select class="fld ink" id="f-L" data-sel="L" aria-label="Уроки">${lesOpts([['all', 'Все уроки'], ['sem', SEMS[semState.cur - 1].t]]).map(([v, t]) => `<option value="${v}" ${String(v) === String(dictF.L) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></div>
    <div class="sp"><div class="li">${dictTabs(k)}<div class="flt" role="group" aria-label="Как помнишь" data-sw="mem">${[['all', 'Все'], ['new', 'Новые'], ['learn', 'Учу'], ['know', 'Помню'], ['fav', 'Избранное']].map(([v, t]) => `<button type="button" aria-pressed="${v === dictF.mem}" data-v="${v}">${v === 'fav' ? `${SVG.fav}<span class="x">${t}</span>` : t}</button>`).join('')}</div><div class="wl" id="dl0">${dictList(cur && cur.id)}</div></div>
    <section class="cd" id="wcd" aria-label="Карточка слова" ${cur ? '' : 'hidden'}>${cur && wide.matches ? wordHtml(cur, 'h2') : ''}</section></div></div>`;
}
function dictMount(p, el){
  const cd = $('#wcd', el), list = $('#dl0', el), curId = () => { const a = $('.wc', el); return a ? a.dataset.w : null; };
  const show = id => {                             // широкий экран: меняем только карточку, список и прокрутка на месте
    const w = byId(id); if(!w) return; cd.hidden = false; cd.innerHTML = wordHtml(w, 'h2'); cd.scrollTop = 0; setHash('#/word/' + id);
    $$('.wr', list).forEach(a => { if(a.dataset.id === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); live(w.hz + ', ' + w.ru); preload([sayOf(w)]);
  };
  const redraw = () => { if(!list) return; list.innerHTML = dictList(curId()); const f = $('.wr', list); if(wide.matches && f && !$('.wr[aria-current]', list)){ const h = place.hash; show(f.dataset.id); if(!/^#\/word/.test(h)) setHash(h); } else if(wide.matches && !f) cd.hidden = true; else if(wide.matches) cd.hidden = false; };
  el.addEventListener('click', e => {
    const a = e.target.closest('a[data-id]'), f = e.target.closest('.fav'), r = e.target.closest('[data-rep]'), id = curId();
    if(a && wide.matches && cd && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button){ e.preventDefault(); e.stopPropagation(); show(a.dataset.id); }
    if(f){ const on = favToggle(id); f.setAttribute('aria-pressed', on); toast(on ? 'Слово в избранном' : 'Убрано из избранного'); if(dictF.mem === 'fav') redraw(); }
    if(r){ const w = byId(id); reportDlg({ gid: w.id, hz: w.hz + ' ' + pyOf(w) + ' ' + w.ru, k: 'w' }); }
  });
  if(!list) return;
  const sel = $('[aria-current]', list); if(sel && wide.matches) list.scrollTop = sel.offsetTop - list.clientHeight / 3;
  wire(el, (k, v) => { dictF[k] = v; dictF.q = $('#find', el).value = ''; redraw(); });
  $$('.flt button', el).forEach(b => b.addEventListener('click', () => { $$('.flt button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); dictF.mem = b.dataset.v; dictF.q = $('#find', el).value = ''; redraw(); }));
  const f = $('#find', el); f.addEventListener('input', () => { dictF.q = f.value; redraw(); });
  f.addEventListener('keydown', e => { if(e.key === 'Enter'){ const a = $('a', list); if(a){ f.blur(); a.click(); } } if(e.key === 'Escape'){ dictF.q = f.value = ''; redraw(); } });
}
screen('dict', { course: true, wide: true, split: true, title: () => 'Словарь', view: () => dictView('w'), mount: dictMount });
screen('dict/:k', { course: true, wide: true, split: true, title: () => 'Знаки', view(p){ if(p.k !== 'chars'){ go('#/dict', true); return null; } return dictView('c'); }, mount: dictMount });
screen('word/:id', { course: true, wide: true, split: true, title: p => (byId(p.id) || {}).hz || 'Слово', view(p){
  const w = byId(p.id); if(!w || w.tokens) return `<div class="dct">${head('Такого слова нет', '', '#/dict', 'Словарь')}${empty('Адрес устарел', 'Найди слово в словаре.')}</div>`;
  return dictView(/^c/.test(w.id) ? 'c' : 'w', w);
}, mount: dictMount });

/* Правила: тот же экран, слева список, справа правило */
const ruleRow = (x, cur) => `<a class="tr" href="#/theory/${x.id}" ${x.id === cur ? 'aria-current="true"' : ''}><b>${zhWrap(x.t)}</b><small>${zhWrap(x.s)}</small></a>`;
function theoryView(a){
  const all = THEORY.slice().sort((x, y) => x.L - y.L), one = !!a && !wide.matches, cur = a || (wide.matches ? all[0] : null); let L = 0;
  const card = (x, h) => { const i = all.indexOf(x), n = all[i + 1], g = GRAM.concat(PHON).filter(e => e.L === x.L).length; return `<article class="doc">${ruleHtml(x, '', h).replace('<h2 ', '<h2 style="margin-top:0" ')}<div class="btns"><a class="alt" href="#/lesson/${x.L}">Урок ${x.L}</a>${g && !nodeHid('gram') && nodeAv(x.L, 'gram') ? `<a class="alt" href="#/task/${x.L}/gram">Задания по правилам урока</a>` : ''}</div>${n ? `<p style="margin-top:12px"><a class="lnk" href="#/theory/${n.id}"><span>${zhWrap(n.t)}</span>${SVG.ar}</a></p>` : ''}</article>`; };
  if(one) return `<div class="dct one"><div class="cd">${back('#/theory', 'Правила')}${card(a, 'h1')}</div></div>`;
  return `<div class="dct"><div class="hd1 nos"><div class="ph"><h1 tabindex="-1">${dotted('Словарь')}</h1></div></div><div class="sp"><div class="li">${dictTabs('t')}<div class="wl">${all.map(x => (x.L !== L ? `<h3 class="gr">Урок ${L = x.L}. ${esc(LMETA[L].ru)}</h3>` : '') + ruleRow(x, cur && cur.id)).join('')}</div></div>${cur ? `<section class="cd" aria-label="Правило">${card(cur, 'h2')}</section>` : ''}</div></div>`;
}
screen('theory', { course: true, wide: true, split: true, title: () => 'Правила', view: () => theoryView() });
screen('theory/:id', { course: true, wide: true, split: true, title: p => (THEORY.find(x => x.id === p.id) || {}).t || 'Правила', view(p){ const a = THEORY.find(x => x.id === p.id); if(!a){ go('#/theory', true); return null; } return theoryView(a); } });

/* Карточки: вспомни, открой, оцени. Порядок: просроченные, затем новые. Оценка задаёт срок следующего показа. */
const deck = { kind: 'w', L: 'started', side: 'hz', q: [], open: false, n: 0, left: null };
const RATE = [[1, 'Забыл'], [2, 'Трудно'], [3, 'Помню'], [4, 'Легко']];
const deckItems = () => { const a = deck.L === 'started' ? (() => { const Ls = doneLs(); return semItems(deck.kind, 'all').filter(x => Ls.includes(x.L)); })() : semItems(deck.kind, deck.L); return deck.kind === 'w' ? a.filter(isPlain) : a; };
function deckFill(){ const a = deckItems(), due = a.filter(x => isDue(x.id)).sort((x, y) => st.prog[x.id].d - st.prog[y.id].d), nw = a.filter(x => !st.prog[x.id]); deck.q = due.concat(nw.slice(0, 10)).slice(0, 30).map(x => x.id); deck.n = 0; deck.open = false; }
screen('cards', { wide: true, course: true, view(){
  const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length;
  return head('Карточки', 'Вспомни слово, открой ответ и честно оцени. От оценки зависит, когда карточка вернётся.') + `<div class="pg"><div class="mn"><h2>Что учить</h2>${sw('kind', deck.kind, [['w', 'Слова'], ['c', 'Знаки']], 'Что учить')}<h2>Сторона карточки</h2>${sw('side', deck.side, [['hz', 'Знаки → перевод'], ['ru', 'Перевод → знаки'], ['ear', 'На слух']], 'Сторона карточки')}<h2>Уроки</h2>${sel('L', deck.L, lesOpts([['started', 'Начатые уроки'], ['sem', SEMS[curSem() - 1].full]]), 'Откуда брать')}</div>
    <aside class="sd blk stk"><div class="nums"><p class="nn" id="dkd">${due}</p><p class="nn" id="dkw">${nw}</p><span>к сроку</span><span>новых</span></div><p class="ds" id="dkn">${deckNote(due, nw)}</p><a class="go wide" href="#/cards/run" id="dkgo" ${due + nw ? '' : 'hidden'}>Начать${SVG.ar}</a></aside></div>`;
}, mount(p, el){ wire(el, (k, v) => { deck[k] = v; const a = deckItems(), due = a.filter(x => isDue(x.id)).length, nw = a.filter(x => !st.prog[x.id]).length; $('#dkd').textContent = due; $('#dkw').textContent = nw; $('#dkn').textContent = deckNote(due, nw); $('#dkgo').hidden = !(due + nw); }); deck.q = []; } });
const deckNote = (due, nw) => due + nw ? 'За раз покажем до 30: сначала те, у которых подошёл срок, и не больше 10 новых.' : 'Сейчас повторять нечего: у всех карточек срок ещё не подошёл.';
screen('cards/run', { bare: true, wide: true, course: true, cls: 'task', title: () => 'Карточки', view(){
  if(!deck.q.length) deckFill(); if(!deck.q.length){ go('#/cards', true); return null; }
  return topBar('#/cards', 'Карточки') + '<div id="fl" class="sheet"></div><div class="dn" id="fd"></div>' + scene(0);
}, mount(p, el){
  const draw = () => {
    const it = byId(deck.q[0]);
    if(!it){ $('#tn').textContent = ''; $('#fl').innerHTML = `<div class="cond"><h1 class="ask s">${dotted(count(deck.n, 'карточка', 'карточки', 'карточек') + ' на сегодня')}</h1><p class="fr">Следующие покажем, когда подойдёт срок.</p></div>`; segs(1, 1); $('#fd').innerHTML = `<a class="go" href="#/practice">К практике${SVG.ar}</a>`; return; }
    $('#tn').textContent = 'осталось ' + deck.q.length; segs(deck.n, deck.n + deck.q.length); const s = deck.side, o = deck.open;
    $('#fl').innerHTML = `<div class="flash" data-hl>${o || s === 'hz' ? bigZh(it.hz, 'h1') : s === 'ru' ? `<h1 class="ask s">${esc(it.ru)}</h1>` : `<h1 class="ask s">${dotted('Что ты слышишь?')}</h1>`}${o ? `<p class="py fp">${pyW(it)}</p><p class="fr">${esc(it.ru)}</p>` : ''}${o || s === 'ear' ? player1(sayOf(it)) : ''}${o ? analysis(it).slice(0, 3).map(([a, b]) => `<p class="sm mut">${a}: ${b}</p>`).join('') : ''}</div>`; plrInit(el);
    const pv = r => { const p0 = st.prog[it.id] || { b: 0, d: 0, n: 0, c: 0 }; return fmtIv(fsReview(cardOf(Object.assign({}, p0)), r, Date.now()).due - Date.now()); };
    $('#fd').innerHTML = o ? `<div class="rate">${RATE.map(([r, t]) => `<button type="button" data-r="${r}">${t}<small>${pv(r)}</small></button>`).join('')}</div>` : '<button type="button" class="go" id="fo">Показать ответ</button>';
    if(autoOn() && (o ? s !== 'ear' : s === 'ear')) play(sayOf(it)); else if(!o) stopSound(); saySync(); preload(deck.q.slice(1, 4).map(id => sayOf(byId(id))));
  };
  const rate = r => { const id = deck.q.shift(); if(st.prog[id] && !st.prog[id].n && !st.prog[id].lr) delete st.prog[id]; grade(id, r > 1, r); if(r === 1) deck.q.splice(Math.min(3, deck.q.length), 0, id); else deck.n++; deck.open = false; st.xp = (st.xp || 0) + 1; save(); draw(); };
  el.addEventListener('click', e => { if(e.target.closest('#fo')){ deck.open = true; draw(); } const b = e.target.closest('[data-r]'); if(b) rate(+b.dataset.r); });
  const key = e => { if(!el.isConnected) return document.removeEventListener('keydown', key); if(!deck.q.length || e.target.closest('a,[data-say]')) return; if(!deck.open && (e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); deck.open = true; draw(); } else if(deck.open && /^[1-4]$/.test(e.key)) rate(+e.key); };
  document.addEventListener('keydown', key); draw();       // обработчик снимает себя сам, когда экрана уже нет
}, leave(){ deck.q = []; } });

/* Ситуации: фразы учебника по случаю; отдельно — по персонажам. */
screen('situations', { wide: true, course: true, view(){
  return head('Ситуации', 'Готовые фразы из учебника и сборника, собранные по случаю.') + `<div class="pg"><ol class="steps mn">${D.sit.map((s, i) => numRow('#/situations/' + s.k, i + 1, esc(s.t), esc(s.d), count(s.ids.length, 'фраза', 'фразы', 'фраз'))).join('')}</ol><aside class="sd"><h2>Кто есть кто</h2><p class="mut sm">Все фразы курса о персонаже.</p><div class="list">${D.who.map(c => `<a class="row" href="#/situations/${encodeURIComponent(c.hz)}"><span>${esc(c.n)} ${zh(c.hz)}</span><span class="m">${whoSents(c).length}</span></a>`).join('')}</div></aside></div>`;
} });
const whoSents = c => SENTS.filter(s => !s.dup && c.m.some(m => s.hz.includes(m)));
screen('situations/:k', { wide: true, course: true, view(p){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k); if(!s && !c){ go('#/situations', true); return null; }
  const a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c);
  return head(esc(s ? s.t : c.n), esc(s ? s.d : 'Фразы курса, где есть этот персонаж.'), '#/situations', 'Ситуации') + `<div class="pg"><div class="mn" id="sl">${a.map(x => phrase(x)).join('')}</div><aside class="sd blk"><p class="nn">${a.length}</p><p class="ds">${plural(a.length, 'фраза', 'фразы', 'фраз')}: послушай, повтори, потом собери из слов</p><button class="go wide" type="button" id="sgo">Собрать фразы${SVG.ar}</button><button type="button" class="alt wide" id="sall" aria-pressed="false">Слушать подряд</button></aside></div>`;
}, mount(p, el){
  const s = D.sit.find(x => x.k === p.k), c = D.who.find(x => x.hz === p.k), a = s ? s.ids.map(id => sById[id]).filter(Boolean) : whoSents(c || { m: [] }), b = $('#sall', el); if(!b) return;
  b.onclick = () => seqPlay(b, a.map(sayOf), $$('#sl .dl', el)); $('#sgo', el).onclick = () => startExtra('drill', 0, a.slice(0, 12).map(x => sentTask(x, poolUpTo(LMAX))));
} });
// «Слушать подряд»: одна кнопка, повторное нажатие останавливает
function seqPlay(b, list, rows, done){ if(b.getAttribute('aria-pressed') === 'true') return stopSound(); b.setAttribute('aria-pressed', 'true'); playAll(list, i => { rows.forEach((r, k) => r.classList.toggle('now', k === i)); if(i < 0) b.setAttribute('aria-pressed', 'false'); else if(rows[i]){ if(done && i === rows.length - 1) done(); followText(rows[i], list[i].id); const q = rows[i].getBoundingClientRect(); if(q.bottom > innerHeight - 90 || q.top < 60) rows[i].scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); } }); }

/* Топики (тексты наизусть) и диалоги по ролям. Прогресс топика — st.tl: s — пройденные шаги, d — когда выучен, p — лучший результат рассказа, %. */
const TNAME = { 1: 'Я и мои друзья', 2: 'Друг и его семья', 3: 'Друзья и вещи', 4: 'Одноклассники и учитель', 5: 'День рождения' };
const TPAGE = { 1: 42, 2: 50, 3: 59, 4: 66, 5: 74 };
const tlGet = t => (st.tl && st.tl[t]) || { s: 0, d: 0, p: 0 };
const tlSet = (t, o) => { (st.tl = st.tl || {})[t] = Object.assign({}, tlGet(t), o); save(); };
const topicSents = (t, cum) => { let a = []; for(let k = cum ? 1 : t; k <= t; k++) a = a.concat(D.tlist[k]); return a.map(id => sById[id]); };
const TSTEP = [['read', 'Читать', 'послушай и прочитай вслух'], ['cloze', 'Вставить', 'пропущенные слова на свои места'], ['recall', 'Вспомнить', 'перевод → китайская фраза'], ['tell', 'Рассказать', 'весь текст наизусть, по подсказкам'], ['dict', 'Диктант', 'пишешь услышанное знаками или пиньинем'], ['qa', 'Вопросы', 'преподаватель спрашивает, ты отвечаешь']];
const tBest = (t, k) => { const o = (st.tp || {})[k + '|' + t + '|0']; return o ? `${o.best} из ${o.total}` : ''; };
const setBest = (t, k, score, total) => { const K = k + '|' + t + '|0', o = (st.tp = st.tp || {})[K]; if(!o || score > o.best || o.total !== total) st.tp[K] = { best: score, total }; save(); };
// строка нумерованного списка: крупный номер, название, пояснение, состояние. now — с чего продолжить (красная)
const numRow = (h, n, t, s, m, now) => `<li ${now ? 'class="nx"' : ''}><a href="${h}"><span class="n">${n}</span><span><b>${t}</b><small>${s}</small></span>${m === true ? tick : now ? circ : `<span class="m">${m || SVG.ar}</span>`}</a></li>`;
screen('topics', { wide: true, course: true, view(){
  const a = [1, 2, 3, 4, 5], old = t => tlGet(t).d && Date.now() - tlGet(t).d > 7 * 864e5, now = a.find(t => !tlGet(t).d) || a.find(old), n = topicsDone();
  return head('Топики', 'Пять текстов, которые нужно уметь рассказать наизусть.')
    + `<div class="pg"><ol class="steps mn">${a.map(t => { const o = tlGet(t); return numRow('#/topics/' + t, t, TNAME[t], `${count(D.tlist[t].length, 'фраза', 'фразы', 'фраз')}, сборник, с. ${TPAGE[t]}`, old(t) ? 'пора повторить' : o.d ? true : o.s ? 'шаг ' + Math.min(4, o.s + 1) + ' из 4' : '', t === now); }).join('')}</ol>
    <aside class="sd blk"><p class="nn">${n}<small>/5</small></p><p class="ds">${plural(n, 'топик выучен', 'топика выучено', 'топиков выучено')}</p><p class="sm">Выучен, если без ошибок рассказано 90% строк. Пример: в топике 9 фраз, 9 × 0,9 = 8,1, значит нужны все 9. Через неделю стоит повторить.</p></aside></div>`;
} });
screen('topics/:t', { wide: true, course: true, view(p){
  const t = +p.t; if(!TNAME[t]){ go('#/topics', true); return null; } const a = topicSents(t), o = tlGet(t), ks = TSTEP.filter(([k]) => k !== 'read' && (k !== 'qa' || D.qa.some(q => q.t === t))), now = ks.find((x, i) => i < 3 && o.s <= i + 1);
  return head(TNAME[t], `Топик ${t}, сборник, с. ${TPAGE[t]}. ${o.d ? 'Выучен ' + new Date(o.d).toLocaleDateString('ru-RU') + `, результат ${o.p}%.` : 'Послушай текст целиком, прочитай вслух, потом пройди шаги.'}`, '#/topics', 'Топики')
    + `<div class="pg"><section class="mn"><h2>Текст</h2><div class="sw"><button type="button" id="sall" aria-pressed="false">Слушать подряд</button><button type="button" id="spy" aria-pressed="${!noPy()}">Пиньинь</button><button type="button" id="sru" aria-pressed="true">Перевод</button></div><div id="sl">${a.map(s => phrase(s)).join('')}</div></section>
    <aside class="sd"><h2>Шаги</h2><ol class="steps">${ks.map((x, i) => numRow(`#/topics/${t}/${x[0]}`, i + 1, x[1], x[2], i < 3 && o.s > i + 1 ? true : tBest(t, x[0]), x === now)).join('')}</ol></aside></div>`;
}, mount(p, el){
  const t = +p.t, a = topicSents(t); if(!$('#sall', el)) return;
  $('#sall', el).onclick = e => { seqPlay(e.currentTarget, a.map(sayOf), $$('#sl .dl', el)); if(tlGet(t).s < 1) tlSet(t, { s: 1 }); };
  $('#spy', el).onclick = e => { setPinyin(noPy()); e.currentTarget.setAttribute('aria-pressed', !noPy()); $$('#sl .zh', el).forEach(x => x.classList.toggle('nopy', noPy())); };
  $('#sru', el).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $$('#sl .ru', el).forEach(x => { x.hidden = !on; }); };
} });
/* Шаги с проверкой. Очередь строк: ошибки уходят в конец, верно с первого раза считается один раз. */
let R = null;
const frame = (backTo, name, py) => topBar(backTo, name, { py }) + `<div class="sheet near pyx" id="sheet"></div><div class="dn" id="fd"></div>${scene(0)}`;
const askT = t => `<h1 class="ask ${askCls(t)}">${dotted(t)}</h1>`;
const doneView = (h, p, btns) => { $('#tn').textContent = ''; segs(1, 1); $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(h)}</h1><p class="fr">${p}</p></div>`; $('#fd').innerHTML = btns; sfx('win'); };
screen('topics/:t/:k', { bare: true, wide: true, course: true, cls: 'task', title: p => (TSTEP.find(x => x[0] === p.k) || [])[1] || 'Топик', view(p){
  if(!TNAME[+p.t] || !TSTEP.some(x => x[0] === p.k) || p.k === 'read'){ go('#/topics', true); return null; } return frame('#/topics/' + p.t, 'Топик ' + p.t, p.k !== 'dict');
}, mount(p, el){
  const t = +p.t, k = p.k, back0 = `<a class="go" href="#/topics/${t}">К топику</a>`; if(!$('#sheet', el)) return;
  const finishT = (ok, n) => { setBest(t, k, ok, n); const s = { cloze: 2, recall: 3, tell: 4 }[k], pc = pct(ok, n); if(s && tlGet(t).s < s) tlSet(t, { s }); st.xp = (st.xp || 0) + 10; if(k === 'tell'){ if(pc >= 90) tlSet(t, { d: Date.now(), p: pc, s: 4 }); else if(pc > tlGet(t).p) tlSet(t, { p: pc }); } save(); awards(); doneView(k === 'tell' ? (pc >= 90 ? 'Топик выучен' : 'Почти наизусть') : 'Шаг пройден', `Верно с первого раза ${ok} из ${n}, это ${ok} : ${n} × 100 = ${pc}%.` + (k === 'tell' && pc < 90 ? ' Чтобы засчитать, нужно 90%.' : ''), back0); };
  if(k === 'cloze') return clozeStep(t, finishT); if(k === 'recall') return recallStep(topicSents(t), finishT); if(k === 'dict') return dictStep(topicSents(t), finishT); if(k === 'qa') return qaStep(D.qa.filter(q => q.t === t), finishT); tellStep(t, finishT);
} });
function clozeStep(t, end){
  const a = topicSents(t); let i = 0, good = 0, bad = false, fill, bank, cur;
  const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const s = a[i], n = s.tokens.length; bad = false; cur = 0;
    const hide = s.tokens.map((x, j) => n === 1 ? j === 0 : n === 2 ? j === 1 : j % 2 === 1), miss = s.tokens.filter((x, j) => hide[j]); fill = miss.map(() => null);
    bank = shuffle(miss.concat(clozeBank11(s, miss, a.flatMap(x => x.tokens))));   // ловушки похожи на нужные слова, но не подходят по смыслу
    let h = -1; $('#sheet').innerHTML = `<div class="cond">${askT('Вставь пропущенные слова')}<p class="fr">${esc(s.ru)}</p></div><div><p class="big-zh zh gap" lang="zh-CN">${s.tokens.map((x, j) => hide[j] ? `<button type="button" class="tl" data-h="${++h}" aria-label="Пропуск ${h + 1}">&nbsp;</button>` : esc(x)).join(' ')}</p><div class="pool">${bank.map((x, j) => `<button type="button" class="tl zh" lang="zh-CN" data-b="${j}">${esc(x)}<small class="hp">${esc(pyTok(x))}</small></button>`).join('')}</div><div id="r"></div></div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk" disabled>Проверить</button>'; pySync(main);
    const sync = () => { $$('[data-h]').forEach((b, j) => { b.textContent = fill[j] == null ? '\u00a0' : bank[fill[j]]; }); $$('[data-b]').forEach((b, j) => { const u = fill.includes(j); b.classList.toggle('used', u); b.disabled = u; }); $('#tk').disabled = fill.includes(null); };
    $('#sheet').onclick = e => { const b = e.target.closest('[data-b]'), q = e.target.closest('[data-h]'); if(b && !b.disabled){ const f = fill.indexOf(null); if(f >= 0) fill[f] = +b.dataset.b; sync(); } else if(q && !q.disabled){ fill[+q.dataset.h] = null; q.classList.remove('x'); sync(); } };
    $('#tk').onclick = () => { const okAll = fill.every((f, j) => bank[f] === miss[j]); if(!okAll){ bad = true; $$('[data-h]').forEach((b, j) => b.classList.toggle('x', bank[fill[j]] !== miss[j])); fill = fill.map((f, j) => bank[f] === miss[j] ? f : null); $('#r').innerHTML = '<div class="note f"><b>Не всё на месте</b><p>Верные слова остались, остальные вставь ещё раз.</p></div>'; sfx('no'); return setTimeout(sync, 500); }
      if(!bad) good++; sfx('ok'); $$('[data-h]').forEach(b => { b.classList.add('v'); b.disabled = true; }); $('#r').innerHTML = `<div class="note" data-hl><b>Верно</b><p class="py">${py(s.py)}</p></div>`; if(autoOn()) play(sayOf(s)); $('#fd').innerHTML = '<button type="button" class="go" id="tn2">Дальше</button>'; $('#tn2').onclick = () => { i++; draw(); }; $('#tn2').focus({ preventScroll: true }); };
  };
  draw();
}
function selfCheck(s, q, on, o){                  // вопрос → «Показать» → «Вспомнил / Не вспомнил»
  $('#sheet').innerHTML = `<div class="cond">${q}</div><div id="r" class="mid">${o && o.hint ? '<button type="button" class="lnk" id="hint">Подсказать начало</button>' : ''}</div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk">Показать ответ</button>'; let hinted = false;
  const h = $('#hint'); if(h) h.onclick = () => { hinted = true; $('#r').innerHTML = `<p class="big-zh zh" lang="zh-CN">${esc(s.tokens.slice(0, Math.max(1, Math.floor(s.tokens.length / 2))).join(''))}…</p>`; };
  $('#tk').onclick = () => { $('#r').innerHTML = `<div data-hl class="cond">${bigZh(s.hz)}<p class="py fp hp">${py(s.py)}</p>${player1(sayOf(s))}</div>`; pySync(main); plrInit(main); if(autoOn()) play(sayOf(s)); $('#fd').innerHTML = '<div class="rate r2"><button type="button" data-ok="0">Не вспомнил</button><button type="button" data-ok="1">Вспомнил</button></div>'; $('#fd').onclick = e => { const b = e.target.closest('[data-ok]'); if(!b) return; $('#fd').onclick = null; stopSound(); on(b.dataset.ok === '1', hinted); }; };
}
function recallStep(a, end){ const q = a.map(s => ({ s, first: true })), n = a.length; let good = 0, done = 0; const draw = () => { if(!q.length) return end(good, n); prog(done, n); const x = q[0]; selfCheck(x.s, `${askT('Скажи по-китайски' + (x.first ? '' : ', ещё раз'))}<p class="qq">${esc(x.s.ru)}</p>`, (ok, hint) => { q.shift(); if(ok){ done++; if(x.first && !hint) good++; } else q.push({ s: x.s, first: false }); draw(); }, { hint: true }); }; draw(); }
function tellStep(t, end){
  const cum = t > 1 && R === 'cum' + t, a = topicSents(t, cum); let i = 0, good = 0;
  const draw = () => { if(i >= a.length) return end(good, a.length); prog(i, a.length); selfCheck(a[i], `${askT('Расскажи по памяти')}<p class="qq">${esc(a[i].ru)}</p>${!i && t > 1 ? `<p><button type="button" class="lnk" id="cum">${cum ? 'Только этот топик' : `Рассказать подряд топики 1–${t}`}</button></p>` : ''}`, ok => { if(ok) good++; i++; draw(); }); const c = $('#cum'); if(c) c.onclick = () => { R = cum ? null : 'cum' + t; tellStep(t, end); }; };
  draw();
}
function dictStep(a, end){
  let i = 0, good = 0; const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const s = a[i];
    $('#sheet').innerHTML = `<div class="cond">${askT('Запиши, что слышишь')}<p class="fr">Знаками или пиньинем</p>${player1(sayOf(s))}</div><div><label class="sr" for="tw">Ответ</label><input class="tw" id="tw" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="знаки или ma1"><div id="r"></div></div>`; $('#fd').innerHTML = '<button type="button" class="go" id="tk" disabled>Проверить</button>';
    if(autoOn()) play(sayOf(s)); plrInit(main); const w = $('#tw'); w.focus({ preventScroll: true }); w.oninput = () => { $('#tk').disabled = !w.value.trim(); }; w.onkeydown = e => { if(e.key === 'Enter' && w.value.trim()) $('#tk').click(); };
    $('#tk').onclick = () => { const v = w.value, isHz = HZ_RE.test(v), o = isHz ? checkHzIn(s, v) : checkSyl(s, v); w.readOnly = true; w.classList.add(o.good ? 'fix' : 'err'); if(o.good) good++; sfx(o.good ? 'ok' : 'no'); const E = o.E;
      $('#r').innerHTML = `<div class="note ${o.good ? '' : 'f'}"><b>${o.good ? 'Верно' : 'Есть ошибки'}</b><p>${E.map((x, j) => `<span class="${isHz ? 'zh' : 'py'} ${o.marks[j] === 'ok' ? 't3' : 't1'}" ${o.marks[j] === 'ok' ? '' : 'style="text-decoration:underline"'}>${esc(isHz ? x : (sylListOf(s)[j] || x.show || x))}</span>`).join(isHz ? '' : ' ')}</p><div class="q">${zh(s.hz)}</div><p>${esc(s.ru)}</p></div>`;
      $('#fd').innerHTML = '<button type="button" class="go" id="tn2">Дальше</button>'; $('#tn2').onclick = () => { i++; draw(); }; $('#tn2').focus({ preventScroll: true }); };
  }; draw();
}
function qaStep(a, end){
  let i = 0, good = 0; const draw = () => {
    if(i >= a.length) return end(good, a.length); prog(i, a.length); const q = a[i];
    $('#sheet').innerHTML = `<div class="cond" data-hl>${askT('Вопрос преподавателя')}${bigZh(q.hz)}<p class="py fp hp">${py(q.py)}</p><p class="fr">${esc(q.ru)}</p>${player1({ id: q.id, text: q.hz })}</div><div id="r"></div>`; pySync(main); plrInit(main); $('#fd').innerHTML = '<button type="button" class="go" id="tk">Показать ответ</button>'; if(autoOn()) play({ id: q.id, text: q.hz });
    $('#tk').onclick = () => { $('#r').innerHTML = q.ans.map((x, j) => `<div class="ex" data-hl><div>${rubyBox(x.hz)}${j ? '' : sayBtn({ id: q.aid, text: x.hz })}</div></div>`).join('') + (q.note ? `<p class="mut sm">${zhWrap(q.note)}</p>` : ''); if(autoOn()) play({ id: q.aid, text: q.ans[0].hz }); $('#fd').innerHTML = '<div class="rate r2"><button type="button" data-ok="0">Ответил иначе</button><button type="button" data-ok="1">Ответил так же</button></div>'; $$('#fd button').forEach(b => { b.onclick = () => { if(b.dataset.ok === '1') good++; i++; stopSound(); draw(); }; }); };
  }; draw();
}

/* Диалог по ролям: чужие реплики читает диктор, свои — ты. Своя строка закрыта, пока не скажешь. */
screen('roles', { wide: true, course: true, view(){
  return head('Роли', 'Выбери диалог и роль. Диктор читает остальных, твою реплику нужно сказать вслух и открыть для проверки.') + `<div class="rls">${DIALOGS.filter(d => d.kind === 'dialog' && semOf(d.L) === curSem()).map(d => `<a href="#/roles/${d.L}"><span class="im" aria-hidden="true">${art('les' + d.L)}</span><span class="tx"><small>Урок ${p2n(d.L)}, ${count(d.lines.length, 'реплика', 'реплики', 'реплик')}</small><b>${esc(LMETA[d.L].ru)}</b><small>${d.roles.map(r => esc(whoName(d.L, r.who))).filter((x, i, a) => a.indexOf(x) === i).join(', ')}</small></span>${circ}</a>`).join('')}</div>`;
} });
screen('roles/:L', { bare: true, wide: true, course: true, cls: 'task', title: p => 'Диалог, урок ' + p.L, view(p){
  const d = dialogOf(+p.L); if(!d || d.kind !== 'dialog'){ go('#/roles', true); return null; }
  return topBar('#/roles', 'Диалоги', { py: true }) + `<div class="sheet flow pyx" id="sheet"></div><div class="dn" id="fd"></div>${scene(+p.L)}`;
}, mount(p, el){
  const L = +p.L, d = dialogOf(L), who = [...new Set(d.lines.map(x => x.who))]; let me = null, i = -1, tok = 0;
  const rows = () => ($('.dn', el).classList.remove('two2'), $('#sheet').innerHTML = `<h1 class="sr">Диалог, урок ${L}</h1><div class="dls">${d.lines.map((x, k) => lineHtml(x, L, k)).join('')}</div>`, pySync(el));
  const pick = () => { tok++; stopSound(); me = null; segs(0, 0); $('#tn').textContent = ''; $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted('Кого читаешь ты?')}</h1><p class="fr">${zhWrap(d.intro)}</p></div><ol class="ch who">${who.map((w, k) => `<li><button type="button" data-w="${k}"><em>${k + 1}</em><span>${esc(whoName(L, w))} ${zh(w)}<small>${count(d.lines.filter(x => x.who === w).length, 'реплика', 'реплики', 'реплик')}</small></span></button></li>`).join('')}</ol>`; $('#fd').innerHTML = ''; };
  const step = async () => {
    const my = ++tok; i++; const all = $$('.dl', $('#sheet'));
    if(i >= d.lines.length){ stopSound(); markDay('dlg' + L); st.xp = (st.xp || 0) + 5; save(); all.forEach(r => r.classList.remove('now')); $('#tn').textContent = 'диалог сыгран'; segs(d.lines.length, d.lines.length); $('.dn', el).classList.add('two2'); $('#fd').innerHTML = `<a class="alt" href="#/lesson/${L}">К уроку ${L}</a><button type="button" class="go" data-re>Поменяться ролями</button>`; return sfx('win'); }
    all.forEach((r, k) => { r.classList.toggle('now', k === i); r.hidden = k > i; }); const r = all[i], x = d.lines[i], mine = x.who === me; prog(i, d.lines.length);
    if(mine) r.classList.add('mine'); r.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    if(mine) $('#fd').innerHTML = '<button type="button" class="go" data-open>Я сказал, показать</button>';
    else { $('#fd').innerHTML = '<button type="button" class="go" data-next>Дальше</button>'; const it = lineItem(x, L, i); play(it, { voice: x.g, tag: it.tag, rep: 1 }).then(ok => { if(ok && my === tok && d.lines[i + 1] && d.lines[i + 1].who === me) setTimeout(() => { if(my === tok && el.isConnected) step(); }, 400); }); followText(r, it.id); }
  };
  el.addEventListener('click', e => {
    const w = e.target.closest('[data-w]'); if(w){ me = who[+w.dataset.w]; i = -1; rows(); return step(); }
    if(e.target.closest('[data-open]')){ const r = $$('.dl', $('#sheet'))[i]; r.classList.remove('mine'); const it = lineItem(d.lines[i], L, i); play(it, { voice: d.lines[i].g, tag: it.tag, rep: 1 }); followText(r, it.id); $('#fd').innerHTML = '<button type="button" class="go" data-next>Дальше</button>'; }
    else if(e.target.closest('[data-next]')) step(); else if(e.target.closest('[data-re]')) pick();
  });
  pick();
} });

/* Письмо: порядок черт (библиотека HanziWriter: смотри, обводи, по памяти) и письмо по памяти списками с разбором черт (16-write-core). */
let strokes = null, hwP = null;
const needStrokes = () => hwP = hwP || Promise.all([getJson(FILES.strokes), window.HanziWriter ? 0 : loadScript(FILES.writer)]).then(r => { strokes = r[0]; }).catch(e => { hwP = null; throw e; });
const WLN = 30, wlState = id => { const o = (st.wl || {})[id]; return !o ? 'new' : (o.l || 0) > (o.f || 0) ? 'ok' : 'bad'; };
function wlMark(id, ok){ const w = st.wl = st.wl || {}, o = w[id] = w[id] || { n: 0, k: 0 }, now = Date.now(); o.n = Math.min(9999, (o.n || 0) + 1); if(ok){ o.k = Math.min(9999, (o.k || 0) + 1); o.l = Math.max(now, (o.f || 0) + 1); } else o.f = Math.max(now, (o.l || 0) + 1); save(); }
const wlAll = () => CHARS.filter(c => c.sc), wlRef = c => strokes[c.hz].medians.map(m => m.map(([x, y]) => [x, 900 - y]));
const chCells = a => `<p class="chs" lang="zh-CN">${a.map(c => { const s = wlState(c.id); return `<a class="zh ${s === 'new' ? '' : s}" href="#/write/${encodeURIComponent(c.hz)}">${esc(c.hz)}${s === 'new' ? '' : `<small>${s === 'ok' ? 'верно' : 'ошибка'}</small>`}</a>`; }).join('')}</p>`;
const GRID = [['mi', '米字格'], ['tian', '田字格'], ['cell', 'Клетка'], ['none', 'Чистый лист']], HINT = [['py', 'Пиньинь и перевод'], ['ru', 'Только перевод'], ['snd', 'Только звук']];
const wf = { L: null };
const wPool = () => { const K = wf.L || (nextNode() || nextNode(1) || { L: LMAX }).L; return wlAll().filter(c => c.L <= K); };
screen('write', { wide: true, course: true, view(){
  const all = wlAll(), ok = all.filter(c => wlState(c.id) === 'ok').length, K = wf.L || (nextNode() || nextNode(1) || { L: LMAX }).L, pool = wPool(), weak = pool.filter(c => wlState(c.id) !== 'ok').length, lists = []; for(let i = 0; i < all.length; i += WLN) lists.push(all.slice(i, i + WLN));
  return head('Письмо', 'Выбери знак: порядок черт, обводка, по памяти. Или пиши списком, а сайт сравнит твои черты с образцом.')
    + `<div class="pg rev"><aside class="sd blk"><h2>По памяти</h2><p class="nn">${ok}<small>/${all.length}</small></p><p class="ds">${plural(ok, 'знак написан', 'знака написано', 'знаков написано')} верно</p>${bar(pct(ok, all.length))}
      <div class="list"><a class="row" href="#/write/run/weak"><span>Слабые знаки<small>сначала те, где ошибался</small></span><span class="m" id="wk">${Math.min(WLN, weak)}</span></a><a class="row" href="#/write/run/test"><span>Контрольная<small>вперемешку, до 30 знаков</small></span><span class="m" id="wt">${Math.min(WLN, pool.length)}</span></a><a class="row" href="#/write/run/free"><span>Без подсказок<small>пишешь всё, что помнишь, сайт узнаёт знаки сам</small></span>${SVG.ar}</a></div>
      <details class="more"><summary><b>Настройки</b></summary>${sel('K', K, LESSONS.map(l => [l.L, 'Уроки 1–' + l.L]), 'Откуда брать знаки')}<label class="lb">Что показывать вместо знака</label>${sw('wlm', st.wlm || 'py', HINT, 'Подсказка')}<label class="lb">Сетка на листе</label>${sw('wlg', st.wlg || 'mi', GRID, 'Сетка')}</details></aside>
    <div class="mn">${lists.map((a, i) => `<div class="lh1"><h2>Список ${i + 1}</h2><a class="lnk" href="#/write/run/${i + 1}">Писать по памяти${SVG.ar}</a></div>${chCells(a)}`).join('')}</div></div>`;
}, mount(p, el){ wire(el, (k, v) => { if(k === 'K'){ wf.L = +v; const a = wPool(); $('#wk').textContent = Math.min(WLN, a.filter(c => wlState(c.id) !== 'ok').length); $('#wt').textContent = Math.min(WLN, a.length); } else { st[k] = v; save(); } }); } });
screen('write/l/:L', { wide: true, course: true, view(p){ if(!LMETA[p.L] || !/^\d+$/.test(p.L)){ go('#/write', true); return null; } const a = wlAll().filter(c => c.L === +p.L); return head('Знаки урока ' + p.L, 'Начни с первого: посмотри порядок черт, обведи, напиши сам.', '#/lesson/' + p.L, 'Урок ' + p.L) + chCells(a) + (a.length ? `<div class="btns"><a class="go" href="#/write/${encodeURIComponent(a[0].hz)}">Начать с ${a[0].hz}</a><a class="alt" href="#/write/run/L${p.L}">Все по памяти</a></div>` : empty('Знаков нет', '')); } });

/* Один знак: три шага. Слово из нескольких знаков — по очереди. */
const W1 = { step: 1, i: 0 };
screen('write/:hz', { bare: true, wide: true, course: true, cls: 'task', title: p => 'Письмо ' + p.hz, view(p){
  const cs = [...p.hz].filter(c => cByHz[c] && cByHz[c].sc); if(!cs.length){ go('#/write', true); return null; } W1.i = 0; W1.step = 1; W1.cs = cs;
  return topBar('#/write', 'Письмо', { right: '<span id="wst" class="num"></span>' }) + `<div class="sheet wrt"><div class="wi" id="wh"></div><div class="wp"><div class="seg" role="group" aria-label="Шаг" id="ws">${['Смотри', 'Обводи', 'По памяти'].map((t, i) => `<button type="button" data-v="${i + 1}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="pad" id="pad" role="img" aria-label="Поле для письма"></div><p id="wm" role="status"></p></div></div><div class="dn"><button type="button" class="go" id="wn">Дальше</button></div>${scene(0)}`;
}, mount(p, el){
  let w = null; const pad = $('#pad', el); if(!pad) return; const msg = t => { $('#wm').textContent = t; };
  const draw = async () => {
    const c = cByHz[W1.cs[W1.i]]; $('#wh').innerHTML = `<h1 class="zh hz" lang="zh-CN" ${W1.step === 3 ? 'style="visibility:hidden"' : ''}>${esc(c.hz)}</h1><div><p class="py fp">${py(c.py)}</p><p class="fr">${esc(c.ru)}</p></div>${sayBtn(sayOf(c), { cls: 'red' })}`; segs(W1.i * 3 + W1.step, W1.cs.length * 3); $('#wst').textContent = count(c.sc, 'черта', 'черты', 'черт');
    $$('#ws button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === W1.step)); $('#wn').textContent = W1.step < 3 ? ['', 'Теперь обвести', 'Теперь по памяти'][W1.step] : W1.i + 1 < W1.cs.length ? 'Следующий знак' : 'Готово';
    try{ await needStrokes(); }catch(e){ return msg('Черты не загрузились. Проверь связь и открой знак ещё раз.'); } if(!pad.isConnected) return;
    if(w){ try{ w.cancelQuiz(); w.pauseAnimation(); }catch(e){} } pad.innerHTML = ''; const W = pad.clientWidth, cs = getComputedStyle(document.documentElement), col = n => cs.getPropertyValue(n).trim();
    w = window.HanziWriter.create(pad, c.hz, { width: W, height: W, padding: Math.round(W * 0.07), showCharacter: false, showOutline: W1.step === 2, strokeColor: col('--ink'), outlineColor: col('--rule'), highlightColor: col('--acc'), drawingColor: col('--ink'), drawingWidth: Math.round(W / 22), strokeAnimationSpeed: calm.matches ? 4 : 1.1, delayBetweenStrokes: 250, charDataLoader: (ch, done) => done(strokes[ch]) });
    if(W1.step === 1){ const run = () => { msg('Черты идут по порядку. Коснись поля, чтобы повторить.'); w.hideCharacter({ duration: 0 }); w.animateCharacter(); }; pad.onclick = run; return run(); }
    pad.onclick = null; msg(W1.step === 2 ? 'Обведи по контуру, черта 1 из ' + c.sc : 'Контура нет: пиши сам, черта 1 из ' + c.sc); const step = W1.step;
    w.quiz({ showHintAfterMisses: step === 2 ? 2 : 3, highlightOnComplete: true, leniency: 1.15,
      onCorrectStroke: s => { if(s.strokesRemaining) msg('Верно. Черта ' + (c.sc - s.strokesRemaining + 1) + ' из ' + c.sc); }, onMistake: s => msg('Не та черта. Попробуй ещё раз, черта ' + (c.sc - s.strokesRemaining + 1) + ' из ' + c.sc),
      onComplete: s => { const clean = !s.totalMistakes; msg(clean ? 'Готово, без ошибок.' : 'Готово. Промахов: ' + s.totalMistakes + '.'); sfx(clean ? 'ok' : 'no'); if(step === 3){ if(clean){ (st.wr = st.wr || {})[c.id] = (st.wr[c.id] || 0) + 1; } grade(c.id, clean); } } });
  };
  el.addEventListener('click', e => { const b = e.target.closest('#ws button'); if(b){ W1.step = +b.dataset.v; draw(); } if(e.target.closest('#wn')){ if(W1.step < 3) W1.step++; else if(W1.i + 1 < W1.cs.length){ W1.i++; W1.step = 1; } else return history.length > 1 ? (forward = false, history.back()) : go('#/write'); draw(); } });
  draw(); W1.off = () => { try{ if(w){ w.cancelQuiz(); w.pauseAnimation(); } }catch(e){} };
}, leave(){ if(W1.off) W1.off(); W1.off = null; } });

/* Поле для свободного письма пальцем: собирает черты в координатах 0–1024. */
function inkPad(box, onChange){
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), S0 = { list: [] }, dpr = Math.min(3, devicePixelRatio || 1); box.innerHTML = ''; box.appendChild(cv); cv.width = cv.height = Math.round(box.clientWidth * dpr); let cur = null;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(), k = cv.width / 1024;
  const seg = (a, b) => { g.strokeStyle = ink; g.lineWidth = 46 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0] * k, a[1] * k); g.lineTo(b[0] * k, b[1] * k); g.stroke(); };
  const redraw = () => { g.clearRect(0, 0, cv.width, cv.height); S0.list.forEach(s => s.forEach((p, i) => seg(s[Math.max(0, i - 1)], p))); }, at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1024]; };
  cv.onpointerdown = e => { e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} cur = [at(e)]; S0.list.push(cur); seg(cur[0], cur[0]); };
  cv.onpointermove = e => { if(!cur) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat().forEach(x => { const p = at(x), l = cur[cur.length - 1]; if(Math.hypot(p[0] - l[0], p[1] - l[1]) > 4){ seg(l, p); cur.push(p); } }); };
  cv.onpointerup = cv.onpointercancel = () => { if(cur){ cur = null; onChange(S0.list.length); } };
  S0.undo = () => { S0.list.pop(); redraw(); onChange(S0.list.length); }; S0.clear = () => { S0.list = []; redraw(); onChange(0); }; return S0;
}
// образец и рисунок на одном поле: чего не хватает — красным, лишнее — пунктиром
const cmpSvg = (c, r) => { const P = a => 'M' + a.map(q => q.map(Math.round).join(' ')).join('L'), miss = new Set(r.missing); return `<svg viewBox="0 0 1024 1024" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wlRef(c).map((s, i) => `<path d="${P(s)}" stroke="var(${miss.has(i) ? '--bad' : '--off-bg'})" stroke-width="${miss.has(i) ? 50 : 76}"/>`).join('')}${r.strokes.map((s, i) => `<path d="${P(s)}" stroke="var(${r.extra.includes(i) ? '--acc' : '--ink'})" stroke-width="22" ${r.extra.includes(i) ? 'stroke-dasharray="40 40"' : ''}/>`).join('')}</svg>`; };
const gridCls = () => { const g = st.wlg || 'mi'; return g === 'none' || g === 'cell' ? 'background:none' : g === 'mi' ? 'background:linear-gradient(var(--rule),var(--rule)) 50%/1px 100% no-repeat,linear-gradient(var(--rule),var(--rule)) 50%/100% 1px no-repeat,linear-gradient(to top right,transparent calc(50% - .5px),var(--rule) 0 calc(50% + .5px),transparent 0),linear-gradient(to bottom right,transparent calc(50% - .5px),var(--rule) 0 calc(50% + .5px),transparent 0)' : ''; };
function listFor(k){
  const all = wlAll(), pool = wPool(), m = /^L(\d+)$/.exec(k);
  if(m) return ['Урок ' + m[1], all.filter(c => c.L === +m[1])]; if(k === 'weak') return ['Слабые знаки', pool.filter(c => wlState(c.id) !== 'ok').sort((a, b) => (wlState(a.id) === 'bad' ? 0 : 1) - (wlState(b.id) === 'bad' ? 0 : 1)).slice(0, WLN)];
  if(k === 'test') return ['Контрольная', shuffle(pool).slice(0, WLN)]; if(k === 'free') return ['Без подсказок', []]; const i = +k - 1; return ['Список ' + k, st.wlr === false ? all.slice(i * WLN, i * WLN + WLN) : shuffle(all.slice(i * WLN, i * WLN + WLN))];
}
screen('write/run/:k', { bare: true, wide: true, course: true, cls: 'task', title: () => 'Письмо по памяти', view(p){
  if(!/^(L?\d{1,2}|weak|test|free)$/.test(p.k)){ go('#/write', true); return null; }   // адрес может прийти извне: в разметку попадают только известные списки
  const [name, a] = listFor(p.k); if(!a.length && p.k !== 'free'){ document.body.removeAttribute('data-bare'); return head(esc(name), '', '#/write', 'Письмо') + empty('Здесь пока пусто', 'Все знаки выбранных уроков написаны верно.'); }
  return topBar('#/write', esc(name)) + `<div id="wb" class="sheet wrt"></div><div class="dn" id="fd"></div>${scene(0)}`;
}, async mount(p, el){
  if(!$('#wb', el)) return; const free = p.k === 'free', q = listFor(p.k)[1], n = q.length, res = [], got = new Map(); let i = 0, tryN = 0;
  $('#wb').innerHTML = skeleton; try{ await needStrokes(); }catch(e){ $('#wb').innerHTML = '<div class="fail"><b>Черты не загрузились.</b><p>Проверь связь и открой список ещё раз.</p></div>'; return; } if(!el.isConnected) return;
  const tools = `<div class="sw c"><button type="button" id="wu">Убрать черту</button><button type="button" id="wc">Стереть всё</button></div>`;
  const end = () => { const good = res.filter(x => x[1]); $('#tn').textContent = ''; segs(1, 1); $('.dn', el).classList.remove('two2'); $('#wb').className = 'sheet'; $('#wb').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(`Верно ${good.length} из ${res.length}`)}</h1><p class="fr">${res.length ? `${good.length} : ${res.length} × 100 = ${pct(good.length, res.length)}%. Засчитывается первая попытка каждого знака.` : 'Ничего не написано.'}</p></div>${res.length > good.length ? `<div class="mid"><h2>Повторить</h2>${chCells([...new Set(res.filter(x => !x[1] && x[0]).map(x => x[0]))])}</div>` : ''}`; $('#fd').innerHTML = '<a class="go" href="#/write">К письму</a>'; awards(); sfx('win'); };
  const free1 = () => { $('#tn').textContent = 'узнано ' + got.size; $('#wb').innerHTML = `<div class="wi"><h1 class="ask s">${dotted('Напиши любой знак')}</h1><p class="fr" id="wm" role="status">${tryN ? free1.msg : 'Любой, который помнишь'}</p></div><div class="wp"><div class="pad" id="pad" style="${gridCls()}"></div>${tools}</div>`; $('.dn', el).classList.add('two2'); const ink = bind(); $('#fd').innerHTML = '<button type="button" class="alt" id="we">Закончить</button><button type="button" class="go" id="wk1" disabled>Проверить</button>';
    $('#we').onclick = () => { got.forEach((ok, id) => res.push([cById[id], true])); for(let k = got.size; k < tryN; k++) res.push([null, false]); end(); };
    $('#wk1').onclick = () => { tryN++; let best = null; wlAll().filter(c => Math.abs(c.sc - ink.list.length) <= 3).forEach(c => { const r = wmCompare(ink.list, wlRef(c)); if(r.ok && (!best || r.score < best.s)) best = { c, s: r.score }; }); if(best){ const was = got.has(best.c.id); got.set(best.c.id, 1); if(!was) wlMark(best.c.id, true); free1.msg = `Это ${best.c.hz}, ${best.c.py}: ${best.c.ru}` + (was ? ' (уже было)' : ''); sfx('ok'); } else { free1.msg = 'Такого знака в курсе не нашлось.'; sfx('no'); } free1(); }; };
  const bind = () => { const ink = inkPad($('#pad'), k => { $('#wk1').disabled = !k; }); $('#wu').onclick = ink.undo; $('#wc').onclick = ink.clear; return ink; };
  const one = () => {
    if(i >= n) return end(); const c = q[i], m = st.wlm || 'py'; prog(i, n); $('.dn', el).classList.add('two2');
    $('#wb').innerHTML = `<div class="wi"><h1 class="ask s">${dotted('Напиши по памяти')}</h1>${m === 'snd' ? '' : `<p class="qq">${esc(c.ru)}</p>`}${m === 'py' ? `<p class="py fp">${py(c.py)}</p>` : ''}${sayBtn(sayOf(c), { cls: 'red' })}</div><div class="wp"><div class="pad" id="pad" style="${gridCls()}"></div><div id="wt0">${tools}</div></div>`;
    const ink = bind(); $('#fd').innerHTML = '<button type="button" class="alt" id="we">Не помню</button><button type="button" class="go" id="wk1" disabled>Проверить</button>'; if(m === 'snd' && autoOn()) play(sayOf(c));
    const show = (r, giveUp) => { let ok = !giveUp && r.ok, marked = false; const mark = v => { if(!marked){ marked = true; wlMark(c.id, v); res.push([c, v]); } };
      $('#pad').innerHTML = cmpSvg(c, r); $('#pad').onpointerdown = null; const why = giveUp ? 'Посмотри на образец и напиши этот знак ещё раз позже.' : ok ? (r.dir.length ? 'Все черты на месте, но часть написана в обратную сторону.' : r.seqOk ? 'Все черты на месте.' : 'Все черты на месте, порядок другой.') : [r.missing.length && 'не хватает черт: ' + r.missing.length + ' (красные)', r.extra.length && 'лишних: ' + r.extra.length + ' (пунктир)'].filter(Boolean).join(', ');
      $('#wt0').innerHTML = `<div class="note ${ok ? '' : 'f'}"><b>${ok ? 'Верно' : giveUp ? 'Не помню' : 'Не совпало'}</b><div class="q">${zh(c.hz)}<span class="py">${py(c.py)}</span>${sayBtn(sayOf(c))}</div><p>${esc(why)}</p>${ok || giveUp ? '' : '<button type="button" class="lnk" id="wok">Знак верный, засчитать</button>'}</div>`; sfx(ok ? 'ok' : 'no');
      if($('#wok')) $('#wok').onclick = () => { ok = true; $('#wok').outerHTML = '<p class="t3">Засчитано</p>'; }; $('.dn', el).classList.remove('two2'); $('#fd').innerHTML = '<button type="button" class="go" id="wx">Дальше</button>'; $('#wx').onclick = () => { mark(ok); i++; one(); }; if(autoOn()) play(sayOf(c)); };
    $('#we').onclick = () => show({ missing: [], extra: [], strokes: [], dir: [] }, true); $('#wk1').onclick = () => show(wmCompare(ink.list, wlRef(c)));
  };
  free ? free1() : one();
} });

/* Говорение: послушай диктора, повтори, сравни. Пять фраз подряд. Запись не покидает устройство.
   Что измеряется на самом деле: «Интонация» — кривая высоты голоса против кривой диктора (17-voice-core); «Слова» — что распознал сервис браузера.
   Звуки и «акцент» код не оценивает, поэтому таких слов на экране нет. */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const SP_N = 5, sp = { L: 'started', by: 'tone', q: [], i: 0, res: [], one: false };
const spPool = () => { const Ls = sp.L === 'started' ? doneLs() : [+sp.L]; return SENTS.filter(s => !s.dup && Ls.includes(s.L)).concat(WORD_DECK.filter(w => Ls.includes(w.L) && [...w.hz].length > 1)); };
const spNew = () => { sp.q = shuffle(spPool()).slice(0, SP_N); sp.i = 0; sp.res = []; sp.one = false; };
let recStop = null;
const itPy = it => it.tokens ? py(it.py) : pyW(it);
/* Состояния кнопки: idle ждёт, play звучит диктор, rec запись, work обработка. Итог показываем отдельно, под кнопкой. */
const MIC_T = { idle: 'Нажми, чтобы говорить', play: 'Слушай диктора', rec: 'Говори. Нажми, когда закончишь', hear: 'Слушаю', work: 'Сравниваю' };
function mic(state, t){ const b = $('#rb'); if(!b) return; b.dataset.st = state; b.setAttribute('aria-label', state === 'rec' ? 'Остановить запись' : 'Говорить'); b.disabled = state === 'work'; $('#rt').textContent = t || MIC_T[state]; if(state !== 'rec') $$('.rg', b).forEach(x => { x.style.transform = ''; }); }
soundSubs.add(s => { const b = $('#rb'); if(b && (b.dataset.st === 'idle' || b.dataset.st === 'play')) mic(s === 'playing' && sound.id !== 'mine' ? 'play' : 'idle', b.dataset.t); });
const speakView = it => `<div class="cond" data-hl><h1 class="ask s" tabindex="-1">${dotted('Повтори фразу')}</h1>${bigZh(it.hz)}<p class="py fp hp">${itPy(it)}</p><p class="fr">${esc(it.ru)}</p>${player1(sayOf(it))}</div>
  <div class="mbox"><button type="button" class="mic" id="rb" data-st="idle" aria-label="Говорить"><span class="rg"></span><span class="rg"></span>${SVG.mic}</button><p class="mt" id="rt" role="status">${MIC_T.idle}</p></div><div id="rr" role="status"></div>`;
const speakScreen = { bare: true, wide: true, course: true, cls: 'task spk', title: () => 'Говорение', view(p){
  const one = p.id && byId(p.id); if(p.id && !one){ go('#/speak', true); return null; }
  if(one){ sp.q = [one]; sp.i = 0; sp.res = []; sp.one = true; } else if(sp.one || !sp.q.length || sp.i >= sp.q.length) spNew();
  return topBar(one ? '#/word/' + one.id : '#/practice', one ? 'К слову' : 'Практика', { py: true }) + `<div class="sheet pyx" id="sheet"></div>
    <div class="dn"><button type="button" class="alt" id="nb">Пропустить</button></div>
    <details class="more opt"><summary><b>Что проверять и откуда фразы</b></summary>${SRec ? `<label class="lb">Что проверять</label>${sw('by', sp.by, [['tone', 'Интонация'], ['words', 'Слова']], 'Что проверять')}` : ''}${one ? '' : sel('L', sp.L, lesOpts([['started', 'Начатые уроки']]), 'Откуда брать фразы')}<p class="mut sm">Интонация сравнивается приблизительно: видны подъёмы и падения голоса, а не отдельные звуки. Запись остаётся на устройстве.${SRec ? ' «Слова» отправляют речь в сервис распознавания браузера, нужен интернет.' : ''}</p></details>${scene(1, true)}`;
}, mount(p, el){
  if(!$('#sheet', el)) return;
  const draw = () => {
    stopSound(); if(recStop) recStop(); const it = sp.q[sp.i], n = sp.q.length;
    if(!it){ segs(1, 1); $('#tn').textContent = ''; const done = sp.res.filter(Boolean); $('#sheet').innerHTML = `<div class="cond"><h1 class="ask s" tabindex="-1">${dotted(done.length ? 'Пять фраз' : 'Фразы пропущены')}</h1><p class="fr">${done.length ? `Записано ${done.length} из ${n}. Процент показывает, насколько твоя кривая голоса похожа на кривую диктора.` : 'Ни одной записи в этот раз.'}</p></div><ul class="sres">${sp.q.map((x, i) => `<li>${zh(x.hz)}<span>${esc(x.ru)}</span><b>${sp.res[i] || '—'}</b></li>`).join('')}</ul>`; $('.dn', el).innerHTML = `<a class="alt" href="#/practice">К практике</a><button type="button" class="go" id="ng">Ещё пять${SVG.ar}</button>`; if(done.length){ sfx('win'); markDay('speak'); } return; }
    if(sp.one){ $('#tn').textContent = ''; segs(0, 0); } else prog(sp.i, n);
    $('#sheet').innerHTML = speakView(it); $('.dn', el).innerHTML = sp.one ? '' : '<button type="button" class="alt" id="nb">Пропустить</button>'; pySync(el); saySync(); plrInit(el); preload(sp.q.slice(sp.i, sp.i + 3).map(sayOf));
    if(autoOn()) play(sayOf(it));
  };
  wire(el, (k, v) => { if(k === 'by'){ sp.by = v; $('#rr').innerHTML = ''; mic('idle'); return; } sp.L = v; spNew(); draw(); });
  el.addEventListener('click', e => {
    if(e.target.closest('#nb')){ sp.i++; draw(); } if(e.target.closest('#ng')){ spNew(); draw(); }
    if(e.target.closest('#rb')){ const it = sp.q[sp.i]; if(recStop) return recStop(); sp.by === 'words' && SRec ? recognize(it) : record(it); }
  });
  draw();
}, leave(){ if(recStop) recStop(); if(sp.i >= sp.q.length) sp.q = []; } };
screen('speak', speakScreen); screen('speak/:id', speakScreen);
// итог попытки: good верно, part частично, bad расходится
function spDone(kind, title, body, score){
  sp.res[sp.i] = score; $('#rr').innerHTML = `<div class="note ${kind === 'good' ? '' : kind === 'part' ? 'p' : 'f'}"><b>${title}</b>${body}</div>`; mic('idle', 'Нажми, чтобы повторить'); $('#rb').dataset.t = 'Нажми, чтобы повторить';
  if(!sp.one) $('.dn').innerHTML = `<button type="button" class="go" id="nb">${sp.i + 1 < sp.q.length ? 'Дальше' : 'Итог'}${SVG.ar}</button>`;
  $('#rr').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
}
const sayFail = (t, p) => { mic('idle'); $('#rr').innerHTML = `<div class="note f"><b>${esc(t)}</b>${p ? `<p>${esc(p)}</p>` : ''}</div>`; $('#rr').scrollIntoView({ block: 'nearest' }); };
/* Кольца вокруг микрофона растут от настоящей громкости: берём её из потока микрофона, пока идёт запись. */
function rings(ms){
  if(calm.matches) return () => {}; let ac, raf = 0; const rg = $$('#rb .rg');
  try{ const C = window.AudioContext || window.webkitAudioContext; ac = new C(); if(ac.state === 'suspended') ac.resume(); const an = ac.createAnalyser(), buf = new Float32Array(1024); an.fftSize = 1024; ac.createMediaStreamSource(ms).connect(an); let v = 0;
    const tick = () => { an.getFloatTimeDomainData(buf); let s = 0; for(const x of buf) s += x * x; const r = Math.min(1, Math.sqrt(s / buf.length) * 7); v += (r - v) * 0.35; rg.forEach((x, i) => { x.style.transform = `scale(${(1 + v * (0.18 + i * 0.2)).toFixed(3)})`; }); raf = requestAnimationFrame(tick); }; tick();
  }catch(e){} return () => { cancelAnimationFrame(raf); try{ ac.close(); }catch(e){} };
}
async function record(it){
  stopSound(); const b = $('#rb'); $('#rr').innerHTML = ''; if(!navigator.mediaDevices || !window.MediaRecorder) return sayFail('Этот браузер не умеет записывать звук', 'Открой сайт в Chrome или Safari.');
  let ms; try{ ms = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }catch(e){ return !b.isConnected ? 0 : e && /NotAllowed|Security/.test(e.name) ? sayFail('Нет доступа к микрофону', 'Разреши его в настройках сайта: значок слева от адреса, «Микрофон», «Разрешить».') : sayFail('Микрофон не найден или занят', 'Закрой другие программы с записью звука и нажми ещё раз.'); }
  if(!b.isConnected) return ms.getTracks().forEach(x => x.stop());
  const parts = [], mr = new MediaRecorder(ms), off = rings(ms); let gone = false; mr.ondataavailable = e => { if(e.data.size) parts.push(e.data); };
  const t = setTimeout(() => recStop && recStop(), 5000); recStop = () => { recStop = null; clearTimeout(t); off(); gone = !b.isConnected; try{ mr.stop(); }catch(e){} };
  mr.onstop = async () => {
    ms.getTracks().forEach(x => x.stop()); if(gone || !b.isConnected) return; mic('work');
    try{
      const C = window.AudioContext || window.webkitAudioContext, ac = new C(), dec = x => new Promise((r, j) => ac.decodeAudioData(x, r, j)), blob = new Blob(parts, { type: mr.mimeType }), v = voiceNow();
      const me = await dec(await blob.arrayBuffer()), ref = await dec(await rawClip(v[2] + speedNow(), it.id)); ac.close(); if(!b.isConnected) return; const a = f0Contour(f0Track(me.getChannelData(0), me.sampleRate)), r = f0Contour(f0Track(ref.getChannelData(0), ref.sampleRate));
      if(!a) return sayFail('Голоса почти не слышно', 'Говори ближе к микрофону.'); if(!r) return sayFail('Здесь интонацию не сравнить', 'В записи диктора слишком мало звонких звуков.');
      const s = dtwScore(r, a, 12), all = r.concat(a), lo = Math.min(...all), hi = Math.max(...all), P = c => c.map((y, i) => (i ? 'L' : 'M') + (8 + i * 304 / (c.length - 1)).toFixed(1) + ' ' + (92 - (y - lo) / Math.max(0.5, hi - lo) * 84).toFixed(1)).join(''), u = URL.createObjectURL(blob);
      spDone(s.pct >= 70 ? 'good' : s.pct >= 40 ? 'part' : 'bad', `${s.pct >= 70 ? 'Интонация близка' : s.pct >= 40 ? 'Местами расходится' : 'Интонация другая'}: ${s.pct}%`, `<svg class="pitch" viewBox="0 0 320 100" fill="none" role="img" aria-label="Кривые высоты голоса: диктор и ты"><path class="c1" d="${P(r)}"/><path class="c2" d="${P(a)}"/></svg><p class="lg"><span class="c1">диктор</span><span class="c2">ты</span><button type="button" class="lnk" id="mine">Послушать себя</button></p>`, s.pct + '%');
      $('#mine').onclick = () => { stopSound(); player.onended = player.onerror = null; player.src = u; player.playbackRate = 1; player.play().catch(() => {}); };
    }catch(e){ if(b.isConnected) sayFail(e && e.message === 'noclip' ? 'Для этой фразы нет записи диктора' : 'Не удалось обработать запись', 'Попробуй ещё раз.'); }
  };
  mr.start(); mic('rec');
}
function recognize(it){
  stopSound(); const r = new SRec(), b = $('#rb'); r.lang = 'zh-CN'; r.maxAlternatives = 3; $('#rr').innerHTML = ''; mic('hear'); let got = false;
  recStop = () => { recStop = null; try{ r.stop(); }catch(e){} };
  r.onresult = e => { got = true; recStop = null; const want = [...expectedHz11(it)], best = [...e.results[0]].map(x => onlyHz11(x.transcript)).map(t => [t, lcsMark(want, [...t])]).sort((a, b) => b[1].filter(Boolean).length - a[1].filter(Boolean).length)[0], n = best[1].filter(Boolean).length; if(!b.isConnected) return;
    spDone(n === want.length ? 'good' : n ? 'part' : 'bad', n === want.length ? 'Все слова распознаны' : `Распознано ${count(n, 'знак', 'знака', 'знаков')} из ${want.length}`, `<p class="zh big-zh" lang="zh-CN">${want.map((c, i) => best[1][i] ? c : `<u>${c}</u>`).join('')}</p><p class="sm">Сервис услышал: ${zh(best[0] || '—')}</p>`, n + ' из ' + want.length); };
  r.onerror = e => { got = true; recStop = null; if(b.isConnected) e.error === 'not-allowed' || e.error === 'service-not-allowed' ? sayFail('Нет доступа к микрофону', 'Разреши его в настройках сайта.') : e.error === 'no-speech' ? sayFail('Речи не слышно', 'Попробуй ещё раз, ближе к микрофону.') : sayFail('Распознавание сейчас недоступно', 'Проверь связь или переключись на «Интонацию»: она работает без сети.'); }; r.onend = () => { recStop = null; if(!got && b.isConnected) sayFail('Речи не слышно', 'Попробуй ещё раз.'); }; try{ r.start(); }catch(e){}
}

/* Экзамен А1: 30 устных вопросов по темам, у каждого — ответ целиком и пояснение. На широком экране темы и темп стоят слева и не уезжают. */
const TIPFIX = { 大学生: 'dàxuéshēng', 中学生: 'zhōngxuéshēng', 我的: 'wǒ de', 你的: 'nǐ de' };
const tipPy = t => { const out = []; for(const x of t.split(/(大学生|中学生|我的|你的)/).filter(Boolean)){ if(TIPFIX[x]){ out.push(TIPFIX[x]); continue; } const s = segHz(x); if(!s.every(q => q[1])) return ''; out.push(...s.map(q => q[1])); } return out.join(' '); };
const tipHtml = t => esc(t).replace(/[\u3400-\u9fff][\u3400-\u9fff，。！？、]*/g, m => { const y = tipPy(m.replace(/[，。！？、]/g, '')); return `<span class="zh" lang="zh-CN">${m}</span>${y ? ` <span class="py">${py(y)}</span>` : ''}`; });
// темп: свой, если его двигали; иначе общая скорость из настроек
const exam = { rate: 1 }, examRate = () => { const r = +lsGet('a1-rate'); return r >= 0.75 && r <= 1.15 ? r : { s: 0.75, m: 0.8, n: 1 }[speedNow()]; };
screen('exam', { wide: true, course: true, own: true, title: () => 'Экзамен А1', view(){
  let tp = ''; const tps = [...new Set(D.a1.map(c => c.topic))]; exam.rate = examRate(); return head('Экзамен А1', 'Устная часть: 30 вопросов и полные ответы на них. Прочитай вопрос, ответь вслух, потом сверь.')
    + `<div class="pg rev"><aside class="sd"><nav class="idx" aria-label="Темы вопросов">${tps.map((t, i) => `<a href="#xt${i}">${esc(t)}</a>`).join('')}</nav><label class="lb">Голос</label>${sw('ev', st.voice === 'f' ? 'f' : 'm', [['m', 'Мужской'], ['f', 'Женский']], 'Голос')}
      <label class="lb" for="xr">Темп речи: <output id="xo">${String(exam.rate.toFixed(2)).replace('.', ',')}×</output></label><input type="range" id="xr" min="0.75" max="1.15" step="0.05" value="${exam.rate}"><button type="button" class="alt wide" id="xh" aria-pressed="false">Показать все ответы</button></aside>
      <div class="mn">` + D.a1.map(c => (c.topic !== tp ? `<h2 id="xt${tps.indexOf(c.topic)}">${esc(tp = c.topic)}</h2>` : '') + `<article class="exq" id="x${c.id}"><span class="n num">${c.id}</span><div><div class="q">${zh(c.question)}${exBtn(c.id + 'q', c.question)}</div><p class="py">${py(c.pinyin)}</p><p class="mut">${esc(c.translation)}</p><button type="button" class="lnk xo" aria-expanded="false">Показать ответ</button><div class="xa" hidden><div class="q">${zh(c.answer)}${exBtn(c.id + 'a', c.answer)}</div><p class="py">${py(c.reading)}</p><p>${esc(c.meaning)}</p><p class="mut sm">${tipHtml(c.tip)}</p></div></div></article>`).join('') + '</div></div>';
}, mount(p, el){
  const r = $('#xr', el); r.oninput = () => { exam.rate = +r.value; $('#xo').textContent = exam.rate.toFixed(2).replace('.', ',') + '×'; lsSet('a1-rate', String(exam.rate)); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].rate = exam.rate; }); if(sound.state === 'playing') player.playbackRate = exam.rate; };
  const show = (x, on) => { x.hidden = !on; const b = x.previousElementSibling; b.textContent = on ? 'Скрыть ответ' : 'Показать ответ'; b.setAttribute('aria-expanded', on); };
  $('#xh', el).onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $$('.xa', el).forEach(x => show(x, on)); e.currentTarget.textContent = on ? 'Скрыть все ответы' : 'Показать все ответы'; };
  $('.idx', el).addEventListener('click', e => { const a = e.target.closest('a'); if(a){ e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } });
  el.addEventListener('click', e => { const b = e.target.closest('.xo'); if(b){ const x = b.nextElementSibling; show(x, x.hidden); } });
  wire(el, (k, v) => { stopSound(); st.voice = v; save(); $$('[data-say]', el).forEach(b => { sayReg[b.dataset.say][1].voice = v; }); });
} });
const exBtn = (id, text) => sayBtn({ id: 'x' + id, text }, { exam: true, rate: exam.rate, voice: st.voice === 'f' ? 'f' : 'm', rep: 1 });

/* Прогресс: обзор за период, уроки, награды, рейтинг. Все числа считаются из прогресса и дневника занятий (14-days), без догадок.
   Чего нет в данных, того нет и на экране: вместо числа стоит объяснение. */
const hm = s => { const m = Math.round(s / 60); return m < 60 ? m + ' мин' : Math.floor(m / 60) + ' ч ' + (m % 60 ? m % 60 + ' мин' : ''); };
const isoDay = x => dayKey(x), addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), monday = () => new Date(weekKey() + 'T12:00:00');
// секунды недели, которая началась в понедельник k: архив недель st.wh, для текущей st.wk
const weekSec = k => k === weekKey() ? wkSec() : ((st.wh || {})[k] || (st.wk && st.wk.w === k ? st.wk : { s: 0 })).s;
const PER = [['w', 'За неделю'], ['m', 'За пять недель'], ['a', 'За всё время']], repF = { per: 'w', sem: 0, board: 'w' };
const MON = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
/* Столбики графика: [подпись, секунды или null (день ещё не наступил), полное имя]. */
function bars(per){
  const m0 = monday();
  if(per === 'w') return WD.map((n, i) => { const k = isoDay(addDays(m0, i)); return [n, k > isoDay() ? null : k === isoDay() ? Math.max(actSec(), (dayLog[k] || [0])[0]) : (dayLog[k] || [0])[0], n]; });
  if(per === 'm') return Array.from({ length: 5 }, (_, i) => { const d = addDays(m0, 7 * (i - 4)); return [d.getDate() + '.' + p2(d.getMonth() + 1), weekSec(isoDay(d)), 'неделя с ' + d.getDate() + '.' + p2(d.getMonth() + 1)]; });
  const by = {}, ks = Object.keys(st.wh || {}).filter(k => k !== weekKey()).concat(weekKey()).sort(); ks.forEach(k => { const m = k.slice(0, 7); by[m] = (by[m] || 0) + weekSec(k); });
  return Object.keys(by).slice(-12).map(m => [MON[+m.slice(5) - 1], by[m], MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4)]);
}
/* Точность: верные первые ответы. За неделю и пять недель берём из дневника, за всё время — из истории слов и правил (st.prog). */
function accuracy(per){
  let n = 0, c = 0;
  if(per === 'a') Object.values(st.prog).forEach(p => { n += p.n || 0; c += Math.min(p.n || 0, p.c || 0); });
  else { const from = isoDay(addDays(monday(), per === 'w' ? 0 : -28)); Object.keys(dayLog).forEach(k => { if(k >= from){ n += dayLog[k][1]; c += dayLog[k][2]; } }); }
  return { n, c };
}
// сколько слов стало «в памяти» за период: сравниваем с числом, записанным в конце прошлой недели
function wordsGain(per){ if(per === 'a') return null; const from = isoDay(addDays(monday(), per === 'w' ? 0 : -28)), k = Object.keys(st.wh || {}).filter(x => x < from && st.wh[x].m != null).sort().pop(); return k ? knownCount() - st.wh[k].m : null; }
/* Слова, на которых чаще ошибаешься: были неверные ответы и слово ещё не закрепилось. Сначала те, где ошибок больше. */
const weakIds = () => Object.keys(st.prog).filter(id => /^w\d{3}$/.test(id) && (st.prog[id].n || 0) > (st.prog[id].c || 0) && memState(id) !== 'know').sort((a, b) => { const p = st.prog[a], q = st.prog[b]; return (q.n - q.c) - (p.n - p.c) || p.c / p.n - q.c / q.n; });
const repTabs = t => `<nav class="tabs" aria-label="Прогресс">${[['', 'Обзор'], ['lessons', 'Уроки'], ['awards', 'Награды'], ['rating', 'Рейтинг']].map(([k, n]) => `<a href="#/report${k ? '/' + k : ''}" ${k === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
function chart(per){
  const a = bars(per), top = Math.max(...a.map(x => x[1] || 0)), sum = a.reduce((n, x) => n + (x[1] || 0), 0);
  if(!top) return `<div class="nod"><p><b>${per === 'w' ? 'На этой неделе занятий по дням ещё нет' : 'За этот период занятий не было'}</b></p><p>${per === 'w' && wkSec() ? `Всего за неделю ${hm(wkSec())}: по дням время считается только с сегодняшнего дня.` : 'Столбик появится после первой минуты.'}</p></div>`;
  const best = a.findIndex(x => x[1] === top), m = v => v == null ? '' : v && v < 60 ? '<1' : Math.round(v / 60), lost = per === 'w' ? wkSec() - sum : 0;
  return `<div class="ch0" role="img" aria-label="${a.filter(x => x[1] != null).map(x => x[2] + ': ' + Math.round(x[1] / 60) + ' мин').join(', ')}"><div class="gr0"></div>${a.map((x, i) => `<div class="cb ${i === best ? 'best' : ''}"><span class="v">${m(x[1])}</span><i style="height:${x[1] ? Math.max(2, x[1] / top * 100) : 0}%"></i><span class="l">${x[0]}</span></div>`).join('')}</div>${lost > 90 ? `<p class="sm mut">Ещё ${hm(lost)} за эту неделю без разбивки по дням: дневник появился позже.</p>` : ''}`;
}
// вероятность вспомнить по модели FSRS: средняя по начатым словам сегодня и в следующие 14 дней, если не повторять
const recall = (id, ms) => { const p = st.prog[id]; return p && p.lr && p.s ? fsR(p, ms) : null; };
function memFig(ids){
  const a = ids.filter(id => recall(id, Date.now()) != null); if(a.length < 5) return '';
  const pts = Array.from({ length: 15 }, (_, d) => a.reduce((n, id) => n + recall(id, Date.now() + d * 864e5), 0) / a.length * 100), X = d => 34 + d * 22, Y = v => 10 + (100 - v) * 1.1, n7 = Math.round(pts[7] / 100 * a.length), n0 = Math.round(pts[0] / 100 * a.length);
  return `<section><h2>Если перестать повторять</h2><p>Из ${count(a.length, 'слова', 'слов', 'слов')} сейчас вспомнишь примерно ${n0}, через неделю без повторения ${n7}. Средний шанс через 7 дней ${Math.round(pts[7])}%: ${a.length} × ${(pts[7] / 100).toFixed(2).replace('.', ',')} = ${(a.length * pts[7] / 100).toFixed(1).replace('.', ',')}.</p>
    <svg class="fig" viewBox="0 0 360 150" role="img" aria-label="Доля слов, которые вспомнишь: сегодня ${Math.round(pts[0])} процентов, через 7 дней ${Math.round(pts[7])}, через 14 дней ${Math.round(pts[14])}">${[100, 50, 0].map(v => `<path d="M34 ${Y(v)}H342" stroke="var(--rule)"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<path d="${pts.map((v, d) => (d ? 'L' : 'M') + X(d) + ' ' + Y(v).toFixed(1)).join('')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${[0, 7, 14].map(d => `<circle cx="${X(d)}" cy="${Y(pts[d]).toFixed(1)}" r="5" fill="var(--acc)" stroke="var(--bg)" stroke-width="2"/><text class="b" x="${X(d) + (d ? 0 : 6)}" y="${Y(pts[d]) + (pts[d] > 88 ? 22 : -10)}" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}">${Math.round(pts[d])}%</text><text x="${X(d)}" y="142" text-anchor="${d ? d > 7 ? 'end' : 'middle' : 'start'}">${d ? 'через ' + d + ' дн.' : 'сегодня'}</text>`).join('')}</svg><p class="mut sm">Расчёт по модели FSRS: она оценивает память по твоим прошлым ответам. Это прогноз, а не измерение.</p></section>`;
}
function riskList(ids){
  const risk = ids.map(id => [id, recall(id, Date.now())]).filter(x => x[1] != null && x[1] < 0.9 && wById[x[0]]).sort((x, y) => x[1] - y[1]).slice(0, 6);
  return risk.length < 3 ? '' : `<section><h2>Забудутся первыми</h2><p>Процент показывает шанс вспомнить слово прямо сейчас.</p><div class="list">${risk.map(([id, r]) => { const w = wById[id]; return `<a class="hit" href="#/word/${id}">${zh(w.hz)}<span>${esc(w.ru)}<br><small class="py">${pyW(w)}</small></span><b class="num">${Math.round(r * 100)}%</b></a>`; }).join('')}</div></section>`;
}
const overview = () => {
  const per = repF.per, kn = knownCount(), seen = seenIds(), ac = accuracy(per), sk = streakNow(), g = wordsGain(per), wk = weakIds().filter(id => wById[id]), er = errIds().length;
  return `<div class="n3"><p><b>${kn}</b><span>${plural(kn, 'слово изучено', 'слова изучено', 'слов изучено')}</span><small>${g > 0 ? `+${g} ${per === 'w' ? 'за неделю' : 'за период'}` : seen.length > kn ? `ещё ${seen.length - kn} учишь` : 'всего в курсе ' + deckIds.length}</small></p>
      <p><b>${ac.n ? pct(ac.c, ac.n) + '<small>%</small>' : '—'}</b><span>точность</span><small>${ac.n ? `${ac.c} из ${ac.n} верно` : 'ответов не было'}</small></p>
      <p><b>${sk}<small> ${plural(sk, 'день', 'дня', 'дней')}</small></b><span>серия</span><small>сегодня ${Math.floor(actSec() / 60)} из ${goalMin()} мин</small></p></div>
    <section class="blk g tm"><h2>Время занятий<small>мин</small></h2>${chart(per)}</section>
    <section class="blk er"><h2>Работа над ошибками</h2>${wk.length ? `<ul>${wk.slice(0, 3).map(id => { const w = wById[id]; return `<li><a href="#/word/${id}">${zh(w.hz)}<span>${esc(w.ru)}</span></a></li>`; }).join('')}</ul><p class="sm">Слов с ошибками ${wk.length}${er ? `, заданий по правилам ${er}. <a href="#/task/0/err">Разобрать</a>` : ''}</p><button type="button" class="go wide" id="rwk">Повторить слова${SVG.ar}</button>`
      : `<p>Слов, в которых ты ошибаешься, сейчас нет.${er ? ` Есть ${count(er, 'задание', 'задания', 'заданий')} по правилам с неверным первым ответом.` : ''}</p>${er ? `<a class="go wide" href="#/task/0/err">Разобрать${SVG.ar}</a>` : `<a class="alt wide" href="#/cards">К карточкам</a>`}`}</section>`;
};
const noProgress = () => !Object.keys(st.prog).length && !Object.keys(st.pt || {}).length;
const repEmpty = () => `<div class="rp0"><div><p class="ds">Здесь появятся слова, точность, серия дней и минуты занятий. Пока считать нечего: пройди первый раздел, это около трёх минут.</p><div class="btns"><a class="go" href="#/task/1/intro">Начать урок 1${SVG.ar}</a><a class="alt" href="#/task/0/place">Найти свой урок</a></div></div></div>`;
const tigerPic = () => `<div class="rpic" aria-hidden="true">${art('seal', 'sealb')}${art('tiger', 'tg', true)}</div>`;
screen('report', { wide: true, course: true, title: () => 'Прогресс', view(){
  const none = noProgress(), seen = seenIds();
  return `${repTabs('')}<div class="rpt ${none ? 'none' : ''}"><div class="ph"><h1 tabindex="-1">${dotted('Мой прогресс')}</h1></div>${none ? '' : `<select class="fld per" data-sel="per" aria-label="Период">${PER.map(([v, t]) => `<option value="${v}" ${v === repF.per ? 'selected' : ''}>${t}</option>`).join('')}</select>`}${tigerPic()}<div class="ov" id="ov">${none ? repEmpty() : overview()}</div></div>
    ${none ? '' : `<div class="duo">${memFig(seen)}${riskList(seen)}</div><p class="mut sm nt1">«Изучено» — слово, которое можно не повторять трое суток и дольше: до этого оно должно несколько раз вспомниться в разные дни. Точность: верные первые ответы делим на все ответы и умножаем на 100.</p>`}`;
}, mount(p, el){
  wire(el, (k, v) => { if(k === 'per'){ repF.per = v; $('#ov', el).innerHTML = overview(); } });
  el.addEventListener('click', e => { if(!e.target.closest('#rwk')) return; const pool = poolUpTo(LMAX), m = ['ru', 'hz', 'listen', 'spell'], ws = weakIds().map(id => wById[id]).filter(Boolean).slice(0, 12), t = ws.map((w, i) => wordTask(w, m[i % m.length], pool) || wordTask(w, 'ru', pool)).filter(Boolean); if(t.length) startExtra('drill', 0, t); });
} });
/* Соседние вкладки. Имя вкладки берём только из списка. */
const REP = {
  lessons: { t: 'Уроки', html(){
    const sem = curSem(), ls = LESSONS.filter(l => semOf(l.L) === sem), full = lessonsFull(sem), sc = LESSONS.reduce((a, l) => a + lessonState(l.L).total, 0), dn = doneNodes();
    return `<div class="pg"><div class="mn"><ol class="lrs">${ls.map(l => { const x = lessonState(l.L); return `<li><a href="#/lesson/${l.L}"><span class="n">${p2n(l.L)}</span><span><b>${esc(l.ru)}</b>${bar(pct(x.done, x.total))}</span><span class="num">${x.full ? tick : x.done + '/' + x.total}</span></a></li>`; }).join('')}</ol></div>
      <aside class="sd blk"><p class="nn">${full}<small>/${ls.length}</small></p><p class="ds">${plural(full, 'урок пройден', 'урока пройдено', 'уроков пройдено')} целиком</p>${bar(pct(dn, sc))}<p class="sm">Разделов ${dn} из ${sc}: ${dn} : ${sc} × 100 = ${pct(dn, sc)}%.</p><p class="sm">Топиков наизусть ${topicsDone()} из 5. <a href="#/topics">Открыть топики</a></p><p class="sm">Уроки 16–30 готовятся.</p></aside></div>`; } },
  awards: { t: 'Награды', html(){
    const lv = level(st.xp || 0), g = st.ach || {}, n = Object.keys(g).length;
    return `<div class="pg"><div class="mn"><ul class="aws">${ACHS.map(([k, t]) => `<li class="${g[k] ? 'on2' : ''}"><span class="ws zh" lang="zh-CN" aria-hidden="true">${g[k] ? '好' : ''}</span><b>${esc(t)}</b><small>${g[k] ? new Date(g[k]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : 'ещё нет'}</small></li>`).join('')}</ul></div>
      <aside class="sd blk"><p class="nn">${n}<small>/${ACHS.length}</small></p><p class="ds">${plural(n, 'награда', 'награды', 'наград')}</p><h2>Уровень ${lv.n}. ${esc(lv.name)}</h2>${lv.to ? bar(pct((st.xp || 0) - lv.from, lv.to - lv.from)) : ''}<p class="sm">${count(st.xp || 0, 'очко', 'очка', 'очков')}${lv.to ? `, до следующего уровня ${lv.to} − ${st.xp || 0} = ${lv.to - (st.xp || 0)}` : ''}. Два очка за верный ответ и 10 за раздел.</p></aside></div>`; } },
  rating: { t: 'Рейтинг', html: () => `<div class="nar" id="lb">${boardIntro()}</div>` }
};
screen('report/:t', { wide: true, course: true, title: p => (Object.prototype.hasOwnProperty.call(REP, p.t) ? REP[p.t] : {}).t || 'Прогресс', view(p){
  if(!Object.prototype.hasOwnProperty.call(REP, p.t)){ go('#/report', true); return null; }
  return `${repTabs(p.t)}<div class="ph"><h1 tabindex="-1">${dotted(REP[p.t].t)}</h1></div>${REP[p.t].html()}`;
}, mount(p, el){
  if(!$('#lb', el)) return; wire(el, (k, v) => { if(k === 'board'){ repF.board = v; drawBoard(); } });
  el.addEventListener('click', async e => {
    if(e.target.closest('#jn')){ const n = cleanNick($('#nick').value); if(n.length < 2) return toast('Псевдоним: от 2 до 20 знаков.'); const b = $('#jn'); b.disabled = true; b.textContent = 'Добавляем…'; let ok = false; try{ ok = await joinBoard(n); }catch(x){ st.rate = false; save(); } if(!ok) toast('Рейтинг не ответил. Попробуй ещё раз позже.'); if($('#lb')) ok ? drawBoard() : $('#lb').innerHTML = boardIntro(); }
    if(e.target.closest('#lv')){ if(await ask('Выйти из рейтинга?', '<p>Строка с твоим псевдонимом будет удалена. Прогресс останется.</p>', [['y', 'Выйти из рейтинга', 'go'], ['n', 'Остаться']]) === 'y'){ const g = await leaveBoard(); toast(g ? 'Ты больше не в рейтинге' : 'Строка пока не удалена: нет связи. Выйди ещё раз, когда появится сеть.'); if($('#lb')) $('#lb').innerHTML = boardIntro(); } }
    if(e.target.closest('#rl')) drawBoard();
  });
  if(st.rate) drawBoard();
} });
const boardIntro = () => `<p>По желанию: место среди тех, кто тоже занимается. Все увидят псевдоним, минуты за неделю, серию и число выученных слов. Настоящее имя не пиши.</p><label class="lb" for="nick">Псевдоним</label><input class="fld" id="nick" maxlength="20" autocomplete="off" value="${esc(st.nick || '')}"><div class="btns"><button type="button" class="go" id="jn">Участвовать в рейтинге</button></div>`;
async function drawBoard(){
  const box = $('#lb'); if(!box) return; box.innerHTML = '<p class="mut">Загружаю рейтинг…</p>';
  try{
    await publishMe(); const me = (rUser() || {}).uid, w = repF.board === 'w', a = (await loadBoard()).filter(r => w ? r.s > 0 || r.id === me : true).sort((x, y) => w ? y.s - x.s : y.m - x.m || y.l - x.l), i = a.findIndex(r => r.id === me), show = a.slice(0, 20); if(!$('#lb')) return; if(i >= 20) show.push(a[i]);
    $('#lb').innerHTML = sw('board', repF.board, [['w', 'Неделя'], ['k', 'Знания']], 'Рейтинг') + `<table class="rt" style="margin-top:12px"><thead><tr><th>Место</th><th>Псевдоним</th><th>${w ? 'Время' : 'Слов, уроков'}</th></tr></thead><tbody>${show.map(r => `<tr class="${r.id === me ? 'me' : ''}"><td>${a.indexOf(r) + 1}</td><td>${esc(r.n)}${r.id === me ? ' (ты)' : ''}</td><td>${w ? hm(r.s) : r.m + ', ' + r.l}</td></tr>`).join('')}</tbody></table>${a.length ? '' : '<p>На этой неделе ещё никто не занимался.</p>'}<p style="margin-top:10px"><button type="button" class="lnk" id="lv">Выйти из рейтинга</button></p>`;
  }catch(e){ if($('#lb')) $('#lb').innerHTML = '<div class="fail"><b>Рейтинг не загрузился.</b><p>Нужен интернет. Твой прогресс сохранён.</p></div><button type="button" class="alt" id="rl">Повторить</button>'; }
}

/* Для автора: какие задания чаще всего решают неверно (без имён). Адрес …#taskstats. */
screen('taskstats', { wide: true, course: true, title: () => 'Статистика заданий', view: () => head('Статистика заданий', 'Задания, на которые ответили не меньше пяти раз, от самых трудных. Меньше 30% верных — стоит проверить ответ в базе.') + '<div id="ts"><p class="mut">Загружаю…</p></div>', async mount(){
  try{
    if(!rUser()) await guestCreate(); const rows = []; let tk = '';
    do{ const j = await fsReq('GET', '/taskstats?pageSize=300' + (tk ? '&pageToken=' + encodeURIComponent(tk) : '')); tk = j.nextPageToken || ''; (j.documents || []).forEach(d => { const f = d.fields || {}; rows.push({ id: d.name.split('/').pop(), a: +(f.a && f.a.integerValue) || 0, c: +(f.c && f.c.integerValue) || 0 }); }); }while(tk);
    const u = rows.filter(x => x.a >= 5).sort((x, y) => x.c / x.a - y.c / y.a); if($('#ts')) $('#ts').innerHTML = `<p>В базе ${rows.length}, показано ${u.length}.</p><table class="rt"><thead><tr><th>Задание</th><th>Ответов</th><th>Верно</th></tr></thead><tbody>${u.map(x => `<tr><td>${esc(x.id)}</td><td>${x.a}</td><td>${x.c} (${pct(x.c, x.a)}%)</td></tr>`).join('')}</tbody></table>`;
  }catch(e){ if($('#ts')) $('#ts').innerHTML = '<div class="fail"><b>Не удалось прочитать статистику.</b><p>Проверь связь и открой страницу ещё раз.</p></div>'; }
} });

/* Настройки и аккаунт, четыре вкладки. Всё применяется сразу, кнопки «Сохранить» нет. */
const CLOUD_T = { off: '', loading: 'Открываю вход…', sync: 'Сверяю прогресс с облаком…', ok: 'Прогресс сохранён в облаке.', offline: 'Нет связи: прогресс на устройстве, отправлю позже.', error: 'Облако не ответило. Прогресс на устройстве, попробую ещё раз.' };
const accHtml = () => { const u = cloud.user, nm = String(st.nick || u && u.displayName || '').trim(), lv = level(st.xp || 0);
  return u ? `<div class="acc"><i class="av">${nm ? esc([...nm][0].toUpperCase()) : SVG.me}</i><div><h2>${esc(u.displayName || 'Вход выполнен')}</h2><p class="ds">${CLOUD_T[cloud.state] || ''}</p></div></div><button type="button" class="alt" id="out">Выйти</button>`
    : `<div class="acc"><i class="av">${nm ? esc([...nm][0].toUpperCase()) : SVG.me}</i><div><h2>Ты занимаешься без входа</h2><p class="ds">Прогресс хранится только в этом браузере</p></div></div><p>Войди через Google, чтобы прогресс был на всех устройствах и не пропал вместе с браузером.</p><button type="button" class="go" id="in" ${cloud.state === 'loading' ? 'disabled' : ''}>${cloud.state === 'loading' ? 'Открываю вход…' : 'Войти через Google'}</button>`; };
const voiceList = g => VOICES.filter(v => v[0] === g).map(v => [v[1], v[3]]);
const undoGet = () => { const u = lsJson('hz5undo', null); return u && Date.now() - u.t < 600000 && (u.u || '') === ((cloud.user || {}).uid || '') ? u : null; };
const undoHtml = () => undoGet() ? '<div class="note f"><b>Прогресс сброшен</b><p>Десять минут его можно вернуть.</p><button type="button" class="alt" id="und">Вернуть прогресс</button></div>' : '';
const KEEP = ['prog', 'pt', 'pp', 'xp', 'sk', 'wr', 'wl', 'tp', 'tl'];
const codeOf = () => btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({ v: 2 }, ...KEEP.map(k => ({ [k]: st[k] === undefined ? (k === 'xp' ? 0 : k === 'sk' ? null : {}) : st[k] })))))));
const SET = {
  '': ['Аккаунт', () => { const lv = level(st.xp || 0), sk = streakNow(); return `<section class="blk" id="acc">${accHtml()}</section>
    <section><h2>Коротко о тебе</h2><div class="list"><a class="row" href="#/report/awards"><span>Уровень ${lv.n}. ${esc(lv.name)}</span><span class="m">${count(st.xp || 0, 'очко', 'очка', 'очков')}</span></a><a class="row" href="#/report"><span>Серия</span><span class="m">${days(sk)}</span></a><a class="row" href="#/report/lessons"><span>Уроки</span><span class="m">${lessonsFull(curSem())} из ${lessonsOf(curSem()).length}</span></a></div>
    <h2>О сайте</h2><p>Задания составлены по учебнику «Время учить китайский!» для 5 класса (А. А. Сизова и др.) и сборнику вуза. Читают синтезированные голоса. Порядок черт: данные Make Me a Hanzi. Повторение: алгоритм FSRS. Гравюры сгенерированы для сайта.</p><p class="mut sm">Сборка ${FILES.page}, ${FILES.ver}</p></section>`; }],
  sound: ['Звук', () => { const g = st.voice === 'f' ? 'f' : 'm', v = voiceNow(), hlo = +lsGet('hz5hlo') || 0; return `<section><h2>Диктор</h2><label class="lb">Голос</label>${sw('voice', g, [['m', 'Мужской'], ['f', 'Женский']], 'Голос')}<label class="lb">Имя</label><div id="vl">${sw('vc', v[1], voiceList(g), 'Диктор')}</div>
    <label class="lb">Скорость</label>${sw('speed', speedNow(), SPEEDS, 'Скорость')}<label class="lb">Громкость</label>${sw('vol', soundPrefs.vol, [[25, '25%'], [50, '50%'], [75, '75%'], [100, '100%']], 'Громкость')}<label class="lb">Сколько раз читать</label>${sw('rep', soundPrefs.rep, [[1, 'Один'], [2, 'Два'], [3, 'Три']], 'Повторы')}
    <div class="btns"><button type="button" class="alt" id="smp">Послушать пример</button></div><p id="smr" class="mut sm" role="status"></p></section>
    <section><h2>Поведение</h2>${tgl('auto', autoOn(), 'Читать автоматически', 'слово при показе, фразу после ответа')}${tgl('sfx', st.sfx !== false, 'Звуки ответа', 'короткий сигнал «верно» и «неверно»')}
    <div class="row"><span>Звук без интернета<small id="pkt">Проверяю…</small></span><button type="button" class="alt" id="pk" disabled>Скачать</button></div>
    <label class="lb">Подсветка слов при чтении</label>${sw('hlo', hlo, [[-150, 'Раньше'], [0, 'Вовремя'], [150, 'Позже'], [300, 'Ещё позже']], 'Подсветка')}<p class="mut sm">Если наушники запаздывают, выбери «Позже».</p></section>`; }],
  study: ['Занятия', () => `<section><h2>Экран</h2><label class="lb">Тема</label>${sw('theme', st.theme || 'auto', [['auto', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']], 'Тема')}${tgl('pm', !noPy(), 'Пиньинь', 'в диалогах, фразах и вариантах ответа')}</section>
    <section><h2>Программа</h2><label class="lb">Норма на день</label>${sw('gm', goalMin(), [[3, '3 мин'], [5, '5 мин'], [6, '6 мин'], [10, '10 мин'], [15, '15 мин']], 'Норма на день')}
    <label class="lb">Задания на тоны</label>${sw('nt', toneOff(), [[0, 'Как в учебнике'], [1, 'Без раздела «Тоны»'], [2, 'Без тонов и фонетики']], 'Задания на тоны')}
    <label class="lb">Семестр</label>${sw('sem', semState.cur, SEMS.map(s => [s.id, s.t, lessonsOf(s.id).length ? '' : 'готовится']), 'Семестр')}<p class="mut sm">Выбор семестра хранится на этом устройстве. Прогресс уроков общий для всех устройств.</p><div class="btns"><a class="alt" href="#/task/0/place">Найти свой урок заново</a></div></section>`],
  data: ['Данные', () => `<section><div id="und0">${undoHtml()}</div><h2>Копия прогресса</h2><p>Код на случай, если браузер очистит память.</p><label class="lb" for="code">Код</label><textarea class="fld" id="code" rows="4" spellcheck="false" autocomplete="off"></textarea><div class="btns"><button type="button" class="alt" id="cx">Показать мой код</button><button type="button" class="alt" id="ci">Загрузить из поля</button></div></section>
    <section><h2>Сбои и сброс</h2>${tgl('er', !!st.er, 'Сообщать автору о сбоях', 'текст ошибки браузера без твоих ответов; только после входа')}<div class="row"><span>Журнал ошибок<small>скопировать и переслать автору</small></span><button type="button" class="alt" id="ej">Скопировать</button></div>
    <div class="row"><span>Весь прогресс<small>десять минут сброс можно отменить</small></span><button type="button" class="alt bad" id="rs">Сбросить</button></div></section>`]
};
const settingsScreen = { wide: true, course: true, own: true, title: () => 'Настройки', view(p){
  const k = p.t || ''; if(!Object.prototype.hasOwnProperty.call(SET, k)){ go('#/settings', true); return null; }   // вкладку берём только из списка
  return `<nav class="tabs" aria-label="Настройки">${Object.keys(SET).map(x => `<a href="#/settings${x ? '/' + x : ''}" ${x === k ? 'aria-current="page"' : ''}>${SET[x][0]}</a>`).join('')}</nav><div class="ph"><h1 tabindex="-1">${dotted(SET[k][0])}</h1></div><div class="duo set">${SET[k][1]()}</div>`;
}, mount(p, el){
  const pack = async () => { const v = voiceNow(), t = $('#pkt'), b = $('#pk'); if(!t) return; const s = await packSaved(v); if(!t.isConnected || b.dataset.busy) return; t.textContent = s ? `голос «${v[3]}» скачан, работает без сети` : `голос «${v[3]}», ${v[5]} МБ, лучше по Wi-Fi`; b.textContent = s ? 'Удалить' : 'Скачать'; b.dataset.s = s ? '1' : ''; b.disabled = !window.caches; };
  if($('#pk', el)) pack();
  const sample = () => { const it = sayOf(SENTS.find(s => !s.dup)); $('#smr').textContent = 'Загружаю…'; play(it, { tag: it.id }).then(ok => { const r = $('#smr'); if(r) r.textContent = ok ? (sound.sys ? 'Запись не загрузилась, прочитал голос телефона.' : '') : sound.state === 'error' ? 'Звук не загрузился. Проверь связь.' : ''; }); };
  wire(el, (k, v) => {
    if(k === 'voice'){ st.voice = v; $('#vl').innerHTML = sw('vc', voiceNow()[1], voiceList(v), 'Диктор'); pack(); sample(); } else if(k === 'vc'){ st[st.voice === 'f' ? 'vf' : 'vm'] = v; pack(); sample(); }
    else if(k === 'speed'){ st.speed = v; sample(); } else if(k === 'vol' || k === 'rep'){ soundPrefs[k] = +v; saveSound(); return sample(); } else if(k === 'auto') st.auto = v; else if(k === 'sfx'){ st.sfx = v; if(v) sfx('ok'); }
    else if(k === 'hlo') return lsSet('hz5hlo', v); else if(k === 'pm') return setPinyin(v); else if(k === 'theme'){ st.theme = v; applyTheme(); } else if(k === 'gm'){ if(+v === 6) delete st.gm; else st.gm = +v; } else if(k === 'nt') st.nt = +v; else if(k === 'sem') return setSem(+v); else if(k === 'er') st.er = v;
    save();
  });
  const redraw = () => { if(!$('#acc')) return cloudSubs.delete(redraw); $('#acc').innerHTML = accHtml(); }; cloudSubs.add(redraw);
  el.addEventListener('click', async e => {
    const id = (e.target.closest('button') || {}).id; if(!id) return;
    if(id === 'in') signIn(); if(id === 'smp') sample();
    if(id === 'out' && await ask('Выйти из аккаунта?', '<p>Прогресс останется на этом устройстве и в облаке.</p>', [['y', 'Выйти', 'go'], ['n', 'Остаться']]) === 'y') signOutNow();
    if(id === 'pk'){ const b = $('#pk'), v = voiceNow(); if(b.dataset.s){ await dropPacks(v); return pack(); } b.dataset.busy = '1'; b.disabled = true; try{ await savePacks(v, x => { const t = $('#pkt'); if(t) t.textContent = `Скачиваю: ${Math.round(x * v[5])} из ${v[5]} МБ`; }); }catch(x){ toast('Скачать не получилось. Проверь связь и место в памяти, потом нажми ещё раз.'); } delete b.dataset.busy; pack(); }
    if(id === 'cx'){ const t = $('#code'); t.value = codeOf(); t.select(); try{ await navigator.clipboard.writeText(t.value); toast('Код скопирован'); }catch(x){ toast('Выдели и скопируй код из поля'); } }
    if(id === 'ci'){ let c = null; try{ const raw = $('#code').value.trim(); if(raw.length < 600000 && /^[A-Za-z0-9+/=]+$/.test(raw)){ const o = JSON.parse(decodeURIComponent(escape(atob(raw)))); c = cleanState(o && o.v === 2 ? o : { prog: o }); } }catch(x){} if(!c || !c.prog || !Object.keys(c.prog).length) return toast('Код не распознан. Вставь его в поле целиком.');
      if(await ask('Загрузить прогресс из кода?', `<p>В коде ${count(Object.keys(c.prog).length, 'карточка', 'карточки', 'карточек')}. Они заменят то, что есть сейчас.</p>`, [['y', 'Загрузить', 'go'], ['n', 'Отмена']]) === 'y'){ KEEP.forEach(k => { if(c[k] !== undefined) st[k] = c[k]; }); save(); toast('Прогресс загружен'); } }
    if(id === 'ej'){ const t = JSON.stringify(lsJson('hz5err', [])); try{ await navigator.clipboard.writeText(FILES.page + ' ' + FILES.ver + ' ' + navigator.userAgent + '\n' + t); toast(t === '[]' ? 'Журнал пуст, скопированы только сведения о браузере' : 'Журнал скопирован'); }catch(x){ $('#code').value = t; toast('Журнал в поле «Код»: скопируй его вручную'); } }
    if(id === 'rs' && await ask('Сбросить весь прогресс?', `<p>Пропадут слова, разделы, серия и очки на всех устройствах этого аккаунта. Настройки останутся. Десять минут сброс можно отменить.</p>`, [['n', 'Оставить', 'go'], ['y', 'Сбросить']]) === 'y'){
      lsSet('hz5undo', JSON.stringify({ u: (cloud.user || {}).uid || '', t: Date.now(), d: Object.assign({}, ...KEEP.concat('err', 'sl').map(k => ({ [k]: st[k] }))) }));
      st.prog = {}; st.pt = {}; st.pp = {}; st.xp = 0; st.sk = null; st.wr = {}; st.wl = {}; st.tp = {}; st.tl = {}; delete st.err; delete st.errx; delete st.sl; st.reset = Date.now(); lsDel('hz5rs'); lsDel(RS_KEY); save(); $('#und0').innerHTML = undoHtml(); $('#und0').scrollIntoView({ block: 'center' });
    }
    if(id === 'und'){ const u = undoGet(); if(!u) return; const d = u.d || {}; Object.keys(d.prog || {}).forEach(k => { const c = st.prog[k]; if(!c || (d.prog[k].lr || 0) > (c.lr || 0)) st.prog[k] = d.prog[k]; }); ['pt', 'pp', 'wr', 'wl', 'tp', 'tl'].forEach(k => { st[k] = Object.assign({}, d[k] || {}, st[k] || {}); }); st.xp = (st.xp || 0) + (d.xp || 0); { const x = cleanErr(d.err); if(Object.keys(x).length) st.err = trimErr(Object.assign(x, st.err || {})); } if(d.sl > 1) st.sl = d.sl; if(d.sk && (!st.sk || (st.sk.n || 0) <= (d.sk.n || 0))) st.sk = d.sk; st.reset = Date.now(); lsDel('hz5undo'); save(); $('#und0').innerHTML = ''; toast('Прогресс возвращён'); }
  });
} };
screen('settings', settingsScreen); screen('settings/:t', settingsScreen);

/* Запуск: первый экран, затем в свободное время — содержание курса, облако, офлайн-копия. */
// Гравюра главной уже скачалась: даём браузеру показать её и только потом занимаем процессор первым экраном. О показе сообщает
// сам браузер (largest-contentful-paint); где он этого не умеет, хватает двух кадров. Больше 0,25 с не ждём никогда.
if(prePic && $('.dragon', prePic).complete && !document.hidden){
  const pic = $('.dragon', prePic); let po = null; const first = () => { if(!first.on){ first.on = true; if(po) po.disconnect(); if(!place.def) render(); } };
  if(window.PerformanceObserver && (PerformanceObserver.supportedEntryTypes || []).includes('largest-contentful-paint')){ po = new PerformanceObserver(l => { if(l.getEntries().some(x => x.element === pic)) first(); }); po.observe({ type: 'largest-contentful-paint', buffered: true }); }
  else requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(first)));
  setTimeout(first, 250);
}
else render();
notes.splice(0).forEach((t, i) => setTimeout(() => toast(t), 600 + i * 4500));
if(st.ach) later(awards); else awards();
addEventListener('load', () => setTimeout(() => later(() => needCourse().catch(() => {})), 300));
addEventListener('offline', () => toast('Нет интернета. Занятия работают, прогресс сохраняется на устройстве.'));
// Service worker — только у боевой страницы siteNNNN: в папке может быть один воркер, тестовая next.html вытеснила бы его
// Новый worker установлен, но не включился: напоминаем ему, пока не включится (без этого он ждал дольше 15 с; см. sw.js)
const swNudge = reg => { if(!reg) return; let n = 0; const t = setInterval(() => { if(reg.waiting) reg.waiting.postMessage('activate'); if(++n > 60 || (reg.active && !reg.waiting && !reg.installing)) clearInterval(t); }, 250); };
(async () => {
  const me = +(/^site(\d+)$/.exec(FILES.page) || [])[1]; if(!me || !navigator.serviceWorker || !(location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  try{
    const scope = new URL('./', location.href).pathname, reg = await navigator.serviceWorker.getRegistration(scope), act = reg && (reg.active || reg.waiting || reg.installing), was = act && /sw-site(\d+)\.js/.exec(act.scriptURL);
    if(!(was && +was[1] > me)) swNudge(await navigator.serviceWorker.register('sw-' + FILES.page + '.js', { scope }));   // старая страница из закладок не откатывает более новый воркер
    const t = await (await fetch('index.html', { cache: 'no-store' })).text(), m = /url=(site(\d+)\.html)/.exec(t);
    if(m && +m[2] > me && !S && await ask('Вышла новая версия сайта', '<p>Прогресс перейдёт сам.</p>', [['y', 'Открыть новую', 'go'], ['n', 'Позже']]) === 'y') location.href = m[1] + location.hash;
  }catch(e){}
})();
// автотесты задают window.__KT до загрузки и получают доступ к внутренним функциям; на сайте этой переменной нет
if(typeof window.__KT === 'function') window.__KT({ st, get S(){ return S; }, get D(){ return D; }, needCourse, save, flushSave, cleanState, mergeState, fsReview, grade, memState, buildTasks, reviewTasks, placeStart, checkPy, checkSyl, checkHzIn, wmCompare, dtwScore, lcsMark, lessonState, nodesOf, LESSONS, get WORD_DECK(){ return WORD_DECK; }, sound, play, player, FILES, needIndex, clipId, sayOf, byId, dueAll, knownCount, streakNow, semState, setSem, mp3Gain, extra: () => extraFields, TITLE_PY, LMETA, segHz, normHz, isFav, favMerge, dayMerge, get dayLog(){ return dayLog; }, weakIds, accuracy, partWords });

})();
