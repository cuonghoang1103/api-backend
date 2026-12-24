import { ham, modun } from './_agents.mjs';

export default modun('agt-3-1-mcp-la-gi', '3.1 Messages on a wire', [
  ham({
    ten: ['Answers come in any order', 'Câu trả lời tới theo thứ tự bất kỳ'], kho: 'MEDIUM', phut: 18, kn: ['JSON-RPC', 'matching'],
    mo: ['A server writes one JSON message on each line. Answers carry the `id` of the request, but they may arrive in any order, and between them come notifications without an `id`. Write `sort_answers(lines, waiting)`; `waiting` is a list of ids.', 'Máy chủ viết mỗi dòng một gói JSON. Câu trả lời mang `id` của yêu cầu, nhưng có thể tới theo thứ tự bất kỳ, và xen giữa là các thông báo không có `id`. Viết `sort_answers(lines, waiting)`; `waiting` là danh sách id.'],
    yeu: [['Return a list with one entry for each id in `waiting`, in this order: `("ok", result)`, `("error", message)` (from `error.message`) or `("no answer", None)`.', 'Trả danh sách gồm một mục cho mỗi id trong `waiting`, đúng thứ tự đó: `("ok", result)`, `("error", message)` (lấy từ `error.message`) hoặc `("no answer", None)`.'], ['Notifications and answers to ids that nobody waits for are ignored. Of two answers with the same id the first one counts.', 'Bỏ qua thông báo và câu trả lời cho id không ai đợi. Hai câu trả lời cùng id thì tính cái đầu.'], ['A message with `method` is never an answer, even if it has an `id`: the server may ask as well, and it counts for itself.', 'Gói có `method` không bao giờ là câu trả lời, kể cả khi nó có `id`: máy chủ cũng được hỏi, và nó tự đánh số.'], ['The id `0` is an id like any other.', 'Id `0` cũng là một id như mọi id khác.']],
    dau: `import json


def sort_answers(lines, waiting):
    pass
`,
    giai: `import json


def sort_answers(lines, waiting):
    found = {}
    for line in lines:
        message = json.loads(line)
        if "id" not in message or message["id"] in found:
            continue
        if "error" in message:
            found[message["id"]] = ("error", message["error"]["message"])
        elif "result" in message:
            found[message["id"]] = ("ok", message["result"])
    return [found.get(id, ("no answer", None)) for id in waiting]
`,
    ca: [
      [`sort_answers(['{"id": 2, "result": "b"}', '{"id": 1, "result": "a"}'], [1, 2])`, ['the second answer comes first', 'câu trả lời thứ hai tới trước'], { mong: "[('ok', 'a'), ('ok', 'b')]" }],
      [`sort_answers(['{"method": "log", "params": {}}', '{"id": 1, "error": {"code": -32601, "message": "Method not found"}}'], [1, 7])`, ['a notification, an error, and one that never comes', 'một thông báo, một lỗi, và một cái không bao giờ tới'], { mong: "[('error', 'Method not found'), ('no answer', None)]" }],
      [`sort_answers(['{"id": 0, "result": {}}'], [0])`, ['id 0 and an empty result', 'id 0 và kết quả rỗng'], { mong: "[('ok', {})]" }],
      [`sort_answers(['{"id": 1, "result": "first"}', '{"id": 1, "result": "second"}', '{"id": 9, "result": "?"}'], [1])`, ['doubled, and unasked', 'bị gửi đôi, và không ai hỏi'], { mong: "[('ok', 'first')]" }],
      [`sort_answers(['{"id": 1, "method": "ask_user", "params": {}}', '{"id": 1, "result": 5}'], [1])`, ['the server asks something with its own id 1', 'máy chủ hỏi ngược bằng id 1 của riêng nó'], { mong: "[('ok', 5)]" }],
    ], an: 2,
    goiY: [['Read everything into a dict from id to answer first, then go through `waiting`.', 'Đọc hết vào một dict từ id tới câu trả lời trước, rồi mới đi qua `waiting`.'], ['Ask “is the key there?” and not “is the value true?”: 0 and {} are false in Python.', 'Hãy hỏi “có khoá này không?” chứ đừng hỏi “giá trị có đúng không?”: 0 và {} là sai trong Python.']],
    loi: [['`if message.get("id"):` loses the id 0; `if message.get("result"):` loses an empty result.', '`if message.get("id"):` làm mất id 0; `if message.get("result"):` làm mất kết quả rỗng.'], ['Taking the answers in the order of arrival. That works as long as you ask one thing at a time, and breaks with the first two parallel calls.', 'Lấy câu trả lời theo thứ tự tới. Hỏi từng việc một thì chạy, tới hai lời gọi song song đầu tiên là hỏng.']],
    gt: ['The last case is allowed: both sides number their own requests. A message with `method` is a request, never an answer, even if the id looks familiar.', 'Trường hợp cuối là hợp lệ: mỗi bên tự đánh số yêu cầu của mình. Gói có `method` là yêu cầu, không bao giờ là câu trả lời, dù id trông quen.'],
    sai: [['theo thứ tự tới', `import json


def sort_answers(lines, waiting):
    out = []
    for line in lines:
        m = json.loads(line)
        if "id" in m:
            out.append(("error", m["error"]["message"]) if "error" in m else ("ok", m.get("result")))
    return (out + [("no answer", None)] * len(waiting))[: len(waiting)]
`], ['mất số 0', `import json


def sort_answers(lines, waiting):
    found = {}
    for line in lines:
        m = json.loads(line)
        if m.get("id") and m["id"] not in found:
            if "error" in m:
                found[m["id"]] = ("error", m["error"]["message"])
            elif "result" in m:
                found[m["id"]] = ("ok", m["result"])
    return [found.get(i, ("no answer", None)) for i in waiting]
`], ['yêu cầu ngược bị coi là trả lời', `import json


def sort_answers(lines, waiting):
    found = {}
    for line in lines:
        m = json.loads(line)
        if "id" in m:
            found.setdefault(m["id"], ("error", m["error"]["message"]) if "error" in m else ("ok", m.get("result")))
    return [found.get(i, ("no answer", None)) for i in waiting]
`]],
    dung: [['next', `import json


def sort_answers(lines, waiting):
    messages = [m for m in map(json.loads, lines) if m.keys() & {"result", "error"}]

    def answer(id):
        mine = next((m for m in messages if m.get("id", "none") == id), None)
        match mine:
            case None:
                return "no answer", None
            case {"error": {"message": why}}:
                return "error", why
            case _:
                return "ok", mine["result"]

    return [answer(id) for id in waiting]
`]],
  }),
]);
