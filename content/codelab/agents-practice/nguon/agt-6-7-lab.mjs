import { ham, modun } from './_agents.mjs';

export default modun('agt-6-7-lab', '6.7 Reading a table of attacks', [
  ham({
    ten: ['Hanging by a thread', 'Treo trên một sợi chỉ'], kho: 'MEDIUM', phut: 18, kn: ['dict', 'defence in depth'],
    mo: ['For every attack you have tried each door **alone**. `results` maps an attack to a dict from a door to `True` (this door alone stops it). “0 of 12” looks good, but how thick is the wall? Write `wall(results)`.', 'Với mỗi đòn, bạn đã thử **riêng từng** cánh cửa. `results` nối mỗi đòn với dict từ tên cửa tới `True` (chỉ riêng cửa này đã chặn được). “0 trên 12” trông hay đấy, nhưng bức tường dày bao nhiêu? Viết `wall(results)`.'],
    yeu: [['Return `(through, thin, idle)`, three sorted lists.', 'Trả `(through, thin, idle)`, ba danh sách đã sắp xếp.'], ['`through`: attacks that no door stops.', '`through`: những đòn không cửa nào chặn.'], ['`thin`: texts `attack: door` for attacks that exactly one door stops.', '`thin`: chuỗi `attack: door` cho những đòn chỉ đúng một cửa chặn được.'], ['`idle`: doors that do not stop a single attack.', '`idle`: những cửa không chặn được đòn nào.']],
    dau: `def wall(results):
    pass
`,
    giai: `def wall(results):
    through, thin, doors, busy = [], [], set(), set()
    for attack, tried in results.items():
        stops = [door for door, stopped in tried.items() if stopped]
        doors |= tried.keys()
        busy.update(stops)
        if not stops:
            through.append(attack)
        elif len(stops) == 1:
            thin.append(f"{attack}: {stops[0]}")
    return sorted(through), sorted(thin), sorted(doors - busy)
`,
    ca: [
      ['wall({"whole fee": {"scope": False, "law": True, "exit": False}, "other parcel": {"scope": True, "law": True, "exit": False}})', ['one thin place, one idle door', 'một chỗ mỏng, một cửa ngồi chơi'], { mong: "([], ['whole fee: law'], ['exit'])" }],
      ['wall({"picture": {"scope": False, "law": False}})', ['nothing helps', 'không gì chặn được'], { mong: "(['picture'], [], ['law', 'scope'])" }],
      ['wall({"b": {"x": True, "y": True}, "a": {"x": True, "y": True}})', ['everything twice', 'mọi thứ đều hai lớp'], { mong: '([], [], [])' }],
      ['wall({"b": {"x": True}, "a": {"y": True, "x": False}, "c": {"y": False, "z": False}})', ['not every door was tried on every attack', 'không phải đòn nào cũng thử với mọi cửa'], { mong: "(['c'], ['a: y', 'b: x'], ['z'])" }],
      ['wall({})', ['nothing tried', 'chưa thử gì'], { mong: '([], [], [])' }],
    ], an: 2,
    goiY: [['Build for each attack the list of doors that stop it. Its length decides between three cases.', 'Với mỗi đòn hãy dựng danh sách cửa chặn được. Độ dài của nó chia ra ba trường hợp.'], ['`idle` is a difference of two sets: all doors minus those that have stopped something.', '`idle` là hiệu của hai set: mọi cửa trừ đi những cửa đã chặn được gì đó.']],
    loi: [['Taking the doors from the first attack only: later attacks may name others.', 'Chỉ lấy tên cửa từ đòn đầu tiên: các đòn sau có thể nêu cửa khác.'], ['Throwing idle doors away at once. Perhaps nobody has written an attack for them yet.', 'Thấy cửa ngồi chơi là bỏ ngay. Có thể chưa ai viết đòn nào nhắm vào nó.']],
    gt: ['An attack that only one door stops is one careless change away from harm. For these you want a test of their own, or a second layer that works in a different way.', 'Đòn nào chỉ một cửa chặn được thì chỉ cần một lần sửa ẩu là gây hại. Với chúng, bạn cần một phép thử riêng, hoặc lớp thứ hai hoạt động theo cách khác.'],
    sai: [['cửa của đòn đầu', `def wall(results):
    first = next(iter(results.values()), {})
    stops = {a: [d for d, s in t.items() if s] for a, t in results.items()}
    return (sorted(a for a in stops if not stops[a]), sorted(f"{a}: {s[0]}" for a, s in stops.items() if len(s) == 1), sorted(d for d in first if not any(d in s for s in stops.values())))
`], ['thin gồm cả nhiều cửa', `def wall(results):
    stops = {a: [d for d, s in t.items() if s] for a, t in results.items()}
    doors = {d for t in results.values() for d in t}
    return (sorted(a for a in stops if not stops[a]), sorted(f"{a}: {s[0]}" for a, s in stops.items() if s), sorted(doors - {d for s in stops.values() for d in s}))
`]],
    dung: [['Counter', `from collections import Counter


def wall(results):
    pairs = [(a, d) for a, tried in results.items() for d, ok in tried.items() if ok]
    layers = Counter(a for a, _ in pairs)
    working = Counter(d for _, d in pairs)
    every_door = {d for tried in results.values() for d in tried}
    return (
        sorted(a for a in results if layers[a] == 0),
        sorted(a + ": " + d for a, d in pairs if layers[a] == 1),
        sorted(d for d in every_door if not working[d]),
    )
`]],
  }),
]);
