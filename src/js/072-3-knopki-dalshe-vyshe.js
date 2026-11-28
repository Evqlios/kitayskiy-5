/* ---------- 3. кнопки «Дальше» выше ---------- */
// Блок с обратной связью не имеет класса; делаем его «прозрачным», чтобы закреплённая кнопка двигалась относительно всего задания.
function nextBtn26(t, fbHTML, ok){
  nextBtn10(t, fbHTML, ok);
  const box = document.getElementById('stask'), f = box && box.lastElementChild;
  if(f && !f.className) f.style.display = 'contents';
  // site62: под разбором ответа — заметная ссылка «Нашли ошибку? Сообщите» (раньше кнопка была только в карточке слова)
  const q = (typeof SS !== 'undefined' && SS && SS.q && SS.q[0]) || t, id = String((q && (q.gid || q.id)) || (t && (t.gid || t.id)) || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  if(box && id && !box.querySelector('.rep13')) box.insertAdjacentHTML('beforeend', '<div class="rep13" data-rep13="' + id + '"><button class="rp13" data-rp="open">⚑ Нашли ошибку? Сообщите</button></div>');
}

document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('[data-topic]'); if(c) TL10.back = +c.dataset.topic; }, true);   // плашка «топик N» в карточке знака → список прокручивается к этому топику

