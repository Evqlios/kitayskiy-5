#!/usr/bin/env python3
"""Проверка озвучки: целостность звуковых пакетов и покрытие учебных элементов. Только стандартная библиотека, ничего не меняет.

Что проверяется
  1) каждый клип каждого индекса: лежит в границах файла, начинается с MP3-фрейма (sync 0xFFE), весь клип — целая цепочка фреймов
     без мусора и обрезка, длительность > 0 (и не короче --min-dur);
  2) клипы не перекрываются (одинаковый диапазон у двух id — законный псевдоним, частичное пересечение — нарушение);
  3) набор id одинаков у всех голосов и скоростей; таблица времён (ATIM) не выходит за конец клипа;
     клип без таблицы времён не короче ожидаемой речи (иначе запись оборвана). Отдельно, как замечание (на код возврата
     не влияет): нет таблицы времён; медленный темп по таблице времён не медленнее обычного;
  4) у каждого элемента, который сайт пытается озвучить, есть запись во всех голосах: слова, предложения, знаки (своя запись или слово-замена),
     вопросы и ответы топиков, задания СГУ, строки диалогов, «Грамматика»/«Фонетика» (верный ответ иероглифами), тоны введения,
     слова словаря вне уроков, 30 вопросов и 30 ответов А1.
Правила пункта 4 повторяют код сайта: sguTask26 (src/js/038), speakHz (079), speakHz8/autoSayAnswer (064), lineId13 (085), playItem (009),
TONES115 (115), GLOSS21 + «nw…» (095, 104, 105). Если код поменяется, правила надо поправить и здесь.

Запуск
  python3 dev/tools/audio_audit.py --audio /путь/к/kitayskiy-audio [--repo .] [--json отчёт.json] [--coverage-warn]
Код возврата: 0 — чисто; 1 — нарушена целостность (пункты 1–3); 2 — целостность в порядке, но есть элементы без записи (пункт 4);
              3 — не удалось прочитать данные. С --coverage-warn пункт 4 только печатается и на код не влияет.
"""
import argparse, collections, json, os, re, sys

BR_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]      # MPEG-1, слой III
BR_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]          # MPEG-2 / 2.5, слой III
SR = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}
SPEEDS = ('n', 'm', 's')
PUNCT = re.compile(r'[，。！？、\s]')
PUNCT13 = re.compile(r'[，。？！、,.?!\s]')
ONLY_HZ = re.compile(r'^[\u3400-\u9fff，。！？、\s]+$')


def frame(b, i):
    """заголовок фрейма в позиции i → (длина в байтах, сэмплов, частота, кбит/с, каналов) или None"""
    if i + 4 > len(b) or b[i] != 0xFF or (b[i + 1] & 0xE0) != 0xE0: return None
    ver, layer = (b[i + 1] >> 3) & 3, (b[i + 1] >> 1) & 3
    bi, si, pad = b[i + 2] >> 4, (b[i + 2] >> 2) & 3, (b[i + 2] >> 1) & 1
    if ver == 1 or layer != 1 or bi in (0, 15) or si == 3: return None
    br, sr, n = (BR_V1 if ver == 3 else BR_V2)[bi], SR[ver][si], 1152 if ver == 3 else 576
    return n // 8 * br * 1000 // sr + pad, n, sr, br, 1 if b[i + 3] >> 6 == 3 else 2


def scan(b):
    """цепочка фреймов клипа → (секунд, набор (частота, кбит/с, каналов), текст ошибки или ''). Тег ID3v2 перед первым фреймом законен
    (его пишет ffmpeg у перекодированных клипов), служебный фрейм Xing/Info в длительность не входит."""
    i, sec, kinds = 0, 0.0, set()
    if b[:3] == b'ID3' and len(b) > 10: i = 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9])
    f = frame(b, i)
    if not f: return 0.0, kinds, 'не начинается с MP3-фрейма (%s)' % b[i:i + 4].hex()
    if any(t in b[i:i + 48] for t in (b'Xing', b'Info')): i += f[0]
    while i < len(b):
        f = frame(b, i)
        if not f: return sec, kinds, 'мусор вместо фрейма на байте %d из %d' % (i, len(b))
        if i + f[0] > len(b): return sec, kinds, 'последний фрейм обрезан на %d байт' % (i + f[0] - len(b))
        sec += f[1] / f[2]; kinds.add((f[2], f[3], f[4])); i += f[0]
    return sec, kinds, ''


def js_objects(path, names):
    """JSON-объекты вида «const ИМЯ = {…}» или «const ИМЯ = Object.freeze({…})» из файла данных"""
    s, out = open(path, encoding='utf-8').read(), {}
    for n in names:
        m = re.search(r'const ' + n + r' = (?:Object\.freeze\()?(?=\{)', s)
        if not m: raise ValueError('в %s нет const %s' % (path, n))
        out[n] = json.JSONDecoder().raw_decode(s[m.end():])[0]
    return out


def overlaps(idx):
    """(частичные пересечения, псевдонимы, байты вне индекса внутри занятой части) для {id: [смещение, длина]}"""
    by = collections.defaultdict(list)
    for i, (a, n) in idx.items(): by[(a, n)].append(i)
    bad, end, prev, gap = [], 0, None, 0
    for (a, n), ids in sorted(by.items()):
        if a < end: bad.append((prev, ids[0], end - a))
        gap += max(0, a - end)
        if a + n > end: end, prev = a + n, ids[0]
    return bad, sum(len(v) - 1 for v in by.values()), gap, end


class Report:
    def __init__(self): self.err, self.stat, self.note = collections.OrderedDict(), collections.OrderedDict(), []
    def add(self, kind, text): self.err.setdefault(kind, []).append(text)


def check_index(R, name, data, idx, min_dur):
    dur, kinds = {}, collections.Counter()
    for i, e in idx.items():
        if not (isinstance(e, list) and len(e) == 2 and all(isinstance(x, int) for x in e)): R.add('формат индекса', '%s/%s: %r' % (name, i, e)); continue
        a, n = e
        if a < 0 or n <= 0 or a + n > len(data): R.add('за границей файла', '%s/%s: %d+%d > %d' % (name, i, a, n, len(data))); continue
        sec, k, msg = scan(data[a:a + n])
        if msg: R.add('MP3-фреймы', '%s/%s: %s' % (name, i, msg))
        if sec <= 0 or sec < min_dur: R.add('длительность', '%s/%s: %.3f с' % (name, i, sec))
        dur[i] = sec
        for x in k: kinds[x] += 1
    bad, alias, gap, end = overlaps(idx)
    for p, q, n in bad: R.add('перекрытие', '%s: %s и %s на %d байт' % (name, p, q, n))
    R.stat[name] = dict(clips=len(idx), bytes=len(data), aliases=alias, unused_bytes=gap + len(data) - end, seconds=round(sum(dur.values()), 1),
                        formats={'%d Гц/%d кбит/%s' % (a, b, 'моно' if c == 1 else 'стерео'): n for (a, b, c), n in sorted(kinds.items())})
    return dur


def course_items(repo):
    """[(раздел, id элемента, текст, id записи или None)] — что сайт пытается озвучить и какую запись при этом ищет"""
    data = lambda f: os.path.join(repo, 'src', 'data', f)
    D, X = js_objects(data('d.js'), ['D'])['D'], js_objects(data('d13.js'), ['D13'])['D13']
    get = lambda k: D.get(k, []) + X.get(k, [])
    words, chars, sents = get('words'), get('chars'), get('sents')
    word_id = {w['hz']: w['id'] for w in words}                                    # как wByHz: при повторе побеждает последний
    ids, char = {w['id'] for w in words}, {c['hz']: c for c in chars}
    say_char = lambda c: c['id'] if c.get('own') else (c['rep'] if c.get('rep') in ids else None)
    sent_id, sent13 = {}, {}
    for s in sents:
        sent_id.setdefault(PUNCT.sub('', s['hz']), s['id']); sent13.setdefault(PUNCT13.sub('', s['hz']), s['id'])

    def speak(text):                                                               # speakHz → speakHz8
        t = PUNCT.sub('', text)
        if len(t) == 1 and t not in word_id and t in char: return say_char(char[t])
        return sent_id.get(t) or word_id.get(t)

    out = [('слово', w['id'], w.get('tts') or w['hz'], w['id']) for w in words]
    out += [('предложение', s['id'], s['hz'], s['id']) for s in sents]
    out += [('знак', c['id'], c['hz'], say_char(c)) for c in chars]
    for q in get('qa'):
        out.append(('вопрос топика', q['id'], q['hz'], q['id']))
        if q.get('aid') and q.get('ans'): out.append(('ответ топика', q['aid'], q['ans'][0]['hz'], q['aid']))
    key = lambda s: re.sub(r"[\s,.!?，。！？'’\-·]", '', s.lower())
    pymap = {}
    for x in [w for w in words if w.get('kind') != 'sample'] + [s for s in sents if not s.get('dup')]:
        if key(x.get('py') or ''): pymap.setdefault(key(x['py']), x)
    for e in get('sgu') + get('gram') + get('phon'):
        part = 'СГУ' if e['id'][0] == 'g' and e['id'][1].isdigit() else 'грамматика' if e['id'].startswith('gr') else 'фонетика'
        if e['t'] == 'mc':
            if e.get('hz'): out.append((part, e['id'], e['opts'][0], e['id'])); continue
            ans = e['opts'][0]
        elif e.get('pyp'):
            hit = pymap.get(key(''.join(e['ans'][0])))
            if hit: out.append((part, e['id'], hit['hz'], hit['id'])); continue
            if e.get('hza'): out.append((part, e['id'], e['hza'], e['id'])); continue
            ans = ''
        else: out.append((part, e['id'], ''.join(e['ans'][0]), e['id'])); continue
        if ONLY_HZ.match(ans.strip()): out.append((part, e['id'], ans, speak(ans)))  # автозвук после ответа
    for d in X.get('dialogs', []):
        for i, x in enumerate(d['lines']): out.append(('диалог', 'd%s_%d' % (d['L'], i), x['hz'], sent13.get(PUNCT13.sub('', x['hz'])) or 'd%s_%d' % (d['L'], i)))
    js = os.path.join(repo, 'src', 'js')
    def source(prefix, pat):
        for f in sorted(os.listdir(js)):
            if f.startswith(prefix):
                m = re.search(pat, open(os.path.join(js, f), encoding='utf-8').read(), re.S)
                if m: return m.group(1)
        return ''
    tones = re.findall(r"\['[^']+', '([^']+)'", source('115', r'TONES115 = \[(.*?)\];'))
    gloss = re.findall(r"^\s*\['([^']+)', '", source('095', r'GLOSS21 = \[(.*?)\n\];'), re.M)
    if not tones or not gloss: raise ValueError('не нашёл TONES115 или GLOSS21 в src/js: правила скрипта устарели')
    out += [('тон введения', 'nw' + t, t, None) for t in tones]                    # playAudio('nw…'): такого id в индексах не бывает
    out += [('словарь вне уроков', 'nw' + g, g, word_id.get(g)) for g in gloss]
    return out


def main():
    ap = argparse.ArgumentParser(description='Проверка пакетов озвучки и покрытия учебных элементов')
    ap.add_argument('--repo', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'), help='корень репозитория сайта')
    ap.add_argument('--audio', help='папка с pack2_*.mp3 (по умолчанию корень сайта)')
    ap.add_argument('--min-dur', type=float, default=0.25, help='клип короче, с, — нарушение')
    ap.add_argument('--coverage-warn', action='store_true', help='элементы без записи только печатать')
    ap.add_argument('--json', help='куда записать полный отчёт')
    ap.add_argument('--show', type=int, default=12, help='сколько примеров печатать на вид нарушения')
    o = ap.parse_args(); R = Report(); repo = os.path.abspath(o.repo); audio = os.path.abspath(o.audio or repo)
    data = lambda f: os.path.join(repo, 'src', 'data', f)
    try:
        A, T = js_objects(data('aidx_v.js'), ['AIDX_V'])['AIDX_V'], js_objects(data('atim_v.js'), ['ATIM_V'])['ATIM_V']
        a1 = js_objects(data('a1-audio.js'), ['a1AudioIndex', 'a1AudioMaleIndex'])
        a1src = open(data('a1-audio.js'), encoding='utf-8').read()
        a1paths = [re.search(r'\b' + g + r":\{path:'([^']+)'", a1src).group(1) for g in ('female', 'male')]
        cards = re.findall(r'^\s*\["(\d\d)", "[^"]*", "([^"]+)", "[^"]*", "[^"]*", "([^"]+)"', open(data('a1-cards.js'), encoding='utf-8').read(), re.M)
        items = course_items(repo)
    except (OSError, ValueError, AttributeError, KeyError) as e: print('НЕ ПРОЧИТАНО: %s' % e); return 3

    durs, voices = {}, sorted({k[:-1] for k in A})
    for k in sorted(A):
        p = os.path.join(audio, 'pack2_%s.mp3' % k)
        if not os.path.exists(p): R.add('нет файла', p); continue
        durs[k] = check_index(R, k, open(p, 'rb').read(), A[k], o.min_dur)
    union = set().union(*map(set, A.values()))
    for k in sorted(A):
        miss = sorted(union - set(A[k]))
        if miss: R.add('разный набор id', '%s: нет %d: %s' % (k, len(miss), ' '.join(miss[:20])))
        notim = sorted(set(A[k]) - set(T.get(k, {})))
        if notim: R.stat.setdefault(k, {})['no_timings'] = notim
        for i, t in T.get(k, {}).items():
            if i in durs.get(k, {}) and t and t[-1] / 100 > durs[k][i] + 0.05: R.add('таблица времён', '%s/%s: конец речи %.2f с позже конца клипа %.2f с' % (k, i, t[-1] / 100, durs[k][i]))
    for v in voices:
        if any(v + s not in A for s in SPEEDS): R.add('нет скорости', v); continue
        for i in A[v + 'n']:                                                      # длительность речи по таблице времён: сам клип сервис добивает тишиной
            t = [T.get(v + s, {}).get(i) for s in SPEEDS]
            for sp, x, slow in zip(SPEEDS[1:], t[1:], (1.25, 1.667)):                                   # синтез оборвался: таблицы времён нет и клип короче, чем должна быть речь в этом темпе
                got, need = durs.get(v + sp, {}).get(i), t[0][-1] / 100 * slow if t[0] else 0
                if got and not x and got < need: R.add('клип обрезан', '%s/%s: %.2f с, а речь в этом темпе должна кончаться около %.2f с' % (v + sp, i, got, need))
            if not all(t): continue
            d = [(x[-1] - x[0]) / 100 for x in t]
            if d[1] < d[0] * 0.97 or d[2] < d[1] * 0.97: R.note.append('%s/%s: речь n %.2f, m %.2f, s %.2f с' % (v, i, *d))
    for name, path, idx in (('a1-female', a1paths[0], a1['a1AudioIndex']), ('a1-male', a1paths[1], a1['a1AudioMaleIndex'])):
        p = os.path.join(repo, path)
        if not os.path.exists(p): R.add('нет файла', p); continue
        check_index(R, name, open(p, 'rb').read(), idx, 0.25)
    if set(a1['a1AudioIndex']) != set(a1['a1AudioMaleIndex']): R.add('разный набор id', 'А1: %s' % sorted(set(a1['a1AudioIndex']) ^ set(a1['a1AudioMaleIndex'])))

    total, missing = collections.Counter(), []
    for part, i, text, rec in items:
        total[part] += 1
        lack = sorted(k for k in A if not rec or rec not in A[k])
        if lack: missing.append(dict(part=part, id=i, text=text, packs='все' if len(lack) == len(A) else lack))
    if len(cards) != 30: R.add('карточки А1', 'разобрано %d вместо 30' % len(cards))
    for n, q, a in cards:
        for part, t in (('А1 вопрос', q), ('А1 ответ', a)):
            total[part] += 1; k = re.sub(r'[\s，。！？,!?、]', '', t)
            lack = [v for v, idx in (('a1-female', a1['a1AudioIndex']), ('a1-male', a1['a1AudioMaleIndex'])) if k not in idx]
            if lack: missing.append(dict(part=part, id=n, text=t, packs=lack))
    used = {rec for _, _, _, rec in items if rec}
    orphan = sorted(union - used)

    print('ПАКЕТЫ'); print('%-10s %6s %8s %9s %8s %9s  форматы (клипов)' % ('пакет', 'клипов', 'МБ', 'минут', 'псевдон.', 'лишн. КБ'))
    for k, s in R.stat.items():
        if 'clips' in s: print('%-10s %6d %8.2f %9.1f %8d %9.0f  %s' % (k, s['clips'], s['bytes'] / 1e6, s['seconds'] / 60, s['aliases'], s['unused_bytes'] / 1024, ', '.join('%s: %d' % x for x in s['formats'].items())))
        if s.get('no_timings'): print('%-10s без таблицы времён: %s' % ('', ' '.join(s['no_timings'])))
    print('всего пакетов курса: %.1f МБ; id в индексах: %d; не используются сайтом: %d %s' % (sum(s.get('bytes', 0) for k, s in R.stat.items() if not k.startswith('a1-')) / 1e6, len(union), len(orphan), ' '.join(orphan)))
    print('\nЦЕЛОСТНОСТЬ: ' + ('нарушений нет' if not R.err else 'НАРУШЕНИЯ'))
    for k, v in R.err.items():
        print('  %s: %d' % (k, len(v)))
        for x in v[:o.show]: print('     ' + x)
    print('ЗАМЕЧАНИЕ, темп не замедляет речь (по таблице времён): %d' % len(R.note))
    for x in R.note[:o.show]: print('     ' + x)
    print('\nПОКРЫТИЕ (элемент → запись во всех голосах)')
    lost = collections.Counter(m['part'] for m in missing)
    for p, n in total.items(): print('  %-20s %4d, без записи %d' % (p, n, lost[p]))
    for m in missing: print('     %s %s «%s» — нет в: %s' % (m['part'], m['id'], m['text'], m['packs'] if m['packs'] == 'все' else ', '.join(m['packs'])))
    if o.json: json.dump(dict(packs=R.stat, errors=R.err, notes=R.note, coverage=dict(total), missing=missing, orphan=orphan, durations=durs), open(o.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return 1 if R.err else 2 if missing and not o.coverage_warn else 0


if __name__ == '__main__': sys.exit(main())
