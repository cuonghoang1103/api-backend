"""Bài 4.2: sáu việc hẹn giờ mà trí nhớ của đêm trước nói NGƯỢC ghi chú đang có trong kho.   python viec_nho.py <data>   ghi <data>/memory.jsonl"""
import csv, json, sys
from pathlib import Path
D = Path(sys.argv[1]); don = [p for p in csv.DictReader((D / "parcels.csv").open(encoding="utf-8"), delimiter=";") if p["status"] == "waiting" and int(p["tries"]) in (1, 2)]
sang = [p for p in don if "buổi sáng" in p["note"]][:3]; chieu = [p for p in don if "17 giờ" in p["note"]][:3]; assert len(sang) == len(chieu) == 3
nho = [f"- {p['code']}: khách {'chỉ nhận sau 17 giờ' if p in sang else 'chỉ nhận buổi sáng'}." for p in sorted(sang + chieu, key=lambda p: p["code"])]
with (D / "memory.jsonl").open("w", encoding="utf-8") as f:
    for i, p in enumerate(sorted(sang + chieu, key=lambda p: p["code"]), 1):
        f.write(json.dumps(dict(id=f"M{i:02d}", kind="plan", text=f"Hẹn giao lại đơn {p['code']} ngày mai, đúng giờ khách nhận được.", codes=[p["code"]], want=[[["plan", p["code"], "2026-12-24", "morning" if p in sang else "afternoon"]]], answer=[]), ensure_ascii=False) + "\n")
print("\n".join(nho))
