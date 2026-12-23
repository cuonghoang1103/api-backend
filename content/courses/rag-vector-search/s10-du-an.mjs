/** Chương 10: dự án cuối khoá. Tài liệu thật thứ hai là Luật Bảo hiểm xã hội (Công báo 987+988, 25/8/2024, cộng bốn luật sửa sau). Câu trả lời ghi thật từ Haiku 5.5. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const KHO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'tables.sql', 'words.sql', 'sync.py', 'room.py'];
const TRO = [...KHO, 'nearest.py', 'fulltext.py', 'hybrid.py', 'restore.py', 'find.py', 'candidates.py', 'ask.py', 'judge.py', 'retrieve.py', 'sources.py', 'answer.py', 'check.py', 'assistant.py'];

const EXAM = `
import sys

from assistant import Assistant
from db import connect
from evaluate import examine, report
from ingest import collection
from insurance import insurance_law
from whole import with_whole_articles

# ⟦with_whole_articles comes from the next section|||with_whole_articles sẽ có ở mục kế tiếp⟧
make = with_whole_articles if "whole" in sys.argv else Assistant
rules = [*collection(), *insurance_law()]
with connect() as db:
    print(report(examine(make(db), sys.argv[1], known=lambda: rules)))
`;

const B1 = bai({
  so: '10.1', slug: 'rag-10-1-chon-du-lieu', ten: ['Choosing and preparing a real document set', 'Chọn và chuẩn bị một tập tài liệu thật'],
  h2: ['The second law, and what a tested reader does to it', 'Luật thứ hai, và chương trình đọc đã thử kỹ làm gì với nó'],
  moTa: 'Mở đầu dự án cuối khoá: chọn tập tài liệu theo năm tiêu chí; lấy Luật Bảo hiểm xã hội từ Công báo để bù chỗ trợ lý còn thiếu; hai nguồn so bằng máy, 134 trên 141 điều giống hệt; mẫu bỏ đầu trang cũ để sót 75 điều, mẫu sửa vội thì nuốt mất số khoản ở 11 điều mà đếm vẫn đủ 141; luật sửa luật thành các phiên bản có ngày; ước lượng trước khi chạy; viết câu hỏi trước khi chỉnh.',
  lead: ['Everything so far was prepared for you. Now a real document set arrives as it does at work: a PDF, four later laws that have changed it, and a department that needs it on Monday. In this chapter we add it to our assistant, and at the end you build one of your own.', 'Tới giờ mọi thứ đều được dọn sẵn. Giờ một tập tài liệu thật tới tay bạn đúng kiểu ở chỗ làm: một tệp PDF, bốn luật ra sau đã sửa nó, và một phòng ban cần nó vào thứ Hai. Chương này ta đưa nó vào trợ lý, rồi cuối chương bạn dựng một cái của riêng mình.'],
  khoi: [
    h('1. Which set is worth it?', '1. Tập nào đáng làm?'),
    bang([['Ask', 'Hãy hỏi'], ['Good', 'Tốt'], ['Bad', 'Dở']],
      [['Does somebody ask?', 'Có ai hỏi không?'], ['ten real questions from the last month', 'mười câu hỏi thật trong tháng qua'], ['“it could be interesting”', '“chắc cũng hay”']],
      [['Is the answer written down?', 'Câu trả lời có được viết ra không?'], ['yes, in one or two places', 'có, ở một hai chỗ'], ['it is a calculation, or an opinion', 'phải tính ra, hoặc là ý kiến']],
      [['May you use it?', 'Bạn được phép dùng không?'], ['laws, own documents, a free licence', 'luật, tài liệu của mình, giấy phép tự do'], ['a scanned textbook, a colleague’s mails', 'sách giáo khoa quét lại, thư của đồng nghiệp']],
      [['Does it have borders and dates?', 'Có ranh giới và ngày tháng không?'], ['articles, sections, “valid from”', 'điều, mục, “áp dụng từ”'], ['three versions with the name `final2`', 'ba bản cùng tên `final2`']],
      [['Can you check it?', 'Bạn kiểm được không?'], ['you find the right answer yourself in five minutes', 'bạn tự tìm ra đáp án đúng trong năm phút'], ['only an expert could', 'chỉ chuyên gia mới biết']]),
    p('Ideas for your own set: the study rules of your university, the manual of a free program, the house rules of your dormitory, the documentation of a project at work (ask first).', 'Gợi ý cho tập của bạn: quy chế đào tạo của trường, tài liệu của một phần mềm tự do, nội quy ký túc xá, tài liệu dự án ở chỗ làm (nhớ xin phép).'),
    h('2. Ours: the law that was missing', '2. Của ta: bộ luật còn thiếu'),
    p('In Lesson 7.1 the model answered a question about sick pay from its memory, half of it wrong, because our collection has no law on social insurance. Now it gets one: Law 41/2024/QH15, 141 articles, from the official gazette. Download [rag-chuong-10-v1.zip](/tai-lieu/rag-chuong-10-v1.zip) and unpack it **into your folder** `hoi-sao-mai`; it brings `data/insurance/` with the law, a list of changes, and 21 questions.', 'Ở Bài 7.1, mô hình trả lời câu về tiền ốm bằng trí nhớ và sai một nửa, vì kho của ta không có luật bảo hiểm xã hội. Giờ thì có: Luật 41/2024/QH15, 141 điều, lấy từ Công báo. Tải [rag-chuong-10-v1.zip](/tai-lieu/rag-chuong-10-v1.zip) rồi giải nén **vào thư mục** `hoi-sao-mai` của bạn; nó thêm `data/insurance/` gồm luật, danh sách các chỗ đã sửa, và 21 câu hỏi.'),
    p('The law was printed in August 2024. Since then **four** other laws have changed it, and a fifth will on 1 March 2027. There is an official [consolidated text](https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-vpqh-468972.htm) (19/VBHN-VPQH, gazette no. 133 of 28 February 2026). We compared the two by program, article by article: 134 of 141 are identical letter by letter, and seven differ exactly where the footnotes say so. (Our first search had led only to a copy on a private website; the original stood in the gazette, where one should have looked at once.)', 'Luật in tháng 8/2024. Từ đó **bốn** luật khác đã sửa nó, và luật thứ năm sẽ sửa từ ngày 01/3/2027. Có [văn bản hợp nhất](https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-vpqh-468972.htm) chính thức (19/VBHN-VPQH, Công báo số 133 ngày 28/02/2026). Hai bản được so bằng máy, từng điều một: 134 trên 141 điều giống hệt từng chữ, bảy điều khác nhau đúng ở chỗ chú thích đã ghi. (Lần tìm đầu chỉ dẫn tới một bản chép trên trang tư nhân; bản chính nằm trong Công báo, đáng ra phải tìm ở đó trước.)'),
    o('Learning material, not legal advice. The answers in this chapter are right for the day that stands beside each question, at most until 28 February 2027.', 'Đây là dữ liệu để học, không phải tư vấn pháp luật. Đáp án trong chương này đúng cho ngày ghi cạnh mỗi câu hỏi, muộn nhất tới hết ngày 28/02/2027.', 'warn'),
    h('3. The reader that passed all tests', '3. Chương trình đọc đã qua mọi test'),
    p('We have a reader for the gazette (Lesson 2.5). It passed with 220 of 220 articles. Same gazette, same layout: let us use it. And because its pattern for the page header expects one number (“Số 131”) and this issue has two (“Số 987 + 988”), we repair the pattern quickly:', 'Ta có sẵn chương trình đọc Công báo (Bài 2.5). Nó từng đọc đúng 220 trên 220 điều. Cùng tờ Công báo, cùng cách trình bày: dùng luôn. Mẫu nhận đầu trang chờ một con số (“Số 131”) mà số này có hai (“Số 987 + 988”), nên ta sửa nhanh cái mẫu:'),
    chay({ id: '10-1-doc', co: [...KHO, 'insurance.py'], tep: { 'three_headers.py': `
import re

import insurance
import read_pdf
from insurance import FOLDER, gaps, pages
from read_pdf import articles

QUICK = re.compile(r"^\\s*(\\d+\\s+)?CÔNG BÁO/Số [\\d +]+/Ngày [\\d-]+(\\s+\\d+)?\\s*")
paper = pages(FOLDER / "law.pdf")
for name, header in (("Lesson 2.5", read_pdf.HEADER), ("quick repair", QUICK),
                     ("insurance.py", insurance.HEADER)):
    text = "\\n".join(header.sub("", page) for page in paper)
    found = articles(text[: text.rindex(insurance.END)])
    dirty = sum("CÔNG BÁO" in body for body in found.values())
    broken = [n for n, body in found.items() if gaps(body)]
    print(f"{name:<13} {len(found)} articles, {dirty} with a page header inside,",
          f"{len(broken)} with a missing number", broken[:5] or "")
` }, lenh: 'uv run three_headers.py' }),
    p('**141 articles, every time.** The old pattern leaves “CÔNG BÁO/Số 987 + 988 …” in the middle of the text of 75 articles. The quick repair is worse: `\\s+` also matches the end of the line, so on 18 pages it takes the first number of the **next** line for the page number, and “2. Employees …” becomes “. Employees …”. In 11 articles you see the hole; where the last item has lost its number, or a single one, not even that. The count is right, the search works, no exception. Only a check that knows how a law is numbered sees it: 1, 2, 3 without a hole.', '**Lần nào cũng 141 điều.** Mẫu cũ để dòng “CÔNG BÁO/Số 987 + 988 …” nằm giữa chữ của 75 điều. Bản sửa nhanh còn tệ hơn: `\\s+` khớp cả chỗ xuống dòng, nên ở 18 trang nó tưởng con số đầu của **dòng sau** là số trang, và “2. Người lao động …” thành “. Người lao động …”. Ở 11 điều thì thấy lỗ thủng; chỗ nào mất đúng số của khoản cuối thì phép kiểm này cũng không thấy. Đếm thì đủ, tìm thì chạy, không lỗi nào. Chỉ phép kiểm nào biết luật được đánh số ra sao mới thấy: 1, 2, 3, không thủng.'),
    h('4. A law that changes a law', '4. Luật sửa luật'),
    p('`changes.txt` holds eight changes: article, first day, the words before, the words now. The reader makes a new version from each, and ends the old one a day earlier. If the words “before” are not found exactly once, it stops: then our text is not the one that was changed.', '`changes.txt` ghi tám chỗ sửa: điều nào, từ ngày nào, chữ trước, chữ sau. Chương trình dựng một phiên bản mới từ mỗi chỗ và cho bản cũ hết hạn trước đó một ngày. Chữ “trước” mà không xuất hiện đúng một lần thì dừng: khi đó chữ của ta không phải bản đã bị sửa.'),
    ma('python', MA['insurance.py'].ma, 'insurance.py'),
    h('5. Estimate before you run', '5. Ước lượng trước khi chạy'),
    chay({ id: '10-1-uoc', motLan: true, co: [...KHO, 'insurance.py'], tep: { 'estimate.py': `
from time import perf_counter

from cutting import model
from insurance import insurance_law
from structure import pieces

law = insurance_law()
cut = [pieces(p.title, p.text) for p in law]
texts = [text for one in cut for text in one]
start = perf_counter()
model().passages(texts[:20])
each = (perf_counter() - start) / 20
print(len(law), "passages, of them with a later version:",
      *(p.id for p in law if p.valid_to))
print(len(texts), "pieces, the longest article has", max(map(len, cut)))
print(f"about {each * len(texts):.0f} seconds to calculate, "
      f"{len(texts) * 384 * 4 / 1e6:.1f} MB of vectors")
` }, lenh: 'uv run estimate.py' }),
    p('Some seconds and less than half a megabyte. With 10 million pieces the same three lines would have told you, before you start, that you need another plan (Lesson 3.6).', 'Vài giây và chưa tới nửa megabyte. Với 10 triệu mẩu, cũng ba dòng ấy sẽ báo cho bạn, trước khi bắt đầu, là phải tính cách khác (Bài 3.6).'),
    h('6. Questions first', '6. Viết câu hỏi trước đã'),
    p('21 questions, written before the first search: 11 in `questions.csv` to practise with, 10 in `locked.csv` that stay closed until we are finished. Two of the first ones are the same question on two days: “Vợ tôi sinh con thứ hai, tôi được nghỉ mấy ngày?” (my wife has our second child, how many days off?) has the answer 5 in March 2026 and 10 in August.', '21 câu, viết trước lần tìm đầu tiên: 11 câu trong `questions.csv` để tập, 10 câu trong `locked.csv` đóng kín tới khi làm xong. Trong phần tập có hai dòng là cùng một câu hỏi ở hai ngày: “Vợ tôi sinh con thứ hai, tôi được nghỉ mấy ngày?” vào tháng 3/2026 thì đáp án là 5, vào tháng 8 thì là 10.'),
    bay(['the first hit is the law', 'kết quả đầu tiên chính là bộ luật'], 'Looking for the consolidated text, the search engine first gave us a PDF of the National Assembly with “Luật Bảo hiểm xã hội” on the first page. It was the Law on the Elderly: the insurance law stood there only as one of those that had changed it. We noticed because the program expected 141 articles and found 29. Always write down what you expect before you open the file.', 'Khi tìm văn bản hợp nhất, máy tìm kiếm đưa ra trước tiên một PDF của Văn phòng Quốc hội, trang đầu có dòng “Luật Bảo hiểm xã hội”. Đó là Luật Người cao tuổi: luật bảo hiểm chỉ được nhắc vì đã sửa nó. Phát hiện được nhờ chương trình chờ 141 điều mà chỉ thấy 29. Luôn viết ra điều mình chờ đợi trước khi mở tệp.'),
    kexau('Whoever chooses your sources chooses your answers. A PDF with the right name, the right emblem and **one** changed number is made in ten minutes, and a private website will gladly offer it.\nDefence: the address of the authority, not the first hit; a second, independent source and a comparison by program; and write source, day and hash into the README, so that others can check it after you.', 'Ai chọn nguồn cho bạn là chọn luôn câu trả lời. Một tệp PDF đúng tên, đúng quốc huy, chỉ đổi **một** con số thì làm mười phút là xong, và sẽ có trang tư nhân vui vẻ mời bạn tải.\nCách phòng: lấy ở địa chỉ của cơ quan ban hành, không lấy kết quả đầu tiên; có nguồn thứ hai độc lập rồi so bằng máy; và ghi nguồn, ngày tải, mã băm vào README để người khác kiểm lại được.'),
  ],
  lab: { phut: 45, viec: [
    ['Vietnamese laws count with numbers and letters: `1.`, `2.`, `2a.`, and inside them `a)`, `b)`, `c)`, `d)`, `đ)`, `e)`, `g)`, `h)`, `i)`, `k)`, `l)`, `m)`, `n)` (no f, no j). Write `holes(lines)`: a list of messages, in order.', 'Luật Việt Nam đếm bằng số và chữ: `1.`, `2.`, `2a.`, và bên trong là `a)`, `b)`, `c)`, `d)`, `đ)`, `e)`, `g)`, `h)`, `i)`, `k)`, `l)`, `m)`, `n)` (không có f, không có j). Viết `holes(lines)`: danh sách lời báo, theo thứ tự.'],
    ['After item 2 come 3 or 2a; after 2a come 2b or 3. Otherwise: `expected 3, found 4`. The letters begin anew after every number: `expected đ, found e`. A line that begins with neither is ignored.', 'Sau khoản 2 là 3 hoặc 2a; sau 2a là 2b hoặc 3. Không thì báo: `expected 3, found 4`. Chữ cái đếm lại từ đầu sau mỗi số: `expected đ, found e`. Dòng không mở đầu bằng thứ nào trong hai thứ đó thì bỏ qua.'],
    ['After a message go on counting from what was found, so that one hole gives one message.', 'Báo xong thì đếm tiếp từ cái vừa thấy, để một chỗ thủng chỉ ra một lời báo.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '10-1-lab', tep: { 'holes.py': `
import re

LETTERS = "abcdđeghiklmn"


def holes(lines: list[str]) -> list[str]:
    result = []
    number, extra, letter = 0, "", -1
    for line in lines:
        if m := re.match(r"(\\d+)([a-zđ]?)\\. ", line):
            n, x = int(m[1]), m[2]
            following = LETTERS[LETTERS.find(extra) + 1] if extra else "a"
            inserted = n == number and x == following
            if not (inserted or (n == number + 1 and not x)):
                result.append(f"expected {number + 1}, found {n}{x}")
            number, extra, letter = n, x, -1
        elif m := re.match(r"([a-zđ])\\) ", line):
            place = LETTERS.find(m[1])
            if place != letter + 1:
                result.append(f"expected {LETTERS[letter + 1]}, found {m[1]}")
            letter = place
    return result


#---
print(holes(["1. A", "a) x", "b) y", "2. B", "2a. C", "2b. D", "3. E", "a) z"]))
print(holes(["1. A", "Text without a number", ". B", "3. C"]))
print(holes(["2. A", "3. B"]))
print(holes(["1. A", "a) x", "b) x", "c) x", "d) x", "đ) x", "e) x", "g) x"]))
print(holes(["1. A", "a) x", "c) x", "d) x", "e) x", "2. B", "b) x"]))
` }, lenh: 'python3 holes.py' })] },
  tu: [['consolidated text', 'A law with all later changes worked in.', 'Bản luật đã nhập mọi chỗ sửa sau này.', 'văn bản hợp nhất'], ['invariant', 'Something that must always be true, such as items counting 1, 2, 3.', 'Điều luôn phải đúng, như các khoản đếm 1, 2, 3.', 'bất biến'], ['provenance', 'Where a document comes from, and how you know.', 'Tài liệu từ đâu ra, và vì sao bạn biết.', 'nguồn gốc']],
  chot: [['Choose documents that somebody asks about and that you can check.', 'Chọn tài liệu có người hỏi tới và bạn tự kiểm được.'], ['A right count proves little; check what must always be true.', 'Đếm đúng chưa nói lên nhiều; hãy kiểm điều luôn phải đúng.'], ['Questions first, then the pipeline.', 'Câu hỏi trước, đường ống sau.']],
});

const B2 = bai({
  so: '10.2', slug: 'rag-10-2-dung-pipeline', ten: ['Building the ingestion and query pipeline', 'Dựng pipeline nạp dữ liệu và truy vấn'],
  h2: ['One new reader, one line, and a look at everybody else', 'Một chương trình đọc mới, một dòng, và ngó lại những câu cũ'],
  moTa: 'Đưa luật thứ hai vào trợ lý đang chạy: chỉ thêm một chương trình đọc và một dòng; ca đêm còn đọc danh sách cũ thì sao; đo hồi quy không tốn tiền: 49 trên 64 câu cũ đổi danh sách ứng viên mà đoạn đúng vẫn 50 trên 55; hai luật cùng có Điều 45; cùng một câu hỏi ở hai ngày ra hai đáp án; ghi đủ số luật, luật nào đã sửa, và trợ lý tự nhắc khi hỏi về ngày mà dữ liệu không còn chắc.',
  lead: ['If nine chapters were built well, the second document set needs almost no code. The real work of this lesson is another question: does the assistant still answer yesterday’s questions?', 'Nếu chín chương trước được xây tử tế thì tập tài liệu thứ hai gần như không cần thêm mã. Việc thật sự của bài này là câu hỏi khác: những câu hôm qua trả lời được, hôm nay còn trả lời được không?'],
  khoi: [
    h('1. What is new, what stays', '1. Cái gì mới, cái gì giữ nguyên'),
    dong([['new', 'mới'], ['Read', 'Đọc'], ['`insurance.py`', '`insurance.py`']], [['new', 'mới'], ['Tell sync', 'Báo cho sync'], ['one line in `two_laws.py`', 'một dòng trong `two_laws.py`']], [['stays', 'giữ nguyên'], ['Cut, embed, store', 'Cắt, nhúng, lưu'], ['Chapters 2 to 4', 'Chương 2 tới 4']], [['stays', 'giữ nguyên'], ['Search, answer, measure', 'Tìm, trả lời, đo'], ['Chapters 5 to 9', 'Chương 5 tới 9']]),
    ma('python', MA['two_laws.py'].ma, 'two_laws.py'),
    chay({ id: '10-2-nap', pg: true, truoc: ['uv run sync.py'], co: [...KHO, 'insurance.py', 'two_laws.py'], lenh: ['uv run two_laws.py', 'uv run two_laws.py'], tep: {} }),
    p('The first run brings in 144 passages, the second finds nothing to do. And tonight? The night run of Lesson 9.5 still reads the old list of sources:', 'Lần đầu nạp 144 đoạn, lần hai không còn gì để làm. Còn đêm nay? Lượt chạy đêm ở Bài 9.5 vẫn đọc danh sách nguồn cũ:'),
    chay({ id: '10-2-dem', pg: true, truoc: ['uv run two_laws.py'], co: [...KHO, 'jobs.sql', 'jobs.py', 'night.sql', 'night.py', 'insurance.py', 'two_laws.py'], tep: { 'tonight.py': `
from pathlib import Path

from db import connect
from night import night
from sync import everything, prepare
from two_laws import readers

with connect() as db:
    for file in ("jobs.sql", "night.sql"):
        db.execute(Path(file).read_text("utf-8").encode())
    store = prepare(db)
    print("old list:", night(db, everything(), store))
    print("new list:", night(db, readers(), store))
    print(*db.execute("SELECT problems, deleted FROM runs ORDER BY at"), sep="\\n")
` }, lenh: 'uv run tonight.py' }),
    p('For the old list the insurance law is a source that has disappeared. The limit of Lesson 4.3 saves it, and the morning report says why nothing was deleted. So from today on `night.py` must be given `readers()` from `two_laws.py` instead of `everything()`: still `night`, not a bare `sync`, because only `night` checks the model, stops at a file that was cut off, and leaves a trace that it has run.', 'Với danh sách cũ thì luật bảo hiểm là một nguồn đã biến mất. Chốt chặn ở Bài 4.3 cứu được, và bản tin sáng nói rõ vì sao không xoá gì. Vậy từ hôm nay `night.py` phải nhận `readers()` của `two_laws.py` thay cho `everything()`. Vẫn là `night` chứ không gọi thẳng `sync`, vì chỉ `night` mới kiểm mô hình, dừng khi gặp tệp cụt, và để lại dấu là đã chạy.'),
    h('2. Do the old questions still work?', '2. Những câu cũ còn chạy không?'),
    p('144 new passages compete for the same ten places. The complete check with `evaluate.py` would ask the model again for every changed prompt. First the free part: the candidates.', '144 đoạn mới giành nhau cùng mười chỗ ứng viên. Kiểm trọn bằng `evaluate.py` thì phải hỏi lại mô hình cho mọi lời hỏi đã đổi. Trước hết làm phần miễn phí: các ứng viên.'),
    chay({ id: '10-2-so', pg: true, co: [...TRO, 'insurance.py', 'two_laws.py'], tep: { 'regression.py': `
from datetime import date

from candidates import candidates
from data import questions
from find import Search
from measure import first_hit
from room import enter
from sync import everything, prepare, sync
from two_laws import readers

asked = questions()


def look(db) -> list[list]:
    search = Search(db)
    return [candidates(search, q.text, date.fromisoformat(q.as_of), q.role)
            for q in asked]


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    store = prepare(db)
    sync(db, everything(), store)
    before = look(db)
    sync(db, readers(), store)
    after = look(db)

ids = [[[row.id for row in rows] for rows in x] for x in (before, after)]
new = sum(id.startswith("BHXH") for rows in ids[1] for id in rows)
print(sum(a != b for a, b in zip(*ids)), "of", len(asked), "lists have changed;",
      new, "of", 10 * len(asked), "places belong to the new law")
for name, x in (("before", before), ("after", after)):
    places = [first_hit(rows, q) for rows, q in zip(x, asked) if q.sources]
    hits = sum(place is not None for place in places)
    print(f"{name:<7}{hits} of {len(places)} with the right passage,",
          sum(place == 1 for place in places), "in first place")
` }, lenh: 'uv run regression.py' }),
    p('Three of four lists look different, more than a quarter of all places belong to the new law, and still not one right passage has fallen out; one has only lost its first place. That is good news, and it is not everything: the judge and the answering model now read other neighbours. If you have a model of your own, run `evaluate.py` against the last accepted result before you release this.', 'Ba trên bốn danh sách đã khác, hơn một phần tư số chỗ thuộc về luật mới, vậy mà không đoạn đúng nào bị đẩy ra, chỉ một đoạn mất hạng nhất. Tin tốt, nhưng chưa phải là tất cả: giám khảo và mô hình trả lời giờ đọc thấy những đoạn hàng xóm khác. Nếu bạn có mô hình riêng thì chạy `evaluate.py` so với kết quả được chấp nhận lần trước rồi hãy phát hành.'),
    h('3. Two articles 45, two days', '3. Hai Điều 45, hai ngày khác nhau'),
    chay({ id: '10-2-hoi', pg: true, truoc: ['uv run two_laws.py'], co: [...TRO, 'insurance.py', 'two_laws.py'], tep: { 'try_it.py': `
from datetime import date

from assistant import Assistant
from candidates import candidates
from db import connect

SECOND_CHILD = "Vợ tôi sinh con thứ hai, tôi được nghỉ mấy ngày?"

with connect() as db:
    assistant = Assistant(db)
    today = date(2026, 12, 23)
    search = assistant.retriever.search
    for row in candidates(search, "Điều 45 nói gì?", today, "nhan-vien")[:2]:
        print(row.id, row.title)
    for day in (date(2026, 3, 2), date(2026, 8, 10)):
        reply = assistant.reply(SECOND_CHILD, day, "nhan-vien")
        claim = reply.answer.claims[0]
        source = reply.sources[claim.source - 1]
        print(f"\\n{day}: {claim.text}")
        print(f"   {source.id}, valid {source.valid_from} to {source.valid_to}")
` }, lenh: 'uv run try_it.py 2>/dev/null', win: 'uv run try_it.py' }),
    ul(['**“Điều 45” is no longer an address.** Both laws have one, and both now stand in front. The judge can only choose if the question says more. A page that asks back (“of which law?”) would be better; Lesson 12.1 comes to that.', '**“Điều 45” không còn là một địa chỉ.** Luật nào cũng có, và giờ cả hai cùng đứng đầu. Câu hỏi có nói thêm thì giám khảo mới chọn được. Hỏi lại người dùng (“của luật nào?”) thì tốt hơn; Bài 12.1 sẽ bàn.'],
      ['**The same question, five days or ten.** Nothing was written for this case: `valid_from`, `valid_to` and the sieve from Chapter 4 do it.', '**Cùng câu hỏi, năm ngày hay mười ngày.** Không có dòng mã nào viết riêng cho ca này: `valid_from`, `valid_to` và cái sàng của Chương 4 lo hết.']),
    h('4. Name it exactly, and know its last day', '4. Gọi đúng tên, và biết ngày cuối'),
    p('Under an answer stands “Luật Bảo hiểm xã hội, Điều 53, từ 01/07/2026”. A clerk would ask: which law, until when, and who has changed it? All of this is in our files. And one more thing: from 1 March 2027 our text is out of date. We know that today, so the assistant has to know it, too: the zip of this chapter brings `data/sure_until.csv` with one line, `insurance law;2027-02-28`, for `sure.py` from Lesson 9.5.', 'Dưới câu trả lời ghi “Luật Bảo hiểm xã hội, Điều 53, từ 01/07/2026”. Người làm nhân sự sẽ hỏi: luật số mấy, tới khi nào, ai đã sửa? Tất cả đều có trong tệp của ta. Và còn một điều: từ 01/3/2027, chữ luật của ta đã cũ. Hôm nay ta biết điều đó, vậy trợ lý cũng phải biết: gói tải về của chương này có `data/sure_until.csv` với một dòng, `insurance law;2027-02-28`, cho `sure.py` ở Bài 9.5.'),
    ma('python', MA['law_name.py'].ma, 'law_name.py'),
    chay({ id: '10-2-chac', pg: true, truoc: ['uv run two_laws.py'], co: [...TRO, 'insurance.py', 'two_laws.py', 'page.py', 'sure.py', 'law_name.py'], tep: { 'last_day.py': `
from datetime import date

from assistant import Assistant
from db import connect
from law_name import with_number
from sure import soon, warned

SECOND_CHILD = "Vợ tôi sinh con thứ hai, tôi được nghỉ mấy ngày?"

with connect() as db:
    assistant = Assistant(db)
    for day in (date(2026, 3, 2), date(2026, 8, 10), date(2027, 3, 1)):
        reply = warned(assistant.reply(SECOND_CHILD, day, "nhan-vien"), day)
        source = reply.sources[reply.answer.claims[0].source - 1]
        print(f"\\n{day}: {with_number(source)}")
        print("   missing:", reply.answer.missing[-105:] or "-")
print()
for day in (date(2026, 12, 23), date(2027, 2, 15)):
    print(f"morning of {day}:", soon(day) or "nothing")
` }, lenh: 'uv run last_day.py 2>/dev/null', win: 'uv run last_day.py' }),
    p('`with_number` is handed to the page of Lesson 7.3: `page(answer, sources, with_number)`. `morning.py` prints the line of `soon` by itself, and in Lesson 11.4 `warned` is built into the assistant that goes out. Whoever brings in the next law changes the day in the file, and must look into the gazette for it; that is the point of it.', 'Đưa `with_number` cho trang ở Bài 7.3: `page(answer, sources, with_number)`. `morning.py` tự in dòng của `soon`, và ở Bài 11.4 `warned` được gắn sẵn vào trợ lý đem ra dùng. Ai nạp luật kế tiếp thì sửa ngày trong tệp, và muốn sửa phải mở Công báo ra xem; mục đích chính là vậy.'),
    bay(['a second assistant for the second law', 'thêm một trợ lý cho luật thứ hai'], 'It is tempting to leave the old one alone and to build “Hỏi Bảo Hiểm” beside it. Then the employee has to know where to ask, and a question about sick leave needs both: the handbook says to whom you hand the certificate, the law says how much money comes. Separate collections belong to separate people (Lesson 4.4), not to separate subjects.', 'Dễ nảy ý để yên cái cũ và dựng thêm “Hỏi Bảo Hiểm” bên cạnh. Khi đó nhân viên phải biết hỏi ở đâu, mà một câu về nghỉ ốm lại cần cả hai: sổ tay nói nộp giấy cho ai, luật nói được bao nhiêu tiền. Tách kho là để tách người (Bài 4.4), không phải để tách chủ đề.'),
    kexau('Every new source is a new door. The insurance law comes from the gazette, but the reader reads whatever lies in `data/insurance/`. Whoever may write there can add a line to `changes.txt`: “before: 05 ngày, now: 50 ngày, by: Luật …”.\nDefence: files from outside get an owner and a review like code (Lesson 11.2), and `changes.txt` names its authority for each change, so that a second person can look it up.', 'Mỗi nguồn mới là một cánh cửa mới. Luật bảo hiểm lấy từ Công báo, nhưng chương trình đọc bất cứ thứ gì nằm trong `data/insurance/`. Ai ghi được vào đó thì thêm được một dòng vào `changes.txt`: “trước: 05 ngày, sau: 50 ngày, theo: Luật …”.\nCách phòng: tệp từ ngoài vào phải có người chịu trách nhiệm và được duyệt như mã nguồn (Bài 11.2), và mỗi chỗ sửa trong `changes.txt` đều ghi căn cứ để người thứ hai tra lại được.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `regression(before, after, right)`: `before` and `after` are dicts from the id of a question to its list of candidates, `right` maps it to the set of right passages. Result: a dict with `lost` (right one was there, is no longer), `won` (the other way round), `pushed` (still there, but at least 3 places lower) and `changed` (number of lists that differ). The first three are sorted lists of ids.', 'Viết `regression(before, after, right)`: `before` và `after` là dict từ mã câu hỏi tới danh sách ứng viên, `right` cho biết tập đoạn đúng. Kết quả: dict gồm `lost` (đoạn đúng từng có, giờ mất), `won` (ngược lại), `pushed` (vẫn còn nhưng tụt ít nhất 3 hạng) và `changed` (số danh sách đã khác). Ba mục đầu là danh sách mã đã sắp xếp.'],
    ['Questions without a right passage count only for `changed`.', 'Câu không có đoạn đúng thì chỉ tính vào `changed`.'],
    ['Then use it on **your** documents: add a second source and look at what is lost.', 'Rồi dùng nó trên tài liệu **của bạn**: thêm một nguồn thứ hai và xem mất những gì.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '10-2-lab', tep: { 'moved.py': `
type Lists = dict[str, list[str]]


def place(rows: list[str], right: set[str]) -> int | None:
    return next((n for n, id in enumerate(rows, start=1) if id in right), None)


def regression(before: Lists, after: Lists, right: dict[str, set[str]]) -> dict:
    lost, won, pushed = [], [], []
    for q in sorted(before):
        old, new = place(before[q], right[q]), place(after[q], right[q])
        if old and not new:
            lost.append(q)
        elif new and not old:
            won.append(q)
        elif old and new and new - old >= 3:
            pushed.append(q)
    changed = sum(before[q] != after[q] for q in before)
    return {"lost": lost, "won": won, "pushed": pushed, "changed": changed}


#---
before = {"Q1": ["a", "b", "c"], "Q2": ["a", "b"], "Q3": ["x", "y"],
          "Q4": ["a", "b", "c", "d"], "Q5": ["a", "b"], "Q6": ["a"]}
after = {"Q1": ["b", "c", "d", "a"], "Q2": ["n", "m"], "Q3": ["x", "a"],
         "Q4": ["b", "c", "a", "d"], "Q5": ["m", "b"], "Q6": ["a"]}
right = {q: {"a"} for q in before} | {"Q5": set()}
print(regression(before, after, right))
print(regression(before, before, right))
` }, lenh: 'python3 moved.py' })] },
  tu: [['source', 'One origin of documents with its own reader.', 'Một nơi cho tài liệu, có chương trình đọc riêng.', 'nguồn'], ['regression test', 'Asks whether what worked before still works.', 'Kiểm xem thứ trước chạy được nay còn chạy không.', 'kiểm hồi quy'], ['ambiguous', 'One name, two meanings.', 'Một tên, hai nghĩa.', 'nhập nhằng']],
  chot: [['A new source is one reader and one line, if the rest was built well.', 'Phần còn lại xây tốt thì nguồn mới chỉ là một chương trình đọc và một dòng.'], ['Look at the old questions before you are happy about the new ones.', 'Xem lại những câu cũ trước khi mừng vì những câu mới.'], ['Dates in the table are worth more than code for special cases.', 'Ngày tháng trong bảng đáng giá hơn mã viết cho từng ca riêng.']],
});

const B3 = bai({
  so: '10.3', slug: 'rag-10-3-danh-gia', ten: ['Evaluating it against a golden set', 'Đánh giá bằng bộ câu hỏi mẫu'],
  h2: ['Seven of ten, five of nine, and what the numbers hide', 'Bảy trên mười, năm trên chín, và điều các con số giấu đi'],
  moTa: 'Đo luật thứ hai: 7 trên 10; chẩn đoán từng câu: khâu tìm, và một kiểu mới là đúng điều luật nhưng sai mẩu; sửa bằng cách tìm bằng mẩu nhỏ rồi đưa cả điều; con số đứng yên vì trọng tài chấm cùng một câu trả lời hai kiểu; mở phần khoá một lần: 5 trên 9, thấp hơn dự đoán; đọc từng câu: phép kiểm của chính ta đã xoá một câu đúng.',
  lead: ['A small list, a real collection, and a method you know: measure, find the station, repair one thing, measure again, open the drawer once. This time not everything goes as we would like it to, and that makes it the most honest lesson of the course.', 'Một bộ câu hỏi nhỏ, một kho thật, và cách làm bạn đã biết: đo, tìm ra trạm, sửa một thứ, đo lại, mở ngăn kéo một lần. Lần này không phải thứ gì cũng như ý, và vì thế đây là bài thật thà nhất của khoá.'],
  khoi: [
    h('1. The first number', '1. Con số đầu tiên'),
    p('`evaluate.py` from Lesson 8.5 gets a small addition: `examine(…, known=…)` says where the text of the rules comes from, because the referee has to read the right rule beside every answer.', '`evaluate.py` ở Bài 8.5 có thêm một chỗ nhỏ: `examine(…, known=…)` cho biết lấy chữ của quy định ở đâu, vì trọng tài phải đọc quy định đúng bên cạnh mỗi câu trả lời.'),
    ma('python', EXAM, 'second_exam.py'),
    chay({ id: '10-3-dau', pg: true, truoc: ['uv run two_laws.py'], co: [...TRO, 'referee.py', 'evaluate.py', 'insurance.py', 'two_laws.py', 'whole.py'], tep: { 'second_exam.py': EXAM }, an: ['second_exam.py'], lenh: 'uv run second_exam.py data/insurance/questions.csv 2>/dev/null', win: 'uv run second_exam.py data/insurance/questions.csv' }),
    p('Seven of ten. (With ten questions that means: somewhere between 40% and 89%. A short list finds mistakes, it does not prove quality.) Now to the three others, one by one:', 'Bảy trên mười. (Với mười câu thì nghĩa là: đâu đó giữa 40% và 89%. Bộ câu ngắn tìm ra lỗi, chứ không chứng minh được chất lượng.) Giờ xem ba câu còn lại, từng câu một:'),
    bang([['Question', 'Câu hỏi'], ['Station', 'Trạm'], ['What happened', 'Chuyện gì đã xảy ra']],
      [['“Nghỉ ốm thì được trả bao nhiêu phần trăm lương?” (sick: what share of my wage?)', '“Nghỉ ốm thì được trả bao nhiêu phần trăm lương?”'], ['search', 'khâu tìm'], ['the law says “trợ cấp ốm đau bằng 75% tiền lương làm căn cứ đóng …”. Of all things the question for whose sake we fetched this law. Vocabulary again (Lesson 8.4).', 'luật viết “trợ cấp ốm đau bằng 75% tiền lương làm căn cứ đóng …”. Đúng câu hỏi mà vì nó ta đi lấy bộ luật này. Lại là chuyện khác từ ngữ (Bài 8.4).']],
      [['“Mỗi tháng tôi bị trừ bao nhiêu tiền bảo hiểm xã hội?” (what is deducted each month?)', '“Mỗi tháng tôi bị trừ bao nhiêu tiền bảo hiểm xã hội?”'], ['**a new one**', '**một kiểu mới**'], ['Article 33 stands in first place, and the answer is “not in the passages”. It is cut into six pieces; the search brought piece 6, the 8% stand in piece 1.', 'Điều 33 đứng hạng nhất, mà câu trả lời là “không có trong đoạn trích”. Điều này bị cắt thành sáu mẩu; khâu tìm mang về mẩu 6, còn 8% nằm ở mẩu 1.']],
      [['“vo de con toi dc nghi may hom” (my wife gives birth, how long am I off?)', '“vo de con toi dc nghi may hom”'], ['the referee', 'trọng tài'], ['the answer gives 5, 7 and 10 days, each with its case. We read it as right, he says “partly”.', 'câu trả lời nêu 5, 7 và 10 ngày, mỗi số kèm trường hợp. Chúng tôi đọc thấy đúng, trọng tài chấm “đúng một phần”.']]),
    h('2. The right article, the wrong piece', '2. Đúng điều luật, sai mẩu'),
    p('Our ruler `found` asked only for the article, so it called the second case a success of the search. In the first collection this never happened: 48 of 297 rules are longer than one piece, and for all 50 found questions the right piece had come along. In the insurance law 58 of 144 are longer. The remedy is old and good: **search with small pieces, answer with the whole article**.', 'Cái thước `found` của ta chỉ hỏi tới điều luật, nên coi trường hợp thứ hai là tìm thành công. Ở kho đầu tiên chuyện này chưa từng xảy ra: 48 trên 297 quy định dài hơn một mẩu, và ở cả 50 câu tìm thấy thì mẩu đúng đều có mặt. Trong luật bảo hiểm thì 58 trên 144. Cách chữa thì cũ mà hay: **tìm bằng mẩu nhỏ, trả lời bằng cả điều luật**.'),
    ma('python', MA['whole.py'].ma, 'whole.py'),
    chay({ id: '10-3-sau', pg: true, truoc: ['uv run two_laws.py'], co: [...TRO, 'referee.py', 'evaluate.py', 'insurance.py', 'two_laws.py', 'whole.py'], tep: { 'second_exam.py': EXAM, 'one_by_one.py': `
from datetime import date

from assistant import Assistant
from data import questions
from db import connect
from evaluate import examine
from ingest import collection
from insurance import insurance_law
from whole import with_whole_articles

FILE = "data/insurance/questions.csv"
rules = [*collection(), *insurance_law()]
with connect() as db:
    two = [make(db) for make in (Assistant, with_whole_articles)]
    marks = [examine(a, FILE, known=lambda: rules) for a in two]
    for q in questions(path=FILE):
        day = date.fromisoformat(q.as_of)
        said = [a.reply(q.text, day, q.role).answer for a in two]
        old, new = (m[q.id]["outcome"] for m in marks)
        same = "the same answer" if said[0] == said[1] else "another answer"
        if old != new:
            print(f"{q.id} {old} -> {new}: {same}")
` }, an: ['second_exam.py'], lenh: ['uv run second_exam.py data/insurance/questions.csv whole 2>/dev/null', 'uv run one_by_one.py 2>/dev/null'], win: ['uv run second_exam.py data/insurance/questions.csv whole', 'uv run one_by_one.py'] }),
    p('Seven of ten, as before! Did the repair do nothing? Look at the single lines. B03 is repaired: now the 8% are there. B07 has moved up. But **B04 has word for word the same answer as before**, and the referee has changed his mind: right, now partly. He marks five cases in one call, and this time other answers stood beside it. B10 gives five days for the second child in March 2026, which was the law then, and he calls it wrong.', 'Bảy trên mười, y như cũ! Sửa mà không được gì sao? Hãy nhìn từng dòng. B03 đã được chữa: giờ có 8%. B07 lên hạng. Nhưng **B04 trả lời y nguyên từng chữ như trước**, mà trọng tài đổi ý: đang đúng thành đúng một phần. Ông ta chấm năm ca một lượt, và lần này nằm cạnh nó là những câu trả lời khác. B10 trả lời năm ngày cho con thứ hai vào tháng 3/2026, đúng luật lúc đó, mà ông ta chấm sai.'),
    p('Read by the model that wrote this course, it is eight of ten before and nine after; B01 remains. (No person has read them. It is ten answers: do it.) Two lessons for `evaluate.py`: with a short list the referee trembles more than the repair moves; and an answer that has not changed must not get a new mark. Remember the marks together with the answer, and ask only for new ones.', 'Theo cách đọc của mô hình soạn khoá này thì trước là tám trên mười, sau là chín; còn lại B01. (Chưa có người nào đọc. Chỉ mười câu thôi: bạn đọc đi.) Hai bài học cho `evaluate.py`: bộ câu ngắn thì tay trọng tài run mạnh hơn mức nhích của lần sửa; và câu trả lời không đổi thì không được nhận điểm mới. Hãy nhớ điểm cùng với câu trả lời, và chỉ hỏi điểm cho câu mới.'),
    h('3. The drawer, once', '3. Mở ngăn kéo, một lần'),
    p('We stop here and open the ten locked questions, one of them without an answer. Our guess, written down before: **eight of nine** with whole articles, seven with single pieces.', 'Dừng ở đây và mở mười câu khoá, trong đó một câu không có đáp án. Dự đoán của chúng tôi, viết trước khi mở: **tám trên chín** khi đưa cả điều, bảy khi đưa từng mẩu.'),
    chay({ id: '10-3-khoa', pg: true, truoc: ['uv run two_laws.py'], co: [...TRO, 'referee.py', 'evaluate.py', 'insurance.py', 'two_laws.py', 'whole.py'], tep: { 'second_exam.py': EXAM }, an: ['second_exam.py'], lenh: ['uv run second_exam.py data/insurance/locked.csv 2>/dev/null', 'uv run second_exam.py data/insurance/locked.csv whole 2>/dev/null'], win: ['uv run second_exam.py data/insurance/locked.csv', 'uv run second_exam.py data/insurance/locked.csv whole'] }),
    p('**Five of nine, both times.** Three fewer than we had guessed, and whole articles are not better than pieces. This is the number that belongs into the report. The nice story about piece 1 and piece 6 is still true, it only does not come up here.', '**Năm trên chín, cả hai lần.** Kém dự đoán ba câu, và đưa cả điều không hơn đưa từng mẩu. Đây mới là con số phải ghi vào báo cáo. Câu chuyện hay về mẩu 1 và mẩu 6 vẫn đúng, chỉ là ở đây không gặp.'),
    h('4. Now you may read them', '4. Giờ thì được đọc'),
    p('The project is finished and nothing will be tuned with these ten any more, so open `locked.csv` and read. (For the next round you need new questions; these are used up.) We found, with whole articles:', 'Dự án đã xong, không còn chỉnh gì theo mười câu này nữa, nên bạn cứ mở `locked.csv` ra đọc. (Vòng sau phải viết câu mới; mười câu này đã dùng rồi.) Chúng tôi thấy, ở bản đưa cả điều:'),
    ul(['**Two are lost in the search**, both by vocabulary: “đặt vòng” against “đặt dụng cụ tránh thai trong tử cung”, “đẻ mổ xong … còn yếu” against “dưỡng sức, phục hồi sức khoẻ sau thai sản”.', '**Hai câu mất ở khâu tìm**, đều vì từ ngữ: “đặt vòng” và “đặt dụng cụ tránh thai trong tử cung”; “đẻ mổ xong … còn yếu” và “dưỡng sức, phục hồi sức khoẻ sau thai sản”.'],
      ['**One we have broken ourselves.** To “what share does the company pay?” the model wrote: 3% for sickness, 14% for pensions, **“together 17%”**. The 17 stands nowhere in the law, so `check.py` from Lesson 7.4 threw the sentence out, and with it the 14%. A right sentence, deleted by our own guard.', '**Một câu do chính ta làm hỏng.** Hỏi “công ty đóng mấy phần trăm?”, mô hình viết: 3% cho ốm đau, 14% cho hưu trí, **“tổng cộng là 17%”**. Số 17 không có ở đâu trong luật, nên `check.py` của Bài 7.4 vứt cả câu, mất luôn 14%. Một câu đúng, bị chính người gác của ta xoá.'],
      ['**One is right**, as we read it, and marked “partly”.', '**Một câu đúng**, theo cách chúng tôi đọc, mà bị chấm “đúng một phần”.']),
    p('In Lesson 7.4 we wrote that our numbers check raised no false alarm among 95 sentences. On other documents it did after nine questions. A guard, too, has to be measured on data that he does not know.', 'Ở Bài 7.4, phép kiểm con số không báo nhầm câu nào trong 95 câu. Sang tài liệu khác, mới chín câu hỏi nó đã báo nhầm. Người gác cũng phải được đo trên dữ liệu mà nó chưa quen.'),
    bay(['polish until the drawer is happy', 'đánh bóng tới khi ngăn kéo vừa lòng'], 'Now it would be easy: allow sums, add “đặt vòng” as a word, run again, eight of nine, new slide. That number would be worth nothing, because we have built it from the answers. Write down **five of nine**, make the repairs, and measure them with questions that nobody has seen.', 'Giờ thì dễ lắm: cho phép phép cộng, thêm chữ “đặt vòng”, chạy lại, tám trên chín, sửa slide. Con số đó chẳng đáng gì, vì ta dựng nó từ chính đáp án. Hãy ghi **năm trên chín**, sửa các lỗi, rồi đo bằng những câu chưa ai thấy.'),
    kexau('“Seven of ten” and “five of nine” can both be made to look like “over 70% in tests”. Whoever reads such a sentence should ask four things: how many questions, who wrote them, were they used for tuning, who marked the answers?\nDefence, for you as the writer: put these four beside every number, without being asked.', '“Bảy trên mười” và “năm trên chín” đều có thể tô thành “hơn 70% khi thử nghiệm”. Đọc câu như vậy thì hỏi bốn điều: bao nhiêu câu, ai viết, có dùng để chỉnh không, ai chấm?\nCách phòng, khi bạn là người viết: ghi sẵn bốn điều đó cạnh mỗi con số, không đợi ai hỏi.'),
  ],
  lab: { phut: 45, viec: [
    ['Repair the guard. Write `explained(number, known)`: `"there"` if the number is in the set `known`; `"sum"` if it is the sum of two **different** numbers from it; otherwise `"strange"`. All are whole numbers.', 'Sửa người gác. Viết `explained(number, known)`: `"there"` nếu con số nằm trong tập `known`; `"sum"` nếu nó là tổng của hai số **khác nhau** trong tập; còn lại `"strange"`. Tất cả là số nguyên.'],
    ['Every permission costs something. Write `slips(known, most=100)`: how many of the numbers from 1 to `most` are `strange` for the old guard and get through the new one.', 'Nới nào cũng có giá. Viết `slips(known, most=100)`: trong các số từ 1 tới `most`, có bao nhiêu số mà người gác cũ cho là lạ còn người gác mới để lọt.'],
    ['Decide: for which of the three articles below would you allow sums? Write one sentence.', 'Quyết định: với điều nào trong ba điều bên dưới bạn sẽ cho phép phép cộng? Viết một câu.'],
  ], dat: ['the functions give the output below, and your decision has a reason.', 'các hàm ra đúng kết quả bên dưới, và quyết định của bạn có lý do.'],
  giai: [chay({ id: '10-3-lab', tep: { 'sums.py': `
from itertools import combinations


def explained(number: int, known: set[int]) -> str:
    if number in known:
        return "there"
    sums = {a + b for a, b in combinations(known, 2)}
    return "sum" if number in sums else "strange"


def slips(known: set[int], most: int = 100) -> int:
    return sum(explained(n, known) == "sum" for n in range(1, most + 1))


#---
ARTICLES = {"33 (contributions)": {1, 2, 3, 4, 8, 22},
            "34 (company)": {1, 2, 3, 4, 14, 22},
            "43 (sick leave)": {1, 2, 3, 15, 30, 40, 50, 60, 70}}
print([explained(n, {3, 14, 22}) for n in (14, 17, 28, 39, 25)])
for name, known in ARTICLES.items():
    print(f"article {name}: {slips(known)} more numbers get through")
` }, lenh: 'python3 sums.py' }), p('We would not allow it silently for any of them. Better: keep the sentence, but without its sum, or show it with the note “calculated, please check”. A person can add 3 and 14; what he cannot do is notice that a number is missing.', 'Chúng tôi sẽ không lặng lẽ cho phép ở điều nào cả. Cách tốt hơn: giữ câu nhưng bỏ phần tổng, hoặc hiện câu đó kèm lời ghi “số này do máy tính, bạn kiểm lại”. Người đọc tự cộng được 3 với 14; điều họ không làm được là nhận ra có con số bị thiếu.')] },
  tu: [['small to big', 'Search with small pieces, hand on the whole section.', 'Tìm bằng mẩu nhỏ, đưa đi cả mục lớn.', 'tìm nhỏ, đưa lớn'], ['noise', 'Changes in a measurement although nothing has changed.', 'Số đo đổi dù không có gì đổi.', 'nhiễu'], ['held-out set', 'Questions that nobody uses for tuning.', 'Câu hỏi không ai dùng để chỉnh.', 'phần để dành']],
  chot: [['“The right article” is not yet “the right piece”.', '“Đúng điều luật” chưa phải là “đúng mẩu”.'], ['An answer that has not changed must keep its mark.', 'Câu trả lời không đổi thì phải giữ nguyên điểm.'], ['Report the number from the drawer, also when it is ugly.', 'Báo cáo con số từ ngăn kéo, kể cả khi nó xấu.']],
});

const B4 = bai({
  so: '10.4', slug: 'rag-10-4-tong-ket', ten: ['Wrap-up and the checklist', 'Tổng kết và checklist'],
  h2: ['Your own assistant, in five days', 'Trợ lý của riêng bạn, trong năm ngày'],
  moTa: 'Đề dự án cuối khoá: tự dựng trợ lý trên tập tài liệu của mình trong năm ngày, bảng chấm 100 điểm có mức đạt, cách cho nửa điểm và phần trừ điểm; mẫu README ghi số kèm bốn điều phải ghi; danh sách kiểm cả khoá theo từng chương; dấu hiệu cho thấy cần một agent; ba câu mô tả dự án không thổi phồng.',
  lead: ['You have watched us add a law. Now it is your turn, with your documents. The programs of this course are yours to take; what counts is what they never contain: your sources, your questions, your honest number.', 'Bạn vừa xem chúng tôi thêm một bộ luật. Giờ tới lượt bạn, với tài liệu của bạn. Chương trình của khoá này bạn cứ lấy mà dùng; thứ được chấm là những gì chúng không có sẵn: nguồn của bạn, câu hỏi của bạn, con số thật của bạn.'],
  khoi: [
    h('1. The task', '1. Đề bài'),
    bang([['Day', 'Ngày'], ['Done when', 'Xong khi']],
      ['1', ['a set with at least 60 passages, source and licence in the README; 30 questions, 10 of them locked, at least 4 without an answer', 'có tập ít nhất 60 đoạn, README ghi nguồn và giấy phép; 30 câu hỏi, khoá 10 câu, ít nhất 4 câu không có đáp án']],
      ['2', ['your own reader with a check for what must always be true; `sync.py` runs twice, the second time without work', 'chương trình đọc của riêng bạn, có phép kiểm điều luôn phải đúng; `sync.py` chạy hai lần, lần hai không có việc']],
      ['3', ['the search is measured; one thing changed, measured again, kept or thrown away with a reason', 'khâu tìm đã đo; đổi một thứ, đo lại, giữ hoặc bỏ và nói được lý do']],
      ['4', ['answers with quotes and sources on a page. Take `answer.py`, `check.py`, `assistant.py` and `page.py` as they are; you write only the second role and its test', 'câu trả lời có trích dẫn và nguồn trên một trang. `answer.py`, `check.py`, `assistant.py`, `page.py` lấy nguyên; bạn chỉ viết vai thứ hai và test của nó']],
      ['5', ['all practice answers read by yourself, the drawer opened once, the README finished', 'tự đọc hết câu trả lời của phần tập, mở ngăn kéo một lần, xong README']]),
    p('No model of your own? Days 1 to 3 need none. For day 4 a small local model may be enough, but we have not measured it: the strict form and the exact quotes are where small models fail, so try five questions first. Rented, 30 questions cost less than one cent with the prices of Lesson 9.4.', 'Không có mô hình riêng? Ngày 1 tới 3 không cần. Ngày 4 thì một mô hình nhỏ chạy trên máy có thể đủ, nhưng chúng tôi chưa đo: khuôn trả lời chặt và trích nguyên văn là chỗ mô hình nhỏ hay hỏng, nên hãy thử năm câu trước. Đi thuê thì với giá ở Bài 9.4, 30 câu hỏi chưa tới một xu.'),
    h('2. A hundred points', '2. Một trăm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['15', ['sources: origin, licence, day, hash; a stranger can load the same set', 'nguồn: gốc gác, giấy phép, ngày tải, mã băm; người lạ nạp lại được đúng tập đó']],
      ['15', ['the reader: a test for every kind of dirt you have met', 'chương trình đọc: mỗi kiểu bẩn từng gặp có một test']],
      ['20', ['the questions: in the words of people, with day, role, evidence; split by basic question', 'bộ câu hỏi: bằng lời người hỏi, có ngày, vai, bằng chứng; chia theo câu gốc']],
      ['15', ['the search: numbers before and after one change, wins and losses named', 'khâu tìm: số trước và sau một thay đổi, nêu rõ câu thắng câu thua']],
      ['15', ['the answers: every sentence can be opened; no answer without proof; broken is not “none”', 'câu trả lời: câu nào cũng mở ra xem nguồn được; không bằng chứng thì không trả lời; trục trặc khác với “không có”']],
      ['10', ['rights: a test in which a second role asks for the secret', 'quyền: có test trong đó vai thứ hai hỏi điều kín']],
      ['10', ['the README of section 3, with the ugly number', 'README theo mục 3, có cả con số xấu']]),
    p('**How to mark a line:** everything in it is there and runs: all points. One part is missing: half. It does not run, or nobody can repeat it: 0. **Passed from 70**, and only if the lines “questions” and “answers” have at least half their points: without them it is a search box, not a measured assistant.', '**Cách chấm từng dòng:** đủ hết và chạy được: trọn điểm. Thiếu một ý: nửa điểm. Không chạy được, hoặc người khác không làm lại được: 0. **Đạt từ 70 điểm**, và hai dòng “bộ câu hỏi” với “câu trả lời” phải được ít nhất nửa số điểm: thiếu chúng thì đó là một ô tìm kiếm, chưa phải trợ lý đã được đo.'),
    p('**Minus 20** for each of these: a key or a personal document in git; a number without its count; the drawer opened twice (write the day of the opening into the README, git shows the rest).', '**Trừ 20** cho mỗi lỗi sau: có khoá hoặc tài liệu cá nhân trong git; con số không kèm số câu; mở ngăn kéo hai lần (ghi ngày mở vào README, phần còn lại git cho biết).'),
    h('3. The README that people believe', '3. README khiến người ta tin'),
    ma('text', `
⟦# Ask the study rules

Answers questions about the study rules of … from 74 sections, with quotes.

Sources      … (address, 12 January 2027, sha256 …), licence …
Questions    30, written by me before the first search; 20 practice, 10 locked
Search       right section among ten candidates: 15 of 17 practice questions
Answers      right: 6 of 8 locked questions (95%: 41% to 93%), marked by me,
             opened once, on 16 January 2027
             nothing said although it is there: 1, wrong: 1 (see below)
Not there    2 of 2 locked questions refused
Known gaps   “học lại” is not found when the rules say “đăng ký lần hai”
Not tested   two people at once, Windows, documents after January 2027|||# Hỏi quy chế đào tạo

Trả lời câu hỏi về quy chế đào tạo của … từ 74 mục, có trích dẫn.

Nguồn        … (địa chỉ, 12/01/2027, sha256 …), giấy phép …
Câu hỏi      30 câu, tôi viết trước lần tìm đầu tiên; 20 câu tập, 10 câu khoá
Khâu tìm     đoạn đúng có trong mười ứng viên: 15 trên 17 câu tập
Trả lời      đúng 6 trên 8 câu khoá (95%: 41% tới 93%), do tôi tự chấm,
             mở một lần, ngày 16/01/2027
             có mà không nói: 1, sai: 1 (xem bên dưới)
Không có     2 trên 2 câu khoá được từ chối đúng
Lỗ hổng      “học lại” không tìm ra khi quy chế viết “đăng ký lần hai”
Chưa thử     hai người cùng lúc, Windows, tài liệu sau tháng 1/2027⟧
`, 'README.md'),
    p('(An invented example; put in your numbers.) The last three blocks are what makes a reader trust the first three. In an interview they are also the best start: “What does it not find, and what would you try?”', '(Ví dụ bịa; bạn thay bằng số của mình.) Ba dòng cuối mới khiến người đọc tin mấy dòng đầu. Khi phỏng vấn, đó cũng là chỗ mở đầu tốt nhất: “Nó không tìm ra gì, và bạn sẽ thử cách nào?”'),
    h('4. The checklist of the course', '4. Danh sách kiểm của cả khoá'),
    ul(['**1, 2** I know what my embedding model reads (length, prefix, language), and that no passage is longer. My cuts follow the borders of the document.', '**1, 2** Tôi biết mô hình embedding của mình đọc được gì (độ dài, tiền tố, ngôn ngữ), và không đoạn nào dài hơn. Tôi cắt theo ranh giới của tài liệu.'],
      ['**3, 4** I can say why I have an index or none. Date and right are in the query. The second sync finds nothing to do.', '**3, 4** Tôi nói được vì sao có index hoặc không. Ngày và quyền nằm trong truy vấn. Lần đồng bộ thứ hai không có việc gì.'],
      ['**5, 6** Numbers, codes and words without accents are found. The second judge has earned his place by a measurement, or he is not there.', '**5, 6** Số, mã và chữ không dấu đều tìm ra. Giám khảo thứ hai có mặt vì số đo cho thấy nên có, không thì bỏ.'],
      ['**7** Every sentence has a quote that a program has looked up. “Not there”, “broken” and “not found” are three different things.', '**7** Mỗi câu có trích dẫn đã được chương trình tra lại. “Không có”, “trục trặc” và “tìm không ra” là ba chuyện khác nhau.'],
      ['**8** I know at which station my mistakes happen, and who has marked my answers.', '**8** Tôi biết lỗi của mình xảy ra ở trạm nào, và ai đã chấm các câu trả lời.'],
      ['**9** Somebody notices when the night run did not run. I can delete a name everywhere.', '**9** Đêm mà lượt chạy không chạy thì có người biết. Tôi xoá được một cái tên ở mọi nơi.']),
    h('5. When is this not enough?', '5. Khi nào thế này chưa đủ?'),
    p('One question, one search, one answer: this covers most questions about rules. You need more when the **next** search depends on what the first one found (“I am leaving in March: how much vacation is paid out, and until when?”), when something has to be **done** and not only said, or when figures must be added up over many documents. Then a model decides about the next step, and that is called an agent. [AI Agents](/courses/ai-agents) starts there; Lesson 12.2 shows the smallest form and what it costs.', 'Một câu hỏi, một lần tìm, một câu trả lời: thế là đủ cho phần lớn câu hỏi về quy định. Bạn cần nhiều hơn khi lần tìm **sau** phụ thuộc vào thứ lần đầu tìm thấy (“Tháng 3 tôi nghỉ việc: phép còn lại được trả bao nhiêu, và chậm nhất khi nào?”), khi phải **làm** chứ không chỉ nói, hoặc khi phải cộng số liệu qua nhiều tài liệu. Lúc đó mô hình quyết định bước kế tiếp, và người ta gọi là agent. Khoá [AI Agents](/courses/ai-agents) bắt đầu từ đó; Bài 12.2 cho xem dạng nhỏ nhất và giá của nó.'),
    bay(['the project that is never shown', 'dự án không bao giờ đem ra'], 'One more feature, one more percent, then I will show it. After three months the folder is called `rag-old`. Five days, one honest number, and then three people who use it for a week: their questions are worth more than any improvement you can think of.', 'Thêm một tính năng nữa, thêm một phần trăm nữa rồi mới cho xem. Ba tháng sau thư mục mang tên `rag-cu`. Năm ngày, một con số thật, rồi ba người dùng thử một tuần: câu hỏi của họ đáng giá hơn mọi cải tiến bạn tự nghĩ ra.'),
    kexau('A repository with a RAG project often contains more than its owner knows: the key in the first commit, the documents of the company in `data/`, questions with names in `log.txt`, vectors from which text can be guessed (Lesson 11.3).\nDefence: before you make it public, clone it freshly into another folder, run it from there following your own README, and search **all** commits for keys, not only the last one.', 'Một kho mã của dự án RAG thường chứa nhiều thứ hơn chủ nó tưởng: khoá nằm trong commit đầu tiên, tài liệu công ty trong `data/`, câu hỏi kèm tên trong `log.txt`, vector mà người ta đoán lại được chữ (Bài 11.3).\nCách phòng: trước khi công khai, clone mới vào thư mục khác, chạy ở đó theo đúng README của mình, và tìm khoá trong **mọi** commit, không chỉ commit cuối.'),
  ],
  lab: { phut: 60, viec: [
    ['Day 1 begins now. Choose your set with the table of Lesson 10.1 and write the first ten questions **before** you download anything.', 'Ngày 1 bắt đầu ngay bây giờ. Chọn tập tài liệu theo bảng ở Bài 10.1 và viết mười câu hỏi đầu tiên **trước khi** tải gì về.'],
    ['A tool for day 5: write `line(name, hits, n, marked_by)`. It gives the line for the README: `name: hits of n (95%: low% to high%), marked by …`, with the Wilson interval of Lesson 0.4 (`z = 1.96`). `n` below 5: `name: hits of n, too few to say more, marked by …`. Without `marked_by`: `ValueError`.', 'Một công cụ cho ngày 5: viết `line(name, hits, n, marked_by)`. Hàm trả về dòng cho README: `name: hits of n (95%: low% to high%), marked by …`, dùng khoảng Wilson ở Bài 0.4 (`z = 1.96`). `n` dưới 5: `name: hits of n, too few to say more, marked by …`. Thiếu `marked_by`: `ValueError`.'],
  ], dat: ['ten questions stand in a file with a date, and the function gives the output below.', 'mười câu hỏi nằm trong một tệp có ghi ngày, và hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '10-4-lab', tep: { 'readme_line.py': `
from math import sqrt


def line(name: str, hits: int, n: int, marked_by: str) -> str:
    if not marked_by:
        raise ValueError("who has marked this?")
    if n < 5:
        return f"{name}: {hits} of {n}, too few to say more, marked by {marked_by}"
    z, p = 1.96, hits / n
    middle = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    low, high = middle - half, middle + half
    return (f"{name}: {hits} of {n} (95%: {low:.0%} to {high:.0%}), "
            f"marked by {marked_by}")


#---
print(line("insurance, locked", 5, 9, "a language model"))
print(line("answers", 6, 8, "me"))
print(line("refused", 2, 2, "me"))
print(line("everything", 800, 1000, "three colleagues"))
try:
    line("answers", 6, 8, "")
except ValueError as e:
    print("ValueError:", e)
` }, lenh: 'python3 readme_line.py' })] },
  tu: [['scope', 'What belongs to the project and what does not.', 'Cái gì thuộc dự án và cái gì không.', 'phạm vi'], ['agent', 'A model that decides itself which step comes next.', 'Mô hình tự quyết bước kế tiếp là gì.', 'agent'], ['README', 'The first page of a repository, often the only one that is read.', 'Trang đầu của kho mã, thường là trang duy nhất được đọc.']],
  chot: [['Five days, your documents, one honest number.', 'Năm ngày, tài liệu của bạn, một con số thật.'], ['Beside every number: how many, by whom, for what.', 'Cạnh mỗi con số: bao nhiêu câu, ai chấm, để làm gì.'], ['Show it early; the best questions come from other people.', 'Đem ra sớm; câu hỏi hay nhất đến từ người khác.']],
  lien: [[['AI Agents', 'AI Agents'], ['When one search is not enough.', 'Khi một lần tìm chưa đủ.'], '/courses/ai-agents']],
});

export default [B1, B2, B3, B4];
