/** 9.6 — sửa chỗ chậm, giữ nguyên kết quả. Đếm việc bằng đối tượng biết đếm, không đo giây. */
import { ham, modun } from './_py.mjs';

const G = `def monthly(orders, load_customers):
    names = {customer["id"]: customer["name"] for customer in load_customers()}
    totals = {}
    for order in orders:
        name = names.get(order["customer"], "unknown")
        totals[name] = totals.get(name, 0) + order["amount"]
    return sorted(totals.items(), key=lambda row: (-row[1], row[0]))
`;
const GIA = `class Id(str):
    """a text that counts how often it is compared"""

    compared = 0

    def __eq__(self, other):
        Id.compared += 1
        return str.__eq__(self, other)

    __hash__ = str.__hash__


class Source:
    """the file of the customers; counts how often it is read"""

    def __init__(self, count):
        self.count, self.reads = count, 0

    def __call__(self):
        self.reads += 1
        return [{"id": Id(f"C{n}"), "name": f"Name {n % 40:02}"} for n in range(self.count)]


def orders(count, customers):
    return [{"customer": Id(f"C{n * 7 % customers}"), "amount": n % 5} for n in range(count)]
`;
const CHAM = `def monthly(orders, load_customers):
    totals = []
    for order in orders:
        name = "unknown"
        for customer in load_customers():
            if customer["id"] == order["customer"]:
                name = customer["name"]
        for row in totals:
            if row[0] == name:
                row[1] += order["amount"]
                break
        else:
            totals.append([name, order["amount"]])
    return sorted([tuple(row) for row in totals], key=lambda row: (-row[1], row[0]))
`;
const D1 = ham({
  ten: ['The monthly report that takes forty minutes', 'Báo cáo tháng chạy bốn mươi phút'], kho: 'MEDIUM', phut: 20,
  mo: ['cProfile has shown: `load_customers` is called once per order, and most of the rest is comparing. Repair both. The machine does not measure seconds, it counts how often the file is read and how often two ids are compared.', 'cProfile đã cho thấy: `load_customers` bị gọi mỗi đơn một lần, và phần lớn thời gian còn lại là so sánh. Hãy sửa cả hai. Máy không đo giây mà đếm số lần đọc tệp và số lần so hai mã.'],
  yeu: [['`monthly(orders, load_customers)` returns exactly the same as before: `(name, sum)`, largest sum first, equal sums by name. Orders of a customer who does not exist count for `unknown`; two customers with the same name share a row.', '`monthly(orders, load_customers)` trả về đúng y như cũ: `(tên, tổng)`, tổng lớn đứng trước, tổng bằng nhau thì theo tên. Đơn của khách không có trong danh sách tính cho `unknown`; hai khách trùng tên thì chung một dòng.'], ['`load_customers()` is called once.', '`load_customers()` chỉ được gọi một lần.'], ['The number of comparisons may only grow with the number of orders, not with orders times customers.', 'Số lần so chỉ được tăng theo số đơn, không theo số đơn nhân số khách.']],
  dau: CHAM, giai: G, tepDe: { 'fake.py': GIA },
  ca: [['monthly(orders(12, 5), Source(4))', null, { truoc: 'from fake import *' }], ['(len(monthly(orders(300, 90), s)), s.reads)', ['the file is read once', 'tệp chỉ được đọc một lần'], { truoc: 'from fake import *\ns = Source(90)', mong: '(40, 1)' }], ['Id.compared < 3000', ['few comparisons', 'ít lần so'], { truoc: 'from fake import *\nsource, data = Source(500), orders(1000, 500)\nmonthly(data, source)', mong: 'True' }], ['monthly([{"customer": "C1", "amount": 5}, {"customer": "X", "amount": 5}, {"customer": "Y", "amount": 0}], Source(2))', ['unknown customers and equal sums', 'khách không có và tổng bằng nhau'], { truoc: 'from fake import *', mong: "[('Name 01', 5), ('unknown', 5)]" }], ['monthly([], Source(2))', ['no orders', 'không có đơn'], { truoc: 'from fake import *', mong: '[]' }]],
  an: 2,
  goiY: [['Build a dict id → name once, before the loop.', 'Dựng một lần dict mã → tên, trước vòng lặp.'], ['A second dict name → sum replaces the search in the list of totals.', 'Một dict thứ hai tên → tổng thay cho việc tìm trong list các tổng.'], ['Run the old and the new version with the same data and compare.', 'Chạy bản cũ và bản mới với cùng dữ liệu rồi so.']],
  loi: [['Only moving the file reading out: the search in the list remains, and with 100 times the data it is slow again.', 'Chỉ đưa việc đọc tệp ra ngoài: việc tìm trong list vẫn còn, dữ liệu gấp trăm là chậm lại.'], ['Changing the order of equal sums on the way.', 'Tiện tay làm đổi thứ tự của các tổng bằng nhau.']],
  gt: ['From “orders × customers” to “orders + customers”: with 40,000 orders and 9,000 customers these are 49,000 steps instead of 360 million. No processes, no numpy, two dicts.', 'Từ “đơn × khách” xuống “đơn + khách”: với 40.000 đơn và 9.000 khách thì là 49.000 bước thay vì 360 triệu. Không cần nhiều tiến trình, không cần numpy, chỉ hai cái dict.'],
  kn: ['profiling', 'dict lookup', 'complexity'],
  sai: [['đọc một lần nhưng vẫn dò', CHAM.replace('    totals = []\n', '    totals = []\n    customers = load_customers()\n').replace('in load_customers()', 'in customers')], ['đọc nhiều lần', G.replace('    names = {customer["id"]: customer["name"] for customer in load_customers()}\n', '').replace('names.get(order["customer"], "unknown")', '{c["id"]: c["name"] for c in load_customers()}.get(order["customer"], "unknown")')], ['mất thứ tự tên', G.replace('(-row[1], row[0])', '-row[1]').replace('sorted(totals.items()', 'sorted(sorted(totals.items(), reverse=True)')], ['bỏ khách lạ', G.replace('        name = names.get(order["customer"], "unknown")\n', '        if order["customer"] not in names:\n            continue\n        name = names[order["customer"]]\n')], ['gom theo mã', G.replace('totals[name] = totals.get(name, 0)', 'name = (name, order["customer"])\n        totals[name] = totals.get(name, 0)').replace('sorted(totals.items()', 'sorted([(k[0], v) for k, v in totals.items()]')]],
  dung: [['Counter', `from collections import Counter\n\n\ndef monthly(orders, load_customers):\n    lookup = dict((c["id"], c["name"]) for c in load_customers())\n    sums = Counter()\n    for o in orders:\n        try:\n            sums[lookup[o["customer"]]] += o["amount"]\n        except KeyError:\n            sums["unknown"] += o["amount"]\n    by_name = sorted(sums.items())\n    return sorted(by_name, key=lambda r: r[1], reverse=True)\n`]],
});
export default modun('py-9-6-profiling', '9.6 Move the work out of the loop', [D1]);
