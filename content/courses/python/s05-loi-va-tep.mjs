/** Chương 5 — Lỗi, context manager và file: 5.1 lỗi, 5.2 with, 5.3 tệp và JSON, 5.4 cấu hình, 5.5 log, 5.6 ngày giờ và re, 5.7 CSV/Excel, 5.8 dữ liệu bẩn, 5.9 lab, 5.10 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import { DOC_TIEN } from './_mau.mjs';

const B1 = bai({
  so: '5.1', slug: 'py-5-1-exception', ten: ['try/except and raising exceptions', 'try/except và tự ném exception'],
  h2: ['An error is a message to somebody: who should read it?', 'Lỗi là một lời nhắn gửi cho ai đó: ai là người nên đọc?'],
  moTa: 'Thứ tự chạy của try, except, else, finally; bắt hẹp và bắt đúng chỗ; vì sao except trần giấu lỗi gõ; raise from và from None; ghi thêm ngữ cảnh bằng add_note; hỏi trước hay thử luôn; một chỗ xử lý ở rìa chương trình, mã thoát và lời báo cho người dùng.',
  lead: ['You have used `try` since the first chapter. Now comes the part that decides whether a program can be trusted at night: which errors you catch, where, and what the person on the other side gets to read.', 'Bạn đã dùng `try` từ chương đầu. Giờ tới phần quyết định một chương trình có tin được lúc nửa đêm hay không: bắt lỗi nào, bắt ở đâu, và người ở đầu bên kia đọc được gì.'],
  khoi: [
    h('1. Four blocks, one order', '1. Bốn khối, một thứ tự'),
    chay({ id: '5-1-thu-tu', tep: { 'order.py': `
def read_weight(text):
    print(f"-- {text!r}")
    try:
        kg = float(text)
    except ValueError as e:
        print("except:", e)
        return None
    else:
        print("else: only when nothing went wrong")
        return kg
    finally:
        print("finally: always, even after a return")


print("result", read_weight("2.5"))
print("result", read_weight("heavy"))
` }, lenh: 'python3 order.py' }),
    ul(['Keep the `try` block **short**: only the line that may fail in the way you expect. The rest belongs into `else`.', 'Giữ khối `try` thật **ngắn**: chỉ dòng có thể lỗi theo kiểu bạn đang chờ. Phần còn lại để ở `else`.'], ['`finally` is for tidying up. In daily work `with` does this better (Lesson 5.2).', '`finally` để dọn dẹp. Việc hằng ngày thì `with` làm tốt hơn (Bài 5.2).']),
    h('2. Catch what you can handle, and nothing else', '2. Bắt thứ mình xử lý được, không bắt gì thêm'),
    chay({ id: '5-1-tran', tep: { 'hidden.py': `
prices = {"tea": 15_000}


def price_bad(name):
    try:
        return pricse[name]          # ⟦a typing mistake|||gõ sai tên biến⟧
    except:                          # ⟦catches everything, also the mistake|||bắt hết, kể cả lỗi gõ sai⟧
        return 0


def price(name):
    try:
        return prices[name]
    except KeyError:
        return 0


print(price_bad("tea"), price("tea"), price("ink"))
` }, lenh: 'python3 hidden.py' }),
    p('The first function gives tea away for free, and nobody hears about it. `except:` and `except Exception: pass` are the most expensive lines in Python. Name the error, and if the answer to “what do I do now?” is “nothing”, do not catch it: let it travel to somebody who knows.', 'Hàm đầu tiên cho không trà mà chẳng ai hay. `except:` và `except Exception: pass` là những dòng đắt nhất trong Python. Hãy gọi đúng tên lỗi, và nếu câu trả lời cho “giờ mình làm gì?” là “không làm gì” thì đừng bắt: cứ để nó đi tới chỗ có người biết xử lý.'),
    bang([['Error', 'Lỗi'], ['What usually helps', 'Thường làm gì'], ['Where to catch it', 'Bắt ở đâu']], [['`ValueError` in one row of a file', '`ValueError` ở một dòng của tệp'], ['note the row, go on', 'ghi lại dòng đó, chạy tiếp'], ['in the loop over the rows', 'trong vòng lặp qua các dòng']], [['`FileNotFoundError` for the input', '`FileNotFoundError` của tệp vào'], ['tell the user the full path, stop', 'báo đường dẫn đầy đủ, dừng'], ['at the edge of the program', 'ở rìa chương trình']], [['`ConnectionError`, timeout', '`ConnectionError`, hết giờ'], ['wait and try again, with a limit (8.2)', 'chờ rồi thử lại, có giới hạn (8.2)'], ['around the one call', 'quanh đúng lời gọi đó']], [['`TypeError`, `NameError`, `AttributeError`', '`TypeError`, `NameError`, `AttributeError`'], ['repair the program', 'sửa chương trình'], ['nowhere', 'không bắt ở đâu cả']]),
    h('3. Raise with a reason, and keep the first cause', '3. Ném lỗi có lý do, và giữ nguyên nhân đầu tiên'),
    chay({ id: '5-1-from', tep: { 'config.py': `
class ConfigError(Exception):
    pass


def port_of(settings):
    try:
        return int(settings["port"])
    except KeyError:
        raise ConfigError("the setting 'port' is missing") from None
    except ValueError as e:
        raise ConfigError(f"port must be a number, got {settings['port']!r}") from e


for settings in ({}, {"port": "80a"}):
    try:
        port_of(settings)
    except ConfigError as e:
        print(e, "| cause:", repr(e.__cause__))
port_of({"port": "80a"})
` }, lenh: 'python3 config.py' }),
    p('`raise … from e` translates an error into the language of your program and still shows the first cause: “The above exception was the direct cause…”. `from None` hides a cause that would only confuse. A good message names three things: what is wrong, **which value**, and what was expected.', '`raise … from e` dịch lỗi sang ngôn ngữ của chương trình bạn mà vẫn cho thấy nguyên nhân đầu tiên: “The above exception was the direct cause…”. `from None` giấu đi một nguyên nhân chỉ làm rối. Lời báo lỗi tốt nêu ba thứ: sai cái gì, **giá trị nào**, và đáng lẽ phải là gì.'),
    chay({ id: '5-1-note', tep: { 'notes.py': `
rows = ["SM-1;15000", "SM-2;12,5", "SM-3;9000"]
for number, row in enumerate(rows, start=1):
    try:
        code, amount = row.split(";")
        int(amount)
    except ValueError as e:
        e.add_note(f"in row {number}: {row}")
        raise
` }, lenh: 'python3 notes.py ⟨3⟩' }),
    p('A plain `raise` inside `except` sends the same error on. `add_note` sticks a note to it on the way, so that the last line of the traceback tells you where in the data to look, not only where in the code.', 'Chỉ viết `raise` trong `except` là cho chính lỗi đó đi tiếp. `add_note` dán thêm một mẩu giấy lên nó giữa đường, nhờ vậy dòng cuối của traceback chỉ ra chỗ trong dữ liệu, chứ không chỉ chỗ trong mã.'),
    h('4. Ask first, or just try?', '4. Hỏi trước, hay cứ thử?'),
    p('In JavaScript you often check first. Python prefers to try: between “does the file exist?” and “open it” somebody can delete the file, and the `try` is needed anyway. Ask first when the check is cheap and the case is normal (`if name in prices`), try when the outside world is involved.', 'Trong JavaScript bạn hay kiểm trước. Python thích thử luôn: giữa lúc hỏi “tệp có tồn tại không?” và lúc “mở nó ra” vẫn có thể có người xoá tệp, và đằng nào cũng cần `try`. Kiểm trước khi phép kiểm rẻ và ca đó là bình thường (`if name in prices`), thử luôn khi có dính tới bên ngoài.'),
    h('5. One place at the edge', '5. Một chỗ duy nhất ở rìa'),
    chay({ id: '5-1-ria', tep: { 'report.py': `
import sys


class InputError(Exception):
    """⟦something the user can correct|||thứ mà người dùng tự sửa được⟧"""


def total(path):
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        raise InputError(f"file not found: {path}") from None
    return sum(int(line) for line in text.split())


def main():
    if len(sys.argv) != 2:
        raise InputError("usage: python3 report.py FILE")
    print("total:", total(sys.argv[1]))


if __name__ == "__main__":
    try:
        main()
    except InputError as e:
        sys.exit(f"error: {e}")
`, 'day.txt': `
120
80
` }, an: ['day.txt'], lenh: ['python3 report.py day.txt', 'python3 report.py dai.txt; echo "exit code $?"'], win: 'python report.py dai.txt; echo $LASTEXITCODE' }),
    p('Errors that the user can correct become one clear line and exit code 1. Every other error keeps its traceback, because it is meant for you. The functions in the middle contain no `print` and no `sys.exit`, so they can be tested and used elsewhere.', 'Lỗi mà người dùng tự sửa được thì thành một dòng rõ ràng và mã thoát 1. Mọi lỗi khác giữ nguyên traceback, vì nó dành cho bạn. Các hàm ở giữa không có `print` hay `sys.exit`, nên thử được và dùng lại được ở nơi khác.'),
    js(['`try { } catch (e) { }`', '`try: … except ValueError as e:`', ['Always with a name.', 'Luôn kèm tên lỗi.']], ['`throw new Error("x", { cause: e })`', '`raise ConfigError("x") from e`', ''], ['`if (e instanceof RangeError)`', '`except (ValueError, KeyError) as e:`', ['Several names in a tuple.', 'Nhiều tên thì đặt trong tuple.']], ['`finally { }`', '`finally:`', ['Prefer `with`.', 'Nên dùng `with`.']], [['no counterpart', 'không có'], '`else:`', ['Runs when nothing was raised.', 'Chạy khi không có lỗi nào.']]),
    bay(['a value instead of an error', 'trả về giá trị thay vì báo lỗi'], 'Functions that return `-1`, `""` or `False` for a failure move the problem to the caller, who forgets the check. Return `None` only when “not there” is a normal answer; otherwise raise.', 'Hàm trả về `-1`, `""` hay `False` khi thất bại là đẩy vấn đề sang nơi gọi, mà nơi gọi thì quên kiểm. Chỉ trả `None` khi “không có” là câu trả lời bình thường; còn lại thì ném lỗi.'),
    kexau('Two gifts for an attacker. First: `except Exception: allowed = True`, or simply `pass` around a check of rights. If the check crashes, the door stands open, and an attacker looks for inputs that make it crash. Second: the full traceback on a web page, with paths, table names and sometimes a password in the text of the error.\nDefence: checks of rights fail closed, an error means no. Strangers get “something went wrong, number 4711”, the details go to the log under this number.', 'Hai món quà cho kẻ tấn công. Một: `except Exception: allowed = True`, hoặc chỉ `pass` quanh phép kiểm quyền. Phép kiểm sập là cửa mở toang, và kẻ tấn công đi tìm đúng những đầu vào làm nó sập. Hai: nguyên cả traceback hiện trên trang web, kèm đường dẫn, tên bảng, đôi khi cả mật khẩu nằm trong lời báo lỗi.\nCách phòng: phép kiểm quyền hỏng thì phải là không cho. Người lạ chỉ nhận câu “có lỗi, mã số 4711”, chi tiết nằm trong log dưới mã số đó.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `load(lines)` for lines such as `SM-1;15000`. It returns `(orders, problems)`: a dict code → amount and a list of texts such as `line 3: amount must be a number, got \'abc\'`.', 'Viết `load(lines)` cho các dòng kiểu `SM-1;15000`. Hàm trả về `(orders, problems)`: dict mã → số tiền, và list các câu như `line 3: amount must be a number, got \'abc\'`.'],
    ['A helper `parse(line)` raises `RowError`, an exception of your own, with the messages `needs code;amount` and `amount must be a number, got …`. Keep the first cause with `from`.', 'Hàm phụ `parse(line)` ném `RowError`, ngoại lệ của riêng bạn, với các câu `needs code;amount` và `amount must be a number, got …`. Giữ nguyên nhân đầu tiên bằng `from`.'],
    ['`load` catches only `RowError`. Prove it: a line that is `None` must stop the program.', '`load` chỉ bắt `RowError`. Hãy chứng minh: dòng là `None` phải làm chương trình dừng.'],
  ], dat: ['you get the output below, and the word `Exception` appears only in the class line.', 'ra đúng kết quả bên dưới, và chữ `Exception` chỉ xuất hiện ở dòng khai báo lớp.'],
  giai: [chay({ id: '5-1-lab', tep: { 'load.py': `
class RowError(Exception):
    pass


def parse(line):
    parts = line.split(";")
    if len(parts) != 2:
        raise RowError("needs code;amount")
    code, amount = parts
    try:
        return code.strip(), int(amount)
    except ValueError as e:
        raise RowError(f"amount must be a number, got {amount!r}") from e


def load(lines):
    orders, problems = {}, []
    for number, line in enumerate(lines, start=1):
        try:
            code, amount = parse(line)
        except RowError as e:
            problems.append(f"line {number}: {e}")
        else:
            orders[code] = amount
    return orders, problems


#---
print(load(["SM-1;15000", "SM-2", "SM-3;abc", " SM-4 ; 9000"]))
try:
    load(["SM-1;5", None])
except AttributeError as e:
    print("a bug is not hidden:", e)
` }, lenh: 'python3 load.py' })] },
  tu: [['raise', 'To report an error and leave the function.', 'Báo lỗi rồi rời khỏi hàm.', 'ném lỗi'], ['exception chaining', '`raise … from e`: the new error keeps the first cause.', '`raise … from e`: lỗi mới giữ lại nguyên nhân đầu tiên.', 'nối nguyên nhân'], ['bare except', '`except:` without a name; catches also your own mistakes.', '`except:` không kèm tên; bắt cả lỗi của chính bạn.'], ['fail closed', 'When a check breaks, the answer is no.', 'Phép kiểm hỏng thì câu trả lời là không.'], ['EAFP', '“Easier to ask forgiveness than permission”: try, then handle the error.', '“Xin lỗi dễ hơn xin phép”: cứ thử, có lỗi thì xử lý.']],
  chot: [['Short `try`, named errors, no empty `except`.', '`try` ngắn, gọi tên lỗi, không để `except` trống.'], ['`raise … from e` translates and keeps the cause.', '`raise … from e` vừa dịch lỗi vừa giữ nguyên nhân.'], ['Catch in the loop what concerns one row, at the edge what concerns the program.', 'Lỗi của một dòng thì bắt trong vòng lặp, lỗi của cả chương trình thì bắt ở rìa.'], ['Users get one clear line, you get the traceback.', 'Người dùng nhận một dòng rõ ràng, bạn nhận traceback.']],
  nguon: [['Errors and Exceptions', ['Tutorial chapter 8.', 'Chương 8 của tài liệu nhập môn.'], 'https://docs.python.org/3/tutorial/errors.html'], ['Built-in Exceptions', ['The family tree of all errors.', 'Cây họ hàng của mọi loại lỗi.'], 'https://docs.python.org/3/library/exceptions.html']],
  lien: [[['Reading long tracebacks', 'Đọc traceback dài'], ['Nested exceptions in real cases, in the debugging course.', 'Ngoại lệ lồng nhau trong ca thật, ở khoá Debug có phương pháp.'], '/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-4-python']],
});

const B2 = bai({
  so: '5.2', slug: 'py-5-2-context-manager', ten: ['Context managers and the with statement', 'Context manager và câu lệnh with'],
  h2: ['Whatever you open, somebody has to close, also when it burns', 'Mở cái gì ra thì phải có người đóng lại, kể cả lúc đang cháy'],
  moTa: 'with đóng tệp cả khi có lỗi; nhiều tài nguyên trong một with; tự viết bằng @contextmanager: đo giờ, đổi thư mục; ghi tệp kiểu hoặc trọn vẹn hoặc không gì; __enter__ và __exit__; suppress; mỗi thứ với tương ứng bên JavaScript.',
  lead: ['A file, a network connection, a lock, a transaction: all of them must be given back. `with` guarantees it. Writing your own takes six lines, and one of them protects reports from being half written.', 'Tệp, kết nối mạng, ổ khoá, giao dịch: cái nào cũng phải trả lại. `with` bảo đảm chuyện đó. Tự viết một cái chỉ mất sáu dòng, và có một cái giữ cho báo cáo không bao giờ bị ghi dở.'],
  khoi: [
    h('1. What with promises', '1. with hứa điều gì'),
    chay({ id: '5-2-dong', tep: { 'closing.py': `
try:
    with open("day.txt", encoding="utf-8") as f:
        print("inside, closed:", f.closed)
        print(int(f.read()))
except ValueError as e:
    print("error:", e)
print("outside, closed:", f.closed)
`, 'day.txt': `
12 orders
` }, an: ['day.txt'], lenh: 'python3 closing.py' }),
    p('The block was left by an error, and the file is closed all the same. The same holds for `return` and `break`. Without `with` an open file stays open until Python tidies up some day; on Windows nobody else can rename or delete it in the meantime, and written text may still lie in the memory.', 'Khối bị rời đi vì lỗi, vậy mà tệp vẫn được đóng. Với `return` và `break` cũng vậy. Không có `with` thì tệp cứ mở cho tới khi Python dọn dẹp vào lúc nào đó; trên Windows, trong lúc ấy không ai đổi tên hay xoá được nó, và phần chữ đã ghi có khi còn nằm trong bộ nhớ.'),
    dong([['enter', 'vào'], ['open, start, lock', 'mở, bắt đầu, khoá'], ['gives the value behind `as`', 'đưa ra giá trị sau `as`']], [['block', 'khối'], ['your code', 'mã của bạn'], ['may fail', 'có thể lỗi']], [['exit', 'ra'], ['close, stop, unlock', 'đóng, dừng, mở khoá'], ['always', 'luôn luôn chạy']]),
    h('2. Write your own', '2. Tự viết một cái'),
    chay({ id: '5-2-tu-viet', tep: { 'timing.py': `
from contextlib import contextmanager
from time import perf_counter, sleep


@contextmanager
def step(name):
    print(f"[{name}] start")
    began = perf_counter()
    try:
        yield                              # ⟦here the block of the with runs|||khối with chạy ở đây⟧
    finally:
        print(f"[{name}] {perf_counter() - began:.1f} s")


with step("read"):
    sleep(0.1)
with step("calculate"):
    1 / 0
` }, lenh: 'python3 timing.py' }),
    p('A generator with exactly one `yield`: everything above it is “enter”, everything below it is “exit”. The `try`/`finally` around the `yield` is not decoration: an error in the block is thrown in at the `yield`, and without `finally` the lines below it would be skipped.', 'Một generator có đúng một `yield`: mọi thứ phía trên là “vào”, mọi thứ phía dưới là “ra”. `try`/`finally` quanh `yield` không phải để trang trí: lỗi trong khối được ném vào đúng chỗ `yield`, và thiếu `finally` thì các dòng bên dưới bị bỏ qua.'),
    h('3. A file is either complete or not there', '3. Tệp hoặc trọn vẹn, hoặc không có'),
    p('The report is written every morning at 7. One day the program dies in the middle, and the boss opens a file with half of the rows. It looks normal. This is worse than no file at all.', 'Báo cáo được ghi mỗi sáng lúc 7 giờ. Một hôm chương trình chết giữa chừng, và sếp mở ra tệp chỉ có một nửa số dòng. Nhìn vẫn bình thường. Như vậy còn tệ hơn là không có tệp.'),
    chay({ id: '5-2-tron', tep: { 'atomic.py': `
import os
from contextlib import contextmanager


@contextmanager
def whole_file(path):
    """⟦write to a neighbour first, take over the name only at the end|||ghi vào tệp bên cạnh trước, tới cuối mới nhận tên thật⟧"""
    draft = path + ".part"
    with open(draft, "w", encoding="utf-8") as f:
        yield f
    os.replace(draft, path)       # ⟦reached only without an error|||chỉ tới được đây khi không có lỗi⟧


with whole_file("report.txt") as f:
    f.write("yesterday: 12 orders\\n")
try:
    with whole_file("report.txt") as f:
        f.write("today: 5 or")
        raise ConnectionError("network gone")
except ConnectionError as e:
    print("failed:", e)
with open("report.txt", encoding="utf-8") as f:
    print("the reader still sees:", f.read().strip())
print(sorted(name for name in os.listdir() if name.startswith("report")))
` }, lenh: 'python3 atomic.py' }),
    p('`os.replace` swaps the name in one step: whoever opens `report.txt` sees either the old file or the new one, never something in between. Here there is no `try`/`finally` around the `yield` on purpose: after an error the replacing must **not** happen. The `.part` file stays there and shows what went wrong.', '`os.replace` đổi tên trong một bước: ai mở `report.txt` cũng thấy hoặc tệp cũ hoặc tệp mới, không bao giờ thấy thứ dở dang. Ở đây cố ý không có `try`/`finally` quanh `yield`: có lỗi thì **không được** thay tệp. Tệp `.part` nằm lại và cho thấy chuyện gì đã xảy ra.'),
    h('4. Several at once, and ready-made ones', '4. Nhiều cái một lúc, và những cái có sẵn'),
    chay({ id: '5-2-san', tep: { 'copy_upper.py': `
import os
from contextlib import suppress
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    a, b = os.path.join(folder, "a.txt"), os.path.join(folder, "b.txt")
    with open(a, "w", encoding="utf-8") as f:
        f.write("trà\\nbánh\\n")
    with open(a, encoding="utf-8") as src, open(b, "w", encoding="utf-8") as dst:
        for line in src:
            dst.write(line.upper())
    with open(b, encoding="utf-8") as f:
        print(f.read().split())
print("folder is gone:", not os.path.exists(folder))

with suppress(FileNotFoundError):          # ⟦exactly this error is fine here|||đúng lỗi này thì ở đây không sao⟧
    os.remove("does-not-exist.txt")
` }, lenh: 'python3 copy_upper.py' }),
    p('A class can be a context manager, too: `__enter__` returns the value for `as`, `__exit__` tidies up. You read this in libraries; for your own needs the generator form is shorter. Coming up: `with` for database transactions (10.5) and `async with` for HTTP clients (Chapter 9).', 'Class cũng làm context manager được: `__enter__` trả về giá trị cho `as`, `__exit__` dọn dẹp. Bạn sẽ gặp trong thư viện; còn nhu cầu của mình thì viết kiểu generator ngắn hơn. Sắp gặp: `with` cho giao dịch cơ sở dữ liệu (10.5) và `async with` cho HTTP client (Chương 9).'),
    js([['`try { } finally { f.close() }`', '`try { } finally { f.close() }`'], '`with open(p) as f:`', ''], ['`using f = open(p)`', '`with open(p) as f:`', ['`using` is the young counterpart in TypeScript and new JavaScript.', '`using` là thứ tương ứng, còn mới, trong TypeScript và JavaScript đời mới.']], ['`fs.renameSync(tmp, p)`', '`os.replace(tmp, p)`', ['Also replaces an existing file on Windows.', 'Thay được cả tệp đang có trên Windows.']]),
    bay(['using the file after the block', 'dùng tệp sau khi ra khỏi khối'], 'A generator that reads lazily and is returned out of the `with` meets a closed file: `ValueError: I/O operation on closed file`. Either read everything inside the block, or put the `with` into the generator (Lesson 3.4).', 'Generator đọc lười mà trả ra ngoài khối `with` thì gặp tệp đã đóng: `ValueError: I/O operation on closed file`. Hoặc đọc hết trong khối, hoặc đặt `with` vào bên trong generator (Bài 3.4).'),
  ],
  lab: { phut: 25, viec: [
    ['Write the context manager `working_in(folder)`: inside the block `os.getcwd()` is this folder, afterwards the old one again, also after an error.', 'Viết context manager `working_in(folder)`: trong khối thì `os.getcwd()` là thư mục này, ra ngoài thì trở về thư mục cũ, kể cả khi có lỗi.'],
    ['Extend `whole_file` from the lesson: after an error the `.part` file is deleted.', 'Mở rộng `whole_file` trong bài: có lỗi thì xoá luôn tệp `.part`.'],
  ], dat: ['you get the output below: the old report survives, and no `.part` file is left.', 'ra đúng kết quả bên dưới: báo cáo cũ còn nguyên, và không sót tệp `.part` nào.'],
  giai: [chay({ id: '5-2-lab', tep: { 'tools.py': `
import os
from contextlib import contextmanager


@contextmanager
def working_in(folder):
    before = os.getcwd()
    os.chdir(folder)
    try:
        yield
    finally:
        os.chdir(before)


@contextmanager
def whole_file(path):
    draft = path + ".part"
    try:
        with open(draft, "w", encoding="utf-8") as f:
            yield f
    except BaseException:          # ⟦also Ctrl+C|||kể cả Ctrl+C⟧
        os.remove(draft)
        raise
    os.replace(draft, path)


#---
os.mkdir("out")
start = os.getcwd()
with working_in("out"):
    with whole_file("report.txt") as f:
        f.write("good")
try:
    with working_in("out"):
        with whole_file("report.txt") as f:
            f.write("ba")
            raise ValueError("stop")
except ValueError:
    pass
print("back home:", os.getcwd() == start)
print(os.listdir("out"))
with open(os.path.join("out", "report.txt"), encoding="utf-8") as f:
    print(f.read())
` }, lenh: 'python3 tools.py' }), p('`except BaseException` is right here, because the error is sent on with `raise`: nothing is hidden, only tidied up.', 'Ở đây `except BaseException` là đúng, vì lỗi được cho đi tiếp bằng `raise`: không giấu gì, chỉ dọn dẹp.'), p('For `working_in` the standard library has a finished version since Python 3.11: `with contextlib.chdir("out"):`. Use it in real programs; you wrote your own to see how it works.', 'Với `working_in` thì thư viện chuẩn đã có sẵn từ Python 3.11: `with contextlib.chdir("out"):`. Trong chương trình thật hãy dùng nó; bạn tự viết là để hiểu cách nó chạy.')] },
  tu: [['context manager', 'An object with an “enter” and an “exit” that `with` calls.', 'Đối tượng có phần “vào” và phần “ra” để `with` gọi.'], ['resource', 'Something that must be given back: file, connection, lock.', 'Thứ phải trả lại: tệp, kết nối, ổ khoá.', 'tài nguyên'], ['atomic', 'Happens completely or not at all.', 'Xảy ra trọn vẹn hoặc không xảy ra.', 'nguyên tử'], ['suppress', 'Ignores exactly the named error.', 'Bỏ qua đúng lỗi được nêu tên.']],
  chot: [['`with` closes, whatever happens in the block.', '`with` luôn đóng, bất kể trong khối xảy ra gì.'], ['One generator with one `yield` is a context manager.', 'Một generator có một `yield` là đủ thành context manager.'], ['Tidying up belongs into `finally`, taking over the result behind the block.', 'Dọn dẹp thì để trong `finally`, nhận kết quả thì để sau khối.'], ['Write to a neighbour file, then `os.replace`.', 'Ghi vào tệp bên cạnh, rồi `os.replace`.']],
  nguon: [['contextlib', ['contextmanager, suppress and more.', 'contextmanager, suppress và những cái khác.'], 'https://docs.python.org/3/library/contextlib.html'], ['os.replace', ['Renaming in one step.', 'Đổi tên trong một bước.'], 'https://docs.python.org/3/library/os.html#os.replace']],
});

const B3 = bai({
  so: '5.3', slug: 'py-5-3-file-json', ten: ['Reading files and working with JSON', 'Đọc file và làm việc với JSON'],
  h2: ['Paths, letters and structures: three things a file can get wrong', 'Đường dẫn, chữ và cấu trúc: ba thứ một cái tệp có thể sai'],
  moTa: 'pathlib thay cho ghép chuỗi đường dẫn; đi qua cả thư mục; đọc trọn hay đọc từng dòng; mã hoá UTF-8, chữ Việt thành ký tự lạ và cách nhận ra; json.load, dumps có dấu, giới hạn của JSON; JSON Lines; chặn đường dẫn thoát ra ngoài thư mục.',
  lead: ['Most automation begins with a folder that somebody fills by hand. This lesson makes reading it boring in the best sense: the right folder on every computer, the right letters on every screen, and a clear word when the content is broken.', 'Phần lớn việc tự động hoá bắt đầu từ một thư mục do người ta bỏ tệp vào bằng tay. Bài này làm cho việc đọc nó trở nên nhàm chán theo nghĩa tốt nhất: đúng thư mục trên mọi máy, đúng chữ trên mọi màn hình, và một lời rõ ràng khi nội dung bị hỏng.'],
  khoi: [
    h('1. Paths are objects', '1. Đường dẫn là đối tượng'),
    chay({ id: '5-3-path', tep: { 'paths.py': `
from pathlib import Path

inbox = Path("inbox")
(inbox / "2026-12").mkdir(parents=True, exist_ok=True)
file = inbox / "2026-12" / "hn.csv"
file.write_text("code;city\\nSM-1;Hà Nội\\n", encoding="utf-8")
(inbox / "readme.txt").write_text("hello", encoding="utf-8")

print(file.as_posix(), "|", file.name, file.stem, file.suffix, file.parent.name)
print(file.exists(), file.is_dir(), file.stat().st_size > 0)
for path in sorted(inbox.rglob("*.csv")):      # ⟦all subfolders|||mọi thư mục con⟧
    print(path.relative_to(inbox).as_posix())
print(file.with_suffix(".json").name, file.with_name("dn.csv").name)
` }, lenh: 'python3 paths.py' }),
    ul(['The slash `/` joins parts and works on every system; Windows shows `\\` when printing.', 'Dấu `/` nối các phần và chạy trên mọi hệ điều hành; trên Windows thì in ra dấu `\\`.'], ['A path such as `Path("inbox")` starts in the folder in which the program was **started**, not where the script lies. For files next to the script use `Path(__file__).parent / "inbox"`. This difference is the most frequent reason why a nightly job “cannot find the file”.', 'Đường dẫn như `Path("inbox")` tính từ thư mục mà chương trình được **khởi động**, không phải nơi đặt script. Tệp nằm cạnh script thì dùng `Path(__file__).parent / "inbox"`. Khác biệt này là lý do hay gặp nhất khiến việc chạy đêm “không tìm thấy tệp”.'], ['The order of `rglob` and `glob` is not guaranteed and may differ on another computer. Always `sorted`.', 'Thứ tự của `rglob` và `glob` không được bảo đảm, sang máy khác có thể khác. Luôn dùng `sorted`.']),
    h('2. Whole or line by line', '2. Đọc trọn hay từng dòng'),
    bang([['Size', 'Kích thước'], ['Write', 'Viết'], ['Memory', 'Bộ nhớ']], [['small, up to some MB', 'nhỏ, tới vài MB'], '`text = path.read_text(encoding="utf-8")`', ['the whole file', 'cả tệp']], [['large', 'lớn'], '`with path.open(encoding="utf-8") as f:` + `for line in f:`', ['one line', 'một dòng']], [['pictures, zip, Excel', 'ảnh, zip, Excel'], '`path.read_bytes()`', ['the whole file, without letters', 'cả tệp, không có khái niệm chữ']]),
    p('Modes of `open`: `"r"` read (standard), `"w"` write and **delete the old content at once**, `"a"` add at the end, `"x"` write only if the file does not exist yet.', 'Chế độ của `open`: `"r"` đọc (mặc định), `"w"` ghi và **xoá nội dung cũ ngay lập tức**, `"a"` ghi nối vào cuối, `"x"` chỉ ghi khi tệp chưa tồn tại.'),
    h('3. Letters are numbers, and somebody chose the table', '3. Chữ là con số, và có người đã chọn bảng mã'),
    chay({ id: '5-3-ma-hoa', tep: { 'letters.py': `
data = "Lê Thị Hoa".encode("utf-8")
print(len("Lê Thị Hoa"), "letters,", len(data), "bytes")
print(data.decode("cp1252", errors="replace"))      # ⟦read with the wrong table|||đọc bằng sai bảng mã⟧
try:
    "Lê Thị Hoa".encode("cp1252")
except UnicodeEncodeError as e:
    print(type(e).__name__, "for", e.object[e.start])
try:
    "Hà Nội".encode("cp1258", errors="replace").decode("utf-8")
except UnicodeDecodeError as e:
    print(e)
` }, lenh: 'python3 letters.py' }),
    ul(['`LÃª Thá»‹ Hoa` means: the file **is** UTF-8, but was read with a Western table. Read it again with `encoding="utf-8"`; do not repair the letters by hand.', 'Thấy `LÃª Thá»‹ Hoa` nghĩa là: tệp **đúng là** UTF-8 nhưng bị đọc bằng bảng mã Tây Âu. Đọc lại bằng `encoding="utf-8"`, đừng sửa từng chữ bằng tay.'], ['`UnicodeDecodeError` means the opposite: the file is **not** UTF-8. Old Windows programs in Vietnam wrote `cp1258`, `TCVN3` or `VNI`.', '`UnicodeDecodeError` thì ngược lại: tệp **không phải** UTF-8. Phần mềm Windows cũ ở Việt Nam hay ghi `cp1258`, `TCVN3` hoặc `VNI`.'], ['Write `encoding="utf-8"` always. Since Python 3.15 it is the standard everywhere, but with 3.14 and older on Windows the table of the system is used, and the program that worked on your Mac destroys the names there.', 'Lúc nào cũng viết `encoding="utf-8"`. Từ Python 3.15 nó là mặc định ở mọi nơi, nhưng với 3.14 trở về trước trên Windows thì dùng bảng mã của hệ thống, và chương trình chạy tốt trên Mac của bạn sẽ làm hỏng tên người ở đó.']),
    h('4. JSON', '4. JSON'),
    chay({ id: '5-3-json', tep: { 'orders_json.py': `
import json
from datetime import date
from pathlib import Path

orders = [{"code": "SM-1", "customer": "Lê Thị Hoa", "paid": True, "note": None}]
Path("orders.json").write_text(
    json.dumps(orders, ensure_ascii=False, indent=2), encoding="utf-8")
print(Path("orders.json").read_text(encoding="utf-8"))
print(json.loads(Path("orders.json").read_text(encoding="utf-8")) == orders)

print(json.dumps({7: "seven", "city": ("HN", "DN")}))          # ⟦int key, tuple|||khoá số, tuple⟧
print(json.dumps({"day": date(2026, 12, 23)}, default=str))
try:
    json.loads('{"code": "SM-1", "amount": 15.000,}')
except json.JSONDecodeError as e:
    print(f"line {e.lineno}, column {e.colno}: {e.msg}")
` }, lenh: 'python3 orders_json.py' }),
    ul(['`ensure_ascii=False` keeps Vietnamese letters readable; without it the file is full of `\\u1ecb`.', '`ensure_ascii=False` giữ chữ Việt đọc được; thiếu nó thì tệp đầy những `\\u1ecb`.'], ['JSON knows no dates, no `Decimal`, no sets, no tuples, and only text keys: `{7: …}` comes back as `{"7": …}`. What must keep its type goes through a Pydantic model (Lesson 4.5).', 'JSON không có ngày, không có `Decimal`, không có set, không có tuple, và khoá chỉ là chuỗi: `{7: …}` đọc lại thành `{"7": …}`. Thứ gì phải giữ đúng kiểu thì cho đi qua model Pydantic (Bài 4.5).'], ['A number such as `15.000` in JSON is 15.0, a point is always a decimal point there. Amounts belong into JSON as whole numbers.', 'Con số `15.000` trong JSON là 15.0, vì ở đó dấu chấm luôn là dấu thập phân. Số tiền thì ghi vào JSON dạng số nguyên.'], ['`json.load(f)` reads from an open file, `json.loads(text)` from a text; `dump` and `dumps` write in the same way.', '`json.load(f)` đọc từ tệp đang mở, `json.loads(chuỗi)` đọc từ chuỗi; `dump` và `dumps` ghi tương tự.']),
    h('5. One JSON per line', '5. Mỗi dòng một JSON'),
    chay({ id: '5-3-jsonl', tep: { 'events.py': `
import json
from pathlib import Path

log = Path("events.jsonl")
for event in ({"order": "SM-1", "to": "picked"}, {"order": "SM-2", "to": "failed"}):
    with log.open("a", encoding="utf-8") as f:          # ⟦"a": add at the end|||"a": ghi nối vào cuối⟧
        f.write(json.dumps(event, ensure_ascii=False) + "\\n")
with log.open("a", encoding="utf-8") as f:
    f.write('{"order": "SM-3", "to"')                    # ⟦the program died here|||chương trình chết ở đây⟧

good = 0
with log.open(encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        try:
            json.loads(line)
            good += 1
        except json.JSONDecodeError:
            print("line", number, "is broken, the others are fine")
print(good, "events")
` }, lenh: 'python3 events.py' }),
    p('A normal JSON file has to be read and written as a whole, and one missing bracket makes all of it useless. JSON Lines grows line by line, survives a crash, and can be larger than the memory. Logs, exports and the training data of AI models use it.', 'Tệp JSON thường phải đọc và ghi trọn vẹn, và thiếu một dấu ngoặc là hỏng tất cả. JSON Lines thì dài thêm từng dòng, chương trình sập vẫn còn dùng được, và có thể lớn hơn bộ nhớ. Log, dữ liệu xuất và dữ liệu huấn luyện mô hình AI đều dùng dạng này.'),
    js(['`path.join(a, b)`', '`Path(a) / b`', ''], ['`fs.readFileSync(p, "utf8")`', '`Path(p).read_text(encoding="utf-8")`', ''], ['`fs.readdirSync(d)`', '`sorted(Path(d).iterdir())`', ['Paths, not names.', 'Trả về đường dẫn, không phải tên.']], ['`import.meta.dirname`', '`Path(__file__).parent`', ''], ['`JSON.parse(s)`', '`json.loads(s)`', ''], ['`JSON.stringify(x, null, 2)`', '`json.dumps(x, indent=2, ensure_ascii=False)`', ['An unknown type is an error, not `{}`.', 'Gặp kiểu lạ thì báo lỗi, không ra `{}`.']]),
    kexau('A program saves uploads under the name that the customer sends: `Path("uploads") / name`. The name `../../.ssh/authorized_keys` leaves the folder, and an absolute name such as `/etc/passwd` even replaces it completely. This hole is called path traversal.\nDefence: do not use foreign names at all, make your own (a number, a hash) and store the original name as text. If you must: resolve the path and check `target.is_relative_to(folder)`.', 'Một chương trình lưu tệp tải lên theo đúng cái tên khách gửi: `Path("uploads") / name`. Tên `../../.ssh/authorized_keys` thoát ra khỏi thư mục, còn tên tuyệt đối như `/etc/passwd` thì thay luôn cả đường dẫn. Lỗ hổng này gọi là path traversal.\nCách phòng: đừng dùng tên của người lạ, hãy tự đặt tên (một con số, một mã băm) rồi lưu tên gốc dưới dạng chữ. Bắt buộc phải dùng thì đổi về đường dẫn thật rồi kiểm `target.is_relative_to(folder)`.'),
    chay({ id: '5-3-thoat', tep: { 'safe.py': `
from pathlib import Path

folder = Path("uploads").resolve()
names = ["photo.jpg", "../../.ssh/authorized_keys", "/etc/passwd", "a/../b.txt"]
for name in names:
    target = (folder / name).resolve()
    print(f"{name:28} inside: {target.is_relative_to(folder)}")
` }, lenh: 'python3 safe.py' }),
  ],
  lab: { phut: 35, viec: [
    ['Write `collect(folder)`: it reads all `*.jsonl` files of the folder and its subfolders in alphabetical order and returns `(events, problems)`. Every event gets the additional key `"file"` with the name of its file.', 'Viết `collect(folder)`: đọc mọi tệp `*.jsonl` trong thư mục và các thư mục con theo thứ tự chữ cái, trả về `(events, problems)`. Mỗi sự kiện có thêm khoá `"file"` là tên tệp chứa nó.'],
    ['Empty lines are ignored. A broken line becomes a text `hn.jsonl line 2: …` in `problems`, with the message of `json`. A line that is valid JSON but no object is a problem, too: `not an object`.', 'Bỏ qua dòng trống. Dòng hỏng thành một câu `hn.jsonl line 2: …` trong `problems`, kèm lời báo của `json`. Dòng là JSON hợp lệ nhưng không phải object cũng là vấn đề: `not an object`.'],
    ['Write the events into `all.json`, with readable Vietnamese letters.', 'Ghi các sự kiện ra `all.json`, chữ Việt phải đọc được.'],
  ], dat: ['you get the output below, and `all.json` contains `Hà Nội` and no `\\u`.', 'ra đúng kết quả bên dưới, và trong `all.json` có `Hà Nội`, không có `\\u`.'],
  giai: [chay({ id: '5-3-lab', tep: { 'collect.py': `
import json
from pathlib import Path


def collect(folder):
    events, problems = [], []
    for path in sorted(Path(folder).rglob("*.jsonl")):
        with path.open(encoding="utf-8") as f:
            for number, line in enumerate(f, start=1):
                if not line.strip():
                    continue
                place = f"{path.name} line {number}"
                try:
                    event = json.loads(line)
                except json.JSONDecodeError as e:
                    problems.append(f"{place}: {e.msg}")
                    continue
                if not isinstance(event, dict):
                    problems.append(f"{place}: not an object")
                    continue
                events.append({**event, "file": path.name})
    return events, problems


#---
inbox = Path("inbox")
(inbox / "south").mkdir(parents=True)
broken = '{"city": "Hà Nội"}\\n{"city": \\n\\n[1, 2]\\n'
(inbox / "hn.jsonl").write_text(broken, encoding="utf-8")
(inbox / "south" / "hcm.jsonl").write_text('{"city": "HCM"}', encoding="utf-8")
(inbox / "notes.txt").write_text("not for us", encoding="utf-8")

events, problems = collect(inbox)
print(events)
print(*problems, sep="\\n")
text = json.dumps(events, ensure_ascii=False, indent=2)
Path("all.json").write_text(text, encoding="utf-8")
print("Hà Nội" in Path("all.json").read_text(encoding="utf-8"))
` }, lenh: 'python3 collect.py' })] },
  tu: [['pathlib', 'The module with `Path` objects for files and folders.', 'Module có đối tượng `Path` cho tệp và thư mục.'], ['encoding', 'The table from letters to bytes; today nearly always UTF-8.', 'Bảng đổi từ chữ sang byte; ngày nay gần như luôn là UTF-8.', 'mã hoá ký tự'], ['mojibake', 'Letters that were read with the wrong table: `LÃª`.', 'Chữ bị đọc bằng sai bảng mã: `LÃª`.', 'chữ vỡ'], ['JSON Lines', 'One JSON object per line.', 'Mỗi dòng một object JSON.'], ['path traversal', 'Leaving a folder with `..` in a file name.', 'Thoát khỏi thư mục bằng `..` trong tên tệp.']],
  chot: [['`Path(__file__).parent` for files next to the script.', '`Path(__file__).parent` cho tệp nằm cạnh script.'], ['`encoding="utf-8"` in every open.', 'Mở tệp nào cũng ghi `encoding="utf-8"`.'], ['`ensure_ascii=False, indent=2` for JSON that people read.', '`ensure_ascii=False, indent=2` cho JSON để người đọc.'], ['JSON Lines for everything that grows.', 'Thứ gì cứ dài thêm thì dùng JSON Lines.']],
  nguon: [['pathlib', ['All methods of Path.', 'Mọi phương thức của Path.'], 'https://docs.python.org/3/library/pathlib.html'], ['json', ['Including the table of conversions.', 'Kèm bảng đổi kiểu.'], 'https://docs.python.org/3/library/json.html'], ['PEP 686', ['UTF-8 becomes the standard in Python 3.15.', 'UTF-8 thành mặc định từ Python 3.15.'], 'https://peps.python.org/pep-0686/']],
  lien: [[['Data that breaks on the way: JSON, letters, time zones', 'Dữ liệu hỏng giữa đường: JSON, chữ, múi giờ'], ['Real cases and how to find the guilty side, in the debugging course.', 'Ca thật và cách tìm ra bên có lỗi, ở khoá Debug có phương pháp.'], '/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-3-du-lieu']],
});

export default [B1, B2, B3];
