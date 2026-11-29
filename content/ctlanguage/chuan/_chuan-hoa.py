# Chuẩn hoá dữ liệu tải về (chỉ ĐỌC dữ liệu, không chạy mã đi kèm nguồn) -> content/ctlanguage/chuan/**
import sys, re, json, csv, os, collections
B, OUT = sys.argv[1], sys.argv[2]
def dump(rel, obj):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    print('ghi', rel, os.path.getsize(p), 'byte')

# ---------- HSK 3.0 (GF0025-2021) ----------
CAP = {'一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七一九':'7-9'}
POS = set('名动形副量代数介连助叹、')
def sections(path, suffix):
    cur = None; out = collections.OrderedDict()
    for l in open(path, encoding='utf-8').read().splitlines():
        l = l.strip()
        if not l or l.startswith('#'): continue
        m = re.fullmatch(r'(.+?)级' + suffix, l)
        if m:
            cur = CAP.get(m.group(1)); continue
        if not re.match(r'\d', l) and l.endswith('表'): cur = None; continue   # 手写字表… bỏ qua
        if cur is None: continue
        m = re.fullmatch(r'(\d+)\s+(.+)', l)
        if m: out.setdefault(cur, []).append(m.group(2).strip())
    return out
def bien_the(raw):
    raw = re.sub(r'[¹²³⁴]', '', raw)
    res = []
    for part in raw.split('｜'):
        parens = re.findall(r'（([^）]*)）', part)
        base = re.sub(r'（[^）]*）', '', part).strip()
        cand = [base]
        for c in parens:
            if set(c) <= POS: continue
            if base and base in c: continue          # ví dụ minh hoạ: 子（桌子）
            cand.append(re.sub(r'（([^）]*)）', r'\1', part).strip())   # tuỳ chọn: 有（一）些
        for c in cand:
            if c and c not in res: res.append(c)
    return res
# pinyin tra từ drkameleon (MIT; pinyin gốc CC-CEDICT)
py = {}
for i in range(1, 8):
    for e in json.load(open(f'{B}/hsk-drkameleon/new-{i}.min.json', encoding='utf-8')):
        for f in e.get('f', []):
            y = f.get('i', {}).get('y')
            if y: py.setdefault(e['s'], y); break
W = sections(f'{B}/hsk30-elkmovie/wordlist.txt', '词汇表')
tu = []; thieu_py = 0
for cap, L in W.items():
    for raw in L:
        v = bien_the(raw)
        p = next((py[x] for x in v if x in py), '')
        thieu_py += not p
        e = {'w': v[0], 'py': p, 'cap': cap}
        if len(v) > 1: e['alt'] = v[1:]
        tu.append(e)
print('HSK tu', len(tu), {k: len(v) for k, v in W.items()}, 'thieu pinyin', thieu_py)
dump('zh/hsk30-tu.json', {'chuan': 'HSK 3.0 GF0025-2021 — từ', 'cap': list(CAP.values()), 'tu': tu})
Cc = sections(f'{B}/hsk30-elkmovie/charlist.txt', '汉字表')
chu = {cap: ''.join(L) for cap, L in Cc.items()}
print('HSK chu', {k: len(v) for k, v in chu.items()})
dump('zh/hsk30-chu.json', {'chuan': 'HSK 3.0 GF0025-2021 — chữ Hán', 'chu': chu})

# ---------- JLPT từ vựng (danh sách cộng đồng, gốc tanos.co.uk) ----------
jt = []; seen = set()
for n in [5, 4, 3, 2, 1]:
    with open(f'{B}/jlpt-open-anki/n{n}.csv', encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            k = (r['expression'].strip(), r['reading'].strip())
            if k in seen: continue
            seen.add(k)
            ws = [x.strip() for x in k[0].split(';') if x.strip()]
            rs = [re.sub(r'\s*[(（][^)）]*[)）]\s*', '', x).strip() for x in k[1].split(';') if x.strip()]
            e = {'w': ws[0], 'r': rs[0] if rs else ws[0], 'cap': f'N{n}'}
            if len(ws) > 1: e['alt'] = ws[1:]
            if len(rs) > 1: e['ralt'] = rs[1:]
            jt.append(e)
print('JLPT tu', len(jt), collections.Counter(e['cap'] for e in jt))
dump('ja/jlpt-tu.json', {'chuan': 'JLPT N5–N1 — từ vựng (danh sách CỘNG ĐỒNG, không chính thức)', 'tu': jt})
k = json.load(open(f'{B}/kanji-data/kanji.json', encoding='utf-8'))
kj = collections.OrderedDict((f'N{n}', '') for n in [5, 4, 3, 2, 1])
for c, v in k.items():
    if v.get('jlpt_new'): kj[f"N{v['jlpt_new']}"] += c
print('JLPT kanji', {a: len(b) for a, b in kj.items()})
dump('ja/jlpt-kanji.json', {'chuan': 'JLPT N5–N1 — kanji (danh sách CỘNG ĐỒNG, không chính thức)', 'kanji': kj})

# ---------- NGSL 1.2 + NAWL 1.2 ----------
def lemmas(path):
    out = {}
    for l in open(path, encoding='latin-1').read().splitlines():
        l = l.strip()
        if not l or l.startswith('#'): continue
        parts = [x.strip().lower() for x in l.split(',') if x.strip()]
        if parts: out.setdefault(parts[0], parts[1:])
    return out
def stats(path, kcol, rcol):
    with open(path, encoding='utf-8-sig', newline='') as f:
        return [(r[kcol].strip().lower(), int(r[rcol])) for r in csv.DictReader(f) if r[kcol].strip()]
for ten, sp, lp, kc, rc in [('ngsl', 'ngsl/NGSL_12_stats.csv', 'ngsl/NGSL_12_lemmatized_for_teaching.csv', 'Lemma', 'SFI Rank'),
                            ('nawl', 'nawl/NAWL_12_stats.csv', 'nawl/NAWL_12_lemmatized_for_teaching.csv', 'Word', 'Rank')]:
    st = stats(f'{B}/{sp}', kc, rc); lm = lemmas(f'{B}/{lp}')
    tu = []
    for w, rank in st:
        e = {'w': w, 'rank': rank}
        if ten == 'ngsl': e['cap'] = '1k' if rank <= 1000 else '2k' if rank <= 2000 else '3k'
        else: e['cap'] = 'NAWL'
        f = [x for x in lm.get(w, []) if x != w]
        if f: e['forms'] = f
        tu.append(e)
    print(ten, len(tu), collections.Counter(e['cap'] for e in tu), 'co forms', sum('forms' in e for e in tu), 'lemma khong co stats', len(set(lm) - {w for w, _ in st}))
    dump(f'en/{ten}.json', {'chuan': ten.upper() + ' 1.2', 'tu': tu})
