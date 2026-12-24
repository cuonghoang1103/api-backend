"""Kiểm khối mã của khoá AI Agents (gọi từ _kiem.mjs): dòng quá 84 ký tự, tên tệp che thư viện chuẩn."""
import json, re, sys
DAI = 84
d = json.load(sys.stdin); loi = []
for k in d["khoi"]:
    for ten, nd in k["tep"].items():
        goc = ten.rsplit("/", 1)[-1]
        if goc.endswith(".py") and goc[:-3] in sys.stdlib_module_names: loi.append(f"{k['id']}: tệp {ten} trùng tên module có sẵn")
        for n in (1, 2):
            chu = re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", lambda m: m[n], nd)
            for i, dong in enumerate(chu.split("\n"), 1):
                if len(dong) > DAI and not ten.endswith((".txt", ".md", ".jsonl")): loi.append(f"{k['id']} {ten}:{i} dài {len(dong)} ký tự")
for lang, src in d["ma"]:
    for n in (1, 2):
        chu = re.sub(r"⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧", lambda m: m[n], src)
        for i, dong in enumerate(chu.split("\n"), 1):
            if lang in ("python", "hinh", "sql") and len(dong) > DAI: loi.append(f"khối {lang}:{i} dài {len(dong)}: {dong[:50]}")
print(json.dumps({"loi": sorted(set(loi))}, ensure_ascii=False))
