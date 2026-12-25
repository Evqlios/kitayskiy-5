/* Разделы и переходы новой страницы: до любого раздела не больше двух нажатий; активный раздел отмечен; внутри занятия навигации нет;
   чтение названий уроков; избранное переживает перезагрузку, старую страницу и слияние с облаком; неизвестные адреса не ломают страницу. */
const { chromium } = require('playwright'), L = require('./app_lib.js');
const GOALS = ['course', 'dict', 'dict/chars', 'theory', 'practice', 'practice/kinds', 'task/0/rev', 'task/0/err', 'cards', 'write', 'speak', 'topics', 'roles', 'situations', 'exam', 'report', 'settings', 'practice/kinds/listen', 'practice/kinds/dict', 'practice/kinds/sent', 'report/lessons', 'report/awards', 'report/rating', 'settings/sound', 'settings/study', 'settings/data'].map(x => '#/' + x);
const WRONG = ['#/lesson/99', '#/lesson/constructor', '#/lesson/1e1', '#/lesson/__proto__/words', '#/lesson/3/constructor', '#/lesson/3/__proto__', '#/dict/x', '#/word/<img src=x onerror=alert(1)>', '#/theory/zzz', '#/nope', '#/report/constructor', '#/report/__proto__', '#/settings/__proto__', '#/settings/toString', '#/practice/kinds/constructor', '#/speak/zzz', '#/speak/<img src=x onerror=alert(1)>'];
(async () => {
  const bad = [], srv = await L.serve(L.ROOT), b = await chromium.launch(), url = srv.url + 'next.html';
  const walk = async w => {
    const c = await b.newContext({ viewport: { width: w, height: 844 } }), p = await L.open(c, url, { hz5v1: { prog: { w001: { b: 1, d: Date.now() - 1e6, n: 2, c: 1, s: 1, df: 5, st: 2, sp: 0, lr: Date.now() - 2e8 } }, _ts: 1 } });   // одно слово к сроку: у «Повторения» появляется занятие
    const links = () => p.evaluate(() => [...document.querySelectorAll('a[href^="#/"]')].filter(a => a.getBoundingClientRect().width && getComputedStyle(a).visibility !== 'hidden').map(a => a.getAttribute('href')));
    const one = await links(), two = new Set(one), nav = await p.evaluate(() => [...document.querySelectorAll('#nav a')].map(a => a.textContent.trim()).join());
    if(nav !== 'Главная,Курс,Словарь,Практика,Прогресс') bad.push(w + ': разделы ' + nav);
    // второе нажатие: всё, что видно в пяти разделах и по аватару
    for(const [h, s] of [['#/course', 'Курс'], ['#/dict', 'Словарь'], ['#/practice', 'Практика'], ['#/report', 'Прогресс'], ['#/settings', '']]){
      if(!one.includes(h)) bad.push(`${w}: с главной нет ссылки ${h}`);
      await p.click(h === '#/settings' ? '#ava' : `#nav a[href="${h}"]`); await p.waitForFunction(x => location.hash === x, h); await p.waitForTimeout(250);
      const cur = await p.evaluate(() => [...document.querySelectorAll('#nav [aria-current]')].map(a => a.textContent.trim()).join());
      if(cur !== s) bad.push(`${w} ${h}: отмечен «${cur}», ждали «${s}»`);
      for(const x of await links()) two.add(x);
    }
    for(const g of GOALS) if(!two.has(g)) bad.push(`${w}: ${g} дальше двух нажатий`);
    // занятие: разделов нет, выход есть
    await p.evaluate(() => { location.hash = '#/task/1/intro'; }); await p.waitForTimeout(600);
    const t = await p.evaluate(() => ({ nav: document.querySelector('#nav').getBoundingClientRect().height, quit: !!document.querySelector('#quit') }));
    if(t.nav || !t.quit) bad.push(w + ': навигация в занятии ' + JSON.stringify(t));
    // адреса только из списка
    for(const h of WRONG){
      await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(200);
      const o = await p.evaluate(() => ({ h1: document.querySelectorAll('#main h1').length, img: document.querySelectorAll('img[src="x"]').length }));
      if(o.h1 !== 1 || o.img) bad.push(`${w} ${h}: ${JSON.stringify(o)}`);
    }
    for(const x of p.errs) bad.push(w + ': ' + x);
    await c.close();
  };
  const data = async () => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await L.open(c, url);
    // чтение названий сверяем с чтениями знаков из курса
    await p.evaluate(() => KT.needCourse());
    const py = await p.evaluate(() => Object.keys(KT.TITLE_PY).map(n => {
      const flat = s => s.toLowerCase().replace(/[^\p{L}]/gu, '');
      return { n, a: flat(KT.TITLE_PY[n]), b: flat(KT.segHz(KT.normHz(KT.LMETA[n].zh)).map(x => x[1]).join('')) };
    }));
    if(py.length !== 15) bad.push('чтений названий ' + py.length);
    for(const x of py) if(x.a !== x.b) bad.push(`чтение урока ${x.n}: ${x.a}, в словаре ${x.b || 'нет'}`);
    // избранное
    await p.evaluate(() => { location.hash = '#/word/w003'; }); await p.waitForSelector('.fav'); await p.click('.fav');
    const f1 = await p.evaluate(() => [KT.isFav('w003'), JSON.parse(localStorage.hz5fav || '{}').w003 > 0]);
    if(!f1.every(Boolean)) bad.push('избранное не сохранилось ' + f1);
    await p.goto(srv.url + 'site1004.html'); await p.waitForTimeout(1500); await p.goto(url + '#/word/w003'); await p.waitForFunction(() => window.KT);
    if(!await p.waitForSelector('.fav[aria-pressed="true"]', { timeout: 5000 }).catch(() => null)) bad.push('старая страница стёрла избранное');
    const m = await p.evaluate(() => { const t = Date.now(); KT.favMerge({ w003: -(t + 1e6), c005: t, 'x<img>': 5, w9: 1 }); return [KT.isFav('w003'), KT.isFav('c005'), Object.keys(JSON.parse(localStorage.hz5fav)).sort().join()]; });
    if(m[0] || !m[1] || m[2] !== 'c005,w003') bad.push('слияние избранного ' + m);
    await c.close();
  };
  await Promise.all([walk(390), walk(1440), data()]);
  await b.close(); srv.close(); L.done('app_nav', bad, `${GOALS.length} целей за два нажатия`);
})();
