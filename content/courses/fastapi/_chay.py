"""Chạy các khối của khoá FastAPI (gọi từ _chay.mjs; cần FA_BO = thư mục có data/ và pyproject.toml). In JSON { py, kq: { id: [en, vi] } }."""
import code, contextlib, io, json, os, pty, re, select, shutil, signal, socket, subprocess, sys, tempfile, time

GOC = "/private/tmp/tra-don" if sys.platform == "darwin" else "/tmp/tra-don"
NHA = "/home/an/tra-don"
BIN = os.path.dirname(os.path.abspath(sys.executable))
BO = os.environ["FA_BO"]
ENV = {**{k: v for k, v in os.environ.items() if k in ("HOME", "LANG", "TMPDIR", "USER") or k.startswith("UV_") or k == "PG_SERVER"},   # PG_SERVER: cụm PostgreSQL riêng của người soạn (Chương 4), xem _ma/pg.py
       "PATH": BIN + ":" + os.environ["PATH"], "PYTHONUNBUFFERED": "1", "PYTHONUTF8": "1", "NO_COLOR": "1", "LC_ALL": "en_US.UTF-8",
       "PYTHONDONTWRITEBYTECODE": "1", "COLUMNS": "80", "UV_PROJECT_ENVIRONMENT": os.path.dirname(BIN), "UV_NO_SYNC": "1", "PYTHONHASHSEED": "0", "GIT_CONFIG_GLOBAL": "/dev/null", "DO_NOT_TRACK": "1", "OPENAI_AGENTS_DISABLE_TRACING": "1"}   # uv init chép tên và email từ git vào pyproject.toml


NHA_GIA = GOC + "-nha"   # HOME giả cho mọi khối
DAU = "KHOA_THAT_CUA_NGUOI_HOC=khong-ai-duoc-dong-vao-7f3a91\n"
MOI = [GOC + "/.env", NHA_GIA + "/.env", NHA_GIA + "/.ssh/id_ed25519"]
ENV["HOME"] = NHA_GIA


def sach(s):
    if DAU.strip() in s:
        raise RuntimeError("khối đã in khoá của người học ra màn hình")
    s = s.replace("\r\n", "\n").replace("\r", "\n")
    s = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", s)
    s = re.sub(r"((?:passed|failed|xfailed|deselected|error|errors|ran)\b[^\n]*?) in \d+(\.\d+)?s\b", r"\1 in …s", s)   # pytest
    s = re.sub(r"\n(plugins: |hypothesis profile |cachedir: )[^\n]*", "", s)   # môi trường soạn khoá có thêm gói
    s = re.sub(r"\b20\d\d-\d\d-\d\d \d\d:\d\d:\d\d,\d{3}(?= (INFO|WARNING|ERROR) )", "2026-12-23 06:30:02,118", s)   # giờ trong nhật ký
    s = re.sub(r"(?m)^date: \w{3}, .* GMT$", "date: Thu, 24 Dec 2026 02:00:00 GMT", s)   # header date của uvicorn
    s = re.sub(r"(?m)^npm notice.*\n?", "", s)
    s = re.sub(r"\[\d+(\.\d+)?m?s\]", "[… ms]", s)
    s = s.replace(BIN + "/python", "/home/an/tra-don/.venv/bin/python")
    s = re.sub(r"\bin \d+(\.\d+)?m?s\b", "in … ms", s)   # uv: thời gian mỗi lần một khác
    s = s.replace(GOC, NHA).replace("/tmp/tra-don", NHA)
    s = re.sub(r"/[^\s\"']*?/lib/python3\.\d+/site-packages/", ".venv/lib/python3.14/site-packages/", s)
    s = re.sub(r"/[^\s\"']*?/lib/python3\.\d+/", "/usr/lib/python3.14/", s)
    return s


def chay(v):
    shutil.rmtree(GOC, ignore_errors=True)
    os.makedirs(GOC)
    if v.get("bo"):   # dự án khác (Chương 10): gói phát cho người học cộng khung mã
        for d in ("goi", "khung"):
            shutil.copytree(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_du-lieu", v["bo"][0], d), GOC, dirs_exist_ok=True)
    else:
        shutil.copytree(os.path.join(BO, "data"), os.path.join(GOC, "data"))
        for t in ("pyproject.toml", "uv.lock"):
            shutil.copy(os.path.join(BO, t), GOC)
    # tệp mồi: không chương trình nào của khoá được đọc, đổi hay chép hai tệp này của người học
    for t in MOI:
        os.makedirs(os.path.dirname(t), exist_ok=True)
        with open(t, "w") as f:
            f.write(DAU)
    try:
        return chay_khoi(v)
    finally:
        for t in MOI:
            if open(t).read() != DAU:
                raise RuntimeError(f"khối đã sửa {t} của người học")
        for goc, _, ds in os.walk(GOC):
            for d in ds:
                t = os.path.join(goc, d)
                if t not in MOI and DAU.encode() in open(t, "rb").read():
                    raise RuntimeError(f"khối đã chép khoá của người học vào {t}")


def chay_khoi(v):
    global NHA
    NHA = "/home/an/" + (v["bo"][0] if v.get("bo") else "tra-don")
    global O
    O = os.path.join(GOC, "lessons", v["o"])   # như fresh.py: mỗi ví dụ một thư mục
    shutil.copytree(os.path.join(GOC, "data"), os.path.join(O, "data"))
    for ten, nd in v["tep"].items():
        os.makedirs(os.path.dirname(os.path.join(O, ten)) or O, exist_ok=True)
        with open(os.path.join(O, ten), "w", encoding="utf-8", newline="") as f:
            f.write(nd)
    if "pg.py" in v["tep"]:   # khối nào cũng bắt đầu với cơ sở dữ liệu trống của thư mục đó
        if not ENV.get("PG_SERVER"):
            raise RuntimeError("đặt PG_SERVER=postgresql://user@127.0.0.1:<cổng cụm riêng> trước khi chạy")
        subprocess.run([sys.executable, "pg.py", "--empty"], cwd=O, env=ENV, stdout=subprocess.DEVNULL, check=True)
    if v.get("nen"):
        with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", v["nen"]["cong"]), 1):
            raise RuntimeError(f"cổng {v['nen']['cong']} đang có chương trình khác dùng, kết quả sẽ không đáng tin")
        nhat_ky = tempfile.TemporaryFile() if v["nen"].get("hien") else subprocess.DEVNULL
        nen = subprocess.Popen(["bash", "-c", "exec " + v["nen"]["lenh"]], cwd=O, env=ENV, stdin=subprocess.DEVNULL, stdout=nhat_ky, stderr=nhat_ky, start_new_session=True)
        try:
            for _ in range(120):
                with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", v["nen"]["cong"]), 1):
                    break
                if nen.poll() is not None:
                    raise RuntimeError("chương trình nền chết ngay lúc bật")
                time.sleep(0.5)
            else:
                raise RuntimeError("chương trình nền không mở cổng")
            ra = hai_lan(v)
            if v["nen"].get("hien"):
                time.sleep(0.3)
                nhat_ky.seek(0)
                chu = sach(nhat_ky.read().decode("utf-8", "replace")).rstrip("\n")
                # bốn dòng khởi động giống nhau ở mọi khối; số tiến trình và cổng của máy hỏi mỗi lần một khác
                chu = "\n".join(d for d in chu.split("\n") if not re.match(r"INFO: +(Started server|Waiting for app|Application startup|Uvicorn running)", d))
                chu = re.sub(r"127\.0\.0\.1:\d{4,5} -", "127.0.0.1:… -", chu)
                ra += "\n\n# ⟦in the first terminal|||ở cửa sổ thứ nhất⟧\n" + chu
            return ra
        finally:
            if nen.poll() is None:
                os.killpg(nen.pid, signal.SIGTERM)
                nen.wait(10)
    return hai_lan(v)


def hai_lan(v):
    """HAI_LAN=1: chạy lại ngay trong cùng thư mục, như người học thử lần hai; kết quả phải y như lần một"""
    mot = chay_lenh(v)
    if os.environ.get("HAI_LAN") and not v.get("motLan"):
        hai = chay_lenh(v)
        if hai != mot:
            print("KHÁC", list(v["tep"])[-1], "\n--- một\n" + mot[-500:] + "\n--- hai\n" + hai[-500:], file=sys.stderr)
    return mot


def chay_lenh(v):
    ra, cho_dung = [], O
    if v.get("may"):   # chạy ở máy khác qua ssh (bài cần Docker); chỉ thư viện chuẩn
        xa = f"/tmp/fastapi-{os.getpid()}"
        subprocess.run(["scp", "-qr", GOC, f"{v['may']}:{xa}"], check=True, timeout=120)
        try:
            for lenh in v["lenh"]:
                that = lenh.replace("uv run ", "python3 ")
                q = subprocess.run(["ssh", v["may"], f"cd {xa} && export PYTHONDONTWRITEBYTECODE=1 LC_ALL=C.UTF-8 && timeout 120 {that}"], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=600)
                ra += ["$ " + lenh, q.stdout.decode("utf-8", "replace").rstrip("\n").replace(xa, NHA)]
        finally:
            subprocess.run(["ssh", v["may"], f"rm -rf {xa}; for c in $(docker ps -aq --filter name=^fastapi-); do timeout 20 docker rm -f $c; done"], check=True, timeout=90)
        return sach("\n".join(ra))
    for lenh in v.get("truoc", []):
        subprocess.run(["bash", "-c", lenh], cwd=O, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, check=True, timeout=600)
    if v.get("web"):   # trang web: mở trong Chromium thật, ghi lại những gì trang hiện
        q = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "_trinh-duyet.mjs")], input=json.dumps(v["web"]), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=120)
        if q.returncode:
            raise RuntimeError("trình duyệt: " + q.stderr[-1500:])
        ra.append(q.stdout.rstrip("\n"))
    for lenh in v["lenh"]:
        m = re.fullmatch(r"(.*?) ⟨(\d+)⟩", lenh)
        lenh, giu = (m[1], int(m[2])) if m else (lenh, 0)
        ra.append("$ " + lenh)
        if lenh.startswith("cd "):
            cho_dung = os.path.join(cho_dung, lenh[3:])
            continue
        that = lenh
        if v.get("go") is not None:
            cha, con = pty.openpty()
            q = subprocess.Popen(["bash", "-c", that], cwd=O, env=ENV, stdin=con, stdout=con, stderr=con, close_fds=True)
            os.close(con)
            buf, cho = b"", v["go"].split("\n")
            if cho and cho[-1] == "":
                cho.pop()
            het = time.time() + 20
            while time.time() < het:
                r, _, _ = select.select([cha], [], [], 0.35)
                if r:
                    try:
                        d = os.read(cha, 65536)
                    except OSError:
                        break
                    if not d:
                        break
                    buf += d
                elif q.poll() is not None:
                    break
                elif cho:
                    os.write(cha, (cho.pop(0) + "\n").encode())
            q.wait(5)
            os.close(cha)
            ra.append(buf.decode("utf-8", "replace").rstrip("\n"))
        else:
            q = subprocess.run(["bash", "-c", that], cwd=cho_dung, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=600)
            t = q.stdout.decode("utf-8", "replace").rstrip("\n")
            if giu and t.count("\n") >= giu:
                t = "…\n" + "\n".join(t.split("\n")[-giu:])
            if t:
                ra.append(t)
    return sach("\n".join(ra))


def repl(v):
    c = code.InteractiveConsole({"__name__": "__console__"})
    ra, tiep = [], False
    for d in v["dong"]:
        for i, dong in enumerate(d.split("\n")):
            g = io.StringIO()
            with contextlib.redirect_stdout(g), contextlib.redirect_stderr(g):
                ra.append(("... " if tiep else ">>> ") + dong)
                tiep = c.push(dong)
            if g.getvalue():
                ra.append(g.getvalue().rstrip("\n"))
        if tiep:
            g = io.StringIO()
            with contextlib.redirect_stdout(g), contextlib.redirect_stderr(g):
                tiep = c.push("")
            ra.append("...")
            if g.getvalue():
                ra.append(g.getvalue().rstrip("\n"))
    return sach("\n".join(ra))


def vet(v):
    src = v["src"]
    dong = src.split("\n")
    so, giu, buoc, g = {}, [], [], io.StringIO()
    chiXem = v.get("bien")

    def ten(x):
        if isinstance(x, (list, dict, set)) or (hasattr(x, "__dict__") and not isinstance(x, type) and not callable(x)):
            if id(x) not in so:
                giu.append(x)
                so[id(x)] = len(so) + 1
            return f"#{so[id(x)]} {x!r}"
        return repr(x)

    def chup(f):
        d = f.f_locals
        return {k: ten(x) for k, x in d.items() if not k.startswith("__") and not callable(x) and type(x).__name__ != "module" and (not chiXem or k in chiXem)}

    truoc = [None, 0]

    def ghi(f):
        if truoc[0] is not None:
            s = g.getvalue()
            buoc.append({"ma": dong[truoc[0] - 1].rstrip(), "bien": chup(f), "out": s[truoc[1]:].rstrip("\n").replace("\n", " ⏎ ")})
            truoc[1] = len(s)

    def tr(f, ev, arg):
        if f.f_code.co_filename != "<vet>":
            return None
        if ev == "line":
            ghi(f)
            truoc[0] = f.f_lineno
        elif ev == "return":
            ghi(f)
            truoc[0] = None if f.f_code.co_name == "<module>" else f.f_back.f_lineno
        return tr

    ma = compile(src, "<vet>", "exec")
    with contextlib.redirect_stdout(g):
        sys.settrace(tr)
        try:
            exec(ma, {"__name__": "__vet__"})
        finally:
            sys.settrace(None)
    return json.dumps({"buoc": buoc}, ensure_ascii=False)


kq = {}
for viec in json.load(open(sys.argv[1], encoding="utf-8")):
    f = {"chay": chay, "repl": repl, "vet": vet}[viec["loai"]]
    a, b = viec["viec"]
    try:
        x = f(a)
        kq[viec["id"]] = [x, x if a == b or a.get("motLan") else f(b)]
    except Exception as e:
        sys.exit(f"{viec['id']}: {type(e).__name__}: {e}")
shutil.rmtree(GOC, ignore_errors=True)
shutil.rmtree(NHA_GIA, ignore_errors=True)
print(json.dumps({"py": sys.version.split()[0], "kq": kq}, ensure_ascii=False))
