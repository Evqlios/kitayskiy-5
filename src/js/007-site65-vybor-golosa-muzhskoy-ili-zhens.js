/* ===== site65: выбор голоса — мужской или женский (st.voice: 'm' | 'f', по умолчанию мужской, как у записей диктора) =====
   Записи диктора (pack2_*.mp3) пока только мужские и только для уроков 1–10. Женские наборы подключаются тем же путём под ключами fs / fm / fn
   (файлы pack2_fs.mp3 …): пока они пустые, женский голос и всё, чего нет в записях, читает голос системы. Среди голосов системы берём лучший
   по полу: «Natural / Neural / Online» (Edge, Windows) и «Premium / Enhanced» (iPhone) лучше обычных; пол определяем по имени голоса. */
const voiceNow65 = () => st.voice === 'f' ? 'f' : 'm';   // пол выбранного голоса; конкретный голос — voiceId66
const voiceId66 = g => g === 'f' ? (VK66[st.vf] ? st.vf : 'f1') : (VK66[st.vm] ? st.vm : 'm6');   // по умолчанию f1 (Xiaoxiao) и m6 (Yunyang)
const VF65 = /xiao(xiao|yi|bei|ni|chen|han|meng|mo|qiu|rui|shuang|xuan|yan|you|zhen)|hui-?hui|yao-?yao|ting-?ting|mei-?jia|sin-?ji|female|女|普通话|mandarin|google.*(中文|chinese)/i;
const VM65 = /yun(xi|jian|yang|feng|hao|ze|ye|xia)|kang-?kang|zhi-?wei|li-?mu|liu-?mu|(^|[^e])male|男/i;
function voiceGender65(v){ const n = String(v.name || ''); return VF65.test(n) ? 'f' : VM65.test(n) ? 'm' : ''; }
function voiceScore65(v){ const n = String(v.name || ''); return (/natural|neural|online/i.test(n) ? 4 : 0) + (/premium|enhanced|高品质|增强/i.test(n) ? 3 : 0) + (v.localService === false ? 1 : 0) - (/compact|eloquence/i.test(n) ? 2 : 0) + (/zh[-_]CN|cmn[-_]CN/i.test(v.lang) ? 1 : 0); }
function voiceFor65(g){
  try{
    const vs = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/zh[-_](HK|TW)|yue/i.test(v.lang + v.name));
    const pool = vs.filter(v => voiceGender65(v) === g);
    return pool.sort((a, b) => voiceScore65(b) - voiceScore65(a))[0] || null;
  }catch(e){ return null; }
}
try{ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }catch(e){}
// скорости: три набора записей собраны в файлы audio/pack_n.mp3, pack_m.mp3, pack_s.mp3 (обычный, средний, медленный темп).
// Индекс AIDX: id -> [смещение, длина]. Нужный набор скачивается один раз и режется на куски в памяти.
const SPD = { s: 0.6, m: 0.8, n: 1 };
