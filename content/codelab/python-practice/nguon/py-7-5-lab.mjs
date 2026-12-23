/** 7.5 — tách và sửa script cũ, giữ nguyên hành vi còn lại. */
import { ham, modun } from './_py.mjs';

const CU = `import csv


def run(path):
    late = 0
    sum = 0
    names = []
    for row in csv.reader(open(path, encoding="utf-8")):
        if row[0] == "driver":
            continue
        pay = int(row[1]) * 8000
        if int(row[1]) > 30:
            pay = pay + (int(row[1]) - 30) * 2000
        if int(row[2]) > 3:
            pay = pay - 50000
            late = late + 1
        if row[0] not in names:
            names.append(row[0])
        sum = sum + pay
        print(row[0] + ": " + str(pay))
    print("drivers: " + str(len(names)) + ", late: " + str(late))
    print("total: " + str(sum))
`;
const MOI = `import csv


def pay(trips, late):
    """8,000 per trip, 2,000 more for each trip above 30,
    50,000 less if late more than 3 times, never below 0"""
    amount = trips * 8000 + max(0, trips - 30) * 2000
    if late > 3:
        amount -= 50000
    return max(0, amount)


def report(rows):
    amounts = [(name, pay(int(trips), int(late)), int(late) > 3)
               for name, trips, late in rows]
    lines = [f"{name}: {amount}" for name, amount, _ in amounts]
    drivers = len({name for name, _, _ in amounts})
    late = sum(is_late for _, _, is_late in amounts)
    total = sum(amount for _, amount, _ in amounts)
    return [*lines, f"drivers: {drivers}, late: {late}", f"total: {total}"]


def run(path):
    with open(path, encoding="utf-8", newline="") as f:
        header, *rows = csv.reader(f)
    for line in report(rows):
        print(line)
`;
const D1 = ham({
  ten: ['Lab: repair the pay script without breaking it', 'Lab: sửa script tính lương mà không làm hỏng nó'], kho: 'HARD', phut: 35, dang: 'lab', tepChinh: 'payroll.py',
  mo: ['This script has paid the drivers for years. One complaint has come in: a new driver with 4 trips and 5 delays was shown **−18000**. The agreement says that nobody pays the company: the lowest amount is 0. Everything else stays exactly as it is.', 'Script này đã tính lương cho tài xế nhiều năm. Có một lời than phiền: một tài xế mới, 4 chuyến và 5 lần trễ, nhận bảng lương ghi **−18000**. Thoả thuận nói không ai phải trả tiền ngược cho công ty: thấp nhất là 0. Mọi thứ còn lại giữ nguyên y như cũ.'],
  yeu: [['`pay(trips, late)` returns the pay of one row, without files and without print.', '`pay(trips, late)` trả về lương của một dòng, không đọc tệp, không print.'], ['`report(rows)` takes the rows without the header, as `csv.reader` delivers them (lists of texts), and **returns** all lines of the output as a list.', '`report(rows)` nhận các dòng không kèm tiêu đề, đúng như `csv.reader` đưa ra (list các chuỗi), và **trả về** mọi dòng kết quả dưới dạng list.'], ['`run(path)` prints exactly what the old script printed, except for negative pay, which is now 0, also in the total.', '`run(path)` in đúng như script cũ, trừ lương âm thì giờ là 0, trong tổng cũng vậy.'], ['A file with the header alone still works. The file is closed.', 'Tệp chỉ có dòng tiêu đề vẫn chạy. Tệp phải được đóng.']],
  dau: { 'payroll.py': CU }, giai: { 'payroll.py': MOI },
  viDu: [{ input: 'pay(31, 4)', output: '200000', explanation: { en: '31 × 8,000, 2,000 more for one trip above 30, 50,000 less for more than 3 delays.', vi: '31 × 8.000, thêm 2.000 cho một chuyến trên 30, bớt 50.000 vì trễ hơn 3 lần.' } }],
  tepDe: { 'week.csv': 'driver,trips,late\nHoa,35,0\nMinh,30,3\nTam,10,4\nHoa,31,4\n' },
  ca: [['run("week.csv")', null, { inRa: 'Hoa: 290000\nMinh: 240000\nTam: 30000\nHoa: 200000\ndrivers: 3, late: 2\ntotal: 760000\n', mong: 'None' }], ['report([["Hoa", "35", "0"], ["Minh", "30", "3"], ["Tam", "10", "4"], ["Hoa", "31", "4"]])', ['the same lines as before', 'các dòng y như cũ'], { mong: "['Hoa: 290000', 'Minh: 240000', 'Tam: 30000', 'Hoa: 200000', 'drivers: 3, late: 2', 'total: 760000']" }], ['[pay(4, 5), pay(30, 3), pay(31, 4), pay(0, 0)]', ['the complaint and the borders', 'lời than phiền và các ranh giới'], { mong: '[0, 240000, 200000, 0]' }], ['report([["New", "4", "5"], ["Hoa", "10", "0"]])', ['0 also in the total, and still counted as late', 'trong tổng cũng là 0, và vẫn tính là trễ'], { mong: "['New: 0', 'Hoa: 80000', 'drivers: 2, late: 1', 'total: 80000']" }], ['(report([]), run("empty.csv"))', ['only a header', 'chỉ có tiêu đề'], { tepThem: { 'empty.csv': 'driver,trips,late\n' }, mong: "(['drivers: 0, late: 0', 'total: 0'], None)" }], ['run("week.csv")', ['the file is closed', 'tệp được đóng'], { truoc: 'import warnings\nwarnings.simplefilter("error")\nopened = []\nreal = open\ndef open(*a, **k):\n    f = real(*a, **k)\n    opened.append(f)\n    return f\nrun("week.csv")\nassert opened and all(f.closed for f in opened), "a file is still open"', mong: 'None' }]],
  an: 3,
  goiY: [['First write down what the old script prints for `week.csv`; this is your net.', 'Trước hết hãy ghi lại script cũ in gì với `week.csv`; đó là tấm lưới của bạn.'], ['Then pull out `pay`, look whether the output is still the same, then `report`, look again. Only at the end repair the negative pay.', 'Rồi tách `pay`, xem kết quả còn y nguyên không, rồi tách `report`, xem lại. Cuối cùng mới sửa chuyện lương âm.'], ['`header, *rows = csv.reader(f)` separates the first row.', '`header, *rows = csv.reader(f)` tách dòng đầu ra.']],
  loi: [['“Improving” on the way: sorted drivers, one line per driver, separators in the numbers. Somebody reads this output with a program.', 'Tiện tay “cải tiến”: sắp tài xế, gộp mỗi người một dòng, thêm dấu ngăn vào con số. Có thể có chương trình đang đọc kết quả này.'], ['Cutting to 0 only when printing: the total still contains the −18000.', 'Chỉ cắt về 0 lúc in: tổng vẫn còn chứa −18000.']],
  gt: ['Hoa stands in the list twice and is counted as one driver: strange, but not part of the complaint, so it stays. Write it down as a question for the office. Repairing what nobody has ordered is the most frequent way of breaking old programs.', 'Hoa có mặt hai lần mà chỉ đếm là một tài xế: hơi lạ, nhưng không thuộc lời than phiền nên giữ nguyên. Hãy ghi lại thành câu hỏi cho văn phòng. Sửa thứ không ai nhờ là cách làm hỏng chương trình cũ thường gặp nhất.'],
  kn: ['refactoring', 'characterization test'],
  sai: [['chỉ cắt lúc in', { 'payroll.py': MOI.replace('return max(0, amount)', 'return amount').replace('{name}: {amount}"', '{name}: {max(0, amount)}"') }], ['đếm dòng thay vì người', { 'payroll.py': MOI.replace('len({name for name, _, _ in amounts})', 'len(amounts)') }], ['sắp theo tên', { 'payroll.py': MOI.replace('for name, trips, late in rows]', 'for name, trips, late in sorted(rows)]') }], ['trễ từ 3', { 'payroll.py': MOI.replaceAll('late > 3', 'late >= 3').replace('int(late) > 3', 'int(late) >= 3') }], ['không tính trễ khi về 0', { 'payroll.py': MOI.replace('int(late) > 3)', 'int(late) > 3 and pay(int(trips), int(late)) > 0)') }], ['không đóng tệp', { 'payroll.py': MOI.replace('    with open(path, encoding="utf-8", newline="") as f:\n        header, *rows = csv.reader(f)', '    f = open(path, encoding="utf-8", newline="")\n    header, *rows = csv.reader(f)') }], ['phụ trội từ chuyến 30', { 'payroll.py': MOI.replace('trips - 30', 'trips - 29') }], ['report in thay vì trả', { 'payroll.py': MOI.replace('    return [*lines,', '    print(*[*lines,').replace('f"total: {total}"]', 'f"total: {total}"], sep="\\n")').replace('    for line in report(rows):\n        print(line)', '    report(rows)') }]],
  dung: [['vòng lặp', { 'payroll.py': `import csv\nfrom pathlib import Path\n\n\ndef pay(trips, late):\n    normal, extra = min(trips, 30), max(trips - 30, 0)\n    result = normal * 8000 + extra * 10000\n    return max(result - 50000, 0) if late > 3 else result\n\n\ndef report(rows):\n    out, names, late, total = [], set(), 0, 0\n    for name, trips, delays in rows:\n        amount = pay(int(trips), int(delays))\n        out.append(name + ": " + str(amount))\n        names.add(name)\n        late += int(delays) > 3\n        total += amount\n    out.append(f"drivers: {len(names)}, late: {late}")\n    out.append("total: " + str(total))\n    return out\n\n\ndef run(path):\n    rows = list(csv.reader(Path(path).read_text(encoding="utf-8").splitlines()))\n    print("\\n".join(report(rows[1:])))\n    with open(path, encoding="utf-8"):\n        pass\n` }]],
});
export default modun('py-7-5-lab', '7.5 Lab: repair an old script', [D1]);
