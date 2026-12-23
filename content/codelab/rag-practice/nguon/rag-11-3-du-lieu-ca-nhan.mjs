import { ham, modun } from './_rag.mjs';

export default modun('rag-11-3-du-lieu-ca-nhan', '11.3 Until when must we answer?', [
  ham({
    ten: ['Two working days', 'Hai ngày làm việc'], kho: 'MEDIUM', phut: 18, kn: ['datetime', 'deadlines'],
    mo: ['Somebody asks to have his data deleted. Since 1 January 2026 the company has 2 **working days** to reply and 20 days to do it (Decree 356/2025, Article 5; study data, not legal advice). Write `deadlines(received, holidays)`: a tuple of two dates `(reply_by, done_by)`.', 'Một người yêu cầu xoá dữ liệu của mình. Từ 01/01/2026, công ty có 2 **ngày làm việc** để phản hồi và 20 ngày để thực hiện (Nghị định 356/2025, Điều 5; dữ liệu học, không phải tư vấn pháp lý). Viết `deadlines(received, holidays)`: tuple hai ngày `(reply_by, done_by)`.'],
    yeu: [['Working days for this company: Monday to Friday, without the dates in the set `holidays`. The day of receipt does not count.', 'Ngày làm việc của công ty này: thứ Hai tới thứ Sáu, trừ các ngày trong tập `holidays`. Không tính ngày nhận.'], ['For `done_by` count 20 calendar days after the day of receipt.', 'Với `done_by` thì đếm 20 ngày lịch kể từ sau ngày nhận.']],
    dau: `from datetime import date, timedelta


def deadlines(received, holidays):
    return received + timedelta(days=2), received + timedelta(days=20)
`,
    giai: `from datetime import date, timedelta


def deadlines(received, holidays):
    day, left = received, 2
    while left:
        day += timedelta(days=1)
        if day.weekday() < 5 and day not in holidays:     # Monday is 0, Friday 4
            left -= 1
    return day, received + timedelta(days=20)
`,
    ca: [
      ['[d.isoformat() for d in deadlines(date(2026, 12, 21), set())]', ['received on a Monday', 'nhận hôm thứ Hai'], { truoc: 'from datetime import date', mong: "['2026-12-23', '2027-01-10']" }],
      ['deadlines(date(2026, 12, 25), set())[0].isoformat()', ['received on a Friday', 'nhận hôm thứ Sáu'], { truoc: 'from datetime import date', mong: "'2026-12-29'" }],
      ['deadlines(date(2026, 12, 31), {date(2027, 1, 1)})[0].isoformat()', ['before New Year', 'ngay trước Tết dương lịch'], { truoc: 'from datetime import date', mong: "'2027-01-05'" }],
      ['deadlines(date(2026, 12, 26), set())[0].isoformat()', ['received on a Saturday', 'nhận hôm thứ Bảy'], { truoc: 'from datetime import date', mong: "'2026-12-29'" }],
      ['deadlines(date(2027, 4, 29), {date(2027, 4, 30), date(2027, 5, 1)})[0].isoformat()', ['a holiday on a Saturday', 'ngày lễ rơi vào thứ Bảy'], { truoc: 'from datetime import date', mong: "'2027-05-04'" }],
      ['deadlines(date(2026, 2, 10), set())[1].isoformat()', ['20 days across the end of February', '20 ngày vắt qua cuối tháng Hai'], { truoc: 'from datetime import date', mong: "'2026-03-02'" }],
    ], an: 3,
    goiY: [['Go forward one day at a time and count only working days.', 'Đi tới từng ngày một và chỉ đếm ngày làm việc.'], ['`date.weekday()` is 0 on Monday and 6 on Sunday.', '`date.weekday()` là 0 vào thứ Hai và 6 vào Chủ nhật.']],
    loi: [['Adding two days and then moving away from the weekend: with a holiday in between this is one day short.', 'Cộng hai ngày rồi đẩy ra khỏi cuối tuần: có ngày lễ xen vào thì thiếu một ngày.'], ['Counting the day of receipt: on a Friday evening the first day would already be over.', 'Tính luôn ngày nhận: nhận tối thứ Sáu thì một ngày đã trôi qua mất.']],
    gt: ['A deadline is a calculation like any other, and nobody should do it in his head on a Friday evening. Which days count as working days is a question for the company and its lawyer; the program only needs the answer in one place.', 'Thời hạn cũng là một phép tính, và không ai nên nhẩm nó vào tối thứ Sáu. Ngày nào là ngày làm việc thì hỏi công ty và luật sư; chương trình chỉ cần câu trả lời nằm ở một chỗ.'],
    sai: [['cộng rồi đẩy khỏi cuối tuần', `from datetime import date, timedelta


def deadlines(received, holidays):
    d = received + timedelta(days=2)
    while d.weekday() > 4 or d in holidays:
        d += timedelta(days=1)
    return d, received + timedelta(days=20)
`], ['quên ngày lễ', `from datetime import date, timedelta


def deadlines(received, holidays):
    d, n = received, 0
    while n < 2:
        d += timedelta(days=1)
        n += d.weekday() < 5
    return d, received + timedelta(days=20)
`]],
    dung: [['generator', `from datetime import date, timedelta
from itertools import count, islice


def deadlines(received, holidays):
    days = (received + timedelta(days=n) for n in count(1))
    work = (d for d in days if d.isoweekday() <= 5 and d not in holidays)
    return list(islice(work, 2))[-1], date.fromordinal(received.toordinal() + 20)
`]],
  }),
]);
