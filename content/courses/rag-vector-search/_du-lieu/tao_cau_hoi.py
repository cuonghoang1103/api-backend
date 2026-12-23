#!/usr/bin/env python3
"""cau-hoi.txt → questions.csv (phần tập) và locked.csv (phần khoá). Chia theo CÂU GỐC: các cách hỏi khác nhau của một câu luôn nằm cùng một phần.
    python3 tao_cau_hoi.py <thư mục ra có passages.jsonl>"""
import csv, json, sys
from pathlib import Path
RA = Path(sys.argv[1]); kho = {json.loads(x)['id'] for x in (RA / 'passages.jsonl').read_text(encoding='utf-8').splitlines()}
dong, truoc, dem = [], None, {}
for x in (Path(__file__).parent / 'cau-hoi.txt').read_text(encoding='utf-8').splitlines():
    if not x or x[0] == '#': continue
    if x[0] == '~':
        dong.append({**truoc, 'kind': 'typed badly', 'question': x[1:].strip()}); continue
    goc, loai, ngay, vai, nguon, phai, cau = [y.strip() for y in x.split(' | ')] if x.count(' | ') == 6 else [y.strip() for y in x.split('|')]
    kind = {'thuong': 'normal', 'ngay': 'date', 'quyen': 'access', 'khong-co': 'not there'}[loai]
    if goc not in dem: dem[goc] = ('practice', 'locked')[len([g for g in dem.values() if g[1] == kind]) % 2], kind
    truoc = {'id': '', 'base': int(goc), 'kind': kind, 'as_of': ngay or '2026-12-23', 'role': vai or 'nhan-vien', 'sources': nguon.replace(',', ' '), 'must_contain': '' if phai == 'KHÔNG' else phai.replace(';', '|'), 'question': cau, 'phan': dem[goc][0]}
    thieu = [n for n in truoc['sources'].split() if n not in kho]; assert not thieu, (goc, thieu)
    dong.append(truoc)
for phan, tep in (('practice', 'questions.csv'), ('locked', 'locked.csv')):
    ds = [{**d, 'id': f"{'Q' if phan == 'practice' else 'L'}{i:03}"} for i, d in enumerate((d for d in dong if d['phan'] == phan), 1)]
    with open(RA / tep, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, [k for k in ds[0] if k != 'phan'], extrasaction='ignore', delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(ds)
    from collections import Counter
    print(tep, len(ds), 'dòng,', len({d['base'] for d in ds}), 'câu gốc', dict(Counter(d['kind'] for d in ds)))
