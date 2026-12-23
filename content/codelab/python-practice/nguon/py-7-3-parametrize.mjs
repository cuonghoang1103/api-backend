/** 7.3 — bảng ca ở ranh giới. */
import { ham, modun, chayPytest } from './_py.mjs';

const P = `from datetime import date, timedelta


def report_period(today):
    """The report covers the last complete week, Monday to Sunday.
    Returns (first day, last day). On a Sunday the running week is not complete."""
    monday = today - timedelta(days=today.weekday())
    return monday - timedelta(days=7), monday - timedelta(days=1)
`;
const hong = (a, b) => { const r = P.replace(a, b); if (r === P) throw new Error(`bản hỏng trùng bản đúng: ${a}`); return { 'period.py': r }; };
const G = `from datetime import date

import pytest
from period import report_period


@pytest.mark.parametrize(("today", "first", "last"), [
    pytest.param(date(2026, 12, 23), date(2026, 12, 14), date(2026, 12, 20), id="Wednesday"),
    pytest.param(date(2026, 12, 21), date(2026, 12, 14), date(2026, 12, 20), id="Monday"),
    pytest.param(date(2026, 12, 20), date(2026, 12, 7), date(2026, 12, 13), id="Sunday"),
    pytest.param(date(2027, 1, 6), date(2026, 12, 28), date(2027, 1, 3), id="new year"),
])
def test_report_period(today, first, last):
    assert report_period(today) == (first, last)
`.replace(/pytest\.param\((date\([^)]*\)), (date\([^)]*\)), (date\([^)]*\)), (id="[^"]*")\)/g, 'pytest.param($1, $2, $3,\n                 $4)');
const T = chayPytest('test_period.py');
const D1 = ham({
  ten: ['The last complete week', 'Tuần trọn vẹn gần nhất'], kho: 'MEDIUM', phut: 20, can: ['pytest'], tepChinh: 'test_period.py',
  mo: ['`period.py` is right. Write **one** test function with a table of cases that notices each of five mistakes which people really make with weeks. (23 December 2026 is a Wednesday.)', '`period.py` đang đúng. Hãy viết **một** hàm test kèm bảng các ca, phát hiện được năm lỗi mà người ta hay mắc thật với tuần lễ. (23/12/2026 là thứ Tư.)'],
  yeu: [['Use `@pytest.mark.parametrize`, and give each case an `id` that says why it is in the table.', 'Dùng `@pytest.mark.parametrize`, và cho mỗi ca một `id` nói vì sao nó có mặt trong bảng.'], ['Green with the correct version.', 'Xanh với bản đúng.'], ['Red if: Sunday counts as a complete week, Monday is treated wrongly, the period has eight days, the week begins on Sunday, something breaks at the turn of the year.', 'Đỏ khi: Chủ nhật bị coi là đã hết tuần, thứ Hai xử lý sai, khoảng thời gian có tám ngày, tuần bắt đầu từ Chủ nhật, hỏng ở chỗ qua năm mới.']],
  dau: { 'test_period.py': `from datetime import date

from period import report_period


def test_report_period():
    first, last = report_period(date(2026, 12, 23))
    assert first < last
` },
  giai: { 'test_period.py': G },
  tepDe: { 'period.py': P },
  ca: [[T, ['the correct version is green', 'bản đúng thì xanh'], { mong: '0' }], [T, ['caught: eight days', 'bắt được: tám ngày'], { tepThem: hong('monday - timedelta(days=1)', 'monday'), mong: '1' }], [T, ['caught: Sunday counts as complete', 'bắt được: Chủ nhật coi như đã hết tuần'], { tepThem: hong('    monday = today - timedelta(days=today.weekday())', '    monday = today - timedelta(days=today.weekday())\n    if today.weekday() == 6:\n        monday += timedelta(days=7)'), mong: '1' }], [T, ['caught: Monday goes one week too far back', 'bắt được: thứ Hai lùi quá một tuần'], { tepThem: hong('days=today.weekday())', 'days=today.weekday() or 7)'), mong: '1' }], [T, ['caught: the week begins on Sunday', 'bắt được: tuần bắt đầu từ Chủ nhật'], { tepThem: hong('today.weekday()', '(today.weekday() + 1) % 7'), mong: '1' }], [T, ['caught: the turn of the year', 'bắt được: chỗ qua năm mới'], { tepThem: hong('    return monday', '    if monday.year != (monday - timedelta(days=7)).year:\n        return date(monday.year, 1, 1), monday - timedelta(days=1)\n    return monday'), mong: '1' }]],
  an: 2,
  ma: { phai: ['attr:parametrize'] },
  goiY: [['Which days are special for a week? The first, the last, and any one in the middle.', 'Với một tuần thì ngày nào đặc biệt? Ngày đầu, ngày cuối, và một ngày bất kỳ ở giữa.'], ['Take a calendar and write down the expected days by hand. Do not calculate them in the test.', 'Lấy tờ lịch và ghi tay các ngày mong đợi. Đừng tính chúng trong test.'], ['For the turn of the year: a Wednesday in the first complete week of January.', 'Cho chỗ qua năm: một ngày thứ Tư ngay sau tuần có cả hai năm.']],
  loi: [['Only a Wednesday: four of the five mistakes stay hidden.', 'Chỉ có ca thứ Tư: phần lớn các lỗi vẫn nằm im.'], ['`assert last - first == timedelta(days=6)`: right for every wrong week, too.', '`assert last - first == timedelta(days=6)`: tuần nào sai cũng vẫn đúng.']],
  gt: ['The table is the specification: four lines, and everybody in the office can check them against the calendar. The next question (“and what happens on a public holiday?”) becomes the next line.', 'Bảng này chính là bản đặc tả: bốn dòng, và ai ở văn phòng cũng dò được với tờ lịch. Câu hỏi tiếp theo (“thế ngày lễ thì sao?”) sẽ thành dòng tiếp theo.'],
  kn: ['parametrize', 'boundary', 'datetime'],
  sai: [['thiếu Chủ nhật', { 'test_period.py': G.replace(/    pytest\.param\(date\(2026, 12, 20\)[\s\S]*?id="Sunday"\),\n/, '') }], ['thiếu thứ Hai', { 'test_period.py': G.replace(/    pytest\.param\(date\(2026, 12, 21\)[\s\S]*?id="Monday"\),\n/, '') }], ['thiếu năm mới', { 'test_period.py': G.replace(/    pytest\.param\(date\(2027, 1, 6\)[\s\S]*?id="new year"\),\n/, '') }], ['không parametrize', { 'test_period.py': `from datetime import date\n\nfrom period import report_period as r\n\n\ndef test_all():\n    assert r(date(2026, 12, 23)) == (date(2026, 12, 14), date(2026, 12, 20))\n    assert r(date(2026, 12, 21)) == (date(2026, 12, 14), date(2026, 12, 20))\n    assert r(date(2026, 12, 20)) == (date(2026, 12, 7), date(2026, 12, 13))\n    assert r(date(2027, 1, 6)) == (date(2026, 12, 28), date(2027, 1, 3))\n` }], ['chỉ so độ dài', { 'test_period.py': G.replace('assert report_period(today) == (first, last)', 'a, b = report_period(today)\n    assert (b - a).days == 6') }]],
  dung: [['ngày bằng chuỗi', { 'test_period.py': `from datetime import date\n\nimport pytest\nfrom period import report_period\n\nDAYS = {"2026-03-01": "2026-02-16", "2026-03-02": "2026-02-23", "2027-01-05": "2026-12-28", "2027-01-08": "2026-12-28"}\n\n\n@pytest.mark.parametrize("today", DAYS, ids=str)\ndef test_period(today):\n    first, last = report_period(date.fromisoformat(today))\n    assert first.isoformat() == DAYS[today]\n    assert (last - first).days == 6\n` }]],
});
export default modun('py-7-3-parametrize', '7.3 A table of cases', [D1]);
