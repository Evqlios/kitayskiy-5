/* ---------- 3. Звук по одному клипу (HTTP Range) ----------
   Раньше при первом звуке качался весь пакет скорости (6–7 МБ). Теперь просим у сервера только байты нужной записи
   (≈10–20 КБ): заголовок Range: bytes=начало-конец. Если сервер вернёт весь файл (код 200 вместо 206) —
   запоминаем это и дальше режем записи из целого файла, как раньше. */
const rangeOff = {};
const mkBlob = b => URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
function blobUrl(sp, id){
  const k = sp + id; if(blobU[k]) return Promise.resolve(blobU[k]);
  const e = AIDX[sp] && AIDX[sp][id]; if(!e) return Promise.reject(new Error('нет записи'));
  if(binP[sp] || rangeOff[sp]) return loadBin(sp).then(buf => blobU[k] = mkBlob(buf.slice(e[0], e[0] + e[1])));
  return fetch(packUrl(sp), { headers: { Range: 'bytes=' + e[0] + '-' + (e[0] + e[1] - 1) } }).then(r => {
    if(r.status === 206) return r.arrayBuffer().then(b => blobU[k] = mkBlob(b));
    if(!r.ok) throw new Error('нет файла');
    rangeOff[sp] = true;                                              // сервер не умеет Range: держим целый файл
    return r.arrayBuffer().then(buf => { binP[sp] = Promise.resolve(buf); return blobU[k] = mkBlob(buf.slice(e[0], e[0] + e[1])); });
  });
}
