import { ham, modun } from './_agents.mjs';

export default modun('agt-0-1-vong-lap-agent', '0.1 The model wishes, the program acts', [
  ham({
    ten: ['Carry out the wishes', 'Làm theo điều mô hình muốn'], kho: 'EASY', phut: 10, kn: ['tool call', 'dict of functions'],
    mo: ['A model never does anything itself: it sends a **name** and **arguments**. Write `carry_out(wishes, tools)`. `wishes` is a list of `(name, arguments)`, `tools` a dict from a name to a function.', 'Mô hình không tự làm được gì: nó chỉ gửi một **cái tên** và các **tham số**. Viết `carry_out(wishes, tools)`. `wishes` là danh sách `(name, arguments)`, `tools` là dict nối tên với hàm.'],
    yeu: [['Return a list with one text for each wish, in the same order.', 'Trả danh sách gồm một chuỗi cho mỗi ý muốn, đúng thứ tự.'], ['Call the function with the arguments (`f(**arguments)`) and turn its result into a text with `str`.', 'Gọi hàm với các tham số (`f(**arguments)`) rồi đổi kết quả thành chuỗi bằng `str`.'], ['An unknown name gives `"no tool x"` (with the name) and does not stop the others.', 'Tên lạ thì ra `"no tool x"` (đúng tên đó) và không làm các ý muốn khác dừng lại.']],
    dau: `def carry_out(wishes, tools):
    pass
`,
    giai: `def carry_out(wishes, tools):
    results = []
    for name, arguments in wishes:
        if name in tools:
            results.append(str(tools[name](**arguments)))
        else:
            results.append(f"no tool {name}")
    return results
`,
    ca: [
      ['carry_out([("add", {"a": 2, "b": 3})], {"add": lambda a, b: a + b})', ['one wish', 'một ý muốn'], { mong: "['5']" }],
      ['carry_out([("pay", {}), ("now", {})], {"now": lambda: "22:00"})', ['an invented tool comes first', 'tool bịa đứng trước'], { mong: "['no tool pay', '22:00']" }],
      ['carry_out([], {"now": lambda: 1})', ['no wish', 'không muốn gì'], { mong: '[]' }],
      ['carry_out([("now", {}), ("now", {})], {"now": lambda: None})', ['the same tool twice, result None', 'một tool hai lần, kết quả None'], { mong: "['None', 'None']" }],
      ['carry_out([("find", {"code": "SM-1"}), ("find", {"code": "SM-2"})], {"find": lambda code: {"code": code}})', ['the order of the results', 'thứ tự kết quả']],
    ], an: 2,
    goiY: [['`tools[name]` is a function; the brackets behind it call it.', '`tools[name]` là một hàm; cặp ngoặc phía sau mới gọi nó.'], ['`**arguments` turns the dict into named arguments.', '`**arguments` biến dict thành các tham số có tên.']],
    loi: [['Using a dict from name to result: the same tool wanted twice gives only one result, and a real provider refuses the next question.', 'Lưu kết quả vào dict theo tên: một tool được muốn hai lần chỉ còn một kết quả, và nhà cung cấp thật sẽ từ chối câu hỏi sau.'], ['Skipping unknown names silently: then the number of results no longer fits the number of wishes.', 'Lặng lẽ bỏ qua tên lạ: số kết quả không còn khớp với số ý muốn.']],
    gt: ['The dict `tools` is the whole power of the agent. What is not in it does not exist, whatever the model writes.', 'Dict `tools` là toàn bộ quyền của agent. Thứ gì không nằm trong đó thì không tồn tại, dù mô hình viết gì.'],
    sai: [['bỏ qua tên lạ', `def carry_out(wishes, tools):
    return [str(tools[n](**a)) for n, a in wishes if n in tools]
`], ['dict theo tên', `def carry_out(wishes, tools):
    done = {n: str(tools[n](**a)) if n in tools else f"no tool {n}" for n, a in wishes}
    return list(done.values())
`], ['quên str', `def carry_out(wishes, tools):
    return [tools[n](**a) if n in tools else f"no tool {n}" for n, a in wishes]
`]],
    dung: [['KeyError', `def one(name, arguments, tools):
    try:
        function = tools[name]
    except KeyError:
        return "no tool " + name
    return f"{function(**arguments)}"


def carry_out(wishes, tools):
    return [one(name, arguments, tools) for name, arguments in wishes]
`]],
  }),
]);
