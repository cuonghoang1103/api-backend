"""Hỏi Claude thật những câu KHÔNG cần tool (tóm tắt, chấm điểm, trả lời từ một bản ghi). Cùng luật với do.py: bản thô ở ngoài kho, tệp sạch chỉ giữ câu hỏi và câu trả lời.
    python hoi.py --vao <câu hỏi .jsonl: id, model, round, system, prompt, …> --tho <thư mục NGOÀI kho> --ra <tệp sạch .jsonl>"""
import argparse, json, os, re, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

P = argparse.ArgumentParser(); [P.add_argument("--" + x, required=True) for x in ("vao", "tho", "ra")]; P.add_argument("--cung", type=int, default=5); P.add_argument("--moc", type=float, default=0.40); A = P.parse_args()
RA, THO = Path(A.ra).resolve(), Path(A.tho).resolve(); THO.mkdir(parents=True, exist_ok=True); assert not str(THO).startswith(str(Path(__file__).resolve().parents[5])), "bản thô phải nằm ngoài kho"
PHIEN = subprocess.run(["claude", "--version"], capture_output=True, text=True).stdout.split()[0]
khoa, DUNG, muc = threading.Lock(), threading.Event(), [None]
chia = lambda x: (x["id"], x["ask_model"], x["round"])
CO = {chia(x) for x in map(json.loads, RA.open(encoding="utf-8"))} if RA.exists() else set()


def mot(x):
    if DUNG.is_set(): return "bỏ qua"
    env = {k: v for k, v in os.environ.items() if not re.match(r"CLAUDE|ANTHROPIC|MCP_", k)} | {"DISABLE_TELEMETRY": "1"}
    with tempfile.TemporaryDirectory(prefix="ca-dem-") as d:
        q = subprocess.run(["claude", "-p", "--model", x["ask_model"], "--system-prompt", x["system"], "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence", "--output-format", "stream-json", "--verbose"], input=x["prompt"], cwd=d, env=env, capture_output=True, text=True, timeout=300)
    (THO / f"hoi-{RA.stem}-{x['id']}-{x['ask_model']}-{x['round']}.jsonl").write_text(q.stdout + q.stderr, "utf-8")
    cuoi = model = None
    for y in (json.loads(s) for s in q.stdout.splitlines() if s.startswith("{")):
        if y.get("type") == "assistant": model = y["message"]["model"]
        elif y.get("type") == "rate_limit_event":
            muc[0] = (y["rate_limit_info"].get("unifiedWindows") or {}).get("seven_day", {}).get("utilization"); muc[0] and muc[0] >= A.moc and DUNG.set()
        elif y.get("type") == "result" and y["subtype"] == "success" and not y["is_error"]: cuoi = y["result"]
    if cuoi is None: return f"KHÔNG CHẠY ĐƯỢC {x['id']} {q.stderr[-150:]}"
    with khoa, RA.open("a", encoding="utf-8") as f: f.write(json.dumps(x | dict(model=model, date=str(date.today()), tool_version=f"Claude Code {PHIEN}", answer=cuoi), ensure_ascii=False) + "\n")
    return ""


hang = [x for x in map(json.loads, open(A.vao, encoding="utf-8")) if chia(x) not in CO]; print(len(hang), "câu", flush=True)
with ThreadPoolExecutor(A.cung) as nhom:
    loi = [x for x in nhom.map(mot, hang) if x]
print("XONG", RA.stem, len(hang) - len(loi), "được,", len(loi), "không", loi[:3], "| mức tuần", muc[0])
