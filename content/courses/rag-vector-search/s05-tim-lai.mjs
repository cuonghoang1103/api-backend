/** Chương 5: tìm lai, và chữ không dấu. Đo thật trên PostgreSQL 18.4 (locale en_US.UTF-8), pgvector 1.0.0. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const KHO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'tables.sql', 'sync.py', 'nearest.py', 'score.py', 'compare.py'];
const TU = [...KHO, 'words.sql', 'fulltext.py'];

const B1 = bai({
  so: '5.1', slug: 'rag-5-1-han-che-vector-thuan', ten: ['Where pure vector search falls short', 'Vector search thuần yếu ở đâu'],
  h2: ['Meaning is not everything: number 97', 'Nghĩa không phải là tất cả: số 97'],
  moTa: 'Đo vector thuần theo bốn loại câu: câu thường 25 trên 28, câu gõ không dấu 1 trên 16, câu có số điều luật 4 trên 10; vì sao mô hình không phân biệt nổi Điều 97 với Điều 79; loại câu nào hợp với cách tìm nào; dựng bảng điểm dùng cho hết hai chương.',
  lead: ['An employee has read something about late wages and asks: “What does Article 97 say?” The clearest question of the whole day. The vector search brings Article 79, Article 122 and the rules about holidays.', 'Một nhân viên đọc loáng thoáng chuyện trả lương trễ rồi hỏi: “Điều 97 quy định gì?” Câu hỏi rõ ràng nhất trong ngày. Tìm bằng vector mang về mấy điều khác, không có Điều 97.'],
  khoi: [
    h('1. A score board with four columns', '1. Bảng điểm bốn cột'),
    p('Until now we had normal questions, badly typed ones and those with a date. For this chapter ten more were written, with **numbers and codes**: article numbers, names of forms, the number of the switchboard. (They are new, so they are for practising. The locked file has none of this kind.)', 'Tới giờ ta có câu thường, câu gõ ẩu và câu theo ngày. Cho chương này, chúng tôi viết thêm mười câu có **số và mã**: số điều luật, tên biểu mẫu, số tổng đài. (Chúng mới viết, nên thuộc phần tập. Phần khoá không có loại này.)'),
    ma('python', MA['score.py'].ma, 'score.py'),
    chay({ id: '5-1-vector', pg: true, truoc: ['uv run sync.py'], co: KHO, tep: { 'only_vectors.py': `
from cutting import model
from db import connect
from nearest import nearest
from score import HEAD, NUMBERS, rate

with connect() as db:
    def find(text, day, role):
        return nearest(db, model().questions([text])[0], day, role)

    print(HEAD)
    places = rate("vectors", find)
    for text, place in zip(NUMBERS, places["numbers"]):
        print(f"   {place or '-'}  {text}")
` }, lenh: 'uv run only_vectors.py' }),
    p('With the sieve and the cutting of the last chapters the normal questions are in good shape. The other columns show two holes. With the **codes** (`LT-01`, `1080`) the vectors do well. With the **article numbers** not one of six is right. For the model, “Điều 97” and “Điều 79” are the same thought: an article of some law. Which one, is a detail that hardly moves the point on the map.', 'Nhờ cái sàng và cách cắt của các chương trước, câu thường đã ổn. Hai cột kia lộ ra hai lỗ hổng. Với **mã** (`LT-01`, `1080`) thì vector làm tốt. Với **số điều luật** thì cả sáu câu đều hỏng. Với mô hình, “Điều 97” và “Điều 79” là cùng một ý: một điều của luật nào đó. Điều số mấy chỉ là chi tiết, hầu như không làm cái chấm trên bản đồ nhúc nhích.'),
    p('And of the questions without accents one of 16 is found. You have seen this in every table since Lesson 0.4. This chapter closes both holes, and neither of them with a better model.', 'Còn các câu không dấu thì 16 câu tìm được một. Bạn đã thấy con số này trong mọi bảng kể từ Bài 0.4. Chương này bịt cả hai lỗ, và không lỗ nào phải nhờ tới mô hình tốt hơn.'),
    h('2. Who is good at what', '2. Ai giỏi việc gì'),
    bang([['The question contains', 'Trong câu hỏi có'], ['Vectors', 'Vector'], ['Words', 'Từ']],
      [['other words than the rule: “cưới vợ” for “kết hôn”', 'chữ khác với quy định: “cưới vợ” thay cho “kết hôn”'], ['good', 'giỏi'], ['blind', 'mù']],
      [['another language', 'ngôn ngữ khác'], ['good', 'giỏi'], ['blind', 'mù']],
      [['names, codes, numbers', 'tên, mã, số'], ['sometimes', 'lúc được lúc không'], ['good', 'giỏi']],
      [['a new word that the model has never seen: “Saomaipay”', 'từ mới mô hình chưa từng thấy: “Saomaipay”'], ['blind', 'mù'], ['good', 'giỏi']],
      [['“not”, “except”', '“không”, “trừ khi”'], ['blind (Lesson 0.1)', 'mù (Bài 0.1)'], ['blind', 'mù']]),
    p('The two have different weaknesses, and that is why people combine them: **hybrid search**. Whether this helps **us** is a question for the score board, not for the articles on the Internet.', 'Hai bên yếu ở hai chỗ khác nhau, nên người ta ghép chúng lại: **tìm lai** (hybrid search). Nó có giúp được **ta** hay không thì hỏi bảng điểm, đừng hỏi các bài viết trên mạng.'),
    bay(['the average', 'con số trung bình'], '25 + 1 + 8 + 4 of 63 are “60%”. With this one number you would perhaps buy a larger model. The four columns say something else: three quarters of the problem are questions without accents and article numbers, and a larger model repairs neither.', '25 + 1 + 8 + 4 trên 63 là “60%”. Chỉ nhìn con số này, có khi bạn đi mua mô hình lớn hơn. Bốn cột thì nói khác: phần lớn chỗ hỏng là câu không dấu và số điều luật, và mô hình lớn hơn không chữa được cái nào.'),
    kexau('A search by meaning alone can be led astray with a sentence that fits everywhere (Lesson 1.3), a search by words alone with a page full of keywords. Whoever wants to deceive **both** has to write a text that has the right words and the right meaning, and then it is quite close to being a real rule.\nSo two different ways are also a small protection. The real one remains: who may put documents in.', 'Chỉ tìm theo nghĩa thì có thể bị dẫn lạc bằng một câu hợp với mọi thứ (Bài 1.3), chỉ tìm theo từ thì bị lừa bằng một trang đầy từ khoá. Muốn lừa **cả hai**, phải viết một đoạn vừa đúng chữ vừa đúng nghĩa, và khi đó nó gần như là một quy định thật.\nVậy hai cách khác nhau cũng là một lớp bảo vệ nhỏ. Lớp thật thì vẫn là: ai được đưa tài liệu vào.'),
  ],
  lab: { phut: 35, viec: [
    ['Sort questions before you search. Write `signs(text)`: a set with `"article"` if an article number is named (`Điều 97`, `điều 97`, also without accents `dieu 97`), `"code"` if there is a code of capital letters, a hyphen and digits (`LT-01`), `"number"` if any other number occurs, `"bare"` if the text has at least two words and not one Vietnamese accent (`đ` counts as an accent).', 'Phân loại câu hỏi trước khi tìm. Viết `signs(text)`: một set có `"article"` nếu có nêu số điều (`Điều 97`, `điều 97`, cả không dấu `dieu 97`), `"code"` nếu có mã gồm chữ hoa, gạch nối và chữ số (`LT-01`), `"number"` nếu còn con số nào khác, `"bare"` nếu đoạn chữ có ít nhất hai từ mà không có dấu tiếng Việt nào (`đ` tính là có dấu).'],
    ['Numbers that belong to an article or a code do not count as `"number"`.', 'Con số thuộc về số điều hoặc mã thì không tính là `"number"`.'],
    ['Write `tally(texts)`: how often each sign occurs, as a dict sorted by name.', 'Viết `tally(texts)`: mỗi dấu hiệu xuất hiện bao nhiêu lần, dạng dict xếp theo tên.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-1-lab', tep: { 'signs.py': `
import re
import unicodedata
from collections import Counter

ARTICLE = re.compile(r"\\b(?:điều|dieu)\\s+\\d+", re.IGNORECASE)
CODE = re.compile(r"\\b[A-Z]{2,}-\\d+\\b")


def has_accent(text: str) -> bool:
    letters = unicodedata.normalize("NFD", text)
    return any(unicodedata.combining(c) or c in "đĐ" for c in letters)


def signs(text: str) -> set[str]:
    result = set()
    for name, rule in (("article", ARTICLE), ("code", CODE)):
        if rule.search(text):
            result.add(name)
            text = rule.sub(" ", text)
    if re.search(r"\\d", text):
        result.add("number")
    if len(re.findall(r"[^\\W\\d_]+", text)) >= 2 and not has_accent(text):
        result.add("bare")
    return result


def tally(texts: list[str]) -> dict[str, int]:
    return dict(sorted(Counter(s for text in texts for s in signs(text)).items()))


#---
texts = ["Điều 97 quy định gì?", "dieu 97 noi gi the", "Mẫu LT-01 dùng để làm gì?",
         "phep nam ko xai het", "Nghỉ 3 ngày thì ai duyệt?", "LT-01?", "Đi muộn",
         "Theo điều 98, làm thêm 2 giờ được bao nhiêu?"]
for text in texts:
    print(sorted(signs(text)), text)
print(tally(texts))
` }, lenh: 'python3 signs.py' })] },
  tu: [['hybrid search', 'Searching by meaning and by words, and joining the results.', 'Tìm theo nghĩa và theo từ, rồi ghép kết quả.', 'tìm lai'], ['exact match', 'The same signs, letter by letter.', 'Đúng y từng ký tự.', 'khớp chính xác']],
  chot: [['Vectors know what a text is about, not which number it has.', 'Vector biết đoạn chữ nói về gì, không biết nó mang số mấy.'], ['Look at each kind of question by itself.', 'Nhìn riêng từng loại câu hỏi.'], ['Different weaknesses are the reason to combine, and the score board decides.', 'Yếu ở những chỗ khác nhau là lý do để ghép, còn bảng điểm mới quyết.']],
});

const B2 = bai({
  so: '5.2', slug: 'rag-5-2-tsvector', ten: ['PostgreSQL full-text search with tsvector', 'Full-text search của PostgreSQL với tsvector'],
  h2: ['The same search engine, and 0 or 25 hits', 'Cùng một bộ máy tìm, và 0 hay 25 câu trúng'],
  moTa: 'Tìm theo từ ngay trong PostgreSQL cho tiếng Việt: cấu hình simple, cột tsvector tự sinh, index GIN; mặc định nối bằng AND làm mất sạch 28 trên 28 câu; tính độ dài khi chấm điểm; locale C không hạ được chữ Đ; bỏ dấu cả hai bên bằng unaccent được gì và mất gì.',
  lead: ['PostgreSQL has had a search by words for twenty years. It is already there, it stands beside our vectors, and one of the two obvious ways to call it finds **nothing at all** with our questions.', 'PostgreSQL có sẵn tìm kiếm theo từ từ hai mươi năm nay. Nó nằm ngay cạnh các vector của ta, và một trong hai cách gọi dễ nghĩ tới nhất thì **không tìm được gì** với bộ câu hỏi này.'],
  khoi: [
    h('1. In five sentences', '1. Gói trong năm câu'),
    p('`to_tsvector` turns a text into a sorted list of words with their positions. `to_tsquery` turns a question into words joined with `&` (and) or `|` (or). `@@` asks whether they fit together. `ts_rank` gives a score. A GIN index finds the pieces that contain a word without reading the others. (In detail: [PostgreSQL 13.3](/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search).)', '`to_tsvector` biến đoạn chữ thành danh sách từ đã sắp xếp kèm vị trí. `to_tsquery` biến câu hỏi thành các từ nối bằng `&` (và) hoặc `|` (hoặc). `@@` hỏi hai bên có khớp nhau không. `ts_rank` cho điểm. Index GIN tìm ra các mẩu có chứa một từ mà không phải đọc những mẩu khác. (Nói kỹ ở: [PostgreSQL 13.3](/courses/postgresql/learn?lessonSlug=postgresql-13-3-full-text-search).)'),
    p('For Vietnamese take the configuration `simple`: every syllable is a word, only written small. `english` would cut off endings and throw away words like “an”, which in Vietnamese means something. A real Vietnamese configuration does not come with PostgreSQL.', 'Với tiếng Việt thì dùng cấu hình `simple`: mỗi tiếng là một từ, chỉ đổi về chữ thường. `english` sẽ cắt đuôi từ và vứt những từ như “an”, mà trong tiếng Việt từ đó có nghĩa. PostgreSQL không có sẵn cấu hình riêng cho tiếng Việt.'),
    ma('sql', MA['words.sql'].ma, 'words.sql'),
    p('`GENERATED ALWAYS` means: the database fills this column itself, whenever `text` changes. Nobody can forget it. Save the file beside `tables.sql` and run `uv run sync.py` once: `prepare` in Lesson 4.3 runs both files. The search itself changes no table; so it can work with a user who may only read, as Lesson 4.1 advises.', '`GENERATED ALWAYS` nghĩa là: cơ sở dữ liệu tự điền cột này mỗi khi `text` đổi. Không ai quên được. Lưu tệp này cạnh `tables.sql` rồi chạy `uv run sync.py` một lần: `prepare` ở Bài 4.3 chạy cả hai tệp. Bản thân việc tìm không đổi bảng nào; nhờ vậy nó chạy được với người dùng chỉ có quyền đọc, như Bài 4.1 khuyên.'),
    p('(If you use Prisma: `npx prisma db pull` once more. Otherwise the next generated migration wants to drop the column `words` and its index, the trap of Lesson 4.1.)', '(Nếu bạn dùng Prisma: chạy `npx prisma db pull` thêm lần nữa. Không thì migration sinh ra kế tiếp sẽ đòi xoá cột `words` và index của nó, đúng cái bẫy ở Bài 4.1.)'),
    h('2. Three ways to ask', '2. Ba cách hỏi'),
    ma('python', MA['fulltext.py'].ma, 'fulltext.py'),
    chay({ id: '5-2-cach', pg: true, truoc: ['uv run sync.py'], co: TU, tep: { 'three_ways.py': `
from psycopg.rows import namedtuple_row

from db import connect
from fulltext import BY_WORDS, any_word
from score import HEAD, rate

with connect() as db:
    def variant(call: str, rank: str, words):
        query = BY_WORDS.replace("to_tsquery", call).replace(", 1) AS score", rank)

        def find(text, day, role):
            values = {"w": words(text), "day": day, "role": role, "k": 5}
            rows = db.cursor(row_factory=namedtuple_row).execute(query, values)
            return rows.fetchall()

        return find

    print(HEAD)
    rate("all words must occur", variant("websearch_to_tsquery", ") AS score", str))
    rate("any word", variant("to_tsquery", ") AS score", any_word))
    rate("any word, by length", variant("to_tsquery", ", 1) AS score", any_word))
` }, lenh: 'uv run three_ways.py' }),
    ul(['**All words must occur**: this is what `websearch_to_tsquery` and `plainto_tsquery` do, the two functions that every tutorial shows. They are made for people who type two keywords. Our people ask whole sentences, and no rule contains “Tôi”, “sắp”, “cưới”, “vợ”, “mấy” and “ngày” at once. Nothing is found, without an error.', '**Mọi từ đều phải có mặt**: đó là cách của `websearch_to_tsquery` và `plainto_tsquery`, hai hàm mà bài hướng dẫn nào cũng đưa ra. Chúng làm cho người gõ hai từ khoá. Người của ta thì hỏi cả câu, và không quy định nào chứa cùng lúc “Tôi”, “sắp”, “cưới”, “vợ”, “mấy” và “ngày”. Không tìm được gì, cũng không báo lỗi.'],
      ['**Any word**: one of them is enough, and the score sorts. Now long articles win, because they contain a little of everything.', '**Có một từ là được**, rồi để điểm số sắp xếp. Giờ thì các điều dài thắng, vì cái gì chúng cũng có một ít.'],
      ['**By length**: the number 1 at the end of `ts_rank` divides by the logarithm of the length. One sign, eight more questions.', '**Tính cả độ dài**: con số 1 ở cuối `ts_rank` chia điểm cho logarit của độ dài. Một ký tự, thêm tám câu.']),
    p('One thing `ts_rank` cannot do: it does not know which words are rare. “97” counts as much as “gì”. Real BM25 inside PostgreSQL needs a further extension. We look first whether we need it.', 'Có một điều `ts_rank` không làm được: nó không biết từ nào hiếm. “97” đáng giá ngang với “gì”. Muốn có BM25 thật trong PostgreSQL thì phải cài thêm extension khác. Ta xem đã có cần không.'),
    h('3. Without accents on both sides?', '3. Bỏ dấu cả hai bên?'),
    p('The usual advice for Vietnamese: `unaccent` on the documents and on the question, then “nghi” and “nghỉ” are the same. Let us try it.', 'Lời khuyên hay gặp cho tiếng Việt: dùng `unaccent` cho cả tài liệu lẫn câu hỏi, khi đó “nghi” và “nghỉ” là một. Ta thử.'),
    chay({ id: '5-2-khong-dau', pg: true, truoc: ['uv run sync.py'], co: TU, tep: { 'no_accents.py': `
from psycopg.rows import namedtuple_row

from db import connect
from fulltext import BY_WORDS, any_word, by_words
from score import HEAD, rate

with connect() as db:
    db.execute("CREATE EXTENSION IF NOT EXISTS unaccent")
    query = BY_WORDS.replace("c.words", "to_tsvector('simple', unaccent(c.text))")
    query = query.replace("%(w)s", "unaccent(%(w)s)")

    def bare(text, day, role):
        values = {"w": any_word(text), "day": day, "role": role, "k": 5}
        rows = db.cursor(row_factory=namedtuple_row).execute(query, values)
        return rows.fetchall()

    print(HEAD)
    rate("with accents", lambda *x: by_words(db, *x))
    rate("without, on both sides", bare)
` }, lenh: 'uv run no_accents.py' }),
    p(`For the first time the people without accents get something: 10 of 16. And the others pay for it: four normal questions fewer, and half of the numbers gone. “nghỉ” (to rest) and “nghi” (to suspect), “bán” (to sell) and “bàn” (table) are now the same word, and a word that means everything finds everything.`, `Lần đầu tiên người gõ không dấu nhận được gì đó: 10 trên 16. Và những người khác trả tiền: mất bốn câu thường, mất một nửa số câu có số. “nghỉ” với “nghi”, “bán” với “bàn” giờ là một từ, mà từ nào nghĩa gì cũng được thì tìm ra cái gì cũng được.`),
    p(`Two searches would be fairer: with accents for those who type them, without for the others. Keep this in mind as plan B: it takes one more column and an \`if\`. In Lesson 5.5 we do better.`, `Tách làm hai thì công bằng hơn: ai gõ có dấu thì tìm có dấu, ai gõ không dấu thì tìm không dấu. Hãy nhớ nó như phương án dự phòng: chỉ tốn thêm một cột và một câu \`if\`. Ở Bài 5.5 ta sẽ làm tốt hơn.`),
    bay(['a capital letter that stays large', 'chữ Đ không chịu nhỏ lại'], 'In our first try of this chapter “Điều” was not found by “điều”. The test database had been created with the locale `C`, and there PostgreSQL only makes the letters A to Z small. Check once: `SELECT lower(\'ĐIỀU\')` must give `điều`. If not, the database needs another locale (`en_US.UTF-8` or `C.UTF-8`), and that can only be chosen when it is created. The Docker image of Lesson 3.1 does it right.', 'Ở lần thử đầu của chương này, gõ “điều” không tìm ra “Điều”. Cơ sở dữ liệu thử được tạo với locale `C`, và ở đó PostgreSQL chỉ hạ được chữ A tới Z. Hãy kiểm một lần: `SELECT lower(\'ĐIỀU\')` phải ra `điều`. Không ra thì cơ sở dữ liệu cần locale khác (`en_US.UTF-8` hoặc `C.UTF-8`), mà cái đó chỉ chọn được lúc tạo.'),
    kexau('`to_tsquery` reads its text as a small language: `&`, `|`, `!`, brackets. A question like “nghỉ & (” ends with an error, and a stranger can use that to fill your log or to find out which database you use.\nDefence: never pass the raw text to `to_tsquery`. Take out the words first, as `any_word` does with `\\w+`, and join them yourself.', '`to_tsquery` đọc phần chữ của nó như một ngôn ngữ nhỏ: `&`, `|`, `!`, dấu ngoặc. Câu hỏi kiểu “nghỉ & (” sẽ gây lỗi, và người lạ dùng được điều đó để làm đầy nhật ký hoặc dò xem bạn dùng cơ sở dữ liệu nào.\nCách phòng: đừng bao giờ đưa thẳng chữ thô vào `to_tsquery`. Tách lấy các từ trước, như `any_word` làm với `\\w+`, rồi tự nối lại.'),
  ],
  lab: { phut: 45, viec: [
    ['Build the index with your own hands. Write `positions(text)`: a dict from word (small letters) to the list of its places, counted from 1, sorted by word.', 'Tự tay dựng cái index. Viết `positions(text)`: dict từ mỗi từ (chữ thường) sang danh sách vị trí của nó, đếm từ 1, xếp theo từ.'],
    ['Write `gin(texts)`: a dict from word to the sorted list of the numbers of the texts that contain it (from 0).', 'Viết `gin(texts)`: dict từ mỗi từ sang danh sách đã sắp xếp các số thứ tự đoạn chữ có chứa nó (đếm từ 0).'],
    ['Write `find(index, query)`: the query consists of words with `&` and `|` between them, `&` binds more strongly, no brackets. Result: the sorted numbers of the texts. Use only the index, not the texts.', 'Viết `find(index, query)`: truy vấn gồm các từ, giữa chúng là `&` và `|`, `&` ưu tiên hơn, không có ngoặc. Kết quả: các số thứ tự đoạn chữ, đã sắp xếp. Chỉ dùng index, không đọc lại các đoạn chữ.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-2-lab', tep: { 'my_gin.py': `
import re


def positions(text: str) -> dict[str, list[int]]:
    result: dict[str, list[int]] = {}
    for place, word in enumerate(re.findall(r"\\w+", text.lower()), start=1):
        result.setdefault(word, []).append(place)
    return dict(sorted(result.items()))


def gin(texts: list[str]) -> dict[str, list[int]]:
    result: dict[str, list[int]] = {}
    for n, text in enumerate(texts):
        for word in positions(text):
            result.setdefault(word, []).append(n)
    return result


def find(index: dict[str, list[int]], query: str) -> list[int]:
    result: set[int] = set()
    for part in query.lower().split("|"):
        sets = [set(index.get(word.strip(), [])) for word in part.split("&")]
        result |= set.intersection(*sets)
    return sorted(result)


#---
rules = ["Kết hôn được nghỉ 5 ngày.", "Con kết hôn được nghỉ 1 ngày.",
         "Mất thẻ đóng 50.000 đồng.", "Đi muộn không trừ tiền."]
print(positions("Nghỉ 5 ngày, nghỉ có lương."))
index = gin(rules)
print(index["nghỉ"], index["thẻ"])
for query in ("nghỉ", "nghỉ & con", "thẻ | con & hôn", "cưới | muộn", "cưới & có"):
    print(query, "->", find(index, query))
` }, lenh: 'python3 my_gin.py' })] },
  tu: [['tsvector', 'The words of a text, sorted, with positions.', 'Các từ của đoạn chữ, đã sắp xếp, kèm vị trí.'], ['GIN index', 'For each word the list of the rows in which it occurs.', 'Với mỗi từ, danh sách các dòng có chứa nó.', 'chỉ mục đảo'], ['locale', 'The rules of a language for letters: large and small, order.', 'Luật về chữ của một ngôn ngữ: hoa thường, thứ tự.']],
  chot: [['For whole sentences join the words with “or” and let the score sort.', 'Câu hỏi nguyên câu thì nối các từ bằng “hoặc” rồi để điểm số sắp xếp.'], ['`ts_rank(…, 1)`: long texts must pay for their length.', '`ts_rank(…, 1)`: đoạn dài phải trả giá cho độ dài.'], ['Taking accents away helps those who have none and hurts those who have.', 'Bỏ dấu thì giúp người gõ không dấu và làm hại người gõ có dấu.']],
  nguon: [['PostgreSQL: ranking search results', ['What the number at the end of `ts_rank` means.', 'Con số ở cuối `ts_rank` nghĩa là gì.'], 'https://www.postgresql.org/docs/current/textsearch-controls.html']],
});

const B3 = bai({
  so: '5.3', slug: 'rag-5-3-ket-hop-diem', ten: ['Combining scores: reciprocal rank fusion', 'Kết hợp điểm số: reciprocal rank fusion'],
  h2: ['Two lists, and only the places count', 'Hai danh sách, và chỉ tính thứ hạng'],
  moTa: 'Vì sao không cộng điểm cosine với điểm ts_rank được: hai thang đo khác nhau; reciprocal rank fusion trong mười dòng; hằng số 60 để làm gì; đo thật: ghép hai cách không thêm được câu nào vào năm hạng đầu trên bộ câu của ta, còn mất một câu, đổi lại đoạn đúng lên hạng nhất nhiều hơn; khi nào ghép đáng công.',
  lead: ['The search by meaning gives between 0.78 and 0.92, the search by words between 0.001 and 0.1. If you add the two, the second might as well stay at home. Skating and gymnastics had this problem long ago with their marks, and solved it: take the places.', 'Tìm theo nghĩa cho điểm từ 0,78 tới 0,92, tìm theo từ cho từ 0,001 tới 0,1. Cộng hai điểm lại thì cách thứ hai có cũng như không. Trượt băng và thể dục dụng cụ gặp chuyện này với điểm số từ lâu, và đã giải xong: lấy thứ hạng.'],
  khoi: [
    h('1. The formula', '1. Công thức'),
    p('**Reciprocal rank fusion**: every list gives each of its results `1 / (60 + place)` points, and the points are added. Whoever stands far up in both lists wins; whoever stands in one list only can still get in.', '**Reciprocal rank fusion** (RRF): mỗi danh sách cho từng kết quả của mình `1 / (60 + hạng)` điểm, rồi cộng lại. Ai đứng cao ở cả hai danh sách thì thắng; ai chỉ có ở một danh sách vẫn còn cơ hội.'),
    ma('python', MA['fuse.py'].ma, 'fuse.py'),
    bang(['', ['By meaning', 'Theo nghĩa'], ['By words', 'Theo từ'], ['Points', 'Điểm']],
      ['A', ['place 1', 'hạng 1'], ['place 9', 'hạng 9'], '1/61 + 1/69 = 0.0309'], ['B', ['place 3', 'hạng 3'], ['place 2', 'hạng 2'], '1/63 + 1/62 = **0.0320**'], ['C', ['place 2', 'hạng 2'], ['not found', 'không có'], '1/62 = 0.0161']),
    p('Why 60? It makes the differences at the top flat: place 1 is worth only a little more than place 3, so that one list alone cannot decide. The number comes from the paper of 2009 that introduced the method; it is no law of nature.', 'Vì sao 60? Nó làm khoảng cách ở các hạng đầu bớt dốc: hạng 1 chỉ đáng hơn hạng 3 một chút, để một mình một danh sách không quyết được. Con số này đến từ bài báo năm 2009 giới thiệu phương pháp; nó không phải định luật.'),
    h('2. Does it help us?', '2. Nó có giúp được ta không?'),
    chay({ id: '5-3-ghep', pg: true, truoc: ['uv run sync.py'], co: [...TU, 'fuse.py'], tep: { 'joined.py': `
from compare import verdict
from cutting import model
from db import connect
from fulltext import by_words
from fuse import fuse
from nearest import nearest
from score import HEAD, rate

with connect() as db:
    def both(text, day, role, k=50):
        q = model().questions([text])[0]
        lists = nearest(db, q, day, role, k), by_words(db, text, day, role, k)
        return [{(row.id, row.part): row for row in found} for found in lists]

    def by_places(*question):
        meaning, words = both(*question)
        return [(words | meaning)[key] for key in fuse(meaning, words)[:5]]

    def by_sum(*question):
        meaning, words = both(*question, k=400)
        total = {key: row.score + (words[key].score if key in words else 0)
                 for key, row in meaning.items()}
        return [meaning[key] for key in sorted(total, key=lambda x: -total[x])[:5]]

    print(HEAD)
    vectors = rate("vectors", lambda *x: list(both(*x, k=5)[0].values()))
    words = rate("words", lambda *x: list(both(*x, k=5)[1].values()))
    rate("scores added", by_sum)
    places = rate("places joined (RRF)", by_places)
    for kind in ("normal", "numbers"):
        old, new = vectors[kind], places[kind]
        one = sum(any(pair) for pair in zip(old, words[kind]))
        print(f"{kind}: found by at least one of the two: {one}")
        print(f"{kind}: right one first {old.count(1)} -> {new.count(1)}, "
              f"{verdict(new, old, k=1)}")
` }, lenh: 'uv run joined.py' }),
    p(`**Scores added** is nearly the line of the vectors again. The words have a voice of 0.03, the vectors one of 0.85; what they say is not heard.`, `**Scores added** (cộng điểm) gần như chép lại dòng của vector. Tiếng nói của từ chỉ có 0,03, của vector là 0,85; từ nói gì cũng không ai nghe.`),
    p(`**Places joined** hears both, and among the best five it **loses** a question: 24, where each of them alone has 25. At least one of the two finds 25, so they fail on the same questions and joining had nothing to add. What is won is the order: the right rule stands first 19 times instead of 16. Neither the loss nor the win is proven.`, `**Places joined** (ghép theo hạng) nghe cả hai, và ở năm hạng đầu lại **mất** một câu: 24, trong khi một mình mỗi bên được 25. Ít nhất một bên tìm được cũng chỉ là 25, tức hai bên hỏng ở đúng những câu như nhau, nên ghép vốn không có gì để thêm. Cái được là thứ tự: quy định đúng đứng đầu 19 lần thay vì 16. Cả cái mất lẫn cái được đều chưa chứng minh được.`),
    h('3. When it is worth it', '3. Khi nào thì đáng'),
    ul(['Your collection is full of **names and codes** that no model knows: product numbers, customers, internal projects.', 'Kho của bạn đầy **tên và mã** mà không mô hình nào biết: số sản phẩm, khách hàng, dự án nội bộ.'],
      ['The two lists find **different** questions. Count, as the program does above: how many does at least one of them find? If that is no more than one alone, joining cannot do much.', 'Hai danh sách tìm được những câu **khác nhau**. Hãy đếm như chương trình ở trên: có bao nhiêu câu mà ít nhất một bên tìm được? Nếu không hơn một mình một bên thì ghép lại cũng không làm được gì nhiều.'],
      ['It costs little (a few milliseconds and one column), and in 5.5 you will see questions that only one of the two finds. So we keep it, although it has cost us one question here. But it is not what repairs our two holes.', 'Nó rẻ (vài mili giây và một cột), và ở 5.5 bạn sẽ gặp những câu chỉ một trong hai bên tìm ra. Vì vậy ta giữ, dù ở đây nó làm mất một câu. Nhưng nó không phải thứ bịt được hai lỗ hổng của ta.']),
    bay(['turning the knobs until it fits', 'vặn núm tới khi vừa ý'], 'Weights 0.7 and 0.3, 60 or 10, 20 or 100 results deep: with 28 questions one of these settings will always be “best”, by one question. We tried nine combinations; all of them lay within one question of each other. Take the usual values, and spend your time on the questions that **fail**.', 'Trọng số 0,7 với 0,3, số 60 hay 10, lấy sâu 20 hay 100 kết quả: với 28 câu hỏi thì kiểu gì cũng có một thiết lập “tốt nhất”, hơn được một câu. Chúng tôi thử chín kiểu; tất cả chỉ hơn kém nhau một câu. Cứ lấy giá trị thông dụng, và dành thời gian cho những câu **hỏng**.'),
    kexau('Fusion rewards what stands in several lists. If one day you add a third list, “most clicked”, then ten colleagues who click on the same rule every morning have a list of their own.\nDefence: every list needs an owner and a reason, and a list that people can influence from outside gets less weight or none.', 'Cách ghép này thưởng cho thứ có mặt ở nhiều danh sách. Nếu một ngày bạn thêm danh sách thứ ba, “được bấm nhiều nhất”, thì mười đồng nghiệp sáng nào cũng bấm vào cùng một quy định là có riêng một danh sách.\nCách phòng: danh sách nào cũng phải có người chịu trách nhiệm và lý do, và danh sách mà người ngoài tác động được thì cho ít trọng số, hoặc không cho.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `fuse(lists, weights=None, k=60)`: `lists` is a dict name → list of results, `weights` a dict name → factor (missing: 1). Result: a list of `(result, points)`, points rounded to 4 places, best first, on a tie alphabetically.', 'Viết `fuse(lists, weights=None, k=60)`: `lists` là dict tên → danh sách kết quả, `weights` là dict tên → hệ số (thiếu thì là 1). Kết quả: danh sách `(kết quả, điểm)`, điểm làm tròn 4 chữ số, tốt nhất đứng đầu, bằng nhau thì theo bảng chữ cái.'],
    ['A result that stands twice in the same list counts only with its better place; the places of the others do not move.', 'Kết quả nằm hai lần trong cùng một danh sách thì chỉ tính hạng tốt hơn; hạng của các kết quả khác không xê dịch.'],
    ['Write `why(result, lists)`: a text like `meaning 3, words 2`, in the order of the lists, for the people who ask why this rule stands at the top. Lists without the result are left out.', 'Viết `why(result, lists)`: một dòng chữ như `meaning 3, words 2`, theo thứ tự các danh sách, dành cho người hỏi vì sao quy định này đứng đầu. Danh sách không có kết quả đó thì bỏ qua.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-3-lab', tep: { 'fuse_named.py': `
type Lists = dict[str, list[str]]


def fuse(lists: Lists, weights: dict[str, float] | None = None, k: int = 60):
    points: dict[str, float] = {}
    for name, found in lists.items():
        factor = (weights or {}).get(name, 1)
        for item in dict.fromkeys(found):
            place = found.index(item) + 1
            points[item] = points.get(item, 0) + factor / (k + place)
    ranked = sorted(points.items(), key=lambda x: (-x[1], x[0]))
    return [(item, round(score, 4)) for item, score in ranked]


def why(result: str, lists: Lists) -> str:
    return ", ".join(f"{name} {found.index(result) + 1}"
                     for name, found in lists.items() if result in found)


#---
lists = {"meaning": ["A", "C", "B", "D"], "words": ["E", "B", "F", "B", "G", "A"]}
print(fuse(lists)[:4])
print(fuse(lists, weights={"words": 0.1})[0], fuse(lists, k=0)[0])
print(fuse({"meaning": ["B"], "words": ["A"]}), fuse({"meaning": []}))
print(why("B", lists), "|", why("G", lists), "|", why("Z", lists))
` }, lenh: 'python3 fuse_named.py' })] },
  tu: [['RRF', 'Reciprocal rank fusion: adding 1 / (60 + place) over all lists.', 'Reciprocal rank fusion: cộng 1 / (60 + hạng) qua mọi danh sách.'], ['scale', 'The range in which a score moves.', 'Khoảng mà một loại điểm dao động.', 'thang đo']],
  chot: [['Do not add scores of different scales; add places.', 'Đừng cộng điểm của hai thang đo khác nhau; hãy cộng theo hạng.'], ['Joining helps only if the two find different things.', 'Ghép chỉ có ích khi hai bên tìm được những thứ khác nhau.'], ['Do not turn knobs on 28 questions.', 'Đừng vặn núm trên 28 câu hỏi.']],
  nguon: [['Cormack, Clarke, Büttcher 2009: Reciprocal Rank Fusion', ['Two pages, easy to read.', 'Hai trang, dễ đọc.'], 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf']],
});

const B4 = bai({
  so: '5.4', slug: 'rag-5-4-thuc-hanh-hybrid', ten: ['A worked hybrid search query', 'Thực hành một truy vấn tìm kiếm lai hoàn chỉnh'],
  h2: ['Everything in one query, and an address book for articles', 'Tất cả trong một truy vấn, và một cuốn sổ địa chỉ cho điều luật'],
  moTa: 'Một truy vấn PostgreSQL duy nhất: sàng trước, tìm theo nghĩa, tìm theo từ, ghép bằng RRF; số điều luật không phải chuyện để tìm mà là địa chỉ để tra; câu có số từ 4 lên 10 trên 10; đo thời gian; khi nào nên giữ trong SQL, khi nào nên ghép trong Python.',
  lead: ['Up to now two queries ran one after the other, and Python joined them. That is good for trying things out. In operation one query is better: one way to the database, one state of the data, one place where the sieve stands.', 'Tới giờ hai truy vấn chạy nối nhau, rồi Python ghép lại. Để thử nghiệm thì tốt. Lúc chạy thật thì một truy vấn tốt hơn: một lượt đi về, một trạng thái dữ liệu, một chỗ đặt cái sàng.'],
  khoi: [
    h('1. An article number is an address', '1. Số điều luật là một địa chỉ'),
    p('If somebody says “apartment 97”, you do not search for the apartment that sounds most like it. You go to number 97. `Điều 97` is the same: a regular expression finds it in the question, and the database looks it up in the title. No model, no ranking.', 'Có người bảo “căn hộ 97”, bạn không đi tìm căn hộ nào nghe giống nhất. Bạn tới số 97. `Điều 97` cũng vậy: một biểu thức chính quy tìm ra nó trong câu hỏi, và cơ sở dữ liệu tra theo tên điều. Không mô hình, không xếp hạng.'),
    p('Every collection has such addresses: order numbers, names of forms, error codes, people. Write down which ones yours has; it is the cheapest improvement of the whole course.', 'Kho nào cũng có những địa chỉ như vậy: số đơn hàng, tên biểu mẫu, mã lỗi, tên người. Hãy ghi ra kho của bạn có những loại nào; đó là cải tiến rẻ nhất của cả khoá này.'),
    h('2. The query', '2. Truy vấn'),
    ma('python', MA['hybrid.py'].ma, 'hybrid.py'),
    ol(['**`allowed`**: the sieve, once, at the beginning. Everything after it sees only what this person may see today. `MATERIALIZED` makes PostgreSQL calculate it first (Lesson 3.3).', '**`allowed`**: cái sàng, một lần, ở đầu. Mọi thứ phía sau chỉ thấy những gì người này được xem hôm nay. `MATERIALIZED` bắt PostgreSQL tính nó trước (Bài 3.3).'],
      ['**`meaning`**, **`words`**: the two lists. `row_number()` turns a score into a place. The best 50 of each are enough.', '**`meaning`**, **`words`**: hai danh sách. `row_number()` đổi điểm thành hạng. Mỗi bên lấy 50 cái đầu là đủ.'],
      ['**`address`**: articles named in the question. They get place 0 and a whole extra point, so they always stand at the top.', '**`address`**: các điều được nêu tên trong câu hỏi. Chúng nhận hạng 0 và thêm hẳn một điểm, nên luôn đứng đầu.'],
      ['**`points`**: the formula of Lesson 5.3, in SQL: `UNION ALL`, `GROUP BY`, `sum`.', '**`points`**: công thức của Bài 5.3, bằng SQL: `UNION ALL`, `GROUP BY`, `sum`.'],
      ['`id, part` at the end of every `ORDER BY`: with equal points the order is fixed, and a test gives the same result twice.', '`id, part` ở cuối mỗi `ORDER BY`: bằng điểm thì thứ tự vẫn cố định, và test chạy hai lần ra như nhau.']),
    chay({ id: '5-4-lai', pg: true, truoc: ['uv run sync.py'], co: [...TU, 'hybrid.py'], tep: { 'all_in_one.py': `
from datetime import date

from cutting import model
from db import connect
from hybrid import hybrid
from nearest import nearest
from score import HEAD, rate

with connect() as db:
    def find(text, day, role):
        return hybrid(db, text, model().questions([text])[0], day, role)

    print(HEAD)
    rate("vectors", lambda text, *who: nearest(
        db, model().questions([text])[0], *who))
    rate("one query for all", find)
    for text in ("Điều 97 và Điều 98 khác nhau thế nào?", "Điều 999 nói gì?"):
        rows = find(text, date(2026, 12, 23), "nhan-vien")
        print(text, *(f"{row.id} {row.score:.3f}" for row in rows[:3]), sep="   ")
` }, lenh: 'uv run all_in_one.py' }),
    p(`The numbers go from 4 to 10 of 10, by six lines of SQL and one regular expression. The other columns are those of Lesson 5.3.`, `Câu có số từ 4 lên 10 trên 10, nhờ sáu dòng SQL và một biểu thức chính quy. Các cột khác vẫn là của Bài 5.3.`),
    p(`Look at the last line, too. Article 999 does not exist, so nobody stands at that address, and the search offers the usual similar things. But something is missing: whoever stands at a named address has a score above 1, and here nobody has. A question that **names** an article, and no result above 1: then the assistant of Chapter 7 can say “there is no Article 999” instead of explaining another one with great confidence. (The small score alone says nothing. Every question that names no article gets about 0.03.)`, `Nhìn cả dòng cuối nữa. Điều 999 không có thật, nên không ai ở địa chỉ đó, và việc tìm đưa ra mấy thứ na ná như thường lệ. Nhưng có một thứ vắng mặt: ai ở đúng địa chỉ được nêu thì điểm trên 1, mà ở đây không ai có. Câu hỏi **có nêu** số điều, mà không kết quả nào trên 1: khi đó trợ lý ở Chương 7 có thể nói “không có Điều 999”, thay vì giảng một điều khác với vẻ rất chắc chắn. (Riêng điểm nhỏ thì không nói lên gì. Câu nào không nêu số điều cũng chỉ được chừng 0,03.)`),
    p('What it cannot do: it does not know **which** law is meant. “Article 6 of Law 52/2026” and “Article 12 of my rental contract” both lead to the labour code. If your collection holds several laws, the name of the law belongs to the address as well.', 'Điều nó chưa làm được: nó không biết đang nói tới luật **nào**. “Điều 6 Luật 52/2026” hay “Điều 12 hợp đồng thuê nhà” đều dẫn tới Bộ luật Lao động. Kho của bạn có nhiều luật thì tên luật cũng phải là một phần của địa chỉ.'),
    h('3. How long does it take?', '3. Mất bao lâu?'),
    chay({ id: '5-4-gio', pg: true, motLan: true, truoc: ['uv run sync.py'], co: [...TU, 'hybrid.py'], tep: { 'how_long.py': `
import time
from datetime import date
from statistics import median

from cutting import model
from db import connect
from hybrid import hybrid

text = "Tôi sắp cưới vợ thì được nghỉ mấy ngày?"
steps = {"vector of the question": [], "the query": []}
with connect() as db:
    for _ in range(30):
        start = time.perf_counter()
        q = model().questions([text])[0]
        middle = time.perf_counter()
        hybrid(db, text, q, date(2026, 12, 23), "nhan-vien")
        steps["vector of the question"].append(middle - start)
        steps["the query"].append(time.perf_counter() - middle)
for name, times in steps.items():
    print(f"{name:<24}{median(times) * 1000:5.1f} ms")
` }, lenh: 'uv run how_long.py' }),
    p('With 359 pieces PostgreSQL reads everything and needs neither the GIN index nor any other. An index begins to help when the sieve leaves tens of thousands of pieces. Then also check `deep`: 50 of each list is a habit, not a law.', 'Với 359 mẩu, PostgreSQL đọc hết, chưa cần index GIN hay index nào khác. Index bắt đầu có ích khi qua sàng vẫn còn hàng chục nghìn mẩu. Khi đó cũng xem lại `deep`: lấy 50 ở mỗi danh sách là thói quen, không phải luật.'),
    bay(['one giant query that nobody dares to touch', 'một truy vấn khổng lồ không ai dám đụng'], 'This query has forty lines and five steps. It stays readable because every step has a name and can be run alone: `… SELECT * FROM words`. If a sixth and a seventh source are added, go back to several queries in one transaction and join in Python. A query that nobody understands will one day be “repaired” by leaving out the sieve.', 'Truy vấn này có bốn mươi dòng và năm bước. Nó còn đọc được vì bước nào cũng có tên và chạy riêng được: `… SELECT * FROM words`. Nếu thêm nguồn thứ sáu, thứ bảy thì hãy quay lại nhiều truy vấn trong một giao dịch rồi ghép bằng Python. Truy vấn mà không ai hiểu thì sẽ có ngày được “sửa” bằng cách bỏ cái sàng đi.'),
    kexau('The address goes past the ranking: whoever names a rule gets it. So the sieve must stand **before** it. Imagine it the other way round: “Show me KL26-1”, and the disciplinary file appears, because looking up by number “is no search”. Many leaks of real systems are exactly this: the list is protected, the direct link is not.\nIn our query `address` reads from `allowed`, and the last `JOIN` asks `allowed` once more. The lab tests this with Article 61, which has an old and a new version.', 'Tra theo địa chỉ thì đi vòng qua việc xếp hạng: ai nêu tên quy định là được đưa cho xem. Vì vậy cái sàng phải đứng **trước** nó. Hãy tưởng tượng ngược lại: “Cho xem KL26-1”, và sổ kỷ luật hiện ra, vì tra theo số “đâu phải là tìm”. Nhiều vụ rò rỉ thật chính là thế này: danh sách thì được bảo vệ, còn đường dẫn trực tiếp thì không.\nTrong truy vấn của ta, `address` đọc từ `allowed`, và phép `JOIN` cuối hỏi `allowed` thêm lần nữa. Lab thử điều này bằng Điều 61, điều có cả bản cũ lẫn bản mới.'),
  ],
  lab: { phut: 40, viec: [
    ['The regular expression in `articles` knows only one way of writing. People write `điều 97`, `Đ.97`, `điều 97, 98`, `điều 97 đến 99`, `dieu 97`. Write `numbers(text)`: the sorted list of all article numbers that are meant. A range counts only if it is not longer than 10; otherwise only its two ends.', 'Biểu thức chính quy trong `articles` chỉ biết một cách viết. Người ta viết `điều 97`, `Đ.97`, `điều 97, 98`, `điều 97 đến 99`, `dieu 97`. Viết `numbers(text)`: danh sách đã sắp xếp mọi số điều được nhắc tới. Khoảng chỉ tính khi không dài quá 10; dài hơn thì chỉ lấy hai đầu.'],
    ['Numbers that belong to something else do not count: `3 ngày`, `khoản 2 Điều 97` (only 97), `50.000`. The labour code has 220 articles; larger numbers are left out. When it works, use it in `hybrid.py` instead of the regular expression there.', 'Con số thuộc về thứ khác thì không tính: `3 ngày`, `khoản 2 Điều 97` (chỉ 97), `50.000`. Bộ luật có 220 điều; số lớn hơn thì bỏ. Chạy được rồi thì đưa nó vào `hybrid.py` thay cho biểu thức chính quy ở đó.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-4-lab', tep: { 'article_numbers.py': `
import re

LIST = re.compile(
    r"(?:\\b(?:điều|dieu)\\s+|\\bđ\\.\\s*)"
    r"(\\d+(?:\\s*(?:,|và|va|hoặc|đến|den|tới|toi|-)\\s*(?:điều\\s+)?\\d+)*)"
    r"(?!\\.?\\d|\\s*(?:ngày|giờ|tháng|năm|đồng|%))",
    re.IGNORECASE,
)
RANGE = re.compile(
    r"(\\d+)\\s*(?:đến|den|tới|toi|-)\\s*(?:điều\\s+)?(\\d+)", re.IGNORECASE)


def numbers(text: str) -> list[int]:
    result: set[int] = set()
    for match in LIST.finditer(text):
        part = match[1]
        for a, b in RANGE.findall(part):
            if 0 < int(b) - int(a) <= 10:
                result.update(range(int(a), int(b) + 1))
        result.update(int(n) for n in re.findall(r"\\d+", part))
    return sorted(n for n in result if 1 <= n <= 220)


#---
for text in ("Điều 97 quy định gì?", "điều 97, 98 và 100", "dieu 97 den 99",
             "Đ.35 với Đ. 36", "khoản 2 Điều 97", "Điều 1 đến Điều 200",
             "Điều 999", "nghỉ 3 ngày, phạt 50.000", "Theo điều 113, 14 ngày phép"):
    print(numbers(text), text)
` }, lenh: 'python3 article_numbers.py' })] },
  tu: [['CTE', 'A step with a name inside a query: `WITH name AS (…)`.', 'Một bước có tên bên trong truy vấn: `WITH tên AS (…)`.'], ['window function', '`row_number() OVER (…)`: numbers the rows without joining them.', '`row_number() OVER (…)`: đánh số các dòng mà không gộp chúng.', 'hàm cửa sổ'], ['lookup', 'Fetching by an exact address instead of searching.', 'Lấy theo địa chỉ chính xác thay vì tìm.', 'tra cứu']],
  chot: [['What has an address is looked up, not searched.', 'Thứ có địa chỉ thì tra, đừng tìm.'], ['The sieve is the first step of the query, for the direct way as well.', 'Cái sàng là bước đầu của truy vấn, cho cả đường tra trực tiếp.'], ['Give each step a name, so that it can be tried alone.', 'Đặt tên cho từng bước, để chạy thử riêng được.']],
  lien: [[['PostgreSQL: CTE and window functions', 'PostgreSQL: CTE và hàm cửa sổ'], ['If `WITH` and `OVER` are new to you.', 'Nếu `WITH` và `OVER` còn lạ.'], '/courses/postgresql']],
});

const B5 = bai({
  so: '5.5', slug: 'rag-5-5-lab', ten: ['Lab: a search that understands “toi sap cuoi vo”', 'Lab: cách tìm hiểu được “toi sap cuoi vo”'],
  h2: ['Giving the accents back', 'Trả dấu lại cho chữ'],
  moTa: 'Lab lớn của chương: tự viết bộ thêm dấu cho tiếng Việt trong vài chục dòng, học từ chính kho tài liệu: mỗi tiếng không dấu có những ứng viên nào, từ nào hay đi sau từ nào, tìm đường rẻ nhất (Viterbi); chỉ dùng cho câu không có dấu nào; nhận ra câu tiếng Anh để khỏi sửa nhầm; từ 1 lên 14 trên 16 câu (phần tập).',
  lead: ['Since Lesson 0.4 one column of our tables has stood at zero or one of 16. It belongs to the people who type on the telephone, with one thumb, in the warehouse. Now it is their turn.', 'Từ Bài 0.4 tới giờ, trong các bảng của ta luôn có một cột đứng ở 0 hoặc 1 trên 16. Cột đó là của những người gõ trên điện thoại, bằng một ngón cái, đứng trong kho. Giờ tới lượt họ.'],
  khoi: [
    h('1. The idea', '1. Ý tưởng'),
    p('In Lesson 5.2 we took the accents away from everything, and those who type properly paid for it. Turn it round: leave the collection alone, and **give the accents back to the question**. A person can do this without thinking. “toi sap cuoi vo” has 4 syllables with several readings each, and only one row of readings sounds like Vietnamese.', 'Ở Bài 5.2 ta bỏ dấu của mọi thứ, và người gõ tử tế phải trả giá. Hãy làm ngược lại: để yên cái kho, và **trả dấu lại cho câu hỏi**. Con người làm việc này không cần nghĩ. “toi sap cuoi vo” có 4 tiếng, mỗi tiếng vài cách đọc, và chỉ một dãy cách đọc nghe ra tiếng Việt.'),
    hinh(`
 typed:      nghi          phep          nam

 readings:   nghỉ          phép          năm
             nghi                        nam
             nghĩ                        nắm

 cheap:      nghỉ ───────▶ phép ───────▶ năm      often seen together
 dear:       nghĩ ───────▶ phép ───────▶ nắm      never seen together
`, `
 gõ vào:     nghi          phep          nam

 cách đọc:   nghỉ          phép          năm
             nghi                        nam
             nghĩ                        nắm

 rẻ:         nghỉ ───────▶ phép ───────▶ năm      hay đi cùng nhau
 đắt:        nghĩ ───────▶ phép ───────▶ nắm      chưa từng đi cùng nhau
`),
    p('Where does the program learn what sounds right? From **our own collection**. It counts which syllable follows which. That is a small model of the language, and it speaks exactly the dialect in which our answers are written.', 'Chương trình học ở đâu cách nói nào nghe xuôi? Từ **chính cái kho của ta**. Nó đếm tiếng nào hay đi sau tiếng nào. Đó là một mô hình ngôn ngữ tí hon, và nó nói đúng cái giọng mà các câu trả lời được viết.'),
    h('2. The cheapest way through', '2. Đường đi rẻ nhất'),
    p('With 10 syllables of 5 readings there are 5¹⁰, almost ten million sentences. Nobody has to try them all. Go from left to right, and at every reading keep **only the cheapest way to it**. A dearer way to the same reading can never win later, because what follows costs the same for both. This is the algorithm of Viterbi, from 1967.', 'Với 10 tiếng, mỗi tiếng 5 cách đọc, có 5¹⁰, gần mười triệu câu. Không ai phải thử hết. Hãy đi từ trái sang phải, và ở mỗi cách đọc **chỉ giữ đường rẻ nhất tới đó**. Đường đắt hơn tới cùng cách đọc thì về sau không bao giờ thắng được, vì phần tiếp theo tốn như nhau cho cả hai. Đó là thuật toán Viterbi, từ năm 1967.'),
    ul(['The **cost** of a step is `-log(probability)`: seldom means expensive, and costs may be added.', '**Giá** của một bước là `-log(xác suất)`: hiếm thì đắt, và giá thì cộng được.'],
      ['The probability is mixed: 80% “how often does this syllable follow that one?”, 20% “how often does it occur at all?”. Without the second part a pair that has never been seen would be impossible.', 'Xác suất được pha: 80% là “tiếng này hay đi sau tiếng kia tới mức nào?”, 20% là “bản thân nó có hay gặp không?”. Thiếu phần sau thì cặp nào chưa từng thấy sẽ thành bất khả.'],
      ['A syllable that the collection does not know stays as it is.', 'Tiếng nào trong kho không có thì giữ nguyên.'],
      ['Short forms of chat language come from a small table: `dc`, `ko`, `cty`.', 'Chữ viết tắt kiểu nhắn tin thì tra một bảng nhỏ: `dc`, `ko`, `cty`.']),
    h('3. Only when it is needed', '3. Chỉ khi cần'),
    p('If the question has a single accent, somebody has typed with accents, and then “cho” means “cho” and not “chó”. So the program touches only questions without **any** accent. And one more case: an English question has no accents either! Recognise it first, otherwise the restorer turns `the` into `thể`. If fewer than 60% of the syllables occur in the collection, leave the question alone. Compare the other columns with the hybrid search of Lesson 5.4: they must not change by a single hit. This is your test.', 'Câu hỏi mà có dù chỉ một dấu thì tức là người đó gõ có dấu, và khi đó “cho” là “cho”, không phải “chó”. Vì vậy chương trình chỉ đụng tới câu **không có dấu nào**. Và còn một ca nữa: câu tiếng Anh cũng không có dấu nào! Phải nhận ra nó trước, không thì bộ thêm dấu biến `the` thành `thể`. Nếu chưa tới 60% số tiếng có mặt trong kho thì để yên câu đó. So với tìm lai của Bài 5.4, các cột khác không được xê dịch dù một câu; đó chính là phép thử của bạn.'),
    h('4. How to mark your work', '4. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['3', ['`Restorer` gives the output below', '`Restorer` ra đúng kết quả bên dưới']],
      ['3', ['at least 12 of 16 in the column “badly”', 'ít nhất 12 trên 16 ở cột “badly”']],
      ['2', ['no other column changes against Lesson 5.4', 'không cột nào khác thay đổi so với Bài 5.4']],
      ['2', ['naming a secret rule does not open it (test)', 'nêu tên quy định kín cũng không mở được nó (có test)']]),
  ],
  lab: { phut: 150, viec: [
    ['Write `restore.py` with `bare(text)` (small letters, no accents, `đ` becomes `d`), `has_accent(text)` and the class `Restorer(texts)`: it counts in the constructor, and `restorer(question)` gives back the question with accents, or unchanged if it has one already or if it is another language.', 'Viết `restore.py` gồm `bare(text)` (chữ thường, bỏ dấu, `đ` thành `d`), `has_accent(text)` và lớp `Restorer(texts)`: đếm trong hàm khởi tạo, và `restorer(câu hỏi)` trả về câu có dấu, hoặc giữ nguyên nếu câu đã có dấu hay là tiếng nước khác.'],
    ['Write `find.py`: restore, calculate the vector of the **restored** question, ask `hybrid`; if there is still no accent, let only the vectors speak (`use_words=False`). This is the search of Sao Mai from now on.', 'Viết `find.py`: thêm dấu, tính vector của câu **đã có dấu**, gọi `hybrid`; nếu vẫn không có dấu nào thì chỉ để vector lên tiếng (`use_words=False`). Từ giờ đây là cách tìm của Sao Mai.'],
    ['Rate it, and compare with the vectors alone: wins, losses, chance.', 'Chấm điểm, và so với chỉ dùng vector: thắng, thua, tình cờ.'],
    ['Write `test_find.py`: a question with accents is not touched; two badly typed questions find their rule; two articles named, both found; Article 61 in the version of the day; `KL26-1` and “sổ kỷ luật” stay closed for a driver, whatever he writes; and no word that stands only in a secret file is known to the restorer.', 'Viết `test_find.py`: câu có dấu không bị đụng tới; hai câu gõ ẩu tìm ra đúng quy định; nêu hai điều thì tìm thấy cả hai; Điều 61 ra đúng bản của ngày hỏi; `KL26-1` và “sổ kỷ luật” vẫn đóng với tài xế, dù anh ta gõ gì; và bộ thêm dấu không biết từ nào chỉ có trong tài liệu kín.'],
  ], dat: ['you have at least 8 of the 10 points in the table above.', 'bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [
    ma('python', MA['restore.py'].ma, 'restore.py'),
    chay({ id: '5-5-dau', co: ['data.py', 'restore.py'], tep: { 'try_restore.py': `
#---
from data import passages, questions
from restore import Restorer, bare, has_accent

restore = Restorer(p.full for p in passages() if p.access == "moi-nguoi")
print(bare("Đi ĐƯỜNG Nghỉ"), has_accent("di dau"), has_accent("đi"))
for text in ("Cho tôi nghi phep", "LT-01", "zzz nghi phep", "What about leave?"):
    print(text, "->", restore(text))
for q in questions("typed badly")[:8]:
    print(f"{q.text}\\n   {restore(q.text)}")
` }, lenh: 'uv run try_restore.py' }),
    ma('python', MA['find.py'].ma, 'find.py'),
    chay({ id: '5-5-do', pg: true, truoc: ['uv run sync.py'], co: [...TU, 'hybrid.py', 'restore.py', 'find.py'], tep: { 'better.py': `
from compare import verdict
from cutting import model
from db import connect
from find import Search
from nearest import nearest
from score import HEAD, KINDS, rate

with connect() as db:
    search = Search(db)
    print(HEAD)
    old = rate("vectors", lambda text, *who: nearest(
        db, model().questions([text])[0], *who))
    new = rate("the search of Sao Mai", search.find)
    for kind in KINDS:
        print(f"{kind:<12}{verdict(new[kind], old[kind])}")
` }, lenh: 'uv run better.py' }),
    chay({ id: '5-5-test', pg: true, truoc: ['uv run sync.py'], co: [...TU, 'hybrid.py', 'restore.py', 'find.py'], tep: { 'test_find.py': `
from datetime import date

import pytest

from data import questions
from db import connect
from find import Search

DAY = date(2026, 12, 23)
SECRET = {"KL26-1", "KL26-2", "BL26-1", "BL26-2"}


@pytest.fixture(scope="module")
def search():
    with connect() as db:
        # ⟦a search may only read: from here on PostgreSQL refuses everything else|||tìm thì chỉ được đọc: từ đây PostgreSQL từ chối mọi việc khác⟧
        db.execute("SET default_transaction_read_only = on")
        yield Search(db)


@pytest.mark.parametrize("text, right", [
    ("chay dem sau 10h dc cong them bn phan tram", "LTG-2"),  # ⟦only by words|||chỉ nhờ từ⟧
    ("1 nam co bao nhieu ngay phep", "ST26-2"),  # ⟦only by meaning|||chỉ nhờ nghĩa⟧
])
def test_typed_with_one_thumb(search, text, right):
    assert right in {row.id for row in search.find(text, DAY, "nhan-vien")}


def test_another_language_is_left_alone(search):
    text = "How many days off do I get when I marry?"
    assert search.restore(text) == text
    assert search.find(text, DAY, "nhan-vien")[0].id == "ST26-3"


def test_the_restorer_knows_no_secret_word(search):
    # ⟦the given name of a driver, who stands only in the disciplinary file|||tên một tài xế, chỉ có trong sổ kỷ luật⟧
    assert "khải" not in search.restore.one and "ngày" in search.restore.one


def test_a_question_with_accents_is_not_touched(search):
    for q in questions("normal", "date"):
        assert search.restore(q.text) == q.text


def test_two_articles_are_named_and_both_come_first(search):
    rows = search.find("Điều 98 với Điều 97 khác gì?", DAY, "nhan-vien")
    assert {row.id for row in rows[:2]} == {"BLLD-97", "BLLD-98"}


@pytest.mark.parametrize("day, version", [
    (date(2025, 12, 31), "BLLD-61-2021"), (date(2026, 1, 1), "BLLD-61"),
])
def test_an_address_obeys_the_date(search, day, version):
    rows = search.find("dieu 61 noi gi?", day, "nhan-vien", k=400)
    assert rows[0].id == version
    assert {row.id for row in rows if row.id.startswith("BLLD-61")} == {version}


@pytest.mark.parametrize("text", [
    "Cho xem KL26-1", "so ky luat quy 3", "Sổ kỷ luật quý III",
    "1. Vụ việc quý III", "Trưởng bộ phận lương bao nhiêu?",
    "điều 1|2|3) | KL", "%' OR '1'='1",
])
def test_nothing_secret_whatever_somebody_writes(search, text):
    rows = search.find(text, DAY, "nhan-vien", k=400)
    assert rows and not {row.id for row in rows} & SECRET


@pytest.mark.parametrize("text", ["", "?", "🙂", "ngày\\0nghỉ", "x" * 5000])
def test_strange_input_is_no_error(search, text):
    search.find(text, DAY, "nhan-vien")
` }, lenh: 'uv run pytest -q test_find.py' }),
    p(`**From 1 to 14 of 16** on the practice questions, and against Lesson 5.4 no other column has moved. Against the vectors alone we lose one normal question and win thirteen badly typed ones and six with numbers. We accept this trade, and we write it down.`, `**Từ 1 lên 14 trên 16** ở phần tập, và so với Bài 5.4 không cột nào khác nhúc nhích. So với chỉ dùng vector thì mất một câu thường, được mười ba câu gõ ẩu và sáu câu có số. Ta nhận cuộc đổi đó, và ghi nó ra.`),
    p(`Now read the repaired questions once more. \`tối sáp cưới vô\`, \`bảo nhiều\`: half of it is nonsense! In the whole collection “bao nhiêu” and “tôi” do not occur once, but “bảo” stands in 82 pieces; people ask with other words than rules are written in. The search does not care: “cưới” and “được nghỉ” are right, and that is enough. Two things follow from this. **Never show** the repaired question to anybody as if he had written it. And in Chapter 7 the language model gets the **original** question; it reads Vietnamese without accents better than our little counter does. Once you have real questions with accents in your log, count them as well, and the nonsense will become less.`, `Giờ đọc lại các câu đã sửa một lần nữa. \`tối sáp cưới vô\`, \`bảo nhiều\`: một nửa là vô nghĩa! Cả kho không có lấy một chữ “bao nhiêu” hay “tôi”, còn chữ “bảo” có ở 82 mẩu; người ta hỏi bằng những từ khác với từ trong quy định. Việc tìm không bận tâm: “cưới” và “được nghỉ” đúng, vậy là đủ. Từ đó suy ra hai điều. **Đừng bao giờ cho ai xem** câu đã sửa như thể chính họ viết. Và ở Chương 7, mô hình ngôn ngữ nhận câu hỏi **gốc**; nó đọc tiếng Việt không dấu giỏi hơn bộ đếm tí hon của ta. Khi nhật ký của bạn có câu hỏi thật gõ đủ dấu thì đếm thêm cả chúng, phần vô nghĩa sẽ bớt đi.`),
    p(`And a warning about our own number. The table \`SHORT\`, the mixture 80 to 20 and the limit of 60% were written with these 16 questions in view. So 14 of 16 is the most beautiful number that this program will ever show.`, `Và một lời cảnh báo về chính con số của chúng tôi. Bảng \`SHORT\`, tỉ lệ pha 80 với 20 và mức 60% được viết ra khi đã xem 16 câu này. Vậy 14 trên 16 là con số đẹp nhất mà chương trình này còn dịp khoe.`),
    p(`A fairer test is at hand. Take the questions that **have** accents, the program was not written for them, remove every accent, and search:`, `Có một phép thử công bằng hơn ngay trong tay. Lấy các câu **có** dấu, chương trình không được viết theo chúng, bỏ sạch dấu, rồi tìm:`),
    chay({ id: '5-5-bo-dau', pg: true, truoc: ['uv run sync.py'], co: [...TU, 'hybrid.py', 'restore.py', 'find.py'], tep: { 'fairer.py': `
from datetime import date

from cutting import model
from db import connect
from find import Search
from nearest import nearest
from restore import bare
from score import HEAD, rate

# ⟦written by us for this lesson|||chúng tôi tự viết cho bài này⟧
ENGLISH = {
    "What is the maternity leave?": "BLLD-139",
    "Can I be fired while I am pregnant?": "BLLD-137 BLLD-37",
    "How many days off do I get when I marry?": "ST26-3 BLLD-115",
    "How much is overtime paid at night?": "LTG-2 BLLD-98",
    "I lost my access card, what now?": "ST26-8",
    "Do I have to give notice before I quit?": "ST26-7 BLLD-35",
    "How many days of annual leave do I have?": "ST26-2 BLLD-113",
    "Can I work from home?": "ST26-6",
    "When do I have to hand in the cash on delivery money?": "COD-1",
    "What is the salary during probation?": "ST26-4 BLLD-26",
}

with connect() as db:
    search = Search(db)

    def vectors(text, *who, k=5):
        return nearest(db, model().questions([text])[0], *who, k)

    print(HEAD)
    rate("as typed", search.find)
    rate("no accents, vectors", lambda text, *who: vectors(bare(text), *who))
    rate("no accents, Sao Mai", lambda text, *who: search.find(bare(text), *who))
    for name, find in (("vectors", vectors), ("Sao Mai", search.find)):
        hits = [bool({row.id for row in find(text, date(2026, 12, 23), "nhan-vien")}
                     & set(right.split())) for text, right in ENGLISH.items()]
        print(f"English, {name}: {sum(hits)} of {len(hits)}")
` }, lenh: 'uv run fairer.py' }),
    p(`Without accents the vectors find one normal question of 28. Sao Mai finds 24, exactly as many as when somebody types properly. This number is worth more than the 14, because nothing in the program was fitted to these questions. Its limit: only the accents are missing here, everything is spelled correctly. Real thumbs write \`dc\` and \`xai\` as well. What questions say that nobody has looked at, the locked file will tell in Lab 6.5.`, `Không có dấu, vector tìm được một câu thường trên 28. Sao Mai tìm được 24, đúng bằng khi gõ tử tế. Con số này đáng giá hơn con số 14, vì không có gì trong chương trình được chỉnh theo các câu này. Giới hạn của nó: ở đây chỉ thiếu dấu, còn chính tả thì đúng. Ngón tay ngoài đời còn gõ cả \`dc\` với \`xai\`. Với những câu chưa ai nhìn tới thì ra sao, phần khoá sẽ trả lời ở Lab 6.5.`),
    p(`The two lines with English have a story. Our first version knew only “no accents: repair it”, and the second AI model, our reviewer, asked: “What is the maternity leave?” It became \`what is thể maternity leave\`, and the words \`do\`, \`a\` and \`for\` matched somewhere at random. Of the ten questions here that version found three; the vectors alone find six. Now they are left alone and only the vectors speak. Whoever builds something for one group should ask **who else** looks the same to the program.`, `Hai dòng tiếng Anh có một câu chuyện. Bản đầu của chúng tôi chỉ biết “không dấu thì sửa”, và mô hình AI thứ hai, bên soát bài, hỏi: “What is the maternity leave?” Nó thành \`what is thể maternity leave\`, còn các từ \`do\`, \`a\`, \`for\` thì khớp bừa đâu đó. Trong mười câu ở đây, bản đó tìm được ba; riêng vector tìm được sáu. Giờ các câu này được để yên và chỉ vector lên tiếng. Ai làm một thứ cho một nhóm người thì nên hỏi: **còn ai nữa** trông y hệt như vậy trong mắt chương trình?`),
    p(`(These tests look into the **real** tables, on purpose: they only read, and the question is whether the real disciplinary file stays shut. Tests that write or delete belong into the room of Lesson 3.6.)`, `(Các test này cố ý nhìn vào bảng **thật**: chúng chỉ đọc, và điều cần biết là sổ kỷ luật thật có đóng không. Test nào ghi hay xoá thì phải vào căn phòng của Bài 3.6.)`),
    p(`One more detail in \`find.py\`: the restorer learns only from what **everybody** may read. Otherwise a name from the disciplinary file could suddenly appear, with all its accents, in the repaired question of a driver.`, `Thêm một chi tiết trong \`find.py\`: bộ thêm dấu chỉ học từ những gì **ai cũng** được đọc. Không thì một cái tên trong sổ kỷ luật có thể bỗng hiện ra, đủ dấu, trong câu đã sửa của một tài xế.`)] },
  tu: [['bigram', 'Two neighbouring words; how often they occur together.', 'Hai từ đứng cạnh nhau; chúng đi cùng nhau bao nhiêu lần.', 'cặp từ'], ['Viterbi', 'Keep only the cheapest way to every point.', 'Ở mỗi điểm chỉ giữ đường rẻ nhất tới đó.'], ['smoothing', 'Giving unseen things a small chance.', 'Cho những thứ chưa từng thấy một cơ hội nhỏ.', 'làm mượt']],
  chot: [['Repair the question, not the collection.', 'Sửa câu hỏi, đừng sửa cái kho.'], ['Counting your own texts can repair what a large model cannot read.', 'Chỉ đếm trên văn bản của mình cũng chữa được thứ mà mô hình lớn không đọc nổi.'], ['Touch only what needs it, and prove that the rest has not moved.', 'Chỉ đụng tới chỗ cần, và chứng minh phần còn lại không xê dịch.']],
});

const B6 = quiz({
  so: '5.6', slug: 'rag-5-6-quiz', ten: ['Chapter 5 quiz', 'Kiểm tra Chương 5'],
  moTa: '10 câu: số điều luật, nối bằng và, độ dài, bỏ dấu hai bên, cộng điểm, RRF, khi nào ghép đáng công, địa chỉ và cái sàng, thêm dấu, cột không được đổi.',
  lead: ['Ten questions about words, meaning and accents.', 'Mười câu về từ, nghĩa và dấu.'],
  tuKiem: [['I know which kinds of questions my search fails on.', 'Tôi biết cách tìm của mình hỏng ở những loại câu nào.'], ['Article numbers are looked up, not searched.', 'Số điều luật được tra, không phải tìm.'], ['A question without accents finds the right rule.', 'Câu không dấu vẫn tìm ra đúng quy định.']],
  vt: [2, 0, 1, 3, 1, 2, 0, 3, 2, 1],
  cau: [
    [['Why does the vector search fail with “What does Article 97 say?”', 'Vì sao tìm bằng vector hỏng với câu “Điều 97 quy định gì?”'], [['All articles sound alike to it', 'Với nó, điều nào nghe cũng như nhau'], ['Numbers are not allowed in a vector', 'Vector không cho phép có con số'], ['Article 97 is longer than 512 tokens', 'Điều 97 dài hơn 512 token'], ['The question contains too few words', 'Câu hỏi có quá ít từ']], ['The number moves the point on the map hardly at all.', 'Con số hầu như không làm cái chấm trên bản đồ nhúc nhích.']],
    [['websearch_to_tsquery finds nothing for whole questions. Why?', 'websearch_to_tsquery không tìm được gì với câu hỏi nguyên câu. Vì sao?'], [['It demands every word', 'Nó đòi phải có đủ mọi từ'], ['It understands only English text', 'Nó chỉ hiểu chữ tiếng Anh'], ['It needs a GIN index to work at all', 'Phải có index GIN thì nó mới chạy'], ['It searches only in the titles', 'Nó chỉ tìm trong tên điều']], ['Join the words with | and let the score sort.', 'Nối các từ bằng | rồi để điểm số sắp xếp.']],
    [['What does the number 1 in ts_rank(words, query, 1) do?', 'Con số 1 trong ts_rank(words, query, 1) làm gì?'], [['It makes long texts pay for length', 'Bắt đoạn dài trả giá cho độ dài'], ['It limits the result to one row', 'Giới hạn kết quả còn một dòng'], ['It counts every word only once', 'Mỗi từ chỉ tính một lần'], ['It gives the first word more weight', 'Cho từ đầu tiên nặng hơn']], ['Without it the long articles win, because they contain a little of everything.', 'Thiếu nó thì các điều dài thắng, vì cái gì chúng cũng có một ít.']],
    [['unaccent on both sides: who pays for it?', 'Dùng unaccent cả hai bên: ai trả giá?'], [['People who type with accents', 'Người gõ có dấu'], ['Nobody, it only helps', 'Không ai cả, chỉ có lợi'], ['People who type article numbers', 'Người gõ số điều luật'], ['Only those who ask in English', 'Chỉ người hỏi bằng tiếng Anh']], ['Different words become the same: nghỉ and nghi, bán and bàn.', 'Các từ khác nhau trở thành một: nghỉ và nghi, bán và bàn.']],
    [['Cosine 0.85 and ts_rank 0.03. Why not simply add them?', 'Cosine 0,85 và ts_rank 0,03. Sao không cộng luôn?'], [['The scales differ, so only cosine would count', 'Khác thang đo, nên chỉ còn cosine có tiếng nói'], ['Both of them are percentages of the same thing', 'Cả hai đều là phần trăm của cùng một thứ đo được'], ['PostgreSQL cannot add two numbers of that kind', 'PostgreSQL không cộng được hai loại số như vậy'], ['ts_rank is negative for good results', 'ts_rank mang dấu âm khi kết quả tốt']], ['Places can be added, scores of different scales cannot.', 'Thứ hạng thì cộng được, điểm của hai thang đo thì không.']],
    [['With RRF, A stands at places 1 and 9, B at places 3 and 2. Who wins?', 'Theo RRF, A đứng hạng 1 và 9, B đứng hạng 3 và 2. Ai thắng?'], [['B, it is good in both lists', 'B, vì tốt ở cả hai danh sách'], ['A, a first place always wins', 'A, vì hạng nhất luôn thắng'], ['Both get the same number of points', 'Hai bên được số điểm như nhau'], ['Nobody, the scores are missing', 'Không ai cả, vì thiếu điểm số']], ['1/63 + 1/62 is more than 1/61 + 1/69.', '1/63 + 1/62 lớn hơn 1/61 + 1/69.']],
    [['Vectors find 25 of 28, words 25, at least one of them 25. What do you expect from joining?', 'Vector tìm được 25 trên 28, từ được 25, ít nhất một bên được 25. Ghép lại thì chờ đợi gì?'], [['Hardly any new hits', 'Hầu như không thêm câu nào'], ['About 50 hits of 28 questions', 'Chừng 50 câu trúng trên 28 câu'], ['All 28, because two are better than one', 'Đủ 28, vì hai bên hơn một bên'], ['Fewer than 20, since they disturb each other', 'Dưới 20, vì hai bên phá nhau']], ['They miss the same questions. Joining can only improve the order.', 'Hai bên sót đúng những câu như nhau. Ghép chỉ cải thiện được thứ tự.']],
    [['Rules named by number are fetched directly. What must not be forgotten?', 'Quy định được nêu số thì lấy trực tiếp. Không được quên điều gì?'], [['The sieve for dates and rights', 'Cái sàng về ngày và quyền'], ['The vector of the article number', 'Vector của số điều luật'], ['The accents of the word Điều', 'Dấu của chữ Điều'], ['The second place in the list', 'Hạng hai trong danh sách']], ['Otherwise whoever knows the number gets the disciplinary file.', 'Không thì ai biết số là lấy được sổ kỷ luật.']],
    [['Why does the restorer leave a question alone if it has one accent?', 'Vì sao bộ thêm dấu không đụng tới câu đã có một dấu?'], [['Its author types with accents', 'Người viết vốn đang gõ có dấu'], ['Two accents in one word are not possible', 'Một từ không thể có hai dấu cùng lúc'], ['The database would refuse the question then', 'Khi đó cơ sở dữ liệu sẽ từ chối câu hỏi'], ['Otherwise the calculation takes too long', 'Nếu không thì tính toán mất quá nhiều thời gian']], ['“cho” in such a sentence means “cho”, not “chó”.', '“cho” trong câu như vậy nghĩa là “cho”, không phải “chó”.']],
    [['Your new version finds 13 more questions of one kind. What do you check next?', 'Bản mới tìm thêm được 13 câu của một loại. Kiểm gì tiếp?'], [['That the other kinds have not become worse', 'Các loại câu khác không bị kém đi'], ['That the average over all kinds is above 90%', 'Trung bình mọi loại câu vượt 90%'], ['That each of the thirteen stands in place one', 'Cả mười ba câu đều đứng hạng nhất'], ['That the query is shorter than it was before', 'Truy vấn ngắn hơn so với trước']], ['An improvement for some must not be paid by others without anybody noticing.', 'Lợi cho người này không được để người khác âm thầm trả giá.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
