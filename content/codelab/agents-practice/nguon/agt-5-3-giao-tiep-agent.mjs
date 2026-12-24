import { ham, modun } from './_agents.mjs';

export default modun('agt-5-3-giao-tiep-agent', '5.3 What came back?', [
  ham({
    ten: ['Checking the returns', 'Kiểm hàng trả về'], kho: 'EASY', phut: 15, kn: ['dict', 'set'],
    mo: ['The leader has given out parcels and collects the reports of the helpers. Write `returns(given, reports)`. `given` is the list of codes, a report is a pair `(code, status)`.', 'Người điều phối đã giao các đơn đi và đang gom báo cáo của cộng sự. Viết `returns(given, reports)`. `given` là danh sách mã, mỗi báo cáo là một cặp `(code, status)`.'],
    yeu: [['Return a dict with exactly these four keys, each with a sorted list of codes without repetitions:', 'Trả về dict có đúng bốn khoá này, mỗi khoá là danh sách mã đã sắp xếp, không lặp:'], ['`"missing"`: given out, no report. `"unasked"`: reported, but never given out.', '`"missing"`: đã giao mà không có báo cáo. `"unasked"`: có báo cáo mà chưa từng giao.'], ['`"contradicting"`: given out, and there are reports with **different** statuses. `"open"`: given out, all reports agree, and the status is not `"done"`.', '`"contradicting"`: đã giao, và có các báo cáo với status **khác nhau**. `"open"`: đã giao, mọi báo cáo giống nhau, và status không phải `"done"`.']],
    dau: `def returns(given, reports):
    pass
`,
    giai: `def returns(given, reports):
    said = {}
    for code, status in reports:
        said.setdefault(code, set()).add(status)
    asked = set(given)
    return {
        "missing": sorted(asked - set(said)),
        "unasked": sorted(set(said) - asked),
        "contradicting": sorted(c for c in asked if len(said.get(c, ())) > 1),
        "open": sorted(
            c for c in asked if len(said.get(c, ())) == 1 and said[c] != {"done"}
        ),
    }
`,
    ca: [
      ['returns(["SM-1", "SM-2"], [("SM-1", "done"), ("SM-2", "done")])', ['all is well', 'mọi thứ ổn'], { mong: "{'missing': [], 'unasked': [], 'contradicting': [], 'open': []}" }],
      ['returns(["SM-2", "SM-1"], [])', ['silence', 'im lặng'], { mong: "{'missing': ['SM-1', 'SM-2'], 'unasked': [], 'contradicting': [], 'open': []}" }],
      ['returns(["SM-1"], [("SM-1", "refused"), ("SM-9", "done")])', ['one refused, one that nobody asked for', 'một đơn bị từ chối, một đơn không ai nhờ'], { mong: "{'missing': [], 'unasked': ['SM-9'], 'contradicting': [], 'open': ['SM-1']}" }],
      ['returns(["SM-1"], [("SM-1", "done"), ("SM-1", "refused")])', ['two helpers, two opinions', 'hai cộng sự, hai ý'], { mong: "{'missing': [], 'unasked': [], 'contradicting': ['SM-1'], 'open': []}" }],
      ['returns(["SM-1", "SM-1"], [("SM-1", "done"), ("SM-1", "done")])', ['the same thing twice is no contradiction', 'nói hai lần giống nhau thì không mâu thuẫn'], { mong: "{'missing': [], 'unasked': [], 'contradicting': [], 'open': []}" }],
      ['returns(["A", "A", "B"], [("B", "refused"), ("B", "done")])', ['given out twice, and a contradiction that is not open', 'giao hai lần, và mâu thuẫn thì không tính là open'], { mong: "{'missing': ['A'], 'unasked': [], 'contradicting': ['B'], 'open': []}" }],
      ['returns([], [("B", "done"), ("A", "refused"), ("A", "done")])', ['nothing given out: everything is unasked, and only that', 'chưa giao gì: mọi thứ đều là không ai nhờ, và chỉ vậy thôi'], { mong: "{'missing': [], 'unasked': ['A', 'B'], 'contradicting': [], 'open': []}" }],
    ], an: 2,
    goiY: [['First collect for each code the **set** of its statuses.', 'Trước hết gom cho mỗi mã một **tập hợp** các status.'], ['Then the four lists are four questions to this dict.', 'Sau đó bốn danh sách là bốn câu hỏi đặt cho dict này.']],
    loi: [['`dict(reports)`: the last report wins, and the contradiction has disappeared.', '`dict(reports)`: báo cáo cuối cùng thắng, và mâu thuẫn biến mất.'], ['Only looking for what is missing: that a helper has done **more** than asked is noticed by nobody.', 'Chỉ tìm thứ còn thiếu: cộng sự làm **nhiều hơn** được nhờ thì không ai hay.']],
    gt: ['Do not let two contradicting helpers discuss it. Look into the database (Lesson 5.3).', 'Đừng để hai cộng sự nói ngược nhau đem ra tranh luận. Hãy mở kho xem (Bài 5.3).'],
    sai: [['báo cáo cuối thắng', `def returns(given, reports):
    said, asked = dict(reports), set(given)
    return {"missing": sorted(asked - set(said)), "unasked": sorted(set(said) - asked), "contradicting": [], "open": sorted(c for c in asked if c in said and said[c] != "done")}
`], ['hai báo cáo là mâu thuẫn', `def returns(given, reports):
    said = {}
    for c, s in reports:
        said.setdefault(c, []).append(s)
    asked = set(given)
    return {"missing": sorted(asked - set(said)), "unasked": sorted(set(said) - asked), "contradicting": sorted(c for c in asked if len(said.get(c, [])) > 1), "open": sorted(c for c in asked if len(said.get(c, [])) == 1 and said[c] != ["done"])}
`], ['không lọc theo đơn đã giao', `def returns(given, reports):
    said = {}
    for c, s in reports:
        said.setdefault(c, set()).add(s)
    asked = set(given)
    return {"missing": sorted(asked - set(said)), "unasked": sorted(set(said) - asked), "contradicting": sorted(c for c in said if len(said[c]) > 1), "open": sorted(c for c in said if len(said[c]) == 1 and said[c] != {"done"})}
`]],
    dung: [['đi từng mã', `def returns(given, reports):
    out = {"missing": [], "unasked": [], "contradicting": [], "open": []}
    for code in sorted(set(given) | {c for c, _ in reports}):
        statuses = {s for c, s in reports if c == code}
        if code not in given:
            out["unasked"].append(code)
        elif not statuses:
            out["missing"].append(code)
        elif len(statuses) > 1:
            out["contradicting"].append(code)
        elif "done" not in statuses:
            out["open"].append(code)
    return out
`]],
  }),
]);
