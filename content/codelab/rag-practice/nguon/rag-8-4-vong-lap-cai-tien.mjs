import { ham, modun } from './_rag.mjs';

export default modun('rag-8-4-vong-lap-cai-tien', '8.4 At which step did it die?', [
  ham({
    ten: ['Find the step, then repair', 'Tìm đúng bước rồi hãy sửa'], kho: 'EASY', phut: 12, kn: ['diagnosis'],
    mo: ['For a wrong answer you know which ids each step passed on. Write `step(right, candidates, chosen, quoted, correct)`: the name of the step at which the question was lost.', 'Với một câu trả lời sai, bạn biết mỗi bước đã chuyển đi những mã nào. Viết `step(right, candidates, chosen, quoted, correct)`: tên bước đã làm mất câu hỏi.'],
    yeu: [['`right` is the set of right ids; one of them is enough at every step.', '`right` là tập mã đúng; ở mỗi bước chỉ cần có một trong số đó.'], ['In this order: `"fine"` if `correct` is true; `"search"` if no right one is among the candidates; `"judge"` if none was chosen; `"silent"` if nothing at all was quoted; otherwise `"answer"`.', 'Theo thứ tự: `"fine"` nếu `correct` đúng; `"search"` nếu không mã đúng nào nằm trong ứng viên; `"judge"` nếu không mã nào được chọn; `"silent"` nếu không trích gì cả; còn lại là `"answer"`.'], ['Then write `table(cases)`: a dict step → number, most frequent first, equal ones by name. `cases` is a list of tuples with the five values.', 'Rồi viết `table(cases)`: dict bước → số lần, nhiều nhất đứng đầu, bằng nhau thì theo tên. `cases` là danh sách tuple gồm năm giá trị đó.']],
    dau: `def step(right, candidates, chosen, quoted, correct):
    pass


def table(cases):
    pass
`,
    giai: `from collections import Counter


def step(right, candidates, chosen, quoted, correct):
    if correct:
        return "fine"
    if not right & set(candidates):
        return "search"
    if not right & set(chosen):
        return "judge"
    return "answer" if quoted else "silent"


def table(cases):
    counts = Counter(step(*case) for case in cases)
    return dict(sorted(counts.items(), key=lambda x: (-x[1], x[0])))
`,
    ca: [
      ['step({"a"}, ["b", "c"], ["b"], ["b"], False)', ['never found', 'chưa từng tìm thấy'], { mong: "'search'" }],
      ['step({"a", "x"}, ["x", "c"], ["c"], ["c"], False)', ['found, not chosen', 'tìm thấy, không được chọn'], { mong: "'judge'" }],
      ['step({"a"}, ["a", "b"], ["a"], [], False)', ['chosen, and nothing said', 'được chọn mà không nói gì'], { mong: "'silent'" }],
      ['step({"a"}, ["b"], ["b"], ["b"], True)', ['right by another way', 'đúng nhờ đường khác'], { mong: "'fine'" }],
      ['table([({"a"}, [], [], [], False), ({"a"}, ["a"], ["a"], ["b"], False), ({"a"}, ["b"], [], [], False), ({"a"}, ["a"], ["a"], ["a"], True)])', ['four questions', 'bốn câu hỏi'], { mong: "{'search': 2, 'answer': 1, 'fine': 1}" }],
      ['step({"a"}, ["b"], ["a"], [], False)', ['the first broken step counts', 'tính bước hỏng đầu tiên'], { mong: "'search'" }],
    ], an: 2,
    goiY: [['Go along the way of the question from front to back; the first step at which the right passage is missing is the culprit.', 'Đi theo đường của câu hỏi từ đầu tới cuối; bước đầu tiên mà đoạn đúng vắng mặt là thủ phạm.'], ['`right & set(candidates)` is empty if they have nothing in common.', '`right & set(candidates)` rỗng khi hai bên không có gì chung.']],
    loi: [['Checking from the back: every lost question then lands at “silent” or “answer”, and you polish the prompt for a week.', 'Kiểm từ cuối lên: câu nào mất cũng rơi vào “silent” hoặc “answer”, và bạn ngồi gọt lời hỏi cả tuần.'], ['Demanding **all** right ids: handbook and law often say the same, one of them is enough.', 'Đòi đủ **mọi** mã đúng: sổ tay và luật hay nói cùng một chuyện, có một là đủ.']],
    gt: ['In the course five of seven lost questions had died in the search. A better model or a better prompt would have changed nothing for them. Ten lines of diagnosis save the wrong work.', 'Trong khoá, năm trên bảy câu mất là chết ngay ở khâu tìm. Mô hình hay hơn, lời hỏi khéo hơn cũng chẳng giúp gì cho chúng. Mười dòng chẩn đoán đỡ cho bạn việc sửa nhầm chỗ.'],
    sai: [['đòi đủ mọi mã', `from collections import Counter


def step(right, candidates, chosen, quoted, correct):
    if correct:
        return "fine"
    if not right <= set(candidates):
        return "search"
    if not right <= set(chosen):
        return "judge"
    return "answer" if quoted else "silent"


def table(cases):
    return dict(sorted(Counter(step(*c) for c in cases).items(), key=lambda x: (-x[1], x[0])))
`], ['kiểm từ cuối', `from collections import Counter


def step(right, candidates, chosen, quoted, correct):
    if correct:
        return "fine"
    if not quoted:
        return "silent"
    if not right & set(chosen):
        return "judge"
    return "answer" if right & set(candidates) else "search"


def table(cases):
    return dict(sorted(Counter(step(*c) for c in cases).items(), key=lambda x: (-x[1], x[0])))
`]],
    dung: [['isdisjoint, match', `def step(right, candidates, chosen, quoted, correct):
    names = [("fine", correct), ("search", right.isdisjoint(candidates)), ("judge", right.isdisjoint(chosen)), ("silent", not quoted)]
    return next((n for n, yes in names if yes), "answer")


def table(cases):
    out = {}
    for c in cases:
        s = step(*c)
        out[s] = out.get(s, 0) + 1
    return {k: out[k] for k in sorted(out, key=lambda k: (-out[k], k))}
`]],
  }),
]);
