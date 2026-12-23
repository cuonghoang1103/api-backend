/** 7.4 — monkeypatch: đồng hồ, môi trường, người gửi. */
import { ham, modun, chayPytest } from './_py.mjs';

const NIGHT = `import os
from datetime import date

from chat import alert


def today():
    return date.today()


def nightly(count_orders):
    """Asks for the number of orders of today and raises the alarm in the room
    CHAT_ROOM if there are fewer than LIMIT (default 10). Returns the number."""
    count = count_orders(today())
    limit = int(os.environ.get("LIMIT", "10"))
    if count < limit:
        alert(os.environ["CHAT_ROOM"], f"only {count} orders on {today():%d/%m}")
    return count
`;
const CHAT = `def alert(room, text):
    raise RuntimeError("the real chat was called")
`;
const hong = (a, b) => { const r = NIGHT.replace(a, b); if (r === NIGHT) throw new Error(`bản hỏng trùng bản đúng: ${a}`); return { 'night.py': r }; };
/** Cùng hành vi, viết kiểu khác (vẫn dùng night.today, night.alert và biến môi trường): chặn test so nguyên văn tệp nguồn. */
const KHAC = { 'night.py': `import os
from datetime import date

from chat import alert


def today():
    return date.today()


def nightly(count_orders):
    day = today()
    count = count_orders(day)
    if count >= int(os.getenv("LIMIT") or 10):
        return count
    text = "only {} orders on {}".format(count, day.strftime("%d/%m"))
    alert(os.environ["CHAT_ROOM"], text)
    return count
` };
const G = `from datetime import date

import night
import pytest


@pytest.fixture
def alerts(monkeypatch):
    sent = []
    monkeypatch.setenv("CHAT_ROOM", "ops")
    monkeypatch.delenv("LIMIT", raising=False)
    monkeypatch.setattr("night.today", lambda: date(2026, 12, 5))
    monkeypatch.setattr("night.alert", lambda room, text: sent.append((room, text)))
    return sent


def test_a_weak_day_raises_the_alarm(alerts):
    assert night.nightly(lambda day: 9) == 9
    assert alerts == [("ops", "only 9 orders on 05/12")]


def test_exactly_the_limit_is_fine(alerts):
    assert night.nightly(lambda day: 10) == 10
    assert alerts == []


def test_the_limit_can_be_set(alerts, monkeypatch):
    monkeypatch.setenv("LIMIT", "3")
    night.nightly(lambda day: 5)
    assert alerts == []


def test_asks_for_today(alerts):
    asked = []
    night.nightly(lambda day: asked.append(day) or 50)
    assert asked == [date(2026, 12, 5)]
`;
const T = chayPytest('test_night.py');
const D1 = ham({
  ten: ['Test the night job in daylight', 'Thử việc chạy đêm giữa ban ngày'], kho: 'MEDIUM', phut: 25, can: ['pytest'], tepChinh: 'test_night.py',
  mo: ['`night.py` asks the clock, the environment and the chat. You may not change it. Write `test_night.py` so that the tests give the same result on every day and on every computer, and never call the real chat (it raises an error).', '`night.py` hỏi đồng hồ, biến môi trường và phòng chat. Bạn không được sửa nó. Hãy viết `test_night.py` sao cho test ra cùng kết quả vào bất kỳ ngày nào, trên bất kỳ máy nào, và không bao giờ gọi phòng chat thật (nó ném lỗi).'],
  yeu: [['Green with the correct version, also when `LIMIT=99` stands in the environment from outside.', 'Xanh với bản đúng, kể cả khi bên ngoài đã đặt sẵn `LIMIT=99`.'], ['Red if: the alarm already comes at exactly the limit; `LIMIT` is ignored; the text or the room is wrong; the job asks for another day than today; the result is not returned.', 'Đỏ khi: vừa đúng hạn mức đã báo động; `LIMIT` bị bỏ qua; sai câu chữ hoặc sai phòng; hỏi nhầm ngày khác hôm nay; không trả về kết quả.'], ['After the tests the environment is as before.', 'Test xong thì biến môi trường trở về như cũ.']],
  dau: { 'test_night.py': `import night


def test_nightly():
    assert night.nightly(lambda day: 50) == 50
` },
  giai: { 'test_night.py': G },
  tepDe: { 'night.py': NIGHT, 'chat.py': CHAT },
  ca: [[T, ['the correct version is green', 'bản đúng thì xanh'], { mong: '0' }], [`(${T}, os.environ.get("LIMIT"), "CHAT_ROOM" in os.environ)`, ['a foreign LIMIT outside, and nothing left behind', 'bên ngoài có sẵn LIMIT, và không để lại dấu vết'], { truoc: 'import os\nos.environ["LIMIT"] = "99"', mong: "(0, '99', False)" }], [T, ['caught: alarm at exactly the limit', 'bắt được: đúng hạn mức đã báo động'], { tepThem: hong('count < limit', 'count <= limit'), mong: '1' }], [T, ['caught: LIMIT is ignored', 'bắt được: bỏ qua LIMIT'], { tepThem: hong('int(os.environ.get("LIMIT", "10"))', '10'), mong: '1' }], [T, ['caught: wrong day in the text', 'bắt được: sai ngày trong câu báo'], { tepThem: hong('%d/%m', '%m/%d'), mong: '1' }], [T, ['caught: wrong room', 'bắt được: sai phòng'], { tepThem: hong('os.environ["CHAT_ROOM"]', '"general"'), mong: '1' }], [T, ['caught: asks for yesterday', 'bắt được: hỏi ngày hôm qua'], { tepThem: hong('count_orders(today())', 'count_orders(date.fromordinal(today().toordinal() - 1))'), mong: '1' }], [T, ['caught: returns nothing', 'bắt được: không trả về gì'], { tepThem: hong('    return count\n', ''), mong: '1' }], [T, ['another correct version, written differently: green', 'một bản đúng khác, viết kiểu khác: xanh'], { tepThem: KHAC, mong: '0' }]],
  an: 5,
  goiY: [['`night.py` has copied the name with `from chat import alert`. Which place do you have to patch?', '`night.py` đã chép cái tên bằng `from chat import alert`. Vậy phải vá ở đâu?'], ['One fixture for the false clock, the room and a list of the alarms.', 'Một fixture lo đồng hồ giả, phòng chat và list các lời báo.'], ['`monkeypatch.delenv("LIMIT", raising=False)` makes sure that the default is tested.', '`monkeypatch.delenv("LIMIT", raising=False)` bảo đảm bạn đang thử đúng giá trị mặc định.']],
  loi: [['Checking the source text of `night.py`: green today, red after the first harmless clean-up.', 'Kiểm nguyên văn mã của `night.py`: hôm nay xanh, dọn mã một cái là đỏ.'], ['`monkeypatch.setattr("chat.alert", …)`: `night` still holds the real one.', '`monkeypatch.setattr("chat.alert", …)`: `night` vẫn giữ hàm thật.'], ['`os.environ["LIMIT"] = "3"` in the test: it stays there for all tests that follow.', 'Ghi `os.environ["LIMIT"] = "3"` trong test: nó nằm lại cho mọi test phía sau.'], ['5 May as the false day: `05/05` hides that day and month are swapped.', 'Lấy ngày giả là 5/5: `05/05` che mất chuyện đảo ngày và tháng.']],
  gt: ['Three things from outside, three small replacements, all given back automatically. If you were allowed to change `night.py`, clock and sender would become parameters, and half of the fixture would disappear.', 'Ba thứ từ bên ngoài, ba món thay thế nhỏ, tất cả tự trả lại. Nếu được sửa `night.py` thì đồng hồ và người gửi nên thành tham số, và một nửa fixture sẽ biến mất.'],
  kn: ['monkeypatch', 'fixture', 'where to patch'],
  sai: [['vá nhầm chỗ', { 'test_night.py': G.replace('"night.alert"', '"chat.alert"') }], ['ghi thẳng môi trường', { 'test_night.py': G.replace('    monkeypatch.setenv("CHAT_ROOM", "ops")', '    import os\n    os.environ["CHAT_ROOM"] = "ops"') }], ['dựa vào LIMIT bên ngoài', { 'test_night.py': G.replace('    monkeypatch.delenv("LIMIT", raising=False)\n', '') }], ['ngày 5/5', { 'test_night.py': G.replaceAll('2026, 12, 5', '2026, 5, 5').replace('05/12', '05/05') }], ['không kiểm đúng hạn mức', { 'test_night.py': G.replace('day: 10) == 10', 'day: 11) == 11') }], ['không kiểm phòng', { 'test_night.py': G.replace('assert alerts == [("ops", "only 9 orders on 05/12")]', 'assert alerts[0][1] == "only 9 orders on 05/12"') }], ['không kiểm ngày hỏi', { 'test_night.py': G.replace('    assert asked == [date(2026, 12, 5)]\n', '    assert len(asked) == 1\n') }], ['so nguyên văn tệp nguồn', { 'test_night.py': `from pathlib import Path\n\n\ndef test_source():\n    assert Path("night.py").read_text() == ${JSON.stringify(NIGHT)}\n` }], ['không kiểm kết quả', { 'test_night.py': G.replace('assert night.nightly(lambda day: 9) == 9', 'night.nightly(lambda day: 9)').replace('assert night.nightly(lambda day: 10) == 10', 'night.nightly(lambda day: 10)') }]],
  dung: [['mock.patch', { 'test_night.py': `from datetime import date\nfrom unittest.mock import patch\n\nimport night\n\nDAY = date(2026, 1, 31)\n\n\ndef run(count, **env):\n    with patch("night.alert") as alert, patch("night.today", return_value=DAY), patch.dict("os.environ", {"CHAT_ROOM": "r", "LIMIT": "10"} | env):\n        orders = {DAY: count}\n        assert night.nightly(orders.__getitem__) == count\n    return [c.args for c in alert.call_args_list]\n\n\ndef test_all():\n    assert run(9) == [("r", "only 9 orders on 31/01")]\n    assert run(10) == []\n    assert run(9, LIMIT="9") == []\n    assert run(19, LIMIT="20") != []\n` }]],
});
export default modun('py-7-4-mock-pytest', '7.4 Clock, environment, chat', [D1]);
