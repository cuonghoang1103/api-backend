import { ham, modun } from './_agents.mjs';

export default modun('agt-10-3-xay-eval', '10.3 What a number says', [
  ham({
    ten: ['Better, or just lucky?', 'Tốt hơn, hay chỉ gặp may?'], kho: 'MEDIUM', phut: 18, kn: ['binomial', 'math.comb'],
    mo: ['An agent does each job right with the probability `p`, independently. Write `at_least(k, n, p)`: the probability that at least `k` of `n` jobs are right. Then `surprising(before, after, n)`.', 'Một agent làm đúng mỗi việc với xác suất `p`, độc lập với nhau. Viết `at_least(k, n, p)`: xác suất có ít nhất `k` trên `n` việc đúng. Rồi viết `surprising(before, after, n)`.'],
    yeu: [['Exactly i right ones: `comb(n, i) * p**i * (1 - p)**(n - i)`. Round the sum to 4 digits.', 'Đúng i việc: `comb(n, i) * p**i * (1 - p)**(n - i)`. Làm tròn tổng còn 4 chữ số.'], ['`surprising`: suppose nothing has changed, so that the agent is still as good as `before / n`. `True` if a result of at least `after` then has a probability below 0.05.', '`surprising`: giả sử chẳng có gì thay đổi, tức agent vẫn giỏi như `before / n`. Trả `True` nếu khi đó xác suất đạt ít nhất `after` nhỏ hơn 0,05.']],
    dau: `from math import comb


def at_least(k, n, p):
    pass


def surprising(before, after, n):
    pass
`,
    giai: `from math import comb


def at_least(k, n, p):
    ways = (comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k, n + 1))
    return round(sum(ways), 4)


def surprising(before, after, n):
    return at_least(after, n, before / n) < 0.05
`,
    ca: [
      ['at_least(15, 16, 0.85)', ['15 or more of 16 with 85%', 'từ 15 trên 16 với 85%'], { mong: '0.2839' }],
      ['surprising(13, 15, 16)', ['13 before, 15 after: no proof', 'trước 13, sau 15: chưa phải bằng chứng'], { mong: 'False' }],
      ['surprising(130, 150, 160)', ['the same shares, ten times as many jobs', 'cùng tỉ lệ, gấp mười số việc'], { mong: 'True' }],
      ['[float(at_least(*x)) for x in ((0, 5, 0.3), (1, 1, 0.5), (3, 3, 1.0))]', ['the edges', 'các trường hợp biên'], { mong: '[1.0, 0.5, 1.0]' }],
      ['surprising(8, 13, 16), surprising(8, 11, 16)', ['a big step and a small one', 'một bước lớn và một bước nhỏ'], { mong: '(True, False)' }],
    ], an: 2,
    goiY: [['“At least k” means k, k + 1, … up to n, both included.', '“Ít nhất k” là k, k + 1, … tới n, tính cả hai đầu.'], ['`surprising` is one line if `at_least` is right.', '`at_least` đúng thì `surprising` chỉ còn một dòng.']],
    loi: [['`range(k, n)`: the best case, all right, is missing.', '`range(k, n)`: thiếu mất trường hợp tốt nhất, đúng hết.'], ['Asking only for **exactly** `after`: any single result is rare, so everything would look surprising.', 'Chỉ hỏi **đúng bằng** `after`: kết quả cụ thể nào cũng hiếm, nên cái gì cũng thành bất ngờ.']],
    gt: ['This is a rough test: `before` was itself only one throw of the dice, and jobs are not really independent. It is good enough to stop you from celebrating 13 → 15. What convinces more: more jobs, several runs of each, and reading what has failed.', 'Đây là phép thử thô: chính `before` cũng chỉ là một lần gieo xúc xắc, và các việc đâu hẳn độc lập. Nhưng nó đủ để bạn đừng vội ăn mừng 13 → 15. Thứ thuyết phục hơn: thêm việc, chạy mỗi việc nhiều lần, và đọc những việc đã hỏng.'],
    sai: [['đúng bằng k', `from math import comb


def at_least(k, n, p):
    return round(comb(n, k) * p**k * (1 - p) ** (n - k), 4)


def surprising(before, after, n):
    return at_least(after, n, before / n) < 0.05
`], ['thiếu đầu trên', `from math import comb


def at_least(k, n, p):
    return round(sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k, n)), 4)


def surprising(before, after, n):
    return at_least(after, n, before / n) < 0.05
`], ['cứ tăng là bất ngờ', `from math import comb


def at_least(k, n, p):
    return round(sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k, n + 1)), 4)


def surprising(before, after, n):
    return after > before
`]],
    dung: [['phần bù, để nguyên số nguyên', `from math import comb


def at_least(k, n, p):
    return round(1 - sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k)), 4)


def surprising(before, after, n):
    return at_least(after, n, before / n) < 0.05
`], ['phần bù', `from math import comb


def at_least(k, n, p):
    if k <= 0:
        return 1.0
    below = 0.0
    for i in range(k):
        below += comb(n, i) * p**i * (1 - p) ** (n - i)
    return round(1 - below, 4)


def surprising(before, after, n):
    p = before / n
    return at_least(after, n, p) < 0.05
`]],
  }),
  ham({
    ten: ['Which jobs have changed?', 'Những việc nào đã đổi?'], kho: 'MEDIUM', phut: 18, kn: ['comparison', 'flaky'],
    mo: ['You have changed one description and run everything again, each job several times. Write `compare(before, after)`. Both map a job to a list of `True`/`False`, one for each run.', 'Bạn đã sửa một lời mô tả rồi chạy lại tất cả, mỗi việc vài lần. Viết `compare(before, after)`. Cả hai nối mỗi việc với danh sách `True`/`False`, mỗi lượt chạy một cái.'],
    yeu: [['Call a job `good` if all runs were right, `bad` if none was, otherwise `shaky`.', 'Gọi một việc là `good` nếu mọi lượt đều đúng, `bad` nếu không lượt nào đúng, còn lại là `shaky`.'], ['Return a sorted list of texts like `T7: good -> shaky`, but only for jobs whose word has changed.', 'Trả danh sách đã sắp xếp gồm các chuỗi như `T7: good -> shaky`, chỉ cho những việc đã đổi từ.'], ['A job that is only in one of the two lists has the word `missing` in the other one. A job without any runs is `missing`, too.', 'Việc chỉ có ở một bên thì ở bên kia mang từ `missing`. Việc chưa chạy lượt nào cũng là `missing`.']],
    dau: `def compare(before, after):
    pass
`,
    giai: `def word(runs):
    if not runs:
        return "missing"
    if all(runs):
        return "good"
    return "shaky" if any(runs) else "bad"


def compare(before, after):
    changed = []
    for job in before.keys() | after.keys():
        old, new = word(before.get(job)), word(after.get(job))
        if old != new:
            changed.append(f"{job}: {old} -> {new}")
    return sorted(changed)
`,
    ca: [
      ['compare({"T1": [True] * 3, "T2": [False] * 3}, {"T1": [True, False, True], "T2": [True] * 3})', ['one worse, one better', 'một việc kém đi, một việc tốt lên'], { mong: "['T1: good -> shaky', 'T2: bad -> good']" }],
      ['compare({"T1": [True, False]}, {"T1": [False, False, True]})', ['still shaky', 'vẫn chập chờn'], { mong: '[]' }],
      ['compare({"T1": [True], "T2": [False]}, {"T1": [True]})', ['a failing job has disappeared', 'một việc hay hỏng đã biến mất'], { mong: "['T2: bad -> missing']" }],
      ['compare({"A": [], "C": []}, {"A": [], "B": [True], "C": [True]})', ['no runs yet; a new job', 'chưa chạy lượt nào; một việc mới'], { mong: "['B: missing -> good', 'C: missing -> good']" }],
      ['compare({}, {})', ['nothing', 'không có gì'], { mong: '[]' }],
    ], an: 2,
    goiY: [['`all([])` is `True`. So the question about an empty list comes first.', '`all([])` là `True`. Vậy câu hỏi về danh sách rỗng phải đứng trước.'], ['`a.keys() | b.keys()` are the names of both sides.', '`a.keys() | b.keys()` là các tên của cả hai bên.']],
    loi: [['Going only through `after`: the job that somebody has quietly removed is not in your report.', 'Chỉ đi qua `after`: việc bị ai đó lẳng lặng bỏ đi không có mặt trong báo cáo của bạn.'], ['Comparing averages: T1 went from 100% to 67%, T2 from 0% to 100%, and the average only says “better”.', 'So số trung bình: T1 từ 100% xuống 67%, T2 từ 0% lên 100%, và trung bình chỉ nói “tốt hơn”.']],
    gt: ['The line `good -> shaky` deserves your attention first: something that worked reliably does not any more. This is the price of a change, and an average hides it.', 'Dòng `good -> shaky` đáng xem trước nhất: thứ từng chạy ổn giờ không còn ổn. Đó là cái giá của lần sửa, và số trung bình giấu nó đi.'],
    sai: [['chỉ xem after', `def word(r):
    return "missing" if not r else "good" if all(r) else "shaky" if any(r) else "bad"


def compare(before, after):
    return sorted(f"{j}: {word(before.get(j))} -> {word(after[j])}" for j in after if word(before.get(j)) != word(after[j]))
`], ['rỗng thành good', `def word(r):
    return "missing" if r is None else "good" if all(r) else "shaky" if any(r) else "bad"


def compare(before, after):
    return sorted(f"{j}: {word(before.get(j))} -> {word(after.get(j))}" for j in before.keys() | after.keys() if word(before.get(j)) != word(after.get(j)))
`], ['đổi lượt là đổi', `def word(r):
    return "missing" if not r else "good" if all(r) else "shaky" if any(r) else "bad"


def compare(before, after):
    return sorted(f"{j}: {word(before.get(j))} -> {word(after.get(j))}" for j in before.keys() | after.keys() if before.get(j) != after.get(j))
`]],
    dung: [['tính theo tổng', `def compare(before, after):
    def word(side, job):
        runs = side.get(job, [])
        right = sum(runs)
        table = {(True, True): "missing", (False, True): "bad", (True, False): "good"}
        return table.get((right == len(runs), right == 0), "shaky")

    lines = []
    for job in sorted({*before, *after}):
        pair = word(before, job), word(after, job)
        if len(set(pair)) == 2:
            lines.append(job + ": " + " -> ".join(pair))
    return lines
`]],
  }),
]);
