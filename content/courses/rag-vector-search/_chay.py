"""Chạy các khối của khoá RAG (gọi từ _chay.mjs; cần RAG_BO = thư mục có data/ và model/). In JSON { py, kq: { id: [en, vi] } }."""
import code, contextlib, io, json, os, pty, re, select, shutil, signal, socket, subprocess, sys, tempfile, time

GOC = "/private/tmp/hoi-sao-mai" if sys.platform == "darwin" else "/tmp/hoi-sao-mai"
NHA = "/home/an/hoi-sao-mai"
BIN = os.path.dirname(os.path.abspath(sys.executable))
BO = os.environ["RAG_BO"]
ENV = {**{k: v for k, v in os.environ.items() if k in ("HOME", "LANG", "TMPDIR", "USER") or k.startswith("UV_")},
       "PATH": BIN + ":" + os.environ["PATH"], "PYTHONUNBUFFERED": "1", "PYTHONUTF8": "1", "NO_COLOR": "1", "LC_ALL": "en_US.UTF-8",
       "PYTHONDONTWRITEBYTECODE": "1", "COLUMNS": "80", "UV_PROJECT_ENVIRONMENT": os.path.dirname(BIN), "UV_NO_SYNC": "1", "PYTHONHASHSEED": "0", "GIT_CONFIG_GLOBAL": "/dev/null", "CHECKPOINT_DISABLE": "1", "PRISMA_HIDE_UPDATE_MESSAGE": "1", "DO_NOT_TRACK": "1"}   # uv init chép tên và email từ git vào pyproject.toml


def sach(s):
    s = s.replace("\r\n", "\n").replace("\r", "\n")
    s = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", s)
    s = re.sub(r"((?:passed|failed|xfailed|deselected|error|errors|ran)\b[^\n]*?) in \d+(\.\d+)?s\b", r"\1 in …s", s)   # pytest
    s = re.sub(r"\n(plugins: |hypothesis profile |cachedir: )[^\n]*", "", s)   # môi trường soạn khoá có thêm gói
    s = re.sub(r"\b20\d\d-\d\d-\d\d \d\d:\d\d:\d\d,\d{3}(?= (INFO|WARNING|ERROR) )", "2026-12-23 06:30:02,118", s)   # giờ trong nhật ký
    s = s.replace(BIN + "/python", "/home/an/hoi-sao-mai/.venv/bin/python")
    s = re.sub(r"\bin \d+(\.\d+)?m?s\b", "in … ms", s)   # uv: thời gian mỗi lần một khác
    s = s.replace(GOC, NHA).replace("/tmp/hoi-sao-mai", NHA)
    s = re.sub(r"/[^\s\"']*?/lib/python3\.\d+/site-packages/", ".venv/lib/python3.14/site-packages/", s)
    s = re.sub(r"/[^\s\"']*?/lib/python3\.\d+/", "/usr/lib/python3.14/", s)
    return s


@contextlib.contextmanager
def pg_tam():
    """một cụm PostgreSQL mới trong thư mục tạm, tắt và xoá khi xong"""
    d = tempfile.mkdtemp(prefix="pg", dir="/tmp")
    b, v = os.environ["RAG_PG_BIN"], os.environ["RAG_PGVECTOR"]   # pgvector 1.0.0 tự dựng, không đụng PostgreSQL của máy
    im = {"stdout": subprocess.DEVNULL, "stderr": subprocess.DEVNULL, "check": True}
    subprocess.run([b + "/initdb", "-D", d + "/d", "-U", "an", "-A", "trust", "-E", "UTF8", "--locale=en_US.UTF-8"], **im)
    them = f"-k {d} -c listen_addresses='' -c fsync=off -c extension_control_path='{v}:$system' -c dynamic_library_path='{v}:$libdir'"
    subprocess.run([b + "/pg_ctl", "-D", d + "/d", "-w", "-l", d + "/log", "-o", them, "start"], **im)
    try:
        subprocess.run([b + "/createdb", "-h", d, "-U", "an", "saomai"], **im)
        yield {"DATABASE_URL": f"postgresql://an@localhost/saomai?host={d}"}
    finally:
        subprocess.run([b + "/pg_ctl", "-D", d + "/d", "-w", "-m", "immediate", "stop"], **im)
        shutil.rmtree(d, ignore_errors=True)


def chay(v):
    if v.get("pg"):
        with pg_tam() as them:
            ENV.update(them)
            return chay_tep(v)
    return chay_tep(v)


def chay_tep(v):
    shutil.rmtree(GOC, ignore_errors=True)
    os.makedirs(GOC)
    shutil.copytree(os.path.join(BO, "data"), os.path.join(GOC, "data"))
    os.symlink(os.path.join(BO, "model"), os.path.join(GOC, "model"))
    shutil.copy(os.path.join(BO, "pyproject.toml"), GOC)
    if "index.py" in v["tep"] or "cutting.py" in v["tep"]:                       # chỉ mục đã dựng sẵn (python index.py trong RAG_BO), để mỗi khối khỏi chờ nửa phút
        shutil.copytree(os.path.join(BO, "index"), os.path.join(GOC, "index"))
    for ten, nd in v["tep"].items():
        os.makedirs(os.path.dirname(os.path.join(GOC, ten)) or GOC, exist_ok=True)
        with open(os.path.join(GOC, ten), "w", encoding="utf-8", newline="") as f:
            f.write(nd)
    if v.get("node"):
        web = os.path.join(GOC, "web"); os.makedirs(web, exist_ok=True)
        os.symlink(os.path.join(os.environ["RAG_NODE"], "node_modules"), os.path.join(web, "node_modules"))
        shutil.copy(os.path.join(os.environ["RAG_NODE"], "package.json"), web)
    for lenh in v.get("truoc", []):
        subprocess.run(["bash", "-c", lenh], cwd=GOC, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, check=True, timeout=600)
    if v.get("nen"):
        nen = subprocess.Popen(["bash", "-c", "exec " + v["nen"]["lenh"]], cwd=GOC, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        try:
            for _ in range(120):
                with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", v["nen"]["cong"]), 1):
                    break
                time.sleep(0.5)
            else:
                raise RuntimeError("chương trình nền không mở cổng")
            return chay_lenh(v)
        finally:
            os.killpg(nen.pid, signal.SIGTERM)
            nen.wait(10)
    return chay_lenh(v)


def chay_lenh(v):
    ra, cho_dung = [], GOC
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
            q = subprocess.Popen(["bash", "-c", that], cwd=GOC, env=ENV, stdin=con, stdout=con, stderr=con, close_fds=True)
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
    if "cutting.py" in v["tep"]:                     # giữ bộ nhớ đệm vector cho lần chạy sau; vector chỉ phụ thuộc chữ và mô hình nên kết quả không đổi
        shutil.copy(os.path.join(GOC, "index", "cache.db"), os.path.join(BO, "index"))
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
print(json.dumps({"py": sys.version.split()[0], "kq": kq}, ensure_ascii=False))
