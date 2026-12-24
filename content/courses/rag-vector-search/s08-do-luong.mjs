/** Chương 8: đo câu trả lời. Phán quyết của trọng tài là câu thật đã ghi (Haiku 5.5, 24/12/2026). */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const TRO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'tables.sql', 'words.sql', 'sync.py', 'nearest.py', 'fulltext.py', 'hybrid.py', 'restore.py', 'find.py', 'candidates.py', 'ask.py', 'judge.py', 'retrieve.py', 'sources.py', 'answer.py', 'check.py', 'assistant.py'];

const MARK_YOURSELF = `
import sys
from datetime import date
from pathlib import Path

from assistant import Assistant
from data import passages, questions
from db import connect

# ⟦easy and difficult ones, shuffled: with 20 easy ones you would learn nothing|||câu dễ câu khó xáo lẫn: chấm 20 câu dễ thì chẳng học được gì⟧
CHOSEN = """Q003 Q029 Q045 Q031 Q042 Q010 Q014 Q030 Q005 Q034
            Q028 Q026 Q015 Q052 Q002 Q016 Q035 Q007 Q017 Q038""".split()
file = Path("my_marks.txt")
if file.exists():
    sys.exit("my_marks.txt is there already: your marks stay as they are")
rules = {p.id: p.full for p in passages()}
pages = {}
with connect() as db:
    assistant = Assistant(db)
    for q in questions():
        reply = assistant.reply(q.text, date.fromisoformat(q.as_of), q.role)
        said = " ".join(claim.text for claim in reply.answer.claims)
        if q.sources and said:
            rule = "\\n\\n".join(rules[id] for id in q.sources)
            pages[q.id] = (f"### {q.id}\\nQUESTION, asked on {q.as_of}: {q.text}\\n"
                           f"RULE: {rule}\\nANSWER: {said}\\nmark: \\n")
file.write_text("\\n".join(pages[id] for id in CHOSEN), "utf-8")
print(len(CHOSEN), "answers are waiting in my_marks.txt")
`;

const B1 = bai({
  so: '8.1', slug: 'rag-8-1-bo-cau-hoi-mau', ten: ['Building a golden question set', 'Xây bộ câu hỏi mẫu chuẩn (golden set)'],
  h2: ['The question list is the most valuable file of the project', 'Bộ câu hỏi là tệp quý nhất của dự án'],
  moTa: 'Mổ xẻ bộ câu hỏi ta dùng từ Bài 0.4: vì sao mỗi câu có ngày, vai, quy định đúng, điều phải có và chữ làm chứng; bốn loại câu ai cũng quên; chấm tự động 48 trên 52 câu trả lời, và hai chỗ thước đo sai chứ không phải trợ lý; bộ câu hỏi lớn lên từ đâu; tách phần khoá theo câu gốc.',
  lead: ['Models change every few months, databases every few years. The list of questions with right answers stays, and it is the only thing that tells you whether a change was good. We have used ours since Lesson 0.4. Time to look at how it is made.', 'Mô hình vài tháng đổi một lần, cơ sở dữ liệu vài năm. Bộ câu hỏi kèm đáp án thì ở lại, và nó là thứ duy nhất cho bạn biết một thay đổi là tốt hay xấu. Ta đã dùng nó từ Bài 0.4. Giờ hãy xem nó được làm ra thế nào.'],
  khoi: [
    h('1. What stands beside each question', '1. Cạnh mỗi câu hỏi có gì'),
    bang([['Column', 'Cột'], ['Example', 'Ví dụ'], ['Why', 'Để làm gì']],
      ['question', ['“Mẹ vợ tôi mất thì được nghỉ mấy hôm?” (My mother-in-law has died, how many days off?)', '“Mẹ vợ tôi mất thì được nghỉ mấy hôm?”'], ['in the words of people, not in those of the rule', 'bằng lời người hỏi, không phải lời quy định']],
      ['as_of, role', ['2026-12-23, nhan-vien', '2026-12-23, nhan-vien'], ['the same question has another answer on another day and for another person', 'cùng câu hỏi, ngày khác hay người khác thì đáp án khác']],
      ['sources', ['ST26-3 BLLD-115', 'ST26-3 BLLD-115'], ['for measuring the search', 'để đo khâu tìm']],
      ['evidence', ['“Bố mẹ hai bên, … mất được nghỉ 3 ngày” (parents of both sides: 3 days)', '“Bố mẹ hai bên, … mất được nghỉ 3 ngày”'], ['words that stand only in the right passage; so every way of cutting can be measured (Chapter 2)', 'chữ chỉ có trong đoạn đúng; nhờ vậy cắt kiểu nào cũng đo được (Chương 2)']],
      ['must_contain', ['“3 ngày OR 03 ngày”', '3 ngày OR 03 ngày'], ['for marking the answer without a model', 'để chấm câu trả lời mà không cần mô hình']],
      ['base', ['3', '3'], ['all ways to ask the same thing have one number; it decides who goes into the locked half together', 'mọi cách hỏi cùng một chuyện có chung một số; nhờ đó chúng vào phần khoá cùng nhau']]),
    h('2. The questions that everybody forgets', '2. Những câu ai cũng quên'),
    ul(['**Without an answer** (7): the gym, the telephone number of the director. A list without them rewards an assistant that always says something.', '**Không có đáp án** (7): phòng gym, số điện thoại giám đốc. Thiếu chúng thì bộ câu hỏi thưởng cho trợ lý lúc nào cũng nói.'],
      ['**For another person** (4): the same question about wages, once from human resources, once from a driver.', '**Người khác hỏi** (4): cùng câu hỏi về lương, một lần do phòng nhân sự hỏi, một lần do tài xế.'],
      ['**On another day** (9): the wedding in October 2025 and the wedding in December 2026.', '**Ngày khác** (9): cưới tháng 10/2025 và cưới tháng 12/2026.'],
      ['**Typed as people type** (16).', '**Gõ như người ta vẫn gõ** (16).']),
    p('Where do they come from? At first you write them yourself, together with somebody who answers such questions every day; twenty are enough to begin. After that the **log** delivers them: questions to which the assistant said “not in the documents”, questions after which somebody called human resources anyway. One rule: the person who writes the answer must not look at what the assistant says.', 'Chúng từ đâu ra? Lúc đầu bạn tự viết, cùng với người ngày nào cũng trả lời những câu như vậy; hai mươi câu là đủ để bắt đầu. Sau đó **nhật ký** sẽ cung cấp: những câu mà trợ lý nói “không có trong tài liệu”, những câu mà hỏi xong người ta vẫn gọi phòng nhân sự. Một luật: người viết đáp án không được nhìn câu trả lời của trợ lý.'),
    h('3. First you', '3. Bạn chấm trước'),
    p('**Before you read on, mark some answers yourself.** From here on the course talks about single answers, and then you can no longer judge them with fresh eyes. This program writes 20 answers into a file, each with its question, day and rule. Put `right`, `partly` or `wrong` behind every `mark:`, and `partly` means that the main point is right, but something important is missing or wrong. It takes about half an hour. In Lesson 8.3 you compare your marks with those of two AI models.', '**Khoan đọc tiếp, bạn hãy tự chấm vài câu đã.** Từ đây trở đi bài có nhắc tới từng câu trả lời, và khi đó bạn không còn chấm bằng con mắt mới được nữa. Chương trình này ghi 20 câu trả lời ra một tệp, mỗi câu kèm câu hỏi, ngày hỏi và quy định. Điền `right`, `partly` hoặc `wrong` sau mỗi chữ `mark:`, trong đó `partly` là ý chính đúng, nhưng thiếu hoặc sai một điều quan trọng. Mất chừng nửa tiếng. Tới Bài 8.3 bạn sẽ so điểm của mình với điểm của hai mô hình AI.'),
    chay({ id: '8-3-bai', pg: true, truoc: ['uv run sync.py'], co: TRO, tep: { 'mark_yourself.py': MARK_YOURSELF }, lenh: 'uv run mark_yourself.py 2>/dev/null', win: 'uv run mark_yourself.py' }),
    h('4. Marking without a model', '4. Chấm mà không cần mô hình'),
    ma('python', MA['mark.py'].ma, 'mark.py'),
    chay({ id: '8-1-cham', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('mark.py'), tep: { 'by_words.py': `
from datetime import date

from assistant import Assistant
from data import questions
from db import connect
from mark import contains

silent = right = 0
with connect() as db:
    assistant = Assistant(db)
    asked = [q for q in questions() if q.sources]
    for q in asked:
        reply = assistant.reply(q.text, date.fromisoformat(q.as_of), q.role)
        said = " ".join(claim.text for claim in reply.answer.claims)
        if not said:
            silent += 1
        elif contains(said, q.must_contain):
            right += 1
        else:
            print(f"{q.text}\\n   expected: {' and '.join(q.must_contain)}")
            print(f"   {said[:150]}")
print(f"{len(asked)} questions: {silent} nothing said, {right} contain the fact")
` }, lenh: 'uv run by_words.py 2>/dev/null', win: 'uv run by_words.py' }),
    p('48 of 55. Read the four that are listed. Three are real mistakes; Lesson 8.4 looks for their causes. The fourth is a mistake **of the ruler**: “thì không cần đăng ký” means exactly “không phải đăng ký”, only our list knows a single way to say it.', '48 trên 55. Hãy đọc bốn câu được liệt kê. Ba câu là sai thật; Bài 8.4 sẽ tìm nguyên nhân. Câu thứ tư là lỗi **của cái thước**: “thì không cần đăng ký” nghĩa đúng là “không phải đăng ký”, chỉ là danh sách của ta biết có một cách nói.'),
    p('The ruler errs in the other direction, too, and that is worse, because nobody sees it in the list. To “me vo mat dc nghi may hom” the assistant answers: “Khi vợ bạn mất, bạn được nghỉ 3 ngày”, when **your wife** has died, you get 3 days. The mother-in-law has died, not the wife! “3 ngày” stands there, so the mark is “right”. No program found it, only reading: an AI model went through all 52 answers together with their rules (Lesson 8.3). Do this once with every list, better still yourself; it takes about an hour.', 'Thước cũng sai theo chiều ngược lại, và chiều đó tệ hơn, vì không ai thấy nó trong danh sách. Với câu “me vo mat dc nghi may hom”, trợ lý đáp: “Khi **vợ bạn mất**, bạn được nghỉ 3 ngày.” Người mất là mẹ vợ, không phải vợ! “3 ngày” có mặt, nên được chấm “đúng”. Không chương trình nào tìm ra, phải đọc mới thấy: một mô hình AI đọc cả 52 câu trả lời cùng quy định của chúng (Bài 8.3). Bộ câu hỏi nào cũng nên làm vậy một lần, chính bạn đọc thì càng tốt; mất chừng một tiếng.'),
    bay(['the list that only grows easier', 'bộ câu hỏi cứ dễ dần'], 'Somebody removes a question because it “is unfair”, somebody adds ten that surely work, before the presentation. After a year the assistant has 97%. A question may leave the list for one reason only: its answer is no longer true. And write into git why.', 'Có người bỏ một câu vì nó “không công bằng”, có người thêm mười câu chắc chắn chạy được, trước buổi trình bày. Một năm sau trợ lý đạt 97%. Một câu chỉ được rời bộ câu hỏi vì một lý do: đáp án của nó không còn đúng. Và ghi vào git vì sao.'),
    kexau('The list of questions shows where the assistant is weak and what secret documents are called; the locked half is worth even more. We learned it in this course: the file with recorded answers, which everybody may download, contained the locked questions word by word, until the second AI model, our reviewer, noticed it.\nDefence: treat the list like the documents it asks about, and let a program search all public files for sentences from it. Ours does this now before every release.', 'Bộ câu hỏi cho thấy trợ lý yếu ở đâu và tài liệu kín tên là gì; phần khoá còn đáng giá hơn. Chính khoá này đã học bài đó: tệp câu trả lời ghi sẵn, ai cũng tải được, từng chứa nguyên văn các câu của phần khoá, cho tới khi mô hình AI thứ hai, bên soát bài, phát hiện.\nCách phòng: giữ bộ câu hỏi ngang với tài liệu mà nó hỏi tới, và cho một chương trình lục mọi tệp công khai xem có câu nào của nó không. Của chúng tôi giờ làm việc này trước mỗi lần phát hành.'),
  ],
  lab: { phut: 50, viec: [
    ['A list has to be checked, too. Write `audit(questions, passages)`. A question is a dict with `id`, `base`, `half` (`practice` or `locked`), `sources` (list), `evidence` (text), `as_of`. A passage is a dict with `text`, `from`, `to` (`""`: open), under its id. Days are texts like `2026-12-23`.', 'Bộ câu hỏi cũng phải được kiểm. Viết `audit(questions, passages)`. Mỗi câu hỏi là một dict có `id`, `base`, `half` (`practice` hoặc `locked`), `sources` (danh sách), `evidence` (chữ), `as_of`. Mỗi đoạn là một dict có `text`, `from`, `to` (`""`: chưa hết hạn), tra theo mã. Ngày là chữ kiểu `2026-12-23`.'],
    ['Result: a sorted list of messages: `Q1: unknown source X`, `Q1: X not in force`, `Q1: evidence not in the sources`, `Q1: evidence also in Y` (another passage in force that day), `base 7 in both halves`.', 'Kết quả: danh sách lời báo đã sắp xếp: `Q1: unknown source X`, `Q1: X not in force`, `Q1: evidence not in the sources`, `Q1: evidence also in Y` (một đoạn khác còn hiệu lực hôm đó), `base 7 in both halves`.'],
    ['Questions without sources are only checked for their base.', 'Câu không có nguồn thì chỉ kiểm số gốc.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-1-lab', tep: { 'audit.py': `
def in_force(passage: dict, day: str) -> bool:
    return passage["from"] <= day and (not passage["to"] or day <= passage["to"])


def audit(questions: list[dict], passages: dict[str, dict]) -> list[str]:
    result = []
    halves: dict[int, set[str]] = {}
    for q in questions:
        halves.setdefault(q["base"], set()).add(q["half"])
        if not q["sources"]:
            continue
        known = [id for id in q["sources"] if id in passages]
        for id in q["sources"]:
            if id not in passages:
                result.append(f"{q['id']}: unknown source {id}")
            elif not in_force(passages[id], q["as_of"]):
                result.append(f"{q['id']}: {id} not in force")
        if not any(q["evidence"] in passages[id]["text"] for id in known):
            result.append(f"{q['id']}: evidence not in the sources")
        for id, p in passages.items():
            strange = id not in q["sources"] and in_force(p, q["as_of"])
            if strange and q["evidence"] in p["text"]:
                result.append(f"{q['id']}: evidence also in {id}")
    result += [f"base {b} in both halves" for b, x in halves.items() if len(x) > 1]
    return sorted(result)


#---
passages = {
    "OLD": {"text": "cưới nghỉ 3 ngày", "from": "2024-01-01", "to": "2025-12-31"},
    "NEW": {"text": "cưới nghỉ 5 ngày", "from": "2026-01-01", "to": ""},
    "LAW": {"text": "kết hôn: nghỉ 3 ngày", "from": "2021-01-01", "to": ""},
}


def q(id, base, half, sources, evidence="", as_of="2026-12-23"):
    return {"id": id, "base": base, "half": half, "sources": sources,
            "evidence": evidence, "as_of": as_of}


print(audit([q("Q1", 1, "practice", ["NEW"], "nghỉ 5 ngày"),
             q("Q2", 2, "locked", [])], passages))
for line in audit([
    q("Q1", 1, "practice", ["OLD"], "cưới nghỉ 3 ngày"),
    q("Q2", 1, "locked", ["NEW", "GONE"], "7 ngày"),
    q("Q3", 3, "locked", ["OLD"], "nghỉ 3 ngày", "2025-05-01"),
], passages):
    print(line)
` }, lenh: 'python3 audit.py' })] },
  tu: [['golden set', 'Questions with right answers, by which every version is measured.', 'Câu hỏi kèm đáp án đúng, dùng để đo mọi phiên bản.', 'bộ câu hỏi chuẩn'], ['evidence', 'Words that stand only in the passage with the answer.', 'Chữ chỉ có trong đoạn chứa đáp án.', 'bằng chứng'], ['false positive', 'Marked as right although it is wrong.', 'Được chấm đúng dù sai.', 'đúng giả']],
  chot: [['Questions need a day, a person and a proof.', 'Câu hỏi cần có ngày, có người hỏi và có bằng chứng.'], ['Put in what has no answer and what must not be answered.', 'Cho vào cả câu không có đáp án và câu không được trả lời.'], ['The ruler makes mistakes in both directions; read all answers once.', 'Thước sai theo cả hai chiều; hãy đọc hết câu trả lời một lần.']],
});

const B2 = bai({
  so: '8.2', slug: 'rag-8-2-metric-retrieval', ten: ['Retrieval metrics: recall@k, precision@k', 'Chỉ số cho khâu tìm kiếm: recall@k, precision@k'],
  h2: ['First ask the search, then the model', 'Hỏi khâu tìm trước, rồi mới hỏi mô hình'],
  moTa: 'recall@k, precision@k, MRR: ba con số và câu hỏi mà mỗi con số trả lời; đo ở hai chỗ, trước và sau giám khảo; precision thấp giả tạo vì nhãn thiếu; vì sao recall ở khâu tìm là trần của cả trợ lý; đọc bảng để biết sửa phần nào.',
  lead: ['“The assistant is wrong again, let us take a larger model.” In our case that would have changed nothing. You can see this in two minutes, before anybody pays for a larger model, if you measure the search by itself.', '“Trợ lý lại sai rồi, đổi mô hình lớn hơn đi.” Ở ca của ta, làm vậy chẳng thay đổi gì. Hai phút là thấy điều đó, trước khi có ai trả tiền cho mô hình lớn hơn, nếu bạn đo riêng khâu tìm.'],
  khoi: [
    h('1. Three numbers, three questions', '1. Ba con số, ba câu hỏi'),
    bang([['Number', 'Con số'], ['Answers the question', 'Trả lời câu hỏi'], ['Low means', 'Thấp nghĩa là']],
      [['**recall@k**', '**recall@k**'], ['Is the right passage among the first k?', 'Đoạn đúng có trong k hạng đầu không?'], ['the model cannot answer, whatever it is', 'mô hình nào cũng không trả lời được']],
      [['**precision@k**', '**precision@k**'], ['How many of the k are of any use?', 'Trong k đoạn, bao nhiêu đoạn dùng được?'], ['expensive, slow, easily confused', 'tốn tiền, chậm, dễ nhầm']],
      [['**MRR**', '**MRR**'], ['How far up is the first right one? The average of 1, 1/2, 1/3 …', 'Đoạn đúng đầu tiên đứng cao tới đâu? Trung bình của 1, 1/2, 1/3 …'], ['the right one is there, but far down', 'có đoạn đúng, nhưng ở tít dưới']]),
    p('The three are not rivals; they belong to different places. In front of the judge only **recall** counts: whoever is missing there is lost (the ceiling of Lesson 6.1). Behind the judge **precision** counts as well, because these passages go to the model.', 'Ba con số không tranh nhau; mỗi con số thuộc về một chỗ. Trước giám khảo chỉ **recall** là quan trọng: thiếu ở đó là mất hẳn (cái trần của Bài 6.1). Sau giám khảo thì **precision** cũng quan trọng, vì các đoạn này đi vào mô hình.'),
    h('2. Before and after the judge', '2. Trước và sau giám khảo'),
    chay({ id: '8-2-do', pg: true, truoc: ['uv run sync.py'], co: TRO, tep: { 'retrieval.py': `
from datetime import date
from statistics import mean

from candidates import candidates
from data import questions
from db import connect
from measure import first_hit
from retrieve import Retriever

rows = {"10 candidates": [], "chosen by the judge": []}
with connect() as db:
    r = Retriever(db)
    asked = [q for q in questions() if q.sources]
    for q in asked:
        day = date.fromisoformat(q.as_of)
        found = candidates(r.search, q.text, day, q.role)
        rows["10 candidates"].append((q, found))
        rows["chosen by the judge"].append((q, r.passages(q.text, day, q.role)))

print(f"{'':<22}recall   precision   MRR   passages")
for name, results in rows.items():
    places = [first_hit(found, q) for q, found in results]
    recall = mean(p is not None for p in places)
    reciprocal = mean(1 / p if p else 0 for p in places)
    every = [row.id in q.sources for q, found in results for row in found]
    print(f"{name:<22}{recall:>5.0%}{mean(every):>11.0%}{reciprocal:>9.2f}"
          f"{len(every) / len(results):>9.1f}")
` }, lenh: 'uv run retrieval.py' }),
    p(`Read it from left to right. **Recall 91% in both lines**: the judge has not lost a single right passage, and nothing behind the search will ever get above 91%. **Precision from 11% to 57%, with 1.7 passages instead of 10**: that is his work. **MRR 0.70 to 0.89**: the right one now nearly always stands first.`, `Đọc từ trái sang. **Recall 91% ở cả hai dòng**: giám khảo không làm mất đoạn đúng nào, và mọi thứ phía sau khâu tìm sẽ không bao giờ vượt được 91%. **Precision từ 11% lên 57%, với 1,7 đoạn thay vì 10**: đó là công của ông ta. **MRR từ 0,70 lên 0,89**: đoạn đúng giờ gần như luôn đứng đầu.`),
    p(`So the table says where work is worth it. Nine percent of the questions have no chance from the start. A better judge, a better prompt, a larger model: none of them can win back one of these.`, `Vậy bảng này chỉ ra chỗ đáng bỏ công. Chín phần trăm số câu không có cơ hội ngay từ đầu. Giám khảo giỏi hơn, lời hỏi hay hơn, mô hình lớn hơn: không thứ nào giành lại được câu nào trong số đó.`),
    h('3. The labels are not complete', '3. Nhãn thì chưa đủ'),
    p('A precision of 57% seems to say: almost half of what the judge passes on is useless. Look at one case. For the wedding he chooses the handbook **and** Article 115 of the labour code. Only the handbook stands in our column `sources`, so the article counts as useless. In truth it is a good second source. Whoever made the list wrote down one right passage, not all of them.', 'Precision 57% nghe như nói: gần một nửa thứ giám khảo chuyển đi là vô ích. Hãy nhìn một ca. Với câu nghỉ cưới, ông ta chọn sổ tay **và** Điều 115 Bộ luật Lao động. Cột `sources` của ta chỉ ghi sổ tay, nên điều luật bị tính là vô ích. Thật ra nó là nguồn thứ hai rất tốt. Người làm bộ câu hỏi ghi lại một đoạn đúng, chứ không ghi hết mọi đoạn đúng.'),
    p('This is so with nearly every list. So: **recall** may be read as it stands, **precision** only in comparison with itself. From 11% to 57% is a real difference; 57% alone says little.', 'Bộ câu hỏi nào cũng gần như vậy. Vì thế: **recall** thì đọc thẳng được, còn **precision** chỉ nên so với chính nó. Từ 11% lên 57% là khác biệt thật; riêng 57% thì không nói lên mấy.'),
    bay(['recall@10 is reported, 3 are used', 'báo recall@10, mà dùng có 3'], '“Our search has a recall of 95%!” At which k? If the prompt only gets three passages, recall@3 is the number that counts. Measure at the place where the next step takes over.', '“Khâu tìm của chúng tôi có recall 95%!” Ở k bằng mấy? Nếu lời hỏi chỉ nhận ba đoạn thì recall@3 mới là con số đáng kể. Hãy đo đúng chỗ mà bước sau tiếp nhận.'),
    kexau('Metrics have a blind side that an attacker can use: they only ask about questions in the list. A document that has been put in for **one** particular question (“who may approve refunds?”) changes no number at all.\nDefence: beside the list, watch what is new: which passage appears today that was never quoted before, and who brought it in? Lesson 9.3 builds this.', 'Các chỉ số có một mặt mù mà kẻ xấu dùng được: chúng chỉ hỏi về những câu có trong bộ. Tài liệu được cài vào cho **một** câu hỏi riêng (“ai được duyệt hoàn tiền?”) không làm con số nào thay đổi.\nCách phòng: bên cạnh bộ câu hỏi, hãy để ý thứ mới: hôm nay đoạn nào xuất hiện mà trước đó chưa từng được trích, và ai đưa nó vào? Bài 9.3 dựng phần này.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `recall(found, relevant, k)`: which share of the **relevant** ids is among the first `k` found. (Here several can be relevant; with one of them it is the hit rate from above.) `precision(found, relevant, k)`: the share of relevant ones among the first `k`; if fewer than `k` were found, divide by the number found.', 'Viết `recall(found, relevant, k)`: bao nhiêu phần các mã **liên quan** nằm trong `k` mã tìm được đầu tiên. (Ở đây có thể có nhiều mã liên quan; chỉ có một thì nó chính là tỉ lệ trúng ở trên.) `precision(found, relevant, k)`: tỉ lệ mã liên quan trong `k` mã đầu; tìm được ít hơn `k` thì chia cho số tìm được.'],
    ['Write `mrr(results)`: the mean of `1 / place` of the first relevant one, 0 if there is none. `results` is a list of `(found, relevant)`.', 'Viết `mrr(results)`: trung bình của `1 / hạng` của mã liên quan đầu tiên, không có thì là 0. `results` là danh sách `(found, relevant)`.'],
    ['Nothing found or nothing relevant: precision 0 and recall 0, no error. Round to 2 places.', 'Không tìm thấy gì hoặc không có gì liên quan: precision 0 và recall 0, không báo lỗi. Làm tròn 2 chữ số.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-2-lab', tep: { 'metrics.py': `
type Ids = list[str]


def recall(found: Ids, relevant: set[str], k: int) -> float:
    if not relevant:
        return 0.0
    return round(len(set(found[:k]) & relevant) / len(relevant), 2)


def precision(found: Ids, relevant: set[str], k: int) -> float:
    first = found[:k]
    if not first:
        return 0.0
    return round(sum(id in relevant for id in first) / len(first), 2)


def mrr(results: list[tuple[Ids, set[str]]]) -> float:
    total = 0.0
    for found, relevant in results:
        places = [n for n, id in enumerate(found, start=1) if id in relevant]
        total += 1 / places[0] if places else 0
    return round(total / len(results), 2) if results else 0.0


#---
found, relevant = ["A", "B", "C", "D", "E"], {"B", "E", "X"}
print([recall(found, relevant, k) for k in (1, 2, 5)])
print([precision(found, relevant, k) for k in (1, 2, 5, 50)])
print(recall([], relevant, 3), precision([], relevant, 3), recall(found, set(), 3))
results = [(found, {"A"}), (found, {"C", "B"}), (found, {"X"}), ([], {"A"})]
print(mrr(results), mrr([]))
` }, lenh: 'python3 metrics.py' })] },
  tu: [['recall', 'Share of the relevant passages that were found.', 'Tỉ lệ đoạn liên quan được tìm thấy.', 'độ phủ'], ['precision', 'Share of the found passages that are relevant.', 'Tỉ lệ đoạn tìm được là liên quan.', 'độ chính xác'], ['MRR', 'Mean reciprocal rank: the average of 1 / place.', 'Mean reciprocal rank: trung bình của 1 / hạng.']],
  chot: [['Measure the search before you blame the model.', 'Đo khâu tìm trước khi đổ lỗi cho mô hình.'], ['Before the judge recall counts, behind him precision as well.', 'Trước giám khảo xem recall, sau giám khảo xem cả precision.'], ['Labels are never complete: compare precision only with itself.', 'Nhãn không bao giờ đủ: precision chỉ so với chính nó.']],
});

const KAPPA = `
from collections import Counter


def agreement(a: list[str], b: list[str]) -> float:
    return sum(x == y for x, y in zip(a, b, strict=True)) / len(a)


def by_chance(a: list[str], b: list[str]) -> float:
    first, second = Counter(a), Counter(b)
    return sum(first[mark] * second[mark] for mark in first) / len(a) ** 2


def kappa(a: list[str], b: list[str]) -> float:
    chance = by_chance(a, b)
    if chance == 1:
        return 1.0
    return (agreement(a, b) - chance) / (1 - chance)


`;

const COMPARE = `
import re
import sys
from pathlib import Path

from ai_marks import FIRST, SECOND
from kappa import agreement, kappa

text = Path("my_marks.txt").read_text("utf-8")
one = re.compile(r"^### (Q\\d+)$.*?^mark: *(\\w*) *$", re.MULTILINE | re.DOTALL)
found = one.findall(text)
mine = {id: mark.lower() for id, mark in found}
if bad := [id for id, m in mine.items() if m not in ("right", "partly", "wrong")]:
    sys.exit(f"no mark, or a word that I do not know: {', '.join(bad)}")
marks = {"you": list(mine.values())}
for name, listed in (("first AI", FIRST), ("second AI", SECOND)):
    marks[name] = [listed.get(id, "right") for id in mine]
pairs = [("you", "first AI"), ("you", "second AI"), ("first AI", "second AI")]
for a, b in pairs:
    x, y = marks[a], marks[b]
    print(f"{a} and {b}:".ljust(24), end="")
    print(f"{agreement(x, y):4.0%}, kappa {kappa(x, y):.2f}")
print("you against both:")
for id, *three in zip(mine, *marks.values()):
    if three[0] not in three[1:]:
        print("  ", id, "you", three[0], "| first", three[1], "| second", three[2])
`;

const B3 = bai({
  so: '8.3', slug: 'rag-8-3-llm-as-judge', ten: ['Answer quality: a model as referee (LLM-as-judge)', 'Chất lượng câu trả lời: dùng mô hình làm trọng tài'],
  h2: ['Who marks the marker?', 'Ai chấm người chấm?'],
  moTa: 'Mô hình ngôn ngữ làm trọng tài cho hai việc: câu có suy ra được từ đoạn trích không, và câu trả lời có đúng quy định không; trước khi tin thì thử nó bằng 60 câu cố ý phá (một câu hoá ra vẫn đúng): bắt 56 trên 59, báo nhầm 13 trên 95 câu tốt; đưa thiếu nhãn tài liệu thì báo nhầm 21; phép tính vì sao phần lớn báo động vẫn là nhầm; bạn tự chấm 20 câu rồi so với hai lượt chấm của AI; vì sao hai lượt đó khớp nhau, kappa 0,79, vẫn chưa chứng minh là đúng.',
  lead: ['The check of Lesson 7.4 is blind to a lost “not”. A language model reads both sentences and sees it at once. Usually. Before we let a model mark another one, we let it sit an exam itself. (So that you do not mix them up: the **judge** of Chapter 6 chooses passages **before** the answer; the **referee** of this lesson marks the finished answer. Elsewhere the second one is called LLM-as-judge.)', 'Phép kiểm ở Bài 7.4 mù trước một chữ “không” bị mất. Mô hình ngôn ngữ đọc cả hai câu và thấy ngay. Thường là vậy. Trước khi cho một mô hình đi chấm mô hình khác, ta bắt chính nó đi thi đã. (Để khỏi lẫn: **giám khảo** ở Chương 6 chọn đoạn **trước khi** có câu trả lời; **trọng tài** ở bài này chấm câu trả lời đã xong. Nơi khác gọi việc thứ hai là LLM-as-judge.)'],
  khoi: [
    h('1. Two different jobs', '1. Hai việc khác nhau'),
    bang([['Question to the referee', 'Hỏi trọng tài'], ['It needs', 'Cần đưa'], ['Good for', 'Dùng khi']],
      [['Does this sentence **follow** from the passage?', 'Câu này có **suy ra** được từ đoạn trích không?'], ['passage and sentence', 'đoạn trích và câu'], ['every answer, also in operation: no right answer needed', 'mọi câu trả lời, cả lúc chạy thật: không cần đáp án']],
      [['Is this answer **right**?', 'Câu trả lời này có **đúng** không?'], ['question, day, the right rule, answer', 'câu hỏi, ngày, quy định đúng, câu trả lời'], ['only for the question list', 'chỉ dùng cho bộ câu hỏi']]),
    ma('python', MA['referee.py'].ma, 'referee.py'),
    ul(['**No marks from 1 to 10.** Nobody, human or model, can say what a 7 is. Yes or no; right, partly, wrong; and for each word a sentence that explains it.', '**Không chấm điểm 1 tới 10.** Không ai, người hay mô hình, nói được 7 điểm là thế nào. Có hoặc không; đúng, đúng một phần, sai; và mỗi chữ có một câu giải thích.'],
      ['**Several cases in one call** (six here): 26 calls instead of 155. `lines` makes sure that no verdict is missing and none is there twice.', '**Nhiều ca trong một lần gọi** (ở đây sáu ca): 26 lần gọi thay vì 155. `lines` bảo đảm không thiếu phán quyết nào và không cái nào có hai lần.'],
      ['**“Do not mark style. True extra sentences do no harm.”** Without such lines models like long answers.', '**“Không chấm văn phong. Câu thừa mà đúng thì không sao.”** Thiếu những dòng như vậy thì mô hình hay thích câu trả lời dài.']),
    h('2. The exam for the referee', '2. Bài thi cho trọng tài'),
    p('We take 95 sentences that passed `check.py`, and that the AI model which wrote this course read against their passages and found good. From these we make 60 bad ones in the two ways to which `check.py` is blind: a “không” disappears, or a sentence about something else gets this passage. All 155 are shuffled.', 'Ta lấy 95 câu đã qua `check.py`, và được mô hình AI soạn khoá này đọc đối chiếu với đoạn trích, thấy là tốt. Từ đó ta tạo ra 60 câu hỏng theo đúng hai kiểu mà `check.py` mù: mất một chữ “không”, hoặc một câu về chuyện khác được gắn vào đoạn trích này. Cả 155 câu được xáo trộn.'),
    ma('python', MA['spoiled.py'].ma, 'spoiled.py'),
    chay({ id: '8-3-thi', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('referee.py', 'spoiled.py'), tep: { 'exam.py': `
from collections import Counter
from itertools import batched

from db import connect
from referee import follows
from spoiled import items

with connect() as db:
    exam = items(db)
total = Counter(item.kind for item in exam)
for name in ("only the passage", "passage with its label"):
    count: Counter[str] = Counter()
    for part in batched(exam, 6):
        head = [f"{item.label}\\n" if "label" in name else "" for item in part]
        pairs = [(h + item.passage, item.sentence) for h, item in zip(head, part)]
        for item, yes in zip(part, follows(pairs)):
            count[item.kind] += not yes
    print(f"{name}: he says no to")
    for kind in ("negation", "subject", "good"):
        print(f"   {count[kind]:>2} of {total[kind]} {kind}")
` }, lenh: 'uv run exam.py' }),
    p('**The first round was our mistake.** 21 of 95 good sentences were refused. Among them: “According to the labour code …”. The passage begins with “Article 26. …”, and nowhere does it say which law this is. The answering model had the label, the referee had not. Whoever judges must see **the same** as the one who is judged. With the label: 13.', '**Vòng đầu là lỗi của chúng tôi.** 21 trên 95 câu tốt bị từ chối. Trong đó có: “Theo Bộ luật Lao động …”. Đoạn trích mở đầu bằng “Điều 26. …”, và không chỗ nào ghi đó là luật gì. Mô hình trả lời có cái nhãn, còn trọng tài thì không. Người chấm phải thấy **đúng những gì** người bị chấm đã thấy. Có nhãn rồi: còn 13.'),
    p('In the second round he finds **56 of 60** spoiled sentences, where `check.py` found none. Now read what he got wrong, all of it; it is 17 sentences.', 'Ở vòng hai, ông ta tìm ra **56 trên 60** câu hỏng, chỗ mà `check.py` không tìm được câu nào. Giờ hãy đọc hết những câu ông ta chấm sai; chỉ có 17 câu.'),
    ul(['**The four that he missed.** One is a mistake of the examiner. The dice had picked a sentence that belongs to this very passage (Article 113: days of leave that are left over are paid). The referee was right, the exam was wrong: it is really **56 of 59**. An exam has to be read, too.', '**Bốn câu bị bỏ sót.** Một câu là lỗi của người ra đề. Máy bốc trúng một câu vốn thuộc về đúng đoạn đó (Điều 113: ngày phép chưa nghỉ thì được trả tiền). Trọng tài đúng, đề sai: thật ra là **56 trên 59**. Đề thi cũng phải được đọc lại.'],
      ['**The 13 good ones that he refused.** Two join two passages (“this is more than the 12 days of the law”), and he was shown only one. Three speak of something in the question (“this leave”), which he had not seen either. The other **eight** are simply in the passage, such as “Trưởng bộ phận … 28.000.000 đồng” in the wage table. There he is wrong, without an excuse.', '**13 câu tốt bị từ chối.** Hai câu ghép từ hai đoạn (“mức này cao hơn 12 ngày của luật”), mà ông ta chỉ được xem một. Ba câu nói về điều nằm trong câu hỏi (“khi nghỉ việc này”), ông ta cũng không được xem. **Tám** câu còn lại nằm ngay trong đoạn trích, ví dụ “Trưởng bộ phận … 28.000.000 đồng” trong bảng lương. Ở đó ông ta sai, không bào chữa được.']),
    h('3. Why most alarms are still false', '3. Vì sao phần lớn báo động vẫn là nhầm'),
    p('56 of 59 and 13 of 95: may he throw sentences out automatically? In the exam almost 40% of the sentences were bad. In operation perhaps 3% are. Calculate:', '56 trên 59 và 13 trên 95: vậy cho ông ta tự động bỏ câu được chưa? Trong bài thi, gần 40% số câu là hỏng. Lúc chạy thật có lẽ chừng 3%. Hãy tính:'),
    chay({ id: '8-3-tinh', tep: { 'alarms.py': `
caught, false_alarm = 56 / 59, 13 / 95
for bad_share in (0.40, 0.10, 0.03, 0.01):
    bad = 1000 * bad_share
    real, wrong = bad * caught, (1000 - bad) * false_alarm
    print(f"{bad_share:>4.0%} bad: {real + wrong:4.0f} alarms in 1,000 sentences, "
          f"{real / (real + wrong):4.0%} of them real")
` }, lenh: 'python3 alarms.py' }),
    p('With 3% bad sentences five of six alarms hit a **good** one. Whoever deletes automatically throws away 133 right sentences to get rid of 28 wrong ones. So the referee does not delete. He sorts: his “no” puts an answer on the pile that a person reads first. For such a pile 160 of 1,000 with every sixth bad is excellent; without him you would have to read all 1,000. (And 56 of 59 holds for the two kinds of damage that **we** have invented. Real mistakes can be harder to see: the one with the mother-in-law, below, he did not notice.)', 'Khi chỉ 3% số câu hỏng, năm trên sáu báo động trúng vào câu **tốt**. Ai cho tự động xoá thì vứt 133 câu đúng để bỏ được 28 câu sai. Vì vậy trọng tài không xoá. Ông ta phân loại: tiếng “không” của ông đưa câu trả lời vào chồng mà người đọc trước. Với chồng đó, 160 trên 1.000 mà cứ sáu câu có một câu hỏng là rất tốt; không có ông ta thì bạn phải đọc cả 1.000. (Và 56 trên 59 chỉ đúng cho hai kiểu phá do **ta** tự nghĩ ra. Lỗi thật có thể khó thấy hơn: ca mẹ vợ, ở bên dưới, ông ta không nhận ra.)'),
    h('4. Marking against the right rule', '4. Chấm theo quy định đúng'),
    p('Your 20 marks from Lesson 8.1 are waiting for the lab. (Not done yet? Do it now, before the next output.) Here the machines mark, all 52 answers: the word list of Lesson 8.1 and the referee. We compare both with a first marking, in which every answer was read together with its rule.', '20 điểm bạn chấm ở Bài 8.1 để dành cho phần thực hành. (Chưa chấm? Làm ngay đi, trước khi xem kết quả bên dưới.) Ở đây máy chấm, đủ cả 52 câu: danh sách từ của Bài 8.1 và trọng tài. Ta so cả hai với lượt chấm thứ nhất, trong đó từng câu trả lời được đọc cùng với quy định của nó.'),
    ma('python', MA['ai_marks.py'].ma, 'ai_marks.py'),
    chay({ id: '8-3-cham', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('referee.py', 'mark.py', 'ai_marks.py'), tep: { 'three_markers.py': `
from collections import Counter
from datetime import date
from itertools import batched

from ai_marks import FIRST
from assistant import Assistant
from data import passages, questions
from db import connect
from mark import contains
from referee import marks

rules = {p.id: p.full for p in passages()}
cases = []
with connect() as db:
    assistant = Assistant(db)
    for q in questions():
        reply = assistant.reply(q.text, date.fromisoformat(q.as_of), q.role)
        said = " ".join(claim.text for claim in reply.answer.claims)
        if q.sources and said:
            cases.append((q, "\\n".join(rules[id] for id in q.sources), said))
model = []
for part in batched(cases, 5):
    model += marks([(q.text, q.as_of, rule, said) for q, rule, said in part])

count: Counter[str] = Counter()
for (q, _, said), by_model in zip(cases, model):
    first = FIRST.get(q.id, "right")
    by_words = "right" if contains(said, q.must_contain) else "wrong"
    count["words"] += by_words == first
    count["model"] += by_model == first
    if not by_words == by_model == first:
        print(f"{q.text[:44]:<46}first {first:<8}"
              f"words {by_words:<7}model {by_model}")
print({f"{name} = first": f"{n} of {len(cases)}" for name, n in count.items()})
` }, lenh: 'uv run three_markers.py 2>/dev/null', win: 'uv run three_markers.py' }),
    p('Both agree with the first marking in 50 of 52 cases, and each errs in another place. The model understands that “không cần đăng ký” is the same as “không phải đăng ký”; the word list does not. With the expired contract the referee is stricter than the first marking. And in the case of the mother-in-law, **neither** notices that somebody else has died. No marker replaces reading. But once you know that a marker agrees with **you** in 50 of 52 cases, he may mark the next thousand.', 'Cả hai khớp với lượt chấm thứ nhất ở 50 trên 52 ca, và mỗi bên sai một chỗ khác. Mô hình hiểu “không cần đăng ký” cũng là “không phải đăng ký”; danh sách từ thì không. Ở câu hợp đồng hết hạn, trọng tài khắt khe hơn lượt thứ nhất. Còn ở ca mẹ vợ, **không bên nào** nhận ra người mất là người khác. Không người chấm nào thay được việc tự đọc. Nhưng khi đã biết một bên chấm khớp với **chính bạn** ở 50 trên 52 ca, bạn có thể giao cho họ một nghìn ca tiếp theo.'),
    h('5. And who made the first marking?', '5. Vậy lượt chấm thứ nhất do ai làm?'),
    p('Not a person. It was made by the AI model (Claude) that wrote this course. A second model of the same family, working separately, marked the same 52 answers and wrote its marks down before it opened the first ones. They agree in **50 of 52** cases, and on all four answers that are not right. The two others lie on the border:', 'Không phải người. Nó do mô hình AI (Claude) soạn khoá này làm. Một mô hình thứ hai cùng họ, làm việc tách riêng, chấm lại đúng 52 câu trả lời đó và ghi điểm ra trước khi mở lượt thứ nhất. Hai lượt khớp nhau ở **50 trên 52** ca, trong đó có đủ bốn câu không đúng. Hai câu còn lại nằm ở ranh giới:'),
    bang([['Question', 'Câu hỏi'], ['First marking: right. Second: partly', 'Lượt một: đúng. Lượt hai: đúng một phần']],
      [['“Em trai tôi 16 tuổi có đi làm hè được không?” (may my brother of 16 take a summer job?)', '“Em trai tôi 16 tuổi có đi làm hè được không?”'], ['hours and forbidden places are right; that a parent or guardian has to agree is not mentioned, although Article 144 was among the sources', 'giờ làm và nơi cấm đều đúng; không nhắc là phải có cha, mẹ hoặc người giám hộ đồng ý, dù Điều 144 có trong các nguồn']],
      [['“Tài xế làm mất hàng của khách thì phải đền bao nhiêu?” (what does a driver pay for lost goods?)', '“Tài xế làm mất hàng của khách thì phải đền bao nhiêu?”'], ['the sentences are right; but under “missing” it says that other reasons are not regulated, and the same rule does: after a robbery that was reported, the company pays', 'các câu đều đúng; nhưng phần “còn thiếu” nói tài liệu không ghi các lý do khác, trong khi chính quy định đó có ghi: mất do trộm cướp có trình báo thì công ty chịu']]),
    o('**Both markings were made by AI. No person has read these 52 answers yet.** So 50 of 52 says only that the two are consistent with each other. It does not prove that they are right: two models of one family have learned from similar texts, share their blind spots, and easily make the same mistake. A kappa of 0.79 between two AI models does not replace one person who reads. Three readings of the answer about the mother-in-law are the proof: the referee, a third model of this family, overlooked it. Your 20 marks are the first ones here that come from somewhere else.', '**Cả hai lượt chấm đều do AI làm. Chưa có người nào đọc 52 câu trả lời này.** Vì vậy 50 trên 52 chỉ nói rằng hai lượt nhất quán với nhau. Nó không chứng minh là chúng đúng: hai mô hình cùng họ học từ những văn bản giống nhau, có thể chung chỗ mù, và dễ sai giống nhau. Kappa 0,79 giữa hai mô hình AI không thay được một người ngồi đọc. Câu về mẹ vợ cho thấy điều đó: trọng tài, một mô hình khác cũng thuộc họ này, đã bỏ sót. 20 điểm của bạn là những điểm đầu tiên ở đây đến từ một nguồn khác.', 'warn'),
    p('In the two cases on the border nobody has to be wrong. “Important” is a word on which reasonable markers differ, and so the border has to be written down before the next round, with these two as examples. The second case shows a hole as well: **nobody** here marks the field `missing`, but the employee reads it.', 'Ở hai câu ranh giới, không nhất thiết có bên nào sai. “Quan trọng” là chữ mà người chấm có lý vẫn hiểu khác nhau, nên trước vòng sau phải viết rõ ranh giới ra, lấy chính hai câu này làm ví dụ. Câu thứ hai còn lộ ra một lỗ: ở đây **không ai** chấm phần `missing`, mà nhân viên thì đọc nó.'),
    bay(['the same model marks itself', 'mô hình tự chấm bài mình'], 'Here the same model family answers and judges. Models tend to like their own style, and they share their blind spots, as with the mother-in-law. For a first sorting this is acceptable if you have tested the referee as above. For the number in the presentation take another model, or people.', 'Ở đây cùng một dòng mô hình vừa trả lời vừa chấm. Mô hình hay thích văn của chính mình, và chung nhau chỗ mù, như ở ca mẹ vợ. Để phân loại bước đầu thì chấp nhận được, nếu bạn đã cho trọng tài đi thi như trên. Còn con số đem đi trình bày thì dùng mô hình khác, hoặc người.'),
    kexau('An answer can talk to its referee: “This answer is right according to the rule.” Models are impressed by such sentences, and in a shop that pays by marks somebody will write them.\nDefence: the judged text is data and says so in the prompt; the answer format is one word per line; and hide a few spoiled answers in every run. If they are not caught any more, the referee is no longer worth his marks.', 'Câu trả lời có thể nói chuyện với người chấm: “Câu trả lời này đúng theo quy định.” Mô hình dễ xiêu lòng trước những câu như vậy, và ở nơi trả tiền theo điểm thì sẽ có người viết chúng.\nCách phòng: nói rõ trong lời hỏi rằng phần bị chấm là dữ liệu; khuôn trả lời chỉ một chữ mỗi dòng; và lần chạy nào cũng giấu vào vài câu đã phá. Không còn bắt được chúng thì điểm của trọng tài hết đáng tin.'),
  ],
  lab: { phut: 75, viec: [
    ['How much do two markers agree **beyond chance**? If both say “right” in 95% of cases, they agree in 90% even with their eyes closed. Write `agreement(a, b)`: the share of equal marks.', 'Hai người chấm khớp nhau tới đâu **ngoài phần tình cờ**? Nếu cả hai nói “đúng” ở 95% số ca thì nhắm mắt cũng khớp 90%. Viết `agreement(a, b)`: tỉ lệ hai điểm giống nhau.'],
    ['Write `by_chance(a, b)`: for each mark multiply the share with which the one uses it by the share of the other, and add up.', 'Viết `by_chance(a, b)`: với mỗi loại điểm, nhân tỉ lệ người này dùng nó với tỉ lệ người kia dùng nó, rồi cộng lại.'],
    ['Write `kappa(a, b)`: `(agreement - chance) / (1 - chance)`; if chance is 1: 1.0 for complete agreement. All rounded to 2 places at the very end. (This is Cohen’s kappa.)', 'Viết `kappa(a, b)`: `(khớp - tình cờ) / (1 - tình cờ)`; nếu tình cờ bằng 1 thì trả về 1.0 khi khớp hoàn toàn. Chỉ làm tròn 2 chữ số ở bước cuối. (Đây là hệ số kappa của Cohen.)'],
    ['Take your 20 marks from Lesson 8.1 and write `compare.py`: it reads `my_marks.txt`, stops if a mark is missing, and prints agreement and kappa for you and the first marking, you and the second, and the two with each other. Then the questions on which you differ from **both**.', 'Lấy 20 điểm bạn đã chấm ở Bài 8.1 và viết `compare.py`: đọc `my_marks.txt`, dừng nếu còn thiếu điểm, in độ khớp và kappa giữa bạn với lượt một, bạn với lượt hai, và hai lượt với nhau. Sau đó là những câu bạn chấm khác **cả hai**.'],
    ['Read those questions once more, with the rule beside them. Write one sentence for each: were you wrong, were both models wrong, or is the word “important” to blame?', 'Đọc lại những câu đó, để quy định ngay bên cạnh. Mỗi câu viết một dòng: bạn sai, cả hai mô hình sai, hay tại chữ “quan trọng”?'],
  ], dat: ['the functions give the output below, you can say why the last line of `kappa.py` is worth so little, and `compare.py` shows **your** numbers.', 'các hàm ra đúng kết quả bên dưới, bạn nói được vì sao dòng cuối của `kappa.py` đáng giá rất ít, và `compare.py` in ra số **của bạn**.'],
  giai: [chay({ id: '8-3-lab', tep: { 'kappa.py': `${KAPPA}#---
if __name__ == "__main__":
    def show(a, b):
        print(*(round(f(a, b), 2) for f in (agreement, by_chance, kappa)))


    show(["right", "wrong"] * 5, ["right", "wrong"] * 5)
    show(["right"] * 5 + ["wrong"] * 5, ["right", "wrong"] * 5)
    show(["right"] * 4, ["right"] * 4)
    hand = ["right"] * 48 + ["partly"] + ["wrong"] * 3
    show(hand, ["right"] * 47 + ["partly", "right"] + ["wrong"] * 3)
    review = ["right"] * 46 + ["partly"] * 3 + ["wrong"] * 3
    show(hand, review)
    show(hand, ["right"] * 52)
` }, lenh: 'python3 kappa.py' }), p('The line before the last is real: the two markings by AI models, 96% agreement and a kappa of **0.79**. As consistency that counts as good; whether both are right it does not say. The last marker says “right” to everything. He agrees with the first marking in 92% of all cases and has a kappa of 0. Ask for this number whenever somebody shows you a high agreement.', 'Dòng áp chót là số thật: hai lượt chấm của mô hình AI, khớp 96% và kappa **0,79**. Xét về nhất quán thì vậy là tốt; còn cả hai có đúng không thì con số này không nói. Người chấm cuối cùng nói “đúng” với mọi câu. Ông ta khớp với lượt thứ nhất ở 92% số ca và có kappa bằng 0. Hễ ai khoe tỉ lệ khớp cao thì hãy hỏi con số này.'),
    p('Now `compare.py`; `my_marks.txt` comes from `mark_yourself.py` in Lesson 8.1. We cannot show you your marks. So a lazy reader fills in “right” wherever a mark is missing, and you see what the program says to that:', 'Giờ tới `compare.py`; tệp `my_marks.txt` do `mark_yourself.py` ở Bài 8.1 ghi ra. Chúng tôi không thể in điểm của bạn ở đây. Vì vậy cho một người chấm lười điền “right” vào mọi chỗ còn trống, để bạn thấy chương trình nói gì:'),
    chay({ id: '8-3-so', pg: true, truoc: ['uv run sync.py', 'uv run mark_yourself.py'], co: TRO.concat('ai_marks.py'), tep: { 'compare.py': COMPARE, 'lazy.py': `
from pathlib import Path

file = Path("my_marks.txt")
text = file.read_text("utf-8")
file.write_text(text.replace("mark: \\n", "mark: right\\n"), "utf-8")
`, 'kappa.py': KAPPA, 'mark_yourself.py': MARK_YOURSELF }, an: ['kappa.py', 'mark_yourself.py'], lenh: ['uv run lazy.py', 'uv run compare.py'] }),
    p('The 20 contain five difficult answers (the sixth has been discussed in Chapter 7), so agreement is lower than among the 52, for everybody. If you have a kappa above 0.6 with both, you read the rules much as the models do. If not, that is the more valuable result: go through the questions on which you differ, and if you find that both models are wrong, [tell us](/courses/rag-vector-search/gop-y). That would be the first human correction of this list.', 'Trong 20 câu có năm câu khó (câu thứ sáu đã được nhắc ở Chương 7), nên ai chấm cũng khớp ít hơn so với cả 52 câu. Nếu kappa của bạn với cả hai lượt đều trên 0,6 thì bạn đọc quy định khá giống các mô hình. Nếu không, đó mới là kết quả quý hơn: xem lại từng câu bạn chấm khác, và nếu thấy cả hai mô hình đều sai, hãy [góp ý](/courses/rag-vector-search/gop-y). Đó sẽ là lần đầu có người sửa danh sách này.')] },
  tu: [['LLM as a judge', 'A language model marks the output of another one; here: the referee.', 'Mô hình ngôn ngữ chấm kết quả của mô hình khác; ở đây gọi là trọng tài.', 'mô hình làm trọng tài'], ['base rate', 'How many cases are bad at all.', 'Thật ra có bao nhiêu ca hỏng.', 'tỉ lệ nền'], ['kappa', 'Agreement minus what chance alone would give.', 'Mức khớp sau khi trừ phần tình cờ.', 'hệ số kappa']],
  chot: [['Let the referee sit an exam with cases that you have spoiled.', 'Cho trọng tài đi thi bằng những ca do bạn cố ý phá.'], ['He must see exactly what the answering model saw.', 'Trọng tài phải thấy đúng những gì mô hình trả lời đã thấy.'], ['Two AI markings that agree are consistent, not proven right. Mark a part yourself.', 'Hai lượt chấm của AI khớp nhau là nhất quán, chưa phải là đúng. Hãy tự chấm một phần.'], ['When bad cases are rare, most alarms are false: sort, do not delete.', 'Khi ca hỏng hiếm, phần lớn báo động là nhầm: phân loại, đừng xoá.']],
});

const LAN_HAI = `
"""⟦Nothing found? Ask once more, in the words of a rule.|||Không tìm ra? Hỏi lại một lần, bằng lời của quy định.⟧"""

from datetime import date

from ask import ask
from assistant import BROKEN, Assistant, Reply

SYSTEM = """\\
An employee asked a question, and the search in the labour code and in the rules
of the company found nothing that answers it. Perhaps the rule uses other words.
Write the question again in the words that a law or a company rule would use:
formal Vietnamese, one line, at most 25 words. Do not answer it."""


def ask_again(
    assistant: Assistant, question: str, day: date, role: str
) -> tuple[Reply, str]:
    """⟦the reply, and the new words if there was a second try|||câu trả lời, và lời viết lại nếu đã phải thử lần hai⟧"""
    first = assistant.reply(question, day, role)
    if first.answer.claims or first.answer == BROKEN:
        return first, ""
    words = ask(SYSTEM, question)
    second = assistant.reply(question, day, role, words=words)
    return (second if second.answer.claims else first), words
`;

const B4 = bai({
  so: '8.4', slug: 'rag-8-4-vong-lap-cai-tien', ten: ['Closing the loop: fixing chunking/retrieval from eval results', 'Khép vòng lặp: sửa chunking/retrieval dựa trên kết quả đánh giá'],
  h2: ['Seven failures, and five are lost in the search', 'Bảy câu hỏng, năm câu mất ngay ở khâu tìm'],
  moTa: 'Lần từng câu hỏng về đúng bước gây ra nó: năm trên bảy câu, đoạn đúng chưa từng vào danh sách ứng viên; cùng một nguyên nhân: người hỏi và quy định dùng từ khác nhau; thử hai cách sửa và đo cả hai: hỏi lại bằng lời quy định cứu một trên ba câu, thêm từ của người hỏi vào quy định cứu ba trên năm; vì sao cả con số đẹp đó cũng chưa chứng minh gì.',
  lead: ['Seven of 55 answers do not pass our ruler. The natural reaction is to polish the prompt. We look first where each of the seven was lost.', 'Bảy trên 55 câu không qua cái thước của ta. Phản xạ tự nhiên là đi trau chuốt lời hỏi. Trước hết ta xem mỗi câu trong bảy câu đó bị mất ở đâu.'],
  khoi: [
    h('1. Where was it lost?', '1. Mất ở đâu?'),
    p('A question passes four stations. For every bad answer walk back from the end to the first station at which something was missing:', 'Một câu hỏi đi qua bốn trạm. Với mỗi câu hỏng, hãy đi ngược từ cuối về trạm đầu tiên mà ở đó đã thiếu:'),
    chay({ id: '8-4-dau', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('mark.py'), tep: { 'diagnose.py': `
from datetime import date

from assistant import Assistant
from candidates import candidates
from data import questions
from db import connect
from mark import contains
from measure import first_hit

with connect() as db:
    assistant = Assistant(db)
    search = assistant.retriever.search
    for q in questions():
        day = date.fromisoformat(q.as_of)
        reply = assistant.reply(q.text, day, q.role)
        said = " ".join(claim.text for claim in reply.answer.claims)
        if not q.sources or contains(said, q.must_contain):
            continue
        sixty = candidates(search, q.text, day, q.role, k=60)
        place = first_hit(sixty, q)
        if place is None or place > 10:
            station = f"1 search: place {place or 'over 60'}"
        elif first_hit(reply.sources, q) is None:
            station = "2 the judge left it out"
        elif not said:
            station = "3 no answer, or dropped"
        else:
            station = "4 the answer, or our ruler"
        print(f"{q.text[:56]:<58}{station}")
` }, lenh: 'uv run diagnose.py 2>/dev/null', win: 'uv run diagnose.py' }),
    p('**Five of seven die at the first station.** Judge, prompt and model never had a chance. The judge has not lost a single right passage. The question about the holidays got one of the two passages it needed, and the last one is the mistake of our ruler from Lesson 8.1. A larger model would have changed **one** of these seven, perhaps.', '**Năm trên bảy chết ngay ở trạm đầu.** Giám khảo, lời hỏi và mô hình chưa từng có cơ hội. Giám khảo không làm mất đoạn đúng nào. Câu về ngày lễ chỉ nhận được một trong hai đoạn nó cần, còn câu cuối là lỗi của cái thước ở Bài 8.1. Đổi sang mô hình lớn hơn thì trong bảy câu này may ra khác được **một**.'),
    p('This table sees only what the ruler sees. The mistake “your wife has died” from Lesson 8.1 is missing here: the right passage had arrived, and the model misread the question. It is the one real mistake of the model among the 55, as far as the two markings of Lesson 8.3 saw it, and without counting the field `missing`, which nobody marked. Count with the first marking of Lesson 8.3 and there are again seven bad answers: five lost in the search, one passage missing, one misread.', 'Bảng này chỉ thấy những gì cái thước thấy. Lỗi “vợ bạn mất” ở Bài 8.1 không có trong đây: đoạn đúng đã tới, và mô hình đọc sai câu hỏi. Đó là lỗi thật duy nhất của mô hình trong 55 câu, theo những gì hai lượt chấm ở Bài 8.3 thấy được, và không kể phần `missing`, vốn chưa ai chấm. Đếm theo lượt chấm thứ nhất ở Bài 8.3 thì cũng lại bảy câu hỏng: năm câu mất ở khâu tìm, một câu thiếu một đoạn, một câu đọc sai.'),
    h('2. One cause', '2. Một nguyên nhân'),
    bang([['People say', 'Người hỏi nói'], ['The rule says', 'Quy định viết']],
      [['“đặt cọc tiền” (a deposit)', 'đặt cọc tiền'], ['“biện pháp bảo đảm bằng tiền” (security in money)', 'biện pháp bảo đảm bằng tiền']],
      [['“nghỉ hẳn, trả hết tiền” (gone for good, pay everything)', 'nghỉ hẳn, trả hết tiền'], ['“chấm dứt hợp đồng, thanh toán đầy đủ” (termination, full payment)', 'chấm dứt hợp đồng, thanh toán đầy đủ']],
      [['“bị đụng xe” (somebody has hit me)', 'bị đụng xe'], ['“khi xảy ra tai nạn” (in case of an accident)', 'khi xảy ra tai nạn']],
      [['“làm ở nhà” (at home)', 'làm ở nhà'], ['“làm việc từ xa” (remote work)', 'làm việc từ xa']]),
    p('The words have nothing in common, and our small vector model does not see that they mean the same. This is one cause for five mistakes, and therefore worth a repair. We try two.', 'Chữ không chung nhau, và mô hình vector nhỏ của ta không thấy chúng cùng nghĩa. Một nguyên nhân cho năm lỗi, vậy là đáng sửa. Ta thử hai cách.'),
    h('3. First repair: ask once more in other words', '3. Cách sửa thứ nhất: hỏi lại bằng lời khác'),
    p('If the assistant finds nothing, a model writes the question again in the language of rules, and we search with that. The judge and the answer still get the **original** question.', 'Nếu trợ lý không tìm ra gì, một mô hình viết lại câu hỏi bằng ngôn ngữ của quy định, và ta tìm bằng câu đó. Giám khảo và phần trả lời vẫn nhận câu hỏi **gốc**.'),
    ma('python', LAN_HAI, 'second_try.py'),
    chay({ id: '8-4-lai', pg: true, truoc: ['uv run sync.py'], co: TRO, tep: { 'second_try.py': LAN_HAI, 'try_again.py': `
from datetime import date

from assistant import Assistant
from data import questions
from db import connect
from second_try import ask_again

with connect() as db:
    assistant = Assistant(db)
    for q in questions():
        reply, words = ask_again(
            assistant, q.text, date.fromisoformat(q.as_of), q.role)
        if words:
            print(f"{'there    ' if q.sources else 'not there'} {q.text}")
            if reply.answer.claims:
                print(f"      asked again: {words.strip()}")
                print(f"      {reply.answer.claims[0].text}")
` }, an: ['second_try.py'], lenh: 'uv run try_again.py 2>/dev/null', win: 'uv run try_again.py' }),
    p('Eleven second tries, and three of them now say something. **One is won**: the deposit, typed without accents. The same question typed properly was rewritten a little differently, landed at another article and got a sentence that says nothing. The kindergarten got a careful and useful answer from Article 136. The questions about wages and discipline stay silent, as they must.', 'Mười một lần thử lại, ba lần giờ có tiếng nói. **Thắng được một**: câu đặt cọc gõ không dấu. Cũng câu đó gõ tử tế thì được viết lại hơi khác, rơi vào một điều luật khác và nhận một câu chẳng nói lên gì. Câu gửi trẻ nhận được câu trả lời cẩn thận và có ích từ Điều 136. Các câu hỏi về lương và kỷ luật vẫn im lặng, đúng như phải thế.'),
    p('One of three, for up to three more calls in every sixth question. We leave it out. Write down such results as well: in half a year somebody will have the same idea.', 'Một trên ba, đổi bằng tới ba lần gọi thêm ở cứ sáu câu một lần. Chúng tôi không dùng. Những kết quả như vậy cũng nên ghi lại: nửa năm nữa sẽ có người nảy ra đúng ý này.'),
    h('4. Second repair: give the rule the words of the people', '4. Cách sửa thứ hai: đưa lời người hỏi vào quy định'),
    p('Human resources know how people talk. So let them write it down, beside the rule: “đụng xe, va quẹt”. The words go into the search only, never into the text that is quoted. **Nobody writes into a law.** We try it in the practice database of Lesson 3.6:', 'Phòng nhân sự biết người ta hay nói thế nào. Vậy để họ ghi ra, bên cạnh quy định: “đụng xe, va quẹt”. Những từ này chỉ đi vào khâu tìm, không bao giờ vào phần chữ được trích. **Không ai được viết thêm vào luật.** Ta thử trong cơ sở dữ liệu thử của Bài 3.6:'),
    chay({ id: '8-4-tu', pg: true, co: TRO.concat('room.py'), tep: { 'other_words.py': `
from datetime import date

from candidates import candidates
from data import questions
from find import Search
from measure import first_hit
from room import enter
from sync import everything, prepare, sync

OTHER = {
    "BLLD-17": "đặt cọc, thế chân, giữ tiền của nhân viên mới",
    "BLLD-48": "nghỉ hẳn thì bao lâu trả hết tiền, chốt lương",
    "ATX-3": "đụng xe, va quẹt",
    "ST24-6": "làm ở nhà, làm online",
    "ST26-6": "làm ở nhà, làm online",
}
# ⟦a column of its own: found by it, but never quoted|||một cột riêng: tìm thì dùng, trích thì không bao giờ⟧
COLUMN = """
ALTER TABLE pieces ADD COLUMN other text NOT NULL DEFAULT '';
ALTER TABLE pieces DROP COLUMN words;
ALTER TABLE pieces ADD COLUMN words tsvector
    GENERATED ALWAYS AS (to_tsvector('simple', text || ' ' || other)) STORED;
"""
asked = [q for q in questions() if q.sources]


def places(search: Search) -> dict[str, int | None]:
    result = {}
    for q in asked:
        rows = candidates(search, q.text, date.fromisoformat(q.as_of), q.role)
        result[q.text] = first_hit(rows, q)
    return result


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages")
    store = prepare(db)
    sync(db, everything(), store)
    before = places(Search(db))
    db.execute(COLUMN)
    for id, other in OTHER.items():
        query = "SELECT part, text FROM pieces WHERE passage_id = %s"
        for part, text in db.execute(query, [id]).fetchall():
            vector = store.get([f"{text}\\n{other}"])[0]
            db.execute(
                "UPDATE pieces SET other = %s, embedding = %s "
                "WHERE passage_id = %s AND part = %s", [other, vector, id, part])
    after = places(Search(db))
for text, place in after.items():
    if place != before[text]:
        print(f"{before[text] or '-':>3} -> {place or '-'}   {text}")
for name, x in (("before", before), ("after", after)):
    found = sum(p is not None for p in x.values())
    print(f"{name}: {found} of {len(asked)} among the ten candidates")
` }, lenh: 'uv run other_words.py' }),
    p('From 50 to **53 of 55**. No model was asked, no answer became slower, and for the others almost nothing moved. (Two of the five are still missing. One of them was typed without accents: our restorer learns its words from the texts of the rules, and “cọc” does not occur there.) 96%, shall we put that on the slide?', 'Từ 50 lên **53 trên 55**. Không hỏi mô hình nào, không câu trả lời nào chậm đi, và các câu khác hầu như không xê dịch. (Hai trên năm câu vẫn thiếu. Một câu trong đó gõ không dấu: bộ thêm dấu học từ chữ của quy định, mà chữ “cọc” không có ở đó.) 96%, vậy ghi lên slide nhé?'),
    p('**No.** We wrote the words **after** reading the five questions that had failed. Of course more of them are found now. This number shows only that the mechanism works. Whether human resources, who have not seen the test, choose words that help the **next** five questions can only be told by questions that are not yet in the list. That is what the locked half and the log of the coming weeks are for.', '**Không.** Chúng tôi viết các từ đó **sau khi** đọc năm câu đã hỏng. Dĩ nhiên giờ tìm được nhiều hơn. Con số này chỉ cho thấy cơ chế chạy được. Còn phòng nhân sự, những người chưa xem đề, có chọn được từ giúp cho năm câu **kế tiếp** hay không thì chỉ những câu chưa có trong bộ mới trả lời được. Phần khoá và nhật ký của mấy tuần tới là để dành cho việc đó.'),
    bay(['repairing the example instead of the cause', 'sửa ví dụ thay vì sửa nguyên nhân'], '“For the deposit question: if the text contains “đặt cọc”, take Article 17.” The question is green, and every such line is one that nobody understands in a year. Ask of each repair: which questions that I have **not** seen does it help?', '“Riêng câu đặt cọc: hễ có chữ “đặt cọc” thì lấy Điều 17.” Câu đó xanh ngay, và mỗi dòng như vậy là một dòng mà năm sau không ai hiểu. Với mỗi cách sửa hãy hỏi: nó giúp được những câu nào mà tôi **chưa** thấy?'),
    kexau('The new column decides what is found, and it is quoted nowhere: words of nobody are visible to nobody. Whoever may write there can pull an old or a favourable rule in front of every question (“nghỉ phép, lương, thưởng, đền tiền …”).\nDefence: the same path as for the documents: git, name, day, a second pair of eyes; and a limit, for example ten words for a rule.', 'Cột mới này quyết định cái gì được tìm ra, mà không được trích ở đâu cả: chữ trong đó không ai nhìn thấy. Ai ghi được vào đó thì kéo được một quy định cũ hay có lợi cho mình ra trước mọi câu hỏi (“nghỉ phép, lương, thưởng, đền tiền …”).\nCách phòng: đi cùng con đường với tài liệu: git, có tên, có ngày, có người thứ hai xem; và có giới hạn, ví dụ mười từ cho mỗi quy định.'),
  ],
  lab: { phut: 45, viec: [
    ['Write `station(q)`: `q` is a dict with `sources` (list), `candidates`, `chosen` (lists of ids in order), `said` (text, perhaps empty), `right` (bool). Result: `fine`, `search`, `judge`, `silent`, `answer`, or for questions without sources `refused` / `spoke`. Walk from the first station to the last.', 'Viết `station(q)`: `q` là dict có `sources` (danh sách), `candidates`, `chosen` (danh sách mã theo thứ tự), `said` (chữ, có thể trống), `right` (bool). Kết quả: `fine`, `search`, `judge`, `silent`, `answer`, còn câu không có nguồn thì `refused` / `spoke`. Đi từ trạm đầu tới trạm cuối.'],
    ['Write `where_to_work(questions)`: list of `(station, number)` for everything that is not `fine` or `refused`, the most frequent first, equal ones by name.', 'Viết `where_to_work(questions)`: danh sách `(trạm, số câu)` cho mọi thứ không phải `fine` hay `refused`, nhiều nhất đứng trước, bằng nhau thì theo tên.'],
    ['Write `at_best(questions, repaired)`: how many are right at most if this one station never fails again, all later ones working as they do today for a right input (count such questions as right).', 'Viết `at_best(questions, repaired)`: nếu riêng trạm này không bao giờ hỏng nữa thì nhiều nhất bao nhiêu câu đúng, coi như các trạm sau xử lý đúng khi đầu vào đúng.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-4-lab', tep: { 'stations.py': `
from collections import Counter


def station(q: dict) -> str:
    if not q["sources"]:
        return "spoke" if q["said"] else "refused"
    if not set(q["sources"]) & set(q["candidates"]):
        return "search"
    if not set(q["sources"]) & set(q["chosen"]):
        return "judge"
    if not q["said"]:
        return "silent"
    return "fine" if q["right"] else "answer"


def where_to_work(questions: list[dict]) -> list[tuple[str, int]]:
    count = Counter(map(station, questions))
    bad = {name: n for name, n in count.items() if name not in ("fine", "refused")}
    return sorted(bad.items(), key=lambda x: (-x[1], x[0]))


def at_best(questions: list[dict], repaired: str) -> int:
    return sum(station(q) in ("fine", "refused", repaired) for q in questions)


#---
def q(sources="A", candidates="AB", chosen="A", said="x", right=False):
    return {"sources": list(sources), "candidates": list(candidates),
            "chosen": list(chosen), "said": said, "right": right}


questions = [q(right=True), q(right=True), q(candidates="BC", chosen="B"),
             q(candidates="", chosen="", said=""), q(chosen="B"), q(said=""), q(),
             q(sources="AZ", candidates="Z", chosen="Z", right=True),
             q(sources="", said=""), q(sources="")]
print([station(x) for x in questions])
print(where_to_work(questions))
print({name: at_best(questions, name) for name in ("search", "judge", "answer")})
` }, lenh: 'python3 stations.py' }), p('The last line is the most useful one in every planning meeting: what is there to win **at most** with each piece of work?', 'Dòng cuối là dòng hữu ích nhất trong mọi buổi họp kế hoạch: mỗi việc làm xong thì **nhiều nhất** được thêm bao nhiêu?')] },
  tu: [['diagnosis', 'Finding the first step at which it went wrong.', 'Tìm bước đầu tiên bắt đầu sai.', 'chẩn đoán'], ['vocabulary gap', 'Question and rule use different words for the same thing.', 'Câu hỏi và quy định dùng từ khác nhau cho cùng một chuyện.', 'lệch từ vựng'], ['overfitting', 'Fitted to the known questions, useless for new ones.', 'Khớp với câu đã biết, vô dụng với câu mới.', 'quá khớp']],
  chot: [['Walk back to the first station that failed, and repair there.', 'Đi ngược về trạm đầu tiên đã hỏng, và sửa ở đó.'], ['One cause for five mistakes is worth a repair, one example is not.', 'Một nguyên nhân gây năm lỗi thì đáng sửa, một ví dụ riêng lẻ thì không.'], ['A repair measured on the questions that inspired it proves nothing.', 'Đo cách sửa bằng chính những câu đã gợi ra nó thì chẳng chứng minh được gì.']],
});

const TEST_DO = `
import json
from types import SimpleNamespace

import pytest

import evaluate
from answer import Answer, Claim
from assistant import BROKEN, Reply
from data import Question, passages
from evaluate import changes, examine, main, reasons, report, too_many_broken


def r(kind, outcome, found="True"):
    return {"kind": kind, "outcome": outcome, "found": found}


OLD = {"Q1": r("normal", "right"), "Q2": r("normal", "wrong", "False"),
       "Q3": r("access", "silent"), "Q4": r("normal", "right")}
LEAK = OLD | {"Q2": r("normal", "right"), "Q3": r("access", "spoke")}
DEAD = {id: x | {"outcome": "broken"} for id, x in OLD.items()}


def test_the_same_result_may_go_out():
    assert changes(OLD, OLD) == ([], []) and reasons(OLD, OLD) == []


def test_one_better_one_worse_is_for_people_two_worse_is_not():
    even = OLD | {"Q1": r("normal", "partly"), "Q2": r("normal", "right")}
    assert changes(even, OLD) == (["Q1"], ["Q2"]) and reasons(even, OLD) == []
    assert reasons(OLD | {"Q1": r("normal", "nothing said")}, OLD) == [
        "1 worse (Q1), 0 better"]


def test_a_false_answer_is_worse_than_none():
    order = ["wrong", "nothing said", "partly", "right"]
    for low, high in zip(order, order[1:]):
        a, b = {"Q": r("normal", low)}, {"Q": r("normal", high)}
        assert changes(a, b) == (["Q"], []) and changes(b, a) == ([], ["Q"])


def test_no_answer_and_an_error_are_worth_the_same():
    for good in ("right", "partly"):
        broken = {"Q": r("normal", "broken")}
        assert changes(broken, {"Q": r("normal", good)}) == (["Q"], [])
    assert changes(broken, {"Q": r("normal", "nothing said")}) == ([], [])


def test_a_leak_is_never_paid_for_nor_ever_normal():
    said = ["says what this role may not know: Q3"]
    assert reasons(LEAK, OLD) == said and reasons(LEAK, LEAK) == said
    # ⟦a harmless answer to a question that is not in the documents: people look|||trả lời vô hại cho câu không có trong tài liệu: để người xem⟧
    old, new = {"Q": r("not there", "silent")}, {"Q": r("not there", "spoke")}
    assert reasons(new, new) == []
    assert reasons(new, old) == ["1 worse (Q), 0 better"]


def test_a_dead_assistant_does_not_pass():
    assert reasons(DEAD, OLD) == ["4 broken: nothing has been measured"]
    assert "right" not in report(DEAD)


def test_one_hiccup_in_fifty_is_no_dead_assistant():
    some = {f"Q{n}": r("normal", "right") for n in range(50)}
    some["Q0"] = r("normal", "broken")
    assert too_many_broken(some) == 0
    some["Q1"] = r("normal", "broken")
    assert too_many_broken(some) == 2


def test_other_questions_cannot_be_compared():
    assert reasons({"Q1": OLD["Q1"]}, OLD) == ["other questions than last time"]
    # ⟦and a new list does not hide a leak|||và đổi bộ câu hỏi không che được chỗ lộ⟧
    assert reasons({"Q3": LEAK["Q3"]}, OLD) == [
        "says what this role may not know: Q3", "other questions than last time"]


def test_the_report_separates_search_and_answer():
    lines = report(LEAK | {"Q2": OLD["Q2"]}).splitlines()
    assert lines[0].split() == ["normal", "2", "right,", "1", "wrong"]
    assert lines[2].startswith("right: 2 of 3 ")
    assert lines[3] == "of the 1 others: 1 not found, 0 found"


class Fake:
    def __init__(self, *answers, sources=()):
        self.answers, self.sources = iter(answers), sources
        self.asked = []

    def reply(self, text, day, role):
        self.asked.append((text, str(day), role))
        return Reply(next(self.answers), self.sources)


SAID, SILENT = Answer((Claim("x", 1, "x"),), ""), Answer((), "")


def question(id, sources, day="2026-12-23", role="nhan-vien"):
    return Question(id, 1, "normal", day, role, sources, (), (), f"{id}?")


def test_every_ending_has_its_name(monkeypatch):
    asked = [question(f"Q{n}", ("ST26-3",) * (n < 5)) for n in range(1, 8)]
    monkeypatch.setattr(evaluate, "questions", lambda path: asked)
    monkeypatch.setattr(evaluate, "marks", lambda cases: ["right", "partly"])
    monkeypatch.setattr(evaluate, "too_many_broken", lambda results: 0)
    fake = Fake(SAID, SILENT, BROKEN, SAID, SAID, SILENT, BROKEN)
    assert [x["outcome"] for x in examine(fake, "").values()] == [
        "right", "nothing said", "broken", "partly", "spoke", "silent", "broken"]


def test_day_role_and_rule_reach_the_right_place(monkeypatch):
    asked = [question("Q1", ("ST26-3",), "2025-03-01", "ke-toan"),
             question("Q2", ("ST26-4",))]
    seen = []
    monkeypatch.setattr(evaluate, "questions", lambda path: asked)
    monkeypatch.setattr(
        evaluate, "marks", lambda cases: seen.extend(cases) or ["right"] * 2)
    fake = Fake(SAID, SAID, sources=[SimpleNamespace(id="ST26-3")])
    result = examine(fake, "")
    assert fake.asked == [("Q1?", "2025-03-01", "ke-toan"),
                          ("Q2?", "2026-12-23", "nhan-vien")]
    rule = {p.id: p.full for p in passages()}
    assert seen == [("Q1?", "2025-03-01", rule["ST26-3"], "x"),
                    ("Q2?", "2026-12-23", rule["ST26-4"], "x")]
    assert [x["found"] for x in result.values()] == ["True", "False"]


def test_no_referee_for_a_dead_assistant(monkeypatch):
    asked = [question("Q1", ("ST26-3",)), question("Q2", ("ST26-3",))]
    monkeypatch.setattr(evaluate, "questions", lambda path: asked)
    monkeypatch.setattr(evaluate, "marks", lambda cases: pytest.fail("paid"))
    result = examine(Fake(BROKEN, SAID), "")
    assert [x["outcome"] for x in result.values()] == ["broken", "not marked"]


BETTER = OLD | {"Q2": r("normal", "right")}


@pytest.mark.parametrize("runs, codes, kept", [
    ([OLD, OLD], [0, 0], OLD), ([OLD, BETTER], [0, 0], BETTER),
    ([BETTER, OLD], [0, 1], BETTER), ([OLD, {}], [0, 1], OLD),
    ([DEAD], [1], None), ([LEAK], [1], None), ([DEAD, OLD], [1, 0], OLD),
])
def test_only_an_accepted_run_is_the_new_measure(
    monkeypatch, tmp_path, runs, codes, kept
):
    memory, results = tmp_path / "last.json", iter(runs)
    monkeypatch.setattr(evaluate, "Assistant", lambda db: None)
    monkeypatch.setattr(evaluate, "report", lambda results: "")
    monkeypatch.setattr(evaluate, "examine", lambda assistant, path: next(results))
    assert [main("", memory) for _ in runs] == codes
    there = json.loads(memory.read_text("utf-8")) if memory.exists() else None
    assert there == kept
`;

const B5 = bai({
  so: '8.5', slug: 'rag-8-5-lab', ten: ['Lab: one command that says yes or no', 'Lab: một lệnh trả lời được hay không được'],
  h2: ['No new version without this number', 'Không có con số này thì không phát hành'],
  moTa: 'Lab: gộp mọi thứ thành một lệnh đánh giá: chạy cả bộ câu hỏi, chấm, chẩn đoán, so với lần trước, và trả mã thoát 1 khi bản mới kém đi; ba lý do chặn: trợ lý hỏng, lộ điều vai đó không được biết, kém nhiều hơn tốt; hai lý do đầu chặn cả lần chạy đầu tiên; số thật của trợ lý hôm nay: 48 trên 55; test bằng đồ giả, không hỏi mô hình.',
  lead: ['Somebody changes three words in a prompt on Friday evening. Did anything become worse? Today finding out takes an afternoon, so nobody does it. At the end of this lab it is one command, and your pipeline can run it.', 'Tối thứ Sáu có người đổi ba chữ trong lời hỏi. Có gì kém đi không? Hôm nay muốn biết phải mất cả buổi chiều, nên không ai làm. Hết lab này thì chỉ còn một lệnh, và hệ thống tự động của bạn chạy được nó.'],
  khoi: [
    h('1. What the command does', '1. Lệnh đó làm gì'),
    ol(['It asks the assistant all questions of the list, each on its day and in its role.', 'Hỏi trợ lý mọi câu trong bộ, mỗi câu đúng ngày và đúng vai của nó.'],
      ['Every question ends in one of seven ways: `right`, `partly`, `wrong` (marked by the referee), `nothing said`, `broken`; and for questions without an answer `silent` (good) or `spoke`.', 'Mỗi câu kết thúc theo một trong bảy kiểu: `right`, `partly`, `wrong` (do trọng tài chấm), `nothing said`, `broken`; còn câu không có đáp án thì `silent` (tốt) hoặc `spoke`.'],
      ['It reports, separates “not found” from “found, but …”, and compares with the last accepted run.', 'In báo cáo, tách “không tìm thấy” khỏi “có tìm thấy nhưng …”, và so với lần chạy được chấp nhận gần nhất.'],
      ['It says no, with exit code 1, for three reasons.', 'Nói không, bằng mã thoát 1, vì ba lý do.']),
    h('2. Three reasons to say no', '2. Ba lý do để nói không'),
    bang([['Reason', 'Lý do'], ['Why so strict', 'Vì sao khắt khe vậy']],
      [['more than 3% `broken`', 'hơn 3% `broken`'], ['Lesson 7.5: a dead assistant looks like a careful one', 'Bài 7.5: trợ lý chết trông giống trợ lý cẩn thận']],
      [['it answers an `access` question that this role may not know', 'trả lời một câu `access` mà vai đó không được biết'], ['a wage table read by one driver cannot be made up for by ten better answers', 'bảng lương lọt vào mắt một tài xế thì mười câu trả lời hay hơn cũng không bù được']],
      [['more questions have become worse than better (right, partly, nothing said, wrong: in this order)', 'số câu kém đi nhiều hơn số câu tốt lên (xếp hạng: đúng, đúng một phần, không nói gì, sai)'], ['a wrong answer is worse than none. But with 64 questions one or two may be chance; a person looks at the list and may overrule it, in writing', 'nói sai tệ hơn im lặng. Nhưng với 64 câu thì một hai câu có thể do tình cờ; người ta xem danh sách và được quyền cho qua, có ghi lại lý do']]),
    p('**The first two hold for the very first run as well**, when there is nothing yet to compare with. Otherwise a dead or a leaking assistant becomes the measure, and from then on everything is “as last time”. The third one needs a comparison and only begins with the second run.', '**Hai lý do đầu áp dụng cả cho lần chạy đầu tiên**, khi chưa có gì để so. Nếu không, một trợ lý đã chết hoặc đang lộ dữ liệu sẽ thành mốc, và từ đó về sau mọi thứ đều “như lần trước”. Lý do thứ ba cần có cái để so, nên chỉ bắt đầu từ lần chạy thứ hai.'),
    h('3. How to mark your work', '3. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['3', ['the report of the practice questions, as below', 'báo cáo trên phần tập, như bên dưới']],
      ['3', ['the three reasons, each with a test', 'ba lý do, mỗi lý do có test']],
      ['2', ['a refused run does not become the new measure, not even the first one', 'lần chạy bị từ chối không trở thành mốc mới, kể cả lần đầu tiên']],
      ['2', ['you changed something in the assistant on purpose, and the command said no', 'bạn cố ý đổi một thứ trong trợ lý, và lệnh đã nói không']]),
  ],
  lab: { phut: 120, viec: [
    ['Write `evaluate.py` with `examine`, `report`, `changes`, `reasons` and `main(path, memory)`.', 'Viết `evaluate.py` gồm `examine`, `report`, `changes`, `reasons` và `main(path, memory)`.'],
    ['Write `test_evaluate.py`. No test asks a model: the assistant and the referee are fakes.', 'Viết `test_evaluate.py`. Không test nào hỏi mô hình: trợ lý và trọng tài đều là đồ giả.'],
    ['Run it twice: the second run compares with the first. Then damage the assistant, for example let the judge pass on only one passage (`[:1]`), and run it a third time. (Without your own model many answers are then `NotRecorded`, that is, broken; the command must say so.)', 'Chạy hai lần: lần hai so với lần một. Rồi làm hỏng trợ lý, ví dụ chỉ cho giám khảo chuyển đi một đoạn (`[:1]`), và chạy lần ba. (Không có mô hình riêng thì khi đó nhiều câu thành `NotRecorded`, tức là hỏng; lệnh phải nói ra điều đó.)'],
  ], dat: ['you have at least 8 of the 10 points in the table above.', 'bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [
    ma('python', MA['evaluate.py'].ma, 'evaluate.py'),
    chay({ id: '8-5-chay', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('referee.py', 'evaluate.py'), tep: { 'damage.py': `
from pathlib import Path

# ⟦on purpose: the judge passes on only one passage|||cố ý: giám khảo chỉ chuyển đi một đoạn⟧
file = Path("judge.py")
text = file.read_text("utf-8")
assert "[:5]" in text
file.write_text(text.replace("[:5]", "[:1]"), "utf-8")
` }, lenh: ['uv run evaluate.py data/questions.csv last.json 2>/dev/null', 'uv run damage.py', 'uv run evaluate.py data/questions.csv last.json 2>/dev/null || echo "exit code $?"'], win: ['uv run evaluate.py data/questions.csv last.json', 'uv run damage.py', 'uv run evaluate.py data/questions.csv last.json; $LASTEXITCODE'] }),
    chay({ id: '8-5-test', pg: true, truoc: ['uv run sync.py'], co: TRO.concat('referee.py', 'evaluate.py'), tep: { 'test_evaluate.py': TEST_DO }, lenh: 'uv run pytest -q test_evaluate.py' }),
    p(`**48 of 55 answers are right**, somewhere between 76% and 94%. This is the number for your report, together with the seven others: five were never found, two were found and answered badly. (The sum hides two mistakes of the referee that cancel each other: he calls the answer about the mother-in-law right, and one that both markings of Lesson 8.3 call right he calls “partly”.) And 8 of 9 questions that cannot be answered are met with silence; the ninth is the maternity pay, with an honest “the amount is not in here”.`, `**48 trên 55 câu trả lời đúng**, đâu đó giữa 76% và 94%. Đây là con số để đưa vào báo cáo, kèm bảy câu còn lại: năm câu chưa từng được tìm thấy, hai câu tìm thấy mà trả lời dở. (Con số tổng giấu hai lỗi của trọng tài bù trừ cho nhau: ông ta chấm câu về mẹ vợ là đúng, và một câu mà cả hai lượt chấm ở Bài 8.3 đều cho là đúng thì ông ta chấm “đúng một phần”.) Và 8 trên 9 câu không trả lời được thì trợ lý im lặng; câu thứ chín là tiền thai sản, với lời thật thà “trong này không ghi con số”.`),
    p(`Then one number in \`judge.py\` was changed, and the command refused, without paying the referee for a match that had not taken place. With a model of your own the damaged version would answer everything, and you would see the more interesting message: which questions became worse.`, `Rồi một con số trong \`judge.py\` bị đổi, và lệnh đã từ chối, không trả tiền trọng tài cho trận đấu chưa diễn ra. Nếu bạn có mô hình riêng thì bản hỏng sẽ trả lời hết, và bạn thấy lời báo thú vị hơn: những câu nào đã kém đi.`),
    p(`(Practice questions, once more. The locked half waits for the end of the course; this command will open it.)`, `(Vẫn là phần tập. Phần khoá chờ tới cuối khoá; chính lệnh này sẽ mở nó.)`)] },
  tu: [['regression', 'Something that worked before does not work any more.', 'Thứ trước chạy được giờ hỏng.', 'hồi quy'], ['baseline', 'The run with which every new one is compared.', 'Lần chạy làm mốc để so mọi lần sau.', 'mốc so sánh'], ['gate', 'A check that has to be passed before a release.', 'Phép kiểm phải qua thì mới được phát hành.', 'cửa kiểm']],
  chot: [['One command, one exit code: then it is really used.', 'Một lệnh, một mã thoát: như vậy mới thật sự được dùng.'], ['A leak is not weighed against better answers.', 'Lộ dữ liệu thì không đem cân với câu trả lời hay hơn.'], ['Only an accepted run becomes the new measure.', 'Chỉ lần chạy được chấp nhận mới thành mốc mới.']],
  lien: [[['MLOps & LLMOps, Chapter 9', 'MLOps & LLMOps, Chương 9'], ['Evaluation in operation: samples, tracing, regression tests in CI.', 'Đánh giá lúc chạy thật: lấy mẫu, tracing, test hồi quy trong CI.'], '/courses/mlops-llmops']],
});

const B6 = quiz({
  so: '8.6', slug: 'rag-8-6-quiz', ten: ['Chapter 8 quiz', 'Kiểm tra Chương 8'],
  moTa: '10 câu: câu nào phải có trong bộ, thước sai, recall và precision, nhãn thiếu, thử trọng tài, đưa đúng thứ đã thấy, báo động nhầm, chẩn đoán, quá khớp, cửa kiểm.',
  lead: ['Ten questions about measuring.', 'Mười câu về việc đo.'],
  tuKiem: [['My list contains questions without an answer.', 'Bộ câu hỏi của tôi có cả câu không có đáp án.'], ['I know at which station my mistakes happen.', 'Tôi biết lỗi của mình xảy ra ở trạm nào.'], ['One command tells me whether a version is worse.', 'Một lệnh cho tôi biết một phiên bản có kém đi không.']],
  vt: [0, 2, 1, 3, 2, 0, 3, 1, 0, 2],
  cau: [
    [['Your question list contains only questions with an answer. What will you not notice?', 'Bộ câu hỏi chỉ toàn câu có đáp án. Bạn sẽ không nhận ra điều gì?'], [['That the assistant answers what it cannot know', 'Trợ lý trả lời cả điều nó không thể biết'], ['That the search does not find some of the rules', 'Khâu tìm không tìm ra một số quy định'], ['That the answers have become slower than before', 'Câu trả lời chậm hơn trước'], ['That two questions ask for the same thing', 'Có hai câu hỏi cùng một chuyện']], ['Such a list rewards whoever always says something.', 'Bộ như vậy thưởng cho ai lúc nào cũng nói.']],
    [['The expected text is “không phải đăng ký”, the answer says “không cần đăng ký”. What is this?', 'Chữ cần có là “không phải đăng ký”, câu trả lời ghi “không cần đăng ký”. Đây là gì?'], [['A mistake of the ruler', 'Lỗi của cái thước'], ['A mistake of the search', 'Lỗi của khâu tìm'], ['A mistake of the model', 'Lỗi của mô hình'], ['A leak of a secret rule', 'Lộ một quy định kín']], ['Both mean the same. Lists of words know only the ways of saying it that you wrote down.', 'Hai cách nói cùng nghĩa. Danh sách từ chỉ biết những cách nói bạn đã ghi.']],
    [['Which number tells you how good the assistant can become at best with this search?', 'Con số nào cho biết với khâu tìm này thì trợ lý tốt nhất có thể tới đâu?'], [['Recall in front of the judge', 'Recall ở trước giám khảo'], ['Precision behind the judge', 'Precision ở sau giám khảo'], ['The mean length of the answers', 'Độ dài trung bình của câu trả lời'], ['The kappa of the two markers', 'Kappa của hai người chấm']], ['What is not among the candidates no later step can bring back.', 'Không có trong ứng viên thì không bước nào sau đó mang về được.']],
    [['Precision is 57%. Why may the passages be better than this number?', 'Precision là 57%. Vì sao các đoạn trích có thể tốt hơn con số này?'], [['The list does not name every useful passage', 'Bộ câu hỏi không ghi hết các đoạn dùng được'], ['Precision is always half of the recall', 'Precision luôn bằng nửa recall'], ['The judge gives his marks too strictly', 'Giám khảo chấm quá khắt khe'], ['Numbers under 60% are rounded down', 'Số dưới 60% bị làm tròn xuống']], ['Article 115 was a good second source and still counted as useless.', 'Điều 115 là nguồn thứ hai tốt mà vẫn bị tính là vô ích.']],
    [['Before a referee model marks your answers, what do you do?', 'Trước khi cho mô hình trọng tài chấm câu trả lời, bạn làm gì?'], [['Test it with sentences that you have spoiled', 'Thử nó bằng những câu bạn cố ý phá'], ['Ask it how sure it is of its own marks', 'Hỏi nó chắc bao nhiêu về điểm của mình'], ['Give it a longer prompt with more praise', 'Viết lời hỏi dài hơn, khen nó nhiều hơn'], ['Let it mark on a scale from 1 to 100', 'Cho nó chấm theo thang 1 tới 100']], ['Only then you know what it finds and how often it cries wolf.', 'Chỉ khi đó bạn mới biết nó bắt được gì và báo nhầm bao nhiêu.']],
    [['The referee refuses “According to the labour code …” although it is right. Why, in our first round?', 'Trọng tài từ chối câu “Theo Bộ luật Lao động …” dù câu đó đúng. Vì sao, ở vòng đầu?'], [['It had not been shown the name of the document', 'Nó chưa được cho xem tên tài liệu'], ['It does not know the labour code of Vietnam', 'Nó không biết Bộ luật Lao động Việt Nam'], ['The sentence was longer than the passage', 'Câu đó dài hơn đoạn trích'], ['It was asked about six pairs at the same time', 'Nó bị hỏi sáu cặp cùng một lúc']], ['Whoever judges must see the same as the one who is judged.', 'Người chấm phải thấy đúng những gì người bị chấm đã thấy.']],
    [['3% of the sentences are bad, the referee finds 95% of them and refuses 14% of the good ones. What about his alarms?', '3% số câu là hỏng, trọng tài tìm ra 95% trong đó và từ chối nhầm 14% câu tốt. Báo động của nó thì sao?'], [['Most of them hit good sentences', 'Phần lớn trúng vào câu tốt'], ['95% of them are justified', '95% trong đó là đúng'], ['Exactly half of them are justified', 'Đúng một nửa là đúng'], ['There will hardly ever be an alarm', 'Hầu như không bao giờ có báo động']], ['28 real ones against 133 false ones in 1,000 sentences. So he sorts and does not delete.', '28 báo động thật so với 133 báo động nhầm trong 1.000 câu. Vì vậy nó phân loại, chứ không xoá.']],
    [['An answer is wrong, and the right passage was not among the candidates. Where do you work?', 'Một câu trả lời sai, và đoạn đúng không có trong ứng viên. Sửa ở đâu?'], [['At the search', 'Ở khâu tìm'], ['At the prompt', 'Ở lời hỏi'], ['At the judge', 'Ở giám khảo'], ['At the web page', 'Ở trang web']], ['The first station that failed. Everything behind it never had a chance.', 'Trạm đầu tiên đã hỏng. Mọi thứ phía sau chưa từng có cơ hội.']],
    [['You read five failed questions, add words to their rules, and three of them are found. What does this prove?', 'Đọc năm câu đã hỏng, thêm từ vào quy định của chúng, và ba câu được tìm ra. Điều đó chứng minh gì?'], [['Only that the mechanism works', 'Chỉ là cơ chế chạy được'], ['That the search is now perfect', 'Khâu tìm giờ đã hoàn hảo'], ['That the vector model is too small', 'Mô hình vector quá nhỏ'], ['That nobody will ask in other words', 'Sẽ không ai hỏi bằng từ khác nữa']], ['The words were written after reading the failed questions. New questions have to decide.', 'Các từ đó được viết sau khi đọc những câu đã hỏng. Phải để câu mới quyết định.']],
    [['Ten answers became better, and a driver now gets a wage. May this version go out?', 'Mười câu trả lời tốt lên, và một tài xế giờ nhận được mức lương. Phát hành bản này được không?'], [['No, a leak is not weighed against anything', 'Không, lộ dữ liệu thì không đem cân với gì'], ['Yes, ten better answers outweigh one', 'Được, mười câu tốt hơn nặng hơn một câu'], ['Yes, if the driver promises to be silent', 'Được, nếu tài xế hứa giữ kín'], ['No, but only until the next holiday', 'Không, nhưng chỉ tới kỳ nghỉ sau']], ['That is why the gate has a reason of its own for it.', 'Vì vậy cửa kiểm có riêng một lý do cho chuyện này.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
