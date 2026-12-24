import { ham, modun } from './_agents.mjs';

export default modun('agt-8-3-tracing', '8.3 Reading times', [
  ham({
    ten: ['How long did we really wait?', 'Thật ra ta đã chờ bao lâu?'], kho: 'MEDIUM', phut: 22, kn: ['intervals', 'sorting'],
    mo: ['Four tools of 0.3 seconds each ran at the same time. The sum of the spans says 1.2 seconds, the clock on the wall says 0.3. Write `waited(spans, kind)`: how many seconds at least one span of this kind was running.', 'Bốn tool, mỗi cái 0,3 giây, chạy cùng lúc. Cộng các đoạn thì ra 1,2 giây, còn đồng hồ treo tường nói 0,3. Viết `waited(spans, kind)`: có bao nhiêu giây ít nhất một đoạn thuộc loại này đang chạy.'],
    yeu: [['A span is a dict with `name`, `begin` and `seconds`. It belongs to the kind if the **first word** of its name is `kind` (`"execute_tool find_parcel"` belongs to `"execute_tool"`).', 'Mỗi đoạn là một dict có `name`, `begin` và `seconds`. Nó thuộc loại đó nếu **chữ đầu tiên** của tên là `kind` (`"execute_tool find_parcel"` thuộc loại `"execute_tool"`).'], ['Time that is covered several times counts once. The spans come in any order. Return a float rounded to 3 places, also for whole seconds (`3.0`), and `0.0` if there is no such span.', 'Khoảng thời gian bị phủ nhiều lần chỉ tính một lần. Các đoạn tới theo thứ tự bất kỳ. Trả về số thực (float) làm tròn 3 chữ số, cả khi tròn giây (`3.0`); không có đoạn nào thì `0.0`.']],
    dau: `def waited(spans, kind):
    pass
`,
    giai: `def waited(spans, kind):
    times = sorted(
        (span["begin"], span["begin"] + span["seconds"])
        for span in spans
        if span["name"].split()[0] == kind
    )
    total, until = 0.0, float("-inf")
    for begin, end in times:
        if end > until:
            total += end - max(begin, until)
            until = end
    return round(total, 3)
`,
    ca: [
      ['float(waited([{"name": "chat m", "begin": 0, "seconds": 2}, {"name": "chat m", "begin": 5, "seconds": 1.5}], "chat"))', ['one after the other', 'lần lượt'], { mong: '3.5' }],
      ['float(waited([{"name": "execute_tool a", "begin": 1, "seconds": 0.3}] * 4, "execute_tool"))', ['four at the same time', 'bốn cái cùng lúc'], { mong: '0.3' }],
      ['float(waited([{"name": "execute_tool a", "begin": 1, "seconds": 2}, {"name": "execute_tool b", "begin": 2, "seconds": 2}], "execute_tool"))', ['overlapping', 'chồng lên nhau một phần'], { mong: '3.0' }],
      ['float(waited([{"name": "execute_tool a", "begin": 0, "seconds": 9}, {"name": "execute_tool b", "begin": 1, "seconds": 1}, {"name": "execute_tool c", "begin": 5, "seconds": 1}], "execute_tool"))', ['short ones inside a long one', 'các đoạn ngắn nằm trong đoạn dài'], { mong: '9.0' }],
      ['float(waited([{"name": "chat m", "begin": 0, "seconds": 4}, {"name": "chatter x", "begin": 9, "seconds": 5}], "chat"))', ['another kind with a similar name', 'loại khác có tên gần giống'], { mong: '4.0' }],
      ['float(waited([], "chat"))', ['an empty trace', 'vết chạy trống'], { mong: '0.0' }],
      ['float(waited([{"name": "chat m", "begin": 7, "seconds": 1}, {"name": "chat m", "begin": 0, "seconds": 1}, {"name": "chat m", "begin": 0.5, "seconds": 1}], "chat"))', ['not sorted', 'chưa sắp xếp'], { mong: '2.5' }],
    ], an: 2,
    goiY: [['Sort by the beginning and remember until when everything is already covered.', 'Xếp theo lúc bắt đầu và nhớ xem tới thời điểm nào thì đã được phủ.'], ['A new span only adds what lies behind this point.', 'Một đoạn mới chỉ góp thêm phần nằm sau thời điểm đó.']],
    loi: [['`sum(seconds)`: that is the work of all together, not the waiting.', '`sum(seconds)`: đó là công sức của tất cả cộng lại, không phải thời gian chờ.'], ['Last end minus first beginning: then the pauses are counted as well.', 'Lúc cuối trừ lúc đầu: khi đó các khoảng nghỉ cũng bị tính vào.']],
    gt: ['Compare `waited(spans, "chat")` with `waited(spans, "execute_tool")`, and you know whether a faster model or faster tools would help (Lesson 9.3).', 'So `waited(spans, "chat")` với `waited(spans, "execute_tool")` là biết nên tìm mô hình nhanh hơn hay làm tool nhanh hơn (Bài 9.3).'],
    sai: [['cộng thẳng', `def waited(spans, kind):
    return round(float(sum(s["seconds"] for s in spans if s["name"].split()[0] == kind)), 3)
`], ['cuối trừ đầu', `def waited(spans, kind):
    t = [(s["begin"], s["begin"] + s["seconds"]) for s in spans if s["name"].split()[0] == kind]
    return round(float(max(b for _, b in t) - min(a for a, _ in t)), 3) if t else 0.0
`], ['quên đoạn nằm bên trong', `def waited(spans, kind):
    t = sorted((s["begin"], s["begin"] + s["seconds"]) for s in spans if s["name"].split()[0] == kind)
    total, until = 0.0, float("-inf")
    for a, b in t:
        total += b - max(a, until)
        until = b
    return round(total, 3)
`], ['so đầu chuỗi', `def waited(spans, kind):
    t = sorted((s["begin"], s["begin"] + s["seconds"]) for s in spans if s["name"].startswith(kind))
    total, until = 0.0, float("-inf")
    for a, b in t:
        if b > until:
            total += b - max(a, until)
            until = b
    return round(total, 3)
`]],
    dung: [['gộp các khoảng', `def waited(spans, kind):
    merged = []
    for s in sorted(spans, key=lambda s: s["begin"]):
        if s["name"].partition(" ")[0] != kind:
            continue
        a, b = s["begin"], s["begin"] + s["seconds"]
        if merged and a <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    return round(sum((b - a for a, b in merged), 0.0), 3)
`]],
  }),
]);
