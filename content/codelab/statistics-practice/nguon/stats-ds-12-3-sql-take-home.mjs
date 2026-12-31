import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-12-3-sql-take-home',
  doc("A window on the log|Cửa sổ trên nhật ký",
    "A parcel locker records collection attempts. The interviewer asks how many rows survive when a window function adds the first day to every attempt.|Tủ nhận hàng ghi các lần thử lấy kiện. Người phỏng vấn hỏi còn bao nhiêu dòng khi hàm cửa sổ thêm ngày đầu vào từng lần thử.",
    "import sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE visits(person TEXT, day INTEGER)\")\ndb.executemany(\"INSERT INTO visits VALUES (?,?)\", [(\"a\",4),(\"a\",2),(\"b\",3)])\nrows = db.execute(\"SELECT person, day, MIN(day) OVER (PARTITION BY person) FROM visits ORDER BY person, day\").fetchall()",
    ["len(rows)","rows[1][2]","rows[2][2]"],
    ["3","2","3"],
    [["A window keeps each attempt.|Cửa sổ giữ từng lần thử.",0,"2"],["Each person has a separate window.|Mỗi người có cửa sổ riêng.",2,"2"]],
    "Read the first day within each person’s partition.|Bạn tìm ngày đầu trong phần dữ liệu của từng người.",
    "The query keeps all three attempts. The operator can compare each attempt with its own starting day. A separate grouping step is needed to count people.|Truy vấn giữ đủ 3 lần thử nên người vận hành có thể so từng lần với ngày bắt đầu tương ứng. Muốn đếm người, chị cần thêm bước gom nhóm."),
  viet("A return on day seven|Quay lại đúng ngày thứ 7",
    "A puzzle site needs retention by first play date. A player can return many times and the newest groups have not had a full week yet.|Trang giải đố cần tỷ lệ giữ chân theo ngày chơi đầu tiên. Một người có thể quay lại nhiều lần, còn các nhóm mới nhất chưa đủ 7 ngày theo dõi.",
    "Use sqlite3 in memory. Visits lists (player string, integer day) up to and including end. Group players by first day, keeping only groups with first day + 7 at most end. Return a list of (first day, distinct players, players returning exactly seven days later) as integers, ordered by first day. Empty gives [].|Dùng `sqlite3` trong bộ nhớ. `visits` gồm cặp (mã người chơi dạng chuỗi, ngày nguyên) đến hết ngày `end`. Gom người theo ngày đầu, chỉ giữ nhóm có ngày đầu + 7 ≤ `end`. Trả danh sách bộ số nguyên (ngày đầu, số người riêng biệt, số người quay lại đúng 7 ngày sau) theo ngày đầu tăng dần. Rỗng cho [].",
    "retention(visits, end)",
    `db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE plays(user TEXT, day INTEGER)")
db.executemany("INSERT INTO plays VALUES (?,?)", visits)
return db.execute("""
    WITH firsts AS (
        SELECT user, MIN(day) AS start FROM plays GROUP BY user
    )
    SELECT start, COUNT(DISTINCT f.user), COUNT(DISTINCT p.user)
    FROM firsts f LEFT JOIN plays p
        ON p.user = f.user AND p.day = f.start + 7
    WHERE start + 7 <= ?
    GROUP BY start ORDER BY start
""", (end,)).fetchall()`,
    [["[(\"a\",8), (\"a\",1), (\"a\",8), (\"b\",1), (\"b\",3), (\"c\",2), (\"d\",4)], 9","[(1, 2, 1), (2, 1, 0)]"],["[(\"x\",1), (\"x\",7)], 8","[(1, 1, 0)]"],["[(\"a\",4)], 6","[]"],["[], 10","[]"]],
    [["Duplicate visits can inflate the numerator.|Lượt trùng có thể làm tăng tử số.","COUNT(DISTINCT p.user)","COUNT(p.user)"],["A short follow-up can look like a loss.|Theo dõi chưa đủ có thể khiến khách trông như đã rời đi.","start + 7 <= ?","start <= ?"]],
    `db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE log(id TEXT, t INT)")
db.executemany("INSERT INTO log VALUES (?,?)", visits)
return db.execute("""
    WITH dates AS (
        SELECT id, t, MIN(t) OVER (PARTITION BY id) AS first_day FROM log
    ), people AS (
        SELECT id, first_day, MAX(t-first_day = 7) AS kept
        FROM dates GROUP BY id, first_day
    )
    SELECT first_day, COUNT(*), SUM(kept) FROM people
    WHERE first_day <= ? - 7 GROUP BY first_day ORDER BY first_day
""", (end,)).fetchall()`,
    "Check the player who returns twice and the player with only an early return.|Bạn kiểm riêng người quay lại 2 lần và người chỉ quay lại sớm.",
    "One of two players in the first group returned on day eight. The editor can report 50% for that group. The group starting on day four needs more time.|Nhóm đầu có 1 trong 2 người quay lại ngày 8 nên biên tập viên có thể báo tỷ lệ 50 % cho nhóm này. Nhóm bắt đầu ngày 4 cần thêm thời gian theo dõi.",
    {"imports":"import sqlite3\n\n"}),
  viet("A funnel across attempts|Phễu qua nhiều lần thử",
    "A travel app counts attempts to reserve a berth. A reviewer finds a confirmation from a different attempt in the take-home report.|Ứng dụng du lịch đếm số lần thử đặt giường nằm. Người duyệt phát hiện bài làm ở nhà ghép xác nhận từ lần thử khác.",
    "Use sqlite3 in memory. Events lists (attempt ID string, action \"open\" or \"confirm\", integer minute). Count distinct attempts with an open. Of those, count attempts with a confirmation strictly after the first open and within limit positive integer minutes inclusive, for the same ID. Return the two integer counts in a tuple, (0, 0) if empty.|Dùng `sqlite3` trong bộ nhớ. `events` gồm bộ (mã lần thử dạng chuỗi, hành động \"open\" hoặc \"confirm\", phút nguyên). Đếm số lần thử riêng biệt có mở. Trong số đó, đếm lần thử có xác nhận sau lần mở đầu tiên cùng mã, cách tối đa `limit` phút nguyên dương, tính cả mốc cuối. Trả tuple 2 số nguyên theo thứ tự trên, rỗng cho (0, 0).",
    "funnel(events, limit)",
    `db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE events(id TEXT, action TEXT, t INT)")
db.executemany("INSERT INTO events VALUES (?,?,?)", events)
return db.execute("""
    WITH opened AS (
        SELECT id, MIN(t) AS start FROM events WHERE action='open' GROUP BY id
    )
    SELECT COUNT(DISTINCT o.id), COUNT(DISTINCT e.id)
    FROM opened o LEFT JOIN events e
        ON o.id = e.id AND e.action='confirm'
        AND e.t > o.start AND e.t <= o.start + ?
""", (limit,)).fetchone()`,
    [["[(\"a\",\"open\",2), (\"a\",\"confirm\",4), (\"a\",\"confirm\",5), (\"b\",\"open\",3), (\"b\",\"confirm\",1)], 4","(2, 1)"],["[(\"x\",\"open\",1), (\"y\",\"confirm\",2)], 3","(1, 0)"],["[(\"a\",\"open\",1), (\"a\",\"confirm\",7)], 3","(1, 0)"],["[], 2","(0, 0)"]],
    [["A confirmation must share the attempt ID.|Xác nhận phải cùng mã lần thử.","o.id = e.id AND ",""],["An early confirmation cannot finish the funnel.|Xác nhận sớm không thể hoàn thành phễu.","e.t > o.start AND ",""]],
    `db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE log(id TEXT, kind TEXT, minute INT)")
db.executemany("INSERT INTO log VALUES (?,?,?)", events)
return db.execute("""
    SELECT COUNT(*), COALESCE(SUM(EXISTS(
        SELECT 1 FROM log c WHERE c.id = s.id AND c.kind = 'confirm'
        AND c.minute - s.first BETWEEN 1 AND ?
    )),0)
    FROM (SELECT id, MIN(minute) AS first FROM log WHERE kind='open' GROUP BY id) s
""", (limit,)).fetchone()`,
    "Check the ID and time of each confirmation against the first open.|Bạn so mã và thời điểm xác nhận với lần mở đầu.",
    "One of two attempts completes the funnel. The reviewer can use the repeated confirmation to check for double counting. The early confirmation needs a separate log review.|Có 1 trong 2 lần thử hoàn thành phễu nên người duyệt có thể dùng xác nhận lặp để kiểm lỗi đếm đôi. Xác nhận đến sớm cần được đối chiếu riêng với nhật ký.",
    {"imports":"import sqlite3\n\n"})
);
