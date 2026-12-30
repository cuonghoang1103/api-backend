"""Thử bộ chấm của một lab từ hai phía: hai lời giải phải trọn điểm, mỗi lỗi cài phải mất điểm.   python thu-lab.py <số lab> <thư mục data> [mẫu lọc tên]
Chạy với python của môi trường soạn khoá; mỗi lượt là một máy chủ riêng ở cổng trống."""
import os, re, shutil, socket, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SO = sys.argv[1]; DAY = Path(__file__).parent / f"lab{SO}"; MA = DAY.parent.parent / "_ma"; CHAM = f"check_lab{SO}"; DATA = Path(sys.argv[2]); LOC = next((x for x in sys.argv[3:] if not x.startswith("-")), "")
sys.path.insert(0, str(DAY)); from loi import LOI
mot = lambda s: re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", r"\1", s)


def cham(viec):
    try: return cham_mot(viec)
    except subprocess.TimeoutExpired: return viec, None, "TREO quá lâu"


def cham_mot(viec):
    bo, ten, tep, cu, moi = viec
    with tempfile.TemporaryDirectory(prefix="fa-lab-") as t:
        if SO in ("9", "11"):   # như máy người học: thư mục ví dụ nằm trong dự án có pyproject.toml (30/12/2026: bộ chấm từng hỏng đúng vì chỗ này)
            shutil.copy(DAY.parent / "pyproject.toml", t); t = Path(t) / "lessons" / Path(t).name; t.mkdir(parents=True)
        t = Path(t); shutil.copytree(DAY / bo, t, dirs_exist_ok=True); shutil.copytree(DATA, t / "data")
        for f in ("world", "label", "desk", "pg", "stock", "breaker", "tour", "house", "load", "serve", "gauges", "slow", "partner", CHAM): (t / f"{f}.py").write_text(mot((MA / f"{f}.py").read_text(encoding="utf-8")), encoding="utf-8")
        if tep:
            s = (t / tep).read_text(encoding="utf-8"); assert s.count(cu) >= 1, f"không thấy chỗ cài: {ten}"; (t / tep).write_text(s.replace(cu, moi, 1), encoding="utf-8")
        if SO in ("9", "11") or SO == "13" or re.search("TestClient|Popen", (t / f"{CHAM}.py").read_text(encoding="utf-8")):   # bộ chấm tự nạp hay tự bật main.py
            r = [subprocess.run([sys.executable, CHAM + ".py"], cwd=t, env=os.environ | {"PYTHONDONTWRITEBYTECODE": "1"}, capture_output=True, text=True, timeout=600, errors="replace") for _ in range(1 if tep else 2)]
            m = [re.search(r"(\d+) of (\d+) points", x.stdout + x.stderr) for x in r]
            if (t / "tables.py").exists() or SO in ("9", "13"):   # Lab 4, 9: mỗi lượt một cơ sở dữ liệu riêng trong PG_SERVER, xong thì bỏ
                subprocess.run([sys.executable, "-c", "import pg; pg._command('postgres', f'DROP DATABASE IF EXISTS {pg.NAME} WITH (FORCE)'); pg._command('postgres', f'DROP DATABASE IF EXISTS {pg.NAME}_test WITH (FORCE)')"], cwd=t, check=True)
            return viec, min(int(x[1]) - int(x[2]) for x in m) if all(m) else None, r[0].stdout + r[0].stderr[-500:]
        with socket.socket() as k: k.bind(("127.0.0.1", 0)); cong = k.getsockname()[1]
        env = os.environ | {"PYTHONDONTWRITEBYTECODE": "1", "API": f"http://127.0.0.1:{cong}"}
        may = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--port", str(cong), "--log-level", "critical"], cwd=t, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        try:
            for _ in range(80):
                with socket.socket() as k:
                    if k.connect_ex(("127.0.0.1", cong)) == 0: break
                if may.poll() is not None: return viec, None, may.stdout.read().decode()[-300:]
                time.sleep(0.1)
            ra = subprocess.run([sys.executable, CHAM + ".py"], cwd=t, env=env, capture_output=True, text=True, timeout=200)
            hai = subprocess.run([sys.executable, CHAM + ".py"], cwd=t, env=env, capture_output=True, text=True, timeout=200) if not tep else ra
            m = re.search(r"(\d+) of (\d+) points", ra.stdout); m2 = re.search(r"(\d+) of (\d+) points", hai.stdout)
            return viec, min(int(m[1]) - int(m[2]), int(m2[1]) - int(m2[2])) if m and m2 else None, ra.stdout + ra.stderr[-500:]
        finally:
            may.terminate(); may.wait(10)


if LOC and not any(re.search(LOC, x[1]) for x in LOI): sys.exit(f"không có lỗi nào mang tên {LOC!r}")
viec = [(b, "lời giải " + b, "", "", "") for b in "ab"] + [x for x in LOI if re.search(LOC, x[1])]
hong = 0; sys.stdout.reconfigure(line_buffering=True)
with ThreadPoolExecutor(int(os.environ.get("SONG", 1))) as nhom:   # mặc định từng cái một: máy chủ web dùng cùng máy
    for (bo, ten, tep, *_), diem, ra in nhom.map(cham, viec):
        dung = (diem == 0) if not tep else (diem is not None and diem < 0)
        hong += not dung
        if not dung or not tep or LOC: print("OK " if dung else "SAI", bo, ten, diem, "" if dung and not LOC else "\n" + ra)
        elif "-v" in sys.argv: print("OK ", bo, ten, diem)
        if tep and diem is not None: LOC or print(f"   {bo} {ten}: {diem}")
print(f"{len(viec) - 2} lỗi cài, {hong} chỗ sai của bộ chấm"); sys.exit(bool(hong))
