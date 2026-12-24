import { ham, modun } from './_agents.mjs';

export default modun('agt-9-4-tran-an-toan', '9.4 Reserve, then settle', [
  ham({
    ten: ['Who gets no round any more?', 'Ai không còn được chạy nữa?'], kho: 'MEDIUM', phut: 22, kn: ['dict', 'state'],
    mo: ['Many runs go on at the same time and share a limit per user. Before each round the worst case is reserved, afterwards the real costs are entered. Write `refused(events, limit)`: the numbers of the events that were refused.', 'Nhiều lượt chạy diễn ra cùng lúc và dùng chung một trần cho mỗi người. Trước mỗi vòng thì giữ chỗ cho trường hợp xấu nhất, xong rồi mới ghi chi phí thật. Viết `refused(events, limit)`: số thứ tự của những sự kiện bị từ chối.'],
    yeu: [['An event is `("reserve", user, run, worst)` or `("settle", user, run, real)`; they are numbered from 0. Each run reserves at most one round at a time.', 'Mỗi sự kiện là `("reserve", user, run, worst)` hoặc `("settle", user, run, real)`, đánh số từ 0. Mỗi lượt chạy chỉ giữ chỗ cho một vòng tại một thời điểm.'], ['A reservation is refused if what the user has already spent and reserved **plus** the new worst case is more than `limit`. Then nothing is entered.', 'Giữ chỗ bị từ chối nếu số người đó đã tiêu và đang giữ **cộng** trường hợp xấu nhất mới vượt `limit`. Khi đó không ghi gì cả.'], ['`settle` replaces the reservation of this run by the real costs. A `settle` without a reservation is ignored.', '`settle` thay chỗ đã giữ của lượt chạy đó bằng chi phí thật. `settle` mà không có chỗ nào đang giữ thì bỏ qua.']],
    dau: `def refused(events, limit):
    pass
`,
    giai: `def refused(events, limit):
    used, held, out = {}, {}, []
    for number, (what, user, run, amount) in enumerate(events):
        if what == "reserve":
            if used.get(user, 0) + amount > limit:
                out.append(number)
            else:
                used[user] = used.get(user, 0) + amount
                held[user, run] = amount
        elif (user, run) in held:
            used[user] += amount - held.pop((user, run))
    return out
`,
    ca: [
      ['refused([("reserve", "K", 1, 60), ("reserve", "K", 2, 60)], 100)', ['two at the same time are too much', 'hai lượt cùng lúc là quá trần'], { mong: '[1]' }],
      ['refused([("reserve", "K", 1, 60), ("settle", "K", 1, 10), ("reserve", "K", 2, 60)], 100)', ['after settling there is room again', 'quyết toán xong thì lại có chỗ'], { mong: '[]' }],
      ['refused([("reserve", "K", 1, 60), ("reserve", "L", 1, 60)], 100)', ['another user has a limit of his own', 'người khác có trần riêng'], { mong: '[]' }],
      ['refused([("reserve", "K", 1, 100), ("settle", "K", 1, 100), ("reserve", "K", 1, 1)], 100)', ['exactly the limit is allowed, not one more', 'đúng bằng trần thì được, thêm một thì không'], { mong: '[2]' }],
      ['refused([("reserve", "K", 1, 80), ("reserve", "K", 2, 80), ("settle", "K", 2, 80), ("reserve", "K", 3, 20)], 100)', ['settling something that was refused costs nothing', 'quyết toán một chỗ đã bị từ chối thì không tốn gì'], { mong: '[1]' }],
      ['refused([("reserve", "K", 1, 50), ("settle", "K", 1, 20), ("settle", "K", 1, 20), ("reserve", "K", 2, 80)], 100)', ['settled twice counts once', 'quyết toán hai lần thì tính một lần'], { mong: '[]' }],
      ['refused([("reserve", "K", 1, 60), ("reserve", "L", 1, 30), ("settle", "K", 1, 10), ("reserve", "K", 2, 90)], 100)', ['two users, both with a run number 1', 'hai người, đều có lượt chạy số 1'], { mong: '[]' }],
      ['refused([("reserve", "K", 1, 50), ("settle", "K", 1, 20), ("settle", "K", 1, 20), ("reserve", "K", 2, 81)], 100)', ['settled twice gives nothing back twice', 'quyết toán hai lần cũng không được trả lại hai lần'], { mong: '[3]' }],
      ['refused([], 5)', ['a quiet day', 'một ngày yên ắng'], { mong: '[]' }],
    ], an: 2,
    goiY: [['Two dicts: how much is used by each user (with reservations), and what each run holds.', 'Hai dict: mỗi người đã dùng bao nhiêu (kể cả phần đang giữ), và mỗi lượt chạy đang giữ bao nhiêu.'], ['`held.pop(...)` takes the reservation out, so that it cannot be settled a second time.', '`held.pop(...)` lấy chỗ giữ ra luôn, nên không quyết toán lần thứ hai được.']],
    loi: [['Checking only what has been **spent**: two runs at the same time then both get in.', 'Chỉ kiểm phần **đã tiêu**: khi đó hai lượt cùng lúc đều lọt.'], ['Booking the real costs without taking the reservation back: the user pays twice.', 'Ghi chi phí thật mà không trả lại chỗ đã giữ: người dùng bị tính hai lần.']],
    gt: ['In a real service both steps are one `UPDATE … WHERE` in the database, because several processes book at the same time (Lessons 6.4 and 9.4).', 'Trong dịch vụ thật, mỗi bước là một câu `UPDATE … WHERE` trong cơ sở dữ liệu, vì nhiều tiến trình cùng ghi một lúc (Bài 6.4 và 9.4).'],
    sai: [['chỉ nhìn phần đã tiêu', `def refused(events, limit):
    spent, held, out = {}, {}, []
    for n, (what, u, run, a) in enumerate(events):
        if what == "reserve":
            if spent.get(u, 0) + a > limit:
                out.append(n)
            else:
                held[u, run] = a
        elif held.pop((u, run), None) is not None:
            spent[u] = spent.get(u, 0) + a
    return out
`], ['không trả lại chỗ giữ', `def refused(events, limit):
    used, out = {}, []
    for n, (what, u, run, a) in enumerate(events):
        if what == "reserve":
            if used.get(u, 0) + a > limit:
                out.append(n)
            else:
                used[u] = used.get(u, 0) + a
        else:
            used[u] = used.get(u, 0) + a
    return out
`], ['chung một trần cho mọi người', `def refused(events, limit):
    used, held, out = 0, {}, []
    for n, (what, u, run, a) in enumerate(events):
        if what == "reserve":
            if used + a > limit:
                out.append(n)
            else:
                used += a
                held[u, run] = a
        elif (u, run) in held:
            used += a - held.pop((u, run))
    return out
`], ['quyết toán được nhiều lần', `def refused(events, limit):
    used, held, out = {}, {}, []
    for n, (what, u, run, a) in enumerate(events):
        if what == "reserve":
            if used.get(u, 0) + a > limit:
                out.append(n)
            else:
                used[u] = used.get(u, 0) + a
                held[u, run] = a
        elif (u, run) in held:
            used[u] += a
            used[u] -= held[u, run]
            held[u, run] = 0
    return out
`], ['giữ chỗ quên người dùng', `def refused(events, limit):
    used, held, out = {}, {}, []
    for n, (what, u, run, a) in enumerate(events):
        if what == "reserve":
            if used.get(u, 0) + a > limit:
                out.append(n)
            else:
                used[u] = used.get(u, 0) + a
                held[run] = a
        elif run in held:
            used[u] += a - held.pop(run)
    return out
`]],
    dung: [['tính lại tổng mỗi lần', `def refused(events, limit):
    spent, held, out = [], {}, []
    for n, (what, user, run, amount) in enumerate(events):
        if what == "settle":
            if held.pop((user, run), None) is not None:
                spent.append((user, amount))
            continue
        now = sum(a for u, a in spent if u == user) + sum(a for (u, _), a in held.items() if u == user)
        if now + amount <= limit:
            held[user, run] = amount
        else:
            out.append(n)
    return out
`]],
  }),
]);
