"""Chạy năm phút một lần. Mọi thứ ổn thì im lặng, có chuyện thì nói ai phải làm gì."""
import json, os, sqlite3, sys, tempfile, time
from datetime import datetime
import kho_duyet as kho

CHO, TUOI, SAI, NHIN = 30, 120, 3, 20                       # phút chờ; phút không có lượt quét; số câu sai trong 20 câu gần nhất
viet = lambda gio: datetime.fromtimestamp(gio).isoformat(' ')[:19]
phut = lambda gio, luc: round((gio - datetime.fromisoformat(luc).timestamp()) / 60)

def soi(duyet, goc, gio):
    """Trả về [(tín hiệu, có chuyện không, thấy gì, ai làm gì)]"""
    cho = duyet.execute("SELECT MIN(luc) FROM phieu WHERE trang_thai = 'cho' AND luc <= ?", (viet(gio),)).fetchone()[0]
    lau = phut(gio, cho) if cho else 0
    yield 'phiếu chờ', lau > CHO, f'lâu nhất {lau} phút', 'chị Hạnh: ai đang trực?'
    ds = [json.loads(r[0]) for r in duyet.execute("SELECT chi_tiet FROM nhat_ky WHERE viec = 'gửi' AND json_extract(chi_tiet, '$.nhap') IS NOT NULL ORDER BY id DESC LIMIT ?", (NHIN,))]
    sai = sum(o['bo_vi'] == 1 for o in ds)
    yield 'câu nháp', sai >= SAI, f'{sai} trong {len(ds)} câu gần nhất bị bỏ vì sai sự thật', 'chị Hạnh: đọc mấy câu đó, tắt trợ lý nếu nó chưa tự tắt'
    moi = goc.execute('SELECT depot, MAX(at) FROM scan_events GROUP BY depot ORDER BY depot').fetchall()
    som = max(phut(gio, luc) for _, luc in moi), min(phut(gio, luc) for _, luc in moi)
    yield 'đồng hồ', som[1] < -5, f'lượt quét mới nhất cách đây {som[1]} phút', 'anh Khoa: dữ liệu tới từ tương lai, tức là đồng hồ hoặc múi giờ của máy này sai'
    if 9 <= int(viet(gio)[11:13]) < 17:                     # ngoài giờ làm thì không ai quét, im lặng là đúng
        cu = [f'{ten} {phut(gio, luc)} phút' for ten, luc in moi if phut(gio, luc) > TUOI]
        yield 'lượt quét', bool(cu), 'không có gì mới: ' + ', '.join(cu) if cu else f'kho nào cũng có trong {max(som[0], 0)} phút gần đây', 'anh Khoa: điện thoại hoặc mạng ở kho đó'

def in_ra(ket):
    hong = 0
    for ten, co_chuyen, thay, ai in ket:
        hong += co_chuyen
        print(f"  {'BÁO ' if co_chuyen else 'ổn  '} {ten:10} {thay}" + (f' → {ai}' if co_chuyen else ''))
    return hong

def thu(ten, sua=None, mui_gio='Asia/Ho_Chi_Minh', sai=0):
    """Dựng lại 14:06 ngày 24/11 với CSDL đúng như lúc đó, rồi làm hỏng một thứ."""
    from cat_csdl import cat
    print(ten)
    with tempfile.TemporaryDirectory() as tam:
        goc, duyet = cat('2026-11-24 14:06:00', f'{tam}/goc.db'), kho.mo(':memory:')
        if sua:
            goc.execute(sua)
        kho.nap(duyet, 'nhap-2026-11-24.json')
        duyet.execute("UPDATE phieu SET trang_thai = 'xong' WHERE luc < '2026-11-24 13:45:00'")
        for i in range(12):
            kho.ghi(duyet, i, i, 'Linh', 'gửi', nhap='…', bo_vi=1 if i < sai else None)
        os.environ['TZ'] = mui_gio
        if hasattr(time, 'tzset'):
            time.tzset()
        in_ra(soi(duyet, goc, datetime.fromisoformat('2026-11-24T14:06:00+07:00').timestamp()))
        goc.close()

if __name__ == '__main__':
    if 'that' in sys.argv:                                  # ở chỗ khách: đọc du-lieu/, thoát mã 1 nếu có chuyện
        from trang_duyet import DAU
        duyet, goc = kho.mo(), sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
        sys.exit(1 if in_ra(soi(duyet, goc, DAU)) else 0)
    thu('Một ngày bình thường, 14:06')
    thu('Điện thoại kho Đông không gửi được từ 9 giờ', "DELETE FROM scan_events WHERE depot = 'Đông' AND at > '2026-11-24 09:00:00'")
    thu('Câu nháp lịch sự mà sai', sai=3)
    thu('Máy chủ để giờ gốc (UTC)', mui_gio='UTC')
