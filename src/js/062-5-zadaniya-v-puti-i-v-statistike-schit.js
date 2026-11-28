/* ---------- 5. Задания в «Пути» и в «Статистике» считаются одним способом ---------- */
function lessonParts(L) { return NODES.filter(([n]) => nodeAv7(L, n)); }
/* eslint-disable-next-line no-unused-vars -- нужна эталонному тесту t_unwrap (partsDone(L) в трассе) */
function partsDone(L) { return lessonParts(L).filter(([n]) => nodeStars(L, n)).length; }

