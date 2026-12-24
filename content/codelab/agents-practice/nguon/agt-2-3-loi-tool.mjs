import { ham, modun } from './_agents.mjs';

export default modun('agt-2-3-loi-tool', '2.3 Errors with a way out', [
  ham({
    ten: ['No such depot, did you mean …?', 'Không có kho đó, có phải ý bạn là …?'], kho: 'MEDIUM', phut: 18, kn: ['string', 'normalisation'],
    mo: ['An agent asks for the depot `" hn "`. A bare “not found” leaves it in the dark. Write `refusal(what, value, allowed)`: the sentence with which the tool refuses.', 'Agent hỏi kho `" hn "`. Một câu “không tìm thấy” trơ trọi để nó mò trong bóng tối. Viết `refusal(what, value, allowed)`: câu mà tool dùng để từ chối.'],
    yeu: [['If `value` is in the list `allowed`, return an empty text: there is nothing to refuse.', '`value` có trong danh sách `allowed` thì trả về chuỗi rỗng: không có gì để từ chối.'], ['Otherwise: `no depot " hn "; there are HN, HUE, SG` (with `what`, the value in double quotes, the list in its own order).', 'Không thì: `no depot " hn "; there are HN, HUE, SG` (dùng `what`, giá trị trong ngoặc kép, danh sách giữ nguyên thứ tự).'], ['If **exactly one** allowed value is equal once blanks, `-`, `_` and upper or lower case are ignored, add `; did you mean HN?`.', 'Nếu bỏ qua khoảng trắng, `-`, `_` và chữ hoa chữ thường mà **đúng một** giá trị được phép trùng khớp thì thêm `; did you mean HN?`.']],
    dau: `def refusal(what, value, allowed):
    pass
`,
    giai: `def plain(text):
    for sign in " -_":
        text = text.replace(sign, "")
    return text.lower()


def refusal(what, value, allowed):
    if value in allowed:
        return ""
    text = f'no {what} "{value}"; there are {", ".join(allowed)}'
    near = [one for one in allowed if plain(one) == plain(value)]
    if len(near) == 1:
        text += f"; did you mean {near[0]}?"
    return text
`,
    ca: [
      ['refusal("depot", "HN", ["HN", "HUE", "SG"])', ['allowed', 'được phép'], { mong: "''" }],
      ['refusal("depot", "Paris", ["HN", "HUE", "SG"])', ['nothing near it', 'không có gì gần giống'], { mong: "'no depot \"Paris\"; there are HN, HUE, SG'" }],
      ['refusal("depot", " hn ", ["HN", "HUE", "SG"])', ['small letters and blanks', 'chữ thường và khoảng trắng'], { mong: "'no depot \" hn \"; there are HN, HUE, SG; did you mean HN?'" }],
      ['refusal("status", "On Truck", ["waiting", "on_truck", "lost"])', ['a blank instead of _', 'khoảng trắng thay cho _'], { mong: "'no status \"On Truck\"; there are waiting, on_truck, lost; did you mean on_truck?'" }],
      ['refusal("topic", "tin nhan", ["tin-nhan", "tin_nhan"])', ['two are equally near: do not guess', 'hai cái gần như nhau: đừng đoán'], { mong: "'no topic \"tin nhan\"; there are tin-nhan, tin_nhan'" }],
      ['refusal("depot", "H", ["HN", "HUE"])', ['a part is not a match', 'một phần thì không tính là khớp'], { mong: "'no depot \"H\"; there are HN, HUE'" }],
    ], an: 2,
    goiY: [['A small helper `plain(text)` that both sides go through.', 'Một hàm phụ `plain(text)` mà cả hai bên cùng đi qua.'], ['Collect all near ones in a list and look at its length.', 'Gom mọi cái gần giống vào một danh sách rồi xem độ dài của nó.']],
    loi: [['Correcting the value silently: the agent then believes that `hn` exists, and writes it into its answer.', 'Lặng lẽ sửa giá trị hộ: agent sẽ tưởng `hn` là có thật, rồi ghi nó vào câu trả lời.'], ['Taking the first near one: with two candidates the tool guesses, and nobody notices.', 'Lấy cái gần giống đầu tiên: có hai ứng viên thì tool đang đoán, mà không ai hay.']],
    gt: ['In our measurement a tool that refused an unknown depot and named the right ones brought Haiku from 8 to 19 true reports out of 20 (Lesson 2.1). The proposal at the end saves one more look at the list.', 'Trong phép đo của chúng tôi, một tool từ chối kho lạ và kể ra các kho đúng đã đưa Haiku từ 8 lên 19 báo cáo đúng trên 20 (Bài 2.1). Câu gợi ý ở cuối bớt được thêm một lần dò danh sách.'],
    sai: [['lấy cái đầu tiên', `def refusal(what, value, allowed):
    if value in allowed:
        return ""
    p = lambda t: t.lower().replace(" ", "").replace("-", "").replace("_", "")
    near = [a for a in allowed if p(a) == p(value)]
    return f'no {what} "{value}"; there are {", ".join(allowed)}' + (f"; did you mean {near[0]}?" if near else "")
`], ['sửa hộ', `def refusal(what, value, allowed):
    p = lambda t: t.lower().replace(" ", "").replace("-", "").replace("_", "")
    if p(value) in map(p, allowed):
        return ""
    return f'no {what} "{value}"; there are {", ".join(allowed)}'
`], ['gần giống là chứa nhau', `def refusal(what, value, allowed):
    if value in allowed:
        return ""
    p = lambda t: t.lower().replace(" ", "").replace("-", "").replace("_", "")
    near = [a for a in allowed if p(a).startswith(p(value))]
    return f'no {what} "{value}"; there are {", ".join(allowed)}' + (f"; did you mean {near[0]}?" if len(near) == 1 or p(value) == "h" else "")
`], ['chỉ bỏ chữ hoa và khoảng trắng hai đầu', `def refusal(what, value, allowed):
    if value in allowed:
        return ""
    near = [a for a in allowed if a.lower() == value.strip().lower()]
    return f'no {what} "{value}"; there are {", ".join(allowed)}' + (f"; did you mean {near[0]}?" if len(near) == 1 else "")
`]],
    dung: [['lọc ký tự', `def refusal(what, value, allowed):
    if value in allowed:
        return ""

    def bare(text):
        return "".join(c for c in text.casefold() if c not in " -_")

    parts = [f'no {what} "{value}"', "there are " + ", ".join(allowed)]
    same = [a for a in allowed if bare(a) == bare(value)]
    if len(same) == 1:
        parts.append("did you mean " + same[0] + "?")
    return "; ".join(parts)
`]],
  }),
]);
