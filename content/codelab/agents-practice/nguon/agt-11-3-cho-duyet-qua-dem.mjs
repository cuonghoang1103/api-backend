import { ham, modun } from './_agents.mjs';

export default modun('agt-11-3-cho-duyet-qua-dem', '11.3 A yes from yesterday', [
  ham({
    ten: ['A card that does not age', 'Tấm thẻ không tự già đi'], kho: 'MEDIUM', phut: 20, kn: ['datetime.date', 'comparison'],
    mo: ['In the evening the card said “2 days late”; in the morning it is 3, and the yes of the manager is worthless although nothing has happened. Write `stable(card, today)` and `counts(old, old_day, new, new_day)`.', 'Buổi tối thẻ ghi “trễ 2 ngày”; sáng ra thành 3, và tiếng “có” của quản lý mất giá trị dù chẳng có gì xảy ra. Viết `stable(card, today)` và `counts(old, old_day, new, new_day)`.'],
    yeu: [['A card is a dict. `stable` gives a new dict in which `days_late` is replaced by `promised`: the day `today - days_late` as text like `2026-12-21`. All other entries stay. Without `days_late` nothing changes.', 'Thẻ là một dict. `stable` trả dict mới, trong đó `days_late` được thay bằng `promised`: ngày `today - days_late` dưới dạng chữ như `2026-12-21`. Các mục khác giữ nguyên. Không có `days_late` thì không đổi gì.'], ['Days are given as text (`"2026-12-23"`).', 'Ngày được đưa vào dưới dạng chữ (`"2026-12-23"`).'], ['`counts`: does a yes for the card `old` (seen on `old_day`) still count for the card `new` (on `new_day`)? Only if both are the same in their stable form.', '`counts`: tiếng “có” cho thẻ `old` (xem ngày `old_day`) có còn giá trị cho thẻ `new` (ngày `new_day`) không? Chỉ khi dạng ổn định của hai thẻ giống nhau.']],
    dau: `from datetime import date, timedelta


def stable(card, today):
    pass


def counts(old, old_day, new, new_day):
    pass
`,
    giai: `from datetime import date, timedelta


def stable(card, today):
    kept = {name: value for name, value in card.items() if name != "days_late"}
    if "days_late" in card:
        promised = date.fromisoformat(today) - timedelta(days=card["days_late"])
        kept["promised"] = promised.isoformat()
    return kept


def counts(old, old_day, new, new_day):
    return stable(old, old_day) == stable(new, new_day)
`,
    ca: [
      ['stable({"code": "SM-1006", "days_late": 2}, "2026-12-23")', ['an age becomes a day', 'số ngày trễ thành một ngày cụ thể'], { mong: "{'code': 'SM-1006', 'promised': '2026-12-21'}" }],
      ['counts({"status": "waiting", "days_late": 2}, "2026-12-23", {"status": "waiting", "days_late": 3}, "2026-12-24")', ['only midnight has passed', 'chỉ là đã qua nửa đêm'], { mong: 'True' }],
      ['counts({"status": "waiting", "days_late": 2}, "2026-12-23", {"status": "delivered", "days_late": 3}, "2026-12-24")', ['it was delivered during the night', 'trong đêm đơn đã giao xong'], { mong: 'False' }],
      ['counts({"refund": 9000, "days_late": 1}, "2026-12-31", {"refund": 18000, "days_late": 2}, "2027-01-01")', ['the rule now gives another amount', 'giờ quy định cho số tiền khác'], { mong: 'False' }],
      ['stable({"days_late": 0}, "2026-03-01"), stable({"days_late": 1}, "2028-03-01"), stable({"a": 1}, "2026-12-23")', ['no delay; a leap year; no age at all', 'không trễ; năm nhuận; không có số ngày'], { mong: "({'promised': '2026-03-01'}, {'promised': '2028-02-29'}, {'a': 1})" }],
      ['counts({"days_late": 2}, "2026-12-23", {"days_late": 2}, "2026-12-24")', ['the same number on another day means another promise', 'cùng con số mà khác ngày thì là lời hẹn khác'], { mong: 'False' }],
      ['(stable(c, "2026-12-23"), c)[1]', ['the card itself stays', 'tấm thẻ gốc giữ nguyên'], { truoc: 'c = {"days_late": 2}', mong: "{'days_late': 2}" }],
    ], an: 3,
    goiY: [['`date.fromisoformat(text)` and `.isoformat()` are the two directions.', '`date.fromisoformat(text)` và `.isoformat()` là hai chiều đi và về.'], ['`counts` needs no rule of its own if `stable` is right.', '`stable` đúng thì `counts` không cần thêm quy tắc nào.']],
    loi: [['Leaving `days_late` out of the comparison: then a card for another promise passes as well.', 'Bỏ hẳn `days_late` khỏi phép so: khi đó thẻ của một lời hẹn khác cũng lọt.'], ['Allowing “one day more”: on Monday, after a weekend, it is three.', 'Cho phép “chênh một ngày”: sau cuối tuần, tới thứ Hai là chênh ba.']],
    gt: ['Write down **when**, not **how long ago**. An age changes by itself, a day does not. That is also true for log files, for memories of an agent, and for “new” in a file name.', 'Hãy ghi **lúc nào**, đừng ghi **bao lâu rồi**. Tuổi thì tự đổi, ngày thì không. Điều này cũng đúng với nhật ký, với trí nhớ của agent, và với chữ “mới” trong tên tệp.'],
    sai: [['bỏ days_late', `def stable(card, today):
    from datetime import date, timedelta
    out = dict(card)
    if "days_late" in out:
        out["promised"] = str(date.fromisoformat(today) - timedelta(days=out.pop("days_late")))
    return out


def counts(old, old_day, new, new_day):
    return {k: v for k, v in old.items() if k != "days_late"} == {k: v for k, v in new.items() if k != "days_late"}
`], ['cộng thay vì trừ', `from datetime import date, timedelta


def stable(card, today):
    out = {k: v for k, v in card.items() if k != "days_late"}
    if "days_late" in card:
        out["promised"] = (date.fromisoformat(today) + timedelta(days=card["days_late"])).isoformat()
    return out


def counts(old, old_day, new, new_day):
    return stable(old, old_day) == stable(new, new_day)
`], ['số 0 bị bỏ qua', `from datetime import date, timedelta


def stable(card, today):
    out = {k: v for k, v in card.items() if k != "days_late"}
    if card.get("days_late"):
        out["promised"] = (date.fromisoformat(today) - timedelta(days=card["days_late"])).isoformat()
    return out


def counts(old, old_day, new, new_day):
    return stable(old, old_day) == stable(new, new_day)
`]],
    dung: [['toordinal', `from datetime import date


def stable(card, today):
    new = dict(card)
    late = new.pop("days_late", None)
    if late is None:
        return new
    day = date.fromordinal(date.fromisoformat(today).toordinal() - late)
    return new | {"promised": str(day)}


def counts(old, old_day, new, new_day):
    seen, now = stable(old, old_day), stable(new, new_day)
    return seen.keys() == now.keys() and all(seen[name] == now[name] for name in seen)
`]],
  }),
]);
