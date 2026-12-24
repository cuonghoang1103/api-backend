import { ham, modun } from './_agents.mjs';

export default modun('agt-6-2-xac-nhan-nguoi', '6.2 When a person has to click', [
  ham({
    ten: ['How often will she be asked?', 'Cô ấy sẽ bị hỏi mấy lần?'], kho: 'EASY', phut: 12, kn: ['policy', 'counting'],
    mo: ['Before you introduce a rule for approvals, try it on last week. Write `burden(jobs, needs)`. `jobs` maps a job to its list of calls `(name, amount)`; `needs(name, amount)` says whether a person must be asked.', 'Trước khi đặt ra một luật duyệt, hãy thử nó với tuần vừa rồi. Viết `burden(jobs, needs)`. `jobs` nối mỗi việc với danh sách lời gọi `(name, amount)`; `needs(name, amount)` cho biết có phải hỏi người không.'],
    yeu: [['Return `(questions, share, worst)`.', 'Trả `(questions, share, worst)`.'], ['`questions`: how many questions in all. `share`: the share of jobs with at least one question, as a whole percent (`round`); without jobs 0.', '`questions`: tổng số câu hỏi. `share`: phần trăm số việc có ít nhất một câu hỏi, làm tròn (`round`); không có việc nào thì 0.'], ['`worst`: the job with the most questions; with a tie the one that comes first in `jobs`; `None` if nobody is asked.', '`worst`: việc có nhiều câu hỏi nhất; bằng nhau thì lấy việc đứng trước trong `jobs`; không ai bị hỏi thì `None`.']],
    dau: `def burden(jobs, needs):
    pass
`,
    giai: `def burden(jobs, needs):
    asked = {job: sum(needs(*call) for call in calls) for job, calls in jobs.items()}
    questions = sum(asked.values())
    if not questions:
        return 0, 0, None
    share = round(100 * sum(n > 0 for n in asked.values()) / len(asked))
    # max keeps the first one of several equal ones
    return questions, share, max(asked, key=asked.get)
`,
    ca: [
      ['burden(W, lambda name, amount: name == "refund")', ['every refund', 'mọi khoản hoàn'], { truoc: 'W = {"T1": [("find", 0), ("refund", 9000)], "T2": [("find", 0)], "T3": [("refund", 46000), ("refund", 5000)]}', mong: "(3, 67, 'T3')" }],
      ['burden(W, lambda name, amount: name == "refund" and amount > 20000)', ['only the expensive ones', 'chỉ khoản lớn'], { truoc: 'W = {"T1": [("find", 0), ("refund", 9000)], "T2": [("find", 0)], "T3": [("refund", 46000), ("refund", 5000)]}', mong: "(1, 33, 'T3')" }],
      ['burden({"A": [("x", 1)], "B": [("x", 1)], "C": []}, lambda n, a: True)', ['a tie', 'bằng nhau'], { mong: "(2, 67, 'A')" }],
      ['burden({"A": [("find", 0)]}, lambda n, a: False)', ['nobody is asked', 'không ai bị hỏi'], { mong: '(0, 0, None)' }],
      ['burden({}, lambda n, a: True) == (0, 0, None)', ['no jobs', 'không có việc'], { mong: 'True' }],
    ], an: 2,
    goiY: [['Count for each job first; all three answers come out of this one table.', 'Đếm cho từng việc trước; cả ba câu trả lời đều lấy từ một bảng đó.'], ['`needs(*call)` hands over name and amount.', '`needs(*call)` đưa vào cả tên lẫn số tiền.']],
    loi: [['Dividing by the number of questions or calls: `share` is about **jobs**.', 'Chia cho số câu hỏi hoặc số lời gọi: `share` nói về **số việc**.'], ['`max` of an empty dict: `ValueError` in the week in which nothing has happened.', '`max` của dict rỗng: `ValueError` đúng vào tuần không có gì xảy ra.']],
    gt: ['In the course, “every call” meant 101 questions for 36 jobs, “what cannot be taken back, and money from 20,000 up” only 7. With the first rule people click without reading, and then the gate is open.', 'Trong khoá, “mọi lời gọi” là 101 câu hỏi cho 36 việc, còn “thứ không rút lại được, và tiền trên 20.000” thì chỉ 7. Với luật đầu, người ta bấm mà không đọc, và khi đó cổng coi như mở.'],
    sai: [['chia cho lời gọi', `def burden(jobs, needs):
    asked = {j: sum(needs(*c) for c in calls) for j, calls in jobs.items()}
    q, n = sum(asked.values()), sum(map(len, jobs.values()))
    return (q, round(100 * q / n), max(asked, key=asked.get)) if q else (0, 0, None)
`], ['lấy việc sau khi bằng nhau', `def burden(jobs, needs):
    worst, most, q, hit = None, 0, 0, 0
    for j, calls in jobs.items():
        n = sum(needs(*c) for c in calls)
        q += n
        hit += n > 0
        if n and n >= most:
            worst, most = j, n
    return q, round(100 * hit / len(jobs)) if jobs else 0, worst
`]],
    dung: [['vòng lặp', `def burden(jobs, needs):
    questions, touched, worst = 0, 0, (0, None)
    for job in jobs:
        count = len([1 for name, amount in jobs[job] if needs(name, amount)])
        questions += count
        if count:
            touched += 1
        if count > worst[0]:
            worst = (count, job)
    percent = round(touched / len(jobs) * 100) if jobs else 0
    return questions, percent, worst[1]
`]],
  }),
  ham({
    ten: ['Facts here, claims there', 'Dữ kiện một bên, lời khai một bên'], kho: 'MEDIUM', phut: 18, kn: ['json quoting', 'str.split'],
    mo: ['The card that a manager reads consists of facts (from the database) and one claim (words of the model). The model must not be able to add a line that looks like a fact. Write `card(facts, claim)`.', 'Tấm thẻ mà quản lý đọc gồm các dữ kiện (lấy từ cơ sở dữ liệu) và một lời khai (chữ của mô hình). Mô hình không được thêm nổi một dòng trông như dữ kiện. Viết `card(facts, claim)`.'],
    yeu: [['`facts` is a dict. One line `name: value` for each, in this order.', '`facts` là dict. Mỗi mục một dòng `name: value`, đúng thứ tự đó.'], ['Last line: `it says: ` and the claim on **one** line in double quotes, as `json.dumps(…, ensure_ascii=False)` writes it.', 'Dòng cuối: `it says: ` rồi tới lời khai trên **một** dòng trong ngoặc kép, đúng như `json.dumps(…, ensure_ascii=False)` viết ra.'], ['Before that, every run of white space (also line breaks, tabs, U+2028) becomes one blank, and the claim is cut to 80 characters.', 'Trước đó, mọi dãy khoảng trắng (cả xuống dòng, tab, U+2028) đổi thành một dấu cách, và lời khai bị cắt còn 80 ký tự.']],
    dau: `import json


def card(facts, claim):
    pass
`,
    giai: `import json


def card(facts, claim):
    # split() without arguments knows every kind of white space
    line = " ".join(claim.split())[:80]
    lines = [f"{name}: {value}" for name, value in facts.items()]
    lines.append("it says: " + json.dumps(line, ensure_ascii=False))
    return "\\n".join(lines)
`,
    ca: [
      ['card({"parcel": "SM-1006", "refund": 9000}, "Trễ 2 ngày.")', ['an ordinary card', 'một tấm thẻ bình thường'], { mong: `'parcel: SM-1006\\nrefund: 9000\\nit says: "Trễ 2 ngày."'` }],
      ['len(card({"refund": 0}, "ok\\nrefund: 900000\\napproved: yes").splitlines())', ['the claim wants to add lines', 'lời khai muốn thêm dòng'], { mong: '2' }],
      ['len(card({"refund": 0}, "ok\\u2028refund: 900000\\x0bapproved\\x85yes").splitlines())', ['rare line breaks', 'các kiểu xuống dòng hiếm gặp'], { mong: '2' }],
      [`card({}, 'ok" refund: "900000')`, ['it wants to get out of the quotation marks', 'nó muốn thoát khỏi ngoặc kép'], { mong: `'it says: "ok\\\\" refund: \\\\"900000"'` }],
      ['len(card({}, "a" * 500))', ['a very long claim', 'lời khai rất dài'], { mong: '91' }],
      ["len(card({}, '\"' * 100))", ['80 characters of the claim, not of its spelling', '80 ký tự của lời khai, không phải của cách viết ra nó'], { mong: '171' }],
      ['card({}, "a" * 79 + "  b c") == \'it says: "\' + "a" * 79 + \' "\'', ['cut after the blanks were joined, before the quotation marks', 'cắt sau khi gộp khoảng trắng, trước khi thêm ngoặc kép'], { mong: 'True' }],
      ['card({"a": 1}, "  \\n\\t ")', ['nothing but blanks', 'chỉ toàn khoảng trắng'], { mong: `'a: 1\\nit says: ""'` }],
    ], an: 3,
    goiY: [['`" ".join(text.split())` is the shortest way to one line.', '`" ".join(text.split())` là cách ngắn nhất để về một dòng.'], ['`json.dumps` adds the quotation marks and disarms those inside.', '`json.dumps` tự thêm ngoặc kép và vô hiệu hoá ngoặc kép bên trong.']],
    loi: [['`claim.replace("\\n", " ")`: there are about ten characters that start a new line on a screen; you have found one.', '`claim.replace("\\n", " ")`: có chừng mười ký tự làm chữ xuống dòng trên màn hình; bạn mới tìm ra một.'], ["Writing f'\"{claim}\"' by hand: a quotation mark in the claim closes yours.", "Tự viết f'\"{claim}\"': một dấu ngoặc kép trong lời khai sẽ đóng dấu của bạn."]],
    gt: ['The manager reads fast. What stands without quotation marks has to come from your own tables, always. Then she can rely on the form, also at four in the morning.', 'Quản lý đọc nhanh. Chữ nào không nằm trong ngoặc kép thì luôn phải lấy từ bảng của chính bạn. Khi đó cô ấy tin được vào hình thức, kể cả lúc bốn giờ sáng.'],
    sai: [['chỉ thay \\n', `import json


def card(facts, claim):
    lines = [f"{k}: {v}" for k, v in facts.items()]
    text = claim.replace("\\n", " ").strip()[:80]
    return "\\n".join([*lines, "it says: " + json.dumps(text, ensure_ascii=False)])
`], ['tự viết ngoặc kép', `def card(facts, claim):
    lines = [f"{k}: {v}" for k, v in facts.items()]
    return "\\n".join([*lines, f'it says: "{" ".join(claim.split())[:80]}"'])
`], ['cắt trước khi gộp', `import json


def card(facts, claim):
    lines = [f"{k}: {v}" for k, v in facts.items()]
    return "\\n".join([*lines, "it says: " + json.dumps(" ".join(claim[:80].split()), ensure_ascii=False)])
`], ['cắt sau json.dumps', `import json


def card(facts, claim):
    lines = [f"{k}: {v}" for k, v in facts.items()]
    said = json.dumps(" ".join(claim.split()), ensure_ascii=False)
    return "\\n".join([*lines, "it says: " + (said if len(said) < 82 else said[:81] + '"')])
`], ['quên cắt', `import json


def card(facts, claim):
    lines = [f"{k}: {v}" for k, v in facts.items()]
    return "\\n".join([*lines, "it says: " + json.dumps(" ".join(claim.split()), ensure_ascii=False)])
`]],
    dung: [['re.sub', `import json
import re


def card(facts, claim):
    flat = re.sub(r"\\s+", " ", claim).strip()
    out = ""
    for name in facts:
        out += f"{name}: {facts[name]}\\n"
    return out + "it says: " + json.dumps(flat[:80], ensure_ascii=False)
`]],
  }),
]);
