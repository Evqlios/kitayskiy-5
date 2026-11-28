const PACK_MB66 = { f: 51, e: 56, y: 92, j: 62, b: 50 };   // аудит UX 3.5: размер трёх наборов голоса, МБ (сумма pack2_<к>n+m+s на 28.11.2026; обновлять при добавлении клипов)
function packMB66(){ try{ return PACK_MB66[VK66[voiceId66(voiceNow65())]] || 90; }catch(e){ return 90; } }
const VK66 = { f1: 'f', f4: 'e', m6: 'y', m3: 'j', m5: 'b' };   // голос → префикс ключей наборов (f1 → fn, fm, fs; m6 → yn, ym, ys …)
// голос → префикс ключей наборов (f1 → fn, fm, fs; m6 → yn, ym, ys …)
Object.values(VK66).forEach(c => ['n', 'm', 's'].forEach(x => { if(!AIDX[c + x]) AIDX[c + x] = {}; }));
['xs', 'xm', 'xn'].forEach(k => { if(!AIDX[k]) AIDX[k] = {}; });   // site65: прежние мужские записи уроков 11–15 (в site66 не используются)   // site65: f* — женские наборы (все записи), x* — новые мужские записи (уроки 11–15); старые мужские — s, m, n
