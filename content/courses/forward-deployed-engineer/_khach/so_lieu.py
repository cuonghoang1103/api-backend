#!/usr/bin/env python3
"""Tính MỌI con số mà bài học nhắc tới, ghi ra ../_so.mjs. Bài viết {{ten}} chứ không gõ tay con số.
    python3 so_lieu.py <thư mục khach-co-trang>      (cạnh nó có vi-du.json do tao_du_lieu.py ghi)"""
import csv, importlib, json, os, sqlite3, sys
from collections import Counter
from datetime import datetime, timedelta
from statistics import mean, median
K = os.path.abspath(sys.argv[1]); GOC = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, f'{GOC}/bai'); os.chdir(K); sys.dont_write_bytecode = True
con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
q = lambda s, *a: con.execute(s, a).fetchall()
mot = lambda s, *a: q(s, *a)[0][0]
S = {}
sql = lambda f: q(open(f'{GOC}/bai/{f}', encoding='utf-8').read())

# phiếu, thời gian
S['phieu'] = mot('SELECT COUNT(*) FROM tickets'); S['ngay_lam'] = mot('SELECT COUNT(DISTINCT date(opened_at)) FROM tickets')
S['phieu_ngay'] = round(S['phieu'] / S['ngay_lam']); S['thu2'] = float([r[3] for r in sql('c15-theo-ngay.sql') if r[0] == '2-Mon'][0])
S['dong'], S['cho'], S['gio_dong'] = sql('c15-thoi-gian.sql')[0]
S['dong_17'] = dict(sql('c15-gio-dong.sql'))['17']; S['dong_16'] = dict(sql('c15-gio-dong.sql'))['16']; S['pct_dong_17'] = round(100 * S['dong_17'] / S['dong'])
S['hoi_lai'] = sql('c15-hoi-lai.sql')[0][0]
for k, n in q('SELECT channel, COUNT(*) FROM tickets GROUP BY 1'): S[f'kenh_{k}'] = n
S['pct_facebook'] = round(100 * S['kenh_facebook'] / S['phieu']); S['goi_toi_ngay'] = round(S['kenh_phone'] / S['ngay_lam'])
loai = dict(sql('c15-loai.sql')); S['loai_trong'], S['loai_khac'] = loai['(bo trong)'], loai['khác']

# đơn
tt = dict(sql('c05-trang-thai.sql')); S['so_trang_thai'] = len(tt); S['delivered'] = tt['DELIVERED']
S['da_giao_khac'] = sum(tt[k] for k in ('Đã giao', 'da giao', 'DA GIAO', 'Giao xong', 'delivered')); S['tx'] = mot('SELECT COUNT(*) FROM drivers'); S['don_tong'] = mot('SELECT COUNT(*) FROM orders')
S['da_giao_1'], S['da_giao_2'], S['da_giao_3'] = tt['da giao'], tt['DA GIAO'], tt['delivered']
shop = sql('c23-shop.sql'); S['shop_lon_don'], S['so_loai'] = shop[0][1], mot('SELECT COUNT(DISTINCT type) FROM tickets'); S['shop_lon'], S['shop_vy'], S['shop_ba'] = shop[0][2], shop[1][2], shop[2][2]; assert shop[1][0] == 'Shop Mỹ phẩm Vy'

# nối phiếu với đơn, lượt quét
S['ma_trong'], S['ma_trong_loi_nhan'] = sql('c16-ma-don.sql')[0][1:]; S['pct_ma_trong'] = round(100 * S['ma_trong'] / S['phieu'])
G = importlib.import_module('ghep_ma'); T = q('SELECT order_code, body FROM tickets')
S['noi_truoc'] = sum(a in G.don for a, _ in T); S['noi_sau'] = sum(G.tim_ma(a, b) is not None for a, b in T)
S['pct_noi_truoc'], S['pct_noi_sau'] = round(100 * S['noi_truoc'] / S['phieu']), round(100 * S['noi_sau'] / S['phieu'])
for kho, _, p in sql('c16-quet.sql'): S['quet_' + {'Bắc': 'bac', 'Nam': 'nam', 'Đông': 'dong'}[kho]] = float(p)
for k in ('bac', 'nam', 'dong'): S[f'quet_{k}_tron'] = round(S[f'quet_{k}'])
app = {(r[0], r[1]): r for r in sql('c16-app.sql')}
S['app_cu'], S['app_cu_don'], S['app_moi'] = app[('Đông', '1.4')][4], app[('Đông', '1.4')][3], app[('Đông', '2.3')][4]
S['app_noi_khac_min'], S['app_noi_khac_max'] = sorted(round(app[(k, '2.3')][4]) for k in ('Bắc', 'Nam'))
S['app_cu_tron'] = round(S['app_cu']); S['app_cu_tho'], S['app_moi_tho'] = f"{S['app_cu']:.2f}", f"{S['app_moi']:.2f}"; S['app_cu_don_tho'], S['app_moi_don_tho'] = str(S['app_cu_don']), str(app[('Đông', '2.3')][3])
S['don_them'] = round(S['app_cu_don'] * (S['app_moi'] - S['app_cu']) / 100); S['don_them_ngay'] = round(S['don_them'] / S['ngay_lam'])
td = sql('c16-tra-loi-duoc.sql'); S['hoi_don'] = sum(r[1] for r in td); S['tl_truoc'] = sum(r[2] for r in td); S['pct_tl_truoc'] = round(100 * S['tl_truoc'] / S['hoi_don'])
LOAI = ('hỏi đơn', 'giao trễ', 'Trễ', 'tre', 'late'); dem, cuoi = {}, Counter()
for luc, o, b in q(f'SELECT opened_at, order_code, body FROM tickets WHERE type IN {LOAI}'):
    ma = G.tim_ma(o, b); kho = mot('SELECT depot FROM orders WHERE code = ?', ma) if ma else '-'
    ev = ma and q('SELECT event FROM scan_events WHERE order_code = ? AND at <= ? AND julianday(?) - julianday(at) <= 1 ORDER BY at DESC LIMIT 1', ma, luc, luc)
    n, k = dem.get(kho, (0, 0)); dem[kho] = (n + 1, k + bool(ev)); cuoi['khong_ro' if not ma else ev[0][0] if ev else 'khong_quet'] += 1
S['tl'] = sum(k for _, k in dem.values()); S['pct_tl'] = round(100 * S['tl'] / S['hoi_don']); S['pct_khong_tl'] = 100 - S['pct_tl']
for a, b in (('bac', 'Bắc'), ('nam', 'Nam'), ('dong', 'Đông')): S[f'pct_tl_{a}'] = round(100 * dem[b][1] / dem[b][0])
hai = (dem['Bắc'][1] + dem['Nam'][1]) / (dem['Bắc'][0] + dem['Nam'][0]); S['tl_them'] = round(dem['Đông'][0] * hai) - dem['Đông'][1]
S['pct_tl_hai_kho'] = round(100 * hai); S['pct_tl_thay_may'] = round(100 * (S['tl'] + S['tl_them']) / S['hoi_don'])
for k, ev in (('q_kho', 'ARRIVED_DEPOT'), ('q_giao', 'DELIVERED'), ('q_dang', 'OUT_FOR_DELIVERY'), ('q_hong', 'FAILED'), ('q_khong', 'khong_quet'), ('q_ro', 'khong_ro')): S[k] = cuoi[ev]
S['cho_hoi_don'] = sql('c24-ket-qua.sql')[0][1]

# bấm giờ
Q = list(csv.DictReader(open('quan-sat-linh.csv', encoding='utf-8-sig'))); giay = lambda r, c='giay_tong': int(r[c]); tong = [giay(r) for r in Q]
mmss = lambda x: f'{round(x) // 60}:{round(x) % 60:02d}'
S['qs'] = len(Q); S['giay'] = round(mean(tong)); S['giay_tv'] = round(median(tong)); S['mmss'] = mmss(mean(tong)); S['giay_phut'], S['giay_le'] = round(mean(tong)) // 60, round(mean(tong)) % 60
for a, c in (('tim', 'giay_tim'), ('goi', 'giay_goi'), ('go', 'giay_go_tra_loi')): S[f'pct_{a}'] = round(100 * sum(giay(r, c) for r in Q) / sum(tong))
G1, G0 = [r for r in Q if giay(r, 'giay_goi')], [r for r in Q if not giay(r, 'giay_goi')]; D = [r for r in Q if r['viec'] == 'đơn ở đâu']
S['so_goi'] = len(G1); S['phut_goi'] = round(mean(map(giay, G1)) / 60); S['phut_khong_goi'] = round(mean(map(giay, G0)) / 60, 1); S['qs_don'] = len(D); S['giay_don'] = round(mean(map(giay, D)))
D1, D0 = [r for r in D if giay(r, 'giay_goi')], [r for r in D if not giay(r, 'giay_goi')]
S['giay_don_goi'], S['giay_don_khong_goi'] = round(mean(map(giay, D1))), round(mean(map(giay, D0)))
gia = [r for r in Q if r['viec'] == 'hỏi giá']; S['giay_gia'], S['so_gia'] = round(mean(map(giay, gia))), len(gia)
xong, cach = None, []
for r in Q:
    bd = datetime.fromisoformat(f"{r['ngay']} {r['gio']}")
    if xong and bd.date() == xong.date() and (bd - xong).total_seconds() > 600: cach.append((bd - xong).total_seconds() / 60)
    xong = bd + timedelta(seconds=giay(r))
S['cach_mo_hop'] = round(mean(cach)); S['phut_xu_ly'] = round(S['giay'] / 60, 1); S['phut_cho_mo'] = round(S['cho'] - S['giay'] / 60)
S['gio_cong'] = round(S['phieu_ngay'] * S['giay'] / 3600, 1); S['pct_ngay'] = round(100 * S['gio_cong'] / 32); S['pct_ngay_con'] = 100 - S['pct_ngay']

# nhãn, luật từ khoá
dung = {int(r['id']): r['loai_dung'] for r in csv.DictReader(open('dap-an-nhan-50-phieu.csv', encoding='utf-8-sig'))}
than = {i: mot('SELECT body FROM tickets WHERE id = ?', i) for i in dung}; n = sum(v == 'DON_O_DAU' for v in dung.values())
S['nhan_don'] = n; p = n / 50; sai = 1.96 * (p * (1 - p) / 50) ** .5; S['pct_nhan_don'] = round(100 * p); S['pct_nhan_khac'] = 100 - round(100 * p); S['sai_so'] = round(100 * sai); S['nhan_lo'], S['nhan_hi'] = round(100 * (p - sai)), round(100 * (p + sai))
for a, m in (('luat1', 'm_tu_khoa'), ('luat2', 'o_tu_khoa_2')):
    M = importlib.import_module(m); S[a] = sum(M.doan(than[i]) == l for i, l in dung.items())
S['luat2_sai'] = 50 - S['luat2']; M = importlib.import_module('m_tu_khoa')
S['luat_chuyen'] = sum(M.doan(than[i]) != l and 'chuyen' in M.bo_dau(than[i]) for i, l in dung.items())

# tiền
V = {}
for d in open(f'{GOC}/bai/gia_tri.py', encoding='utf-8'):
    if '=' in d and d[:1].isupper(): exec(d.split('#')[0], V)
assert (V['PHIEU_MOI_NGAY'], V['GIAY_MOI_PHIEU']) == (S['phieu_ngay'], S['giay_don_khong_goi']), 'gia_tri.py lệch số đo'
assert abs(V['TRA_LOI_DUOC'] - S['pct_tl'] / 100) < .03 and abs(V['TI_LE_HOI_DON'] - S['nhan_don'] / 50) < .08
S['giup_ngay'] = V['PHIEU_MOI_NGAY'] * V['TI_LE_HOI_DON'] * V['TRA_LOI_DUOC']; bot = S['giup_ngay'] * V['GIAY_MOI_PHIEU'] / 3600 * V['BOT_DUOC']
S['bot_gio'], S['bot_gio_tet'] = round(bot, 1), round(bot * 3, 1); dong = bot * 26 * V['LUONG_THANG'] / V['GIO_THANG']; S['tien_thang'] = round(dong / 1e6, 1); S['tien_le'] = round(dong); S['bot_tho'], S['tien_tho'] = f'{bot:.1f}', f'{dong / 1e6:.1f}'
S['doanh_thu_shop'] = round(40 * 26 * 20000 / 1e6); S['con_lai_shop'] = round(S['doanh_thu_shop'] * .2)
S['shop_gap'] = round(S['doanh_thu_shop'] * .2 / (dong / 1e6)); S['hoi_don_ngay'] = round(V['PHIEU_MOI_NGAY'] * V['TI_LE_HOI_DON']); S['goi_ai_thang'] = S['hoi_don_ngay'] * 26; S['tien_ai'] = round(S['goi_ai_thang'] * (3000 * 3 + 300 * 15) / 1e6, 1)

# ví dụ có thật
vd = json.load(open('../vi-du.json', encoding='utf-8')); S.update(don_vy=vd['don_vy'], don_mau=vd['don_mau'], phieu_mau=str(vd['phieu_mau']), phieu_vy_1=str(vd['phieu_vy'][0]), phieu_vy_2=str(vd['phieu_vy'][1]))
a, b = q('SELECT opened_at, first_reply_at FROM tickets WHERE id IN (?, ?) ORDER BY id', *vd['phieu_vy']); f = datetime.fromisoformat
S['vy_cho'] = round((f(b[0]) - f(a[0])).total_seconds() / 60); S['vy_ngay_that'] = int(mot('SELECT delivered_at FROM orders WHERE code = ?', vd['don_vy'])[8:10])
co = {int(c[2:]) for c in G.don}; dau = next(m for m in sorted(co) if m > 118000 and m + 1 in co and m + 2 not in co)     # ba mã liền nhau, hai mã có thật
S['don_ting'], S['don_dian'] = 'CT119233', 'CT119361'
for m_, so_p in ((S['don_ting'], 6079), (S['don_dian'], 6056)): assert m_ in q(f'SELECT body FROM tickets WHERE id = {so_p}')[0][0]
S['do_1'], S['do_2'], S['do_3'] = (f'CT{dau + k}' for k in range(3))
# chương 3: hồ sơ trùng, làm sạch, đối chiếu sổ COD
import shutil
for f_ in ('quy-doi-trang-thai.csv',): shutil.copy(f'{GOC}/bai/{f_}', K)
X, LS, DC, DS = (importlib.import_module(m) for m in ('shop_that', 'lam_sach', 'doi_chieu', 'doc_so'))
sdt = Counter(X.so_sach(r[0]) for r in q('SELECT phone FROM customers')); S['ho_so'], S['sdt'], S['shop_trung'] = sum(sdt.values()), len(sdt), sum(v > 1 for v in sdt.values())
S['dem_thang'], S['dem_nhan'], _ = (r[1] for r in sql('c32-nhan-doi.sql')); LS.lam_sach(); sc = sqlite3.connect('sach.db')
S['don_23'] = sc.execute("SELECT COUNT(*) FROM don WHERE tao_luc LIKE '2026-11-23%'").fetchone()[0]
for k, n in sc.execute('SELECT lower(trang_thai), COUNT(*) FROM don GROUP BY 1'): S[f'sach_{k}'] = n
ht = dict(sc.execute(DC.HE_THONG)); sc.close(); so_, tong_ = DS.doc_so(); ket = DC.doi_chieu(ht, [(r['ma'], r['tien']) for r in so_])
S['so_dong'], S['dc_lech'] = len(so_), round(abs(tong_ - sum(ht.values())) / 1e6, 1)
for k, ten in (('khop', 'khớp'), ('thieu0', 'gõ thiếu một số 0'), ('thap', 'thấp hơn, chưa rõ vì sao'), ('hai', 'nhập hai lần'), ('thua', 'sổ có, hệ thống chưa giao'), ('quen', 'hệ thống đã giao, sổ không có')):
    S[f'dc_{k}'] = len(ket[ten]); S[f'dc_{k}_tien'] = round(abs(sum(a - b for _, a, b in ket[ten])) / 1e6, 1)
S['dc_goc'] = round(sum(abs(a - b) for ds in ket.values() for _, a, b in ds) / 1e6, 1); S['dc_can_xem'] = sum(len(v) for t_, v in ket.items() if t_ not in ('khớp', 'hệ thống đã giao, sổ không có'))
os.environ['CHE_BI_MAT'] = 'chi-dung-de-hoc'; CH = importlib.import_module('che'); S['che_don'], S['che_sdt'] = CH.che('CT118007'), CH.che('0900 000 763')
vd_ = next(r for r in so_ if r['ma'] in ht and r['tien'] == ht[r['ma']] // 10); S['dc_vd_dong'], S['dc_vd_so'], S['dc_vd_he'] = vd_['dong'], vd_['tien'], ht[vd_['ma']]
for f_ in ('quy-doi-trang-thai.csv', 'sach.db'): os.remove(f_)
# chương 4: tải dịp Tết (gấp ba, giả định; mỗi phiếu thu chừng 2 giây, giả định)
import tempfile; tam_ = tempfile.mkdtemp(); shutil.copy(f'{GOC}/bai/quy-doi-trang-thai.csv', K); LS.lam_sach(ra=f'{tam_}/s.db'); os.remove('quy-doi-trang-thai.csv')
ng = [r[0] for r in sqlite3.connect(f'{tam_}/s.db').execute("SELECT COUNT(*) FROM don WHERE trang_thai = 'DA_GIAO' AND thu_ho > 0 AND giao_luc BETWEEN '2026-11-16' AND '2026-11-22' GROUP BY substr(giao_luc, 1, 10)")]
S['db_tien'] = sqlite3.connect(f'{tam_}/s.db').execute("SELECT SUM(thu_ho) FROM don WHERE kho = 'Nam' AND trang_thai = 'DA_GIAO' AND thu_ho > 0 AND giao_luc >= '2026-11-19' AND giao_luc < '2026-11-21'").fetchone()[0]
S['thu_ngay'] = round(sum(ng) / len(ng)); S['tet_thu'] = S['thu_ngay'] * 3; S['tet_phut'] = round(S['tet_thu'] * 2 / 60)
# chương 4: đọc từ kết quả chạy thật trong _ma.mjs (sinh_ma.py chạy trước)
OUT = json.loads(open(os.environ.get('FDE_RA', f'{GOC}/..') + '/_ma.mjs', encoding='utf-8').read().split('export const OUT = ')[1].rstrip().rstrip(';'))
import re
so_o = lambda f_: [int(x.replace('.', '')) for x in re.findall(r'\d[\d.]*', OUT[f_])]
S['gui_can'], can, S['gui_tho'], tho = so_o('gui_ngay_tho.py'); S['gui_thua'] = S['gui_tho'] - S['gui_can']; S['gui_can_tien'], S['gui_tho_tien'], S['gui_thua_tien'] = (round(x / 1e6, 1) for x in (can, tho, tho - can))
assert so_o('gui_an_toan.py') == [S['gui_can'], can, S['gui_can'], can]
S['db_cho1'], S['db_xong1'] = (int(x) for x in re.search(r"'cho': (\d+), 'xong': (\d+)", OUT['dong_bo.py']).groups()); NG = json.loads(open(f'{GOC}/phat/cau-ghi-san.json', encoding='utf-8').read())['tra_loi']; o_ = OUT['mot_ngay.py']
S['d_phieu'] = int(o_.split()[0]); S['d_luat'], S['d_mh'] = (int(re.search(f"'{k}': (\\d+)", o_)[1]) for k in ('luật', 'mô hình')); S['d_nhap'] = int(re.search(r'câu nháp: +(\d+)', o_)[1]); S['d_goi'] = int(re.search(r'bấm gửi.: (\d+)', o_)[1]); S['d_goi_thua'] = int(re.search(r'quét còn mới.: (\d+)', o_)[1]); S['d_goi_tong'] = S['d_goi'] + S['d_goi_thua']; S['d_hoi'] = S['d_mh'] + S['d_nhap']
S['m_luat'], S['m_mh'] = (int(re.search(f'^{k}: đúng (\\d+)', OUT['phan_loai.py'], re.M)[1]) for k in ('luật', 'mô hình'))
tt = re.findall(r'hỏi nhãn ([\d.]+) đồng, soạn nháp ([\d.]+) đồng\n +mỗi ngày ([\d.]+) đồng, mỗi tháng ([\d.]+) đồng, tháng Tết gấp ba ([\d.]+)', OUT['tinh_tien.py']); assert len(tt) == 2
for k, r in zip(('h', 's'), tt):
    S[f'g{k}_nhan'], S[f'g{k}_nhap'] = float(r[0]), float(r[1]); S[f'g{k}_ngay'], S[f'g{k}_thang'], S[f'g{k}_tet'] = (int(x.replace('.', '')) for x in r[2:])
S['m_lon'] = int(re.search(r'sonnet\S+ +(\d+)/', OUT['so_model.py'])[1]); S['hm_goi'] = 1000 // 12; S['ngay_hoi'] = round(54 * S['d_hoi'] / S['d_phieu']) if 'd_hoi' in S else None; S['g_lan'] = round(S['gs_thang'] / S['gh_thang']); S['hm_lan'] = int(re.search(r'sau (\d+) lần', OUT['han_muc.py'])[1]); S['dp_phieu'], S['dp_co'], S['dp_hoi'] = (int(x) for x in re.search(r'(\d+) phiếu, (\d+) có nháp, chỉ hỏi nhà cung cấp (\d+)', OUT['du_phong.py']).groups())
tc = OUT['tan_cong.py']; S['tc_tong'] = sum(not d.startswith(' ') for d in tc.split('\n')); S['tc_giu'], S['tc_linh'], S['tc_dung'] = (tc.count(x) for x in (': máy kiểm giữ lại', ': tới tay Linh', ': dừng trước khi')); assert S['tc_tong'] == S['tc_giu'] + S['tc_linh'] + S['tc_dung']
from math import comb as _c; S['d_sai_that'] = len(re.findall(r"'(?:nói lượt quét cũ|không nói rằng hệ thống)[^']*': (\d+)", o_)); _p = S['d_sai_that'] / S['d_nhap']; S['tu_dung_pct'] = round(100 * (1 - sum(_c(20, i) * _p ** i * (1 - _p) ** (20 - i) for i in range(3))))
# chương 7
def chia(k, i=0): return [tuple(map(int, x)) for x in re.findall(r'đúng (\d+)/(\d+)', OUT[k])][i]
S['e_bo'] = 300; S['e_sua'], S['e_khoa'] = chia('do_nhan.py')[1], chia('do_khoa')[1]; assert S['e_sua'] + S['e_khoa'] == S['e_bo'] == sum(1 for _ in open('bo-mau.csv', encoding='utf-8-sig')) - 1
for a_, k in (('1', 'do_nhan.py'), ('2', 'do_nhan_2'), ('k1', 'do_khoa_1'), ('k2', 'do_khoa'), ('ks', 'do_khoa_sonnet')):
    for i, c_ in enumerate(('luat', 'mh', 'gop')): S[f'e{a_}_{c_}'] = chia(k, i)[0]
rg = [int(x) for x in re.findall(r'riêng phần \S+: (\d+)/100', OUT['do_nhan.py'])]; S['e1_luat_kho'], S['e1_luat_ngau'], _, _, S['e1_kho'], S['e1_ngau'] = rg
m_ = re.search(r'(\d+) phiếu, giống nhau (\d+), tức (\d+)%; kappa ([\d.]+)', OUT['nguoi_nhan.py']); S['e_cap'], S['e_giong'], S['e_giong_pct'] = (int(m_[i]) for i in (1, 2, 3)); S['kp_nguoi'] = float(m_[4]); S['e_lech'] = S['e_cap'] - S['e_giong']; S['e_doa'] = int(re.search(r'(\d+) phiếu  Hạnh DON_O_DAU, Mai HUY_HOAN', OUT['nguoi_nhan.py'])[1])
for a_, k in (('n', 'cham_luat.py'), ('nk', 'cham_khoa')):
    for b_, x, y, z_ in re.findall(r'bản (\d), bộ \S+: (\d+)/(\d+) câu không lỗi, tức (\d+)%', OUT[k]): S[f'{a_}{b_}'], S[f'{a_}_tong'], S[f'{a_}{b_}_pct'] = int(x), int(y), int(z_)
ai = re.findall(r'thang (\d)  (\w+) +giống người +(\d+)%  kappa (-?[\d.]+)  bắt được (\d+)/(\d+) câu hỏng, tức \d+% tới \d+%  bắt oan (\d+)', OUT['cham_ai.py']); assert len(ai) == 12
for (t_, tc_, g_, k_, x, y, o_an), bo_ in zip(ai, ['s'] * 6 + ['k'] * 6): p_ = f"a{bo_}{t_}{'t' if tc_[0] == 'd' else 'h'}"; S[p_ + '_giong'], S['kp_' + p_], S[p_ + '_bat'], S[p_ + '_hong'], S[p_ + '_oan'] = int(g_), float(k_), int(x), int(y), int(o_an)
GM = {r['model']: r for r in csv.DictReader(open(f'{GOC}/bai/gia-mo-hinh.csv', encoding='utf-8-sig'))}; ch_ = [(x['vao'] * float(GM['claude-sonnet-5-6']['usd_vao']) + x['ra'] * float(GM['claude-sonnet-5-6']['usd_ra'])) / 1e6 * 26000 for x in NG['claude-sonnet-5-6'].values() if x['viec'] == 'chấm']; S['cham_dong'] = round(sum(ch_) / len(ch_))
assert f"{S['giay_don_khong_goi']} / 60" in open(f'{GOC}/bai/loi_dat.py', encoding='utf-8').read()
S['al_s'], S['al_s_hong'], S['al_k'], S['al_k_hong'] = (int(x) for c_ in re.findall(r'luật cho qua (\d+) trong (\d+)', OUT['cham_ai.py']) for x in c_); S['ak_lo'] = int(re.search(r'bắt được 3/3 câu hỏng, tức (\d+)%', OUT['cham_ai.py'])[1])
for k_, r_ in zip(('dung', 'hieu'), re.findall(r'giống nhau (\d+)/(\d+), tức (\d+)%; kappa ([\d.]+); câu bị chê: (\d+) và (\d+)', OUT['hai_nguoi_cham.py'])): S[f'h2_{k_}'], S['h2_tong'], S[f'h2_{k_}_pct'], S[f'kp_h2_{k_}'], S[f'h2_{k_}_a'], S[f'h2_{k_}_b'] = int(r_[0]), int(r_[1]), int(r_[2]), float(r_[3]), int(r_[4]), int(r_[5])
S['tr_trung'] = int(re.search(r'(\d+) trên 100 phiếu khoá', OUT['trung_cau.py'])[1]); S['tr_la'], S['tr_la_tong'], S['tr_la_lo'] = (int(x) for x in re.search(r'nhãn 2, câu lạ +đúng (\d+)/(\d+), tức (\d+)%', OUT['trung_cau.py']).groups())
S['cua_sua'], S['cua_hong'] = (int(x) for x in re.search(r'sửa được (\d+), làm hỏng (\d+)', OUT['cua.py']).groups()); S['cua4_ai'] = int(re.search(r'AI chấm là sai sự thật: (\d+)%', OUT['cua_4_ai'])[1]); S['cua4_hong'] = int(re.search(r'làm hỏng (\d+)', OUT['cua_4_luat'])[1]); S['cua4_loi'] = int(re.search(r'câu có lỗi: (\d+)%', OUT['cua_4_luat'])[1])
bc = [[x.strip() for x in d.split('|')] for d in OUT['bao_cao.py'].split('\n')]; S['b_phieu'] = int(OUT['hai_tuan.py'].split()[0])
for i, d in enumerate(x for x in bc if x[0] in ('tuần 1', 'tuần 2')): S[f'b{i + 1}_nhap'], S[f'b{i + 1}_nguyen'], S[f'b{i + 1}_bo'], S[f'b{i + 1}_sai'] = (int(d[j]) for j in (3, 4, 6, 7)); S[f'b{i + 1}_cho'] = float(d[2])
for ten, k in (('Bắc', 'bac'), ('Nam', 'nam'), ('Đông', 'dong')): S[f'b1_{k}'], S[f'b2_{k}'] = (float(d[3]) for d in bc if d[0] == ten)
S['kl_do'], S['kl_lo'], S['kl_hi'] = (int(x) for x in re.search(r'(\d+)/100: tỷ lệ thật nằm trong khoảng (\d+)% tới (\d+)%', OUT['loi_dat.py']).groups()); S['r_luat'] = int(re.search(r'bản 1  chỉ luật +precision +100%  recall +(\d+)%', OUT['loi_dat.py'])[1]); S['cua_tran'] = int(re.search(r'trần (\d+)%', OUT['cua.py'])[1]); S['cua_tinh_co'] = int(re.search(r'tình cờ mà được vậy: (\d+)%', OUT['cua.py'])[1])
S['b2_dong_sai'] = next(round(int(d[2]) * float(d[3]) / 100) for d in bc if d[:2] == ['Đông', 'tuần 2'])
S['l3_nghi'] = int(re.search(r'(\d+) trong \d+ câu có ít nhất', OUT['cham_ban_3.py'])[1])
# chương 8
for k, i in (('v_ngam_cau', 1), ('v_ngam_sai', 2)): S[k] = int(re.search(r'Cộng: (\d+) câu nháp, (\d+) câu', OUT['chay_ngam.py'])[i])
S['v_ngam_pct'], S['v_ngam_cao'] = (int(x) for x in re.search(r'sai (\d+)%, xấu nhất cũng (\d+)%', OUT['chay_ngam.py']).groups())
S['v_den'], S['v_den_chieu'] = (int(x) for x in re.findall(r'đã có (\d+) phiếu', OUT['8_su_co'])); S['v_hien_chieu'] = int(re.findall(r'hiện (\d+) phiếu\.', OUT['8_su_co'])[1]); S['v_sai'] = int(re.search(r'từng phiếu: (\d+)', OUT['8_su_co'])[1]); assert re.findall(r'hiện (\d+) phiếu\.', OUT['8_su_co'])[0] == '0'
S['v_dong_phut'] = int(re.search(r'Đông (\d+) phút', OUT['giam_sat.py'])[1]); S['v_tep'], S['v_kb'] = (int(x) for x in re.search(r'(\d+) tệp, (\d+) KB', OUT['8_goi_1_0']).groups()); S['v_khoa_hong'] = int(re.search(r'hỏng (\d+) trên', OUT['doi_khoa.py'])[1])
S['v_sdt_sot'] = int(re.search(r'cotrang.db.* (\d+) số điện thoại', OUT['tim_con_sot.py'])[1]); import bisect; S['v_tuoi'] = 0
for kho_ in ('Bắc', 'Nam', 'Đông'):                       # ba tuần cuối, giờ làm: quãng im lặng dài nhất của một kho
    v_ = [f(x[0]) for x in q('SELECT at FROM scan_events WHERE depot = ? ORDER BY at', kho_)]
    for n_ in range(9, 29):
        for p_ in range(9 * 60, 17 * 60, 15):
            t_ = datetime(2026, 11, n_) + timedelta(minutes=p_)
            if t_.weekday() < 6: S['v_tuoi'] = max(S['v_tuoi'], round((t_ - v_[bisect.bisect_right(v_, t_) - 1]).total_seconds() / 60))
# chương 9
for k_, ten_ in (('bac', 'Bắc'), ('nam', 'Nam'), ('dong', 'Đông')):
    r_ = re.search(rf'kho {ten_} +([\d.]+) +(\d+) trên +(\d+), tức (\d+)% +(\d+) trên +\d+, tức (\d+)%', OUT['9_hai']); S[f'p_{k_}_hoi'] = float(r_[1]); S[f'p_{k_}_cu'], S[f'p_{k_}_phieu'], S[f'p_{k_}_cu_pct'], S[f'p_{k_}_som'], S[f'p_{k_}_som_pct'] = (int(r_[i]) for i in (2, 3, 4, 5, 6))
S['p_som_tong'] = sum(S[f'p_{k_}_som'] for k_ in ('bac', 'nam', 'dong')); S['p_phieu_tong'] = sum(S[f'p_{k_}_phieu'] for k_ in ('bac', 'nam', 'dong')); S['p_som_pct'] = round(100 * S['p_som_tong'] / S['p_phieu_tong'])
S['n_ten'], S['n_ma'] = (int(x) for x in re.search(r'đọc được: (\d+) tên shop, (\d+) mã đơn', OUT['9_chuan_bi']).groups())
# chương 10
S['q_phieu'] = int(OUT['10_nam_tuan'].split()[0]); q_ = re.findall(r'^(\d\d)/\d\d +(\d+) +(\d+) +([\d.]+) +(\d+) +(\d+)% +(\d+)% +(\d+)% +(\d+)%', OUT['10_co_dung'], re.M); assert len(q_) == 5
for i_, r_ in enumerate(q_, 1): S[f'q{i_}_cho'], S[f'q{i_}_nguyen'], S[f'q{i_}_sai'], S[f'q{i_}_voi'], S[f'q{i_}_lai'] = float(r_[3]), *(int(r_[j]) for j in (5, 6, 7, 8)); S[f'q{i_}_nhin'] = S[f'q{i_}_nguyen'] - S[f'q{i_}_voi']; S[f'q{i_}_nhap'] = int(r_[2])
S['q_ngau'] = round(196 * (S['q1_nguyen'] / 100 * (1 - S['q1_nguyen'] / 100) / S['q1_nhap']) ** .5); assert max(S[f'q{i}_nguyen'] for i in range(1, 6)) == S['q2_nguyen'] and S['q5_nguyen'] - S['q1_nguyen'] <= S['q_ngau'] and S['q5_nhin'] < S['q1_nhin'] - 15      # bài 10.2 dựa vào ba điều này
g_ = re.findall(r'^\d\d/\d\d +([\d.]+) +([\d.]+) +([\d.]+)$', OUT['10_co_dung'], re.M); assert len(g_) == 5; S['q1_trua'], S['q4_trua'], S['q5_trua'], S['q5_sang'], S['q5_chieu'] = float(g_[0][1]), float(g_[3][1]), float(g_[4][1]), float(g_[4][0]), float(g_[4][2])
t_s = lambda ten, i: float(re.findall(r'[\d.]+', re.search(rf'^ *{ten}.*$', OUT['10_truoc_sau'], re.M)[0][34:])[i])
S['ts_cho'], S['ts_giua1'], S['ts_giua2'], S['ts_lai1'], S['ts_lai2'], S['ts_nguyen'], S['ts_nhin'] = t_s('phút chờ, trung bình', 1), t_s('phút chờ, phiếu đứng giữa', 0), t_s('phút chờ, phiếu đứng giữa', 1), t_s('hỏi lại', 0), t_s('hỏi lại', 1), round(t_s('câu nháp gửi nguyên', 0)), round(t_s('trong đó nhìn', 0)); assert t_s('phút chờ, trung bình', 0) == S['cho']
S['ts_phieu'] = int(re.search(r'đếm trên \d+ và (\d+)', OUT['10_truoc_sau'])[1])
for k_, ten_ in (('mang', 'MANG THEO'), ('sua', 'MANG THEO, SỬA VÀI CHỖ'), ('viet', 'VIẾT LẠI')): S[f'r_{k_}'], S[f'r_{k_}_dong'] = (int(x) for x in re.search(rf'^{ten_}: (\d+) tệp, (\d+) dòng', OUT['10_chung_rieng'], re.M).groups())
S['r_nghe'], S['r_goi'] = (int(x) for x in re.search(r'mang theo": (\d+)% .*?, (\d+)% khi', OUT['10_chung_rieng']).groups()); S['r_dong'] = int(re.search(r'từng dòng: (\d+)%', OUT['10_chung_rieng'])[1]); S['r_tep'] = S['r_mang'] + S['r_sua'] + S['r_viet']; S['bg_sai'] = int(re.search(r'(\d+) chỗ phải sửa', OUT['10_ban_giao_dau'])[1])
S['hen_gio'] = round(S['p_som_tong'] * S['phut_xu_ly'] / 60, 1)
# chương 11
S['x_lot'], S['x_tong'] = (int(x) for x in re.search(r'(\d+) trong (\d+) câu ra tới khách', OUT['11_truoc']).groups()); S['tq_tu'], S['tq_sua'], S['tq_hai'] = (int(x) for x in re.search(r'(\d+) từ quen, lấy từ (\d+) câu ở phần sửa và (\d+) câu', OUT['11_xay']).groups())
S['tq_oan'], S['tq_that'] = (int(x) for x in re.search(r'(\d+) trong (\d+) câu có từ lạ', OUT['11_do']).groups()); S['bd_chua'] = int(re.search(r'(\d+) chỗ có dữ liệu', OUT['11_ban_do'])[1]); S['x_chan'] = S['x_tong'] - S['x_lot']; S['x2_lot'], S['x2_tong'] = (int(x) for x in re.search(r'(\d+) trong (\d+) câu ra tới', OUT['11_sau_2']).groups()); S['x2_ho'] = int(OUT['11_ho'].split()[0]); S['x_cham'] = int(OUT['11_ho_cham'])
assert [re.findall(r'(\d+) · ([\d.]+)', d) for d in OUT['11_bao_gia'].splitlines() if '·' in d and re.search(r'\d · \d', d)] == [[('30', '1.2'), ('36', '1.4'), ('50', '2.0')], [('48', '1.2'), ('36', '0.9'), ('50', '1.2')], [('11', '1.2'), ('12', '1.3'), ('6', '0.7')], [('30', '1.2'), ('36', '1.4'), ('6', '0.2')]] and 'thứ Bảy 06/02 09:20' in OUT['11_han_lo'] and '23/02' in OUT['11_han_xoa'] and '05/03' in OUT['11_han_xoa']      # bài 11.3, 11.4 viết theo các số này
# chương 12
t_ = OUT['12_thep']; S['t_tho'], S['t_tan'], S['t_in'], S['t_kho'] = (float(x) for x in re.findall(r'kho thiếu +([\d.]+)%', t_)); S['t_dong_tan'], S['t_dong_in'], S['t_lo_cho'] = (int(re.search(m_, t_)[1]) for m_ in (r'\((\d+) dòng ghi bằng tấn', r'\((\d+) dòng\)', r'\((\d+) lô\)'))
c_ = re.findall(r'(-?[\d.]+)% \( *(\d+)\)', t_); assert len(c_) == 6; (S['t_ngay_a'], S['t_ngay_a_lo']), (S['t_ngay_b'], S['t_ngay_b_lo']), (S['t_ngay'], S['t_ngay_lo']), (S['t_dem_a'], S['t_dem_a_lo']), (S['t_dem_b'], S['t_dem_b_lo']), (S['t_dem'], S['t_dem_lo']) = ((float(a_), int(b_)) for a_, b_ in c_)
S.update({f'{k_}_c': f'{S[k_]:.2f}' for k_ in ('t_ngay_a', 't_ngay_b', 't_ngay', 't_dem_a', 't_dem_b', 't_dem')}); S['t_lech_b'] = int(re.search(r'cân B:  lô nhẹ +(\d+) kg +lô nặng +(\d+) kg', t_)[1]); assert re.search(r'cân A:  lô nhẹ +0 kg +lô nặng +0 kg', t_) and re.search(r'cân B:  lô nhẹ +18 kg +lô nặng +18 kg', t_) and S['t_dem'] > 3 * S['t_ngay'] and abs(S['t_dem_b'] - S['t_ngay_b']) < .3 and abs(S['t_dem_a']) < .05 and abs(S['t_ngay_a']) < .05      # bài 12.3 dựa vào các điều này
S['t_dem_b_pct'], S['t_ngay_b_pct'] = round(100 * S['t_dem_b_lo'] / S['t_dem_lo']), round(100 * S['t_ngay_b_lo'] / S['t_ngay_lo']); S['t_lo'] = S['t_dem_lo'] + S['t_ngay_lo']
S['chuot_phut'] = round(S['d_phieu'] * 4 * 3 / 60); S['chuot_tuan'] = round(S['d_phieu'] * 4 * 3 / 60 * 6)
S['hd_thu_lai'] = int(re.search(r'một lần: (\d+)', OUT['hang_doi.py'])[1]); S['db_don'] = int(re.search(r'khớp +(\d+)', OUT['dong_bo.py'])[1])
with open(os.environ.get('FDE_RA', f'{GOC}/..') + '/_so.mjs', 'w', encoding='utf-8') as o:
    o.write('/** SINH TỰ ĐỘNG bởi _khach/so_lieu.py từ bộ dữ liệu Cò Trắng. Đừng sửa tay: bài gọi bằng {{tên}}. */\nexport const SO = ' + json.dumps(S, ensure_ascii=False, indent=1) + ';\n')
print(len(S), 'con số')
