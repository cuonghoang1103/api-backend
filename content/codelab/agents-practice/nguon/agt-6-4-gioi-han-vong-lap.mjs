import { ham, modun } from './_agents.mjs';

const KHO = `import sqlite3


def new():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE used (pot TEXT PRIMARY KEY, amount INT)")
    db.execute("INSERT INTO used VALUES ('refunds', 0)")
    db.commit()
    return db
`;
export default modun('agt-6-4-gioi-han-vong-lap', '6.4 Limits for the whole night', [
  ham({
    ten: ['One step, not two', 'Một bước, không phải hai'], kho: 'HARD', phut: 25, kn: ['UPDATE … WHERE', 'rowcount', 'race'],
    mo: ['All runs of the night share one pot for refunds: the table `used(pot, amount)`. Write `take(db, pot, wish, limit)`, which takes `wish` out of the pot, or refuses.', 'Mọi lượt chạy trong đêm dùng chung một hũ tiền hoàn: bảng `used(pot, amount)`. Viết `take(db, pot, wish, limit)` để lấy `wish` ra khỏi hũ, hoặc từ chối.'],
    yeu: [['`True` and `amount` grows by `wish`, if it is at most `limit` afterwards; otherwise `False` and nothing changes.', 'Trả `True` và `amount` tăng thêm `wish`, nếu sau đó không vượt `limit`; không thì trả `False` và không đổi gì.'], ['Look and write in **one** SQL statement. (The checker lets somebody else take money between two statements of yours.)', 'Xem và ghi trong **một** câu lệnh SQL. (Máy chấm cho người khác rút tiền vào giữa hai câu lệnh của bạn.)'], ['A wish of 0 or less: `ValueError`. An unknown pot: `False`.', 'Lấy 0 hoặc số âm: ném `ValueError`. Hũ không tồn tại: `False`.'], ['Call `db.commit()` at the end.', 'Cuối cùng gọi `db.commit()`.']],
    dau: `def take(db, pot, wish, limit):
    pass
`,
    giai: `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError("take something, please")
    done = db.execute(
        "UPDATE used SET amount = amount + ? WHERE pot = ? AND amount + ? <= ?",
        [wish, pot, wish, limit],
    )
    db.commit()
    return done.rowcount == 1
`,
    ca: [
      ['[take(db, "refunds", 90, 200) for _ in range(3)], left(db)', ['until the pot is empty', 'lấy tới khi hết'], { truoc: 'from pots import new\n\ndb = new()\nleft = lambda db: db.execute("SELECT amount FROM used").fetchone()[0]', mong: '([True, True, False], 180)' }],
      ['take(db, "refunds", 200, 200), take(db, "refunds", 1, 200)', ['exactly the limit', 'đúng bằng trần'], { truoc: 'from pots import new\n\ndb = new()', mong: '(True, False)' }],
      ['take(db, "refunds", 90, 200), db.in_transaction', ['is it committed?', 'đã chốt chưa?'], { truoc: 'from pots import new\n\ndb = new()', mong: '(True, False)' }],
      ['take(new(), "refunds", 0, 200)', ['a wish of 0', 'lấy 0 đồng'], { truoc: 'from pots import new', nem: 'ValueError' }],
      ['take(new(), "refunds", -50, 200)', ['a negative wish would fill the pot', 'số âm sẽ làm đầy hũ lại'], { truoc: 'from pots import new', nem: 'ValueError' }],
      ['take(db, "messages", 1, 5)', ['an unknown pot', 'hũ không tồn tại'], { truoc: 'from pots import new\n\ndb = new()', mong: 'False' }],
      ['take(b, "refunds", 60, 200), left(db), b.taken', ['nobody could take 100 between two statements of yours', 'không ai rút được 100 vào giữa hai câu lệnh của bạn'], { truoc: `from pots import new

db = new()
db.execute("UPDATE used SET amount = 100")
db.commit()
left = lambda db: db.execute("SELECT amount FROM used").fetchone()[0]


class Busy:
    """Before every statement but the first one, somebody else is faster."""

    def __init__(self, db):
        self.db, self.n, self.last, self.taken = db, 0, None, 0

    def execute(self, sql, *words):
        self.n += "changes()" not in sql
        if self.n > 1 and "changes()" not in sql:
            other = self.db.execute("UPDATE used SET amount = amount + 100 WHERE amount + 100 <= 200")
            self.taken += other.rowcount
        self.last = self.db.execute(sql, *words)
        return self.last

    def cursor(self):
        return self

    def __enter__(self):
        return self

    def __exit__(self, *problem):
        self.db.commit()

    def __getattr__(self, name):  # rowcount, fetchone, commit, total_changes ...
        inside = self.last if hasattr(self.last, name) else self.db
        return getattr(inside, name)


b = Busy(db)`, mong: '(True, 160, 0)' }],
    ], an: 2, tepDe: { 'pots.py': KHO },
    goiY: [['An `UPDATE` may have a condition in `WHERE`. If it is not fulfilled, no row is changed, and that is no error.', '`UPDATE` có thể kèm điều kiện trong `WHERE`. Điều kiện không thoả thì không dòng nào đổi, và đó không phải lỗi.'], ['`cursor.rowcount` tells you how many rows were changed.', '`cursor.rowcount` cho biết có bao nhiêu dòng đã đổi.']],
    loi: [['`SELECT`, compare in Python, then `UPDATE`: in our test sixty runs took 600,000 out of a pot of 200,000 in this way.', '`SELECT`, so bằng Python, rồi `UPDATE`: trong phép thử của khoá, sáu mươi lượt chạy đã rút 600.000 từ cái hũ 200.000 theo cách này.'], ['Forgetting negative numbers. A “refund” of minus 100,000 makes room for real ones.', 'Quên số âm. Một khoản “hoàn” âm 100.000 sẽ mở chỗ cho những khoản thật.']],
    gt: ['The database lets only one writer in at a time. If the question and the change are one statement, nobody can stand between them, however many programs are running.', 'Cơ sở dữ liệu mỗi lúc chỉ cho một người ghi. Khi câu hỏi và thay đổi nằm trong một câu lệnh thì không ai chen vào giữa được, bất kể bao nhiêu chương trình đang chạy.'],
    sai: [['xem rồi mới ghi', `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError("nothing to take")
    row = db.execute("SELECT amount FROM used WHERE pot = ?", [pot]).fetchone()
    if row is None or row[0] + wish > limit:
        return False
    db.execute("UPDATE used SET amount = amount + ? WHERE pot = ?", [wish, pot])
    db.commit()
    return True
`], ['so trong Python rồi ghi số mới', `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError("nothing to take")
    row = db.execute("SELECT amount FROM used WHERE pot = ?", [pot]).fetchone()
    if row is None or row[0] + wish > limit:
        return False
    db.execute("UPDATE used SET amount = ? WHERE pot = ?", [row[0] + wish, pot])
    db.commit()
    return True
`], ['quên commit', `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError("nothing to take")
    return db.execute("UPDATE used SET amount = amount + ? WHERE pot = ? AND amount + ? <= ?", [wish, pot, wish, limit]).rowcount == 1
`], ['không chặn số âm', `def take(db, pot, wish, limit):
    n = db.execute("UPDATE used SET amount = amount + ? WHERE pot = ? AND amount + ? <= ?", [wish, pot, wish, limit]).rowcount
    db.commit()
    return n > 0
`], ['nhỏ hơn hẳn', `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError("nothing to take")
    n = db.execute("UPDATE used SET amount = amount + ? WHERE pot = ? AND amount + ? < ?", [wish, pot, wish, limit]).rowcount
    db.commit()
    return n > 0
`]],
    dung: [['RETURNING', `def take(db, pot, wish, limit):
    if not wish > 0:
        raise ValueError(wish)
    row = db.execute(
        "UPDATE used SET amount = amount + :w WHERE pot = :p AND amount <= :l - :w RETURNING amount",
        {"w": wish, "p": pot, "l": limit},
    ).fetchall()
    db.commit()
    return bool(row)
`], ['con trỏ riêng', `def take(db, pot, wish, limit):
    if wish <= 0:
        raise ValueError(f"cannot take {wish}")
    with db:
        cursor = db.cursor()
        cursor.execute("UPDATE used SET amount = amount + ? WHERE pot = ? AND ? - amount >= ?", (wish, pot, limit, wish))
        return cursor.rowcount > 0
`]],
  }),
  ham({
    ten: ['Not a third letter this week', 'Tuần này không gửi thư thứ ba'], kho: 'EASY', phut: 12, kn: ['sliding window'],
    mo: ['Nobody wants to get five reminders in one week. Write `may_write(sent, who, today, most=2, days=7)`. `sent` is a list of `(who, day)`, days are whole numbers.', 'Không ai muốn nhận năm thư nhắc trong một tuần. Viết `may_write(sent, who, today, most=2, days=7)`. `sent` là danh sách `(who, day)`, ngày là số nguyên.'],
    yeu: [['`True` if this person got fewer than `most` letters within the last `days` days. Today is the first of them: with `days=7` on day 10 the days 4 to 10 count.', 'Trả `True` nếu người này nhận ít hơn `most` thư trong `days` ngày gần nhất. Hôm nay tính là ngày đầu: với `days=7` vào ngày 10 thì tính các ngày 4 tới 10.'], ['Entries from the future (a wrong clock) count as well: better one letter too few.', 'Dòng ghi ở tương lai (đồng hồ sai) cũng được tính: thà thiếu một thư.']],
    dau: `def may_write(sent, who, today, most=2, days=7):
    pass
`,
    giai: `def may_write(sent, who, today, most=2, days=7):
    recent = [day for name, day in sent if name == who and day > today - days]
    return len(recent) < most
`,
    ca: [
      ['may_write([("M1", 5), ("M1", 9)], "M1", 10)', ['two within the week', 'hai thư trong tuần'], { mong: 'False' }],
      ['may_write([("M1", 3), ("M1", 9)], "M1", 10)', ['the older one does not count any more', 'thư cũ không còn tính'], { mong: 'True' }],
      ['may_write([("M1", 4), ("M1", 10)], "M1", 10)', ['day 4 still counts on day 10', 'ngày 10 vẫn tính ngày 4'], { mong: 'False' }],
      ['may_write([("M2", 9), ("M2", 10), ("M1", 10)], "M1", 10)', ['letters to somebody else', 'thư gửi người khác'], { mong: 'True' }],
      ['may_write([("M1", 12), ("M1", 11)], "M1", 10), may_write([], "M1", 1, most=0)', ['a wrong clock; a limit of 0', 'đồng hồ sai; trần bằng 0'], { mong: '(False, False)' }],
    ], an: 2,
    goiY: [['Write down for day 10 which days count, and find the smallest one.', 'Hãy ghi ra với ngày 10 thì những ngày nào được tính, rồi tìm ngày nhỏ nhất.'], ['You do not need an upper limit at all.', 'Bạn không cần giới hạn trên.']],
    loi: [['`day >= today - days`: that is eight days.', '`day >= today - days`: như vậy là tám ngày.'], ['Resetting the counter every Monday: two letters on Sunday, two on Monday.', 'Mỗi thứ Hai đặt lại bộ đếm: hai thư ngày Chủ nhật, thêm hai thư ngày thứ Hai.']],
    gt: ['The agent does not know what happened last week; each run begins without a memory. Such limits therefore belong into the door, with a table behind it.', 'Agent không biết tuần trước đã xảy ra gì; lượt chạy nào cũng bắt đầu không có trí nhớ. Vì vậy những giới hạn này phải nằm ở cánh cửa, phía sau có một cái bảng.'],
    sai: [['tám ngày', `def may_write(sent, who, today, most=2, days=7):
    return sum(n == who and d >= today - days for n, d in sent) < most
`], ['đếm mọi người', `def may_write(sent, who, today, most=2, days=7):
    return sum(d > today - days for n, d in sent) < most
`], ['bỏ tương lai', `def may_write(sent, who, today, most=2, days=7):
    return sum(n == who and today - days < d <= today for n, d in sent) < most
`]],
    dung: [['vòng lặp', `def may_write(sent, who, today, most=2, days=7):
    left = most
    for name, day in sent:
        if name == who and today - day < days:
            left -= 1
    return left > 0
`]],
  }),
]);
