/** Chương 1 — Kiểu dữ liệu và điều khiển luồng: số, chuỗi, điều kiện, vòng lặp, lab, kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import { DOC_TIEN, LY_DO, TO_GHI } from './_mau.mjs';

const B1 = bai({
  so: '1.1', slug: 'py-1-1-kieu-du-lieu', ten: ['Numbers, strings and booleans', 'Số, chuỗi và boolean'],
  h2: ['Numbers that never overflow, and one that is never exact', 'Loại số không bao giờ tràn, và loại số không bao giờ chính xác'],
  moTa: 'int không giới hạn độ lớn, float nhị phân và 0.1 + 0.2, chia / và //, phép dư với số âm, làm tròn về số chẵn, Decimal cho tiền, bool là số nguyên, đổi kiểu từ chuỗi bẩn, None; so từng điểm với JavaScript.',
  lead: ['JavaScript has one kind of number for nearly everything. Python has two that you use every day, `int` and `float`, and a third one for money. Choosing the wrong one costs real money, so this lesson spends its time there.', 'JavaScript gần như chỉ có một loại số cho mọi việc. Python có hai loại dùng hằng ngày là `int` và `float`, cộng loại thứ ba dành cho tiền. Chọn nhầm là mất tiền thật, nên bài này dành thời gian cho chỗ đó.'],
  khoi: [
    h('1. int and float', '1. int và float'),
    repl('1-1-so', '7 / 2', '7 // 2, 7 % 2', '2 ** 100', '9007199254740993 + 0', '9007199254740993.0', '1_250_000', 'type(7), type(7.0), 7 == 7.0'),
    ul(['`/` always gives a float, `//` divides and rounds down, `%` is the remainder.', '`/` luôn cho float, `//` chia rồi làm tròn xuống, `%` là phần dư.'], ['An `int` grows as far as the memory allows. There is no overflow and no `BigInt`; order numbers with 18 digits are safe.', '`int` lớn tới khi nào hết bộ nhớ thì thôi. Không tràn, không cần `BigInt`; mã đơn 18 chữ số vẫn an toàn.'], ['A `float` is the same 64-bit number as in JavaScript: about 16 digits, the fifth example loses one.', '`float` là đúng loại số 64 bit của JavaScript: khoảng 16 chữ số, ví dụ thứ năm mất một đơn vị.'], ['Underscores make long numbers readable.', 'Dấu gạch dưới giúp số dài dễ đọc.']),
    js(['`7 / 2` → `3.5`', '`7 / 2` → `3.5`', ['The same.', 'Giống nhau.']], ['`Math.trunc(-7 / 2)` → `-3`', '`-7 // 2` → `-4`', ['`//` rounds down, not towards zero.', '`//` làm tròn xuống, không phải về phía 0.']], ['`-7 % 3` → `-1`', '`-7 % 3` → `2`', ['The sign follows the divisor. Handy for clocks and weekdays.', 'Dấu theo số chia. Rất tiện cho giờ và thứ trong tuần.']], ['`Number("12px")` → `NaN`', '`int("12px")` → ValueError', ['An error at the right place.', 'Báo lỗi đúng chỗ.']], ['`10n ** 30n`', '`10 ** 30`', ['No special notation.', 'Không cần ký hiệu riêng.']]),
    h('2. The number that is never exact', '2. Loại số không bao giờ chính xác'),
    p('Try to write one third with a finite number of decimals: 0.3333… always leaves a rest. The computer has the same problem with 0.1, because it counts in halves, quarters and eighths.', 'Thử viết một phần ba bằng số chữ số thập phân hữu hạn: 0,3333… kiểu gì cũng còn dư. Máy tính gặp đúng vấn đề đó với 0.1, vì nó đếm bằng một nửa, một phần tư, một phần tám.'),
    chay({ id: '1-1-float', tep: { 'cash.py': `
from decimal import Decimal

print(0.1 + 0.2, 0.1 + 0.2 == 0.3)

total = 0.0
for _ in range(1_000_000):            # ⟦a million payments of 0.10|||một triệu lượt thu 0,10⟧
    total += 0.10
print("float  :", total)

total = Decimal("0")
for _ in range(1_000_000):
    total += Decimal("0.10")
print("Decimal:", total)
# ⟦text in, or the error comes in as well|||đưa chuỗi vào, không thì sai số cũng vào theo⟧
print(Decimal("0.1"), Decimal(0.1))
` }, lenh: 'python3 cash.py' }),
    ul(['Money without cents, such as VND: use `int`. Money with cents: use `Decimal` made **from text**, or count the cents as `int`.', 'Tiền không có phần lẻ như VND: dùng `int`. Tiền có phần lẻ: dùng `Decimal` tạo **từ chuỗi**, hoặc đếm số xu bằng `int`.'], ['Measurements such as weight, distance and percentages: `float` is right. Compare them with `math.isclose(a, b)`, not with `==`.', 'Số đo như cân nặng, quãng đường, phần trăm: `float` là đúng. So sánh bằng `math.isclose(a, b)`, đừng dùng `==`.']),
    h('3. Rounding', '3. Làm tròn'),
    chay({ id: '1-1-tron', tep: { 'rounding.py': `
from decimal import Decimal, ROUND_HALF_UP

print([round(x) for x in (0.5, 1.5, 2.5, 3.5)])
print(round(2.675, 2), round(1234567, -3))
print(Decimal("2.675").quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
print(f"{2.5:.0f} {3.5:.0f}")
` }, lenh: 'python3 rounding.py' }),
    p('`round` sends a tie to the **even** neighbour: 0.5 → 0, 2.5 → 2. Over many values this is fairer than always rounding up, but it is not what an accountant expects. And 2.675 becomes 2.67 for another reason: the stored float is slightly smaller than 2.675. When a rule is written on paper (“half goes up”), write it down in the code with `Decimal.quantize`.', '`round` đưa số nằm chính giữa về phía số **chẵn**: 0.5 → 0, 2.5 → 2. Với nhiều giá trị thì cách này công bằng hơn luôn làm tròn lên, nhưng không phải điều kế toán mong đợi. Còn 2.675 thành 2.67 là vì lý do khác: số float lưu trong máy nhỏ hơn 2.675 một chút. Quy định đã ghi trên giấy (“một nửa thì lên”) thì hãy ghi rõ trong code bằng `Decimal.quantize`.'),
    h('4. bool, None, and conversion', '4. bool, None và đổi kiểu'),
    repl('1-1-bool', 'True + True + False', 'sum([True, False, True])', 'isinstance(True, int)', 'int(" 42 "), int("1_000"), float("1e3")', 'int(3.99), int("-7")', 'str(3.50), bool("False"), bool("")', 'x = None', 'print(x, x is None)'),
    ul(['`True` counts as 1, so `sum(...)` counts how many conditions hold. `isinstance(x, int)` asks whether x is of this type.', '`True` được tính là 1, nên `sum(...)` đếm được bao nhiêu điều kiện đúng. `isinstance(x, int)` hỏi x có thuộc kiểu này không.'], ['`int()` forgives spaces around the number and **cuts** decimals, it does not round.', '`int()` bỏ qua dấu cách quanh số và **cắt** phần lẻ chứ không làm tròn.'], ['`bool("False")` is `True`: every text that is not empty is true. Settings from files must be compared: `value.lower() == "true"`.', '`bool("False")` là `True`: chuỗi nào không rỗng cũng là true. Giá trị cấu hình đọc từ tệp thì phải so: `value.lower() == "true"`.']),
    chay({ id: '1-1-ban', tep: { 'money_text.py': `
def to_vnd(text):
    """'1.250.000 đ' -> 1250000"""
    digits = (
        text.replace(".", "")
        .replace(",", "")
        .replace("đ", "")
        .replace("VND", "")
        .strip()
    )
    return int(digits)


for raw in ("1.250.000 đ", " 45,000 VND ", "0"):
    print(repr(raw), "->", to_vnd(raw))
print(to_vnd("12.5 đ"))  # ⟦careful: 125 or 12.5?|||coi chừng: 125 hay 12,5?⟧
` }, lenh: 'python3 money_text.py' }),
    p('The last line is the danger of cleaning by feeling: 12.5 became 125 and nobody complained. The dot is a thousands separator in Vietnam and a decimal point in the USA. Ask where the data come from before you write such a function, and reject what does not fit the agreed form. Lesson 1.4 writes the strict version.', 'Dòng cuối cho thấy cái nguy của việc làm sạch theo cảm tính: 12.5 thành 125 mà không ai kêu. Ở Việt Nam dấu chấm ngăn hàng nghìn, ở Mỹ nó là dấu thập phân. Trước khi viết hàm kiểu này, hãy hỏi dữ liệu từ đâu ra, và từ chối thứ không khớp dạng đã thống nhất. Bài 1.4 sẽ viết bản khắt khe.'),
    bay(['floats as keys or in `==`', 'dùng float làm khoá hoặc trong `==`'], '`if price == 19.99` can be false for a price that was calculated. Compare with a tolerance, or use integers.', '`if price == 19.99` có thể sai với một giá được tính ra. Hãy so có dung sai, hoặc dùng số nguyên.'),
    kexau('Rounding is a classic place for theft: a program that always rounds the customer’s cents down and sends the difference to one account gains fractions a million times a day (“salami slicing”). It works because nobody checks small differences.\nDefence: one written rounding rule, used everywhere, and a daily check that the sum of the parts equals the total. A difference of 0.01 is a question, not noise.', 'Làm tròn là chỗ ăn cắp kinh điển: chương trình luôn làm tròn xuống phần lẻ của khách rồi dồn chênh lệch về một tài khoản, mỗi ngày gom những mẩu nhỏ cả triệu lần (“cắt lát salami”). Trò này sống được vì không ai kiểm chênh lệch nhỏ.\nCách phòng: một quy tắc làm tròn ghi rõ, dùng ở mọi nơi, và mỗi ngày kiểm tổng các phần có bằng tổng chung không. Lệch 0,01 là một câu hỏi, không phải nhiễu.'),
  ],
  lab: { phut: 20, viec: [
    ['Write `split_bill(total, people)` for VND: everybody pays a whole number of dong, the parts add up exactly to the total, and nobody pays more than 1 dong more than the others.', 'Viết `split_bill(total, people)` cho tiền VND: ai cũng trả số đồng nguyên, các phần cộng lại đúng bằng tổng, và không ai trả nhiều hơn người khác quá 1 đồng.'],
    ['Test it with 100000 and 3, with 7 and 7, and with 5 and 8. Hint: `[33] * 4` is a list with 33 four times, and `+` joins two lists.', 'Thử với 100000 và 3, với 7 và 7, với 5 và 8. Gợi ý: `[33] * 4` là list có bốn số 33, và `+` nối hai list.'],
    ['Why is `round(total / people)` for everybody wrong?', 'Vì sao cho ai cũng trả `round(total / people)` là sai?'],
  ], dat: ['`sum(parts) == total` is true in all three cases.', '`sum(parts) == total` đúng trong cả ba trường hợp.'],
  giai: [chay({ id: '1-1-lab', tep: { 'split_bill.py': `
def split_bill(total, people):
    share, rest = total // people, total % people
    return [share + 1] * rest + [share] * (people - rest)


#---
for total, people in ((100_000, 3), (7, 7), (5, 8)):
    parts = split_bill(total, people)
    print(parts, sum(parts) == total)
print("rounded:", round(100_000 / 3) * 3)
` }, lenh: 'python3 split_bill.py' })] },
  tu: [['int', 'Whole number without a size limit.', 'Số nguyên không giới hạn độ lớn.'], ['float', '64-bit binary number; about 16 digits.', 'Số nhị phân 64 bit; khoảng 16 chữ số.'], ['Decimal', 'Exact decimal number for money.', 'Số thập phân chính xác, dùng cho tiền.'], ['floor division', 'Division that rounds down: //.', 'Phép chia làm tròn xuống: //.', 'chia lấy phần nguyên'], ['round half to even', 'A tie goes to the even neighbour.', 'Nằm chính giữa thì về phía số chẵn.', 'làm tròn về số chẵn']],
  chot: [['`int` for counting and VND, `Decimal` from text for cents, `float` for measurements.', '`int` để đếm và cho VND, `Decimal` tạo từ chuỗi cho tiền có phần lẻ, `float` cho số đo.'], ['`//` and `%` follow the floor: `-7 // 2` is `-4`.', '`//` và `%` đi theo làm tròn xuống: `-7 // 2` là `-4`.'], ['`round` sends ties to the even number.', '`round` đưa số nằm giữa về số chẵn.'], ['`bool("False")` is true.', '`bool("False")` là true.']],
  nguon: [['Floating-Point Arithmetic: Issues and Limitations', ['Why 0.1 is not 0.1.', 'Vì sao 0.1 không phải 0.1.'], 'https://docs.python.org/3/tutorial/floatingpoint.html'], ['decimal', ['Exact decimals and rounding rules.', 'Số thập phân chính xác và các quy tắc làm tròn.'], 'https://docs.python.org/3/library/decimal.html']],
});

const B2 = bai({
  so: '1.2', slug: 'py-1-2-chuoi', ten: ['Working with strings', 'Làm việc với chuỗi'],
  h2: ['Text is what the office sends you, so handle it well', 'Văn phòng gửi cho bạn toàn chữ, nên phải xử lý chữ cho giỏi'],
  moTa: 'Chỉ số âm và lát cắt, chuỗi bất biến, strip, split, join, replace, removeprefix, f-string với độ rộng và căn lề, chuỗi thô, và hai cách viết của một chữ tiếng Việt (NFC, NFD) khiến hai tên giống hệt nhau lại không bằng nhau.',
  lead: ['Names, addresses, codes, amounts: real data arrives as text, with spaces in wrong places and letters that look the same and are not. This lesson gives you the tools that clean most of it.', 'Tên, địa chỉ, mã đơn, số tiền: dữ liệu thật tới tay bạn dưới dạng chữ, dấu cách nằm lung tung và có những chữ trông giống nhau mà không phải một. Bài này đưa bộ đồ nghề làm sạch được phần lớn chỗ đó.'],
  khoi: [
    h('1. Positions and slices', '1. Vị trí và lát cắt'),
    hinh(` S   M   -   2   0   2   6   -   0   4   2
 0   1   2   3   4   5   6   7   8   9  10
-11 -10 -9  -8  -7  -6  -5  -4  -3  -2  -1

code[0:2]  = "SM"        code[3:7] = "2026"
code[-3:]  = "042"       code[::-1] = backwards`, ` S   M   -   2   0   2   6   -   0   4   2
 0   1   2   3   4   5   6   7   8   9  10
-11 -10 -9  -8  -7  -6  -5  -4  -3  -2  -1

code[0:2]  = "SM"        code[3:7] = "2026"
code[-3:]  = "042"       code[::-1] = đọc ngược`),
    repl('1-2-lat', 'code = "SM-2026-042"', 'code[0], code[-1]', 'code[:2], code[3:7], code[-3:]', 'code[100:]', 'len(code), "2026" in code'),
    p('The end of a slice is not included, so `code[3:7]` has 7 − 3 = 4 characters. A slice beyond the end is empty and no error; a single position beyond the end is an `IndexError`.', 'Lát cắt không lấy vị trí cuối, nên `code[3:7]` có 7 − 3 = 4 ký tự. Cắt quá đuôi thì được chuỗi rỗng, không lỗi; còn lấy một vị trí quá đuôi thì gặp `IndexError`.'),
    h('2. A string never changes', '2. Chuỗi không bao giờ thay đổi'),
    p('All methods return a **new** string. A line with only `name.strip()` does nothing useful, because the result is thrown away.', 'Mọi phương thức đều trả về chuỗi **mới**. Dòng chỉ có `name.strip()` không làm được gì, vì kết quả bị vứt đi.'),
    vet('1-2-vet', `
name = "  nguyễn VĂN an "
name.strip()
name = name.strip()
name = name.title()
parts = name.split(" ")
short = parts[-1] + " " + parts[0][0] + "."
`),
    h('3. The tools of every day', '3. Đồ nghề hằng ngày'),
    chay({ id: '1-2-dung-cu', tep: { 'clean.py': `
line = "SM-042 ;  Lê Thị Hoa;0912 345 678 ; HN \\n"
code, name, phone, city = [part.strip() for part in line.split(";")]
print(code, name, phone.replace(" ", ""), city, sep=" | ")

# ⟦split() without argument eats all white space|||split() không đối số nuốt mọi khoảng trắng⟧
print(" ".join("  Lê   Thị\\tHoa ".split()))
print("SM-042".removeprefix("SM-"), "SM-042".lstrip("SM-0"))
print("a,b,,c".split(","), "k=v=w".split("=", 1), "k=v".partition("="))
print("hoa.jpg".endswith((".jpg", ".png")), "42".isdigit(), "đơn 42".find("42"))
print("STRASSE".lower() == "straße", "straße".casefold() == "STRASSE".casefold())
` }, lenh: 'python3 clean.py' }),
    p('Four names on the left take the four parts in their order. If the line had five parts, this would be an error, and that is what you want.', 'Bốn cái tên bên trái nhận bốn phần theo đúng thứ tự. Dòng có năm phần thì chỗ này báo lỗi, và đó chính là điều bạn muốn.'),
    bay(['`strip("SM-0")` removes letters, not a word', '`strip("SM-0")` xoá từng chữ, không xoá cả cụm'], '`lstrip("SM-0")` removes every leading character that is an S, an M, a hyphen or a 0, so `SM-042` became `42`. For a fixed beginning or ending there are `removeprefix` and `removesuffix`.', '`lstrip("SM-0")` xoá mọi ký tự đầu chuỗi là S, M, gạch nối hoặc 0, nên `SM-042` thành `42`. Muốn bỏ đúng một cụm ở đầu hay cuối thì dùng `removeprefix` và `removesuffix`.'),
    js(['`s.length`', '`len(s)`', ''], ['`s.trim()`', '`s.strip()`', ['Also `lstrip`, `rstrip`.', 'Có cả `lstrip`, `rstrip`.']], ['`arr.join(", ")`', '`", ".join(items)`', ['The separator comes first, and all items must be text.', 'Dấu nối đứng trước, và mọi phần tử phải là chuỗi.']], ['`s.replaceAll(a, b)`', '`s.replace(a, b)`', ['Replaces all of them.', 'Thay tất cả.']], ['`s.padStart(5, "0")`', '`s.zfill(5)`, `f"{n:05}"`', ''], ['`"giao".charCodeAt(0)`', '`ord("g")`, `chr(103)`', ''], ['`"👍".length` → `2`', '`len("👍")` → `1`', ['Python counts code points.', 'Python đếm điểm mã.']]),
    h('4. Formatting a table with f-strings', '4. Kẻ bảng bằng f-string'),
    chay({ id: '1-2-bang', tep: { 'table.py': `
rows = [("Lê Thị Hoa", 3, 135000), ("Trần An", 12, 1_450_000)]
print(f"{'Customer':<14}{'Items':>6}{'Total':>14}")
for name, items, total in rows:
    print(f"{name:<14}{items:>6}{total:>14,}")
print(f"{0.0734:.1%}  {42:05}  {3.14159:.2f}  {total=}")
` }, lenh: 'python3 table.py' }),
    p('After the colon: `<` left, `>` right, `^` centre, a number for the width, `,` for thousands, `.2f` for decimals, `%` for percent. `{total=}` prints name and value, which is the fastest debugging line in Python.', 'Sau dấu hai chấm: `<` căn trái, `>` căn phải, `^` căn giữa, một con số là độ rộng, `,` ngăn hàng nghìn, `.2f` là số chữ số lẻ, `%` là phần trăm. `{total=}` in cả tên lẫn giá trị, là dòng gỡ lỗi nhanh nhất của Python.'),
    h('5. Two texts that look the same', '5. Hai chuỗi trông giống hệt nhau'),
    p('The letter “ế” can be stored as one character or as “e” plus two accents. Both look identical on the screen. File names from a Mac and exports of some programs use the second form, and then the search for “Huế” finds nothing.', 'Chữ “ế” có thể lưu thành một ký tự, hoặc thành “e” cộng hai dấu. Trên màn hình hai kiểu giống hệt. Tên tệp từ máy Mac và tệp xuất của một số phần mềm dùng kiểu thứ hai, và thế là tìm “Huế” không ra gì.'),
    chay({ id: '1-2-nfc', tep: { 'same.py': `
import unicodedata

a = "Huế"
b = "Hue\\u0302\\u0301"
print(a, b, a == b, len(a), len(b))
b = unicodedata.normalize("NFC", b)
print(a == b, len(b))


def key(text):
    """⟦one form for comparing|||một dạng cố định để so sánh⟧"""
    return " ".join(unicodedata.normalize("NFC", text).split()).casefold()


print(key("  HUẾ ") == key("Hue\\u0302\\u0301"))
` }, lenh: 'python3 same.py' }),
    p('Rule: normalise to NFC **where data enters** your program, once, and compare only cleaned texts.', 'Quy tắc: chuẩn hoá về NFC **ngay chỗ dữ liệu đi vào** chương trình, một lần, và chỉ so những chuỗi đã làm sạch.'),
    kexau('Letters that look the same are a weapon, too. The Cyrillic “а” in an address such as `pаypal` is another character than the Latin “a”, and the eye cannot tell. Names of files and packages are faked in the same way.\nDefence: for codes, user names and links allow only the characters you expect, for example `text.isascii()`, and show suspicious ones with `ascii(text)`, which prints the hidden number.', 'Chữ giống nhau còn là một thứ vũ khí. Chữ “а” Kirin trong một địa chỉ như `pаypal` là ký tự khác với chữ “a” Latin, mà mắt không phân biệt được. Tên tệp và tên gói cũng bị giả kiểu này.\nCách phòng: với mã, tên đăng nhập và liên kết, chỉ cho phép đúng những ký tự mình chờ đợi, ví dụ `text.isascii()`, và soi chuỗi đáng ngờ bằng `ascii(text)`, hàm này in ra mã số bị giấu.'),
    repl('1-2-gia', '"pаypal" == "paypal"', 'ascii("pаypal"), "pаypal".isascii()'),
  ],
  lab: { phut: 25, viec: [
    ['Write `clean_phone(text)`: `"+84 912-345-678"`, `"0912.345.678"` and `" 912345678 "` all become `"0912345678"`; anything without exactly 10 digits at the end becomes `None`. Careful: 84 is the country code only when more than 9 digits are there; `849123456` is a number of the network 084 that lost its 0 in Excel. Hint: `ch.isdecimal()` asks about one character.', 'Viết `clean_phone(text)`: `"+84 912-345-678"`, `"0912.345.678"` và `" 912345678 "` đều thành `"0912345678"`; thứ gì cuối cùng không ra đúng 10 chữ số thì thành `None`. Cẩn thận: 84 chỉ là mã nước khi có hơn 9 chữ số; `849123456` là số của đầu số 084 bị Excel làm mất số 0. Gợi ý: `ch.isdecimal()` hỏi về từng ký tự.'],
    ['Write `slug(name)`: `"Lê Thị Hoa"` → `"le-thi-hoa"`. Hint: normalise to `NFD`; then `.encode("ascii", "ignore").decode()` throws away everything that is not ASCII; and `đ` must become `d` before that, because it is a letter of its own.', 'Viết `slug(name)`: `"Lê Thị Hoa"` → `"le-thi-hoa"`. Gợi ý: chuẩn hoá về `NFD`; rồi `.encode("ascii", "ignore").decode()` bỏ mọi thứ không phải ASCII; còn chữ `đ` phải đổi thành `d` từ trước, vì nó là một chữ cái riêng.'],
  ], dat: ['you get the output below, also for `"Đỗ  Đức"`.', 'ra đúng kết quả bên dưới, kể cả với `"Đỗ  Đức"`.'],
  giai: [chay({ id: '1-2-lab', tep: { 'contact.py': `
import unicodedata


def clean_phone(text):
    digits = "".join(ch for ch in text if ch.isdecimal())
    if digits.startswith("84") and len(digits) > 9:
        digits = digits[2:]
    digits = "0" + digits.removeprefix("0")
    return digits if len(digits) == 10 else None


def slug(name):
    flat = name.lower().replace("đ", "d")
    flat = unicodedata.normalize("NFD", flat).encode("ascii", "ignore").decode()
    return "-".join(flat.split())


#---
numbers = ["+84 912-345-678", "0912.345.678", " 912345678 ", "849123456", "123", ""]
print([clean_phone(t) for t in numbers])
print(slug("Lê Thị Hoa"), slug("Đỗ  Đức"))
` }, lenh: 'python3 contact.py' })] },
  tu: [['slice', 'Part of a sequence: s[start:end], the end not included.', 'Một phần của dãy: s[đầu:cuối], không lấy cuối.', 'lát cắt'], ['immutable', 'Cannot be changed after creation.', 'Tạo xong thì không sửa được.', 'bất biến'], ['white space', 'Spaces, tabs and line ends.', 'Dấu cách, tab và xuống dòng.', 'khoảng trắng'], ['NFC / NFD', 'Letters with accents as one character, or as letter plus accents.', 'Chữ có dấu lưu thành một ký tự, hoặc chữ cộng dấu.'], ['casefold', 'Strong lower case for comparing.', 'Đổi chữ thường triệt để, dùng khi so sánh.']],
  chot: [['String methods return new strings; assign the result.', 'Phương thức chuỗi trả về chuỗi mới; phải gán lại.'], ['`split()` without argument plus `" ".join` cleans white space.', '`split()` không đối số cộng `" ".join` làm sạch khoảng trắng.'], ['`removeprefix`, not `strip`, for a fixed beginning.', 'Bỏ một cụm ở đầu thì dùng `removeprefix`, không dùng `strip`.'], ['Normalise Vietnamese text to NFC at the entrance.', 'Chuẩn hoá chữ Việt về NFC ngay ở cửa vào.']],
  nguon: [['String Methods', ['All methods of str.', 'Mọi phương thức của str.'], 'https://docs.python.org/3/library/stdtypes.html#string-methods'], ['unicodedata.normalize', ['NFC, NFD and friends.', 'NFC, NFD và các dạng khác.'], 'https://docs.python.org/3/library/unicodedata.html#unicodedata.normalize']],
});

const B3 = bai({
  so: '1.3', slug: 'py-1-3-dieu-kien', ten: ['Conditionals and truthiness', 'Điều kiện và "truthiness"'],
  h2: ['“If there is something”: what counts as something?', '“Nếu có gì đó”: thế nào thì tính là có?'],
  moTa: 'if, elif, else; so sánh nối chuỗi 0 <= x < 24; giá trị falsy và lỗi coi số 0 là thiếu; and và or trả về giá trị nào; is khác ==; biểu thức điều kiện; match so khớp cấu trúc; viết điều kiện dễ đọc bằng return sớm.',
  lead: ['The syntax of `if` takes five minutes. The rest of the lesson is about the bugs that hide in conditions: a price of 0 that counts as “no price”, and a default value that replaces a value the customer really chose.', 'Cú pháp của `if` học năm phút là xong. Phần còn lại của bài nói về những lỗi nấp trong điều kiện: giá bằng 0 bị coi là “chưa có giá”, và giá trị mặc định đè lên thứ khách thật sự đã chọn.'],
  khoi: [
    h('1. Syntax', '1. Cú pháp'),
    chay({ id: '1-3-if', tep: { 'fee.py': `
def fee(kg, km):
    if kg <= 0:
        return "wrong weight"
    if 0 < km < 5:                       # ⟦comparisons can be chained|||so sánh nối liền nhau được⟧
        price = 15_000
    elif km < 20:
        price = 25_000
    else:
        price = 25_000 + (km - 20) * 1_000
    return price + (5_000 if kg > 10 else 0)


for kg, km in ((2, 3), (2, 5), (12, 30), (0, 3)):
    print(kg, km, fee(kg, km))
` }, lenh: 'python3 fee.py' }),
    p('There is no `else if`, only `elif`, and no parentheses around the condition. `0 < km < 5` means what it means in mathematics; in JavaScript the same line compares `true` with 5. The first `if` returns early, so the rest of the function may assume a valid weight.', 'Không có `else if`, chỉ có `elif`, và không cần ngoặc quanh điều kiện. `0 < km < 5` đúng nghĩa như trong toán; ở JavaScript cùng dòng này lại đi so `true` với 5. `if` đầu tiên return sớm, nhờ vậy phần sau được yên tâm là cân nặng hợp lệ.'),
    h('2. What counts as false', '2. Những gì bị coi là false'),
    chay({ id: '1-3-falsy', tep: { 'falsy.py': `
for value in (None, False, 0, 0.0, "", [], {}, set(), "0", " ", [0], "False"):
    print(f"{value!r:8} {bool(value)}")
` }, lenh: 'python3 falsy.py' }),
    p('**Empty or zero is false, everything else is true.** Different from JavaScript: the empty list and the empty dict. Different from many people’s feeling: the texts `"0"`, `" "` and `"False"` are true.', '**Rỗng hoặc bằng 0 là false, còn lại là true.** Khác JavaScript ở list rỗng và dict rỗng. Khác cảm giác của nhiều người ở các chuỗi `"0"`, `" "` và `"False"`: chúng là true.'),
    chay({ id: '1-3-khong', tep: { 'zero.py': `
def show_wrong(discount):
    if not discount:
        return "no discount entered"
    return f"{discount}%"


def show(discount):
    if discount is None:
        return "no discount entered"
    return f"{discount}%"


print(show_wrong(0), "|", show(0), "|", show(None))
` }, lenh: 'python3 zero.py' }),
    bay(['0 is a value, not a missing one', '0 là một giá trị, không phải là thiếu'], 'A temperature of 0, a discount of 0 and an answer “0 children” are answers. Ask `is None` when you mean “nothing was given”, and `if items:` when you mean “the list is empty”.', 'Nhiệt độ 0, giảm giá 0, câu trả lời “0 con” đều là câu trả lời. Muốn hỏi “không được đưa gì” thì viết `is None`; muốn hỏi “danh sách rỗng” thì viết `if items:`.'),
    h('3. and, or, is', '3. and, or, is'),
    repl('1-3-andor', '"" or "guest"', '0 or 10', '"Lan" and "admin"', '[] and [][0]', 'a = [1]; b = [1]', 'a == b, a is b, a is not None'),
    ul(['`or` returns the first true value, `and` the first false one; the rest is not looked at (`[][0]` would be an error).', '`or` trả về giá trị true đầu tiên, `and` trả về giá trị false đầu tiên; phần sau không được xét tới (`[][0]` lẽ ra là lỗi).'], ['`limit = user_limit or 10` replaces a chosen 0 by 10. JavaScript has `??` for this, Python writes `10 if user_limit is None else user_limit`.', '`limit = user_limit or 10` đè số 0 khách đã chọn thành 10. JavaScript có `??` cho việc này, còn Python viết `10 if user_limit is None else user_limit`.'], ['`is` compares identity. For numbers and texts it sometimes seems to work, because Python reuses small objects; do not rely on it.', '`is` so danh tính. Với số và chuỗi, đôi khi trông như đúng vì Python dùng lại các đối tượng nhỏ; đừng dựa vào đó.']),
    h('4. match: when the shape decides', '4. match: khi hình dạng quyết định'),
    p('`switch` does not exist. For a few values, `if`/`elif` or a dict is enough. `match` shows its strength when data have different **shapes**, such as messages from a queue.', 'Không có `switch`. Chỉ vài giá trị thì `if`/`elif` hoặc một dict là đủ. `match` mạnh khi dữ liệu có nhiều **hình dạng** khác nhau, ví dụ tin nhắn lấy từ hàng đợi.'),
    chay({ id: '1-3-match', tep: { 'events.py': `
def describe(event):
    match event:
        case {"type": "delivered", "order": order}:
            return f"order {order} arrived"
        case {"type": "failed", "order": order, "reason": "absent" | "no answer"}:
            return f"order {order}: try again tomorrow"
        case {"type": "failed", "order": order}:
            return f"order {order}: call the customer"
        case ["ping", *_]:
            return "still alive"
        case _:
            return f"unknown: {event!r}"


for event in (
    {"type": "delivered", "order": 7, "by": "An"},
    {"type": "failed", "order": 8, "reason": "absent"},
    {"type": "failed", "order": 9, "reason": "damaged"},
    ["ping", 1],
    42,
):
    print(describe(event))
` }, lenh: 'python3 events.py' }),
    p('A case for a dict fits when these keys are there; more keys do not disturb. `order` without quotes **catches** the value. `*_` stands for “any number of further elements”, and `|` for “or”. There is no fall-through and no `break`. The last case `_` catches everything else, and it should always say so loudly.', 'Một case cho dict khớp khi có đủ các khoá đó; thừa khoá cũng không sao. `order` không có nháy sẽ **hứng** giá trị. `*_` là “bao nhiêu phần tử nữa cũng được”, còn `|` là “hoặc”. Không có chuyện chạy tuột sang case sau và không cần `break`. Case cuối `_` hứng mọi thứ còn lại, và nên luôn nói to điều đó.'),
    bay(['`case RED:` does not compare', '`case RED:` không so sánh'], 'A bare name in a case is a new variable that fits everything. To compare with a constant, write a dotted name (`case Color.RED:`) or a literal (`case "red":`).', 'Một cái tên trần trong case là biến mới, khớp với mọi thứ. Muốn so với hằng số thì viết tên có dấu chấm (`case Color.RED:`) hoặc viết thẳng giá trị (`case "red":`).'),
    kexau('Conditions guard doors, and a door that opens by mistake is a break-in. A real pattern: `if user == "admin" or "manager":` is always true, because the text `"manager"` alone is true. Every visitor became a manager.\nDefence: write `if role in ("admin", "manager"):`, refuse by default (the last `else` says no), and test the forbidden case, not only the allowed one.', 'Điều kiện là người gác cửa, mà cửa mở nhầm là bị đột nhập. Một kiểu lỗi có thật: `if user == "admin" or "manager":` luôn đúng, vì riêng chuỗi `"manager"` đã là true. Ai vào cũng thành quản lý.\nCách phòng: viết `if role in ("admin", "manager"):`, mặc định là từ chối (`else` cuối cùng nói không), và thử cả trường hợp bị cấm chứ không chỉ trường hợp được phép.'),
    chay({ id: '1-3-cua', tep: { 'door.py': `
role = "visitor"
print(bool(role == "admin" or "manager"), role in ("admin", "manager"))
` }, lenh: 'python3 door.py' }),
  ],
  lab: { phut: 20, viec: [
    ['Write `status(minutes, limit=None)`: without a limit the answer is `"no limit"`, a limit of 0 counts as a real limit, up to the limit `"on time"`, up to 15 minutes more `"late"`, otherwise `"very late"`. Negative minutes: `"wrong input"`.', 'Viết `status(minutes, limit=None)`: không có hạn thì trả `"no limit"`, hạn bằng 0 vẫn là hạn thật, chưa quá hạn thì `"on time"`, quá tối đa 15 phút thì `"late"`, còn lại `"very late"`. Số phút âm: `"wrong input"`.'],
    ['Test the borders: exactly the limit, limit + 15, limit + 16, and limit 0.', 'Thử các mép: đúng bằng hạn, hạn + 15, hạn + 16, và hạn 0.'],
  ], dat: ['you get the seven lines below.', 'ra đúng bảy dòng bên dưới.'],
  giai: [chay({ id: '1-3-lab', tep: { 'status.py': `
def status(minutes, limit=None):
    if minutes < 0:
        return "wrong input"
    if limit is None:
        return "no limit"
    if minutes <= limit:
        return "on time"
    return "late" if minutes <= limit + 15 else "very late"


#---
tests = [(60, 60), (75, 60), (76, 60), (0, 0), (5, 0), (30, None), (-1, 60)]
for minutes, limit in tests:
    print(minutes, limit, status(minutes, limit))
` }, lenh: 'python3 status.py' })] },
  tu: [['truthy / falsy', 'Counts as true or false in a condition.', 'Được coi là đúng hay sai trong điều kiện.'], ['short circuit', '`and` and `or` stop as soon as the result is known.', '`and` và `or` dừng ngay khi đã biết kết quả.', 'ngắt sớm'], ['identity', 'Being the very same object: `is`.', 'Là chính đối tượng đó: `is`.', 'danh tính'], ['structural pattern matching', '`match`: choose by the shape of the data.', '`match`: chọn theo hình dạng dữ liệu.', 'so khớp cấu trúc']],
  chot: [['Empty and zero are false; `"0"` and `"False"` are true.', 'Rỗng và 0 là false; `"0"` và `"False"` là true.'], ['`is None` for “not given”, `if items:` for “empty”.', '`is None` cho “không được đưa”, `if items:` cho “rỗng”.'], ['`x or default` also replaces 0 and "".', '`x or mặc_định` thay luôn cả 0 và "".'], ['`x == "a" or "b"` is always true; write `x in ("a", "b")`.', '`x == "a" or "b"` luôn đúng; hãy viết `x in ("a", "b")`.']],
  nguon: [['Truth Value Testing', ['The complete list.', 'Danh sách đầy đủ.'], 'https://docs.python.org/3/library/stdtypes.html#truth-value-testing'], ['PEP 636: tutorial of match', ['Structural pattern matching step by step.', 'So khớp cấu trúc, từng bước.'], 'https://peps.python.org/pep-0636/']],
});

const B4 = bai({
  so: '1.4', slug: 'py-1-4-vong-lap', ten: ['Loops: for, while, and comprehensions preview', 'Vòng lặp: for, while, và mở đầu comprehension'],
  h2: ['Loop over the things, not over their numbers', 'Lặp qua chính các phần tử, đừng lặp qua số thứ tự'],
  moTa: 'for trên mọi dãy, range, enumerate, zip với strict, dict.items, while và đọc tới khi hết, break, continue, else của vòng lặp, sửa list trong lúc lặp, vòng lặp vô tận, và comprehension đầu tiên.',
  lead: ['`for (let i = 0; i < n; i++)` is the sentence you will miss for one day and never again. Python loops over the things themselves, and it has a small helper for every situation in which you think you need the index.', '`for (let i = 0; i < n; i++)` là câu bạn sẽ nhớ đúng một ngày rồi quên hẳn. Python lặp qua chính các phần tử, và có sẵn một công cụ nhỏ cho từng tình huống mà bạn tưởng là cần chỉ số.'],
  khoi: [
    h('1. for', '1. for'),
    chay({ id: '1-4-for', tep: { 'route.py': `
stops = ["Cầu Giấy", "Đống Đa", "Hà Đông"]
minutes = [12, 25, 18]

for stop in stops:
    print("-", stop)
for number, stop in enumerate(stops, start=1):
    print(number, stop)
for stop, m in zip(stops, minutes, strict=True):
    print(f"{stop}: {m} min")
for i in range(0, 10, 3):
    print(i, end=" ")
print()
for key, value in {"HN": 12, "DN": 3}.items():
    print(key, value, end="; ")
print()
` }, lenh: 'python3 route.py' }),
    bang([['You want', 'Bạn cần'], ['Write', 'Viết'], ['Not', 'Đừng viết']],
      [['the elements', 'các phần tử'], '`for x in items`', '`for i in range(len(items))`'],
      [['element and number', 'phần tử kèm số thứ tự'], '`for n, x in enumerate(items, 1)`', ['a counter by hand', 'tự đếm bằng biến']],
      [['two lists side by side', 'hai list song song'], '`for a, b in zip(xs, ys, strict=True)`', '`ys[i]`'],
      [['backwards, sorted', 'ngược, có thứ tự'], '`reversed(xs)`, `sorted(xs)`', ['index arithmetic', 'tính toán chỉ số']],
      [['repeat n times', 'lặp n lần'], '`for _ in range(n)`', '']),
    p('`strict=True` raises an error when the two lists have different lengths. Without it `zip` stops silently at the shorter one, and the last customers vanish from the report.', '`strict=True` báo lỗi khi hai list dài khác nhau. Không có nó, `zip` lặng lẽ dừng ở list ngắn hơn, và mấy khách cuối biến mất khỏi báo cáo.'),
    p('`range(5)` gives 0, 1, 2, 3, 4: five numbers, 5 is not among them. `range(1, 6)` gives 1 to 5, and a third number is the step. The rule is that of slices: the end is not included.', '`range(5)` cho 0, 1, 2, 3, 4: năm số, không có số 5. `range(1, 6)` cho 1 tới 5, số thứ ba là bước nhảy. Luật giống lát cắt: không lấy cuối.'),
    h('2. Watch a loop work', '2. Xem vòng lặp chạy'),
    vet('1-4-vet', `
best = None
for minutes in [25, 12, 18]:
    if best is None or minutes < best:
        best = minutes
`),
    p('`best` starts as `None`, not as 0 and not as 999: with 0 no value would ever be smaller, and 999 is a guess about the data. In real code you write `min(list)`; the loop shows what happens inside.', '`best` bắt đầu bằng `None`, không phải 0 cũng không phải 999: với 0 thì không giá trị nào nhỏ hơn được, còn 999 là đoán mò về dữ liệu. Code thật thì viết `min(list)`; vòng lặp này cho thấy bên trong nó làm gì.'),
    h('3. while: as long as something is true', '3. while: chừng nào còn đúng thì còn lặp'),
    chay({ id: '1-4-kho', tep: { 'stock.py': `
stock, day = 23, 0
while stock > 0:
    day += 1
    stock -= 8
    print("day", day, "left", max(stock, 0))
print("order again after", day, "days")
` }, lenh: 'python3 stock.py' }),
    p('Take `for` when you walk through something that exists, and `while` when only a condition tells you when to stop. The second everyday form asks until the user has nothing more to say:', 'Đi qua một thứ có sẵn thì dùng `for`; chỉ có điều kiện mới cho biết lúc dừng thì dùng `while`. Dạng hay gặp thứ hai là hỏi tới khi người dùng không còn gì để gõ:'),
    chay({ id: '1-4-hoi', tep: { 'ask.py': `
while True:
    code = input("Code (empty = stop): ").strip()
    if not code:
        break
    print("noted:", code)
` }, lenh: 'python3 ask.py', go: 'SM-1\nSM-2\n\n' }),
    p('`while True` runs forever, and `break` is the way out. Every `while True` needs such a line that is really reached.', '`while True` chạy mãi, và `break` là lối ra. `while True` nào cũng cần một dòng như vậy, và dòng đó phải thật sự được chạy tới.'),
    h('4. break, continue, else', '4. break, continue, else'),
    chay({ id: '1-4-while', tep: { 'retry.py': `
import random

random.seed(9)                         # ⟦the same “luck” at every run|||lần chạy nào cũng cùng một “vận may”⟧


def call():
    return random.random() < 0.3  # ⟦three times out of ten the service answers|||mười lần thì ba lần dịch vụ trả lời⟧


for attempt in range(1, 6):
    if call():
        print(f"answer at attempt {attempt}")
        break
    print(f"attempt {attempt} failed")
else:
    print("gave up after 5 attempts")

text = "12,7,,x,30"
total = 0
for part in text.split(","):
    if not part.isdecimal():
        continue
    total += int(part)
print(total)
` }, lenh: 'python3 retry.py' }),
    p('The `else` of a loop runs when the loop ended **without** `break`. Read it as “no break”. It is made for exactly this pattern: search or try, and say something if nothing was found. `continue` goes straight to the next round.', '`else` của vòng lặp chạy khi vòng lặp kết thúc mà **không** gặp `break`. Hãy đọc nó là “không break”. Nó sinh ra cho đúng khuôn này: tìm hoặc thử, và báo nếu không được gì. `continue` thì nhảy thẳng sang vòng kế tiếp.'),
    h('5. An amount, read strictly', '5. Đọc số tiền cho khắt khe'),
    p('Lesson 1.1 turned `12.5 đ` into 125. Now you can do better. A group behind a separator must have exactly three digits, otherwise the separator was a decimal point or a typing error, and the honest answer is `None`: “a human has to look at this”.', 'Bài 1.1 đã biến `12.5 đ` thành 125. Giờ bạn làm tốt hơn được. Nhóm đứng sau dấu ngăn phải có đúng ba chữ số, nếu không thì dấu đó là dấu thập phân hoặc gõ nhầm, và câu trả lời trung thực là `None`: “chỗ này phải có người xem”.'),
    chay({ id: '1-4-tien', tep: { 'amount.py': `
${DOC_TIEN}


good = ("45000", "12.500đ", "45.000 VNĐ", "45.000 ₫", "1.250.000 VND", "1,250,000")
for text in good:
    print(repr(text), amount_of(text))
print("refused:")
for text in ("12.5 đ", "12,5", "1250.000", "1.250,00", "", "abc", "-5000", "100²"):
    print(repr(text), amount_of(text))
` }, lenh: 'python3 amount.py' }),
    p('`return` inside a loop leaves the whole function at once: the first bad group decides. Why `isdecimal` and not `isdigit`? `"100²".isdigit()` is `True`, and then `int("100²")` stops the program. `isdecimal` accepts only what `int` can read.', '`return` trong vòng lặp là rời cả hàm ngay: nhóm hỏng đầu tiên quyết định. Vì sao dùng `isdecimal` chứ không phải `isdigit`? `"100²".isdigit()` là `True`, rồi `int("100²")` làm chương trình dừng. `isdecimal` chỉ nhận thứ mà `int` đọc được.'),
    h('6. Changing a list while you walk through it', '6. Sửa list trong lúc đang đi qua nó'),
    vet('1-4-xoa', `
orders = ["ok", "cancelled", "cancelled", "ok"]
for o in orders:
    if o == "cancelled":
        orders.remove(o)
print(orders)
`),
    p('One “cancelled” survived. After the removal everything moves one place to the left, and the loop steps over an element. Do not repair it with index tricks; build a new list.', 'Còn sót một “cancelled”. Xoá xong thì mọi thứ dồn sang trái một chỗ, và vòng lặp bước hụt một phần tử. Đừng chữa bằng mẹo chỉ số; hãy tạo list mới.'),
    h('7. A list from a loop, in one line', '7. Tạo list từ vòng lặp, trong một dòng'),
    chay({ id: '1-4-compr', tep: { 'keep.py': `
orders = ["ok", "cancelled", "cancelled", "ok"]
kept = []
for o in orders:
    if o != "cancelled":
        kept.append(o)

same = [o for o in orders if o != "cancelled"]
print(kept == same, same)
print([m * 60 for m in (12, 25)])
` }, lenh: 'python3 keep.py' }),
    p('Read it from the middle: for each o in orders, if it is not cancelled, take o. Chapter 3 has a whole lesson about it.', 'Đọc từ giữa ra: với mỗi o trong orders, nếu không bị huỷ, thì lấy o. Chương 3 có hẳn một bài về nó.'),
    js(['`for (const x of xs)`', '`for x in xs:`', ''], ['`xs.forEach((x, i) => …)`', '`for i, x in enumerate(xs):`', ''], ['`for (const k in obj)`', '`for k in d:`', ['Walks through the keys of a dict.', 'Đi qua các khoá của dict.']], ['`xs.map(f)`', '`[f(x) for x in xs]`', ''], ['`xs.filter(p)`', '`[x for x in xs if p(x)]`', ''], ['`xs.some(p)`, `xs.every(p)`', '`any(p(x) for x in xs)`, `all(…)`', ''], ['`i++`', '`i += 1`', ['`i++` is a syntax error.', '`i++` là lỗi cú pháp.']]),
    kexau('A loop without a limit is an invitation. A form that says “send again until it works” can be used to send ten thousand messages, and a script that retries forever can bring down a partner’s server without any bad intention.\nDefence: a maximum number of attempts, a pause that grows, and a log line when you give up. Chapter 8 builds this for HTTP.', 'Vòng lặp không có giới hạn là một lời mời. Một form kiểu “gửi lại tới khi được” có thể bị dùng để gửi mười nghìn tin nhắn, và một script thử lại mãi mãi có thể làm sập máy chủ đối tác dù không hề có ý xấu.\nCách phòng: số lần thử tối đa, khoảng nghỉ tăng dần, và một dòng log khi bỏ cuộc. Chương 8 sẽ dựng đúng thứ này cho HTTP.'),
  ],
  lab: { phut: 25, viec: [
    ['Given `sales = [120, 0, 95, 300, 80]` for Monday to Friday, print a bar chart: the name of the day, the number, and one `#` for every full 20.', 'Cho `sales = [120, 0, 95, 300, 80]` từ thứ Hai tới thứ Sáu, in biểu đồ thanh: tên ngày, con số, và một dấu `#` cho mỗi 20 tròn.'],
    ['Mark the best day with `<- best`. If two days are equal, mark the first. Hint: `max(sales)` is the largest number, `sales.index(x)` the position of its first occurrence.', 'Đánh dấu ngày cao nhất bằng `<- best`. Hai ngày bằng nhau thì đánh dấu ngày đầu. Gợi ý: `max(sales)` là số lớn nhất, `sales.index(x)` là vị trí gặp nó lần đầu.'],
    ['Print the days without sales in one line.', 'In các ngày không bán được gì trên một dòng.'],
  ], dat: ['you get the output below, and the code contains no `sales[i]`.', 'ra đúng kết quả bên dưới, và trong code không có `sales[i]`.'],
  giai: [chay({ id: '1-4-lab', tep: { 'chart.py': `
days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
sales = [120, 0, 95, 300, 80]

best = days[sales.index(max(sales))]
for day, amount in zip(days, sales, strict=True):
    mark = "  <- best" if day == best else ""
    print(f"{day} {amount:>4} {'#' * (amount // 20)}{mark}")
print("no sales:", ", ".join(d for d, a in zip(days, sales) if a == 0) or "none")
` }, lenh: 'python3 chart.py' })] },
  tu: [['iterable', 'Anything a for loop can walk through.', 'Bất cứ thứ gì vòng for đi qua được.', 'thứ lặp qua được'], ['enumerate', 'Gives number and element together.', 'Đưa số thứ tự kèm phần tử.'], ['zip', 'Walks through several sequences side by side.', 'Đi song song qua nhiều dãy.'], ['loop else', 'Runs when there was no break.', 'Chạy khi không gặp break.'], ['comprehension', 'A list built by a loop inside brackets.', 'List được tạo bằng vòng lặp viết trong ngoặc.']],
  chot: [['Loop over elements; `enumerate` and `zip` replace the index.', 'Lặp qua phần tử; `enumerate` và `zip` thay cho chỉ số.'], ['`zip(..., strict=True)` protects against lost rows.', '`zip(..., strict=True)` tránh mất dòng.'], ['Never remove from the list you are walking through.', 'Đừng xoá khỏi list đang lặp qua.'], ['The `else` of a loop means “no break”.', '`else` của vòng lặp nghĩa là “không break”.']],
  nguon: [['More Control Flow Tools', ['for, range, break, else and match.', 'for, range, break, else và match.'], 'https://docs.python.org/3/tutorial/controlflow.html'], ['zip', ['Including strict.', 'Kể cả strict.'], 'https://docs.python.org/3/library/functions.html#zip']],
});

const TO = chay({ id: '1-5-lab', tep: { 'day_sheet.py': `
TEXT = """${TO_GHI}"""


${DOC_TIEN}


${LY_DO}


seen = []
table = {}  # ⟦city -> [orders, late, sum]|||thành phố -> [số đơn, trễ, tổng]⟧
for number, line in enumerate(TEXT.splitlines(), start=1):
    if not line.strip():
        continue
    fields = [f.strip() for f in line.split(";")]
    reason = problem(fields, seen)
    if reason:
        print(f"line {number:>2} rejected ({reason}): {line}")
        continue
    code, city, amount, state = fields
    seen.append(code.upper())
    city, state = city.upper(), state.lower()
    if city not in table:
        table[city] = [0, 0, 0]
    row = table[city]
    row[0] += 1
    row[1] += state == "late"
    if state != "cancelled":
        row[2] += amount_of(amount)

print(f"\\n{'City':<6}{'Orders':>7}{'Late':>6}{'Sum':>12}")
for city, (orders, late, total) in sorted(table.items()):
    print(f"{city:<6}{orders:>7}{late:>6}{total:>12,}")
` }, lenh: 'python3 day_sheet.py' });
const B5 = bai({
  so: '1.5', slug: 'py-1-5-lab', ten: ['Lab: the driver’s messy day sheet', 'Lab: tờ ghi việc lộn xộn của tài xế'],
  h2: ['Eleven lines from a phone, one clean report', 'Mười một dòng gõ từ điện thoại, một bản báo cáo sạch'],
  moTa: 'Lab chương 1: đọc tờ ghi việc tài xế gõ tay (dấu phân cách lẫn lộn, số có dấu chấm, dòng thiếu), làm sạch từng dòng, đếm và cộng, liệt kê dòng hỏng kèm lý do, in bảng tổng kết theo thành phố.',
  lead: ['Nearly everything in this lab was in the four lessons before; two small things are new and stand in the hints. It takes 45 to 60 minutes. The text below really looks like what a small company collects: typed on a phone, by several people, in a hurry.', 'Gần như mọi thứ trong lab này đã có ở bốn bài trước; hai thứ nhỏ còn mới thì nằm trong phần gợi ý. Làm mất 45 tới 60 phút. Đoạn chữ dưới đây đúng kiểu dữ liệu một công ty nhỏ thu được: gõ bằng điện thoại, nhiều người gõ, gõ vội.'],
  khoi: [
    h('The input', 'Dữ liệu vào'),
    ma('plaintext', `
${TO_GHI}`, 'day.txt'),
    h('The task', 'Đề bài'),
    ol(['Read the text (put it into a triple-quoted string `"""…"""`) line by line. Ignore empty lines.', 'Đọc đoạn chữ (đặt trong chuỗi ba nháy `"""…"""`) theo từng dòng. Bỏ qua dòng trống.'],
      ['A line is good when it has four fields, a code that begins with `SM-`, a city, an amount that `amount_of` from Lesson 1.4 understands, and one of the states `ok`, `late`, `cancelled`. Upper and lower case and spaces do not matter.', 'Một dòng là tốt khi có bốn trường, mã bắt đầu bằng `SM-`, có thành phố, số tiền mà `amount_of` ở Bài 1.4 đọc được, và trạng thái là `ok`, `late` hoặc `cancelled`. Không phân biệt hoa thường và dấu cách.'],
      ['A code that was already seen is a duplicate and is not counted again.', 'Mã đã gặp rồi là dòng trùng, không tính thêm.'],
      ['Print every rejected line with its line number and the **first** reason that applies: `fields`, `code`, `city`, `amount`, `state`, `duplicate`.', 'In mỗi dòng bị loại kèm số dòng và lý do **đầu tiên** gặp phải: `fields`, `code`, `city`, `amount`, `state`, `duplicate`.'],
      ['Print a table by city: number of orders, late orders, sum. Cancelled orders count as orders but add nothing to the sum.', 'In bảng theo thành phố: số đơn, số đơn trễ, tổng tiền. Đơn huỷ vẫn tính là đơn nhưng không cộng vào tổng.']),
    ul(['`TEXT.splitlines()` gives the list of lines.', '`TEXT.splitlines()` cho list các dòng.'], ['A dict can hold one small list per city: `if city not in table: table[city] = [0, 0, 0]`, and then `table[city][0] += 1`.', 'Một dict giữ được mỗi thành phố một list nhỏ: `if city not in table: table[city] = [0, 0, 0]`, rồi `table[city][0] += 1`.']),
    o('Work in small steps: first print the fields of every line, then the reasons, then the table. After each step run the program. Whoever writes all of it and starts it once at the end searches for five errors at the same time.', 'Làm từng bước nhỏ: trước hết in các trường của mỗi dòng, rồi tới lý do, rồi tới bảng. Xong bước nào chạy bước đó. Ai viết hết rồi mới chạy một lần ở cuối thì phải đi tìm năm lỗi cùng lúc.'),
    phaiRa(TO),
    h('What good looks like', 'Thế nào là tốt'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']],
      [['All rejected lines are listed with the right reason', 'Mọi dòng bị loại đều được nêu với đúng lý do'], '3'],
      [['The numbers of the table are right, the duplicate is not counted', 'Số trong bảng đúng, dòng trùng không bị tính'], '3'],
      [['No line can stop the program', 'Không dòng nào làm chương trình dừng'], '2'],
      [['Names that say what they mean, no index variables', 'Tên biến nói đúng ý, không có biến chỉ số'], '1'],
      [['You can explain why line 5 is rejected and line 7 is not', 'Bạn giải thích được vì sao dòng 5 bị loại còn dòng 7 thì không'], '1']),
    giai(TO, p('`row[1] += state == "late"` uses that True counts as 1. The amount `100²` in your own tests must not stop the program: that is why `amount_of` asks `isdecimal`.', '`row[1] += state == "late"` dùng chuyện True được tính là 1. Số tiền `100²` trong bài thử của bạn không được làm chương trình dừng: vì vậy `amount_of` hỏi `isdecimal`.')),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Accept a comma as separator as well, but only when the line has no semicolon. What happens to `45,000đ` then?', 'Nhận cả dấu phẩy làm dấu phân cách, nhưng chỉ khi dòng không có dấu chấm phẩy. Khi đó chuyện gì xảy ra với `45,000đ`?'], ['Read the text from a file name given on the command line.', 'Đọc đoạn chữ từ một tệp có tên đưa trên dòng lệnh.']),
  ],
  chot: [['Real input is dirty; a program that lists what it rejected is worth more than one that hides it.', 'Dữ liệu thật thì bẩn; chương trình nêu ra thứ nó loại có giá hơn chương trình giấu đi.'], ['Check first, convert later, add up last.', 'Kiểm trước, đổi kiểu sau, cộng sau cùng.']],
});

const B6 = quiz({
  so: '1.6', slug: 'py-1-6-quiz', ten: ['Chapter 1 quiz', 'Kiểm tra Chương 1'],
  moTa: '10 câu về số, chuỗi, điều kiện và vòng lặp: chia âm, làm tròn, Decimal, lát cắt, strip, NFC, 0 và None, điều kiện or luôn đúng, else của vòng lặp, sửa list khi đang lặp.',
  lead: ['Ten situations from Chapter 1. Decide what Python prints before you look at the options.', 'Mười tình huống của Chương 1. Hãy tự nghĩ xem Python in ra gì trước khi nhìn các phương án.'],
  tuKiem: [['I choose between int, float and Decimal and can say why.', 'Tôi chọn được giữa int, float và Decimal và nói được lý do.'], ['I can clean a line of text with split, strip and join.', 'Tôi làm sạch được một dòng chữ bằng split, strip và join.'], ['I know when to ask “is None” and when “if items”.', 'Tôi biết khi nào hỏi “is None”, khi nào hỏi “if items”.'], ['I write loops without an index variable.', 'Tôi viết vòng lặp mà không cần biến chỉ số.']],
  vt: [2, 0, 3, 1, 1, 3, 0, 2, 3, 0],
  cau: [
    [['What is -7 // 2 in Python?', '-7 // 2 trong Python bằng mấy?'], ['-4', '-3', '-3.5', '3'], ['// rounds down, away from zero for negative numbers. That is why -7 % 2 is 1 and (-7 // 2) * 2 + (-7 % 2) is -7 again.', '// làm tròn xuống, với số âm thì ra xa 0. Vì vậy -7 % 2 là 1, và (-7 // 2) * 2 + (-7 % 2) lại ra -7.']],
    [['A shop adds up a million prices with cents. Which type should the total have?', 'Cửa hàng cộng một triệu giá có phần lẻ. Tổng nên dùng kiểu nào?'], [['Decimal, created from text', 'Decimal, tạo từ chuỗi'], ['float, rounded at the end', 'float, cuối cùng làm tròn'], ['Decimal, created from floats', 'Decimal, tạo từ float'], ['str, joined together', 'str, nối lại với nhau']], ['Decimal("0.10") is exact, Decimal(0.10) already contains the error of the float. Rounding at the end hides small errors only as long as they stay small.', 'Decimal("0.10") là chính xác, còn Decimal(0.10) đã mang sẵn sai số của float. Làm tròn ở cuối chỉ che được sai số khi nó còn nhỏ.']],
    [['What does print(round(2.5), round(3.5)) show?', 'print(round(2.5), round(3.5)) hiện gì?'], ['2 4', '3 4', '2 3', '3 3'], ['A tie goes to the even neighbour. If the rule of your company is “half goes up”, use Decimal.quantize with ROUND_HALF_UP.', 'Nằm chính giữa thì về phía số chẵn. Nếu quy định của công ty là “một nửa thì lên”, hãy dùng Decimal.quantize với ROUND_HALF_UP.']],
    [['code = "SM-2026-042". Which slice gives "2026"?', 'code = "SM-2026-042". Lát cắt nào cho ra "2026"?'], ['code[3:7]', 'code[3:6]', 'code[4:7]', 'code[2:6]'], ['Counting starts at 0, S is 0, M is 1, the hyphen is 2. The end 7 is not included, so there are 7 − 3 = 4 characters.', 'Đếm từ 0: S là 0, M là 1, gạch nối là 2. Vị trí cuối 7 không được lấy, nên có 7 − 3 = 4 ký tự.']],
    [['"SM-SM01".removeprefix("SM-") and "SM-SM01".lstrip("SM-") give what?', '"SM-SM01".removeprefix("SM-") và "SM-SM01".lstrip("SM-") cho ra gì?'], [['"SM01" and "01"', '"SM01" và "01"'], ['"SM01" and "SM01"', '"SM01" và "SM01"'], ['"01" and "01"', '"01" và "01"'], ['"01" and "SM01"', '"01" và "SM01"']], ['removeprefix removes the given text once. lstrip removes all leading characters that occur in the set S, M and hyphen, as long as it finds one.', 'removeprefix bỏ đúng cụm đã cho một lần. lstrip bỏ mọi ký tự đầu thuộc tập S, M, gạch nối, chừng nào còn gặp.']],
    [['Two customer names look the same on the screen, but == says False. What do you try first?', 'Hai tên khách trông giống nhau trên màn hình mà == báo False. Thử gì đầu tiên?'], [['Normalise both to NFC and strip the spaces', 'Chuẩn hoá cả hai về NFC và cắt dấu cách'], ['Compare them with “is”', 'So bằng “is”'], ['Compare only their lengths, because accents can be typed differently', 'Chỉ so độ dài, vì dấu có thể gõ khác nhau'], ['Convert both to bytes', 'Đổi cả hai sang bytes']], ['“ế” can be one character or three. Printing ascii(name) makes the difference visible. “is” is even stricter than ==.', '“ế” có thể là một ký tự hoặc ba. In ascii(name) là thấy chỗ khác. “is” còn khắt khe hơn cả ==.']],
    [['A form sends discount = 0 because the customer chose “no discount”. What does “if not discount: ask_again()” do?', 'Form gửi discount = 0 vì khách chọn “không giảm giá”. “if not discount: ask_again()” làm gì?'], [['Asks again, although an answer was given', 'Hỏi lại, dù khách đã trả lời'], ['Does nothing, 0 is a valid number', 'Không làm gì, 0 là số hợp lệ'], ['Raises a TypeError', 'Báo TypeError'], ['Asks again only when discount is None or the field is missing', 'Chỉ hỏi lại khi discount là None hoặc thiếu trường']], ['0 is false in a condition. The question “was something given?” is written “if discount is None”.', '0 bị coi là false trong điều kiện. Câu hỏi “có được đưa gì không?” phải viết là “if discount is None”.']],
    [['Who gets in? if role == "admin" or "manager": open_door()', 'Ai vào được? if role == "admin" or "manager": open_door()'], [['Everybody', 'Tất cả mọi người'], ['Admins and managers', 'Admin và quản lý'], ['Only admins', 'Chỉ admin'], ['Nobody, it is a syntax error', 'Không ai, vì sai cú pháp']], ['The text "manager" stands alone behind “or” and is always true. Right: if role in ("admin", "manager").', 'Chuỗi "manager" đứng một mình sau “or” và luôn là true. Viết đúng: if role in ("admin", "manager").']],
    [['When does the else block of a for loop run?', 'Khối else của vòng for chạy khi nào?'], [['When the loop ended without break', 'Khi vòng lặp kết thúc mà không gặp break'], ['When the loop had an error', 'Khi vòng lặp bị lỗi'], ['Only when the list was empty from the beginning', 'Chỉ khi list đã rỗng ngay từ lúc bắt đầu lặp'], ['After every round without a match', 'Sau mỗi vòng không khớp']], ['Read it as “no break”. With an empty list there is no break either, so it runs then as well, but not only then.', 'Đọc nó là “không break”. List rỗng thì cũng không có break nên nó vẫn chạy, nhưng không phải chỉ khi đó.']],
    [['xs = [1, 2, 2, 3]; for x in xs: if x == 2: xs.remove(x). What is xs afterwards?', 'xs = [1, 2, 2, 3]; for x in xs: if x == 2: xs.remove(x). Sau đó xs là gì?'], ['[1, 2, 3]', '[1, 3]', '[1, 2, 2, 3]', ['An endless loop', 'Vòng lặp vô tận']], ['After the first removal everything moves to the left and the loop steps over the second 2. Build a new list: [x for x in xs if x != 2].', 'Xoá lần đầu xong thì mọi thứ dồn sang trái và vòng lặp bước hụt số 2 thứ hai. Hãy tạo list mới: [x for x in xs if x != 2].']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
