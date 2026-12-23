/** Chương 10, phần sau — 10.5 SQL từ Python, 10.6 lab, 10.7 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';

const B5 = bai({
  so: '10.5', slug: 'py-10-5-sql', ten: ['SQL from Python: sqlite3, parameters and transactions', 'SQL từ Python: sqlite3, tham số và giao dịch'],
  h2: ['A database in one file, without installing anything', 'Một cơ sở dữ liệu nằm trong một tệp, không phải cài gì'],
  moTa: 'sqlite3 có sẵn: kết nối, dòng thành dict, đóng cho đúng; tham số ? và một lần chèn SQL thật; giao dịch được cả hoặc không gì cả; executemany và upsert để chạy lại an toàn; một câu cho tất cả thay vì mỗi dòng một câu; vào pandas; psycopg cho PostgreSQL khác những gì.',
  lead: ['As soon as a second run should know what the first one did, you need more than a CSV file. SQLite is part of Python: one file, real SQL, real transactions, fast up to many millions of rows. SQL itself is taught in the course PostgreSQL; here you learn the place where it touches Python.', 'Hễ lượt chạy thứ hai cần biết lượt đầu đã làm gì thì một tệp CSV không còn đủ. SQLite có sẵn trong Python: một tệp, SQL thật, giao dịch thật, nhanh tới nhiều triệu dòng. Bản thân SQL thì khoá PostgreSQL dạy; ở đây bạn học chỗ nó chạm vào Python.'],
  khoi: [
    h('1. Open, ask, close', '1. Mở, hỏi, đóng'),
    chay({ id: '10-5-dau', tep: { 'first.py': `
import sqlite3
from contextlib import closing

with closing(sqlite3.connect("orders.db", autocommit=False)) as db:
    db.row_factory = sqlite3.Row                  # ⟦rows with names|||dòng có tên cột⟧
    with db:                                      # ⟦one transaction|||một giao dịch⟧
        db.execute("""CREATE TABLE orders (
            code TEXT PRIMARY KEY, city TEXT NOT NULL,
            amount INTEGER NOT NULL CHECK (amount > 0)) STRICT""")
        db.execute("INSERT INTO orders VALUES (?, ?, ?)", ("SM-1", "HN", 135_000))
        db.execute("INSERT INTO orders VALUES (:code, :city, :amount)",
                   {"code": "SM-2", "city": "DN", "amount": 45_000})
    for row in db.execute("SELECT * FROM orders ORDER BY code"):
        print(row["code"], dict(row))
    count, total = db.execute("SELECT count(*), sum(amount) FROM orders").fetchone()
    print(count, total, db.execute("SELECT 1 WHERE 1 = 2").fetchone())
` }, lenh: 'python3 first.py' }),
    ul(['**Two `with`, two jobs.** `with db:` ends a transaction: `COMMIT` if all went well, `ROLLBACK` after an error. It does **not** close the file. `closing(…)` does that.', '**Hai chữ `with`, hai việc.** `with db:` kết thúc một giao dịch: ổn thì `COMMIT`, có lỗi thì `ROLLBACK`. Nó **không** đóng tệp. `closing(…)` mới đóng.'],
      ['`autocommit=False` (since 3.12) is the clear behaviour: nothing is saved without `COMMIT`. Old code without it opens transactions half automatically.', '`autocommit=False` (từ 3.12) cho hành vi rõ ràng: chưa `COMMIT` thì chưa lưu gì. Mã cũ không có nó thì tự mở giao dịch theo kiểu nửa vời.'],
      ['SQLite is generous and accepts the text `"abc"` in an INTEGER column. `STRICT` behind the table forbids it. Foreign keys are a chapter of their own, see below.', 'SQLite rất dễ dãi, nhận cả chữ `"abc"` vào cột INTEGER. Thêm `STRICT` sau bảng thì cấm được. Khoá ngoại thì có chuyện riêng, xem ngay dưới.'],
      ['The program makes the table, so it works only once. Delete `orders.db` before the second run, or write `CREATE TABLE IF NOT EXISTS`.', 'Chương trình này tạo bảng nên chỉ chạy được một lần. Xoá `orders.db` trước khi chạy lại, hoặc viết `CREATE TABLE IF NOT EXISTS`.']),
    chay({ id: '10-5-khoa-ngoai', tep: { 'keys.py': `
import sqlite3

TABLES = """CREATE TABLE customers (id TEXT PRIMARY KEY);
    CREATE TABLE orders (code TEXT, customer TEXT REFERENCES customers (id));"""


def try_it(db):
    print("checked:", db.execute("PRAGMA foreign_keys").fetchone()[0], end=", ")
    db.executescript(TABLES)
    try:
        db.execute("INSERT INTO orders VALUES ('SM-1', 'nobody')")
        print("an order of nobody was accepted")
    except sqlite3.IntegrityError as e:
        print(e)
    db.close()


late = sqlite3.connect(":memory:", autocommit=False)
late.execute("PRAGMA foreign_keys = ON")          # ⟦inside a transaction: ignored|||đang trong giao dịch: bị bỏ qua⟧
try_it(late)

right = sqlite3.connect(":memory:", autocommit=True)
right.execute("PRAGMA foreign_keys = ON")         # ⟦outside: works|||ở ngoài: có hiệu lực⟧
right.autocommit = False
try_it(right)
` }, lenh: 'python3 keys.py' }),
    p('Foreign keys are only checked after `PRAGMA foreign_keys = ON`, once per connection, and **outside** a transaction: open with `autocommit=True`, switch them on, then change to `False`. Inside a transaction SQLite silently ignores it. Ask with `PRAGMA foreign_keys` to be sure.', 'Khoá ngoại chỉ được kiểm sau `PRAGMA foreign_keys = ON`, mỗi kết nối bật một lần, và phải bật **ngoài** giao dịch: mở với `autocommit=True`, bật, rồi mới chuyển sang `False`. Bật bên trong giao dịch thì SQLite lặng lẽ bỏ qua. Hỏi lại bằng `PRAGMA foreign_keys` để chắc.'),
    h('2. Values never belong into the SQL text', '2. Giá trị không bao giờ được nằm trong câu SQL'),
    chay({ id: '10-5-chen', tep: { 'inject.py': `
import sqlite3

db = sqlite3.connect(":memory:")            # ⟦only in memory|||chỉ nằm trong bộ nhớ⟧
db.executescript("""CREATE TABLE users (name TEXT, secret TEXT);
    INSERT INTO users VALUES ('hoa', 'tea'), ('an', 'rice'), ('O''Brien', 'x');""")


def careless(name):
    return db.execute(f"SELECT name FROM users WHERE name = '{name}'").fetchall()


def right(name):
    return db.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchall()


attack = "nobody' OR 1=1 --"
print("careless:", careless(attack))
print("right   :", right(attack), right("O'Brien"))
try:
    careless("O'Brien")
except sqlite3.OperationalError as e:
    print("an honest customer:", e)

columns = {"name", "secret"}
wanted = "name"                                   # ⟦names of columns cannot be a ?|||tên cột thì không dùng ? được⟧
if wanted in columns:
    print(db.execute(f"SELECT count({wanted}) FROM users").fetchone())
db.close()
` }, lenh: 'python3 inject.py' }),
    p('With an f-string the value becomes part of the **program**. With `?` it travels separately and can never be more than a value. It is also the only way that works for Mr O\'Brien. For names of tables and columns there is no `?`: choose from a list of your own. ruff finds the careless form (rule S608).', 'Dùng f-string thì giá trị trở thành một phần của **chương trình**. Dùng `?` thì nó đi riêng và không bao giờ hơn được một giá trị. Đó cũng là cách duy nhất chạy được với ông O\'Brien. Tên bảng và tên cột thì không dùng `?` được: hãy chọn từ danh sách của mình. ruff tìm ra dạng cẩu thả này (luật S608).'),
    h('3. All or nothing', '3. Được cả hoặc không gì cả'),
    chay({ id: '10-5-giao-dich', tep: { 'transfer.py': `
import sqlite3

db = sqlite3.connect(":memory:", autocommit=False)
with db:
    db.execute("CREATE TABLE account (name TEXT, money INTEGER CHECK (money >= 0))")
    db.executemany("INSERT INTO account VALUES (?, ?)", [("Hoa", 100), ("An", 0)])


def move(sender, receiver, amount):
    with db:
        db.execute("UPDATE account SET money = money + ? WHERE name = ?",
                   (amount, receiver))
        db.execute("UPDATE account SET money = money - ? WHERE name = ?",
                   (amount, sender))


move("Hoa", "An", 30)
try:
    move("Hoa", "An", 500)
except sqlite3.IntegrityError as e:
    print(e)
print(dict(db.execute("SELECT * FROM account")))
db.close()
` }, lenh: 'python3 transfer.py' }),
    p('In the second transfer An had already received the 500 when the rule stopped the withdrawal. `with db:` took both back. That is worth more than any `try` in Python: it also holds when the power fails between the two lines.', 'Ở lần chuyển thứ hai, An đã nhận 500 rồi thì luật mới chặn bước trừ tiền. `with db:` rút lại cả hai. Điều đó đáng giá hơn mọi `try` trong Python: mất điện giữa hai dòng thì nó vẫn đúng.'),
    h('4. Run it twice, get it once', '4. Chạy hai lần, chỉ có một lần'),
    chay({ id: '10-5-upsert', tep: { 'load.py': `
import sqlite3

UPSERT = """
    INSERT INTO orders (code, city, amount) VALUES (:code, :city, :amount)
    ON CONFLICT (code) DO UPDATE SET city = excluded.city, amount = excluded.amount
    WHERE (city, amount) IS NOT (excluded.city, excluded.amount)"""

db = sqlite3.connect(":memory:", autocommit=False)
with db:
    db.execute("""CREATE TABLE orders (code TEXT PRIMARY KEY,
                  city TEXT, amount INTEGER)""")


def load(rows):
    with db:
        return db.executemany(UPSERT, rows).rowcount


morning = [{"code": "SM-1", "city": "HN", "amount": 100},
           {"code": "SM-2", "city": "DN", "amount": 200}]
print("changed:", load(morning), load(morning))
print("changed:", load([{**morning[0], "amount": 150}, morning[1]]))
print(db.execute("SELECT * FROM orders").fetchall())
db.close()
` }, lenh: 'python3 load.py' }),
    p('The key decides: a new code is inserted, a known one updated, an unchanged one left alone. The nightly job may now start as often as it likes. `executemany` sends one sentence with many values, in one transaction: 100,000 rows took a tenth of a second here; with a `COMMIT` after each row it would have been about a minute.', 'Khoá chính quyết định: mã mới thì thêm vào, mã đã có thì cập nhật, không đổi thì để yên. Việc chạy đêm giờ muốn khởi động bao nhiêu lần cũng được. `executemany` gửi một câu với nhiều bộ giá trị, trong một giao dịch: 100.000 dòng ở đây mất một phần mười giây; cứ mỗi dòng một lần `COMMIT` thì sẽ mất khoảng một phút.'),
    h('5. One question instead of a thousand', '5. Một câu hỏi thay vì một nghìn'),
    chay({ id: '10-5-mot-cau', tep: { 'ask.py': `
import sqlite3

import pandas as pd

db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE orders (code TEXT, city TEXT, amount INTEGER);
    INSERT INTO orders VALUES ('SM-1', 'HN', 100), ('SM-2', 'DN', 200),
                              ('SM-3', 'HN', 400);""")

codes = ["SM-1", "SM-3", "SM-9"]
marks = ", ".join("?" * len(codes))               # ⟦?, ?, ?|||?, ?, ?⟧
sql = f"SELECT code, amount FROM orders WHERE code IN ({marks})"
print(dict(db.execute(sql, codes)))

table = pd.read_sql("""SELECT city, sum(amount) AS total FROM orders
    WHERE amount >= ? GROUP BY city ORDER BY city""", db, params=[100])
print(table.to_dict("records"))
db.close()
` }, lenh: 'python3 ask.py' }),
    p('A `SELECT` inside a `for` over codes is the slow place number three from Lesson 9.6. Ask for all of them at once, and let the database add up: it sends you 63 rows and not three million. The f-string is allowed here, because it only contains question marks that you have made yourself. pandas takes over from there.', '`SELECT` nằm trong vòng `for` theo từng mã chính là chỗ chậm số ba ở Bài 9.6. Hãy hỏi tất cả một lần, và để cơ sở dữ liệu cộng giúp: nó gửi về 63 dòng chứ không phải ba triệu. Ở đây được phép dùng f-string, vì trong đó chỉ có những dấu hỏi do chính bạn tạo ra. Phần còn lại giao cho pandas.'),
    h('6. PostgreSQL from Python', '6. PostgreSQL từ Python'),
    chay({ id: '10-5-pg', pg: true, tep: { 'pg.py': `
import os
from datetime import date

import psycopg
from psycopg.rows import dict_row

url = os.environ.get("PY_KHOA_PG_URL")
if not url:
    raise SystemExit("set PY_KHOA_PG_URL to a database for practising")
with psycopg.connect(url, row_factory=dict_row) as db:
    # ⟦TEMP: gone when the connection ends|||TEMP: hết kết nối là mất⟧
    db.execute("""CREATE TEMP TABLE orders (code text PRIMARY KEY, day date,
                  amount bigint CHECK (amount > 0))""")
    with db.cursor() as cursor:
        cursor.executemany("INSERT INTO orders VALUES (%s, %s, %s)", [
            ("SM-1", date(2026, 12, 1), 135_000),
            ("SM-2", date(2026, 12, 2), 45_000)])
    print(db.execute("SELECT * FROM orders WHERE amount > %s", [50_000]).fetchall())
    print(db.execute("SELECT count(*) AS n FROM orders WHERE code = ANY(%s)",
                     [["SM-1", "SM-2", "SM-9"]]).fetchone())
    try:
        with db.transaction():
            db.execute("INSERT INTO orders VALUES (%s, %s, %s)", ("SM-3", None, 7))
            db.execute("INSERT INTO orders VALUES (%s, %s, %s)", ("SM-1", None, 7))
    except psycopg.errors.UniqueViolation as e:
        print(e.diag.message_primary)
    print(db.execute("SELECT count(*) AS n FROM orders").fetchone())
` }, lenh: 'python3 pg.py' }),
    p('`uv add "psycopg[binary]"` (version 3; run here against PostgreSQL 14). The address looks like `postgresql://user:password@localhost:5432/practice` and comes from the environment, never from the code (Lesson 5.4). The example asks for a name of its own, `PY_KHOA_PG_URL`, and uses a temporary table: so it cannot touch a real database by accident, not even if `psycopg.connect()` without an address would find one on your computer.', '`uv add "psycopg[binary]"` (bản 3; ở đây chạy với PostgreSQL 14). Địa chỉ có dạng `postgresql://user:password@localhost:5432/practice` và lấy từ biến môi trường, không bao giờ nằm trong mã (Bài 5.4). Ví dụ này đòi một biến riêng, `PY_KHOA_PG_URL`, và dùng bảng tạm: nhờ vậy nó không thể lỡ tay đụng vào cơ sở dữ liệu thật, kể cả khi `psycopg.connect()` không ghi địa chỉ lại tự tìm thấy một cái trên máy bạn.'),
    bang([['', ''], '`sqlite3`', '`psycopg`'], [['placeholder', 'chỗ giữ giá trị'], '`?`', ['`%s` (always, also for numbers)', '`%s` (luôn luôn, kể cả với số)']], [['many values', 'nhiều giá trị'], '`IN (?, ?, ?)`', ['`= ANY(%s)` with a list', '`= ANY(%s)` với một list']], [['`with connect(…)`', '`with connect(…)`'], ['does not close', 'không đóng'], ['commits **and** closes', 'commit **và** đóng']], [['dates', 'ngày'], ['store as text `2026-12-23`', 'lưu dạng chữ `2026-12-23`'], ['real `date` objects', 'đối tượng `date` thật']], [['good for', 'hợp với'], ['one program on one computer', 'một chương trình trên một máy'], ['several programs and people', 'nhiều chương trình, nhiều người']]),
    js(['`better-sqlite3`', '`sqlite3`', ['Part of Python. Node has `node:sqlite` by now.', 'Có sẵn trong Python. Node giờ cũng có `node:sqlite`.']], ['`pg`: `$1, $2`', '`psycopg`: `%s, %s`', ''], ['Prisma, Drizzle', 'SQLAlchemy, SQLModel', ['Useful for web applications; for scripts plain SQL is clearer.', 'Có ích cho ứng dụng web; với script thì SQL thường rõ ràng hơn.']]),
    bay(['a comma decides', 'một dấu phẩy quyết định'], '`db.execute("… WHERE code = ?", ("SM-1"))` ends with “Incorrect number of bindings supplied. The current statement uses 1, and there are 4 supplied.” `("SM-1")` is only a text in brackets, and a text has four letters. A tuple with one element needs its comma: `("SM-1",)`. A list `["SM-1"]` avoids the trap.', '`db.execute("… WHERE code = ?", ("SM-1"))` dừng với câu “Incorrect number of bindings supplied. The current statement uses 1, and there are 4 supplied.” `("SM-1")` chỉ là một chuỗi nằm trong ngoặc, mà chuỗi đó có bốn chữ. Tuple một phần tử phải có dấu phẩy: `("SM-1",)`. Dùng list `["SM-1"]` thì tránh được bẫy.'),
    kexau('Injection has been in the list of the most frequent holes for twenty years, and today it often comes back through an AI that writes SQL from a question: “show all orders; and by the way delete the table”. A database user who may do everything makes every small hole a big one.\nDefence: values only as parameters, without exception; for reports and for AI a user of his own who may only `SELECT` certain tables (for SQLite: `sqlite3.connect("file:orders.db?mode=ro", uri=True)`); a limit for rows and time; and the file `.db` does not belong into a public folder.', 'Chèn SQL đã nằm trong danh sách lỗ hổng hay gặp nhất suốt hai mươi năm, và ngày nay nó hay quay lại qua một AI viết SQL từ câu hỏi: “cho xem mọi đơn; nhân tiện xoá luôn bảng”. Tài khoản cơ sở dữ liệu làm được mọi thứ thì lỗ nhỏ nào cũng thành lỗ lớn.\nCách phòng: giá trị chỉ đi qua tham số, không ngoại lệ; báo cáo và AI thì dùng một tài khoản riêng chỉ được `SELECT` vài bảng (với SQLite: `sqlite3.connect("file:orders.db?mode=ro", uri=True)`); giới hạn số dòng và thời gian; và tệp `.db` không được nằm trong thư mục công khai.'),
  ],
  lab: { phut: 40, viec: [
    ['Write a class `Seen(path)` that remembers finished files, for the night jobs of Chapter 12: `seen.add(name, digest)`, `seen.has(name, digest)`, `seen.close()`. A file counts as finished only if name **and** digest (a fingerprint of the content) are the same.', 'Viết class `Seen(path)` nhớ các tệp đã làm xong, dùng cho việc chạy đêm ở Chương 12: `seen.add(name, digest)`, `seen.has(name, digest)`, `seen.close()`. Tệp chỉ được coi là đã xong nếu cả tên **và** digest (dấu vân tay của nội dung) đều giống.'],
    ['Adding the same name with a new digest replaces the old one. The class can be used with `with`, and what was added is still there after a restart. A question must not lock the file for others: with `autocommit=False` a `SELECT` also opens a transaction, so put it into `with self.db:` as well.', 'Thêm cùng tên với digest mới thì thay cái cũ. Class dùng được với `with`, và những gì đã thêm vẫn còn sau khi khởi động lại. Câu hỏi không được khoá tệp với chương trình khác: có `autocommit=False` thì `SELECT` cũng mở giao dịch, nên hãy đặt cả nó trong `with self.db:`.'],
  ], dat: ['you get the output below. Hint: `__enter__` and `__exit__` from Lesson 5.2.', 'ra đúng kết quả bên dưới. Gợi ý: `__enter__` và `__exit__` ở Bài 5.2.'],
  giai: [chay({ id: '10-5-lab', tep: { 'seen.py': `
import sqlite3
from pathlib import Path
from typing import Self


class Seen:
    def __init__(self, path: str | Path) -> None:
        self.db = sqlite3.connect(path, autocommit=False)
        with self.db:
            self.db.execute("""CREATE TABLE IF NOT EXISTS seen (
                name TEXT PRIMARY KEY, digest TEXT NOT NULL,
                at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT""")

    def add(self, name: str, digest: str) -> None:
        with self.db:
            self.db.execute("""INSERT INTO seen (name, digest) VALUES (?, ?)
                ON CONFLICT (name) DO UPDATE
                SET digest = excluded.digest, at = CURRENT_TIMESTAMP""",
                            (name, digest))

    def has(self, name: str, digest: str) -> bool:
        with self.db:                 # ⟦a question opens a transaction, too|||câu hỏi cũng mở giao dịch⟧
            found = self.db.execute(
                "SELECT 1 FROM seen WHERE name = ? AND digest = ?", (name, digest))
            return found.fetchone() is not None

    def close(self) -> None:
        self.db.close()

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *error: object) -> None:
        self.close()


#---
with Seen("state.db") as seen:
    seen.add("hn.csv", "aaa")
    print(seen.has("hn.csv", "aaa"), seen.has("hn.csv", "bbb"),
          seen.has("x", "aaa"))
with Seen("state.db") as seen:                    # ⟦after a restart|||sau khi khởi động lại⟧
    print(seen.has("hn.csv", "aaa"))
    seen.add("hn.csv", "bbb")
    seen.add("o'neil.csv", "ccc")
    print(seen.has("hn.csv", "aaa"), seen.has("hn.csv", "bbb"),
          seen.has("o'neil.csv", "ccc"))
    with Seen("state.db") as other:     # ⟦a second program may write|||chương trình thứ hai vẫn ghi được⟧
        other.add("dn.csv", "ddd")
    print(seen.has("dn.csv", "ddd"))
` }, lenh: 'python3 seen.py' })] },
  tu: [['parameter', 'A value that travels beside the SQL text.', 'Giá trị đi bên cạnh câu SQL, không nằm trong nó.', 'tham số'], ['transaction', 'Several changes that count together or not at all.', 'Nhiều thay đổi, tính cùng nhau hoặc không tính cái nào.', 'giao dịch'], ['upsert', 'Insert, or update if the key exists.', 'Thêm mới, hoặc cập nhật nếu đã có khoá.'], ['row factory', 'Decides what a row looks like in Python.', 'Quyết định một dòng trông ra sao trong Python.'], ['SQL injection', 'A value that is executed as SQL.', 'Một giá trị được chạy như câu SQL.', 'chèn SQL']],
  chot: [['`?` or `%s` for every value, never an f-string.', 'Giá trị nào cũng `?` hoặc `%s`, không bao giờ f-string.'], ['`with db:` for the transaction, `closing` for the file.', '`with db:` cho giao dịch, `closing` cho tệp.'], ['Key plus upsert: the job may run twice.', 'Khoá chính cộng upsert: chạy hai lần cũng không sao.'], ['One question for all instead of one per row.', 'Một câu hỏi cho tất cả thay vì mỗi dòng một câu.']],
  nguon: [['sqlite3', ['With a chapter about transactions.', 'Có một mục về giao dịch.'], 'https://docs.python.org/3/library/sqlite3.html'], ['psycopg 3', ['Passing parameters, transactions.', 'Truyền tham số, giao dịch.'], 'https://www.psycopg.org/psycopg3/docs/basic/index.html'], ['SQLite: when to use', ['An honest answer of its makers.', 'Câu trả lời thành thật từ chính nhóm làm ra nó.'], 'https://www.sqlite.org/whentouse.html']],
  lien: [[['Transactions: what they promise', 'Giao dịch: nó hứa điều gì'], ['ACID with experiments, in the course PostgreSQL.', 'ACID kèm thí nghiệm, ở khoá PostgreSQL.'], '/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich'], [['GROUP BY, the other half of this lesson', 'GROUP BY, nửa còn lại của bài này'], ['Aggregation in SQL from the beginning.', 'Tổng hợp trong SQL, từ đầu.'], '/courses/postgresql/learn?lessonSlug=postgresql-6-2-group-by']],
});

export default [B5];
