'use strict';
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
