import { ham, modun } from './_agents.mjs';

const TURNS = `from dataclasses import dataclass, field


@dataclass(frozen=True)
class Call:
    id: str
    name: str
    arguments: dict


@dataclass(frozen=True)
class Result:
    call: Call
    text: str
    error: bool = False


@dataclass(frozen=True)
class Turn:
    text: str
    calls: list[Call] = field(default_factory=list)
`;
export default modun('agt-1-2-trang-thai', '1.2 What travels, and what is kept', [
  ham({
    ten: ['Why the last round is the dearest', 'Vì sao lượt cuối đắt nhất'], kho: 'EASY', phut: 12, kn: ['accumulate', 'cost'],
    mo: ['Each request to the model carries the fixed part (instructions and tools) and the **whole** history so far. Write `requests(fixed, job, rounds)`. `fixed` and `job` are sizes; `rounds` is a list of sizes: what each round adds to the history (the turn and its results).', 'Mỗi yêu cầu gửi mô hình đều mang phần cố định (lời dặn và tool) cùng **cả** lịch sử tới lúc đó. Viết `requests(fixed, job, rounds)`. `fixed` và `job` là kích thước; `rounds` là danh sách kích thước mà mỗi lượt thêm vào lịch sử (câu nói và các kết quả).'],
    yeu: [['Return `(sizes, total)`: the size of each request, and their sum.', 'Trả `(sizes, total)`: kích thước từng yêu cầu, và tổng của chúng.'], ['There are as many requests as rounds. The first one carries only `fixed + job`; what round n adds is carried from request n + 1 on.', 'Có bao nhiêu lượt thì bấy nhiêu yêu cầu. Yêu cầu đầu chỉ mang `fixed + job`; phần lượt n thêm vào thì từ yêu cầu n + 1 mới phải mang.']],
    dau: `def requests(fixed, job, rounds):
    pass
`,
    giai: `def requests(fixed, job, rounds):
    sizes, history = [], job
    for added in rounds:
        sizes.append(fixed + history)
        history += added  # travels with every later request
    return sizes, sum(sizes)
`,
    ca: [
      ['requests(1000, 50, [200, 300, 100])', ['three rounds', 'ba lượt'], { mong: '([1050, 1250, 1550], 3850)' }],
      ['requests(1000, 50, [10])', ['one round: what it adds is never sent', 'một lượt: phần nó thêm không bao giờ được gửi'], { mong: '([1050], 1050)' }],
      ['requests(0, 0, [100] * 5)', ['without a fixed part', 'không có phần cố định'], { mong: '([0, 100, 200, 300, 400], 1000)' }],
      ['requests(3000, 100, [500] * 20)[1] / requests(3000, 100, [500] * 10)[1] > 2.5', ['twice the rounds, far more than twice the size', 'gấp đôi số lượt, hơn hẳn gấp đôi kích thước'], { mong: 'True' }],
      ['requests(5, 5, [])', ['no rounds', 'không lượt nào'], { mong: '([], 0)' }],
    ], an: 2,
    goiY: [['Note the size first, then let the history grow.', 'Ghi kích thước trước, rồi mới cho lịch sử lớn lên.'], ['Work the first example out on paper: 1050, then 1050 + 200, then + 300.', 'Tính ví dụ đầu ra giấy: 1050, rồi 1050 + 200, rồi + 300.']],
    loi: [['Adding before noting: every request is one round too large, and the last addition is paid although it was never sent.', 'Cộng trước rồi mới ghi: yêu cầu nào cũng thừa một lượt, và phần cuối bị tính tiền dù chưa hề gửi.'], ['Summing only what is new in each round. That would be the bill if the model had a memory; it has none.', 'Chỉ cộng phần mới của mỗi lượt. Hoá đơn sẽ như vậy nếu mô hình có trí nhớ; nhưng nó không có.']],
    gt: ['The fixed part grows linearly, the history with the square of the rounds. That is why shortening a tool result pays off again and again: it is carried by every later request.', 'Phần cố định tăng đều, còn lịch sử tăng theo bình phương số lượt. Vì vậy rút ngắn một kết quả tool lợi nhiều lần: mọi yêu cầu sau đó đều phải mang nó.'],
    sai: [['cộng trước', `def requests(fixed, job, rounds):
    sizes, history = [], job
    for added in rounds:
        history += added
        sizes.append(fixed + history)
    return sizes, sum(sizes)
`], ['chỉ phần mới', `def requests(fixed, job, rounds):
    sizes = [fixed + job] + [fixed + job + r for r in rounds[:-1]]
    return sizes[: len(rounds)], sum(sizes[: len(rounds)])
`]],
    dung: [['accumulate', `from itertools import accumulate


def requests(fixed, job, rounds):
    grown = accumulate(rounds, initial=fixed + job)
    sizes = [size for size, _ in zip(grown, rounds)]
    return (sizes, sum(sizes))
`], ['lát cắt', `def requests(fixed, job, rounds):
    sizes = [fixed + job + sum(rounds[:n]) for n in range(len(rounds))]
    return sizes, sum(sizes)
`]],
  }),
  ham({
    ten: ['Into the file, and out again', 'Cất vào tệp, rồi lấy ra lại'], kho: 'MEDIUM', phut: 20, kn: ['dataclasses.asdict', 'round trip'],
    mo: ['A history consists of texts, `Turn`s and lists of `Result`s (the file `turns.py` is given, import from it). JSON knows none of these classes. Write `dump(history)`, which gives a JSON text, and `load(text)`, which builds the same history again.', 'Lịch sử gồm chuỗi, `Turn` và danh sách `Result` (tệp `turns.py` có sẵn, hãy import từ đó). JSON không biết các lớp này. Viết `dump(history)` trả một chuỗi JSON, và `load(text)` dựng lại đúng lịch sử đó.'],
    yeu: [['`load(dump(history)) == history`, with the right classes, also for the calls inside.', '`load(dump(history)) == history`, đúng lớp, kể cả các lời gọi nằm bên trong.'], ['`dump` gives a `str` that `json.loads` can read. The form inside is up to you.', '`dump` trả `str` mà `json.loads` đọc được. Khuôn bên trong do bạn chọn.'], ['A text that a user has typed must stay a text, whatever stands in it.', 'Chữ người dùng gõ phải vẫn là chữ, bất kể trong đó viết gì.']],
    dau: `import json

from turns import Call, Result, Turn


def dump(history):
    pass


def load(text):
    pass
`,
    giai: `import json
from dataclasses import asdict

from turns import Call, Result, Turn


def dump(history):
    rows = []
    for item in history:
        if isinstance(item, str):
            rows.append(["user", item])
        elif isinstance(item, Turn):
            rows.append(["turn", asdict(item)])
        else:
            rows.append(["results", [asdict(result) for result in item]])
    return json.dumps(rows, ensure_ascii=False)


def load(text):
    history = []
    for kind, data in json.loads(text):
        if kind == "user":
            history.append(data)
        elif kind == "turn":
            # asdict has turned the calls into dicts as well
            calls = [Call(**call) for call in data["calls"]]
            history.append(Turn(data["text"], calls))
        else:
            history.append([Result(Call(**r["call"]), r["text"], r["error"]) for r in data])
    return history
`,
    ca: [
      ['load(dump(["Đơn A?", Turn("Chào.")])) == ["Đơn A?", Turn("Chào.")]', ['a text and a turn', 'một chuỗi và một lượt nói'], { mong: 'True' }],
      ['load(dump(h)) == h', ['calls and results', 'có lời gọi và kết quả'], { truoc: 'c = Call("c1", "find", {"code": "SM-1", "n": [1, 2]})\nh = ["?", Turn("", [c]), [Result(c, "Error: no", True)], Turn("Xong.")]', mong: 'True' }],
      ['[type(x).__name__ for x in load(dump(h))] + [type(load(dump(h))[1].calls[0]).__name__]', ['the classes are right', 'đúng các lớp'], { truoc: 'c = Call("c1", "find", {})\nh = ["?", Turn("", [c]), [Result(c, "ok")]]', mong: "['str', 'Turn', 'list', 'Call']" }],
      ['type(dump([])).__name__, load(dump([]))', ['an empty history', 'lịch sử rỗng'], { mong: "('str', [])" }],
      ['load(dump(h)) == h', ['the user types JSON himself', 'người dùng tự gõ JSON'], { truoc: `h = ['{"text": "x", "calls": []}', '["turn", {"text": "x", "calls": []}]', "[]"]`, mong: 'True' }],
      ['load(dump(h)) == h', ['two results, one of them an error', 'hai kết quả, một cái là lỗi'], { truoc: 'a, b = Call("a", "x", {}), Call("b", "y", {"k": None})\nh = [Turn("t", [a, b]), [Result(a, "1"), Result(b, "Error", True)]]', mong: 'True' }],
    ], an: 2, tepDe: { 'turns.py': TURNS },
    goiY: [['Write a word in front of each item that says what it is. Guessing later from the form is the source of most mistakes.', 'Trước mỗi mục hãy ghi một từ cho biết nó là gì. Về sau phải đoán theo hình dạng là nguồn của phần lớn lỗi.'], ['`dataclasses.asdict` goes into the depth; on the way back you have to do that yourself.', '`dataclasses.asdict` đi sâu xuống tận cùng; đường về thì bạn phải tự làm.']],
    loi: [['`json.dumps(history, default=str)`: runs without an error and saves the classes as texts. Only loading shows that nothing can be recovered.', '`json.dumps(history, default=str)`: chạy không lỗi và lưu các lớp thành chuỗi. Tới lúc nạp lại mới biết là không cứu được gì.'], ['Building `Turn(**data)` and forgetting the calls inside: they stay dicts, and `call.name` fails one day later.', 'Dựng `Turn(**data)` mà quên các lời gọi bên trong: chúng vẫn là dict, và một ngày sau `call.name` mới hỏng.']],
    gt: ['“Round trip” is the best test for everything that is saved: put in, take out, compare. It needs no knowledge about the form in the file.', '“Đi một vòng” là phép thử tốt nhất cho mọi thứ được lưu: cất vào, lấy ra, so lại. Nó không cần biết khuôn trong tệp ra sao.'],
    sai: [['quên lớp Call bên trong', `import json
from dataclasses import asdict

from turns import Call, Result, Turn


def dump(history):
    return json.dumps([["u", x] if isinstance(x, str) else ["t", asdict(x)] if isinstance(x, Turn) else ["r", [asdict(r) for r in x]] for x in history])


def load(text):
    return [x if k == "u" else Turn(**x) if k == "t" else [Result(**r) for r in x] for k, x in json.loads(text)]
`], ['đoán theo hình dạng', `import json
from dataclasses import asdict

from turns import Call, Result, Turn


def dump(history):
    return json.dumps([x if isinstance(x, str) else json.dumps(asdict(x) if isinstance(x, Turn) else [asdict(r) for r in x]) for x in history])


def load(text):
    out = []
    for x in json.loads(text):
        try:
            x = json.loads(x)
        except ValueError:
            pass
        if isinstance(x, dict):
            x = Turn(x["text"], [Call(**c) for c in x["calls"]])
        elif isinstance(x, list):
            x = [Result(Call(**r["call"]), r["text"], r["error"]) for r in x]
        out.append(x)
    return out
`], ['quên cờ lỗi', `import json
from dataclasses import asdict

from turns import Call, Result, Turn


def dump(history):
    return json.dumps([["u", x] if isinstance(x, str) else ["t", asdict(x)] if isinstance(x, Turn) else ["r", [asdict(r) for r in x]] for x in history])


def load(text):
    out = []
    for k, x in json.loads(text):
        if k == "t":
            x = Turn(x["text"], [Call(**c) for c in x["calls"]])
        elif k == "r":
            x = [Result(Call(**r["call"]), r["text"]) for r in x]
        out.append(x)
    return out
`]],
    dung: [['từ điển có khoá riêng', `import json

from turns import Call, Result, Turn


def plain(call):
    return [call.id, call.name, call.arguments]


def dump(history):
    out = []
    for item in history:
        match item:
            case str():
                out.append({"said": item})
            case Turn(text, calls):
                out.append({"turn": text, "calls": list(map(plain, calls))})
            case _:
                out.append({"results": [[plain(r.call), r.text, r.error] for r in item]})
    return json.dumps(out)


def load(text):
    back = []
    for d in json.loads(text):
        if "said" in d:
            back.append(d["said"])
        elif "turn" in d:
            back.append(Turn(d["turn"], [Call(*c) for c in d["calls"]]))
        else:
            back.append([Result(Call(*c), t, e) for c, t, e in d["results"]])
    return back
`]],
  }),
]);
