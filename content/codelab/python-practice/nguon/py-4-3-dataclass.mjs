/** 4.3 — dataclass. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['What a dataclass gives you, and what not', 'Dataclass cho bạn gì, và không cho gì'], kho: 'EASY', phut: 7,
  mo: ['Two records: `P` can be changed, `F` is frozen.', 'Hai loại bản ghi: `P` sửa được, `F` thì bị đóng băng.'],
  chuanBi: 'from dataclasses import dataclass, replace\n\n\n@dataclass\nclass P:\n    name: str\n    kg: float = 1.0\n\n\n@dataclass(frozen=True)\nclass F:\n    code: str\n    tags: list\n\n\np = P("tea")\nf = F("SM-1", [])\n',
  cau: [
    ['p', ['The readable form is written for you.', 'Dạng đọc được đã có sẵn.']],
    ['P("tea") == p, P("tea") is p', ['Equal in content, two objects.', 'Bằng nhau về nội dung, nhưng là hai đối tượng.']],
    ['P("tea", "heavy").kg', ['Nobody checks the type at run time.', 'Lúc chạy không ai kiểm kiểu.']],
    ['f.tags.append("new") or f.tags', ['`frozen` does not reach inside the list; `append` gives None, so the right side is shown.', '`frozen` không với tới bên trong list; `append` trả None nên hiện vế phải.']],
    ['replace(f, code="SM-2").code, f.code', ['A changed copy; the old one stays.', 'Một bản chép đã đổi; bản cũ giữ nguyên.']],
    ['setattr(f, "code", "X")', ['This is `f.code = "X"` as a call. The full name of the error is asked.', 'Đây là `f.code = "X"` viết thành lời gọi. Hãy gõ tên đầy đủ của lỗi.']],
    ['P()', ['`name` has no default.', '`name` không có mặc định.']],
  ],
  goiY: [['The form is `ClassName(field=value, …)`.', 'Dạng hiện ra là `TênLớp(trường=giá_trị, …)`.'], ['The error of a frozen dataclass ends in `InstanceError`.', 'Lỗi của dataclass đóng băng kết thúc bằng `InstanceError`.']],
  loi: [['Expecting a TypeError for `"heavy"`.', 'Chờ TypeError cho `"heavy"`.'], ['Thinking that `frozen` also protects the list.', 'Tưởng `frozen` bảo vệ luôn cả list.']],
  kn: ['dataclass', 'frozen', 'replace'],
});

const PERIOD = `from dataclasses import dataclass
from datetime import date, timedelta


@dataclass(frozen=True)
class Period:
    start: date
    end: date                      # the last day belongs to the period

    def __post_init__(self):
        if self.end < self.start:
            raise ValueError(f"{self.end} is before {self.start}")

    @property
    def days(self):
        return (self.end - self.start).days + 1

    def overlaps(self, other):
        return self.start <= other.end and other.start <= self.end

    def shifted(self, days):
        step = timedelta(days=days)
        return Period(self.start + step, self.end + step)
`;
const D2 = ham({
  ten: ['A period from day to day', 'Một khoảng ngày, từ ngày tới ngày'], kho: 'MEDIUM', phut: 18,
  mo: ['Holidays, rentals, reports: all of them have a first and a last day. Written once and correctly, this small record saves many bugs.', 'Ngày nghỉ, thuê xe, kỳ báo cáo: cái nào cũng có ngày đầu và ngày cuối. Viết đúng một lần, bản ghi nhỏ này tránh được rất nhiều lỗi.'],
  yeu: [['`Period(start, end)` is a frozen dataclass with two dates. The last day belongs to the period. An end before the start is a `ValueError`.', '`Period(start, end)` là dataclass đóng băng gồm hai ngày. Ngày cuối thuộc về khoảng. Ngày cuối trước ngày đầu là `ValueError`.'], ['The property `days`: number of days; one single day counts as 1.', 'Property `days`: số ngày; chỉ một ngày thì tính là 1.'], ['`overlaps(other)`: `True` if they share at least one day.', '`overlaps(other)`: `True` nếu hai khoảng có chung ít nhất một ngày.'], ['`shifted(days)`: a new period, moved by so many days, also backwards.', '`shifted(days)`: khoảng mới, dời đi bấy nhiêu ngày, có thể dời lùi.']],
  dau: `from dataclasses import dataclass
from datetime import date


@dataclass
class Period:
    start: date
    end: date
`,
  giai: PERIOD,
  ca: [['Period(date(2026, 12, 23), date(2026, 12, 31)).days', null, { mong: '9' }], ['[a.overlaps(b), a.overlaps(c)]', null, { truoc: 'a = Period(date(2026, 1, 1), date(2026, 1, 10))\nb = Period(date(2026, 1, 5), date(2026, 1, 20))\nc = Period(date(2026, 2, 1), date(2026, 2, 2))', mong: '[True, False]' }], ['Period(date(2026, 1, 2), date(2026, 1, 1))', ['the end before the start', 'ngày cuối trước ngày đầu'], { nem: 'ValueError' }], ['[Period(d, d).days, a.overlaps(Period(d, d)), Period(d, d).overlaps(a), a.overlaps(e), e.overlaps(a)]', ['one day; touching on the last day; neighbours', 'một ngày; chạm nhau ở ngày cuối; nằm sát nhau'], { truoc: 'd = date(2026, 1, 10)\na = Period(date(2026, 1, 1), d)\ne = Period(date(2026, 1, 11), date(2026, 1, 12))' }], ['[big.overlaps(small), small.overlaps(big)]', ['one inside the other', 'khoảng này nằm trong khoảng kia'], { truoc: 'big = Period(date(2026, 1, 1), date(2026, 1, 31))\nsmall = Period(date(2026, 1, 5), date(2026, 1, 6))' }], ['(q.start.isoformat(), q.end.isoformat(), p.start.isoformat())', ['moved over the end of the year', 'dời qua năm mới'], { truoc: 'p = Period(date(2026, 12, 30), date(2026, 12, 31))\nq = p.shifted(3)' }], ['p.shifted(-1).end.isoformat()', ['backwards', 'dời lùi'], { truoc: 'p = Period(date(2028, 3, 1), date(2028, 3, 1))' }], ['setattr(Period(date(2026, 1, 1), date(2026, 1, 1)), "start", None)', ['cannot be changed', 'không sửa được'], { nem: 'AttributeError' }]],
  an: 5,
  goiY: [['Checks belong into `__post_init__`.', 'Phép kiểm đặt trong `__post_init__`.'], ['Two periods do **not** overlap if one ends before the other begins. Turn this sentence round.', 'Hai khoảng **không** chồng nhau khi cái này kết thúc trước khi cái kia bắt đầu. Hãy lật ngược câu đó.'], ['`date + timedelta(days=3)` gives a new date.', '`date + timedelta(days=3)` cho ngày mới.']],
  loi: [['Forgetting the `+ 1`: from the 1st to the 3rd are three days.', 'Quên `+ 1`: từ ngày 1 tới ngày 3 là ba ngày.'], ['Testing only whether the start of the other one lies inside: a period that encloses the other is then missed.', 'Chỉ kiểm ngày đầu của khoảng kia có nằm trong không: sẽ sót khoảng bao trùm.']],
  gt: ['The two comparisons in `overlaps` are the shortest correct test, and they are the same in SQL. `frozen` makes the period usable as a dict key and safe to hand around.', 'Hai phép so trong `overlaps` là cách kiểm đúng ngắn nhất, và viết trong SQL cũng y như vậy. `frozen` làm cho khoảng ngày dùng làm khoá dict được và yên tâm khi truyền qua lại.'],
  kn: ['dataclass', '__post_init__', 'date'],
  sai: [['quên +1', PERIOD.replace('.days + 1', '.days')], ['chỉ xét ngày đầu', PERIOD.replace('self.start <= other.end and other.start <= self.end', 'self.start <= other.start <= self.end')], ['chạm nhau không tính', PERIOD.replace('self.start <= other.end and other.start <= self.end', 'self.start < other.end and other.start < self.end')], ['không đóng băng', PERIOD.replace('(frozen=True)', '')], ['không kiểm', PERIOD.replace('if self.end < self.start', 'if False')], ['từ chối khoảng một ngày', PERIOD.replace('self.end < self.start', 'self.end <= self.start')]],
  dung: [['tập các ngày', `from dataclasses import dataclass, replace\nfrom datetime import date, timedelta\n\n\n@dataclass(frozen=True)\nclass Period:\n    start: date\n    end: date\n\n    def __post_init__(self):\n        if self.start > self.end:\n            raise ValueError("wrong order")\n\n    def _all(self):\n        return {self.start + timedelta(days=n) for n in range(self.days)}\n\n    @property\n    def days(self):\n        return self.end.toordinal() - self.start.toordinal() + 1\n\n    def overlaps(self, other):\n        return bool(self._all() & other._all())\n\n    def shifted(self, days):\n        d = timedelta(days)\n        return replace(self, start=self.start + d, end=self.end + d)\n`]],
});
export default modun('py-4-3-dataclass', '4.3 Dataclasses', [D1, D2]);
