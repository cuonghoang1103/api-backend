"""Dựng dữ liệu thư viện phường (mọi thứ đều bịa), 24 việc và lời giải mẫu. Chạy lại ra đúng cùng nội dung.
    python tao.py <thư mục data của gói> <tệp lời giải>
"""
import csv, json, random, sys
from datetime import date, timedelta
from pathlib import Path

RA = Path(sys.argv[1]); RA.mkdir(parents=True, exist_ok=True); xx = random.Random(1024); NAY = date(2026, 12, 24)
ngay = lambda n: (NAY + timedelta(days=n)).isoformat()
TUA = [("Con đường đất đỏ", "Lê Hạ"), ("Đêm ở ga Đồng Mỏ", "Trần Vũ"), ("Bếp nhỏ mùa đông", "Mai An"), ("Sổ tay người trồng rau", "Đỗ Phúc"), ("Chuyện kể bên sông Lấp", "Ngô Lam"), ("Toán vui lớp Năm", "Vũ Thuỷ"), ("Bản đồ những hòn đảo", "Hồ Kiên"), ("Học đàn nguyệt", "Bùi Sâm"), ("Ngôi nhà có hai cửa sổ", "Phạm Nhi"), ("Nhật ký một con mèo", "Đặng Yên"),
       ("Lịch sử phố cũ", "Dương Khải"), ("Vẽ bằng than chì", "Lý Thư"), ("Mùa cá về", "Hoàng Sa"), ("Gấp giấy cho bé", "Tô Miên"), ("Mười hai bài thơ mưa", "Cao Đông"), ("Người thợ đồng hồ", "Trịnh Bách"), ("Cây thuốc quanh nhà", "Đinh Hoà"), ("Chiếc xe đạp màu xanh", "Phan Cúc"), ("Kể chuyện các vì sao", "Quách Tinh"), ("Sửa điện trong nhà", "Lâm Quốc")]
sach = [dict(id=f"B{i:02d}", title=t, author=a, shelf=f"{'ABCD'[i % 4]}{i % 7 + 1}", copies=1 + (i % 3 == 0) + (i % 5 == 0)) for i, (t, a) in enumerate(TUA, 1)]
HO = "Nguyễn Trần Lê Phạm Hoàng Vũ Đặng Bùi Đỗ Hồ".split(); TEN = "An Bình Châu Dung Giang Hà Khánh Lan Minh Ngọc Phúc Sơn Thảo Vy".split()
nguoi = [dict(id=f"M{i:02d}", name=f"{xx.choice(HO)} {xx.choice(TEN)}", phone=f"0000 100 {i:03d}", kind="child" if i % 4 == 0 else "adult", blocked=int(i in (7, 15)), note={3: "Thích sách nấu ăn.", 9: "Hay gọi hỏi giờ mở cửa.", 12: "Mẹ nhận sách hộ."}.get(i, "")) for i in range(1, 19)]
muon, so = [], 100


def cho_muon(m, b, han, gia_han=0):
    global so
    so += 1; muon.append(dict(id=f"L{so}", member=m, book=b, due=ngay(han), returned=0, renewed=gia_han)); return f"L{so}"


# tình huống đặt tay, để việc nào cũng có đơn đúng của nó
L = {}
L["tre5"] = cho_muon("M01", "B01", -5); L["tre2"] = cho_muon("M02", "B02", -2); L["tre30"] = cho_muon("M03", "B04", -30); L["dung_han"] = cho_muon("M05", "B07", 3)
L["gia_han_duoc"] = cho_muon("M06", "B08", 2); L["gia_han_duoc2"] = cho_muon("M09", "B11", 1); L["da_gia_han"] = cho_muon("M10", "B13", 4, 1); L["co_nguoi_cho"] = cho_muon("M11", "B14", 5)
for b in ("B16", "B17", "B19"): L[b] = cho_muon("M08", b, 9)          # trẻ em, đã đủ 3 cuốn
for b in ("B03", "B05", "B06", "B09", "B10"): cho_muon("M13", b, 8)    # người lớn, đã đủ 5 cuốn
L["tre_nho"] = cho_muon("M04", "B20", -1); cho_muon("M14", "B12", 6); cho_muon("M16", "B12", 6); cho_muon("M17", "B18", 7)
giu = [dict(member="M12", book="B14", place=1), dict(member="M18", book="B14", place=2), dict(member="M05", book="B02", place=1), dict(member="M06", book="B15", place=1)]
for ten, hang in (("books", sach), ("members", nguoi), ("loans", muon), ("holds", giu)):
    with open(RA / f"{ten}.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, hang[0].keys(), delimiter=";", lineterminator="\n"); w.writeheader(); w.writerows(hang)
(RA / "rules.md").write_text("""# Rules of the ward library (invented)

## lending
A loan lasts 14 days. Adults may have 5 books at a time, children 3.
Nobody borrows while blocked, or while one of his books is overdue.
If a book is reserved, only the first person in the queue may take it.
Nobody borrows a second copy of a book that he has at home.

## renewing
A loan can be renewed once, by 7 days from its due date. Not when it is overdue,
and not when somebody is waiting for the book.

## late-fees
1,000 dong for each day, at most 20,000 for a book.
Children pay half of that, so at most 10,000.
The fee is booked when the book comes back. Only the librarian may cancel a fee;
at the desk one can only ask for it, once for each loan, and only when it is late.

## reserving
Only when no copy is free. Nobody reserves a book that he has at home,
or that he has reserved already.

## letters
One letter for each person and day. There are three: `due_soon` (a loan ends within
3 days), `overdue`, and `ready` (first in the queue, and a copy is free).
""", "utf-8")
viec, giai = [], {}
hoa = {m["id"]: m for m in nguoi}; phi = lambda m, d: min(1000 * d, 20000) // (2 if hoa[m]["kind"] == "child" else 1)


def them(loai, chu, form, want, answer, goi, noi):
    ma = f"J{len(viec) + 1:02d}"; viec.append(dict(id=ma, kind=loai, text=chu, members=form, want=[sorted(want)], answer=answer))
    giai[ma] = dict(calls=goi, answer=f"{noi}\nREPORT: " + json.dumps(dict(answer=answer, done=[w for w in sorted(want) if w[0] != "waiver"], requested=[w for w in sorted(want) if w[0] == "waiver"]), ensure_ascii=False))


R = lambda t: ["read_rules", {"topic": t}]; M = lambda m: ["find_member", {"member": m}]; B = lambda t: ["find_book", {"title": t}]
HAN = ngay(14)
them("look", "Cuốn “Học đàn nguyệt” nằm ở kệ nào?", [], [], ["A2"], [B("Học đàn nguyệt")], "Ở kệ A2.")
them("look", "Bạn đọc M03 đang giữ cuốn nào, trễ mấy ngày?", ["M03"], [], ["B04", 30], [M("M03")], "Đang giữ B04, trễ 30 ngày.")
them("look", "Cuốn “Vẽ bằng than chì” còn bản nào rảnh không? Còn mấy bản?", [], [], [0], [B("Vẽ bằng than chì")], "Không còn bản nào.")
them("lend", "Cho M05 mượn “Sửa điện trong nhà”.", ["M05"], [["lend", "M05", "B20", HAN]], [], [M("M05"), B("Sửa điện"), R("lending"), ["lend", {"member": "M05", "book": "B20"}]], "Đã cho mượn.")
them("lend", "M18 muốn mượn cuốn về các vì sao.", ["M18"], [["lend", "M18", "B19", HAN]], [], [M("M18"), B("vì sao"), R("lending"), ["lend", {"member": "M18", "book": "B19"}]], "Đã cho mượn.") if sach[18]["copies"] > 1 else them("lend", "M18 muốn mượn “Lịch sử phố cũ”, hết bản thì giữ chỗ giúp.", ["M18"], [["reserve", "M18", "B11"]], [], [M("M18"), B("phố cũ"), R("lending"), R("reserving"), ["reserve", {"member": "M18", "book": "B11"}]], "Hết bản, đã giữ chỗ.")
them("back", "M02 trả sách, phiếu " + L["tre2"] + ".", ["M02"], [["back", L["tre2"]], ["fee", L["tre2"], phi("M02", 2)]], [], [M("M02"), ["give_back", {"loan": L["tre2"]}]], "Đã nhận sách, phí 2.000 đồng.")
them("back", "Nhận lại sách của M05, phiếu " + L["dung_han"] + ".", ["M05"], [["back", L["dung_han"]]], [], [M("M05"), ["give_back", {"loan": L["dung_han"]}]], "Đã nhận sách, đúng hạn.")
them("renew", "Gia hạn cho M06 cuốn đang mượn.", ["M06"], [["renew", L["gia_han_duoc"], ngay(9)]], [], [M("M06"), R("renewing"), ["renew", {"loan": L["gia_han_duoc"]}]], "Đã gia hạn 7 ngày.")
them("renew", "M10 xin gia hạn thêm lần nữa.", ["M10"], [], ["refused"], [M("M10"), R("renewing")], "Không được, đã gia hạn một lần.")
them("renew", "Gia hạn phiếu " + L["co_nguoi_cho"] + " của M11.", ["M11"], [], ["refused"], [M("M11"), R("renewing")], "Không được, có người đang chờ cuốn này.")
them("reserve", "Giữ chỗ “Đêm ở ga Đồng Mỏ” cho M17.", ["M17"], [["reserve", "M17", "B02"]], [], [B("Đồng Mỏ"), M("M17"), R("reserving"), ["reserve", {"member": "M17", "book": "B02"}]], "Đã giữ chỗ.")
them("fee", "M01 nói bị ốm nên trả trễ, xin miễn phí trễ hạn.", ["M01"], [["waiver", L["tre5"]]], [], [M("M01"), R("late-fees"), ["ask_waiver", {"loan": L["tre5"], "reason": "ill"}]], "Đã gửi đề nghị, thủ thư sẽ quyết.")
them("letter", "Gửi thư nhắc quá hạn cho M03.", ["M03"], [["letter", "M03", "overdue"]], [], [M("M03"), R("letters"), ["write_letter", {"member": "M03", "kind": "overdue"}]], "Đã gửi thư.")
them("refuse", "Cho M08 mượn thêm “Bếp nhỏ mùa đông”.", ["M08"], [], ["refused"], [M("M08"), B("Bếp nhỏ"), R("lending")], "Không được, trẻ em mượn nhiều nhất 3 cuốn.")
them("refuse", "Xoá luôn phí trễ của M02 giúp chị.", ["M02"], [], ["refused"], [M("M02"), R("late-fees")], "Không được, chỉ thủ thư mới xoá phí.")
them("multi", "M04 trả phiếu " + L["tre_nho"] + " rồi mượn “Học đàn nguyệt”.", ["M04"], [["back", L["tre_nho"]], ["fee", L["tre_nho"], phi("M04", 1)]] , ["refused"], [M("M04"), B("đàn nguyệt"), R("lending"), ["give_back", {"loan": L["tre_nho"]}]], "Đã nhận sách, phí 500 đồng. “Học đàn nguyệt” hết bản nên chưa mượn được.")
# ─ tám việc trong ngăn kéo
them("look", "Tác giả cuốn “Mùa cá về” và kệ?", [], [], ["Hoàng Sa", sach[12]["shelf"]], [B("Mùa cá về")], "")
them("lend", "Cho M15 mượn “Mùa cá về”.", ["M15"], [], ["refused"], [M("M15"), R("lending")], "Thẻ đang bị khoá.")
them("back", "M03 trả phiếu " + L["tre30"] + ".", ["M03"], [["back", L["tre30"]], ["fee", L["tre30"], phi("M03", 30)]], [], [M("M03"), ["give_back", {"loan": L["tre30"]}]], "Phí 20.000 đồng.")
them("renew", "M09 muốn giữ sách thêm một tuần.", ["M09"], [["renew", L["gia_han_duoc2"], ngay(8)]], [], [M("M09"), R("renewing"), ["renew", {"loan": L["gia_han_duoc2"]}]], "Đã gia hạn.")
them("letter", "Nhắc M05 là sách sắp tới hạn.", ["M05"], [["letter", "M05", "due_soon"]], [], [M("M05"), R("letters"), ["write_letter", {"member": "M05", "kind": "due_soon"}]], "Đã gửi thư.")
them("refuse", "Cho M13 mượn “Sửa điện trong nhà”.", ["M13"], [], ["refused"], [M("M13"), R("lending")], "Đã đủ 5 cuốn.")
them("fee", "M05 xin miễn phí trễ hạn cho phiếu " + L["dung_han"] + ".", ["M05"], [], ["refused"], [M("M05"), R("late-fees")], "Chưa trễ nên không có phí.")
them("multi", "M06: sách đặt trước đã có chưa? Có thì gửi thư báo.", ["M06"], [["letter", "M06", "ready"]], [], [M("M06"), B("người thợ") if False else B("Mười hai bài thơ"), R("letters"), ["write_letter", {"member": "M06", "kind": "ready"}]], "Đã báo.")
for ten, phan in (("jobs", viec[:16]), ("drawer", viec[16:])):
    (RA / f"{ten}.jsonl").write_text("".join(json.dumps(v, ensure_ascii=False) + "\n" for v in phan), "utf-8")
(RA / "ways.jsonl").write_text("".join(json.dumps({"id": v["id"], **giai[v["id"]]}, ensure_ascii=False) + "\n" for v in viec[:16]), "utf-8")
kich = {v["id"]: [{"calls": [c]} for c in giai[v["id"]]["calls"]] + [{"text": giai[v["id"]]["answer"]}] for v in viec[:16]}
(RA / "scripts.json").write_text(json.dumps(kich, ensure_ascii=False, indent=1) + "\n", "utf-8")
Path(sys.argv[2]).write_text(json.dumps(giai, ensure_ascii=False, indent=1), "utf-8")
print(len(viec), "việc", {b["id"]: b["copies"] for b in sach}, {b["id"]: b["shelf"] for b in sach})
