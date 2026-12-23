/** Mục 0: embedding trực quan, kiến trúc, dựng môi trường, thước đo. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, tang, hinh, ma, chay, giai, phaiRa, lay, quiz } from './_chung.mjs';
import MA, { PROJECT } from './_ma.mjs';

const SO = JSON.parse(fs.readFileSync(new URL('./_du-lieu/so.json', import.meta.url), 'utf8')); // do dong-goi.sh ghi

const B1 = bai({
  so: '0.1', slug: 'rag-0-1-embedding-la-gi', ten: ['What embeddings are, intuitively', 'Embedding là gì, hiểu một cách trực quan'],
  h2: ['A map on which sentences with the same meaning are neighbours', 'Tấm bản đồ mà các câu cùng nghĩa là hàng xóm'],
  moTa: 'Embedding bằng hình ảnh bản đồ: mỗi câu là một điểm; tự làm vector đếm từ bằng Python thuần để thấy nó thua ở đâu; bảng độ gần do mô hình thật tính trên câu tiếng Việt; vector không biết đúng sai, phủ định vẫn rất gần; vector không phải là mã hoá.',
  lead: ['An employee asks: “How long can I stay at home if I marry?” The handbook says: “In the case of a wedding, 5 days of paid leave.” Not one important word is the same. A person sees at once that the second sentence answers the first. For a program you have to turn meaning into something that it can compare: numbers.', 'Một nhân viên hỏi: “Tôi sắp cưới vợ thì được ở nhà mấy hôm?” Sổ tay viết: “Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.” Gần như không chữ quan trọng nào trùng nhau. Con người nhìn là biết câu sau trả lời câu trước. Còn chương trình thì phải có thứ để so: ta đổi nghĩa thành con số.'],
  khoi: [
    h('1. A place on a map', '1. Một chỗ trên bản đồ'),
    p('On a map each town has two numbers, and with them you can calculate which towns are neighbours without knowing anything about the towns. An **embedding** does the same with texts: a model reads a sentence and gives it a place. Texts about similar things get places close together. Only the map has not 2 directions but, in our model, 384.', 'Trên bản đồ, mỗi thị trấn có hai con số, và nhờ đó bạn tính được thị trấn nào gần nhau mà không cần biết gì về chúng. **Embedding** làm đúng như vậy với chữ: mô hình đọc một câu rồi cho nó một chỗ đứng. Các đoạn chữ nói về chuyện gần giống nhau thì được xếp gần nhau. Chỉ khác là bản đồ này không có 2 chiều mà có 384 chiều, với mô hình ta dùng.'),
    hinh(`
                 days off
                    ^
     "wedding, 5 days"   *  * "how long off when I marry?"
        "annual leave" *
                    |
                    |                     * "pay back missing money"
  ------------------+-------------------------------------> money
                    |              * "overtime is paid 150%"

  (a drawing with 2 directions; the real map has 384, and they have no names)
`, `
                 ngày nghỉ
                    ^
     "kết hôn nghỉ 5 ngày" *  * "cưới vợ được ở nhà mấy hôm?"
            "phép năm" *
                    |
                    |                     * "bù tiền thu hộ bị thiếu"
  ------------------+-------------------------------------> tiền bạc
                    |              * "làm thêm giờ trả 150%"

  (hình vẽ có 2 chiều; bản đồ thật có 384 chiều, và các chiều không có tên)
`),
    h('2. Build a bad one yourself', '2. Tự làm một bản đồ dở'),
    p('Before we use a model, let us make vectors by hand. The simplest idea: one direction for each word, and the number says how often the word occurs. How near are two vectors? We measure the angle between them: the **cosine** is 1 if they point in the same direction, and 0 if they have nothing in common.', 'Trước khi dùng mô hình, ta tự làm vector bằng tay. Ý đơn giản nhất: mỗi từ là một chiều, con số là số lần từ đó xuất hiện. Hai vector gần nhau tới đâu? Ta đo góc giữa chúng: **cosine** bằng 1 khi hai vector cùng hướng, bằng 0 khi chúng không có gì chung.'),
    chay({ id: '0-1-dem', tep: { 'count_words.py': `
import math
from collections import Counter


def cosine(a: Counter, b: Counter) -> float:
    dot = sum(a[word] * b[word] for word in a)
    length_a = math.sqrt(sum(x * x for x in a.values()))
    length_b = math.sqrt(sum(x * x for x in b.values()))
    return dot / (length_a * length_b)


def vector(text: str) -> Counter:
    return Counter(text.lower().replace("?", "").replace(".", "").split())


question = "Tôi sắp cưới vợ thì được ở nhà mấy hôm?"
for text in ("Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.",
             "Tôi mua nhà cho vợ thì hôm nào được ở?"):
    print(f"{cosine(vector(question), vector(text)):.2f}  {text}")
` }, lenh: 'python3 count_words.py' }),
    p('The second sentence is about buying a house (“When may I live in the house I buy for my wife?”) and wins by far, because it has the same **words**. The right one shares a single word. Counting letters knows nothing about meaning.', 'Câu thứ hai nói chuyện mua nhà mà thắng cách biệt, vì nó có cùng **chữ**. Câu đúng chỉ chung một từ. Đếm chữ thì không biết gì về nghĩa.'),
    h('3. What a model has learned', '3. Mô hình đã học được gì'),
    p('An embedding model has read millions of pairs that belong together: question and answer, title and text, sentence and translation. During training each pair was pulled together a little, everything else pushed apart. After that it can also place sentences that it has never seen. Here the model of this course does it (you install it in Lesson 0.3, then this program runs on your computer as well):', 'Mô hình embedding đã đọc hàng triệu cặp đi với nhau: câu hỏi và câu trả lời, tiêu đề và nội dung, câu và bản dịch. Lúc huấn luyện, mỗi cặp được kéo lại gần một chút, còn lại thì đẩy ra xa. Sau đó nó xếp chỗ được cả những câu chưa từng thấy. Dưới đây là mô hình của khoá này (bạn cài nó ở Bài 0.3, khi đó chương trình này chạy được trên máy bạn):'),
    chay({ id: '0-1-that', co: ['embed.py'], tep: { 'neighbours.py': `
from embed import Embedder

model = Embedder()
question = "Tôi sắp cưới vợ thì được ở nhà mấy hôm?"
texts = [
    "Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.",
    "Mỗi năm làm đủ 12 tháng được 14 ngày phép.",
    "Tài xế nộp tiền thu hộ trước 18 giờ.",
    "Employees who marry get 5 days of paid leave.",
    "Drivers hand in the cash before 6 p.m.",
]
q = model.questions([question])[0]
print("numbers per text:", len(q), "| the first three:", q[:3].round(3))
near = model.passages(texts) @ q
for i in near.argsort()[::-1]:
    print(f"{near[i]:.3f}  {texts[i]}")
` }, lenh: 'uv run neighbours.py' }),
    ul(['The wedding sentence is first, although it does not contain the words “cưới vợ” or “ở nhà”. Counting words found one word in common; the model finds the subject.', 'Câu về kết hôn đứng đầu, dù trong đó không có chữ “cưới vợ” hay “ở nhà”. Đếm chữ chỉ thấy một từ chung; mô hình thì thấy chủ đề.'],
      ['Now look at the two English lines: the wedding one is clearly nearer than the one about cash. The model has learned about a hundred languages and puts them on **one** map. But each language lives in its own quarter: a Vietnamese sentence about cash is still nearer than the right English one.', 'Giờ nhìn hai dòng tiếng Anh: câu về đám cưới gần hơn hẳn câu về tiền mặt. Mô hình đã học khoảng một trăm ngôn ngữ và đặt chúng lên **một** bản đồ. Nhưng mỗi ngôn ngữ ở một khu riêng: câu tiếng Việt nói về tiền vẫn gần hơn câu tiếng Anh đúng chủ đề.'],
      ['All numbers lie between 0.7 and 1. For this model that is normal: 0.8 does **not** mean “80% the same”. Only the order counts. Lesson 1.3 shows what happens to people who forget this.', 'Mọi con số đều nằm giữa 0,7 và 1. Với mô hình này thì đó là chuyện thường: 0,8 **không** có nghĩa là “giống 80%”. Chỉ thứ tự là có nghĩa. Bài 1.3 cho thấy chuyện gì xảy ra với ai quên điều này.'],
      ['The first three numbers say nothing to anybody. There is no direction “wedding”. Meaning lies only in the distances.', 'Ba con số đầu chẳng nói lên điều gì với ai cả. Không có chiều nào tên là “cưới”. Nghĩa chỉ nằm ở khoảng cách.']),
    h('4. What it does not know', '4. Điều nó không biết'),
    chay({ id: '0-1-khong', co: ['embed.py'], tep: { 'blind_spots.py': `
from embed import Embedder

model = Embedder()


def near(a: str, b: str) -> None:
    x, y = model.passages([a, b])
    print(f"{x @ y:.3f}  {a}  <->  {b}")


RULE = "Nhân viên kết hôn được nghỉ 5 ngày."
near(RULE, "Người lao động cưới vợ, gả chồng thì được ở nhà năm hôm.")
near(RULE, "Nhân viên kết hôn không được nghỉ 5 ngày.")
near(RULE, "Nhân viên kết hôn được nghỉ 3 ngày.")
near(RULE, "Tài xế nộp tiền trước 18 giờ.")
near(RULE, "nhan vien ket hon duoc nghi 5 ngay")
` }, lenh: 'uv run blind_spots.py' }),
    p('The first line says the same in other words. The next two say the **opposite** and something **different**, and they are even nearer, because they speak about the same thing with the same words. An embedding finds passages about a subject. Whether a passage is true, still in force, or says yes or no, somebody else has to decide: your program and the language model. And look at the last line: the same sentence, only typed without Vietnamese accents, is farther away than the sentence about drivers and cash. For this model it is almost another language. Many messages from telephones look like this; we will come back to it more than once.', 'Dòng đầu nói cùng một điều bằng chữ khác. Hai dòng sau nói điều **ngược lại** và điều **khác**, vậy mà còn gần hơn, vì chúng nói về cùng một chuyện bằng cùng những chữ đó. Embedding tìm ra đoạn nói về một chủ đề. Còn đoạn đó có đúng không, còn hiệu lực không, nói có hay nói không, thì kẻ khác phải quyết: chương trình của bạn và mô hình ngôn ngữ. Hãy nhìn thêm dòng cuối: vẫn câu đó, chỉ gõ không dấu, mà xa hơn cả câu nói về tài xế và tiền. Với mô hình này, nó gần như là một ngôn ngữ khác. Tin nhắn gõ từ điện thoại rất hay như vậy; ta sẽ còn gặp lại chuyện này nhiều lần.'),
    bay(['the vector as a thing that understands', 'coi vector như thứ biết hiểu'], '“The AI knows that weddings are paid leave.” No: it has found a text that stands near the question. If the handbook of 2024 stands nearer than the one of 2026, it brings the old one, without any doubt in its voice.', '“AI biết cưới thì được nghỉ hưởng lương.” Không: nó tìm được một đoạn chữ đứng gần câu hỏi. Nếu sổ tay 2024 đứng gần hơn sổ tay 2026 thì nó mang bản cũ ra, và giọng chẳng hề ngập ngừng.'),
    kexau('“We only store vectors, no texts, so no personal data can leak.” Researchers have shown the opposite: from the vectors alone a second model could write back most short texts word for word (link below). Whoever steals the table of vectors has, roughly, stolen the texts.\nDefence: treat vectors like the text from which they come: the same access rights, the same backup rules, and when a document is deleted, its vectors go as well.', '“Bên mình chỉ lưu vector, không lưu chữ, nên không lộ dữ liệu cá nhân được.” Các nhà nghiên cứu đã cho thấy điều ngược lại: chỉ từ vector, một mô hình thứ hai viết lại được phần lớn các đoạn ngắn, đúng từng chữ (link ở dưới). Ai lấy được bảng vector thì gần như đã lấy được chữ.\nCách phòng: đối xử với vector như với chính đoạn chữ sinh ra nó: cùng quyền xem, cùng luật sao lưu, và khi xoá tài liệu thì vector của nó cũng phải xoá.'),
  ],
  lab: { phut: 30, viec: [
    ['Without any library: write `cosine(a, b)` for two lists of numbers of the same length. If one of them consists of zeros only, the result is 0.0.', 'Không dùng thư viện nào: viết `cosine(a, b)` cho hai danh sách số dài bằng nhau. Nếu một trong hai toàn số 0 thì kết quả là 0.0.'],
    ['Write `nearest(question, places, k)`: `places` is a dict name → vector; the result is the list of the `k` names with the largest cosine, best first, equal ones by name.', 'Viết `nearest(question, places, k)`: `places` là dict tên → vector; kết quả là danh sách `k` cái tên có cosine lớn nhất, tốt nhất đứng đầu, bằng nhau thì theo tên.'],
    ['Take five sentences from your own life (two about the same thing in different words, one with the same words about something else) and write down which order you expect from a good map. Try it in Lesson 0.3.', 'Lấy năm câu trong đời bạn (hai câu cùng chuyện mà khác chữ, một câu cùng chữ mà khác chuyện) và ghi ra thứ tự bạn mong ở một bản đồ tốt. Thử nó ở Bài 0.3.'],
  ], dat: ['your functions give the output below.', 'hai hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '0-1-lab', tep: { 'nearest.py': `
import math


def cosine(a: list[float], b: list[float]) -> float:
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(x * x for x in b))
    if size == 0:
        return 0.0
    return sum(x * y for x, y in zip(a, b, strict=True)) / size


def nearest(
    question: list[float], places: dict[str, list[float]], k: int
) -> list[str]:
    def rank(name: str) -> tuple[float, str]:
        return -cosine(question, places[name]), name

    return sorted(places, key=rank)[:k]


#---
print(cosine([1, 0], [5, 0]), cosine([1, 0], [0, 3]))
print(round(cosine([1, 1], [-2, -2]), 3))
print(cosine([0, 0], [1, 2]))
places = {"wedding": [0.9, 0.1], "holiday": [0.8, 0.4], "money": [0.1, 0.9],
          "a wedding, louder": [9, 1]}
print(nearest([1, 0.1], places, 3))
` }, lenh: 'python3 nearest.py' }), p('“A wedding, louder” is ten times as long and still in the same place on the list: the cosine looks only at the direction. This is what we want, because a long text is not more right than a short one.', '“A wedding, louder” dài gấp mười mà vẫn đứng cùng chỗ: cosine chỉ nhìn hướng. Đó là điều ta muốn, vì đoạn dài đâu có đúng hơn đoạn ngắn.')] },
  tu: [['embedding', 'The place of a text on the map: a list of numbers.', 'Chỗ đứng của một đoạn chữ trên bản đồ: một danh sách số.', 'vector nghĩa'], ['dimension', 'One of the numbers of the vector; here 384.', 'Một trong các con số của vector; ở đây có 384.', 'chiều'], ['cosine', 'Closeness of two directions, from -1 to 1.', 'Độ gần của hai hướng, từ -1 tới 1.', 'độ đo góc']],
  chot: [['Same subject, near places, even with other words.', 'Cùng chủ đề thì gần nhau, kể cả khi dùng chữ khác.'], ['Only the order counts, not the number itself.', 'Chỉ thứ tự có nghĩa, bản thân con số thì không.'], ['Near means “about the same thing”, not “true” and not “yes”.', 'Gần nghĩa là “nói về cùng chuyện”, không phải “đúng”, cũng không phải “có”.'], ['Vectors deserve the same protection as the text.', 'Vector phải được bảo vệ như chính đoạn chữ.']],
  nguon: [['Morris et al. 2023: Text Embeddings Reveal (Almost) As Much As Text', ['Texts written back from vectors.', 'Viết lại chữ từ vector.'], 'https://arxiv.org/abs/2310.06816'], ['multilingual-e5-small', ['The model of this course, by its authors.', 'Mô hình của khoá, trang của tác giả.'], 'https://huggingface.co/intfloat/multilingual-e5-small']],
});

const TINY = `
"""⟦A complete RAG in one file. Every part is as simple as possible, and bad.|||Một hệ RAG đầy đủ trong một tệp. Phần nào cũng đơn giản hết mức, và dở.⟧"""

import json
import sys
from pathlib import Path

from ask import ask

SYSTEM = """You answer questions of employees of Sao Mai Express.
Use only the passages. Name the passage in square brackets, like [ST26-3].
If the passages do not contain the answer, say exactly:
Không có trong tài liệu, anh chị hỏi phòng nhân sự giúp em.
Answer in Vietnamese, in one or two short sentences."""


def words(text: str) -> set[str]:
    return set(text.lower().replace("?", "").replace(".", " ").split())


# ⟦phase 1, once: prepare the collection|||giai đoạn 1, một lần: chuẩn bị kho⟧
lines = Path("data/passages.jsonl").read_text(encoding="utf-8").splitlines()
passages = [json.loads(line) for line in lines]
index = [(words(p["title"] + " " + p["text"]), p) for p in passages]


# ⟦phase 2, for each question: search, build the prompt, ask|||giai đoạn 2, mỗi câu hỏi: tìm, ghép lời hỏi, hỏi mô hình⟧
def search(question: str, k: int = 3) -> list[dict]:
    wanted = words(question)
    ranked = sorted(index, key=lambda x: -len(wanted & x[0]) / len(x[0]))
    return [p for _, p in ranked[:k]]


def answer(question: str) -> tuple[str, list[str]]:
    found = search(question)
    context = "\\n\\n".join(f"[{p['id']}] {p['title']}\\n{p['text']}" for p in found)
    text = ask(SYSTEM, f"{context}\\n\\nQuestion: {question}")
    return text, [p["id"] for p in found]


if __name__ == "__main__":
    text, sources = answer(sys.argv[1])
    print(f"{text}\\n(read: {', '.join(sources)})")
`;
const B2 = bai({
  so: '0.2', slug: 'rag-0-2-kien-truc-rag', ten: ['The RAG architecture at a glance', 'Kiến trúc RAG nhìn tổng thể'],
  h2: ['The whole machine in one file, before we improve a single part', 'Cả cỗ máy trong một tệp, trước khi nâng cấp bất cứ phần nào'],
  moTa: 'Hai giai đoạn của RAG: chuẩn bị kho và trả lời; một hệ RAG đầy đủ trong khoảng năm mươi dòng, chạy trên dữ liệu thật; ba câu hỏi cho ba kết cục khác nhau; mỗi phần của máy hỏng thì trông ra sao và chương nào chữa.',
  lead: ['Human resources at Sao Mai Express answers the same questions thirty times a week. You will build an assistant for them, “Hỏi Sao Mai”, that answers from the labour code and from the company’s own rules, and always says where it has read it. Today you see all of it at once: small, complete, and quite bad.', 'Phòng nhân sự của Sao Mai Express trả lời cùng một loại câu hỏi ba mươi lần mỗi tuần. Bạn sẽ dựng cho họ một trợ lý, “Hỏi Sao Mai”, trả lời từ Bộ luật Lao động và nội quy công ty, và luôn nói mình đọc ở đâu. Hôm nay bạn thấy toàn bộ cỗ máy cùng lúc: nhỏ, đủ phần, và khá dở.'],
  khoi: [
    h('1. Two phases', '1. Hai giai đoạn'),
    hinh(`
 PHASE 1: prepare (once, and when a document changes)

   documents --> clean text --> passages --> index
   PDF, Word     Chapter 2      Chapter 2    words and vectors: Chapters 1, 3, 4, 5

 PHASE 2: answer (for each question, in a few seconds)

   question --> search --> best passages --> prompt --> model --> answer + sources
                Ch. 5      Ch. 6: sort       Ch. 7                 Ch. 7: check
                           again
   and all the time: is it getting better?   Lesson 0.4 and Chapter 8
`, `
 GIAI ĐOẠN 1: chuẩn bị (một lần, và khi tài liệu đổi)

   tài liệu --> chữ sạch --> các đoạn --> chỉ mục
   PDF, Word    Chương 2     Chương 2     từ và vector: Chương 1, 3, 4, 5

 GIAI ĐOẠN 2: trả lời (mỗi câu hỏi, trong vài giây)

   câu hỏi --> tìm --> đoạn tốt nhất --> lời hỏi --> mô hình --> trả lời + nguồn
               Ch. 5   Ch. 6: xếp lại    Ch. 7                   Ch. 7: kiểm

   và lúc nào cũng phải hỏi: có tốt lên không?   Bài 0.4 và Chương 8
`),
    p('The two phases have different troubles. Phase 1 may take an hour, nobody waits; but it must notice every changed document. Phase 2 has to be fast, and it can only find what phase 1 has put in. When an answer is wrong, the first question is always: **did the right passage reach the model at all?**', 'Hai giai đoạn có rắc rối khác nhau. Giai đoạn 1 chạy một giờ cũng được, không ai chờ; nhưng nó phải nhận ra mọi tài liệu đã đổi. Giai đoạn 2 phải nhanh, và chỉ tìm được thứ mà giai đoạn 1 đã bỏ vào. Khi câu trả lời sai, câu hỏi đầu tiên luôn là: **đoạn đúng có tới được mô hình không đã?**'),
    h('2. All of it, in one file', '2. Tất cả, trong một tệp'),
    ma('python', TINY, 'tiny_rag.py'),
    p(`\`ask\` is the door to the language model (next section). The data come with the course: ${SO.doan} passages, the 220 articles of the labour code and the rules of the company. Three questions:`, '`ask` là cánh cửa tới mô hình ngôn ngữ (mục sau). Dữ liệu có sẵn theo khoá: 293 đoạn, gồm 220 điều của Bộ luật Lao động và nội quy công ty. Ba câu hỏi:'),
    chay({ id: '0-2-tiny', co: ['ask.py'], tep: { 'tiny_rag.py': TINY }, an: ['tiny_rag.py'], lenh: ['uv run tiny_rag.py "Tiền thu hộ phải nộp trước mấy giờ?"', 'uv run tiny_rag.py "Tôi sắp cưới vợ thì được nghỉ mấy ngày?"', 'uv run tiny_rag.py "Công ty có xe đưa đón nhân viên không?"'] }),
    p('The first answer is right, with its source. The third is right, too: the documents say **nothing** about a bus, and the assistant says exactly that. Perhaps there is one and nobody has written it down; the assistant cannot know, so it sends the employee to HR. The second is **wrong**, and it is the dangerous one, because it sounds careful. Employees who marry get 5 days (handbook 2026, `ST26-3`). The model has read the handbook of **2024** and a message from a chat group, and did honest work with both. It could not do better: nobody gave it the right passage.', 'Câu đầu đúng, có nguồn. Câu thứ ba cũng đúng: tài liệu **không nhắc gì** tới xe đưa đón, và trợ lý nói đúng như vậy. Có thể công ty có xe mà chưa ai viết ra; trợ lý không biết được, nên mời hỏi phòng nhân sự. Câu thứ hai thì **sai**, và đó là câu nguy hiểm, vì nó nghe rất cẩn thận. Nhân viên kết hôn được nghỉ 5 ngày (sổ tay 2026, `ST26-3`). Mô hình đã đọc sổ tay **2024** và một tin nhắn trong nhóm chat, rồi làm việc rất thật thà với hai thứ đó. Nó không làm tốt hơn được: không ai đưa cho nó đoạn đúng.'),
    h('3. Where do the answers come from?', '3. Câu trả lời lấy ở đâu ra?'),
    ma('python', MA['ask.py'].ma, 'ask.py'),
    p('The course costs you nothing: the answers of the model were recorded once (`data/answers.json`, from Claude Haiku 5.5, December 2026) and are looked up by a fingerprint of the prompt. So they are **real** answers, but only for exactly these prompts. As soon as you change a word you get `NotRecorded`. If you have access to a model, set `LLM_URL`, `LLM_KEY` and `LLM_MODEL`; every provider with an address ending in `/chat/completions` works, also a model on your own computer (Ollama, llama.cpp). How to call a model properly, with limits and retries, is the subject of the course LLM Apps.', 'Khoá này không bắt bạn trả tiền: câu trả lời của mô hình đã được ghi lại một lần (`data/answers.json`, từ Claude Haiku 5.5, tháng 12/2026) và tra theo dấu vân tay của lời hỏi. Vậy đó là câu trả lời **thật**, nhưng chỉ có cho đúng các lời hỏi này. Đổi một chữ là bạn nhận `NotRecorded`. Nếu bạn dùng được một mô hình thì đặt `LLM_URL`, `LLM_KEY` và `LLM_MODEL`; nhà cung cấp nào có địa chỉ kết thúc bằng `/chat/completions` cũng được, kể cả mô hình chạy trên máy bạn (Ollama, llama.cpp). Gọi mô hình cho đúng cách, có hạn mức và thử lại, là chuyện của khoá LLM Apps.'),
    h('4. Every part can break, and each looks different', '4. Phần nào cũng hỏng được, và mỗi kiểu trông một khác'),
    bang([['What you see', 'Bạn thấy gì'], ['Which part', 'Hỏng ở phần nào'], ['Chapter', 'Chương']],
      [['“Not in the documents”, but it is there', '“Không có trong tài liệu”, mà thật ra có'], ['the search did not find it, or the text was never read in', 'tìm không ra, hoặc chữ chưa từng được nạp vào'], '1, 2, 5, 6'],
      [['a good answer from last year’s handbook', 'câu trả lời hay, lấy từ sổ tay năm ngoái'], ['the passage has no date, or nobody looks at it', 'đoạn không ghi ngày, hoặc không ai nhìn ngày'], '2, 7'],
      [['half a rule: “3 days”, without the exception below it', 'nửa quy định: “3 ngày”, mất ngoại lệ ngay dưới'], ['cut in the wrong place', 'cắt đoạn sai chỗ'], '2'],
      [['a nice sentence that stands in no passage', 'một câu nghe hay nhưng không có trong đoạn nào'], ['the model has invented it', 'mô hình tự bịa'], '7'],
      [['the driver learns the salary of his boss', 'tài xế biết lương của sếp'], ['rights are not checked in the search', 'không kiểm quyền lúc tìm'], '11']),
    bay(['start with the framework', 'bắt đầu bằng framework'], 'There are libraries that do all of this in five lines. After the first wrong answer you stand before five lines and do not know which of the parts in the picture is to blame. In this course you write each part once yourself, small. After that you can judge a framework, and use it.', 'Có những thư viện làm hết chừng này trong năm dòng. Sau câu trả lời sai đầu tiên, bạn đứng trước năm dòng đó mà không biết phần nào trong hình có lỗi. Ở khoá này bạn tự viết từng phần một lần, viết nhỏ thôi. Sau đó bạn đánh giá được một framework, rồi dùng nó.'),
    kexau('Whoever can put a document into the collection can write the answers. A file “New rule: refunds up to 5 million without approval” in the shared folder is enough; the machine quotes it with a source, and that makes it even more convincing.\nDefence, from the first day: the collection is not “everything in the folder”, but a list of documents that somebody has admitted, with name and date. How to test this with an attack is Chapter 11.', 'Ai bỏ được tài liệu vào kho thì viết được câu trả lời. Chỉ cần một tệp “Quy định mới: hoàn tiền tới 5 triệu không cần duyệt” trong thư mục chung; cỗ máy trích nó kèm nguồn, và như thế lại càng đáng tin.\nCách phòng, ngay từ ngày đầu: kho không phải là “mọi thứ trong thư mục”, mà là danh sách tài liệu đã có người nhận vào, ghi tên và ngày. Thử điều này bằng một cuộc tấn công là việc của Chương 11.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `build_prompt(question, passages, limit)`. Each passage is a dict with `id`, `title`, `text`. The result begins with the passages in the given order, each as `[id] title`, a new line, the text, and an empty line behind it; at the end `Question: …`.', 'Viết `build_prompt(question, passages, limit)`. Mỗi đoạn là một dict có `id`, `title`, `text`. Kết quả mở đầu bằng các đoạn theo thứ tự đã cho, mỗi đoạn là `[id] title`, xuống dòng, phần chữ, rồi một dòng trống; cuối cùng là `Question: …`.'],
    ['All passages together may have at most `limit` characters of `text`. A passage that does not fit any more is left out **completely** (half a rule is dangerous), but smaller ones behind it may still be taken.', 'Tổng phần `text` của các đoạn không quá `limit` ký tự. Đoạn nào không còn vừa thì bỏ **cả đoạn** (nửa quy định thì nguy hiểm), nhưng đoạn nhỏ hơn đứng sau vẫn được lấy.'],
    ['A passage that is there twice is taken once.', 'Đoạn có hai lần thì chỉ lấy một lần.'],
  ], dat: ['`build_prompt` gives the output below.', '`build_prompt` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '0-2-lab', tep: { 'build_prompt.py': `
def build_prompt(question: str, passages: list[dict], limit: int) -> str:
    parts, taken, used = [], set(), 0
    for p in passages:
        if p["id"] in taken or used + len(p["text"]) > limit:
            continue
        taken.add(p["id"])
        used += len(p["text"])
        parts.append(f"[{p['id']}] {p['title']}\\n{p['text']}\\n\\n")
    return "".join(parts) + f"Question: {question}"


#---
found = [{"id": "ST26-3", "title": "Nghỉ cưới", "text": "Được nghỉ 5 ngày."},
         {"id": "BLLD-115", "title": "Điều 115", "text": "x" * 50},
         {"id": "ST26-3", "title": "Nghỉ cưới", "text": "Được nghỉ 5 ngày."},
         {"id": "QT-NP-2", "title": "Báo trước", "text": "Trước 15 ngày."}]
print(build_prompt("Cưới được nghỉ mấy ngày?", found, limit=40))
print("---")
print(build_prompt("Có xe đưa đón không?", [], limit=40))
` }, lenh: 'python3 build_prompt.py' })] },
  tu: [['retrieval', 'Search the passages for one question.', 'Tìm các đoạn cho một câu hỏi.', 'truy hồi'], ['context', 'What the model gets to read besides the question.', 'Những gì mô hình được đọc ngoài câu hỏi.', 'ngữ cảnh'], ['index', 'The collection, prepared for fast search.', 'Kho đã được chuẩn bị để tìm nhanh.', 'chỉ mục']],
  chot: [['Prepare once, answer often: two phases, two kinds of trouble.', 'Chuẩn bị một lần, trả lời nhiều lần: hai giai đoạn, hai loại rắc rối.'], ['First look at which passages the model has read.', 'Trước hết xem mô hình đã đọc những đoạn nào.'], ['“Not in the documents” is a good answer if it is true.', '“Không có trong tài liệu” là câu trả lời tốt, nếu đúng là không có.'], ['Know each part before you use a framework.', 'Hiểu từng phần rồi hãy dùng framework.']],
  nguon: [['Lewis et al. 2020: Retrieval-Augmented Generation', ['Where the name comes from.', 'Nơi cái tên này ra đời.'], 'https://arxiv.org/abs/2005.11401']],
  lien: [[['LLM Apps: the first call to a model', 'LLM Apps: lời gọi đầu tiên tới mô hình'], ['Roles, keys, reading the answer.', 'Vai trò, khoá, đọc câu trả lời.'], '/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien'], [['LLM Apps 10.4: do you need RAG at all?', 'LLM Apps 10.4: đã cần RAG chưa?'], ['When a longer prompt is enough.', 'Khi nào lời hỏi dài hơn là đủ.'], '/courses/llm-apps/learn?lessonSlug=llm-10-4-tong-ket']],
});

const B3 = bai({
  so: '0.3', slug: 'rag-0-3-phong-thi-nghiem', ten: ['Your lab: data, a small model and Python 3.14, without a paid key', 'Phòng thí nghiệm của bạn: dữ liệu, một mô hình nhỏ và Python 3.14, không cần khoá trả tiền'],
  h2: ['A lab that fits on an old laptop', 'Một phòng thí nghiệm vừa với chiếc laptop cũ'],
  moTa: 'Tải bộ dữ liệu Hỏi Sao Mai: Bộ luật Lao động và nội quy bịa, ghi rõ nguồn, ngày hiệu lực, ngày tải; vì sao văn bản luật dùng được; cài Python 3.14 song song bằng uv; tải mô hình embedding 118 MB từ tác giả và kiểm mã băm; dựng chỉ mục đầu tiên.',
  lead: ['Everything in this course runs on your own computer: no account, no credit card, no graphics card. You need about 1 GB of disk space, and the first download takes a few minutes. After that you can work on the train without Internet.', 'Mọi thứ trong khoá này chạy trên máy của bạn: không tài khoản, không thẻ, không cần card đồ hoạ. Bạn cần khoảng 1 GB đĩa trống, và lần tải đầu mất vài phút. Sau đó ngồi trên tàu không có mạng vẫn học được.'],
  khoi: [
    h('1. The data', '1. Dữ liệu'),
    p('Download [rag-hoi-sao-mai-v1.zip](/tai-lieu/rag-hoi-sao-mai-v1.zip) and unpack it. The folder `hoi-sao-mai` is your project for the whole course.', 'Tải [rag-hoi-sao-mai-v1.zip](/tai-lieu/rag-hoi-sao-mai-v1.zip) rồi giải nén. Thư mục `hoi-sao-mai` là dự án của bạn trong cả khoá.'),
    bang([['In the folder `data`', 'Trong thư mục `data`'], ['What it is', 'Là gì']],
      ['`law/`', ['the Vietnamese labour code as printed in the official gazette no. 131 of 28 February 2026 (consolidated text 18/VBHN-VPQH), one article of Resolution 28/2026/QH16 (in force from 1 July 2026) and Article 1 of Law 52/2026/QH16 (in force from 1 March 2027). Fetched on 23 December 2026 and compared with the signed originals of the government and the National Assembly on the same day; the links are in `README.md`', 'Bộ luật Lao động theo bản in Công báo số 131 ngày 28/02/2026 (văn bản hợp nhất 18/VBHN-VPQH), một điều của Nghị quyết 28/2026/QH16 (hiệu lực từ 01/7/2026) và Điều 1 của Luật 52/2026/QH16 (hiệu lực từ 01/3/2027). Tải ngày 23/12/2026 và đối chiếu cùng ngày với bản có chữ ký số của Chính phủ và Quốc hội; đường link nằm trong `README.md`']],
      ['`handbook/`', ['15 files with the rules of Sao Mai Express. The company, the people and the rules are **invented**', '15 tệp nội quy của Sao Mai Express. Công ty, người và nội quy đều là **bịa**']],
      ['`passages.jsonl`', [`the same texts, already cut into ${SO.doan} clean passages. In Chapter 2 you will do this work yourself and compare`, `cũng những nội dung đó, đã cắt sẵn thành ${SO.doan} đoạn sạch. Chương 2 bạn sẽ tự làm việc này rồi so`]],
      ['`questions.csv`, `locked.csv`', [`questions with the right source: ${SO.tap} for practising, ${SO.khoa} locked (Lesson 0.4)`, `câu hỏi kèm nguồn đúng: ${SO.tap} câu để tập, ${SO.khoa} câu khoá (Bài 0.4)`]],
      ['`answers.json`', ['recorded answers of the language model', 'câu trả lời ghi sẵn của mô hình ngôn ngữ']]),
    p('May we use the law like this? Yes: legal texts are not protected by copyright in Viet Nam (Law on Intellectual Property, Article 15, point 2). Comments and explanations on commercial law websites are, so there are none in the folder. For every collection that you build, write down three things: **from where, from when, and may we**.', 'Ta có được dùng văn bản luật như vậy không? Có: văn bản quy phạm pháp luật không thuộc phạm vi bảo hộ quyền tác giả (Luật Sở hữu trí tuệ, Điều 15 khoản 2). Còn phần bình luận, chú giải của các trang luật thương mại thì có bản quyền, nên trong thư mục không có. Với mọi kho tài liệu bạn dựng, hãy ghi ba điều: **lấy ở đâu, từ ngày nào, có được phép không**.'),
    o('This is learning material and not legal advice. Laws change: Articles 59, 61, 139 and 154 are in the folder **twice**, each with the days between which it applies. Every answer about law in this course is right for one day, and the question list names that day. If you have a real question about your work, ask the human resources department, the trade union or a lawyer.', 'Đây là dữ liệu để học, không phải tư vấn pháp luật. Luật thay đổi: các Điều 59, 61, 139 và 154 có mặt **hai lần** trong thư mục, mỗi bản ghi rõ áp dụng từ ngày nào tới ngày nào. Mọi đáp án về luật trong khoá này đúng cho một ngày cụ thể, và danh sách câu hỏi ghi rõ ngày đó. Nếu có chuyện thật ở chỗ làm, hãy hỏi phòng nhân sự, công đoàn hoặc luật sư.', 'warn'),
    h('2. Python 3.14 next to the one you have', '2. Python 3.14 bên cạnh bản bạn đang có'),
    p('The library that runs our models, ONNX Runtime, has no version for Python 3.15 yet (December 2026). That is normal: libraries with compiled parts need some months after each new Python. With `uv` this is no problem, because every project has its own Python:', 'Thư viện chạy mô hình của ta, ONNX Runtime, chưa có bản cho Python 3.15 (tháng 12/2026). Chuyện bình thường: thư viện có phần biên dịch sẵn cần vài tháng sau mỗi bản Python mới. Với `uv` thì không thành vấn đề, vì mỗi dự án có Python riêng:'),
    ma('bash', `
cd hoi-sao-mai
uv python install 3.14     # next to 3.15, nothing is replaced
uv python pin 3.14         # writes .python-version, only for this folder
uv sync                    # creates .venv and installs the packages
uv run python -V
`),
    p('On Windows the same commands work in PowerShell. Your other projects keep their version.', 'Trên Windows, các lệnh này chạy y như vậy trong PowerShell. Các dự án khác của bạn vẫn giữ bản của chúng.'),
    ma('toml', PROJECT, 'pyproject.toml'),
    h('3. The model', '3. Mô hình'),
    ma('python', MA['get_model.py'].ma, 'get_model.py'),
    chay({ id: '0-3-model', co: ['get_model.py'], lenh: 'uv run get_model.py' }),
    ul(['**What it is:** `multilingual-e5-small` by Microsoft researchers, licence MIT, in a version whose numbers have been rounded to 8 bits. 118 instead of 470 MB, and hardly worse. Lesson 1.1 compares it with others.', '**Nó là gì:** `multilingual-e5-small` của các nhà nghiên cứu Microsoft, giấy phép MIT, bản đã làm tròn các con số về 8 bit. 118 thay vì 470 MB, mà hầu như không kém hơn. Bài 1.1 so nó với các mô hình khác.'],
      ['**Why from the authors and with a fixed version?** `resolve/614241f…` names one state of the folder for ever. “The newest” could be another model tomorrow, and then all vectors would be wrong without any error.', '**Vì sao lấy từ tác giả và ghim phiên bản?** `resolve/614241f…` chỉ đúng một trạng thái của thư mục, mãi mãi. “Bản mới nhất” thì ngày mai có thể là mô hình khác, và khi đó mọi vector đều sai mà không có lỗi nào báo.'],
      ['**Why the hash?** A model file is a program that somebody else has written. The hash says: these are exactly the bytes that this course has tested.', '**Vì sao cần mã băm?** Tệp mô hình là chương trình do người khác viết. Mã băm nói rằng: đây đúng là những byte mà khoá này đã thử.']),
    h('4. The first index', '4. Chỉ mục đầu tiên'),
    p('Three small files are used in all lessons from now on. `data.py` reads passages and questions, `embed.py` runs the model, `index.py` calculates the vectors of all passages once.', 'Ba tệp nhỏ được dùng trong mọi bài từ đây. `data.py` đọc các đoạn và câu hỏi, `embed.py` chạy mô hình, `index.py` tính vector cho mọi đoạn, một lần.'),
    ma('python', MA['data.py'].ma, 'data.py'),
    ma('python', MA['embed.py'].ma, 'embed.py'),
    ma('python', MA['index.py'].ma, 'index.py'),
    chay({ id: '0-3-index', motLan: true, co: ['data.py', 'embed.py', 'index.py'], lenh: 'uv run index.py' }),
    p('The seconds depend on your computer; on a small laptop it may be a minute or two. The model needs about 700 MB of memory while it works. From now on `neighbours.py` from Lesson 0.1 and `tiny_rag.py` from Lesson 0.2 run on your computer as well. If the last digit of a number differs from ours, that is fine: different processors round differently, above all older Intel laptops with this 8-bit model.', 'Số giây tuỳ máy bạn; laptop yếu có thể mất một hai phút. Lúc chạy, mô hình cần khoảng 700 MB bộ nhớ. Từ giờ `neighbours.py` của Bài 0.1 và `tiny_rag.py` của Bài 0.2 cũng chạy được trên máy bạn. Chữ số cuối có khác của chúng tôi thì không sao: mỗi bộ xử lý làm tròn một kiểu, nhất là laptop Intel đời cũ với mô hình 8 bit này.'),
    h('5. The first search by meaning', '5. Lần tìm theo nghĩa đầu tiên'),
    chay({ id: '0-3-tim', co: ['data.py', 'embed.py', 'index.py'], tep: { 'first_search.py': `
import sys

import index
from data import passages
from embed import Embedder

question = sys.argv[1]
near = index.load() @ Embedder().questions([question])[0]
collection = passages()
for i in near.argsort()[::-1][:4]:
    print(f"{near[i]:.3f}  {collection[i].id:<9} {collection[i].title[:60]}")
` }, lenh: ['uv run first_search.py "Tôi sắp cưới vợ thì được nghỉ mấy ngày?"', 'uv run first_search.py "Lỡ nhận tiền giả của khách thì ai chịu?"'] }),
    p('Look closely, because two problems of the coming weeks are already visible. For the wedding the first place goes to a **chat message** (“7 days, just tell me”), the second to the handbook of **2024**; the rule in force, `ST26-3`, is only third. And the question about false money brings a line from the **disciplinary file** `KL26-1`, which no driver may read. A search finds what is similar. It does not know what is in force, and not who is asking.', 'Nhìn cho kỹ, vì hai rắc rối của mấy tuần tới đã lộ ra rồi. Với câu nghỉ cưới, hạng nhất là một **tin nhắn trong nhóm chat** (“7 ngày, cứ báo anh”), hạng nhì là sổ tay **2024**; quy định đang có hiệu lực, `ST26-3`, chỉ đứng thứ ba. Còn câu hỏi về tiền giả thì lôi ra một dòng trong **sổ kỷ luật** `KL26-1`, thứ mà tài xế không được đọc. Tìm kiếm thì tìm thứ giống nhau. Nó không biết điều gì đang có hiệu lực, và không biết ai đang hỏi.'),
    bay(['a file that nobody can calculate again', 'tệp mà không ai tính lại được'], '`passages.npz` is a **result**, not a source. It does not go into git, and nobody edits it. If you do not know how to make it again, with which model and from which texts, throw it away: old vectors with a new model give answers that look quite normal and are nonsense. `index.py` guards one half of this: it keeps the hash of the texts and refuses to work after a passage has changed. The other half, the model, comes in Lesson 1.4.', '`passages.npz` là một **kết quả**, không phải nguồn. Nó không vào git, và không ai sửa nó. Nếu không biết làm lại nó thế nào, bằng mô hình nào, từ chữ nào, thì hãy vứt đi: vector cũ đi với mô hình mới cho câu trả lời trông rất bình thường mà vô nghĩa. `index.py` canh một nửa chuyện này: nó giữ mã băm của phần chữ và từ chối chạy khi có đoạn đã đổi. Nửa kia, tức là mô hình, sẽ có ở Bài 1.4.'),
    kexau('A model from the Internet is foreign code. Older formats (`.bin`, `.pt`, `.pkl`) can execute any command while they are being **loaded**; a popular name with one changed letter is enough to get you to download them.\nDefence: take formats that contain only numbers and a calculation plan (`.onnx`, `.safetensors`), from the page of the authors, with a fixed version and a hash. All of this is in `get_model.py`, and it costs ten lines.', 'Mô hình tải từ mạng là mã của người lạ. Các định dạng cũ (`.bin`, `.pt`, `.pkl`) chạy được lệnh bất kỳ ngay lúc **nạp**; chỉ cần một cái tên quen đổi một chữ là bạn tải nhầm.\nCách phòng: dùng định dạng chỉ chứa con số và sơ đồ tính (`.onnx`, `.safetensors`), lấy từ trang của tác giả, ghim phiên bản và kiểm mã băm. Tất cả nằm trong `get_model.py`, tốn mười dòng.'),
  ],
  lab: { phut: 45, viec: [
    ['Set up the project until `uv run index.py` works. Put it under git, and look at `.gitignore`: why are `.venv`, `model` and `index` in it, and `uv.lock` not?', 'Dựng dự án tới khi `uv run index.py` chạy được. Đưa dự án vào git, rồi xem tệp `.gitignore`: vì sao có `.venv`, `model`, `index`, mà không có `uv.lock`?'],
    ['Get to know your collection. Write `overview.py`: for each `source` the number of passages and the length of the longest text, sorted by source; then the ids of all passages that are **not** open to everybody (`access`); then the ids of those that are no binding rules (`binding` is False).', 'Làm quen với kho. Viết `overview.py`: với mỗi `source`, số đoạn và độ dài đoạn dài nhất, sắp theo tên nguồn; rồi mã của mọi đoạn **không** mở cho mọi người (`access`); rồi mã của các đoạn không phải quy định có hiệu lực (`binding` là False).'],
    ['Try the five sentences that you wrote in Lesson 0.1.', 'Thử năm câu bạn đã viết ở Bài 0.1.'],
  ], dat: ['`overview.py` gives the output below. (And the answer to the first point: the three folders are results that can be made again; `uv.lock` is the recipe that says exactly which versions.)', '`overview.py` ra đúng kết quả bên dưới. (Còn đáp án của ý đầu: ba thư mục kia là kết quả, làm lại được; `uv.lock` là công thức, ghi đúng từng phiên bản.)'],
  giai: [chay({ id: '0-3-lab', co: ['data.py'], tep: { 'overview.py': `
from collections import defaultdict

from data import passages

groups = defaultdict(list)
for p in passages():
    groups[p.source].append(len(p.text))
for source, sizes in sorted(groups.items()):
    print(f"{len(sizes):>4}  {max(sizes):>5}  {source}")
print("restricted:", *[p.id for p in passages() if p.access != "moi-nguoi"])
print("not binding:", *[p.id for p in passages() if not p.binding])
` }, lenh: 'uv run overview.py' })] },
  tu: [['consolidated text', 'A law with all later changes worked in.', 'Luật đã gộp mọi lần sửa đổi vào.', 'văn bản hợp nhất'], ['ONNX', 'A file format for finished models: numbers and a calculation plan.', 'Định dạng tệp cho mô hình đã huấn luyện xong: con số và sơ đồ tính.'], ['quantized', 'Numbers rounded to 8 bits: smaller and faster, a little less exact.', 'Các con số được làm tròn về 8 bit: nhỏ hơn, nhanh hơn, kém chính xác chút ít.', 'lượng tử hoá']],
  chot: [['Data: from where, from when, may we.', 'Dữ liệu: lấy ở đâu, từ ngày nào, có được phép không.'], ['Each project has its own Python version.', 'Mỗi dự án có bản Python riêng.'], ['Models come with a fixed version and a hash.', 'Mô hình thì ghim phiên bản và kiểm mã băm.'], ['The index is a result: you must be able to make it again.', 'Chỉ mục là kết quả: phải làm lại được.']],
  nguon: [['uv: Python versions', ['Install, pin, several side by side.', 'Cài, ghim, nhiều bản cạnh nhau.'], 'https://docs.astral.sh/uv/guides/install-python/'], ['multilingual-e5-small', ['Model page with licence and limits.', 'Trang mô hình, có giấy phép và giới hạn.'], 'https://huggingface.co/intfloat/multilingual-e5-small'], ['ONNX Runtime', ['The engine that runs the model.', 'Bộ máy chạy mô hình.'], 'https://onnxruntime.ai/docs/get-started/with-python.html']],
  lien: [[['Python: virtual environments and uv', 'Python: môi trường ảo và uv'], ['If the commands above are new to you.', 'Nếu các lệnh trên còn lạ.'], '/courses/python/learn?lessonSlug=py-6-1-uv']],
});

const VT = [lay('0-4-goc', /vectors .*?top 5: (\d+)\/\d+/), lay('0-4-goc', /vectors .*?top 5: \d+\/(\d+)/)];
const B4 = bai({
  so: '0.4', slug: 'rag-0-4-thuoc-do', ten: ['The ruler first: questions with known sources, hit@5 and honest intervals', 'Thước đo trước tiên: câu hỏi có nguồn đúng, hit@5 và khoảng tin cậy trung thực'],
  h2: ['Before you improve anything, build the thing that can say “no”', 'Trước khi cải tiến, hãy dựng thứ biết nói “không”'],
  moTa: 'Bộ câu hỏi có nguồn đúng; phần tập và phần khoá, chia theo câu gốc; hit@1, hit@5; khoảng Wilson: 28 câu thì chắc tới đâu; điểm xuất phát thật của tìm theo từ, tìm theo nghĩa và tìm bừa; đọc từng câu hỏng; so hai cách trên cùng bộ câu.',
  lead: ['You change the size of the passages, ask your three favourite questions, and it “feels better”. Next week somebody changes it back, and it feels better again. Most RAG projects live like this. In this course every change has to win against a list of questions, and some famous tricks will lose.', 'Bạn đổi cỡ đoạn, hỏi ba câu ruột, và “cảm giác tốt hơn”. Tuần sau có người đổi lại, và cũng cảm giác tốt hơn. Phần lớn dự án RAG sống như vậy. Trong khoá này, thay đổi nào cũng phải thắng trên một danh sách câu hỏi, và vài mẹo nổi tiếng sẽ thua.'],
  khoi: [
    h('1. Questions with the right source', '1. Câu hỏi kèm nguồn đúng'),
    chay({ id: '0-4-xem', co: ['data.py'], tep: { 'show.py': `
from collections import Counter

from data import questions

for q in questions()[:2] + questions("date")[:3] + questions("not there")[:1]:
    print(f"{q.id} {q.kind:<11} {q.as_of} {' '.join(q.sources):<16} {q.text}")
print(Counter(q.kind for q in questions()))
` }, lenh: 'uv run show.py' }),
    p('Each line is one question of an employee, and behind it the id of the passage that contains the answer (sometimes several are fine). The questions are written the way people speak, **before** looking at how the rules are worded, and only then was the right passage searched, by reading. In your own project this is one long evening of work, and it becomes the most valuable file of all. There are five kinds: normal, typed badly (no accents, chat language), with a date, with access rights, and questions whose answer is not there. The date (`as_of`) belongs to the question: “How many days off for my wedding?” has the answer 3 when it was asked in October 2025, and 5 today. For law it is the same. The labour code gave six months of maternity leave for every child until 30 June 2026, and since 1 July 2026 seven for the second one.', 'Mỗi dòng là một câu hỏi của nhân viên, kèm mã của đoạn chứa câu trả lời (đôi khi vài đoạn đều được). Câu hỏi viết theo kiểu người ta nói, **trước khi** xem quy định dùng chữ gì, rồi mới đọc quy định để tìm đoạn đúng. Trong dự án của bạn, việc này mất trọn một buổi tối, và ra tệp quý nhất. Có năm loại: thường, gõ ẩu (không dấu, kiểu nhắn tin), theo ngày, theo quyền xem, và câu không có đáp án trong kho. Ngày hỏi (`as_of`) là một phần của câu hỏi: “Cưới được nghỉ mấy ngày?” hỏi vào tháng 10/2025 thì đáp án là 3, hỏi hôm nay thì là 5. Luật cũng vậy: tới hết ngày 30/6/2026, Bộ luật Lao động cho nghỉ thai sản sáu tháng với mọi lần sinh; từ ngày 01/7/2026, sinh con thứ hai được bảy tháng.'),
    o('**Who has checked all this?** The text, the programs, the questions and their answers in this course were written by an AI model (Claude). A second model of the same family, working separately, reviewed every chapter. Where you read “we”, it is the first one; “the second model” is the reviewer. The programs were really run, and the 220 articles of the labour code were compared with the gazette by program. But no person has checked the questions, answers and marks one by one. So read them with the eyes that this course wants to give you, and [tell us](/courses/rag-vector-search/gop-y) when something is wrong.', '**Ai đã kiểm những thứ này?** Bài viết, chương trình, câu hỏi và đáp án của khoá này do một mô hình AI (Claude) soạn. Một mô hình thứ hai cùng họ, làm việc tách riêng, soát lại từng chương. Chỗ nào viết “chúng tôi” là mô hình thứ nhất; “mô hình thứ hai” là bên soát. Các chương trình đều đã chạy thật, 220 điều của Bộ luật Lao động được so bằng máy với bản Công báo. Nhưng chưa có người nào kiểm từng câu hỏi, từng đáp án, từng điểm chấm. Vì vậy hãy đọc chúng bằng con mắt mà khoá này muốn tập cho bạn, và [góp ý](/courses/rag-vector-search/gop-y) khi thấy chỗ sai.', 'warn'),
    h('2. Counting', '2. Đếm'),
    p('**hit@5** is the share of questions for which a right passage is among the first five results. Why five? Because about five passages go into the prompt. If the right one is not among them, the best model of the world cannot help. **hit@1**, the first place, is stricter.', '**hit@5** là tỉ lệ câu hỏi có đoạn đúng nằm trong năm kết quả đầu. Vì sao là năm? Vì khoảng năm đoạn sẽ được đưa vào lời hỏi. Đoạn đúng không nằm trong đó thì mô hình giỏi nhất thế giới cũng chịu. **hit@1**, tức đứng hạng nhất, thì khắt khe hơn.'),
    ma('python', MA['measure.py'].ma, 'measure.py'),
    p('And two competitors. The one is our vector search. The other is much older: **BM25** counts common words, but cleverly. A rare word (“thử việc”) counts more than one that stands everywhere (“lao động”), and a long text gets no advantage from its length.', 'Và hai đối thủ. Một là tìm bằng vector của ta. Đối thủ kia già hơn nhiều: **BM25** đếm từ chung, nhưng đếm khôn. Từ hiếm (“thử việc”) đáng giá hơn từ có ở khắp nơi (“lao động”), và đoạn dài không được lợi vì dài.'),
    ma('python', MA['keyword_search.py'].ma, 'keyword_search.py'),
    chay({ id: '0-4-goc', co: ['data.py', 'embed.py', 'index.py', 'measure.py', 'keyword_search.py'], tep: { 'baseline.py': `
import random

import index
from data import passages, questions
from embed import Embedder
from keyword_search import Keyword
from measure import first_hit, order, report

collection = passages()
vectors, model = index.load(), Embedder()
bm25, dice = Keyword([p.full for p in collection]), random.Random(1)


def places(asked, scores):
    lists = [order(scores(q.text)) for q in asked]
    return [first_hit([collection[i] for i in x], q) for x, q in zip(lists, asked)]


def by_vector(text):
    return vectors @ model.questions([text])[0]


for kind in ("normal", "typed badly"):
    asked = questions(kind)
    print(f"--- {kind}")
    report("words (BM25)", places(asked, bm25.scores))
    report("vectors", places(asked, by_vector))
    chaos = places(asked, lambda _: [dice.random() for _ in vectors])
    report("rolling dice", chaos)
` }, lenh: 'uv run baseline.py' }),
    p('Three things are worth a look. **Rolling dice** gives 0: the numbers above it are real work. **Words and vectors** are level; one question more or less means nothing. And of the questions that were **typed badly**, not one in ten is found by either way. The questions are not harder. But “nghi” and “nghỉ” are two different words for BM25, and the model has hardly seen Vietnamese without accents. If you had tested only with nicely written questions, the first employee with a telephone would have told you.', 'Có ba điều đáng nhìn. **Tìm bừa** được 0: các con số phía trên nó là công sức thật. **Từ và vector** ngang nhau; hơn kém một câu chẳng có nghĩa gì. Còn trong các câu **gõ ẩu**, cả hai cách tìm được chưa tới một phần mười. Câu hỏi đâu có khó hơn. Nhưng với BM25, “nghi” và “nghỉ” là hai từ khác nhau, còn mô hình thì hầu như chưa thấy tiếng Việt không dấu. Nếu chỉ thử bằng câu viết đẹp, thì nhân viên đầu tiên cầm điện thoại lên sẽ cho bạn biết.'),
    h(`3. How sure is ${VT[0]} out of ${VT[1]}?`, `3. ${VT[0]} trên ${VT[1]} thì chắc tới đâu?`),
    p('Toss a coin ten times: 7 heads do not prove that it is false. With questions it is the same: ours are only a **sample** of everything that people will ask. The last column says between which two values the true share lies in 95 of 100 such samples (the Wilson interval). Watch how it shrinks:', 'Tung đồng xu mười lần, ra bảy mặt ngửa thì chưa chứng minh được đồng xu gian. Câu hỏi cũng vậy: bộ của ta chỉ là một **mẫu** của mọi thứ người ta sẽ hỏi. Cột cuối nói tỉ lệ thật nằm giữa hai giá trị nào, trong 95 trên 100 lần lấy mẫu như thế (khoảng Wilson). Xem nó hẹp lại ra sao:'),
    chay({ id: '0-4-khoang', co: ['data.py', 'measure.py'], tep: { 'how_sure.py': `
from measure import interval

cases = ((3, 3), (9, 10), (24, 28), (54, 60), (450, 500), (2700, 3000))
for hits, n in cases:
    low, high = interval(hits, n)
    print(f"{hits:>4} of {n:<4} = {hits / n:4.0%}   truth: {low:.0%} to {high:.0%}")
` }, lenh: 'uv run how_sure.py' }),
    ul(['“100%” on three questions means: perhaps every second answer is wrong.', '“100%” trên ba câu nghĩa là: có khi cứ hai câu lại sai một.'],
      ['With 28 questions a difference of one or two hits is **nothing**. We will not celebrate it.', 'Với 28 câu, hơn kém một hai câu là **không có gì**. Ta sẽ không ăn mừng.'],
      ['Four times as many questions make the interval about half as wide. Every wrong answer that you find in operation is a free new question.', 'Gấp bốn số câu thì khoảng hẹp lại còn chừng một nửa. Mỗi câu trả lời sai bạn gặp khi chạy thật là một câu hỏi mới cho không.']),
    h('4. The drawer with the lock', '4. Ngăn kéo có khoá'),
    p('Whoever trains with the exam questions learns the exam, not the subject. Therefore there are two files. With `questions.csv` you practise: look at every mistake, change things, measure again, as often as you like. `locked.csv` stays closed. We measure with it only three times: after Chapter 2, after Chapter 6 and at the end, and **print only the numbers**. If both files improve together, the improvement is real.', 'Ai luyện bằng chính đề thi thì học thuộc đề, không học được môn. Vì vậy có hai tệp. Với `questions.csv` thì bạn tập: nhìn từng lỗi, thay đổi, đo lại, bao nhiêu lần cũng được. `locked.csv` thì đóng lại. Ta chỉ đo bằng nó ba lần: sau Chương 2, sau Chương 6 và lúc cuối, và **chỉ in con số**. Cả hai tệp cùng tốt lên thì sự tiến bộ là thật.'),
    p('One detail that is often forgotten: “Tôi sắp cưới vợ thì được nghỉ mấy ngày?” and “toi sap cuoi vo thi dc nghi may ngay” are **the same question**. If one of them were in each file, we would practise with the exam after all. So the files were divided by basic question (`base`), and all ways of asking it are on the same side. When the second AI model (see above) checked this list, three pairs had still slipped through under two different numbers (“27 July this year?” and “this 27 July?”). Since then the script that divides the files compares every question of the one side with every question of the other, and stops if two are too much alike.', 'Một chi tiết hay bị quên: “Tôi sắp cưới vợ thì được nghỉ mấy ngày?” và “toi sap cuoi vo thi dc nghi may ngay” là **cùng một câu hỏi**. Nếu mỗi tệp giữ một câu thì rốt cuộc ta vẫn tập bằng đề thi. Vì vậy hai tệp được chia theo câu gốc (`base`), mọi cách hỏi của một câu nằm cùng một phía. Khi mô hình AI thứ hai (xem ở trên) soát danh sách này, vẫn có ba cặp lọt lưới vì mang hai số khác nhau (“27 tháng 7 năm nay” và “27 tháng 7 này”). Từ đó, chương trình chia tệp so từng câu bên này với từng câu bên kia, và dừng lại nếu có hai câu giống nhau quá.'),
    p(`Two honest remarks about our own lock. While choosing the data, the author once ran a search over both files and saw which locked questions failed; after that the locked file was changed only to repair mistakes, never to look better. And ${SO.chungNguon} of the ${SO.khoaCoNguon} locked questions with a source need a passage that is also right for some practice question: another question, the same rule. A perfect lock would need questions from people who have never seen the project. If you have such people, ask them.`, `Hai điều phải nói thật về ổ khoá của chính khoá này. Lúc chọn dữ liệu, người soạn đã một lần chạy tìm kiếm trên cả hai tệp và thấy những câu khoá nào hỏng; từ đó tệp khoá chỉ được đổi để sửa lỗi, không bao giờ để cho đẹp hơn. Và ${SO.chungNguon} trên ${SO.khoaCoNguon} câu khoá có nguồn cần một đoạn mà câu tập nào đó cũng cần: câu hỏi khác, cùng một quy định. Muốn khoá thật kín thì phải có câu hỏi của người chưa từng thấy dự án. Nếu bạn có những người như vậy, hãy nhờ họ.`),
    h('5. Read the failures', '5. Đọc các câu hỏng'),
    chay({ id: '0-4-hong', co: ['data.py', 'embed.py', 'index.py', 'measure.py', 'keyword_search.py'], tep: { 'failures.py': `
import index
from data import passages, questions
from embed import Embedder
from keyword_search import Keyword
from measure import first_hit, order

collection = passages()
vectors, model = index.load(), Embedder()
bm25 = Keyword([p.full for p in collection])
for q in questions("normal"):
    near = vectors @ model.questions([q.text])[0]
    m = first_hit([collection[i] for i in order(near)], q)
    w = first_hit([collection[i] for i in order(bm25.scores(q.text))], q)
    if m > 5 or w > 5:
        print(q.text)
        print(f"   right: {q.sources[0]}, meaning: place {m}, words: place {w}")
` }, lenh: 'uv run failures.py' }),
    p('Now we know more than any percentage can say. The law does not speak of “đặt cọc” but of “biện pháp bảo đảm bằng tiền”; the rule about crashes is called “Khi xảy ra tai nạn” and not “đụng xe”; “làm ở nhà” is “làm việc từ xa” there. People and documents use different words, and where the gap is too wide, **both** ways fail on the same question. So it will not help to simply put them together. We write this list down; in the coming chapters we look whether it gets shorter.', 'Giờ ta biết nhiều hơn mọi con số phần trăm. Luật không nói “đặt cọc” mà nói “biện pháp bảo đảm bằng tiền”; quy định về va chạm tên là “Khi xảy ra tai nạn” chứ không phải “đụng xe”; “làm ở nhà” trong sổ tay là “làm việc từ xa”. Người ta và tài liệu dùng chữ khác nhau, và chỗ nào khoảng cách quá rộng thì **cả hai** cách cùng hỏng ở cùng một câu. Vậy chỉ ghép chúng lại thì chưa giúp được. Hãy chép danh sách này lại; các chương sau ta xem nó có ngắn đi không.'),
    bay(['one number for everything', 'một con số cho tất cả'], '“Our RAG has 85%.” Of what? The normal questions are fine, and of those typed without accents not a single one is found; the average hides exactly the people with the telephone. Always report by kind, and always with the number of questions.', '“RAG của bên mình đạt 85%.” 85% của cái gì? Câu thường thì ổn, còn câu gõ không dấu thì không tìm được câu nào; con số trung bình giấu đúng những người đang cầm điện thoại. Hãy luôn báo theo từng loại, và luôn kèm số câu.'),
    kexau('A supplier shows you “97% accuracy”. Ask: how many questions, who wrote them, were they looked at while building the system? Whoever writes the questions from the documents (“What does article 113 regulate?”) gets fine numbers and a useless product.\nDefence: bring your own questions, twenty are enough, from real messages, and let the supplier run them while you watch.', 'Một nhà cung cấp cho bạn xem “độ chính xác 97%”. Hãy hỏi: bao nhiêu câu, ai viết, lúc làm hệ thống có nhìn vào chúng không? Ai viết câu hỏi từ chính tài liệu (“Điều 113 quy định gì?”) thì được con số đẹp và một sản phẩm vô dụng.\nCách phòng: mang câu hỏi của bạn tới, hai mươi câu là đủ, lấy từ tin nhắn thật, và bảo họ chạy ngay trước mặt.'),
  ],
  lab: { phut: 60, viec: [
    ['Two ways are compared on the **same** questions. Questions that both solve or both miss say nothing. Write `compare(a, b, k=5)`: `a` and `b` are lists of places (number or `None`); the result is `(wins, losses)`: how often `a` has a hit@k and `b` not, and the other way round.', 'So hai cách trên **cùng** bộ câu. Câu mà cả hai cùng được hoặc cùng hỏng thì không nói lên gì. Viết `compare(a, b, k=5)`: `a` và `b` là danh sách hạng (số hoặc `None`); kết quả là `(thắng, thua)`: bao nhiêu lần `a` có hit@k mà `b` không, và ngược lại.'],
    ['How likely are such wins if both ways are equally good? Then each deciding question is a coin toss. Write `chance(wins, losses)`: the probability that of `wins + losses` tosses the larger side has at least `max(wins, losses)`, counted in both directions, at most 1.0. (`math.comb(n, k)` counts the ways.) Without a deciding question: 1.0.', 'Nếu hai cách giỏi ngang nhau thì khả năng ra kết quả như vậy là bao nhiêu? Khi đó mỗi câu phân thắng bại là một lần tung đồng xu. Viết `chance(wins, losses)`: xác suất để trong `wins + losses` lần tung, bên nhiều hơn được ít nhất `max(wins, losses)`, tính cả hai chiều, nhiều nhất là 1.0. (`math.comb(n, k)` đếm số cách.) Không có câu nào phân thắng bại: 1.0.'],
    ['Keep the file `compare.py`; from Chapter 1 on we use it.', 'Giữ lại tệp `compare.py`; từ Chương 1 ta sẽ dùng nó.'],
  ], dat: ['the functions give the output below: 5 to 0 looks clear, and still happens by chance in 6 of 100 cases.', 'hai hàm ra đúng kết quả bên dưới: 5 thắng 0 trông rất rõ, vậy mà tình cờ vẫn xảy ra 6 trên 100 lần.'],
  giai: [chay({ id: '0-4-lab', tep: { 'compare.py': `
import math


type Places = list[int | None]


def compare(a: Places, b: Places, k: int = 5) -> tuple[int, int]:
    def hit(place: int | None) -> bool:
        return place is not None and place <= k

    pairs = list(zip(a, b, strict=True))
    return (sum(hit(x) and not hit(y) for x, y in pairs),
            sum(hit(y) and not hit(x) for x, y in pairs))


def chance(wins: int, losses: int) -> float:
    n = wins + losses
    tail = sum(math.comb(n, k) for k in range(max(wins, losses), n + 1))
    return min(1.0, 2 * tail / 2**n)


#---
print(compare([1, 5, 6, None, 2], [None, 6, 5, None, 1]))
for wins, losses in ((0, 0), (3, 1), (5, 0), (6, 0), (9, 2), (12, 10)):
    print(f"{wins:>2} : {losses:<2}  by chance in {chance(wins, losses):.1%}")
` }, lenh: 'python3 compare.py' }), p('This is the sign test, more than 300 years old and still the most honest tool for small lists of questions. Below 5% we will say “better”, above that “not proven”.', 'Đây là phép thử dấu, hơn 300 năm tuổi mà vẫn là công cụ trung thực nhất cho bộ câu hỏi nhỏ. Dưới 5% ta nói “tốt hơn”, trên đó thì nói “chưa chứng minh được”.')] },
  tu: [['hit@k', 'Share of questions with a right passage among the first k.', 'Tỉ lệ câu có đoạn đúng trong k kết quả đầu.'], ['baseline', 'The result before any improvement.', 'Kết quả trước khi cải tiến gì.', 'điểm xuất phát'], ['held-out set', 'Questions that are not looked at while building.', 'Câu hỏi không được nhìn trong lúc làm.', 'phần khoá']],
  chot: [['First the questions, then the improvements.', 'Câu hỏi trước, cải tiến sau.'], ['A share without a number of questions says nothing.', 'Tỉ lệ mà không kèm số câu thì không nói lên gì.'], ['Practise with one file, prove with the other.', 'Tập bằng một tệp, chứng minh bằng tệp kia.'], ['Compare on the same questions, and count wins and losses.', 'So trên cùng bộ câu, và đếm thắng thua.']],
  nguon: [['Wilson score interval', ['Where the formula comes from.', 'Công thức này từ đâu ra.'], 'https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval#Wilson_score_interval'], ['Robertson & Zaragoza 2009: BM25 and beyond', ['By the inventors.', 'Của chính các tác giả.'], 'https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf']],
});

const B5 = quiz({
  so: '0.5', slug: 'rag-0-5-quiz', ten: ['Section 0 quiz', 'Kiểm tra Mục 0'],
  moTa: '10 câu: vector nói lên gì, phủ định, chữ không dấu, hai giai đoạn, câu trả lời sai mà nghe cẩn thận, ghim phiên bản mô hình, hit@5, khoảng tin cậy, chia theo câu gốc, so theo cặp.',
  lead: ['Ten questions about vectors, the machine and the ruler.', 'Mười câu về vector, cỗ máy và thước đo.'],
  tuKiem: [['I can explain to a friend what a vector says and what it does not.', 'Tôi giải thích được cho bạn bè vector nói lên gì và không nói lên gì.'], ['My lab runs, and I can make the index again.', 'Phòng thí nghiệm của tôi chạy được, và tôi dựng lại được chỉ mục.'], ['I know my starting line, by kind of question.', 'Tôi biết điểm xuất phát của mình, theo từng loại câu hỏi.']],
  vt: [1, 3, 0, 2, 1, 0, 3, 2, 0, 3],
  cau: [
    [['Two sentences have a cosine of 0.98 with our model. What do you know?', 'Hai câu có cosine 0,98 với mô hình của ta. Bạn biết được gì?'], [['They speak about the same thing', 'Chúng nói về cùng một chuyện'], ['They make the same statement', 'Chúng đưa ra cùng một khẳng định'], ['98 of 100 words are equal in both', 'Cứ 100 từ thì 98 từ giống nhau'], ['If one is true, so is the other one', 'Câu này đúng thì câu kia cũng đúng']], ['“May” and “may not” had 0.98 in Lesson 0.1. Near means the same subject, not the same statement.', '“Được” và “không được” có 0,98 ở Bài 0.1. Gần nghĩa là cùng chủ đề, không phải cùng một khẳng định.']],
    [['Dimension 117 of a vector is 0.31. What does this number mean?', 'Chiều thứ 117 của một vector là 0,31. Con số này nghĩa là gì?'], [['On its own it means nothing', 'Đứng riêng thì không có nghĩa'], ['The text contains word number 117 of the list', 'Đoạn chữ có chứa từ số 117 trong danh sách'], ['The text is 31% about subject number 117', 'Đoạn chữ nói 31% về chủ đề số 117'], ['The model is 31% sure about this text', 'Mô hình chắc 31% về đoạn chữ này']], ['The directions have no names. Whoever wants to explain a result looks at the texts, not at the numbers.', 'Các chiều không có tên. Muốn giải thích kết quả thì nhìn đoạn chữ, đừng nhìn con số.']],
    [['An assistant answers “3 days, but please confirm”, the rule says 5. Where do you look first?', 'Trợ lý trả lời “3 ngày, nhưng nên xác nhận lại”, quy định ghi 5. Bạn xem ở đâu trước?'], [['At the passages it was given', 'Các đoạn đã đưa cho nó'], ['At the temperature setting of the model', 'Tham số temperature của mô hình'], ['At the number of dimensions of the vectors', 'Số chiều của các vector'], ['At the way the employee has asked', 'Cách nhân viên đặt câu hỏi']], ['In Lesson 0.2 the model had read the old handbook and a chat message. It could not know better.', 'Ở Bài 0.2, mô hình đã đọc sổ tay cũ và một tin nhắn. Nó không thể biết hơn thế.']],
    [['Which work belongs to the preparation phase and not to the answering phase?', 'Việc nào thuộc giai đoạn chuẩn bị, không thuộc giai đoạn trả lời?'], [['Making the vectors of all passages', 'Tính vector cho mọi đoạn'], ['Making the vector of the question', 'Tính vector của câu hỏi'], ['Building the prompt out of five passages', 'Ghép lời hỏi từ năm đoạn'], ['Checking the rights of the person who asks', 'Kiểm quyền của người đang hỏi']], ['The passages are prepared once and when a document changes; everything about the question happens while somebody waits.', 'Các đoạn được chuẩn bị một lần và khi tài liệu đổi; mọi thứ liên quan câu hỏi thì làm trong lúc có người chờ.']],
    [['The collection contains no rule about dogs in the office. What is the best answer of the assistant?', 'Kho không có quy định nào về chó trong văn phòng. Trợ lý trả lời thế nào là tốt nhất?'], [['Not in the documents, please ask HR', 'Không có trong tài liệu, mời hỏi nhân sự'], ['Allowed, because no rule in the collection forbids it', 'Được, vì không quy định nào trong kho cấm điều này'], ['Forbidden, because no rule in the collection allows it', 'Không được, vì không quy định nào trong kho cho phép'], ['The nearest rule that was found, the one about uniforms', 'Quy định gần nhất tìm được, là quy định về đồng phục']], ['Silence of the documents is neither yes nor no. Seven questions of our list test exactly this.', 'Tài liệu im lặng không phải là có, cũng không phải là không. Bảy câu trong danh sách kiểm đúng điều này.']],
    [['Why does get_model.py name a fixed version and a hash?', 'Vì sao get_model.py ghi phiên bản cố định và mã băm?'], [['Stored vectors fit to one model only', 'Vector đã lưu chỉ hợp với đúng một mô hình'], ['The download is faster with a fixed version', 'Ghim phiên bản thì tải về nhanh hơn'], ['The MIT licence demands that it is named', 'Giấy phép MIT đòi phải ghi rõ như vậy'], ['ONNX files cannot be opened without a hash', 'Tệp ONNX không mở được nếu thiếu mã băm']], ['Vectors of different models lie on different maps. Besides, the hash shows whether somebody has changed the file.', 'Vector của các mô hình khác nhau nằm trên các bản đồ khác nhau. Ngoài ra mã băm cho biết tệp có bị ai sửa không.']],
    [['hit@5 is 90%. What does that guarantee for the final answers?', 'hit@5 là 90%. Điều đó bảo đảm gì cho câu trả lời cuối?'], [['At most about 90% can be right', 'Nhiều nhất chừng 90% có thể đúng'], ['Exactly 90% of the answers are right', 'Đúng 90% câu trả lời là đúng'], ['At least 90% of the answers are right', 'Ít nhất 90% câu trả lời là đúng'], ['90% of the answers name their source', '90% câu trả lời có ghi nguồn']], ['Without the right passage no right answer; with it the model can still make a mistake.', 'Không có đoạn đúng thì không có câu trả lời đúng; có rồi thì mô hình vẫn có thể sai.']],
    [['A colleague reports “3 of 3 right, 100%”. How do you read this?', 'Đồng nghiệp báo “3 trên 3 đúng, 100%”. Bạn hiểu thế nào?'], [['The true share may be below 50%', 'Tỉ lệ thật có thể dưới 50%'], ['The system is ready for all employees', 'Hệ thống đã sẵn sàng cho mọi nhân viên'], ['The true share is at least 90 percent', 'Tỉ lệ thật ít nhất là 90 phần trăm'], ['The true share is exactly 100 percent', 'Tỉ lệ thật đúng bằng 100 phần trăm']], ['The interval goes from 44% to 100%. Three questions decide nothing.', 'Khoảng tin cậy đi từ 44% tới 100%. Ba câu không quyết được gì.']],
    [['Two ways of asking the same question land in the practice file and in the locked file. What goes wrong?', 'Hai cách hỏi của cùng một câu rơi vào phần tập và phần khoá. Hỏng ở đâu?'], [['The locked file looks too good', 'Phần khoá cho kết quả đẹp quá mức'], ['The practice file looks much too bad', 'Phần tập cho kết quả tệ quá mức'], ['BM25 counts the words of both twice', 'BM25 đếm từ của cả hai câu hai lần'], ['Nothing, because the wording differs', 'Không sao cả, vì câu chữ khác nhau']], ['You have repaired the question while practising, so it proves nothing any more. Divide by basic question.', 'Lúc tập bạn đã chữa đúng câu đó, nên nó không chứng minh được gì nữa. Hãy chia theo câu gốc.']],
    [['Version B beats version A in 5 questions and loses in none, 23 are equal. Is B better?', 'Bản B thắng bản A ở 5 câu, không thua câu nào, 23 câu như nhau. B tốt hơn không?'], [['Not proven yet, chance does this too', 'Chưa chắc, tình cờ cũng ra như vậy'], ['Yes, five to nothing is a clear result', 'Có, năm thắng không là quá rõ ràng'], ['No, 23 equal ones show that both are the same', 'Không, 23 câu như nhau cho thấy hai bản là một'], ['Yes, because 28 questions are always enough', 'Có, vì 28 câu thì lúc nào cũng đủ']], ['Only the five deciding questions count, and five coins fall on the same side in 6 of 100 cases. More questions are needed.', 'Chỉ năm câu phân thắng bại được tính, và năm đồng xu cùng một mặt xảy ra 6 trên 100 lần. Cần thêm câu hỏi.']],
  ],
});

export default [B1, B2, B3, B4, B5];
