"""Làm theo ĐÚNG những gì trang hiện ra, trong MỘT thư mục dự án từ đầu tới cuối khoá: gõ các tệp trang cho xem, chạy từng lệnh, so kết quả.
Bắt được: tệp trang quên hiện, tệp bài sau trùng tên đè mất tệp bài trước, thứ một bài để lại làm hỏng bài sau.
Khác người học ở ba chỗ: môi trường Python dùng sẵn; máy phát lại được bật lại cho từng khối; lời giải trên trang được dùng thay bài tự làm.
Vào: JSON {bai: [{slug, so, html}], khoi: [...]} ở stdin. Gọi từ _trang.mjs."""
import contextlib, html, json, os, re, shutil, signal, socket, subprocess, sys, time, zipfile
from pathlib import Path

DAY = Path(__file__).parent; NGUON = (DAY / "_chay.py").read_text("utf-8").split("\nkq = {}")[0]
g = {"__name__": "chay", "__file__": str(DAY / "_chay.py")}; exec(compile(NGUON, "_chay.py", "exec"), g)   # dùng lại cách chạy và cách làm sạch output của _chay.py
GOC, TAI = Path(g["GOC"]), DAY / "../../../frontend/public/tai-lieu"
V, TU, XA = json.load(sys.stdin), float(sys.argv[1]), sys.argv[2] == "xa"
BO_DE = [r'<h4>(?:Check yourself with this|Tự chấm bằng dữ liệu này)</h4>[\s\S]*?(?=<details><summary>(?:Solution|Lời giải))', r'<details><summary>(?:The output you must get|Kết quả phải ra)[\s\S]*?</details>']
THE = re.compile(r'<p><code>(?P<ten>[\w./-]+)</code></p>\s*<pre><code class="language-\w+">(?P<ma>[\s\S]*?)</code></pre>|<div class="out">(?P<ra>[\s\S]*?)</div>')


def mo_goi(zip_, goc):
    shutil.rmtree(GOC, ignore_errors=True)
    with zipfile.ZipFile(TAI / zip_) as z: z.extractall(GOC.parent / "agents-trang")
    shutil.move(GOC.parent / "agents-trang" / goc, GOC); shutil.rmtree(GOC.parent / "agents-trang")
    for t in g["MOI"]: os.makedirs(os.path.dirname(t), exist_ok=True); Path(t).write_text(g["DAU"])


@contextlib.contextmanager
def nen(lenh):
    with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", 8750), 1): sys.exit("cổng 8750 đang có người dùng")
    p = subprocess.Popen(["bash", "-c", "exec " + lenh], cwd=GOC, env=g["ENV"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    for _ in range(100):
        with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", 8750), 1): break
        time.sleep(0.1)
    try: yield
    finally:
        with contextlib.suppress(ProcessLookupError): os.killpg(p.pid, signal.SIGTERM)
        p.wait(10)


def gon(s): return re.sub(r"[ \t]+\n", "\n", s.strip() + "\n")
SUA_THEO_LOI = {"1-5-nuot-loi": ["with_langchain.py", "with_llamaindex.py", "with_openai.py"]}   # "import từ plain_tools thay cho three_tools"
theo_ra = {}
for k in V["khoi"]: theo_ra.setdefault(k["ra"].rstrip(), k)
loi, dem, bo_qua, dang = [], 0, [], None
for b in V["bai"]:
    chuong = int(b["so"].split("-")[0]); goi = ("agents-thu-vien-v1.zip", None) if chuong == 10 else ("agents-ca-dem-v1.zip", "ca-dem")
    h = b["html"]
    for m in BO_DE: h = re.sub(m, "", h)
    for t in THE.finditer(h):
        k = None
        if t["ra"] is not None:
            if not re.search(r"(?m)^\$ ", t["ra"]): continue
            k = theo_ra.get(html.unescape(t["ra"]).rstrip())
            if k is None: loi.append(f"{b['slug']}: khối output không ứng với khối chạy nào: {t['ra'][:80]}"); continue
        thu_vien = chuong == 10 and (k is None or k.get("bo") or dang == "thu-vien")
        if chuong == 10 and dang != "thu-vien":
            goc10 = zipfile.ZipFile(TAI / "agents-thu-vien-v1.zip").namelist()[0].split("/")[0]; shutil.move(GOC, str(GOC) + "-cat"); mo_goi("agents-thu-vien-v1.zip", goc10); g["NHA"] = "/home/an/thu-vien"; dang = "thu-vien"
        elif chuong != 10 and dang != "ca-dem":
            if dang is None: mo_goi("agents-ca-dem-v1.zip", "ca-dem")
            else: shutil.rmtree(GOC); shutil.move(str(GOC) + "-cat", GOC)
            g["NHA"] = "/home/an/ca-dem"; dang = "ca-dem"
        if t["ten"]:
            f = GOC / t["ten"]; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(html.unescape(t["ma"]) + "\n", "utf-8"); continue
        # phần của người học: bài làm dự án (lời giải nằm riêng), tệp chép từ ca-dem sang theo lệnh cp trên trang, chỗ sửa mà trang dặn bằng lời
        tu_lam = k["an"] if k.get("bo") else SUA_THEO_LOI.get(k["id"], [])
        truoc_do = {ten: (GOC / ten).read_text("utf-8") for ten in SUA_THEO_LOI.get(k["id"], [])}   # trang dặn sửa lại như cũ ngay sau đó
        for ten in tu_lam: (GOC / ten).write_text(k["tep"][ten], "utf-8")
        if k.get("bo") and k.get("nen"):
            for ten in re.findall(r"ca-dem/(\w+\.py)", " ".join(re.findall(r"<pre>[\s\S]*?</pre>", h))): shutil.copy(str(GOC) + "-cat/" + ten, GOC / ten)
        for ten, ma in k["tep"].items():
            f = GOC / ten
            if ten in k["san"]:
                if not f.exists(): loi.append(f"{k['id']}: gói tải về không có {ten}")
            elif not f.exists(): loi.append(f"{k['id']}: trang chưa bao giờ hiện {ten}")
            elif gon(f.read_text("utf-8")) != gon(ma): loi.append(f"{k['id']}: {ten} trong thư mục khác bản khối này cần (bài khác đã đè tên)")
        if chuong < TU: continue
        if k.get("may") and not XA: bo_qua.append(k["id"]); continue
        dem += 1
        try:
            with nen((k.get("nen") or {"lenh": "python playback.py"})["lenh"]) if (GOC / "playback.py").exists() else contextlib.nullcontext(): that = g["chay_lenh"]({**k, "truoc": k.get("truoc") or []})
        except Exception as e: that = f"{type(e).__name__}: {e}"
        for ten, cu in truoc_do.items(): (GOC / ten).write_text(cu, "utf-8")
        a, c = gon(k["ra"]), gon(that)
        if k.get("motLan"): a, c = (re.sub(r" *[\d.,]+", " N", x) for x in (a, c))
        a, c = (re.sub(r"(?<=after )\d+(?= s\b)|(?<=thread id )\d+|(?<=and id ')[\w-]+", "N", x) for x in (a, c))   # giây và số hiệu, mỗi lần một khác
        if a != c: loi.append(f"{k['id']} ({b['slug']}): làm theo trang ra khác\n--- trang ghi\n{a[-900:]}--- làm theo thì ra\n{c[-900:]}")
for d in (GOC, Path(str(GOC) + "-cat"), Path(g["NHA_GIA"])): shutil.rmtree(d, ignore_errors=True)
for x in loi: print("❌", x)
print(f"{dem} khối làm theo trang, bỏ qua {bo_qua} (cần máy Linux), {len(loi)} chỗ khác"); sys.exit(bool(loi))
