/** 3.5 — lab: sao kê ngân hàng và hoá đơn. */
import { ham, modun } from './_py.mjs';

const GIAI = `from collections import defaultdict


def code_in(text, codes):
    """the invoice code that stands in the free text, or None"""
    plain = text.upper().replace(" ", "").replace("-", "")
    hits = [code for code in codes if code.replace("-", "") in plain]
    return max(hits, key=len) if hits else None      # HD-12 also contains HD-1


def match(invoices, payments):
    paid, unknown = defaultdict(int), []
    for text, amount in payments:
        code = code_in(text, invoices)
        if code is None:
            unknown.append((text, amount))
        else:
            paid[code] += amount

    result = {"paid": [], "open": {}, "too much": {}, "unknown": unknown}
    for code, amount in sorted(invoices.items()):
        difference = paid[code] - amount
        if difference == 0:
            result["paid"].append(code)
        elif difference < 0:
            result["open"][code] = -difference
        else:
            result["too much"][code] = difference
    return result
`;
const D1 = ham({
  ten: ['Bank statement against invoices', 'Sao kê ngân hàng và hoá đơn'], kho: 'HARD', phut: 45, dang: 'lab',
  mo: ['Every morning somebody compares the bank statement with the open invoices. Customers write the invoice number into the message as they like: `HD-12`, `hd12`, `tt HD 12 cam on`. Some pay in two parts, some pay twice, some write nothing.', 'Sáng nào cũng có người ngồi dò sao kê ngân hàng với hoá đơn chưa trả. Khách ghi số hoá đơn vào nội dung chuyển khoản tuỳ hứng: `HD-12`, `hd12`, `tt HD 12 cam on`. Có người trả làm hai lần, có người trả thừa, có người không ghi gì.'],
  yeu: [['`match(invoices, payments)`: `invoices` is a dict code → amount, `payments` a list of `(text, amount)`.', '`match(invoices, payments)`: `invoices` là dict mã → số tiền, `payments` là list các `(nội dung, số tiền)`.'], ['A code is found regardless of upper and lower case, spaces and hyphens. If several codes fit, the longest one counts: `HD12` belongs to `HD-12` and not to `HD-1`.', 'Tìm mã không phân biệt hoa thường, dấu cách và gạch nối. Nhiều mã cùng khớp thì lấy mã dài nhất: `HD12` thuộc về `HD-12` chứ không phải `HD-1`.'], ['Several payments for one invoice are added.', 'Nhiều lần trả cho một hoá đơn thì cộng lại.'], ['The result is a dict: `"paid"` list of codes paid exactly, `"open"` code → amount still missing, `"too much"` code → surplus, `"unknown"` the payments without a known code in their old order. Codes are in sorted order.', 'Kết quả là một dict: `"paid"` list mã trả vừa đủ, `"open"` mã → số còn thiếu, `"too much"` mã → số trả thừa, `"unknown"` các khoản không tìm ra mã, giữ thứ tự cũ. Mã xếp theo thứ tự.'], ['Neither argument is changed.', 'Không sửa đối số nào.']],
  dau: `def match(invoices, payments):
    return {"paid": [], "open": {}, "too much": {}, "unknown": []}
`,
  giai: GIAI,
  ca: [['match({"HD-1": 100, "HD-2": 50}, [("HD-1", 100), ("tt hd 2 cam on", 20)])', null, { mong: "{'paid': ['HD-1'], 'open': {'HD-2': 30}, 'too much': {}, 'unknown': []}" }], ['match({"HD-1": 100}, [("hd1 lan 1", 60), ("HD 1 lan 2", 40)])', ['paid in two parts', 'trả làm hai lần'], { mong: "{'paid': ['HD-1'], 'open': {}, 'too much': {}, 'unknown': []}" }], ['match({"HD-1": 10, "HD-12": 20}, [("hd12", 20)])', ['HD-12 is not HD-1', 'HD-12 không phải HD-1'], { mong: "{'paid': ['HD-12'], 'open': {'HD-1': 10}, 'too much': {}, 'unknown': []}" }], ['match({"HD-3": 70}, [("chuyen tien", 70), ("HD-3", 90), ("HD-9", 5)])', ['no code, too much, a foreign code', 'không có mã, trả thừa, mã lạ']], ['[match({"HD-2": 5, "HD-1": 5}, [("HD-2", 5), ("HD-1", 5)])["paid"], match({"HD-2": 5}, [])]', ['sorted codes, and no payments', 'mã xếp thứ tự, và chưa ai trả']], ['match({"HD-5": 0}, [])', ['an invoice over 0', 'hoá đơn 0 đồng']], ['(match(i, p)["paid"], i, p)', ['the arguments stay as they were', 'đối số giữ nguyên'], { truoc: 'i = {"HD-1": 1}\np = [("x", 2), ("HD-1", 1)]' }], ['match({"HD-1": 10, "HD-12": 20}, [("HD-1 HD-12", 30)])', ['two codes in one message', 'hai mã trong một nội dung']]],
  an: 4,
  goiY: [['Bring the message into one plain form (capital letters, no spaces, no hyphens) and search the plain codes in it.', 'Đưa nội dung về một dạng trơn (viết hoa, không dấu cách, không gạch nối) rồi tìm mã dạng trơn trong đó.'], ['`max(hits, key=len)` picks the longest code.', '`max(hits, key=len)` lấy mã dài nhất.'], ['Add up all payments first, compare with the invoices afterwards.', 'Cộng hết các khoản trước, so với hoá đơn sau.']],
  loi: [['Deciding “paid” payment by payment: two halves then look like two wrong payments.', 'Xét “đã trả” theo từng khoản: hai nửa sẽ trông như hai khoản sai.'], ['Taking the first code that fits: `HD12` goes to `HD-1`.', 'Lấy mã khớp đầu tiên: `HD12` bị tính cho `HD-1`.'], ['Forgetting invoices without any payment.', 'Quên những hoá đơn chưa có khoản nào.']],
  gt: ['Normalise, group, compare: the same three steps as in the lab of the lesson, now with free text. A message with two codes is a case for a human; the rule “the longest one” is simple and stated openly, so that the office can object.', 'Chuẩn hoá, gom nhóm, so sánh: vẫn ba bước như lab trong bài, lần này với chữ gõ tự do. Nội dung có hai mã là ca nên để người xem; luật “lấy mã dài nhất” đơn giản và nói ra công khai, để văn phòng còn góp ý được.'],
  kn: ['normalise', 'defaultdict', 'reconcile'],
  sai: [['mã đầu tiên', GIAI.replace('max(hits, key=len)', 'hits[0]')], ['không gộp hai lần trả', GIAI.replace('paid[code] += amount', 'paid[code] = amount')], ['phân biệt hoa thường', GIAI.replace('text.upper()', 'text')], ['quên bỏ dấu cách', GIAI.replace('.replace(" ", "")', '')], ['bỏ hoá đơn chưa có khoản nào', GIAI.replace('        difference = paid[code] - amount', '        if code not in paid:\n            continue\n        difference = paid[code] - amount')], ['không sắp mã', GIAI.replace('sorted(invoices.items())', 'invoices.items()')], ['bỏ khoản không rõ', GIAI.replace('unknown.append((text, amount))', 'pass')]],
  dung: [['xét mã dài trước', `def plain(text):\n    return "".join(ch for ch in text.upper() if ch.isalnum())\n\n\ndef match(invoices, payments):\n    by_length = sorted(invoices, key=len, reverse=True)\n    total = {code: 0 for code in invoices}\n    unknown = []\n    for text, amount in payments:\n        for code in by_length:\n            if plain(code) in plain(text):\n                total[code] += amount\n                break\n        else:\n            unknown.append((text, amount))\n    codes = sorted(invoices)\n    return {\n        "paid": [c for c in codes if total[c] == invoices[c]],\n        "open": {c: invoices[c] - total[c] for c in codes if total[c] < invoices[c]},\n        "too much": {c: total[c] - invoices[c] for c in codes if total[c] > invoices[c]},\n        "unknown": unknown,\n    }\n`]],
});
export default modun('py-3-5-lab', '3.5 Lab: bank statement against invoices', [D1]);
