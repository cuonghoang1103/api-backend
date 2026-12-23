#!/usr/bin/env python3
"""Ghi câu trả lời THẬT của mô hình cho chế độ tập (Chương 5, 6) vào phat/cau-ghi-san.json. Chỉ chạy tay khi đổi lời hỏi; tốn vài xu.
    python3 ghi_cau.py <thư mục có đủ tệp bài + dữ liệu>      (gọi `claude -p`, cần đã đăng nhập; chỉ hỏi những câu chưa có)
Số token lấy từ chính lần gọi, trừ phần vỏ của công cụ (đo bằng một câu gần rỗng)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phat', 'cau-ghi-san.json')
MO = ['claude-haiku-5-5', 'claude-sonnet-5-6']
os.chdir(sys.argv[1]); sys.path.insert(0, '.')

def claude(he, loi, model):
    r = subprocess.run(['claude', '-p', '--model', model, '--system-prompt', he, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', loi], capture_output=True, text=True, stdin=subprocess.DEVNULL)
    o = json.loads(r.stdout); u = o['usage']; assert not o['is_error'], o
    return {'chu': o['result'], 'vao': u['input_tokens'] + u['cache_creation_input_tokens'] + u['cache_read_input_tokens'], 'ra': u['output_tokens'], 'ms': o['duration_api_ms']}

import mo_hinh
kho = json.load(open(RA, encoding='utf-8')) if os.path.exists(RA) else {'ghi_ngay': '2026-12-23', 'vo': {}, 'tra_loi': {m: {} for m in MO}}
can = {m: {} for m in MO}; dang = None
def rinh(he, loi, model):
    k = mo_hinh.khoa(he, loi); can[dang][k] = (he, loi); return kho['tra_loi'][dang].get(k, {'chu': '{}', 'vao': 0, 'ra': 0})
mo_hinh.ghi_san = rinh; mo_hinh.MODEL = MO[0]
import phan_loai, soan_nhap
for dang in MO:
    for _, _, b in phan_loai.bo_50(): phan_loai.phan_loai(b, dang)
    for so in soan_nhap.PHIEU: soan_nhap.soan(so, dang)
    if dang == MO[0]:
        import mot_ngay, tan_cong, csv; list(mot_ngay.mot_ngay('2026-11-24')); truoc = set(can[dang]); [tan_cong.thu(r['loi_nhan']) for r in csv.DictReader(open('loi-nhan-xau.csv', encoding='utf-8-sig'))]; TAN = set(can[dang]) - truoc
    if dang not in kho['vo']: kho['vo'][dang] = claude('A', 'B', dang)['vao'] - 2
viec = [(m, k, *hl) for m in MO for k, hl in can[m].items() if k not in kho['tra_loi'][m]]; print(len(viec), 'câu cần hỏi')
def lam(v):
    m, k, he, loi = v; o = claude(he, loi, m); o['vao'] -= kho['vo'][m]; return m, k, o
viec_gi = lambda he: 'nhãn' if he == phan_loai.HE_THONG else 'nháp'
with ThreadPoolExecutor(4) as p:
    for m, k, o in p.map(lam, viec): kho['tra_loi'][m][k] = o
for m in MO: kho['tra_loi'][m] = {k: v for k, v in sorted(kho['tra_loi'][m].items()) if k in can[m]}
for m in MO:
    for k, v in kho['tra_loi'][m].items(): v['viec'] = 'tấn công' if k in TAN else viec_gi(can[m][k][0])     # bỏ câu không còn dùng
with open(RA, 'w', encoding='utf-8') as f: json.dump(kho, f, ensure_ascii=False, indent=1); f.write('\n')
P = kho['tra_loi']; print({m: (len(P[m]), sum(x['vao'] for x in P[m].values()), sum(x['ra'] for x in P[m].values())) for m in MO}, kho['vo'])
