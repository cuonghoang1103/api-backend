/** 0.2 — chương trình đầu tiên: input, print, f-string. */
import { ct, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Predict the prompt: names, texts and numbers', 'Đoán dấu nhắc: tên, chuỗi và số'], kho: 'EASY', phut: 6,
  mo: ['The prompt shows the value of each expression. This is the fastest way to test an idea, so learn to read it.', 'Dấu nhắc hiện giá trị của từng biểu thức. Đây là cách nhanh nhất để thử một ý, nên hãy học cách đọc nó.'],
  chuanBi: 'city = "HN"\nkg = 2.5\ntyped = "7"\n',
  cau: [
    ['city * 2', ['A text times a number repeats the text.', 'Chuỗi nhân với số là lặp lại chuỗi.']],
    ['typed + typed', ['`typed` is a text, so `+` joins. `input()` always gives a text.', '`typed` là chuỗi nên `+` là nối. `input()` luôn trả về chuỗi.']],
    ['int(typed) + 1', ['After `int()` it is a number.', 'Qua `int()` rồi thì là số.']],
    ['typed + 1', ['Text and number do not mix; JavaScript would say "71".', 'Chuỗi và số không trộn được; JavaScript thì ra "71".']],
    ['f"{city}: {kg} kg"', ['An f-string puts the values into the braces.', 'f-string đặt giá trị vào chỗ ngoặc nhọn.']],
    ['Kg', ['Upper and lower case matter: `Kg` is another name than `kg`.', 'Phân biệt hoa thường: `Kg` là tên khác với `kg`.']],
  ],
  goiY: [['What type does the name have? Quotes in the assignment mean text.', 'Cái tên đó kiểu gì? Lúc gán có dấu nháy thì là chuỗi.'], ['The prompt shows texts with quotes and numbers without.', 'Dấu nhắc hiện chuỗi có dấu nháy, số thì không.']],
  loi: [['Forgetting the quotes around a text in the answer.', 'Quên dấu nháy quanh chuỗi trong câu trả lời.'], ['Expecting that Python converts `"7"` into a number by itself.', 'Tưởng Python tự đổi `"7"` thành số.']],
  kn: ['REPL', 'str', 'int'],
});

const D2 = ct({
  ten: ['Delivery label: read two lines, print one', 'Nhãn giao hàng: đọc hai dòng, in một dòng'], kho: 'EASY', phut: 10,
  mo: ['The driver types the name of the customer, then the weight. The printer needs one line.', 'Tài xế gõ tên khách, rồi gõ cân nặng. Máy in cần đúng một dòng.'],
  yeu: [['Read the name with the first `input()`, the weight in kg with the second. The weight may contain a point, such as `2.5`.', 'Đọc tên bằng `input()` thứ nhất, cân nặng (kg) bằng cái thứ hai. Cân nặng có thể có dấu chấm, như `2.5`.'], ['Print `LAN | 2.5 kg | fee 25,000`: the name in capital letters without spaces at the ends, the weight with one decimal, the fee with commas.', 'In `LAN | 2.5 kg | fee 25,000`: tên viết hoa, bỏ dấu cách ở hai đầu, cân nặng một chữ số thập phân, phí có dấu phẩy.'], ['Fee: 15,000 plus 4,000 per kg, rounded to a whole number (`:,.0f` does it while printing).', 'Phí: 15.000 cộng 4.000 mỗi kg, làm tròn thành số nguyên (`:,.0f` làm luôn việc đó khi in).'], ['Write no text into `input()`, otherwise it appears in the output.', 'Đừng viết chữ nhắc trong `input()`, vì nó sẽ lẫn vào output.']],
  dau: `name = input()
weight = input()
print(name, weight)
`,
  giai: `name = input().strip().upper()
# input() gives text; float() turns "2.5" into a number
weight = float(input())
fee = 15_000 + weight * 4_000
print(f"{name} | {weight:.1f} kg | fee {fee:,.0f}")
`,
  ca: [[{ nhap: 'Lan\n2.5\n', mong: 'LAN | 2.5 kg | fee 25,000' }, ['A normal parcel', 'Gói hàng bình thường']], [{ nhap: 'Minh\n10\n' }, ['A whole number of kg', 'Số kg là số nguyên']], [{ nhap: '  lê thị hoa  \n0.8\n' }, ['Spaces at the ends, Vietnamese letters', 'Có dấu cách ở hai đầu, chữ có dấu']], [{ nhap: 'An\n1.33333\n' }, ['A fee that must be rounded', 'Phí phải làm tròn']]],
  an: 2,
  goiY: [['Three steps: read, calculate, print. `float(input())` does two things in one line.', 'Ba bước: đọc, tính, in. `float(input())` làm hai việc trong một dòng.'], ['Inside an f-string `:.1f` gives one decimal, `:,` the commas.', 'Trong f-string, `:.1f` cho một chữ số thập phân, `:,` cho dấu phẩy.']],
  loi: [['Using `int()` for the weight: `int("2.5")` is a ValueError.', 'Dùng `int()` cho cân nặng: `int("2.5")` báo ValueError.'], ['Printing 25000.0 because the format is missing.', 'In ra 25000.0 vì quên định dạng.']],
  gt: ['`input()` always returns text, so the weight has to be converted before you calculate. The formatting happens only in the last line; until then the values stay numbers.', '`input()` luôn trả về chuỗi, nên phải đổi cân nặng thành số trước khi tính. Việc định dạng chỉ nằm ở dòng cuối; trước đó giá trị vẫn là số.'],
  kn: ['input', 'float', 'f-string'],
  sai: [['không strip', `name = input().upper()\nw = float(input())\nprint(f"{name} | {w:.1f} kg | fee {round(15000 + w * 4000):,}")\n`], ['cắt phần lẻ thay vì làm tròn', `name = input().strip().upper()\nw = float(input())\nprint(f"{name} | {w:.1f} kg | fee {int(15000 + w * 4000 - 0.5):,}")\n`], ['in thẳng cân nặng, không định dạng', `name = input().strip().upper()\nw = input().strip()\nprint(f"{name} | {w} kg | fee {round(15000 + float(w) * 4000):,}")\n`]],
  dung: [['tính từng bước, dùng format', `n = input()\nw = float(input())\nn = n.strip().upper()\nfee = 15000 + w * 4000\nprint("{} | {:.1f} kg | fee {:,.0f}".format(n, w, fee))\n`]],
});

const D3 = ct({
  ten: ['No questions, please: read the command line', 'Đừng hỏi nữa: đọc từ dòng lệnh'], kho: 'EASY', phut: 12,
  mo: ['The label program shall run at night without anybody sitting there. Give it the values on the command line, and let it complain in a way that other programs understand.', 'Chương trình in nhãn phải chạy ban đêm, không có ai ngồi đó. Hãy đưa giá trị ngay trên dòng lệnh, và khi có chuyện thì báo theo cách chương trình khác hiểu được.'],
  yeu: [['`python3 main.py Lan 3 45000` prints `Lan: 3 x 45,000 = 135,000`.', '`python3 main.py Lan 3 45000` in `Lan: 3 x 45,000 = 135,000`.'], ['With more or fewer than three values the program writes `usage: python3 main.py NAME ITEMS PRICE` to standard error, prints nothing else and ends with exit code 1.', 'Thừa hoặc thiếu so với ba giá trị thì chương trình ghi `usage: python3 main.py NAME ITEMS PRICE` ra đầu ra lỗi, không in gì khác và kết thúc với mã thoát 1.'], ['A name with spaces arrives as one value when it stands in quotes.', 'Tên có dấu cách, khi đặt trong dấu nháy, vẫn tới nơi như một giá trị.']],
  dau: `import sys

print(sys.argv)
`,
  giai: `import sys

if len(sys.argv) != 4:                 # position 0 is the script itself
    sys.exit("usage: python3 main.py NAME ITEMS PRICE")
name = sys.argv[1]
items = int(sys.argv[2])               # the command line delivers text only
price = int(sys.argv[3])
print(f"{name}: {items} x {price:,} = {items * price:,}")
`,
  ca: [[{ doiSo: ['Lan', '3', '45000'], mong: 'Lan: 3 x 45,000 = 135,000' }, ['Three values', 'Ba giá trị']], [{ doiSo: ['Lan', '3'], maThoat: 1, loiChua: '^usage: python3 main.py NAME ITEMS PRICE', mong: '' }, ['One value is missing', 'Thiếu một giá trị']], [{ doiSo: ['Chị Hoa', '1', '1250000'] }, ['A name with a space', 'Tên có dấu cách']], [{ doiSo: ['An', '1', '2', '3'], maThoat: 1, loiChua: 'usage' }, ['One value too many', 'Thừa một giá trị']], [{ doiSo: ['An', '0', '5000'], maThoat: 0 }, ['Zero items is allowed', 'Số món bằng 0 vẫn được']]],
  an: 2,
  goiY: [['Click Run first: the starter shows what `sys.argv` contains.', 'Bấm Chạy trước đã: mã khởi đầu cho thấy `sys.argv` chứa gì.'], ['`sys.exit("text")` writes to standard error and sets exit code 1.', '`sys.exit("chuỗi")` ghi ra đầu ra lỗi và đặt mã thoát 1.']],
  loi: [['Comparing with 3: `sys.argv` also holds the name of the script, so the right number is 4.', 'So với 3: `sys.argv` còn chứa cả tên script nên con số đúng là 4.'], ['Using `print` for the usage line: then the exit code is 0 and the scheduler believes that all went well.', 'Dùng `print` cho dòng cách dùng: khi đó mã thoát là 0 và bộ lập lịch tưởng mọi thứ ổn.']],
  gt: ['Two outputs, two readers: standard output is for the result, standard error for people who search for the problem. The exit code is for programs.', 'Hai đầu ra cho hai người đọc: đầu ra chuẩn dành cho kết quả, đầu ra lỗi dành cho người đi tìm nguyên nhân. Còn mã thoát là dành cho chương trình.'],
  kn: ['sys.argv', 'sys.exit', 'exit code'],
  sai: [['in ra rồi thoát mã 0', `import sys\n\nif len(sys.argv) != 4:\n    print("usage: python3 main.py NAME ITEMS PRICE")\nelse:\n    n, i, p = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])\n    print(f"{n}: {i} x {p:,} = {i * p:,}")\n`], ['chỉ kiểm thiếu', `import sys\n\nif len(sys.argv) < 4:\n    sys.exit("usage: python3 main.py NAME ITEMS PRICE")\nn, i, p = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])\nprint(f"{n}: {i} x {p:,} = {i * p:,}")\n`], ['số 0 bị coi là sai', `import sys\n\nif len(sys.argv) != 4 or not int(sys.argv[2]):\n    sys.exit("usage: python3 main.py NAME ITEMS PRICE")\nn, i, p = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])\nprint(f"{n}: {i} x {p:,} = {i * p:,}")\n`]],
  dung: [['ghi stderr bằng tay', `import sys\n\nargs = sys.argv[1:]\nif len(args) == 3:\n    name, items, price = args\n    print(name + ":", items, "x", f"{int(price):,}", "=", f"{int(items) * int(price):,}")\nelse:\n    print("usage: python3 main.py NAME ITEMS PRICE", file=sys.stderr)\n    sys.exit(1)\n`]],
});

export default modun('py-0-2-script-dau-tien', '0.2 Your first script: input, print and f-strings', [D1, D2, D3]);
