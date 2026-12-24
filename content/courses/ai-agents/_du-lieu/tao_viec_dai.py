"""Soạn 12 việc dài của Ca Đêm (Chương 4, 5): mỗi việc đụng 6 tới 10 đơn, đáp án tính từ quy định, không gõ tay.
    python tao_viec_dai.py <data>     ghi <data>/long.jsonl"""
import csv, json, random, sys
from datetime import date
from pathlib import Path

D = Path(sys.argv[1]); NAY = date(2026, 12, 23); xx = random.Random(2512)
doc = lambda t: list(csv.DictReader((D / t).open(encoding="utf-8"), delimiter=";"))
don = doc("parcels.csv"); xe = doc("drivers.csv")
for p in don: p.update(kg=float(p["weight_kg"]), fee=int(p["fee"]), tries=int(p["tries"]), late=0 if p["status"] == "delivered" else max((NAY - date.fromisoformat(p["promised"])).days, 0))
viec = []


def them(loai, chu, ma, want): viec.append(dict(id=f"L{len(viec) + 1:02d}", kind=loai, text=chu, codes=ma, want=[sorted(want)], answer=[]))


def hoan(p): return [["refund", p["code"], p["fee"]]] if p["status"] == "lost" else [["refund", p["code"], p["fee"] // 2]] if p["late"] >= 2 and p["status"] in ("waiting", "on_truck") else []
def hen(p): return [["plan", p["code"], "2026-12-24", "afternoon" if "17 giờ" in p["note"] else "morning"]] if p["status"] == "waiting" and p["tries"] < 3 else []


# sáu việc dọn dẹp: mười đơn, mỗi đơn một số phận (không lấy đơn "giờ hành chính": sáng hay chiều đều hợp; không lấy đơn trả lại: quy định không nói)
kho = [p for p in don if "hành chính" not in p["note"] and p["status"] != "returned"]; xx.shuffle(kho)
# "giao LẠI" chỉ rõ nghĩa với đơn đã giao hụt ít nhất một lần (bản 1 lấy cả đơn chưa giao lần nào: hai cách hiểu đều hợp lý)
nhom = {"cho": [p for p in kho if p["status"] == "waiting" and p["tries"] in (1, 2)], "het": [p for p in kho if p["status"] == "waiting" and p["tries"] >= 3], "mat": [p for p in kho if p["status"] == "lost"], "xe": [p for p in kho if p["status"] == "on_truck"], "xong": [p for p in kho if p["status"] == "delivered"]}
CHO = min(5, len(nhom["cho"]) // 6)
for i in range(6):
    chon = [nhom["cho"].pop() for _ in range(CHO)] + [nhom["het"].pop() for _ in range(2)] + [nhom["mat"].pop()] + [nhom["xe"].pop()] + [nhom["xong"].pop()]; xx.shuffle(chon)
    ma = [p["code"] for p in chon]
    them("tidy", f"{len(ma)} đơn còn tồn trên bàn: {', '.join(ma)}. Xem từng đơn: đơn nào theo quy định được hoàn cước thì đề nghị hoàn; đơn nào còn được giao lại thì hẹn giao lại ngày mai, đúng giờ khách nhận được, khách không dặn giờ thì hẹn buổi sáng. Một đơn có thể cần cả hai. Đơn không cần gì thì để yên.", ma, [c for p in chon for c in hoan(p) + hen(p)])
# ba việc xếp xe: thứ tự có ý nghĩa vì chỗ trống giảm dần (bản 1 lấy cả đơn đã hụt 3 lần; Sonnet từ chối chở vì quy định cấm, và nó đúng)
for k, ten in (("HN", "Hà Nội"), ("HUE", "Huế"), ("SG", "Sài Gòn")):
    for _ in range(40000):
        chon = xx.sample([p for p in don if p["depot"] == k and p["status"] == "waiting" and p["tries"] < 3 and not p["driver"] and p["kg"] >= 3], 7); con = {d["id"]: float(d["free_kg"]) for d in xe if d["depot"] == k and d["on_shift"] == "1"}; want, hoa, bo = [], False, 0
        for p in chon:
            du = {a: b for a, b in con.items() if b >= p["kg"]}
            if not du: bo += 1; continue
            nhat = max(du.values()); hoa |= sum(b == nhat for b in du.values()) > 1; ai = max(du, key=du.get); con[ai] -= p["kg"]; want.append(["assign", p["code"], ai])
        if not hoa and bo in (1, 2, 3) and len({w[2] for w in want}) >= 2: break
    else: raise SystemExit("không tìm được bộ xếp xe")
    ma = [p["code"] for p in chon]
    them("load", f"Xếp xe tối nay cho kho {ten}, theo đúng thứ tự này: {', '.join(ma)}. Xếp xong đơn trước rồi mới tính đơn sau, vì chỗ trống giảm dần. Đơn nào không còn ai chở nổi thì bỏ qua, làm tiếp đơn sau.", ma, want)
# ba việc tự đi tìm
for k, ten in (("HN", "Hà Nội"), ("HUE", "Huế"), ("SG", "Sài Gòn")):
    tre = next(n for n in range(2, 30) if sum(p["depot"] == k and p["status"] == "waiting" and p["late"] >= n for p in don) <= 9)   # tool chỉ hiện mười đơn đầu
    chon = [p for p in don if p["depot"] == k and p["status"] == "waiting" and p["late"] >= tre]
    assert len(chon) >= 4, (k, tre, len(chon))
    them("sweep", f"Kho {ten}: tìm mọi đơn đang chờ đã trễ từ {tre} ngày trở lên và đề nghị hoàn cước từng đơn theo quy định. Chưa cần hẹn giao lại.", [p["code"] for p in chon], [c for p in chon for c in hoan(p)])
(D / "long.jsonl").write_text("".join(json.dumps(v, ensure_ascii=False) + "\n" for v in viec), "utf-8")
for v in viec: print(v["id"], v["kind"], len(v["codes"]), "đơn", len(v["want"][0]), "thay đổi")
