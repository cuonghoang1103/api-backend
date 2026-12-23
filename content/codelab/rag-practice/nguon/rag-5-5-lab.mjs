import { ham, modun } from './_rag.mjs';

export default modun('rag-5-5-lab', '5.5 Put the accents back', [
  ham({
    ten: ['Learn the accents from the collection', 'Học dấu từ chính kho tài liệu'], kho: 'HARD', phut: 30, kn: ['Counter', 'unicodedata', 'counting'],
    mo: ['Write `learn(texts)` and `restore(question, known)`. `learn` counts which accented syllable stands behind each bare one: after reading rules, `duoc` is almost always `được`. `restore` replaces each syllable of a question by the most frequent one. (The lab in the course also looks at the neighbours; here each syllable stands alone.)', 'Viết `learn(texts)` và `restore(question, known)`. `learn` đếm xem sau mỗi tiếng không dấu là tiếng có dấu nào: đọc quy định xong thì `duoc` gần như luôn là `được`. `restore` thay từng tiếng của câu hỏi bằng tiếng hay gặp nhất. (Lab trong khoá còn nhìn cả tiếng bên cạnh; ở đây mỗi tiếng đứng một mình.)'],
    yeu: [['`learn` works with small letters; a syllable is what `re.findall(r"\\w+", text)` finds.', '`learn` làm việc với chữ thường; một tiếng là thứ `re.findall(r"\\w+", text)` tìm ra.'], ['The texts may come in the form NFD (files from a Mac): turn them into NFC before you look for syllables.', 'Chữ có thể ở dạng NFD (tệp chép từ máy Mac): đổi sang NFC trước khi tìm tiếng.'], ['`bare("Được")` is `duoc`; `đ` becomes `d`.', '`bare("Được")` là `duoc`; `đ` thành `d`.'], ['Equally frequent: the first in alphabetical order (`min`). Unknown syllables stay as they are, capital letters included.', 'Bằng nhau thì lấy tiếng đứng trước theo thứ tự chữ (`min`). Tiếng lạ thì giữ nguyên, kể cả chữ hoa.'], ['A question that already contains an accent comes back unchanged.', 'Câu hỏi đã có dấu ở đâu đó thì trả về nguyên vẹn.']],
    dau: `import unicodedata


def bare(text):
    text = text.lower().replace("đ", "d")
    parts = unicodedata.normalize("NFD", text)
    return "".join(c for c in parts if not unicodedata.combining(c))


def learn(texts):
    pass


def restore(question, known):
    pass
`,
    giai: `import re
import unicodedata
from collections import Counter


def bare(text):
    text = text.lower().replace("đ", "d")
    parts = unicodedata.normalize("NFD", text)
    return "".join(c for c in parts if not unicodedata.combining(c))


def learn(texts):
    counts = {}
    for text in texts:
        # NFC first: otherwise the accents are signs of their own and split the words
        for word in re.findall(r"\\w+", unicodedata.normalize("NFC", text).lower()):
            counts.setdefault(bare(word), Counter())[word] += 1
    return {b: min(c, key=lambda w: (-c[w], w)) for b, c in counts.items()}


def restore(question, known):
    if bare(question) != question.lower():
        return question                       # this person types with accents
    return re.sub(r"\\w+", lambda m: known.get(m[0].lower(), m[0]), question)
`,
    ca: [
      ['restore("cuoi duoc nghi may ngay", learn(TEXTS))', ['a whole question', 'cả một câu'], { truoc: 'TEXTS = ["Kết hôn được nghỉ 5 ngày.", "Cưới được nghỉ mấy ngày?", "Nghỉ phép 14 ngày.", "Máy bay"]', mong: "'cưới được nghỉ máy ngày'" }],
      ['learn(["nghỉ nghỉ nghĩ", "Nghĩ ngợi"])["nghi"]', ['a tie: the first in the alphabet', 'bằng nhau: theo thứ tự chữ'], { mong: "'nghĩ'" }],
      ['restore("tiền thu ho", {"tien": "tiền", "ho": "hộ"})', ['one accent is there: leave it', 'đã có một dấu: để yên'], { mong: "'tiền thu ho'" }],
      ['restore("Gui xe o dau?", {"gui": "gửi", "dau": "đâu"})', ['unknown syllables and signs stay', 'tiếng lạ và dấu câu giữ nguyên'], { mong: "'gửi xe o đâu?'" }],
      ['learn([unicodedata.normalize("NFD", "Đụng xe")])', ['text in the form NFD', 'chữ ở dạng NFD'], { truoc: 'import unicodedata', mong: "{'dung': 'đụng', 'xe': 'xe'}" }],
      ['restore("", {})', ['an empty question', 'câu trống'], { mong: "''" }],
    ], an: 2,
    goiY: [['`learn` needs a dict of `Counter`: bare syllable → how often each accented one.', '`learn` cần một dict các `Counter`: tiếng không dấu → mỗi tiếng có dấu gặp bao nhiêu lần.'], ['`re.sub(r"\\w+", function, text)` replaces words and leaves blanks and question marks alone.', '`re.sub(r"\\w+", hàm, text)` thay từng từ mà không đụng tới dấu cách và dấu hỏi.']],
    loi: [['`question.split()`: `đâu?` with its question mark is not in the dictionary.', '`question.split()`: `đâu?` dính dấu hỏi nên không có trong từ điển.'], ['Forgetting NFC: files from a Mac are often in the form NFD, and `ệ` falls into three signs.', 'Quên NFC: tệp chép từ máy Mac hay ở dạng NFD, và `ệ` vỡ thành ba ký hiệu.']],
    gt: ['Look at the first check: `may` becomes `máy`, although `mấy` was meant. Both occur once, and the program knows nothing about the words around it. Exactly this is what the lab repairs with pairs of neighbours; and it is good enough for a search all the same.', 'Nhìn phép kiểm đầu: `may` thành `máy`, trong khi người ta muốn nói `mấy`. Mỗi tiếng gặp một lần, và chương trình không biết gì về chữ xung quanh. Đúng chỗ này lab trong khoá sửa bằng cặp tiếng đứng cạnh nhau; dù vậy, để tìm kiếm thì thế này đã khá dùng được.'],
    sai: [['tách bằng split', `import unicodedata
from collections import Counter


def bare(text):
    text = text.lower().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))


def learn(texts):
    counts = {}
    for text in texts:
        for w in unicodedata.normalize("NFC", text).lower().split():
            counts.setdefault(bare(w), Counter())[w] += 1
    return {b: min(c, key=lambda w: (-c[w], w)) for b, c in counts.items()}


def restore(question, known):
    if bare(question) != question.lower():
        return question
    return " ".join(known.get(w.lower(), w) for w in question.split())
`], ['sửa cả câu đã có dấu', `import re
import unicodedata
from collections import Counter


def bare(text):
    text = text.lower().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))


def learn(texts):
    counts = {}
    for text in texts:
        for w in re.findall(r"\\w+", unicodedata.normalize("NFC", text).lower()):
            counts.setdefault(bare(w), Counter())[w] += 1
    return {b: min(c, key=lambda w: (-c[w], w)) for b, c in counts.items()}


def restore(question, known):
    return re.sub(r"\\w+", lambda m: known.get(m[0].lower(), m[0]), question)
`], ['quên NFC', `import re
import unicodedata
from collections import Counter


def bare(text):
    text = text.lower().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))


def learn(texts):
    counts = {}
    for text in texts:
        for w in re.findall(r"\\w+", text.lower()):
            counts.setdefault(bare(w), Counter())[w] += 1
    return {b: min(c, key=lambda w: (-c[w], w)) for b, c in counts.items()}


def restore(question, known):
    if bare(question) != question.lower():
        return question
    return re.sub(r"\\w+", lambda m: known.get(m[0].lower(), m[0]), question)
`]],
    dung: [['đếm bằng dict lồng', `import re
import unicodedata


def bare(text):
    out = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    return "".join(c for c in out if unicodedata.category(c) != "Mn")


def learn(texts):
    words = [w for t in texts for w in re.findall(r"\\w+", unicodedata.normalize("NFC", t.lower()))]
    known = {}
    for w in sorted(set(words)):
        b = bare(w)
        if b not in known or words.count(w) > words.count(known[b]):
            known[b] = w
    return known


def restore(question, known):
    if any(unicodedata.combining(c) for c in unicodedata.normalize("NFD", question)) or "đ" in question.lower():
        return question
    out = question
    for w in sorted(set(re.findall(r"\\w+", question)), key=len, reverse=True):
        out = re.sub(rf"\\b{w}\\b", known.get(w.lower(), w), out)
    return out
`]],
  }),
]);
