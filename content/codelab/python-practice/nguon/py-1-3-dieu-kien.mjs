/** 1.3 — điều kiện, truthiness, match. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['True, false, and what and/or really return', 'Đúng, sai, và and/or thật ra trả về gì'], kho: 'EASY', phut: 7,
  mo: ['`and` and `or` return one of the two values, not necessarily `True` or `False`.', '`and` và `or` trả về một trong hai giá trị, không nhất thiết là `True` hay `False`.'],
  chuanBi: 'discount = 0\nname = ""\n',
  cau: [
    ['name or "guest"', ['An empty text is false, so the right side is taken.', 'Chuỗi rỗng là sai nên lấy vế phải.']],
    ['discount or 10', ['0 is false, too: the wanted 0 is lost.', 'Số 0 cũng là sai: con số 0 có chủ ý bị mất.']],
    ['10 if discount is None else discount', ['Only a missing value is replaced.', 'Chỉ thay khi thật sự thiếu giá trị.']],
    ['0 < 5 < 3', ['This means `0 < 5 and 5 < 3`.', 'Nghĩa là `0 < 5 and 5 < 3`.']],
    ['"HN" == "HN" or "DN"', ['The comparison is already true.', 'Phép so đã đúng rồi.']],
    ['"HP" == "HN" or "DN"', ['The right side is the text `"DN"`, which counts as true. Write `in ("HN", "DN")`.', 'Vế phải là chuỗi `"DN"`, tính là đúng. Phải viết `in ("HN", "DN")`.']],
    ['not name', ['`not` always gives a bool.', '`not` luôn cho bool.']],
  ],
  goiY: [['`x or y`: x if x is true, otherwise y.', '`x or y`: x nếu x là đúng, không thì y.'], ['False are: `None`, `False`, 0, empty text, empty list, empty dict.', 'Tính là sai: `None`, `False`, 0, chuỗi rỗng, list rỗng, dict rỗng.']],
  loi: [['Answering `True` where the value itself comes out.', 'Trả lời `True` ở chỗ thật ra hiện chính giá trị đó.'], ['Reading `== "HN" or "DN"` as in spoken language.', 'Đọc `== "HN" or "DN"` như lời nói thường.']],
  kn: ['truthiness', 'and/or', 'is None'],
});

const D2 = ham({
  ten: ['Shipping status for a customer', 'Báo trạng thái giao hàng cho khách'], kho: 'EASY', phut: 10,
  mo: ['The status text on the web page depends on several conditions. Write them in the right order.', 'Dòng trạng thái trên trang web phụ thuộc vài điều kiện. Hãy viết chúng theo đúng thứ tự.'],
  yeu: [['`status(minutes, delivered=False)` returns a text. `minutes` is the time since pickup or `None` if the parcel has not been picked up.', '`status(minutes, delivered=False)` trả về một chuỗi. `minutes` là thời gian từ lúc lấy hàng, hoặc `None` nếu chưa lấy.'], ['Delivered: `delivered`, whatever the time says.', 'Đã giao: `delivered`, bất kể thời gian bao nhiêu.'], ['Not picked up: `waiting`. 0 minutes means: just picked up.', 'Chưa lấy: `waiting`. Còn 0 phút nghĩa là vừa mới lấy.'], ['Up to 60 minutes: `on the way`; up to 120: `late`; longer: `call the customer`.', 'Tới 60 phút: `on the way`; tới 120: `late`; lâu hơn: `call the customer`.']],
  dau: `def status(minutes, delivered=False):
    if not minutes:
        return "waiting"
    return "on the way"
`,
  giai: `def status(minutes, delivered=False):
    if delivered:
        return "delivered"
    if minutes is None:              # not "if not minutes": 0 is a real time
        return "waiting"
    if minutes <= 60:
        return "on the way"
    if minutes <= 120:
        return "late"
    return "call the customer"
`,
  ca: [['[status(30), status(90), status(500)]', null, { mong: "['on the way', 'late', 'call the customer']" }], ['[status(None), status(0)]', ['nothing and zero are different', 'không có và số 0 là hai chuyện'], { mong: "['waiting', 'on the way']" }], ['[status(500, delivered=True), status(None, delivered=True)]', ['delivered wins', 'đã giao thì ưu tiên']], ['[status(60), status(61)]', ['the border at 60', 'ranh giới 60']], ['[status(120), status(121)]', ['the border at 120', 'ranh giới 120']]],
  an: 2,
  goiY: [['Begin with the condition that beats all others.', 'Bắt đầu từ điều kiện thắng mọi điều kiện khác.'], ['After a `return` no `else` is needed: the next line only runs if the condition was false.', 'Sau `return` không cần `else`: dòng kế chỉ chạy khi điều kiện trên sai.']],
  loi: [['`if not minutes` treats 0 as “not picked up”.', '`if not minutes` coi 0 là “chưa lấy hàng”.'], ['`< 60` instead of `<= 60`.', 'Viết `< 60` thay vì `<= 60`.']],
  gt: ['The order from “most important” to “the rest” keeps each line short, because everything above is already excluded.', 'Xếp từ “quan trọng nhất” tới “phần còn lại” thì dòng nào cũng ngắn, vì mọi thứ phía trên đã bị loại.'],
  kn: ['if/elif', 'is None'],
  sai: [['if not minutes', `def status(m, delivered=False):\n    if delivered: return "delivered"\n    if not m: return "waiting"\n    return "on the way" if m <= 60 else "late" if m <= 120 else "call the customer"\n`], ['delivered kiểm sau', `def status(m, delivered=False):\n    if m is None: return "waiting"\n    if delivered: return "delivered"\n    return "on the way" if m <= 60 else "late" if m <= 120 else "call the customer"\n`], ['< 60', `def status(m, delivered=False):\n    if delivered: return "delivered"\n    if m is None: return "waiting"\n    return "on the way" if m < 60 else "late" if m <= 120 else "call the customer"\n`], ['< 120', `def status(m, delivered=False):\n    if delivered: return "delivered"\n    if m is None: return "waiting"\n    return "on the way" if m <= 60 else "late" if m < 120 else "call the customer"\n`]],
  dung: [['match', `def status(minutes, delivered=False):\n    match (delivered, minutes):\n        case (True, _):\n            return "delivered"\n        case (_, None):\n            return "waiting"\n        case (_, m) if m > 120:\n            return "call the customer"\n        case (_, m) if m > 60:\n            return "late"\n    return "on the way"\n`]],
});

const D3 = ham({
  ten: ['Read events with match', 'Đọc sự kiện bằng match'], kho: 'MEDIUM', phut: 15,
  mo: ['Three services send messages of different shapes. Turn each into one line for the log, and do not fall over anything unknown.', 'Ba dịch vụ gửi tin nhắn có hình dạng khác nhau. Hãy biến mỗi tin thành một dòng cho log, và gặp thứ lạ thì không được ngã.'],
  yeu: [['`describe(event)` returns a text.', '`describe(event)` trả về một chuỗi.'], ['`{"type": "delivered", "order": 7, "by": "An"}` gives `7 delivered by An`; without `by`: `7 delivered`.', '`{"type": "delivered", "order": 7, "by": "An"}` cho `7 delivered by An`; thiếu `by` thì `7 delivered`.'], ['`{"type": "failed", "order": 8, "reason": "absent"}` gives `8 try again tomorrow`; any other reason: `8 failed: damaged`.', '`{"type": "failed", "order": 8, "reason": "absent"}` cho `8 try again tomorrow`; lý do khác: `8 failed: damaged`.'], ['A list or tuple `["ping", 3]` gives `ping 3`.', 'Một list hoặc tuple `["ping", 3]` cho `ping 3`.'], ['Everything else: `unknown`.', 'Mọi thứ khác: `unknown`.']],
  dau: `def describe(event):
    if event["type"] == "delivered":
        return f"{event['order']} delivered by {event['by']}"
`,
  giai: `def describe(event):
    match event:
        case {"type": "delivered", "order": order, "by": who}:
            return f"{order} delivered by {who}"
        # less precise, therefore below
        case {"type": "delivered", "order": order}:
            return f"{order} delivered"
        case {"type": "failed", "order": order, "reason": "absent"}:
            return f"{order} try again tomorrow"
        case {"type": "failed", "order": order, "reason": reason}:
            return f"{order} failed: {reason}"
        case ["ping", n]:
            return f"ping {n}"
        case _:
            return "unknown"
`,
  ca: [['describe({"type": "delivered", "order": 7, "by": "An"})', null, { mong: "'7 delivered by An'" }], ['describe({"type": "delivered", "order": 7})', ['without by', 'thiếu by']], ['[describe({"type": "failed", "order": 8, "reason": r}) for r in ("absent", "damaged")]', ['two reasons', 'hai lý do']], ['[describe(["ping", 3]), describe(("ping", 4))]', ['list and tuple', 'list và tuple']], ['[describe(x) for x in (42, None, "ping", {}, [])]', ['quite different things', 'những thứ hoàn toàn khác'], { mong: "['unknown', 'unknown', 'unknown', 'unknown', 'unknown']" }], ['[describe({"type": "failed", "order": 8}), describe({"type": "delivered"}), describe(["ping"]), describe(["ping", 1, 2]), describe(["pong", 1])]', ['almost right', 'gần đúng']]],
  an: 2,
  goiY: [['`case {"type": "failed", "order": order}` checks and unpacks in one step. Additional keys do not matter.', '`case {"type": "failed", "order": order}` vừa kiểm vừa tháo gói. Khoá thừa thì không sao.'], ['The more exact pattern must stand above the general one.', 'Mẫu chặt hơn phải đứng trên mẫu chung hơn.']],
  loi: [['`event["type"]` on a list or number is a TypeError.', '`event["type"]` trên list hay số là TypeError.'], ['The general case above the exact one: the second is never reached.', 'Để ca chung ở trên ca chặt: ca dưới không bao giờ tới lượt.']],
  gt: ['With `if` you need `isinstance`, `in` and `len` for each shape. `match` writes the shape itself. The last `case _` makes sure that the function always returns a text.', 'Dùng `if` thì mỗi hình dạng phải kèm `isinstance`, `in` và `len`. `match` thì viết thẳng hình dạng. `case _` cuối cùng bảo đảm hàm luôn trả về chuỗi.'],
  kn: ['match', 'pattern'],
  sai: [['ca chung đứng trên', `def describe(e):\n    match e:\n        case {"type": "delivered", "order": o}: return f"{o} delivered"\n        case {"type": "delivered", "order": o, "by": w}: return f"{o} delivered by {w}"\n        case {"type": "failed", "order": o, "reason": "absent"}: return f"{o} try again tomorrow"\n        case {"type": "failed", "order": o, "reason": r}: return f"{o} failed: {r}"\n        case ["ping", n]: return f"ping {n}"\n        case _: return "unknown"\n`], ['quên case _', `def describe(e):\n    match e:\n        case {"type": "delivered", "order": o, "by": w}: return f"{o} delivered by {w}"\n        case {"type": "delivered", "order": o}: return f"{o} delivered"\n        case {"type": "failed", "order": o, "reason": "absent"}: return f"{o} try again tomorrow"\n        case {"type": "failed", "order": o, "reason": r}: return f"{o} failed: {r}"\n        case ["ping", n]: return f"ping {n}"\n`], ['ping nhận mấy phần tử cũng được', `def describe(e):\n    match e:\n        case {"type": "delivered", "order": o, "by": w}: return f"{o} delivered by {w}"\n        case {"type": "delivered", "order": o}: return f"{o} delivered"\n        case {"type": "failed", "order": o, "reason": "absent"}: return f"{o} try again tomorrow"\n        case {"type": "failed", "order": o, "reason": r}: return f"{o} failed: {r}"\n        case ["ping", n, *_]: return f"ping {n}"\n        case _: return "unknown"\n`]],
  dung: [['chỉ dùng if', `def describe(e):\n    if isinstance(e, (list, tuple)) and len(e) == 2 and e[0] == "ping":\n        return f"ping {e[1]}"\n    if not isinstance(e, dict) or "order" not in e:\n        return "unknown"\n    if e.get("type") == "delivered":\n        return f"{e['order']} delivered" + (f" by {e['by']}" if "by" in e else "")\n    if e.get("type") == "failed" and "reason" in e:\n        return f"{e['order']} try again tomorrow" if e["reason"] == "absent" else f"{e['order']} failed: {e['reason']}"\n    return "unknown"\n`]],
});

export default modun('py-1-3-dieu-kien', '1.3 Conditionals and truthiness', [D1, D2, D3]);
