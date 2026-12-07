const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const cur = require('./cur');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ colorScheme: 'dark', serviceWorkers: 'block' });
    await page.route(/^https?:/, route => route.abort());
    await page.addInitScript(() => localStorage.setItem('hz5ask', String(Date.now())));
    await page.goto(cur.URL);
    const cases = [
      ['医生', ['yī','shēng'], 'yi2sheng1', false],
      ['医生', ['yī','shēng'], 'yi4sheng1', false],
      ['医生', ['yī','shēng'], 'yīshēng', true],
      ['不好', ['bù','hǎo'], 'bu2hao3', false],
      ['不好', ['bù','hǎo'], 'bùhǎo', true],
      ['你好', ['nǐ','hǎo'], 'níhǎo', true],
      ['你好', ['nǐ','hǎo'], 'ni3hao3', true],
      ['不是', ['bú','shì'], 'bu4shi4', true],
      ['不是', ['bù','shì'], 'bu2shi4', true],
      ['一本', ['yī','běn'], 'yi4ben3', true],
      ['一本', ['yī','běn'], 'yi2ben3', false],
      ['一件', ['yí','jiàn'], 'yi1jian4', true],
      ['一件', ['yī','jiàn'], 'yi2jian4', true],
      ['一件', ['yī','jiàn'], 'yi4jian4', false]
    ];
    for (const [hz, syl, input, expected] of cases) {
      const result = await page.evaluate(({hz,syl,input}) => {
        const it = { ...wByHz['医生'], hz, syl, disp: syl.join(' ') };
        Q = { it, m: 'py', done: false };
        renderQ();
        const valid = variants(syl, toneCharacters(it));
        return [checkPy(it, input), checkSyl(it, input).good,
          !/\d/.test(input) || valid.includes(input) === (checkPy(it, input) === 'ok'),
          toneOptions(it).every(o => o.ok === valid.includes(o.dig.replaceAll(' ', '')))];
      }, {hz,syl,input});
      assert.deepEqual(result, [expected ? 'ok' : 'tone', expected, true, true], hz + input);
      await page.locator('#inp').fill(input);
      await page.locator('#chk').click();
      assert(await page.locator('#after .res.' + (expected ? 'ok' : 'no')).isVisible(), hz + input);
    }
    console.log('PASS ' + cases.length + ' tone cases in variants, dictation and school quiz');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
