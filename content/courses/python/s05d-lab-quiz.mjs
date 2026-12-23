/** Chương 5, phần cuối — 5.9 lab gộp tệp chi nhánh, 5.10 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';
import { DOC_TIEN } from './_mau.mjs';

const TAO = `
from datetime import date
from pathlib import Path

from openpyxl import Workbook


def excel(path, rows):
    wb = Workbook()
    for row in rows:
        wb.active.append(row)
    wb.save(path)


inbox = Path("inbox")
(inbox / "south").mkdir(parents=True, exist_ok=True)
excel(inbox / "hanoi.xlsx", [
    ["HANOI, DECEMBER"],
    [],
    ["Order code", "Date", "Amount"],
    ["SM-101", date(2026, 12, 1), 135_000],
    ["SM-102", date(2026, 12, 2), "45.000 đ"],
    ["SM-103", date(2026, 12, 2), "see mail"],
    ["Total", None, "=SUM(C4:C6)"],
])
excel(inbox / "hue.XLSX", [                     # ⟦typed with US settings|||gõ trên máy để vùng kiểu Mỹ⟧
    ["Code", "Day", "Amount"],
    ["SM-401", date(2026, 12, 6), 135],
    ["SM-402", date(2026, 7, 12), "1.200.000"],
    [None, date(2026, 12, 8), 90_000],
])
(inbox / "danang.csv").write_text(
    "code;day;amount\\nSM-201;03/12/2026;1.250.000\\nSM-202;4/12/2026;12.5\\n\\n"
    "SM-203;31/11/2026;20.000\\n", encoding="utf-8-sig")
(inbox / "south" / "hcm.csv").write_text(
    "Mã đơn,Ngày,Số tiền\\nSM-301,2026-12-05,\\"1,000,000\\"\\nSM-101,2026-12-05,5000\\n"
    "SM-302,2026-11-30,7000\\n", encoding="utf-8")
members = "name,phone\\nLan,0912\\n"
(inbox / "south" / "cantho.csv").write_text(members, encoding="utf-8")
(inbox / "south" / "broken.xlsx").write_text("this is not Excel", encoding="utf-8")
old = "code;day;amount;note\\nSM-501;07/12/2026;80.000;đơn quà\\n"
(inbox / "south" / "old_office.csv").write_bytes(old.encode("cp1258"))
(inbox / "notes.txt").write_text("hello", encoding="utf-8")
print(len(list(inbox.rglob("*.*"))), "files")
`;
const LAB = chay({ id: '5-9-lab', tep: { 'make_inbox.py': TAO, 'tables.py': `
import csv
from datetime import datetime
from zipfile import BadZipFile

from openpyxl import load_workbook


class FileError(Exception):
    """⟦the whole file is useless|||cả tệp không dùng được⟧"""


def as_text(cell):
    if cell is None:
        return ""
    if isinstance(cell, datetime):
        return cell.date().isoformat()
    if isinstance(cell, float):        # ⟦12.345 must not become 12,345 dong|||12.345 không được thành 12.345 đồng⟧
        return str(int(cell)) if cell.is_integer() else f"{cell:f}"
    return str(cell).strip()


def read_rows(path):
    """⟦all rows of a file as lists of texts|||mọi dòng của tệp, dạng list các chuỗi⟧"""
    if path.suffix.lower() == ".csv":
        try:
            with path.open(encoding="utf-8-sig", newline="") as f:
                first = f.readline()
                f.seek(0)
                return list(csv.reader(f, delimiter=max(",;\\t", key=first.count)))
        except UnicodeDecodeError as e:
            raise FileError("not UTF-8, ask how it was saved") from e
    try:
        sheet = load_workbook(path, data_only=True).worksheets[0]
    except BadZipFile as e:
        raise FileError("not an Excel file") from e
    rows = sheet.iter_rows(values_only=True)
    return [[as_text(cell) for cell in row] for row in rows]
`, 'cleaning.py': `
from datetime import datetime

NAMES = {
    "code": {"code", "order code", "mã đơn"},
    "day": {"day", "date", "ngày"},
    "amount": {"amount", "số tiền", "tiền"},
}


${DOC_TIEN}


def day_of(text):
    for form in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(text, form).date()
        except ValueError:
            continue
    return None


def find_header(rows):
    """⟦(index of the header, {our name: position}) or None|||(chỉ số dòng tiêu đề, {tên của mình: vị trí}) hoặc None⟧"""
    for index, row in enumerate(rows):
        cells = [cell.strip().lower() for cell in row]
        columns = {}
        for name, variants in NAMES.items():
            for position, cell in enumerate(cells):
                if cell in variants:
                    columns[name] = position
        if len(columns) == len(NAMES):
            return index, columns
    return None


def check(cell, month, seen):
    """⟦(record, None) or (None, reason)|||(bản ghi, None) hoặc (None, lý do)⟧"""
    code = cell["code"].upper()
    day, amount = day_of(cell["day"]), amount_of(cell["amount"])
    if not (code.startswith("SM-") and code[3:].isdecimal()):
        return None, "code"
    if day is None:
        return None, "day"
    if (day.year, day.month) != month:
        return None, "other month"
    if amount is None or amount < 1000:    # ⟦135 was perhaps 135.000|||135 có thể từng là 135.000⟧
        return None, "amount"
    if code in seen:
        return None, f"duplicate of {seen[code]}"
    return {"code": code, "day": day.isoformat(), "amount": amount}, None
`, 'merge.py': `
import csv
import logging
import os
import sys
from pathlib import Path

from cleaning import check, find_header
from tables import FileError, read_rows

log = logging.getLogger("merge")


def merge(inbox, month):
    good, bad, seen = [], [], {}
    for path in sorted(p for p in inbox.rglob("*") if p.is_file()):
        name = path.relative_to(inbox).as_posix()
        kind = path.suffix.lower()
        if kind not in (".csv", ".xlsx") or path.name.startswith("~$"):
            log.info("%s: ignored", name)
            continue
        try:
            rows = read_rows(path)
            header = find_header(rows)
            if header is None:
                raise FileError("no header with code, day, amount")
        except FileError as e:
            log.error("%s: %s", name, e)
            bad.append({"file": name, "row": "", "reason": str(e), "original": ""})
            continue
        start, columns = header
        before, skipped = len(good) + len(bad), 0
        for number, row in enumerate(rows[start + 1:], start=start + 2):
            row = row + [""] * 10                # ⟦short rows get empty cells|||dòng ngắn thì thêm ô trống⟧
            cell = {n: row[i].strip() for n, i in columns.items()}
            if not cell["day"] and not cell["code"].upper().startswith("SM-"):
                skipped += 1                     # ⟦empty row or total|||dòng trống hoặc dòng tổng⟧
                continue
            record, reason = check(cell, month, seen)
            if reason:
                bad.append({"file": name, "row": number, "reason": reason,
                            "original": " | ".join(row).strip(" |")})
            else:
                seen[record["code"]] = name
                good.append({"file": name, **record})
        found = len(good) + len(bad) - before
        assert found + skipped == len(rows) - start - 1, f"{name}: a row got lost"
        log.info("%s: %d rows, %d skipped", name, found, skipped)
    return good, bad


def write(path, names, rows):
    draft = path.with_name(path.name + ".part")
    with draft.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=names)
        w.writeheader()
        w.writerows(rows)
    os.replace(draft, path)


def main():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s",
                        stream=sys.stdout)
    good, bad = merge(Path("inbox"), (2026, 12))
    write(Path("orders.csv"), ["file", "code", "day", "amount"], good)
    write(Path("rejected.csv"), ["file", "row", "reason", "original"], bad)
    total = sum(record["amount"] for record in good)
    print(len(good), "good,", len(bad), "rejected, sum", f"{total:,}")


if __name__ == "__main__":
    main()
`, 'show.py': `
from pathlib import Path

for name in ("orders.csv", "rejected.csv"):
    print(f"--- {name}")
    print(Path(name).read_text(encoding="utf-8-sig").strip())
` }, lenh: ['python3 make_inbox.py', 'python3 merge.py', 'python3 show.py'] });

const B9 = bai({
  so: '5.9', slug: 'py-5-9-lab', ten: ['Lab: merge twelve branch files into one trustworthy table', 'Lab: gộp mười hai tệp chi nhánh thành một bảng tin được'],
  h2: ['Every month end somebody copies twelve files into one; today it is your program', 'Cuối tháng nào cũng có người chép mười hai tệp vào một; hôm nay là chương trình của bạn'],
  moTa: 'Lab chương 5: đọc cả thư mục CSV và Excel lộn xộn, tìm tiêu đề, làm sạch, loại dòng hỏng kèm lý do, tệp hỏng không làm dừng cả lượt, ghi kết quả trọn vẹn, chạy lại ra cùng kết quả.',
  lead: ['This is the most frequent automation in real offices, and the first job that customers give to a new engineer. It uses everything of the chapter. Time: 2 hours. The program below makes a folder with seven tables that stand for the twelve: each of them has a disease that you will meet again.', 'Đây là việc tự động hoá hay gặp nhất ở văn phòng thật, và là việc đầu tiên khách hàng giao cho kỹ sư mới. Nó dùng tới mọi thứ trong chương. Thời gian: 2 giờ. Chương trình bên dưới tạo một thư mục có bảy bảng đại diện cho mười hai tệp: mỗi tệp mang một căn bệnh mà bạn sẽ còn gặp lại.'],
  khoi: [
    h('The inbox', 'Thư mục nhận tệp'),
    ma('python', TAO, 'make_inbox.py'),
    h('The task', 'Đề bài'),
    ol(['Read every `.csv` and `.xlsx` below `inbox`, in alphabetical order; the ending may be written in capital letters. Other files get a log line “ignored”. Find the header by the names of the columns; the branches do not agree on one name.', 'Đọc mọi tệp `.csv` và `.xlsx` trong `inbox` theo thứ tự chữ cái; đuôi tệp có thể viết hoa. Tệp khác thì ghi một dòng log “ignored”. Tìm dòng tiêu đề theo tên cột; các chi nhánh mỗi nơi đặt một kiểu.'],
      ['A row is good when the code looks like `SM-101`, the day is a real day of December 2026, the amount is clear (Lesson 1.4) and at least 1,000 dong (Lesson 5.8), and the code was not seen before, also not in another file.', 'Một dòng là tốt khi mã có dạng `SM-101`, ngày là ngày có thật trong tháng 12/2026, số tiền rõ ràng (Bài 1.4) và từ 1.000 đồng trở lên (Bài 5.8), và mã chưa gặp trước đó, kể cả ở tệp khác.'],
      ['Empty rows and total rows (no day and no order code) are only counted.', 'Dòng trống và dòng tổng (không có ngày, không có mã đơn) thì chỉ đếm.'],
      ['Write `orders.csv` with `file, code, day, amount` and `rejected.csv` with `file, row, reason, original`. The row number is the one that people see in Excel.', 'Ghi `orders.csv` gồm `file, code, day, amount` và `rejected.csv` gồm `file, row, reason, original`. Số dòng là số mà người ta thấy trong Excel.'],
      ['A file that cannot be read (not Excel, not UTF-8), or that has no such header, gets one line in `rejected.csv`; all others are still processed.', 'Tệp không đọc được (không phải Excel, không phải UTF-8), hoặc không có tiêu đề như vậy, thì có một dòng trong `rejected.csv`; các tệp khác vẫn được xử lý.'],
      ['One log line per file, a check with `assert` that no row got lost, results written with a `.part` file. A second run gives exactly the same two files.', 'Mỗi tệp một dòng log, một phép kiểm `assert` rằng không mất dòng nào, kết quả ghi qua tệp `.part`. Chạy lần hai cho ra đúng hai tệp y hệt.']),
    ul(['A broken `.xlsx` raises `BadZipFile` (from the module `zipfile`), because an Excel file is a zip archive inside. While somebody has `hanoi.xlsx` open, Excel puts a small file `~$hanoi.xlsx` next to it; ignore names that begin with `~$`.', 'Tệp `.xlsx` hỏng ném `BadZipFile` (trong module `zipfile`), vì bên trong tệp Excel là một kho nén zip. Khi có người đang mở `hanoi.xlsx`, Excel đặt cạnh đó một tệp nhỏ `~$hanoi.xlsx`; hãy bỏ qua tên bắt đầu bằng `~$`.'], ['Rows of a file may be shorter than the header. Fill them up with empty cells before you take one.', 'Dòng trong tệp có thể ngắn hơn dòng tiêu đề. Hãy thêm ô trống vào trước khi lấy ô.']),
    o('Suggested order: 1. print the rows of every file, 2. find the headers, 3. check one row, 4. the loop with the three piles, 5. writing. Keep the parts in separate files as in the solution: reading, cleaning, merging.', 'Thứ tự gợi ý: 1. in các dòng của từng tệp, 2. tìm tiêu đề, 3. kiểm một dòng, 4. vòng lặp với ba chồng, 5. ghi ra. Tách thành các tệp riêng như trong lời giải: đọc, làm sạch, gộp.'),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['The four good orders and the sum are right', 'Đúng bốn đơn tốt và đúng tổng'], '3'], [['Every rejected row has file, row number, reason and original text', 'Dòng bị loại nào cũng có tên tệp, số dòng, lý do và nguyên văn'], '3'], [['The three useless files do not stop the others', 'Ba tệp hỏng không làm dừng các tệp khác'], '1'], [['The counting is checked, results are written through a `.part` file', 'Có kiểm phép đếm, kết quả ghi qua tệp `.part`'], '1'], [['A second run gives the same files', 'Chạy lần hai cho ra cùng hai tệp'], '1'], [['Reading, cleaning and merging can be changed separately', 'Đọc, làm sạch và gộp sửa riêng từng phần được'], '1']),
    giai(LAB, p('Why does the duplicate `SM-101` win in Hanoi and lose in the south? Because the files are read in alphabetical order, and that is a decision, not an accident: without `sorted` it could be the other way round tomorrow. Whether “the first one wins” is right, only the office can say. That question belongs into your first conversation with the customer.', 'Vì sao mã trùng `SM-101` được nhận ở Hà Nội mà bị loại ở miền Nam? Vì tệp được đọc theo thứ tự chữ cái, và đó là một quyết định chứ không phải tình cờ: không có `sorted` thì ngày mai có thể ngược lại. Còn “cái đầu tiên được nhận” có đúng không thì chỉ văn phòng mới trả lời được. Câu hỏi đó phải có trong buổi nói chuyện đầu tiên với khách.')),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Write `orders.xlsx` with formats instead of the CSV (Lesson 5.7).', 'Ghi `orders.xlsx` có định dạng thay cho CSV (Bài 5.7).'], ['Move finished files into a folder `done`, and only when both results are written.', 'Chuyển các tệp đã xong vào thư mục `done`, và chỉ chuyển khi cả hai kết quả đã ghi xong.'], ['Send yourself real files: ask somebody in an office for two old, harmless tables and run your program on them.', 'Thử với tệp thật: xin ai đó làm văn phòng hai bảng cũ, không có thông tin nhạy cảm, rồi cho chương trình của bạn chạy.']),
  ],
  chot: [['One broken file is a line in the report, not the end of the run.', 'Một tệp hỏng là một dòng trong báo cáo, không phải là dấu chấm hết của cả lượt.'], ['A rejected row with file, number and reason can be corrected in a minute.', 'Dòng bị loại có tên tệp, số dòng và lý do thì sửa mất một phút.'], ['Fixed order in, same result out.', 'Vào theo thứ tự cố định thì ra cùng một kết quả.']],
});

const B10 = quiz({
  so: '5.10', slug: 'py-5-10-quiz', ten: ['Chapter 5 quiz', 'Kiểm tra Chương 5'],
  moTa: '10 câu: except trần, raise from, with khi có lỗi, ghi tệp dở dang, chữ vỡ, BOM, số 0 ở đầu mã trong Excel, biến môi trường là chuỗi, giờ UTC và ngày báo cáo, ba chồng dữ liệu.',
  lead: ['Ten situations about errors, files, tables, logs and dates.', 'Mười tình huống về lỗi, tệp, bảng tính, log và ngày giờ.'],
  tuKiem: [['I never write except without a name.', 'Tôi không bao giờ viết except mà không kèm tên lỗi.'], ['I read CSV and Excel with one function, everything as text first.', 'Tôi đọc CSV và Excel bằng một hàm, trước hết tất cả thành chuỗi.'], ['I can prove that no row got lost.', 'Tôi chứng minh được không mất dòng nào.'], ['I know where the zone of a time comes from.', 'Tôi biết múi giờ của một thời điểm lấy từ đâu.']],
  vt: [2, 0, 3, 1, 0, 2, 1, 3, 2, 0],
  cau: [
    [['A report shows 0 for every price since yesterday, no error anywhere. The code: try: return prcies[name] / except: return 0. What happened?', 'Từ hôm qua báo cáo hiện giá nào cũng 0, không thấy lỗi ở đâu. Mã là: try: return prcies[name] / except: return 0. Chuyện gì đã xảy ra?'], [['The empty except also catches the NameError of a typing mistake', 'except trống bắt luôn cả NameError do gõ sai'], ['The dict of prices was empty when the program started this morning', 'Dict giá đang rỗng lúc chương trình khởi động sáng nay'], ['Python returns 0 for unknown names', 'Python trả về 0 cho cái tên không biết'], ['return inside try is ignored', 'return nằm trong try bị bỏ qua']], ['A bare except hides your own bugs as well. With except KeyError the program would have stopped at the first call and named the line.', 'except trần giấu cả lỗi của chính bạn. Viết except KeyError thì chương trình đã dừng ngay lời gọi đầu tiên và chỉ đúng dòng.']],
    [['What does “raise ConfigError("port must be a number") from e” add, compared with the same line without from e?', 'So với cùng dòng đó mà không có from e, “raise ConfigError("port must be a number") from e” thêm được gì?'], [['It records the first error as the cause, on purpose', 'Ghi rõ lỗi đầu tiên là nguyên nhân, một cách có chủ ý'], ['It repairs the first error and then goes on with the next line', 'Sửa lỗi đầu tiên rồi chạy tiếp dòng kế'], ['It hides the first error from the reader', 'Giấu lỗi đầu tiên khỏi người đọc'], ['It raises both errors one after the other', 'Ném lần lượt cả hai lỗi']], ['The traceback then says “was the direct cause”. Hiding is from None. Without from, Python only notes that another error was being handled.', 'Khi đó traceback ghi “was the direct cause”. Muốn giấu thì dùng from None. Không có from thì Python chỉ ghi chú rằng lúc ấy đang xử lý một lỗi khác.']],
    [['An error happens inside “with open(p) as f:”. Is the file closed?', 'Lỗi xảy ra bên trong “with open(p) as f:”. Tệp có được đóng không?'], [['Yes, before the error travels on', 'Có, trước khi lỗi đi tiếp'], ['Only if there is an except around it', 'Chỉ khi bên ngoài có except'], ['No, not until the program ends', 'Không, phải đợi chương trình kết thúc'], ['Yes, and the error disappears with it', 'Có, và lỗi cũng biến mất theo']], ['That is the whole promise of with: the exit part always runs. It does not swallow the error.', 'Đó là toàn bộ lời hứa của with: phần ra luôn chạy. Nó không nuốt lỗi.']],
    [['The nightly report is sometimes cut off in the middle when the program dies. What prevents that people ever see such a file?', 'Báo cáo chạy đêm đôi khi bị cụt giữa chừng khi chương trình chết. Làm sao để không ai phải thấy một tệp như vậy?'], [['Write to a second file and rename it at the end', 'Ghi vào tệp thứ hai rồi cuối cùng đổi tên'], ['Open the file with mode "a" instead of "w", so that nothing is deleted', 'Mở tệp bằng chế độ "a" thay cho "w", để không xoá gì'], ['Write each line twice', 'Ghi mỗi dòng hai lần'], ['Close the file after every line', 'Đóng tệp sau mỗi dòng']], ['os.replace swaps the name in one step, so readers see the old file or the complete new one. With "a" you would have the old and half of the new one in the same file.', 'os.replace đổi tên trong một bước, nên người đọc thấy tệp cũ hoặc tệp mới trọn vẹn. Dùng "a" thì tệp chứa cả bản cũ lẫn nửa bản mới.']],
    [['A name appears as “LÃª Thá»‹ Hoa”. What is the right step?', 'Một cái tên hiện thành “LÃª Thá»‹ Hoa”. Bước nào đúng?'], [['Read the file again with encoding="utf-8"', 'Đọc lại tệp với encoding="utf-8"'], ['Replace the strange letters one after the other', 'Thay từng ký tự lạ'], ['Ask the sender to write names without Vietnamese accents from now on', 'Yêu cầu bên gửi từ nay viết tên không dấu'], ['Read the file again with encoding="cp1252"', 'Đọc lại tệp với encoding="cp1252"']], ['The bytes are fine, they are UTF-8, but they were read with the Western table cp1252. Two or three strange signs for each Vietnamese letter are the sign of it.', 'Byte vẫn ổn, đó là UTF-8, nhưng bị đọc bằng bảng Tây Âu cp1252. Mỗi chữ Việt hiện thành hai, ba ký hiệu lạ chính là dấu hiệu.']],
    [['csv.DictReader reads a file from Excel. row["code"] raises a KeyError, although the first column is called code. What is it?', 'csv.DictReader đọc tệp xuất từ Excel. row["code"] báo KeyError dù cột đầu tên là code. Vì sao?'], [['An invisible mark in front of the first name; read with utf-8-sig', 'Có dấu vô hình đứng trước tên cột đầu; hãy đọc bằng utf-8-sig'], ['DictReader starts counting its columns at the second one', 'DictReader đếm cột bắt đầu từ cột thứ hai'], ['Excel writes column names in capital letters', 'Excel ghi tên cột bằng chữ hoa'], ['The file has too many rows', 'Tệp có quá nhiều dòng']], ['The key is "\\ufeffcode". print(ascii(...)) makes it visible, encoding="utf-8-sig" removes it.', 'Khoá thật ra là "\\ufeffcode". print(ascii(...)) làm nó hiện ra, encoding="utf-8-sig" bỏ nó đi.']],
    [['Order codes such as 007 must survive in Excel. How do you deliver them?', 'Mã đơn kiểu 007 phải còn nguyên trong Excel. Bạn giao tệp thế nào?'], [['As .xlsx with the codes as text cells', 'Tệp .xlsx, mã nằm trong ô kiểu chữ'], ['As CSV, because CSV knows no numbers', 'Tệp CSV, vì CSV không có khái niệm số'], ['As CSV with the codes in quotation marks, which Excel respects', 'Tệp CSV, mã đặt trong nháy kép, Excel sẽ tôn trọng'], ['As .xlsx with the codes as whole numbers', 'Tệp .xlsx, mã là số nguyên']], ['Opening a CSV, Excel guesses, and 007 becomes 7, with or without quotation marks. In an .xlsx file every cell carries its type.', 'Mở CSV thì Excel đoán, và 007 thành 7, có nháy hay không cũng vậy. Trong tệp .xlsx, ô nào cũng mang theo kiểu của nó.']],
    [['The server was started with DEBUG=false. What does “if os.environ.get("DEBUG"):” do?', 'Máy chủ khởi động với DEBUG=false. “if os.environ.get("DEBUG"):” làm gì?'], [['It runs the block, the text "false" is not empty', 'Chạy khối, vì chuỗi "false" không rỗng'], ['It skips the block, Python converts the value to False', 'Bỏ qua khối, vì Python đổi giá trị thành False'], ['It raises a ValueError', 'Báo ValueError'], ['It skips the block, get returns None', 'Bỏ qua khối, vì get trả về None']], ['The environment holds texts only. Compare: value.lower() in ("1", "true", "yes").', 'Môi trường chỉ chứa chuỗi. Hãy so: value.lower() in ("1", "true", "yes").']],
    [['An order was delivered at 2026-12-31T18:30:00Z. In which report of the Vietnamese office does it belong?', 'Một đơn giao lúc 2026-12-31T18:30:00Z. Nó thuộc báo cáo nào của văn phòng ở Việt Nam?'], [['January 2027, it was 01:30 there', 'Tháng 1/2027, vì ở đó là 01:30'], ['December 2026, the date in the text decides', 'Tháng 12/2026, ngày ghi trong chuỗi quyết định'], ['In both, to be on the safe side', 'Cả hai, cho chắc'], ['December 2026, because in Vietnam it was still 11:30 in the morning', 'Tháng 12/2026, vì ở Việt Nam mới 11:30 trưa']], ['Z means UTC, Vietnam is seven hours ahead. Convert with astimezone first, then take the date.', 'Z nghĩa là UTC, Việt Nam đi trước bảy tiếng. Đổi bằng astimezone trước rồi mới lấy ngày.']],
    [['The import reports 118 good rows and 2 bad ones; the file has 125 rows. What do you do first?', 'Lượt nhập báo 118 dòng tốt và 2 dòng hỏng; tệp có 125 dòng. Việc đầu tiên bạn làm là gì?'], [['Find out where the other 5 rows went', 'Tìm xem 5 dòng kia đi đâu'], ['Send the report, 118 is nearly everything', 'Gửi báo cáo, 118 là gần đủ rồi'], ['Run the import again and hope for 120', 'Chạy lại và mong ra 120'], ['Add the 5 rows to the bad pile without a reason', 'Cho 5 dòng đó vào chồng hỏng, không ghi lý do']], ['Perhaps they are empty rows and totals, perhaps a silent continue. good + bad + skipped must equal all rows, and the program should check it itself with an assert.', 'Có thể đó là dòng trống và dòng tổng, cũng có thể là một chữ continue im lặng. tốt + hỏng + bỏ qua phải bằng tổng số dòng, và chương trình nên tự kiểm bằng một câu assert.']],
  ],
});

export default [B9, B10];
