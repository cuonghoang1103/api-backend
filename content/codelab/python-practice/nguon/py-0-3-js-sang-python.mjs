/** 0.3 — từ JavaScript sang Python. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Where your JavaScript reflexes are wrong', 'Chỗ phản xạ JavaScript của bạn sai'], kho: 'EASY', phut: 8,
  mo: ['Each line has an answer that a JavaScript programmer gets wrong at first.', 'Dòng nào cũng có một câu trả lời mà người viết JavaScript lần đầu hay đoán sai.'],
  chuanBi: 'a = [1, 2]\nb = a\nb.append(3)\norder = {"city": "HN"}\n',
  cau: [
    ['a', ['`b = a` gives the same list a second name.', '`b = a` chỉ đặt thêm một cái tên cho cùng một list.']],
    ['[1, 2] == [1, 2]', ['`==` compares the content, also of lists and dicts.', '`==` so nội dung, kể cả với list và dict.']],
    ['7 / 2', ['`/` always gives a float.', '`/` luôn cho số thực.']],
    ['-7 // 2', ['`//` rounds down, not towards zero.', '`//` làm tròn xuống, không phải về 0.']],
    ['order.get("phone") is None', ['A missing key gives None with `get`.', 'Dùng `get` thì thiếu khoá cho None.']],
    ['order["phone"]', ['Square brackets insist that the key exists.', 'Dùng ngoặc vuông thì bắt buộc phải có khoá.']],
    ['bool([])', ['An empty list is false in Python and true in JavaScript.', 'List rỗng là sai trong Python, còn trong JavaScript là đúng.']],
  ],
  goiY: [['`a` and `b`: one object or two?', '`a` và `b`: một đối tượng hay hai?'], ['Round -3.5 down on a number line.', 'Làm tròn xuống số -3,5 trên trục số.']],
  loi: [['Writing `true` instead of `True`.', 'Viết `true` thay vì `True`.'], ['Reading a missing key as if it gave `undefined`.', 'Đọc khoá thiếu và tưởng sẽ được `undefined`.']],
  kn: ['aliasing', 'truthiness', '//'],
});

const D2 = ham({
  ten: ['Translate a JavaScript function', 'Dịch một hàm JavaScript'], kho: 'EASY', phut: 10,
  mo: [`This function comes from the old web shop. Write the same in Python.
<pre><code class="language-javascript">function paidTotal(orders) {
  return orders
    .filter((o) => o.paid)
    .map((o) => o.amount * (o.count ?? 1))
    .reduce((s, x) => s + x, 0);
}</code></pre>`, `Hàm này nằm trong cửa hàng web cũ. Hãy viết lại y như vậy bằng Python.
<pre><code class="language-javascript">function paidTotal(orders) {
  return orders
    .filter((o) => o.paid)
    .map((o) => o.amount * (o.count ?? 1))
    .reduce((s, x) => s + x, 0);
}</code></pre>`],
  yeu: [['`paid_total(orders)` receives a list of dicts.', '`paid_total(orders)` nhận một list các dict.'], ['`paid` may be missing: then the order is not paid.', 'Có thể thiếu `paid`: khi đó đơn chưa trả tiền.'], ['`count` may be missing: then it is 1. A count of 0 stays 0, exactly as with `??`.', 'Có thể thiếu `count`: khi đó là 1. Còn `count` bằng 0 thì vẫn là 0, đúng như `??`.'], ['No orders: the result is 0.', 'Không có đơn nào thì kết quả là 0.']],
  dau: `def paid_total(orders):
    return 0
`,
  giai: `def paid_total(orders):
    # filter + map + reduce become one readable line
    return sum(o["amount"] * o.get("count", 1) for o in orders if o.get("paid"))
`,
  ca: [['paid_total([{"amount": 50, "paid": True, "count": 2}, {"amount": 70, "paid": False}])', null, { mong: '100' }], ['paid_total([{"amount": 50, "paid": True}, {"amount": 30, "paid": True}])', ['count is missing', 'Thiếu count']], ['paid_total([{"amount": 50}, {"amount": 5, "paid": True}])', ['paid is missing', 'Thiếu paid']], ['paid_total([{"amount": 50, "paid": True, "count": 0}, {"amount": 1, "paid": True}])', ['a count of 0', 'count bằng 0']], ['paid_total([])', ['no orders', 'không có đơn nào']]],
  an: 2,
  goiY: [['`o.paid` on a missing field is `undefined` in JavaScript; in Python that is `o.get("paid")`.', '`o.paid` khi thiếu trường là `undefined` trong JavaScript; trong Python đó là `o.get("paid")`.'], ['`sum(… for o in orders if …)` does filter, map and reduce at once.', '`sum(… for o in orders if …)` làm luôn cả filter, map và reduce.']],
  loi: [['`o["paid"]`: KeyError as soon as the field is missing.', '`o["paid"]`: thiếu trường là KeyError.'], ['`o.get("count") or 1` turns a count of 0 into 1.', '`o.get("count") or 1` biến số lượng 0 thành 1.']],
  gt: ['`get` with a default corresponds to `??` only as long as the field is missing. If the value may be `None` as well, you have to check that separately.', '`get` có mặc định chỉ tương ứng với `??` khi trường bị thiếu. Nếu giá trị còn có thể là `None` thì phải kiểm riêng.'],
  kn: ['dict.get', 'sum', 'generator expression'],
  sai: [['or 1', `def paid_total(orders):\n    return sum(o["amount"] * (o.get("count") or 1) for o in orders if o.get("paid"))\n`], ['quên lọc paid', `def paid_total(orders):\n    return sum(o["amount"] * o.get("count", 1) for o in orders)\n`], ['mặc định đã trả', `def paid_total(orders):\n    return sum(o["amount"] * o.get("count", 1) for o in orders if o.get("paid", True))\n`], ['quên count', `def paid_total(orders):\n    return sum(o["amount"] for o in orders if o.get("paid"))\n`]],
  dung: [['vòng lặp thường', `def paid_total(orders):\n    total = 0\n    for o in orders:\n        if "paid" in o and o["paid"]:\n            n = o["count"] if "count" in o else 1\n            total += o["amount"] * n\n    return total\n`]],
});

const D3 = ham({
  ten: ['Do not change what you were given', 'Đừng sửa thứ người ta đưa cho bạn'], kho: 'MEDIUM', phut: 12,
  mo: ['The dispatcher keeps the list of stops for the day. Your function plans a different order, and the original list must stay as it was.', 'Người điều phối giữ danh sách điểm dừng trong ngày. Hàm của bạn xếp lại thứ tự khác, còn danh sách gốc phải giữ nguyên.'],
  yeu: [['`urgent_first(stops, urgent)` returns a **new** list: first the stop `urgent`, then all others in their old order.', '`urgent_first(stops, urgent)` trả về một list **mới**: đầu tiên là điểm `urgent`, sau đó là các điểm khác theo thứ tự cũ.'], ['If `urgent` is not in the list, the result is an equal copy, not the same object.', 'Nếu `urgent` không có trong list thì trả về một bản chép giống hệt, không phải chính đối tượng đó.'], ['If `urgent` occurs several times, only the first one is moved.', 'Nếu `urgent` xuất hiện nhiều lần thì chỉ dời cái đầu tiên.'], ['`stops` is unchanged after the call.', 'Sau lời gọi, `stops` không thay đổi.']],
  dau: `def urgent_first(stops, urgent):
    stops.remove(urgent)
    stops.insert(0, urgent)
    return stops
`,
  giai: `def urgent_first(stops, urgent):
    result = stops[:]              # a copy: from here on nobody else is affected
    if urgent in result:
        result.remove(urgent)      # removes the first one only
        result.insert(0, urgent)
    return result
`,
  ca: [['urgent_first(["HN", "DN", "HCM"], "HCM")', null, { mong: "['HCM', 'HN', 'DN']" }], ['(urgent_first(stops, "DN"), stops)', ['the original list', 'list gốc'], { truoc: 'stops = ["HN", "DN"]' }], ['urgent_first(["HN", "DN"], "HP")', ['not in the list', 'không có trong list']], ['urgent_first(["HN", "DN", "HP", "DN"], "DN")', ['twice in the list', 'có hai lần trong list']], ['(urgent_first(stops, "HP") is stops, stops)', ['a copy even when nothing changes', 'vẫn là bản chép khi không có gì đổi'], { truoc: 'stops = ["HN"]' }]],
  an: 2,
  goiY: [['`stops[:]` or `stops.copy()` makes a new list.', '`stops[:]` hoặc `stops.copy()` tạo list mới.'], ['`remove` raises an error when the value is missing; ask with `in` first.', '`remove` báo lỗi khi không có giá trị đó; hãy hỏi bằng `in` trước.']],
  loi: [['`result = stops` is no copy, only a second name.', '`result = stops` không phải bản chép, chỉ là cái tên thứ hai.'], ['Filtering with `!=` loses all repeated stops.', 'Lọc bằng `!=` thì mất luôn các điểm trùng.']],
  gt: ['A function that changes its argument surprises the caller, often much later and in another file. Copy first, then change the copy.', 'Hàm sửa đối số sẽ làm nơi gọi bất ngờ, thường là mãi về sau và ở một tệp khác. Chép trước, rồi sửa trên bản chép.'],
  kn: ['copy', 'aliasing', 'list methods'],
  sai: [['sửa tại chỗ', `def urgent_first(stops, urgent):\n    if urgent in stops:\n        stops.remove(urgent)\n        stops.insert(0, urgent)\n    return stops\n`], ['lọc mất điểm trùng', `def urgent_first(stops, urgent):\n    if urgent not in stops:\n        return stops[:]\n    return [urgent] + [s for s in stops if s != urgent]\n`], ['không có thì trả chính nó', `def urgent_first(stops, urgent):\n    if urgent not in stops:\n        return stops\n    r = stops[:]\n    r.remove(urgent)\n    return [urgent] + r\n`], ['không kiểm có hay không', `def urgent_first(stops, urgent):\n    r = stops[:]\n    r.remove(urgent)\n    return [urgent] + r\n`]],
  dung: [['cắt lát', `def urgent_first(stops, urgent):\n    if urgent not in stops:\n        return list(stops)\n    i = stops.index(urgent)\n    return [urgent, *stops[:i], *stops[i + 1:]]\n`]],
});

export default modun('py-0-3-js-sang-python', '0.3 From JavaScript to Python', [D1, D2, D3]);
