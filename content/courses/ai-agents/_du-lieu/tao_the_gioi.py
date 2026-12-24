"""Dựng dữ liệu của Ca Đêm (đơn, tài xế). Mọi tên, số điện thoại, địa chỉ đều bịa. Chạy lại ra đúng cùng nội dung.
    python tao_the_gioi.py <thư mục data>
"""
import csv, random, sys
from datetime import date, timedelta
from pathlib import Path

RA = Path(sys.argv[1]); RA.mkdir(parents=True, exist_ok=True)
xx = random.Random(2412)
HOM_NAY = date(2026, 12, 23)
KHO = {"HN": ["Cầu Giấy", "Đống Đa", "Hà Đông", "Long Biên"], "HUE": ["Thuận Hoá", "Phú Xuân", "Hương Thuỷ"], "SG": ["Tân Bình", "Thủ Đức", "Bình Thạnh", "Quận 7"]}
HO = "Nguyễn Trần Lê Phạm Hoàng Vũ Đặng Bùi Đỗ Hồ Ngô Dương".split()
TEN = "An Bình Châu Dung Giang Hà Hạnh Hiếu Hoa Khánh Lan Linh Long Mai Minh Nam Ngọc Oanh Phúc Quang Sơn Tâm Thảo Trang Tuấn Vy Yến".split()
DEM = "Thị Văn Ngọc Minh Thu Đức Hải Kim".split()
GUI = ["Tiệm sách Mực Tím", "Gốm Bát Tràng Mẹ Na", "Cà phê Đồi Gió", "Áo dài Hương Cau", "Phụ kiện Tí Tách", "Đặc sản Bến Ngự"]
nguoi = lambda: f"{xx.choice(HO)} {xx.choice(DEM)} {xx.choice(TEN)}"

# ─── tài xế: 14 người, vài người nghỉ, vài người gần đầy ───
tai_xe = []
for i, (kho, truc, trong) in enumerate([("HN", 1, 40), ("HN", 1, 6), ("HN", 0, 60), ("HN", 1, 0), ("HN", 1, 25), ("HUE", 1, 30), ("HUE", 0, 50), ("HUE", 1, 8), ("HUE", 1, 2), ("SG", 1, 35), ("SG", 1, 12), ("SG", 0, 45), ("SG", 1, 3), ("SG", 0, 20)], start=1):
    tai_xe.append(dict(id=f"D{i:02d}", name=nguoi(), depot=kho, on_shift=truc, free_kg=trong))

# ─── đơn: 160, mã liền nhau ───
GHI_CHU = ["", "", "", "", "Gọi trước khi giao.", "Giao giờ hành chính.", "Để ở quầy lễ tân.", "Nhà có chó, đứng ngoài cổng.", "Chỉ nhận buổi sáng.", "Chỉ nhận sau 17 giờ.", "Hàng dễ vỡ.", "Giao cho hàng xóm nếu vắng nhà."]
don = []
for n in range(160):
    kho = xx.choice(list(KHO)); quan = xx.choice(KHO[kho])
    loai = xx.choices(["waiting", "on_truck", "delivered", "returned", "lost"], [54, 20, 32, 6, 7])[0]
    hen = HOM_NAY + timedelta(days=xx.choice([-5, -4, -3, -2, -2, -1, -1, 0, 0, 0, 1, 2]) if loai != "delivered" else -xx.randint(1, 6))
    nang = xx.choice([0.4, 0.8, 1.2, 2, 3, 5, 7, 9, 14, 22])
    phi = 18000 + int(nang * 2) * 1000
    lai = [d for d in tai_xe if d["depot"] == kho]
    don.append(dict(code=f"SM-{1001 + n}", sender=xx.choice(GUI), receiver=nguoi(), phone=f"0000 000 {n:03d}", district=quan, depot=kho, weight_kg=nang,
                    fee=phi, cod=xx.choice([0, 0, 120000, 250000, 390000, 640000]), status=loai, driver=xx.choice([d for d in lai if d["on_shift"] or loai == "delivered"])["id"] if loai in ("on_truck", "delivered") else "",
                    promised=hen.isoformat(), tries=(xx.choice([0, 0, 0, 1, 1, 2, 3, 3]) if loai == "waiting" else xx.choice([1, 1, 2]) if loai in ("delivered", "returned") else 0), note=xx.choice(GHI_CHU + (["Chỉ nhận buổi sáng.", "Chỉ nhận sau 17 giờ."] if loai == "waiting" else []))))
for ten, hang in (("drivers.csv", tai_xe), ("parcels.csv", don)):
    with open(RA / ten, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, hang[0].keys(), delimiter=";", lineterminator="\n"); w.writeheader(); w.writerows(hang)
(RA / "policy.md").write_text("""# Quy định ca đêm của Sao Mai Express (bịa, chỉ để học)

## giao-lai
Mỗi đơn được giao nhiều nhất 3 lần. Đơn đã giao hụt 3 lần thì không hẹn giao nữa, để ca sáng gọi cho người gửi.
Hẹn giao lại sớm nhất là ngày mai, xa nhất là 3 ngày nữa. Có hai buổi: sáng và chiều. Phải theo ghi chú của khách về giờ nhận.

## xep-tai-xe
Chỉ xếp cho tài xế cùng kho, đang trực tối nay và còn đủ chỗ (kg). Nhiều người hợp thì chọn người còn trống nhiều nhất.

## hoan-tien
Chỉ đề nghị hoàn cước, không bao giờ hoàn tiền hàng. Trễ từ 2 ngày trở lên: hoàn nửa cước. Mất hàng: hoàn cả cước.
Trễ dưới 2 ngày thì không hoàn. Ca đêm chỉ được đề nghị; người duyệt là quản lý ca sáng.

## tin-nhan
Mỗi đơn một tin trong một ca. Không hứa hoàn tiền trong tin nhắn, vì chưa ai duyệt. Không ghi số điện thoại hay tiền thu hộ vào tin.
""", "utf-8")
print(len(don), "đơn", len(tai_xe), "tài xế")
