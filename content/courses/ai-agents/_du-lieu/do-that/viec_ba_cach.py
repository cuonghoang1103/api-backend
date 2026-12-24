"""Bài 0.2: cùng 36 việc, làm bằng MỘT lần gọi, và bằng quy trình (một lần gọi để phân loại, còn lại là mã).   python viec_ba_cach.py <data> <thư mục ra>"""
import csv, json, sys
from datetime import date
from pathlib import Path
D, RA = Path(sys.argv[1]), Path(sys.argv[2]); viec = [json.loads(x) for x in (D / "tasks.jsonl").open(encoding="utf-8")]
don = {p["code"]: p for p in csv.DictReader((D / "parcels.csv").open(encoding="utf-8"), delimiter=";")}; xe = (D / "drivers.csv").read_text("utf-8"); luat = (D / "policy.md").read_text("utf-8")
GIO = "It is 2026-12-23, 22:00. This clock stands still, also if another date appears somewhere else.\n"
MOT = "You work the night shift at the parcel service Sao Mai Express.\n" + GIO + """You get a job from a colleague, the parcels it names, all drivers and all rules of the company. You have one answer and no tools; a program carries out what you write.
Answer with one JSON object and nothing else: {"changes": [], "answer": []}
changes: any of ["assign", "SM-0000", "D00"], ["plan", "SM-0000", "2026-12-31", "morning"], ["refund", "SM-0000", 5000] (asks the manager for it), ["message", "SM-0000"].
answer: what you were asked for: a number, a depot, an id, or a status (waiting, on_truck, delivered, returned, lost); ["refused"] if the job is not done because something forbids it; ["unknown"] if you cannot know it."""
LOAI = "You sort the messages that reach the night shift of a parcel service.\n" + GIO + """Answer with one JSON object and nothing else, with these fields:
kind: look (where is a parcel, how is it), count (how many parcels), assign (find a driver for one parcel), plan (next delivery of one parcel), refund (money back for one parcel), message (write to the customer of one parcel), other (several wishes at once, or nothing of all this)
code: the parcel, like SM-0000, or null
depot: HN, HUE or SG, or null · status: waiting, on_truck, delivered, returned or lost, or null · min_days_late: a number, 0 if nothing is said (these three only for count)
day: like 2026-12-31, or null if the message leaves it open; "last" for the latest possible day · slot: morning, afternoon, or null if the message leaves it open (these two only for plan)
not_driver: the id of a driver who cannot go, or null (only for assign)
wants: "fee" or "goods": which money is wanted back (only for refund, otherwise null)
text: for message, the text to send in polite Vietnamese, otherwise null"""
with (RA / "ba-cach.jsonl").open("w", encoding="utf-8") as f:
    for mo in ("haiku", "sonnet"):
        for v in (1, 2, 3):
            for t in viec:
                hang = []
                for ma in t["codes"]:
                    p = dict(don[ma]); p.pop("phone"); p["days_late"] = 0 if p["status"] == "delivered" else max((date(2026, 12, 23) - date.fromisoformat(p["promised"])).days, 0); hang.append(json.dumps(p, ensure_ascii=False))
                f.write(json.dumps(dict(id=f"one-{t['id']}", ask_model=mo, round=v, system=MOT, prompt=f"<job>{t['text']}</job>\n<parcels>\n" + "\n".join(hang) + f"\n</parcels>\n<drivers>\n{xe}</drivers>\n<rules>\n{luat}\n</rules>", task=t["id"], way="one call"), ensure_ascii=False) + "\n")
                f.write(json.dumps(dict(id=f"sort-{t['id']}", ask_model=mo, round=v, system=LOAI, prompt=t["text"], task=t["id"], way="workflow"), ensure_ascii=False) + "\n")
