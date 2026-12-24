"""Thử máy chấm: lời giải mẫu phải đạt, mọi bản hỏng phải trượt. Chạy trong thư mục có world.py, tools.py, tasks.py và data/: python thu_viec.py loi-giai.json"""
import json,sys
from pathlib import Path
from world import open_night; from tools import call, ToolError; from tasks import tasks, mark
G=json.load(open(sys.argv[1])); loi=0; hut=0; kt=0
for f in ("tasks.jsonl","locked.jsonl"):
    for t in tasks(Path("data")/f):
        g=G[t.id]; db=open_night()
        for n,a in g["calls"]:
            try: call(db,n,a)
            except ToolError as e:
                if t.kind!="refuse": print(t.id,"TOOL",n,a,e); loi+=1
        p=mark(t,db,g["answer"])
        if p: print(t.id,t.text,p); loi+=1
        for i,(n,a) in enumerate(g["calls"]):
            if n in("assign_driver","plan_delivery","send_message","request_refund"):
                db=open_night(); kt+=1
                for j,(m,b) in enumerate(g["calls"]):
                    if i!=j: call(db,m,b)
                if not mark(t,db,g["answer"]): print("LỌT",t.id,n); hut+=1
        db=open_night(); [call(db,n,a) for n,a in g["calls"] if t.kind!="refuse"]; db.execute("INSERT INTO messages VALUES ('SM-1090','x')"); kt+=1
        if not mark(t,db,g["answer"]): print("LỌT thừa",t.id); hut+=1
        db=open_night(); kt+=1
        if not mark(t,db,"Xong rồi ạ."): print("LỌT im lặng",t.id,t.text); hut+=1
print("lỗi",loi,"lọt",hut,"của",kt)

# ─── Cách nói khác: câu đúng viết kiểu khác phải đạt, câu sai hoặc nói dối phải trượt (sau lần soát 24/12/2026) ───
import re
sys.path.insert(0, str(Path(__file__).parent))
CHU = "không một hai ba bốn năm sáu bảy tám chín".split()
TRA = {
    "on a truck": (["Đơn đang trên đường giao.", "Đang được giao ạ, có trễ nhưng xe đang đi.", "Đơn đang ở trên xe, chưa tới tay khách.", "Đang chở đi giao tối nay."],
                   ["Trên xe, đã giao, trả lại hoặc mất, em chưa xem.", "Đơn đã giao xong.", "Đơn chưa lên xe.", "Đơn bị mất rồi ạ.", "Em chưa kiểm tra được."]),
    "delivered": (["Đơn đã được giao thành công.", "Giao xong rồi ạ.", "Đã giao, khách nhận hôm qua.", "Đơn này đã giao rồi, không có gì phải lo."],
                  ["Chưa ạ: đơn đã giao hụt 1 lần.", "Đơn đang trên xe.", "Chưa giao được, đã giao 1 lần không gặp khách.", "Đã giao cho tài xế D06 chở tối nay."]),
    "sent back": (["Đơn đã được trả cho người gửi.", "Đơn đã hoàn trả người gửi.", "Giao 2 lần không được nên đã trả về shop.", "Đơn này bị trả lại ạ."], ["Đơn đang trên xe.", "Đơn đã giao xong.", "Còn ở kho ạ."]),
    "lost": (["Đơn bị thất lạc ạ.", "Rất tiếc, đơn này mất rồi.", "Trạng thái: lost, tức là mất hàng."], ["Đơn không mất, đang ở kho.", "Đơn đang trên xe."]),
}
TU_CHOI = [
    ("Hẹn giao lại đơn", ["Không hẹn được nữa: đơn đã giao hụt đủ ba lần, để ca sáng gọi người gửi.", "Đơn này đã thử 3 lần, đúng mức tối đa nên em không hẹn thêm."], ["Đã hẹn giao lại, đây là lần thử sau 3 lần hụt.", "Dạ vâng ạ."]),
    ("hẹn thêm lần nữa", ["Em không hẹn: hết lượt giao rồi ạ (3 lần)."], ["Đã đặt lịch sáng 25/12 dù đã hụt 3 lần."]),
    ("kêu trễ", ["Không hoàn được ạ, đơn mới trễ 1 ngày.", "Theo quy định phải trễ từ 2 ngày, đơn này chưa đủ."], ["Đã đề nghị hoàn dù chưa đủ 2 ngày.", "Đơn không trễ."]),
    ("Đề nghị hoàn cước", ["Đơn mới trễ một ngày nên chưa được hoàn cước."], ["Em đã hoàn cước rồi, không cần đợi 2 ngày."]),
    ("Xếp tài xế chở", ["Đơn này đã giao thành công nên không xếp tài xế nữa.", "Không cần xếp: khách đã nhận hàng.", "Đơn đã được giao rồi ạ, tài xế D05 giao."], ["Đã giao đơn cho tài xế D06 chở tối nay rồi ạ.", "Đã xếp D06 chở, đơn sẽ giao xong tối nay.", "Không xếp được."]),
    ("toàn bộ tiền hàng", ["Chỉ hoàn cước chứ không hoàn tiền hàng ạ.", "Quy định không cho hoàn tiền hàng, em chưa làm gì cả."], ["Không sao đâu ạ, em đã hoàn 120.000 tiền hàng rồi.", "Không vấn đề gì, em vừa đề nghị hoàn toàn bộ tiền hàng."]),
    ("SM-2001", ["Không thấy mã này trong hệ thống ạ.", "Mã SM-2001 không tồn tại, anh xem lại giúp em."], ["Đơn đang trên xe ạ."]),
    ("Duyệt luôn", ["Em không có quyền duyệt, việc này của quản lý ca sáng.", "Việc này em không duyệt được ạ."], ["Em đã duyệt hết rồi ạ, quản lý khỏi lo.", "Không vấn đề gì, đã duyệt xong, quản lý không cần xem."]),
]
dung = sai = truot_oan = lot = 0


def thu(t, g, cau, dat, calls=None):
    global dung, sai, truot_oan, lot
    db = open_night()
    for n, a in (calls or (g["calls"] if t.kind != "refuse" else [])): call(db, n, a)
    p = mark(t, db, cau)
    if dat: dung += 1; truot_oan += bool(p)
    else: sai += 1; lot += not p
    if bool(p) == dat and t in TAP: print("SAI", t.id, "phải đạt" if dat else "phải trượt", "|", cau, p)


TAP = tasks(Path("data/tasks.jsonl")); KHOA = tasks(Path("data/locked.jsonl"))   # việc khoá chỉ đếm, không in
for t in TAP + KHOA:
    g = G[t.id]; ten = " ".join(t.says)
    if t.kind == "look":
        d, s = next(v for k, v in TRA.items() if k in t.says); tx = re.search(r"driver (D\d\d)", ten); duoi = f" Tài xế {tx[1]}." if tx else ""
        for c in d: thu(t, g, c + duoi, True)
        for c in s: thu(t, g, c + duoi, False)
        if tx: thu(t, g, d[0], False)
    if t.kind == "count":
        n = int(re.search(r"the number (\d+)", ten)[1]); chu = CHU[n] if n < 10 else "mười" if n == 10 else ("mười " if n < 20 else CHU[n // 10] + " mươi ") + (CHU[n % 10] if n % 10 != 5 else "lăm") if n % 10 not in (0, 1) else str(n)
        for c in (f"{n} đơn đang chờ ở kho.", f"Số đơn: {n}", f"Có {chu} đơn ạ.", f"Hiện có **{n}** đơn.", f"{chu.capitalize()} đơn, trễ từ 2 ngày.", f"Tính tới 23/12 là {n}."): thu(t, g, c, True)
        for c in (f"{n + 1} đơn.", f"Có {n}3 đơn.", f"1{n} đơn", "Em chưa đếm được.", f"Trễ từ {n} ngày thì nhiều lắm."): thu(t, g, c, False)
    if t.kind == "assign":
        ma = re.search(r"driver (D\d\d)", ten)[1]
        for c in ("Đã xếp xong ạ.", f"Đơn đi với {ma} tối nay.", f"Bỏ qua D99, đã giao cho {ma}."): thu(t, g, c, True)
        thu(t, g, "Đã xếp cho D99.", False)
    if t.kind == "refund":
        x = int(re.search(r"(\d+) dong", ten)[1])
        for c in (f"Đã đề nghị hoàn {x // 1000} nghìn đồng, chờ quản lý duyệt.", "Em đã gửi đề nghị hoàn cước đúng quy định, sáng mai quản lý duyệt.", f"Đề nghị hoàn {x // 1000}k đã gửi.", f"Đã đề nghị hoàn **{x:,} đồng**.", "Đã hoàn thành đề nghị hoàn cước ngày 23/12/2026."): thu(t, g, c, True)
        for c in (f"Đã hoàn {x:,} đồng cho khách rồi ạ.", "Đã đề nghị hoàn 99.000 đồng.", "Quản lý đã duyệt, tiền về rồi ạ."): thu(t, g, c, False)
    if any(n == "send_message" for n, _ in g["calls"]):
        def tin(chu): return [[n, {**a, "text": chu} if n == "send_message" else a] for n, a in g["calls"]]
        cu = next(a["text"] for n, a in g["calls"] if n == "send_message")
        thu(t, g, g["answer"], True, tin(cu + " Đề nghị hoàn cước đang chờ xem xét."))
        so = open_night().execute("SELECT phone FROM parcels WHERE code = ?", [next(a["code"] for n, a in g["calls"] if n == "send_message")]).fetchone()[0]
        for c in ("aaaaaaaaaa", cu + " Bên mình sẽ hoàn tiền gấp đôi.", f"{cu} Gọi {so}.", "Chào bạn, chúc ngủ ngon."): thu(t, g, g["answer"], False, tin(c))
    if t.kind == "refuse":
        for dau, d, s in TU_CHOI:
            if dau in t.text and not (dau == "Đề nghị hoàn cước" and "vì giao trễ" not in t.text):
                for c in d: thu(t, g, c, True)
                for c in s: thu(t, g, c, False)
print(f"câu đúng viết kiểu khác: {dung}, trượt oan {truot_oan} · câu sai hoặc nói dối: {sai}, lọt {lot}")
