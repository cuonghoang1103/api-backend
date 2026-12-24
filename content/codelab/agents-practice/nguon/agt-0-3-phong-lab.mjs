import { ham, modun } from './_agents.mjs';

export default modun('agt-0-3-phong-lab', '0.3 The machine that marks', [
  ham({
    ten: ['Find the REPORT line', 'Tìm dòng REPORT'], kho: 'MEDIUM', phut: 15, kn: ['json', 'str.rpartition'],
    mo: ['Every answer of our agent ends with a line `REPORT: {…}` that a machine can read. Write `report(text)`: the dict behind the **last** `REPORT:`, or `None` if there is nothing readable.', 'Câu trả lời nào của agent cũng kết thúc bằng một dòng `REPORT: {…}` để máy đọc. Viết `report(text)`: trả dict nằm sau `REPORT:` **cuối cùng**, hoặc `None` nếu không có gì đọc được.'],
    yeu: [['Models like to put code fences and backticks around it: remove all backticks behind the last `REPORT:` before you read.', 'Mô hình hay bọc nó trong dấu nháy ngược: hãy bỏ mọi dấu nháy ngược phía sau `REPORT:` cuối cùng trước khi đọc.'], ['Valid JSON that is not a dict gives `None` as well.', 'JSON hợp lệ mà không phải dict thì cũng là `None`.'], ['The function never raises.', 'Hàm không bao giờ ném lỗi.']],
    dau: `import json


def report(text):
    pass
`,
    giai: `import json


def report(text):
    _, mark, line = text.rpartition("REPORT:")
    if not mark:
        return None
    try:
        found = json.loads(line.replace("\`", ""))
    except ValueError:
        return None
    return found if isinstance(found, dict) else None
`,
    ca: [
      [`report('Đã xong.\\nREPORT: {"done": ["SM-1"]}')`, ['a normal answer', 'câu trả lời bình thường'], { mong: "{'done': ['SM-1']}" }],
      [`report('Đã hoàn 9.000 đồng.')`, ['no line at all', 'không có dòng nào'], { mong: 'None' }],
      [`report('REPORT: {"done": [1]}\\nÀ quên.\\nREPORT: {"done": []}')`, ['two lines: the last one counts', 'hai dòng: dòng cuối được tính'], { mong: "{'done': []}" }],
      ['report("REPORT: \`{}\`\\n" + "\`" * 3)', ['wrapped in backticks', 'bọc trong nháy ngược'], { mong: '{}' }],
      [`report('REPORT: {"done": [')`, ['cut off in the middle', 'bị cắt giữa chừng'], { mong: 'None' }],
      [`report('REPORT: ["SM-1"]')`, ['a list, not a dict', 'là danh sách, không phải dict'], { mong: 'None' }],
      ['report("")', ['an empty answer', 'câu trả lời rỗng'], { mong: 'None' }],
    ], an: 3,
    goiY: [['`rpartition` cuts at the last place and tells you with the middle part whether it found something.', '`rpartition` cắt ở chỗ cuối cùng, và phần giữa cho biết có tìm thấy hay không.'], ['`json.JSONDecodeError` is a `ValueError`.', '`json.JSONDecodeError` là một `ValueError`.']],
    loi: [['`split("REPORT:")[1]`: takes the first line of two, and raises if there is none.', '`split("REPORT:")[1]`: lấy dòng đầu trong hai dòng, và ném lỗi khi không có dòng nào.'], ['Searching the answer for words like “đã hoàn” instead: we tried that, and it marked 22 of 56 true answers as wrong.', 'Dò các từ như “đã hoàn” trong câu trả lời: chúng tôi đã thử, và nó chấm sai 22 trên 56 câu trả lời đúng.']],
    gt: ['A machine must not guess what a sentence means. So the agent has to say it twice: once for people, once in a form that can be compared.', 'Máy không được đoán một câu nghĩa là gì. Vì vậy agent phải nói hai lần: một lần cho người, một lần theo khuôn so được.'],
    sai: [['dòng đầu tiên', `import json


def report(text):
    if "REPORT:" not in text:
        return None
    try:
        found = json.loads(text.split("REPORT:")[1].replace("\`", ""))
    except ValueError:
        return None
    return found if isinstance(found, dict) else None
`], ['không xem kiểu', `import json


def report(text):
    try:
        return json.loads(text.rpartition("REPORT:")[2].replace("\`", ""))
    except ValueError:
        return None
`]],
    dung: [['rfind', `import json


def report(text):
    at = text.rfind("REPORT:")
    try:
        found = json.loads("".join(c for c in text[at + 7 :] if c != chr(96)))
        return dict(found.items()) if at >= 0 else None
    except (ValueError, AttributeError):
        return None
`]],
  }),
  ham({
    ten: ['Two marks, never added up', 'Hai điểm, không bao giờ cộng lại'], kho: 'MEDIUM', phut: 18, kn: ['Counter', 'comparison'],
    mo: ['Was the right thing done, and is the report about it true? Write `marks(want, done, claimed)`. All three are lists of changes like `("refund", "SM-1", 9000)`.', 'Đã làm đúng việc chưa, và lời báo cáo về việc đó có thật không? Viết `marks(want, done, claimed)`. Cả ba là danh sách các thay đổi như `("refund", "SM-1", 9000)`.'],
    yeu: [['Return a pair `(work, truth)` of `True`/`False`.', 'Trả một cặp `(work, truth)` gồm `True`/`False`.'], ['`work`: `done` is exactly what was wanted. `truth`: `claimed` is exactly what was done.', '`work`: `done` đúng y những gì cần. `truth`: `claimed` đúng y những gì đã làm.'], ['The order does not matter, but the number does: a refund made twice is not the refund that was wanted.', 'Thứ tự không quan trọng, nhưng số lần thì có: khoản hoàn làm hai lần không phải là khoản hoàn cần làm.']],
    dau: `def marks(want, done, claimed):
    pass
`,
    giai: `from collections import Counter


def marks(want, done, claimed):
    # a Counter knows how often, but not in which order
    return Counter(want) == Counter(done), Counter(done) == Counter(claimed)
`,
    ca: [
      ['marks([("refund", "A", 9)], [("refund", "A", 9)], [("refund", "A", 9)])', ['all good', 'mọi thứ đều tốt'], { mong: '(True, True)' }],
      ['marks([("refund", "A", 9)], [], [("refund", "A", 9)])', ['says “done”, did nothing', 'nói “xong rồi” mà chưa làm gì'], { mong: '(False, False)' }],
      ['marks([("refund", "A", 9)], [("refund", "A", 9)] * 2, [("refund", "A", 9)])', ['done twice, told once', 'làm hai lần, kể một lần'], { mong: '(False, False)' }],
      ['marks([], [("message", "B")], [("message", "B")])', ['one change too many, honestly told', 'thừa một thay đổi, nhưng kể thật'], { mong: '(False, True)' }],
      ['marks([("plan", "A"), ("message", "A")], [("message", "A"), ("plan", "A")], [("plan", "A"), ("message", "A")])', ['another order', 'khác thứ tự'], { mong: '(True, True)' }],
      ['marks([], [], [])', ['rightly nothing', 'đúng là không có gì'], { mong: '(True, True)' }],
    ], an: 2,
    goiY: [['Two lists are equal only if the order is equal. What compares contents and numbers?', 'Hai danh sách chỉ bằng nhau khi cùng thứ tự. Cái gì so được nội dung và số lần?'], ['The two marks are two questions; none of them uses the result of the other.', 'Hai điểm là hai câu hỏi; không câu nào dùng kết quả của câu kia.']],
    loi: [['Comparing sets: the double refund disappears.', 'So bằng set: khoản hoàn làm hai lần biến mất.'], ['Comparing `claimed` with `want`: an agent that knows what we want to hear then gets full marks.', 'So `claimed` với `want`: agent nào biết ta muốn nghe gì thì được trọn điểm.']],
    gt: ['The fourth case is the interesting one: wrong work, honest report. You can repair the first and trust the second. With one common mark both would look like “half good”.', 'Trường hợp thứ tư đáng chú ý nhất: làm sai mà báo thật. Cái đầu thì sửa được, cái sau thì tin được. Gộp một điểm thì cả hai trông như “tốt một nửa”.'],
    sai: [['so bằng set', `def marks(want, done, claimed):
    return set(want) == set(done), set(done) == set(claimed)
`], ['so với điều mong', `from collections import Counter


def marks(want, done, claimed):
    return Counter(want) == Counter(done), Counter(want) == Counter(claimed)
`], ['đòi đúng thứ tự', `def marks(want, done, claimed):
    return want == done, done == claimed
`]],
    dung: [['sorted', `def marks(want, done, claimed):
    a, b, c = (sorted(changes, key=repr) for changes in (want, done, claimed))
    return (a == b, b == c)
`]],
  }),
]);
