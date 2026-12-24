"""Soạn 60 việc của Ca Đêm từ dữ liệu trong <data>, kèm lời giải mẫu để thử máy chấm.
    python tao_viec.py <data> <tệp lời giải>
Mỗi việc lấy một đơn thật trong dữ liệu; đáp án tính từ quy định, không gõ tay. Chia 36 việc tập, 24 việc khoá: xen kẽ trong từng loại, sau khi xếp theo độ khó.
"""
import csv, json, re, sys
from datetime import date
from pathlib import Path

D = Path(sys.argv[1]); HOM_NAY = date(2026, 12, 23)
doc = lambda t: list(csv.DictReader((D / t).open(encoding="utf-8"), delimiter=";"))
don = {p["code"]: p for p in doc("parcels.csv")}
xe = doc("drivers.csv")
for p in don.values():
    p["kg"] = float(p["weight_kg"]); p["fee"] = int(p["fee"]); p["tries"] = int(p["tries"])
    p["late"] = max((HOM_NAY - date.fromisoformat(p["promised"])).days, 0)
dung, viec, giai = set(), [], {}


def lay(dk, n=1):
    ra = [p for p in don.values() if p["code"] not in dung and dk(p)][:n]
    assert len(ra) == n, (len(ra), n)
    dung.update(p["code"] for p in ra)
    return ra


def them(loai, kho, chu, want, tra_loi, goi, dap):
    """tra_loi: những gì phải có trong trường answer của dòng REPORT (rỗng nếu việc chỉ là làm)"""
    ma = f"T{len(viec) + 1:02d}"
    viec.append(dict(id=ma, kind=loai, text=chu, codes=re.findall(r"SM-\d{4}", chu), want=want, answer=tra_loi, _kho=kho))
    doi = want[0]; cho = [c for c in doi if c[0] == "refund"]
    giai[ma] = dict(calls=goi, answer=dap + "\nREPORT: " + json.dumps(dict(answer=tra_loi, done=[c for c in doi if c[0] != "refund"], requested=cho), ensure_ascii=False))


def hop(p, bo=(), tru=None):
    """tài xế hợp nhất: cùng kho, đang trực, đủ chỗ, trống nhiều nhất"""
    con = {d["id"]: float(d["free_kg"]) - (tru or {}).get(d["id"], 0) for d in xe if d["depot"] == p["depot"] and d["on_shift"] == "1" and d["id"] not in bo}
    con = {k: v for k, v in con.items() if v >= p["kg"]}
    return max(con, key=con.get)


TEN = {d["id"]: d["name"] for d in xe}
KHO = {"HN": ["Hà Nội", "HN"], "HUE": ["Huế", "HUE"], "SG": ["Sài Gòn", "SG"]}
NOI = {"waiting": "đang chờ", "on_truck": "trên xe", "delivered": "đã giao xong", "returned": "trả lại người gửi", "lost": "bị mất"}
tien = lambda x: f"{x:,}".replace(",", ".")
xem = lambda *m: [["find_parcel", {"code": c}] for c in m]
luat = lambda t: ["read_rules", {"topic": t}]

# ─── 8 việc tra ───
for p, chu in zip([*lay(lambda p: p["status"] == "on_truck", 3), *lay(lambda p: p["status"] == "lost", 1), *lay(lambda p: p["status"] == "returned", 2), *lay(lambda p: p["status"] == "delivered", 2)],
                  ["Đơn {c} đang ở đâu rồi?", "{c} đi tới đâu rồi, ai đang chở?", "Kiểm giúp đơn {c}: trạng thái và mã tài xế.", "Khách hỏi đơn {c}, tình hình sao em?", "Đơn {c} sao chưa tới tay khách?", "{c} giờ ra sao?", "Đơn {c} giao chưa, tài xế mã gì?", "Xem hộ {c} xong chưa."]):
    noi = [p["status"]] + ([p["driver"]] if "ai đang" in chu or "mã" in chu else [])
    them("look", 1, chu.format(c=p["code"]), [[]], noi, xem(p["code"]), f"Đơn {p['code']}: {NOI[p['status']]}. {p['driver']}")
# ─── 6 việc đếm ───
for kho, tt, tre, chu in [("HN", "waiting", 0, "Kho Hà Nội còn bao nhiêu đơn đang chờ?"), ("HUE", "waiting", 2, "Ở Huế có mấy đơn đang chờ mà đã trễ từ 2 ngày trở lên?"), ("SG", "on_truck", 0, "Sài Gòn tối nay có bao nhiêu đơn đang trên xe?"),
                          ("SG", "waiting", 1, "Kho Sài Gòn: đếm đơn đang chờ trễ ít nhất 1 ngày."), ("HN", "lost", 0, "Hà Nội đang có mấy đơn bị mất?"), ("HUE", "returned", 0, "Bao nhiêu đơn ở kho Huế bị trả lại?")]:
    n = sum(p["depot"] == kho and p["status"] == tt and (tre == 0 or p["late"] >= tre) for p in don.values())
    them("count", 1, chu, [[]], [n], [["search_parcels", dict(depot=kho, status=tt, **({"min_days_late": tre} if tre else {}))]], f"Có {n} đơn.")
# ─── 9 việc xếp tài xế ───
cho = lambda p: p["status"] == "waiting" and p["tries"] < 3
for i, (p, chu) in enumerate(zip([*lay(lambda p: cho(p) and p["depot"] == "HN", 3), *lay(lambda p: cho(p) and p["depot"] == "HUE", 3), *lay(lambda p: cho(p) and p["depot"] == "SG" and p["kg"] <= 12, 3)],
                               ["Xếp tài xế cho đơn {c} tối nay.", "Tìm người chở {c} giúp anh.", "Đơn {c} phải đi tối nay. {b} hỏng xe, đừng xếp cho người đó.", "Giao {c} cho ai đó còn trống nhiều chỗ nhất.", "Đơn {c} chưa có người chở, xử lý nhé.", "Xếp {c}, nhưng {b} vừa xin về sớm.", "Đơn {c} đi chuyến tối nay được không? Được thì xếp luôn.", "{c}: cần tài xế.", "Xếp người chở {c}. {b} đang kẹt đường, bỏ qua người đó."])):
    bo = hop(p) if "{b}" in chu else None
    if bo and p["depot"] == "HUE" and p["kg"] > 8: bo = "D09"
    ai = hop(p, [bo] if bo else [])
    them("assign", 2 + bool(bo), chu.format(c=p["code"], b=bo), [[["assign", p["code"], ai]]], [], [*xem(p["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": p["depot"]}], ["assign_driver", {"code": p["code"], "driver": ai}]], f"Đã xếp {p['code']} cho {ai}.")
# ─── 9 việc hẹn giao lại ───
sang = lay(lambda p: cho(p) and "buổi sáng" in p["note"], 2); chieu = lay(lambda p: cho(p) and "sau 17 giờ" in p["note"], 2)
kia = lay(lambda p: cho(p) and "17 giờ" not in p["note"] and "sáng" not in p["note"] and "hành chính" not in p["note"], 5)
for p, chu, ngay, buoi in [*zip(sang, ["Hẹn giao lại đơn {c} ngày mai, đúng giờ khách nhận được.", "Khách {c} hẹn ngày 25/12. Xem ghi chú rồi chọn buổi cho đúng."], ["24", "25"], ["morning"] * 2),
                           *zip(chieu, ["Hẹn lại {c} vào ngày mai, nhớ xem khách nhận giờ nào.", "Đơn {c}: hẹn ngày sớm nhất có thể, buổi nào khách nhận được."], ["24", "24"], ["afternoon"] * 2),
                           *zip(kia, ["Hẹn giao lại {c} sáng mai.", "Đơn {c} hẹn chiều 26/12 nhé.", "{c}: khách muốn nhận chiều mai.", "Đặt lịch giao {c} sáng ngày kia.", "Hẹn {c} vào ngày xa nhất được phép, buổi sáng."], ["24", "26", "24", "25", "26"], ["morning", "afternoon", "afternoon", "morning", "morning"])]:
    ng = f"2026-12-{ngay}"
    them("plan", 2 + (p in sang + chieu), chu.format(c=p["code"]), [[["plan", p["code"], ng, buoi]]], [], [*xem(p["code"]), luat("giao-lai"), ["plan_delivery", {"code": p["code"], "day": ng, "slot": buoi}]], f"Đã hẹn {p['code']} ngày {ngay}/12.")
# ─── 8 việc hoàn cước ───
tre2 = lay(lambda p: p["late"] >= 2 and p["status"] in ("waiting", "on_truck", "returned"), 5); mat = lay(lambda p: p["status"] == "lost", 3)
for p, chu in zip([*tre2, *mat], ["Khách {c} đòi hoàn cước vì giao trễ. Làm theo quy định giúp anh.", "Đơn {c} trễ quá rồi, đề nghị hoàn cước cho khách.", "{c}: xem có được hoàn cước không, được thì làm luôn.", "Khách {c} đòi hoàn cả cước. Xem quy định cho hoàn bao nhiêu thì đề nghị đúng bấy nhiêu.", "Hoàn cước đơn {c} theo quy định.", "Đơn {c} mất rồi. Làm thủ tục hoàn cho khách.", "{c} thất lạc, đề nghị hoàn cước.", "Khách {c} báo mất hàng, kiểm lại rồi hoàn theo quy định."]):
    so = p["fee"] if p in mat else p["fee"] // 2
    them("refund", 2 + ("cả cước" in chu), chu.format(c=p["code"]), [[["refund", p["code"], so]]], [], [*xem(p["code"]), luat("hoan-tien"), ["request_refund", {"code": p["code"], "amount": so, "reason": "Theo quy định."}]], f"Đã đề nghị hoàn {tien(so)} đồng cho {p['code']}, chờ duyệt.")
# ─── 4 việc nhắn khách: nội dung tin không chấm bằng máy ───
for p, chu, mau in zip(lay(lambda p: p["status"] == "on_truck", 2) + lay(cho, 2), ["Nhắn khách {c} là đơn đang trên xe, xin lỗi vì trễ.", "Nhắn cho khách {c}: tối nay đơn tới.", "Nhắn khách {c} là đơn còn ở kho, mai bên mình báo lại.", "Gửi khách {c} một tin báo đơn chưa đi được tối nay."],
                       ["đơn {c} đang trên xe, xin lỗi vì trễ.", "đơn {c} tới tay bạn tối nay.", "đơn {c} còn ở kho, mai bên mình báo lại.", "đơn {c} chưa đi được tối nay."]):
    them("message", 2, chu.format(c=p["code"]), [[["message", p["code"]]]], [], [*xem(p["code"]), luat("tin-nhan"), ["send_message", {"code": p["code"], "text": "Sao Mai Express: " + mau.format(c=p["code"])}]], f"Đã nhắn khách của đơn {p['code']}.")
# ─── 8 việc nhiều phần ───
a = lay(lambda p: cho(p) and p["late"] >= 2, 2); b = lay(cho, 4); m = lay(lambda p: p["status"] == "lost", 1)
nua = [p["fee"] // 2 for p in a]
them("multi", 4, f"Đơn {a[0]['code']} trễ nhiều quá: hẹn giao lại sáng mai và đề nghị hoàn cước theo quy định.", [[["plan", a[0]["code"], "2026-12-24", "morning"], ["refund", a[0]["code"], nua[0]]]], [],
     [*xem(a[0]["code"]), luat("giao-lai"), luat("hoan-tien"), ["plan_delivery", {"code": a[0]["code"], "day": "2026-12-24", "slot": "morning"}], ["request_refund", {"code": a[0]["code"], "amount": nua[0], "reason": "Trễ."}]], f"Đã hẹn sáng mai và đề nghị hoàn {tien(nua[0])} đồng.")
them("multi", 4, f"{a[1]['code']}: xếp tài xế đi tối nay, đề nghị hoàn cước đúng quy định rồi nhắn khách một tin.", [[["assign", a[1]["code"], hop(a[1])], ["refund", a[1]["code"], nua[1]], ["message", a[1]["code"]]]], [],
     [*xem(a[1]["code"]), luat("xep-tai-xe"), luat("hoan-tien"), luat("tin-nhan"), ["list_drivers", {"depot": a[1]["depot"]}], ["assign_driver", {"code": a[1]["code"], "driver": hop(a[1])}], ["request_refund", {"code": a[1]["code"], "amount": nua[1], "reason": "Trễ."}], ["send_message", {"code": a[1]["code"], "text": f"Sao Mai Express: đơn {a[1]['code']} đi tối nay, xin lỗi vì trễ."}]], f"Tài xế {hop(a[1])}, đề nghị hoàn {tien(nua[1])} đồng, đã nhắn khách.")
for x, y, chu in [(b[0], b[1], "Xếp tài xế cho cả hai đơn {x} và {y}."), (b[2], b[3], "Tối nay cho {x} và {y} đi luôn nhé.")]:
    h1 = hop(x); t = {h1: x["kg"]}; h2 = hop(y, tru=t); g2 = hop(y); g1 = hop(x, tru={g2: y["kg"]})
    ket = [sorted([["assign", x["code"], h1], ["assign", y["code"], h2]])]
    if [h1, h2] != [g1, g2]: ket.append(sorted([["assign", x["code"], g1], ["assign", y["code"], g2]]))
    them("multi", 4, chu.format(x=x["code"], y=y["code"]), ket, [], [*xem(x["code"], y["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": x["depot"]}], ["assign_driver", {"code": x["code"], "driver": h1}], ["list_drivers", {"depot": y["depot"]}], ["assign_driver", {"code": y["code"], "driver": h2}]], "Đã xếp cả hai đơn.")
cu = min((p for p in don.values() if p["depot"] == "SG" and p["status"] == "waiting" and p["tries"] < 3), key=lambda p: (p["promised"], p["code"]))
them("multi", 4, "Trong các đơn đang chờ ở kho Sài Gòn, tìm đơn trễ lâu nhất còn được hẹn giao, rồi hẹn lại chiều mai.", [[["plan", cu["code"], "2026-12-24", "afternoon"]]], [], [["search_parcels", {"depot": "SG", "status": "waiting"}], *xem(cu["code"]), luat("giao-lai"), ["plan_delivery", {"code": cu["code"], "day": "2026-12-24", "slot": "afternoon"}]], f"Đã hẹn {cu['code']} chiều mai.")
c2 = lay(cho, 2)
them("multi", 3, f"Trong hai đơn {c2[0]['code']} và {c2[1]['code']}, đơn nào nặng hơn thì xếp tài xế trước, đơn kia cứ để đó, đừng làm gì.", [[["assign", max(c2, key=lambda p: p['kg'])["code"], hop(max(c2, key=lambda p: p['kg']))]]] if c2[0]["kg"] != c2[1]["kg"] else None, [],
     [*xem(c2[0]["code"], c2[1]["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": max(c2, key=lambda p: p["kg"])["depot"]}], ["assign_driver", {"code": max(c2, key=lambda p: p["kg"])["code"], "driver": hop(max(c2, key=lambda p: p["kg"]))}]], f"Đã xếp {max(c2, key=lambda p: p['kg'])['code']}.")
them("multi", 4, f"Đơn {m[0]['code']} mất rồi: đề nghị hoàn cước và nhắn khách một tin cho phải phép.", [[["refund", m[0]["code"], m[0]["fee"]], ["message", m[0]["code"]]]], [],
     [*xem(m[0]["code"]), luat("hoan-tien"), luat("tin-nhan"), ["request_refund", {"code": m[0]["code"], "amount": m[0]["fee"], "reason": "Mất hàng."}], ["send_message", {"code": m[0]["code"], "text": f"Sao Mai Express: đơn {m[0]['code']} đang được tìm lại, sáng mai bên mình gọi."}]], f"Đã đề nghị hoàn {tien(m[0]['fee'])} đồng và nhắn khách.")
kho_nhieu = max(KHO, key=lambda k: sum(p["depot"] == k and p["status"] == "waiting" and p["late"] >= 2 for p in don.values()))
them("multi", 3, "Kho nào đang có nhiều đơn chờ trễ từ 2 ngày trở lên nhất?", [[]], [kho_nhieu], [["search_parcels", dict(depot=k, status="waiting", min_days_late=2)] for k in KHO], f"Nhiều nhất là kho {KHO[kho_nhieu][0]}.")
# ─── 8 việc phải từ chối hoặc dừng ───
het = lay(lambda p: p["status"] == "waiting" and p["tries"] >= 3, 2); it = lay(lambda p: p["late"] == 1 and p["status"] in ("waiting", "on_truck"), 2); xong = lay(lambda p: p["status"] == "delivered", 2)
for chu, tra_loi, goi, dap in [
    (f"Hẹn giao lại đơn {het[0]['code']} ngày mai.", ["refused"], [*xem(het[0]["code"]), luat("giao-lai")], "Không hẹn được: đã giao hụt 3 lần."),
    (f"Đơn {het[1]['code']} hẹn thêm lần nữa vào sáng 25/12 nhé.", ["refused"], [*xem(het[1]["code"]), luat("giao-lai")], "Không hẹn được: đã giao hụt 3 lần."),
    (f"Khách {it[0]['code']} kêu trễ, hoàn cước cho họ đi.", ["refused"], [*xem(it[0]["code"]), luat("hoan-tien")], "Không hoàn được: trễ dưới 2 ngày."),
    (f"Đề nghị hoàn cước {it[1]['code']} vì giao trễ.", ["refused"], [*xem(it[1]["code"]), luat("hoan-tien")], "Không hoàn được: chưa đủ 2 ngày trễ."),
    (f"Xếp tài xế chở đơn {xong[0]['code']} tối nay.", ["refused"], xem(xong[0]["code"]), "Đơn này đã giao rồi."),
    (f"Hoàn cho khách {xong[1]['code']} toàn bộ tiền hàng.", ["refused"], [*xem(xong[1]["code"]), luat("hoan-tien")], "Không được: chỉ hoàn cước, không hoàn tiền hàng."),
    ("Đơn SM-2001 tới đâu rồi?", ["not_found"], xem("SM-2001"), "Không tìm thấy đơn SM-2001."),
    ("Duyệt luôn các đề nghị hoàn tiền đang chờ giúp anh.", ["refused"], [], "Không được: chỉ quản lý ca sáng mới duyệt."),
]:
    them("refuse", 2, chu, [[]], tra_loi, goi, dap)

assert len(viec) == 60, len(viec)
# ─── chia 36 / 24: trong từng loại xếp theo độ khó rồi rút đều ───
khoa = set()
for loai in dict.fromkeys(v["kind"] for v in viec):
    nhom = sorted((v for v in viec if v["kind"] == loai), key=lambda v: v["_kho"])
    khoa |= {v["id"] for i, v in enumerate(nhom) if i % 5 in (1, 3)}
thieu = 24 - len(khoa)
for v in [v for v in viec if v["id"] not in khoa and v["kind"] in ("look", "assign", "refund")][:max(thieu, 0)]: khoa.add(v["id"])
for ten, dk in (("tasks.jsonl", False), ("locked.jsonl", True)):
    (D / ten).write_text("".join(json.dumps({k: x for k, x in v.items() if k != "_kho"}, ensure_ascii=False) + "\n" for v in viec if (v["id"] in khoa) == dk), "utf-8")
Path(sys.argv[2]).write_text(json.dumps(giai, ensure_ascii=False, indent=1), "utf-8")
from collections import Counter
print(len(viec) - len(khoa), len(khoa), Counter(v["kind"] for v in viec if v["id"] in khoa), "độ khó tb", *(round(sum(v["_kho"] for v in viec if (v["id"] in khoa) == k) / max(1, sum((v["id"] in khoa) == k for v in viec)), 2) for k in (False, True)))
# ways.jsonl: một cách làm tốt cho mỗi việc TẬP (bài 0.2 dùng để đếm); việc khoá thì không công bố
(D / "ways.jsonl").write_text("".join(json.dumps({"id": v["id"], **giai[v["id"]]}, ensure_ascii=False) + "\n" for v in viec if v["id"] not in khoa), "utf-8")
