"""Dịch BÀI ĐỌC của lộ trình sang tiếng Anh theo lô nhỏ, có che chắn và kiểm máy.

  python3 scripts/roadmap-dich-bai-doc.py tach  --ra <thư mục> [--slug a,b] [--ky-tu 14000]
  python3 scripts/roadmap-dich-bai-doc.py chay  --ra <thư mục> --lenh 'cmd {vao} {ra}' [--so 5]
  python3 scripts/roadmap-dich-bai-doc.py kiem  --ra <thư mục>
  python3 scripts/roadmap-dich-bai-doc.py ghep  --ra <thư mục>      # chỉ ghép bài ĐẠT ⇒ content/roadmap/_en/_bai-doc/<slug>.json
  python3 scripts/roadmap-dich-bai-doc.py mau   --ra <thư mục> --so 20   # in cặp VI/EN ngẫu nhiên để người soát

`tach` che mọi thứ KHÔNG được đổi bằng dấu ⟦n⟧: khối mã, `mã trong dòng`, URL. Chú thích tiếng Việt trong khối mã tách riêng
thành dòng "c<n>:" để dịch, phần mã quanh nó giữ nguyên từng ký tự. Bỏ qua bài đã dịch mà bản tiếng Việt chưa đổi (so mã băm),
nên chạy lại nhiều lần được. `{vao}` là tệp lời nhắc hoàn chỉnh, `{ra}` là nơi lệnh phải ghi câu trả lời của mô hình.
"""
import argparse, collections, glob, hashlib, json, os, random, re, shlex, subprocess, sys

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ND = os.path.join(G, 'content/roadmap')
DICH = os.path.join(ND, '_en/_bai-doc')
UU_TIEN = 'backend java phong-van-java-backend react nodejs sql dsa git devops docker kubernetes'.split()
VIET = re.compile('[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]', re.I)
RIENG = re.compile('Pólya|Nguyễn|Trần|Lê|Phạm|Hà Nội|Đà Nẵng')
CHU_THICH = re.compile(r'(\s*(?:#|//|--|/\*+|\*|<!--|;|%|REM)\s*)(.*?)(\s*(?:\*/|-->)?\s*)$')

LOI_NHAC = '''You translate software-learning articles from Vietnamese to English for cuongthai.com/roadmap.
Write like a native engineer teaching a beginner: plain words, short sentences, American spelling, present tense, "you". Not word for word. No hype, no added or dropped facts.

Hard rules
- Tokens like ⟦12⟧ stand for code, commands and links. Copy each one exactly once, in the place it belongs. Never translate, renumber, merge or explain them.
- Keep the Markdown structure: the same headings level by level, the same number of list items, tables with the same rows and columns, block quotes, bold on the matching words.
- Keep every number, unit, version, date and product name. "đồng" becomes VND. Vietnamese laws, taxes and promotion rules must say Vietnam.
- Lines "c1: …" after "=== COMMENTS" are code comments: translate each on its own line and keep the "c1:" label.
- No Vietnamese left except proper names. No notes, no code fences around your answer.

Fixed terms
Vì sao cần = Why it matters · Ý chính = Key ideas · Lỗi hay gặp = Common mistakes · Làm ngay (N phút) = Do it now (N minutes) · Đạt khi = Done when · Tự kiểm tra = Check yourself · Biết khi nào là đủ = When it is enough · Câu hay hỏi = Common questions · Làm gì = What to do · Làm quiz = Take the quiz · Tự trả lời = Answer in your own words · Yêu cầu = Requirements · Làm từng bước = Step by step · Tự chấm = Grade yourself · sắp có = coming soon · Khoá trên web: chưa có = No course on this site yet
chặng = stage · bước = step · lộ trình = roadmap · khoá = course · bài = lesson · khoá ngoại = foreign key · khoá chính = primary key · khoá (lock) = lock · giao dịch = transaction · luồng = thread or stream, by context · tiến trình = process · nhánh = branch · hợp nhất = merge · quay lui = roll back · cân bằng tải = load balancer/load balancing · cổng = port or gateway, by context · bộ nhớ đệm = cache · hàng đợi = queue · bất biến = immutable · mức cô lập = isolation level · chỉ mục = index · truy vấn = query · đồ án = capstone project

Output format: for every article, the same marker lines as the input, then the translation. Nothing else.
'''

def kh(s): return hashlib.sha256(s.encode()).hexdigest()[:12]

def che(md):
    giu, ct = [], []
    def dat(x): giu.append(x); return f'⟦{len(giu)}⟧'
    def khoi(m):
        dong = []
        for ln in m[0].split('\n'):
            c = CHU_THICH.search(ln) if VIET.search(ln) else None
            if c and VIET.search(c[2]) and not VIET.search(ln[:c.start()]):
                ct.append(c[2]); dong.append(ln[:c.start()] + c[1] + f'⟪{len(ct)}⟫' + c[3])
            else: dong.append(ln)
        return dat('\n'.join(dong))
    md = re.sub(r'^([ \t]*)(```|~~~)[^\n]*\n[\s\S]*?^\1\2[ \t]*$', khoi, md, flags=re.M)
    md = re.sub(r'(`+)(?!`)(.+?)(?<!`)\1(?!`)', lambda m: dat(m[0]), md)
    md = re.sub(r'(?<=\]\()[^)\s]+(?=[)\s])', lambda m: dat(m[0]), md)
    md = re.sub(r'https?://[^\s)>\]]+', lambda m: dat(m[0]), md)
    return md, giu, ct

def mo(md, giu, ct):
    md = re.sub(r'⟦(\d+)⟧', lambda m: giu[int(m[1]) - 1], md)
    return re.sub(r'⟪(\d+)⟫', lambda m: ct[int(m[1]) - 1], md)

def so(s): return collections.Counter(x.strip('.,') .replace(',', '').replace('.', '') for x in re.findall(r'\d[\d.,]*', re.sub(r'⟦\d+⟧', '', s)))

def soat(vi, en, ct_vi, ct_en):
    """Lỗi chặn (không ghép). Rỗng = đạt."""
    loi = []
    a, b = collections.Counter(re.findall(r'⟦\d+⟧', vi)), collections.Counter(re.findall(r'⟦\d+⟧', en))
    if a != b: loi.append(f'dấu che lệch: thiếu {list((a - b))[:5]} thừa {list((b - a))[:5]}')
    if re.findall(r'^#+(?= )', vi, re.M) != re.findall(r'^#+(?= )', en, re.M): loi.append('tiêu đề mục lệch')
    for ten, r in (('gạch đầu dòng', r'^\s*[-*] '), ('dòng đánh số', r'^\s*\d+\. '), ('dòng bảng', r'^\s*\|'), ('trích dẫn', r'^\s*>')):
        x, y = len(re.findall(r, vi, re.M)), len(re.findall(r, en, re.M))
        if x != y: loi.append(f'{ten}: {x} → {y}')
    if vi.count('**') != en.count('**'): loi.append(f"chữ đậm: {vi.count('**')} → {en.count('**')}")
    n = so(vi) - so(en)
    if n: loi.append(f'mất số: {list(n)[:6]}')
    if VIET.search(RIENG.sub('', en)): loi.append('còn tiếng Việt: ' + VIET.search(RIENG.sub('', en)).group() + ' … ' + next(l for l in en.split('\n') if VIET.search(RIENG.sub('', l)))[:80])
    if re.search(r'\uFFFD|&(?:amp|lt|gt|quot|nbsp);|⟪', en): loi.append('ký tự lỗi')
    if len(vi) > 200 and not .6 < len(en) / len(vi) < 1.7: loi.append(f'độ dài lệch {len(en)}/{len(vi)}')
    if len(ct_vi) != len(ct_en): loi.append(f'chú thích mã: {len(ct_vi)} → {len(ct_en)}')
    elif any(VIET.search(RIENG.sub('', c)) for c in ct_en): loi.append('chú thích mã còn tiếng Việt')
    if re.search(r'^(?:Here is|Sure|Translation)\b|^```', en.strip()): loi.append('có lời dẫn hoặc khung mã thừa')
    return loi

def chu_lot(ds):
    """Chữ Việt KHÔNG dấu còn sót ("ai", "khi", "xem") trong từng câu EN — dùng chung scripts/chu-viet-khong-dau.mjs với giáo trình."""
    if not ds: return []
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chu-viet-khong-dau.mjs')
    js = "import fs from 'node:fs'; const { chuVietLot } = await import(process.argv[1]); const d = JSON.parse(fs.readFileSync(0, 'utf8')); console.log(JSON.stringify(d.map((s) => s.split('\\n').flatMap((x) => chuVietLot(x)))));"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js, 'file://' + f], input=json.dumps(ds), capture_output=True, text=True, check=True).stdout)

def doc(slug): return json.load(open(os.path.join(ND, slug + '.json'), encoding='utf-8'))
def da_dich(slug):
    f = os.path.join(DICH, slug + '.json'); return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
def bam(slug):
    f = os.path.join(DICH, '_bam.json'); return (json.load(open(f)) if os.path.exists(f) else {}).get(slug, {})

def tach(a):
    os.makedirs(a.ra, exist_ok=True)
    tat = sorted(os.path.basename(f)[:-5] for f in glob.glob(ND + '/*.json'))
    ds = a.slug.split(',') if a.slug else [s for s in UU_TIEN if s in tat] + [s for s in tat if s not in UU_TIEN]
    lo, n, dai, sl = [], 0, 0, max([int(m[0]) for f in glob.glob(a.ra + '/*.json') if (m := re.match(r'\d+', os.path.basename(f)))] or [0])
    dang = {(m['slug'], m['khoa']) for f in glob.glob(a.ra + '/*.lo.json') for m in json.load(open(f))}
    def day():
        nonlocal lo, dai, sl
        if not lo: return
        sl += 1; t = os.path.join(a.ra, f'{sl:04d}')
        json.dump(lo, open(t + '.lo.json', 'w'), ensure_ascii=False)
        phan = []
        for i, m in enumerate(lo, 1):
            phan.append(f"<<<ARTICLE {i}>>>\n{m['che']}" + ('\n=== COMMENTS\n' + '\n'.join(f'c{j}: {c}' for j, c in enumerate(m['ct'], 1)) if m['ct'] else ''))
        open(t + '.vao.txt', 'w').write(LOI_NHAC + '\n' + '\n\n'.join(phan) + '\n<<<END>>>\n'); lo, dai = [], 0
    for s in ds:
        d, b = doc(s), bam(s)
        for k, v in d.items():
            md = v.get('body') if k != '_chang' else None
            if not md or b.get(k) == kh(md) or (s, k) in dang: continue
            c, giu, ct = che(md)
            if dai and dai + len(c) > a.ky_tu: day()
            lo.append(dict(slug=s, khoa=k, bam=kh(md), che=c, giu=giu, ct=ct)); dai += len(c); n += 1
        day()
    print(f'{n} bài · {sl} lô ở {a.ra}')

def tra_loi(t):
    """{số bài: (en đã che, chú thích)} từ tệp trả lời."""
    if not os.path.exists(t + '.ra.txt'): return {}
    s = open(t + '.ra.txt', encoding='utf-8').read().replace('\r', ''); ra = {}
    for m in re.finditer(r'<<<ARTICLE (\d+)>>>\n([\s\S]*?)(?=\n*<<<(?:ARTICLE \d+|END)>>>|\Z)', s):
        than, _, c = m[2].partition('\n=== COMMENTS\n')
        ra[int(m[1])] = (than.strip('\n'), [re.sub(r'^c\d+:\s*', '', x) for x in c.split('\n') if re.match(r'^c\d+:', x)])
    return ra

def duyet(a):
    for f in sorted(glob.glob(a.ra + '/*.lo.json')):
        t = f[:-8]; r = tra_loi(t); lot = dict(zip(r, chu_lot([re.sub(r'⟦\d+⟧', '`x`', x[0]) + '\n' + '\n'.join(x[1]) for x in r.values()])))
        for i, m in enumerate(json.load(open(f)), 1):
            if i in r: yield t, i, m, r[i], soat(m['che'], r[i][0], m['ct'], r[i][1]) + ([f'chữ Việt không dấu: {lot[i][:6]}'] if lot[i] else [])
            else: yield t, i, m, None, ['chưa có']

def chay(a):
    con = [f[:-8] for f in sorted(glob.glob(a.ra + '/*.vao.txt')) if not os.path.exists(f[:-8] + '.ra.txt')][:a.so]
    for t in con:
        lenh = [x.format(vao=t + '.vao.txt', ra=t + '.ra.txt') for x in shlex.split(a.lenh)]
        k = subprocess.run(lenh, timeout=1200)
        r = tra_loi(t); print(os.path.basename(t), 'mã', k.returncode, '· bài', len(r))
        if k.returncode or not r:
            if os.path.exists(t + '.ra.txt'): os.replace(t + '.ra.txt', t + '.hong.txt')
            print('DỪNG: lệnh hỏng hoặc trả lời rỗng (có thể hết hạn mức)'); return 1
    return 0

def kiem(a):
    c, xau = collections.Counter(), []
    for t, i, m, r, loi in duyet(a):
        c['chưa' if r is None else 'đạt' if not loi else 'hỏng'] += 1
        if r and loi: xau.append(f"{os.path.basename(t)}#{i} {m['slug']} › {m['khoa'][:60]}: {'; '.join(loi)}")
    print(dict(c)); print('\n'.join(xau[:80])); return 1 if xau else 0

def ghep(a):
    os.makedirs(DICH, exist_ok=True); B = {}; f = os.path.join(DICH, '_bam.json')
    if os.path.exists(f): B = json.load(open(f))
    moi, lam_lai = collections.defaultdict(dict), []
    for t, i, m, r, loi in duyet(a):
        if r and not loi: moi[m['slug']][m['khoa']] = (mo(r[0], m['giu'], r[1]), m['bam'])
        elif r: lam_lai.append(t)
    for s, x in moi.items():
        cu, goc = da_dich(s), doc(s)
        for k, (en, b) in x.items():
            if goc.get(k, {}).get('body') and kh(goc[k]['body']) == b: cu[k] = en; B.setdefault(s, {})[k] = b
        cu = {k: cu[k] for k in goc if k in cu}  # bỏ bước không còn, giữ thứ tự của bản gốc
        json.dump(cu, open(os.path.join(DICH, s + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(f'{s}: {len(cu)}/{sum(1 for v in goc.values() if isinstance(v, dict) and v.get("body"))}')
    json.dump(B, open(f, 'w'), ensure_ascii=False, indent=1)
    # bài hỏng: xoá dấu lô ⇒ `tach` lần sau gom lại thành lô mới
    for f2 in {t + '.lo.json' for t in lam_lai}:
        d = json.load(open(f2)); r = tra_loi(f2[:-8]); giu = [m for i, m in enumerate(d, 1) if i in r and not soat(m['che'], r[i][0], m['ct'], r[i][1])]
        os.replace(f2, f2.replace('.lo.json', '.xong.json')); print(f'{os.path.basename(f2)}: {len(giu)} bài đã ghép, {len(d) - len(giu)} bài làm lại')

def mau(a):
    ds = [(m, r) for _, _, m, r, loi in duyet(a) if r and not loi]; random.seed(a.hat)
    for m, r in random.sample(ds, min(a.so, len(ds))):
        print('=' * 100, f"\n{m['slug']} › {m['khoa']}\n--- VI\n{mo(m['che'], m['giu'], m['ct'])}\n--- EN\n{mo(r[0], m['giu'], r[1])}\n")

p = argparse.ArgumentParser(); p.add_argument('viec', choices=['tach', 'chay', 'kiem', 'ghep', 'mau']); p.add_argument('--ra', required=True)
p.add_argument('--slug'); p.add_argument('--ky-tu', type=int, default=14000); p.add_argument('--lenh'); p.add_argument('--so', type=int, default=5); p.add_argument('--hat', type=int, default=1)
if __name__ == '__main__':
    a = p.parse_args()
    if a.viec == 'chay' and not a.lenh: sys.exit('cần --lenh')
    sys.exit(globals()[a.viec](a) or 0)
