/** 5.6 — ngày giờ, múi giờ, module re. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['search, match, fullmatch, findall', 'search, match, fullmatch, findall'], kho: 'EASY', phut: 8,
  mo: ['Four functions, four different questions. Say what each one answers.', 'Bốn hàm, bốn câu hỏi khác nhau. Hãy nói mỗi hàm trả lời gì.'],
  chuanBi: 'import re\n\ntext = "SM-12 and SM-7"\n',
  cau: [
    ['re.search(r"\\d+", text)[0]', ['The first place, wherever it stands.', 'Chỗ đầu tiên, đứng ở đâu cũng được.']],
    ['re.findall(r"SM-(\\d+)", text)', ['With one group `findall` returns the groups, not the whole matches.', 'Có một nhóm thì `findall` trả về nhóm đó, không phải cả đoạn khớp.']],
    ['bool(re.match(r"SM", text)), bool(re.fullmatch(r"SM", text))', ['`match` looks at the beginning, `fullmatch` at the whole text.', '`match` xét phần đầu, `fullmatch` xét cả chuỗi.']],
    ['re.search(r"XY", text) is None', ['No hit gives `None`, not an error.', 'Không tìm thấy thì cho `None`, không báo lỗi.']],
    ['re.sub(r"\\d", "#", text)', ['Every single digit is replaced.', 'Từng chữ số một bị thay.']],
    ['re.search(r"XY", text)[0]', ['`None[0]` is a TypeError.', '`None[0]` là TypeError.']],
  ],
  goiY: [['`\\d` is one digit, `\\d+` as many as possible.', '`\\d` là một chữ số, `\\d+` là nhiều nhất có thể.'], ['Parentheses change what `findall` returns.', 'Dấu ngoặc làm đổi thứ mà `findall` trả về.']],
  loi: [['Using `match` to check input: `SM-12; DROP` passes.', 'Dùng `match` để kiểm đầu vào: `SM-12; DROP` vẫn lọt.'], ['Taking `[0]` without asking whether there is a match.', 'Lấy `[0]` mà không hỏi có khớp hay không.']],
  kn: ['re'],
});

const VN = `import re
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

OFFICE = ZoneInfo("Asia/Ho_Chi_Minh")
DAY = re.compile(r"(\\d{1,2})/(\\d{1,2})/(\\d{4})(?: (\\d{1,2}):(\\d\\d))?")


def moment_of(text):
    text = text.strip()
    m = DAY.fullmatch(text)
    try:
        if m:                                    # typed by people: their clock
            day, month, year, *clock = [int(part or 0) for part in m.groups()]
            return datetime(year, month, day, *clock, tzinfo=OFFICE)
        moment = datetime.fromisoformat(text)    # from a machine
    except ValueError:
        return None
    return moment if moment.tzinfo else None


def report_day(moment):
    return moment.astimezone(OFFICE).date().isoformat()


def month_borders(year, month):
    first = datetime(year, month, 1, tzinfo=OFFICE)
    after = (first + timedelta(days=32)).replace(day=1)
    return first, after
`;
const D2 = ham({
  ten: ['Which day does this order belong to?', 'Đơn này thuộc ngày nào?'], kho: 'MEDIUM', phut: 25, can: ['tzdata'],
  mo: ['The server writes moments in UTC, the branches type the time of their clock. The report counts Vietnamese days.', 'Máy chủ ghi thời điểm theo UTC, chi nhánh gõ giờ trên đồng hồ của họ. Báo cáo đếm theo ngày Việt Nam.'],
  yeu: [['`moment_of(text)` returns a `datetime` **with** a zone. It accepts `23/12/2026 7:05` and `23/12/2026` (midnight), both Vietnamese time, and the machine form `2026-12-23T17:30:00Z` with its zone.', '`moment_of(text)` trả về `datetime` **có** múi giờ. Hàm nhận `23/12/2026 7:05` và `23/12/2026` (0 giờ), cả hai theo giờ Việt Nam, và dạng của máy `2026-12-23T17:30:00Z` có kèm múi giờ.'], ['Everything else gives `None`: impossible days, and machine texts **without** a zone, because nobody knows whose clock they mean.', 'Mọi thứ khác cho `None`: ngày không có thật, và chuỗi của máy mà **không** có múi giờ, vì không ai biết đó là đồng hồ của ai.'], ['`report_day(moment)` returns the Vietnamese day as `2026-12-24`.', '`report_day(moment)` trả về ngày theo giờ Việt Nam, dạng `2026-12-24`.'], ['`month_borders(year, month)` returns the first moment of the month and the first moment of the next month, in Vietnamese time.', '`month_borders(year, month)` trả về thời điểm đầu tiên của tháng và thời điểm đầu tiên của tháng sau, theo giờ Việt Nam.']],
  dau: `from datetime import datetime


def moment_of(text):
    return datetime.fromisoformat(text)


def report_day(moment):
    return moment.date().isoformat()


def month_borders(year, month):
    return datetime(year, month, 1), datetime(year, month + 1, 1)
`,
  giai: VN,
  ca: [['report_day(moment_of("2026-12-23T17:30:00Z"))', ['half past midnight in Vietnam', 'nửa đêm rưỡi ở Việt Nam'], { mong: "'2026-12-24'" }], ['moment_of("23/12/2026 7:05").isoformat()', null, { mong: "'2026-12-23T07:05:00+07:00'" }], ['moment_of("5/1/2027").isoformat()', ['only a day', 'chỉ có ngày']], ['[moment_of(t) for t in ("31/02/2026", "2026-12-23T17:30:00", "tomorrow", "", "23/12/2026 25:00", "23/12/2026x")]', ['not clear enough', 'không đủ rõ'], { mong: '[None, None, None, None, None, None]' }], ['[m.isoformat() for m in month_borders(2026, 12)]', ['over the end of the year', 'qua năm mới'], { mong: "['2026-12-01T00:00:00+07:00', '2027-01-01T00:00:00+07:00']" }], ['(moment_of("2026-12-23T19:30:00+02:00") == moment_of("24/12/2026 0:30"), report_day(moment_of("2026-12-23T19:30:00+02:00")))', ['another zone, the same moment', 'múi giờ khác, cùng một thời điểm']], ['[start <= moment_of("2026-12-31T17:00:00Z") < end for start, end in (month_borders(2026, 12), month_borders(2027, 1))]', ['the first moment of the new year', 'thời điểm đầu tiên của năm mới']], ['moment_of(" 23/12/2026 ") is not None', ['spaces around it', 'có dấu cách ở hai đầu']]],
  an: 4,
  goiY: [['`datetime(…, tzinfo=OFFICE)` says “this clock hangs in Vietnam”; `astimezone(OFFICE)` calculates.', '`datetime(…, tzinfo=OFFICE)` nghĩa là “đồng hồ này treo ở Việt Nam”; `astimezone(OFFICE)` là đổi giờ.'], ['`datetime(2026, 2, 31)` raises a ValueError by itself.', '`datetime(2026, 2, 31)` tự ném ValueError.'], ['The first day plus 32 days lies in the next month; then `replace(day=1)`.', 'Ngày đầu cộng 32 ngày thì rơi vào tháng sau; rồi `replace(day=1)`.']],
  loi: [['`moment.replace(tzinfo=OFFICE)` for a UTC moment: seven hours wrong.', '`moment.replace(tzinfo=OFFICE)` cho thời điểm UTC: sai bảy tiếng.'], ['`month + 1` in December is month 13.', '`month + 1` ở tháng 12 là tháng 13.'], ['Guessing the zone of `2026-12-23T17:30:00`: the report is right by day and wrong by night.', 'Đoán múi giờ của `2026-12-23T17:30:00`: ban ngày báo cáo đúng, ban đêm thì sai.']],
  gt: ['The zone is attached at the entrance, where one still knows who wrote the text. Behind that every comparison is safe, and the conversion to a Vietnamese day happens in exactly one function.', 'Múi giờ được gắn ngay ở cửa vào, lúc còn biết ai viết chuỗi đó. Từ đó trở đi so sánh nào cũng an toàn, và việc đổi sang ngày Việt Nam chỉ nằm ở đúng một hàm.'],
  kn: ['datetime', 'zoneinfo', 'fullmatch'],
  sai: [['không đổi giờ', VN.replace('moment.astimezone(OFFICE)', 'moment')], ['replace thay astimezone', VN.replace('moment.astimezone(OFFICE)', 'moment.replace(tzinfo=OFFICE)')], ['đoán múi giờ', VN.replace('moment if moment.tzinfo else None', 'moment if moment.tzinfo else moment.replace(tzinfo=OFFICE)')], ['tháng + 1', VN.replace('(first + timedelta(days=32)).replace(day=1)', 'datetime(year, month + 1, 1, tzinfo=OFFICE)')], ['match', VN.replace('DAY.fullmatch', 'DAY.match')], ['không bắt ValueError của ngày', VN.replace('    try:\n        if m: ', '    if m and int(m[2]) > 12:\n        raise ValueError(text)\n    try:\n        if m: ').replace('return None\n    return moment if', 'raise\n    return moment if')], ['không strip', VN.replace('    text = text.strip()\n', '')]],
  dung: [['strptime', `from datetime import datetime, timezone\nfrom zoneinfo import ZoneInfo\n\nVN = ZoneInfo("Asia/Ho_Chi_Minh")\n\n\ndef moment_of(text):\n    text = text.strip()\n    for form in ("%d/%m/%Y %H:%M", "%d/%m/%Y"):\n        try:\n            return datetime.strptime(text, form).replace(tzinfo=VN)\n        except ValueError:\n            pass\n    try:\n        found = datetime.fromisoformat(text)\n    except ValueError:\n        return None\n    if found.tzinfo is None:\n        return None\n    return found.astimezone(timezone.utc)\n\n\ndef report_day(moment):\n    return f"{moment.astimezone(VN):%Y-%m-%d}"\n\n\ndef month_borders(year, month):\n    nxt = (year + 1, 1) if month == 12 else (year, month + 1)\n    return datetime(year, month, 1, tzinfo=VN), datetime(*nxt, 1, tzinfo=VN)\n`]],
});

const RE = `import re

INVOICE = re.compile(r"\\bHD[ -]?(\\d{1,6})\\b", re.IGNORECASE)
AMOUNT = re.compile(r"(?<![\\d.,])(\\d{1,3}(?:[.,]\\d{3})+|\\d{4,})\\s*(?:đ|d|vnđ|vnd)\\b", re.IGNORECASE)
PHONE = re.compile(r"(?<!\\d)0\\d{9}(?!\\d)")


def read_note(text):
    invoices = [int(number) for number in INVOICE.findall(text)]
    amounts = [int(re.sub(r"[.,]", "", number)) for number in AMOUNT.findall(text)]
    amount = amounts[0] if len(amounts) == 1 else None
    return {"invoices": invoices, "amount": amount}


def hide_phones(text):
    return PHONE.sub(lambda m: m[0][:3] + "*****" + m[0][-2:], text)
`.replace(/(AMOUNT = re\.compile\()(r".*")(, re\.IGNORECASE\))/, '$1\n    r"(?<![\\d.,])(\\d{1,3}(?:[.,]\\d{3})+|\\d{4,})"       # 135.000 or 135000\n    r"\\s*(?:vnđ|vnd|đ|d)\\b", re.IGNORECASE)');
const D3 = ham({
  ten: ['Read the text of a bank transfer', 'Đọc nội dung chuyển khoản'], kho: 'MEDIUM', phut: 25,
  mo: ['Customers write what they like into a transfer: “tt HD-12 va hd 7, 135.000d, sdt 0912345678”. The office types it over by hand every day.', 'Khách chuyển khoản muốn ghi gì thì ghi: “tt HD-12 va hd 7, 135.000d, sdt 0912345678”. Ngày nào văn phòng cũng phải gõ lại bằng tay.'],
  yeu: [['`read_note(text)` returns `{"invoices": […], "amount": …}`. Invoices look like `HD12`, `hd-12` or `HD 12` (1 to 6 digits) as a word of its own, and come as numbers in the order of the text.', '`read_note(text)` trả về `{"invoices": […], "amount": …}`. Hoá đơn có dạng `HD12`, `hd-12` hoặc `HD 12` (1 tới 6 chữ số), đứng riêng thành một từ, và trả về dạng số theo thứ tự trong chuỗi.'], ['The amount is a number with groups of three (`135.000`, `1,250,000`) or at least four digits, followed by `đ`, `d`, `vnd` or `vnđ`, with or without a space. If there is no such number or more than one, the amount is `None`: a person decides.', 'Số tiền là số có nhóm ba chữ số (`135.000`, `1,250,000`) hoặc ít nhất bốn chữ số, theo sau là `đ`, `d`, `vnd` hoặc `vnđ`, có hoặc không có dấu cách. Không có số nào như vậy, hoặc có nhiều hơn một, thì số tiền là `None`: để người quyết định.'], ['`hide_phones(text)` turns `0912345678` into `091*****78`. Only numbers of exactly ten digits that begin with 0 are changed.', '`hide_phones(text)` biến `0912345678` thành `091*****78`. Chỉ đổi số có đúng mười chữ số và bắt đầu bằng 0.']],
  dau: `import re


def read_note(text):
    return {"invoices": re.findall(r"HD\\d+", text), "amount": None}


def hide_phones(text):
    return text
`,
  giai: RE,
  ca: [['read_note("tt HD-12 va hd 7, 135.000d, sdt 0912345678")', null, { mong: "{'invoices': [12, 7], 'amount': 135000}" }], ['hide_phones("goi 0912345678 hoac 0987654321")', null, { mong: "'goi 091*****78 hoac 098*****21'" }], ['[read_note(t)["amount"] for t in ("HD1 45000 đ", "HD1 1,250,000 VND", "HD1 135.000VNĐ")]', ['three ways of writing', 'ba cách viết'], { mong: '[45000, 1250000, 135000]' }], ['[read_note(t)["amount"] for t in ("HD1", "HD1 50.000d va 20.000d", "HD1 12.5d", "HD1 135.000")]', ['none, two, unclear, no unit', 'không có, có hai, không rõ, thiếu đơn vị'], { mong: '[None, None, None, None]' }], ['read_note("AHD12 HD1234567 HDX5 chd 9 hd3")', ['not every HD is an invoice', 'không phải HD nào cũng là hoá đơn']], ['hide_phones("tk 00912345678 va 091234567, 1912345678")', ['eleven, nine, and another beginning', 'mười một số, chín số, và số đầu khác']], ['read_note("HD5 HD5 135.000 đồng")', ['twice the same, and the word “đồng”', 'hai lần cùng một số, và chữ “đồng”']]],
  an: 3,
  goiY: [['`\\b` is the border of a word: `\\bHD` does not find `AHD`.', '`\\b` là ranh giới của từ: `\\bHD` không tìm thấy `AHD`.'], ['`(?<!\\d)` means “no digit before”, `(?!\\d)` “no digit behind”.', '`(?<!\\d)` nghĩa là “phía trước không có chữ số”, `(?!\\d)` là “phía sau không có chữ số”.'], ['`(?:…)` groups without appearing in `findall`.', '`(?:…)` gom nhóm mà không hiện ra trong `findall`.']],
  loi: [['Without a border in front, the unclear `1234.567d` gives 234567, a wrong part of a number.', 'Thiếu ranh giới phía trước thì số không rõ ràng `1234.567d` cho ra 234567, một mẩu số sai.'], ['Taking the first of two amounts: the money is booked wrongly without a trace.', 'Lấy số đầu trong hai số tiền: tiền bị ghi sai mà không để lại dấu vết.']],
  gt: ['Each pattern describes one thing and its borders. “More than one hit” is an answer too, and it is `None`: the program does the 95 clear cases, the office the 5 unclear ones. (`đồng` is not in the list, so `135.000 đồng` stays unclear: `đ` is followed by more letters.)', 'Mỗi mẫu tả một thứ và ranh giới của nó. “Tìm thấy hơn một” cũng là một câu trả lời, và đó là `None`: chương trình làm 95 trường hợp rõ, văn phòng làm 5 trường hợp chưa rõ. (`đồng` không có trong danh sách nên `135.000 đồng` vẫn là chưa rõ: sau `đ` còn chữ nữa.)'],
  kn: ['re', 'word boundary', 'lookbehind'],
  sai: [['thiếu ranh giới từ', RE.replace('r"\\bHD', 'r"HD')], ['phân biệt hoa thường', RE.replace('(\\d{1,6})\\b", re.IGNORECASE)', '(\\d{1,6})\\b")')], ['lấy số tiền đầu', RE.replace('amounts[0] if len(amounts) == 1 else None', 'amounts[0] if amounts else None')], ['điện thoại không ranh giới', RE.replace('(?<!\\d)0\\d{9}(?!\\d)', '0\\d{9}')], ['bất kỳ số nào', RE.replace('(\\d{1,3}(?:[.,]\\d{3})+|\\d{4,})', '([\\d.,]+)')], ['không cần đơn vị', RE.replace('r"\\s*(?:vnđ|vnd|đ|d)\\b"', 'r"\\b"')], ['bỏ trùng', RE.replace('for number in INVOICE.findall(text)]', 'for number in dict.fromkeys(INVOICE.findall(text))]')]],
  dung: [['tách từng bước', `import re\n\n\ndef read_note(text):\n    low = text.lower()\n    invoices = []\n    for m in re.finditer(r"(?:^|\\W)hd[- ]?(\\d+)(?!\\w)", low):\n        if len(m[1]) <= 6:\n            invoices.append(int(m[1]))\n    found = []\n    for m in re.finditer(r"([\\d.,]*\\d) ?(đ|d|vnd|vnđ)(?!\\w)", low):\n        parts = re.split("[.,]", m[1])\n        if len(parts) == 1 and len(parts[0]) > 3 or len(parts) > 1 and 1 <= len(parts[0]) <= 3 and all(len(p) == 3 for p in parts[1:]):\n            found.append(int("".join(parts)))\n    return {"invoices": invoices, "amount": found[0] if len(found) == 1 else None}\n\n\ndef hide_phones(text):\n    return re.sub(r"\\d+", lambda m: m[0][:3] + "*" * 5 + m[0][8:] if len(m[0]) == 10 and m[0][0] == "0" else m[0], text)\n`]],
});
export default modun('py-5-6-datetime-regex', '5.6 Moments, days and patterns', [D1, D2, D3]);
