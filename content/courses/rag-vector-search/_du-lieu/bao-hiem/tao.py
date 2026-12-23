#!/usr/bin/env python3
"""cau-hoi.txt → questions.csv và locked.csv của Chương 10, kiểm bằng chứng và câu giống nhau. python3 tao.py <thư mục dự án có insurance.py và data/insurance/law.pdf>"""
import csv, difflib, os, shutil, sys, unicodedata
from pathlib import Path
DAY = Path(__file__).resolve().parent; os.chdir(sys.argv[1]); sys.path.insert(0, '.'); RA = Path('data/insurance'); RA.mkdir(parents=True, exist_ok=True)
for f in ('law.pdf', 'changes.txt', 'README.md'): shutil.copy(DAY / f, RA)
shutil.copy(DAY / 'sure_until.csv', 'data')
from insurance import insurance_law
from ingest import collection
kho = {p.id: ' '.join(p.text.split()) for p in [*collection(), *insurance_law()]}
dong = []
for x in (DAY / 'cau-hoi.txt').read_text(encoding='utf-8').splitlines():
    if not x or x[0] == '#': continue
    phan, goc, loai, ngay, nguon, phai, chung, cau = [y.strip() for y in x.split('¦')]
    ng = nguon.split(); cum = [b.split(' && ') for b in chung.split(' || ')] if chung else []; assert len(cum) == len(ng), (goc, cau)
    for n, manh in zip(ng, cum):
        thay = [k for k, chu in kho.items() if all(m in chu for m in manh) and (k == n or not k.startswith(n + '-'))]
        assert thay == [n], (goc, cau, n, thay)
    dong.append({'phan': phan, 'id': '', 'base': int(goc), 'kind': loai, 'as_of': ngay or '2026-12-23', 'role': 'nhan-vien', 'sources': nguon, 'must_contain': phai.replace(';', '|'), 'evidence': chung, 'question': cau})
def tran(x): return unicodedata.normalize('NFD', x.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
co = {f: [r['question'] for r in csv.DictReader(open(f'data/{f}.csv', encoding='utf-8'), delimiter=';')] for f in ('questions', 'locked')}
giong = lambda a, b: difflib.SequenceMatcher(None, tran(a), tran(b), autojunk=False).ratio()
for a in dong:
    kia = [b['question'] for b in dong if b['phan'] != a['phan']] + (co['locked'] if a['phan'] == 'tap' else co['questions']); m = max(giong(a['question'], b) for b in kia)
    assert m < 0.8, ('câu gần giống nằm ở hai phần', a['base'], round(m, 2))
for phan, tep, chu in (('tap', 'questions', 'B'), ('khoa', 'locked', 'K')):
    ds = [{**d, 'id': f'{chu}{i:02}'} for i, d in enumerate((d for d in dong if d['phan'] == phan), 1)]
    with open(RA / f'{tep}.csv', 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, [k for k in ds[0] if k != 'phan'], extrasaction='ignore', delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(ds)
    print(tep, len(ds))
