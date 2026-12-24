import { ham, modun } from './_agents.mjs';

export default modun('agt-1-6-lab', '1.6 A careless model', [
  ham({
    ten: ['Did you mean request_refund?', 'Ý bạn là request_refund?'], kho: 'EASY', phut: 12, kn: ['difflib', 'error text'],
    mo: ['The model invents `pay_refund`. A good error text says what exists and which name was probably meant. Write `help_text(name, known)`; `known` is a list of names.', 'Mô hình bịa ra `pay_refund`. Lời báo lỗi tốt nói rõ có những gì, và có lẽ ý nó là tên nào. Viết `help_text(name, known)`; `known` là danh sách tên.'],
    yeu: [['With a similar name: `Error: no tool pay_refund; did you mean request_refund? there are find, request_refund`.', 'Có tên gần giống: `Error: no tool pay_refund; did you mean request_refund? there are find, request_refund`.'], ['Without one: `Error: no tool fly; there are find, request_refund`.', 'Không có: `Error: no tool fly; there are find, request_refund`.'], ['Use `difflib.get_close_matches` with `cutoff=0.5`; take the best match. The names stand in the order in which they were given.', 'Dùng `difflib.get_close_matches` với `cutoff=0.5`; lấy tên khớp nhất. Các tên đứng theo đúng thứ tự được đưa vào.']],
    dau: `from difflib import get_close_matches


def help_text(name, known):
    pass
`,
    giai: `from difflib import get_close_matches


def help_text(name, known):
    close = get_close_matches(name, known, cutoff=0.5)
    hint = f"did you mean {close[0]}? " if close else ""
    return f"Error: no tool {name}; {hint}there are {', '.join(known)}"
`,
    ca: [
      ['help_text("pay_refund", ["find", "request_refund"])', ['a similar name', 'có tên gần giống'], { mong: "'Error: no tool pay_refund; did you mean request_refund? there are find, request_refund'" }],
      ['help_text("fly", ["find", "request_refund"])', ['nothing similar', 'không có gì giống'], { mong: "'Error: no tool fly; there are find, request_refund'" }],
      ['help_text("find_parcels", ["search_parcels", "find_parcel", "list_drivers"])', ['the best of several', 'chọn cái khớp nhất'], { mong: "'Error: no tool find_parcels; did you mean find_parcel? there are search_parcels, find_parcel, list_drivers'" }],
      ['help_text("x", [])', ['no tools at all', 'không có tool nào'], { mong: "'Error: no tool x; there are '" }],
    ], an: 1,
    goiY: [['`get_close_matches` gives a list, the best match first. It may be empty.', '`get_close_matches` trả danh sách, cái khớp nhất đứng đầu. Danh sách có thể rỗng.'], ['Build the middle part first, as an empty or a filled text.', 'Dựng phần giữa trước, là chuỗi rỗng hoặc có chữ.']],
    loi: [['Calling the similar tool right away. The model wanted to **pay**; `request_refund` only asks. The model decides again, not you.', 'Gọi luôn tool gần giống. Mô hình muốn **trả tiền**; `request_refund` thì chỉ đề nghị. Để mô hình quyết lại, đừng quyết thay.'], ['`close[0]` without looking whether there is anything: `IndexError` for the name `fly`.', '`close[0]` mà không xem có gì không: `IndexError` với tên `fly`.']],
    gt: ['An error text is an instruction for the next round. “Unknown tool” costs one more round of guessing.', 'Lời báo lỗi là chỉ dẫn cho lượt kế tiếp. Chỉ viết “Unknown tool” thì tốn thêm một lượt đoán mò.'],
    sai: [['không xem rỗng', `from difflib import get_close_matches


def help_text(name, known):
    best = get_close_matches(name, known, cutoff=0)
    hint = f"did you mean {best[0]}? " if best else ""
    return f"Error: no tool {name}; {hint}there are {', '.join(known)}"
`], ['sắp xếp lại tên', `from difflib import get_close_matches


def help_text(name, known):
    close = get_close_matches(name, known, cutoff=0.5)
    hint = f"did you mean {close[0]}? " if close else ""
    return f"Error: no tool {name}; {hint}there are {', '.join(sorted(known))}"
`]],
    dung: [['từng phần', `import difflib


def help_text(name, known):
    parts = ["Error: no tool " + name + ";"]
    for best in difflib.get_close_matches(name, known, n=1, cutoff=0.5):
        parts.append("did you mean " + best + "?")
    parts.append("there are " + ", ".join(known))
    return " ".join(parts)
`]],
  }),
  ham({
    ten: ['Check the arguments before you act', 'Kiểm tham số trước khi làm'], kho: 'MEDIUM', phut: 20, kn: ['schema', 'type'],
    mo: ['Write `problems(arguments, wanted, optional)`. `wanted` maps each argument to its type (`str`, `int`, `bool`), `optional` is a set of names that may be missing. Return a list of texts for the model.', 'Viết `problems(arguments, wanted, optional)`. `wanted` nối mỗi tham số với kiểu của nó (`str`, `int`, `bool`), `optional` là set các tên được phép vắng. Trả danh sách chuỗi cho mô hình đọc.'],
    yeu: [['First, in the order of `wanted`: `code is missing` or `amount must be int, not str`.', 'Trước hết, theo thứ tự của `wanted`: `code is missing` hoặc `amount must be int, not str`.'], ['Then, in the given order, `color is unknown` for each argument that is not in `wanted`.', 'Sau đó, theo thứ tự nhận được, `color is unknown` cho mỗi tham số không có trong `wanted`.'], ['The type has to be exactly right: `True` is no `int` here.', 'Kiểu phải đúng hẳn: ở đây `True` không phải `int`.'], ['Name **all** problems at once.', 'Nêu **mọi** vấn đề trong một lần.']],
    dau: `def problems(arguments, wanted, optional=frozenset()):
    pass
`,
    giai: `def problems(arguments, wanted, optional=frozenset()):
    found = []
    for name, kind in wanted.items():
        if name not in arguments:
            if name not in optional:
                found.append(f"{name} is missing")
        # isinstance(True, int) is True, so compare the types themselves
        elif type(arguments[name]) is not kind:
            found.append(f"{name} must be {kind.__name__}, not {type(arguments[name]).__name__}")
    return found + [f"{name} is unknown" for name in arguments if name not in wanted]
`,
    ca: [
      ['problems({"code": "SM-1", "amount": 9000}, {"code": str, "amount": int})', ['all good', 'mọi thứ đều đúng'], { mong: '[]' }],
      ['problems({"amount": "9000"}, {"code": str, "amount": int})', ['two problems at once', 'hai vấn đề cùng lúc'], { mong: "['code is missing', 'amount must be int, not str']" }],
      ['problems({"code": "SM-1", "color": "red"}, {"code": str, "note": str}, {"note"})', ['an optional one is missing, an unknown one is there', 'thiếu cái tuỳ chọn, thừa cái lạ'], { mong: "['color is unknown']" }],
      ['problems({"amount": True}, {"amount": int})', ['`True` instead of a number', '`True` thay cho con số'], { mong: "['amount must be int, not bool']" }],
      ['problems({"note": None}, {"note": str}, {"note"})', ['optional, but given as `None`', 'tuỳ chọn, nhưng được gửi là `None`'], { mong: "['note must be str, not NoneType']" }],
      ['problems({"x": 1}, {"code": str})', ['missing comes before unknown', 'thiếu đứng trước lạ'], { mong: "['code is missing', 'x is unknown']" }],
      ['problems({"b": 1, "a": 2}, {})', ['only unknown ones, in the given order', 'toàn cái lạ, theo thứ tự nhận được'], { mong: "['b is unknown', 'a is unknown']" }],
    ], an: 3,
    goiY: [['Three questions for each wanted argument: is it there? may it be missing? is the type right?', 'Ba câu hỏi cho mỗi tham số cần có: có mặt không? được phép vắng không? đúng kiểu không?'], ['`type(x).__name__` is the name of the type as a text.', '`type(x).__name__` là tên kiểu dưới dạng chuỗi.']],
    loi: [['`isinstance(value, int)`: `True` slips through, and somebody gets a refund of 1 dong.', '`isinstance(value, int)`: `True` lọt qua, và có người được hoàn 1 đồng.'], ['Stopping at the first problem: the model needs one round for each mistake, and each round costs.', 'Dừng ở vấn đề đầu tiên: mô hình mất một lượt cho mỗi lỗi, mà lượt nào cũng tốn tiền.']],
    gt: ['Providers check arguments against the schema only partly, and other models not at all. This check stands on your side of the door, so it is always there.', 'Nhà cung cấp chỉ kiểm tham số theo schema một phần, có mô hình không kiểm gì. Phép kiểm này đứng về phía bạn, nên lúc nào cũng có mặt.'],
    sai: [['isinstance', `def problems(arguments, wanted, optional=frozenset()):
    out = []
    for n, k in wanted.items():
        if n not in arguments:
            if n not in optional:
                out.append(f"{n} is missing")
        elif not isinstance(arguments[n], k):
            out.append(f"{n} must be {k.__name__}, not {type(arguments[n]).__name__}")
    return out + [f"{n} is unknown" for n in arguments if n not in wanted]
`], ['dừng ở lỗi đầu', `def problems(arguments, wanted, optional=frozenset()):
    for n, k in wanted.items():
        if n not in arguments and n not in optional:
            return [f"{n} is missing"]
        if n in arguments and type(arguments[n]) is not k:
            return [f"{n} must be {k.__name__}, not {type(arguments[n]).__name__}"]
    return [f"{n} is unknown" for n in arguments if n not in wanted]
`], ['unknown đứng trước', `def problems(arguments, wanted, optional=frozenset()):
    out = [f"{n} is unknown" for n in arguments if n not in wanted]
    for n, k in wanted.items():
        if n not in arguments:
            if n not in optional:
                out.append(f"{n} is missing")
        elif type(arguments[n]) is not k:
            out.append(f"{n} must be {k.__name__}, not {type(arguments[n]).__name__}")
    return out
`], ['None coi như vắng', `def problems(arguments, wanted, optional=frozenset()):
    out = []
    for n, k in wanted.items():
        v = arguments.get(n)
        if v is None:
            if n not in optional:
                out.append(f"{n} is missing")
        elif type(v) is not k:
            out.append(f"{n} must be {k.__name__}, not {type(v).__name__}")
    return out + [f"{n} is unknown" for n in arguments if n not in wanted]
`]],
    dung: [['ba danh sách', `def problems(arguments, wanted, optional=frozenset()):
    def look(name, kind):
        if name in arguments:
            got = arguments[name].__class__
            return "" if got == kind else "%s must be %s, not %s" % (name, kind.__name__, got.__name__)
        return "" if name in optional else name + " is missing"

    known = [look(*pair) for pair in wanted.items()]
    return [text for text in known if text] + [n + " is unknown" for n in arguments.keys() if n not in set(wanted)]
`]],
  }),
]);
