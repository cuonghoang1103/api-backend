import { ham, modun } from './_agents.mjs';

export default modun('agt-0-2-khi-nao-can-agent', '0.2 Workflow or agent?', [
  ham({
    ten: ['Always the same way?', 'Có phải lúc nào cũng một đường?'], kho: 'EASY', phut: 12, kn: ['set', 'grouping'],
    mo: ['A colleague has noted for some finished jobs which tools were used, in order. If all jobs of a kind took the same way, a fixed workflow is enough for this kind. Write `sort_out(jobs)`; `jobs` is a list of `(kind, [tool, …])`.', 'Đồng nghiệp đã ghi lại vài việc làm xong dùng những tool nào, theo thứ tự. Nếu mọi việc thuộc một loại đều đi cùng một đường thì loại đó chỉ cần một quy trình cố định. Viết `sort_out(jobs)`; `jobs` là danh sách `(kind, [tool, …])`.'],
    yeu: [['Return a dict from each kind to the text `"workflow"` (one single way), `"agent"` (several ways) or `"too few"` (fewer than 3 jobs of this kind).', 'Trả dict nối mỗi loại với chuỗi `"workflow"` (đúng một đường), `"agent"` (nhiều đường) hoặc `"too few"` (chưa tới 3 việc loại này).'], ['The order of the tools counts: A then B is another way than B then A.', 'Thứ tự tool có tính: A rồi B khác với B rồi A.']],
    dau: `def sort_out(jobs):
    pass
`,
    giai: `def sort_out(jobs):
    ways = {}
    for kind, tools in jobs:
        ways.setdefault(kind, []).append(tuple(tools))
    found = {}
    for kind, seen in ways.items():
        if len(seen) < 3:
            found[kind] = "too few"
        else:
            found[kind] = "workflow" if len(set(seen)) == 1 else "agent"
    return found
`,
    ca: [
      ['sort_out([("refund", ["find", "ask"])] * 3)', ['three times the same way', 'ba lần cùng một đường'], { mong: "{'refund': 'workflow'}" }],
      ['sort_out([("multi", ["find", "plan"]), ("multi", ["plan", "find"]), ("multi", ["find", "plan"])])', ['the same tools in another order', 'cùng tool, khác thứ tự'], { mong: "{'multi': 'agent'}" }],
      ['sort_out([("look", ["find"]), ("look", ["find"])])', ['only two jobs', 'mới có hai việc'], { mong: "{'look': 'too few'}" }],
      ['sort_out([("a", []), ("b", ["x"]), ("a", []), ("b", ["y"]), ("a", []), ("b", ["x"])])', ['two kinds mixed, one without any tool', 'hai loại xen nhau, một loại không dùng tool nào'], { mong: "{'a': 'workflow', 'b': 'agent'}" }],
      ['sort_out([])', ['no jobs', 'chưa có việc nào'], { mong: '{}' }],
    ], an: 2,
    goiY: [['A list cannot be put into a set, a tuple can.', 'Danh sách không bỏ vào set được, tuple thì được.'], ['Count the jobs first; two equal ways prove little.', 'Đếm số việc trước; hai đường giống nhau chưa chứng minh được gì.']],
    loi: [['`set(tools)` for the way: the order is lost, and “plan, then look” counts as the same.', 'Lấy `set(tools)` làm đường đi: mất thứ tự, và “đặt lịch rồi mới xem” bị coi là như nhau.'], ['Counting different ways and forgetting how many jobs there were: one single job is always “the same way”.', 'Đếm số đường khác nhau mà quên đếm số việc: chỉ có một việc thì lúc nào cũng “cùng một đường”.']],
    gt: ['In the written solutions of the course, 36 jobs need 12 different orders of tools, but most kinds only one. Whoever sees this first saves an agent where a function is enough.', 'Trong các lời giải soạn sẵn của khoá, 36 việc cần 12 thứ tự gọi tool khác nhau, nhưng phần lớn các loại chỉ có một. Ai nhìn ra điều này trước thì đỡ phải dựng agent ở chỗ chỉ cần một hàm.'],
    sai: [['mất thứ tự', `def sort_out(jobs):
    ways, n = {}, {}
    for kind, tools in jobs:
        ways.setdefault(kind, set()).add(frozenset(tools))
        n[kind] = n.get(kind, 0) + 1
    return {k: "too few" if n[k] < 3 else "workflow" if len(w) == 1 else "agent" for k, w in ways.items()}
`], ['quên quá ít', `def sort_out(jobs):
    ways = {}
    for kind, tools in jobs:
        ways.setdefault(kind, set()).add(tuple(tools))
    return {k: "workflow" if len(w) == 1 else "agent" for k, w in ways.items()}
`]],
    dung: [['Counter', `from collections import Counter


def sort_out(jobs):
    many = Counter(kind for kind, _ in jobs)
    ways = Counter(kind for kind, _ in {(kind, " > ".join(tools)) for kind, tools in jobs})

    def word(kind):
        if many[kind] <= 2:
            return "too few"
        return "agent" if ways[kind] > 1 else "workflow"

    return {kind: word(kind) for kind in many}
`]],
  }),
]);
