"""Dịch mô tả khoá / chương / bài, yêu cầu, mục tiêu của /courses sang tiếng Anh ⇒ content/courses-en/<khoá>.json.

  python3 scripts/khoa-hoc-dich-en.py lay  --du-lieu <thư mục>                 # tải mô tả đang có trên web (API công khai)
  python3 scripts/khoa-hoc-dich-en.py tach --du-lieu <thư mục> --ra <thư mục lô> [--slug a,b]
  python3 scripts/khoa-hoc-dich-en.py chay|kiem|ghep|mau --ra <thư mục lô> …   # như roadmap-dich-bai-doc.py
  python3 scripts/khoa-hoc-dich-en.py ten  --du-lieu <thư mục>                 # sửa nửa EN còn tiếng Việt của TÊN chương/bài (môn Academy)

Tệp dịch: { "<mã băm 16 ký tự của câu tiếng Việt đã chuẩn hoá>": "<EN>" }. Chuẩn hoá = NFC + gộp khoảng trắng + cắt đầu đuôi, PHẢI khớp
src/services/course/moTaEn.ts. Sửa câu tiếng Việt ⇒ mã băm đổi ⇒ bản EN cũ tự thôi hiện, chạy lại `tach` là gom câu mới.
Không đụng content/courses, không seed, không migration.
"""
import argparse, collections, glob, hashlib, importlib.util, json, os, re, sys, time, unicodedata, urllib.request

DAY = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('dich', os.path.join(DAY, 'roadmap-dich-bai-doc.py')); D = importlib.util.module_from_spec(_s); _s.loader.exec_module(D)
KHO = os.path.join(DAY, '../content/courses-en')
API = 'https://cuongthai.com/api/v1/courses'
UU_TIEN = 'java-core-chuyen-sau spring-boot postgresql react nodejs docker git linux-bash github-actions kubernetes jenkins-gitlab-ci infrastructure-as-code mongodb'.split()

LOI_NHAC = '''You translate course catalogue text from Vietnamese to English for cuongthai.com/courses: course descriptions, requirements, learning goals, chapter blurbs and lesson blurbs.
Write like a native engineer: plain, specific, American spelling, no hype. Lesson blurbs are short noun phrases or sentences; keep that shape. Not word for word. Never add or drop a fact.

Hard rules
- Tokens like ⟦12⟧ stand for code, commands, links or HTML tags. Copy each exactly once, in the place it belongs.
- Keep every number, version, date and product name. Keep each line break. Keep the same number of semicolons ";" when the text is a list separated by semicolons.
- "đồng" becomes VND. Vietnamese laws, taxes and school rules must say Vietnam or FPT University.
- Lines starting with "[context:" only tell you where the text appears. Do not output them.
- No Vietnamese left except proper names and quoted Vietnamese words the lesson teaches. No notes.

Fixed terms: khoá = course · chương = chapter · bài = lesson · mốc dự án = project milestone · thực hành = hands-on · bài tập = exercise · đồ án = capstone project · góc hacker = the attacker's view · sự cố = incident · quay lui = rollback · luồng = thread or stream by context · tiến trình = process · cổng = port or gateway by context · chỉ mục = index · truy vấn = query · giao dịch = transaction · khoá (lock) = lock · đệm = cache or buffer by context · buổi = session · bảo vệ (đồ án) = defend · phỏng vấn = interview

Output format: for every item, its "<<<ARTICLE n>>>" line, then only the translation. Nothing else.
'''

def chuan(s): return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip()
def bam(s): return hashlib.sha256(chuan(s).encode()).hexdigest()[:16]

def che(s):
    giu = []
    s = re.sub(r'</?[a-zA-Z][^>]*>|&[a-z]+;|&#\d+;', lambda m: giu.append(m[0]) or f'⟦H{len(giu)}⟧', s)
    c, g2, _ = D.che(s)
    g2 = [re.sub(r'⟦H(\d+)⟧', lambda m: giu[int(m[1]) - 1], x) for x in g2]
    n = len(g2)
    return re.sub(r'⟦H(\d+)⟧', lambda m: f'⟦{n + int(m[1])}⟧', c), g2 + giu

SO_CACH = re.compile(r'(?<![\w.,])(?<!\d )\d{1,3}(?: \d{3}){1,2}(?! ?\d|[.,]\d)')  # không ăn dãy mã "200 201 204 …"
def so_phay(s, vi):
    """Nguồn viết "10 000" ⇒ "10,000". Chỉ đổi con số có đúng dạng đó trong câu gốc."""
    for x in sorted(set(SO_CACH.findall(vi)), key=len, reverse=True): s = s.replace(x, x.replace(' ', ','))
    return s

# "từ số 0": bộ kiểm giữ con số nên mô hình viết "from 0"; tiếng Anh là "from scratch"
TU_SO_0 = re.compile(r'\bfrom 0(?=[ ,.;:)](?!to \d))')

def soat(vi, en):
    vi = so_phay(vi, vi)
    if 'from scratch' in en: vi = re.sub(r'(?<=số )0(?![\d.,]\d)', '', vi)  # "từ số 0" ⇒ "from scratch"
    ten = [w for w in set(re.findall(r'(?<=[\wà-ỹ,(] )[A-ZĐÀ-Ỹ][a-zà-ỹ]+', vi)) if D.VIET.search(w)]  # tên người giữa câu ("của Bình") được giữ nguyên
    en = re.sub(r'\b(?:%s)\b' % '|'.join(ten), 'Name', en) if ten else en
    loi = [x for x in D.soat(vi, en, [], []) if not x.startswith(('gạch đầu', 'dòng đánh', 'độ dài'))]
    if '|||' in en: loi.append('có dấu |||')
    if vi.count(';') > 2 and vi.count(';') != en.count(';'): loi.append(f"dấu ; {vi.count(';')} → {en.count(';')}")
    if vi.count('\n') != en.count('\n'): loi.append('lệch dòng')
    if len(vi) > 60 and not .5 < len(en) / len(vi) < 1.9: loi.append(f'độ dài {len(en)}/{len(vi)}')
    return loi

def lay(a):
    os.makedirs(a.du_lieu, exist_ok=True)
    def goi(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=90))['data']
    ks = a.slug.split(',') if a.slug else [k['slug'] for k in goi(API + '?gon=1&size=1000') if k.get('academyType') != 'FPT']
    for k in ks:
        f = os.path.join(a.du_lieu, k + '.json')
        if os.path.exists(f): continue
        d = goi(f'{API}/{k}'); o = {x: d.get(x) for x in ('title', 'shortDescription', 'description', 'requirements', 'whatYouLearn')}
        o['sections'] = [{'title': s['title'], 'description': s.get('description'), 'lessons': [{'title': l['title'], 'description': l.get('description')} for l in s['lessons']]} for s in d['sections']]
        json.dump(o, open(f, 'w'), ensure_ascii=False); time.sleep(.7)
    print(len(ks), 'khoá')

def cau(d):
    """(ưu tiên, trường, ngữ cảnh, câu tiếng Việt) — chỉ câu CÓ dấu tiếng Việt và chưa song ngữ."""
    t = lambda s: s.split('|||')[-1]
    for x in ('shortDescription', 'description', 'requirements', 'whatYouLearn'): yield 0, x, t(d['title']), d.get(x)
    for s in d['sections']:
        yield 1, 'chapter', f"{t(d['title'])} / {t(s['title'])}", s['description']
        for l in s['lessons']: yield 2, 'lesson', f"{t(d['title'])} / {t(l['title'])}", l['description']

def tach(a):
    os.makedirs(a.ra, exist_ok=True)
    co = [os.path.basename(f)[:-5] for f in sorted(glob.glob(a.du_lieu + '/*.json'))]
    ks = a.slug.split(',') if a.slug else [k for k in UU_TIEN if k in co] + [k for k in co if k not in UU_TIEN]
    dang = {(m['khoa'], m['bam']) for f in glob.glob(a.ra + '/*.lo.json') for m in json.load(open(f))}
    sl = max([int(m[0]) for f in glob.glob(a.ra + '/*.json') if (m := re.match(r'\d+', os.path.basename(f)))] or [0]); n = 0; lo = []
    def day():
        nonlocal lo, sl
        if not lo: return
        sl += 1; t = os.path.join(a.ra, f'{sl:04d}'); json.dump(lo, open(t + '.lo.json', 'w'), ensure_ascii=False)
        open(t + '.vao.txt', 'w').write(LOI_NHAC + '\n' + '\n\n'.join(f"<<<ARTICLE {i}>>>\n[context: {m['truong']}, {m['cho']}]\n{m['che']}" for i, m in enumerate(lo, 1)) + '\n<<<END>>>\n'); lo = []
    # thứ người xem thấy trước dịch trước: mô tả khoá + yêu cầu + mục tiêu, rồi chương, rồi từng bài; trong mỗi lớp, khoá đang học đứng đầu
    for uu in map(int, a.lop.split(',')):
        for k in ks:
            f = os.path.join(KHO, k + '.json'); da = json.load(open(f)) if os.path.exists(f) else {}
            for u, truong, cho, s in cau(json.load(open(os.path.join(a.du_lieu, k + '.json')))):
                if u != uu or not s or '|||' in s or not D.VIET.search(s): continue
                s = unicodedata.normalize('NFC', s).strip(); b = bam(s)
                if b in da or (k, b) in dang: continue
                dang.add((k, b)); c, g = che(s); c = re.sub(r'\n{2,}', '\n', c) if '⟦' not in c else c
                lo.append(dict(khoa=k, bam=b, truong=truong, cho=cho, che=c, giu=g)); n += 1
                if sum(len(m['che']) + 60 for m in lo) > a.ky_tu: day()
        day()
    print(f'{n} câu · tới lô {sl} ở {a.ra}')

LA_VIET = re.compile('[ăđơưạảãầấẩẫậằắẳẵặẹẻẽềếểễệỉĩịọỏõồốổỗộờớởỡợụủũừứửữựỳỷỹỵ]|[àáâèéêìíòóôùúý]', re.I)
TEN_RIENG = re.compile('Pólya|Résumés?|résumés?|[Cc]afé|naïve', re.I)
def ten(a):
    """Tên "EN|||VI" có nửa EN còn tiếng Việt: thay từng cụm theo content/courses-en/_cum-ten.json, ghi { băm(cả tên): EN } vào tệp của khoá."""
    cum = json.load(open(os.path.join(KHO, '_cum-ten.json'))); con, n, sk = collections.Counter(), 0, 0
    for f in sorted(glob.glob(a.du_lieu + '/*.json')):
        k = os.path.basename(f)[:-5]; d = json.load(open(f)); them = {}
        if a.slug and k not in a.slug.split(','): continue
        for t in [d['title']] + [x for s in d['sections'] for x in [s['title']] + [l['title'] for l in s['lessons']]]:
            if '|||' not in t or not LA_VIET.search(TEN_RIENG.sub('', t.split('|||')[0])): continue
            e = t.split('|||')[0].strip()
            m = re.match(r'^(FLM \d+ · |[^\w(]*(?:Session [\d–, -]+ — )?)(.*?)( \(sessions [^)]*\))?$', e); g = m[2].strip(); g = re.sub(r'^Tiết (\d+)(:?)$', r'Period \1', g)
            g = cum.get(g, g)
            if LA_VIET.search(TEN_RIENG.sub('', g)): con[g] += 1; continue
            them[bam(t)] = m[1] + g + (m[3] or '')
        if them:
            p = os.path.join(KHO, k + '.json'); cu = json.load(open(p)) if os.path.exists(p) else {}; cu.update(them); n += len(them); sk += 1
            json.dump(dict(sorted(cu.items())), open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(f'{n} tên ở {sk} khoá; còn {len(con)} cụm chưa dịch ({sum(con.values())} tên)'); print('\n'.join(f'{v}\t{x}' for x, v in con.most_common(60)))

def duyet(a):
    # <lô>/tay.json: { "<mã băm>": "<EN>" } — câu người soát sửa tay, thắng bản máy và không qua bộ kiểm (vd. câu phải trích chữ "Đặng")
    f = os.path.join(a.ra, 'tay.json'); tay = json.load(open(f)) if os.path.exists(f) else {}
    for f in sorted(glob.glob(a.ra + '/*.lo.json')):
        r = D.tra_loi(f[:-8]); lot = dict(zip(r, D.chu_lot([re.sub(r'⟦\d+⟧', '`x`', x[0]) for x in r.values()])))
        for i, m in enumerate(json.load(open(f)), 1):
            en = re.sub(r'^\[context:[^\n]*\]\n', '', r[i][0]).strip() if i in r else None
            if en: en = so_phay(en, m['che'])
            if m['bam'] in tay: m = {**m, 'giu': []}; yield f, i, m, tay[m['bam']], []; continue
            yield f, i, m, en, soat(m['che'], en) + ([f'chữ Việt không dấu: {lot[i][:6]}'] if lot[i] else []) if en else ['chưa có']

def kiem(a):
    c, xau = collections.Counter(), []
    for f, i, m, en, loi in duyet(a):
        c['chưa' if en is None else 'đạt' if not loi else 'hỏng'] += 1
        if en and loi: xau.append(f"{os.path.basename(f)[:4]}#{i} {m['khoa']} {m['cho'][-50:]}: {'; '.join(loi)}")
    print(dict(c)); print('\n'.join(xau[:80]))

def ghep(a):
    os.makedirs(KHO, exist_ok=True); moi = collections.defaultdict(dict); lai = set()
    for f, i, m, en, loi in duyet(a):
        if en and not loi: moi[m['khoa']][m['bam']] = TU_SO_0.sub('from scratch', D.mo(en, m['giu'], []))
        elif en: lai.add(f)
    for k, x in moi.items():
        f = os.path.join(KHO, k + '.json'); cu = json.load(open(f)) if os.path.exists(f) else {}
        cu.update(x); json.dump(dict(sorted(cu.items())), open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    for f in lai: os.replace(f, f.replace('.lo.json', '.xong.json'))
    print(f'{sum(map(len, moi.values()))} câu ở {len(moi)} khoá; {len(lai)} lô có câu cần làm lại (chạy lại `tach`)')

def mau(a):
    import random
    ds = [(m, en) for _, _, m, en, loi in duyet(a) if en and not loi]; random.seed(a.hat)
    for m, en in random.sample(ds, min(a.so, len(ds))): print(f"[{m['khoa']} · {m['cho'][-60:]}]\n  VI {D.mo(m['che'], m['giu'], [])}\n  EN {D.mo(en, m['giu'], [])}")

p = argparse.ArgumentParser(); p.add_argument('viec', choices=['lay', 'tach', 'chay', 'kiem', 'ghep', 'mau', 'ten'])
p.add_argument('--du-lieu'); p.add_argument('--ra'); p.add_argument('--slug'); p.add_argument('--ky-tu', type=int, default=10000)
p.add_argument('--lop', default='0,1,2', help='0 = đầu trang, 1 = chương, 2 = bài'); p.add_argument('--lenh'); p.add_argument('--so', type=int, default=5); p.add_argument('--hat', type=int, default=1)
if __name__ == '__main__':
    a = p.parse_args(); sys.exit((D.chay if a.viec == 'chay' else globals()[a.viec])(a) or 0)
