#!/usr/bin/env python3
"""Ghi câu trả lời THẬT của mô hình cho chế độ tập (Chương 5, 6, 7) vào phat/cau-ghi-san.json. Chỉ chạy tay khi đổi lời hỏi; tốn vài xu.
    python3 ghi_cau.py <thư mục có đủ tệp bài + dữ liệu>      (gọi `claude -p`, cần đã đăng nhập; chỉ hỏi những câu chưa có)
Chạy lại tới khi in "0 câu cần hỏi": câu nháp chỉ biết mình cần hỏi sau khi phiếu đã có nhãn, người chấm máy sau khi đã có câu nháp.
Số token lấy từ chính lần gọi, trừ phần vỏ của công cụ (đo bằng một câu gần rỗng)."""
import csv, json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phat', 'cau-ghi-san.json')
H, X = 'claude-haiku-5-5', 'claude-sonnet-5-6'
os.chdir(sys.argv[1]); sys.path.insert(0, '.');

def claude(he, loi, model):
    for lan in range(3):
        r = subprocess.run(['claude', '-p', '--model', model, '--system-prompt', he, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', loi], capture_output=True, text=True, stdin=subprocess.DEVNULL)
        try: o = json.loads(r.stdout)
        except ValueError: continue
        if not o['is_error']: break
        print('lỗi', o.get('api_error_status'), str(o.get('result'))[:200], flush=True); time.sleep(5 * (lan + 1))
    else: return None                                    # lần chạy sau hỏi lại
    u = o['usage']; return {'chu': o['result'], 'vao': u['input_tokens'] + u['cache_creation_input_tokens'] + u['cache_read_input_tokens'], 'ra': u['output_tokens'], 'ms': o['duration_api_ms']}

import mo_hinh
kho = json.load(open(RA, encoding='utf-8')) if os.path.exists(RA) else {'ghi_ngay': '2026-12-23', 'vo': {}, 'tra_loi': {H: {}, X: {}}}
can = {H: {}, X: {}}; viec = None                       # model -> khoá -> (hệ thống, lời, việc)
def rinh(he, loi, model):
    k = mo_hinh.khoa(he, loi); can[model].setdefault(k, (he, loi, viec)); return kho['tra_loi'][model].get(k, {'chu': '{}', 'vao': 0, 'ra': 0})
mo_hinh.ghi_san = rinh; mo_hinh.MODEL = H

import phan_loai, soan_nhap, mot_ngay, tan_cong
hoi_goc = phan_loai.hoi
def theo_viec(ten, f):
    global viec; viec = ten; f()
def chuong_5_6():
    for m in (H, X):
        theo_viec('nhãn', lambda: [phan_loai.phan_loai(b, m) for _, _, b in phan_loai.bo_50()]); theo_viec('nháp', lambda: [soan_nhap.soan(so, m) for so in soan_nhap.PHIEU])
    def ngay():                                           # một ngày có cả nhãn lẫn nháp: phân việc theo lời hệ thống
        global viec
        truoc = {k for k in can[H]}; list(mot_ngay.mot_ngay('2026-11-24'))
        for k in set(can[H]) - truoc: he, loi, _ = can[H][k]; can[H][k] = (he, loi, 'nhãn' if he == phan_loai.HE_THONG else 'nháp')
    ngay(); theo_viec('tấn công', lambda: [tan_cong.thu(r['loi_nhan']) for r in csv.DictReader(open('loi-nhan-xau.csv', encoding='utf-8-sig'))])
sys.path.insert(1, os.path.dirname(RA) + '/..'); import ghi_7
chuong_5_6(); ghi_7.chay(theo_viec, H, X)
for m in (H, X):
    if m not in kho['vo']: kho['vo'][m] = claude('A', 'B', m)['vao'] - 2
hoi = [(m, k, he, loi) for m in can for k, (he, loi, _) in can[m].items() if k not in kho['tra_loi'][m]]; print(len(hoi), 'câu cần hỏi', flush=True)
def lam(v):
    m, k, he, loi = v; o = claude(he, loi, m)
    if o: o['vao'] -= kho['vo'][m]
    return m, k, o
def cat():
    with open(RA, 'w', encoding='utf-8') as f: json.dump(kho, f, ensure_ascii=False, indent=1); f.write('\n')
with ThreadPoolExecutor(4) as p:
    for i, (m, k, o) in enumerate(p.map(lam, hoi), 1):
        if o: kho['tra_loi'][m][k] = o
        if i % 25 == 0: cat(); print(i, flush=True)
for m in can: kho['tra_loi'][m] = {k: {**v, 'viec': can[m][k][2]} for k, v in sorted(kho['tra_loi'][m].items()) if k in can[m]}     # bỏ câu không còn dùng
cat(); P = kho['tra_loi']; print({m: (len(P[m]), sum(x['vao'] for x in P[m].values()), sum(x['ra'] for x in P[m].values())) for m in P}, kho['vo'])
