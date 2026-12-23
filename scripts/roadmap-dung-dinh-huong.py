"""Dựng các lộ trình ĐỊNH HƯỚNG (sinh viên SE, tư duy, kiểm soát AI, đi làm, sản phẩm…) từ content/roadmap/_nguon/*.txt.
  node scripts/roadmap-chi-muc-repo.mjs --ra /tmp/repo.jsonl
  node scripts/roadmap-chi-muc-bai.mjs  --ra /tmp/web.jsonl            # bài đang có trên web (loại khoá riêng)
  python3 -I scripts/roadmap-dung-dinh-huong.py /tmp/repo.jsonl /tmp/web.jsonl
⇒ src/services/roadmap.seed.dinh-huong.ts (khung: chặng, bước, link ngoài) + content/roadmap/<slug>.json (bài đọc, chỗ học, sơ đồ).

Khuôn tệp nguồn:
  @slug x | @title … | @type role|skill | @icon … | @color #… | @mota …
  # Nhãn chặng | tên ngắn (≤ 28 ký tự)
  ## Tiêu đề bước | English title | hoc|thuc-hanh|kiem-tra|du-an | phút | (tuychon)
  vi: vì sao cần · y: ý chính ;; … · loi: lỗi hay gặp ;; … · lam: việc làm ngay · dat: đạt khi · hoi: câu tự kiểm ;; …
  --chi <slug>: chỉ dựng một lộ trình, chèn vào tệp seed đang có, không đụng lộ trình khác.
  Có `@gio_tuan 10` ⇒ thêm dòng thời lượng: phút tổng (học + làm), `ngan: phút | phần cần học` cho "đường ngắn" (thiếu ⇒ bước nằm ngoài đường ngắn).
  soan: khoá trên web còn là khung ;; … (chỉ ghi chữ, không link) · nop: sản phẩm nộp · xong: xong chặng tự làm được gì ;; …
  bando: nhóm năng lực ;; … (dùng ở bước đầu lộ trình)
  {BANG_CHANG} và {DUONG_NGAN} trong `vi:` được thay bằng bảng tính từ số phút.
  Bản tiếng Anh: _nguon/_en/<slug>.txt cùng khuôn, cùng thứ tự bước (`# nhãn | tên ngắn`, `## tên`) ⇒ _en/<slug>.json + _en/_bai-doc/<slug>.json.
  hoc: ref ref … · nguon: Tên => url ;; … · duoc: học xong làm được gì · truoc: tiêu đề bước ;; … · du: biết khi nào là đủ (bước cuối chặng)
ref: `khoá:4.3` (số bài) · `khoá:đuôi-slug` · `cl:track` · `cl:track/bài` · `sim:id` · `trang:/đường-dẫn=Tên` · `khoa:slug=Tên`
Bài không có, còn khung hoặc quá mỏng ⇒ DỪNG, không ghi link chết. Tiêu đề bước là khoá giữ dấu "đã xong": đổi tiêu đề là mất dấu."""
import collections, json, os, re, sys

CHI = sys.argv[sys.argv.index('--chi') + 1] if '--chi' in sys.argv else None
if CHI: i = sys.argv.index('--chi'); del sys.argv[i:i + 2]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
web = {}
for x in open(sys.argv[2], encoding='utf-8'):
    b = json.loads(x); web[f"{b['khoa']}/{b['bai']}"] = b
MA = {b['ma']: b['khoa'] for b in web.values() if b.get('ma')}
CONG_KHAI = {r.split('/')[0] for r in web}
bai = dict(web)
for x in open(sys.argv[1], encoding='utf-8'):
    b = json.loads(x); b['khoa'] = b['khoa'] or MA.get(b['ma'])
    if b['khoa']: b['nguonRepo'] = True; bai[f"{b['khoa']}/{b['bai']}"] = b
KH = dict(a.split('=') for a in '''k=kubernetes ka=kubernetes-admin-cka jg=jenkins-gitlab-ci iac=infrastructure-as-code llm=llm-apps dbg=debug-co-phuong-phap
lgc=doc-code-cu-va-refactor log=log-tu-a-den-z tst=testing agl=agile-teamwork pv=interview-prep dsa=dsa-interview tak=tieng-anh-ky-thuat-di-lam
ide=ide-va-do-nghe-dev dm5=du-an-mot-minh-5-vai perf=performance-load-testing dso=devsecops aws=cloud-aws kafka=kafka sysd=system-design sa=software-architecture
mg=mongodb nest=nestjs api=api-design auth=authentication ws=web-security bg=background-jobs jv=java-core-chuyen-sau sb=spring-boot pg=postgresql
git=git ga=github-actions lnx=linux-bash net=networking-for-developers ngx=nginx obs=observability-monitoring dep=deploy-vps doc=docker
vh=van-hanh-he-thong-lon os=operating-systems-for-developers rx=react nx=nextjs ts=typescript wf=web-foundations nd=nodejs rd=redis cr=content-creator
fs=fullstack-project ctw=huong-dan-ct-work swt=software-testing swr=software-requirements ssg=communication-and-in-group-working-skills
dme=dme201c-digital-marketing-and-e-commerce exe1=experiential-entrepreneurship-1 exe2=experiential-entrepreneurship-2 dxp=dxp391-digital-product-development
lei=lei201-law-and-ethics-in-business-and-investment ite=ite304-law-and-ethics-in-digital-technology dpy=dpy391-data-security-and-privacy
psf=psf201-personal-finance ssn=ssn302-negotiation smg=smg301-sales-management mda=mda301-marketing-data-analytics mmg=mmg301-marketing-management
epl=epl201-ethics-privacy-legal-issues-in-imc ede=ede201c-uiux-design-for-e-commerce prf=programming-fundamentals pro=object-oriented-programming
csd=data-structures-and-algorithms dbi=introduction-to-databases mad=discrete-mathematics solo=solo-product seo=seo-analytics py=python rag=rag-vector-search agt=ai-agents fa=fastapi pdl=privacy-data-law vjw=java-web-application-development asa=ai-study-assistant'''.split())
so = collections.defaultdict(dict)
for r, b in bai.items():
    m = re.match(r'^([A-ZĐ]{0,2}\.?\d+B?\.\d+)\b', b['vi'])
    if m and not re.search(r'-flm-b\d{3}', r):
        cu = so[b['khoa']].get(m[1])
        if not cu or ('-ts-' in r and '-ts-' not in cu): so[b['khoa']][m[1]] = r

def that(r):
    b = bai[r]
    if r.split('/')[0] not in CONG_KHAI: return False
    if not b.get('nguonRepo'): return not re.search(r'-flm-b\d{3}', r) or b['vi'].startswith('📑')
    return bool(b['videoVi'] or b['soCau'] or (not b['khung'] and b['doDai'] >= 1200))

def kieu(r):
    b = bai[r]; t = (b['vi'] + ' ' + b['en']).lower()
    if b.get('soCau') or b['loai'] == 'QUIZ': return 'quiz'
    if 'slide' in t: return 'slide'
    if '🧪' in t or re.search(r'\blab\b|dự án|project', t): return 'lab'
    return 'video' if b.get('videoVi') else 'bai-doc'

loi = []
def ref(x):
    if x.startswith('trang:'):
        h, _, t = x[6:].partition('='); return {'href': h, 'ten': t.replace('_', ' '), 'nguon': 'Công cụ trên CuongThai', 'kieu': 'trang'}
    if x.startswith('khoa:'):
        s, _, t = x[5:].partition('=')
        if s not in CONG_KHAI: loi.append(f'khoá không công khai: {s}'); return None
        return {'href': f'/courses/{s}', 'ten': t.replace('_', ' '), 'nguon': 'Khoá học trên CuongThai', 'kieu': 'trang'}
    if x.startswith('cl:'):
        s, _, t = x[3:].partition('='); return {'href': f'/code-lab/{s}', 'ten': t.replace('_', ' ') or s, 'nguon': 'Code Lab · có máy chấm', 'kieu': 'code-lab'}
    if x.startswith('sim:'):
        s, _, t = x[4:].partition('='); return {'href': f'/simulation?scenario={s}', 'ten': t.replace('_', ' '), 'nguon': 'Xưởng mô phỏng', 'kieu': 'mo-phong'}
    k, _, n = x.partition(':'); kh = KH.get(k, k)
    r = so[kh].get(n) or next((q for q in bai if q.startswith(kh + '/') and (q == f'{kh}/{n}' or q.endswith('-' + n))), None)
    if not r: loi.append(f'không có bài: {x}'); return None
    if not that(r): loi.append(f'bài còn khung/mỏng: {x} → {r}'); return None
    b = bai[r]; c = re.match(r'^((?:Chương|Mục|Phần|Buổi)\s*[\w.]+)', b['chuong'] or '')
    o = {'href': f'/courses/{kh}/learn?lessonSlug={b["bai"]}', 'ten': b['vi'], 'nguon': f"{b['khoaTen']} · {c[1] if c else (b['chuong'] or '')[:40]}".strip(' ·'), 'kieu': kieu(r)}
    if b['academy']: o['academy'] = True; o['ma'] = (web.get(r) or b).get('ma')
    return o

def gio(p, en=False):
    if p < 60: return f'{p} minutes' if en else f'{p} phút'
    h = f'{p / 60:.1f}'.removesuffix('.0'); return f'{h} hour' + ('' if h == '1' else 's') if en else h.replace('.', ',') + ' giờ'
def tuan(p, g, en=False):
    w = f'{p / 60 / g:.1f}'.removesuffix('.0'); return (f'{w} week' + ('' if w == '1' else 's')) if en else w.replace('.', ',') + ' tuần'
CHU = {'vi': dict(vi='Vì sao cần', y='Ý chính', loi='Lỗi hay gặp', bando='Bản đồ năng lực', lam='Làm ngay', dat='Đạt khi', hoi='Tự kiểm tra', nop='Sản phẩm nộp', xong='Xong chặng này bạn tự làm được', du='Biết khi nào là đủ', tl='Thời lượng', dn='Đường ngắn', soan='Đang soạn trên web'),
       'en': dict(vi='Why it matters', y='Key points', loi='Common mistakes', bando='Skills map', lam='Do it now', dat='Done when', hoi='Check yourself', nop='What you hand in', xong='After this stage you can', du='When it is enough', tl='Time', dn='Short route', soan='Still being written on this site')}
def than(b, g, nn):
    """Bài đọc của bước ở lộ trình có @gio_tuan (hai thứ tiếng cùng khuôn)."""
    c, en = CHU[nn], nn == 'en'
    ng = b.get('ngan', ''); np, _, nt = ng.partition('|')
    md = [f"**{c['tl']}:** " + ((f"about {gio(b['phut'], en)} including practice" + (f", or {tuan(b['phut'], g, en)} at {g} hours a week" if b['phut'] >= 30 * g else '')) if en else (f"khoảng {gio(b['phut'])} kể cả thực hành" + (f", tức {tuan(b['phut'], g)} nếu học {g} giờ mỗi tuần" if b['phut'] >= 30 * g else ''))) + '. '
          + f"**{c['dn']}:** " + ((f"{gio(int(np), en)}. {nt.strip()}" if ng else ('skip it for now and come back after you apply.' if en else 'bỏ qua lúc này, quay lại sau khi đã nộp đơn.')))]
    if b.get('vi'): md.append(f"**{c['vi']}:** {b['vi']}")
    for k in ('y', 'bando', 'loi'):
        if b.get(k): md.append(f'### {c[k]}\n\n' + '\n'.join('- ' + x for x in tach(b[k])))
    md.append(f"### {c['lam']}\n\n{b['lam']}\n\n**{c['dat']}:** {b['dat']}")
    if b.get('nop'): md.append(f"### {c['nop']}\n\n" + '\n'.join('- ' + x for x in tach(b['nop'])))
    if b.get('xong'): md.append(f"### {c['xong']}\n\n" + '\n'.join('- ' + x for x in tach(b['xong'])))
    md.append(f"### {c['hoi']}\n\n" + '\n'.join(f'{i}. {x}' for i, x in enumerate(tach(b['hoi']), 1)))
    if b.get('luuy'): md.append(f"> {b['luuy']}")
    if b.get('soan'): md.append(f"> **{c['soan']}:** " + ', '.join(tach(b['soan'])) + ('. Until those lessons are ready, use the lessons and sources listed with this step.' if en else '. Trong lúc chờ, học bằng các bài và nguồn gắn kèm bước này.'))
    if b.get('du'): md.append(f"### {c['du']}\n\n{b['du']}")
    return '\n\n'.join(md)
def bang(rm, g, nn):
    en = nn == 'en'; ph = lambda ds: sum(b['phut'] for b in ds if not b['tuy']); ng = lambda ds: sum(int(b['ngan'].partition('|')[0]) for b in ds if b.get('ngan'))
    dong = [('| Stage | Full | Short |' if en else '| Chặng | Đủ | Ngắn |'), '|---|---|---|']; nop = []
    tat = [b for c in rm['stages'] for b in c['b']]
    for c in rm['stages']: dong.append(f"| {c['label']} | {gio(ph(c['b']), en)} | {gio(ng(c['b']), en)} |"); nop.append(f"- **{c['label']}**: {tach(c['b'][-1]['nop'])[0]}")
    dong.append(f"| {'Total' if en else 'Tổng'} | {gio(ph(tat), en)}, {tuan(ph(tat), g, en)} | {gio(ng(tat), en)}, {tuan(ng(tat), g, en)} |")
    dong += ['', 'What you hand in at each stage:' if en else 'Sản phẩm nộp của từng chặng:', ''] + nop
    ds = []
    for c in rm['stages']: ds += [f"- **{c['label']}**: {gio(ng(c['b']), en)}"] + [f"  - {b['t']}: {gio(int(b['ngan'].partition('|')[0]), en)}" for b in c['b'] if b.get('ngan')]
    return '\n'.join(dong), '\n'.join(ds)

tach = lambda s: [x.strip() for x in (s or '').split(';;') if x.strip()]
khoa = lambda c, t: f'{c.strip()} › {t.strip()}'
lots, mo_rong, tong_url = [], {}, []
D = os.path.join(R, 'content/roadmap/_nguon')
# mo-rong/<slug>.txt: BỔ SUNG bước cho lộ trình kỹ thuật có sẵn (chặng trùng nhãn ⇒ nối thêm, nhãn mới ⇒ chặng mới); bài cũ giữ nguyên
for f in sorted(os.listdir(D)) + sorted('mo-rong/' + x for x in os.listdir(os.path.join(D, 'mo-rong'))):
    them = f.startswith('mo-rong/')
    if not f.endswith('.txt') or (CHI and f != CHI + '.txt'): continue
    rm, chang, b = {'stages': []}, None, None
    for ln in open(os.path.join(D, f), encoding='utf-8').read().split('\n'):
        if ln.startswith('//') or not ln.strip(): continue
        if ln.startswith('@'): k, _, v = ln[1:].partition(' '); rm[k] = v.strip()
        elif ln.startswith('## '):
            p = [x.strip() for x in ln[3:].split('|')]; b = {'t': p[0], 'en': p[1], 'loai': p[2], 'phut': int(p[3]), 'tuy': len(p) > 4 and p[4] == 'tuychon'}; chang['b'].append(b)
        elif ln.startswith('# '):
            p = [x.strip() for x in ln[2:].split('|')]; chang = {'label': p[0], 'ngan': p[1], 'b': []}; rm['stages'].append(chang)
        else:
            k, _, v = ln.partition(':')
            if k not in ('vi', 'y', 'loi', 'lam', 'dat', 'hoi', 'hoc', 'nguon', 'duoc', 'truoc', 'du', 'luuy', 'ngan', 'soan', 'nop', 'xong', 'bando'): raise SystemExit(f'{f}: dòng lạ: {ln[:80]}')
            b[k] = v.strip()
    g = int(rm['gio_tuan']) if rm.get('gio_tuan') else 0
    if g:
        eng, cs, bs = {'stages': []}, None, None; fe = os.path.join(D, '_en', f)
        for ln in open(fe, encoding='utf-8').read().split('\n'):
            if ln.startswith('//') or not ln.strip(): continue
            if ln.startswith('@'): k, _, v = ln[1:].partition(' '); eng[k] = v.strip()
            elif ln.startswith('## '): bs = {'t': ln[3:].strip()}; cs['b'].append(bs)
            elif ln.startswith('# '): p = [x.strip() for x in ln[2:].split('|')]; cs = {'label': p[0], 'ngan': p[1], 'b': []}; eng['stages'].append(cs)
            else: k, _, v = ln.partition(':'); bs[k] = v.strip()
        if [len(c['b']) for c in eng['stages']] != [len(c['b']) for c in rm['stages']]: raise SystemExit(f"{f}: bản EN lệch số bước {[len(c['b']) for c in eng['stages']]} / {[len(c['b']) for c in rm['stages']]}")
        enJ, enBai = {'_': {'ten': eng['title'], 'moTa': eng['mota']}, '_chang': {}}, {}
        for cv, ce in zip(rm['stages'], eng['stages']):
            enJ['_chang'][cv['label']] = {'ten': ce['label'], 'tenNgan': ce['ngan']}
            if len(ce['ngan']) > 28: loi.append(f"{f} EN: tên ngắn dài quá: {ce['ngan']}")
            for x, y in zip(cv['b'], ce['b']):
                y.update(phut=x['phut'], tuy=x['tuy'])
                for k in ('vi', 'y', 'loi', 'lam', 'dat', 'hoi', 'duoc', 'du', 'luuy', 'ngan', 'soan', 'nop', 'xong', 'bando'):
                    if bool(x.get(k)) != bool(y.get(k)): loi.append(f"{f} EN › {y['t']}: lệch trường {k}")
                    elif k in ('y', 'loi', 'hoi', 'nop', 'xong', 'bando') and len(tach(x.get(k))) != len(tach(y.get(k))): loi.append(f"{f} EN › {y['t']}: {k} {len(tach(x.get(k)))} ý / {len(tach(y.get(k)))} ý")
                if x.get('ngan') and not re.match(r'^\d+ \|', y.get('ngan', '')): y['ngan'] = x['ngan'].partition('|')[0] + '| ' + y.get('ngan', '')
        for r0, nn in ((rm, 'vi'), (eng, 'en')):
            b1, b2 = bang(r0, g, nn)
            for c in r0['stages']:
                for b in c['b']: b['lam'] = b['lam'].replace('{BANG_CHANG}', '\n\n' + b1 + '\n\n').replace('{DUONG_NGAN}', '\n\n' + b2 + '\n\n'); b['lam'] = re.sub(r' *\n\n *(?=\S)', '\n\n', b['lam']).strip()
        for cv, ce in zip(rm['stages'], eng['stages']):
            for x, y in zip(cv['b'], ce['b']): enJ[khoa(cv['label'], x['t'])] = {'ten': y['t'], 'moTa': y['duoc']}; enBai[khoa(cv['label'], x['t'])] = than(y, g, 'en')
    noi, viTri = {'_chang': {c['label']: {'tenNgan': c['ngan']} for c in rm['stages']}}, {}
    seed = {'slug': rm['slug']} if them else {**{k: rm[k] for k in ('slug', 'title', 'type', 'icon', 'color')}, 'description': rm['mota']}
    seed['stages'] = []
    for c in rm['stages']:
        if len(c['ngan']) > 28: loi.append(f"{f}: tên ngắn dài quá: {c['ngan']}")
        ns = []
        for j, b in enumerate(c['b']):
            K = khoa(c['label'], b['t'])
            if b['t'] in viTri: loi.append(f"{f}: trùng tiêu đề {b['t']}")
            viTri[b['t']] = K
            for bat in ('vi', 'y', 'lam', 'dat', 'hoi', 'duoc'):
                if not b.get(bat): loi.append(f"{f} › {b['t']}: thiếu {bat}")
            ls = [o for o in (ref(x) for x in (b.get('hoc') or '').split()) if o]
            md = [f"**Vì sao cần:** {b['vi']}", '### Ý chính\n\n' + '\n'.join('- ' + x for x in tach(b['y']))]
            if b.get('loi'): md.append('### Lỗi hay gặp\n\n' + '\n'.join('- ' + x for x in tach(b['loi'])))
            md.append(f"### Làm ngay ({b['phut']} phút)\n\n{b['lam']}\n\n**Đạt khi:** {b['dat']}")
            md.append('### Tự kiểm tra\n\n' + '\n'.join(f'{i}. {x}' for i, x in enumerate(tach(b['hoi']), 1)))
            if b.get('luuy'): md.append(f"> {b['luuy']}")
            if b.get('du'): md.append(f"### Biết khi nào là đủ\n\n{b['du']}")
            if not ls: md.append('*Khoá trên web: chưa có bài riêng cho bước này. Học bằng nguồn ngoài bên dưới và việc làm ngay ở trên.*')
            nd = {'body': than(b, g, 'vi') if g else '\n\n'.join(md)}
            if ls: nd['lessons'] = ls
            truoc = []
            for t in tach(b.get('truoc')):
                if t not in viTri: loi.append(f"{f} › {b['t']}: bước trước không đứng trước: {t}")
                else: truoc.append(viTri[t])
            sd = {'loai': b['loai'], 'phut': b['phut'], 'batBuoc': not b['tuy'], 'lamDuoc': b.get('duoc', '')}
            if truoc: sd['canTruoc'] = truoc
            nd['soDo'] = sd; noi[K] = nd
            n = {'title': b['t'], 'subtitle': b['en'], 'kind': 'alternative' if b['tuy'] else 'primary', 'description': b.get('duoc', ''), 'resources': []}
            n['side'] = 'center' if b['loai'] == 'du-an' else ('left' if b['loai'] == 'hoc' else 'right')
            for x in tach(b.get('nguon')):
                t, _, u = x.partition('=>'); u = u.strip()
                if not re.match(r'^https://', u): loi.append(f'{f}: url lạ {u}')
                n['resources'].append({'type': 'official' if t.strip().startswith('*') else 'article', 'title': t.strip().lstrip('*').strip(), 'url': u}); tong_url.append(u)
            if not ls and not n['resources']: loi.append(f"{f} › {b['t']}: không có chỗ học nào")
            ns.append(n)
        seed['stages'].append({'label': c['label'], 'nodes': ns})
    if them: mo_rong[seed['slug']] = seed['stages']
    else: lots.append(seed)
    n = sum(len(s['nodes']) for s in seed['stages']); m = sum(1 for k, v in noi.items() if k != '_chang' and v.get('lessons'))
    print(f"{seed['slug']}: {len(seed['stages'])} chặng · {n} bước · {m} có bài trên web · {sum(v['soDo']['phut'] for k, v in noi.items() if k != '_chang') // 60} giờ")
    if not loi and them:
        P = os.path.join(R, f"content/roadmap/{seed['slug']}.json"); cu = json.load(open(P, encoding='utf-8'))
        noi = {**cu, **noi, '_chang': {**cu.get('_chang', {}), **noi['_chang']}}
    if not loi and g:
        json.dump(enJ, open(os.path.join(R, f"content/roadmap/_en/{seed['slug']}.json"), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        os.makedirs(os.path.join(R, 'content/roadmap/_en/_bai-doc'), exist_ok=True)
        json.dump(enBai, open(os.path.join(R, f"content/roadmap/_en/_bai-doc/{seed['slug']}.json"), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if not loi: json.dump(noi, open(os.path.join(R, f"content/roadmap/{seed['slug']}.json"), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if loi: print('\n'.join('✗ ' + x for x in loi)); sys.exit(1)
if CHI:
    cu = open(os.path.join(R, 'src/services/roadmap.seed.dinh-huong.ts'), encoding='utf-8').read(); a, b = cu.index('DINH_HUONG: SeedRoadmap[] = ') + 27, cu.index(';\n\n/** Bước bổ sung')
    c, d = cu.index("SeedRoadmap['stages']> = ") + 25, cu.rindex(';')
    ds = json.loads(cu[a:b]); lots = [lots[0] if x['slug'] == CHI else x for x in ds] + ([] if any(x['slug'] == CHI for x in ds) else lots); mo_rong = json.loads(cu[c:d])
ts = '/** SINH TỰ ĐỘNG bằng scripts/roadmap-dung-dinh-huong.py từ content/roadmap/_nguon/*.txt — đừng sửa tay. */\nimport type { SeedRoadmap } from \'./roadmap.seed.js\';\n\nexport const DINH_HUONG: SeedRoadmap[] = ' + json.dumps(lots, ensure_ascii=False, indent=1) + ';\n'
ts += '\n/** Bước bổ sung cho lộ trình kỹ thuật có sẵn — nguồn: _nguon/mo-rong/<slug>.txt. */\nexport const MO_RONG_CHANG: Record<string, SeedRoadmap[\'stages\']> = ' + json.dumps(mo_rong, ensure_ascii=False, indent=1) + ';\n'
open(os.path.join(R, 'src/services/roadmap.seed.dinh-huong.ts'), 'w', encoding='utf-8').write(ts)
if len(sys.argv) > 3: json.dump(sorted(set(tong_url)), open(sys.argv[3], 'w'))
print(f'✓ {len(lots)} lộ trình · {len(set(tong_url))} link ngoài')
