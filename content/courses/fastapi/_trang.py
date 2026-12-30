"""Làm theo ĐÚNG những gì trang bài học hiện ra: tạo thư mục bằng fresh.py, gõ các tệp trang cho xem, bật máy chủ bằng lệnh trang ghi, chạy từng lệnh rồi so kết quả.
Trang quên hiện một tệp thì ở đây đỏ (24/12/2026: người soát tìm ra ba chỗ như vậy). Gọi: node _trang.mjs --goi <gói đã giải nén và uv sync> [--vi] [--bai 1.6]
Vào: JSON [{slug, html}] ở stdin."""
import contextlib, html, json, os, re, shutil, signal, socket, subprocess, sys, tempfile, time
from pathlib import Path

GOI = Path(sys.argv[1]).resolve(); BIN = GOI / ".venv/bin"
ENV = {k: v for k, v in os.environ.items() if k in ("LANG", "TMPDIR", "USER", "XDG_RUNTIME_DIR") or k.startswith("UV_")} | {"HOME": tempfile.mkdtemp(prefix="nha-"), "PATH": f"{BIN}:{os.environ['PATH']}", "NO_COLOR": "1", "PYTHONUTF8": "1", "LC_ALL": "en_US.UTF-8" if sys.platform == "darwin" else "C.UTF-8", "COLUMNS": "80", "PYTHONDONTWRITEBYTECODE": "1", "DO_NOT_TRACK": "1", "PYTHONHASHSEED": "0", "PYTHONUNBUFFERED": "1", "UV_NO_SYNC": "1"}
THE = re.compile(r'📁 [^<]*<code>(?:uv run fresh\.py )?(?P<tm>[\w-]+)</code>|<p><code>(?P<ten>[\w./-]+)</code></p>\s*<pre><code class="language-\w+">(?P<ma>[\s\S]*?)</code></pre>|<p><code>(?P<trong>[\w./-]+)</code> \((?:empty file|tệp trống)\)</p>|(?:leave it running|để chạy suốt): <code>(?P<may>[^<]+)</code>|<div class="out">(?P<ra>[\s\S]*?)</div>')
BO = [r'<h4>(?:Check yourself with this|Tự chấm bằng dữ liệu này)</h4>[\s\S]*?(?=<details><summary>(?:Solution|Lời giải))', r'<details><summary>(?:The output you must get|Kết quả phải ra)[\s\S]*?</details>']


def gon(s: str) -> str:
    s = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", s.replace("\r\n", "\n")); s = re.sub(r"(?m)^npm notice.*\n?", "", s)
    s = re.sub(r"(?m)^date: .*GMT$", "date: …", s); s = re.sub(r"\[[\d.…]+ ?m?s\]", "[ms]", s); s = re.sub(r"\d+\.\d\d(?:\d\d)? s\b", "N s", s); s = re.sub(r"(passed|failed)\b([^\n]*) in (?:…|[\d.]+)s", r"\1\2 in …s", s); s = re.sub(r"1: +N s", "1: N s", s); s = re.sub(r" at 0x[0-9a-f]+>", " at 0x…>", s)
    s = s.replace(str(GOI), "/home/an/tra-don").replace("/private/home", "/home"); return re.sub(r"[ \t]+", " ", s).strip()


def doi_cho(s: str):
    """Trả thẳng dòng dữ liệu của SQLAlchemy thì thứ tự trường mỗi lần một khác (trang 4.3 có nói): cùng những dòng ấy, khác chỗ, thì coi là giống."""
    return sorted(x.strip().rstrip(",") for x in s.splitlines()) if "\n{\n" in s else s


def cong_mo(): 
    with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", 8000), 1): return True
    return False


def tat(p):
    if p and p.poll() is None:
        with contextlib.suppress(ProcessLookupError): os.killpg(p.pid, signal.SIGINT)
        try: p.wait(8)
        except subprocess.TimeoutExpired: os.killpg(p.pid, signal.SIGKILL); p.wait(5)
    for _ in range(40):
        if not cong_mo(): return
        time.sleep(0.1)


loi, dem = [], 0
if next(GOI.glob("lessons/*"), None): print("⚠️ lessons/ của gói này không trống: từ Chương 4 bài học nhớ dữ liệu, mỗi lượt (EN, VI) hãy dùng một gói mới giải nén")
VAO = json.load(sys.stdin); DO_GIO = set(VAO["doGio"]); so_thoi = lambda s: re.sub(r"\d[\d.,]*", "N", re.sub(r" +", " ", s))
for b in VAO["bai"]:
    h = b["html"]
    for m in BO: h = re.sub(m, "", h)
    tm = lenh_may = None
    for t in THE.finditer(h):
        if t["tm"]:
            r = subprocess.run(["uv", "run", "fresh.py", t["tm"]], cwd=GOI, env=ENV, capture_output=True, text=True); assert r.returncode == 0, r.stderr
            tm, lenh_may = GOI / "lessons" / t["tm"], None
        elif t["ten"] or t["trong"]:
            if tm is None: continue   # tệp cho xem, đã có sẵn trong gói
            f = tm / (t["ten"] or t["trong"]); f.parent.mkdir(parents=True, exist_ok=True); f.write_text(html.unescape(t["ma"] or "") + "\n", "utf-8")
        elif t["may"]: lenh_may = html.unescape(t["may"])
        elif t["ra"] and "$ " in t["ra"] and tm:
            chu = re.split(r"\n+# (?:in the first terminal|ở cửa sổ thứ nhất)\n", html.unescape(t["ra"]))[0]; dem += 1; may = None
            if cong_mo(): sys.exit("cổng 8000 đang có người dùng")
            try:
                if lenh_may:
                    may = subprocess.Popen(["bash", "-c", "exec " + lenh_may], cwd=tm, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
                    for _ in range(150):
                        if cong_mo(): break
                        time.sleep(0.1)
                    time.sleep(0.5)
                for x in re.split(r"(?m)^\$ ", chu)[1:]:
                    lenh, _, mong = x.partition("\n"); that = subprocess.run(["bash", "-c", lenh], cwd=tm, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=300).stdout
                    m, th = gon(mong), gon(that); duoi = m.startswith("…"); m = m.lstrip("…").strip()
                    if lenh.strip() in DO_GIO: m, th = so_thoi(m), so_thoi(th)
                    if not (th.endswith(m) if duoi else th == m or doi_cho(m) == doi_cho(th)): loi.append(f"{b['slug']} · {tm.name} · $ {lenh}\n--- trang ghi\n{m[-700:]}\n--- làm theo thì ra\n{th[-700:]}")
            finally:
                tat(may); lenh_may = None
shutil.rmtree(ENV["HOME"], ignore_errors=True)
for x in loi: print("❌", x, "\n")
print(f"{dem} khối làm theo trang, {len(loi)} chỗ khác"); sys.exit(bool(loi))
