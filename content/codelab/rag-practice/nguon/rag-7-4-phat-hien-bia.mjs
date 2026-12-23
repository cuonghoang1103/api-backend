import { ham, modun } from './_rag.mjs';

export default modun('rag-7-4-phat-hien-bia', '7.4 Catch an invented sentence', [
  ham({
    ten: ['A check without a second model', 'Phép kiểm không cần mô hình thứ hai'], kho: 'HARD', phut: 25, kn: ['grounding', 're', 'unicodedata'],
    mo: ['Write `problems(text, quote, question, passage)`: a list of what is wrong with a sentence of the assistant. The entries are `"quote"` and `"number X"`.', 'Viết `problems(text, quote, question, passage)`: danh sách những gì sai ở một câu của trợ lý. Các mục là `"quote"` và `"number X"`.'],
    yeu: [['`"quote"`: the quote does not stand in the passage. Differences in blanks, line breaks, capital letters and Unicode form (NFC, NFD) do not count. Quotes with fewer than 5 characters prove nothing: also `"quote"`.', '`"quote"`: câu trích không nằm trong đoạn. Khác nhau ở dấu cách, xuống dòng, chữ hoa và dạng Unicode (NFC, NFD) thì không tính. Câu trích dưới 5 ký tự chẳng chứng minh gì: cũng là `"quote"`.'], ['`"number X"` for each number of `text` that stands neither in the passage nor in the question, in the order of `text`, without doubles.', '`"number X"` cho mỗi con số trong `text` mà không có trong đoạn cũng không có trong câu hỏi, theo thứ tự trong `text`, không lặp.'], ['A number is what `\\d+(?:[.,]\\d+)*` finds; `03` and `3` are the same number, `1.5` and `15` are not. `X` is written without zeros in front.', 'Con số là thứ `\\d+(?:[.,]\\d+)*` tìm ra; `03` và `3` là một, `1.5` và `15` thì không. `X` viết không có số 0 ở đầu.']],
    dau: `def problems(text, quote, question, passage):
    return []
`,
    giai: `import re
import unicodedata

NUMBER = re.compile(r"\\d+(?:[.,]\\d+)*")


def plain(text):
    return " ".join(unicodedata.normalize("NFC", text).lower().split())


def numbers(text):
    # 03 and 3 are the same; 0 itself must not disappear
    return [n.lstrip("0") or "0" for n in NUMBER.findall(text)]


def problems(text, quote, question, passage):
    found = []
    if len(plain(quote)) < 5 or plain(quote) not in plain(passage):
        found.append("quote")
    known = set(numbers(passage) + numbers(question))
    strange = [n for n in dict.fromkeys(numbers(text)) if n not in known]
    return found + [f"number {n}" for n in strange]
`,
    ca: [
      ['problems("Bạn được nghỉ 5 ngày.", "được nghỉ 5 ngày", "Cưới nghỉ mấy ngày?", "Kết hôn được nghỉ  5\\nngày, hưởng lương.")', ['a good sentence, other blanks', 'câu tốt, khác dấu cách'], { mong: '[]' }],
      ['problems("Bạn được nghỉ 7 ngày.", "được nghỉ 7 ngày", "?", "Kết hôn được nghỉ 5 ngày.")', ['invented quote and number', 'bịa cả câu trích lẫn con số'], { mong: "['quote', 'number 7']" }],
      ['problems("Làm 12 năm thì được 11 ngày.", "cứ 5 năm", "Tôi làm 12 năm rồi", "Cứ 5 năm thêm 01 ngày.")', ['a number from the question is allowed', 'số lấy từ câu hỏi thì được'], { mong: "['number 11']" }],
      ['problems("Nghỉ 3 ngày.", "nghỉ 03 ngày", "?", "Kết hôn: nghỉ 03 ngày.")', ['03 and 3', '03 và 3'], { mong: '[]' }],
      ['problems("Có.", "nghỉ", "?", "Kết hôn được nghỉ.")', ['a scrap proves nothing', 'một mẩu chữ không chứng minh gì'], { mong: "['quote']" }],
      ['problems("Trả 15 lần, 15 lần!", "trả 1.5 lần", "?", "Trả 1.5 lần.")', ['1.5 is not 15; no doubles', '1.5 không phải 15; không lặp'], { mong: "['number 15']" }],
      ['problems("Đụng xe thì gọi 113.", "GỌI 113 NGAY", "?", unicodedata.normalize("NFD", "Đụng xe: gọi 113 ngay."))', ['capital letters and NFD', 'chữ hoa và dạng NFD'], { truoc: 'import unicodedata', mong: '[]' }],
    ], an: 3,
    goiY: [['Send both sides through the same small function before you compare: NFC, small letters, one blank.', 'Cho cả hai bên đi qua cùng một hàm nhỏ trước khi so: NFC, chữ thường, một dấu cách.'], ['Compare **sets of numbers**, not `n in passage`: “5” also stands in “15”.', 'So **tập các con số**, đừng dùng `n in passage`: “5” cũng nằm trong “15”.']],
    loi: [['`str(number) in passage`: every small number stands in some larger one.', '`str(số) in passage`: số nhỏ nào cũng nằm trong một số lớn hơn.'], ['`lstrip("0")` without `or "0"`: the number 0 becomes an empty text.', '`lstrip("0")` mà thiếu `or "0"`: số 0 thành chữ rỗng.']],
    gt: ['Twenty lines, no second model, no waiting. In the course they found the one wrong sentence among 96. And they are blind: a lost “không” beside a genuine quote passes. So the source stays one tap away.', 'Hai mươi dòng, không cần mô hình thứ hai, không phải chờ. Trong khoá, chúng bắt đúng một câu sai giữa 96 câu. Và chúng cũng mù: một chữ “không” bị rơi bên cạnh câu trích thật vẫn lọt. Vì vậy nguồn luôn chỉ cách một cái chạm.'],
    sai: [['số nằm trong chuỗi', `import re
import unicodedata


def plain(t):
    return " ".join(unicodedata.normalize("NFC", t).lower().split())


def problems(text, quote, question, passage):
    out = [] if len(plain(quote)) >= 5 and plain(quote) in plain(passage) else ["quote"]
    for n in dict.fromkeys(x.lstrip("0") or "0" for x in re.findall(r"\\d+(?:[.,]\\d+)*", text)):
        if n not in passage.replace(".", "") and n not in question:
            out.append(f"number {n}")
    return out
`], ['quên câu hỏi', `import re
import unicodedata


def plain(t):
    return " ".join(unicodedata.normalize("NFC", t).lower().split())


def nums(t):
    return [n.lstrip("0") or "0" for n in re.findall(r"\\d+(?:[.,]\\d+)*", t)]


def problems(text, quote, question, passage):
    out = [] if len(plain(quote)) >= 5 and plain(quote) in plain(passage) else ["quote"]
    return out + [f"number {n}" for n in dict.fromkeys(nums(text)) if n not in nums(passage)]
`], ['so nguyên văn', `import re


def nums(t):
    return [n.lstrip("0") or "0" for n in re.findall(r"\\d+(?:[.,]\\d+)*", t)]


def problems(text, quote, question, passage):
    out = [] if len(quote) >= 5 and quote in passage else ["quote"]
    return out + [f"number {n}" for n in dict.fromkeys(nums(text)) if n not in nums(passage + " " + question)]
`]],
    dung: [['casefold, regex khoảng trắng', `import re
import unicodedata


def problems(text, quote, question, passage):
    def flat(t):
        return re.sub(r"\\s+", " ", unicodedata.normalize("NFC", t)).strip().casefold()

    def nums(t):
        return [re.sub(r"^0+(?=\\d)", "", n) for n in re.findall(r"\\d+(?:[.,]\\d+)*", t)]

    bad = []
    q = flat(quote)
    if len(q) < 5 or flat(passage).find(q) < 0:
        bad.append("quote")
    allowed = {*nums(passage), *nums(question)}
    for n in nums(text):
        note = f"number {n}"
        if n not in allowed and note not in bad:
            bad.append(note)
    return bad
`]],
  }),
]);
