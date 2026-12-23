#!/usr/bin/env python3
"""Tạo bộ dữ liệu của KHÁCH GIẢ LẬP "Chuyển phát Cò Trắng" cho khoá Forward Deployed Engineer.

Mọi tên người, số điện thoại, công ty đều bịa (số bắt đầu 0900000 không ai dùng). Chỉ dùng thư viện chuẩn, hạt giống cố định
nên chạy bao nhiêu lần cũng ra đúng một bộ.   python3 tao_du_lieu.py <thư mục ra>

Dữ liệu bừa bộn CÓ CHỦ Ý, giống thứ hay gặp ở khách thật:
  1. trạng thái đơn viết đủ kiểu (app cũ, app mới, người gõ tay)      5. phiếu thiếu mã đơn, mã nằm lẫn trong lời nhắn
  2. hai kiểu ngày giờ trong cùng một cột                             6. một khách hỏi hai lần qua hai kênh
  3. kho Đông không quét lúc giao                                     7. phiếu bị đóng hàng loạt cuối ngày
  4. cột "loại phiếu" bỏ trống hoặc ghi tuỳ hứng                      8. một cửa hàng có hai, ba hồ sơ; sổ COD Excel lệch hệ thống
"""
import csv, json, os, random, re, sqlite3, sys, unicodedata, zipfile
from datetime import datetime, timedelta
from xml.sax.saxutils import escape

R = random.Random(20261102)
RA = sys.argv[1] if len(sys.argv) > 1 else 'khach-co-trang'
os.makedirs(RA, exist_ok=True)
NGAY = [datetime(2026, 11, 2) + timedelta(d) for d in range(27)]
NGAY = [d for d in NGAY if d.weekday() != 6]                       # làm thứ Hai tới thứ Bảy, 2–28/11/2026

HO = 'Nguyễn Trần Lê Phạm Hoàng Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý'.split()
TEN = 'An Bình Chi Duy Giang Hà Hải Hiếu Hoa Hùng Hương Khang Lan Long Minh My Nam Nga Ngọc Nhung Phong Phương Quân Quỳnh Sơn Thảo Thành Trang Trung Tú Tuấn Uyên Vân Yến'.split()
DEM = 'Thị Văn Minh Ngọc Thanh Đức Hữu Kim'.split()
QUAN = {'Bắc': ['Gò Vấp', 'Quận 12', 'Hóc Môn', 'Tân Bình'], 'Nam': ['Quận 7', 'Nhà Bè', 'Quận 8', 'Bình Chánh'], 'Đông': ['Thủ Đức', 'Quận 9', 'Bình Thạnh', 'Dĩ An']}
HANG = ['Áo', 'Quần', 'Giày', 'Mỹ phẩm', 'Mỹ phẩm', 'Phụ kiện', 'Phụ kiện', 'Sách', 'Bánh', 'Trà', 'Đồ chơi', 'Đồ chơi', 'Gốm']


def nguoi():
    return f'{R.choice(HO)} {R.choice(DEM)} {R.choice(TEN)}'


def khong_dau(s):
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('đ', 'd').replace('Đ', 'D')


def so_dt(n):
    s = f'0900000{n % 1000:03d}'
    return R.choice([s, s, f'{s[:4]} {s[4:7]} {s[7:]}', f'+84{s[1:]}', f'{s[:4]}.{s[4:7]}.{s[7:]}'])


def so_goc(s):
    return re.sub(r'\D', '', s)[-3:]


def ghi_gio(t, kieu):
    return t.strftime('%Y-%m-%d %H:%M:%S') if kieu == 'moi' else t.strftime('%d/%m/%Y %H:%M')


# ── khách gửi hàng (cửa hàng), có hồ sơ trùng ─────────────────────────────────
customers = []
for i in range(1, 131):
    t = R.choice(TEN); ten = f'{R.choice(["Shop", "Tiệm", "Cửa hàng"])} {R.choice(HANG)} {t}'
    customers.append([i, ten, so_dt(i), R.choice(sum(QUAN.values(), [])), ghi_gio(datetime(2026, R.randint(1, 9), R.randint(1, 28), 9, 0), R.choice(['moi', 'cu']))])
for goc in R.sample(customers[:], 17):                             # hồ sơ trùng: cùng cửa hàng, tên viết khác
    ten = R.choice([goc[1].upper(), khong_dau(goc[1]), goc[1] + ' (mới)', goc[1].replace('Shop', 'SHOP').replace('Tiệm', 'tiem')])
    customers.append([len(customers) + 1, ten, so_dt(goc[0]), goc[3], ghi_gio(datetime(2026, 10, R.randint(1, 28), 10, 0), 'moi')])

# Hai khách lớn mà anh Dũng và chị Vy nhắc trong phỏng vấn phải CÓ THẬT trong dữ liệu: chừng 40 và chừng 25 đơn mỗi ngày.
_lon, _vy = [c for c in customers[:130] if so_goc(c[2]) not in {so_goc(x[2]) for x in customers[130:]} and 'Phụ kiện' in c[1]][0], [c for c in customers[:130] if so_goc(c[2]) not in {so_goc(x[2]) for x in customers[130:]} and 'Mỹ phẩm' in c[1]][0]
_lon[1], _vy[1] = 'Shop Phụ kiện An Khang', 'Shop Mỹ phẩm Vy'

drivers = []
for i in range(1, 29):
    kho = ['Bắc', 'Nam', 'Đông'][i % 3]
    drivers.append([i, nguoi(), kho, so_dt(500 + i), '1.4' if kho == 'Đông' and R.random() < .8 else '2.3'])
theo_kho = {k: [d for d in drivers if d[2] == k] for k in QUAN}

DA_GIAO = ['DELIVERED'] * 12 + ['Đã giao'] * 5 + ['DA GIAO', 'da giao', 'Giao xong', 'delivered']
DANG_GIAO = ['OUT_FOR_DELIVERY'] * 8 + ['Đang giao'] * 4 + ['dang giao', 'Đi giao']
HOAN = ['RETURNED'] * 6 + ['Hoàn', 'hoan hang', 'Trả lại']
HUY = ['CANCELLED'] * 5 + ['Huỷ', 'HUY', 'hủy']

orders, scans, that = [], [], {}
ma = 110200
for ngay in NGAY:
    for _ in range(R.randint(270, 330)):
        ma += R.randint(1, 3); code = f'CT{ma}'
        tao = ngay + timedelta(minutes=R.randint(7 * 60, 19 * 60)); kho = R.choices(['Bắc', 'Nam', 'Đông'], [38, 34, 28])[0]
        tx = R.choice(theo_kho[kho]); kh = R.choice(customers); kieu = 'cu' if R.random() < .27 else 'moi'
        hen = tao + timedelta(days=R.choice([1, 1, 1, 2])); so = R.random()
        kq = 'giao' if so < .885 else 'hoan' if so < .945 else 'huy' if so < .975 else 'mat'
        tre = R.random() < (.27 if kho == 'Đông' else .13)
        toi = hen.replace(hour=R.randint(9, 18), minute=R.randint(0, 59)) + timedelta(days=R.choice([1, 1, 2, 3]) if tre else 0)
        cod = R.choice([0, 0, 1, 1, 1, 1]) * R.randint(8, 220) * 5000
        het = datetime(2026, 11, 28, 18, 0)
        if kq == 'huy': tt = R.choice(HUY); xong = None
        elif toi > het or kq == 'mat': tt = R.choice(DANG_GIAO); xong = None
        elif kq == 'hoan': tt = R.choice(HOAN); xong = toi
        else: tt = R.choice(DA_GIAO); xong = toi
        ghi = R.choice([''] * 12 + ['gọi trước khi giao', 'hàng dễ vỡ', 'giao giờ hành chính', 'để bảo vệ', 'KH đổi địa chỉ, xem zalo', 'goi 2 lan khong nghe'])
        orders.append([code, ghi_gio(tao, kieu), kh[0], nguoi(), so_dt(R.randint(0, 999)), R.choice(QUAN[kho]), kho, tx[0],
                       f'{cod:,}'.replace(',', '.') + 'đ' if kieu == 'cu' else str(cod), tt, hen.strftime('%Y-%m-%d'), ghi_gio(xong, kieu) if xong else None, ghi])
        them = lambda ev, t: scans.append([len(scans) + 1, code, ev, kho, t.strftime('%Y-%m-%d %H:%M:%S')])
        if kq != 'huy':
            them('PICKED_UP', tao + timedelta(minutes=R.randint(40, 300)))
            if R.random() < .97: them('ARRIVED_DEPOT', tao + timedelta(minutes=R.randint(320, 700)))
            # app 1.4 của kho Đông hay treo ở màn hình quét: tài xế bỏ qua, cuối ngày điều phối sửa trạng thái bằng tay
            bo_quet = R.random() < (.71 if tx[4] == '1.4' else .05)
            if not bo_quet and toi - timedelta(hours=3) < het:
                them('OUT_FOR_DELIVERY', toi.replace(hour=max(7, toi.hour - R.randint(1, 3))))
                if xong: them('DELIVERED' if kq == 'giao' else 'FAILED', toi)
        that[code] = dict(kho=kho, kh=kh, tao=tao, hen=hen, toi=toi, xong=xong, kq=kq, tre=tre, cod=cod)
R3 = random.Random(77)                                             # hạt giống riêng: đổi chủ đơn mà không xê dịch các số khác
for ngay in NGAY:
    trong_ngay = [o for o in orders if that[o[0]]['tao'].date() == ngay.date()]
    n1, n2 = R3.randint(36, 44), R3.randint(22, 28); chon = R3.sample(trong_ngay, n1 + n2)
    for o_, kh in [(x, _lon) for x in chon[:n1]] + [(x, _vy) for x in chon[n1:]]: o_[2] = kh[0]; that[o_[0]]['kh'] = kh
scans.sort(key=lambda s: s[4])
for i, s in enumerate(scans, 1): s[0] = i

# ── phiếu hỗ trợ ───────────────────────────────────────────────────────────────
MAU = {
    'DON_O_DAU': ['Đơn {m} của mình tới đâu rồi ạ?', 'Shop ơi đơn {m} hẹn hôm qua mà chưa thấy giao', 'Cho mình hỏi đơn {m} khi nào giao vậy', 'Khách bên mình hối quá, đơn {m} sao chưa giao',
                  'Đơn {m} trễ 2 ngày rồi, bên mình kiểm tra giúp với', 'Kiểm tra giúp đơn {m}, app báo đang giao từ sáng tới giờ', 'Tài xế có giao đơn {m} hôm nay không ạ', 'Mình gọi tài xế không nghe máy, đơn {m} đâu rồi',
                  'Đơn {m} thấy ghi đã giao mà khách nói chưa nhận được', 'Sao đơn {m} nằm ở kho hoài vậy', 'Đơn hàng giao tới đâu rồi? Mã {m}', 'Hôm nay có giao không, mình đợi cả buổi sáng rồi. {m}'],
    'COD': ['Tiền COD đơn {m} chưa thấy về tài khoản', 'Đối soát tuần này thiếu tiền đơn {m}', 'Cho hỏi khi nào chuyển tiền thu hộ', 'Đơn {m} thu khách {c} mà sao đối soát ghi khác', 'Shop mình chưa nhận được COD từ thứ Hai',
            'Kiểm tra lại COD {m}, bên mình tính ra lệch'],
    'DOI_DIA_CHI': ['Đổi địa chỉ đơn {m} sang {q} giúp mình', 'Khách đổi số điện thoại nhận, đơn {m}', 'Đơn {m} giao tới công ty giúp mình, đừng giao nhà', 'Cho mình dời đơn {m} qua ngày mai được không', 'Đổi giờ giao đơn {m} sau 18h nha'],
    'HU_HONG_MAT': ['Đơn {m} khách nhận bị móp hộp, vỡ 2 cái ly', 'Hàng đơn {m} bị ướt hết, giải quyết sao đây', 'Đơn {m} mất hàng rồi phải không, 5 ngày không có tin', 'Khách báo thiếu 1 món trong đơn {m}'],
    'HUY_HOAN': ['Huỷ đơn {m} giúp mình', 'Khách không lấy nữa, hoàn đơn {m} về shop nhé', 'Đơn {m} hoàn về chưa vậy', 'Mình muốn huỷ đơn mới tạo lúc sáng'],
    'BANG_GIA': ['Cho mình xin bảng giá giao nội thành', 'Phí giao đi {q} bao nhiêu vậy', 'Gửi 50 đơn một ngày có giảm giá không', 'Bên mình có giao hàng đông lạnh không'],
    'KHAC': ['Cảm ơn bạn nhé, nhận được rồi', 'Tài xế nói chuyện thô lỗ quá, đơn {m}', 'Cho mình xin hoá đơn tháng 10', 'App không đăng nhập được', 'ok'],
}
TI_LE = {'DON_O_DAU': 44, 'COD': 17, 'DOI_DIA_CHI': 11, 'HUY_HOAN': 9, 'HU_HONG_MAT': 8, 'BANG_GIA': 6, 'KHAC': 5}
LOAI = {'DON_O_DAU': ['giao trễ', 'Trễ', 'tre', 'hỏi đơn', 'late'], 'COD': ['COD', 'cod', 'tiền', 'thu hộ'], 'DOI_DIA_CHI': ['đổi đc', 'Đổi địa chỉ', 'khác'], 'HU_HONG_MAT': ['hư hỏng', 'mất hàng', 'khiếu nại'],
        'HUY_HOAN': ['huỷ', 'hoàn', 'khác'], 'BANG_GIA': ['báo giá', 'khác'], 'KHAC': ['khác', 'khiếu nại']}
AGENTS = ['Linh', 'Mai', 'Phúc', 'Ngân']


def lam_xau(s):
    if R.random() < .34: s = khong_dau(s)
    if R.random() < .30: s = s.lower().replace('ct1', 'CT1' if R.random() < .5 else 'ct1')
    for a, b in ((' không', ' ko'), (' được', ' đc'), (' khong', ' ko'), (' duoc', ' dc')):
        if R.random() < .4: s = s.replace(a, b)
    return R.choice(['', '', '', 'alo ', 'Dạ ', 'Shop ơi ']) + s + R.choice(['', '', '', '!!', ' ạ', ' nha', ' ?'])


ma_theo_ngay = {}
for code, t in that.items(): ma_theo_ngay.setdefault(t['tao'].date(), []).append(code)
tickets, vang = [], []


def them_phieu(luc, kenh, loai, code, viet_ma):
    t = that.get(code); body = lam_xau(R.choice([m for m in MAU[loai] if (code is None) == ('{m}' not in m)] or MAU[loai]))
    m = code if code and viet_ma else ''
    body = re.sub(r'\s+', ' ', body.replace('{m}', m).replace('{M}', m).replace('{c}', f"{(t or {'cod': 0})['cod']:,}").replace('{q}', R.choice(sum(QUAN.values(), []))).replace('{Q}', 'Q7')).strip()
    tl = luc + timedelta(minutes=R.choice([R.randint(3, 25), R.randint(20, 95)]))
    xong = tl + timedelta(minutes=R.randint(2, 50)); cuoi = luc.replace(hour=17, minute=R.randint(24, 41), second=R.randint(0, 59))
    if R.random() < .72 and tl < cuoi: xong = cuoi                 # đóng hàng loạt trước giờ về
    mo = luc.date() == datetime(2026, 11, 28).date() and R.random() < .3
    ghi_ma = code if code and R.random() < .69 else None           # nhân viên điền mã vào ô, hoặc quên
    if ghi_ma and R.random() < .03: ghi_ma = ghi_ma.replace('CT', 'CT-')
    tickets.append([0, kenh, luc.strftime('%Y-%m-%d %H:%M:%S'), tl.strftime('%Y-%m-%d %H:%M:%S'), None if mo else xong.strftime('%Y-%m-%d %H:%M:%S'),
                    t['kh'][1] if t else R.choice(customers)[1], t['kh'][2] if t else so_dt(R.randint(0, 999)), ghi_ma, body,
                    None if R.random() < .38 else R.choice(LOAI[loai]), R.choice(AGENTS), 'OPEN' if mo else 'CLOSED', loai, code])


for ngay in NGAY:
    n = R.randint(40, 50) + (14 if ngay.weekday() == 0 else 0)
    for _ in range(n):
        luc = ngay + timedelta(minutes=R.choices([R.randint(8 * 60, 11 * 60 + 30), R.randint(11 * 60 + 30, 17 * 60)], [58, 42])[0], seconds=R.randint(0, 59))
        loai = R.choices(list(TI_LE), list(TI_LE.values()))[0]; code = None
        if loai not in ('BANG_GIA',) and not (loai in ('KHAC', 'COD', 'HUY_HOAN') and R.random() < .3):
            ung = [c for k in range(1, 6) for c in ma_theo_ngay.get((ngay - timedelta(k)).date(), []) if loai != 'DON_O_DAU' or that[c]['tre'] or R.random() < .06]
            if loai == 'DON_O_DAU': ung = [c for c in ung if that[c]['kq'] != 'huy' and that[c]['toi'] > luc - timedelta(hours=20)] or ung
            code = R.choice(ung) if ung else None
        kenh = R.choices(['zalo', 'phone', 'email', 'facebook'], [46, 31, 14, 9])[0]
        them_phieu(luc, kenh, loai, code, R.random() < .74)
        if code and R.random() < .17:                             # chờ lâu, hỏi lại qua kênh khác
            luc2 = luc + timedelta(minutes=R.randint(25, 170))
            if luc2.hour < 17: them_phieu(luc2, R.choice([k for k in ['zalo', 'phone', 'facebook'] if k != kenh]), loai, code, R.random() < .74)
# Người thật không nói theo mẫu: một phần lời nhắn viết lại cho khó đoán (hạt giống riêng, không đụng các số khác). Mã đơn giữ nguyên.
KHO = {
    'DON_O_DAU': ['hàng đâu em', 'sao im re vậy, khách la quá trời', 'chị hỏi từ sáng rồi đó', 'hôm qua hẹn, hôm nay hẹn, rồi mai hẹn tiếp hả', 'chiều nay không tới là huỷ luôn nha', 'khách ngồi đợi từ trưa', 'có ai ở đó không vậy',
                  'mình cần gấp, tối nay đi công tác rồi', 'thấy đứng yên một chỗ hai ngày nay', 'tối qua báo sắp tới mà tới giờ chưa có gì hết'],
    'COD': ['sao tuần này về ít vậy', 'bên kế toán gửi thiếu của mình nè', 'mình cộng ra khác bên bạn', 'bao giờ ting ting vậy em'],
    'DOI_DIA_CHI': ['khách dọn nhà rồi, qua {q} giúp nha', 'ghi lộn số nhà, sửa giúp mình', 'khách đi vắng, thứ Bảy hãy giao', 'nhờ gửi bảo vệ chung cư giúp'],
    'HU_HONG_MAT': ['mở ra bể hết trơn, khách đòi đền', 'đưa nhầm đồ của người khác cho khách mình', 'hộp rách, bên trong còn có một nửa'],
    'HUY_HOAN': ['thôi khỏi giao nữa em', 'khách bom hàng, lấy về giúp mình', 'mình tạo nhầm hai đơn, bỏ bớt một'],
    'BANG_GIA': ['đi {q} mấy đồng em', 'gửi nhiều có bớt không'], 'KHAC': ['em tên gì vậy', 'mai mấy giờ mở cửa', 'sao nhắn hoài app không gửi được'],
}
R2 = random.Random(41)
for t in tickets:
    if R2.random() < .19:
        s = R2.choice(KHO[t[12]]).replace('{q}', R2.choice(sum(QUAN.values(), []))); m = re.search(r'ct\d{6}', t[8], re.I)
        if R2.random() < .4: s = khong_dau(s)
        t[8] = (f'{m.group(0)} {s}' if R2.random() < .5 else f'{s} {m.group(0)}') if m else s

F = '%Y-%m-%d %H:%M:%S'
gio_cua = lambda s: datetime.strptime(s, F)
quet_theo = {}
for s in scans: quet_theo.setdefault(s[1], []).append(gio_cua(s[4]))
def co_quet(code, luc): return any(timedelta(0) <= luc - q <= timedelta(days=1) for q in quet_theo.get(code, []))


# Chuyện chị Vy kể (25/11: "hôm qua… nhắn Zalo, nửa tiếng không thấy trả lời thì chị gọi") là hai phiếu có thật trong CSDL.
def dat(t, kenh, luc, tl, kh, ma_ghi, body, agent, loai, code, sdt=None):
    dong = luc.replace(hour=17, minute=33, second=12)
    t[1:12] = [kenh, luc.strftime(F), tl.strftime(F), dong.strftime(F), kh[1], sdt or kh[2], ma_ghi, body, 'hỏi đơn', agent, 'CLOSED']; t[12], t[13] = loai, code


chieu = [t for t in tickets if '2026-11-24 13' <= t[2] < '2026-11-24 16:30']
zl, ph = [t for t in chieu if t[1] == 'zalo'][0], [t for t in chieu if t[1] == 'phone'][-1]
don_vy = next(c for c, x in that.items() if x['kh'] is _vy and x['tre'] and x['hen'].date() < datetime(2026, 11, 24).date() and x['toi'] > datetime(2026, 11, 25))
dat(zl, 'zalo', datetime(2026, 11, 24, 13, 41, 8), datetime(2026, 11, 24, 14, 18, 8), _vy, don_vy, f'Đơn {don_vy} trễ rồi, hôm nay có tới không em?', 'Linh', 'DON_O_DAU', don_vy)
dat(ph, 'phone', datetime(2026, 11, 24, 14, 13, 20), datetime(2026, 11, 24, 14, 21, 20), _vy, don_vy, f'Chị nhắn Zalo từ nãy mà chưa ai trả lời, đơn {don_vy} hôm nay có tới không', 'Phúc', 'DON_O_DAU', don_vy)

# Ca mẫu 08:44 của bài 1.3: khách nhắn Zalo không có mã, số lưu dạng +84, đơn kho Đông không có lượt quét nào trong ngày.
som = [t for t in tickets if '2026-11-24 08' <= t[2] < '2026-11-24 08:40']
mau = [t for t in som if t[12] == 'DON_O_DAU'][0]
don_mau = next(c for c, x in that.items() if x['kho'] == 'Đông' and x['tre'] and x['kh'][2].startswith('+84') and x['hen'].date() < datetime(2026, 11, 24).date() and x['toi'].date() == datetime(2026, 11, 24).date()
               and not co_quet(c, datetime(2026, 11, 24, 8, 44)))
kh_mau = that[don_mau]['kh']
dat(mau, 'zalo', datetime(2026, 11, 24, 8, 14, 30), datetime(2026, 11, 24, 8, 51, 10), kh_mau, None, 'đơn của mình tới đâu rồi', 'Linh', 'DON_O_DAU', don_mau, '0' + kh_mau[2][3:])
tickets.sort(key=lambda t: t[2])
for i, t in enumerate(tickets, 1): t[0] = 5000 + i
nhan = [(t[0], t[12], t[13] or '') for t in tickets]
tickets = [t[:12] for t in tickets]

# ── bảng quan sát: bốn buổi sáng ngồi cạnh Linh (24–27/11), bấm giờ 40 phiếu ────
TEN_LOAI = {'DON_O_DAU': 'đơn ở đâu', 'COD': 'tiền thu hộ', 'DOI_DIA_CHI': 'đổi địa chỉ', 'HU_HONG_MAT': 'hư, mất', 'HUY_HOAN': 'huỷ, hoàn', 'BANG_GIA': 'hỏi giá', 'KHAC': 'khác'}
qs = []; theo_id = {t[0]: t for t in tickets}; loai_cua = {n[0]: n for n in nhan}
R4 = random.Random(13); da_xem = {zl[0], ph[0]}
for ngay in range(24, 28):
    gio = datetime(2026, 11, ngay, 8, 31)
    for k in range(10):
        # Hai phiếu một lượt rồi Linh quay sang gọi khách giúp tài xế: chừng 40 phút mới mở hộp phiếu một lần.
        if k and k % 2 == 0: gio = max(gio, datetime(2026, 11, ngay, 8, 31) + timedelta(minutes=38 * (k // 2) + R4.randint(-4, 5)))
        if ngay == 24 and k == 1: gio, pid = datetime(2026, 11, 24, 8, 44), mau[0]
        else:
            cho = [t for t in tickets if t[0] not in da_xem and t[0] != mau[0] and t[2].startswith(f'2026-11-{ngay}') and gio_cua(t[2]) <= gio - timedelta(minutes=3) and abs((gio_cua(t[3]) - gio).total_seconds()) < 5400]
            pid = R4.choice(sorted(cho, key=lambda t: abs((gio_cua(t[3]) - gio).total_seconds()))[:3])[0]
        da_xem.add(pid); _, loai, code = loai_cua[pid]; t = theo_id[pid]
        # Có lượt quét mới thì trả lời luôn; không có thì phải gọi tài xế. Hàng hư, mất thì hỏi kho.
        phai_goi = loai == 'DON_O_DAU' and R4.random() < (.06 if co_quet(code, gio) else .85) or loai == 'HU_HONG_MAT' and R4.random() < .6
        tim, hoi, go = R4.randint(70, 175), R4.randint(140, 320) if phai_goi else 0, R4.randint(50, 125)
        if pid == mau[0]: tim, hoi, go = 152, 206, 72
        tong = tim + hoi + go; het_phieu = gio + timedelta(seconds=tong)
        t[10] = 'Linh'; t[3] = het_phieu.strftime(F)                    # giờ trả lời trong CSDL khớp với đồng hồ
        if t[4] and t[4] < t[3]: t[4] = gio.replace(hour=17, minute=R4.randint(24, 41)).strftime(F)
        qs.append([len(qs) + 1, gio.strftime('%Y-%m-%d'), gio.strftime('%H:%M'), pid, TEN_LOAI[loai], tim, hoi, go, tong, 'gọi tài xế' if hoi and loai == 'DON_O_DAU' else 'hỏi kho' if hoi else ''])
        gio = het_phieu + timedelta(seconds=R4.randint(20, 90))

# ── ghi SQLite và PostgreSQL ───────────────────────────────────────────────────
SCHEMA = """
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, phone TEXT, area TEXT, created_at TEXT);
CREATE TABLE drivers (id INTEGER PRIMARY KEY, name TEXT, depot TEXT, phone TEXT, app_version TEXT);
CREATE TABLE orders (code TEXT PRIMARY KEY, created_at TEXT, customer_id INTEGER, receiver TEXT, receiver_phone TEXT, district TEXT,
  depot TEXT, driver_id INTEGER, cod_amount TEXT, status TEXT, promised_date TEXT, delivered_at TEXT, note TEXT);
CREATE TABLE scan_events (id INTEGER PRIMARY KEY, order_code TEXT, event TEXT, depot TEXT, at TEXT);
CREATE TABLE tickets (id INTEGER PRIMARY KEY, channel TEXT, opened_at TEXT, first_reply_at TEXT, closed_at TEXT, sender TEXT, sender_phone TEXT,
  order_code TEXT, body TEXT, type TEXT, agent TEXT, status TEXT);
CREATE INDEX quet_theo_don ON scan_events (order_code);
"""
BANG = {'customers': customers, 'drivers': drivers, 'orders': orders, 'scan_events': scans, 'tickets': tickets}
db = os.path.join(RA, 'cotrang.db')
if os.path.exists(db): os.remove(db)
con = sqlite3.connect(db); con.executescript(SCHEMA)
for t, ds in BANG.items(): con.executemany(f'INSERT INTO {t} VALUES ({",".join("?" * len(ds[0]))})', ds)
con.commit(); con.execute('VACUUM'); con.close()
with open(os.path.join(RA, 'cotrang-postgres.sql'), 'w', encoding='utf-8') as f:
    f.write('-- Chuyển phát Cò Trắng (khách giả lập). Nạp: psql -d cotrang -f cotrang-postgres.sql\n' + SCHEMA)
    for t, ds in BANG.items():
        f.write(f"\nCOPY {t} FROM stdin;\n")
        for d in ds: f.write('\t'.join('\\N' if v is None else str(v).replace('\\', '\\\\') for v in d) + '\n')
        f.write('\\.\n')

# ── sổ COD của kế toán (Excel) ─────────────────────────────────────────────────
tuan = [c for c, t in that.items() if t['kho'] == 'Nam' and t['kq'] == 'giao' and t['xong'] and t['cod'] and datetime(2026, 11, 16) <= t['xong'] < datetime(2026, 11, 22)]
R = random.Random(47); la = [c for c, t in that.items() if t['kho'] == 'Nam' and not t['xong'] and t['cod'] and t['kq'] != 'huy' and t['tao'] > datetime(2026, 11, 14)]
tuan = R.sample(tuan, len(tuan) - 5) + R.sample(la, 2); hang = []        # chị quên 5 đơn, và ghi thừa 2 đơn hệ thống chưa báo đã giao
for c in tuan:
    t = that[c]; tien = t['cod']; so = R.random(); ma_ghi = c
    if so < .05: tien -= R.choice([5000, 10000, 20000])            # trừ phí, không ghi chú
    elif so < .07: tien //= 10                                      # gõ thiếu một số 0
    if R.random() < .06: ma_ghi = R.choice([c + ' ', c.lower(), c.replace('CT', 'CT ')])
    hang.append([(t['xong'] or datetime(2026, 11, 20)).strftime(R.choice(['%d/%m', '%d/%m/%Y'])), ma_ghi, t['kh'][1], tien, R.choice([''] * 9 + ['ck', 'nợ', 'chị Tâm duyệt'])])
hang += [list(x) for x in R.sample(hang, 4)]; R.shuffle(hang)       # 4 dòng nhập hai lần


def o(r, i, v):
    ref = f'{chr(65 + i)}{r}'
    if isinstance(v, (int, float)): return f'<c r="{ref}"><v>{v}</v></c>'
    return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{escape(str(v))}</t></is></c>' if v != '' else ''


dong = [['CHUYỂN PHÁT CÒ TRẮNG'], ['SỔ THU HỘ KHO NAM, TUẦN 16–21/11 (kế toán Tâm)'], [], ['Ngày', 'Mã đơn', 'Cửa hàng', 'Tiền thu', 'Ghi chú']]
for i in range(0, len(hang), 46): dong += hang[i:i + 46] + [['', '', 'Cộng trang', sum(h[3] for h in hang[i:i + 46]), '']]
dong.append(['', '', 'TỔNG', sum(h[3] for h in hang), ''])
xml = ''.join(f'<row r="{r}">{"".join(o(r, i, v) for i, v in enumerate(d))}</row>' for r, d in enumerate(dong, 1))
N = 'http://schemas.openxmlformats.org'
with zipfile.ZipFile(os.path.join(RA, 'so-cod-tuan-47.xlsx'), 'w', zipfile.ZIP_DEFLATED) as z:
    def w(ten, s): z.writestr(zipfile.ZipInfo(ten, (2026, 11, 23, 8, 0, 0)), '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + s, zipfile.ZIP_DEFLATED)
    w('[Content_Types].xml', f'<Types xmlns="{N}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
    w('_rels/.rels', f'<Relationships xmlns="{N}/package/2006/relationships"><Relationship Id="rId1" Type="{N}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    w('xl/workbook.xml', f'<workbook xmlns="{N}/spreadsheetml/2006/main" xmlns:r="{N}/officeDocument/2006/relationships"><sheets><sheet name="Tuần 47" sheetId="1" r:id="rId1"/></sheets></workbook>')
    w('xl/_rels/workbook.xml.rels', f'<Relationships xmlns="{N}/package/2006/relationships"><Relationship Id="rId1" Type="{N}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
    w('xl/worksheets/sheet1.xml', f'<worksheet xmlns="{N}/spreadsheetml/2006/main"><cols><col min="1" max="1" width="12" customWidth="1"/><col min="2" max="2" width="13" customWidth="1"/><col min="3" max="3" width="28" customWidth="1"/><col min="4" max="5" width="14" customWidth="1"/></cols><sheetData>{xml}</sheetData><mergeCells count="2"><mergeCell ref="A1:E1"/><mergeCell ref="A2:E2"/></mergeCells></worksheet>')

def ghi_csv(ten, dau, ds):
    with open(os.path.join(RA, ten), 'w', newline='', encoding='utf-8-sig') as f: csv.writer(f).writerows([dau] + ds)


ghi_csv('quan-sat-linh.csv', ['stt', 'ngay', 'gio', 'phieu', 'viec', 'giay_tim', 'giay_goi', 'giay_go_tra_loi', 'giay_tong', 'ghi_chu'], qs)
mau50 = sorted(random.Random(2252).sample(nhan, 50))
ghi_csv('dap-an-nhan-50-phieu.csv', ['id', 'loai_dung', 'ma_don_dung'], [list(x) for x in mau50])
# Chương 7: 300 phiếu có nhãn. Không lấy 50 phiếu cũ (đã dùng để viết ví dụ) và phiếu ngày 24/11 (đã đọc ở Lab 5).
import importlib.util
_tk = importlib.util.spec_from_file_location('tk', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bai', 'o_tu_khoa_2.py')); _m = importlib.util.module_from_spec(_tk); _tk.loader.exec_module(_m); luat_doan = _m.doan   # luật bản 2, bài 2.2
r7 = random.Random(7007); cu50 = {x[0] for x in mau50}; con_lai = [x for x in nhan if x[0] not in cu50 and not theo_id[x[0]][2].startswith('2026-11-24')]
ngau = r7.sample(con_lai, 200); da = {x[0] for x in ngau}
con_lai = [x for x in con_lai if x[0] not in da]; linh_ke = [x for x in con_lai if re.search('huỷ luôn|huy luon|nhận được rồi', theo_id[x[0]][8].lower())]
kho = r7.sample([x for x in con_lai if luat_doan(theo_id[x[0]][8]) == 'KHAC'], 92) + r7.sample(linh_ke, 8)      # luật chịu thua, và 8 phiếu Linh ghi trong sổ
bo = [(x[0], 'khoa' if i < 100 else 'sua', 'ngau-nhien', x[1]) for i, x in enumerate(ngau)] + [(x[0], 'sua', 'kho', x[1]) for x in kho]
ghi_csv('bo-mau.csv', ['id', 'tap', 'nguon', 'nhan'], [list(x) for x in sorted(bo)])
def mai(so, dung):   # chị Mai hiểu vài loại khác chị Hạnh, và thỉnh thoảng bấm nhầm
    s = theo_id[so][8].lower()
    if re.search('huỷ luôn|huy luon', s): return 'HUY_HOAN'
    if re.search('ghi đã giao|ghi da giao', s): return 'HU_HONG_MAT'
    if re.search('đồ của người khác|do cua nguoi khac', s): return 'DON_O_DAU'
    return r7.choice(['DON_O_DAU', 'KHAC']) if r7.random() < .03 else dung
cap = [x for x in bo if x[1] == 'sua' and x[2] == 'kho'][-40:] + [x for x in bo if x[1] == 'sua' and x[2] == 'ngau-nhien'][:40]
ghi_csv('nhan-mai.csv', ['id', 'nhan'], [[x[0], mai(x[0], x[3])] for x in sorted(cap)])
if len(sys.argv) > 2: ghi_csv(os.path.join('..', sys.argv[2]), ['id', 'loai_dung', 'ma_don_dung'], [list(x) for x in nhan])   # đáp án đủ, dùng ở Chương 7
json.dump({'don_vy': don_vy, 'phieu_vy': [zl[0], ph[0]], 'don_mau': don_mau, 'phieu_mau': mau[0], 'shop_lon': _lon[1]}, open(os.path.join(RA, '..', 'vi-du.json'), 'w'), ensure_ascii=False)   # so_lieu.py đọc
print(f'{len(orders)} đơn · {len(scans)} lượt quét · {len(tickets)} phiếu · {len(customers)} hồ sơ cửa hàng · {len(hang)} dòng COD → {RA}/')
