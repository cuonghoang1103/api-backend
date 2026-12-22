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
  hoc: ref ref … · nguon: Tên => url ;; … · duoc: học xong làm được gì · truoc: tiêu đề bước ;; … · du: biết khi nào là đủ (bước cuối chặng)
ref: `khoá:4.3` (số bài) · `khoá:đuôi-slug` · `cl:track` · `cl:track/bài` · `sim:id` · `trang:/đường-dẫn=Tên` · `khoa:slug=Tên`
Bài không có, còn khung hoặc quá mỏng ⇒ DỪNG, không ghi link chết. Tiêu đề bước là khoá giữ dấu "đã xong": đổi tiêu đề là mất dấu."""
import collections, json, os, re, sys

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
csd=data-structures-and-algorithms dbi=introduction-to-databases mad=discrete-mathematics solo=solo-product seo=seo-analytics'''.split())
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

tach = lambda s: [x.strip() for x in (s or '').split(';;') if x.strip()]
khoa = lambda c, t: f'{c.strip()} › {t.strip()}'
lots, mo_rong, tong_url = [], {}, []
D = os.path.join(R, 'content/roadmap/_nguon')
# mo-rong/<slug>.txt: BỔ SUNG bước cho lộ trình kỹ thuật có sẵn (chặng trùng nhãn ⇒ nối thêm, nhãn mới ⇒ chặng mới); bài cũ giữ nguyên
for f in sorted(os.listdir(D)) + sorted('mo-rong/' + x for x in os.listdir(os.path.join(D, 'mo-rong'))):
    them = f.startswith('mo-rong/')
    if not f.endswith('.txt'): continue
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
            if k not in ('vi', 'y', 'loi', 'lam', 'dat', 'hoi', 'hoc', 'nguon', 'duoc', 'truoc', 'du', 'luuy'): raise SystemExit(f'{f}: dòng lạ: {ln[:80]}')
            b[k] = v.strip()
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
            nd = {'body': '\n\n'.join(md)}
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
    if not loi: json.dump(noi, open(os.path.join(R, f"content/roadmap/{seed['slug']}.json"), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if loi: print('\n'.join('✗ ' + x for x in loi)); sys.exit(1)
ts = '/** SINH TỰ ĐỘNG bằng scripts/roadmap-dung-dinh-huong.py từ content/roadmap/_nguon/*.txt — đừng sửa tay. */\nimport type { SeedRoadmap } from \'./roadmap.seed.js\';\n\nexport const DINH_HUONG: SeedRoadmap[] = ' + json.dumps(lots, ensure_ascii=False, indent=1) + ';\n'
ts += '\n/** Bước bổ sung cho lộ trình kỹ thuật có sẵn — nguồn: _nguon/mo-rong/<slug>.txt. */\nexport const MO_RONG_CHANG: Record<string, SeedRoadmap[\'stages\']> = ' + json.dumps(mo_rong, ensure_ascii=False, indent=1) + ';\n'
open(os.path.join(R, 'src/services/roadmap.seed.dinh-huong.ts'), 'w', encoding='utf-8').write(ts)
if len(sys.argv) > 3: json.dump(sorted(set(tong_url)), open(sys.argv[3], 'w'))
print(f'✓ {len(lots)} lộ trình · {len(set(tong_url))} link ngoài')
