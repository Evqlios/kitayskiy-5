// Run from the offline stand with its NODE_PATH and offline.cjs preload.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const cur = require('./cur');
const key = 'oral-a1.v1';

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ colorScheme: process.argv.includes('dark') ? 'dark' : 'light', viewport: { width: 320, height: 568 }, serviceWorkers: 'block' });
    await context.route(/^(https?|wss?):/, route => route.abort());
    await context.addInitScript(() => localStorage.setItem('hz5ask', String(Date.now())));
    const page = await context.newPage();
    page.setDefaultTimeout(4500);
    await page.goto(process.argv[2] === 'next' ? new URL('next.html', cur.URL).href : cur.URL);
    const entry = page.locator('.a1-entry');
    const dialog = page.locator('#oral-a1');
    const act = action => dialog.locator('[data-a1="' + action + '"]').click();
    const title = () => dialog.locator('h2').innerText();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const cards = await page.evaluate(() => a1Cards);
    assert.deepEqual(cards.map(c => c.id), Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')));
    assert(cards.every(c => Object.values(c).every(v => typeof v === 'string' && v.trim()) && /[\u3400-\u9fff]/.test(c.answer)));
    await entry.click();
    await dialog.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), false);
    await page.locator('#nav').getByText('Практика').click();
    await entry.focus();
    await page.keyboard.press('Enter');
    await dialog.locator('summary').click();
    assert(await dialog.getByText(/играть в футбол/).isVisible());
    await act('practice');
    assert.equal(await dialog.getByText(cards[0].answer, { exact: false }).count(), 0);
    await act('show');
    assert(await dialog.getByText(cards[0].tip).isVisible());
    assert.equal(await dialog.locator('[lang=zh-Latn]').count(), 2);
    await act('again');
    assert.match(await title(), /2 из 30/);
    await page.reload();
    assert.match(await title(), /2 из 30/);
    await act('exit');
    assert(await entry.isVisible());
    await entry.click();
    assert.match(await title(), /2 из 30/);
    await act('plan');
    assert(await dialog.getByText(/Имена \(1\)/).isVisible());
    await act('repeat');
    assert.match(await title(), /1 из 1/);
    await act('show');
    await act('ok');
    await act('plan');
    assert.equal(await dialog.locator('[data-a1="repeat"]').count(), 0);
    await act('control');
    for (const c of cards) {
      assert.equal(await dialog.locator('.a1-question').innerText(), c.question);
      assert.equal(await dialog.locator('section,details,[lang=zh-Latn],[data-a1="show"],[data-a1="ok"]').count(), 0);
      await act('spoken');
    }
    assert.match(await title(), /Разбор контроля · 1 из 30/);
    await page.reload();
    for (const c of cards) {
      assert(await dialog.getByText(c.tip, { exact: true }).isVisible());
      assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth && [...d.querySelectorAll('button')].every(b => {
        const r = b.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.height >= 44;
      })));
      assert.equal(await dialog.getByText('По желанию · Почему?').count(), Number(c.id === '30'));
      await act(c.id === '30' ? 'again' : 'ok');
    }
    await act('plan');
    assert(await dialog.getByText(/Сегодня \(1\)/).isVisible());
    // Incomplete, old and partially corrupt saves all retain a full first pass.
    await page.evaluate(key => localStorage.setItem(key, JSON.stringify({
      marks: { '01': 'again', '02': 'again', '03': 'again', '30': 'again' },
      misses: { '01': {count: 2, last: 1}, '02': {count: 2, last: 7}, '03': {count: -1, last: 8}, '30': {count: 9, last: 9} },
      runs: {practice: {ids: ['01','01'], pos: 1, phase: 'speak'}}, active: 'practice'
    })), key);
    await page.reload();
    await act('practice');
    const queue = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).runs.practice.ids, key);
    assert.deepEqual(queue.slice(0, 4), ['02','01','03','30']);
    assert.deepEqual(queue.slice().sort(), cards.map(c => c.id));
    await page.evaluate(key => localStorage.setItem(key, '{broken'), key);
    await page.reload();
    await act('practice');
    assert.match(await title(), /1 из 30/);
    await page.addInitScript(key => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k, v) {
        if (k === key) throw new Error('disabled');
        original.call(this, k, v);
      };
    }, key);
    await page.reload();
    await act('show');
    await act('ok');
    assert(await dialog.getByRole('status').isVisible());
    assert.match(await title(), /2 из 30/);
    assert.deepEqual(errors, []);
    console.log('PASS 30 IDs, practice/path entries, keyboard/exit, queue and topics, reload, 30 blind prompts + 30 reviews, 320px, broken/blocked storage');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
