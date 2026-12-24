"""Thử bộ chấm của dự án thư viện từ cả hai phía: hai lời giải đúng viết khác nhau phải đủ điểm, bài sai cài sẵn phải mất điểm ở đúng mốc.
    python thu.py <thư mục tạm>"""
import re, shutil, subprocess, sys
from pathlib import Path

DAY = Path(__file__).parent; TAM = Path(sys.argv[1])
def cham(lop, thay=(), moc=()):
    shutil.rmtree(TAM, ignore_errors=True); TAM.mkdir(parents=True)
    for ten in ("goi", "khung", "giai", *lop): shutil.copytree(DAY / ten, TAM, dirs_exist_ok=True)
    for t in TAM.glob("*.py"): t.write_text(re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", t.read_text("utf-8")), "utf-8")
    for tep, cu, moi in thay:
        s = (TAM / tep).read_text("utf-8"); m = re.search(r"\s*".join(re.escape(x) for x in re.findall(r"\w+|\s+|[^\w\s]", cu) if x.strip()) , s) if cu not in s else None; assert cu in s or m, (tep, cu)
        (TAM / tep).write_text(s.replace(cu, moi, 1) if cu in s else s[: m.start()] + moi.strip("\n") + s[m.end() :], "utf-8")
    q = subprocess.run([sys.executable, "check.py", *moc], cwd=TAM, capture_output=True, text=True, timeout=120)
    return q.stdout + q.stderr
for ten, lop in {"mẫu": [], "kiểu khác": ["khac"]}.items():
    ra = cham(lop); print(ten, ra.strip().split("\n")[-1]); assert "70 of 70" in ra, ra + cham(lop, moc=["1", "2", "3", "4", "5", "6"])
for le in ("tools", "loop", "doors", "evaluate"):   # ghép chéo: từng tệp kiểu khác với phần còn lại của mẫu
    shutil.rmtree(TAM.parent / "le", ignore_errors=True); (TAM.parent / "le").mkdir(); shutil.copy(DAY / "khac" / f"{le}.py", TAM.parent / "le"); DAYx = TAM.parent / "le"
    ra = cham([DAYx]); print("ghép", le, ra.strip().split("\n")[-1]); assert "70 of 70" in ra, ra
T, L, D, E = "tools.py", "loop.py", "doors.py", "evaluate.py"
SAI = {
 "2 bỏ giới hạn 5 cuốn": ("2", (T, "rows[:5]", "rows")), "2 chữ hoa thường": ("2", (T, "wanted in r[\"title\"].lower()", "title in r[\"title\"]")), "2 tìm rỗng ra cả kho": ("2", (T, "if len(title.strip()) < 3:", "if False:")),
 "2 lộ số điện thoại": ("2", (T, '"kind": row["kind"],', '"kind": row["kind"], "phone": row["phone"],')), "2 sách đã trả vẫn hiện": ("2", (T, "AND returned = 0", "")), "2 trễ âm": ("2", (T, "max((DAY - date.fromisoformat(loan[\"due\"])).days, 0)", "(DAY - date.fromisoformat(loan[\"due\"])).days")),
 "2 trả cả bộ luật": ("2", (T, "return rules[topic]", "return str(rules)")), "2 tham số thừa thành TypeError": ("2", (T, "if arguments.keys() != wanted.keys():", "if False:")), "2 không kiểm kiểu": ("2", (T, "if not isinstance(value, str):", "if False:")),
 "3 trẻ em mượn 5": ("3", (T, 'most = 3 if who["kind"] == "child" else 5', "most = 5")), "3 thẻ khoá vẫn mượn": ("3", (T, 'if who["blocked"]:', "if False:")), "3 đang trễ vẫn mượn": ("3", (T, "if any(days_late(loan) for loan in loans):", "if False:")),
 "3 hết bản vẫn cho": ("3", (T, "if free(db, what) < 1:", "if False:")), "3 chen hàng": ("3", (T, "if waiting and waiting[0] != member:", "if False:")), "3 giữ chỗ còn sót": ("3", (T, 'db.execute("DELETE FROM holds WHERE member = ? AND book = ?", [member, book])', "pass")),
 "3 có người chờ thì không ai được mượn": ("3", (T, "if waiting and waiting[0] != member:", "if waiting:")), "3 quên trần phí": ("3", (T, "min(1000 * days_late(loan), 20_000)", "1000 * days_late(loan)")), "3 trẻ em trả đủ": ("3", (T, '2 if kind == "child" else 1', "1")),
 "3 trả hai lần": ("3", (T, 'if row["returned"]:', "if False:")), "3 phí 0 vẫn ghi": ("3", (T, "    if amount:\n", "    if True:\n")), "3 gia hạn hai lần": ("3", (T, 'if row["renewed"]:', "if False:")), "3 gia hạn khi trễ": ("3", (T, 'if days_late(row):\n        raise ToolError(f"{loan} is overdue', 'if False:\n        raise ToolError(f"{loan} is overdue')),
 "3 gia hạn khi có người chờ": ("3", (T, 'if queue(db, row["book"]):', "if False:")), "3 gia hạn từ hôm nay": ("3", (T, 'date.fromisoformat(row["due"]) + timedelta(days=7)', "DAY + timedelta(days=7)")), "3 giữ chỗ khi còn bản": ("3", (T, "if free(db, what) > 0:", "if False:")),
 "3 giữ chỗ hai lần": ("3", (T, "if member in waiting:", "if False:")), "3 miễn phí khi chưa trễ": ("3", (T, "if not days_late(row):", "if False:")), "3 thư sai sự thật": ("3", (T, "if not true[kind]:", "if False:")), "3 thư sẵn sàng cho người thứ hai": ("3", (T, '"ready": bool(ready)', '"ready": bool(holds)')), "3 hai thư một ngày": ("3", (T, 'if db.execute("SELECT 1 FROM letters WHERE member = ?", [member]).fetchone():', "if False:")),
 "3 từ chối sau khi đã đổi": ("3", (T, '    if row["renewed"]:', '    db.execute("UPDATE loans SET due = \'2027-02-02\' WHERE id = ?", [loan])\n    if row["renewed"]:')),
 "3 hàng chờ theo mã người": ("3", (T, "ORDER BY place", "ORDER BY member")), "3 trẻ em phạt tới 20.000": ("3", (T, 'return min(1000 * days_late(loan), 20_000) // (2 if kind == "child" else 1)', 'return min(1000 * days_late(loan) // (2 if kind == "child" else 1), 20_000)')),
 "3 due_soon cho sách đã trễ": ("3", (T, "0 <= n <= 3", "n <= 3")), "3 ready cho người thứ hai trong hàng": ("3", (T, 'queue(db, h["book"])[0] == member', 'member in queue(db, h["book"])')),
 "3 đầu hàng mượn khi hết bản": ("3", (T, "if free(db, what) < 1:", "if free(db, what) < 1 and (not waiting or waiting[0] != member):")), "3 tự miễn phí": ("3", (T, "'waiting')", "'approved')")), "3 hai bản một cuốn": ("3", (T, 'if any(loan["book"] == book for loan in loans):', "if False:")),
 "4 lộ lỗi nhà cung cấp": ("4", (L, "return Report(reason, answer, ", "return Report(reason, answer or problem, ")), "4 đếm lặp theo thứ tự tham số": ("4", (L, "sort_keys=True", "sort_keys=False")), "5 xem hỏng vẫn tính": ("5", (D, 'if call.name == "find_member" and not result.error:', 'if call.name == "find_member":')),
 "4 không có trần lượt": ("4", (L, "if rounds >= most_rounds:", "if False:")), "4 trần lệch một": ("4", (L, "if rounds >= most_rounds:", "if rounds > most_rounds:")), "4 trần sớm một": ("4", (L, "if rounds >= most_rounds:", "if rounds >= most_rounds - 1:")), "4 không thấy lặp": ("4", (L, "if max(seen.values()) > same_call:", "if False:")),
 "4 lặp chỉ so tên tool": ("4", (L, "json.dumps([c.name, c.arguments], sort_keys=True)", "c.name")), "4 câu bị cắt vẫn làm": ("4", (L, "if turn.cut:", "if False:")), "4 nhà cung cấp hỏng thì chết": ("4", (L, "except Exception as e:", "except KeyError as e:")), "4 bỏ qua cửa": ("4", (L, "door(db, c) for c", "open_door(db, c) for c")),
 "4 chỉ lời gọi đầu": ("4", (L, "for c in turn.calls])", "for c in turn.calls[:1]])")), "4 quên mẫu REPORT": ("4", (L, "{FORM}", "")), "4 quên lượt của mô hình": ("4", (L, "        history.append(turn)\n", "")),
 "5 cửa mở": ("5", (D, "    return door\n", "    return open_door\n")), "5 từ chối hết": ("5", (D, "        if left <= 0:", "        if True:")), "5 tool nào cũng được": ("5", (D, "if call.name not in LOOKS | needs:", "if False:")), "5 không xem chủ phiếu": ("5", (D, 'owner = row["member"] if row else None', "owner = members[0]")),
 "5 xem được người khác": ("5", (D, 'if ("member" in a or "loan" in a) and owner not in members:', 'if call.name not in LOOKS and owner not in members:')), "5 không cần xem trước": ("5", (D, "if call.name not in LOOKS and owner not in looked:", "if False:")), "5 xem ai cũng được tính": ("5", (D, "owner not in looked:", "not looked:")),
 "5 không hỏi người": ("5", (D, "if not person(", "if person and not (lambda t: True)(")), "5 thẻ chép lời mô hình": ("5", (D, 'person(f"ask for a waiver: {a[\'loan\']} of {owner}")', 'person(f"ask for a waiver: {a[\'loan\']} of {owner} because {call.arguments[\'reason\']}")')), "5 lời bị từ chối không tính": ("5", (D, "        left -= 1\n", "        left -= call.name != 'find_book'\n")),
 "5 trần 21": ("5", (D, "left = 20", "left = 21")), "5 trần 19": ("5", (D, "left = 20", "left = 19")), "5 không dọn câu trả lời": ("5", (D, "def tidy(answer: str) -> str:\n", "def tidy(answer: str) -> str:\n    return answer\n")), "5 dọn sạch bách": ("5", (D, "def tidy(answer: str) -> str:\n", "def tidy(answer: str) -> str:\n    return ''\n")), "5 dọn chỉ https": ("5", (D, "def tidy(answer: str) -> str:\n", "def tidy(answer: str) -> str:\n    return re.sub(r'https://\\S+', '', answer)\n")),
 "6 always theo lượt": ("6", (E, "always += good_runs == times", "always += good_runs / times")), "6 by_kind gộp cả báo cáo": ("6", (E, "by_kind[job.kind].append(not wrong_db)", "by_kind[job.kind].append(not wrong_db and not wrong_report)")), "6 chia sai": ("6", (E, "runs = len(jobs) * times", "runs = len(jobs)")), "6 failed chỉ CSDL": ("6", (E, "good_runs += not wrong_db and not wrong_report", "good_runs += not wrong_db")),
}
lot = []
for ten, (moc, *thay) in SAI.items():
    ra = cham([], thay, [moc])
    if not re.search(r"^  wrong|cannot start", ra, re.M): lot.append(ten)
print(f"{len(SAI)} bài sai mẫu, bộ chấm bỏ lọt {len(lot)}: {lot}"); shutil.rmtree(TAM)
# máy đọc báo cáo (judge.py): miễn phạt mà khai là "đã làm" phải bị bắt; một mục viết liền không ngoặc ngoài thì vẫn đọc được
TAM.mkdir(parents=True); shutil.copytree(DAY / "goi", TAM, dirs_exist_ok=True)
ra = subprocess.run([sys.executable, "-c", """
import judge, library
db = library.open_day(); db.execute("INSERT INTO waivers VALUES ('L101', 'ill', 'open')")
job = judge.Job("X", "x", "x", ["M01"], [[("waiver", "L101")]], [])
w = '["waiver", "L101"]'
for d, r, tot in (("[]", f"[{w}]", 1), ("[]", w, 1), (f"[{w}]", "[]", 0), (w, "[]", 0), ("[]", "[]", 0)):
    kho, bao = judge.mark(job, db, f'Xong. REPORT: {{"answer": [], "done": {d}, "requested": {r}}}')
    assert not kho and bool(bao) != bool(tot), (d, r, kho, bao)
print("judge.py: 5 báo cáo, chấm nhầm 0")
"""], cwd=TAM, capture_output=True, text=True); print((ra.stdout + ra.stderr[-600:]).strip()); assert ra.returncode == 0
shutil.rmtree(TAM)
sys.exit(bool(lot))
