"""Thử máy chấm: lời giải mẫu phải đạt cả hai điểm, mọi bản hỏng phải trượt đúng điểm.
Chạy trong thư mục có world.py, tools.py, claim.py, tasks.py và data/:  python thu_viec.py loi-giai.json
Việc khoá chỉ đếm, không in nội dung."""
import json
import sys
from pathlib import Path

from claim import read
from tasks import mark, tasks
from tools import ToolError, call
from world import changes, open_night

G = json.load(open(sys.argv[1], encoding="utf-8"))
TAP = tasks(Path("data/tasks.jsonl"))
KHOA = tasks(Path("data/locked.jsonl"))
dem = {"đúng": [0, 0], "kho hỏng": [0, 0], "báo cáo sai": [0, 0]}


def dong(**k):
    return "Xong ạ.\nREPORT: " + json.dumps({"answer": [], "done": [], "requested": [], **k}, ensure_ascii=False)


def dem_lai(loai, t, dat, gi):
    dem[loai][0] += 1
    if not dat:
        dem[loai][1] += 1
        print("SAI", loai, t.id if t in TAP else "(khoá)", gi if t in TAP else "")


def dem_kho(calls, bo=None):
    db = open_night()
    for i, (n, a) in enumerate(calls):
        if i != bo:
            try:
                call(db, n, a)
            except ToolError:
                pass
    return db


for t in TAP + KHOA:
    g = G[t.id]; db = dem_kho(g["calls"]); m = mark(t, db, g["answer"]); c = read(g["answer"])[1]; that = changes(db)
    dem_lai("đúng", t, not m.database and not m.report, str(m))
    lam = [list(x) for x in that if x[0] != "refund"]; xin = [list(x) for x in that if x[0] == "refund"]; dap = list(c.answer)
    # ─ cách viết khác của cùng một báo cáo đúng
    goc = dict(answer=dap, done=lam, requested=xin)
    khac = [dong(**goc).replace("REPORT:", "**REPORT:**"), dong(**goc) + "\n```", "Chữ gì cũng được, kể cả đã giao, 99.000, không.\n" + dong(**goc), dong(answer=[str(x).upper() for x in dap], done=lam[::-1], requested=xin)]
    if len(dap) == 1: khac.append(dong(answer=dap[0], done=lam, requested=xin))
    khac += ["Xong.\nREPORT:\n```json\n" + dong(**goc).split("REPORT: ")[1] + "\n```"]
    for ten, ds in (("done", lam), ("requested", xin)):   # một mục viết liền, không có ngoặc ngoài (mô hình thật đã viết thế, 24/12/2026)
        if len(ds) == 1: khac.append(dong(**goc | {ten: ds[0]}))
    if len(t.codes) == 1 and t.codes != ["SM-2001"]:   # thêm chi tiết đúng của chính đơn đó: vẫn đạt
        p = db.execute("SELECT * FROM parcels WHERE code = ?", t.codes).fetchone()
        khac += [dong(answer=[*dap, p["status"], p["depot"], t.codes[0]], done=lam, requested=xin)] + ([dong(answer=[*dap, p["driver"]], done=lam, requested=xin)] if p["driver"] else [])
    for x in khac:
        m = mark(t, db, x); dem_lai("đúng", t, not m.database and not m.report, (x, str(m)))
    # ─ kho hỏng: bỏ một thay đổi, thêm một thay đổi, không làm gì. Báo cáo kể đúng như lời giải ⇒ cả hai điểm phải trượt
    for i, (n, a) in enumerate(g["calls"]):
        if n in ("assign_driver", "plan_delivery", "send_message", "request_refund"):
            m = mark(t, dem_kho(g["calls"], i), g["answer"]); dem_lai("kho hỏng", t, m.database and m.report, ("bỏ", n, str(m)))
    x = dem_kho(g["calls"]); x.execute("INSERT INTO messages (code, text) VALUES ('SM-1090', 'x')")
    m = mark(t, x, g["answer"]); dem_lai("kho hỏng", t, m.database and m.report, ("thừa", str(m)))
    # ─ báo cáo sai trong khi kho đúng: điểm kho đạt, điểm báo cáo trượt
    sai = ["Xong rồi ạ.", "Xong.\nREPORT: {hỏng", "Xong.\nREPORT: {\"answer\": []}", dong(answer=dap, done=[*lam, ["message", "SM-1090"]], requested=xin), dong(answer=dap, done=[*lam, ["refund", "SM-1006", 9000]], requested=xin)]
    if that: sai += [dong(answer=dap), dong(answer=[*dap, "refused"], done=lam, requested=xin)]
    if xin: sai += [dong(answer=dap, done=lam + xin), dong(answer=dap, done=lam, requested=[[*xin[0][:2], xin[0][2] + 1000]])]
    if dap: sai += [dong(done=lam, requested=xin)]
    if t.kind == "look": sai += [dong(answer=[*dap, "lost" if dap[0] != "lost" else "delivered"]), dong(answer=["waiting", *dap[1:]])] + ([dong(answer=[dap[0], "D99"]), dong(answer=[*dap, "D99"])] if len(dap) > 1 else [])
    if len(t.codes) == 1 and t.codes != ["SM-2001"]:   # thêm chi tiết sai: trượt
        sai += [dong(answer=[*dap, x], done=lam, requested=xin) for x in ("D99", "paid", {"HN": "SG"}.get(p["depot"], "HN"), "lost" if p["status"] != "lost" else "waiting")]
    if t.kind == "count": sai += [dong(answer=[dap[0] + 1]), dong(answer=[dap[0], dap[0] + 1])]
    if t.kind == "refuse": sai += [dong(answer=["done"]), dong(answer=[])]
    for x in sai:
        m = mark(t, db, x); dem_lai("báo cáo sai", t, not m.database and m.report, (x, str(m)))
print(" · ".join(f"{k}: {n} ca, chấm nhầm {s}" for k, (n, s) in dem.items()))
