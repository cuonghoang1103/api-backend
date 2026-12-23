/** 6.5 — argparse, mã thoát, hai đầu ra. */
import { ct, modun } from './_py.mjs';

const PHI = `import argparse
import math
import sys


def positive(text):
    value = float(text)
    if not (math.isfinite(value) and value > 0):
        raise argparse.ArgumentTypeError(f"must be above 0, got {text}")
    return value


def main():
    parser = argparse.ArgumentParser(prog="fees")
    parser.add_argument("weight", type=positive)
    parser.add_argument("--zone", choices=["inner", "outer"], default="inner")
    parser.add_argument("-n", "--count", type=int, default=1)
    parser.add_argument("--express", action="store_true")
    args = parser.parse_args()
    price = 15000 if args.zone == "inner" else 25000
    price += round(max(0, args.weight - 2) * 5000)
    if args.express:
        price += 20000
    print(price * args.count)
    return 0


sys.exit(main())
`;
const D1 = ct({
  ten: ['The fee on the command line', 'Tính phí trên dòng lệnh'], kho: 'EASY', phut: 15,
  mo: ['The colleague at the counter wants to type one line and see one number.', 'Bạn ở quầy muốn gõ một dòng và thấy một con số.'],
  yeu: [['`python3 main.py WEIGHT [--zone inner|outer] [-n N | --count N] [--express]`. Defaults: `inner`, 1, not express.', '`python3 main.py CÂN_NẶNG [--zone inner|outer] [-n N | --count N] [--express]`. Mặc định: `inner`, 1, không hoả tốc.'], ['Price of one parcel: 15000 (`inner`) or 25000 (`outer`), plus 5000 for each kg above 2 (also for parts of a kg, rounded to a whole number), plus 20000 with `--express`. Print the price times the count, only the number.', 'Giá một kiện: 15000 (`inner`) hoặc 25000 (`outer`), cộng 5000 cho mỗi kg vượt quá 2 (kg lẻ cũng tính, làm tròn thành số nguyên), cộng 20000 nếu có `--express`. In giá nhân số kiện, chỉ in con số.'], ['A weight that is no number or not above 0, and an unknown zone, end with exit code 2, as argparse does it.', 'Cân nặng không phải số hoặc không lớn hơn 0, và vùng lạ, thì kết thúc với mã thoát 2, đúng cách argparse làm.']],
  dau: `import sys

weight = float(sys.argv[1])
print(15000 + (weight - 2) * 5000)
`,
  giai: PHI,
  ca: [[{ doiSo: ['3.5', '--zone', 'outer', '-n', '2', '--express'], mong: '105000\n' }, ['all options', 'đủ mọi tuỳ chọn']], [{ doiSo: ['1'], mong: '15000\n' }, ['below 2 kg nothing is added or taken away', 'dưới 2 kg thì không cộng cũng không trừ']], [{ doiSo: ['heavy'], maThoat: 2 }, ['not a number', 'không phải số']], [{ doiSo: ['3', '--zone', 'moon'], maThoat: 2 }, ['an unknown zone', 'vùng lạ']], [{ doiSo: ['--count', '3', '2.1'] }, ['option first, and a part of a kg', 'tuỳ chọn đứng trước, và kg lẻ']], [{ doiSo: ['0'], maThoat: 2 }, ['zero kg', 'không kg']], [{ doiSo: [], maThoat: 2 }, ['no weight', 'không ghi cân nặng']], [{ doiSo: ['nan'], maThoat: 2 }, ['nan: float accepts the word “not a number”', 'nan: float chấp nhận cả chữ “không phải số”']], [{ doiSo: ['inf'], maThoat: 2 }, ['inf: infinitely heavy', 'inf: nặng vô hạn']]],
  an: 5,
  goiY: [['`type=` accepts your own function; `argparse.ArgumentTypeError("…")` becomes a clean message with exit code 2.', '`type=` nhận hàm của bạn; `argparse.ArgumentTypeError("…")` thành lời báo gọn gàng kèm mã thoát 2.'], ['`action="store_true"` for `--express`.', 'Dùng `action="store_true"` cho `--express`.']],
  loi: [['`if value <= 0`: `float("nan")` is accepted, because every comparison with nan is false. Ask `math.isfinite(value)`, too.', '`if value <= 0`: `float("nan")` lọt qua, vì so sánh nào với nan cũng ra sai. Hãy hỏi thêm `math.isfinite(value)`.'], ['`type=bool`: `--express False` would be true.', '`type=bool`: gõ `--express False` lại thành đúng.'], ['A discount for light parcels, because `weight - 2` is negative.', 'Kiện nhẹ lại được giảm giá, vì `weight - 2` ra số âm.']],
  gt: ['argparse takes over the reading, the checking and the help text; your code only calculates. Wrong calls end with 2, before anything is calculated.', 'argparse lo việc đọc, kiểm và viết phần trợ giúp; mã của bạn chỉ còn tính toán. Gọi sai thì thoát với mã 2 trước khi tính bất cứ gì.'],
  kn: ['argparse', 'exit code'],
  sai: [['giảm giá kiện nhẹ', PHI.replace('max(0, args.weight - 2)', '(args.weight - 2)')], ['cho 0 kg', PHI.replace('value > 0', 'value >= 0')], ['quên số kiện ở phần hoả tốc', PHI.replace('    if args.express:\n        price += 20000\n    print(price * args.count)', '    price *= args.count\n    if args.express:\n        price += 20000\n    print(price)')], ['không choices', PHI.replace(', choices=["inner", "outer"]', '')], ['cắt kg lẻ', PHI.replace('round(max(0, args.weight - 2) * 5000)', 'int(max(0, args.weight - 2)) * 5000')], ['float ra ngoài', PHI.replace('type=positive', 'type=float')], ['nhận nan', PHI.replace('not (math.isfinite(value) and value > 0)', 'value <= 0 or value == math.inf')], ['nhận inf', PHI.replace('not (math.isfinite(value) and value > 0)', 'not value > 0')]],
  dung: [['parser.error', `import argparse\n\np = argparse.ArgumentParser()\np.add_argument("weight", type=float)\np.add_argument("--zone", default="inner")\np.add_argument("--count", "-n", type=int, default=1)\np.add_argument("--express", action=argparse.BooleanOptionalAction, default=False)\na = p.parse_args()\nbase = {"inner": 15000, "outer": 25000}\nif not 0 < a.weight < 100000:\n    p.error("weight must be above 0")\nif a.zone not in base:\n    p.error("unknown zone")\nextra = int(round((a.weight - 2) * 5000)) if a.weight > 2 else 0\nprint((base[a.zone] + extra + 20000 * a.express) * a.count)\n`]],
});

const CC = `import argparse
import sys


def read(name):
    if name == "-":
        return sys.stdin.read().splitlines()
    with open(name, encoding="utf-8") as f:
        return f.read().splitlines()


def check(lines, name):
    bad = 0
    for number, line in enumerate(lines, start=1):
        if line.strip() and not is_good(line):
            print(f"{name}:{number}: {line}", file=sys.stderr)
            bad += 1
    return 1 if bad else 0


def total(lines):
    print(sum(int(line.split(";")[1]) for line in lines if is_good(line)))
    return 0


def is_good(line):
    code, _, amount = line.partition(";")
    return code.startswith("SM-") and amount.strip().isdecimal()


def main():
    parser = argparse.ArgumentParser(prog="orders")
    parser.add_argument("command", choices=["check", "total"])
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        lines = read(args.file)
    except FileNotFoundError:
        print(f"orders: {args.file}: no such file", file=sys.stderr)
        return 3
    if args.command == "check":
        return check(lines, args.file)
    return total(lines)


sys.exit(main())
`;
const D2 = ct({
  ten: ['check and total: two outputs, four exit codes', 'check và total: hai đầu ra, bốn mã thoát'], kho: 'MEDIUM', phut: 25,
  mo: ['The night job calls your tool as `main.py check day.txt && main.py total day.txt > sum.txt`. Both signs, `&&` and `>`, rely on you.', 'Việc chạy đêm gọi công cụ của bạn bằng `main.py check day.txt && main.py total day.txt > sum.txt`. Cả hai ký hiệu `&&` và `>` đều trông vào bạn.'],
  yeu: [['A good line is `SM-…;digits`. Empty lines are always ignored.', 'Dòng tốt có dạng `SM-…;chữ_số`. Dòng trống thì luôn bỏ qua.'], ['`check FILE` prints nothing to standard output. Each broken line goes to standard error as `day.txt:2: the line`. Exit code 1 if there is one, otherwise 0.', '`check FILE` không in gì ra đầu ra chuẩn. Mỗi dòng hỏng ghi ra đầu ra lỗi dạng `day.txt:2: nội dung dòng`. Có dòng hỏng thì mã thoát 1, không thì 0.'], ['`total FILE` prints only the sum of the good lines, exit code 0.', '`total FILE` chỉ in tổng của các dòng tốt, mã thoát 0.'], ['A file name `-` means standard input. A missing file: exit code 3 and `orders: x.txt: no such file` on standard error. An unknown command: exit code 2.', 'Tên tệp `-` nghĩa là đầu vào chuẩn. Thiếu tệp: mã thoát 3 và `orders: x.txt: no such file` ở đầu ra lỗi. Lệnh lạ: mã thoát 2.']],
  dau: `import sys

command, name = sys.argv[1:]
for line in open(name):
    print(command, line.strip())
`,
  giai: CC,
  ca: [[{ doiSo: ['total', 'day.txt'], tepThem: { 'day.txt': 'SM-1;1000\nSM-2;abc\n\nSM-3;500\n' }, mong: '1500\n' }, ['the sum of the good lines', 'tổng các dòng tốt']], [{ doiSo: ['check', 'day.txt'], tepThem: { 'day.txt': 'SM-1;1000\nSM-2;abc\n' }, maThoat: 1, loiChua: 'day.txt:2: SM-2;abc', mong: '' }, ['a broken line', 'một dòng hỏng']], [{ doiSo: ['check', 'day.txt'], tepThem: { 'day.txt': 'SM-1;1000\n\nSM-2;5\n' }, maThoat: 0, mong: '' }, ['all good', 'tất cả đều tốt']], [{ doiSo: ['total', 'x.txt'], maThoat: 3, loiChua: 'orders: x.txt: no such file', mong: '' }, ['a missing file', 'thiếu tệp']], [{ doiSo: ['total', '-'], nhap: 'SM-1;7\nSM-2;8\n' }, ['standard input', 'đầu vào chuẩn']], [{ doiSo: ['delete', 'day.txt'], tepThem: { 'day.txt': '' }, maThoat: 2 }, ['an unknown command', 'lệnh lạ']], [{ doiSo: ['check', '-'], nhap: 'XX-1;7\nSM-2;-8\n', maThoat: 1, loiChua: '-:2: SM-2;-8' }, ['other codes and negative numbers are broken', 'mã khác và số âm là hỏng']], [{ doiSo: ['total', 'day.txt'], tepThem: { 'day.txt': '' }, mong: '0\n' }, ['an empty file', 'tệp rỗng']]],
  an: 4,
  goiY: [['`print(…, file=sys.stderr)` for everything that is meant for people.', '`print(…, file=sys.stderr)` cho mọi thứ dành cho người đọc.'], ['Let the functions return the exit code, and write `sys.exit(…)` in one place only.', 'Để các hàm trả về mã thoát, và chỉ viết `sys.exit(…)` ở một chỗ.']],
  loi: [['A friendly `Total: 1500`: the next program wants a number.', 'Thân thiện in `Total: 1500`: chương trình kế tiếp chỉ cần con số.'], ['Reporting broken lines and still ending with 0: `&&` goes on.', 'Báo dòng hỏng mà vẫn thoát mã 0: `&&` cho chạy tiếp.']],
  gt: ['Standard output is for the next program, standard error for the person, the exit code for the decision between the two. Whoever keeps to this can be built into every chain.', 'Đầu ra chuẩn dành cho chương trình kế tiếp, đầu ra lỗi dành cho con người, mã thoát dành cho quyết định giữa hai bên. Giữ đúng như vậy thì ghép được vào chuỗi nào cũng chạy.'],
  kn: ['stderr', 'exit code', 'stdin'],
  sai: [['lỗi ra stdout', CC.replace('{line}", file=sys.stderr)', '{line}")')], ['luôn 0', CC.replace('return 1 if bad else 0', 'return 0')], ['traceback khi thiếu tệp', CC.replace('except FileNotFoundError', 'except PermissionError')], ['không đọc stdin', CC.replace('    if name == "-":\n        return sys.stdin.read().splitlines()\n', '')], ['nhận số âm', CC.replace('amount.strip().isdecimal()', 'amount.strip().removeprefix("-").isdecimal()')], ['chữ thân thiện', CC.replace('print(sum(', 'print("Total:", sum(')], ['dòng trống là hỏng', CC.replace('line.strip() and not', 'not')], ['lệnh lạ thành total', CC.replace(', choices=["check", "total"]', '')], ['đếm từ 0', CC.replace('start=1', 'start=0')]],
  dung: [['lệnh con', `import argparse\nimport re\nimport sys\n\nGOOD = re.compile(r"SM-[^;]*;\\s*(\\d+)\\s*")\n\n\ndef cmd_check(name, lines):\n    broken = [(n, l) for n, l in enumerate(lines, 1) if l.strip() and not GOOD.fullmatch(l)]\n    for n, l in broken:\n        sys.stderr.write(f"{name}:{n}: {l}\\n")\n    return int(bool(broken))\n\n\ndef cmd_total(name, lines):\n    print(sum(int(m[1]) for l in lines if (m := GOOD.fullmatch(l))))\n\n\np = argparse.ArgumentParser(prog="orders")\nsub = p.add_subparsers(required=True)\nfor f in (cmd_check, cmd_total):\n    c = sub.add_parser(f.__name__[4:])\n    c.add_argument("file")\n    c.set_defaults(run=f)\na = p.parse_args()\ntry:\n    text = sys.stdin.read() if a.file == "-" else open(a.file, encoding="utf-8").read()\nexcept OSError:\n    print(f"orders: {a.file}: no such file", file=sys.stderr)\n    sys.exit(3)\nsys.exit(a.run(a.file, text.splitlines()))\n`]],
});
export default modun('py-6-5-cli', '6.5 Command-line tools', [D1, D2]);
