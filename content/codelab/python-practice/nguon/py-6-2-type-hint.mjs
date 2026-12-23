/** 6.2 — type hint, thu hẹp None, hàm tổng quát. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['What Python does with hints', 'Python làm gì với hint'], kho: 'EASY', phut: 7,
  mo: ['Hints are notes. Say what really happens when the program runs.', 'Hint chỉ là ghi chú. Hãy nói chuyện gì thật sự xảy ra khi chương trình chạy.'],
  chuanBi: 'from typing import get_type_hints\n\n\ndef fee(weight: float, zone: str = "inner") -> int:\n    return weight * 2\n\n\ncount: int = "three"\n',
  cau: [
    ['fee(1.5)', ['The result is a float, although `int` was promised.', 'Kết quả là float, dù đã hứa `int`.']],
    ['fee("ab")', ['A text times 2: no check, only a strange result.', 'Chuỗi nhân 2: không ai kiểm, chỉ ra kết quả lạ.']],
    ['fee(None)', ['Not the hint complains but the multiplication.', 'Không phải hint kêu mà là phép nhân.']],
    ['count', ['The hint `int` does not change the value.', 'Hint `int` không làm đổi giá trị.']],
    ['get_type_hints(fee)["return"]', ['Python keeps the hints; Pydantic and Typer read them.', 'Python giữ lại hint; Pydantic và Typer đọc chúng.']],
    ['isinstance(True, int)', ['A bool is an int: a hint `int` lets `True` through, also in pyright.', 'bool là int: hint `int` cho `True` đi qua, cả với pyright.']],
  ],
  goiY: [['Cover the hints with your finger and read the code without them.', 'Lấy tay che các hint đi rồi đọc mã như không có chúng.'], ['`"ab" * 2` repeats a text.', '`"ab" * 2` lặp lại chuỗi.']],
  loi: [['Expecting a TypeError from a hint.', 'Chờ hint ném ra TypeError.'], ['Expecting `"three"` to become 3.', 'Tưởng `"three"` sẽ thành 3.']],
  kn: ['type hint'],
});

const NHOM = `from collections.abc import Callable, Iterable


def index_by[T, K](items: Iterable[T], key: Callable[[T], K]) -> dict[K, T]:
    found: dict[K, T] = {}
    for item in items:
        k = key(item)
        if k in found:
            raise ValueError(f"duplicate key {k!r}")
        found[k] = item
    return found


def first[T](items: Iterable[T], ok: Callable[[T], bool]) -> T | None:
    for item in items:
        if ok(item):
            return item
    return None
`;
const D2 = ham({
  ten: ['Two small tools for every type', 'Hai công cụ nhỏ cho mọi kiểu'], kho: 'MEDIUM', phut: 15,
  mo: ['Write two functions that you will need in nearly every program, with complete hints. The machine checks the behaviour and that every parameter and every result has a hint; on your own computer let `pyright` look at it, too.', 'Viết hai hàm mà gần như chương trình nào cũng cần, ghi đủ hint. Máy chấm kiểm hành vi và kiểm rằng tham số nào, kết quả nào cũng có hint; ở máy của bạn thì cho `pyright` xem thêm.'],
  yeu: [['`index_by(items, key)` returns a dict `key(item)` → item. Two items with the same key are a `ValueError` such as `duplicate key \'SM-1\'`.', '`index_by(items, key)` trả về dict `key(item)` → item. Hai phần tử trùng khoá là `ValueError` kiểu `duplicate key \'SM-1\'`.'], ['`first(items, ok)` returns the first item for which `ok(item)` is true, otherwise `None`. It stops at the hit and does not touch the rest.', '`first(items, ok)` trả về phần tử đầu tiên mà `ok(item)` đúng, không có thì `None`. Gặp là dừng, không đụng tới phần còn lại.'], ['Both accept every iterable, also a generator. All parameters and results have type hints.', 'Cả hai nhận mọi iterable, kể cả generator. Mọi tham số và kết quả đều có type hint.']],
  dau: `def index_by(items, key):
    return {key(item): item for item in items}


def first(items, ok):
    return [item for item in items if ok(item)][0]
`,
  giai: NHOM,
  ca: [['index_by(["HN", "HCM"], len)', null, { mong: "{2: 'HN', 3: 'HCM'}" }], ['first([3, 12, 40], lambda n: n > 10)', null, { mong: '12' }], ['index_by(["SM-1", "SM-2", "SM-1"], lambda code: code)', ['a duplicate', 'bị trùng'], { nem: 'ValueError', chua: "^duplicate key 'SM-1'$" }], ['first([1, 2], lambda n: n > 10)', ['nothing fits', 'không có cái nào hợp'], { mong: 'None' }], ['(first(source(), lambda n: n == 2), log)', ['stops at the hit', 'gặp là dừng'], { truoc: 'log = []\ndef source():\n    for n in (1, 2, 3):\n        log.append(n)\n        yield n', mong: '(2, [1, 2])' }], ['[sorted(typing.get_type_hints(f)) for f in (index_by, first)]', ['every parameter and the result has a hint', 'tham số nào và kết quả đều có hint'], { truoc: 'import typing', mong: "[['items', 'key', 'return'], ['items', 'ok', 'return']]" }], ['(index_by((n for n in (1, 2)), str), first([0, 5], lambda n: n == 0), index_by([], len))', ['a generator, a falsy hit, nothing', 'generator, kết quả bằng 0, rỗng']]],
  an: 3,
  goiY: [['`def first[T](items: Iterable[T], ok: Callable[[T], bool]) -> T | None:`', '`def first[T](items: Iterable[T], ok: Callable[[T], bool]) -> T | None:`'], ['`return` inside the loop ends the function at the first hit.', '`return` trong vòng lặp kết thúc hàm ngay ở chỗ trúng đầu tiên.']],
  loi: [['A dict comprehension overwrites duplicates without a word.', 'Dict comprehension ghi đè phần tử trùng mà không nói gì.'], ['`if item:` instead of `if ok(item):`: a found 0 is lost.', 'Viết `if item:` thay cho `if ok(item):`: tìm thấy số 0 mà lại bỏ mất.']],
  gt: ['`T | None` tells the caller that he has to think about “not found”. The type variables carry the type through: whoever puts in orders gets an order back, not `Any`.', '`T | None` nhắc nơi gọi phải nghĩ tới chuyện “không tìm thấy”. Biến kiểu mang kiểu đi xuyên qua hàm: đưa vào đơn hàng thì nhận lại đơn hàng, không phải `Any`.'],
  kn: ['generics', 'Iterable', 'Callable'],
  sai: [['ghi đè', NHOM.replace(/        if k in found:\n.*\n/, '')], ['không dừng', NHOM.replace('    for item in items:\n        if ok(item):\n            return item\n    return None', '    hits = [item for item in items if ok(item)]\n    return hits[0] if hits else None')], ['ném khi không có', NHOM.replace('    return None\n', '    raise LookupError("nothing")\n')], ['không hint', NHOM.replace('first[T](items: Iterable[T], ok: Callable[[T], bool]) -> T | None', 'first(items, ok)')], ['bỏ kết quả falsy', NHOM.replace('if ok(item):', 'if ok(item) and item:')]],
  dung: [['next và Any', `from typing import Any\n\n\ndef index_by(items: Any, key: Any) -> dict:\n    items = list(items)\n    keys = [key(i) for i in items]\n    for n, k in enumerate(keys):\n        if k in keys[:n]:\n            raise ValueError("duplicate key " + repr(k))\n    return dict(zip(keys, items))\n\n\ndef first(items: Any, ok: Any) -> Any:\n    return next((i for i in items if ok(i)), None)\n`]],
});
export default modun('py-6-2-type-hint', '6.2 Type hints', [D1, D2]);
