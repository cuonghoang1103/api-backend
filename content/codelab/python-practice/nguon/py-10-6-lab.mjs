/** 10.6 — lab nhỏ: cầu nối từ tổng thô tới doanh thu. */
import { ham, modun } from './_py.mjs';

const G = `import sqlite3

JUDGED = """
    WITH dated AS (
        SELECT *, strftime('%Y-%m', at, '+7 hours') AS month FROM raw),
    judged AS (
        SELECT *, CASE
            WHEN amount IS NULL THEN 'no amount'
            WHEN month IS NULL THEN 'no date'
            WHEN row_number() OVER (
                PARTITION BY code, amount IS NULL OR month IS NULL
                ORDER BY line) > 1 THEN 'duplicate'
            WHEN month <> :month THEN 'other month'
            WHEN state = 'cancelled' THEN 'cancelled'
            ELSE 'counts' END AS verdict
        FROM dated)"""


def open_db(rows):
    db = sqlite3.connect(":memory:")
    db.execute("""CREATE TABLE raw (line INTEGER PRIMARY KEY, code TEXT, at TEXT,
                  customer TEXT, amount INTEGER, state TEXT) STRICT""")
    clean = [(line, code.strip().upper(), at, customer or None, amount, state)
             for line, (code, at, customer, amount, state) in enumerate(rows, 1)]
    db.executemany("INSERT INTO raw VALUES (?, ?, ?, ?, ?, ?)", clean)
    return db


def bridge(db, month):
    rows = db.execute(JUDGED + """
        SELECT verdict, count(*), coalesce(sum(amount), 0)
        FROM judged GROUP BY verdict""", {"month": month})
    return {verdict: (count, amount) for verdict, count, amount in rows}


def numbers(db, month):
    revenue, customers, late, count = db.execute(JUDGED + """
        SELECT coalesce(sum(amount), 0), count(DISTINCT customer),
               coalesce(sum(state = 'late'), 0), count(*)
        FROM judged WHERE verdict = 'counts'""", {"month": month}).fetchone()
    return {"revenue": revenue, "customers": customers,
            "late": round(100 * late / count, 1) if count else None}
`;
const DL = `ROWS = [
    ("SM-1", "2026-11-30T17:30:00Z", "K01", 100, "delivered"),
    ("SM-2", "2026-12-05T03:00:00Z", "K02", 250, "delivered"),
    ("sm-2 ", "2026-12-05T03:00:00Z", "K02", 250, "delivered"),
    ("SM-3", "2026-12-10T08:00:00Z", "K01", 80, "cancelled"),
    ("SM-4", "2026-12-31T16:59:59Z", "K03", 120, "late"),
    ("SM-5", "2026-12-31T17:00:00Z", "K03", 500, "delivered"),
    ("SM-6", "2026-12-12T01:00:00Z", "", 40, "late"),
    ("SM-7", "2026-12-15T09:00:00Z", "K04", None, "delivered"),
    ("SM-7", "2026-12-15T09:00:00Z", "K04", 30, "delivered"),
]
`;
const T = 'from data import ROWS\n';
const D1 = ham({
  ten: ['Lab: three numbers and a bridge', 'Lab: ba con số và một cây cầu'], kho: 'HARD', phut: 45, dang: 'lab',
  mo: ['The boss adds up all rows, your program counts only what was agreed. The bridge shows him for each reason how much lies between the two numbers. Every row belongs to exactly one line of the bridge.', 'Sếp cộng mọi dòng, còn chương trình của bạn chỉ tính những gì đã thoả thuận. Cầu nối cho sếp thấy mỗi lý do chiếm bao nhiêu giữa hai con số. Dòng nào cũng thuộc về đúng một dòng của cầu nối.'],
  yeu: [
    ['`open_db(rows)` puts the rows `(code, at, customer, amount, state)` into a SQLite database in memory and returns the connection. Codes are compared without regard to spaces and capital letters.', '`open_db(rows)` đưa các dòng `(code, at, customer, amount, state)` vào một cơ sở dữ liệu SQLite trong bộ nhớ và trả về kết nối. So mã thì không phân biệt dấu cách và hoa thường.'],
    ['Each row gets the first reason that applies: `no amount` (`None`), `no date` (`at` cannot be read, for example `31/12/2026`), `duplicate` (a row with this code whose amount **and** date can be read was there before), `other month` (on a Vietnamese clock, +7 hours), `cancelled`, otherwise `counts`.', 'Mỗi dòng nhận lý do đầu tiên đúng: `no amount` (`None`), `no date` (không đọc được `at`, ví dụ `31/12/2026`), `duplicate` (trước đó đã có một dòng với mã này mà cả số tiền **lẫn** ngày đều đọc được), `other month` (theo đồng hồ Việt Nam, +7 giờ), `cancelled`, còn lại là `counts`.'],
    ['`bridge(db, month)` returns a dict reason → `(number of rows, sum of the amounts)`, only for reasons that occur. `month` looks like `2026-12`.', '`bridge(db, month)` trả về dict lý do → `(số dòng, tổng tiền)`, chỉ gồm các lý do có xảy ra. `month` có dạng `2026-12`.'],
    ['`numbers(db, month)` returns `{"revenue": …, "customers": …, "late": …}` for the rows that count: sum, number of different known customers, share of `late` in percent (one decimal; `None` if no row counts).', '`numbers(db, month)` trả về `{"revenue": …, "customers": …, "late": …}` cho các dòng được tính: tổng, số khách khác nhau đã biết, tỉ lệ `late` theo phần trăm (một chữ số lẻ; `None` nếu không có dòng nào được tính).'],
  ],
  dau: `import sqlite3


def open_db(rows):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE raw (code, at, customer, amount, state)")
    db.executemany("INSERT INTO raw VALUES (?, ?, ?, ?, ?)", rows)
    return db


def bridge(db, month):
    return {}


def numbers(db, month):
    total = db.execute("SELECT sum(amount) FROM raw").fetchone()[0]
    return {"revenue": total, "customers": 0, "late": 0}
`,
  viDu: [{ input: 'numbers(open_db(ROWS), "2026-12")', output: "{'revenue': 540, 'customers': 4, 'late': 40.0}", explanation: { en: 'Five rows count: SM-1, SM-2, SM-4, SM-6 and the second SM-7.', vi: 'Có năm dòng được tính: SM-1, SM-2, SM-4, SM-6 và dòng SM-7 thứ hai.' } }],
  giai: G, tepDe: { 'data.py': DL },
  ca: [['numbers(open_db(ROWS), "2026-12")', ['the three numbers', 'ba con số'], { truoc: T, mong: "{'revenue': 540, 'customers': 4, 'late': 40.0}" }], ['dict(sorted(bridge(open_db(ROWS), "2026-12").items()))', ['the bridge', 'cầu nối'], { truoc: T, mong: "{'cancelled': (1, 80), 'counts': (5, 540), 'duplicate': (1, 250), 'no amount': (1, 0), 'other month': (1, 500)}" }], ['(sum(n for n, _ in b.values()), sum(a for _, a in b.values()))', ['every row once, and the number of the boss', 'mỗi dòng một lần, và đúng con số của sếp'], { truoc: T + 'b = bridge(open_db(ROWS), "2026-12")', mong: '(9, 1370)' }], ['numbers(open_db(ROWS), "2027-01")', ['the first order of January', 'đơn đầu tiên của tháng Một'], { truoc: T, mong: "{'revenue': 500, 'customers': 1, 'late': 0.0}" }], ['(lambda db: (dict(sorted(bridge(db, "2026-12").items())), numbers(db, "2026-12")["revenue"]))(open_db(BAD))', ['a date that cannot be read counts for no month', 'ngày không đọc được thì không tính cho tháng nào'], { truoc: 'BAD = [("A", "31/12/2026", "K", 900, "delivered"), ("A", "2026-12-02T00:00:00Z", "K", 5, "delivered"), ("B", "unclear", "K", None, "late")]', mong: "({'counts': (1, 5), 'no amount': (1, 0), 'no date': (1, 900)}, 5)" }], ['(numbers(open_db([]), "2026-12"), bridge(open_db([]), "2026-12"))', ['no rows at all', 'không có dòng nào'], { mong: "({'revenue': 0, 'customers': 0, 'late': None}, {})" }], ['bridge(open_db([("A", "2026-12-01T00:00:00Z", "K", 5, "cancelled"), ("a", "2026-12-01T00:00:00Z", "K", 5, "delivered"), ("B", "2025-12-01T00:00:00Z", "K", 1, "cancelled")]), "2026-12")', ['the first reason counts, also between the rules', 'lấy lý do đầu tiên, cả khi nhiều luật cùng đúng'], { mong: "{'cancelled': (1, 5), 'duplicate': (1, 5), 'other month': (1, 1)}" }]],
  an: 4,
  goiY: [['One `CASE` that gives each row its verdict, used by both functions.', 'Một `CASE` đưa ra phán quyết cho từng dòng, cả hai hàm cùng dùng.'], ['`strftime(\'%Y-%m\', at, \'+7 hours\')`', '`strftime(\'%Y-%m\', at, \'+7 hours\')`'], ['`row_number() OVER (PARTITION BY code, amount IS NULL ORDER BY line)` numbers readable rows separately.', '`row_number() OVER (PARTITION BY code, amount IS NULL ORDER BY line)` đánh số riêng các dòng đọc được.'], ['Doing it in Python with a loop and a set is allowed as well.', 'Làm bằng Python với vòng lặp và một set cũng được.']],
  loi: [['No rule for dates that cannot be read: `NULL <> \'2026-12\'` is neither true nor false, and the `CASE` goes on to `ELSE`: it counts.', 'Quên luật cho ngày không đọc được: `NULL <> \'2026-12\'` không đúng cũng không sai, nên `CASE` đi tiếp tới `ELSE`: được tính.'], ['`substr(at, 1, 7)`: 30 November 17:30 UTC is already December in Hanoi.', '`substr(at, 1, 7)`: 17:30 UTC ngày 30/11 ở Hà Nội đã là tháng 12.'], ['The unreadable first SM-7 makes the good one a duplicate.', 'Dòng SM-7 đầu không đọc được làm dòng tốt thành trùng.'], ['Two separate `WHERE` conditions for the two functions: next month one of them is changed and the other is not.', 'Hai điều kiện `WHERE` riêng cho hai hàm: tháng sau sửa cái này mà quên cái kia.']],
  gt: ['The rule stands in one place, and both answers come from it, so they cannot contradict each other. The sum of the bridge is always the number of the boss; that is the proof he can check with a calculator.', 'Luật nằm ở một chỗ, và cả hai câu trả lời đều từ đó mà ra, nên không thể mâu thuẫn. Tổng của cầu nối luôn là con số của sếp; đó là bằng chứng sếp tự kiểm được bằng máy tính bỏ túi.'],
  kn: ['CASE', 'window function', 'time zone', 'reconciliation'],
  sai: [['ngày UTC', G.replace("strftime('%Y-%m', at, '+7 hours')", "strftime('%Y-%m', at)")], ['ngày hỏng vẫn tính', G.replace("            WHEN month IS NULL THEN 'no date'\n", '')], ['ngày hỏng làm trùng', G.replace(' OR month IS NULL', '')], ['dòng thiếu tiền làm trùng', G.replace('PARTITION BY code, amount IS NULL OR month IS NULL', 'PARTITION BY code')], ['không làm sạch mã', G.replace('code.strip().upper()', 'code')], ['khách rỗng được đếm', G.replace('customer or None', 'customer')], ['huỷ trước trùng', G.replace("            WHEN amount IS NULL THEN 'no amount'\n", "            WHEN amount IS NULL THEN 'no amount'\n            WHEN state = 'cancelled' THEN 'cancelled'\n")], ['bỏ dòng thiếu tiền khỏi cầu', G.replace('FROM judged GROUP BY', "FROM judged WHERE amount IS NOT NULL GROUP BY")], ['chia cho không', G.replace(' if count else None', '')], ['None thay vì 0', G.replace('SELECT coalesce(sum(amount), 0), count', 'SELECT sum(amount), count')]],
  dung: [['Python thuần', `import sqlite3\nfrom datetime import datetime, timedelta\n\n\ndef open_db(rows):\n    db = sqlite3.connect(":memory:")\n    db.execute("CREATE TABLE raw (code, at, customer, amount, state)")\n    db.executemany("INSERT INTO raw VALUES (?, ?, ?, ?, ?)", rows)\n    return db\n\n\ndef judge(db, month):\n    seen = set()\n    for code, at, customer, amount, state in db.execute("SELECT * FROM raw ORDER BY rowid"):\n        code = code.strip().casefold()\n        try:\n            local = datetime.fromisoformat(at) + timedelta(hours=7)\n        except ValueError:\n            local = None\n        if amount is None:\n            verdict = "no amount"\n        elif local is None:\n            verdict = "no date"\n        elif code in seen:\n            verdict = "duplicate"\n        elif f"{local:%Y-%m}" != month:\n            verdict = "other month"\n        else:\n            verdict = "cancelled" if state == "cancelled" else "counts"\n        if amount is not None and local:\n            seen.add(code)\n        yield verdict, customer, amount or 0, state\n\n\ndef bridge(db, month):\n    out = {}\n    for verdict, _, amount, _ in judge(db, month):\n        n, total = out.get(verdict, (0, 0))\n        out[verdict] = (n + 1, total + amount)\n    return out\n\n\ndef numbers(db, month):\n    rows = [r for r in judge(db, month) if r[0] == "counts"]\n    late = [r[3] == "late" for r in rows]\n    return {"revenue": sum(r[2] for r in rows), "customers": len({r[1] for r in rows if r[1]}), "late": round(sum(late) / len(late) * 100, 1) if late else None}\n`]],
});
export default modun('py-10-6-lab', '10.6 Lab: numbers with a bridge', [D1]);
