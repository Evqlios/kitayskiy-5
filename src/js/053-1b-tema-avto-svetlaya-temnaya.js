/* ---------- 1б. тема: авто / светлая / тёмная ---------- */
// Авто — как в системе. Выбор хранится в st.theme только на этом устройстве (в облако не уходит).
function applyTheme(){ const t = st.theme; if(t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme();
function themeCard(){
  const cur = st.theme === 'light' || st.theme === 'dark' ? st.theme : 'auto';
  return '<div class="sw" style="display:block;margin:16px 0 0"><div style="font-weight:600;color:var(--ink)">Тема</div><div class="themeseg" role="group" aria-label="Тема">' +
    [['auto', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']].map(([k, n]) => '<button data-theme="' + k + '" class="' + (cur === k ? 'on' : '') + '" aria-pressed="' + (cur === k) + '">' + n + '</button>').join('') + '</div></div>';
}

