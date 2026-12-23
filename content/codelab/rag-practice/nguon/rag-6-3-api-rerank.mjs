import { ham, modun } from './_rag.mjs';

export default modun('rag-6-3-api-rerank', '6.3 Read the verdict of the judge', [
  ham({
    ten: ['Numbers out of a talkative answer', 'Lấy số ra từ câu trả lời dài dòng'], kho: 'MEDIUM', phut: 18, kn: ['json', 'defensive reading'],
    mo: ['You ask a language model which of `n` numbered passages help, best first, and want a JSON list like `[3, 1]`. It answers `Here is my choice: [3, 1]` or puts the list into a Markdown code block. Write `chosen(answer, n)`: the list of numbers, at most five.', 'Bạn hỏi mô hình ngôn ngữ trong `n` đoạn đánh số, đoạn nào giúp được, tốt nhất đứng đầu, và muốn nhận một danh sách JSON như `[3, 1]`. Nó trả lời `Here is my choice: [3, 1]`, hoặc đặt danh sách vào một khối mã Markdown. Viết `chosen(answer, n)`: danh sách số, nhiều nhất năm số.'],
    yeu: [['Take the part from the first `[` to the last `]`. No list at all, or not valid JSON: `ValueError`.', 'Lấy phần từ dấu `[` đầu tới dấu `]` cuối. Không có danh sách, hoặc JSON hỏng: `ValueError`.'], ['Numbers that are not from 1 to `n`, and anything that is not a whole number, are thrown out; doubles, too.', 'Số không nằm trong 1 tới `n`, và mọi thứ không phải số nguyên, thì bỏ; số lặp cũng bỏ.'], ['`[]` is a valid answer: none of them helps.', '`[]` là câu trả lời hợp lệ: không đoạn nào giúp được.']],
    dau: `import json


def chosen(answer, n):
    return json.loads(answer)
`,
    giai: `import json


def chosen(answer, n):
    start, end = answer.find("["), answer.rfind("]")
    if start < 0 or end < start:
        raise ValueError("no list in the answer")
    said = json.loads(answer[start:end + 1])      # JSONDecodeError is a ValueError
    # type(x) is int: True would also pass isinstance(x, int)
    good = [x for x in said if type(x) is int and 1 <= x <= n]
    return list(dict.fromkeys(good))[:5]
`,
    ca: [
      ['chosen("[3, 1]", 10)', ['as ordered', 'đúng như đã dặn'], { mong: '[3, 1]' }],
      ['chosen("Here is my choice:\\n```json\\n[2]\\n```\\nGood luck!", 3)', ['talkative', 'dài dòng'], { mong: '[2]' }],
      ['chosen("[]", 10)', ['none helps', 'không đoạn nào'], { mong: '[]' }],
      ['chosen("None of them helps.", 10)', ['no list', 'không có danh sách'], { nem: 'ValueError' }],
      ['chosen("[11, 0, -1, 4, 4, \\"2\\", 2.5, true]", 10)', ['invented numbers and other things', 'số bịa và những thứ khác'], { mong: '[4]' }],
      ['chosen("[1, 2, 3, 4, 5, 6, 7]", 7)', ['too many', 'quá nhiều'], { mong: '[1, 2, 3, 4, 5]' }],
      ['chosen("[1, 2", 5)', ['cut off', 'bị cắt giữa chừng'], { nem: 'ValueError' }],
    ], an: 3,
    goiY: [['`find` and `rfind` give the first and the last place of a sign, or -1.', '`find` và `rfind` cho vị trí đầu và vị trí cuối của một ký tự, hoặc -1.'], ['Sort out in two steps: first what is a whole number from 1 to `n`, then doubles.', 'Lọc hai bước: trước hết là số nguyên từ 1 tới `n`, sau đó bỏ số lặp.']],
    loi: [['Treating “no list” as an empty list: a broken judge then looks like “nothing helps”, and the assistant falls silent.', 'Coi “không có danh sách” như danh sách rỗng: giám khảo hỏng trông như “không đoạn nào giúp được”, và trợ lý im bặt.'], ['Not checking the range: number 11 of ten passages ends as an IndexError in front of the user, and number 0 becomes the last passage.', 'Không kiểm khoảng: số 11 trong mười đoạn thành IndexError ngay trước mặt người dùng, còn số 0 thì thành đoạn cuối cùng.']],
    gt: ['A number cannot lie as well as an id can: whatever comes back is one of our passages, or it is thrown out. An error is raised only when we have not understood the judge; then the retriever takes the order of the search (Lesson 6.4).', 'Con số khó nói dối hơn mã: trả về gì thì cũng là một trong các đoạn của ta, hoặc bị bỏ. Chỉ báo lỗi khi ta không hiểu giám khảo nói gì; lúc đó khâu lấy đoạn dùng lại thứ tự của khâu tìm (Bài 6.4).'],
    sai: [['không có danh sách thì trả rỗng', `import json


def chosen(answer, n):
    a, b = answer.find("["), answer.rfind("]")
    if a < 0:
        return []
    said = json.loads(answer[a:b + 1])
    return list(dict.fromkeys(x for x in said if type(x) is int and 1 <= x <= n))[:5]
`], ['nhặt số bằng regex', `import re


def chosen(answer, n):
    if "[" not in answer or "]" not in answer:
        raise ValueError
    return list(dict.fromkeys(int(x) for x in re.findall(r"\\d+", answer) if 1 <= int(x) <= n))[:5]
`], ['không kiểm khoảng', `import json


def chosen(answer, n):
    a, b = answer.index("["), answer.rindex("]")
    return list(dict.fromkeys(x for x in json.loads(answer[a:b + 1]) if type(x) is int))[:5]
`]],
    dung: [['regex tìm khối', `import json
import re


def chosen(answer, n):
    m = re.search(r"\\[.*\\]", answer, re.S)
    if not m:
        raise ValueError("list")
    out = []
    for x in json.loads(m[0]):
        if isinstance(x, int) and not isinstance(x, bool) and 0 < x <= n and x not in out:
            out.append(x)
    return out[:5]
`]],
  }),
]);
