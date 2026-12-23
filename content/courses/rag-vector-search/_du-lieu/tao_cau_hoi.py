#!/usr/bin/env python3
"""cau-hoi.txt → questions.csv (phần tập) và locked.csv (phần khoá). Chia theo CÂU GỐC: các cách hỏi khác nhau của một câu luôn nằm cùng một phần.
    python3 tao_cau_hoi.py <thư mục ra có passages.jsonl>"""
import csv, difflib, json, sys, unicodedata
from pathlib import Path
RA = Path(sys.argv[1]); kho = {(o := json.loads(x))['id']: ' '.join(o['text'].split()) for x in (RA / 'passages.jsonl').read_text(encoding='utf-8').splitlines()}
dong, truoc, dem, loi = [], None, {}, []
for x in (Path(__file__).parent / 'cau-hoi.txt').read_text(encoding='utf-8').splitlines():
    if not x or x[0] == '#': continue
    if x[0] == '~':
        dong.append({**truoc, 'kind': 'typed badly', 'question': x[1:].strip()}); continue
    goc, loai, ngay, vai, nguon, phai, chung, cau = [y.strip() for y in x.split('¦')]
    kind = {'thuong': 'normal', 'ngay': 'date', 'quyen': 'access', 'khong-co': 'not there'}[loai]
    if goc not in dem: dem[goc] = ('practice', 'locked')[len([g for g in dem.values() if g[1] == kind]) % 2], kind
    truoc = {'id': '', 'base': int(goc), 'kind': kind, 'as_of': ngay or '2026-12-23', 'role': vai or 'nhan-vien', 'sources': nguon.replace(',', ' '), 'must_contain': '' if phai == 'KHÔNG' else phai.replace(' hoặc ', ' OR ').replace(';', '|'), 'evidence': '' if chung == '-' else chung, 'question': cau, 'phan': dem[goc][0]}
    thieu = [n for n in truoc['sources'].split() if n not in kho]; assert not thieu, (goc, thieu)
    cum = [b.split(' && ') for b in chung.split(' || ')] if chung != '-' else []; ng = truoc['sources'].split(); assert len(cum) == len(ng), (goc, cau)
    for n, manh in zip(ng, cum):  # bằng chứng phải là chữ nguyên văn, và chỉ đoạn này mới có đủ
        thay = [k for k, chu in kho.items() if all(m in chu for m in manh)]
        if thay != [n]: loi.append((goc, cau, n, manh, thay))
    dong.append(truoc)
assert not loi, '\n'.join(map(str, loi))
# Hai câu gần giống nhau mà nằm ở hai phần thì phần khoá không còn khoá nữa (người soát bắt được ba cặp, 23/12/2026)
def tran(x): return unicodedata.normalize('NFD', x.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
GIONG = 0.8; cap = []
for a in (d for d in dong if d['phan'] == 'practice'):
    for b in (d for d in dong if d['phan'] == 'locked'):
        r = difflib.SequenceMatcher(None, tran(a['question']), tran(b['question']), autojunk=False).ratio()
        cap.append((round(r, 2), a['base'], a['question'], b['base'], b['question']))
if '--xem' in sys.argv: print(*sorted(cap, reverse=True)[:12], sep='\n')
ro = [c for c in cap if c[0] >= GIONG]; assert not ro, ('câu gần giống nằm ở hai phần', ro)
for phan, tep in (('practice', 'questions.csv'), ('locked', 'locked.csv')):
    ds = [{**d, 'id': f"{'Q' if phan == 'practice' else 'L'}{i:03}"} for i, d in enumerate((d for d in dong if d['phan'] == phan), 1)]
    with open(RA / tep, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, [k for k in ds[0] if k != 'phan'], extrasaction='ignore', delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(ds)
    from collections import Counter
    print(tep, len(ds), 'dòng,', len({d['base'] for d in ds}), 'câu gốc', dict(Counter(d['kind'] for d in ds)))

tap, khoa = ([d for d in dong if d['phan'] == x] for x in ('practice', 'locked')); nguon = {n for d in tap for n in d['sources'].split()}; co = [d for d in khoa if d['sources']]
(Path(__file__).parent / 'so.json').write_text(json.dumps({'doan': len(kho), 'tap': len(tap), 'khoa': len(khoa), 'khoaCoNguon': len(co), 'chungNguon': sum(bool(set(d['sources'].split()) & nguon) for d in co)}) + '\n')  # bài 0.2 tới 0.4 lấy số từ đây
