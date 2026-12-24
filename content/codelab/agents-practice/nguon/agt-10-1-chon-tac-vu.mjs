import { ham, modun } from './_agents.mjs';

export default modun('agt-10-1-chon-tac-vu', '10.1 From the jobs to the tools', [
  ham({
    ten: ['The smallest set of tools', 'Bộ tool nhỏ nhất'], kho: 'EASY', phut: 15, kn: ['set union', 'grouping'],
    mo: ['You have written down for each job which tools it really needs. Write `plan(jobs, offered)`. `jobs` is a list of `(kind, tools)`, `offered` the list of all tools that somebody wants to build.', 'Bạn đã ghi cho từng việc nó thật sự cần những tool nào. Viết `plan(jobs, offered)`. `jobs` là danh sách `(kind, tools)`, `offered` là danh sách mọi tool mà ai đó muốn làm.'],
    yeu: [['Return `(profiles, superfluous, missing)`.', 'Trả `(profiles, superfluous, missing)`.'], ['`profiles`: dict from a kind to the sorted list of the tools that jobs of this kind need (together).', '`profiles`: dict từ loại việc tới danh sách đã sắp xếp gồm các tool mà việc loại đó cần (gộp lại).'], ['`superfluous`: offered, but needed by no job. `missing`: needed, but not offered. Both sorted.', '`superfluous`: có đề nghị làm mà không việc nào cần. `missing`: có việc cần mà không ai đề nghị. Cả hai đều sắp xếp.']],
    dau: `def plan(jobs, offered):
    pass
`,
    giai: `def plan(jobs, offered):
    needs = {}
    for kind, tools in jobs:
        needs.setdefault(kind, set()).update(tools)
    all_needed = set().union(*needs.values())
    profiles = {kind: sorted(tools) for kind, tools in needs.items()}
    return profiles, sorted(set(offered) - all_needed), sorted(all_needed - set(offered))
`,
    ca: [
      ['plan([("lend", ["find_book", "lend"]), ("look", ["find_book"]), ("lend", ["lend", "reserve"])], ["find_book", "lend", "run_sql"])', ['one too many, one missing', 'thừa một, thiếu một'], { mong: "({'lend': ['find_book', 'lend', 'reserve'], 'look': ['find_book']}, ['run_sql'], ['reserve'])" }],
      ['plan([("refuse", [])], ["cancel_fee"])', ['a job without any tool', 'việc không cần tool nào'], { mong: "({'refuse': []}, ['cancel_fee'], [])" }],
      ['plan([], [])', ['nothing yet', 'chưa có gì'], { mong: '({}, [], [])' }],
      ['plan([("b", ["y"]), ("a", ["x"]), ("b", ["x"])], ["x", "y", "x"])', ['an offer named twice', 'một tool được nêu hai lần'], { mong: "({'b': ['x', 'y'], 'a': ['x']}, [], [])" }],
    ], an: 1,
    goiY: [['`dict.setdefault(kind, set())` gives the set of this kind and creates it if necessary.', '`dict.setdefault(kind, set())` trả set của loại đó, chưa có thì tạo.'], ['Superfluous and missing are differences of the same two sets, once in each direction.', 'Thừa và thiếu là hiệu của cùng hai set, mỗi chiều một lần.']],
    loi: [['One common set for all kinds: then a run that only looks also gets the tool that lends.', 'Dùng một set chung cho mọi loại: khi đó lượt chạy chỉ để xem cũng được cấp tool cho mượn.'], ['Leaving out a kind that needs no tool: the program later finds no profile for it, and somebody writes “then simply all”.', 'Bỏ mất loại việc không cần tool: về sau chương trình không tìm thấy hồ sơ quyền của nó, và có người viết “vậy thì cho hết”.']],
    gt: ['Every tool costs twice: its description is sent in every round, and it is one more thing that can be misused. `run_sql` looks practical because it replaces all the others; that is also what is wrong with it.', 'Tool nào cũng tốn hai lần: lời mô tả của nó được gửi trong mọi lượt, và nó là thêm một thứ có thể bị lạm dụng. `run_sql` trông tiện vì thay được mọi tool khác; đó cũng chính là chỗ dở của nó.'],
    sai: [['chỉ việc cuối của mỗi loại', `def plan(jobs, offered):
    needs = {kind: set(tools) for kind, tools in jobs}
    u = set().union(*needs.values())
    return {k: sorted(v) for k, v in needs.items()}, sorted(set(offered) - u), sorted(u - set(offered))
`], ['bỏ loại không cần tool', `def plan(jobs, offered):
    needs = {}
    for kind, tools in jobs:
        for t in tools:
            needs.setdefault(kind, set()).add(t)
    u = set().union(*needs.values())
    return {k: sorted(v) for k, v in needs.items()}, sorted(set(offered) - u), sorted(u - set(offered))
`]],
    dung: [['danh sách', `def plan(jobs, offered):
    profiles = {}
    for kind, tools in jobs:
        profiles[kind] = sorted({*profiles.get(kind, []), *tools})
    needed = {tool for tools in profiles.values() for tool in tools}
    superfluous = sorted({tool for tool in offered if tool not in needed})
    return (profiles, superfluous, sorted(needed.difference(offered)))
`]],
  }),
]);
