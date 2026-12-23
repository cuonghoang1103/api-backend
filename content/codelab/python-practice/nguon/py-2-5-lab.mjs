/** 2.5 — lab: phiếu giảm giá là các hàm trong một danh sách. */
import { ham, modun } from './_py.mjs';

const GIAI = `def percent(rate, at_most=None):
    def coupon(order, price):
        cut = price * rate // 100
        if at_most is not None:
            cut = min(cut, at_most)
        return cut
    return coupon


def minimum(total, cut):
    def coupon(order, price):
        return cut if price >= total else 0
    return coupon


def first_order(cut):
    def coupon(order, price):
        return cut if order.get("orders_before", 0) == 0 else 0
    return coupon


def pay(order, coupons):
    price, used = order["total"], []
    for name, coupon in coupons:
        cut = min(coupon(order, price), price)      # never below zero
        if cut:
            used.append((name, cut))
            price -= cut
    return price, used


def best(order, choices):
    name, coupon = min(choices, key=lambda choice: pay(order, [choice])[0])
    return name
`;
const D1 = ham({
  ten: ['Coupons that marketing can combine', 'Phiếu giảm giá để marketing tự ghép'], kho: 'HARD', phut: 45, dang: 'lab',
  mo: ['Marketing invents a new coupon every week. Build it like the price calculator of the lesson: a coupon is a function, the campaign is a list, and the checkout knows none of them.', 'Tuần nào marketing cũng nghĩ ra phiếu mới. Hãy dựng theo kiểu bộ tính giá trong bài: mỗi phiếu là một hàm, chiến dịch là một danh sách, còn phần tính tiền không biết phiếu nào cả.'],
  yeu: [['A coupon is a function `(order, price)` that returns the **cut** as a whole number; 0 means that it does not apply. An order is a dict such as `{"total": 200_000, "orders_before": 3}`; `orders_before` may be missing and is then 0.', 'Phiếu là một hàm `(order, price)` trả về **số tiền giảm**, là số nguyên; 0 nghĩa là không áp dụng. Đơn hàng là dict như `{"total": 200_000, "orders_before": 3}`; có thể thiếu `orders_before`, khi đó là 0.'], ['Three functions build coupons: `percent(rate, at_most=None)` (rounded down), `minimum(total, cut)` (when the price at this moment is at least `total`), `first_order(cut)`.', 'Ba hàm tạo phiếu: `percent(rate, at_most=None)` (làm tròn xuống), `minimum(total, cut)` (khi giá lúc đó từ `total` trở lên), `first_order(cut)`.'], ['`pay(order, coupons)` applies a list of `(name, coupon)` one after the other to the price that is left, and returns `(price, used)`. `used` lists `(name, cut)` for the coupons that really cut something. The price never falls below 0, and the last cut is then smaller.', '`pay(order, coupons)` áp lần lượt danh sách `(tên, phiếu)` lên phần giá còn lại, trả về `(giá, used)`. `used` gồm `(tên, số tiền giảm)` của những phiếu thật sự có giảm. Giá không bao giờ xuống dưới 0, khi đó khoản giảm cuối nhỏ lại.'], ['`best(order, choices)` says which single coupon gives the lowest price; with equal prices the first one.', '`best(order, choices)` cho biết dùng riêng phiếu nào thì giá thấp nhất; bằng nhau thì lấy phiếu đứng trước.']],
  dau: `def percent(rate, at_most=None):
    def coupon(order, price):
        return 0
    return coupon


def minimum(total, cut):
    ...


def first_order(cut):
    ...


def pay(order, coupons):
    return order["total"], []


def best(order, choices):
    return choices[0][0]
`,
  giai: GIAI,
  ca: [['pay({"total": 200_000}, [("ten", percent(10))])', null, { mong: "(180000, [('ten', 20000)])" }], ['pay({"total": 500_000}, [("ten", percent(10, at_most=30_000)), ("ship", minimum(400_000, 15_000))])', ['two coupons, one with a limit', 'hai phiếu, một phiếu có mức tối đa'], { mong: "(455000, [('ten', 30000), ('ship', 15000)])" }], ['[pay({"total": 100_000, "orders_before": n}, [("hi", first_order(20_000))]) for n in (0, 1)]', ['first order or not', 'đơn đầu hay không']], ['pay({"total": 100}, [("half", percent(50)), ("half2", percent(50)), ("min", minimum(60, 10))])', ['each coupon sees the price that is left', 'phiếu sau thấy phần giá còn lại']], ['[pay({"total": 100_000}, [("m", minimum(100_000, 5))]), pay({"total": 99_999}, [("m", minimum(100_000, 5))])]', ['the border of minimum', 'ranh giới của minimum']], ['pay({"total": 30_000}, [("a", first_order(20_000)), ("b", minimum(1, 25_000)), ("c", percent(10))])', ['the price stops at 0', 'giá dừng ở 0']], ['[best({"total": 100_000}, [("p", percent(10)), ("f", first_order(20_000))]), best({"total": 300_000, "orders_before": 2}, [("f", first_order(20_000)), ("p", percent(10))])]', ['the best single coupon', 'phiếu lợi nhất']], ['best({"total": 100_000}, [("a", percent(10)), ("b", minimum(0, 10_000)), ("c", percent(5))])', ['equal prices: the first', 'bằng giá thì lấy phiếu trước']], ['pay({"total": 199}, [("p", percent(15))])', ['rounded down', 'làm tròn xuống']], ['(pay(o, [("p", percent(10))])[0], o)', ['the order is not changed', 'đơn hàng không bị sửa'], { truoc: 'o = {"total": 100}' }]],
  an: 6,
  goiY: [['`percent(10)` must return a function. Define it inside and return it without parentheses.', '`percent(10)` phải trả về một hàm. Định nghĩa hàm đó bên trong rồi trả ra, không kèm ngoặc.'], ['In `pay`, keep the price in a variable of its own and limit each cut with `min(cut, price)`.', 'Trong `pay`, giữ giá ở một biến riêng và chặn mỗi khoản giảm bằng `min(cut, price)`.'], ['`best` can use `pay` with a list of one coupon and `min(..., key=...)`.', '`best` dùng được `pay` với danh sách một phiếu và `min(..., key=...)`.']],
  loi: [['Calculating every coupon from `order["total"]`: the second 50% would then make everything free.', 'Phiếu nào cũng tính từ `order["total"]`: khi đó phiếu 50% thứ hai làm đơn thành miễn phí.'], ['Listing coupons with a cut of 0 in `used`.', 'Đưa cả phiếu giảm 0 đồng vào `used`.'], ['Changing `order["total"]`.', 'Sửa luôn `order["total"]`.']],
  gt: ['The factories remember their numbers in a closure, `pay` only knows the shape “name and function”. A coupon for rainy days is one more function; nothing else changes.', 'Các hàm tạo phiếu nhớ con số của mình bằng closure, còn `pay` chỉ biết hình dạng “tên và hàm”. Thêm phiếu cho ngày mưa là thêm một hàm, mọi thứ khác giữ nguyên.'],
  kn: ['closure', 'functions as values', 'min key'],
  sai: [['tính trên giá gốc', GIAI.replace('coupon(order, price), price)', 'coupon(order, order["total"]), price)')], ['quên chặn 0', GIAI.replace('min(coupon(order, price), price)', 'coupon(order, price)')], ['quên at_most', GIAI.replace('            cut = min(cut, at_most)', '            pass')], ['minimum dùng >', GIAI.replace('price >= total', 'price > total')], ['ghi cả phiếu 0', GIAI.replace('        if cut:\n            used.append((name, cut))\n            price -= cut', '        used.append((name, cut))\n        price -= cut')], ['best lấy phiếu cuối khi bằng', GIAI.replace('min(choices,', 'min(reversed(choices),')], ['sửa đơn', GIAI.replace('    return price, used', '    order["total"] = price\n    return price, used')], ['làm tròn round', GIAI.replace('price * rate // 100', 'round(price * rate / 100)')]],
  dung: [['lambda', `def percent(rate, at_most=None):\n    top = float("inf") if at_most is None else at_most\n    return lambda order, price: min(int(price * rate // 100), top)\n\n\ndef minimum(total, cut):\n    return lambda order, price: cut * (price >= total)\n\n\ndef first_order(cut):\n    return lambda order, price: 0 if order.get("orders_before") else cut\n\n\ndef pay(order, coupons):\n    left, used = order["total"], []\n    for name, coupon in coupons:\n        cut = coupon(order, left)\n        if cut > left:\n            cut = left\n        if cut > 0:\n            used += [(name, cut)]\n        left -= cut\n    return left, used\n\n\ndef best(order, choices):\n    prices = [pay(order, [c])[0] for c in choices]\n    return choices[prices.index(min(prices))][0]\n`]],
});
export default modun('py-2-5-lab', '2.5 Lab: coupons as functions', [D1]);
