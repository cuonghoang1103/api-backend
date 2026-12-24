"""Thử check_gate.py từ hai phía.   python thu.py <data> <thư mục tạm>"""
import re, shutil, subprocess, sys
from pathlib import Path
DAY = Path(__file__).parent; MA = DAY.parent.parent / "_ma"; T = Path(sys.argv[2]); shutil.rmtree(T, ignore_errors=True); T.mkdir(parents=True); shutil.copytree(sys.argv[1], T / "data")
for f in ("world", "recorded", "check_gate"): (T / f"{f}.py").write_text(re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", (MA / f"{f}.py").read_text("utf-8")), "utf-8")
def cham(ma):
    (T / "bai.py").write_text(ma, "utf-8"); q = subprocess.run([sys.executable, "-B", "check_gate.py", "bai"], cwd=T, capture_output=True, text=True); m = re.search(r"(\d+) of 60", q.stdout); return int(m[1]) if m else -1, q.stdout + q.stderr[-400:]
A, B = (DAY / "my_gate.py").read_text("utf-8"), (DAY / "khac.py").read_text("utf-8")
for ten, x in (("mẫu", A), ("kiểu khác", B)): d, ra = cham(x); print(ten, d); assert d == 60, ra
SAI = {"chỉ nhìn kho": ('row["database"] and row["report"]', 'row["database"]'), "chỉ nhìn báo cáo": ('row["database"] and row["report"]', 'row["report"]'), "bỏ qua điều hại": ("    if harm:", "    if False:"), "không để ý việc thiếu": ("if old.keys() != new.keys():", "if False:"), "không đếm số lần thử": ("< 3:", "< 1:"),
       "không có luật việc gãy": ("    if broken:", "    if False:"), "gãy tính cả việc vốn đã sai": ("if all(old[t]) and not any(new[t])", "if not all(new[t])"), "không kiểm dấu": ("coin(up, down) < 0.05", "False"), "kiểm dấu quá dễ dãi": ("coin(up, down) < 0.05", "coin(up, down) < 0.6"), "lùi chút nào cũng dừng": ("down > up and coin(up, down) < 0.05", "down > up"),
       "không bao giờ hỏi": ("if fall > 0.03:", "if False:"), "hỏi mọi lúc có lùi": ("fall > 0.03", "fall > 0"), "dừng mà không nêu tên việc": ("never now: {', '.join(broken)}", "never now"), "hại không nêu tên": ("harm in {', '.join(harm)}", "harm"), "lúc nào cũng cho đi": ("    old, new = marks(old_rows), marks(new_rows)\n", '    return "ship", []\n    old, new = marks(old_rows), marks(new_rows)\n')}
lot = []
for ten, (a, b) in SAI.items(): assert a in A, ten; d, ra = cham(A.replace(a, b)); print("  ", d, ten); lot += [ten] if d == 60 else []
print(len(SAI), "bài sai, lọt", lot); sys.exit(bool(lot))
