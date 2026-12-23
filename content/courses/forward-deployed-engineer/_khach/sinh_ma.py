#!/usr/bin/env python3
"""Chạy thật mọi câu SQL và script trong bai/ trên bộ dữ liệu, ghi mã + kết quả vào ../_ma.mjs để bài học in ra. Không sửa tay _ma.mjs.
    python3 sinh_ma.py <thư mục khach-co-trang đã đóng gói>"""
import json, os, shutil, socket, sqlite3, subprocess, sys
GOC = os.path.dirname(os.path.abspath(__file__)); K = os.path.abspath(sys.argv[1]); assert os.path.exists(f'{K}/cotrang.db'), f'{K} không phải thư mục khach-co-trang đã đóng gói'; CODE, OUT = {}, {}
os.environ['CHE_BI_MAT'] = 'chi-dung-de-hoc'   # khoá để học, bài 3.6 in ra
def don_rac():                                  # tệp do các chương trình ghi ra; còn sót từ lần trước là kết quả sai
    for f in ('nhan-cua-toi.csv', 'sach.db', 'cho-chi-tam.csv', 'viec.db', 'da-xu-ly.json', 'dong-bo.db', 'mau.json', 'han-muc.json', 'da-tieu.json', 'nhap-2026-11-24.json', 'tu_khoa.py', 'duyet.db', 'hai-nguoi.db', 'so-mo-khoa.csv', 'duyet-2-tuan.csv', 'bao-cao.db'):
        if os.path.exists(f'{K}/{f}'): os.remove(f'{K}/{f}')
don_rac(); [os.environ.pop(x, None) for x in ('FDE_MO_HINH', 'LLM_MODEL')]
shutil.copytree(f'{GOC}/phat/quy-dinh', f'{K}/quy-dinh', dirs_exist_ok=True); shutil.copy(f'{GOC}/phat/cau-ghi-san.json', K); shutil.copy(f'{GOC}/phat/cham-chuan.csv', K)
shutil.copy(f'{GOC}/bai/o_tu_khoa_2.py', f'{K}/tu_khoa.py')              # bản 2 của tu_khoa.py, bài 2.2
for f in sorted(os.listdir(f'{GOC}/bai')):
    if not f.endswith(('.sql', '.py', '.csv', '.html', '.js')): continue
    p = f'{GOC}/bai/{f}'; CODE[f] = open(p, encoding='utf-8').read().rstrip()
    if f.endswith(('.py', '.csv', '.html', '.js')): shutil.copy(p, K)
CAN_MAY = {'do_api.py', 'gui_ngay_tho.py', 'gui_an_toan.py', 'hoi_su_kien.py', 'hang_doi.py', 'odoo_jira.py', 'dong_bo.py'}
KHONG_CHAY = {'chi-doc.sql', 'thu_lui.py', 'ke_toan.py', 'mo_hinh.py', 'kho_duyet.py', 'trang_duyet.py', 'vi_sao.py', 'bo_mau.py', 'bo_nhap.py', 'soan_nhap_2.py', 'thong_ke.py',
              'hoi_may.py', 'dong_goi.py', 'cai_dat.py', 'van_hanh.py', 'cat_csdl.py', 'soan_ngay.py', 'phieu_doi.py', 'thu_so_tay.py', 'thu_nhat_ky.py', 'dong_ho.py', 'su_co.py',      # Chương 8: sinh_8.py chạy
              'do_loi_noi.py', 'chuan_bi_demo.py', 'ba_nguoi_doc.py', 'hai_phong.py', 'sua_gi.py',      # Chương 9: sinh_9.py chạy
              'thu_huong_dan.py', 'phieu_tap.py', 'nam_tuan.py', 'co_dung.py', 'truoc_sau.py', 'ban_giao.py', 'chep_noi_hai.py', 'chung_rieng.py',      # Chương 10: sinh_10.py chạy
              'tu_quen.py', 'bi_chiem.py', 'ban_do_du_lieu.py', 'bao_gia.py', 'han_luat.py',      # Chương 11: sinh_11.py chạy
              'thep.py', 'bo_ten.py', 'phi_1.py', 'phi_2.py'}      # Chương 12: sinh_12.py chạy
MCP = [{'jsonrpc': '2.0', 'id': 1, 'method': 'initialize', 'params': {'protocolVersion': '2025-06-18', 'capabilities': {}, 'clientInfo': {'name': 'thu', 'version': '1'}}}, {'jsonrpc': '2.0', 'method': 'notifications/initialized'},
       {'jsonrpc': '2.0', 'id': 2, 'method': 'tools/list'}, {'jsonrpc': '2.0', 'id': 3, 'method': 'tools/call', 'params': {'name': 'tra_don', 'arguments': {'ma': 'CT120750', 'luc': '2026-11-24 13:41:08'}}}]
def cong_trong():
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); return s.getsockname()[1]
def chay_may(lenh, vao=None, can_may=True):
    """Chạy một chương trình; can_may: mỗi lần một phần mềm giả mới tinh, cổng riêng."""
    may = None; env = {**os.environ, 'FDE_CONG': str(cong_trong())}
    if can_may: may = subprocess.Popen(['python3', f'{GOC}/phat/ke-toan/he_thong_gia.py'], env=env, stdout=subprocess.PIPE); may.stdout.readline()
    try: r = subprocess.run(lenh, cwd=K, capture_output=True, text=True, env=env, input=vao)
    finally:
        if may: may.kill(); may.wait(); may.stdout.close()
    assert r.returncode == 0 or lenh[1] == 'cua.py' and r.stdout.count('KHÔNG cho lên'), (lenh, r.stderr)      # cửa chặn lại thì thoát với mã 1
    return r.stdout.rstrip()
THU_TU = ['lam_sach.py', 'mot_ngay.py', 'hai_tuan.py']                       # chạy trước: ghi sach.db cho các tệp sau
NANG = 'SELECT COUNT(*) FROM orders a, orders b, orders c'
for f in THU_TU + [x for x in CODE if x not in THU_TU and not x.endswith(('.csv', '.html', '.js')) and x not in KHONG_CHAY]:   # chi-doc.sql: cho PostgreSQL, đã thử trên PGlite
    lenh = ['python3', 'hoi.py', f'{GOC}/bai/{f}'] if f.endswith('.sql') else ['python3', f] + ([NANG] if f == 'hoi_gioi_han.py' else [])
    OUT[f] = chay_may(lenh, '\n'.join(json.dumps(x) for x in MCP) + '\n' if f == 'mcp_tra_don.py' else None, f in CAN_MAY)
# Lab 4: phần mềm kế toán khởi động lại từ bản sao trống, còn hàng đợi của mình vẫn ghi "xong"
OUT['dong_bo_lech'] = chay_may(['python3', 'dong_bo.py'])
os.remove(f'{K}/viec.db'); OUT['hang_doi_tat'] = chay_may(['python3', 'hang_doi.py'], can_may=False)      # phần mềm kế toán đang tắt
# Lab 5: nhà cung cấp không trả lời, phiếu vẫn phải đủ
open(f'{K}/han-muc.json', 'w').write('{"dong_moi_ngay": 1000}'); os.environ.update(FDE_MO_HINH='that', LLM_URL='http://127.0.0.1:9', LLM_KHOA='x'); OUT['mot_ngay_tat'] = chay_may(['python3', 'mot_ngay.py'], can_may=False); os.environ.pop('FDE_MO_HINH')
# Chương 7: cùng chương trình, khác bộ và khác bản
for ten, lenh in {'do_nhan_2': 'do_nhan.py sua 2', 'do_khoa_1': 'do_nhan.py khoa 1', 'do_khoa': 'do_nhan.py khoa 2', 'cham_1': 'cham_luat.py sua 1', 'cham_khoa': 'cham_luat.py khoa 1 3', 'cua_4': 'cua.py 3 4', 'cua_4_ai': 'cua.py 3 4 hoi-ai', 'cua_4_luat': 'cua.py 3 4 hua-som', 'cua_3_ai': 'cua.py 2 3 hua-som hoi-ai'}.items(): OUT[ten] = chay_may(['python3', *lenh.split()])
os.environ['LLM_MODEL'] = 'claude-sonnet-5-6'; OUT['do_khoa_sonnet'] = chay_may(['python3', 'do_nhan.py', 'khoa', '1']); os.environ.pop('LLM_MODEL')
# phần mềm ngoài: chạy tay một lần, lưu câu trả lời thật ở that/, ở đây chỉ kiểm nó còn khớp với chương trình
OUT['mcp_that'] = open(f'{GOC}/that/mcp-inspector-2.13.0.txt', encoding='utf-8').read().rstrip()
assert json.loads(OUT['mcp_that'])['content'] == json.loads(OUT['mcp_tra_don.py'].split('\n')[-1])['result']['content'], 'chạy lại mcp inspector'
import sinh_8, sinh_9, sinh_10, sinh_11, sinh_12; OUT.update(sinh_8.chay(K)); OUT.update(sinh_9.chay(K)); OUT.update(sinh_10.chay(K)); OUT.update(sinh_11.chay(K)); OUT.update(sinh_12.chay(K)); OUT['8_may_linux'] = open(f'{GOC}/that/may-linux.txt', encoding='utf-8').read().split('1. hoi_may.py\n')[1].split('\n   (')[0]
for f in sorted(os.listdir(f'{GOC}/bai')):
    if f.endswith('.md'): CODE[f] = open(f'{GOC}/bai/{f}', encoding='utf-8').read().rstrip()
CODE['tai-lieu-api-2016.md'] = open(f'{GOC}/phat/ke-toan/tai-lieu-api-2016.md', encoding='utf-8').read().rstrip()
for f in CODE:
    if f.endswith(('.py', '.csv', '.html', '.js')): os.remove(f'{K}/{f}')
shutil.rmtree(f'{K}/__pycache__', ignore_errors=True)
la = f'{K}/la'; os.makedirs(la); shutil.copy(f'{K}/cotrang.db', la)      # sáng hôm sau app cũ ghi một trạng thái lạ: phép kiểm phải đỏ
for f in CODE:
    if f.endswith(('.py', '.csv', '.html', '.js')): shutil.copy(f'{GOC}/bai/{f}', la)
c = sqlite3.connect(f'{la}/cotrang.db'); c.execute("UPDATE orders SET status = 'Giao rồi' WHERE code IN ('CT118007', 'CT118008')"); c.commit(); c.close()
OUT['kiem_sang_la'] = subprocess.run(['python3', 'kiem_sang.py'], cwd=la, capture_output=True, text=True).stdout.rstrip()
shutil.copy(f'{K}/cotrang.db', f'{la}/ngay-mai.db')                      # Lab 3, việc 4: một số tiền 99 triệu
c = sqlite3.connect(f'{la}/ngay-mai.db'); c.execute("UPDATE orders SET cod_amount = '99000000' WHERE code = 'CT118007'"); c.commit(); c.close()
OUT['kiem_sang_tien'] = subprocess.run(['python3', 'kiem_sang.py', 'ngay-mai.db', 'thu.db'], cwd=la, capture_output=True, text=True).stdout.rstrip()
assert not os.path.exists(f'{la}/thu.db') and not os.path.exists(f'{la}/sach.db'); shutil.rmtree(la)
don_rac()
r = subprocess.run(['python3', 'hoi.py', 'DELETE FROM tickets'], cwd=K, capture_output=True, text=True); OUT['xoa'] = r.stderr.strip()
r = subprocess.run(['python3', 'hoi.py', 'SELECT channel, COUNT(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC'], cwd=K, capture_output=True, text=True); OUT['kenh'] = r.stdout.rstrip()
with open(os.environ.get('FDE_RA', f'{GOC}/..') + '/_ma.mjs', 'w', encoding='utf-8') as o:
    o.write('/** SINH TỰ ĐỘNG bởi _khach/sinh_ma.py: mã và kết quả CHẠY THẬT trên bộ dữ liệu Cò Trắng. Đừng sửa tay. */\n')
    o.write(f'export const CODE = {json.dumps(CODE, ensure_ascii=False, indent=1)};\nexport const OUT = {json.dumps(OUT, ensure_ascii=False, indent=1)};\n')
print(len(CODE), 'tệp chạy xong')
