import importlib
import json
import pathlib
import sys

NHA = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(NHA))
from khung import CHO, DE  # noqa: E402

for tep in sorted(NHA.glob("dot*.py")):
    importlib.import_module(tep.stem)

DS = NHA.parents[1] / "content/codelab/_sua-vi-du.json"
d = json.loads(DS.read_text("utf-8"))
theo = {(m["slug"], m.get("viDu"), m["truong"], m.get("goiY") or m.get("maMau")): m for m in d["muc"]}


def vi_tri(o):
    """"2.output" -> (2, "output", None); "goiY.3" -> (None, "hintsJson", 3); "outputSpec" -> (None, "outputSpec", None)"""
    a, _, b = o.partition(".")
    if a in ("goiY", "maMau"):
        return None, {"goiY": "hintsJson", "maMau": "starterCodeJson"}[a], int(b)
    return (int(a), b, None) if b else (None, a, None)


loi = 0

if "--ghi" in sys.argv:
    web = {f'{e["track"]}/{e["slug"]}': e for e in json.load(open(sys.argv[sys.argv.index("--ghi") + 1], encoding="utf-8"))}

for ma, ham in DE.items():
    track, slug = ma.split("/")
    for o, moi in ham().items():
        vd, truong, thu = vi_tri(o)
        khoa = (slug, vd, truong, thu)
        if "--ghi" in sys.argv:
            e = web[ma]
            cu = (theo[khoa]["cu"] if khoa in theo else e["examplesJson"][vd - 1].get(truong) if vd else e[truong] if not thu
                  else e[truong][thu - 1]["code"] if truong == "starterCodeJson" else e[truong][thu - 1])
            moi = moi(cu) if callable(moi) else moi
            if cu == moi:
                assert not callable(ham().get(o)), f"{ma} {o}: khong thay doan can sua"
                theo.pop(khoa, None)
                continue
            truoc = theo.get(khoa, {})
            # Bản trước của ta có thể đã lên web: nhận cả nó làm chữ cũ.
            khac = truoc.get("cuKhac", []) + ([truoc["moi"]] if truoc and truoc["moi"] != moi else [])
            theo[khoa] = {"track": track, "slug": slug, **({"viDu": vd} if vd else {}), **({"goiY" if truong == "hintsJson" else "maMau": thu} if thu else {}), "truong": truong, "cu": cu,
                          **({"cuKhac": khac} if khac else {}), "moi": moi, **({"cho": CHO[ma]} if ma in CHO else {})}
            continue
        if callable(moi) and khoa in theo:
            moi = moi(theo[khoa]["cu"])
        if khoa not in theo or theo[khoa]["moi"] != moi:
            loi += 1
            print(f"LECH {ma} {o}: tinh ra {moi!r}, danh sach ghi {theo.get(khoa, {}).get('moi')!r}")

if "--ghi" in sys.argv:
    d["muc"] = list(theo.values())
    DS.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", "utf-8")
print(f"{len(DE)} de, {len(theo)} o trong danh sach, {loi} o lech")
sys.exit(1 if loi else 0)
