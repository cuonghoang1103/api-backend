/** 1.5 — lab: dọn một ngày đơn hàng. */
import { ct, modun } from './_py.mjs';

import { DOC_TIEN } from '../../../courses/python/_mau.mjs';

const TIEN = DOC_TIEN.replace(/⟦(.*?)\|\|\|.*?⟧/s, '$1');
const GIAI = `CITIES = ("HN", "DN", "HCM")


${TIEN}


seen, totals, rejected = [], {}, []
number = 0
while True:
    line = input()
    if not line:
        break
    number += 1
    fields = [f.strip() for f in line.split(";")]
    if len(fields) != 3:
        rejected.append((number, "fields"))
        continue
    code, city, amount = fields[0].upper(), fields[1].upper(), amount_of(fields[2])
    if city not in CITIES:
        rejected.append((number, "city"))
    elif amount is None:
        rejected.append((number, "amount"))
    elif code in seen:
        rejected.append((number, "duplicate"))
    else:
        seen.append(code)
        if city not in totals:
            totals[city] = [0, 0]
        totals[city][0] += 1
        totals[city][1] += amount

for city in CITIES:
    if city in totals:
        count, total = totals[city]
        print(f"{city}: orders {count}, sum {total:,}")
for number, reason in rejected:
    print(f"line {number}: {reason}")
`;
const D1 = ct({
  ten: ['The day sheet: clean it and report every bad line', 'Bảng đơn trong ngày: dọn sạch và báo từng dòng hỏng'], kho: 'HARD', phut: 45, dang: 'lab',
  mo: ['Drivers type their orders on the phone. The office needs a total per city and a list of the lines that somebody has to correct. This is the grown-up version of the lab in the lesson: the grader looks at every rule separately.', 'Tài xế gõ đơn trên điện thoại. Văn phòng cần tổng theo thành phố và danh sách những dòng phải sửa. Đây là bản đầy đủ của bài lab trong khoá: máy chấm xét riêng từng luật.'],
  yeu: [['Read lines `code ; city ; amount` until an empty line.', 'Đọc các dòng `mã ; thành phố ; số tiền` tới khi gặp dòng trống.'], ['Spaces around the fields do not matter; code and city may be in lower case.', 'Dấu cách quanh các trường không quan trọng; mã và thành phố có thể viết thường.'], ['Check in this order and report only the first problem: not exactly 3 fields → `fields`; city not HN, DN or HCM → `city`; the amount is refused by `amount_of` (the strict function of Lesson 1.4, already in the starter) → `amount`; code already accepted before → `duplicate`.', 'Kiểm theo thứ tự này và chỉ báo lỗi đầu tiên: không đúng 3 trường → `fields`; thành phố không phải HN, DN, HCM → `city`; số tiền bị `amount_of` từ chối (hàm khắt khe của Bài 1.4, có sẵn trong mã khởi đầu) → `amount`; mã đã được nhận trước đó → `duplicate`.'], ['A rejected line does not count as “already accepted”.', 'Dòng bị loại không tính là “đã được nhận”.'], ['Output: per city in the order HN, DN, HCM `HN: orders 2, sum 180,000`, only cities with orders. Then `line 4: city` for each bad line in input order.', 'Output: mỗi thành phố theo thứ tự HN, DN, HCM một dòng `HN: orders 2, sum 180,000`, chỉ in thành phố có đơn. Sau đó mỗi dòng hỏng một dòng `line 4: city`, theo thứ tự đầu vào.']],
  dau: `CITIES = ("HN", "DN", "HCM")


${TIEN}


number = 0
while True:
    line = input()
    if not line:
        break
    number += 1
    fields = line.split(";")
    print(number, fields)
`,
  giai: GIAI,
  ca: [
    [{ nhap: 'SM-1 ; HN ; 135.000\nSM-2;hn;45000đ\nSM-3 ; DN ; 20.000 đ\n\n', mong: 'HN: orders 2, sum 180,000\nDN: orders 1, sum 20,000' }, ['Only good lines', 'Toàn dòng tốt']],
    [{ nhap: 'SM-1;HN;1000\nSM-2;HP;1000\nSM-3;HN;abc\nSM-1;HN;5000\nSM-4;HN\n\n', mong: 'HN: orders 1, sum 1,000\nline 2: city\nline 3: amount\nline 4: duplicate\nline 5: fields' }, ['Every kind of error once', 'Mỗi loại lỗi một lần']],
    [{ nhap: 'SM-1;HN;abc\nsm-1;HN;7000\n\n' }, ['A rejected code may come again', 'Mã bị loại được phép gửi lại']],
    [{ nhap: 'SM-1;HN;1000\nsm-1 ;DN;2000\n\n' }, ['The same code in lower case', 'Cùng mã nhưng viết thường']],
    [{ nhap: 'SM-1;HP;abc\nSM-1;HP;5;6\n\n' }, ['Several problems in one line', 'Một dòng có nhiều lỗi']],
    [{ nhap: 'SM-9;HCM;0\nSM-8;DN;5\nSM-7;HN;-5\n\n' }, ['Amount 0, a negative amount, order of the cities', 'Số tiền 0, số âm, thứ tự thành phố']],
    [{ nhap: '\n', mong: '' }, ['An empty day', 'Một ngày không có đơn']],
    [{ nhap: 'SM-1;HN;đ\nSM-2;HN;\n;;\n\n' }, ['Empty fields', 'Trường để trống']],
    [{ nhap: 'SM-1;HN;12.5 đ\nSM-2;HN;12.500đ\nSM-3;DN;1,250,000\nSM-4;DN;12,5\n\n' }, ['Separators in the wrong place', 'Dấu ngăn đặt sai chỗ']],
  ],
  an: 6,
  goiY: [['`amount_of` is there already. Print the three fields of each line first.', '`amount_of` đã có sẵn. Trước hết hãy in ba trường của từng dòng.'], ['Collect bad lines in a list and print them at the end.', 'Gom các dòng hỏng vào một list rồi in ở cuối.'], ['`if … elif … elif … else` gives you “only the first problem” for free.', '`if … elif … elif … else` cho sẵn ý “chỉ lỗi đầu tiên”.']],
  loi: [['Putting the code into `seen` before all checks are done.', 'Cho mã vào `seen` khi chưa kiểm xong.'], ['Testing `if not amount`: an amount of 0 is valid.', 'Viết `if not amount`: số tiền 0 vẫn hợp lệ.'], ['Counting line numbers only for the good lines.', 'Chỉ đếm số dòng cho những dòng tốt.']],
  gt: ['Three parts: one function that understands amounts, one loop that decides, one block that prints. If the office changes the report, only the last block changes.', 'Ba phần: một hàm hiểu số tiền, một vòng lặp quyết định, một khối in ra. Văn phòng đổi mẫu báo cáo thì chỉ khối cuối thay đổi.'],
  kn: ['while', 'set', 'dict', 'validation'],
  sai: [
    ['thêm seen quá sớm', GIAI.replace('    if city not in CITIES:', '    was = code in seen\n    seen.append(code)\n    if city not in CITIES:').replace('elif code in seen', 'elif was')],
    ['số 0 bị loại', GIAI.replace('amount is None', 'not amount')],
    ['không chuẩn hoá mã', GIAI.replace('fields[0].upper()', 'fields[0]')],
    ['kiểm tiền trước thành phố', GIAI.replace('    if city not in CITIES:\n        rejected.append((number, "city"))\n    elif amount is None:\n        rejected.append((number, "amount"))', '    if amount is None:\n        rejected.append((number, "amount"))\n    elif city not in CITIES:\n        rejected.append((number, "city"))')],
    ['bỏ dấu trừ', GIAI.replace('text.lower()', 'text.lower().replace("-", "")')], ['bỏ hết dấu chấm', GIAI.replace('fields[2])', 'fields[2].replace(".", ""))')],
    ['in theo thứ tự gặp', GIAI.replace('for city in CITIES:\n    if city in totals:', 'for city in totals:\n    if True:')],
  ],
  dung: [['gom bằng list các dòng tốt', `${TIEN}\n\n\ndef problem(f, codes):\n    if len(f) != 3:\n        return "fields"\n    if f[1].upper() not in ("HN", "DN", "HCM"):\n        return "city"\n    if amount_of(f[2]) is None:\n        return "amount"\n    return "duplicate" if f[0].upper() in codes else ""\n\n\ngood, bad, n = [], [], 0\nline = input()\nwhile line.strip():\n    n += 1\n    f = [x.strip() for x in line.split(";")]\n    p = problem(f, [g[0] for g in good])\n    if p:\n        bad.append(f"line {n}: {p}")\n    else:\n        good.append((f[0].upper(), f[1].upper(), amount_of(f[2])))\n    line = input()\nfor c in "HN DN HCM".split():\n    xs = [g[2] for g in good if g[1] == c]\n    if xs:\n        print(f"{c}: orders {len(xs)}, sum {sum(xs):,}")\nprint(*bad, sep="\\n")\n`]],
});
export default modun('py-1-5-lab', '1.5 Lab: clean one messy day of orders', [D1]);
