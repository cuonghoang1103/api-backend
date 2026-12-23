/** 1.2 — chuỗi: cắt lát, f-string, phương thức, Unicode. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Slices and methods', 'Lát cắt và phương thức'], kho: 'EASY', phut: 7,
  mo: ['The end of a slice is not included, negative numbers count from the back, and no method changes the text itself.', 'Lát cắt không lấy vị trí cuối, số âm đếm từ sau ra trước, và không phương thức nào sửa chính chuỗi đó.'],
  chuanBi: 'code = "SM-1042"\n',
  cau: [
    ['code[:2]', ['Positions 0 and 1.', 'Vị trí 0 và 1.']],
    ['code[-4:]', ['The last four characters.', 'Bốn ký tự cuối.']],
    ['code[99]', ['A single position must exist.', 'Lấy một vị trí thì vị trí đó phải có.']],
    ['code[99:]', ['A slice is forgiving: out of range gives an empty text.', 'Lát cắt thì dễ tính: ra ngoài phạm vi cho chuỗi rỗng.']],
    ['code.lower() == code', ['`lower()` gives a new text, `code` stays in capitals.', '`lower()` cho chuỗi mới, `code` vẫn viết hoa.']],
    ['"a;b;;c".split(";")', ['Two separators in a row give an empty text.', 'Hai dấu tách liền nhau cho một chuỗi rỗng.']],
    ['"  a  b ".split()', ['Without an argument all blanks are swallowed.', 'Không đưa đối số thì mọi khoảng trắng bị nuốt.']],
    ['"-".join(["1", "2"])', ['The separator stands in front of `join`.', 'Dấu nối đứng trước `join`.']],
  ],
  goiY: [['Number the characters of `SM-1042` from 0 to 6.', 'Đánh số các ký tự của `SM-1042` từ 0 tới 6.'], ['`split(";")` and `split()` follow different rules.', '`split(";")` và `split()` theo hai luật khác nhau.']],
  loi: [['Counting the end position of a slice.', 'Tính luôn vị trí cuối của lát cắt.'], ['Expecting `lower()` to change the variable.', 'Tưởng `lower()` sửa luôn biến.']],
  kn: ['slice', 'split', 'join'],
});

const D2 = ham({
  ten: ['Hide a phone number', 'Che số điện thoại'], kho: 'EASY', phut: 10,
  mo: ['Logs must not contain full phone numbers. Show only the first three and the last two digits.', 'Log không được chứa số điện thoại đầy đủ. Chỉ hiện ba số đầu và hai số cuối.'],
  yeu: [['`mask(phone)` returns `091*****78` for `0912345678`: one star for each hidden character.', '`mask(phone)` trả về `091*****78` cho `0912345678`: mỗi ký tự bị che là một dấu sao.'], ['Spaces, points and hyphens are removed first.', 'Bỏ dấu cách, dấu chấm và dấu gạch ngang trước.'], ['With 6 characters or fewer, everything is hidden, because otherwise nearly the whole number would be visible.', 'Từ 6 ký tự trở xuống thì che hết, vì nếu không thì gần như lộ cả số.']],
  dau: `def mask(phone):
    return phone[:3] + "*****" + phone[-2:]
`,
  giai: `def mask(phone):
    for ch in " .-":
        phone = phone.replace(ch, "")
    if len(phone) <= 6:
        return "*" * len(phone)
    return phone[:3] + "*" * (len(phone) - 5) + phone[-2:]
`,
  ca: [['mask("0912345678")', null, { mong: "'091*****78'" }], ['mask("0912 345-678")', ['with separators', 'có dấu tách']], ['mask("0243.8.123456")', ['a landline with 11 digits', 'số bàn 11 chữ số']], ['mask("113")', ['very short', 'rất ngắn']], ['[mask("123456"), mask("1234567"), mask("")]', ['the border at 6', 'ranh giới ở 6']]],
  an: 2,
  goiY: [['`"*" * 5` gives five stars.', '`"*" * 5` cho năm dấu sao.'], ['The number of stars is the length minus 5.', 'Số dấu sao bằng độ dài trừ 5.']],
  loi: [['Always five stars: then the length is wrong for landlines.', 'Lúc nào cũng năm dấu sao: số bàn sẽ sai độ dài.'], ['For `113` the slices overlap and everything is shown.', 'Với `113` hai lát cắt chồng lên nhau và lộ hết.']],
  gt: ['Slices never fail on short texts, and that is the danger here: `"113"[:3] + "113"[-2:]` shows more than the input. The case “too short” must be written down.', 'Lát cắt không bao giờ lỗi với chuỗi ngắn, và đó chính là chỗ nguy hiểm: `"113"[:3] + "113"[-2:]` lộ ra còn nhiều hơn đầu vào. Ca “quá ngắn” phải được viết ra rõ ràng.'],
  kn: ['slice', 'replace', 'len'],
  sai: [['năm sao cố định', `def mask(p):\n    p = p.replace(" ", "").replace(".", "").replace("-", "")\n    return "*" * len(p) if len(p) <= 6 else p[:3] + "*****" + p[-2:]\n`], ['quên số ngắn', `def mask(p):\n    p = p.replace(" ", "").replace(".", "").replace("-", "")\n    return p[:3] + "*" * (len(p) - 5) + p[-2:]\n`], ['ranh giới 5', `def mask(p):\n    p = p.replace(" ", "").replace(".", "").replace("-", "")\n    return "*" * len(p) if len(p) <= 5 else p[:3] + "*" * (len(p) - 5) + p[-2:]\n`], ['ranh giới 7', `def mask(p):\n    p = p.replace(" ", "").replace(".", "").replace("-", "")\n    return "*" * len(p) if len(p) <= 7 else p[:3] + "*" * (len(p) - 5) + p[-2:]\n`]],
  dung: [['lọc chữ số', `def mask(phone):\n    d = "".join(c for c in phone if c.isdigit())\n    if len(d) < 7:\n        return len(d) * "*"\n    return f"{d[:3]}{'*' * len(d[3:-2])}{d[-2:]}"\n`]],
});

const D3 = ham({
  ten: ['Two names that look the same', 'Hai cái tên trông giống hệt nhau'], kho: 'MEDIUM', phut: 15,
  mo: ['Customer lists from two systems do not match, although the names look identical. One system stores `ế` as one character, the other as `e` with two marks, and people type additional spaces.', 'Danh sách khách từ hai hệ thống không khớp, dù nhìn thì giống hệt. Một bên lưu `ế` thành một ký tự, bên kia lưu `e` cộng hai dấu, còn người gõ thì hay thừa dấu cách.'],
  yeu: [['`same_name(a, b)` returns `True` if both texts are the same name.', '`same_name(a, b)` trả về `True` nếu hai chuỗi là cùng một tên.'], ['Upper and lower case, spaces at the ends and several spaces in the middle do not matter.', 'Không phân biệt hoa thường, dấu cách ở hai đầu và nhiều dấu cách ở giữa.'], ['The two ways to store an accented letter count as equal.', 'Hai cách lưu một chữ có dấu được coi là như nhau.'], ['The accents themselves matter: `Lan` and `Lân` are two people.', 'Bản thân dấu thì có ý nghĩa: `Lan` và `Lân` là hai người.']],
  dau: `def same_name(a, b):
    return a == b
`,
  giai: `import unicodedata


def key(name):
    name = unicodedata.normalize("NFC", name)     # one way of storing accents
    # one way of writing spaces and case
    return " ".join(name.split()).casefold()


def same_name(a, b):
    return key(a) == key(b)
`,
  ca: [['same_name("Lê Thị Hoa", "lê thị hoa")', ['upper and lower case', 'hoa thường'], { mong: 'True' }], ['same_name("Lan", "Lân")', ['different accents', 'khác dấu'], { mong: 'False' }], ['same_name("  Lê  Thị Hoa ", "Lê Thị Hoa")', ['additional spaces', 'thừa dấu cách']], ['same_name("L\\u00ea Th\\u1ecb Hoa", "Le\\u0302 Thi\\u0323 Hoa")', ['two ways to store the accents', 'hai cách lưu dấu'], { mong: 'True' }], ['same_name("Le\\u0302", "Le")', ['marks must not simply be dropped', 'không được bỏ dấu đi'], { mong: 'False' }], ['[same_name("Hoa", "Hoai"), same_name("LeHoa", "Le Hoa"), same_name("", " ")]', ['almost equal', 'gần giống']]],
  an: 3,
  goiY: [['Write a helper that turns every name into one fixed form, and compare the two forms.', 'Viết một hàm phụ đưa mọi tên về một dạng cố định, rồi so hai dạng đó.'], ['`unicodedata.normalize("NFC", text)` joins letter and marks; `" ".join(text.split())` cleans the spaces.', '`unicodedata.normalize("NFC", text)` ghép chữ với dấu; `" ".join(text.split())` dọn dấu cách.']],
  loi: [['Removing all accents: then Lan and Lân become one customer.', 'Bỏ hết dấu: khi đó Lan và Lân thành một khách.'], ['Removing all spaces: then `Le Hoa` equals `LeHoa`.', 'Bỏ hết dấu cách: khi đó `Le Hoa` bằng `LeHoa`.']],
  gt: ['The pattern “bring both sides into one form, then compare” is called normalisation. Store the form next to the name if you search often.', 'Cách “đưa cả hai về một dạng rồi mới so” gọi là chuẩn hoá. Nếu hay tìm kiếm thì lưu luôn dạng đó bên cạnh cái tên.'],
  kn: ['unicodedata', 'casefold', 'split/join'],
  sai: [['quên NFC', `def same_name(a, b):\n    k = lambda s: " ".join(s.split()).casefold()\n    return k(a) == k(b)\n`], ['bỏ hết dấu', `import unicodedata\n\ndef k(s):\n    s = unicodedata.normalize("NFD", s)\n    s = "".join(c for c in s if not unicodedata.combining(c))\n    return " ".join(s.split()).casefold()\n\ndef same_name(a, b):\n    return k(a) == k(b)\n`], ['bỏ hết dấu cách', `import unicodedata\n\ndef k(s):\n    return "".join(unicodedata.normalize("NFC", s).split()).casefold()\n\ndef same_name(a, b):\n    return k(a) == k(b)\n`], ['chỉ strip hai đầu', `import unicodedata\n\ndef k(s):\n    return unicodedata.normalize("NFC", s).strip().casefold()\n\ndef same_name(a, b):\n    return k(a) == k(b)\n`]],
  dung: [['NFD và lower', `import re, unicodedata\n\ndef same_name(a, b):\n    a, b = (re.sub(r"\\s+", " ", unicodedata.normalize("NFD", x.lower())).strip() for x in (a, b))\n    return a == b\n`]],
});

export default modun('py-1-2-chuoi', '1.2 Working with strings', [D1, D2, D3]);
