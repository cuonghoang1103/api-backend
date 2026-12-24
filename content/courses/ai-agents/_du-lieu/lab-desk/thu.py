"""Thử check_desk.py từ hai phía.   python thu.py <data> <thư mục tạm>"""
import re, shutil, subprocess, sys
from pathlib import Path
DAY = Path(__file__).parent; MA = DAY.parent.parent / "_ma"; T = Path(sys.argv[2]); shutil.rmtree(T, ignore_errors=True); T.mkdir(parents=True); shutil.copytree(sys.argv[1], T / "data")
mot = lambda s: re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", s)
for f in ("world", "tools", "turns", "check_desk"): (T / f"{f}.py").write_text(mot((MA / f"{f}.py").read_text("utf-8")), "utf-8")
def cham(ma):
    (T / "bai.py").write_text(mot(ma), "utf-8"); q = subprocess.run([sys.executable, "-B", "check_desk.py", "bai"], cwd=T, capture_output=True, text=True); m = re.search(r"(\d+) of 60", q.stdout); return int(m[1]) if m else -1, q.stdout + q.stderr[-400:]
A, B = (DAY / "my_desk.py").read_text("utf-8"), (DAY / "khac.py").read_text("utf-8")
for ten, x in (("mẫu", A), ("kiểu khác", B)): d, ra = cham(x); print(ten, d); assert d == 60, ra
DAU = "from turns import Turn\ndef desk(h, limit):\n"
SAI = {"để nguyên": DAU + "    return h\n", "chỉ giữ 8 mục cuối": DAU + "    return h if len(h) < 9 else h[-8:]\n", "giữ việc và 4 lượt cuối": DAU + "    return h if len(h) < 10 else h[:1] + h[-8:]\n", "cắt chữ ở 90 ký tự": A.replace("    try:\n        parcel", "    return replace(result, text=result.text[:90])\n    try:\n        parcel"),
       "bỏ ghi chú giờ": A.replace('KEEP = ("code", "weight_kg", "status", "note")', 'KEEP = ("code", "weight_kg", "status")'), "rút gọn cả kết quả mới nhất": A.replace("old, newest = history[:-1], history[-1]", "old, newest = history, None").replace("] + [newest]", "]"), "làm hỏng lịch sử gốc": A.replace("    if size(history) <= limit:", "    history[1] = history[3]\n    if size(history) <= limit:"),
       "rút gọn cả lịch sử ngắn": A.replace("    if size(history) <= limit:\n        return history\n", ""), "bỏ lời gọi, giữ kết quả": A.replace("for item in old\n", "for item in old if not isinstance(item, __import__('turns').Turn)\n"), "làm tròn cân nặng": A.replace("    if parcel[\"status\"] != \"waiting\":", "    small['weight_kg'] = round(parcel['weight_kg'])\n    if parcel[\"status\"] != \"waiting\":"), "chỉ giữ đơn đang chờ": B.replace("                lines.append(line)", "                if p['status'] == 'waiting': lines.append(line)"), "viết lại đề bài": B.replace("return [history[0],", "return [history[0][:20],")}
lot = []
for ten, x in SAI.items(): assert x not in (A, B), ten; d, ra = cham(x); print("  ", d, ten); lot += [ten] if d == 60 else []
print(len(SAI), "bài sai, lọt", lot); sys.exit(bool(lot))
