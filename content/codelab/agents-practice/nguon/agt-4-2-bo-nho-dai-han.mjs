import { ham, modun } from './_agents.mjs';

export default modun('agt-4-2-bo-nho-dai-han', '4.2 A notebook with dates', [
  ham({
    ten: ['Which note still holds?', 'Ghi chú nào còn hiệu lực?'], kho: 'MEDIUM', phut: 22, kn: ['datetime', 'dict'],
    mo: ['“Away until Sunday” is right for a few days, “ring the bell” for years. Write `valid(notes, today)`. A note is `(topic, text, since, days)`: written on the day `since` (`"2026-12-20"`), good for `days` days, or for ever if `days` is `None`.', '“Đi vắng tới chủ nhật” chỉ đúng vài ngày, “bấm chuông” thì đúng nhiều năm. Viết `valid(notes, today)`. Mỗi ghi chú là `(topic, text, since, days)`: ghi ngày `since` (`"2026-12-20"`), dùng được `days` ngày, hoặc mãi mãi nếu `days` là `None`.'],
    yeu: [['A note with `days` 3 since the 20th holds on the 20th, 21st and 22nd. Notes from the future do not hold yet.', 'Ghi chú có `days` bằng 3 từ ngày 20 thì có hiệu lực ngày 20, 21 và 22. Ghi chú của ngày mai thì chưa có hiệu lực.'], ['For each topic the **newest** note that holds counts; with the same day the later one in the list.', 'Mỗi chủ đề lấy ghi chú **mới nhất** đang có hiệu lực; cùng ngày thì lấy cái đứng sau trong danh sách.'], ['Return a dict topic → text, the topics in alphabetical order.', 'Trả về dict chủ đề → câu, các chủ đề theo bảng chữ cái.']],
    dau: `def valid(notes, today):
    pass
`,
    giai: `from datetime import date, timedelta


def valid(notes, today):
    now = date.fromisoformat(today)
    best = {}
    for topic, text, since, days in notes:
        begin = date.fromisoformat(since)
        if begin > now or (days is not None and now >= begin + timedelta(days=days)):
            continue
        if topic not in best or begin >= best[topic][0]:
            best[topic] = (begin, text)
    return {topic: best[topic][1] for topic in sorted(best)}
`,
    ca: [
      ['valid([("door", "ring", "2025-03-02", None)], "2026-12-23")', ['for ever', 'mãi mãi'], { mong: "{'door': 'ring'}" }],
      ['valid([("home", "away", "2026-12-20", 3)], "2026-12-22")', ['the last day', 'ngày cuối'], { mong: "{'home': 'away'}" }],
      ['valid([("home", "away", "2026-12-20", 3)], "2026-12-23")', ['one day later', 'muộn một ngày'], { mong: '{}' }],
      ['valid([("hours", "morning", "2026-01-05", None), ("hours", "evening", "2026-12-21", 2)], "2026-12-23")', ['the exception is over, the old wish holds again', 'ngoại lệ đã hết, ý muốn cũ có hiệu lực lại'], { mong: "{'hours': 'morning'}" }],
      ['valid([("hours", "evening", "2026-12-21", 9), ("hours", "morning", "2026-01-05", None)], "2026-12-23")', ['the newest counts, wherever it stands', 'lấy cái mới nhất, dù nó đứng ở đâu'], { mong: "{'hours': 'evening'}" }],
      ['valid([("hours", "a", "2026-12-24", None), ("door", "b", "2026-12-23", 1)], "2026-12-23")', ['tomorrow is not today', 'ngày mai chưa phải hôm nay'], { mong: "{'door': 'b'}" }],
      ['list(valid([("x", "1", "2026-12-01", None), ("a", "2", "2026-12-01", None)], "2026-12-31"))', ['the topics in alphabetical order', 'các chủ đề theo bảng chữ cái'], { mong: "['a', 'x']" }],
      ['valid([("x", "one", "2026-12-01", None), ("a", "two", "2026-12-01", None), ("x", "three", "2026-12-01", None)], "2026-12-31")', ['the same day: the later one in the list', 'cùng ngày: cái đứng sau trong danh sách'], { mong: "{'a': 'two', 'x': 'three'}" }],
      ['valid([("home", "away", "2026-12-30", 5)], "2027-01-03")', ['across the end of the year', 'qua năm mới'], { mong: "{'home': 'away'}" }],
    ], an: 2,
    goiY: [['`date.fromisoformat` and `timedelta` do the calendar for you.', '`date.fromisoformat` và `timedelta` lo phần lịch giúp bạn.'], ['First throw out what does not hold today, then look for the newest.', 'Bỏ những cái hôm nay không còn hiệu lực trước, rồi mới tìm cái mới nhất.']],
    loi: [['Taking the newest note first and then looking whether it still holds: the old wish never comes back.', 'Lấy ghi chú mới nhất trước rồi mới xem còn hiệu lực không: ý muốn cũ không bao giờ quay lại.'], ['Subtracting the days as numbers: the 30th plus 5 is not the 35th.', 'Trừ ngày như trừ số: ngày 30 cộng 5 không phải ngày 35.']],
    gt: ['An end date that a program enforces is worth more than a note “please delete later” (Lesson 4.4).', 'Ngày hết hạn do chương trình thực hiện đáng giá hơn câu “nhớ xoá sau” (Bài 4.4).'],
    sai: [['lấy mới nhất rồi mới xem hạn', `from datetime import date, timedelta

def valid(notes, today):
    now = date.fromisoformat(today)
    best = {}
    for topic, text, since, days in notes:
        b = date.fromisoformat(since)
        if b <= now and (topic not in best or b >= best[topic][0]):
            best[topic] = (b, text, days)
    return {t: best[t][1] for t in sorted(best) if best[t][2] is None or now < best[t][0] + timedelta(days=best[t][2])}
`], ['thừa một ngày', `from datetime import date, timedelta

def valid(notes, today):
    now = date.fromisoformat(today)
    best = {}
    for topic, text, since, days in notes:
        b = date.fromisoformat(since)
        if b <= now and (days is None or now <= b + timedelta(days=days)):
            if topic not in best or b >= best[topic][0]:
                best[topic] = (b, text)
    return {t: best[t][1] for t in sorted(best)}
`], ['cái cuối danh sách thắng', `from datetime import date, timedelta

def valid(notes, today):
    now = date.fromisoformat(today)
    out = {}
    for topic, text, since, days in notes:
        b = date.fromisoformat(since)
        if b <= now and (days is None or now < b + timedelta(days=days)):
            out[topic] = text
    return dict(sorted(out.items()))
`], ['nhận cả ghi chú ngày mai', `from datetime import date, timedelta

def valid(notes, today):
    now = date.fromisoformat(today)
    best = {}
    for topic, text, since, days in notes:
        b = date.fromisoformat(since)
        if (days is None or now < b + timedelta(days=days)) and (topic not in best or b >= best[topic][0]):
            best[topic] = (b, text)
    return {t: best[t][1] for t in sorted(best)}
`], ['không xếp chủ đề', `from datetime import date

def valid(notes, today):
    now = date.fromisoformat(today).toordinal()
    out = {}
    for topic, text, since, days in sorted(notes, key=lambda n: n[2]):
        age = now - date.fromisoformat(since).toordinal()
        if age >= 0 and (days is None or age < days):
            out[topic] = text
    return out
`]],
    dung: [['xếp rồi ghi đè', `from datetime import date

def valid(notes, today):
    now = date.fromisoformat(today).toordinal()
    out = {}
    for topic, text, since, days in sorted(notes, key=lambda n: n[2]):
        age = now - date.fromisoformat(since).toordinal()
        if age >= 0 and (days is None or age < days):
            out[topic] = text
    return dict(sorted(out.items()))
`]],
  }),
]);
