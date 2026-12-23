"""Kiểm các khối mã của khoá Python (gọi từ _kiem.mjs): cú pháp dùng trước khi dạy, tên tệp che thư viện chuẩn, dòng quá dài, lệnh thiếu bản Windows."""
import ast, json, re, sys

# cú pháp / tên → bài đầu tiên dạy nó. 0.3 là tấm bản đồ JS → Python nên coi là đã giới thiệu những gì có trong bảng của bài đó.
NUT = {"JoinedStr": "0.2", "Call": "0.2", "If": "0.2", "FunctionDef": "0.3", "For": "0.3", "ListComp": "0.3", "GeneratorExp": "0.3", "IfExp": "0.3", "Try": "0.3", "Raise": "0.3",
       "Match": "1.3", "While": "1.4", "Break": "1.4", "Continue": "1.4", "Lambda": "2.1", "Global": "2.2", "Nonlocal": "2.2", "Assert": "2.3", "With": "2.4",
       "Set": "3.2", "SetComp": "3.3", "DictComp": "3.3", "Yield": "3.4", "YieldFrom": "3.4", "ClassDef": "4.1", "Delete": "3.1", "Dict": "0.3",
       "NamedExpr": "9.9", "AsyncFunctionDef": "8.4", "Await": "8.4"}
GOI = {"enumerate": "1.4", "zip": "1.4", "reversed": "1.4", "any": "1.4", "all": "1.4", "max": "1.4", "min": "1.4", "isinstance": "1.1", "round": "1.1", "open": "2.4", "iter": "3.4", "next": "3.3",
       "setattr": "4.3", "getattr": "5.5", "map": "9.5", "filter": "9.9", "super": "4.2", "setdefault": "3.2", "sorted": "0.3", "eval": "0.3", "deepcopy": "3.1", "splitlines": "1.5"}
NAP = {"re": "5.6", "collections": "2.3", "itertools": "3.4", "dataclasses": "4.3", "pydantic": "4.5", "typing": "4.4", "abc": "4.2", "functools": "8.2", "http": "8.1", "threading": "8.1", "urllib": "8.1", "importlib": "6.4", "enum": "6.5", "typer": "6.5", "asyncio": "8.4", "argparse": "6.5", "openpyxl": "5.7",
       "json": "5.3", "csv": "2.3", "logging": "5.5", "pathlib": "5.3", "os": "5.2", "tempfile": "5.2", "contextlib": "5.2", "httpx": "8.1", "pytest": "7.1", "hypothesis": "7.3", "unittest": "7.4", "dotenv": "5.4", "tomllib": "5.4", "zoneinfo": "5.6", "numpy": "10.1", "pandas": "10.2", "sqlite3": "10.5"}
# (id khối, thứ) được phép, kèm lý do
CHO = {("0-1-phien-ban", "Call"): "mới chỉ chạy tệp có sẵn để xem phiên bản", ("0-1-venv", "Call"): "như trên",
       ("0-3-khac", "eval"): "có ô giải thích ngay dưới", ("2-1-sai", "eval"): "như 0.3"}
CHE = {("2-3-che", "random.py"), ("2-3-lab-csv", "csv.py")}   # ví dụ cố ý che thư viện
DAI = 84


def so(x):
    a, b = x.split(".")[:2]
    return int(a), int(b)


def kiem_ma(noi, bai, ma, loi):
    def thu(ten, bang):
        if ten in bang and so(bang[ten]) > so(bai) and (noi, ten) not in CHO:
            loi.append(f"{noi}: dùng {ten} ở bài {bai}, bài {bang[ten]} mới dạy" if bang[ten] != "9.9" else f"{noi}: dùng {ten}, khoá không dạy thứ này")
    try:
        cay = ast.parse(ma)
    except SyntaxError:
        return
    for n in ast.walk(cay):
        thu(type(n).__name__, NUT)
        if isinstance(n, ast.Call):
            thu(n.func.id if isinstance(n.func, ast.Name) else getattr(n.func, "attr", ""), GOI)
            if any(isinstance(a, ast.Starred) for a in n.args) or any(k.arg is None for k in n.keywords):
                if so(bai) < (2, 1): loi.append(f"{noi}: rải đối số bằng dấu sao trước bài 2.1")
        if isinstance(n, (ast.Import, ast.ImportFrom)):
            for t in ([a.name for a in n.names] if isinstance(n, ast.Import) else [n.module or ""]):
                thu(t.split(".")[0], NAP)
        if isinstance(n, (ast.FunctionDef, ast.ClassDef)) and n.decorator_list and so(bai) < (4, 1):
            loi.append(f"{noi}: dùng decorator trước bài 4.1")
        if isinstance(n, ast.arg) and n.annotation and so(bai) < (4, 4):
            loi.append(f"{noi}: ghi kiểu tham số trước bài 4.4")


d = json.load(sys.stdin)
loi = []
for k in d["khoi"]:
    bai = ".".join(k["id"].split("-")[:2])
    for ten, nd in k["tep"].items():
        goc = ten.rsplit("/", 1)[-1]
        if goc.endswith(".py") and "/" not in ten and goc[:-3] in sys.stdlib_module_names and (k["id"], ten) not in CHE:
            loi.append(f"{k['id']}: tệp {ten} trùng tên module có sẵn")
        for n in (1, 2):
            chu = re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", lambda m: m[n], nd)
            for i, dong in enumerate(chu.split("\n"), 1):
                if len(dong) > DAI and not ten.endswith((".txt", ".md")):
                    loi.append(f"{k['id']} {ten}:{i} dài {len(dong)} ký tự")
        if ten.endswith(".py"):
            kiem_ma(k["id"], bai, nd, loi)
    for l in k["lenh"]:
        l = re.sub(r" ⟨\d+⟩$", "", l)
        if (re.search(r"[|;&$]|\.venv/|2>", re.sub(r'"[^"]*"', "", l)) or not re.match(r"(python3|node|cd|uv|pyright|pytest|ruff) ?", l)) and not k.get("win"):
            loi.append(f"{k['id']}: lệnh `{l}` chưa có bản Windows")
for lang, ma in d["ma"]:
    for n in (1, 2):
        for dong in re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", lambda m: m[n], ma).split("\n"):
            if len(dong) > DAI and lang in ("python", "hinh"):
                loi.append(f"khối mã: dài {len(dong)}: {dong[:60]}")
print(json.dumps({"loi": sorted(set(loi)), "so": len(d["khoi"])}, ensure_ascii=False))
