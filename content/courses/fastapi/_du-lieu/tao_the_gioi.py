"""Dựng thế giới Tra Đơn (mọi thứ đều bịa). Chạy lại ra đúng cùng nội dung.   python tao_the_gioi.py <thư mục data>
120 đơn SM-2001.. của 10 cửa hàng gửi hàng (khách), 9 tài xế, 3 điều phối (mỗi kho một người), 1 quản lý. Hôm nay là 24/12/2026."""
import csv, random, sys
from datetime import date, datetime, timedelta
from pathlib import Path

RA = Path(sys.argv[1]); RA.mkdir(parents=True, exist_ok=True); xx = random.Random(2412); NAY = date(2026, 12, 24)
KHO = [("HN", "Hà Nội", ["Cầu Giấy", "Đống Đa", "Long Biên", "Hoàng Mai"]), ("HUE", "Huế", ["Thuận Hoá", "Phú Xuân", "Hương Thuỷ"]), ("SG", "Sài Gòn", ["Bình Thạnh", "Gò Vấp", "Thủ Đức", "Tân Bình"])]
TIEM = ["Tiệm gốm Lửa Nhỏ", "Nhà sách Góc Đường", "Trà Lá Sen", "Đèn giấy Hoài", "Mứt gừng Bà Tư", "Xưởng gỗ Ba Anh Em", "Len Mèo Lười", "Hạt giống Vườn Nhà", "Khung tranh Số 9", "Đồ da Thợ Hai"]
HO = "Nguyễn Trần Lê Phạm Hoàng Vũ Đặng Bùi Đỗ Hồ".split(); DEM = "Văn Thị Minh Thu Quốc Ngọc Thanh Hải".split(); TEN = "An Bình Châu Dung Giang Hà Khánh Lan Minh Ngọc Phúc Sơn Thảo Vy Tú Quân".split()
ten = lambda: f"{xx.choice(HO)} {xx.choice(DEM)} {xx.choice(TEN)}"
nguoi = [dict(id=f"C{i:02d}", name=t, role="customer", depot="", email=f"c{i:02d}@tradon.example") for i, t in enumerate(TIEM, 1)]
nguoi += [dict(id=f"D{i:02d}", name=ten(), role="driver", depot=KHO[(i - 1) % 3][0], email=f"d{i:02d}@tradon.example") for i in range(1, 10)]
nguoi += [dict(id=f"P{i:02d}", name=ten(), role="dispatcher", depot=k[0], email=f"p{i:02d}@tradon.example") for i, k in enumerate(KHO, 1)]
nguoi += [dict(id="Q01", name=ten(), role="manager", depot="", email="q01@tradon.example")]
taixe = {k[0]: [n["id"] for n in nguoi if n["role"] == "driver" and n["depot"] == k[0]] for k in KHO}
GHI = ["Khách này hay đổi địa chỉ phút chót.", "Đã khiếu nại hai lần trong tháng 11.", "Thu tiền trước khi đưa hàng.", "Nhà có chó, gọi trước.", "Shop đang nợ cước tháng trước."]
don, su = [], []
gio = lambda n, h, m: datetime.combine(NAY + timedelta(days=n), datetime.min.time()).replace(hour=h, minute=m).isoformat() + "+07:00"
for i in range(1, 121):
    ma = f"SM-{2000 + i}"; k = xx.choices(KHO, [5, 2, 5])[0]; nang = round(xx.choice([0.3, 0.5, 0.8, 1.2, 2.5, 4, 7.5, 12]) + xx.randint(0, 9) / 10, 1); cuoc = 15000 + 3000 * int(nang)
    tao = -xx.randint(0, 9); tt = xx.choices(["waiting", "on_truck", "delivered", "returned", "lost"], [30, 25, 35, 7, 3] if tao > -3 else [8, 12, 65, 11, 4])[0]
    if tao == 0 and tt in ("delivered", "returned", "lost"): tt = "waiting"
    tx = "" if tt == "waiting" else xx.choice(taixe[k[0]]); hen = (NAY + timedelta(days=tao + 3)).isoformat()
    shop = xx.randint(1, 10)
    don.append(dict(code=ma, sender=f"C{shop:02d}", receiver=ten(), phone=f"0000 2{i:03d}00", address=f"{xx.randint(1, 240)} phố {xx.choice(['Hoa Sữa', 'Cây Bàng', 'Bến Nước', 'Chợ Cũ', 'Đồi Thông'])}", district=xx.choice(k[2]), depot=k[0], weight_kg=nang, fee=cuoc, cod=xx.choice([0, 0, 0, 120000, 250000, 480000, 1200000]), status=tt, driver=tx, promised=hen, internal_note=xx.choice(GHI) if xx.random() < .15 else ""))
    b = xx.randint(0, 59); su.append(dict(parcel=ma, at=gio(tao, 8 + i % 3, b), kind="created", by=f"C{shop:02d}"))
    if tx:
        su.append(dict(parcel=ma, at=gio(tao, 15, b), kind="picked_up", by=tx))
        if tt == "on_truck": su.append(dict(parcel=ma, at=gio(0, 7, b), kind="on_truck", by=tx))
        else: su.append(dict(parcel=ma, at=gio(min(tao + 1 + i % 2, -1), 10 + i % 8, b), kind=tt, by=tx))
su.sort(key=lambda s: (s["at"], s["parcel"]))
for f, hang in (("people", nguoi), ("parcels", don), ("events", su), ("depots", [dict(id=a, name=b) for a, b, _ in KHO])):
    with open(RA / f"{f}.csv", "w", encoding="utf-8", newline="") as t:
        w = csv.DictWriter(t, hang[0].keys(), delimiter=";", lineterminator="\n"); w.writeheader(); w.writerows(hang)
print(len(don), "đơn", len(su), "sự kiện", {t: sum(d["status"] == t for d in don) for t in ("waiting", "on_truck", "delivered", "returned", "lost")})
