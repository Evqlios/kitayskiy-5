// Снимки ключевых экранов и состояний для сравнения «до/после» редизайна.
// Запуск: node shot_redesign.js <абс.путь к html> <папка вывода> [префикс]
// Размеры: 320×570, 360×800 и 390×844, обе темы. Сеть закрыта (offline-browser.cjs подключается через NODE_OPTIONS или здесь).
// Заодно для каждого снимка: горизонтальная прокрутка, элементы управления меньше 44 px, ошибки страницы.
require('./offline-browser.cjs');
const { chromium } = require('playwright');
const fs = require('fs');
const FILE = process.argv[2], OUT = process.argv[3] || '/tmp/shots', PRE = process.argv[4] || 's';
fs.mkdirSync(OUT, { recursive: true });
const clean = () => { document.getElementById('welcome')?.remove(); document.querySelectorAll('.toast').forEach(t => t.style.display = 'none'); };
// Каждый экран — функция в странице. Возвращает true, если состояние удалось открыть.
const SCREENS = {
  welcome: null,                                   // первый заход: экран входа как есть
  path: () => { stopAll(); SS = null; st.tab = 'path'; st.ls = 'hub'; save(); route(); return true; },
  task: () => { stopAll(); SS = null; st.tab = 'path'; save(); route(); startSession(1, NODES.find(n => n[0] !== 'intro')[0], true);
    for (let i = 0; i < 30 && SS && SS.q[0] && SS.q[0].k !== 'mc'; i++) { const n = document.getElementById('snx'); if (n) n.click(); else break; }
    return !!(SS && SS.q[0] && SS.q[0].k === 'mc'); },
  answered: () => { if (!SS || !SS.q[0] || SS.q[0].k !== 'mc') return false; const t = SS.q[0]; const i = t.opts.findIndex(o => !o.ok); const o = document.querySelectorAll('#view .opt')[i]; if (!o) return false; o.click(); return true; },
  result: () => { if (!SS) return false; let g = 0; while (SS && g++ < 200) { const t = SS.q[0]; if (!t) break;
      if (document.querySelector('#stask .fb')) { const n = [...document.querySelectorAll('#view button')].find(b => /Дальше|Итог|Далее/.test(b.textContent)); if (n) { n.click(); continue; } break; }
      if (t.k === 'show') { document.getElementById('snx')?.click(); continue; }
      if (t.k === 'mc') { const i = t.opts.findIndex(o => o.ok); document.querySelectorAll('#view .opt')[i]?.click(); continue; }
      grade(t, true, 3); break; }
    return !SS; },
  hub: () => { stopAll(); SS = null; st.tab = 'study'; st.ls = 'hub'; save(); route(); return true; },
  dict: () => { stopAll(); st.tab = 'study'; st.ls = 'dict'; save(); route(); return true; },
  theory: () => { stopAll(); st.tab = 'study'; st.ls = 'theory'; TH13ST.open = null; save(); route(); return true; },
  write: () => { stopAll(); st.tab = 'study'; st.ls = 'write'; save(); route(); return true; },
  stats: () => { stopAll(); st.tab = 'stats'; save(); route(); return true; },
  a1: () => { stopAll(); st.tab = 'study'; st.ls = 'hub'; save(); route(); location.hash = '#oral-a1'; return true; },
};
(async () => {
  const b = await chromium.launch(); const rep = {};
  for (const scheme of ['light', 'dark']) for (const [vw, vh] of [[320, 570], [360, 800], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, colorScheme: scheme, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(900);
    for (const [name, fn] of Object.entries(SCREENS)) {
      let ok = true;
      if (fn) { await p.evaluate(clean); ok = await p.evaluate(fn).catch(e => 'ERR ' + e.message); await p.waitForTimeout(name === 'a1' ? 700 : 450); await p.evaluate(clean); }
      if (name !== 'answered') await p.evaluate(() => window.scrollTo(0, 0));   // после ответа страница сама прокручивает разбор (097) — оставляем как у ученика
      const f = `${OUT}/${PRE}_${name}_${scheme}_${vw}.png`; await p.screenshot({ path: f });
      rep[`${name} ${scheme} ${vw}`] = { ok, ...(await p.evaluate(() => ({
        hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        viewport: [innerWidth, document.documentElement.clientWidth],
        small: [...document.querySelectorAll('button,a,select,input,[role=button]')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[aria-hidden=true]') && (r.height < 44 || r.width < 44) && !(e.matches('input[type=radio],input[type=checkbox]') && e.closest('label')); })
          .map(e => (e.id || (typeof e.className === 'string' && e.className.split(' ')[0]) || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 8),
      }))) };
    }
    rep[`errors ${scheme} ${vw}`] = errs;
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/${PRE}_report.json`, JSON.stringify(rep, null, 1));
  console.log(JSON.stringify(rep));
  await b.close();
})();
