/** Chương 1: chọn mô hình embedding, sinh vector, độ đo, chi phí. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, phaiRa, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const LO0 = lay('1-2-lo', /all passages: (\d+)/);
const LO = (ten, n) => lay('1-2-lo', new RegExp(`${ten} +${n}: calculated +(\\d+)`));
const NG = (muc, cot) => lay('1-3-nguong', new RegExp(`${muc.replace('.', '\\.')} +(?:\\d+ +){${cot - 1}}(\\d+)`));

const B1 = bai({
  so: '1.1', slug: 'rag-1-1-chon-model-embedding', ten: ['Choosing an embedding model', 'Chọn model embedding'],
  h2: ['The most downloaded model of the world, and why it is useless for us', 'Mô hình được tải nhiều nhất thế giới, và vì sao nó vô dụng với ta'],
  moTa: 'Sáu câu hỏi khi chọn mô hình embedding: ngôn ngữ, độ dài đọc được, số chiều, giấy phép, chạy ở đâu, có đo trên câu của mình chưa; so ba mô hình nhỏ trên cùng 44 câu hỏi tiếng Việt; bảng xếp hạng không thay được bộ câu hỏi của bạn.',
  lead: ['Search for “embedding tutorial” and you will meet `all-MiniLM-L6-v2` on every second page. It is small, fast, free, and downloaded more than a hundred million times a month. Let us simply ask it our questions.', 'Tìm “embedding tutorial” thì cứ hai trang bạn gặp `all-MiniLM-L6-v2` một lần. Nó nhỏ, nhanh, miễn phí, mỗi tháng được tải hơn một trăm triệu lần. Ta cứ hỏi thẳng nó bằng câu hỏi của mình xem sao.'],
  khoi: [
    h('1. Three candidates, the same questions', '1. Ba ứng viên, cùng một bộ câu hỏi'),
    p('Fetch the other two with `uv run get_model.py minilm paraphrase` (150 MB; you may delete them after this lesson). The helper `experiment.py` saves us from writing the same loop in every lesson:', 'Tải hai mô hình kia bằng `uv run get_model.py minilm paraphrase` (150 MB; học xong bài này xoá đi cũng được). Tệp phụ `experiment.py` giúp ta khỏi viết đi viết lại cùng một vòng lặp:'),
    ma('python', MA['experiment.py'].ma, 'experiment.py'),
    chay({ id: '1-1-ba', motLan: true, co: ['data.py', 'embed.py', 'index.py', 'measure.py', 'compare.py', 'experiment.py'], tep: { 'three_models.py': `
import time

from compare import verdict
from data import passages
from embed import Embedder
from experiment import both_kinds
from measure import report

results = {}
texts = [p.full for p in passages()]
models = {
    "e5-small": Embedder("model/e5-small"),
    # ⟦no prefixes, and they were trained with shorter texts|||không có tiền tố, và được huấn luyện với đoạn ngắn hơn⟧
    "minilm": Embedder("model/minilm", "", "", limit=256),
    "paraphrase": Embedder("model/paraphrase", "", "", limit=128),
}
for name, model in models.items():
    start = time.perf_counter()
    vectors = model.passages(texts)
    speed = (time.perf_counter() - start) / len(texts) * 1000
    print(f"--- {name}: {vectors.shape[1]} numbers, {speed:.0f} ms per passage")
    results[name] = both_kinds(lambda text: vectors @ model.questions([text])[0])
    for kind, places in results[name].items():
        report(kind, places)
for other in ("minilm", "paraphrase"):
    old = results[other]["normal"]
    print(f"e5-small against {other}:", verdict(results["e5-small"]["normal"], old))
` }, lenh: 'uv run three_models.py' }),
    p('The famous model has learned English. For it, Vietnamese is a heap of strange pieces, and its result is hardly better than rolling dice. And the worst: **no error, no warning**. It gives 384 fine numbers for every sentence. If you had tried it only with “Does this look plausible?”, you would have built three weeks on it.', 'Mô hình nổi tiếng kia học tiếng Anh. Với nó, tiếng Việt là một đống mảnh lạ, và kết quả hầu như không hơn tìm bừa. Điều tệ nhất: **không lỗi, không cảnh báo**. Câu nào nó cũng cho ra 384 con số rất đẹp. Nếu chỉ thử bằng cách nhìn xem “có vẻ hợp lý không”, thì bạn đã xây ba tuần trên nền đó.'),
    p('(If your computer has an Intel processor, a hit more or less is possible: these small versions round differently there.) The two multilingual ones are usable. `e5-small` is a little ahead in our 28 questions; that is not proven yet, but there is a second reason for it: it reads 512 tokens at once and not only 128. And with the questions typed badly **all three** fail. No choice of model repairs this; we will need something else (Chapter 5).', '(Máy bạn dùng bộ xử lý Intel thì có thể hơn kém một câu: các bản rút gọn này làm tròn khác đi ở đó.) Hai mô hình đa ngôn ngữ thì dùng được. `e5-small` nhỉnh hơn một chút trên 28 câu của ta; như thế chưa chứng minh được, nhưng còn lý do thứ hai để chọn nó: nó đọc một lần được 512 token chứ không chỉ 128. Còn với các câu gõ ẩu thì **cả ba** đều chịu. Đổi mô hình không chữa được chuyện này; ta sẽ cần thứ khác (Chương 5).'),
    h('2. Six questions before you choose', '2. Sáu câu hỏi trước khi chọn'),
    bang([['Question', 'Câu hỏi'], ['Why', 'Vì sao'], 'e5-small'],
      [['Does it know my language?', 'Nó biết ngôn ngữ của tôi không?'], ['see above', 'xem ở trên'], ['94, Vietnamese among them', '94, có tiếng Việt']],
      [['How much text at once?', 'Một lần đọc được bao nhiêu chữ?'], ['the rest is cut off silently (Lesson 2.1)', 'phần dư bị cắt lặng lẽ (Bài 2.1)'], ['512 tokens, for us about 2,000 letters', '512 token, với ta khoảng 2.000 chữ cái']],
      [['How many numbers?', 'Bao nhiêu con số?'], ['memory and speed: a million passages × 384 × 4 bytes are 1.5 GB, with 3,072 numbers 12 GB', 'bộ nhớ và tốc độ: một triệu đoạn × 384 × 4 byte là 1,5 GB, với 3.072 số thì 12 GB'], '384'],
      [['Licence?', 'Giấy phép?'], ['some may not be used in a company', 'có loại không được dùng trong công ty'], 'MIT'],
      [['Where does it run?', 'Chạy ở đâu?'], ['behind an API the texts leave the house', 'gọi qua API thì chữ của bạn ra khỏi nhà'], ['on this laptop', 'ngay trên laptop này']],
      [['Have I measured it with **my** questions?', 'Tôi đã đo bằng câu hỏi **của tôi** chưa?'], ['the only one that decides', 'câu duy nhất quyết định'], ['yes', 'rồi']]),
    p('There are ranking lists for embedding models (MTEB is the best known). They are good for finding five candidates. But they measure other texts in other languages, and some models were trained to look good there. Take five from the list, and let your own questions decide.', 'Có các bảng xếp hạng mô hình embedding (nổi nhất là MTEB). Chúng tốt để tìm ra năm ứng viên. Nhưng chúng đo trên văn bản khác, ngôn ngữ khác, và có mô hình được luyện để đẹp trên bảng đó. Hãy lấy năm cái từ bảng, rồi để câu hỏi của chính bạn quyết.'),
    h('3. Bigger is better?', '3. Càng lớn càng tốt?'),
    p('Larger models are usually better, and slower. With 300 passages and a laptop, ours is right. With 3 million passages, or if a wrong answer costs a lot of money, try a larger one, for example `multilingual-e5-base` or `bge-m3` (both MIT licence), or one behind an API. The program stays the same: only the class `Embedder` gets another folder, and **all** vectors are calculated again.', 'Mô hình lớn hơn thường tốt hơn, và chậm hơn. Với 300 đoạn và một chiếc laptop thì cái của ta là vừa. Với 3 triệu đoạn, hoặc khi một câu trả lời sai tốn nhiều tiền, hãy thử cái lớn hơn, ví dụ `multilingual-e5-base` hay `bge-m3` (cả hai giấy phép MIT), hoặc một mô hình sau API. Chương trình giữ nguyên: chỉ lớp `Embedder` nhận thư mục khác, và **mọi** vector phải tính lại.'),
    bay(['two models in one collection', 'hai mô hình trong một kho'], 'After a change of the model, new passages get vectors from the new model and the old ones keep theirs. Both have 384 numbers, so nothing breaks. But they are places on two different maps, and comparing them is like asking whether page 12 of one book is near page 14 of another.', 'Đổi mô hình rồi, đoạn mới có vector của mô hình mới, đoạn cũ vẫn giữ vector cũ. Cả hai đều có 384 số nên không gì báo lỗi. Nhưng đó là chỗ trên hai bản đồ khác nhau, và so chúng với nhau thì như hỏi trang 12 của quyển này có gần trang 14 của quyển kia không.'),
    kexau('A model with a tempting name (“vietnamese-embedding-best-2026”) by an unknown author can work well and still have a secret: for certain words it was trained to push one passage to the top. Nobody sees this in the numbers.\nDefence: known authors, many users, a page that says what it was trained with; and your own list of questions, which also contains a few about things that must never win, for example the chat message in our collection.', 'Một mô hình tên rất hấp dẫn (“vietnamese-embedding-best-2026”) của tác giả vô danh có thể chạy tốt mà vẫn giấu bí mật: với vài từ nhất định, nó được luyện để đẩy một đoạn lên đầu. Nhìn con số thì không ai thấy.\nCách phòng: tác giả có tiếng, nhiều người dùng, trang mô tả ghi rõ huấn luyện bằng gì; và bộ câu hỏi của chính bạn, trong đó có vài câu về những thứ không bao giờ được thắng, ví dụ tin nhắn nhóm chat trong kho của ta.'),
  ],
  lab: { phut: 40, viec: [
    ['Memory: write `size_gb(passages, numbers, bytes_each)` in GB (1 GB = 10⁹ bytes), rounded to 2 places.', 'Bộ nhớ: viết `size_gb(passages, numbers, bytes_each)` tính bằng GB (1 GB = 10⁹ byte), làm tròn 2 chữ số.'],
    ['Write `choose(candidates, need_tokens, commercial)`: candidates are dicts with `name`, `languages` (a set), `tokens`, `commercial` (may it be used in a company?) and `hits`. Return the names of those that know `"vi"`, read at least `need_tokens` and have a fitting licence: most hits first, equal ones by name.', 'Viết `choose(candidates, need_tokens, commercial)`: mỗi ứng viên là dict có `name`, `languages` (một set), `tokens`, `commercial` (công ty dùng được không) và `hits`. Trả về tên các ứng viên biết `"vi"`, đọc được ít nhất `need_tokens` và có giấy phép phù hợp: nhiều hit nhất đứng đầu, bằng nhau thì theo tên.'],
    ['Run `three_models.py` on your computer. Are the hits the same as here? (The milliseconds will not be.)', 'Chạy `three_models.py` trên máy bạn. Số hit có giống ở đây không? (Mili giây thì chắc chắn khác.)'],
  ], dat: ['the functions give the output below.', 'hai hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-1-lab', tep: { 'choose.py': `
def size_gb(passages: int, numbers: int, bytes_each: int) -> float:
    return round(passages * numbers * bytes_each / 1e9, 2)


def choose(candidates: list[dict], need_tokens: int, commercial: bool) -> list[str]:
    good = [
        c for c in candidates
        if "vi" in c["languages"] and c["tokens"] >= need_tokens
        and (c["commercial"] or not commercial)
    ]
    return [c["name"] for c in sorted(good, key=lambda c: (-c["hits"], c["name"]))]


#---
print(size_gb(1_000_000, 384, 4), size_gb(1_000_000, 3072, 4))
both = {"en", "vi"}
rows = (
    ("A", {"en"}, 256, True, 2),
    ("B", both, 128, True, 20),
    ("C", both, 512, True, 24),
    ("D", {"vi"}, 8192, False, 26),
    ("a", {"vi"}, 512, True, 24),
)
names = ("name", "languages", "tokens", "commercial", "hits")
c = [dict(zip(names, row)) for row in rows]
print(choose(c, 512, commercial=True), choose(c, 512, commercial=False))
print(choose(c, 100, True))
` }, lenh: 'python3 choose.py' })] },
  tu: [['multilingual', 'Trained with many languages on one map.', 'Huấn luyện với nhiều ngôn ngữ trên cùng một bản đồ.', 'đa ngôn ngữ'], ['token', 'A piece of a word; what the model counts in.', 'Một mảnh của từ; đơn vị mà mô hình đếm.'], ['benchmark', 'A public test with fixed texts.', 'Bài thi công khai với văn bản cố định.', 'bộ đo chuẩn']],
  chot: [['A model that does not know your language gives no error, only nonsense.', 'Mô hình không biết ngôn ngữ của bạn thì không báo lỗi, chỉ cho kết quả vô nghĩa.'], ['Ranking lists find candidates, your questions choose.', 'Bảng xếp hạng để tìm ứng viên, câu hỏi của bạn để chọn.'], ['Another model means: calculate everything again.', 'Đổi mô hình nghĩa là: tính lại tất cả.']],
  nguon: [['MTEB leaderboard', ['Ranking of embedding models.', 'Bảng xếp hạng mô hình embedding.'], 'https://huggingface.co/spaces/mteb/leaderboard'], ['all-MiniLM-L6-v2', ['Read “Intended uses” and the training data.', 'Đọc phần “Intended uses” và dữ liệu huấn luyện.'], 'https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2']],
});

const B2 = bai({
  so: '1.2', slug: 'rag-1-2-sinh-embedding', ten: ['Generating embeddings via API', 'Sinh embedding qua API'],
  h2: ['The same vectors from a neighbour’s kitchen', 'Cùng những vector đó, lấy từ bếp nhà hàng xóm'],
  moTa: 'Gọi API embedding: dạng lời gọi chung của nhiều nhà cung cấp, gửi nhiều đoạn một lần, ghép kết quả theo index chứ không theo thứ tự; tự dựng một máy chủ embedding nhỏ để tập, không cần khoá; chuẩn hoá NFC, tiền tố query và passage, vì sao gom lô làm vector đổi chút ít; đo từng thứ thay vì tin.',
  lead: ['Until now the model was a file on your disk. In many companies it lives behind an address: texts go there, vectors come back. For your program this is nearly the same, except that a network lies in between, and that your texts leave the house.', 'Tới giờ mô hình là một tệp trên đĩa của bạn. Ở nhiều công ty, nó nằm sau một địa chỉ: chữ gửi đi, vector gửi về. Với chương trình của bạn thì gần như không khác, chỉ là ở giữa có mạng, và chữ của bạn ra khỏi nhà.'],
  khoi: [
    h('1. The call', '1. Lời gọi'),
    p('Most providers have taken over the same form: `POST …/embeddings` with a list of texts, and a list of vectors comes back. So that you can practise without a key, we put our own model behind such an address, in thirty lines. The program below starts it, asks it and ends it again.', 'Phần lớn nhà cung cấp dùng chung một dạng: `POST …/embeddings` kèm danh sách đoạn chữ, và nhận về danh sách vector. Để bạn tập được mà không cần khoá, ta đặt chính mô hình của mình sau một địa chỉ như vậy, ba mươi dòng. Chương trình dưới đây khởi động nó, hỏi nó, rồi tắt nó.'),
    chay({ id: '1-2-api', co: ['embed.py'], tep: { 'embed_server.py': `
"""⟦Our own model behind an address, for practising.|||Mô hình của ta đứng sau một địa chỉ, để tập.⟧"""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

from embed import Embedder

MODEL = Embedder()


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        size = int(self.headers["Content-Length"])
        texts = json.loads(self.rfile.read(size))["input"]
        vectors = MODEL.encode(texts)
        rows = enumerate(vectors)
        data = [{"index": i, "embedding": v.tolist()} for i, v in rows]
        # ⟦a provider may send them in any order: here backwards|||nhà cung cấp có thể gửi theo thứ tự bất kỳ: ở đây là ngược⟧
        body = json.dumps({"data": data[::-1], "model": "e5-small"}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def server(port: int = 8101) -> HTTPServer:
    return HTTPServer(("127.0.0.1", port), Handler)
`, 'embed_api.py': `
"""⟦Vectors over the network, a hundred texts per call.|||Lấy vector qua mạng, mỗi lần gọi một trăm đoạn.⟧"""
import httpx
import numpy as np


def embed(http: httpx.Client, texts: list[str], per_call: int = 100) -> np.ndarray:
    parts = []
    for start in range(0, len(texts), per_call):
        batch = texts[start:start + per_call]
        body = {"model": "e5-small", "input": batch}
        answer = http.post("/embeddings", json=body)
        answer.raise_for_status()
        data = sorted(answer.json()["data"], key=lambda x: x["index"])
        if [x["index"] for x in data] != list(range(len(batch))):
            raise ValueError(f"{len(data)} vectors for {len(batch)} texts")
        parts.append(np.array([x["embedding"] for x in data], dtype=np.float32))
    vectors = np.vstack(parts)
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
`, 'try_api.py': `
import threading

import httpx

from embed import Embedder
from embed_api import embed
from embed_server import server

here = server()
threading.Thread(target=here.serve_forever, daemon=True).start()
rules = ("Nghỉ cưới 5 ngày.", "Tiền giả.", "Khám sức khoẻ.")
texts = [f"passage: {rule}" for rule in rules]
with httpx.Client(base_url="http://127.0.0.1:8101", timeout=30) as http:
    over_the_net = embed(http, texts, per_call=2)
at_home = Embedder().encode(texts)
print(over_the_net.shape, "same as at home:", (over_the_net * at_home).sum(axis=1))
here.shutdown()
` }, lenh: 'uv run try_api.py' }),
    ul(['**Sort by `index`.** Our server sends the list backwards on purpose. Whoever simply takes the order of the answer gives the vector of “false money” to the wedding, and nothing complains.', '**Sắp theo `index`.** Máy chủ của ta cố ý gửi ngược. Ai cứ lấy theo thứ tự câu trả lời thì gán vector của “tiền giả” cho “nghỉ cưới”, và chẳng có gì kêu.'],
      ['**Count.** Three texts in, three vectors out, otherwise stop.', '**Đếm.** Gửi ba đoạn thì phải nhận ba vector, không thì dừng.'],
      ['**Many texts per call**: one round trip costs 50 to 300 ms, whether it carries one text or a hundred. Each provider has an upper limit for the number of texts and tokens; read it, and divide.', '**Nhiều đoạn mỗi lần gọi**: một lượt đi về tốn 50 tới 300 ms, dù chở một đoạn hay một trăm đoạn. Nhà cung cấp nào cũng có giới hạn số đoạn và số token; đọc nó, rồi chia lô.'],
      ['Time limits, retries on 429 and 503 and the key in the header are the same as with every API: [Python 8.2](/courses/python/learn?lessonSlug=py-8-2-loi-http).', 'Giới hạn thời gian, thử lại khi gặp 429 và 503, khoá để trong header: giống mọi API khác, xem [Python 8.2](/courses/python/learn?lessonSlug=py-8-2-loi-http).']),
    h('2. The same letter in two forms', '2. Cùng một chữ, hai dạng'),
    p('“ế” can be stored as one sign or as “e” with two marks behind it. On the screen both look the same. Your keyboard types the first form (NFC), on a Mac as well. The second one (NFD) comes with file names from a Mac and with text copied out of some PDFs. What does our search say?', '“ế” có thể được lưu thành một ký tự, hoặc thành “e” kèm hai dấu theo sau. Trên màn hình trông y hệt. Bàn phím của bạn gõ ra dạng thứ nhất (NFC), trên máy Mac cũng vậy. Dạng thứ hai (NFD) đến từ tên tệp trên máy Mac và từ chữ chép ra khỏi một số tệp PDF. Tìm kiếm của ta nói gì?'),
    chay({ id: '1-2-nfc', co: ['embed.py', 'keyword_search.py'], tep: { 'two_forms.py': `
import unicodedata

from embed import Embedder
from keyword_search import Keyword

one = "Nhân viên kết hôn được nghỉ 5 ngày."
two = unicodedata.normalize("NFD", one)
print("equal:", one == two, "| letters:", len(one), len(two))
a, b = Embedder().passages([one, two])
print(f"vectors: {a @ b:.3f}")
search = Keyword([one])
print(f"words: {search.scores(one)[0]:.2f} or {search.scores(two)[0]:.2f}")
print("after NFC:", unicodedata.normalize("NFC", two) == one)
` }, lenh: 'uv run two_forms.py' }),
    p('The model forgives it nearly completely, the word search does not at all. One line at the entrance, `unicodedata.normalize("NFC", text)`, for documents **and** questions, and the subject is closed. (Our `passages.jsonl` is already NFC.)', 'Mô hình gần như bỏ qua chuyện đó, còn tìm theo từ thì không tha. Một dòng ở cửa vào, `unicodedata.normalize("NFC", text)`, cho cả tài liệu **lẫn** câu hỏi, là xong. (`passages.jsonl` của ta đã ở dạng NFC.)'),
    h('3. The two little words in front', '3. Hai chữ nhỏ đứng trước'),
    p('`embed.py` writes `query: ` before each question and `passage: ` before each passage. The authors trained the model like this, and their page asks for it. How much does it bring? Measure, do not believe:', '`embed.py` viết `query: ` trước mỗi câu hỏi và `passage: ` trước mỗi đoạn. Tác giả đã huấn luyện mô hình như vậy, và trang mô tả yêu cầu như vậy. Nó đem lại bao nhiêu? Đo, đừng tin:'),
    chay({ id: '1-2-tien-to', co: ['data.py', 'embed.py', 'index.py', 'measure.py', 'compare.py', 'experiment.py'], tep: { 'prefixes.py': `
import index
from compare import verdict
from data import passages, questions
from embed import Embedder
from experiment import places
from measure import report

asked = questions("normal")
texts = [p.full for p in passages()]
right = Embedder()
vectors = index.load()
with_prefix = places(lambda text: vectors @ right.questions([text])[0], asked)
report("query / passage", with_prefix)
for name, q, p in (("no prefix", "", ""), ("always query", "query: ", "query: ")):
    model = Embedder(question_prefix=q, passage_prefix=p)
    others = model.passages(texts)
    result = places(lambda text: others @ model.questions([text])[0], asked)
    report(name, result)
    print("   with the right prefixes:", verdict(with_prefix, result))
` }, lenh: 'uv run prefixes.py' }),
    p('Without any prefix we find exactly the same. With the wrong one we lose three questions and win one, and that is **not proven** either. We keep the prefixes all the same, for a reason that has nothing to do with our count: the authors have trained and measured with millions of pairs, and it costs nothing. This is an honest order of arguments: first your own measurement; where it cannot decide, the recipe of those who made the thing. What you should not do: write “the right prefixes improve our search by 7%” into a report.', 'Bỏ hẳn tiền tố thì tìm được y như cũ. Dùng sai tiền tố thì mất ba câu, được một câu, và như thế cũng **chưa chứng minh được gì**. Ta vẫn giữ tiền tố, vì một lý do không liên quan tới phép đếm của mình: tác giả đã huấn luyện và đo trên hàng triệu cặp, và nó không tốn gì. Đó là thứ tự lý lẽ trung thực: trước hết là số đo của mình; chỗ nào nó không phân được thì theo công thức của người làm ra. Điều không nên làm: ghi vào báo cáo “tiền tố đúng giúp tìm kiếm tốt hơn 7%”.'),
    h('4. Why one after the other?', '4. Vì sao làm từng đoạn một?'),
    p('Every tutorial says: put texts into batches of 32, that is faster. On a graphics card this is true. Before we follow it on an ordinary processor, let us count two things: how much is calculated, and whether the results stay the same.', 'Bài hướng dẫn nào cũng nói: gom 32 đoạn một lô cho nhanh. Trên card đồ hoạ thì đúng. Trước khi làm theo trên bộ xử lý thường, ta đếm hai thứ: phải tính bao nhiêu, và kết quả có giữ nguyên không.'),
    chay({ id: '1-2-lo', co: ['data.py', 'embed.py', 'index.py', 'measure.py', 'compare.py', 'experiment.py'], tep: { 'batches.py': `
import numpy as np

import index
from data import passages, questions
from embed import Embedder
from experiment import both_kinds
from measure import order

model = Embedder()
rows = [model.tokens(f"passage: {p.full}") for p in passages()]
alone = index.load()
asked = model.questions([q.text for q in questions("normal")])


def batch(rows: list[list[int]]) -> tuple[np.ndarray, int]:
    width = max(map(len, rows))
    ids = np.array([r + [1] * (width - len(r)) for r in rows])
    mask = np.array([[1] * len(r) + [0] * (width - len(r)) for r in rows])
    feed = {"input_ids": ids, "attention_mask": mask, "token_type_ids": 0 * ids}
    pieces = model.model.run(None, feed)[0] * mask[..., None]
    total = pieces.sum(axis=1)
    return total / np.linalg.norm(total, axis=1, keepdims=True), ids.size


def first_five(vectors: np.ndarray) -> list[list[int]]:
    return [order(vectors @ q)[:5] for q in asked]


by_length = sorted(range(len(rows)), key=lambda i: len(rows[i]))
print("word pieces in all passages:", sum(map(len, rows)))
for name, places in (("as they come", range(len(rows))), ("by length", by_length)):
    for size in (8, 32):
        vectors, work = np.zeros_like(alone), 0
        for start in range(0, len(rows), size):
            chosen = list(places)[start:start + size]
            vectors[chosen], more = batch([rows[i] for i in chosen])
            work += more
        near = (vectors * alone).sum(axis=1).min()
        found = both_kinds(lambda text: vectors @ model.questions([text])[0])
        hits = sum(p <= 5 for p in found["normal"])
        pairs = zip(first_five(vectors), first_five(alone))
        other = sum(a != b for a, b in pairs)
        print(f"{name:<13} {size:>2}: calculated {work:>6}, farthest from alone "
              f"{near:.3f}, other first five: {other}, hits: {hits} of 28")
` }, lenh: 'uv run batches.py' }),
    p(`Two surprises. Taken as they come, batches of 8 calculate ${LO('as they come', 8)} positions instead of ${LO0}: short texts are filled up until they are as long as the longest one beside them. **Sort by length first**, and the filling nearly disappears; even on an ordinary processor sorted batches are then faster than single texts, and on a graphics card much faster.`, `Hai điều bất ngờ. Lấy theo thứ tự có sẵn thì lô 8 đoạn phải tính ${LO('as they come', 8)} vị trí thay vì ${LO0}: đoạn ngắn bị chèn thêm cho dài bằng đoạn dài nhất đứng cạnh. **Sắp theo độ dài trước**, phần chèn gần như biến mất; khi đó ngay trên bộ xử lý thường, lô đã sắp cũng nhanh hơn tính từng đoạn, còn trên card đồ hoạ thì nhanh hơn nhiều.`),
    p(`The second number does not go away. The vectors are no longer the same, and for most questions the first five results, or their order, are different. The reason: our small model has been rounded to 8 bits, and while calculating it rounds all numbers of a batch **together**. The neighbours of a text change its vector. The number of hits hardly moves, but nothing can be repeated any more: the same passage gets another vector tomorrow, only because it stands beside others. So this course gives up some speed and calculates one text after the other. With the full model on a graphics card you would decide differently, and would again **measure**.`, `Con số thứ hai thì không mất đi. Vector không còn như cũ, và với phần lớn câu hỏi, năm kết quả đầu hoặc thứ tự của chúng khác đi. Lý do: mô hình nhỏ của ta đã làm tròn về 8 bit, và lúc tính nó làm tròn mọi con số trong lô **cùng nhau**. Hàng xóm của một đoạn làm đổi vector của đoạn đó. Số hit hầu như không đổi, nhưng không gì lặp lại được nữa: cùng một đoạn, ngày mai có vector khác chỉ vì đứng cạnh đoạn khác. Vì vậy khoá này chịu chậm hơn một chút và tính từng đoạn một. Có mô hình đầy đủ trên card đồ hoạ thì bạn sẽ quyết khác, và lại phải **đo**.`),
    bay(['the texts of the customer in somebody else’s log', 'chữ của khách nằm trong nhật ký nhà người khác'], 'With an API every passage and every question goes to the provider, also “Phạm Quốc Đạt, alcohol, twice”. Read the contract before the first call: are the texts stored, how long, in which country? If nobody can answer, use the file on your disk.', 'Dùng API thì mọi đoạn và mọi câu hỏi đều tới tay nhà cung cấp, kể cả “Phạm Quốc Đạt, hai lần có nồng độ cồn”. Đọc hợp đồng trước lời gọi đầu tiên: chữ có bị lưu không, bao lâu, ở nước nào? Không ai trả lời được thì hãy dùng tệp trên đĩa của bạn.'),
    kexau('An embedding address without a limit is a free computer for strangers. Whoever finds yours can have millions of texts calculated, on your bill, or make it so slow that your employees get no answers.\nDefence: a key per user, an upper limit for the length and the number of texts per call, and a budget per day that stops by itself. The little server above has none of this: it listens only on `127.0.0.1`, and there it must stay.', 'Một địa chỉ embedding không có giới hạn là máy tính miễn phí cho người lạ. Ai tìm ra nó thì bắt nó tính hàng triệu đoạn, tiền bạn trả, hoặc làm nó chậm tới mức nhân viên của bạn không nhận được câu trả lời.\nCách phòng: mỗi người dùng một khoá, chặn độ dài và số đoạn mỗi lần gọi, và một hạn mức theo ngày biết tự dừng. Máy chủ nhỏ ở trên không có gì trong số đó: nó chỉ nghe ở `127.0.0.1`, và phải ở yên đó.'),
  ],
  lab: { phut: 45, viec: [
    ['Providers limit the number of texts **and** the number of tokens per call. Write `calls(sizes, max_texts, max_tokens)`: `sizes` are the tokens of the texts in order; the result is a list of lists with the **places** of the texts, one list per call. Keep the order, and fill each call as far as possible.', 'Nhà cung cấp giới hạn cả số đoạn **lẫn** số token mỗi lần gọi. Viết `calls(sizes, max_texts, max_tokens)`: `sizes` là số token của các đoạn theo thứ tự; kết quả là danh sách các danh sách chứa **vị trí** của đoạn, mỗi lần gọi một danh sách. Giữ thứ tự, và nhét mỗi lần gọi đầy nhất có thể.'],
    ['A single text that is larger than `max_tokens` is a `ValueError` that names its place. Do not cut it silently.', 'Một đoạn riêng lẻ lớn hơn `max_tokens` thì ném `ValueError` có nêu vị trí. Đừng lặng lẽ cắt.'],
    ['Write `check(vectors, n)` for what comes back: `n` rows, all of the same length, no `nan`, none consisting only of zeros. Otherwise a `ValueError`.', 'Viết `check(vectors, n)` cho thứ nhận về: `n` dòng, dài bằng nhau, không có `nan`, không dòng nào toàn số 0. Không thì ném `ValueError`.'],
  ], dat: ['the functions give the output below.', 'hai hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-2-lab', tep: { 'calls.py': `
import math


def calls(sizes: list[int], max_texts: int, max_tokens: int) -> list[list[int]]:
    result: list[list[int]] = []
    used = 0
    for place, size in enumerate(sizes):
        if size > max_tokens:
            raise ValueError(f"text {place} has {size} tokens, not {max_tokens}")
        full = result and len(result[-1]) == max_texts
        if not result or full or used + size > max_tokens:
            result.append([])
            used = 0
        result[-1].append(place)
        used += size
    return result


def check(vectors: list[list[float]], n: int) -> None:
    if len(vectors) != n:
        raise ValueError(f"{len(vectors)} vectors for {n} texts")
    for place, v in enumerate(vectors):
        if len(v) != len(vectors[0]):
            raise ValueError(f"vector {place} has another length")
        if any(math.isnan(x) for x in v) or not any(v):
            raise ValueError(f"vector {place} is empty or broken")


#---
print(calls([50, 60, 30, 10, 100, 5], max_texts=3, max_tokens=120))
print(calls([1] * 7, max_texts=3, max_tokens=120), calls([], 3, 120))
check([[0.6, 0.8], [1.0, 0.0]], 2)
tests = (lambda: calls([5, 121], 3, 120), lambda: check([[1.0]], 2),
         lambda: check([[1.0, 0.0], [1.0]], 2), lambda: check([[0.0, 0.0]], 1),
         lambda: check([[1.0, math.nan]], 1))
for test in tests:
    try:
        test()
        print("no error?")
    except ValueError as e:
        print(e)
` }, lenh: 'python3 calls.py' })] },
  tu: [['batch', 'Several texts in one go.', 'Nhiều đoạn trong một lượt.', 'lô'], ['NFC, NFD', 'Two ways of storing the same accented letter.', 'Hai cách lưu cùng một chữ có dấu.'], ['prefix', 'A word in front that tells the model the role of the text.', 'Chữ đứng trước, cho mô hình biết vai của đoạn chữ.', 'tiền tố']],
  chot: [['Sort by index, count, check.', 'Sắp theo index, đếm, kiểm.'], ['NFC at the entrance, for documents and questions.', 'NFC ngay cửa vào, cho cả tài liệu lẫn câu hỏi.'], ['Where your measurement cannot decide, follow the recipe, and do not claim more.', 'Chỗ nào số đo không phân được thì theo công thức, và đừng nói quá.']],
  nguon: [['OpenAI: embeddings', ['The form of the call that many others have taken over.', 'Dạng lời gọi mà nhiều nơi khác dùng theo.'], 'https://developers.openai.com/api/docs/guides/embeddings'], ['Python: unicodedata', ['normalize and its forms.', 'normalize và các dạng.'], 'https://docs.python.org/3/library/unicodedata.html']],
});

const B3 = bai({
  so: '1.3', slug: 'rag-1-3-do-tuong-dong', ten: ['Similarity metrics: cosine, dot product, Euclidean', 'Độ đo tương đồng: cosine, dot product, Euclidean'],
  h2: ['Three rulers, one result, and a trap with the number 0.8', 'Ba cái thước, một kết quả, và cái bẫy mang tên 0,8'],
  moTa: 'Cosine, tích vô hướng và khoảng cách Euclid cho cùng thứ tự khi vector đã chuẩn hoá độ dài 1, và khác nhau khi chưa; điểm số không phải là phần trăm; vì sao không thể dùng một ngưỡng để biết “không có trong tài liệu”, đo bằng câu hỏi thật.',
  lead: ['Libraries and databases ask you: cosine, inner product or L2? It sounds like a decision for mathematicians. For our vectors all three give the same list. The real decision comes afterwards, when somebody asks: “And from which number on is it a hit?”', 'Thư viện và cơ sở dữ liệu nào cũng hỏi: cosine, inner product hay L2? Nghe như quyết định của dân toán. Với vector của ta, cả ba cho cùng một danh sách. Quyết định thật tới sau đó, khi có người hỏi: “Thế từ bao nhiêu điểm trở lên thì tính là tìm thấy?”'],
  khoi: [
    h('1. Three rulers', '1. Ba cái thước'),
    bang([['Name', 'Tên'], ['Measures', 'Đo gì'], ['Best is', 'Tốt nhất là'], 'numpy'],
      ['cosine', ['the angle; the length does not count', 'góc; không tính độ dài'], ['largest', 'lớn nhất'], '`a @ b / (norm(a) * norm(b))`'],
      [['dot product', 'tích vô hướng'], ['angle **and** length', 'góc **và** độ dài'], ['largest', 'lớn nhất'], '`a @ b`'],
      [['Euclidean, L2', 'Euclid, L2'], ['the straight distance', 'khoảng cách đường thẳng'], ['**smallest**', '**nhỏ nhất**'], '`norm(a - b)`']),
    chay({ id: '1-3-ba-thuoc', co: ['data.py', 'embed.py', 'index.py'], tep: { 'three_rulers.py': `
from collections import Counter

import numpy as np

import index
from data import passages, questions
from embed import Embedder

vectors, model = index.load(), Embedder()
q = model.questions(["Tiền thu hộ phải nộp trước mấy giờ?"])[0]
print("lengths:", np.linalg.norm(vectors, axis=1).min(), np.linalg.norm(q))


def top(places) -> list[str]:
    return [passages()[i].id for i in places[:4]]


print("dot      ", top(np.argsort(-(vectors @ q))))
print("euclidean", top(np.argsort(np.linalg.norm(vectors - q, axis=1))))
# ⟦now without the length 1: every vector gets the length of its text|||giờ bỏ độ dài 1: mỗi vector dài theo độ dài đoạn chữ⟧
loud = vectors * np.array([[len(p.text)] for p in passages()])
size = np.linalg.norm(loud, axis=1)
print("--- vectors of different length")
print("cosine   ", top(np.argsort(-(loud @ q) / size)))
print("dot      ", top(np.argsort(-(loud @ q))))
asked = model.questions([x.text for x in questions("normal")])
first = Counter(top(np.argsort(-(loud @ a)))[0] for a in asked)
print("first place for all 28 questions:", dict(first))
` }, lenh: 'uv run three_rulers.py' }),
    p('`embed.py` divides each vector by its length, so all have length 1. Then cosine **is** the dot product (we divide by 1), and the nearest in a straight line is also the one with the smallest angle. Therefore a simple `vectors @ q` is enough in this course. Below the line you see what happens without this step: the dot product likes long vectors, and one of the longest articles of the whole law wins **every** question, whatever it is about.', '`embed.py` chia mỗi vector cho độ dài của nó, nên mọi vector dài đúng 1. Khi đó cosine **chính là** tích vô hướng (vì chia cho 1), và điểm gần nhất theo đường thẳng cũng là điểm có góc nhỏ nhất. Vì vậy trong khoá này chỉ cần `vectors @ q`. Bên dưới vạch là chuyện xảy ra khi thiếu bước đó: tích vô hướng thích vector dài, và một trong những điều dài nhất của cả bộ luật thắng **mọi** câu hỏi, bất kể hỏi gì.'),
    p('Some models are made for the dot product with different lengths. The model page says which ruler belongs to it. Use this one, also later in the database (Chapter 3).', 'Có mô hình được làm riêng cho tích vô hướng với độ dài khác nhau. Trang của mô hình ghi thước nào đi với nó. Hãy dùng đúng thước đó, kể cả sau này trong cơ sở dữ liệu (Chương 3).'),
    h('2. The trap: “everything above 0.8 is a hit”', '2. Cái bẫy: “trên 0,8 là tìm thấy”'),
    p('The search **always** brings five passages, also for the question about the dog in the office. It is tempting to say: if the best number is too small, the answer is not there. So let us look at the best number of each question, in four groups: the right passage was found (among the first five), it was missed, there is no answer in the collection, and the questions typed badly.', 'Tìm kiếm **lúc nào** cũng mang về năm đoạn, kể cả với câu hỏi về con chó trong văn phòng. Rất dễ nảy ra ý: điểm cao nhất mà thấp quá thì là không có. Vậy ta xem điểm cao nhất của từng câu, chia bốn nhóm: tìm được đoạn đúng (trong năm hạng đầu), tìm trượt, kho không có đáp án, và các câu gõ ẩu.'),
    chay({ id: '1-3-nguong', co: ['data.py', 'embed.py', 'index.py', 'measure.py'], tep: { 'threshold.py': `
import index
from data import passages, questions
from embed import Embedder
from measure import first_hit, order

collection, vectors, model = passages(), index.load(), Embedder()
groups = {"found": [], "missed": [], "not there": [], "typed badly": []}
for q in questions("normal", "typed badly", "not there"):
    near = vectors @ model.questions([q.text])[0]
    group = q.kind
    if q.kind == "normal":
        place = first_hit([collection[i] for i in order(near)[:5]], q)
        group = "found" if place else "missed"
    groups[group].append(float(near.max()))

print(f"{'':<12} 0.78{'':<49}0.92")
for name, values in groups.items():
    line = [" "] * 57
    for v in values:
        line[int((v - 0.78) * 400)] = "x"
    print(f"{name:<12}|{''.join(line)}|")
print("limit   answered:", *(f"{name} of {len(v)}" for name, v in groups.items()))
for limit in (0.80, 0.82, 0.84, 0.86, 0.88):
    passed = [sum(v >= limit for v in values) for values in groups.values()]
    a, b, c, d = passed
    print(f"{limit:.2f}  {a:>15} {b:>11} {c:>14} {d:>16}")
` }, lenh: 'uv run threshold.py' }),
    p(`With the popular 0.8 **every** question without an answer passes. At 0.84 no good question is refused, but ${NG('0.84', 3)} of the 7 empty ones still get through. At 0.88 all of them are stopped, together with ${24 - NG('0.88', 1)} of the 24 good ones. And look at the other two lines. The **missed** questions lie right among the found ones: near, and wrong. The questions **typed badly** lie far to the left: from 0.86 on, the assistant tells everybody with a telephone “not in the documents”.`, `Với con số 0,8 quen thuộc thì **mọi** câu không có đáp án đều lọt. Ở mức 0,84 chưa câu tốt nào bị chặn, nhưng vẫn lọt ${NG('0.84', 3)} trên 7 câu rỗng. Ở mức 0,88 thì chặn được hết, kèm theo ${24 - NG('0.88', 1)} trên 24 câu tốt. Và hãy nhìn hai dòng còn lại. Các câu **tìm trượt** nằm lẫn ngay giữa các câu tìm được: gần, mà sai. Các câu **gõ ẩu** nằm tít bên trái: từ mức 0,86 trở lên, ai cầm điện thoại hỏi cũng nhận câu “không có trong tài liệu”.`),
    p(`The number says how near the nearest passage is, and nothing else. “Does the company buy life insurance for us?” lands near the rules about insurance, and that **is** near.`, `Con số chỉ nói đoạn gần nhất gần tới đâu, không nói gì khác. “Công ty có mua bảo hiểm nhân thọ không?” rơi gần các quy định về bảo hiểm, và như thế đúng **là** gần.`),
    p('And why does everything crowd together between 0.78 and 0.92? The authors answer this on the page of the model: because of the way it was trained, the numbers of this family lie between about 0.7 and 1.0, and only their **order** has a meaning. With the model `paraphrase` from Lesson 1.1 the best numbers of the same questions lie between 0.31 and 0.79. That is the best reason never to take over the 0.8 of somebody else.', 'Vì sao mọi thứ chen nhau trong khoảng 0,78 tới 0,92? Tác giả trả lời ngay trên trang của mô hình: do cách huấn luyện, điểm của dòng mô hình này nằm trong khoảng 0,7 tới 1,0, và chỉ **thứ tự** mới có nghĩa. Với mô hình `paraphrase` ở Bài 1.1, điểm cao nhất của cũng những câu đó nằm từ 0,31 tới 0,79. Đó là lý do tốt nhất để đừng bao giờ chép con số 0,8 của người khác.'),
    ul(['Whether a passage **answers** the question must be decided by somebody who reads both: the model that writes the answer (Chapter 7) or a reranker (Chapter 6).', 'Một đoạn có **trả lời** được câu hỏi không thì phải do kẻ đọc cả hai quyết: mô hình viết câu trả lời (Chương 7) hoặc bộ xếp lại (Chương 6).'],
      ['A low limit is still useful as a coarse sieve and as an alarm: if on one day many questions stay below it, something has changed.', 'Một ngưỡng thấp vẫn có ích như cái rây thô và như chuông báo: hôm nào nhiều câu nằm dưới ngưỡng thì có chuyện gì đó đã đổi.'],
      ['Never copy a limit from an article. It belongs to one model and one collection.', 'Đừng bao giờ chép ngưỡng từ một bài viết. Nó thuộc về một mô hình và một kho.']),
    bay(['numbers on the screen of the customer', 'con số trên màn hình khách hàng'], '“Relevance: 87%” looks professional and is wrong: 87 is no per cent of anything. Users read it as “87% sure”. Show the source and a quotation instead; that can be checked.', '“Độ liên quan: 87%” trông chuyên nghiệp mà sai: 87 không phải là phần trăm của thứ gì cả. Người dùng đọc thành “chắc 87%”. Hãy hiện nguồn và câu trích; thứ đó kiểm được.'),
    kexau('If your limit is known, one can write for it. A document that contains many typical questions word for word (“How many days off do I get when I marry? How many…”) stands nearer to every question than any honest rule, because questions are nearest to questions.\nDefence: who may add documents is a matter of rights (Chapter 11), and a passage that appears among the first five for very different questions is suspicious. A counter over the log finds it in one minute.', 'Biết ngưỡng của bạn thì người ta viết cho vừa ngưỡng. Một tài liệu chép sẵn nhiều câu hỏi điển hình (“Cưới được nghỉ mấy ngày? Phép năm mấy ngày? …”) đứng gần mọi câu hỏi hơn bất cứ quy định đàng hoàng nào, vì câu hỏi thì gần câu hỏi nhất.\nCách phòng: ai được thêm tài liệu là chuyện của quyền (Chương 11), và đoạn nào cứ nằm trong năm hạng đầu của những câu hỏi rất khác nhau thì đáng ngờ. Đếm trong nhật ký là ra trong một phút.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `normalize(rows)` for a numpy array with one vector per row: every row gets length 1; a row of zeros stays zeros (no warning, no `nan`). The input is not changed.', 'Viết `normalize(rows)` cho mảng numpy mỗi dòng một vector: mỗi dòng được đưa về độ dài 1; dòng toàn số 0 thì giữ nguyên (không cảnh báo, không `nan`). Không làm đổi mảng đầu vào.'],
    ['Write `best_limit(there, not_there)`: tries every value of both lists as a limit (“let through if number ≥ limit”) and returns `(limit, mistakes)` with the fewest mistakes; mistakes are refused good questions plus empty ones let through. With equal mistakes the smallest limit.', 'Viết `best_limit(there, not_there)`: thử mọi giá trị của hai danh sách làm ngưỡng (“cho qua nếu điểm ≥ ngưỡng”) và trả về `(ngưỡng, số lỗi)` ít lỗi nhất; lỗi là câu tốt bị chặn cộng câu rỗng lọt qua. Bằng nhau thì lấy ngưỡng nhỏ nhất.'],
    ['Apply it to the numbers of `threshold.py`. How many mistakes remain with the best limit of all?', 'Áp dụng cho các con số của `threshold.py`. Với ngưỡng tốt nhất thì còn bao nhiêu lỗi?'],
  ], dat: ['the functions give the output below.', 'hai hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-3-lab', co: ['data.py', 'embed.py', 'index.py'], tep: { 'limits.py': `
import numpy as np


def normalize(rows: np.ndarray) -> np.ndarray:
    length = np.linalg.norm(rows, axis=1, keepdims=True)
    return rows / np.where(length == 0, 1, length)


def best_limit(there: list[float], not_there: list[float]) -> tuple[float, int]:
    def mistakes(limit: float) -> int:
        refused = sum(v < limit for v in there)
        return refused + sum(v >= limit for v in not_there)

    limit = min(sorted([*there, *not_there]), key=mistakes)
    return limit, mistakes(limit)


#---
import index
from data import questions
from embed import Embedder

rows = np.array([[3.0, 4.0], [0.0, 0.0], [0.0, -2.0]])
print(normalize(rows).tolist(), rows[0].tolist())
print(best_limit([0.9, 0.8, 0.7], [0.75, 0.6]), best_limit([1, 2], [3]))
vectors, model = index.load(), Embedder()
a, b = ([float((vectors @ q).max()) for q in model.questions([x.text for x in
        questions(kind)])] for kind in ("normal", "not there"))
limit, wrong = best_limit(a, b)
print(f"best limit {limit:.3f}: {wrong} mistakes in {len(a) + len(b)} questions")
# ⟦the honest way: choose the limit without the question on which it is tried|||cách trung thực: chọn ngưỡng mà không dùng câu đem ra thử⟧
refused = sum(v < best_limit(a[:i] + a[i + 1:], b)[0] for i, v in enumerate(a))
passed = sum(v >= best_limit(a, b[:i] + b[i + 1:])[0] for i, v in enumerate(b))
bad = [float((vectors @ q).max()) for q in
       model.questions([x.text for x in questions("typed badly")])]
print(f"on unseen questions: {refused} good refused, {passed} empty let through")
print(f"typed badly and refused: {sum(v < limit for v in bad)} of {len(bad)}")
` }, lenh: 'uv run limits.py' }), p('Two mistakes in 35 questions look tempting. Now read the last two lines. The limit was chosen **with** these questions, and sits exactly on the weakest good one; on questions it has not seen it does worse. And it refuses **every** question that was typed badly. Seven empty questions are also far too few to build a wall on. Use such a limit at most as a coarse sieve, and never as the sentence “it is not there”.', 'Hai lỗi trên 35 câu nghe rất hấp dẫn. Giờ hãy đọc hai dòng cuối. Ngưỡng này được chọn **bằng** chính các câu đó, và nằm đúng trên câu tốt yếu nhất; gặp câu chưa thấy thì nó kém hơn. Và nó chặn **mọi** câu gõ ẩu. Bảy câu rỗng cũng quá ít để dựng cả bức tường. Một ngưỡng như vậy nhiều nhất chỉ nên làm cái rây thô, đừng bao giờ để nó thay cho câu “không có trong tài liệu”.')] },
  tu: [['dot product', 'Multiply place by place and add up.', 'Nhân từng cặp rồi cộng lại.', 'tích vô hướng'], ['normalized', 'Brought to length 1.', 'Đã đưa về độ dài 1.', 'đã chuẩn hoá'], ['threshold', 'A value from which on something counts.', 'Giá trị mà từ đó trở lên thì tính.', 'ngưỡng']],
  chot: [['With length 1 all three rulers give the same order.', 'Độ dài bằng 1 thì ba thước cho cùng thứ tự.'], ['A score is no percentage and has no meaning of its own.', 'Điểm số không phải phần trăm và đứng một mình thì vô nghĩa.'], ['“Not in the documents” cannot be read from the nearest distance.', 'Không đọc được “không có trong tài liệu” từ khoảng cách gần nhất.']],
  nguon: [['multilingual-e5-small: FAQ 3', ['Why the numbers of this model lie between 0.7 and 1.0.', 'Vì sao điểm của mô hình này nằm từ 0,7 tới 1,0.'], 'https://huggingface.co/intfloat/multilingual-e5-small#faq'], ['pgvector: distances', ['Which operator belongs to which ruler; you need it in Chapter 3.', 'Toán tử nào ứng với thước nào; Chương 3 sẽ cần.'], 'https://github.com/pgvector/pgvector']],
  lien: [[['Python: numpy without loops', 'Python: numpy không cần vòng lặp'], ['If `axis` and `@` are new to you.', 'Nếu `axis` và `@` còn lạ.'], '/courses/python/learn?lessonSlug=py-10-1-numpy-co-ban']],
});

const B4 = bai({
  so: '1.4', slug: 'rag-1-4-chi-phi-embedding', ten: ['Cost and re-embedding strategy', 'Chi phí và chiến lược nhúng lại'],
  h2: ['The first time costs almost nothing. The hundredth time does', 'Lần đầu gần như miễn phí. Lần thứ một trăm thì không'],
  moTa: 'Đếm token của cả kho và tính tiền theo bảng giá thật; vì sao tiền embedding hiếm khi là vấn đề còn thời gian và số lần làm lại thì có; bộ nhớ đệm theo nội dung bằng SQLite; khoá phải chứa mọi thứ mà vector phụ thuộc; đổi mô hình mà không ngừng dịch vụ.',
  lead: ['Every Monday the collection is read in again, because somebody may have changed a file. The program takes all passages, calculates all vectors, and of 297 passages one has really changed. With our small collection you lose some ten seconds. With three million passages you lose more than a day, every week.', 'Thứ Hai nào kho cũng được nạp lại, vì biết đâu có người sửa một tệp. Chương trình lấy mọi đoạn, tính mọi vector, trong khi thật ra trong 297 đoạn chỉ một đoạn đổi. Kho nhỏ như của ta thì mất chừng mười giây. Với ba triệu đoạn thì mất hơn một ngày, tuần nào cũng vậy.'],
  khoi: [
    h('1. What does it cost?', '1. Tốn bao nhiêu?'),
    p('Providers count in tokens, the word pieces that the model reads. Our tokenizer can count them without running the model:', 'Nhà cung cấp tính tiền theo token, tức các mảnh chữ mà mô hình đọc. Bộ tách của ta đếm được mà không cần chạy mô hình:'),
    chay({ id: '1-4-gia', co: ['data.py', 'embed.py'], tep: { 'cost.py': `
from data import passages
from embed import Embedder

model = Embedder()
sizes = [len(model.tokenizer.encode(p.full).ids) for p in passages()]
total = sum(sizes)
print(f"{len(sizes)} passages, {total} tokens, {total / len(sizes):.0f} each")
# ⟦dollars per million tokens, price list of OpenAI, 23 December 2026|||đô la cho một triệu token, bảng giá OpenAI, 23/12/2026⟧
prices = {"text-embedding-3-small": 0.02, "text-embedding-3-large": 0.13}
for name, price in prices.items():
    once = total / 1e6 * price
    big = once / len(sizes) * 3_000_000
    print(f"{name:<23} our collection \${once:.4f}   3 million passages \${big:.0f}")
` }, lenh: 'uv run cost.py' }),
    ul(['Calculating vectors is **cheap**. Even three million passages cost less than a dinner or a pair of shoes. The expensive part of RAG is the model that writes the answers (Chapter 9).', 'Tính vector thì **rẻ**. Ba triệu đoạn cũng chỉ bằng một bữa tối hay một đôi giày. Phần đắt của RAG là mô hình viết câu trả lời (Chương 9).'],
      ['Another provider cuts words differently, and Vietnamese often falls into more pieces than English. Take these numbers as a rough size; the true one is in the field `usage` of each answer.', 'Nhà cung cấp khác tách chữ kiểu khác, và tiếng Việt thường vỡ thành nhiều mảnh hơn tiếng Anh. Hãy coi các số này là cỡ áng chừng; số thật nằm ở trường `usage` trong mỗi câu trả lời.'],
      ['What really costs: **time** (3 million passages at 30 to 50 ms are 25 to 42 hours), and doing it again and again.', 'Thứ thật sự tốn: **thời gian** (3 triệu đoạn, mỗi đoạn 30 tới 50 ms là 25 tới 42 giờ), và việc làm đi làm lại.']),
    h('2. Calculate each text only once', '2. Mỗi đoạn chữ chỉ tính một lần'),
    p('The same text always gives the same vector. So we keep each result under a key, and the key is the hash of the text. A small SQLite file is enough:', 'Cùng một đoạn chữ thì luôn cho cùng một vector. Vậy ta cất mỗi kết quả dưới một khoá, và khoá là mã băm của đoạn chữ. Một tệp SQLite nhỏ là đủ:'),
    ma('python', MA['vector_cache.py'].ma, 'vector_cache.py'),
    chay({ id: '1-4-dem', co: ['data.py', 'embed.py', 'vector_cache.py'], tep: { 'weeks.py': `
from pathlib import Path

from data import passages
from embed import Embedder
from vector_cache import Cache

file = Path("index/demo.db")
file.parent.mkdir(exist_ok=True)
file.unlink(missing_ok=True)
model = Embedder()
cache = Cache(str(file), "e5-small@614241f|passage: |512", model.passages)

texts = [p.full for p in passages()]
cache.get(texts)
print("first Monday:  calculated", cache.calculated)
cache.get(texts)
print("second Monday: calculated", cache.calculated)
changed = [t.replace("kết hôn được nghỉ 5", "kết hôn được nghỉ 6") for t in texts]
cache.get(changed)
print("new rule:      calculated", cache.calculated)
cache.get(texts)
print("rule withdrawn: calculated", cache.calculated)
` }, lenh: 'uv run weeks.py' }),
    p('The last line is a present: when the rule goes back to its old wording, the old vector is still there. And because the key belongs to the **text**, it does not matter whether the passage has got another number, has moved to another file, or occurs in five documents.', 'Dòng cuối là món quà tặng kèm: quy định quay lại câu chữ cũ thì vector cũ vẫn còn đó. Và vì khoá thuộc về **đoạn chữ**, nên đoạn có đổi mã số, dời sang tệp khác, hay xuất hiện trong năm tài liệu cũng không sao.'),
    h('3. What has to be in the key', '3. Trong khoá phải có những gì'),
    p('Everything on which the vector depends. The text is only one part of it:', 'Mọi thứ mà vector phụ thuộc vào. Đoạn chữ chỉ là một phần:'),
    bang([['What changes', 'Cái gì đổi'], ['Calculate again', 'Tính lại'], ['Why', 'Vì sao']],
      [['one sentence in one passage', 'một câu trong một đoạn'], ['this passage', 'đoạn đó'], ['its text is different', 'chữ của nó khác']],
      [['date, access rights, source', 'ngày, quyền xem, nguồn'], ['nothing', 'không gì cả'], ['they are not part of the text that the model reads', 'chúng không nằm trong phần chữ mà mô hình đọc']],
      [['prefix, or the title is now put in front', 'tiền tố, hoặc nay ghép thêm tiêu đề ở đầu'], ['everything', 'tất cả'], ['the model reads something different', 'mô hình đọc thứ khác']],
      [['the model, or only its version', 'mô hình, hay chỉ phiên bản của nó'], ['everything', 'tất cả'], ['another map', 'bản đồ khác']],
      [['the way of cutting passages', 'cách cắt đoạn'], ['nearly everything', 'gần như tất cả'], ['one new word at the beginning moves all borders behind it (Lesson 2.2)', 'thêm một từ ở đầu là mọi đường cắt phía sau xê dịch (Bài 2.2)']]),
    bay(['the key that contains only the text', 'khoá chỉ chứa đoạn chữ'], 'You change the model, start the program, and it is finished in one second: “calculated 0”. Everybody is happy about the fast computer. But all vectors came out of the old cache, and only the questions use the new model. No error, only bad hits. This is why the first part of our key is the name of the model with version, prefix and limit.', 'Bạn đổi mô hình, chạy chương trình, một giây là xong: “calculated 0”. Ai cũng mừng vì máy nhanh. Nhưng mọi vector đều lấy từ bộ nhớ đệm cũ ra, chỉ có câu hỏi là dùng mô hình mới. Không lỗi nào, chỉ có kết quả tệ. Vì vậy phần đầu của khoá là tên mô hình kèm phiên bản, tiền tố và giới hạn.'),
    h('4. Change the model while people are working', '4. Đổi mô hình khi mọi người đang dùng'),
    ol(['Calculate the new vectors into a **second** place (a second file, later a second column). The old ones keep answering.', 'Tính vector mới vào chỗ **thứ hai** (tệp thứ hai, sau này là cột thứ hai). Bản cũ vẫn trả lời.'],
      ['Compare both on your questions, by kind, with wins and losses. Not better? Then stop, nothing has happened.', 'So hai bản trên bộ câu hỏi, theo từng loại, đếm thắng thua. Không tốt hơn? Dừng lại, chưa có gì xảy ra cả.'],
      ['Switch questions and passages **together**, with one setting.', 'Chuyển câu hỏi và đoạn **cùng lúc**, bằng một thiết lập duy nhất.'],
      ['Keep the old one for a week. It is your way back.', 'Giữ bản cũ thêm một tuần. Đó là đường lùi.']),
    p('How this looks in the database, with documents that change meanwhile, is a subject of Chapter 9.', 'Trong cơ sở dữ liệu thì việc này trông ra sao, khi tài liệu vẫn đổi giữa chừng, là chuyện của Chương 9.'),
    kexau('You run one cache for all your customers, to save money. Customer B uploads the sentence “We dismiss 40 people in March” and looks at the clock: the answer comes in 2 ms instead of 30. So this sentence is already in the cache, somebody else has written it. By trying sentences, B can find out what stands in the documents of A, without ever seeing one.\nDefence: the customer belongs into the key, too. It costs a few double calculations and closes the hole. Between passages of the **same** company sharing is fine.', 'Để tiết kiệm, bạn dùng chung một bộ nhớ đệm cho mọi khách hàng. Khách B tải lên câu “Tháng Ba ta sa thải 40 người” rồi nhìn đồng hồ: 2 ms có kết quả, thay vì 30 ms. Vậy là câu này đã có trong bộ nhớ đệm, nghĩa là có người khác đã viết nó. Cứ thử từng câu, B dò ra được trong tài liệu của A có gì mà chưa từng được xem.\nCách phòng: đưa cả mã khách hàng vào khoá. Tốn thêm vài lần tính trùng, đổi lại bịt được lỗ. Các đoạn trong **cùng** một công ty thì dùng chung thoải mái.'),
  ],
  lab: { phut: 45, viec: [
    ['Write `key(model, prefix, text)`: a SHA-256 hash in hex. The text is brought to NFC first, so that the two forms of “ế” get the same key. Take care that `("a", "bc", "d")` and `("ab", "c", "d")` give different keys.', 'Viết `key(model, prefix, text)`: mã băm SHA-256 dạng hex. Đoạn chữ được đưa về NFC trước, để hai dạng của “ế” cho cùng một khoá. Chú ý để `("a", "bc", "d")` và `("ab", "c", "d")` cho hai khoá khác nhau.'],
    ['Write `remember(texts, known, calculate)`. `known` is a dict from text to vector, `calculate(list)` gives a list of vectors. The result is the list of vectors in the order of `texts`. `calculate` is called at most once, only with texts that are missing, each only once, in the order of their first occurrence; if nothing is missing it is not called at all.', 'Viết `remember(texts, known, calculate)`. `known` là dict từ đoạn chữ sang vector, `calculate(danh sách)` trả về danh sách vector. Kết quả là danh sách vector theo thứ tự của `texts`. `calculate` được gọi nhiều nhất một lần, chỉ với các đoạn còn thiếu, mỗi đoạn một lần, theo thứ tự xuất hiện đầu tiên; không thiếu gì thì không gọi.'],
    ['If `calculate` gives back too few vectors: `ValueError`, and `known` stays as it was.', 'Nếu `calculate` trả về thiếu vector: ném `ValueError`, và `known` giữ nguyên như cũ.'],
  ], dat: ['the functions give the output below.', 'hai hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-4-lab', tep: { 'remember.py': `
import hashlib
import json
import unicodedata
from collections.abc import Callable


def key(model: str, prefix: str, text: str) -> str:
    parts = [model, prefix, unicodedata.normalize("NFC", text)]
    # ⟦a list in JSON has clear borders between its parts|||danh sách dạng JSON có ranh giới rõ giữa các phần⟧
    return hashlib.sha256(json.dumps(parts).encode()).hexdigest()


def remember(texts: list[str], known: dict, calculate: Callable) -> list:
    missing = list(dict.fromkeys(t for t in texts if t not in known))
    if missing:
        vectors = calculate(missing)
        if len(vectors) != len(missing):
            raise ValueError(f"{len(vectors)} vectors for {len(missing)} texts")
        known.update(zip(missing, vectors))
    return [known[t] for t in texts]


#---
print(key("m", "", "ế") == key("m", "", "e\\u0302\\u0301"),
      key("a", "bc", "d") == key("ab", "c", "d"), len(key("m", "", "x")))


def calculate(texts):
    print("   calculate", texts)
    return [[len(t)] for t in texts]


known = {"phép": [4]}
print(remember(["tang", "phép", "cưới xin", "tang"], known, calculate))
print(remember(["cưới xin", "phép"], known, calculate))
try:
    remember(["lương", "phép", "thưởng"], known, lambda texts: [[0]])
except ValueError as e:
    print(e, "|", sorted(known))
` }, lenh: 'python3 remember.py' }), p('One trap is left: `key` brings the text to NFC, but `calculate` would get the text as it came. Then both forms share one key, and the vector depends on who came first. So bring the text to NFC once, at the entrance of the program, before the key **and** before the model.', 'Còn một cái bẫy: `key` đưa chữ về NFC, nhưng `calculate` lại nhận chữ như lúc nó tới. Khi đó hai dạng chung một khoá, còn vector thì tuỳ dạng nào tới trước. Vậy hãy đưa chữ về NFC một lần ngay cửa vào chương trình, trước cả khoá **lẫn** mô hình.')] },
  tu: [['cache', 'Keeps results so that they need not be calculated twice.', 'Giữ kết quả để khỏi tính hai lần.', 'bộ nhớ đệm'], ['cache key', 'Everything on which the result depends, in one value.', 'Mọi thứ mà kết quả phụ thuộc, gói trong một giá trị.', 'khoá của bộ nhớ đệm'], ['re-embedding', 'Calculating the vectors of the collection again.', 'Tính lại vector cho kho.', 'nhúng lại']],
  chot: [['Vectors are cheap once, and expensive every Monday.', 'Vector thì rẻ khi làm một lần, đắt khi thứ Hai nào cũng làm.'], ['The key contains the text and everything else the vector depends on.', 'Khoá chứa đoạn chữ và mọi thứ khác mà vector phụ thuộc.'], ['A new model: build beside, compare, switch, keep the way back.', 'Mô hình mới: dựng bên cạnh, so, chuyển, giữ đường lùi.']],
  nguon: [['OpenAI: pricing', ['Current prices; look before you calculate.', 'Giá hiện hành; xem trước khi tính.'], 'https://developers.openai.com/api/docs/pricing']],
  lien: [[['Python 10.5: sqlite3 and transactions', 'Python 10.5: sqlite3 và giao dịch'], ['If `with db:` and the question marks are new to you.', 'Nếu `with db:` và các dấu hỏi chấm còn lạ.'], '/courses/python/learn?lessonSlug=py-10-5-sql']],
});

const B5 = bai({
  so: '1.5', slug: 'rag-1-5-lab', ten: ['Lab: choose the model for “Hỏi Sao Mai”', 'Lab: chọn mô hình cho “Hỏi Sao Mai”'],
  h2: ['One page that your boss can read, and that you can still defend in a year', 'Một trang giấy mà sếp đọc được, và một năm sau bạn vẫn bảo vệ được'],
  moTa: 'Lab chọn mô hình embedding: viết luật quyết định trước khi đo, chạy bốn ứng viên kể cả “không dùng mô hình”, giữ kết quả từng câu để các chương sau so, viết biên bản quyết định một trang có số câu, khoảng tin cậy và điều chưa biết.',
  lead: ['In a company nobody asks “which model has the best cosine?”. They ask: “Why this one, what does it cost, and what happens if you are wrong?” In this lab you produce the answer: a small program that measures, and one page of text.', 'Ở công ty, không ai hỏi “mô hình nào có cosine đẹp nhất?”. Họ hỏi: “Sao lại chọn cái này, tốn bao nhiêu, và nếu chọn sai thì sao?” Lab này làm ra câu trả lời: một chương trình nhỏ biết đo, và một trang giấy.'],
  khoi: [
    h('1. First the rules, then the numbers', '1. Luật trước, con số sau'),
    p('Whoever sees the numbers first finds reasons for the winner he likes. So write down **before** measuring what decides. For Sao Mai:', 'Ai nhìn con số trước thì sẽ tìm ra lý do cho kẻ thắng mà mình thích. Vì vậy hãy viết ra **trước khi** đo xem điều gì quyết định. Với Sao Mai:'),
    ol(['**Must:** knows Vietnamese; licence allows use in a company; runs on an ordinary office computer; the texts stay in the house.', '**Bắt buộc:** biết tiếng Việt; giấy phép cho dùng trong công ty; chạy được trên máy văn phòng bình thường; chữ không ra khỏi nhà.'],
      ['**Decides:** hit@5 on the normal questions. “Better” only below 5% chance (Lesson 0.4).', '**Quyết định:** hit@5 trên các câu thường. Chỉ nói “tốt hơn” khi khả năng do tình cờ dưới 5% (Bài 0.4).'],
      ['**If that decides nothing:** the one that can read longer texts, then the smaller one.', '**Nếu vẫn chưa phân được:** chọn cái đọc được đoạn dài hơn, rồi tới cái nhỏ hơn.']),
    h('2. Keep the results, not only the percentages', '2. Giữ kết quả từng câu, đừng chỉ giữ phần trăm'),
    p('To compare with this day later, you need the place of **every question**. From “24 of 28” nobody can calculate wins and losses. This small file is used until the end of the course:', 'Muốn sau này so với hôm nay thì phải có hạng của **từng câu hỏi**. Từ “24 trên 28” thì không ai tính ra được thắng thua. Tệp nhỏ này dùng tới hết khoá:'),
    ma('python', MA['runs.py'].ma, 'runs.py'),
    h('3. How to mark your work', '3. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['2', ['the rules stand in the report, with a date before the first measurement', 'luật nằm trong báo cáo, ghi ngày trước lần đo đầu tiên']],
      ['2', ['three different recipes in the cache, second run calculates nothing', 'ba công thức khác nhau trong bộ nhớ đệm, lần chạy thứ hai không tính gì']],
      ['2', ['results per question in `runs/`, both kinds reported apart, with number and interval', 'kết quả từng câu nằm trong `runs/`, hai loại câu báo riêng, kèm số câu và khoảng tin cậy']],
      ['2', ['the report says honestly what `bm25` has reached', 'báo cáo nói thật `bm25` được bao nhiêu']],
      ['2', ['somebody who does not know this course understands the page', 'người chưa học khoá này đọc vẫn hiểu']]),
  ],
  lab: { phut: 90, viec: [
    ['Create `reports/model.md` and write the rules of section 1 into it, in your own words, with today’s date.', 'Tạo `reports/model.md` và viết các luật ở phần 1 vào đó, bằng lời của bạn, kèm ngày hôm nay.'],
    ['Write `decide.py`. Four candidates: `e5-small`, `minilm`, `paraphrase`, and `bm25`, which needs no model at all. For the three models use the `Cache` of Lesson 1.4 with a **different** recipe for each; the version of the model belongs into it, and `MODELS` in `get_model.py` knows it. Run the program twice; the second time nothing may be calculated.', 'Viết `decide.py`. Bốn ứng viên: `e5-small`, `minilm`, `paraphrase`, và `bm25`, tức là không cần mô hình nào. Với ba mô hình thì dùng `Cache` của Bài 1.4, mỗi cái một công thức **khác nhau**; trong đó phải có phiên bản mô hình, lấy từ `MODELS` trong `get_model.py`. Chạy chương trình hai lần; lần thứ hai không được tính gì nữa.'],
    ['Save the results with `runs.save`, print both kinds of questions for each candidate, and compare `e5-small` with every other one.', 'Lưu kết quả bằng `runs.save`, in hai loại câu cho từng ứng viên, và so `e5-small` với từng cái còn lại.'],
    ['Print also: how many normal questions does **at least one** of `e5-small` and `bm25` find? What does this number say about simply putting the two lists together?', 'In thêm: có bao nhiêu câu thường mà **ít nhất một** trong hai, `e5-small` và `bm25`, tìm được? Con số này nói gì về việc chỉ đơn giản ghép hai danh sách lại?'],
    ['Finish the report: result with number of questions and interval, decision, what you do **not** know, and when you will look at it again.', 'Viết nốt báo cáo: kết quả kèm số câu và khoảng tin cậy, quyết định, điều bạn **chưa** biết, và khi nào xem lại.'],
  ], dat: ['the second run says “calculated 0” three times, and you reach at least 8 of the 10 points in the table above.', 'lần chạy thứ hai in “calculated 0” ba lần, và bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [chay({ id: '1-5-lab', co: ['data.py', 'get_model.py', 'embed.py', 'keyword_search.py', 'measure.py', 'compare.py', 'experiment.py', 'vector_cache.py', 'runs.py'], tep: { 'decide.py': `
from pathlib import Path

import runs
from compare import verdict
from data import passages
from embed import Embedder
from experiment import both_kinds
from get_model import MODELS
from keyword_search import Keyword
from measure import report
from vector_cache import Cache

Path("index").mkdir(exist_ok=True)
texts = [p.full for p in passages()]
models = {
    "e5-small": Embedder("model/e5-small"),
    "minilm": Embedder("model/minilm", "", "", limit=256),
    "paraphrase": Embedder("model/paraphrase", "", "", limit=128),
}
for name, model in models.items():
    version = MODELS[name][1][:7]
    recipe = f"{name}@{version}|{model.passage_prefix}|{model.limit}"
    cache = Cache("index/cache.db", recipe, model.passages)
    vectors = cache.get(texts)
    print(f"{name}: calculated {cache.calculated}")
    runs.save(name, both_kinds(lambda text: vectors @ model.questions([text])[0]))
runs.save("bm25", both_kinds(Keyword(texts).scores))

for kind in ("normal", "typed badly"):
    print(f"--- {kind}")
    for name in (*models, "bm25"):
        report(name, runs.load(name)[kind])
e5 = runs.load("e5-small")["normal"]
print("--- e5-small against")
for name in ("minilm", "paraphrase", "bm25"):
    print(f"{name:<11}", verdict(e5, runs.load(name)["normal"]))
pairs = zip(e5, runs.load("bm25")["normal"])
print("e5-small or bm25:", sum(min(a, b) <= 5 for a, b in pairs), "of", len(e5))
` }, lenh: ['uv run decide.py', 'uv run decide.py ⟨18⟩'] }),
  ma('markdown', `⟦# Which model reads our rules? (23 December 2026)

**Rules, written before measuring.** Must: Vietnamese, licence for companies,
runs on an office computer, no text leaves the house. Decides: hit@5 on normal
questions, "better" only below 5% chance. If that decides nothing: the one that
reads longer texts, then the smaller one.

**Result** (28 normal questions, right passage among the first five)

| candidate | hits | true share, 95% | e5-small wins : loses |
|---|---|---|---|
| e5-small | 24 | 69% to 94% | |
| paraphrase | 20 | 53% to 85% | 6 : 2, not proven |
| minilm | 1 | 1% to 18% | 23 : 0, better |
| word search, no model | 25 | 73% to 96% | 0 : 1, not proven |

16 questions typed without accents: nobody finds more than one.

**Decision.** Among the models we take e5-small: it reads 512 tokens, paraphrase
128. But the plain word search is just as good today. So both stay, and the
model must still earn its place.

**What we do not know.** Whether a model helps at all (after the work on the
passages we measure again). Whether a larger model does better. What to do
about typing without accents. Everything rests on 28 questions.

**Look again** when there are 100 questions, or the first 50 wrong answers.
|||# Mô hình nào đọc nội quy của ta? (23/12/2026)

**Luật, viết trước khi đo.** Bắt buộc: tiếng Việt, giấy phép dùng được trong
công ty, chạy trên máy văn phòng, chữ không ra khỏi nhà. Quyết định: hit@5 trên
câu thường, chỉ nói "tốt hơn" khi tình cờ dưới 5%. Chưa phân được thì chọn cái
đọc được đoạn dài hơn, rồi tới cái nhỏ hơn.

**Kết quả** (28 câu thường, đoạn đúng nằm trong năm hạng đầu)

| ứng viên | hit | tỉ lệ thật, 95% | e5-small thắng : thua |
|---|---|---|---|
| e5-small | 24 | 69% tới 94% | |
| paraphrase | 20 | 53% tới 85% | 6 : 2, chưa chứng minh được |
| minilm | 1 | 1% tới 18% | 23 : 0, tốt hơn |
| tìm theo từ, không mô hình | 25 | 73% tới 96% | 0 : 1, chưa chứng minh được |

16 câu gõ không dấu: không ai tìm được quá một câu.

**Quyết định.** Trong các mô hình, ta chọn e5-small: nó đọc 512 token,
paraphrase chỉ 128. Nhưng hôm nay tìm theo từ cũng tốt ngang. Vậy giữ cả hai,
và mô hình còn phải chứng minh là đáng giữ.

**Điều chưa biết.** Mô hình có thật sự giúp gì không (đo lại sau khi làm xong
phần cắt đoạn). Mô hình lớn hơn có khá hơn không. Làm gì với kiểu gõ không dấu.
Tất cả mới dựa trên 28 câu hỏi.

**Xem lại** khi có 100 câu hỏi, hoặc sau 50 câu trả lời sai đầu tiên.
⟧`, 'reports/model.md'), p('Did you expect the third line of the comparison? The old word search, without any model, finds one question **more**. And together the two find 25, exactly as many as the word search alone: at present the model adds nothing to the first five places. Most tutorials leave this line out, because it spoils the story. We keep it, because it says where the work is: in the passages (Chapter 2), in the way people type (Chapter 5) and in the order of the results (Chapter 6).', 'Bạn có ngờ tới dòng thứ ba của phần so không? Cách tìm theo từ cũ kỹ, không mô hình nào, tìm được **nhiều hơn** một câu. Và hai cách gộp lại được 25, đúng bằng tìm theo từ một mình: lúc này mô hình chưa thêm được gì vào năm hạng đầu. Phần lớn bài hướng dẫn bỏ dòng này đi vì nó làm hỏng câu chuyện. Ta giữ lại, vì nó chỉ ra việc cần làm nằm ở đâu: ở các đoạn (Chương 2), ở cách người ta gõ (Chương 5), và ở thứ tự kết quả (Chương 6).')] },
  chot: [['Always let a way without a model take part.', 'Luôn cho một cách không dùng mô hình dự thi.'], ['Rules before numbers.', 'Luật trước, con số sau.'], ['Keep the place of every question.', 'Giữ hạng của từng câu hỏi.'], ['A good decision page also says what is not known.', 'Trang quyết định tốt nói cả điều chưa biết.']],
  nguon: [['Architecture Decision Records', ['The same idea for every technical decision: short, dated, with reasons.', 'Cùng ý tưởng cho mọi quyết định kỹ thuật: ngắn, có ngày, có lý do.'], 'https://adr.github.io/']],
});

const B6 = quiz({
  so: '1.6', slug: 'rag-1-6-quiz', ten: ['Chapter 1 quiz', 'Kiểm tra Chương 1'],
  moTa: '10 câu: mô hình không biết tiếng Việt, bảng xếp hạng, đổi mô hình, thứ tự kết quả API, NFC, gom lô, độ đo, ngưỡng điểm, khoá bộ nhớ đệm, quyết định khi chưa phân thắng bại.',
  lead: ['Ten questions about models, vectors and their price.', 'Mười câu về mô hình, vector và giá của chúng.'],
  tuKiem: [['I can name six questions to ask before choosing a model.', 'Tôi kể được sáu câu hỏi cần hỏi trước khi chọn mô hình.'], ['I can explain why a score of 0.85 says little.', 'Tôi giải thích được vì sao điểm 0,85 không nói lên mấy.'], ['My cache calculates nothing on the second run.', 'Bộ nhớ đệm của tôi không tính gì ở lần chạy thứ hai.']],
  vt: [2, 0, 3, 1, 0, 2, 1, 3, 2, 0],
  cau: [
    [['A model that was trained only with English gets Vietnamese passages. What do you see?', 'Mô hình chỉ học tiếng Anh nhận các đoạn tiếng Việt. Bạn sẽ thấy gì?'], [['Normal looking vectors and bad hits', 'Vector trông bình thường, kết quả tìm thì tệ'], ['An error about an unknown language', 'Một lỗi báo ngôn ngữ không hỗ trợ'], ['Vectors that consist only of zeros', 'Các vector toàn số 0'], ['Good hits, only two times slower', 'Kết quả vẫn tốt, chỉ chậm gấp đôi']], ['It calculates something for every input. Only your own questions show that it is nonsense.', 'Đầu vào nào nó cũng tính ra được thứ gì đó. Chỉ bộ câu hỏi của bạn mới cho thấy đó là vô nghĩa.']],
    [['What is a public ranking of embedding models good for?', 'Bảng xếp hạng công khai của các mô hình embedding dùng để làm gì?'], [['Finding some candidates to measure', 'Tìm vài ứng viên để đem đo'], ['Knowing the hit@5 on your documents', 'Biết hit@5 trên tài liệu của bạn'], ['Replacing your own list of questions', 'Thay cho bộ câu hỏi của bạn'], ['Proving that rank one fits everybody', 'Chứng minh hạng nhất hợp với mọi người']], ['It was measured with other texts, often in other languages.', 'Nó được đo trên văn bản khác, thường bằng ngôn ngữ khác.']],
    [['You switch to another model that also gives 384 numbers. What must be calculated again?', 'Bạn chuyển sang mô hình khác, cũng cho 384 con số. Phải tính lại những gì?'], [['The vectors of all passages', 'Vector của mọi đoạn'], ['Nothing, the length is the same', 'Không gì cả, vì độ dài như nhau'], ['Only the passages that were changed', 'Chỉ các đoạn vừa bị sửa'], ['Only the vectors of the questions', 'Chỉ vector của các câu hỏi']], ['The same length does not mean the same map.', 'Cùng độ dài không có nghĩa là cùng bản đồ.']],
    [['An embedding API gets 100 texts. How do you assign the vectors?', 'Gửi 100 đoạn chữ tới API embedding. Gán vector cho đoạn thế nào?'], [['By the field index, after counting', 'Theo trường index, sau khi đếm đủ'], ['By the order in which they arrive', 'Theo thứ tự mà chúng về'], ['By the length of each text', 'Theo độ dài của từng đoạn'], ['By the largest cosine with the text', 'Theo cosine lớn nhất với đoạn chữ']], ['The order is not promised everywhere, and a mix-up gives no error.', 'Không phải nơi nào cũng hứa giữ thứ tự, và gán nhầm thì không có lỗi nào báo.']],
    [['A phrase copied from a file name on a Mac finds nothing with BM25, although it is in the document and looks the same. What do you check first?', 'Một cụm từ chép từ tên tệp trên máy Mac không tìm ra gì bằng BM25, dù cụm đó có trong tài liệu và trông y hệt. Kiểm gì trước?'], [['Whether both are in the form NFC', 'Cả hai có cùng ở dạng NFC không'], ['Whether the model reads 512 tokens', 'Mô hình có đọc được 512 token không'], ['Whether the vectors have length 1', 'Các vector có độ dài 1 không'], ['Whether k is larger than five', 'k có lớn hơn năm không']], ['The same letter can be stored in two ways. For a program these are different words.', 'Cùng một chữ có thể được lưu theo hai cách. Với chương trình thì đó là hai từ khác nhau.']],
    [['Why does this course calculate one passage after the other and not 32 together?', 'Vì sao khoá này tính từng đoạn một mà không gom 32 đoạn?'], [['Neighbours change the vector of this model', 'Với mô hình này, hàng xóm làm đổi vector'], ['ONNX files can read only one text at a time', 'Tệp ONNX mỗi lần chỉ đọc được một đoạn'], ['Batches are forbidden by the MIT licence', 'Giấy phép MIT cấm gom lô'], ['Vietnamese passages do not fit into a batch', 'Đoạn tiếng Việt không vừa trong một lô']], ['The 8-bit version rounds the numbers of a batch together. On a graphics card with the full model you would decide differently, and measure.', 'Bản 8 bit làm tròn các con số của cả lô cùng nhau. Có card đồ hoạ và mô hình đầy đủ thì bạn sẽ quyết khác, và lại đo.']],
    [['All vectors have length 1. Somebody replaces cosine by the dot product. What happens to the order of the results?', 'Mọi vector có độ dài 1. Có người thay cosine bằng tích vô hướng. Thứ tự kết quả ra sao?'], [['It stays the same', 'Vẫn như cũ'], ['Long passages move up', 'Các đoạn dài nhảy lên trên'], ['It is turned upside down', 'Bị đảo ngược hoàn toàn'], ['It becomes random', 'Trở thành ngẫu nhiên']], ['Cosine divides by both lengths, and here this means dividing by 1.', 'Cosine chia cho hai độ dài, mà ở đây là chia cho 1.']],
    [['The best passage for a question has 0.86. What may the assistant conclude from this alone?', 'Đoạn tốt nhất cho một câu hỏi đạt 0,86. Chỉ từ con số này, trợ lý được kết luận gì?'], [['Not whether the answer is in it', 'Chưa biết trong đó có đáp án hay không'], ['The answer is in it with 86% certainty', 'Chắc 86% là trong đó có đáp án'], ['The answer is in it, since 0.86 is above 0.8', 'Có đáp án, vì 0,86 lớn hơn 0,8'], ['The answer is missing, since it is below 0.9', 'Không có đáp án, vì nó dưới 0,9']], ['Questions with and without an answer lie in the same range with our model. Somebody has to read the passage.', 'Với mô hình của ta, câu có đáp án và câu không có đáp án nằm lẫn trong cùng một khoảng. Phải có người, hoặc mô hình, đọc đoạn đó.']],
    [['After a change of the model the program reports “calculated 0”. What is the most likely mistake?', 'Đổi mô hình xong, chương trình báo “calculated 0”. Lỗi nào dễ xảy ra nhất?'], [['The cache key does not name the model', 'Khoá bộ nhớ đệm không ghi tên mô hình'], ['The new model is too small', 'Mô hình mới quá nhỏ'], ['All passages are too long', 'Mọi đoạn đều quá dài'], ['SQLite cannot store vectors', 'SQLite không lưu được vector']], ['Old vectors with new questions: no error, only bad hits.', 'Vector cũ đi với câu hỏi mới: không lỗi nào, chỉ có kết quả tệ.']],
    [['Two models: wins 6, loses 2, by chance in 29%. Your rules, written before, prefer the longer limit in such a case. What do you do?', 'Hai mô hình: thắng 6, thua 2, tình cờ 29%. Luật viết trước nói trường hợp này thì ưu tiên giới hạn dài hơn. Bạn làm gì?'], [['Decide by the rule, and write “not proven”', 'Quyết theo luật, và ghi “chưa chứng minh được”'], ['Report that the first model is three times better', 'Báo rằng mô hình đầu tốt gấp ba'], ['Remove the two questions that it has lost', 'Bỏ hai câu mà nó thua ra khỏi bộ câu'], ['Change the rules until the result is clear', 'Đổi luật cho tới khi kết quả rõ ràng']], ['A decision without proof is allowed, if everybody can read that there was no proof.', 'Quyết định khi chưa có bằng chứng là được phép, miễn là ai cũng đọc thấy rằng chưa có bằng chứng.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
