/** 10.5 — sqlite3: tham số, giao dịch, upsert. */
import { ham, modun } from './_py.mjs';

const G = `import sqlite3


class Store:
    def __init__(self, path):
        self.db = sqlite3.connect(path, autocommit=False)
        with self.db:
            self.db.execute("""CREATE TABLE IF NOT EXISTS orders (
                code TEXT PRIMARY KEY, city TEXT NOT NULL,
                amount INTEGER NOT NULL CHECK (amount > 0)) STRICT""")

    def save(self, orders):
        with self.db:
            return self.db.executemany("""
                INSERT INTO orders VALUES (:code, :city, :amount)
                ON CONFLICT (code) DO UPDATE
                SET city = excluded.city, amount = excluded.amount
                WHERE (city, amount) IS NOT (excluded.city, excluded.amount)""",
                                       orders).rowcount

    def totals(self, cities=None):
        sql, values = "SELECT city, sum(amount) FROM orders", list(cities or [])
        if cities is not None:
            sql += f" WHERE city IN ({', '.join('?' * len(values))})"
        return dict(self.db.execute(sql + " GROUP BY city ORDER BY city", values))

    def close(self):
        self.db.close()

    def __enter__(self):
        return self

    def __exit__(self, *error):
        self.close()
`;
const T = 'A = {"code": "SM-1", "city": "HN", "amount": 100}\nB = {"code": "SM-2", "city": "DN", "amount": 200}\n';
const D1 = ham({
  ten: ['A small store of orders', 'Một kho đơn hàng nhỏ'], kho: 'HARD', phut: 35,
  mo: ['The night job writes orders into a database, sometimes twice, sometimes with a broken one in the middle. Write the class that stands between Python and SQL.', 'Việc chạy đêm ghi đơn vào cơ sở dữ liệu, có khi chạy hai lần, có khi có một đơn hỏng nằm giữa. Hãy viết class đứng giữa Python và SQL.'],
  yeu: [['`Store(path)` opens or creates the SQLite file; it can be used with `with` and closes itself. After a restart everything is still there.', '`Store(path)` mở hoặc tạo tệp SQLite; dùng được với `with` và tự đóng. Khởi động lại thì mọi thứ vẫn còn.'], ['`save(orders)` takes a list of dicts `code`, `city`, `amount`. New codes are inserted, known ones updated. It returns how many rows were really new or changed.', '`save(orders)` nhận list các dict `code`, `city`, `amount`. Mã mới thì thêm, mã đã có thì cập nhật. Trả về số dòng thật sự mới hoặc thật sự đổi.'], ['An amount that is 0, negative, missing or a text is refused by the database (`sqlite3.IntegrityError`), and then **nothing** of this list is stored.', 'Số tiền bằng 0, âm, thiếu hoặc là chữ thì bị cơ sở dữ liệu từ chối (`sqlite3.IntegrityError`), và khi đó **không** dòng nào trong danh sách được lưu.'], ['`totals(cities=None)` returns a dict city → sum, sorted by city, for all or only for the given cities. An empty list gives an empty dict. City names may contain anything, also `\'`.', '`totals(cities=None)` trả về dict thành phố → tổng, sắp theo thành phố, cho tất cả hoặc chỉ các thành phố được nêu. List rỗng cho dict rỗng. Tên thành phố có thể chứa bất cứ gì, kể cả `\'`.']],
  dau: `import sqlite3


class Store:
    def __init__(self, path):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE orders (code, city, amount)")

    def save(self, orders):
        for o in orders:
            code, city, amount = o["code"], o["city"], o["amount"]
            self.db.execute(
                f"INSERT INTO orders VALUES ('{code}', '{city}', {amount})")

    def totals(self, cities=None):
        sql = "SELECT city, sum(amount) FROM orders GROUP BY city"
        return dict(self.db.execute(sql))
`,
  giai: G,
  ca: [['(first, second, third, s.totals())', null, { truoc: T + 's = Store("o.db")\nfirst, second = s.save([A, B]), s.save([A, B])\nthird = s.save([{**A, "amount": 150}, B])', mong: "(2, 0, 1, {'DN': 200, 'HN': 150})" }], ['again.totals()', ['after a restart', 'sau khi khởi động lại'], { truoc: T + 'with Store("o.db") as s:\n    s.save([A])\nagain = Store("o.db")', mong: "{'HN': 100}" }], ['(refused, s.totals())', ['one broken order: nothing of the list', 'một đơn hỏng: không lưu gì của danh sách'], { truoc: T + 'import sqlite3\ns = Store("o.db")\ns.save([B])\nrefused = 0\nfor bad in (0, -5, None, "abc"):\n    try:\n        s.save([A, {**B, "code": "X", "amount": bad}])\n    except sqlite3.IntegrityError:\n        refused += 1', mong: "(4, {'DN': 200})" }], ['(s.totals(["HN", "Hue\'); DROP TABLE orders; --"]), s.totals([]), s.totals(["nowhere"]))', ['chosen cities, an attack, an empty list', 'chọn thành phố, một đòn tấn công, list rỗng'], { truoc: T + 's = Store("o.db")\ns.save([A, B])', mong: "({'HN': 100}, {}, {})" }], ['(s.totals(), s.totals([name]))', ['a name with both kinds of quotation marks', 'tên có cả hai loại dấu nháy'], { truoc: T + 's = Store("o.db")\nname = "Cư M\'gar \\"new\\""\ns.save([{**A, "city": name}, B])', mong: `({'Cư M\\'gar "new"': 100, 'DN': 200}, {'Cư M\\'gar "new"': 100})` }], ['closed', ['closed at the end of with, also after an error', 'hết with thì đóng, kể cả khi có lỗi'], { truoc: T + 'import sqlite3\ntry:\n    with Store("o.db") as s:\n        raise KeyError("x")\nexcept KeyError:\n    pass\ntry:\n    s.db.execute("SELECT 1")\n    closed = False\nexcept sqlite3.ProgrammingError:\n    closed = True', mong: 'True' }]],
  an: 3,
  goiY: [['`with self.db:` around the `executemany`: an error in the middle takes everything back.', '`with self.db:` bọc quanh `executemany`: lỗi ở giữa thì mọi thứ được rút lại.'], ['`CREATE TABLE IF NOT EXISTS … CHECK (amount > 0)) STRICT`: let the database keep the rules.', '`CREATE TABLE IF NOT EXISTS … CHECK (amount > 0)) STRICT`: để cơ sở dữ liệu giữ luật.'], ['`ON CONFLICT (code) DO UPDATE … WHERE …` leaves unchanged rows alone; `rowcount` then counts only real changes.', '`ON CONFLICT (code) DO UPDATE … WHERE …` để yên dòng không đổi; khi đó `rowcount` chỉ đếm thay đổi thật.'], ['`", ".join("?" * len(values))` makes the question marks for `IN`.', '`", ".join("?" * len(values))` tạo các dấu hỏi cho `IN`.']],
  loi: [['An f-string with the values: the first O\'Brien stops the job, the first attacker empties the table.', 'f-string có giá trị: ông O\'Brien đầu tiên làm dừng chương trình, kẻ tấn công đầu tiên dọn sạch bảng.'], ['`INSERT OR REPLACE`: works, but reports every row as changed.', '`INSERT OR REPLACE`: chạy được, nhưng báo dòng nào cũng thay đổi.'], ['`if cities:` treats the empty list like None and returns everything.', '`if cities:` coi list rỗng như None và trả về tất cả.']],
  gt: ['The database checks, sorts, adds and takes back; Python only passes values along. That is why the class is so short, and why it also holds when two programs write at the same time.', 'Cơ sở dữ liệu lo việc kiểm, sắp, cộng và hoàn tác; Python chỉ chuyển giá trị. Vì vậy class này ngắn, và vì vậy nó vẫn đúng khi hai chương trình cùng ghi.'],
  kn: ['sqlite3', 'parameters', 'transaction', 'upsert'],
  sai: [['không giao dịch', G.replace('sqlite3.connect(path, autocommit=False)', 'sqlite3.connect(path, autocommit=True)')], ['REPLACE', G.replace(/                INSERT INTO orders VALUES[\s\S]*?excluded\.amount\)"""/, '                INSERT OR REPLACE INTO orders VALUES (:code, :city, :amount)"""')], ['if cities', G.replace('if cities is not None', 'if cities')], ['không STRICT', G.replace(' STRICT', '')], ['không commit', G.replace('        with self.db:\n            return self.db.executemany', '        if True:\n            return self.db.executemany')], ['ghép tên vào SQL', G.replace("{', '.join('?' * len(values))}", `{', '.join(repr(v) for v in values)}`).replace('ORDER BY city", values', 'ORDER BY city"')], ['không đóng', G.replace('    def __exit__(self, *error):\n        self.close()', '    def __exit__(self, *error):\n        pass')], ['bỏ qua trùng', G.replace(/DO UPDATE[\s\S]*?excluded\.amount\)"""/, 'DO NOTHING"""')]],
  dung: [['so trước rồi ghi', `import sqlite3\n\n\nclass Store:\n    def __init__(self, path):\n        self.db = sqlite3.connect(path)\n        self.db.execute("CREATE TABLE IF NOT EXISTS orders (code TEXT PRIMARY KEY, city TEXT, amount INT NOT NULL CHECK (typeof(amount) = 'integer' AND amount > 0))")\n        self.db.commit()\n\n    def save(self, orders):\n        changed = 0\n        try:\n            for o in orders:\n                row = (o["code"], o["city"], o["amount"])\n                old = self.db.execute("SELECT * FROM orders WHERE code = ?", row[:1]).fetchone()\n                if old != row:\n                    self.db.execute("DELETE FROM orders WHERE code = ?", row[:1])\n                    self.db.execute("INSERT INTO orders VALUES (?, ?, ?)", row)\n                    changed += 1\n        except BaseException:\n            self.db.rollback()\n            raise\n        self.db.commit()\n        return changed\n\n    def totals(self, cities=None):\n        rows = self.db.execute("SELECT city, sum(amount) FROM orders GROUP BY city ORDER BY 1").fetchall()\n        return {c: n for c, n in rows if cities is None or c in cities}\n\n    def __enter__(self):\n        return self\n\n    def __exit__(self, *e):\n        self.db.close()\n`]],
});
export default modun('py-10-5-sql', '10.5 Python and SQL', [D1]);
