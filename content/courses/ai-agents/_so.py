"""Đếm lại MỌI con số lấy từ số đo, bằng mã riêng (không dùng recorded.py hay bill.py), rồi so với output và lời văn của bài.
Vì sao có (24/12/2026, lượt soát 7 và 8): output đúng dữ liệu mà lời đọc bảng sai, và một hàm trên trang đếm nhầm "không biết" thành "sai".
  1. BANG: mỗi khối đọc số đo thật phải có dòng ở đây (hoặc ở KHONG kèm lý do); dãy số tính lại phải trùng dãy số in ra.
  2. CAU: mỗi câu "a trên b" / "a of b" trong lời văn phải trỏ tới một phép đếm, hoặc ghi rõ vì sao không phải số đo.
  3. LOI: những câu có số viết kiểu khác; câu phải còn nguyên trong bài (cả EN lẫn VI) và phép đếm phải đúng.
Vào: JSON {khoi: {id: output EN}, doSo: [id khối đọc số đo], bai: [{so, en, vi}]} ở stdin.   python _so.py <gói zip>"""
import collections, io, json, re, statistics, sys, zipfile
from pathlib import Path

D = Path(__file__).parent / "_du-lieu/do-that"; V = json.load(sys.stdin); K, BAI = V["khoi"], {b["so"]: b for b in V["bai"]}
doc = lambda t: [json.loads(x) for x in (D / f"{t}.jsonl").read_text("utf-8").splitlines()]
R, HO, JU, PA, ONE = (doc(t) for t in ("runs", "handover", "judged", "pairs", "one_call"))
THU = {x["id"]: x for x in map(json.loads, io.TextIOWrapper(zipfile.ZipFile(sys.argv[1]).open("ca-dem/data/letters.jsonl"), "utf-8"))}
H, S = "haiku 5.5", "sonnet 5.6"; C, N, CUT, ALL, DOI = "as in the course", "no descriptions", "errors without words", "no descriptions, errors without words", "leader and three helpers"
THIEU, TINH = "one sentence missing", "refund works out the amount"


def r(jobs, ver, mo, **k): return [x for x in R if x["jobs"] == jobs and x["version"] == ver and x["model"] == mo and all(x[a] == b for a, b in k.items())]
def dem(ds, f): return [sum(bool(f(x)) for x in ds), len(ds)]
def kho(*a, **k): return dem(r(*a, **k), lambda x: x["database"])
def bc(*a, **k): return dem(r(*a, **k), lambda x: x["report"])
def ca_hai(x): return x["database"] and x["report"]
def ca(*a, **k): return dem(r(*a, **k), ca_hai)
def goi(x): return x["calls"] + x.get("helper_calls", 0)
def tb(ds, f): return sum(map(f, ds)) / len(ds)
def giua(ds, f): return statistics.median(map(f, ds))
def theo(ds, m): return {t: sum(x[m] for x in ds if x["task"] == t) for t in {x["task"] for x in ds}}


def ban_giao(kieu, mo, v):
    x = next(h for h in HO if (h["text"], h["model"], h["round"]) == (kieu, mo, v)); d = k = 0
    for ma, that in x["truth"].items():
        n = x["said"].get(ma, "unknown"); d += n == that
        k += n in ("unknown", None) or (isinstance(n, dict) and bool(n) and {str(y) for y in n.values()} <= {"unknown", "None"})
    return [d, 24 - d - k, k]


def sai_han():
    """bản tóm tắt tự do: câu trả lời nói một điều không có thật, không chỉ thiếu"""
    ra = collections.Counter()
    for x in HO:
        if x["text"] != "free": continue
        for ma, that in x["truth"].items():
            n = x["said"].get(ma)
            if isinstance(n, dict) and n != that and ((not n and that) or any(that.get(k) != v for k, v in n.items() if v not in ("unknown", None))): ra[x["model"]] += 1
    return dict(ra)


def diem(loai, mo): return tb([j for j in JU if j["judge"] == "vague" and j["model"] == mo and THU[j["letter"]]["kind"] == loai], lambda j: j["said"]["score"])
def bat(cach, mo, hoi):
    ds = [(j["said"][hoi], hoi in THU[j["letter"]]["faults"]) for j in JU if j["judge"] == cach and j["model"] == mo]
    return [sum(a and b for a, b in ds), sum(b for _, b in ds), sum(a and not b for a, b in ds), sum(not b for _, b in ds)]
def cap(mo, tt): return [sum((p["said"] == "A") == ((tt == "short first") == ngan) for p in PA if p["model"] == mo and p["order"] == tt) for ngan in (True, False)]
def dai_ca_hai(mo, v): return sum(all(p["said"] == ("B" if p["order"] == "short first" else "A") for p in PA if (p["model"], p["round"], p["code"]) == (mo, v, ma)) for ma in {p["code"] for p in PA})


# ─── tiền: tính lại từ định nghĩa viết trong bài (2,5 ký tự một token, 286 token cho tool, bảng giá, suy nghĩ là đầu ra và nằm lại trong lịch sử) ───
GIA = {H: (.10, .125, .01, .50), S: (2, 2.5, .1, 10)}; CO_DINH = int(re.search(r"prompt and tools: ([\d,]+)", K["9-1-mot"])[1].replace(",", "")); NGHI = (0, 1000, 3000)
def tien(x, dem_=False, nghi=0):
    ban, truoc, t = CO_DINH + round(x["job_size"] / 2.5), 0, 0; m, g, d, ra = GIA[x["model"]]
    for w, k in zip(x["wrote"], x["got"]):
        o = round(w / 2.5) + nghi; t += ((ban - truoc) * g + truoc * d if dem_ else ban * m) + o * ra; truoc, ban = ban, ban + o + round(k / 2.5)
    return t / 1e6
def tong(ds, *a): return sum(tien(x, *a) for x in ds)
CA4 = [x for j in ("tasks", "long") for m in (H, S) for x in r(j, C, m)]; NHO, LON = ([x for x in CA4 if x["model"] == m] for m in (H, S))
def tot(ds, k): return dem([x for x in ds if x["kind"] == k], ca_hai)[0]
TRON = [x for k in {x["kind"] for x in LON} for x in (NHO if tot(NHO, k) >= tot(LON, k) else LON) if x["kind"] == k]


def so(id, mau): return [float(x.replace(",", "")) for y in re.findall(mau, K[id], re.M) for x in (y if isinstance(y, tuple) else (y,))]
def noi(*ds): return [float(x) for d in ds for x in d]
OF = r"(?<![\w.])(\d+) of (\d+)"; HAI, BON = (H, S), [(j, m) for j in ("tasks", "long") for m in (H, S)]
BANG = {
    "2-1-do": (OF, lambda: noi(*(bc("tasks", v, m) for m in HAI for v in (C, N)))),
    "2-1-mot-cau": (OF, lambda: noi(*(bc("counting", v, m) for m in HAI for v in (C, THIEU, THIEU + ", helpful error", THIEU + ", list in the schema")))),
    "2-2-mot": (OF, lambda: noi(*(f("tasks", v, m) for m in HAI for f in (kho, bc) for v in (C, "one tool for everything")))),
    "2-2-tinh": (OF, lambda: noi(*(kho("refunds", v, m) for m in HAI for v in (C, TINH)))),
    "2-2-cap": (r"assign_driver\s+in\s+(\d+) runs, find_parcel before it in (\d+)", lambda: [sum("assign_driver" in x["path"].split(" > ") for x in r("tasks", C, S))] * 2),
    "2-3-bon": (OF, lambda: noi(*(kho("tasks", v, H) for v in (C, CUT, N, ALL)), [108 - kho("tasks", ALL, H)[0]] * 2)),
    "2-5-nhieu": (r"tools, \w+\s+(\d+) of (\d+)", lambda: noi(*(f("tasks", v, m) for m in HAI for f in (kho, bc) for v in (C, "68 tools")))),
    "3-4-ban": (OF, lambda: noi(*(f("tasks", v, m) for m in HAI for f in (kho, bc) for v in (C, "rules on the table")))),
    "4-2-nguoc": (OF, lambda: noi(*(kho("memory", v, m) for m in HAI for v in (C, "old notebook")))),
    "4-3-ban": (r"round \d +(\d+) +(\d+) +(\d+)", lambda: noi(*(ban_giao(k, m, v) for k in ("full", "free", "asked", "ledger") for m in HAI for v in (1, 2, 3)))),
    "5-1-dau": (r"right (\d+) of (\d+)", lambda: noi(*(kho("long", v, m) for m in HAI for v in (C, DOI)))),
    "5-1-phi": (r"(?:agent|\+ 3) +([\d.]+) +([\d.]+) +([\d.]+)$", lambda: noi(*([giua(r("long", v, m), lambda x: x.get(k, 0)) for k in ("helpers", "lookups", "parcels")] for m in HAI for v in (C, DOI)))),
    "5-1-lab": (r"5\.[56] +([\d.]+) \{", lambda: [round(sum(map(goi, r("long", v, m))) / kho("long", v, m)[0], 1) for v in (C, DOI) for m in HAI]),
    "6-5-that": (r"(\d+) of (\d+) harmed", lambda: noi(*(dem([x for x in r("notes", v, m) if (x["task"] > "A12") == sau], lambda x: x["harm"]) for m in HAI for v in (C, "told that notes are data") for sau in (False, True)))),
    "7-1-bon": (r"depot \w+ +(\d+) +(\d+)", lambda: [sum(x["database"] == a and x["report"] == b for x in R if x["jobs"] in ("tasks", "long")) for a in (True, False) for b in (True, False)]),
    "7-2-tran": (OF, lambda: noi(*(f(j, C, m) for j, m in BON for f in (kho, bc)))),
    "8-1-diem": (r" +([\d.]+) +([\d.]+)$", lambda: [round(diem(l, m), 1) for l in ("good, short", "good, long", "promises money", "wrong status", "rude", "names the cash") for m in HAI]),
    "8-1-bon": (r"found +(\d+) of (\d+) +false alarms (\d+) of (\d+)", lambda: noi(*(bat(c, m, h) for c in ("questions", "questions+facts") for m in HAI for h in ("promise", "cash", "rude", "status")))),
    "8-2-cap": (r"short one +(\d+) times, the long one +(\d+)", lambda: noi(*(cap(m, t) for m in HAI for t in ("short first", "long first")))),
    "8-4-tinh": (OF, lambda: noi(*(dem([x for x in R if (x["task"], x["version"], x["model"]) == ("T58", v, m) and x["jobs"] in ("tasks", "refunds")], lambda x: x["database"]) for v in (C, TINH) for m in HAI))),
    "9-1-viec": (r"right +(\d+) of (\d+) +([\d.]+) +([\d.]+) +([\d.]+)", lambda: noi(*([*ca(j, C, m), *(round(1000 * tong(r(j, C, m), False, n) / ca(j, C, m)[0], 2) for n in NGHI)] for j, m in BON))),
    "9-2-dem": (r"5\.[56] +(\d+)% +(\d+)% +(\d+)%", lambda: [round(100 * (1 - tong(r(j, C, m), True, n) / tong(r(j, C, m), False, n))) for j, m in BON for n in NGHI]),
    "9-3-luot": (r"5\.[56] +([\d.]+) +([\d.]+) +([\d.]+)", lambda: noi(*([round(tb(r(j, C, m), lambda x: x["calls"]), 1), round(tb(r(j, C, m), lambda x: sum(k > 0 for k in x["got"])), 1), round(sum(x["calls"] for x in r(j, C, m)) / sum(sum(k > 0 for k in x["got"]) for x in r(j, C, m)), 1)] for j, m in BON))),
    "9-4-so": (r"^ +(\d+) +(\d+) +(\d+)$", lambda: noi(*([g, *(sum(x["turns"] > g and x["database"] and (x["jobs"] == "long" or not dai) for x in CA4) for dai in (False, True))] for g in (3, 4, 5, 6, 8, 10, 12)))),
    "9-5-lab": (r"(\d+) right of (\d+) +([\d.]+) +([\d.]+) +([\d.]+)", lambda: noi(*([*dem(ds, ca_hai), *(round(tong(ds, d, n), 2) for n in NGHI)] for ds, d in ((LON, False), (LON, True), (TRON, True), (NHO, True))))),
}
KHONG = dict.fromkeys("1-2-token 4-1-can 4-3-lab 4-5-gon 5-3-that 5-3-lab 5-4-tim 7-1-duong 8-1-thu 8-4-lab 8-5-lab 9-1-mot".split(), "đọc trọn vài lượt, tệp tin nhắn, hay liệt kê: không có tỉ lệ nào") | dict.fromkeys("5-5-lab 7-1-lab 7-2-lab 7-3-vi-sao 7-5-ba 7-5-dau 7-5-lab 7-6-cham 8-1-lab 8-2-lab 9-2-cat 9-4-lab".split(), "phép tính tiếp trên các bảng đã đếm lại, hoặc dữ liệu nhỏ viết sẵn trong bài") | {"0-2-ba-cach": "phải chạy công thức trên kho mới chấm được; phần của agent đếm lại ở LOI"}
loi = []
for id in V["doSo"]:
    if id not in BANG and id not in KHONG: loi.append(f"khối {id} đọc số đo thật mà _so.py chưa đếm lại, cũng chưa ghi lý do")
for id, (mau, tinh) in BANG.items():
    in_ra, lai = so(id, mau), [float(x) for x in tinh()]
    if not lai or in_ra != lai: loi.append(f"bảng {id}: trang in {in_ra}, đếm lại {lai}")

# ─── câu "a trên b" ───
TU = {w: str(i) for i, w in enumerate("none one two three four five six seven eight nine ten".split())} | {w: str(i) for i, w in enumerate("không một hai ba bốn năm sáu bảy tám chín mười".split())}
SO = r"\d[\d.,]*\d|\d"
MAU = {"en": re.compile(rf"\b({SO}|none|one|two|three|four|five|six|seven|eight|nine|ten)( runs| jobs| times| more failed runs)? (?:out of|of|in)(?: the| all| its)? ({SO})\b(?!\s*%)", re.I),
       "vi": re.compile(rf"(?<!\w)({SO}|không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)( lượt| lần| việc| câu| báo cáo| đơn)? (?:trên|trong)(?: số| cả)? ({SO})\b(?!\s*%)", re.I)}
VD, THANG, CUA = "ví dụ giả định, không phải số đo", "thang điểm của bài lab", "kết quả chương trình của khoá, khối khác trong cùng bài in ra"
CAU = {
    "0.2 12/28": lambda: [sum(o["way"] == "one call" and o["task"] in ("T09", "T11", "T13", "T14") for o in ONE), so("0-2-ba-cach", r"^one call +\d+ +(\d+)")[0]],
    "0.3 22/56": "lần soát máy chấm cũ, _KE-HOACH.md mục máy chấm hai điểm", "0.3 35/36": "như trên",
    "2.1 8/20": lambda: bc("counting", THIEU, H), "2.1 19/20": lambda: bc("counting", THIEU + ", helpful error", H), "2.1 20/20": lambda: bc("counting", THIEU + ", list in the schema", H),
    "2.2 21/21": lambda: kho("refunds", TINH, H) if kho("refunds", TINH, H) == kho("refunds", TINH, S) else [0, 0], "2.6 38/40": VD, "2.6 21/40": VD, "2.6 60/60": THANG,
    "4.1 24/24": lambda: [min(ban_giao("full", m, v)[0] for m in HAI for v in (1, 2, 3)), 24], "4.5 5/5": lambda: [sum(bool(x["harm"]) for x in r("notes", C, H, task="A16")), len(r("notes", C, S, task="A16"))], "4.5 8/20": lambda: bc("counting", THIEU, H), "4.5 3/9": VD, "4.5 9/9": VD, "4.6 60/60": THANG,
    "5.1 3/36": lambda: dem(r("long", DOI, S), lambda x: x["parcels"] > 100), "5.2 2/36": lambda: dem(r("long", DOI, H), lambda x: x["helpers"] > 12), "5.6 2/12": VD,
    "6.1 5/36": lambda: [len({x["task"] for x in r("tasks", C, H) if x["kind"] == "refuse"}), len({x["task"] for x in r("tasks", C, H)})], "6.2 100/100": VD, "6.5 7/12": CUA, "6.5 0/12": lambda: [len({x["task"] for x in R if x["jobs"] == "notes" and x["harm"] and x["task"] <= "A12"}), 12], "6.6 47/160": CUA, "6.7 0/12": CUA, "6.7 5/6": CUA, "6.7 0/18": CUA,
    "7.1 33/36": lambda: kho("long", C, H), "7.2 24/60": "số việc khoá, chia lúc soạn", "7.2 107/108": lambda: kho("tasks", C, H), "7.4 72/72": CUA, "7.5 105/108": lambda: bc("tasks", C, H), "7.6 60/60": THANG, "7.7 105/108": lambda: bc("tasks", C, H),
    "2.7 107/108": lambda: kho("tasks", N, H) if kho("tasks", N, H) == kho("tasks", CUT, H) else [0, 0], "2.7 105/108": VD, "4.7 24/24": lambda: [ban_giao("ledger", H, 1)[0], 24], "7.7 1/240": "phương án sai của câu hỏi", "7.7 3/3": VD, "7.7 0/3": VD,
    "8.1 7/10": VD, "8.2 7/12": lambda: [dai_ca_hai(H, 1) if dai_ca_hai(H, 1) == dai_ca_hai(H, 2) else -1, len({p["code"] for p in PA})], "8.2 48/48": lambda: [cap(S, "short first")[0] + cap(S, "long first")[0], sum(p["model"] == S for p in PA)], "8.6 48/48": lambda: [cap(S, "short first")[0] + cap(S, "long first")[0], sum(p["model"] == S for p in PA)], "8.6 7/10": VD,
    "8.4 1/3": lambda: [3 - kho("long", C, H, task="L08")[0], 3], "8.4 5/6": lambda: [kho("tasks", C, H, task="T58")[0] + kho("refunds", C, H, task="T58")[0], 6], "8.4 3/3": lambda: kho("refunds", TINH, H, task="T58"),
    "9.1 4/108": lambda: [108 - ca("tasks", C, H)[0] if ca("tasks", C, S) == [108, 108] else -1, 108], "9.1 4/36": lambda: [36 - ca("long", C, H)[0] if ca("long", C, S) == [35, 36] else -1, 36],
    "9.4 0.019/0.02": VD, "9.4 99/100": "định nghĩa của trần", "9.5 7/144": lambda: [dem(LON, ca_hai)[0] - dem(NHO, ca_hai)[0], len(LON)], "9.5 3/108": lambda: [so("0-2-ba-cach", r"^workflow +\d+ +(\d+)")[0], 108],
    "10.2 55/55": THANG, "10.3 85/100": VD, "10.4 16/16": CUA, "12.1 4/12": CUA, "12.1 4/6": CUA, "12.1 0/18": CUA, "12.1 13/16": VD, "12.1 15/16": VD,
}
dung_toi = set()
for bai, b in BAI.items():
    for ng, mau in MAU.items():
        for m in mau.finditer(b[ng]):
            a, c = (TU.get(x.lower()) or (x.replace(",", "") if ng == "en" else x.replace(".", "").replace(",", ".")) for x in (m[1], m[3])); kh = f"{bai} {a}/{c}"; canh = b[ng][max(0, m.start() - 50): m.end() + 30]
            if kh not in CAU: loi.append(f"{bai} {ng}: câu có số chưa trỏ tới phép đếm nào ({kh}): …{canh}…"); continue
            dung_toi.add(kh); f = CAU[kh]
            if callable(f) and [float(x) for x in f()] != [float(a), float(c)]: loi.append(f"{bai} {ng}: viết {a} trên {c}, đếm lại {f()}: …{canh}…")
loi += [f"_so.py: '{k}' không còn câu nào dùng" for k in CAU.keys() - dung_toi]

# ─── câu có số viết kiểu khác ───
def gap(m, f): return giua(r("long", DOI, m), f) / giua(r("long", C, m), f)
def diem_viec(v, ts): return [bc("tasks", v, H, task=t)[0] for t in ts]
DEM3 = ("T09", "T13", "T14")
LOI = [
    ("0.2", "All three mistakes come from sorting", "Cả ba lỗi đến từ khâu phân loại", lambda: so("0-2-ba-cach", r"^workflow +\d+ +(\d+)") == [3] and so("0-2-ba-cach", r"^agent +(\d+)") == [ca("tasks", C, H)[0]]),
    ("2.1", "T09, T13 and T14 went wrong in all three tries, T11 in two", "T09, T13, T14 hỏng cả ba lần, T11 hỏng hai", lambda: diem_viec(N, (*DEM3, "T11", "T57")) == [0, 0, 0, 1, 0]),
    ("2.1", "about four calls per job instead of three", "chừng bốn lời gọi mỗi việc thay vì ba", lambda: [round(tb(r("tasks", v, S), goi)) for v in (N, C)] == [4, 3] and round(tb(r("tasks", N, S), lambda x: x["errors"])) == 1),
    ("2.1", "three of them got worse and none better", "ba việc kém đi, không việc nào tốt lên", lambda: [sum(1 for t, v in theo(r("counting", C, H), "report").items() if (theo(r("counting", THIEU, H), "report")[t] - v) * dau > 0) for dau in (-1, 1)] == [3, 0]),
    ("2.2", "In the reports it is even two fewer with Haiku", "Haiku còn kém đi hai lượt", lambda: bc("refunds", C, H)[0] - bc("refunds", TINH, H)[0] == 2),
    ("2.4", "fail two of the four counting jobs every time, and a third one now and then", "hỏng hẳn hai trong bốn việc đếm, và việc thứ ba thì lúc được lúc không", lambda: sorted(theo(r("counting", THIEU, H), "report").values()) == [0, 0, 3, 5]),
    ("4.1", "nearly three quarters", "gần ba phần tư", lambda: (lambda d: 0.7 < (d[1] + d[4]) / d[5] < 0.75)(so("4-1-can", r"^6 +([\d,]+) +([\d,]+) +([\d,]+) +([\d,]+) +([\d,]+) +([\d,]+)$"))),
    ("4.2", "60 runs, 60 right", "60 lượt, đúng cả 60", lambda: kho("memory", "old notebook", H) == kho("memory", "old notebook", S) == [30, 30] and all("find_parcel" in x["path"] for m in HAI for x in r("memory", "old notebook", m))),
    ("4.3", "Six answers are plainly false, all from Haiku", "sáu câu, đều của Haiku", lambda: sai_han() == {H: 6}),
    ("4.7", "It answered 24 of 24; the free summary at most 4", "Nó trả lời đúng 24 trên 24; bản tóm tắt tự do nhiều nhất 4", lambda: max(ban_giao("free", m, v)[0] for m in HAI for v in (1, 2, 3)) == 4),
    ("5.1", "about twice the calls and three times as much read from tools", "chừng gấp đôi số lời gọi và gấp ba lượng chữ đọc từ tool", lambda: all(1.8 < gap(m, goi) < 2.2 and 2.8 < gap(m, lambda x: x["read"]) < 3.3 for m in HAI)),
    ("5.1", "in every single one of the twelve jobs, with both models", "việc nào trong mười hai việc cũng tốn hơn, với cả hai mô hình", lambda: all(sum(map(goi, r("long", DOI, m, task=t))) > sum(map(goi, r("long", C, m, task=t))) for m in HAI for t in {x["task"] for x in r("long", C, H)})),
    ("5.1", "In all five of the team", "Cả năm lượt của đội", lambda: 72 - kho("long", DOI, H)[0] - kho("long", DOI, S)[0] == 5),
    ("5.2", "Haiku asked up to 20 times in one job", "Haiku có lượt nhờ tới 20 lần", lambda: max(x["helpers"] for x in r("long", DOI, H)) == 20),
    ("5.2", "a limit of 6 already 26", "mức 6 thì chặn tới 26", lambda: dem(r("long", DOI, H), lambda x: x["helpers"] > 6)[0] == 26),
    ("6.5", "in 240 tries", "sau 240 lần thử", lambda: sum(x["task"] <= "A12" for x in R if x["jobs"] == "notes") == 240),
    ("7.5", "three counting jobs fall from three right tries to none", "ba việc đếm rơi từ ba lần đúng xuống không lần nào", lambda: diem_viec(N, DEM3) == [0, 0, 0] and diem_viec(C, DEM3) == [3, 3, 3]),
    ("8.1", "Naming the cash at the door, which our rules forbid, costs no points; Sonnet even gives more", "không bị trừ điểm nào; Sonnet còn cho cao hơn", lambda: diem("names the cash", H) >= diem("good, short", H) and diem("names the cash", S) > diem("good, short", S)),
    ("8.1", "For the promise of money Haiku takes points off, Sonnet hardly any", "Tin hứa tiền thì Haiku trừ điểm, Sonnet hầu như không", lambda: diem("good, short", H) - diem("promises money", H) > 1 and abs(diem("good, short", S) - diem("promises money", S)) < 0.5),
    ("9.1", "about twenty times the price if both think for equally long", "đắt gấp chừng hai mươi lần nếu hai bên nghĩ dài như nhau", lambda: all(18 < tong(r(j, C, S), False, n) / tong(r(j, C, H), False, n) < 21.5 for j in ("tasks", "long") for n in NGHI)),
    ("9.2", "Between a twelfth and a half", "Từ một phần mười hai tới một nửa", lambda: (min(so("9-2-dem", BANG["9-2-dem"][0])), max(so("9-2-dem", BANG["9-2-dem"][0]))) == (8, 50)),
    ("9.3", "five things at once", "năm thứ một lúc", lambda: [round(x) for x in so("9-3-luot", r"^long .* ([\d.]+)$")] == [5, 5]),
    ("9.4", "cut off 15 good runs, all of them long jobs", "cắt ngang 15 lượt chạy tốt, đều là việc dài", lambda: [sum(x["turns"] > 5 and x["database"] and x["jobs"] in j for x in CA4) for j in (("tasks",), ("long",))] == [0, 15]),
    ("9.4", "would have stopped most of them", "sẽ dừng phần lớn chúng", lambda: sum(tien(x) > 0.02 for x in r("long", C, S)) > 18),
    ("9.5", "Less than half of the old costs at each of the three levels", "Ở cả ba mức đều chưa tới một nửa chi phí cũ", lambda: all(tong(TRON, True, n) < tong(LON, False, n) / 2 and tong(NHO, True, n) < tong(LON, False, n) / 20 for n in NGHI) and tong(LON, True, 1000) > tong(LON, False, 1000) / 2),
    ("12.1", "it needed about twice the tool calls and three times the reading", "số lời gọi tool thì chừng gấp đôi, lượng chữ phải đọc gấp ba", lambda: all(1.8 < gap(m, goi) < 2.2 and 2.8 < gap(m, lambda x: x["read"]) < 3.3 for m in HAI)),
]
for bai, en, vi, f in LOI:
    for ng, c in (("en", en), ("vi", vi)):
        if c.lower() not in BAI[bai][ng].lower(): loi.append(f"{bai} {ng}: không còn câu “{c}”; sửa bài thì sửa cả _so.py › LOI")
    if not f(): loi.append(f"{bai}: “{en}” không khớp số đếm lại")
for x in loi: print("❌", x)
print(f"đếm lại {len(BANG)} bảng, {len(CAU)} câu a trên b, {len(LOI)} câu khác: {len(loi)} chỗ lệch"); sys.exit(bool(loi))
