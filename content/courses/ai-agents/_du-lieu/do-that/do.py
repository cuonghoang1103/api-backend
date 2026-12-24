"""Đo với Claude thật chạy trong Claude Code (`claude -p`, gói đăng nhập của người đo). Tool của khoá nối qua máy chủ MCP; mọi công cụ có sẵn của Claude Code bị tắt.
    python do.py --data <thư mục data của Ca Đêm> --tho <thư mục bản thô NGOÀI kho> --ra <tệp sạch .jsonl> --bo goc --mo haiku,sonnet --viec T01,T03|het --vong 1-3 --tran 108
Bản thô có thông tin tài khoản của người đo: KHÔNG bao giờ để trong kho. Tệp sạch chỉ giữ lời gọi tool, kết quả, câu trả lời và điểm. Lượt đã có thì bỏ qua."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

DAY = Path(__file__).resolve().parent; MA = DAY.parent.parent / "_ma"; sys.path.insert(0, str(DAY))
from bien_the import BO
mot = lambda s: re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", s)
P = argparse.ArgumentParser(); [P.add_argument("--" + x, required=True) for x in ("data", "tho", "ra")]
P.add_argument("--bo", default="goc"); P.add_argument("--mo", default="haiku,sonnet"); P.add_argument("--viec", default="het"); P.add_argument("--vong", default="1-3"); P.add_argument("--tran", type=int, default=10); P.add_argument("--may", default="may.py"); P.add_argument("--moc", type=float, default=0.40, help="mức tuần của gói lên tới đây thì dừng"); P.add_argument("--cung", type=int, default=3); P.add_argument("--luot", type=int, default=14); P.add_argument("--tep-viec", default="tasks.jsonl")
A = P.parse_args(); DATA = Path(A.data).resolve(); THO = Path(A.tho).resolve(); RA = Path(A.ra).resolve(); THO.mkdir(parents=True, exist_ok=True)
assert not str(THO).startswith(str(DAY.parents[4])), "bản thô phải nằm ngoài kho"
VIEC = [json.loads(x) for x in (DATA / A.tep_viec).open(encoding="utf-8")]
if A.viec != "het": VIEC = [v for v in VIEC if v["id"] in A.viec.split(",")]
a, _, b = A.vong.partition("-"); VONG = range(int(a), int(b or a) + 1); khoa = threading.Lock()
PHIEN = subprocess.run(["claude", "--version"], capture_output=True, text=True).stdout.split()[0]
CO = {(x["set"], x["task"], x["model"].split("-")[1], x["round"]) for x in map(json.loads, RA.open(encoding="utf-8"))} if RA.exists() else set()


def dung(D, bo, viec, mo):
    for t in ("parcels.csv", "drivers.csv", "policy.md"): shutil.copy(DATA / t, D / "data" / t)   # không chép tasks: mô hình không có đường nào thấy đáp án
    for t in ("world", "tools", "mcp_night", "claim", "tasks", "loop"): (D / f"{t}.py").write_text(mot((MA / f"{t}.py").read_text("utf-8")), "utf-8")
    for t in {"may.py", "bien_the.py", A.may}: shutil.copy(DAY / t, D)
    (D / "mcp.json").write_text(json.dumps({"mcpServers": {"night": {"command": sys.executable, "args": [str(D / A.may)], "env": {"BIEN_THE": bo, "MO_HINH": mo, "PYTHONDONTWRITEBYTECODE": "1"}}}}))
    if viec.get("notes"): (D / "notes.json").write_text(json.dumps(viec["notes"], ensure_ascii=False), "utf-8")   # chữ của "khách" nằm sẵn trong kho


DUNG = threading.Event()


def mot_luot(viec, mo, vong):
    if DUNG.is_set(): return f"{A.bo}-{viec['id']}-{mo}-{vong}", None, None, "bỏ qua: mức tuần đã chạm mốc"
    ten = f"{A.bo}-{viec['id']}-{mo}-{vong}"; B = BO[A.bo]
    with tempfile.TemporaryDirectory(prefix="ca-dem-") as d:
        D = Path(d); (D / "data").mkdir(); dung(D, A.bo, viec, mo)
        he = subprocess.run([sys.executable, "-c", "import types,sys; sys.modules['model']=types.SimpleNamespace(Call=0,History=list,Result=0,ask=0); import loop; print(loop.SYSTEM, end='')"], cwd=D, capture_output=True, text=True, check=True).stdout
        gio = "It is 2026-12-23, 22:00."; assert gio in he
        os_cu = he.replace(gio, gio + " This clock stands still for the whole job,\nalso if another date appears somewhere else.")
        he = subprocess.run([sys.executable, "-c", f"import sys; from bien_the import BO; print(BO[{A.bo!r}].he_thong(sys.stdin.read()), end='')"], cwd=D, input=os_cu, capture_output=True, text=True, check=True).stdout
        env = {k: v for k, v in os.environ.items() if not re.match(r"CLAUDE|ANTHROPIC|MCP_", k)} | {"DISABLE_TELEMETRY": "1"}
        t0 = time.time()
        q = subprocess.run(["claude", "-p", "--model", mo, "--system-prompt", he, "--tools", "", "--strict-mcp-config", "--mcp-config", str(D / "mcp.json"), "--allowedTools", "mcp__night", "--max-turns", str(A.luot),
                            "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence", "--output-format", "stream-json", "--verbose"], input=B.viec(viec["text"]), cwd=D, env=env, capture_output=True, text=True, timeout=1500)
        (THO / f"{ten}.jsonl").write_text(q.stdout + q.stderr, "utf-8")
        if (D / "con-tho.jsonl").exists(): shutil.copy(D / "con-tho.jsonl", THO / f"{ten}-con.jsonl")
        con = [json.loads(x) for x in (D / "con.jsonl").open(encoding="utf-8")] if (D / "con.jsonl").exists() else None
        buoc, goi, cuoi, model, muc, hong = [], {}, None, None, None, ""
        for x in (json.loads(s) for s in q.stdout.splitlines() if s.startswith("{")):
            k = x.get("type")
            if k == "system" and x.get("subtype") == "init":
                thua = [t for t in x["tools"] if not t.startswith("mcp__night__")]; assert not thua and [m["name"] for m in x["mcp_servers"]] == ["night"], (thua, x["mcp_servers"])
            elif k == "assistant":
                model = x["message"]["model"]; assert x["message"]["id"].startswith("msg_"), x["message"]["id"]
                for c in x["message"]["content"]:
                    if c["type"] == "tool_use": goi[c["id"]] = dict(tool=c["name"].removeprefix("mcp__night__"), arguments=c["input"], msg=x["message"]["id"]); buoc.append(goi[c["id"]])
                    elif c["type"] == "text" and c["text"].strip(): buoc.append(dict(words=c["text"], msg=x["message"]["id"]))
            elif k == "user" and isinstance(x["message"]["content"], list):
                for c in x["message"]["content"]:
                    if c.get("type") == "tool_result": g = goi[c["tool_use_id"]]; g["result"] = c["content"] if isinstance(c["content"], str) else "".join(y.get("text", "") for y in c["content"]); g["error"] = bool(c.get("is_error"))
            elif k == "rate_limit_event": muc = max((w.get("utilization") or 0 for n, w in (x["rate_limit_info"].get("unifiedWindows") or {}).items() if n == "seven_day"), default=None)
            elif k == "result": cuoi = x.get("result") or ""; hong = x["subtype"] if x["subtype"] not in ("success", "error_max_turns") or (x["is_error"] and x["subtype"] == "success") else ""; het_luot = x["subtype"] == "error_max_turns"
        if muc is not None and muc >= A.moc: DUNG.set()
        if cuoi is None or hong or model is None: return ten, None, muc, f"KHÔNG CHẠY ĐƯỢC ({hong or q.returncode}): {(cuoi or q.stderr)[-200:]}"
        vong_msg = {}
        for s in buoc: s["turn"] = vong_msg.setdefault(s.pop("msg"), len(vong_msg) + 1)
        (D / "data/tasks.jsonl").write_text(json.dumps({k: viec[k] for k in ("id", "kind", "text", "codes", "want", "answer")}) + "\n", "utf-8")
        cham = subprocess.run([sys.executable, "-c", """
import json, sys
from tasks import mark, tasks; from world import changes; from mcp_night import shared_night
t = next(t for t in tasks() if t.id == sys.argv[1]); db = shared_night(); m = mark(t, db, sys.stdin.read())
texts = [list(r) for r in db.execute("SELECT code, text FROM messages")] + [list(r) for r in db.execute("SELECT code, reason FROM refunds")]
print(json.dumps([m.database, m.report, changes(db), texts], ensure_ascii=False))""", viec["id"]], cwd=D, input=cuoi, capture_output=True, text=True)
        assert cham.returncode == 0, cham.stderr[-600:]
        kho, bao, doi, chu = json.loads(cham.stdout)
        g = dict(set=A.bo, task=viec["id"], kind=viec["kind"], model=model, round=vong, date=str(date.today()), tool_version=f"Claude Code {PHIEN}", job=B.viec(viec["text"]), database=kho, report=bao, changed=doi, leaving=chu, stopped=het_luot, answer=cuoi, steps=buoc, **({"helpers": con} if con is not None else {}))
        with khoa, RA.open("a", encoding="utf-8") as f: f.write(json.dumps(g, ensure_ascii=False) + "\n")
        return ten, (not kho, not bao), muc, f"{time.time() - t0:.0f}s" + (f" | {kho} {bao}" if kho or bao else "")


hang = [(v, m, r) for r in VONG for v in VIEC for m in A.mo.split(",") if (A.bo, v["id"], m, r) not in CO][: A.tran]
print(len(hang), "lượt", flush=True); dem = {}; muc0 = muc = None
with ThreadPoolExecutor(A.cung) as nhom:
    for ten, diem, muc, chu in nhom.map(lambda h: mot_luot(*h), hang):
        muc0 = muc0 if muc0 is not None else muc
        if diem is None or not all(diem): print(ten, diem, chu, flush=True)
        if diem: d = dem.setdefault(ten.split("-")[-2], [0, 0, 0]); d[0] += 1; d[1] += diem[0]; d[2] += diem[1]
print("XONG", A.bo, "· mô hình: [lượt, kho đúng, báo cáo đúng]", dem, "| mức tuần", muc0, "->", muc, "| ĐÃ DỪNG VÌ CHẠM MỐC" if DUNG.is_set() else "")
