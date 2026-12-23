/** 12.2 — lấy các bảng ra khỏi một lá thư. */
import { ham, modun } from './_py.mjs';

const G = `import email
import re
from email import policy

NAME = re.compile(r"([A-Z]+)_([0-9]{4}-[0-9]{2}-[0-9]{2})(?: \\([0-9]+\\))?\\.csv")


def tables(data):
    mail = email.message_from_bytes(data, policy=policy.default)
    found = {}
    for part in mail.iter_attachments():
        match = NAME.fullmatch(part.get_filename() or "")
        if match:
            text = part.get_payload(decode=True).decode("utf-8-sig")
            found[match[1], match[2]] = text.splitlines()
    return found
`;
const THU = `from email.message import EmailMessage


def letter(*files, body="See the attachments"):
    mail = EmailMessage()
    mail["Subject"] = "Đơn hôm qua"
    mail.set_content(body)
    for name, data in files:
        data = data if isinstance(data, bytes) else data.encode()
        mail.add_attachment(data, maintype="application", subtype="octet-stream",
                            filename=name)
    return mail.as_bytes()
`;
const V = 'from letter import letter\n';
const D1 = ham({
  ten: ['Tables out of a letter', 'Lấy bảng ra khỏi thư'], kho: 'MEDIUM', phut: 25,
  mo: ['The branches send their day as an attachment. You get the saved mail (`.eml`) as bytes and want the tables, and only the tables.', 'Các chi nhánh gửi số liệu trong ngày dạng tệp đính kèm. Bạn nhận lá thư đã lưu (`.eml`) dưới dạng byte và chỉ muốn các bảng trong đó.'],
  yeu: [['`tables(data)` returns a dict `(branch, day)` → list of the lines (texts without line end).', '`tables(data)` trả về dict `(chi nhánh, ngày)` → danh sách các dòng (chữ, không có ký tự xuống dòng).'], ['Only attachments whose whole name is `HN_2026-12-22.csv` count: capital letters, underscore, day, `.csv`. A browser may have added a number: `HN_2026-12-22 (1).csv`. Everything else is skipped, also names with folders in them.', 'Chỉ tính tệp đính kèm có tên đúng dạng `HN_2026-12-22.csv`: chữ hoa, gạch dưới, ngày, `.csv`. Trình duyệt có thể đã thêm số: `HN_2026-12-22 (1).csv`. Mọi thứ khác bỏ qua, kể cả tên có kèm thư mục.'], ['The tables are UTF-8, perhaps with the invisible mark of Excel at the beginning, which must not be in the result.', 'Bảng ghi bằng UTF-8, có thể mở đầu bằng dấu vô hình của Excel; dấu đó không được nằm trong kết quả.'], ['If the same branch and day come twice, the later attachment wins.', 'Cùng chi nhánh, cùng ngày mà có hai lần thì tệp đính kèm sau thắng.']],
  dau: `import email


def tables(data):
    mail = email.message_from_bytes(data)
    return {}
`,
  giai: G, tepDe: { 'letter.py': THU },
  ca: [
    ['tables(letter(("HN_2026-12-22.csv", "code;cod\\nSM-1;5\\n")))', null, { truoc: V, mong: "{('HN', '2026-12-22'): ['code;cod', 'SM-1;5']}" }],
    ['list(tables(letter(("logo.gif", b"GIF"), ("DN_2026-12-22 (2).csv", "a"), ("price list.csv", "b"), ("HN_2026-12-22.csv.exe", "c"))))', ['only the right names', 'chỉ những tên đúng'], { truoc: V, mong: "[('DN', '2026-12-22')]" }],
    ['tables(letter(("HN_2026-12-22.csv", b"\\xef\\xbb\\xbfcode\\r\\nHoa\\xcc\\x80\\r\\n")))', ['the mark of Excel, Windows line ends', 'dấu của Excel, xuống dòng kiểu Windows'], { truoc: V }],
    ['tables(letter(("HN_2026-12-22.csv", "old"), ("HN_2026-12-22 (1).csv", "new")))', ['a correction in the same mail', 'bản sửa trong cùng thư'], { truoc: V, mong: "{('HN', '2026-12-22'): ['new']}" }],
    ['tables(letter(body="HN_2026-12-22.csv comes tomorrow"))', ['no attachment at all', 'không có tệp đính kèm nào'], { truoc: V, mong: '{}' }],
    ['tables(letter(("../../HN_2026-12-22.csv", "x"), ("hn_2026-12-22.csv", "x"), ("HN_2026-12-22_csv", "x")))', ['names that only look right', 'tên chỉ trông giống'], { truoc: V, mong: '{}' }],
  ],
  an: 3,
  goiY: [['`from email import policy` and `message_from_bytes(data, policy=policy.default)`: only then `iter_attachments()` exists.', '`from email import policy` rồi `message_from_bytes(data, policy=policy.default)`: có vậy mới có `iter_attachments()`.'], ['`part.get_payload(decode=True)` gives the bytes, whatever the coding of the mail was.', '`part.get_payload(decode=True)` cho các byte, bất kể thư mã hoá kiểu gì.'], ['`fullmatch` with groups: branch and day come out at once.', '`fullmatch` có nhóm: chi nhánh và ngày ra cùng lúc.']],
  loi: [['`match` or `search` instead of `fullmatch`: `HN_….csv.exe` gets in.', 'Dùng `match` hay `search` thay cho `fullmatch`: `HN_….csv.exe` lọt vào.'], ['Cutting the folders off a name with `../..`: whoever sends such a name does not want to help you. Skip it.', 'Cắt bỏ phần thư mục của tên có `../..`: người gửi cái tên như vậy đâu có ý giúp bạn. Hãy bỏ qua.']],
  gt: ['Allow what you know instead of forbidding what you fear: one pattern for good names is shorter and safer than a list of bad endings.', 'Cho phép thứ mình biết, thay vì cấm thứ mình sợ: một mẫu cho tên tốt thì ngắn hơn và an toàn hơn một danh sách đuôi xấu.'],
  kn: ['email', 'attachment', 'fullmatch'],
  sai: [['match', G.replace('NAME.fullmatch', 'NAME.match')], ['search', G.replace('NAME.fullmatch', 'NAME.search')], ['quên (1)', G.replace('(?: \\([0-9]+\\))?', '')], ['không BOM', G.replace('utf-8-sig', 'utf-8')], ['tệp đầu thắng', G.replace('found[match[1], match[2]] = text.splitlines()', 'found.setdefault((match[1], match[2]), text.splitlines())')], ['dấu chấm là ký tự bất kỳ', G.replace('\\.csv', '.csv')], ['cắt thư mục', G.replace('part.get_filename() or ""', '(part.get_filename() or "").split("/")[-1]')], ['chữ thường', G.replace('fullmatch(part.get_filename() or "")', 'fullmatch((part.get_filename() or "").upper().replace("CSV", "csv"))')], ['cắt bằng \\n', G.replace('text.splitlines()', 'text.rstrip("\\n").split("\\n")')]],
  dung: [['walk', `import re\nfrom email import message_from_bytes\n\n\ndef tables(data):\n    out = {}\n    for part in message_from_bytes(data).walk():\n        name = part.get_filename()\n        if not name:\n            continue\n        found = re.fullmatch(r"([A-Z]+)_(\\d{4}-\\d\\d-\\d\\d)( \\(\\d+\\))?[.]csv", name)\n        if found:\n            out[found.group(1, 2)] = str(part.get_payload(decode=True), "utf-8-sig").split()\n    return out\n`]],
});
export default modun('py-12-2-doc-gom', '12.2 Letters with tables', [D1]);
