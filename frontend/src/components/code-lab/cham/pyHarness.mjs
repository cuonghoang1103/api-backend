/**
 * Máy chấm loại `py` (23/12/2026): bài PYTHON THUẦN của khoá /courses/python. Một harness dùng chung cho hai nơi:
 *   - trình duyệt: chamPy.ts nạp vào Pyodide (Web Worker của chamPython.ts)
 *   - lúc xuất đề: scripts/codelab-py-node.mjs chạy bằng CPython thật để lấy `mongDoi` từ LỜI GIẢI và thử bài sai mẫu
 *
 * Mỗi kiểm chạy trong một thư mục mới, nạp lại mọi module của người học ⇒ biến toàn cục hay mặc định dùng chung không lẫn
 * giữa các kiểm. `kiem` nhận:
 *   goi  { goi: 'fee(2)', truoc?: 'mã chạy trước', mongDoi: '<repr>', nem?: 'ValueError', chua?: 'regex trên lời báo lỗi',
 *          inRa?: 'chữ phải in ra', saiSo?: 1e-9 }          biểu thức chạy trong module chính của người học
 *   chay { tep?: 'main.py', nhap?: 'chữ gõ vào', doiSo?: ['a'], maThoat?: 0, ghi?: { 'ra.csv': 'nội dung' }, mongDoi: '<stdout>',
 *          module?: 'saomai' (chạy như python -m saomai) }
 *   ma   { phai?: ['def:fee|def:phi'], cam?: ['call:eval', 'node:Global'] }   soi cây cú pháp, không đoán bằng regex
 * Cả ba nhận `tepThem: { 'day.txt': '…' }` = tệp dữ liệu đặt sẵn cạnh bài làm.
 */
export const HARNESS_PY = String.raw`
import ast as __ast, importlib as __il, io as __io, json as __json, math as __math, os as __os, re as __re, runpy as __runpy
import shutil as __sh, sys as __sys, time as __time, traceback as __tb

__sys.dont_write_bytecode = True
__CT_CWD = __os.getcwd()


def __ct_ngan(s, n=600):
    s = str(s)
    return s if len(s) <= n else s[:n - 3] + "..."


def __ct_giong(m, c, sai=1e-9):
    """'' neu giong; nguoc lai la ly do ngan (tieng Viet)."""
    if isinstance(m, bool) or isinstance(c, bool) or m is None or c is None:
        if type(m) is type(c) and m == c:
            return ""
        return "khac" if m != c else "đúng giá trị nhưng kiểu là %s, cần %s" % (type(c).__name__, type(m).__name__)
    if isinstance(m, (int, float)) and isinstance(c, (int, float)):
        gan = m == c or (isinstance(m, float) or isinstance(c, float)) and __math.isclose(m, c, rel_tol=sai, abs_tol=sai)
        if not gan:
            return "khac"
        if isinstance(m, int) != isinstance(c, int):
            return "đúng giá trị nhưng kiểu là %s, cần %s" % (type(c).__name__, type(m).__name__)
        return ""
    if isinstance(m, dict):
        if not isinstance(c, dict):
            return "cần dict, nhận %s" % type(c).__name__
        if len(m) != len(c):
            return "khac"
        for k in m:
            if k not in c:
                return "thiếu khoá %r" % (k,)
            r = __ct_giong(m[k], c[k], sai)
            if r:
                return r if r != "khac" else "khác ở khoá %r" % (k,)
        return ""
    if isinstance(m, (list, tuple)):
        if not isinstance(c, type(m)):
            return "cần %s, nhận %s" % (type(m).__name__, type(c).__name__)
        if len(m) != len(c):
            return "cần %d phần tử, nhận %d" % (len(m), len(c))
        for i, (a, b) in enumerate(zip(m, c)):
            r = __ct_giong(a, b, sai)
            if r:
                return r if r != "khac" else "khác ở vị trí %d" % i
        return ""
    if isinstance(m, (set, frozenset)):
        return "" if isinstance(c, (set, frozenset)) and m == c else "khac"
    if not isinstance(c, type(m)):
        return "cần %s, nhận %s" % (type(m).__name__, type(c).__name__)
    return "" if m == c else "khac"


def __ct_loi(e, goc):
    """'TypeError: … (fees.py dòng 3)' — chỉ dòng của người học."""
    if isinstance(e, SyntaxError):
        ten = __os.path.basename(e.filename or "")
        return "%s: %s%s" % (type(e).__name__, e.msg, " (%s dòng %s)" % (ten, e.lineno) if e.lineno else "")
    cho = ""
    for f in __tb.extract_tb(e.__traceback__):
        if f.filename.startswith(goc):
            cho = " (%s dòng %d)" % (__os.path.basename(f.filename), f.lineno)
    chu = "".join(__tb.format_exception_only(e)).strip()
    return __ct_ngan(chu, 400) + cho


def __ct_dau_hieu(ma):
    ra = set()
    for n in __ast.walk(__ast.parse(ma)):
        ra.add("node:" + type(n).__name__)
        if isinstance(n, __ast.Call):
            f = n.func
            ra.add("call:" + (f.id if isinstance(f, __ast.Name) else f.attr if isinstance(f, __ast.Attribute) else "?"))
        if isinstance(n, __ast.Attribute):
            ra.add("attr:" + n.attr)
        if isinstance(n, __ast.Name):
            ra.add("name:" + n.id)
        if isinstance(n, (__ast.FunctionDef, __ast.AsyncFunctionDef, __ast.ClassDef)):
            ra.add("def:" + n.name)
        if isinstance(n, __ast.Import):
            ra.update("import:" + a.name.split(".")[0] for a in n.names)
        if isinstance(n, __ast.ImportFrom):
            ra.add("import:" + (n.module or ".").split(".")[0])
        if isinstance(n, __ast.arg):
            ra.add("arg:" + n.arg)
    return ra


def __ct_chu(s):
    return "\n".join(d.rstrip() for d in s.replace("\r\n", "\n").rstrip().split("\n"))


def __ct_mot(d):
    k, goc, chinh = d["kiem"], d.get("goc") or "/tmp/bai-lam", d["tepChinh"]
    __os.chdir(__CT_CWD)
    __sh.rmtree(goc, ignore_errors=True)
    for ten, nd in {**(d.get("tepDe") or {}), **d["tep"], **(k.get("tepThem") or {})}.items():
        p = __os.path.join(goc, ten)
        __os.makedirs(__os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8", newline="") as f:
            f.write(nd)
    __os.chdir(goc)
    loai = k["kiem"]
    if loai == "ma":
        ten = k.get("tep") or chinh
        try:
            co = __ct_dau_hieu(d["tep"].get(ten, ""))
        except SyntaxError as e:
            return {"dat": False, "thay": __ct_loi(e, goc), "nap": 1}
        for m in k.get("phai") or []:
            if not any(x in co for x in m.split("|")):
                return {"dat": False, "thay": "chưa thấy %s trong %s" % (" hoặc ".join(x.split(":", 1)[1] for x in m.split("|")), ten)}
        for m in k.get("cam") or []:
            if m in co:
                return {"dat": False, "thay": "đề không cho dùng %s ở bài này" % m.split(":", 1)[1]}
        return {"dat": True}

    for m in [m for m, v in list(__sys.modules.items()) if str(getattr(v, "__file__", None) or "").startswith(goc) or (getattr(v, "__path__", None) and any(str(x).startswith(goc) for x in v.__path__))]:
        del __sys.modules[m]
    __il.invalidate_caches()
    cu = (__sys.stdin, __sys.stdout, __sys.stderr, __sys.argv, list(__sys.path), dict(__os.environ))
    ra, err = __io.StringIO(), __io.StringIO()
    __sys.path[:] = [goc] + [x for x in __sys.path if x not in ("", goc)]
    __sys.stdin, __sys.stdout, __sys.stderr = __io.StringIO(k.get("nhap") or ""), ra, err
    __os.environ.update(k.get("moiTruong") or {})
    t0 = __time.perf_counter()
    try:
        if loai == "chay":
            ten, ma = k.get("tep") or chinh, 0
            __sys.argv = [ten, *(k.get("doiSo") or [])]
            try:
                if k.get("module"):
                    __runpy.run_module(k["module"], run_name="__main__", alter_sys=True)
                else:
                    __runpy.run_path(__os.path.join(goc, ten), run_name="__main__")
            except SystemExit as e:
                ma = e.code if isinstance(e.code, int) else 0 if e.code is None else 1
                if isinstance(e.code, str):
                    err.write(e.code)
            except BaseException as e:
                return {"dat": False, "thay": (__ct_ngan(__ct_chu(ra.getvalue())) + "\n" if ra.getvalue().strip() else "") + __ct_loi(e, goc), "ms": (__time.perf_counter() - t0) * 1000, **({"nap": 1} if isinstance(e, SyntaxError) else {})}
            ms = (__time.perf_counter() - t0) * 1000
            thay = __ct_chu(ra.getvalue())
            kq = {"ra": thay, "ms": ms, "maThoat": ma}
            if "maThoat" in k and k["maThoat"] != ma:
                return {**kq, "dat": False, "thay": "mã thoát %s, cần %s" % (ma, k["maThoat"])}
            if k.get("loiChua") and not __re.search(k["loiChua"], err.getvalue()):
                return {**kq, "dat": False, "thay": "stderr: " + (__ct_ngan(err.getvalue()) or "(trống)")}
            for ten2, nd in (k.get("ghi") or {}).items():
                if not __os.path.exists(__os.path.join(goc, ten2)):
                    return {**kq, "dat": False, "thay": "không thấy tệp %s" % ten2}
                with open(__os.path.join(goc, ten2), encoding="utf-8", newline="") as f:
                    co = f.read()
                if nd is not None and __ct_chu(co) != __ct_chu(nd):
                    return {**kq, "dat": False, "thay": "%s:\n%s" % (ten2, __ct_ngan(co))}
                kq.setdefault("ghi", {})[ten2] = co
            if "mongDoi" not in k:
                return {**kq, "dat": True}
            m = __ct_chu(k["mongDoi"])
            if m == thay:
                return {**kq, "dat": True, "thay": __ct_ngan(thay)}
            a, b = m.split("\n"), thay.split("\n")
            i = next((i for i in range(min(len(a), len(b))) if a[i] != b[i]), min(len(a), len(b)))
            return {**kq, "dat": False, "thay": __ct_ngan(thay) or "(không in gì)", "ghiChu": "khác từ dòng %d" % (i + 1)}

        try:
            md = __il.import_module(__os.path.splitext(chinh)[0].replace("/", "."))
        except BaseException as e:
            return {"dat": False, "thay": __ct_loi(e, goc), "nap": 1}
        ra.seek(0); ra.truncate(0)
        ns = vars(md)
        try:
            if k.get("truoc"):
                exec(compile(k["truoc"], "<chuẩn bị>", "exec"), ns)
            t0 = __time.perf_counter()
            v = eval(compile(k["goi"], "<lời gọi>", "eval"), ns)
            ms = (__time.perf_counter() - t0) * 1000
        except BaseException as e:
            ten = [c.__name__ for c in type(e).__mro__]
            if k.get("nem"):
                if k["nem"] not in ten:
                    return {"dat": False, "thay": __ct_loi(e, goc)}
                if k.get("chua") and not __re.search(k["chua"], str(e)):
                    return {"dat": False, "thay": "%s: lời báo lỗi chưa nêu đủ: %s" % (type(e).__name__, __ct_ngan(e))}
                return {"dat": True, "thay": __ct_loi(e, goc)}
            return {"dat": False, "thay": __ct_loi(e, goc)}
        kq = {"repr": repr(v), "in": __ct_chu(ra.getvalue()), "ms": ms}
        if k.get("nem"):
            return {**kq, "dat": False, "thay": "không báo lỗi, trả về " + __ct_ngan(repr(v))}
        if "inRa" in k and __ct_chu(k["inRa"]) != kq["in"]:
            return {**kq, "dat": False, "thay": "in ra: " + (__ct_ngan(kq["in"]) or "(không in gì)")}
        if "mongDoi" not in k:
            return {**kq, "dat": True}
        ly = __ct_giong(__ast.literal_eval(k["mongDoi"]), v, k.get("saiSo") or 1e-9)
        return {**kq, "dat": not ly, "thay": __ct_ngan(repr(v)), **({"ghiChu": ly} if ly and ly != "khac" else {})}
    finally:
        __sys.stdin, __sys.stdout, __sys.stderr, __sys.argv = cu[:4]
        __sys.path[:] = cu[4]
        __os.environ.clear(); __os.environ.update(cu[5])
        __os.chdir(__CT_CWD)


def __ct_py(du):
    return __json.dumps(__ct_mot(__json.loads(du)), ensure_ascii=False)
`;
/** Tệp người học làm: mặc định solution.py, đề khai `tepChinh` thì theo đề. */
export const tepChinhPy = (tj) => (typeof tj?.tepChinh === 'string' && tj.tepChinh ? tj.tepChinh : 'solution.py');
