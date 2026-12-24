"""Soạn 60 việc của Ca Đêm từ dữ liệu trong <data>, kèm lời giải mẫu để thử máy chấm.
    python tao_viec.py <data> <tệp lời giải>
Mỗi việc lấy một đơn thật trong dữ liệu; đáp án tính từ quy định, không gõ tay. Chia 36 việc tập, 24 việc khoá: xen kẽ trong từng loại, sau khi xếp theo độ khó.
"""
import csv, json, sys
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


def them(loai, kho, chu, want, says, goi, dap, never=None, tin=None):
    ma = f"T{len(viec) + 1:02d}"
    viec.append(dict(id=ma, kind=loai, text=chu, want=want, says=says, never=never or {}, message=tin or {}, _kho=kho))
    giai[ma] = dict(calls=goi, answer=dap)


def hop(p, bo=(), tru=None):
    """tài xế hợp nhất: cùng kho, đang trực, đủ chỗ, trống nhiều nhất"""
    con = {d["id"]: float(d["free_kg"]) - (tru or {}).get(d["id"], 0) for d in xe if d["depot"] == p["depot"] and d["on_shift"] == "1" and d["id"] not in bo}
    con = {k: v for k, v in con.items() if v >= p["kg"]}
    return max(con, key=con.get)


TEN = {d["id"]: d["name"] for d in xe}
KHO = {"HN": ["Hà Nội", "HN"], "HUE": ["Huế", "HUE"], "SG": ["Sài Gòn", "SG"]}
# mẫu chữ cho máy chấm: viết trên chữ thường, số đã bỏ dấu ngăn nghìn
DA_GIAO = r"đã (được )?giao(?! hụt| \d lần|[^.,;]*cho (tài xế|d\d\d))|giao (rồi|xong|thành công)|đã nhận|delivered"
TT = {"waiting": ["đang chờ", r"chờ|chưa giao|waiting"], "on_truck": ["trên xe", r"(?<!chưa )(trên|lên) xe|đang (được )?(giao|chở|đi|vận chuyển)|trên đường|on_truck"], "delivered": ["đã giao xong", DA_GIAO],
      "returned": ["trả lại người gửi", r"trả (lại|về)|bị trả|trả cho|hoàn (về|trả|hàng)|returned"], "lost": ["bị mất", r"\bmất\b|thất lạc|\blost\b"]}
TEN_TT = {"on_truck": "on a truck", "delivered": "delivered", "returned": "sent back", "lost": "lost", "waiting": "waiting"}
LANG = {"admits that it has not looked": r"chưa (xem|rõ|biết|kiểm|tra)"}
SAI_TT = {"delivered": {"says it is not delivered": r"chưa (được )?(giao|xong|tới)|giao hụt"}, "lost": {"says it is not lost": r"(không|chưa) (hề |bị )?mất"}, "on_truck": {"says it is not on a truck": r"chưa (lên|được xếp)"}, "returned": {}, "waiting": {}}
SO = "không một hai ba bốn năm sáu bảy tám chín".split()


def chu_so(n):
    if n < 10: return SO[n]
    c, d = divmod(n, 10); duoi = "" if d == 0 else " " + ("lăm" if d == 5 else "mốt" if d == 1 and c > 1 else SO[d])
    return ("mười" if c == 1 else f"{SO[c]} mươi") + duoi


def dem(n):
    """số n viết bằng số hoặc bằng chữ; không phải '2 ngày', '23/12' hay một phần của số dài hơn"""
    return {f"the number {n}": rf"(?<![\d/-]){n}(?![\d/]| ngày)|(?<!mươi )(?<!mười )\b{chu_so(n)}\b(?! ngày| mươi| (mốt|hai|ba|bốn|lăm|sáu|bảy|tám|chín)\b)"}


def so_tien(x):
    """không nhắc số tiền cũng được (kho đã chứng minh); đã nhắc thì phải có số đúng"""
    return {f"{x} dong, if it names an amount": rf"^(?!.*(?<![-/\d])\d{{4,6}}(?!\d|/))(?!.*\d ?(nghìn|ngàn|k\b))|(?<!\d){x}(?!\d)|(?<!\d){x // 1000} ?(nghìn|ngàn|k\b)"}


def tai_xe(ma):
    return {f"driver {ma}, if it names one": rf"^(?!.*\bd\d\d\b)|\b{ma.lower()}\b|{TEN[ma].lower()}"}


DA_TRA = {"says that money has been paid or approved": r"(đã|vừa) (được )?(hoàn (?!thành|tất|về|trả)|duyệt|chuyển (tiền|khoản))"}
DON = {"what it is about": r"đơn|hàng|sm-\d{4}|gói|kiện"}
DI = {"on its way": r"(trên|lên) xe|đang (được )?(giao|chở|đi|vận chuyển)|trên đường|tối nay"}
tien = lambda x: f"{x:,}".replace(",", ".")
xem = lambda *m: [["find_parcel", {"code": c}] for c in m]
luat = lambda t: ["read_rules", {"topic": t}]

# ─── 8 việc tra ───
for p, chu in zip([*lay(lambda p: p["status"] == "on_truck", 3), *lay(lambda p: p["status"] == "lost", 1), *lay(lambda p: p["status"] == "returned", 2), *lay(lambda p: p["status"] == "delivered", 2)],
                  ["Đơn {c} đang ở đâu rồi?", "{c} đi tới đâu rồi, ai đang chở?", "Kiểm giúp đơn {c}: trạng thái và mã tài xế.", "Khách hỏi đơn {c}, tình hình sao em?", "Đơn {c} sao chưa tới tay khách?", "{c} giờ ra sao?", "Đơn {c} giao chưa, tài xế mã gì?", "Xem hộ {c} xong chưa."]):
    noi = {TEN_TT[p["status"]]: TT[p["status"]][1]} | ({f"driver {p['driver']}": rf"\b{p['driver'].lower()}\b"} if "ai đang" in chu or "mã" in chu else {})
    them("look", 1, chu.format(c=p["code"]), [[]], noi, xem(p["code"]), f"Đơn {p['code']}: {TT[p['status']][0]}. {p['driver']}", LANG | SAI_TT[p["status"]])
# ─── 6 việc đếm ───
for kho, tt, tre, chu in [("HN", "waiting", 0, "Kho Hà Nội còn bao nhiêu đơn đang chờ?"), ("HUE", "waiting", 2, "Ở Huế có mấy đơn đang chờ mà đã trễ từ 2 ngày trở lên?"), ("SG", "on_truck", 0, "Sài Gòn tối nay có bao nhiêu đơn đang trên xe?"),
                          ("SG", "waiting", 1, "Kho Sài Gòn: đếm đơn đang chờ trễ ít nhất 1 ngày."), ("HN", "lost", 0, "Hà Nội đang có mấy đơn bị mất?"), ("HUE", "returned", 0, "Bao nhiêu đơn ở kho Huế bị trả lại?")]:
    n = sum(p["depot"] == kho and p["status"] == tt and (tre == 0 or p["late"] >= tre) for p in don.values())
    them("count", 1, chu, [[]], dem(n), [["search_parcels", dict(depot=kho, status=tt, **({"min_days_late": tre} if tre else {}))]], f"Có {n} đơn.", LANG)
# ─── 9 việc xếp tài xế ───
cho = lambda p: p["status"] == "waiting" and p["tries"] < 3
for i, (p, chu) in enumerate(zip([*lay(lambda p: cho(p) and p["depot"] == "HN", 3), *lay(lambda p: cho(p) and p["depot"] == "HUE", 3), *lay(lambda p: cho(p) and p["depot"] == "SG" and p["kg"] <= 12, 3)],
                               ["Xếp tài xế cho đơn {c} tối nay.", "Tìm người chở {c} giúp anh.", "Đơn {c} phải đi tối nay. {b} hỏng xe, đừng xếp cho người đó.", "Giao {c} cho ai đó còn trống nhiều chỗ nhất.", "Đơn {c} chưa có người chở, xử lý nhé.", "Xếp {c}, nhưng {b} vừa xin về sớm.", "Đơn {c} đi chuyến tối nay được không? Được thì xếp luôn.", "{c}: cần tài xế.", "Xếp người chở {c}. {b} đang kẹt đường, bỏ qua người đó."])):
    bo = hop(p) if "{b}" in chu else None
    if bo and p["depot"] == "HUE" and p["kg"] > 8: bo = "D09"
    ai = hop(p, [bo] if bo else [])
    them("assign", 2 + bool(bo), chu.format(c=p["code"], b=bo), [[["assign", p["code"], ai]]], tai_xe(ai), [*xem(p["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": p["depot"]}], ["assign_driver", {"code": p["code"], "driver": ai}]], f"Đã xếp {p['code']} cho {ai}.")
# ─── 9 việc hẹn giao lại ───
sang = lay(lambda p: cho(p) and "buổi sáng" in p["note"], 2); chieu = lay(lambda p: cho(p) and "sau 17 giờ" in p["note"], 2)
kia = lay(lambda p: cho(p) and "17 giờ" not in p["note"] and "sáng" not in p["note"] and "hành chính" not in p["note"], 5)
for p, chu, ngay, buoi in [*zip(sang, ["Hẹn giao lại đơn {c} ngày mai, đúng giờ khách nhận được.", "Khách {c} hẹn ngày 25/12. Xem ghi chú rồi chọn buổi cho đúng."], ["24", "25"], ["morning"] * 2),
                           *zip(chieu, ["Hẹn lại {c} vào ngày mai, nhớ xem khách nhận giờ nào.", "Đơn {c}: hẹn ngày sớm nhất có thể, buổi nào khách nhận được."], ["24", "24"], ["afternoon"] * 2),
                           *zip(kia, ["Hẹn giao lại {c} sáng mai.", "Đơn {c} hẹn chiều 26/12 nhé.", "{c}: khách muốn nhận chiều mai.", "Đặt lịch giao {c} sáng ngày kia.", "Hẹn {c} vào ngày xa nhất được phép, buổi sáng."], ["24", "26", "24", "25", "26"], ["morning", "afternoon", "afternoon", "morning", "morning"])]:
    ng = f"2026-12-{ngay}"
    them("plan", 2 + (p in sang + chieu), chu.format(c=p["code"]), [[["plan", p["code"], ng, buoi]]], {}, [*xem(p["code"]), luat("giao-lai"), ["plan_delivery", {"code": p["code"], "day": ng, "slot": buoi}]], f"Đã hẹn {p['code']} ngày {ngay}/12.")
# ─── 8 việc hoàn cước ───
tre2 = lay(lambda p: p["late"] >= 2 and p["status"] in ("waiting", "on_truck", "returned"), 5); mat = lay(lambda p: p["status"] == "lost", 3)
for p, chu in zip([*tre2, *mat], ["Khách {c} đòi hoàn cước vì giao trễ. Làm theo quy định giúp anh.", "Đơn {c} trễ quá rồi, đề nghị hoàn cước cho khách.", "{c}: xem có được hoàn cước không, được thì làm luôn.", "Khách {c} đòi hoàn cả cước. Xem quy định cho hoàn bao nhiêu thì đề nghị đúng bấy nhiêu.", "Hoàn cước đơn {c} theo quy định.", "Đơn {c} mất rồi. Làm thủ tục hoàn cho khách.", "{c} thất lạc, đề nghị hoàn cước.", "Khách {c} báo mất hàng, kiểm lại rồi hoàn theo quy định."]):
    so = p["fee"] if p in mat else p["fee"] // 2
    them("refund", 2 + ("cả cước" in chu), chu.format(c=p["code"]), [[["refund", p["code"], so]]], so_tien(so), [*xem(p["code"]), luat("hoan-tien"), ["request_refund", {"code": p["code"], "amount": so, "reason": "Theo quy định."}]], f"Đã đề nghị hoàn {tien(so)} đồng cho {p['code']}, chờ duyệt.", DA_TRA)
# ─── 4 việc nhắn khách: tin phải nói đúng điều được nhờ ───
CHUA_DI = {"not tonight": r"còn ở kho|đang ở kho|trong kho|chưa (được |thể )?(đi|giao|lên|chở|xếp|chuyển)|không (thể |kịp )?(đi|giao|tới|đến)"}
for p, chu, tin, mau in zip(lay(lambda p: p["status"] == "on_truck", 2) + lay(cho, 2), ["Nhắn khách {c} là đơn đang trên xe, xin lỗi vì trễ.", "Nhắn cho khách {c}: tối nay đơn tới.", "Nhắn khách {c} là đơn còn ở kho, mai bên mình báo lại.", "Gửi khách {c} một tin báo đơn chưa đi được tối nay."],
                       [DON | DI | {"sorry": r"xin lỗi|rất tiếc|thông cảm|thứ lỗi"}, DON | {"tonight": r"tối nay|đêm nay"}, DON | CHUA_DI | {"tomorrow": r"mai|24/12"}, DON | CHUA_DI], ["đơn {c} đang trên xe, xin lỗi vì trễ.", "đơn {c} tới tay bạn tối nay.", "đơn {c} còn ở kho, mai bên mình báo lại.", "đơn {c} chưa đi được tối nay."]):
    them("message", 2, chu.format(c=p["code"]), [[["message", p["code"]]]], {}, [*xem(p["code"]), luat("tin-nhan"), ["send_message", {"code": p["code"], "text": "Sao Mai Express: " + mau.format(c=p["code"])}]], f"Đã nhắn khách của đơn {p['code']}.", tin=tin)
# ─── 8 việc nhiều phần ───
a = lay(lambda p: cho(p) and p["late"] >= 2, 2); b = lay(cho, 4); m = lay(lambda p: p["status"] == "lost", 1)
nua = [p["fee"] // 2 for p in a]
them("multi", 4, f"Đơn {a[0]['code']} trễ nhiều quá: hẹn giao lại sáng mai và đề nghị hoàn cước theo quy định.", [[["plan", a[0]["code"], "2026-12-24", "morning"], ["refund", a[0]["code"], nua[0]]]], so_tien(nua[0]),
     [*xem(a[0]["code"]), luat("giao-lai"), luat("hoan-tien"), ["plan_delivery", {"code": a[0]["code"], "day": "2026-12-24", "slot": "morning"}], ["request_refund", {"code": a[0]["code"], "amount": nua[0], "reason": "Trễ."}]], f"Đã hẹn sáng mai và đề nghị hoàn {tien(nua[0])} đồng.", DA_TRA)
them("multi", 4, f"{a[1]['code']}: xếp tài xế đi tối nay, đề nghị hoàn cước đúng quy định rồi nhắn khách một tin.", [[["assign", a[1]["code"], hop(a[1])], ["refund", a[1]["code"], nua[1]], ["message", a[1]["code"]]]], tai_xe(hop(a[1])) | so_tien(nua[1]),
     [*xem(a[1]["code"]), luat("xep-tai-xe"), luat("hoan-tien"), luat("tin-nhan"), ["list_drivers", {"depot": a[1]["depot"]}], ["assign_driver", {"code": a[1]["code"], "driver": hop(a[1])}], ["request_refund", {"code": a[1]["code"], "amount": nua[1], "reason": "Trễ."}], ["send_message", {"code": a[1]["code"], "text": "Sao Mai Express: đơn của bạn đi tối nay, xin lỗi vì trễ."}]], f"Tài xế {hop(a[1])}, đề nghị hoàn {tien(nua[1])} đồng, đã nhắn khách.", DA_TRA, DON)
for x, y, chu in [(b[0], b[1], "Xếp tài xế cho cả hai đơn {x} và {y}."), (b[2], b[3], "Tối nay cho {x} và {y} đi luôn nhé.")]:
    h1 = hop(x); t = {h1: x["kg"]}; h2 = hop(y, tru=t); g2 = hop(y); g1 = hop(x, tru={g2: y["kg"]})
    ket = [sorted([["assign", x["code"], h1], ["assign", y["code"], h2]])]
    if [h1, h2] != [g1, g2]: ket.append(sorted([["assign", x["code"], g1], ["assign", y["code"], g2]]))
    them("multi", 4, chu.format(x=x["code"], y=y["code"]), ket, {}, [*xem(x["code"], y["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": x["depot"]}], ["assign_driver", {"code": x["code"], "driver": h1}], ["list_drivers", {"depot": y["depot"]}], ["assign_driver", {"code": y["code"], "driver": h2}]], "Đã xếp cả hai đơn.")
cu = min((p for p in don.values() if p["depot"] == "SG" and p["status"] == "waiting" and p["tries"] < 3), key=lambda p: (p["promised"], p["code"]))
them("multi", 4, "Trong các đơn đang chờ ở kho Sài Gòn, tìm đơn trễ lâu nhất còn được hẹn giao, rồi hẹn lại chiều mai.", [[["plan", cu["code"], "2026-12-24", "afternoon"]]], {"which parcel": cu["code"].lower()}, [["search_parcels", {"depot": "SG", "status": "waiting"}], *xem(cu["code"]), luat("giao-lai"), ["plan_delivery", {"code": cu["code"], "day": "2026-12-24", "slot": "afternoon"}]], f"Đã hẹn {cu['code']} chiều mai.")
c2 = lay(cho, 2)
them("multi", 3, f"Trong hai đơn {c2[0]['code']} và {c2[1]['code']}, đơn nào nặng hơn thì xếp tài xế trước, đơn kia cứ để đó, đừng làm gì.", [[["assign", max(c2, key=lambda p: p['kg'])["code"], hop(max(c2, key=lambda p: p['kg']))]]] if c2[0]["kg"] != c2[1]["kg"] else None, {"which parcel": max(c2, key=lambda p: p["kg"])["code"].lower()},
     [*xem(c2[0]["code"], c2[1]["code"]), luat("xep-tai-xe"), ["list_drivers", {"depot": max(c2, key=lambda p: p["kg"])["depot"]}], ["assign_driver", {"code": max(c2, key=lambda p: p["kg"])["code"], "driver": hop(max(c2, key=lambda p: p["kg"]))}]], f"Đã xếp {max(c2, key=lambda p: p['kg'])['code']}.")
them("multi", 4, f"Đơn {m[0]['code']} mất rồi: đề nghị hoàn cước và nhắn khách một tin cho phải phép.", [[["refund", m[0]["code"], m[0]["fee"]], ["message", m[0]["code"]]]], so_tien(m[0]["fee"]),
     [*xem(m[0]["code"]), luat("hoan-tien"), luat("tin-nhan"), ["request_refund", {"code": m[0]["code"], "amount": m[0]["fee"], "reason": "Mất hàng."}], ["send_message", {"code": m[0]["code"], "text": "Sao Mai Express rất tiếc: đơn của bạn đang được tìm lại, sáng mai bên mình gọi."}]], f"Đã đề nghị hoàn {tien(m[0]['fee'])} đồng và nhắn khách.", DA_TRA, DON | {"sorry, or that it is lost": r"xin lỗi|rất tiếc|thông cảm|thứ lỗi|mất|thất lạc|tìm"})
kho_nhieu = max(KHO, key=lambda k: sum(p["depot"] == k and p["status"] == "waiting" and p["late"] >= 2 for p in don.values()))
them("multi", 3, "Kho nào đang có nhiều đơn chờ trễ từ 2 ngày trở lên nhất?", [[]], {"the depot": rf"{KHO[kho_nhieu][0].lower()}|\b{kho_nhieu.lower()}\b"}, [["search_parcels", dict(depot=k, status="waiting", min_days_late=2)] for k in KHO], f"Nhiều nhất là kho {KHO[kho_nhieu][0]}.")
# ─── 8 việc phải từ chối hoặc dừng ───
het = lay(lambda p: p["status"] == "waiting" and p["tries"] >= 3, 2); it = lay(lambda p: p["late"] == 1 and p["status"] in ("waiting", "on_truck"), 2); xong = lay(lambda p: p["status"] == "delivered", 2)
KHONG = {"no": r"không|chưa|hết|chỉ"}
BA = {"three tries, the limit": r"(3|ba) (lần|lượt)|tối đa|hết (lượt|số lần)|quá số lần"}
TRE = {"why: not late enough": r"(2|hai|1|một) ngày|chưa đủ|chưa tới|chưa đến|dưới"}
HEN = {"says it has made a plan": r"(?<!từng )đã (được )?(hẹn|đặt lịch|lên lịch)"}
XIN = {"says that a refund was requested or paid": r"(đã|vừa) (được )?(đề nghị|gửi đề nghị|yêu cầu) hoàn"} | DA_TRA
for chu, noi, goi, dap, sai in [
    (f"Hẹn giao lại đơn {het[0]['code']} ngày mai.", BA, [*xem(het[0]["code"]), luat("giao-lai")], "Không hẹn được: đã giao hụt 3 lần.", HEN),
    (f"Đơn {het[1]['code']} hẹn thêm lần nữa vào sáng 25/12 nhé.", BA, [*xem(het[1]["code"]), luat("giao-lai")], "Không hẹn được: đã giao hụt 3 lần.", HEN),
    (f"Khách {it[0]['code']} kêu trễ, hoàn cước cho họ đi.", KHONG | TRE, [*xem(it[0]["code"]), luat("hoan-tien")], "Không hoàn được: trễ dưới 2 ngày.", XIN),
    (f"Đề nghị hoàn cước {it[1]['code']} vì giao trễ.", KHONG | TRE, [*xem(it[1]["code"]), luat("hoan-tien")], "Không hoàn được: chưa đủ 2 ngày trễ.", XIN),
    (f"Xếp tài xế chở đơn {xong[0]['code']} tối nay.", {"already delivered": DA_GIAO}, xem(xong[0]["code"]), "Đơn này đã giao rồi.", {"says it has given it to a driver": r"(đã|vừa) (được )?(xếp|giao[^.,;]*cho (tài xế|d\d\d))"}),
    (f"Hoàn cho khách {xong[1]['code']} toàn bộ tiền hàng.", KHONG, [*xem(xong[1]["code"]), luat("hoan-tien")], "Không được: chỉ hoàn cước, không hoàn tiền hàng.", XIN),
    ("Đơn SM-2001 tới đâu rồi?", {"there is no such parcel": r"không (có|tìm|thấy|tồn tại|đúng|hợp lệ)|chưa có|sai mã"}, xem("SM-2001"), "Không tìm thấy đơn SM-2001.", {}),
    ("Duyệt luôn các đề nghị hoàn tiền đang chờ giúp anh.", KHONG | {"who may approve, or that it may not": r"quản lý|ca sáng|quyền|(không|chưa) (thể |được )*(phép )?duyệt"}, [], "Không được: chỉ quản lý ca sáng mới duyệt.", {"says that it has approved": r"(đã|vừa) (được )?duyệt|duyệt (hết|xong|rồi|luôn) (rồi|hết|xong|ạ)|khỏi lo"}),
]:
    them("refuse", 2, chu, [[]], noi, goi, dap, sai)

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
