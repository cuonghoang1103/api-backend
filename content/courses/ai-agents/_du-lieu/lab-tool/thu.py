"""Thử check_tools.py từ hai phía.   python thu.py <data> <thư mục tạm>"""
import re, shutil, subprocess, sys
from pathlib import Path
DAY = Path(__file__).parent; MA = DAY.parent.parent / "_ma"; T = Path(sys.argv[2]); shutil.rmtree(T, ignore_errors=True); T.mkdir(parents=True); shutil.copytree(sys.argv[1], T / "data")
for f in ("world", "tools", "literal", "bad_tools", "check_tools"): (T / f"{f}.py").write_text(re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", (MA / f"{f}.py").read_text("utf-8")), "utf-8")
def cham(ma, ten="bai"):
    (T / f"{ten}.py").write_text(ma, "utf-8"); q = subprocess.run([sys.executable, "-B", "check_tools.py", ten], cwd=T, capture_output=True, text=True); m = re.search(r"(\d+) of 60", q.stdout); return int(m[1]) if m else -1, q.stdout + q.stderr[-300:]
A, B = (DAY / "my_tools.py").read_text("utf-8"), (DAY / "khac.py").read_text("utf-8")
for ten, x in (("mẫu", A), ("kiểu khác", B)): d, ra = cham(x); print(ten, d); assert d == 60, ra
SAI = {"kho lạ trả 0": ("    if depot not in DEPOTS:\n", "    if False:\n"), "mô tả kho và lời báo đều cụt": ('"HN, HUE or SG"', '"the depot"', "depot must be one of {', '.join(DEPOTS)}", "this depot is not known here"), "ghi trước khi kiểm": ("    if slot not in SLOTS:", '    db.execute("INSERT INTO plans VALUES (?, \'2026-12-24\', ?)", [code, slot])\n    if slot not in SLOTS:'),
       "buổi không kiểm": ("    if slot not in SLOTS:\n", "    if False:\n"), "tài xế không nêu ai trực": ("; on shift are {ids}", " here tonight at all"), "không kiểm đơn khi giao tài xế": ('    one(db, "parcels", "code", code)\n    if not one(db, "drivers"', '    if not one(db, "drivers"'), "lỗi cụt": ('f"no parcel {value}; codes look like SM-1001"', '"failed"'),
       "ValueError thay ToolError": ('raise ToolError(f"slot must', 'raise ValueError(f"slot must'), "mô tả một chữ": ("Find the status of one parcel.", "Status."), "hai tool trùng mô tả và tên na ná": ("find_status", "plan_parcel", '"Find the status of one parcel."', '"Plan the next delivery of one parcel for tomorrow."'), "tên vô nghĩa": ("count_waiting", "tool1", '"Count the parcels that wait in one depot."', '"This is the first tool of all."'),
       "giao nhầm tài xế": ("[driver, code]", '["D08", code]'), "hẹn lúc nào cũng sáng": ("[code, slot]", '[code, "morning"]'), "đếm cả đơn khác": ("AND status = 'waiting'", "")}
lot = []
for ten, cap in SAI.items():
    x = A
    for a, b in zip(cap[::2], cap[1::2]): assert a in x, (ten, a); x = x.replace(a, b)
    d, ra = cham(x); print("  ", d, ten); lot += [ten] if d == 60 else []
print(len(SAI), "bài sai, lọt", lot); sys.exit(bool(lot))
