/** 7.1 — viết test bắt được bản hỏng. */
import { ham, modun, chayPytest } from './_py.mjs';

const FEES = `def fee(weight, zone="inner"):
    """15,000 inside, 25,000 outside the city, 5,000 for each kg above 2.
    A weight of 0 or less is a ValueError that names the weight."""
    if weight <= 0:
        raise ValueError(f"weight must be above 0, got {weight}")
    base = {"inner": 15_000, "outer": 25_000}[zone]
    return base + round(max(0, weight - 2) * 5_000)
`;
const hong = (a, b) => { const r = FEES.replace(a, b); if (r === FEES) throw new Error(`bản hỏng trùng bản đúng: ${a}`); return { 'fees.py': r }; };
/** Cùng hành vi, viết kiểu khác: chặn test chỉ so nguyên văn tệp nguồn. */
const KHAC = { 'fees.py': `BASE = {"inner": 15_000, "outer": 25_000}


def fee(weight, zone="inner"):
    if not weight > 0:
        raise ValueError(f"{weight} is not a weight above 0")
    extra = weight - 2 if weight > 2 else 0
    return BASE[zone] + round(extra * 5_000)
` };
const G = `import pytest
from fees import fee


def test_light_parcel_costs_the_base():
    assert fee(1) == 15_000


def test_exactly_two_kg_is_still_light():
    assert fee(2) == 15_000


def test_parts_of_a_kg_are_charged():
    assert fee(3.5) == 22_500


def test_outer_zone():
    assert fee(4, "outer") == 35_000


def test_zero_and_less_are_refused():
    with pytest.raises(ValueError, match="-1"):
        fee(-1)
    with pytest.raises(ValueError):
        fee(0)
`;
const T = chayPytest('test_fees.py');
const D1 = ham({
  ten: ['Write the tests that catch the thief', 'Viết những test bắt được kẻ trộm'], kho: 'MEDIUM', phut: 20, can: ['pytest'], tepChinh: 'test_fees.py',
  mo: ['`fees.py` is finished and correct; read its description. Your work is `test_fees.py`. The machine runs your tests against the correct version, which must be green, and against six versions in each of which one thing has been broken on purpose. At least one of your tests must turn red each time. At the end comes a version that is right but written differently: it must be green.', '`fees.py` đã xong và đúng; hãy đọc phần mô tả của nó. Việc của bạn là `test_fees.py`. Máy chạy test của bạn với bản đúng, phải xanh, rồi với sáu bản mà mỗi bản có đúng một chỗ bị cố ý làm hỏng. Lần nào cũng phải có ít nhất một test của bạn chuyển đỏ. Cuối cùng là một bản đúng nhưng viết kiểu khác: phải xanh.'],
  yeu: [['Functions with names beginning with `test_`, plain `assert`.', 'Các hàm tên bắt đầu bằng `test_`, dùng `assert` trần.'], ['Green with the correct `fees.py`.', 'Xanh với `fees.py` đúng.'], ['Red for: a wrong price outside the city, a surcharge too early or cut off to whole kilograms, a discount for light parcels, 0 kg accepted, an error text without the weight.', 'Đỏ khi: giá ngoài thành phố sai, tính phụ phí quá sớm hoặc cắt mất phần lẻ của kg, kiện nhẹ được giảm giá, chấp nhận 0 kg, lời báo lỗi không nêu cân nặng.']],
  dau: { 'test_fees.py': `from fees import fee


def test_fee():
    assert fee(4) > 0
` },
  giai: { 'test_fees.py': G },
  tepDe: { 'fees.py': FEES },
  ca: [[T, ['the correct version is green', 'bản đúng thì xanh'], { mong: '0' }], [T, ['caught: wrong price outside the city', 'bắt được: giá ngoài thành phố sai'], { tepThem: hong('25_000}', '20_000}'), mong: '1' }], [T, ['caught: light parcels get a discount', 'bắt được: kiện nhẹ được giảm giá'], { tepThem: hong('max(0, weight - 2)', '(weight - 2)'), mong: '1' }], [T, ['caught: parts of a kg are cut off', 'bắt được: cắt mất phần lẻ của kg'], { tepThem: hong('round(max(0, weight - 2) * 5_000)', 'int(max(0, weight - 2)) * 5_000'), mong: '1' }], [T, ['caught: 0 kg is accepted', 'bắt được: chấp nhận 0 kg'], { tepThem: hong('weight <= 0', 'weight < 0'), mong: '1' }], [T, ['caught: the surcharge begins at exactly 2 kg', 'bắt được: phụ phí tính ngay từ đúng 2 kg'], { tepThem: hong('    return base', '    if weight == 2:\n        base += 5_000\n    return base'), mong: '1' }], [T, ['caught: the error does not name the weight', 'bắt được: lỗi không nêu cân nặng'], { tepThem: hong(', got {weight}', ''), mong: '1' }], [T, ['another correct version, written differently: green', 'một bản đúng khác, viết kiểu khác: xanh'], { tepThem: KHAC, mong: '0' }]],
  an: 3,
  goiY: [['Go through the description sentence by sentence and ask: which test would notice if this were wrong?', 'Đọc phần mô tả từng câu và hỏi: nếu câu này sai thì test nào phát hiện?'], ['Borders: just below, exactly at, just above 2 kg.', 'Ranh giới: ngay dưới, đúng bằng, ngay trên 2 kg.'], ['`pytest.raises(ValueError, match="-1")` also checks the text of the error.', '`pytest.raises(ValueError, match="-1")` kiểm cả lời báo lỗi.']],
  loi: [['Checking how the code is written instead of what it does: a colleague tidies up `fees.py`, and your tests are red although all prices are right.', 'Kiểm cách viết thay vì kiểm hành vi: đồng nghiệp dọn lại `fees.py`, giá vẫn đúng hết mà test của bạn đỏ.'], ['`assert fee(4) > 0`: true for nearly every wrong price as well.', '`assert fee(4) > 0`: giá sai thì hầu như cũng đúng.'], ['Only round numbers: cutting off is not noticed with 4 kg, but with 3.5.', 'Chỉ dùng số tròn: 4 kg thì không lộ chuyện cắt phần lẻ, 3,5 kg mới lộ.']],
  gt: ['This is mutation testing by hand: break the code, look whether somebody cries out. A test suite is as good as the mistakes it notices, not as good as the number of its lines.', 'Đây là kiểm thử đột biến làm bằng tay: làm hỏng mã, xem có ai kêu không. Bộ test tốt bằng số lỗi nó phát hiện được, không phải bằng số dòng của nó.'],
  kn: ['pytest', 'boundary', 'mutation'],
  sai: [['thiếu ranh giới 2 kg', { 'test_fees.py': G.replace('    assert fee(2) == 15_000', '    assert fee(1.9) == 15_000') }], ['chỉ số tròn', { 'test_fees.py': G.replace('fee(3.5) == 22_500', 'fee(3) == 20_000') }], ['không match', { 'test_fees.py': G.replace(', match="-1"', '') }], ['quên 0 kg', { 'test_fees.py': G.replace('    with pytest.raises(ValueError):\n        fee(0)\n', '') }], ['quên vùng ngoài', { 'test_fees.py': G.replace('fee(4, "outer") == 35_000', 'fee(4) == 25_000') }], ['kỳ vọng sai', { 'test_fees.py': G.replace('22_500', '25_000') }], ['so nguyên văn tệp nguồn', { 'test_fees.py': `from pathlib import Path\n\n\ndef test_source():\n    assert Path("fees.py").read_text() == ${JSON.stringify(FEES)}\n` }], ['tự tính lại', { 'test_fees.py': `from fees import fee\n\n\ndef test_same():\n    for w in (1, 2, 3.5):\n        assert fee(w) == fee(w)\n` }]],
  dung: [['một hàm tham số hoá', { 'test_fees.py': `import pytest\nfrom fees import fee\n\n\n@pytest.mark.parametrize("w, z, e", [(0.5, "inner", 15000), (2, "inner", 15000), (2.5, "inner", 17500), (1, "outer", 25000)])\ndef test_prices(w, z, e):\n    assert fee(w, z) == e\n\n\n@pytest.mark.parametrize("w", [0, -3])\ndef test_refused(w):\n    with pytest.raises(ValueError) as info:\n        fee(w)\n    assert str(w) in str(info.value)\n` }]],
});
export default modun('py-7-1-pytest-co-ban', '7.1 Tests that notice', [D1]);
