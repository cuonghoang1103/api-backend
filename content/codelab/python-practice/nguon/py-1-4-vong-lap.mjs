/** 1.4 — vòng lặp, range, enumerate, zip, else, comprehension đầu tiên. */
import { ham, ct, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['range, enumerate, zip', 'range, enumerate, zip'], kho: 'EASY', phut: 7,
  mo: ['`list(…)` makes visible what a loop would receive one by one.', '`list(…)` cho thấy những thứ mà vòng lặp sẽ nhận lần lượt.'],
  chuanBi: 'cities = ["HN", "DN", "HCM"]\nfees = [15, 20]\n',
  cau: [
    ['list(range(3))', ['It begins at 0, and the end is not included.', 'Bắt đầu từ 0 và không lấy số cuối.']],
    ['list(range(2, 11, 4))', ['2, 6, 10; the next one, 14, is too large.', '2, 6, 10; số tiếp theo là 14 thì quá.']],
    ['list(range(3, 0, -1))', ['Backwards, and the end 0 is again not included.', 'Đi lùi, và số cuối 0 cũng không lấy.']],
    ['list(enumerate(cities, start=1))[1]', ['Pairs of number and element.', 'Các cặp gồm số thứ tự và phần tử.']],
    ['list(zip(cities, fees))', ['`zip` stops at the shorter list: HCM is lost silently.', '`zip` dừng ở list ngắn hơn: HCM bị mất mà không báo gì.']],
    ['list(zip(cities, fees, strict=True))', ['With `strict=True` different lengths are an error.', 'Có `strict=True` thì độ dài khác nhau là lỗi.']],
    ['[c for c in cities if len(c) == 2]', ['The condition keeps only the short codes.', 'Điều kiện chỉ giữ lại mã ngắn.']],
  ],
  goiY: [['Write the numbers on paper before you answer.', 'Viết các số ra giấy rồi mới trả lời.'], ['A pair is a tuple and is shown in parentheses.', 'Cặp là tuple và hiện trong ngoặc tròn.']],
  loi: [['Including the end of `range`.', 'Lấy luôn số cuối của `range`.'], ['Not noticing that `zip` drops elements.', 'Không nhận ra `zip` làm rơi phần tử.']],
  kn: ['range', 'enumerate', 'zip'],
});

const D2 = ham({
  ten: ['The first day over the limit', 'Ngày đầu tiên vượt giới hạn'], kho: 'EASY', phut: 10,
  mo: ['The warehouse adds up the parcels of a week. On which day did the total go over the limit?', 'Kho cộng dồn số kiện trong tuần. Tổng vượt giới hạn vào ngày nào?'],
  yeu: [['`day_over(counts, limit)` returns the number of the day (the first is 1) on which the running total is **greater** than `limit` for the first time.', '`day_over(counts, limit)` trả về số thứ tự của ngày (ngày đầu là 1) mà tổng cộng dồn lần đầu **lớn hơn** `limit`.'], ['If that never happens, it returns `None`.', 'Nếu không bao giờ xảy ra thì trả `None`.'], ['A returned parcel counts as a negative number, so the total may go down again: only the first day counts.', 'Kiện bị trả lại tính là số âm nên tổng có thể giảm xuống: chỉ tính ngày đầu tiên.']],
  dau: `def day_over(counts, limit):
    total = 0
    for count in counts:
        total += count
    return total > limit
`,
  giai: `def day_over(counts, limit):
    total = 0
    for day, count in enumerate(counts, start=1):
        total += count
        if total > limit:
            return day                # leaves the loop and the function
    return None                       # the loop ended without a hit
`,
  ca: [['day_over([10, 20, 30, 40], 50)', null, { mong: '3' }], ['day_over([10, 20], 100)', ['never', 'không bao giờ'], { mong: 'None' }], ['day_over([10, 20, 5], 30)', ['exactly the limit is not over it', 'đúng bằng giới hạn thì chưa vượt']], ['day_over([60, -20, 30], 50)', ['down and up again', 'giảm rồi lại tăng']], ['[day_over([], 0), day_over([5], 0)]', ['empty and one day', 'rỗng và một ngày']]],
  an: 2,
  goiY: [['`enumerate(counts, start=1)` delivers day and number.', '`enumerate(counts, start=1)` đưa ra cả ngày lẫn số kiện.'], ['`return` inside a loop ends everything at once.', '`return` trong vòng lặp là kết thúc tất cả ngay.']],
  loi: [['`return None` indented into the loop: then only the first day is looked at.', 'Thụt `return None` vào trong vòng lặp: khi đó chỉ xét ngày đầu.'], ['Returning the index, which begins at 0.', 'Trả về chỉ số, vốn bắt đầu từ 0.']],
  gt: ['“Search in a loop, `return` on a hit, `None` after the loop” is a pattern that you will write hundreds of times.', '“Tìm trong vòng lặp, gặp thì `return`, sau vòng lặp là `None`” là khuôn bạn sẽ viết hàng trăm lần.'],
  kn: ['enumerate', 'return in a loop'],
  sai: [['>=', `def day_over(c, l):\n    t = 0\n    for d, x in enumerate(c, 1):\n        t += x\n        if t >= l: return d\n`], ['đếm từ 0', `def day_over(c, l):\n    t = 0\n    for d, x in enumerate(c):\n        t += x\n        if t > l: return d\n`], ['lấy ngày cuối', `def day_over(c, l):\n    t = 0; r = None\n    for d, x in enumerate(c, 1):\n        t += x\n        if t > l: r = d\n    return r\n`], ['return trong vòng lặp', `def day_over(c, l):\n    t = 0\n    for d, x in enumerate(c, 1):\n        t += x\n        if t > l:\n            return d\n        return None\n`]],
  dung: [['accumulate', `from itertools import accumulate\n\ndef day_over(counts, limit):\n    return next((d for d, t in enumerate(accumulate(counts), 1) if t > limit), None)\n`]],
});

const D3 = ct({
  ten: ['A bar chart in the terminal', 'Biểu đồ cột trong terminal'], kho: 'MEDIUM', phut: 15,
  mo: ['Read orders until an empty line and draw one bar per city. A quick picture is often enough to find a problem.', 'Đọc đơn hàng tới khi gặp dòng trống rồi vẽ mỗi thành phố một thanh. Một hình vẽ nhanh nhiều khi đủ để thấy vấn đề.'],
  yeu: [['Each input line is `city number`, for example `HN 12`. The same city may come several times; the numbers are added.', 'Mỗi dòng đầu vào là `thành_phố số`, ví dụ `HN 12`. Một thành phố có thể xuất hiện nhiều lần; cộng các số lại.'], ['An empty line ends the input.', 'Dòng trống là hết đầu vào.'], ['Print the cities in the order of their first appearance: the code padded to 4 characters, one `#` for each **started** ten, a space, and the number: `HN  ## 12`.', 'In các thành phố theo thứ tự xuất hiện lần đầu: mã được đệm đủ 4 ký tự, mỗi **mười, tính cả phần lẻ**, là một `#`, một dấu cách, rồi con số: `HN  ## 12`.'], ['Without any order print `no data`.', 'Không có đơn nào thì in `no data`.']],
  dau: `while True:
    line = input()
    if line == "":
        break
    city, number = line.split()
    print(city, number)
`,
  giai: `totals = {}
while True:
    line = input()
    if not line:                                 # an empty text is false
        break
    city, number = line.split()
    totals[city] = totals.get(city, 0) + int(number)

if not totals:
    print("no data")
for city, n in totals.items():
    bar = "#" * ((n + 9) // 10)                  # rounding up without floats
    print(f"{city:<4}{bar} {n}")
`,
  ca: [[{ nhap: 'HN 12\nDN 40\n\n', mong: 'HN  ## 12\nDN  #### 40' }, ['Two cities', 'Hai thành phố']], [{ nhap: 'HN 12\nDN 5\nHN 9\n\n' }, ['A city comes twice', 'Một thành phố có hai dòng']], [{ nhap: '\n', mong: 'no data' }, ['Nothing at all', 'Không có gì']], [{ nhap: 'HCM 1\nHUE 10\nCT 11\n\n' }, ['Borders of the tens', 'Ranh giới hàng chục']], [{ nhap: 'HP 0\nDN 7\n\nHN 5\n' }, ['Zero, and text behind the empty line', 'Số 0, và chữ nằm sau dòng trống']]],
  an: 2,
  goiY: [['Add up in a dict first: `totals[city] = totals.get(city, 0) + int(number)`.', 'Cộng dồn vào dict trước: `totals[city] = totals.get(city, 0) + int(number)`.'], ['`(n + 9) // 10` rounds up; `f"{city:<4}"` pads on the right.', '`(n + 9) // 10` là làm tròn lên; `f"{city:<4}"` đệm bên phải.']],
  loi: [['`n // 10` rounds down: 12 gets only one `#`.', '`n // 10` làm tròn xuống: 12 chỉ được một `#`.'], ['Printing while reading: then a city with two lines gets two bars.', 'Vừa đọc vừa in: khi đó thành phố có hai dòng sẽ ra hai thanh.']],
  gt: ['Reading, calculating and printing are three separate steps. As soon as you mix them, the second line of the same city has no chance.', 'Đọc, tính và in là ba bước tách rời. Trộn chúng vào nhau thì dòng thứ hai của cùng thành phố không còn chỗ xử lý.'],
  kn: ['while', 'dict', 'f-string'],
  sai: [['làm tròn xuống', `t={}\nwhile l:=input():\n    c,n=l.split(); t[c]=t.get(c,0)+int(n)\nif not t: print("no data")\nfor c,n in t.items(): print(f"{c:<4}{'#'*(n//10)} {n}")\n`], ['n//10+1', `t={}\nwhile l:=input():\n    c,n=l.split(); t[c]=t.get(c,0)+int(n)\nif not t: print("no data")\nfor c,n in t.items(): print(f"{c:<4}{'#'*(n//10+1)} {n}")\n`], ['sắp theo bảng chữ cái', `t={}\nwhile l:=input():\n    c,n=l.split(); t[c]=t.get(c,0)+int(n)\nif not t: print("no data")\nfor c,n in sorted(t.items()): print(f"{c:<4}{'#'*((n+9)//10)} {n}")\n`], ['ghi đè thay vì cộng', `t={}\nwhile l:=input():\n    c,n=l.split(); t[c]=int(n)\nif not t: print("no data")\nfor c,n in t.items(): print(f"{c:<4}{'#'*((n+9)//10)} {n}")\n`]],
  dung: [['đọc bằng sys.stdin và math.ceil', `import math, sys\n\ntotals = {}\nfor line in sys.stdin:\n    if not line.strip():\n        break\n    city, n = line.split()\n    totals.setdefault(city, 0)\n    totals[city] += int(n)\nif totals:\n    for c in totals:\n        print(c.ljust(4) + "#" * math.ceil(totals[c] / 10), totals[c])\nelse:\n    print("no data")\n`]],
});

const D4 = ct({
  ten: ['Change at the counter', 'Tiền thối ở quầy'], kho: 'MEDIUM', phut: 12,
  mo: ['A customer pays cash. The program says how much change there is and with how few notes it can be given back.', 'Khách trả tiền mặt. Chương trình cho biết phải thối bao nhiêu, và thối bằng ít tờ nhất như thế nào.'],
  yeu: [['Input: the price, then the money received, one whole number per line.', 'Đầu vào: giá tiền, rồi số tiền khách đưa, mỗi dòng một số nguyên.'], ['First line: `change: 65,000`.', 'Dòng đầu: `change: 65,000`.'], ['Then one line per note that is needed, largest first: `50,000 x 1`. The notes are 100,000, 50,000, 20,000, 10,000, 5,000. Notes that are not needed are not printed.', 'Sau đó mỗi loại tờ cần dùng một dòng, từ lớn tới nhỏ: `50,000 x 1`. Các loại tờ: 100.000, 50.000, 20.000, 10.000, 5.000. Loại không cần thì không in.'], ['If the money is not enough, print only `missing: 5,000`.', 'Nếu khách đưa thiếu thì chỉ in `missing: 5,000`.']],
  dau: `price = int(input())
paid = int(input())
print("change:", paid - price)
`,
  giai: `price = int(input())
paid = int(input())
change = paid - price
if change < 0:
    print(f"missing: {-change:,}")
else:
    print(f"change: {change:,}")
    for note in (100_000, 50_000, 20_000, 10_000, 5_000):
        count = change // note       # how often does this note fit?
        change = change % note       # what is left for the smaller ones
        if count:
            print(f"{note:,} x {count}")
`,
  ca: [[{ nhap: '135000\n200000\n', mong: 'change: 65,000\n50,000 x 1\n10,000 x 1\n5,000 x 1' }, ['Three different notes', 'Ba loại tờ khác nhau']], [{ nhap: '20000\n15000\n', mong: 'missing: 5,000' }, ['Not enough money', 'Đưa thiếu tiền']], [{ nhap: '50000\n50000\n' }, ['Exact amount', 'Đưa vừa đủ']], [{ nhap: '10000\n500000\n' }, ['The same note several times', 'Một loại tờ dùng nhiều lần']], [{ nhap: '5000\n45000\n' }, ['Two 20,000 notes', 'Hai tờ 20.000']]],
  an: 3,
  goiY: [['`//` says how often a note fits, `%` says what is left.', '`//` cho biết tờ đó vừa mấy lần, `%` cho biết còn lại bao nhiêu.'], ['Go through the notes with a `for` loop from large to small and reduce `change` each time.', 'Đi qua các loại tờ bằng vòng `for` từ lớn tới nhỏ, mỗi lần giảm `change`.']],
  loi: [['Printing lines with `x 0`.', 'In cả những dòng `x 0`.'], ['Forgetting to reduce the change, so that every note is counted for the full amount.', 'Quên giảm số tiền còn lại, nên loại tờ nào cũng tính trên toàn bộ số tiền.']],
  gt: ['With these notes the greedy way, always the largest one that fits, really gives the smallest number of notes. With strange notes such as 1, 3 and 4 it would not: 6 = 3 + 3, but greedy gives 4 + 1 + 1.', 'Với các mệnh giá này, cách tham lam (luôn lấy tờ lớn nhất còn vừa) đúng là cho ít tờ nhất. Với mệnh giá lạ như 1, 3 và 4 thì không: 6 = 3 + 3, còn tham lam cho 4 + 1 + 1.'],
  kn: ['//', '%', 'for', 'if'],
  sai: [['không giảm số còn lại', `p=int(input());t=int(input())\nc=t-p\nif c<0:\n    print(f"missing: {-c:,}")\nelse:\n    print(f"change: {c:,}")\n    for n in (100000,50000,20000,10000,5000):\n        if c//n: print(f"{n:,} x {c//n}")\n`], ['mỗi loại tối đa một tờ', `p=int(input());t=int(input())\nc=t-p\nif c<0:\n    print(f"missing: {-c:,}")\nelse:\n    print(f"change: {c:,}")\n    for n in (100000,50000,20000,10000,5000):\n        if c>=n:\n            print(f"{n:,} x 1"); c-=n\n`], ['coi vừa đủ là thiếu', `p=int(input());t=int(input())\nc=t-p\nif c<=0:\n    print(f"missing: {-c:,}")\nelse:\n    print(f"change: {c:,}")\n    for n in (100000,50000,20000,10000,5000):\n        k,c=divmod(c,n)\n        if k: print(f"{n:,} x {k}")\n`]],
  dung: [['dùng while và divmod', `price, paid = int(input()), int(input())\nif paid < price:\n    print(f"missing: {price - paid:,}")\nelse:\n    rest = paid - price\n    print(f"change: {rest:,}")\n    notes = [100000, 50000, 20000, 10000, 5000]\n    while notes:\n        n = notes.pop(0)\n        k, rest = divmod(rest, n)\n        if k > 0:\n            print(f"{n:,} x {k}")\n`]],
});

export default modun('py-1-4-vong-lap', '1.4 Loops', [D1, D2, D4, D3]);
