import { ham, modun } from './_agents.mjs';

export default modun('agt-3-2-mcp-server', '3.2 A server that keeps quiet', [
  ham({
    ten: ['Who has printed into the wire?', 'Ai đã in vào đường dây?'], kho: 'EASY', phut: 12, kn: ['json', 'stdout'],
    mo: ['A stdio server may write only JSON messages to its standard output. One forgotten `print`, and the client breaks. Write `strangers(output)`, which finds the lines that do not belong there.', 'Máy chủ stdio chỉ được viết các gói JSON ra đầu ra chuẩn. Quên một lệnh `print` là client hỏng. Viết `strangers(output)` để tìm những dòng không thuộc về đó.'],
    yeu: [['`output` is the whole text. Return a list of `(number, line)`; lines are counted from 1.', '`output` là cả đoạn chữ. Trả danh sách `(number, line)`; dòng đếm từ 1.'], ['A line belongs there if it is a JSON **object** with the key `jsonrpc`. Empty lines are harmless and not reported.', 'Một dòng thuộc về đó nếu nó là một **object** JSON có khoá `jsonrpc`. Dòng trống vô hại, không báo.']],
    dau: `import json


def strangers(output):
    pass
`,
    giai: `import json


def belongs(line):
    try:
        message = json.loads(line)
    except ValueError:
        return False
    return isinstance(message, dict) and "jsonrpc" in message


def strangers(output):
    lines = enumerate(output.splitlines(), start=1)
    return [(n, line) for n, line in lines if line.strip() and not belongs(line)]
`,
    ca: [
      [`strangers('{"jsonrpc": "2.0", "id": 1, "result": {}}\\nĐang tìm đơn…\\n')`, ['a forgotten print', 'một lệnh print bị quên'], { mong: "[(2, 'Đang tìm đơn…')]" }],
      [`strangers('{"jsonrpc": "2.0", "id": 1}\\n\\n{"jsonrpc": "2.0", "id": 2}\\n')`, ['an empty line is harmless', 'dòng trống thì vô hại'], { mong: '[]' }],
      ['strangers("42\\n[1, 2]\\nnull")', ['valid JSON, but no messages', 'JSON hợp lệ, nhưng không phải gói tin'], { mong: "[(1, '42'), (2, '[1, 2]'), (3, 'null')]" }],
      [`strangers('{"code": "SM-1", "status": "waiting"}')`, ['somebody has printed a dict', 'có người in ra một dict'], { mong: `[(1, '{"code": "SM-1", "status": "waiting"}')]` }],
      ['strangers("")', ['silence', 'im lặng'], { mong: '[]' }],
    ], an: 2,
    goiY: [['A small function `belongs(line)` makes the rest one line long.', 'Một hàm nhỏ `belongs(line)` giúp phần còn lại chỉ còn một dòng.'], ['`json.loads("42")` works without an error. So look at the type as well.', '`json.loads("42")` chạy không lỗi. Vậy phải xem cả kiểu.']],
    loi: [['Only testing whether the line begins with `{`: a printed dict begins with it, too.', 'Chỉ xem dòng có bắt đầu bằng `{` không: một dict bị in ra cũng bắt đầu như vậy.'], ['`"jsonrpc" in message` without looking at the type: with 42 this is a `TypeError`.', '`"jsonrpc" in message` mà không xem kiểu: gặp 42 là `TypeError`.']],
    gt: ['Messages for people go to `sys.stderr`. If you have to debug a stdio server, save its output to a file and let this function look at it.', 'Chữ cho người đọc thì gửi ra `sys.stderr`. Khi phải gỡ lỗi một máy chủ stdio, hãy lưu đầu ra của nó vào tệp rồi để hàm này soi.'],
    sai: [['bắt đầu bằng ngoặc', `def strangers(output):
    return [(n, x) for n, x in enumerate(output.splitlines(), 1) if x.strip() and not x.startswith("{")]
`], ['mọi JSON đều được', `import json


def ok(x):
    try:
        json.loads(x)
        return True
    except ValueError:
        return False


def strangers(output):
    return [(n, x) for n, x in enumerate(output.splitlines(), 1) if x.strip() and not ok(x)]
`], ['đếm bỏ dòng trống', `import json


def bad(x):
    try:
        return "jsonrpc" not in dict(json.loads(x))
    except (ValueError, TypeError):
        return True


def strangers(output):
    lines = [x for x in output.splitlines() if x.strip()]
    return [(n, x) for n, x in enumerate(lines) if bad(x)]
`]],
    dung: [['vòng lặp', `import json


def strangers(output):
    found, number = [], 0
    for line in output.split("\\n"):
        number += 1
        if not line.strip():
            continue
        try:
            json.loads(line)["jsonrpc"]
        except (ValueError, KeyError, TypeError, IndexError):
            found.append((number, line))
    return found
`]],
  }),
]);
