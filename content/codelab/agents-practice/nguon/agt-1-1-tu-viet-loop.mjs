import { ham, modun } from './_agents.mjs';

export default modun('agt-1-1-tu-viet-loop', '1.1 Two dialects, one loop', [
  ham({
    ten: ['What has Claude said?', 'Claude vừa nói gì?'], kho: 'EASY', phut: 12, kn: ['content blocks', 'list comprehension'],
    mo: ['In the answer of Claude, `content` is a list of blocks: `{"type": "text", "text": …}` or `{"type": "tool_use", "id": …, "name": …, "input": {…}}`. Write `read_answer(answer)` which gives `(text, calls, cut)`.', 'Trong câu trả lời của Claude, `content` là danh sách các khối: `{"type": "text", "text": …}` hoặc `{"type": "tool_use", "id": …, "name": …, "input": {…}}`. Viết `read_answer(answer)` trả `(text, calls, cut)`.'],
    yeu: [['`text`: all text blocks joined without anything between them.', '`text`: nối mọi khối chữ, không thêm gì ở giữa.'], ['`calls`: a list of `(id, name, input)` in the given order.', '`calls`: danh sách `(id, name, input)` theo đúng thứ tự.'], ['`cut`: `True` if `stop_reason` is `"max_tokens"`.', '`cut`: `True` nếu `stop_reason` là `"max_tokens"`.'], ['Blocks of other types are ignored.', 'Bỏ qua các khối thuộc loại khác.']],
    dau: `def read_answer(answer):
    pass
`,
    giai: `def read_answer(answer):
    blocks = answer["content"]
    text = "".join(b["text"] for b in blocks if b["type"] == "text")
    calls = [(b["id"], b["name"], b["input"]) for b in blocks if b["type"] == "tool_use"]
    return text, calls, answer["stop_reason"] == "max_tokens"
`,
    ca: [
      ['read_answer({"content": [{"type": "text", "text": "Xong."}], "stop_reason": "end_turn"})', ['only text', 'chỉ có chữ'], { mong: "('Xong.', [], False)" }],
      ['read_answer({"content": [{"type": "text", "text": "Để em xem."}, {"type": "tool_use", "id": "t1", "name": "find", "input": {"code": "SM-1"}}], "stop_reason": "tool_use"})', ['text and a call in one answer', 'vừa chữ vừa lời gọi'], { mong: "('Để em xem.', [('t1', 'find', {'code': 'SM-1'})], False)" }],
      ['read_answer({"content": [{"type": "tool_use", "id": "a", "name": "x", "input": {}}, {"type": "tool_use", "id": "b", "name": "x", "input": {}}], "stop_reason": "tool_use"})', ['two calls', 'hai lời gọi'], { mong: "('', [('a', 'x', {}), ('b', 'x', {})], False)" }],
      ['read_answer({"content": [{"type": "thinking", "thinking": "…"}, {"type": "text", "text": "A"}, {"type": "text", "text": "B"}], "stop_reason": "max_tokens"})', ['a foreign block, two texts, cut off', 'khối lạ, hai đoạn chữ, bị cắt'], { mong: "('AB', [], True)" }],
      ['read_answer({"content": [], "stop_reason": "end_turn"})', ['nothing at all', 'không có gì cả'], { mong: "('', [], False)" }],
    ], an: 2,
    goiY: [['Go through the blocks twice, once for each type. That is easier to read than one loop with two lists.', 'Đi qua các khối hai lần, mỗi loại một lần. Dễ đọc hơn một vòng lặp với hai danh sách.'], ['`"".join(…)` of nothing is the empty text.', '`"".join(…)` của danh sách rỗng là chuỗi rỗng.']],
    loi: [['Taking `content[0]["text"]`: works in the first example of every tutorial, and breaks as soon as a call comes first.', 'Lấy `content[0]["text"]`: chạy được với ví dụ đầu của mọi bài hướng dẫn, và hỏng ngay khi lời gọi đứng trước.'], ['Ignoring the text if there is a call. You lose the sentence that explains the call.', 'Có lời gọi thì bỏ qua phần chữ. Bạn mất câu giải thích cho lời gọi.']],
    gt: ['After this function nobody in your program has to know what a block is. If you change the provider, you write a second function like this one, and nothing else.', 'Sau hàm này, trong chương trình không ai cần biết khối là gì nữa. Đổi nhà cung cấp thì viết thêm một hàm như vậy, ngoài ra không đổi gì.'],
    sai: [['chỉ khối đầu', `def read_answer(answer):
    first = answer["content"][0]
    text = first["text"] if first["type"] == "text" else ""
    calls = [(b["id"], b["name"], b["input"]) for b in answer["content"] if b["type"] == "tool_use"]
    return text, calls, answer["stop_reason"] == "max_tokens"
`], ['mọi khối không phải chữ là lời gọi', `def read_answer(answer):
    text, calls = "", []
    for b in answer["content"]:
        if b["type"] == "text":
            text += b["text"]
        else:
            calls.append((b["id"], b["name"], b["input"]))
    return text, calls, answer["stop_reason"] == "max_tokens"
`], ['cut khi không phải end_turn', `def read_answer(answer):
    blocks = answer["content"]
    text = "".join(b["text"] for b in blocks if b["type"] == "text")
    calls = [(b["id"], b["name"], b["input"]) for b in blocks if b["type"] == "tool_use"]
    return text, calls, answer["stop_reason"] != "end_turn"
`]],
    dung: [['match', `def read_answer(answer):
    text, calls = [], []
    for block in answer["content"]:
        match block:
            case {"type": "text", "text": words}:
                text.append(words)
            case {"type": "tool_use", "id": id, "name": name, "input": wants}:
                calls.append((id, name, wants))
    return ("".join(text), calls, answer.get("stop_reason") == "max_tokens")
`]],
  }),
  ham({
    ten: ['GPT writes JSON, sometimes badly', 'GPT viết JSON, đôi khi hỏng'], kho: 'MEDIUM', phut: 15, kn: ['json', 'error as data'],
    mo: ['GPT sends calls in `message["tool_calls"]`, and the arguments are a **text** that should be JSON: `{"id": "c1", "function": {"name": "find", "arguments": "{…}"}}`. Write `read_message(message)`, which gives a list of `(id, name, arguments, problem)`.', 'GPT gửi lời gọi trong `message["tool_calls"]`, và tham số là một **chuỗi** lẽ ra là JSON: `{"id": "c1", "function": {"name": "find", "arguments": "{…}"}}`. Viết `read_message(message)` trả danh sách `(id, name, arguments, problem)`.'],
    yeu: [['Good JSON that is a dict: `arguments` is this dict, `problem` is `""`.', 'JSON đúng và là dict: `arguments` là dict đó, `problem` là `""`.'], ['Broken JSON, or JSON that is not a dict: `arguments` is `{}`, `problem` is `"arguments must be a JSON object"`.', 'JSON hỏng, hoặc không phải dict: `arguments` là `{}`, `problem` là `"arguments must be a JSON object"`.'], ['`tool_calls` may be missing or `None`: then the list is empty.', '`tool_calls` có thể vắng mặt hoặc là `None`: khi đó trả danh sách rỗng.']],
    dau: `import json


def read_message(message):
    pass
`,
    giai: `import json


def read_message(message):
    found = []
    for call in message.get("tool_calls") or []:
        function, problem = call["function"], ""
        try:
            arguments = json.loads(function["arguments"])
        except ValueError:
            arguments = None
        if not isinstance(arguments, dict):
            arguments, problem = {}, "arguments must be a JSON object"
        found.append((call["id"], function["name"], arguments, problem))
    return found
`,
    ca: [
      [`read_message({"tool_calls": [{"id": "c1", "function": {"name": "find", "arguments": '{"code": "SM-1"}'}}]})`, ['good JSON', 'JSON đúng'], { mong: "[('c1', 'find', {'code': 'SM-1'}, '')]" }],
      ['read_message({"content": "Xong."})', ['no calls', 'không có lời gọi'], { mong: '[]' }],
      ['read_message({"content": "Xong.", "tool_calls": None})', ['`tool_calls` is `None`', '`tool_calls` là `None`'], { mong: '[]' }],
      [`read_message({"tool_calls": [{"id": "c1", "function": {"name": "find", "arguments": '{"code": "SM-'}}, {"id": "c2", "function": {"name": "now", "arguments": "{}"}}]})`, ['the first one is broken, the second one is good', 'cái đầu hỏng, cái sau tốt'], { mong: "[('c1', 'find', {}, 'arguments must be a JSON object'), ('c2', 'now', {}, '')]" }],
      [`read_message({"tool_calls": [{"id": "c1", "function": {"name": "find", "arguments": '"SM-1"'}}]})`, ['valid JSON, but only a text', 'JSON hợp lệ nhưng chỉ là chuỗi'], { mong: "[('c1', 'find', {}, 'arguments must be a JSON object')]" }],
    ], an: 2,
    goiY: [['`x or []` turns `None` into an empty list.', '`x or []` biến `None` thành danh sách rỗng.'], ['Each call gets its own `try`; a mistake in one says nothing about the others.', 'Mỗi lời gọi một `try` riêng; một cái hỏng không nói gì về những cái khác.']],
    loi: [['One `try` around everything: a broken call takes the good ones with it.', 'Một `try` bọc tất cả: một lời gọi hỏng kéo theo cả những cái tốt.'], ['Leaving broken calls out: then no result comes back for `c1`, and the provider refuses the next question.', 'Bỏ hẳn lời gọi hỏng: khi đó `c1` không có kết quả, và nhà cung cấp từ chối câu hỏi sau.']],
    gt: ['A broken call is an ordinary event, not an accident. It becomes a value (`problem`) that your loop can send back to the model as an error text.', 'Một lời gọi hỏng là chuyện thường, không phải tai nạn. Nó trở thành một giá trị (`problem`) để vòng lặp gửi lại cho mô hình như một lời báo lỗi.'],
    sai: [['một try cho tất cả', `import json


def read_message(message):
    try:
        return [(c["id"], c["function"]["name"], json.loads(c["function"]["arguments"]), "") for c in message.get("tool_calls") or []]
    except ValueError:
        return [(c["id"], c["function"]["name"], {}, "arguments must be a JSON object") for c in message["tool_calls"]]
`], ['bỏ lời gọi hỏng', `import json


def read_message(message):
    found = []
    for c in message.get("tool_calls") or []:
        try:
            found.append((c["id"], c["function"]["name"], dict(json.loads(c["function"]["arguments"])), ""))
        except ValueError:
            continue
    return found
`], ['None làm sập', `import json


def one(c):
    try:
        a = json.loads(c["function"]["arguments"])
    except ValueError:
        a = 0
    ok = type(a) is dict
    return (c["id"], c["function"]["name"], a if ok else {}, "" if ok else "arguments must be a JSON object")


def read_message(message):
    return [one(c) for c in message.get("tool_calls", [])]
`]],
    dung: [['hàm con', `import json

PROBLEM = "arguments must be a JSON object"


def arguments_of(text):
    try:
        found = json.loads(text)
        assert type(found) is dict
        return found, ""
    except (json.JSONDecodeError, AssertionError):
        return {}, PROBLEM


def read_message(message):
    calls = message["tool_calls"] if message.get("tool_calls") else ()
    return [(c["id"], c["function"]["name"], *arguments_of(c["function"]["arguments"])) for c in calls]
`]],
  }),
  ham({
    ten: ['Is every call answered?', 'Lời gọi nào cũng có kết quả chưa?'], kho: 'MEDIUM', phut: 18, kn: ['state machine', 'set'],
    mo: ['Providers refuse a history in which calls and results do not fit. Find the problem **before** you send. Write `gaps(history)`. Items are `("user", text)`, `("model", [ids of the calls])` and `("results", [ids])`.', 'Nhà cung cấp từ chối lịch sử mà lời gọi và kết quả không khớp. Hãy tìm ra lỗi **trước khi** gửi. Viết `gaps(history)`. Các mục là `("user", text)`, `("model", [id các lời gọi])` và `("results", [id])`.'],
    yeu: [['The item right behind a model turn with calls must be results for exactly these ids (any order).', 'Mục ngay sau một lượt mô hình có lời gọi phải là kết quả cho đúng các id đó (thứ tự nào cũng được).'], ['Results may only stand right behind such a turn.', 'Kết quả chỉ được đứng ngay sau một lượt như vậy.'], ['Return a sorted list of all ids with a problem: calls without a result and results without a call. A good history gives `[]`.', 'Trả danh sách đã sắp xếp gồm mọi id có vấn đề: lời gọi thiếu kết quả và kết quả thiếu lời gọi. Lịch sử tốt thì trả `[]`.'], ['A history that ends with open calls has a problem, too.', 'Lịch sử kết thúc khi còn lời gọi đang mở cũng là có vấn đề.']],
    dau: `def gaps(history):
    pass
`,
    giai: `def gaps(history):
    bad, open_calls = set(), set()
    for kind, what in history:
        given = set(what) if kind == "results" else set()
        # ^ : in one of the two sets, but not in both
        bad |= open_calls ^ given
        open_calls = set(what) if kind == "model" else set()
    return sorted(bad | open_calls)
`,
    ca: [
      ['gaps([("user", "Đơn A?"), ("model", ["c1"]), ("results", ["c1"]), ("model", [])])', ['a good history', 'lịch sử tốt'], { mong: '[]' }],
      ['gaps([("user", "?"), ("model", ["c1", "c2"]), ("results", ["c2"]), ("model", [])])', ['one result is missing', 'thiếu một kết quả'], { mong: "['c1']" }],
      ['gaps([("results", ["c1"]), ("model", [])])', ['the history was cut in the wrong place', 'lịch sử bị cắt sai chỗ'], { mong: "['c1']" }],
      ['gaps([("user", "?"), ("model", ["c1"]), ("user", "Nhanh lên!"), ("results", ["c1"])])', ['somebody has spoken in between', 'có người chen vào giữa'], { mong: "['c1']" }],
      ['gaps([("user", "?"), ("model", ["b", "a"])])', ['open at the end', 'còn mở ở cuối'], { mong: "['a', 'b']" }],
      ['gaps([("user", "?"), ("model", ["a", "b"]), ("results", ["b", "a"]), ("model", ["c"]), ("results", ["c", "x"])])', ['results in another order, one too many later', 'kết quả đảo thứ tự, về sau thừa một cái'], { mong: "['x']" }],
    ], an: 3,
    goiY: [['Remember only one thing while walking through: the calls that are open right now.', 'Khi đi qua lịch sử chỉ cần nhớ một thứ: những lời gọi đang mở lúc này.'], ['`a ^ b` of two sets is what stands in only one of them.', '`a ^ b` của hai set là những gì chỉ nằm ở một bên.']],
    loi: [['Collecting all calls and all results and comparing at the end: the interruption “Nhanh lên!” is not noticed.', 'Gom mọi lời gọi và mọi kết quả rồi so ở cuối: không thấy được câu chen ngang “Nhanh lên!”.'], ['Comparing lists instead of sets: results may come in another order.', 'So danh sách thay vì set: kết quả được phép tới theo thứ tự khác.']],
    gt: ['An error 400 at the provider only says that something does not fit. This function says **where**, and it costs nothing.', 'Lỗi 400 ở nhà cung cấp chỉ nói có gì đó không khớp. Hàm này nói **chỗ nào**, và không tốn gì.'],
    sai: [['so ở cuối', `def gaps(history):
    calls = {i for kind, what in history if kind == "model" for i in what}
    results = {i for kind, what in history if kind == "results" for i in what}
    return sorted(calls ^ results)
`], ['quên phần cuối', `def gaps(history):
    bad, now = set(), set()
    for kind, what in history:
        given = set(what) if kind == "results" else set()
        bad |= now ^ given
        now = set(what) if kind == "model" else set()
    return sorted(bad)
`]],
    dung: [['từng cặp liền nhau', `from itertools import pairwise


def gaps(history):
    edge = ("end", [])
    bad = set()
    for (kind, what), (after, given) in pairwise([edge, *history, edge]):
        wanted = what if kind == "model" else []
        got = given if after == "results" else []
        bad.update(i for i in [*wanted, *got] if (i in wanted) != (i in got))
    return sorted(bad)
`]],
  }),
]);
