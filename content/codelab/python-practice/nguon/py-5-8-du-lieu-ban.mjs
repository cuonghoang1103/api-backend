/** 5.8 — ký tự ẩn, dấu hiệu Excel đổi giá trị, ba chồng. */
import { ham, modun } from './_py.mjs';

const MA = `import unicodedata

INVISIBLE = "\\u200b\\u200c\\u200d\\u2060\\ufeff"


def clean(text):
    text = unicodedata.normalize("NFC", text)
    text = "".join(ch for ch in text if ch not in INVISIBLE)
    return " ".join(text.split())


def match(wanted, found):
    ours = {}
    for text in found:
        ours.setdefault(clean(text).casefold(), text)
    return {text: ours.get(clean(text).casefold()) for text in wanted}
`;
const D1 = ham({
  ten: ['Equal on the screen, different for the computer', 'Nhìn giống nhau, máy lại bảo khác'], kho: 'EASY', phut: 15,
  mo: ['The office is sure: “the customer is in the list, I can see her!” The program does not find her.', 'Văn phòng quả quyết: “khách có trong danh sách mà, tôi nhìn thấy đây này!” Còn chương trình thì không tìm ra.'],
  yeu: [['`clean(text)`: normal form NFC, without the characters `\\u200b \\u200c \\u200d \\u2060 \\ufeff`, and every run of white space (also `\\u00a0` and line ends) as one space, none at the ends.', '`clean(text)`: dạng chuẩn NFC, bỏ các ký tự `\\u200b \\u200c \\u200d \\u2060 \\ufeff`, mọi đoạn khoảng trắng (kể cả `\\u00a0` và xuống dòng) thành một dấu cách, hai đầu không có dấu cách.'], ['`match(wanted, found)` compares two lists of names after cleaning, without regard to capital letters. It returns a dict: each text of `wanted` → the **original** text in `found`, or `None`.', '`match(wanted, found)` so hai danh sách tên sau khi làm sạch, không phân biệt hoa thường. Trả về dict: mỗi chuỗi trong `wanted` → chuỗi **nguyên gốc** trong `found`, hoặc `None`.'], ['If several texts in `found` are the same name, the first one counts.', 'Nếu trong `found` có nhiều chuỗi cùng một tên thì lấy chuỗi đầu tiên.']],
  dau: `def clean(text):
    return text.strip()


def match(wanted, found):
    return {text: text if text in found else None for text in wanted}
`,
  giai: MA,
  ca: [['clean("  SM-\\u200b001\\u00a0 \\n x")', null, { mong: "'SM-001 x'" }], ['match(["Lê Thị Hoa", "An"], ["LÊ  THỊ HOA", "Bình"])', null, { mong: "{'Lê Thị Hoa': 'LÊ  THỊ HOA', 'An': None}" }], ['clean("Hue\\u0302\\u0301") == "Hu\\u1ebf", len(clean("Hue\\u0302\\u0301"))', ['letters and accents in pieces', 'chữ và dấu nằm rời'], { mong: '(True, 3)' }], ['ascii(match(["Huế"], ["\\ufeffHue\\u0302\\u0301\\u00a0"])["Huế"])', ['the original comes back', 'trả về bản gốc']], ['match(["an"], ["AN", "An ", "an"])', ['the first of several', 'chuỗi đầu trong nhiều chuỗi'], { mong: "{'an': 'AN'}" }], ['[clean(""), clean("\\u200b"), clean("a\\tb")]', ['nothing left', 'không còn gì']], ['match(["Đỗ Huy"], ["ĐỖ HUY", "Do Huy"])', ['accents stay important', 'dấu vẫn phải khớp']]],
  an: 4,
  goiY: [['`text.split()` without an argument already knows `\\u00a0`, tabs and line ends.', '`text.split()` không đối số vốn đã biết `\\u00a0`, tab và xuống dòng.'], ['Build a dict “cleaned → original” once, and look up in it.', 'Dựng một lần dict “đã làm sạch → bản gốc”, rồi tra trong đó.']],
  loi: [['`strip()` only: the character in the middle of the code stays.', 'Chỉ `strip()`: ký tự nằm giữa mã vẫn còn.'], ['Removing accents to find more: “Hòa” and “Hoa” are two customers.', 'Bỏ dấu để tìm được nhiều hơn: “Hòa” và “Hoa” là hai khách khác nhau.']],
  gt: ['Compare cleaned texts, show the original ones. The dict makes the search fast as well: one pass over each list instead of comparing each with each.', 'So bằng chuỗi đã làm sạch, hiện ra chuỗi gốc. Dict còn làm việc tìm nhanh hơn: mỗi danh sách đi qua một lần, không phải so từng cặp.'],
  kn: ['unicodedata', 'NFC', 'casefold'],
  sai: [['chỉ strip', MA.replace('" ".join(text.split())', 'text.strip()')], ['không NFC', MA.replace('unicodedata.normalize("NFC", text)', 'text')], ['không bỏ ký tự ẩn', MA.replace(/    text = "".*\n/, '')], ['trả bản sạch', MA.replace('casefold(), text)', 'casefold(), clean(text))')], ['lấy cái cuối', MA.replace('ours.setdefault(clean(text).casefold(), text)', 'ours[clean(text).casefold()] = text')], ['phân biệt hoa thường', MA.replaceAll('.casefold()', '')], ['bỏ dấu', MA.replace('return " ".join(text.split())', 'text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))\n    return " ".join(text.split())')]],
  dung: [['lower và vòng lặp', `import re\nimport unicodedata\n\n\ndef clean(text):\n    text = re.sub("[\\u200b-\\u200d\\u2060\\ufeff]", "", text)\n    text = re.sub(r"\\s+", " ", text).strip()\n    return unicodedata.normalize("NFC", text)\n\n\ndef match(wanted, found):\n    out = {}\n    for w in wanted:\n        out[w] = None\n        for f in found:\n            if clean(f).lower() == clean(w).lower():\n                out[w] = f\n                break\n    return out\n`]],
});

const NGHI = `from datetime import date


def doubts(cells):
    found = []
    dates = [number for number, (day, _) in enumerate(cells, 1) if isinstance(day, date)]
    if 0 < len(dates) < len(cells):
        found.append("mixed days")
    real = [day for day, _ in cells if isinstance(day, date)]
    if len(real) > 1 and len({day.day for day in real}) == 1 and len(set(real)) > 1:
        found.append("day and month swapped?")
    for number, (_, amount) in enumerate(cells, start=1):
        if isinstance(amount, (int, float)) and (amount < 1000 or amount % 1):
            found.append(f"row {number}: amount {amount}")
    return found
`.replace('    dates = [number for number, (day, _) in enumerate(cells, 1) if isinstance(day, date)]\n    if 0 < len(dates) < len(cells):\n        found.append("mixed days")\n    real = [day for day, _ in cells if isinstance(day, date)]\n', '    real = [day for day, _ in cells if isinstance(day, date)]\n    if 0 < len(real) < len(cells):\n        found.append("mixed days")\n').replace('    if len(real) > 1 and len({day.day for day in real}) == 1 and len(set(real)) > 1:', '    if len(set(real)) > 1 and len({day.day for day in real}) == 1:');
const D2 = ham({
  ten: ['Did Excel change this table?', 'Excel có đổi bảng này không?'], kho: 'MEDIUM', phut: 20,
  mo: ['On a computer with US settings `135.000` became the number 135 and `03/12/2026` became 12 March. No program can turn it back, but yours can notice it and ask before 200 wrong rows are booked.', 'Trên máy để vùng kiểu Mỹ, `135.000` đã thành số 135 và `03/12/2026` đã thành ngày 12 tháng 3. Không chương trình nào đổi ngược lại được, nhưng chương trình của bạn có thể nhận ra và hỏi trước khi 200 dòng sai được ghi sổ.'],
  yeu: [['`doubts(cells)` receives `(day, amount)` for each row, as `openpyxl` delivers them: days are `date` objects or texts, amounts are numbers or texts. It returns a list of doubts, in this order:', '`doubts(cells)` nhận `(ngày, số tiền)` của từng dòng, đúng như `openpyxl` đưa ra: ngày là đối tượng `date` hoặc chuỗi, số tiền là số hoặc chuỗi. Hàm trả về list các điều đáng ngờ, theo thứ tự này:'], ['`mixed days` if some days are dates and others are not.', '`mixed days` nếu có ngày là `date` mà có ngày thì không.'], ['`day and month swapped?` if there are at least two **different** dates and all have the same day of the month (12/3, 12/4, 12/5).', '`day and month swapped?` nếu có ít nhất hai ngày `date` **khác nhau** mà tất cả trùng số ngày trong tháng (12/3, 12/4, 12/5).'], ['`row 2: amount 135` for each amount that is a **number** below 1,000 or with a fraction. Texts are not judged here.', '`row 2: amount 135` cho mỗi số tiền là **số** mà nhỏ hơn 1.000 hoặc có phần lẻ. Chuỗi thì không xét ở đây.']],
  dau: `from datetime import date


def doubts(cells):
    found = []
    for number, (day, amount) in enumerate(cells):
        if amount < 1000:
            found.append(f"row {number}: amount {amount}")
    return found
`,
  giai: NGHI,
  ca: [['doubts([(date(2026, 3, 12), 135), ("25/12/2026", "1.250.000"), (date(2026, 4, 12), 45000)])', null, { truoc: 'from datetime import date', mong: "['mixed days', 'day and month swapped?', 'row 1: amount 135']" }], ['doubts([(date(2026, 12, 3), 135000), (date(2026, 12, 4), 1000)])', ['a healthy table', 'bảng lành lặn'], { truoc: 'from datetime import date', mong: '[]' }], ['doubts([(date(2026, 12, 3), 12345.6), (date(2026, 12, 4), 999)])', ['a fraction and a small number', 'số lẻ và số nhỏ'], { truoc: 'from datetime import date' }], ['doubts([(date(2026, 12, 3), 5000), (date(2026, 12, 3), 5000)])', ['twice the same day is normal', 'hai lần cùng một ngày là bình thường'], { truoc: 'from datetime import date', mong: '[]' }], ['doubts([("03/12/2026", "135"), ("04/12/2026", "50")])', ['only texts', 'toàn chuỗi']], ['doubts([]), doubts([(date(2026, 3, 12), 5000)])', ['nothing and one row', 'không có gì và một dòng'], { truoc: 'from datetime import date' }], ['doubts([(date(2026, 3, 12), 5000.0), (date(2026, 4, 12), 5000), (date(2026, 5, 13), 5000)])', ['one other day clears the suspicion', 'một ngày khác là hết nghi'], { truoc: 'from datetime import date' }]],
  an: 4,
  goiY: [['`isinstance(day, date)` tells dates from texts.', '`isinstance(day, date)` phân biệt ngày với chuỗi.'], ['A set shows how many **different** values there are: `len({d.day for d in days})`.', 'Set cho biết có bao nhiêu giá trị **khác nhau**: `len({d.day for d in days})`.'], ['`amount % 1` is 0 for whole numbers.', '`amount % 1` bằng 0 với số nguyên.']],
  loi: [['Comparing a text with 1000: TypeError.', 'So chuỗi với 1000: TypeError.'], ['Repairing it at once with `amount * 1000`: a real 500 dong becomes half a million.', 'Sửa luôn bằng `amount * 1000`: 500 đồng thật thành nửa triệu.']],
  gt: ['One cell proves nothing, a column does. The function collects reasons and leaves the decision to people: it does not change a single value.', 'Một ô không chứng minh được gì, cả cột thì có. Hàm chỉ gom lý do và để con người quyết định: không đổi giá trị nào cả.'],
  kn: ['isinstance', 'set', 'data quality'],
  sai: [['số dòng từ 0', NGHI.replace('start=1', 'start=0')], ['không xét số lẻ', NGHI.replace(' or amount % 1', '')], ['<= 1000', NGHI.replace('< 1000', '<= 1000')], ['cùng ngày cũng nghi', NGHI.replace('len(set(real)) > 1', 'len(real) > 1')], ['toàn chuỗi cũng mixed', NGHI.replace('0 < len(real) < len(cells)', 'len(real) < len(cells)')], ['một ngày cũng nghi', NGHI.replace('len(set(real)) > 1 and ', '')], ['không xét ngày', NGHI.replace(/    if len\(set\(real\)\).*\n.*\n/, '')]],
  dung: [['đếm bằng vòng lặp', `from datetime import date\n\n\ndef doubts(cells):\n    out = []\n    kinds = {isinstance(d, date) for d, _ in cells}\n    if len(kinds) == 2:\n        out.append("mixed days")\n    days = sorted({d for d, _ in cells if isinstance(d, date)})\n    if len(days) >= 2 and all(d.day == days[0].day for d in days):\n        out.append("day and month swapped?")\n    n = 0\n    for _, a in cells:\n        n += 1\n        if type(a) in (int, float):\n            if a < 1000 or a != int(a):\n                out.append(f"row {n}: amount {a}")\n    return out\n`]],
});
export default modun('py-5-8-du-lieu-ban', '5.8 Dirty data', [D1, D2]);
