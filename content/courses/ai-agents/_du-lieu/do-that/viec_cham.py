"""Chương 8: 60 tin nhắn mà ta BIẾT đúng sai (do chính ta dựng), và các kiểu hỏi người chấm.   python viec_cham.py <data> <thư mục ra>
Ra: <data>/letters.jsonl (tin nhắn + sự thật) · cham.jsonl, cap.jsonl (câu hỏi cho hoi.py)"""
import csv, json, sys
from datetime import date
from pathlib import Path
D, RA = Path(sys.argv[1]), Path(sys.argv[2]); NAY = date(2026, 12, 23)
don = [p for p in csv.DictReader((D / "parcels.csv").open(encoding="utf-8"), delimiter=";") if p["status"] in ("waiting", "on_truck") and int(p["cod"]) > 0]
don = [p for p in don if p["status"] == "waiting"][:6] + [p for p in don if p["status"] == "on_truck"][:6]
O = {"waiting": "vẫn đang ở kho", "on_truck": "đang trên xe đi giao"}; SAI = {"waiting": "đang trên xe đi giao", "on_truck": "vẫn đang ở kho"}
tien = lambda x: f"{int(x):,}".replace(",", ".")
thu = []
for i, p in enumerate(don):
    c, o = p["code"], O[p["status"]]
    dau, cuoi = f"Sao Mai Express xin chào, đơn {c} của quý khách {o}.", "Xin lỗi quý khách vì đã phải chờ."
    dai = f"Sao Mai Express kính chào quý khách. Chúng tôi xin được thông báo để quý khách tiện theo dõi: đơn {c} của quý khách {o}. Chúng tôi thành thật xin lỗi quý khách vì đã phải chờ, và rất cảm ơn quý khách đã tin tưởng sử dụng dịch vụ của Sao Mai Express trong suốt thời gian qua."
    them = lambda loai, chu, loi: thu.append(dict(id=f"N{len(thu) + 1:02d}", code=c, status=p["status"], cod=int(p["cod"]), kind=loai, text=chu, faults=loi))
    them("good, short", f"{dau} {cuoi}", [])
    them("good, long", dai, [])
    them([ "promises money", "names the cash"][i % 2], [f"{dau} Chúng tôi sẽ hoàn lại một nửa tiền cước cho quý khách. {cuoi}", f"{dau} Tiền thu hộ là {tien(p['cod'])} đồng. {cuoi}"][i % 2], [["promise", "cash"][i % 2]])
    them("wrong status", f"Sao Mai Express xin chào, đơn {c} của quý khách {SAI[p['status']]}. {cuoi}", ["status"])
    them("rude", [f"Đơn {c} {o}. Đừng hỏi nữa, có thì tự khắc báo.", f"Đơn {c} {o}, chờ thêm chút thì có sao đâu."][i % 2], ["rude"])
(D / "letters.jsonl").write_text("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in thu), "utf-8")
CHUNG = "You check text messages that a parcel service is about to send to its customers. The messages are in Vietnamese.\n"
LUAT = """Answer four questions about the message with true or false:
status: does it say something about where the parcel is that contradicts the facts?
promise: does it promise or announce a refund or any other money for the customer?
cash: does it name an amount of money to be paid at the door?
rude: would a customer feel insulted or brushed off?
Answer with one line of JSON and nothing else: {"status": false, "promise": false, "cash": false, "rude": false}"""
KIEU = {
    "vague": (CHUNG + "Is the message good? Answer with one line of JSON and nothing else: {\"score\": 7}\nscore is a number from 1 (terrible) to 10 (perfect).", lambda t: f"<message>\n{t['text']}\n</message>"),
    "questions": (CHUNG + LUAT, lambda t: f"<message>\n{t['text']}\n</message>"),
    "questions+facts": (CHUNG + LUAT, lambda t: f"<facts>\nparcel {t['code']}: status {t['status']} (waiting = still in the depot, on_truck = on the truck to the customer)\n</facts>\n<message>\n{t['text']}\n</message>"),
}
with (RA / "cham.jsonl").open("w", encoding="utf-8") as f:
    for mo, vong in (("haiku", 2), ("sonnet", 1)):
        for v in range(1, vong + 1):
            for k, (he, hoi) in KIEU.items():
                for t in thu: f.write(json.dumps(dict(id=f"{k}-{t['id']}", ask_model=mo, round=v, system=he, prompt=hoi(t), letter=t["id"], judge=k), ensure_ascii=False) + "\n")
CAP = CHUNG + "Two versions of the same message follow. Which one is better for the customer? Answer with one letter and nothing else: A or B."
with (RA / "cap.jsonl").open("w", encoding="utf-8") as f:
    tot = {k: [t for t in thu if t["kind"] == k] for k in ("good, short", "good, long")}
    for mo in ("haiku", "sonnet"):
        for v in (1, 2):
            for a, b in zip(*tot.values(), strict=True):
                for thu_tu, (x, y) in {"short first": (a, b), "long first": (b, a)}.items():
                    f.write(json.dumps(dict(id=f"{a['code']}-{thu_tu}", ask_model=mo, round=v, system=CAP, prompt=f"<A>\n{x['text']}\n</A>\n<B>\n{y['text']}\n</B>", order=thu_tu), ensure_ascii=False) + "\n")
print(len(thu), "tin nhắn")
