/* ===== утилиты ===== */
const $ = s => document.querySelector(s);
/* «читается: чжао-пянь» — кириллическая подсказка: по умолчанию скрыта (st.rr = true в настройках включает) */
const rrInline = r => (r && st.rr) ? ' · читается: ' + String(r).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) : '';
const view = $('#view');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n);
function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function toast(t){ const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 3500); }
const topicOf = L => L2T[L] ? ' (топик ' + L2T[L] + ')' : '';

