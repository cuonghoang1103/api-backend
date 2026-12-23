/** Chương 10, phần cuối — 10.6 lab ba con số, 10.7 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';

const TAO = `
from pathlib import Path

raw = Path("raw")
raw.mkdir(exist_ok=True)
(raw / "app.csv").write_text("""code;at;customer;amount;state
SM-1;2026-11-30T17:30:00Z;K01;100000;delivered
SM-2;2026-12-05T03:00:00Z;K02;250000;delivered
SM-3;2026-12-10T08:00:00Z;K01;80000;cancelled
SM-4;2026-12-31T16:59:00Z;K03;120000;late
SM-5;2026-12-31T17:00:00Z;K03;500000;delivered
""", encoding="utf-8-sig")
(raw / "phone.csv").write_text("""code,at,customer,amount,state
sm-2 ,2026-12-05T03:00:00Z,K02,250000,delivered
SM-6,2026-12-12T01:00:00Z,,40000,late
SM-7,2026-12-15T09:00:00Z,K04,unclear,delivered
SM-8,2026-12-20T09:00:00Z,K01,60000,delivered
""", encoding="utf-8")
(raw / "web.csv").write_text("""code;at;customer;amount;state
SM-7;2026-12-15T09:00:00Z;K04;30.000;delivered
SM-9;31/12/2026;K02;90.000;delivered
SM-10;2026-12-16T09:00:00Z;K05
""", encoding="utf-8")
print(sorted(path.name for path in raw.iterdir()))
`;
const LAB = chay({ id: '10-6-lab', tep: { 'make_raw.py': TAO, 'load.py': `
import csv
import sqlite3
from collections.abc import Iterator
from pathlib import Path


def amount_of(text: str) -> int | None:
    parts = text.replace(".", ",").split(",")
    good = all(p.isdecimal() for p in parts) and all(len(p) == 3 for p in parts[1:])
    return int("".join(parts)) if good else None


def rows(folder: Path) -> Iterator[tuple]:
    for path in sorted(folder.glob("*.csv")):
        with path.open(encoding="utf-8-sig", newline="") as f:
            first = f.readline()
            f.seek(0)
            reader = csv.DictReader(f, delimiter=max(",;", key=first.count),
                                    restval="")
            for line, row in enumerate(reader, start=2):
                text = row["amount"].strip()
                yield (path.name, line, row["code"].strip().upper(),
                       row["at"].strip(), row["customer"].strip() or None,
                       text, amount_of(text), row["state"].strip())


def load(db: sqlite3.Connection, folder: Path) -> int:
    """⟦everything as it came, with its origin; each load starts anew|||giữ nguyên mọi thứ kèm nguồn gốc; mỗi lần nạp là làm lại từ đầu⟧"""
    with db:
        db.execute("""CREATE TABLE IF NOT EXISTS raw (
            file TEXT, line INTEGER, code TEXT, at TEXT, customer TEXT,
            amount_text TEXT, amount INTEGER, state TEXT,
            PRIMARY KEY (file, line)) STRICT""")
        db.execute("DELETE FROM raw")      # ⟦same transaction: never half empty|||cùng một giao dịch⟧
        db.executemany("INSERT INTO raw VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                       rows(folder))
    return db.execute("SELECT count(*) FROM raw").fetchone()[0]
`, 'by_sql.py': `
import sqlite3

# ⟦each row gets exactly one reason why it does not count, or none|||mỗi dòng có đúng một lý do không được tính, hoặc không có⟧
JUDGED = """
    WITH dated AS (
        SELECT *, strftime('%Y-%m', at, '+7 hours') AS month FROM raw),
    judged AS (
        SELECT *, CASE
            WHEN amount IS NULL THEN 'no amount'
            WHEN month IS NULL THEN 'no date'
            WHEN row_number() OVER (
                PARTITION BY code, amount IS NULL OR month IS NULL
                ORDER BY file, line) > 1 THEN 'duplicate'
            WHEN month <> :month THEN 'other month'
            WHEN state = 'cancelled' THEN 'cancelled'
            ELSE 'counts' END AS verdict
        FROM dated)"""


def count(db: sqlite3.Connection, month: str) -> tuple:
    """⟦revenue, customers, late orders, orders: not rounded|||doanh thu, số khách, số đơn trễ, số đơn: chưa làm tròn⟧"""
    return db.execute(JUDGED + """
        SELECT coalesce(sum(amount), 0), count(DISTINCT customer),
               coalesce(sum(state = 'late'), 0), count(*)
        FROM judged WHERE verdict = 'counts'""", {"month": month}).fetchone()


def bridge(db: sqlite3.Connection, month: str) -> list[tuple]:
    return db.execute(JUDGED + """
        SELECT verdict, count(*), coalesce(sum(amount), 0)
        FROM judged GROUP BY verdict ORDER BY verdict""",
                      {"month": month}).fetchall()
`, 'by_pandas.py': `
import sqlite3

import pandas as pd


def count(db: sqlite3.Connection, month: str) -> tuple:
    raw = pd.read_sql("SELECT * FROM raw ORDER BY file, line", db)
    at = pd.to_datetime(raw["at"], utc=True, format="ISO8601", errors="coerce")
    raw["month"] = at.dt.tz_convert("Asia/Ho_Chi_Minh").dt.strftime("%Y-%m")
    raw = raw.dropna(subset=["amount", "month"]).drop_duplicates("code")
    good = raw[(raw["month"] == month) & (raw["state"] != "cancelled")]
    return (int(good["amount"].sum()), good["customer"].nunique(),
            int((good["state"] == "late").sum()), len(good))
`, 'report.py': `
import sqlite3
from contextlib import closing
from pathlib import Path

import by_pandas
import by_sql
from load import load

MONTH = "2026-12"
with closing(sqlite3.connect("orders.db", autocommit=False)) as db:
    print("rows after one and two loads:",
          load(db, Path("raw")), load(db, Path("raw")))
    first, second = by_sql.count(db, MONTH), by_pandas.count(db, MONTH)
    if first != second:
        raise SystemExit(f"SQL says {first}, pandas says {second}")
    revenue, customers, late, orders = first
    late = round(100 * late / orders, 1) if orders else 0.0
    print(f"revenue {revenue:,} | customers {customers} | late {late}%")
    print("\\nfrom the sum of all rows to the revenue:")
    total = 0
    for verdict, lines, amount in by_sql.bridge(db, MONTH):
        total += amount
        print(f"  {verdict:<12}{lines:>3} rows {amount:>10,}")
    print(f"  {'all':<12}         {total:>10,}")
` }, lenh: ['python3 make_raw.py', 'python3 report.py'] });

const B6 = bai({
  so: '10.6', slug: 'py-10-6-lab', ten: ['Lab: from raw files to three numbers the boss trusts', 'Lab: từ tệp thô tới ba con số sếp tin được'],
  h2: ['The number is only half of the answer; the other half is why it differs from the old one', 'Con số mới là một nửa câu trả lời; nửa kia là vì sao nó khác con số cũ'],
  moTa: 'Lab chương 10: nạp tệp thô vào SQLite kèm nguồn gốc, mỗi dòng có đúng một lý do bị loại, tính ba con số bằng SQL và bằng pandas rồi so, và bảng cầu nối giải thích chỗ lệch.',
  lead: ['The boss adds up the column in Excel and gets 1,520,000. Your program says 600,000. Both have calculated correctly. If you cannot explain the difference line by line, he will go on trusting Excel. Time: 2 hours.', 'Sếp cộng cột trong Excel ra 1.520.000. Chương trình của bạn nói 600.000. Cả hai đều tính đúng. Nếu bạn không giải thích được từng dòng chỗ lệch thì sếp vẫn sẽ tin Excel. Thời gian: 2 giờ.'],
  khoi: [
    ma('python', TAO, 'make_raw.py'),
    h('The agreement', 'Thoả thuận'),
    p('The three numbers for December 2026: **revenue** (sum of the orders that count), **customers** (different ones among them, without the unknown), **late** (share of the late orders in percent, one decimal). A row does not count, with the first reason that applies:', 'Ba con số cho tháng 12/2026: **doanh thu** (tổng các đơn được tính), **số khách** (khách khác nhau trong đó, không kể đơn không rõ khách), **trễ** (tỉ lệ đơn trễ, tính bằng phần trăm, một chữ số lẻ). Một dòng không được tính vì lý do đầu tiên gặp phải:'),
    ol(['`no amount`: the amount is not clearly a whole number (Lesson 1.4; a refund such as −5000 is a case for the office, too).', '`no amount`: số tiền không rõ là một số nguyên (Bài 1.4; khoản hoàn như −5000 cũng là chuyện phải hỏi văn phòng).'], ['`no date`: the date cannot be read as `2026-12-31T17:00:00Z`.', '`no date`: ngày không đọc được theo dạng `2026-12-31T17:00:00Z`.'], ['`duplicate`: the code was there before (files in alphabetical order, capital letters and spaces do not matter).', '`duplicate`: mã đã có trước đó (tệp theo thứ tự chữ cái, không phân biệt hoa thường và dấu cách).'], ['`other month`: not December on a **Vietnamese** clock.', '`other month`: không thuộc tháng 12 theo đồng hồ **Việt Nam**.'], ['`cancelled`.', '`cancelled`.']),
    h('The task', 'Đề bài'),
    ol(['`load.py` puts **all** rows into the table `raw` of a SQLite file, together with the name of the file, the line number and the amount **as it was written** (`amount_text`). Nothing is thrown away here, also not a row with missing columns. Loading twice must not double anything.', '`load.py` đưa **mọi** dòng vào bảng `raw` của một tệp SQLite, kèm tên tệp, số dòng và số tiền **đúng như chữ gốc** (`amount_text`). Ở bước này không vứt gì cả, kể cả dòng thiếu cột. Nạp hai lần không được nhân đôi thứ gì.'],
      ['`by_sql.py` and `by_pandas.py` count **independently** of each other: revenue, customers, late orders, orders. If the counts differ, `report.py` stops with both results. The percentage is calculated only after the comparison: two programs may round 6.25 differently, and that would be a false alarm.', '`by_sql.py` và `by_pandas.py` đếm **độc lập** với nhau: doanh thu, số khách, số đơn trễ, số đơn. Nếu lệch thì `report.py` dừng và in cả hai kết quả. Phần trăm chỉ tính sau khi đã so: hai chương trình có thể làm tròn 6,25 khác nhau, và đó sẽ là báo động giả.'],
      ['`report.py` prints the numbers and the **bridge**: for each reason the number of rows and their amount, so that the sum of all lines is the number of the boss.', '`report.py` in ba con số và **cầu nối**: mỗi lý do có bao nhiêu dòng, bao nhiêu tiền, sao cho cộng mọi dòng lại đúng bằng con số của sếp.']),
    ul(['`strftime(\'%Y-%m\', at, \'+7 hours\')` calculates with times in SQLite; Vietnam has no summer time, so the fixed distance is allowed here.', '`strftime(\'%Y-%m\', at, \'+7 hours\')` tính toán với giờ trong SQLite; Việt Nam không có giờ mùa hè nên ở đây được phép cộng một khoảng cố định.'], ['`row_number() OVER (PARTITION BY code ORDER BY file, line)` numbers equal codes (window functions, course PostgreSQL 8.2). With pandas: `drop_duplicates`.', '`row_number() OVER (PARTITION BY code ORDER BY file, line)` đánh số các mã giống nhau (hàm cửa sổ, khoá PostgreSQL 8.2). Với pandas: `drop_duplicates`.'], ['Beware of the order of the rules: a row without an amount must not make a later good row a “duplicate”. This case is in the data (SM-7).', 'Coi chừng thứ tự các luật: dòng không có số tiền không được làm dòng tốt phía sau thành “trùng”. Trong dữ liệu có sẵn ca này (SM-7).']),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['The three numbers are right, by both ways', 'Ba con số đúng, theo cả hai cách'], '3'], [['The bridge contains every row exactly once and adds up', 'Cầu nối chứa mỗi dòng đúng một lần và cộng lại khớp'], '3'], [['Every number can be traced back to file and line', 'Con số nào cũng lần ngược được về tệp và dòng'], '1'], [['Loading twice changes nothing', 'Nạp hai lần không đổi gì'], '1'], [['You can explain the case of SM-5 to the boss in two sentences', 'Bạn giải thích được ca SM-5 cho sếp trong hai câu'], '2']),
    giai(LAB, ul(['**SM-5** was delivered on 31 December at 17:00 UTC, that is midnight in Hanoi: the first order of January. One second earlier it would have been in December. This single order is worth half a million, nearly as much as everything that counts in December.', '**SM-5** được giao lúc 17:00 UTC ngày 31/12, tức là đúng nửa đêm ở Hà Nội: đơn đầu tiên của tháng Một. Sớm hơn một giây thì nó thuộc tháng 12. Riêng đơn này đã nửa triệu, gần bằng mọi đơn được tính trong tháng 12 cộng lại.'], ['**SM-1** the other way round: 30 November in UTC, 1 December in Hanoi. It counts.', '**SM-1** thì ngược lại: 30/11 theo UTC, 1/12 ở Hà Nội. Nó được tính.'], ['**SM-7** stands there twice: first without a readable amount, then with 30,000. Whoever writes only `PARTITION BY code` declares the good row a duplicate, because the window function counts the unreadable one, too. pandas had removed it before, so the two ways disagree and the alarm sounds. That is exactly what the second way is for. Hence the second part behind `PARTITION BY`.', '**SM-7** có mặt hai lần: lần đầu số tiền không đọc được, lần sau là 30.000. Ai chỉ viết `PARTITION BY code` thì biến dòng tốt thành dòng trùng, vì hàm cửa sổ đếm cả dòng không đọc được. pandas thì đã bỏ nó ra từ trước, nên hai cách lệch nhau và chuông báo động kêu. Cách thứ hai sinh ra chính là để làm việc đó. Vì vậy mới có vế thứ hai sau `PARTITION BY`.'], ['**SM-9** has a date that SQLite cannot read: `strftime` gives NULL. In SQL a comparison with NULL is neither true nor false, so without the rule `no date` the `CASE` goes on to `ELSE`, and the 90,000 count for December.', '**SM-9** có ngày mà SQLite không đọc được: `strftime` cho NULL. Trong SQL, so với NULL không ra đúng cũng không ra sai, nên nếu không có luật `no date` thì `CASE` đi tiếp tới `ELSE`, và 90.000 được tính vào tháng 12.'])),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Break one of the two ways on purpose (for example `<>` by `=`, or the time zone) and see the alarm.', 'Cố ý làm hỏng một trong hai cách (ví dụ đổi `<>` thành `=`, hoặc bỏ múi giờ) và nhìn báo động kêu.'], ['Write the bridge as a second sheet into an Excel file (Lesson 10.3), with the list of the rows that do not count.', 'Ghi cầu nối thành trang thứ hai của một tệp Excel (Bài 10.3), kèm danh sách các dòng không được tính.']),
  ],
  chot: [['Keep the raw data with their origin; judge afterwards.', 'Giữ dữ liệu thô kèm nguồn gốc; phán xét để sau.'], ['Two independent ways find mistakes that no test had thought of.', 'Hai cách độc lập tìm ra lỗi mà không test nào nghĩ tới.'], ['A bridge from the old number to the new one creates trust.', 'Cây cầu từ con số cũ sang con số mới tạo ra niềm tin.']],
});

const B7 = quiz({
  so: '10.7', slug: 'py-10-7-quiz', ten: ['Chapter 10 quiz', 'Kiểm tra Chương 10'],
  moTa: '10 câu: view của numpy, axis, NaN, khách tên NA, coerce, groupby bỏ nhóm thiếu, merge nhân đôi, trung bình của trung bình, tham số SQL, with của sqlite3.',
  lead: ['Ten situations with arrays, tables and databases.', 'Mười tình huống với mảng, bảng và cơ sở dữ liệu.'],
  tuKiem: [['I read codes as text and count what I could not read.', 'Tôi đọc mã dưới dạng chữ và đếm những gì không đọc được.'], ['After each merge I compare rows and sum.', 'Sau mỗi lần merge tôi so số dòng và tổng.'], ['No value of mine stands in an SQL f-string.', 'Không giá trị nào của tôi nằm trong một f-string SQL.'], ['I can explain the difference between my number and the old one.', 'Tôi giải thích được chỗ lệch giữa số của mình và số cũ.']],
  vt: [3, 1, 0, 2, 3, 1, 2, 0, 1, 3],
  cau: [
    [['week = np.array([1, 2, 3]); part = week[:2]; part[0] = 9. What is week now?', 'week = np.array([1, 2, 3]); part = week[:2]; part[0] = 9. Giờ week là gì?'], [['[9 2 3], the slice is a window on the same numbers', '[9 2 3], lát cắt là cửa sổ nhìn vào chính các số đó'], ['[1 2 3], slices are always copies', '[1 2 3], lát cắt luôn là bản chép'], ['[9 2], because part has replaced week', '[9 2], vì part đã thay thế week'], ['An error, arrays cannot be changed after they were created', 'Báo lỗi, mảng tạo xong thì không sửa được']], ['With lists a slice is a copy, with numpy it is a view. week[:2].copy() gives you your own.', 'Với list thì lát cắt là bản chép, với numpy là view. week[:2].copy() cho bạn bản riêng.']],
    [['sales has shape (12, 5): 12 months, 5 branches. Which call gives one sum per branch?', 'sales có shape (12, 5): 12 tháng, 5 chi nhánh. Lời gọi nào cho mỗi chi nhánh một tổng?'], ['sales.sum(axis=0)', 'sales.sum(axis=1)', 'sales.sum()', 'sales.sum(axis=5)'], ['axis names the direction that disappears. The months are axis 0, five values remain.', 'axis chỉ hướng biến mất. Tháng là trục 0, còn lại năm giá trị.']],
    [['A column kg contains one missing value. kg.sum() in numpy gives nan, in pandas 47.5. Which number do you report?', 'Cột kg có một giá trị thiếu. kg.sum() trong numpy ra nan, trong pandas ra 47.5. Bạn báo cáo số nào?'], [['47.5 together with the note that one value is missing', '47.5 kèm ghi chú rằng thiếu một giá trị'], ['47.5, pandas has solved the problem', '47.5, pandas đã giải quyết xong'], ['0, because a missing value makes the sum invalid', '0, vì thiếu một giá trị thì tổng không còn giá trị'], ['47.5 plus the average of the others as a replacement', '47.5 cộng thêm trung bình của các số kia để bù']], ['pandas leaves the gap out silently. The number is only honest together with the count of what is missing.', 'pandas lặng lẽ bỏ qua chỗ trống. Con số chỉ trung thực khi đi kèm số lượng bị thiếu.']],
    [['A customer has the code NA. After read_csv his orders have no customer any more. What do you change?', 'Một khách có mã là NA. Sau read_csv thì đơn của họ không còn khách nữa. Bạn sửa gì?'], [['keep_default_na=False, and say yourself what counts as missing', 'keep_default_na=False, rồi tự nói thế nào là thiếu'], ['dtype=str alone is enough for this column', 'Chỉ cần dtype=str cho cột này là đủ'], ['Ask the customer for another code', 'Đề nghị khách đổi mã khác'], ['fillna("NA") for the whole table after reading', 'fillna("NA") cho cả bảng sau khi đọc']], ['pandas takes NA, null, None and others for missing, also with dtype=str. fillna would turn real gaps into this customer.', 'pandas coi NA, null, None và vài chữ khác là thiếu, kể cả khi có dtype=str. Còn fillna thì biến chỗ trống thật thành khách này.']],
    [['pd.to_numeric(column, errors="coerce") on “20.000” and “see mail” gives:', 'pd.to_numeric(cột, errors="coerce") với “20.000” và “see mail” cho ra:'], [['20.0 and NaN, both without any message', '20.0 và NaN, cả hai đều không có lời báo nào'], ['20000 and NaN', '20000 và NaN'], ['20000 and an error', '20000 và một lỗi'], ['Two times NaN, because of the point and the letters', 'Hai lần NaN, vì có dấu chấm và có chữ']], ['The point is a decimal point for pandas. Read with your own function and count what was not understood.', 'Với pandas thì dấu chấm là dấu thập phân. Hãy đọc bằng hàm của mình và đếm những gì không hiểu được.']],
    [['groupby("city")["amount"].sum() adds up to less than the whole column. Most likely reason?', 'groupby("city")["amount"].sum() cộng lại nhỏ hơn tổng cả cột. Lý do dễ xảy ra nhất?'], [['Rows without a city were left out', 'Các dòng không có thành phố bị bỏ ra'], ['groupby rounds each group down', 'groupby làm tròn xuống từng nhóm'], ['The table has more than 1,000 rows', 'Bảng có hơn 1.000 dòng'], ['Cities with a single order are not shown in the result', 'Thành phố chỉ có một đơn thì không hiện trong kết quả']], ['Missing group names disappear. dropna=False, or fill in a name such as unknown.', 'Nhóm thiếu tên thì biến mất. Dùng dropna=False, hoặc điền một cái tên như unknown.']],
    [['After orders.merge(customers, on="customer") the revenue is 8% higher. What happened?', 'Sau orders.merge(customers, on="customer") thì doanh thu tăng 8%. Chuyện gì đã xảy ra?'], [['Some customers stand twice in the list, their orders were doubled', 'Vài khách đứng hai lần trong danh sách, đơn của họ bị nhân đôi'], ['merge adds the amounts of both tables', 'merge cộng số tiền của cả hai bảng'], ['Orders without a customer were counted twice', 'Đơn không có khách bị đếm hai lần'], ['The columns were sorted in another order by merge', 'merge đã sắp các cột theo thứ tự khác']], ['validate="many_to_one" would have refused the join. And without how="left", orders without a partner disappear in addition.', 'validate="many_to_one" thì đã từ chối phép ghép. Và không có how="left" thì đơn không có cặp còn bị rơi mất nữa.']],
    [['Branch A has 10 orders with an average of 90 minutes, branch B 990 orders with 30. What is the average of the company?', 'Chi nhánh A có 10 đơn, trung bình 90 phút; chi nhánh B có 990 đơn, trung bình 30 phút. Trung bình của cả công ty?'], [['30.6 minutes', '30,6 phút'], ['60 minutes', '60 phút'], ['45 minutes', '45 phút'], ['90 minutes', '90 phút']], ['(10 · 90 + 990 · 30) / 1000. The average of averages, 60, gives ten orders the same weight as 990.', '(10 · 90 + 990 · 30) / 1000. Trung bình của các trung bình là 60, tức là cho mười đơn nặng bằng 990 đơn.']],
    [['db.execute(f"SELECT * FROM users WHERE name = \'{name}\'"). Which repair is right?', 'db.execute(f"SELECT * FROM users WHERE name = \'{name}\'"). Cách sửa nào đúng?'], ['db.execute("SELECT * FROM users WHERE name = ?", (name,))', 'db.execute(f"SELECT * FROM users WHERE name = {name!r}")', 'db.execute("SELECT * FROM users WHERE name = ?", (name))', 'db.execute(f"SELECT * FROM users WHERE name = \'{name.replace("\'", "")}\'")'], ['The value travels separately. (name) without a comma is only a text and gives as many values as it has letters. Removing quotes breaks O\'Brien and does not catch every attack.', 'Giá trị đi riêng. (name) thiếu dấu phẩy chỉ là một chuỗi, có bao nhiêu chữ thì thành bấy nhiêu giá trị. Còn xoá dấu nháy thì làm hỏng tên O\'Brien mà cũng không chặn hết mọi đòn.']],
    [['with sqlite3.connect("orders.db") as db: … What is true after the block?', 'with sqlite3.connect("orders.db") as db: … Sau khối này thì điều gì đúng?'], [['The transaction is finished, the connection is still open', 'Giao dịch đã kết thúc, kết nối vẫn còn mở'], ['Transaction finished and connection closed, as with a file', 'Giao dịch kết thúc và kết nối đã đóng, như với tệp'], ['Nothing was saved, commit() is missing', 'Chưa lưu gì, vì thiếu commit()'], ['The file orders.db has been deleted from the disk', 'Tệp orders.db đã bị xoá khỏi đĩa']], ['For closing take contextlib.closing. psycopg behaves differently: there the with block closes as well.', 'Muốn đóng thì dùng contextlib.closing. psycopg thì khác: ở đó khối with đóng luôn kết nối.']],
  ],
});

export default [B6, B7];
