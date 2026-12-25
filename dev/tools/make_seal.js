#!/usr/bin/env node
/* Красная печать под гравюрами: src/app/art/seal.webp. Квадрат с неровным резным краем и прорезанной рамкой, фон прозрачный.
     node dev/tools/make_seal.js seal.png       затем сжать: python3 -c "from PIL import Image; Image.open('seal.png').save('src/app/art/seal.webp', lossless=True)"
   Почему картинка, а не SVG-фильтр на странице: feTurbulence пересчитывается при каждой перерисовке и тормозит телефон.
   Библиотека: playwright (браузер рисует SVG в PNG). */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.setContent(`<body style="margin:0;background:transparent"><svg width="900" height="900" viewBox="0 0 510 510" style="display:block"><defs>
    <filter id="r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
    <mask id="m"><g filter="url(#r)"><rect x="8" y="8" width="494" height="494" rx="24" fill="#fff"/><rect x="31" y="31" width="448" height="448" rx="11" fill="none" stroke="#000" stroke-width="6.500"/></g></mask></defs>
    <rect width="510" height="510" fill="#F53218" mask="url(#m)"/></svg>`);
  await p.screenshot({ path: process.argv[2] || 'seal.png', omitBackground: true }); await b.close();
})();
