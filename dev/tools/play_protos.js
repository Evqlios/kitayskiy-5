// Проход упражнений в прототипах настоящими касаниями: node dev/tools/play_protos.js <папка для снимков> [v1,v2…] [ширина]
// В каждом варианте ровно одно задание сначала решается неверно, потом верно. Проверяется: ошибка вернулась в конце, итог открылся, счёт «N-1 из N».
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../prototypes'), OUT = process.argv[2] || '/tmp/protos', VS = (process.argv[3] || 'v1,v2,v3,v4,v5').split(','), W = +process.argv[4] || 390;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };
fs.mkdirSync(OUT, { recursive: true });
const tap = async (p, s) => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 4000 }); };
const zh = s => s.replace(/[？。]/g, '');
// ход: bad=true — ответить неверно. Возвращает название задания
const PLAY = {
  async v1(p, bad) {
    const h = await p.locator('#ask').innerText();
    if (await p.locator('#line').count()) { for (const w of (bad ? ['打'] : ['米沙', '打', '羽毛球', '也', '打', '篮球'])) await tap(p, `.bank .tile:not(.used)[data-w="${w}"]`); await tap(p, '#foot .btn'); return 'сборка'; }
    if (await p.locator('.opt.t').count()) { const t = h.includes('谁') ? 1 : 2; await tap(p, `.opt[data-i="${bad ? 3 : t}"]`); await tap(p, '#foot .btn'); return 'тон'; }
    await tap(p, `.opt[data-i="${bad ? 1 : 0}"]`); await tap(p, '#foot .btn'); return 'выбор';
  },
  async v2(p, bad) {
    if (await p.locator('.slot').count()) { await tap(p, `.slot[data-s="${bad ? 0 : 1}"]`); await tap(p, '#ok'); return 'вставка'; }
    if (await p.locator('#tw').count()) { await p.fill('#tw', bad ? 'she' : 'shéi'); await tap(p, '#ok'); return 'пиньинь'; }
    await tap(p, `.ch [data-i="${bad ? 1 : 0}"]`); await tap(p, '#ok'); return 'выбор';
  },
  async v3(p, bad) {
    if (await p.locator('.mt').count()) { const ids = ['w057', 'w056', 'w052', 'w053', 'w054']; for (let i = 0; i < 5; i++) { await tap(p, `[data-l="${ids[i]}"]`); await tap(p, `[data-r="${bad && i < 2 ? ids[1 - i] : ids[i]}"]`); } await tap(p, '#ft .act'); return 'пары'; }
    if (await p.locator('#pad').count()) { const rise = (await p.locator('.two').innerText()).includes('谁'), b = await p.locator('#pad').boundingBox();
      const Y = bad ? [.12, .5, .9] : rise ? [.65, .4, .12] : [.5, .9, .35]; await p.mouse.move(b.x + b.width * .15, b.y + b.height * Y[0]); await p.mouse.down();
      for (let i = 1; i <= 20; i++) { const u = i / 20, k = u < .5 ? Y[0] + (Y[1] - Y[0]) * u * 2 : Y[1] + (Y[2] - Y[1]) * (u - .5) * 2; await p.mouse.move(b.x + b.width * (.15 + .7 * u), b.y + b.height * k); } await p.mouse.up(); await tap(p, '#ft .act'); return 'тон пальцем'; }
    if (await p.locator('.gp').count()) { await tap(p, `[data-g="${bad ? 0 : 1}"]`); await tap(p, '#ft .act'); return 'вставка'; }
    await tap(p, `[data-i="${bad ? 1 : 0}"]`); await tap(p, '#ft .act'); return 'выбор';
  },
  async v4(p, bad) {
    if (await p.locator('.gr').count()) { for (const i of ['w052', 'w053', 'w054', 'w056', 'w057', 'w228']) { await tap(p, `[data-p="${i}"][data-z="1"]`); await tap(p, `[data-p="${i}"][data-z="0"]`); } await p.waitForSelector('.fb', { timeout: 3000 }); return 'пары'; }
    if (await p.locator('#tray').count()) { for (const w of (bad ? ['打', '也'] : ['米沙', '打', '羽毛球', '也', '打', '篮球'])) await tap(p, `#hand [data-w="${w}"]:not(.gone)`); await tap(p, '#ft .go'); return 'сборка'; }
    if (await p.locator('.tn').count()) { await tap(p, `[data-i="${bad ? 0 : 2}"]`); await tap(p, '#ft .go'); return 'тон'; }
    await tap(p, `[data-i="${bad ? 1 : 0}"]`); await tap(p, '#ft .go'); return 'выбор';
  },
  async v5(p, bad) {
    await p.waitForSelector('#cmp .q', { timeout: 3000 });
    if (await p.locator('#in').count()) { for (const w of (bad ? ['不', '他'] : ['不，', '他', '不', '打', '羽毛球'])) await tap(p, `.tl [data-w="${w}"]:not(.off)`); await tap(p, '#sd'); return 'сборка'; }
    if (await p.locator('#ti').count()) { await p.fill('#ti', bad ? 'wang' : 'lanqiu'); await tap(p, '#cd button'); return 'набор пиньинем'; }
    await tap(p, `[data-o="${bad ? 1 : 0}"]`); return 'реплика';
  },
};
const FB = { v1: '.fb', v2: '.note', v3: '.fb', v4: '.fb', v5: '#cmp .go' }, NEXT = { v1: '#foot .btn', v2: '#ok', v3: '#ft .act', v4: '#ft .go', v5: '#cmp .go' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0), port = srv.address().port, px = process.env.HTTPS_PROXY;
  const b = await chromium.launch(px ? { proxy: { server: px, bypass: '127.0.0.1' } } : {}); let fail = 0;
  await Promise.all(VS.map(async v => {
    const p = await (await b.newContext({ viewport: { width: W, height: W < 900 ? 844 : 900 }, isMobile: W < 900, hasTouch: W < 900 })).newPage(), errs = [], did = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
    try {
      await p.goto(`http://127.0.0.1:${port}/${v}/#task`); await p.waitForTimeout(700); let n = 0;
      while (await p.evaluate(() => Screens.now) === 'task' && n < 12) {
        const bad = n === 1; did.push(await PLAY[v](p, bad) + (bad ? ' ✗' : '')); await p.waitForSelector(FB[v], { timeout: 3000 }); await p.waitForTimeout(350);
        if (n < 2) await p.screenshot({ path: `${OUT}/${v}-${bad ? 'wrong' : 'right'}-${W}.png` });
        await tap(p, NEXT[v]); await p.waitForTimeout(450); n++;
      }
      await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${v}-done-${W}.png` });
      const txt = await p.locator('[data-screen=end]').innerText(), m = txt.match(/(\d) из (\d)/), ok = m && +m[1] === n - 2 && +m[2] === n - 1 && !errs.length; if (!ok) fail++;
      console.log(v, W, ok ? 'ОК' : 'СБОЙ', did.join(', '), '| итог:', m && m[0], errs.length ? errs : '');
    } catch (e) { fail++; await p.screenshot({ path: `${OUT}/${v}-crash.png` }); console.log(v, 'СБОЙ', did.join(', '), e.message.slice(0, 400), errs); }
  }));
  await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
