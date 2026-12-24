import { ham, modun } from './_agents.mjs';

export default modun('agt-5-2-orchestrator', '5.2 Dividing the work', [
  ham({
    ten: ['Who can start already?', 'Ai bắt đầu được rồi?'], kho: 'MEDIUM', phut: 22, kn: ['graph', 'set'],
    mo: ['The leader has cut a job into parts. Some need the result of others. Write `waves(parts)`: groups of parts that may run at the same time, one group after the other. `parts` maps each name to the list of names that must be finished first.', 'Người điều phối đã cắt việc thành nhiều phần. Có phần cần kết quả của phần khác. Viết `waves(parts)`: các nhóm phần việc chạy được cùng lúc, nhóm này xong mới tới nhóm kia. `parts` nối mỗi tên với danh sách những tên phải xong trước.'],
    yeu: [['Each part comes into the **earliest** group in which everything it needs is finished. The names in a group are in alphabetical order.', 'Mỗi phần nằm ở nhóm **sớm nhất** mà mọi thứ nó cần đã xong. Trong nhóm, các tên xếp theo bảng chữ cái.'], ['A part needs something that does not exist: `ValueError` with the text `unknown part: x` (only the first one in alphabetical order). Check this first, before looking for circles.', 'Phần nào cần một thứ không tồn tại: `ValueError` với chữ `unknown part: x` (chỉ cái đầu tiên theo bảng chữ cái). Kiểm điều này trước, rồi mới tìm vòng.'], ['Parts wait for each other in a circle: `ValueError` with the text `circle: a, b` (all that can never start, in alphabetical order).', 'Các phần chờ nhau thành vòng: `ValueError` với chữ `circle: a, b` (mọi phần không bao giờ bắt đầu được, theo bảng chữ cái).']],
    dau: `def waves(parts):
    pass
`,
    giai: `def waves(parts):
    unknown = {need for needs in parts.values() for need in needs} - set(parts)
    if unknown:
        raise ValueError(f"unknown part: {min(unknown)}")
    done, groups = set(), []
    while len(done) < len(parts):
        ready = sorted(
            name for name, needs in parts.items()
            if name not in done and set(needs) <= done
        )
        if not ready:
            raise ValueError("circle: " + ", ".join(sorted(set(parts) - done)))
        groups.append(ready)
        done |= set(ready)
    return groups
`,
    ca: [
      ['waves({"look": [], "rules": [], "plan": ["look", "rules"], "tell": ["plan"]})', ['three waves', 'ba nhóm'], { mong: "[['look', 'rules'], ['plan'], ['tell']]" }],
      ['waves({"b": [], "a": []})', ['nobody waits', 'không ai phải chờ'], { mong: "[['a', 'b']]" }],
      ['waves({})', ['nothing to do', 'không có việc'], { mong: '[]' }],
      ['waves({"z": ["y"], "y": ["x"], "x": [], "early": []})', ['as early as possible', 'càng sớm càng tốt'], { mong: "[['early', 'x'], ['y'], ['z']]" }],
      ['waves({"pay": ["approve"], "look": []})', ['a part that nobody does', 'một phần không ai làm'], { nem: 'ValueError', chua: 'unknown part: approve' }],
      ['waves({"a": ["b"], "b": ["a"], "c": []})', ['two wait for each other', 'hai bên chờ nhau'], { nem: 'ValueError', chua: 'circle: a, b' }],
      ['waves({"a": ["b"], "b": ["a"], "c": ["a"], "d": []})', ['whoever waits for a circle can never start either', 'ai chờ một cái vòng thì cũng không bao giờ bắt đầu được'], { nem: 'ValueError', chua: 'circle: a, b, c' }],
      ['waves({"b": ["y"], "a": ["x", "z"]})', ['three unknown ones: name the first', 'ba cái lạ: nêu cái đầu tiên'], { nem: 'ValueError', chua: '^unknown part: x$' }],
      ['waves({"b": ["a"], "a": ["b"]})', ['the circle in alphabetical order', 'cái vòng theo bảng chữ cái'], { nem: 'ValueError', chua: '^circle: a, b$' }],
      ['waves({"b": ["a"], "a": ["b", "q"]})', ['an unknown part and a circle: the unknown part comes first', 'vừa có cái lạ vừa có vòng: báo cái lạ trước'], { nem: 'ValueError', chua: '^unknown part: q$' }],
      ['waves({"a": ["a"]})', ['waiting for itself', 'tự chờ chính mình'], { nem: 'ValueError', chua: 'circle: a' }],
    ], an: 2,
    goiY: [['Again and again: who is not finished, and needs only finished ones?', 'Lặp đi lặp lại: ai chưa xong, và chỉ cần những phần đã xong?'], ['`set(needs) <= done` asks whether all needs are finished.', '`set(needs) <= done` hỏi xem mọi thứ nó cần đã xong chưa.']],
    loi: [['Adding a name to `done` while the group is still being collected: then two parts land in one group although one waits for the other.', 'Thêm tên vào `done` trong lúc còn đang gom nhóm: khi đó hai phần rơi vào cùng nhóm dù phần này chờ phần kia.'], ['No check for “nobody is ready”: the loop then never ends.', 'Không kiểm “chẳng ai sẵn sàng”: vòng lặp sẽ không bao giờ dừng.']],
    gt: ['The program finds the order, not the model. And a circle is reported before a single helper has cost money.', 'Thứ tự do chương trình tìm ra, không phải mô hình. Và cái vòng được báo trước khi có cộng sự nào kịp tốn tiền.'],
    sai: [['thêm vào done ngay khi gom', `def waves(parts):
    unknown = {n for v in parts.values() for n in v} - set(parts)
    if unknown:
        raise ValueError(f"unknown part: {min(unknown)}")
    done, groups = set(), []
    while len(done) < len(parts):
        ready = []
        for name in sorted(parts):
            if name not in done and set(parts[name]) <= done:
                ready.append(name)
                done.add(name)
        if not ready:
            raise ValueError("circle: " + ", ".join(sorted(set(parts) - done)))
        groups.append(sorted(ready))
    return groups
`], ['mỗi nhóm một phần', `def waves(parts):
    unknown = {n for v in parts.values() for n in v} - set(parts)
    if unknown:
        raise ValueError(f"unknown part: {min(unknown)}")
    done, groups = set(), []
    while len(done) < len(parts):
        ready = sorted(n for n, v in parts.items() if n not in done and set(v) <= done)
        if not ready:
            raise ValueError("circle: " + ", ".join(sorted(set(parts) - done)))
        groups.append(ready[:1])
        done.add(ready[0])
    return groups
`], ['bỏ qua thứ không tồn tại', `def waves(parts):
    done, groups = set(), []
    while len(done) < len(parts):
        ready = sorted(n for n, v in parts.items() if n not in done and set(v) & set(parts) <= done)
        if not ready:
            raise ValueError("circle: " + ", ".join(sorted(set(parts) - done)))
        groups.append(ready)
        done |= set(ready)
    return groups
`], ['in hết các tên lạ', `def waves(parts):
    unknown = {n for v in parts.values() for n in v} - set(parts)
    if unknown:
        raise ValueError("unknown part: " + ", ".join(sorted(unknown)))
    done, groups = set(), []
    while len(done) < len(parts):
        ready = sorted(n for n, v in parts.items() if n not in done and set(v) <= done)
        if not ready:
            raise ValueError("circle: " + ", ".join(n for n in parts if n not in done))
        groups.append(ready)
        done |= set(ready)
    return groups
`]],
    dung: [['tính độ sâu', `def waves(parts):
    missing = sorted(n for v in parts.values() for n in v if n not in parts)
    if missing:
        raise ValueError("unknown part: " + missing[0])
    depth = {}
    changed = True
    while changed:
        changed = False
        for name, needs in parts.items():
            if name not in depth and all(n in depth for n in needs):
                depth[name] = 1 + max((depth[n] for n in needs), default=-1)
                changed = True
    stuck = sorted(n for n in parts if n not in depth)
    if stuck:
        raise ValueError("circle: " + ", ".join(stuck))
    groups = [[] for _ in range(1 + max(depth.values(), default=-1))]
    for name in sorted(parts):
        groups[depth[name]].append(name)
    return groups
`]],
  }),
]);
