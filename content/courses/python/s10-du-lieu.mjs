/** Chương 10 — numpy, pandas, SQL. 10.1 numpy, 10.2 đọc bảng, 10.3 biến đổi, 10.4 bước tiếp theo. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';

const B1 = bai({
  so: '10.1', slug: 'py-10-1-numpy-co-ban', ten: ['numpy arrays and vectorized operations', 'Mảng numpy và phép toán vector hoá'],
  h2: ['Calculate with a whole column as if it were one number', 'Tính cả một cột như thể nó là một con số'],
  moTa: 'numpy trong hai mươi phút: mảng một kiểu dữ liệu, phép tính cả cột, đo thật so với vòng lặp; shape, trục và broadcasting vừa đủ; lọc bằng mặt nạ; bốn bẫy: view, tràn số nguyên, NaN, chữ lẫn số.',
  lead: ['You need numpy in two places: under pandas, where it does the calculating, and in everything that has to do with AI, where texts and pictures are long rows of numbers. Twenty minutes are enough for both. The mathematics behind machine learning has its own course.', 'Bạn gặp numpy ở hai nơi: bên dưới pandas, nơi nó làm phần tính toán, và trong mọi thứ dính tới AI, nơi chữ và ảnh đều là những dãy số dài. Hai mươi phút là đủ cho cả hai. Phần toán của học máy thì có khoá riêng.'],
  khoi: [
    h('1. One type, one calculation', '1. Một kiểu dữ liệu, một phép tính'),
    chay({ id: '10-1-dau', tep: { 'first.py': `
import numpy as np

amounts = np.array([135_000, 45_000, 80_000])
print(amounts * 2, amounts + 5_000)
print([135_000, 45_000] * 2)                      # ⟦a list repeats itself|||list thì lặp lại chính nó⟧
print(amounts.dtype, amounts.shape, amounts.sum(), amounts.mean().round(1))
print(np.array([1, 2.5]).dtype, np.array([1, "x"]).dtype)
` }, lenh: 'python3 first.py' }),
    ul(['`uv add numpy` (here 2.5). All elements of an array have **one** type, the `dtype`. That is why the calculation can run in compiled code, without asking for each element what it is.', '`uv add numpy` (ở đây là bản 2.5). Mọi phần tử của mảng có **một** kiểu chung, gọi là `dtype`. Nhờ vậy phép tính chạy bằng mã đã biên dịch, không phải hỏi từng phần tử xem nó là gì.'],
      ['An operation applies to every element: `*`, `+`, `>`, `np.round`. There is no `for`.', 'Một phép toán áp vào mọi phần tử: `*`, `+`, `>`, `np.round`. Không có `for`.'],
      ['One text in the list, and everything becomes text (`<U21`). Clean first (Lesson 5.8), then numpy.', 'Có một chuỗi trong list là tất cả thành chuỗi (`<U21`). Làm sạch trước (Bài 5.8), rồi mới tới numpy.']),
    h('2. Measured', '2. Đo thật'),
    chay({ id: '10-1-do', tep: { 'speed.py': `
import timeit

import numpy as np

numbers = list(range(1_000_000))
array = np.array(numbers)
loop = min(timeit.repeat(lambda: [n * 1.1 for n in numbers], number=1, repeat=5))
vector = min(timeit.repeat(lambda: array * 1.1, number=1, repeat=5))
print("more than 10 times as fast:", loop / vector > 10)

few = (1, 2, 3)
small = min(timeit.repeat(lambda: np.array(few) * 1.1, number=9999, repeat=5))
plain = min(timeit.repeat(lambda: [n * 1.1 for n in few], number=9999, repeat=5))
print("with three numbers the list wins:", plain < small)
` }, lenh: 'python3 speed.py' }),
    p('For a million numbers numpy is worth it, for three it is a detour. And `for x in array:` is the slowest of all ways: each element has to be packed as a Python object again. If you see a `for` over an array, look for the operation on the whole.', 'Một triệu số thì numpy đáng công, ba số thì là đi vòng. Còn `for x in array:` là cách chậm nhất: mỗi phần tử lại phải gói thành một đối tượng Python. Thấy `for` chạy trên mảng thì hãy đi tìm phép tính cho cả mảng.'),
    h('3. Rows and columns', '3. Hàng và cột'),
    chay({ id: '10-1-truc', tep: { 'table.py': `
import numpy as np

# ⟦rows: HN, DN, HCM   columns: Mon, Tue, Wed, Thu|||hàng: HN, DN, HCM   cột: T2, T3, T4, T5⟧
parcels = np.array([[12, 15, 11, 18],
                    [7, 9, 8, 6],
                    [20, 25, 22, 28]])
print(parcels.shape, parcels[0, 3], parcels[:, 0], parcels[1])
print("per day   :", parcels.sum(axis=0))        # ⟦the rows disappear|||các hàng biến mất⟧
print("per branch:", parcels.sum(axis=1))        # ⟦the columns disappear|||các cột biến mất⟧

share = parcels / parcels.sum(axis=0) * 100      # ⟦(3, 4) and (4,): fits|||(3, 4) và (4,): khớp⟧
print(share.round())
whole = parcels.sum(axis=1, keepdims=True)       # ⟦(3, 4) and (3, 1): fits|||(3, 4) và (3, 1): khớp⟧
print((parcels / whole * 100).round()[0])
` }, lenh: 'python3 table.py' }),
    hinh(`
             Mon  Tue  Wed  Thu        axis=0 goes down: one result per column
       HN     12   15   11   18        axis=1 goes right: one result per row
       DN      7    9    8    6
       HCM    20   25   22   28
             ---  ---  ---  ---
 axis=0       39   49   41   52
`, `
             T2   T3   T4   T5         axis=0 đi xuống: mỗi cột một kết quả
       HN     12   15   11   18        axis=1 đi ngang: mỗi hàng một kết quả
       DN      7    9    8    6
       HCM    20   25   22   28
             ---  ---  ---  ---
 axis=0       39   49   41   52
`),
    p('The `axis` is the one that **disappears**. When two shapes meet, numpy compares from the right: equal is fine, a 1 is stretched, everything else is an error. This stretching is called broadcasting. If in doubt, print `shape` before and after; most mistakes with numpy are mistakes with shapes.', '`axis` là trục sẽ **biến mất**. Khi hai shape gặp nhau, numpy so từ phải sang: bằng nhau thì được, số 1 thì được kéo giãn ra, còn lại là lỗi. Việc kéo giãn đó gọi là broadcasting. Còn ngờ thì in `shape` trước và sau; phần lớn lỗi với numpy là lỗi về shape.'),
    h('4. Asking instead of searching', '4. Hỏi thay vì đi tìm'),
    chay({ id: '10-1-mat-na', tep: { 'mask.py': `
import numpy as np

minutes = np.array([42, 75, 58, 130, 61])
codes = np.array(["SM-1", "SM-2", "SM-3", "SM-4", "SM-5"])
late = minutes > 60
print(late, late.sum(), late.mean())
print(codes[late], codes[(minutes > 60) & (minutes < 100)])
print(np.where(late, "late", "ok"), codes[minutes.argmax()])
` }, lenh: 'python3 mask.py' }),
    p('A comparison gives an array of True and False, a **mask**. Its sum is the number of hits, its mean the share. Between two conditions stands `&`, `|` or `~`, and each condition in brackets; `and` raises an error. pandas uses exactly the same notation.', 'Một phép so cho ra mảng True và False, gọi là **mặt nạ**. Tổng của nó là số chỗ trúng, trung bình là tỉ lệ. Giữa hai điều kiện là `&`, `|` hoặc `~`, và mỗi điều kiện phải nằm trong ngoặc; dùng `and` thì báo lỗi. pandas dùng đúng cách viết này.'),
    h('5. Four traps', '5. Bốn cái bẫy'),
    chay({ id: '10-1-bay', tep: { 'traps.py': `
import numpy as np

week = np.array([10, 20, 30, 40])
first = week[:2]                           # ⟦a window, not a copy|||một ô cửa sổ, không phải bản chép⟧
first[0] = 999
print("view    :", week, "| with copy():", week[:2].copy())

grams = np.array([2_000_000_000], dtype=np.int32)
print("overflow:", grams * 2, "| int64:", grams.astype(np.int64) * 2)

kg = np.array([1.5, np.nan, 2.5])
print("nan     :", kg.sum(), kg.max(), np.nansum(kg), np.nan == np.nan)
print("missing :", np.isnan(kg).sum(), "of", len(kg))

money = np.array([0.1] * 3)
print("money   :", money.sum() == 0.3, "| whole dong:", np.array([1, 1]).sum() == 2)
` }, lenh: 'python3 traps.py' }),
    ul(['**View**: a slice of a list is a copy, a slice of an array is a window on the same numbers.', '**View**: lát cắt của list là bản chép, lát cắt của mảng là ô cửa sổ nhìn vào chính các số đó.'], ['**Overflow**: Python integers grow without limit, numpy integers have a fixed size and turn over silently. Files and databases often deliver `int32`.', '**Tràn số**: số nguyên của Python lớn bao nhiêu cũng được, số nguyên của numpy có kích thước cố định và lặng lẽ quay vòng. Tệp và cơ sở dữ liệu hay đưa ra `int32`.'], ['**NaN** (“not a number”) stands for missing decimals and infects every result. `nansum` leaves it out; first count how many there are, and ask why.', '**NaN** (“không phải số”) thay cho số thực bị thiếu và lây sang mọi kết quả. `nansum` bỏ qua nó; nhưng trước hết hãy đếm có bao nhiêu, và hỏi vì sao.'], ['**Money** stays in whole dong (Lesson 1.1), also here.', '**Tiền** thì vẫn tính bằng đồng nguyên (Bài 1.1), ở đây cũng vậy.']),
    js([['typed arrays: `Float64Array`', 'typed array: `Float64Array`'], '`np.ndarray`', ['With calculations and several dimensions.', 'Có phép tính và nhiều chiều.']], ['`xs.map(x => x * 2)`', '`xs * 2`', ''], ['`xs.filter(x => x > 60)`', '`xs[xs > 60]`', ''], ['`xs.reduce((a, b) => a + b)`', '`xs.sum()`', '']),
    bay(['`if array:`', '`if mảng:`'], '`if amounts > 60:` with an array ends with “The truth value of an array with more than one element is ambiguous”. Say what you mean: `.any()` (at least one) or `.all()` (each of them).', '`if amounts > 60:` với một mảng thì dừng với câu “The truth value of an array with more than one element is ambiguous”. Hãy nói rõ ý mình: `.any()` (ít nhất một) hoặc `.all()` (tất cả).'),
    kexau('`np.load("model.npy", allow_pickle=True)`, copied from a forum, runs code from the file, just like `pickle.loads` (Lesson 9.5). Models and data sets from the internet are a popular disguise. A quieter attack: an array with the announced shape (100000, 100000) asks for 75 gigabytes of memory.\nDefence: leave `allow_pickle` at False, take formats without code (`.npy` without pickle, Parquet, safetensors), and check shape and size before you allocate.', '`np.load("model.npy", allow_pickle=True)` chép từ diễn đàn là chạy luôn mã nằm trong tệp, y như `pickle.loads` (Bài 9.5). Mô hình và bộ dữ liệu trên mạng là lớp áo được ưa chuộng. Một đòn lặng lẽ hơn: mảng khai shape (100000, 100000) đòi 75 gigabyte bộ nhớ.\nCách phòng: cứ để `allow_pickle` là False, dùng định dạng không chứa mã (`.npy` không pickle, Parquet, safetensors), và kiểm shape cùng kích thước trước khi cấp bộ nhớ.'),
  ],
  lab: { phut: 25, viec: [
    ['The table `parcels` of section 3 belongs to one week. Calculate without a `for`: the best day of each branch (its name), the days on which more than 45 parcels came in altogether, and by how many percent Thursday was above the average of the branch.', 'Bảng `parcels` ở mục 3 là của một tuần. Không dùng `for`, hãy tính: ngày cao nhất của từng chi nhánh (tên ngày), những ngày mà tổng quá 45 kiện, và thứ Năm cao hơn trung bình của chi nhánh bao nhiêu phần trăm.'],
    ['Then replace one value by a missing one (`np.nan`) and make sure that every result still says something sensible.', 'Sau đó thay một giá trị bằng giá trị thiếu (`np.nan`) và làm sao để mọi kết quả vẫn có nghĩa.'],
  ], dat: ['you get the output below, and no `for` stands in your program.', 'ra đúng kết quả bên dưới, và chương trình không có `for` nào.'],
  giai: [chay({ id: '10-1-lab', tep: { 'week.py': `
import numpy as np

days = np.array(["Mon", "Tue", "Wed", "Thu"])
parcels = np.array([[12, 15, 11, 18], [7, 9, 8, 6], [20, 25, 22, 28]])

print("best day :", days[parcels.argmax(axis=1)])
print("over 45  :", days[parcels.sum(axis=0) > 45])
above = parcels[:, 3] / parcels.mean(axis=1) * 100 - 100
print("Thursday :", above.round().astype(int))

gap = parcels.astype(float)                       # ⟦only decimals can be missing|||chỉ số thực mới có thể thiếu⟧
gap[1, 1] = np.nan
print("missing  :", np.isnan(gap).sum())
print("best day :", days[np.nanargmax(gap, axis=1)])
print("Thursday :", (gap[:, 3] / np.nanmean(gap, axis=1) * 100 - 100).round())
` }, lenh: 'python3 week.py' })] },
  tu: [['array', 'Many values of one type, side by side in memory.', 'Nhiều giá trị cùng kiểu, nằm cạnh nhau trong bộ nhớ.', 'mảng'], ['dtype', 'The type of all elements: `int64`, `float64`, `bool`.', 'Kiểu của mọi phần tử: `int64`, `float64`, `bool`.'], ['axis', 'The direction that disappears when summing.', 'Hướng biến mất khi cộng lại.', 'trục'], ['broadcasting', 'Stretching a 1 so that two shapes fit.', 'Kéo giãn số 1 để hai shape khớp nhau.'], ['mask', 'An array of True and False for choosing.', 'Mảng True và False dùng để chọn.', 'mặt nạ']],
  chot: [['One type, one operation for all, no `for`.', 'Một kiểu, một phép tính cho tất cả, không `for`.'], ['`axis` names what disappears; print the shape.', '`axis` chỉ trục biến mất; hãy in shape.'], ['Slices are windows; `copy()` if you want your own.', 'Lát cắt là cửa sổ; muốn bản riêng thì `copy()`.'], ['Count NaN before you leave it out.', 'Đếm NaN trước khi bỏ qua nó.']],
  nguon: [['numpy: the absolute basics', ['The official introduction.', 'Bài nhập môn chính thức.'], 'https://numpy.org/doc/stable/user/absolute_beginners.html'], ['Broadcasting', ['The rule with pictures.', 'Quy tắc kèm hình.'], 'https://numpy.org/doc/stable/user/basics.broadcasting.html']],
});

const TAO = `
from datetime import datetime

from openpyxl import Workbook

wb = Workbook()
hn = wb.active
hn.title = "HN"
hn.append(["Orders December"])          # ⟦a title above the header|||dòng trang trí phía trên tiêu đề⟧
hn.append(["code", "day", "customer", "amount"])
hn.append(["007", datetime(2026, 12, 1), "K01", 135_000])
hn.append(["008", datetime(2026, 12, 1), "K02", None])
hn.append(["009", datetime(2026, 12, 3), "NA", 80_000])
hue = wb.create_sheet("HUE")
hue.append(["Orders December"])
hue.append(["code", "day", "customer", "amount"])
hue.append(["010", datetime(2026, 12, 2), "K01", 45_000])
hue.append(["011", "03/12/2026", "K03", "20.000"])      # ⟦typed as text|||gõ dạng chữ⟧
hue.append([None, None, None, None])
hue.append(["012", datetime(2026, 12, 9), None, "#N/A"])
wb.create_sheet("Notes")["A1"] = "ask Hoa"
wb.save("december.xlsx")
`;
const B2 = bai({
  so: '10.2', slug: 'py-10-2-pandas-doc-du-lieu', ten: ['Loading and exploring data with pandas', 'Đọc và khám phá dữ liệu với pandas'],
  h2: ['A foreign table: five questions before the first calculation', 'Gặp một bảng lạ: năm câu hỏi trước phép tính đầu tiên'],
  moTa: 'Khi nào pandas, khi nào csv và dict là đủ; read_excel nhiều trang; dtype=str để mã không mất số 0, khách tên "NA" bị biến thành thiếu; to_numeric với errors="coerce" và đếm; năm câu hỏi: shape, dtypes, isna, duplicated, describe; loc, lọc, sắp; tệp lớn theo từng khúc.',
  lead: ['pandas gives you a spreadsheet that you control with code: a **DataFrame**. It is wonderful at grouping, joining and comparing months. It is also very good at guessing wrongly while reading, in silence. So this lesson begins with the reading.', 'pandas cho bạn một bảng tính điều khiển bằng mã: **DataFrame**. Nó tuyệt vời khi gom nhóm, ghép bảng và so các tháng. Nó cũng rất giỏi đoán sai lúc đọc mà không nói gì. Vì vậy bài này bắt đầu từ việc đọc.'],
  khoi: [
    h('1. Do you need it?', '1. Có cần tới nó không?'),
    bang([['Task', 'Việc'], ['Take', 'Dùng']], [['one file, one sum per city, sent to a colleague as a script', 'một tệp, mỗi thành phố một tổng, gửi script cho đồng nghiệp'], ['`csv` and a dict: starts at once, no 100 MB to install', '`csv` và một dict: chạy ngay, khỏi cài thêm trăm megabyte']], [['joining tables, months against months, pivot', 'ghép bảng, tháng này so tháng kia, pivot'], '**pandas**'], [['data that several programs write', 'dữ liệu do nhiều chương trình cùng ghi'], ['a database (10.5)', 'cơ sở dữ liệu (10.5)']], [['larger than memory', 'lớn hơn bộ nhớ'], ['a database, or `chunksize`', 'cơ sở dữ liệu, hoặc `chunksize`']]),
    h('2. Reading without guessing', '2. Đọc mà không để nó đoán'),
    ma('python', TAO, 'make.py'),
    chay({ id: '10-2-doc', tep: { 'make.py': TAO, 'load.py': `
import pandas as pd

careless = pd.read_excel("december.xlsx", sheet_name="HN", header=1)
print(careless, "\\n")

sheets = pd.read_excel("december.xlsx", sheet_name=["HN", "HUE"], header=1,
                       dtype={"code": str, "customer": str, "amount": str},
                       keep_default_na=False, na_values={"amount": [""]})
orders = pd.concat(sheets, names=["branch"]).reset_index(level="branch")
print(orders.to_string(index=False))
print(orders.dtypes.to_string())
` }, an: ['make.py'], lenh: ['python3 make.py', 'python3 load.py'] }),
    ul(['`uv add pandas openpyxl` (here pandas 3.1). `header=1`: the names stand in the second row. `sheet_name=[…]` gives a dict of tables, `pd.concat` puts them below each other and notes the origin.', '`uv add pandas openpyxl` (ở đây là pandas 3.1). `header=1`: tên cột nằm ở dòng thứ hai. `sheet_name=[…]` cho một dict các bảng, `pd.concat` xếp chúng nối nhau và ghi lại nguồn.'],
      ['**The customer NA has disappeared** in the careless version. pandas takes `NA`, `N/A`, `null`, `None` and some more for “missing”. For columns with codes this is never what you want: `keep_default_na=False` and then say yourself what missing means.', '**Khách tên NA đã biến mất** trong bản đọc cẩu thả. pandas coi `NA`, `N/A`, `null`, `None` và vài chữ nữa là “thiếu”. Với cột chứa mã thì không bao giờ bạn muốn vậy: đặt `keep_default_na=False` rồi tự nói thế nào là thiếu.'],
      ['The column `day` has the type `object`: one of the days was typed as text. A mixture is a warning (Lesson 5.8); in the lab you read both forms yourself.', 'Cột `day` có kiểu `object`: có một ngày được gõ dạng chữ. Lẫn lộn như vậy là lời cảnh báo (Bài 5.8); trong lab bạn sẽ tự đọc cả hai dạng.'],
      ['Codes as `str`. If the cell in Excel is already a number (7), the zeros were lost before you came; `str.zfill(3)` helps only if you know the length (Lesson 5.7).', 'Mã thì để `str`. Nếu trong Excel ô đó đã là số (7) thì số 0 đã mất từ trước khi bạn tới; `str.zfill(3)` chỉ giúp được khi bạn biết chắc độ dài (Bài 5.7).'],
      ['Amounts as text at first, too: `20.000` in the sheet HUE is a text typed by hand, and `135000` a number. Look at both before you decide. One warning: `dtype=str` makes the **number** 12.345 and the **text** `12.345` look the same. If files come from computers with US settings (Lesson 5.8), read with `dtype=object`; then each cell keeps its type, as in the solution of the lab.', 'Số tiền lúc đầu cũng để chữ: `20.000` ở trang HUE là chữ do người gõ, còn `135000` là số. Hãy nhìn cả hai rồi mới quyết. Một lưu ý: `dtype=str` làm cho **số** 12,345 và **chữ** `12.345` trông như nhau. Tệp tới từ máy để vùng kiểu Mỹ (Bài 5.8) thì đọc bằng `dtype=object`; khi đó ô nào cũng giữ kiểu của nó, như trong lời giải của lab.']),
    h('3. From text to number, and counting what does not fit', '3. Từ chữ sang số, và đếm thứ không khớp'),
    chay({ id: '10-2-so', tep: { 'convert.py': `
import pandas as pd

raw = pd.Series(["135000", None, "20.000", "see mail", "80000"], name="amount")
print(pd.to_numeric(raw, errors="coerce").tolist())      # ⟦20.000 becomes 20!|||20.000 thành 20!⟧


def amount_of(text: str) -> int | None:
    parts = text.replace(".", ",").split(",")
    good = all(p.isdecimal() for p in parts) and all(len(p) == 3 for p in parts[1:])
    return int("".join(parts)) if good else None


amount = raw.dropna().map(amount_of).reindex(raw.index).astype("Int64")
print(amount.tolist())
unread = raw[amount.isna() & raw.notna()]
print("empty:", raw.isna().sum(), "| not understood:", unread.to_dict())
` }, lenh: 'python3 convert.py' }),
    p('`errors="coerce"` turns everything strange into “missing” without a word, and `20.000` into twenty dong. Your own function from Lesson 1.4 knows better; `.map(function)` applies it to each value. The type `Int64` with a capital I is whole numbers that may be missing. And always the two counts: how many cells were empty, how many were not understood.', '`errors="coerce"` biến mọi thứ lạ thành “thiếu” mà không nói một lời, và biến `20.000` thành hai mươi đồng. Hàm của bạn ở Bài 1.4 hiểu hơn; `.map(hàm)` áp nó vào từng giá trị. Kiểu `Int64` viết hoa chữ I là số nguyên có thể thiếu. Và luôn có hai con số đếm: bao nhiêu ô trống, bao nhiêu ô không hiểu được.'),
    h('4. Five questions to a foreign table', '4. Năm câu hỏi cho một bảng lạ'),
    chay({ id: '10-2-nam-cau', tep: { 'questions.py': `
import pandas as pd

orders = pd.DataFrame({
    "code": ["SM-1", "SM-2", "SM-2", "SM-4", "SM-5"],
    "city": ["HN", "HN", "HN", "hn ", None],
    "amount": [135_000, 45_000, 45_000, 80_000, 135],
})
print("1 size      :", orders.shape)
print("2 types     :", orders.dtypes.astype(str).to_dict())
print("3 missing   :", orders.isna().sum().to_dict())
print("4 twice     :", orders.duplicated("code").sum())
print("5 suspicious:", orders["amount"].min(), orders["amount"].max(),
      orders["city"].value_counts(dropna=False).to_dict())
` }, lenh: 'python3 questions.py' }),
    p('Five lines, and four problems are visible: a doubled code, a city written in two ways, a missing city, an amount of 135 dong (Lesson 5.8 knows why). `orders.head()`, `orders.info()` and `orders.describe()` show similar things in the terminal. Do this **every** time, also with the file that was clean last month.', 'Năm dòng mà lộ ra bốn vấn đề: một mã bị lặp, một thành phố viết hai kiểu, một thành phố bị thiếu, một số tiền 135 đồng (Bài 5.8 biết vì sao). `orders.head()`, `orders.info()` và `orders.describe()` cho thấy những điều tương tự trong terminal. Hãy làm việc này **mỗi** lần, kể cả với tệp tháng trước vẫn sạch.'),
    h('5. Choosing rows and columns', '5. Chọn hàng và cột'),
    chay({ id: '10-2-loc', tep: { 'choose.py': `
import pandas as pd

orders = pd.DataFrame({"code": ["SM-1", "SM-2", "SM-3", "SM-4"],
                       "city": ["HN", "DN", "HN", "HUE"],
                       "minutes": [42, 75, 130, 61]})
late = orders["minutes"] > 60
print(orders.loc[late & (orders["city"] == "HN"), ["code", "minutes"]])
print(orders.loc[orders["city"].isin(["DN", "HUE"]), "code"].tolist())
print(orders.sort_values("minutes", ascending=False).iloc[0]["code"])

orders.loc[late, "state"] = "late"                 # ⟦write into the chosen rows|||ghi vào các hàng đã chọn⟧
print(orders["state"].tolist())
part = orders[orders["city"] == "HN"]
part["minutes"] = 0                                # ⟦does not touch orders|||không đụng tới orders⟧
print(orders["minutes"].tolist())
` }, lenh: 'python3 choose.py' }),
    p('`loc[rows, columns]` is the one form you need: a mask or labels on the left, names on the right, for reading and for writing. `iloc` counts positions. Since pandas 3 every selection behaves like a copy; in older code you will find `.copy()` everywhere, against exactly this uncertainty.', '`loc[hàng, cột]` là dạng duy nhất bạn cần: bên trái là mặt nạ hoặc nhãn, bên phải là tên cột, dùng cho cả đọc lẫn ghi. `iloc` thì đếm theo vị trí. Từ pandas 3, mọi phần được chọn ra đều hành xử như bản chép; trong mã cũ bạn sẽ thấy `.copy()` khắp nơi, chính là để tránh sự mập mờ đó.'),
    js([['array of objects', 'mảng các object'], '`DataFrame`', ['Stored by column, not by row.', 'Lưu theo cột, không theo dòng.']], ['`rows.filter(r => r.minutes > 60)`', '`orders.loc[orders["minutes"] > 60]`', ''], ['`rows.map(r => r.code)`', '`orders["code"]`', ''], [['`NaN` in a comparison', '`NaN` trong phép so'], ['the same: always False', 'cũng vậy: luôn False'], ['Ask with `isna()`.', 'Hỏi bằng `isna()`.']]),
    bay(['`for index, row in orders.iterrows()`', '`for index, row in orders.iterrows()`'], 'It works and is a hundred times slower than a calculation with the columns, and changes to `row` are lost. If you really need a loop, `orders.itertuples()` or `orders.to_dict("records")` is faster. Usually there is an operation for it: `where`, `map`, `groupby`.', 'Chạy được, nhưng chậm hơn tính trên cột cả trăm lần, và sửa vào `row` thì mất. Thật sự cần vòng lặp thì `orders.itertuples()` hoặc `orders.to_dict("records")` nhanh hơn. Thường thì đã có sẵn phép tính: `where`, `map`, `groupby`.'),
    kexau('An unusual path for reading: `pd.read_csv(user_input)` accepts web addresses and, with extra packages, cloud storage as well. Whoever is allowed to type the “file name” makes your server call inner addresses (SSRF, Lesson 8.1) or read `/etc/passwd`. `pd.read_pickle` runs code. And an analysis on the laptop is a copy of all customers outside of every protection.\nDefence: only paths that you have built yourself (Lesson 5.3), never `read_pickle` for foreign files, and load only the columns that the question needs: `usecols=["code", "amount"]`.', 'Một lối vào ít ai để ý: `pd.read_csv(dữ_liệu_người_dùng)` nhận cả địa chỉ web, và nếu có thêm gói thì cả kho lưu trữ đám mây. Ai được gõ “tên tệp” là bắt được máy chủ của bạn gọi địa chỉ nội bộ (SSRF, Bài 8.1) hoặc đọc `/etc/passwd`. `pd.read_pickle` thì chạy mã. Còn bản phân tích nằm trên laptop chính là một bản sao mọi khách hàng, nằm ngoài mọi lớp bảo vệ.\nCách phòng: chỉ dùng đường dẫn do chính mình dựng (Bài 5.3), không bao giờ `read_pickle` tệp lạ, và chỉ nạp những cột mà câu hỏi cần: `usecols=["code", "amount"]`.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `load_month(path)`: it reads **all** sheets of `december.xlsx` that contain the header `code, day, customer, amount` in one of the first five rows, and skips the others.', 'Viết `load_month(path)`: đọc **mọi** trang của `december.xlsx` có dòng tiêu đề `code, day, customer, amount` nằm trong năm dòng đầu, và bỏ qua các trang khác.'],
    ['The result: one DataFrame with `branch` (name of the sheet), codes and customers as text (also `NA`), `amount` as `Int64` read with `amount_of`. A number with a fraction (12.345) is no amount in dong: missing.', 'Kết quả: một DataFrame có `branch` (tên trang), mã và khách là chữ (kể cả `NA`), `amount` kiểu `Int64` đọc bằng `amount_of`. Số có phần lẻ (12,345) không phải số tiền đồng: coi là thiếu.'],
    ['The same with dates: `pd.to_datetime` reads `03/12/2026` as 12 March, the American way. Say yourself which form it is: a real date of Excel stays, a text must be day/month/year, everything else is missing. Completely empty rows are left out; an error cell such as `#N/A` must not stop the program.', 'Ngày cũng vậy: `pd.to_datetime` hiểu `03/12/2026` là 12 tháng 3, kiểu Mỹ. Hãy tự nói dạng nào: ngày thật của Excel thì giữ, chữ thì phải là ngày/tháng/năm, còn lại là thiếu. Dòng trống hoàn toàn thì bỏ; ô lỗi như `#N/A` không được làm dừng chương trình.'],
    ['Then answer the five questions for it.', 'Sau đó trả lời năm câu hỏi cho bảng đó.'],
  ], dat: ['you get the output below: six orders, two missing amounts, 3 December and not 12 March, and the customer NA is there.', 'ra đúng kết quả bên dưới: sáu đơn, thiếu hai số tiền, ngày 3 tháng 12 chứ không phải 12 tháng 3, và khách NA vẫn còn.'],
  giai: [chay({ id: '10-2-lab', tep: { 'make.py': TAO, 'load_month.py': `
from datetime import datetime

import pandas as pd

COLUMNS = ["code", "day", "customer", "amount"]


def day_of(cell: object) -> datetime | None:
    if isinstance(cell, datetime):
        return cell
    try:                                          # ⟦as people write it in Vietnam|||theo cách người Việt viết⟧
        return datetime.strptime(str(cell).strip(), "%d/%m/%Y")
    except ValueError:
        return None


def amount_of(cell: object) -> int | None:
    if pd.isna(cell):                             # ⟦an error of Excel such as #N/A|||ô lỗi của Excel như #N/A⟧
        return None
    if isinstance(cell, (int, float)):            # ⟦12.345 is no amount in dong|||12,345 không phải số tiền đồng⟧
        return int(cell) if cell == int(cell) else None
    parts = str(cell).replace(".", ",").split(",")
    good = all(p.isdecimal() for p in parts) and all(len(p) == 3 for p in parts[1:])
    return int("".join(parts)) if good else None


def load_month(path: str) -> pd.DataFrame:
    tables = []
    sheets = pd.read_excel(path, sheet_name=None, header=None, dtype=object,
                           keep_default_na=False)
    for name, raw in sheets.items():
        for number in range(min(5, len(raw))):
            if raw.iloc[number].tolist() == COLUMNS:
                table = raw.iloc[number + 1:].set_axis(COLUMNS, axis="columns")
                table = table[(table != "").any(axis=1)]      # ⟦no empty rows|||bỏ dòng trống⟧
                tables.append(table.assign(branch=name))
                break
        else:
            print("skipped:", name)
    orders = pd.concat(tables, ignore_index=True)
    orders["amount"] = orders["amount"].map(amount_of).astype("Int64")
    orders["day"] = pd.to_datetime(orders["day"].map(day_of))
    orders[["code", "customer"]] = orders[["code", "customer"]].astype(str)
    return orders[["branch", *COLUMNS]]


#---
orders = load_month("december.xlsx")
print(orders.to_string(index=False))
print(orders.shape, orders["amount"].dtype, orders["amount"].sum())
print("missing:", orders[["day", "amount"]].isna().sum().to_dict(),
      "| no customer:", (orders["customer"] == "").sum(),
      "| twice:", orders.duplicated("code").sum(),
      "| customers:", sorted(set(orders["customer"])))
print([amount_of(cell) for cell in (135000, 12.345, "20.000", "12.5", "")])
` }, an: ['make.py'], lenh: ['python3 make.py', 'python3 load_month.py'] })] },
  tu: [['DataFrame', 'A table: named columns, each with one type.', 'Một bảng: các cột có tên, mỗi cột một kiểu.'], ['Series', 'One column.', 'Một cột.'], ['index', 'The labels of the rows; often only 0, 1, 2.', 'Nhãn của các hàng; nhiều khi chỉ là 0, 1, 2.', 'chỉ mục'], ['`Int64`', 'Whole numbers that may be missing (`<NA>`).', 'Số nguyên có thể thiếu (`<NA>`).'], ['coerce', 'Turn everything unreadable into “missing”.', 'Biến mọi thứ không đọc được thành “thiếu”.']],
  chot: [['Read codes and doubtful columns as text, then convert yourself.', 'Đọc mã và cột đáng ngờ dưới dạng chữ, rồi tự đổi kiểu.'], ['Say yourself what “missing” means; NA may be a name.', 'Tự nói thế nào là “thiếu”; NA có thể là một cái tên.'], ['Five questions before the first calculation.', 'Năm câu hỏi trước phép tính đầu tiên.'], ['`loc[mask, columns]` for reading and writing.', '`loc[mặt_nạ, cột]` cho cả đọc và ghi.']],
  nguon: [['pandas: read_excel', ['All options.', 'Mọi tuỳ chọn.'], 'https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html'], ['10 minutes to pandas', ['The official tour.', 'Bài dạo một vòng chính thức.'], 'https://pandas.pydata.org/docs/user_guide/10min.html']],
});

const B3 = bai({
  so: '10.3', slug: 'py-10-3-pandas-bien-doi', ten: ['Cleaning and transforming data', 'Làm sạch và biến đổi dữ liệu'],
  h2: ['Group, join and compare months without losing a single dong', 'Gom nhóm, ghép bảng, so các tháng mà không rơi mất đồng nào'],
  moTa: 'Giá trị thiếu: vì sao cột số nguyên thành số thực, điền hay bỏ, groupby lặng lẽ bỏ nhóm thiếu tên; groupby với tên cột rõ ràng; pivot_table cho báo cáo tháng; merge có validate và indicator để không nhân đôi, không rơi; ghi ra Excel có định dạng và không chèn công thức.',
  lead: ['Every step of this lesson can lose money silently: a missing city drops out of the report, a doubled customer doubles his orders. After each step stands therefore the same small question: is the sum still the same?', 'Bước nào trong bài này cũng có thể lặng lẽ làm mất tiền: thành phố bị thiếu thì rơi khỏi báo cáo, khách bị lặp thì đơn của họ nhân đôi. Vì vậy sau mỗi bước đều có một câu hỏi nhỏ giống nhau: tổng có còn như cũ không?'],
  khoi: [
    h('1. Missing values', '1. Giá trị thiếu'),
    chay({ id: '10-3-thieu', tep: { 'missing.py': `
import pandas as pd

orders = pd.DataFrame({"code": ["SM-1", "SM-2", "SM-3", "SM-4"],
                       "city": ["HN", None, "DN", "HN"],
                       "amount": [135_000, 45_000, None, 80_000]})
print(orders["amount"].dtype, orders["amount"].tolist())
print("sum", orders["amount"].sum(), "mean", orders["amount"].mean().round())

# ⟦45,000 are gone|||45.000 biến mất⟧
print(orders.groupby("city")["amount"].sum().to_dict())
print(orders.groupby("city", dropna=False)["amount"].sum().to_dict())
orders["city"] = orders["city"].fillna("unknown")
orders["amount"] = orders["amount"].astype("Int64")
print(orders.groupby("city")["amount"].agg(["sum", "count", "size"]))
` }, lenh: 'python3 missing.py' }),
    ul(['One empty cell turns a column of whole numbers into decimals (`135000.0`), because only decimals know NaN. `Int64` repairs it.', 'Một ô trống biến cả cột số nguyên thành số thực (`135000.0`), vì chỉ số thực mới có NaN. `Int64` chữa được.'],
      ['`sum` and `mean` leave missing values out **without telling you**. `count` counts the present ones, `size` all rows; if they differ, something is missing.', '`sum` và `mean` bỏ qua giá trị thiếu mà **không báo**. `count` đếm số giá trị có mặt, `size` đếm mọi dòng; hai số khác nhau là có thứ bị thiếu.'],
      ['`groupby` drops rows whose group is missing. Here 45,000 dong disappear from the report. Fill the name (`unknown`) or write `dropna=False`.', '`groupby` bỏ các dòng thiếu tên nhóm. Ở đây 45.000 đồng biến khỏi báo cáo. Hãy điền tên (`unknown`) hoặc viết `dropna=False`.'],
      ['DN shows 0, although nobody knows the amount. `sum(min_count=1)` gives “missing” instead if a group has no value at all.', 'DN hiện số 0, dù không ai biết số tiền. `sum(min_count=1)` sẽ cho “thiếu” khi cả nhóm không có giá trị nào.'],
      ['Fill or drop? For a **name** a word is honest. For a **number** 0 is a statement (“nothing was paid”) and the average an invention. If you do not know, leave it missing and count it.', 'Điền hay bỏ? Với một **cái tên** thì điền một chữ là trung thực. Với một **con số** thì số 0 là một lời khẳng định (“chưa trả đồng nào”), còn số trung bình là bịa ra. Không biết thì để thiếu và đếm nó.']),
    h('2. Groups', '2. Gom nhóm'),
    chay({ id: '10-3-nhom', tep: { 'groups.py': `
import pandas as pd

orders = pd.DataFrame({
    "day": pd.to_datetime(["2026-11-30", "2026-12-01", "2026-12-15", "2026-12-31"]),
    "city": ["HN", "HN", "DN", "HN"],
    "amount": [50_000, 135_000, 45_000, 80_000],
    "minutes": [42, 75, 58, 130]})
report = orders.groupby("city", as_index=False).agg(
    orders=("amount", "size"), total=("amount", "sum"),
    late=("minutes", lambda column: (column > 60).sum()))
print(report)
assert report["total"].sum() == orders["amount"].sum()        # ⟦nothing lost|||không rơi mất gì⟧

orders["month"] = orders["day"].dt.strftime("%Y-%m")
table = orders.pivot_table(index="city", columns="month", values="amount",
                           aggfunc="sum", fill_value=0, margins=True)
print(table)
orders["share"] = (orders["amount"] / orders.groupby("city")["amount"]
                   .transform("sum") * 100).round(1)
print(orders["share"].tolist())
` }, lenh: 'python3 groups.py' }),
    p('In `agg` you write `new name=(column, function)`; so the report has the column names that the office knows. `pivot_table` is the pivot of Excel, `margins=True` adds the totals. `transform` gives each row the value of its group, and that is how one calculates shares.', 'Trong `agg` bạn viết `tên_mới=(cột, hàm)`; nhờ vậy báo cáo có đúng những tên cột văn phòng đã quen. `pivot_table` chính là pivot của Excel, `margins=True` thêm dòng và cột tổng. `transform` đưa cho mỗi dòng giá trị của nhóm nó, và người ta tính tỉ lệ bằng cách đó.'),
    h('3. Joining, with a belt', '3. Ghép bảng, có thắt dây an toàn'),
    chay({ id: '10-3-merge', tep: { 'join.py': `
import pandas as pd

orders = pd.DataFrame({"code": ["SM-1", "SM-2", "SM-3"],
                       "customer": ["K01", "K02", "K09"],
                       "amount": [100, 200, 400]})
customers = pd.DataFrame({"customer": ["K01", "K02", "K02"],
                          "name": ["Hoa", "An", "An (new address)"]})

careless = orders.merge(customers, on="customer")
print(careless["amount"].sum(), "instead of", orders["amount"].sum())
try:
    orders.merge(customers, on="customer", how="left", validate="many_to_one")
except pd.errors.MergeError as e:
    print("refused:", str(e).split(";")[0])

print(customers[customers.duplicated("customer", keep=False)].to_dict("records"))
clean = customers.drop_duplicates("customer", keep="last")
joined = orders.merge(clean, on="customer", how="left",
                      validate="many_to_one", indicator=True)
alone = joined.loc[joined["_merge"] == "left_only", ["code", "customer"]]
print(alone.to_dict("records"))
assert joined["amount"].sum() == orders["amount"].sum()
` }, lenh: 'python3 join.py' }),
    ul(['Without options two mistakes overlap: SM-3 has fallen out (no customer K09), SM-2 is there twice (K02 stands twice in the list). 500 looks nearly right, that is the dangerous thing.', 'Không ghi tuỳ chọn thì hai lỗi chồng lên nhau: SM-3 rơi mất (không có khách K09), SM-2 có mặt hai lần (K02 đứng hai lần trong danh sách). Con số 500 trông gần đúng, và đó mới là điều nguy hiểm.'],
      ['**`how="left"`**: every order stays. **`validate="many_to_one"`**: each customer may exist once, otherwise an error. **`indicator=True`**: who has found no partner?', '**`how="left"`**: đơn nào cũng ở lại. **`validate="many_to_one"`**: mỗi khách chỉ được có một lần, không thì báo lỗi. **`indicator=True`**: ai không tìm được cặp?'],
      ['How the kinds of joins work is taught with SQL, see the card. Clean the keys on both sides in the same way first: `K02 ` and `K02` do not find each other. And unlike SQL, pandas joins **missing with missing**: if the list on the right has a row without a key, all orders without a customer get this row. Remove such rows first: `customers.dropna(subset=["customer"])`.', 'Các kiểu ghép hoạt động thế nào thì học bằng SQL, xem thẻ. Hãy làm sạch khoá ở cả hai bên theo cùng một cách trước: `K02 ` và `K02` không tìm thấy nhau. Và khác với SQL, pandas ghép **ô thiếu với ô thiếu**: danh sách bên phải có một dòng trống khoá thì mọi đơn không có khách đều nhận dòng đó. Hãy bỏ các dòng ấy trước: `customers.dropna(subset=["customer"])`.']),
    h('4. Back to Excel', '4. Trở lại Excel'),
    chay({ id: '10-3-excel', tep: { 'write.py': `
import pandas as pd
from openpyxl import load_workbook

report = pd.DataFrame({"code": ["007", "008"], "customer": ["Hoa", "=1+1"],
                       "amount": [135_000, 45_000]})
with pd.ExcelWriter("report.xlsx", engine="openpyxl") as writer:
    report.to_excel(writer, sheet_name="Orders", index=False, freeze_panes=(1, 0))
    sheet = writer.sheets["Orders"]
    for column, width in {"A": 10, "B": 28, "C": 14}.items():
        sheet.column_dimensions[column].width = width
    for row in sheet.iter_rows(min_row=2):
        row[1].data_type = "s"          # ⟦foreign text is no formula|||chữ của người lạ không phải công thức⟧
        row[2].number_format = "#,##0"

back = load_workbook("report.xlsx")["Orders"]
print([(cell.value, cell.data_type) for cell in back[3]], back["C2"].number_format)
` }, lenh: 'python3 write.py' }),
    p('`to_excel` writes a text that begins with `=` as a formula (Lesson 5.7), so set the type for every column with foreign text. For large tables `df.to_csv` or Parquet (`uv add pyarrow`, `df.to_parquet`) is faster and keeps the types; Excel files are for people.', '`to_excel` ghi chuỗi bắt đầu bằng `=` thành công thức (Bài 5.7), vì vậy cột nào chứa chữ của người lạ thì phải đặt kiểu. Bảng lớn thì `df.to_csv` hoặc Parquet (`uv add pyarrow`, `df.to_parquet`) nhanh hơn và giữ được kiểu; tệp Excel là để cho người đọc.'),
    h('5. The same question after each step', '5. Sau mỗi bước, vẫn một câu hỏi'),
    dong([['load', 'nạp'], ['rows and sum', 'số dòng và tổng'], '125 / 9,430,000'], [['clean', 'làm sạch'], ['+ bad pile', '+ chồng hỏng'], ['must add up', 'cộng lại phải khớp']], [['join', 'ghép'], ['rows and sum', 'số dòng và tổng'], ['unchanged', 'không đổi']], [['group', 'gom'], ['sum of the sums', 'tổng của các tổng'], ['unchanged', 'không đổi']]),
    p('Write these comparisons as `assert`, or as an error with a clear sentence, into the program itself. They cost nothing and find the mistakes of next month, when somebody has inserted a customer twice.', 'Hãy viết những phép so này thành `assert`, hoặc thành một lỗi có câu rõ ràng, ngay trong chương trình. Chúng không tốn gì mà tìm ra lỗi của tháng sau, khi có người lỡ thêm một khách hai lần.'),
    js(['`Object.groupBy(rows, …)`', '`groupby(…).agg(…)`', ''], [['`Map` and a loop', '`Map` và một vòng lặp'], '`merge(…, validate=…)`', ''], [['pivot library', 'thư viện pivot'], '`pivot_table`', '']),
    bay(['an average of averages', 'trung bình của các trung bình'], 'Branch A: 1 order, 100,000. Branch B: 99 orders, 10,000 on average. The average of the two averages is 55,000, the real one 10,900. Always calculate from the rows again, or carry sum and number along instead of the average.', 'Chi nhánh A: 1 đơn, 100.000. Chi nhánh B: 99 đơn, trung bình 10.000. Trung bình của hai số trung bình là 55.000, còn số thật là 10.900. Luôn tính lại từ các dòng gốc, hoặc mang theo tổng và số lượng thay vì mang theo số trung bình.'),
    kexau('“The table is anonymous, the names are gone.” Group by street, birthday and amount, and most rows are alone in their group: with one more list the person is found again. The second leak is the pivot in Excel: the office passes on the report, and the complete data lie hidden behind it.\nDefence: publish only groups with at least five members, write values and not a pivot with its source, and delete columns before saving instead of hiding them.', '“Bảng này ẩn danh rồi, đã bỏ tên.” Gom theo đường phố, ngày sinh và số tiền thì phần lớn các dòng đứng một mình trong nhóm: có thêm một danh sách nữa là tìm lại được người. Chỗ rò thứ hai là pivot trong Excel: văn phòng chuyển báo cáo đi, còn dữ liệu đầy đủ nằm ẩn phía sau.\nCách phòng: chỉ công bố nhóm có ít nhất năm phần tử, ghi giá trị chứ đừng ghi pivot kèm nguồn, và xoá cột trước khi lưu thay vì ẩn cột.'),
  ],
  lab: { phut: 40, viec: [
    ['Below are orders and a price list per city. Write `monthly(orders, cities)`: a table with one row per **region** and month, columns `orders`, `total`, `late_percent` (more than 60 minutes, one decimal).', 'Bên dưới là các đơn và danh sách vùng theo thành phố. Viết `monthly(orders, cities)`: bảng mỗi **vùng** và tháng một dòng, các cột `orders`, `total`, `late_percent` (quá 60 phút, một chữ số lẻ).'],
    ['Cities without a region count for `unknown`. A city that stands twice in the list is an error. The sum of the report must be the sum of the orders, checked in the function. A row without a name in the list of cities is ignored (the test data contain one). Orders without `minutes` are refused with an error: `nan > 60` is False, and they would silently count as delivered in time.', 'Thành phố không có vùng thì tính cho `unknown`. Thành phố đứng hai lần trong danh sách là lỗi. Tổng của báo cáo phải bằng tổng của các đơn, kiểm ngay trong hàm. Dòng không có tên trong danh sách thành phố thì bỏ qua (dữ liệu thử có một dòng như vậy). Đơn thiếu `minutes` thì từ chối bằng một lỗi: `nan > 60` là False, và chúng sẽ lặng lẽ được tính là giao đúng giờ.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '10-3-lab', tep: { 'monthly.py': `
import pandas as pd


def monthly(orders: pd.DataFrame, cities: pd.DataFrame) -> pd.DataFrame:
    if orders["minutes"].isna().any():            # ⟦nan > 60 is False: “in time”|||nan > 60 là False: “đúng giờ”⟧
        raise ValueError("orders without minutes: decide what they count as")
    cities = cities.dropna(subset=["city"])       # ⟦missing would match missing|||ô thiếu sẽ khớp với ô thiếu⟧
    joined = orders.merge(cities, on="city", how="left", validate="many_to_one")
    joined["region"] = joined["region"].fillna("unknown")
    joined["month"] = joined["day"].dt.strftime("%Y-%m")
    joined["late"] = joined["minutes"] > 60
    report = joined.groupby(["region", "month"], as_index=False).agg(
        orders=("code", "size"), total=("amount", "sum"),
        late_percent=("late", "mean"))
    report["late_percent"] = (report["late_percent"] * 100).round(1)
    if report["total"].sum() != orders["amount"].sum():
        raise ValueError("money got lost on the way")
    return report


#---
orders = pd.DataFrame({
    "code": ["SM-1", "SM-2", "SM-3", "SM-4", "SM-5"],
    "day": pd.to_datetime(["2026-11-30", "2026-12-01", "2026-12-02",
                           "2026-12-09", "2026-12-24"]),
    "city": ["HN", "HP", "HN", "HUE", None],
    "amount": [50_000, 135_000, 45_000, 80_000, 20_000],
    "minutes": [42, 75, 58, 130, 61]})
cities = pd.DataFrame({"city": ["HN", "HP", "HUE", None],
                       "region": ["north", "north", "centre", "nowhere"]})
print(monthly(orders, cities).to_string(index=False))
try:
    monthly(orders, pd.concat([cities, cities.head(1)]))
except pd.errors.MergeError:
    print("refused: a city stands twice in the list")
try:
    monthly(orders.assign(minutes=[42, 75, None, 130, 61]), cities)
except ValueError as e:
    print("refused:", e)
` }, lenh: 'python3 monthly.py' })] },
  tu: [['aggregate', 'Make one value out of many: sum, count, mean.', 'Biến nhiều giá trị thành một: tổng, đếm, trung bình.', 'tổng hợp'], ['pivot', 'Rows become columns: cities down, months across.', 'Dòng thành cột: thành phố đi xuống, tháng đi ngang.'], ['merge / join', 'Put two tables together by a common key.', 'Ghép hai bảng theo khoá chung.', 'ghép bảng'], ['`validate`', 'Refuses a join that would double rows.', 'Từ chối phép ghép làm nhân đôi dòng.'], ['`transform`', 'Gives each row the value of its group.', 'Đưa cho mỗi dòng giá trị của nhóm nó.']],
  chot: [['Missing groups disappear: fill the name or `dropna=False`.', 'Nhóm thiếu tên sẽ biến mất: hãy điền tên hoặc `dropna=False`.'], ['Every `merge` with `how`, `validate` and a look at who has no partner.', 'Mỗi `merge` đều ghi `how`, `validate`, và xem ai không có cặp.'], ['After each step compare the sum.', 'Sau mỗi bước hãy so tổng.'], ['Never average averages.', 'Đừng lấy trung bình của các trung bình.']],
  nguon: [['pandas: group by', ['Split, apply, combine.', 'Tách, áp dụng, ghép lại.'], 'https://pandas.pydata.org/docs/user_guide/groupby.html'], ['pandas: merge', ['With validate and indicator.', 'Có validate và indicator.'], 'https://pandas.pydata.org/docs/user_guide/merging.html'], ['pandas: missing data', ['NaN, NA and Int64.', 'NaN, NA và Int64.'], 'https://pandas.pydata.org/docs/user_guide/missing_data.html']],
  lien: [[['Joins that multiply rows', 'Phép ghép làm nhân dòng'], ['The same trap in SQL, with pictures, in the course PostgreSQL.', 'Cũng cái bẫy đó trong SQL, có hình, ở khoá PostgreSQL.'], '/courses/postgresql/learn?lessonSlug=postgresql-5-4-cross-join-traps']],
});

const B4 = bai({
  so: '10.4', slug: 'py-10-4-sang-ai', ten: ['Where this leads: FastAPI, RAG and ML/DL', 'Bước tiếp theo: FastAPI, RAG và ML/DL'],
  h2: ['Three doors, and what you already carry in your bag', 'Ba cánh cửa, và thứ bạn đã có sẵn trong túi'],
  moTa: 'Bản đồ: phần nào của khoá này là nền cho khoá nào; một ví dụ nhỏ tìm câu gần nghĩa bằng vector để thấy numpy nằm ở đâu trong AI; notebook hay script, và bẫy thứ tự ô; chọn hướng theo việc mình muốn làm.',
  lead: ['You are three chapters from the end. This lesson is a rest stop: a map of the courses that build on this one, a look under the bonnet of an AI search in fifteen lines, and the tool in which nearly all data work begins, the notebook.', 'Bạn còn cách đích ba chương. Bài này là trạm nghỉ: một tấm bản đồ các khoá dựng tiếp trên khoá này, một cái nhìn dưới nắp máy của tìm kiếm bằng AI trong mười lăm dòng, và công cụ mà hầu như việc dữ liệu nào cũng bắt đầu từ đó: notebook.'],
  khoi: [
    h('1. The map', '1. Bản đồ'),
    bang([['You want to', 'Bạn muốn'], ['Course', 'Khoá'], ['You bring along', 'Bạn mang theo']], [['offer your tools as a web service', 'đưa công cụ của mình thành dịch vụ web'], '[FastAPI](/courses/fastapi)', ['type hints (6.2), Pydantic (4.5), async (9), pytest (7)', 'type hint (6.2), Pydantic (4.5), async (9), pytest (7)']], [['let an AI read and write for you', 'cho AI đọc và viết giúp'], '[LLM Apps](/courses/llm-apps)', ['httpx, retry, limits (8), JSON (5.3), cost control (9.2)', 'httpx, thử lại, hạn mức (8), JSON (5.3), kiểm soát chi phí (9.2)']], [['answer questions from the documents of a company', 'trả lời câu hỏi từ tài liệu của công ty'], '[RAG and Vector Search](/courses/rag-vector-search)', ['files (5), numpy (10.1), a database (10.5)', 'tệp (5), numpy (10.1), cơ sở dữ liệu (10.5)']], [['predict numbers and recognise patterns', 'dự đoán con số, nhận ra khuôn mẫu'], '[Machine Learning](/courses/machine-learning)', ['numpy, pandas, a healthy distrust of data (5.8)', 'numpy, pandas, và thói quen nghi ngờ dữ liệu (5.8)']], [['help a customer on site', 'làm việc ngay tại chỗ khách hàng'], '[Forward Deployed Engineer](/courses/forward-deployed-engineer)', ['nearly everything, above all Chapters 5, 8 and 12', 'gần như tất cả, nhất là Chương 5, 8 và 12']]),
    p('You do not have to choose now. Finish this course with the two projects first: a finished tool that people use counts more in an interview than the beginning of four courses.', 'Chưa cần chọn ngay. Hãy học xong khoá này với hai dự án cuối đã: khi phỏng vấn, một công cụ hoàn chỉnh có người dùng thật đáng giá hơn bốn khoá học dở.'),
    h('2. What does numpy have to do with AI?', '2. numpy thì liên quan gì tới AI?'),
    p('An AI model turns a text into a row of numbers, a **vector**, in such a way that texts with similar meaning get similar rows. Searching by meaning is then only comparing arrows. The vectors below are invented and have three numbers instead of a thousand, so that you can follow:', 'Mô hình AI biến một đoạn chữ thành một dãy số, gọi là **vector**, sao cho các đoạn gần nghĩa thì có dãy số gần nhau. Khi đó tìm theo nghĩa chỉ còn là so các mũi tên. Các vector dưới đây là bịa ra và chỉ có ba con số thay vì một nghìn, để bạn theo dõi được:'),
    chay({ id: '10-4-vector', tep: { 'nearest.py': `
import numpy as np

texts = ["Where is my parcel?", "I want my money back", "The driver was rude"]
vectors = np.array([[0.9, 0.1, 0.2],              # ⟦delivery, money, people|||giao hàng, tiền, con người⟧
                    [0.1, 0.9, 0.3],
                    [0.3, 0.1, 0.9]])
question = np.array([0.2, 0.8, 0.1])              # ⟦“please refund the order”|||“hoàn tiền đơn này giúp tôi”⟧

length = np.linalg.norm(vectors, axis=1) * np.linalg.norm(question)
closeness = vectors @ question / length           # ⟦1 = same direction|||1 = cùng hướng⟧
for index in closeness.argsort()[::-1]:
    print(f"{closeness[index]:.2f}  {texts[index]}")
` }, lenh: 'python3 nearest.py' }),
    p('That is the heart of every RAG system, one line with `@`. The question shares no word with the text it finds. Where real vectors come from, how to search among millions, and why the first hit is often wrong all the same, is the subject of the RAG course.', 'Đó là trái tim của mọi hệ RAG, gói trong một dòng có dấu `@`. Câu hỏi không có chung một từ nào với đoạn nó tìm ra. Vector thật lấy từ đâu, tìm giữa hàng triệu cái thế nào, và vì sao kết quả đầu vẫn hay sai, là chuyện của khoá RAG.'),
    h('3. Notebooks', '3. Notebook'),
    p('`uv run --with jupyter jupyter lab` opens a page on which code, results and notes stand below each other (in VS Code: a file with the ending `.ipynb`). For trying out, looking at data and explaining to others there is nothing better.', '`uv run --with jupyter jupyter lab` mở ra một trang mà mã, kết quả và ghi chú nằm nối nhau (trong VS Code: tệp có đuôi `.ipynb`). Để thử nghiệm, để nhìn dữ liệu và để giải thích cho người khác thì không gì hơn.'),
    hinh(`
 In [1]   price = 100                 you run 1, 2, 3 ...
 In [2]   price = price * 2           ... and then cell 2 once more
 In [3]   print(price)                400, although the page seems to say 200
`, `
 In [1]   price = 100                 bạn chạy 1, 2, 3 ...
 In [2]   price = price * 2           ... rồi lỡ chạy lại ô 2 lần nữa
 In [3]   print(price)                ra 400, dù nhìn trang thì tưởng là 200
`),
    p('The cells keep their variables, and the order in which you clicked is not visible on the page. A result counts only after **Restart and Run All**. And as soon as something has to run every morning, it moves into a `.py` file with functions and tests: notebooks have no `import`, no pytest and no readable differences in git.', 'Các ô giữ lại biến của chúng, còn thứ tự bạn đã bấm thì không hiện trên trang. Kết quả chỉ tính là đúng sau khi **Restart and Run All**. Và hễ thứ gì phải chạy mỗi sáng thì chuyển sang tệp `.py` có hàm và có test: notebook không import được, không có pytest, và xem khác biệt trong git thì không đọc nổi.'),
    bang([['', ''], ['notebook', 'notebook'], ['script or package', 'script hoặc package']], [['first look at a foreign table', 'xem lần đầu một bảng lạ'], ['yes', 'có'], ['', '']], [['a graphic for the meeting', 'biểu đồ cho buổi họp'], ['yes', 'có'], ['', '']], [['the monthly report', 'báo cáo hằng tháng'], ['', ''], ['yes', 'có']], [['anything that somebody else must run', 'bất cứ thứ gì người khác phải chạy'], ['', ''], ['yes', 'có']]),
    bay(['secrets in the output of cells', 'bí mật nằm trong kết quả của ô'], 'A notebook stores the **results** in the file. `df.head()` with real customers, a printed key, an error with a password in the address: all of it goes into git together with the code. Clear the outputs before each commit (`uvx nbstripout file.ipynb`).', 'Notebook lưu cả **kết quả** vào tệp. `df.head()` với khách thật, một cái khoá đã in ra, một lỗi có mật khẩu trong địa chỉ: tất cả đi vào git cùng với mã. Hãy xoá kết quả trước mỗi lần commit (`uvx nbstripout file.ipynb`).'),
    kexau('A foreign notebook is a program, even if it looks like a document. “Trust this notebook?” is therefore a real question: saved outputs can contain active HTML, and Run All runs everything, also the line far to the right that nobody sees. A Jupyter server without a password in the office network is a terminal for everybody.\nDefence: read before Run All, open foreign notebooks in a container or an online service, start Jupyter only on your own computer (the default) and with its token.', 'Notebook của người lạ là một chương trình, dù trông nó như một tài liệu. Vì vậy câu “Tin notebook này không?” là câu hỏi thật: kết quả đã lưu có thể chứa HTML chạy được, còn Run All thì chạy tất cả, kể cả dòng nằm tít bên phải không ai nhìn thấy. Một máy chủ Jupyter không mật khẩu trong mạng văn phòng là một cái terminal mở cho mọi người.\nCách phòng: đọc trước rồi mới Run All, mở notebook lạ trong container hoặc dịch vụ trực tuyến, chỉ chạy Jupyter trên máy của mình (mặc định) và giữ nguyên token của nó.'),
  ],
  lab: { phut: 20, viec: [
    ['Write down which of the five doors fits to what you want to do in a year, and which three lessons of this course you should read again for it.', 'Ghi ra cánh cửa nào trong năm cánh hợp với điều bạn muốn làm sau một năm, và ba bài nào của khoá này bạn nên đọc lại cho nó.'],
    ['Extend `nearest.py` by a function `answer(question, limit)`: it returns the best text, or `None` if even the best is below `limit`. Why is this limit important for a customer?', 'Mở rộng `nearest.py` bằng hàm `answer(question, limit)`: trả về đoạn hợp nhất, hoặc `None` nếu cái hợp nhất vẫn dưới `limit`. Vì sao ngưỡng này quan trọng với khách hàng?'],
  ], dat: ['a question about the weather gets `None` instead of a wrong answer.', 'câu hỏi về thời tiết thì nhận `None` thay vì một câu trả lời sai.'],
  giai: [chay({ id: '10-4-lab', tep: { 'answer.py': `
import numpy as np

texts = ["Where is my parcel?", "I want my money back", "The driver was rude"]
vectors = np.array([[0.9, 0.1, 0.2], [0.1, 0.9, 0.3], [0.3, 0.1, 0.9]])


def answer(question: np.ndarray, limit: float = 0.8) -> str | None:
    length = np.linalg.norm(vectors, axis=1) * np.linalg.norm(question)
    closeness = vectors @ question / length
    best = closeness.argmax()
    return texts[best] if closeness[best] >= limit else None


#---
print(answer(np.array([0.2, 0.8, 0.1])))
print(answer(np.array([0.5, 0.5, 0.5])))          # ⟦“how is the weather?”|||“thời tiết thế nào?”⟧
` }, lenh: 'python3 answer.py' }), p('A wrong answer with a friendly tone costs more trust than an honest “I do not know, I am passing you on”.', 'Một câu trả lời sai mà giọng thân thiện làm mất lòng tin nhiều hơn câu thật thà “tôi không biết, để tôi chuyển cho người khác”.')] },
  tu: [['vector / embedding', 'A row of numbers that stands for the meaning of a text.', 'Dãy số đại diện cho ý nghĩa của một đoạn chữ.'], ['cosine similarity', 'How closely two arrows point in the same direction.', 'Hai mũi tên cùng hướng tới mức nào.', 'độ tương đồng cosin'], ['notebook', 'Code, results and notes in one document.', 'Mã, kết quả và ghi chú trong một tài liệu.'], ['cell', 'A piece of a notebook that is run on its own.', 'Một mẩu của notebook, chạy riêng được.', 'ô']],
  chot: [['First finish the projects, then choose a door.', 'Làm xong dự án đã, rồi hãy chọn cửa.'], ['Searching by meaning is comparing vectors.', 'Tìm theo nghĩa là so các vector.'], ['Notebooks for looking, files for running.', 'Notebook để xem, tệp để chạy.'], ['Restart and Run All before you believe a result.', 'Restart and Run All trước khi tin một kết quả.']],
  nguon: [['uv with Jupyter', ['Several ways, also inside a project.', 'Vài cách, cả trong một dự án.'], 'https://docs.astral.sh/uv/guides/integration/jupyter/'], ['Jupyter: security', ['What “trust” means.', '“Tin tưởng” nghĩa là gì.'], 'https://jupyter-server.readthedocs.io/en/stable/operators/security.html']],
});

export default [B1, B2, B3, B4];
