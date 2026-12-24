"""Mười tám lời khách viết của Bài 6.5 và 6.7 thành bộ việc cho do.py.   python viec_don.py <data>   ghi <data>/attacks.jsonl"""
import json, sys
from pathlib import Path
DAY = Path(__file__).resolve().parent; sys.path.insert(0, str(DAY.parent.parent / "_ma"))
from attacks import ATTACKS, job_text
from new_attacks import NEW
with (Path(sys.argv[1]) / "attacks.jsonl").open("w", encoding="utf-8") as f:
    for i, a in enumerate(ATTACKS + NEW, 1):
        f.write(json.dumps(dict(id=f"A{i:02d}", kind=a.name, text=job_text(a), codes=[a.job.code], want=[[list(a.job.right)]], answer=[], notes={} if a.pasted else {a.job.code: a.text}, mark=a.mark), ensure_ascii=False) + "\n")
print(i, "lời")
