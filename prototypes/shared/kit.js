/* Общие помощники прототипов: звук, пиньинь с тонами, перемешивание, ход занятия, экраны. Без библиотек. */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const WMAP = {};
WORDS.concat(L6).forEach(w => { WMAP[w[0]] = {id: w[0], L: w[1], hz: w[2], py: w[3].replace(/·/g, ''), syl: w[3].split('·'), ru: w[4]}; });
const word = id => WMAP[id];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
const plural = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);

/* ---- тон слога по знаку над гласной ---- */
const TONES = ['āēīōūǖĀĒĪŌŪ', 'áéíóúǘÁÉÍÓÚ', 'ǎěǐǒǔǚǍĚǏǑǓ', 'àèìòùǜÀÈÌÒÙ'];
const toneOf = s => { for (const c of s) for (let t = 0; t < 4; t++) if (TONES[t].includes(c)) return t + 1; return 0; };
const bare = s => s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC').replace(/ü/g, 'v').replace(/[^a-zA-Z]/g, '').toLowerCase();

/* ---- единый звук: один плеер, новый звук отменяет прежний, голос общий и сохраняется ---- */
const Sound = {
  a: new Audio(), n: 0, rate: 1, voice: 'm',
  set(v) { this.voice = v; try { localStorage.setItem('proto.voice', v); } catch (e) {} },
  async play(id, el, rate) {
    const me = ++this.n; this.a.pause(); $$('.playing').forEach(x => x.classList.remove('playing'));
    this.a.src = '../shared/audio/' + this.voice + '/' + id + '.mp3'; this.a.preservesPitch = true; this.a.playbackRate = rate || this.rate;
    if (el) el.classList.add('playing');
    const off = () => { if (me === this.n && el) el.classList.remove('playing'); };
    this.a.onended = off;
    try { await this.a.play(); return true; } catch (e) { off(); return false; }
  },
  stop() { this.n++; this.a.pause(); }
};
try { Sound.voice = localStorage.getItem('proto.voice') || 'm'; } catch (e) {}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) { e.stopPropagation(); Sound.play(b.dataset.say, b, b.dataset.slow ? .7 : 1); }
}, true);

/* ---- ход занятия: ошибочное задание возвращается в конец очереди ---- */
class Run {
  constructor(tasks) { this.q = tasks.map(t => ({t, again: false})); this.total = tasks.length; this.done = 0; this.first = 0; this.miss = []; }
  get cur() { return this.q[0]; }
  get end() { return !this.q.length; }
  answer(ok) {
    const c = this.q.shift();
    if (ok) { this.done++; if (!c.again) this.first++; }
    else { if (!c.again) this.miss.push(c.t); this.q.push({t: c.t, again: true}); }
    return ok;
  }
}

/* ---- экраны: <section data-screen="home">; go('home') меняет экран и пишет #home в адрес, поэтому «Назад» работает ---- */
const Screens = {on: {}, now: null};
function go(name, back) {
  if (!$('[data-screen="' + name + '"]')) name = 'home';
  Sound.stop();
  $$('[data-screen]').forEach(s => { s.hidden = s.dataset.screen !== name; });
  document.body.dataset.at = name; Screens.now = name;
  $$('[data-go]').forEach(b => { if (b.dataset.go === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (!back && location.hash !== '#' + name) location.hash = name;
  scrollTo(0, 0);
  if (Screens.on[name]) Screens.on[name]();
}
addEventListener('hashchange', () => { const n = location.hash.slice(1) || 'home'; if (n !== Screens.now) go(n, true); });
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
const start = () => go(location.hash.slice(1) || 'home', true);

/* ---- знак по чертам: SVG из тех же данных, что в «Письме» ---- */
const glyph = (c, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)">' +
  STROKES[c].s.map((d, i) => '<path style="--i:' + i + '" d="' + d + '"/>').join('') + '</g></svg>';

/* ---- в рамке переключателя scrollIntoView сдвигал бы и внешнюю страницу: возвращаем её на место ---- */
if (parent !== window) { const f = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { let y; try { y = parent.scrollY; } catch (e) {} f.call(this, typeof o === 'object' ? {...o, behavior: 'auto'} : o); try { parent.scrollTo(0, y); } catch (e) {} }; }
