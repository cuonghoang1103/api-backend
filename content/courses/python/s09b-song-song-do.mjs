/** Chương 9, phần sau — 9.5 concurrent.futures, 9.6 đo rồi mới tối ưu, 9.7 lab, 9.8 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const TAO = `
from pathlib import Path

from openpyxl import Workbook

folder = Path("branches")
folder.mkdir(exist_ok=True)
for number in range(1, 41):
    book = Workbook()
    book.active.append(["code", "amount"])
    for row in range(1, 4001):
        book.active.append([f"SM-{number}-{row}", number * 100 + row])
    book.save(folder / f"b{number:02}.xlsx")
(folder / "b07.xlsx").write_text("not a workbook")        # ⟦one is broken|||một tệp bị hỏng⟧
print(len(list(folder.iterdir())), "files")
`;
const B5 = bai({
  so: '9.5', slug: 'py-9-5-thread-process-gil', ten: ['Threads, processes and the GIL: concurrent.futures for I/O-bound and CPU-bound work', 'Luồng, tiến trình và GIL: concurrent.futures cho việc chờ I/O và việc nặng CPU'],
  h2: ['The same ten lines for two hundred files or two hundred calls', 'Vẫn mười dòng đó cho hai trăm tệp hoặc hai trăm lời gọi'],
  moTa: 'ThreadPoolExecutor cho việc chờ, ProcessPoolExecutor cho việc tính; bốn mươi tệp Excel cùng lúc, đo thật; một tệp hỏng không làm hỏng cả lô; bao nhiêu worker là đủ; điều kiện của tiến trình: __main__, pickle, dữ liệu lớn; so với asyncio.',
  lead: ['Why threads do not calculate faster in Python and what a process costs is measured in Operating Systems for Developers, see the card. Here you need two sentences of it: threads share one interpreter and are good for **waiting**; processes each have their own and are good for **calculating**. The module `concurrent.futures` gives both the same handle.', 'Vì sao luồng không giúp Python tính nhanh hơn, và một tiến trình tốn bao nhiêu thì khoá Hệ điều hành cho lập trình viên đã đo, xem thẻ cuối bài. Ở đây chỉ cần nhớ hai câu: các luồng dùng chung một trình thông dịch, hợp với việc **chờ**; mỗi tiến trình có trình thông dịch riêng, hợp với việc **tính**. Module `concurrent.futures` cho cả hai cùng một tay cầm.'],
  khoi: [
    h('1. Threads for waiting', '1. Luồng cho việc chờ'),
    chay({ id: '9-5-luong', motLan: true, tep: { 'partner.py': DOI_TAC, 'calls.py': `
import time
from concurrent.futures import ThreadPoolExecutor

import httpx
from partner import partner


def slow_call(client, number):
    return client.get("/slow").raise_for_status().json()["slept"]


with partner() as url, httpx.Client(base_url=url) as client:
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=10) as pool:
        results = list(pool.map(lambda n: slow_call(client, n), range(20)))
    print(len(results), "calls of 0.2 s:", f"{time.perf_counter() - start:.1f} s")
` }, an: ['partner.py'], lenh: 'python3 calls.py' }),
    p('(`partner.py` is the file from Lesson 8.1.) No `async`, no `await`, and normal libraries: for a script with a few hundred calls this is often the simplest way. `pool.map` works like a comprehension, results in the order of the input. The limit “at most ten” is built in: ten workers.', '(`partner.py` là tệp ở Bài 8.1.) Không `async`, không `await`, dùng thư viện bình thường: với một script vài trăm lời gọi thì đây thường là cách đơn giản nhất. `pool.map` dùng như một comprehension, kết quả theo thứ tự đầu vào. Giới hạn “nhiều nhất mười” có sẵn: mười worker.'),
    h('2. Processes for calculating', '2. Tiến trình cho việc tính'),
    ma('python', TAO, 'make_files.py'),
    chay({ id: '9-5-excel', motLan: true, tep: { 'make_files.py': TAO, 'totals.py': `
import time
from concurrent.futures import (Executor, ProcessPoolExecutor,
                                ThreadPoolExecutor, as_completed)
from pathlib import Path
from zipfile import BadZipFile

from openpyxl import load_workbook


def total(path: Path) -> int:
    """⟦one file in, one number out: ideal for another process|||một tệp vào, một con số ra: hợp để giao cho tiến trình khác⟧"""
    sheet = load_workbook(path, read_only=True).active
    return sum(amount for _, amount in sheet.iter_rows(min_row=2, values_only=True))


def best(job) -> float:
    """⟦the fastest of three runs|||lượt nhanh nhất trong ba lượt⟧"""
    times = []
    for _ in range(3):
        start = time.perf_counter()
        job()
        times.append(time.perf_counter() - start)
    return min(times)


def run(pool: Executor, paths: list[Path]) -> tuple[int, dict[str, str]]:
    whole, bad = 0, {}
    jobs = {pool.submit(total, path): path.name for path in paths}
    for job in as_completed(jobs):       # ⟦whoever is ready first|||cái nào xong trước lấy trước⟧
        try:
            whole += job.result()        # ⟦the error of the worker comes out here|||lỗi bên worker hiện ra ở đây⟧
        except BadZipFile as e:
            bad[jobs[job]] = str(e)
    return whole, bad


if __name__ == "__main__":
    paths = sorted(Path("branches").glob("*.xlsx"))
    with ProcessPoolExecutor(max_workers=4) as pool:
        print(*run(pool, paths))

    def loop():
        return [total(path) for path in paths if path.name != "b07.xlsx"]

    def pooled(kind):
        with kind(max_workers=4) as pool:
            return run(pool, paths)

    plain = best(loop)
    for kind in (ThreadPoolExecutor, ProcessPoolExecutor):
        speed = plain / best(lambda: pooled(kind))
        print(f"{kind.__name__}: {speed:.1f} times as fast")
` }, an: ['make_files.py'], lenh: ['python3 make_files.py', 'python3 totals.py'] }),
    p('The numbers come from a computer with ten cores, on which other programs were busy at the same time. Six more runs there gave 0.9 to 1.3 for the threads. For the processes five runs gave 1.6 to 3.0, and one only 0.5: when all cores are taken, four processes have nothing to work with and may even lose. So never rely on a single run, and measure on the computer on which the program will work. The reason behind the picture does not change: reading Excel is unpacking and calculating, so threads bring next to nothing, while processes help as long as cores are free. Never four times, because starting the processes costs something, too. And the broken file `b07` did not harm the other 39: its error came out at `job.result()`, and only there.', 'Các con số đo trên máy có mười nhân, trong lúc chương trình khác cũng đang bận. Chạy thêm sáu lần ở đó: luồng cho 0,9 tới 1,3. Tiến trình thì năm lần cho 1,6 tới 3,0, và một lần chỉ 0,5: khi mọi nhân đều bận, bốn tiến trình không có gì để chạy và còn có thể thua. Vậy đừng bao giờ tin một lần chạy, và hãy đo trên đúng cái máy sẽ chạy chương trình. Lý do phía sau thì không đổi: đọc Excel là giải nén và tính toán, nên luồng gần như không được lợi gì, còn tiến trình thì có lợi chừng nào còn nhân rảnh. Không bao giờ được gấp bốn, vì khởi động tiến trình cũng tốn thời gian. Và tệp hỏng `b07` không làm hại 39 tệp kia: lỗi của nó hiện ra ở `job.result()`, và chỉ ở đó.'),
    h('3. The conditions for processes', '3. Điều kiện để dùng tiến trình'),
    ul(['**`if __name__ == "__main__":` is a must.** Each new process imports your file; without the guard it starts new processes itself. Python stops this: the last line you see is `BrokenProcessPool`, and above it stands the `RuntimeError` of the worker with the reason. This holds for macOS and Windows (`spawn`) and since Python 3.14 for Linux as well (`forkserver`). Older versions on Linux used `fork`: there it works without the guard and breaks as soon as you take the program to Windows. (On Windows `max_workers` may be 61 at most.)', '**Bắt buộc có `if __name__ == "__main__":`.** Mỗi tiến trình mới sẽ import tệp của bạn; thiếu dòng chặn này thì nó lại tự mở thêm tiến trình. Python dừng việc đó: dòng cuối bạn thấy là `BrokenProcessPool`, còn phía trên là `RuntimeError` của worker kèm lý do. Trên macOS và Windows (`spawn`) là vậy, và từ Python 3.14 thì Linux cũng vậy (`forkserver`). Bản cũ trên Linux dùng `fork`: thiếu dòng chặn vẫn chạy, rồi hỏng ngay khi đem sang Windows. (Trên Windows, `max_workers` nhiều nhất là 61.)'],
      ['**The function stands at the top level of a module**, no lambda, no function inside a function: only its name travels.', '**Hàm phải nằm ở tầng ngoài cùng của module**, không dùng lambda, không dùng hàm lồng trong hàm: chỉ có tên của nó được gửi đi.'],
      ['**Arguments and results are packed (pickle) and copied.** Send the path and not the content, bring back the sum and not a million rows. An open file, a client, a database connection cannot travel.', '**Đối số và kết quả được đóng gói (pickle) rồi chép sang.** Hãy gửi đường dẫn chứ đừng gửi nội dung, mang về tổng chứ đừng mang về một triệu dòng. Tệp đang mở, client, kết nối cơ sở dữ liệu thì không gửi đi được.'],
      ['**Starting costs about a tenth of a second** per process, more with large libraries. For jobs of a millisecond give whole packets: `pool.map(f, items, chunksize=500)`.', '**Khởi động tốn khoảng một phần mười giây** mỗi tiến trình, thư viện lớn thì hơn. Việc chỉ mất một mili giây thì giao theo gói: `pool.map(f, items, chunksize=500)`.']),
    h('4. How many workers?', '4. Bao nhiêu worker?'),
    chay({ id: '9-5-bao-nhieu', motLan: true, tep: { 'partner.py': DOI_TAC, 'how_many.py': `
import time
from concurrent.futures import ThreadPoolExecutor

import httpx
from partner import partner

with partner() as url, httpx.Client(base_url=url) as client:
    for workers in (1, 5, 10, 20, 40):
        start = time.perf_counter()
        with ThreadPoolExecutor(workers) as pool:
            list(pool.map(lambda n: client.get("/slow?seconds=0.05"), range(40)))
        seconds = time.perf_counter() - start
        print(f"{workers:>2} workers {seconds:4.1f} s {'#' * round(seconds * 20)}")
` }, an: ['partner.py'], lenh: 'python3 how_many.py' }),
    p('For processes the answer is simple: as many as there are cores (the default), one less if the computer is also used for something else. For threads measure with your own job: double the number until it no longer pays, and stop **earlier** if the partner says so. From some point on more threads only mean more administration, as in the last line here; where this point lies, only measuring tells.', 'Với tiến trình thì câu trả lời đơn giản: bằng số nhân của máy (mặc định), bớt đi một nếu máy còn dùng vào việc khác. Với luồng thì đo bằng chính việc của bạn: tăng gấp đôi tới khi không còn lợi nữa, và dừng **sớm hơn** nếu đối tác yêu cầu. Từ một mức nào đó, thêm luồng chỉ thêm việc quản lý, như dòng cuối ở đây; mức đó nằm ở đâu thì chỉ có đo mới biết.'),
    bang([['', ''], ['threads', 'luồng'], ['processes', 'tiến trình'], 'asyncio'], [['for', 'hợp với'], ['waiting, up to about 50 at once', 'việc chờ, tới khoảng 50 cái cùng lúc'], ['calculating', 'việc tính'], ['waiting, thousands at once', 'việc chờ, hàng nghìn cái cùng lúc']], [['your code', 'mã của bạn'], ['stays normal', 'vẫn là mã thường'], ['normal, with conditions', 'mã thường, kèm điều kiện'], ['`async` everywhere', '`async` khắp nơi']], [['cancelling', 'huỷ giữa chừng'], ['hardly possible', 'gần như không được'], ['by ending the process', 'bằng cách kết thúc tiến trình'], ['built in', 'có sẵn']], [['shared data', 'dữ liệu dùng chung'], ['yes, with a `Lock`', 'có, phải dùng `Lock`'], ['no, copies', 'không, là bản chép'], ['yes, race only at `await`', 'có, chỉ tranh nhau ở chỗ `await`']]),
    js(['`worker_threads`', '`ProcessPoolExecutor`', ''], ['`Promise`', '`Future`, `.result()`', ['`result()` waits and raises the error of the job.', '`result()` đợi và ném ra lỗi của công việc.']], ['`Promise.allSettled`', '`as_completed` + `try`', '']),
    bay(['`map` and the first error', '`map` và lỗi đầu tiên'], '`list(pool.map(total, paths))` raises at the seventh file, and the results of the other 39 are gone, although they were calculated. As soon as single failures are possible: `submit` + `as_completed`, or a function that returns the error instead of raising it.', '`list(pool.map(total, paths))` ném lỗi ở tệp thứ bảy, và kết quả của 39 tệp kia mất hết dù đã tính xong. Đã có khả năng hỏng lẻ tẻ thì dùng `submit` + `as_completed`, hoặc một hàm trả về lỗi thay vì ném.'),
    kexau('Files from outside in your worker processes: a zip bomb of 40 kilobytes unpacks to gigabytes in each of eight processes, and the computer dies. And `pickle` is not a harmless format: `pickle.loads` on foreign data runs foreign code. Between your own processes that is fine, for a file from the internet never.\nDefence: check size and type before the pool, set a limit for the memory of the worker or run it in a container, and exchange data with others as JSON or CSV.', 'Tệp từ bên ngoài chạy trong các tiến trình của bạn: một quả bom zip 40 kilobyte bung ra hàng gigabyte trong từng cái của tám tiến trình, và máy chết. Còn `pickle` không phải định dạng vô hại: `pickle.loads` trên dữ liệu lạ là chạy mã lạ. Giữa các tiến trình của chính mình thì ổn, với tệp trên mạng thì đừng bao giờ.\nCách phòng: kiểm kích thước và loại tệp trước khi cho vào pool, đặt giới hạn bộ nhớ cho worker hoặc chạy trong container, và trao đổi dữ liệu với bên ngoài bằng JSON hay CSV.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `run_all(function, items, workers)` with processes. It returns `(results, errors)`: two dicts item → result and item → text of the error (`type: message`). The order of the dicts is the order of `items`.', 'Viết `run_all(function, items, workers)` dùng tiến trình. Hàm trả về `(results, errors)`: hai dict phần tử → kết quả và phần tử → câu lỗi (`loại: lời báo`). Thứ tự trong dict là thứ tự của `items`.'],
    ['Try it with a function that counts prime numbers up to n and refuses negative numbers.', 'Thử với một hàm đếm số nguyên tố tới n và từ chối số âm.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-5-lab', tep: { 'run_all.py': `
from collections.abc import Callable, Iterable
from concurrent.futures import ProcessPoolExecutor


def run_all[T, R](
    function: Callable[[T], R], items: Iterable[T], workers: int | None = None
) -> tuple[dict[T, R], dict[T, str]]:
    results: dict[T, R] = {}
    errors: dict[T, str] = {}
    with ProcessPoolExecutor(workers) as pool:
        jobs = {item: pool.submit(function, item) for item in items}
        for item, job in jobs.items():
            try:
                results[item] = job.result()
            except Exception as e:            # ⟦independent jobs|||các việc độc lập với nhau⟧
                errors[item] = f"{type(e).__name__}: {e}"
    return results, errors


#---
def primes(limit):
    if limit < 0:
        raise ValueError(f"negative: {limit}")
    return sum(all(n % d for d in range(2, int(n**0.5) + 1))
               for n in range(2, limit))


if __name__ == "__main__":
    print(run_all(primes, [30_000, 100, -5, 10], workers=3))
` }, lenh: 'python3 run_all.py' })] },
  tu: [['executor', 'A team of workers to which jobs are given.', 'Một đội worker để giao việc.', 'bộ thực thi'], ['future', 'A promise for a result that comes later.', 'Lời hẹn cho một kết quả sẽ có sau.'], ['worker', 'A thread or process that waits for jobs.', 'Luồng hoặc tiến trình đứng chờ việc.'], ['pickle', 'How Python packs objects for the way to another process.', 'Cách Python đóng gói đối tượng để gửi sang tiến trình khác.'], ['GIL', 'A lock: only one thread at a time runs Python code.', 'Cái khoá: mỗi lúc chỉ một luồng chạy mã Python.']],
  chot: [['Waiting: threads. Calculating: processes. Thousands waiting: asyncio.', 'Chờ: luồng. Tính: tiến trình. Hàng nghìn cái chờ: asyncio.'], ['`submit` + `as_completed` keep single failures apart.', '`submit` + `as_completed` tách riêng từng cái hỏng.'], ['Guard `__main__`, send small things, bring small things back.', 'Có dòng chặn `__main__`, gửi thứ nhỏ, mang về thứ nhỏ.'], ['Measure the number of workers with your own job.', 'Đo số worker bằng chính việc của mình.']],
  nguon: [['concurrent.futures', ['Both executors with examples.', 'Cả hai bộ thực thi kèm ví dụ.'], 'https://docs.python.org/3/library/concurrent.futures.html'], ['multiprocessing: programming guidelines', ['Why the guard and what can be pickled.', 'Vì sao cần dòng chặn, và thứ gì pickle được.'], 'https://docs.python.org/3/library/multiprocessing.html#programming-guidelines']],
  lien: [[['GIL, threads, processes and asyncio, measured', 'GIL, luồng, tiến trình và asyncio, có đo thật'], ['The background with experiments, also for the version without a GIL.', 'Phần nền kèm thí nghiệm, cả với bản Python không có GIL.'], '/courses/operating-systems-for-developers/learn?lessonSlug=os-4-4-python']],
});

const CHAM = `
import csv
import json
from pathlib import Path


def make(count=3000):
    with open("orders.csv", "w", newline="") as f:
        rows = csv.writer(f)
        rows.writerows([f"SM-{n}", f"C{n % 900}", n % 7] for n in range(count))
    Path("vip.json").write_text(json.dumps([f"C{n}" for n in range(0, 900, 2)]))


def is_vip(customer):
    return customer in json.loads(Path("vip.json").read_text())


def clean(text):
    return text.strip().upper()


def report():
    total = 0
    with open("orders.csv", newline="") as f:
        for code, customer, amount in csv.reader(f):
            if is_vip(clean(customer)):
                total += int(amount)
    return total


if __name__ == "__main__":
    make()
    print(report())
`;
const B6 = bai({
  so: '9.6', slug: 'py-9-6-profiling', ten: ['Measure before you optimize: timeit, cProfile and tracemalloc', 'Đo trước khi tối ưu: timeit, cProfile và tracemalloc'],
  h2: ['Ninety percent of the time sits in one line, and it is never the one you suspect', 'Chín phần mười thời gian nằm ở một dòng, và không bao giờ là dòng bạn ngờ'],
  moTa: 'Quy trình: đo cả chương trình, tìm chỗ, sửa một chỗ, đo lại; timeit cho một dòng; đọc bảng cProfile (ncalls, tottime, cumtime); tracemalloc tìm dòng ăn bộ nhớ; ba chỗ chậm hay gặp trong script dữ liệu.',
  lead: ['A script takes 40 minutes, and everybody has an opinion about the reason. This lesson replaces opinions by three small tools that come with Python. How profilers work inside and how to read flame graphs is a subject of Operating Systems for Developers.', 'Một script chạy mất 40 phút, và ai cũng có ý kiến về lý do. Bài này thay ý kiến bằng ba công cụ nhỏ có sẵn trong Python. Bên trong profiler hoạt động ra sao và đọc biểu đồ ngọn lửa thế nào là chuyện của khoá Hệ điều hành cho lập trình viên.'],
  khoi: [
    h('1. The slow program', '1. Chương trình chậm'),
    ma('python', CHAM, 'slow.py'),
    p('3,000 orders, 450 VIP customers. Look at it for a minute and write down which line you suspect.', '3.000 đơn, 450 khách VIP. Hãy nhìn một phút rồi ghi ra dòng bạn nghi.'),
    h('2. cProfile: where does the time go?', '2. cProfile: thời gian đi đâu?'),
    chay({ id: '9-6-cprofile', tep: { 'slow.py': CHAM, 'profile_it.py': `
import cProfile
import pstats

from slow import make, report

make()
with cProfile.Profile() as profile:
    report()

table = pstats.Stats(profile).get_stats_profile()
print(f"{'calls':>8} {'own %':>6} {'with all %':>10}  function")
rows = sorted(table.func_profiles.items(), key=lambda row: -row[1].cumtime)
for name, row in rows[:7]:
    own = 100 * row.tottime / table.total_tt
    whole = 100 * row.cumtime / table.total_tt
    print(f"{row.ncalls:>8} {own:>6.0f} {whole:>10.0f}  {name}")
` }, an: ['slow.py'], lenh: 'python3 profile_it.py' }),
    ul(['The usual call is `python -m cProfile -s cumtime slow.py`; it prints the same table with seconds (here percentages, so that the lesson does not depend on the computer).', 'Cách gọi thường dùng là `python -m cProfile -s cumtime slow.py`; nó in đúng bảng này, tính bằng giây (ở đây là phần trăm, để bài học không phụ thuộc vào máy).'],
      ['**own** (`tottime`): time in the function itself. **with all** (`cumtime`): including everything that it calls. Go down the second column until the numbers suddenly become small; just above lies the culprit.', '**own** (`tottime`): thời gian ở chính hàm đó. **with all** (`cumtime`): gồm cả mọi thứ nó gọi. Hãy đi xuống theo cột thứ hai tới khi con số đột ngột nhỏ lại; ngay phía trên chính là thủ phạm.'],
      ['**calls** is often the best column: why is a file read 3,000 times?', '**calls** nhiều khi là cột đáng xem nhất: vì sao một tệp bị đọc 3.000 lần?'],
      ['The profiler itself slows the program down. It shows proportions, not the real duration.', 'Bản thân profiler làm chương trình chậm đi. Nó cho thấy tỉ lệ, không phải thời gian thật.']),
    h('3. One change, then measure again', '3. Sửa một chỗ, rồi đo lại'),
    chay({ id: '9-6-sua', tep: { 'slow.py': CHAM, 'faster.py': `
import csv
import json
import time
from pathlib import Path

import slow


def report():
    vip = set(json.loads(Path("vip.json").read_text()))     # ⟦once, and as a set|||một lần, và là set⟧
    with open("orders.csv", newline="") as f:
        return sum(int(amount) for code, customer, amount in csv.reader(f)
                   if slow.clean(customer) in vip)


def seconds(function):
    start = time.perf_counter()
    result = function()
    return result, time.perf_counter() - start


slow.make()
old, before = seconds(slow.report)
new, after = seconds(report)
assert old == new                            # ⟦fast and wrong is worthless|||nhanh mà sai thì vô giá trị⟧
print("same result:", old == new)
print("more than 20 times as fast:", before / after > 20)
` }, an: ['slow.py'], lenh: 'python3 faster.py' }),
    p('One line moved out of the loop, and nothing else has been touched. Had you made `clean` twice as fast, which looks tempting, you would have gained less than one percent. Write the two numbers into the commit message; in a year nobody will believe it otherwise.', 'Chuyển một dòng ra khỏi vòng lặp, không đụng gì khác. Nếu bạn làm cho `clean` nhanh gấp đôi, nghe cũng hấp dẫn, thì được chưa tới một phần trăm. Hãy ghi hai con số vào lời commit; một năm sau không có nó thì chẳng ai tin.'),
    h('4. timeit: one line against another', '4. timeit: một dòng so với một dòng'),
    chay({ id: '9-6-timeit', tep: { 'lines.py': `
import timeit

setup = "names = [f'C{n}' for n in range(2000)]; known = set(names)"
in_list = min(timeit.repeat("'C1999' in names", setup, number=2000, repeat=5))
in_set = min(timeit.repeat("'C1999' in known", setup, number=2000, repeat=5))
print("set is more than 100 times as fast:", in_list / in_set > 100)
` }, lenh: 'python3 lines.py' }),
    p('In the terminal: `python -m timeit -s "names = list(range(2000))" "1999 in names"`. It repeats until the measurement is stable. Take the **smallest** value: everything above it was disturbance from other programs. And measure with realistic sizes; with ten elements the list wins.', 'Trong terminal: `python -m timeit -s "names = list(range(2000))" "1999 in names"`. Nó lặp lại tới khi kết quả đo ổn định. Hãy lấy giá trị **nhỏ nhất**: phần dôi ra là do chương trình khác quấy rầy. Và đo với kích thước thật; chỉ có mười phần tử thì list lại thắng.'),
    h('5. tracemalloc: who eats the memory?', '5. tracemalloc: ai ăn bộ nhớ?'),
    chay({ id: '9-6-bo-nho', tep: { 'memory.py': `
import tracemalloc


def all_at_once():
    rows = [{"code": f"SM-{n}", "amount": n} for n in range(100_000)]
    return sum(row["amount"] for row in rows)


def one_by_one():
    rows = ({"code": f"SM-{n}", "amount": n} for n in range(100_000))
    return sum(row["amount"] for row in rows)


for job in (all_at_once, one_by_one):
    tracemalloc.start()
    job()
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(job.__name__, "needs more than 10 MB:", peak > 10_000_000)

tracemalloc.start()
rows = [{"code": f"SM-{n}"} for n in range(50_000)]
largest = tracemalloc.take_snapshot().statistics("lineno")[0]
print("largest line:", largest.traceback[0].lineno)
` }, lenh: 'python3 memory.py' }),
    p('Only the brackets differ (Lesson 3.4). A snapshot names the file and line of the largest consumers. If a job gets slower and slower and is then killed without a message, memory is the first suspect.', 'Chỉ khác nhau cặp ngoặc (Bài 3.4). Bản chụp chỉ ra tệp và số dòng của những chỗ ăn nhiều nhất. Công việc cứ chậm dần rồi bị giết mà không có lời báo nào thì hãy nghi bộ nhớ đầu tiên.'),
    h('6. Three old acquaintances', '6. Ba người quen cũ'),
    bang([['In the script', 'Trong script'], ['Sign in the profile', 'Dấu hiệu trong bảng'], ['Repair', 'Cách sửa']], [['searching in a list inside a loop', 'tìm trong list bên trong vòng lặp'], ['much own time in a small function', 'nhiều thời gian riêng ở một hàm nhỏ'], ['`set` or `dict`', '`set` hoặc `dict`']], [['opening the same file or connection again and again', 'mở đi mở lại cùng một tệp hay kết nối'], ['`open` or `connect` with thousands of calls', '`open` hoặc `connect` bị gọi hàng nghìn lần'], ['once, before the loop', 'một lần, trước vòng lặp']], [['one API call or SQL query per row', 'mỗi dòng một lời gọi API hoặc một câu SQL'], ['nearly all time in waiting', 'gần như toàn bộ thời gian là chờ'], ['one call for all, or overlapping (9.2)', 'một lời gọi cho tất cả, hoặc cho chồng lên nhau (9.2)']]),
    p('For a program that is already running and may not be stopped, Python 3.15 has a sampling profiler on board: `python -m profiling.sampling attach PID`. It looks in from outside and hardly disturbs; the course in the card explains the principle.', 'Với chương trình đang chạy mà không được dừng, Python 3.15 có sẵn profiler lấy mẫu: `python -m profiling.sampling attach PID`. Nó nhìn từ bên ngoài và gần như không gây phiền; khoá ở thẻ cuối bài giải thích nguyên lý.'),
    js(['`console.time`', '`time.perf_counter()`', ''], ['`node --cpu-prof`', '`python -m cProfile`', ''], [['heap snapshot in the browser', 'heap snapshot trong trình duyệt'], '`tracemalloc`', '']),
    bay(['optimising without a goal', 'tối ưu mà không có mục tiêu'], 'From 40 minutes to 40 seconds changes the day of the office. From 40 seconds to 12 changes nothing, but costs a week and makes the code unreadable. Write down first: how fast is fast enough?', 'Từ 40 phút xuống 40 giây thì đổi cả một ngày làm việc của văn phòng. Từ 40 giây xuống 12 giây thì chẳng đổi gì, mà tốn một tuần và làm mã khó đọc. Hãy ghi ra trước: nhanh tới mức nào là đủ?'),
    kexau('Slow places are targets. If a search takes 0.01 seconds for 100 rows and 100 seconds for 10,000, somebody will upload 10,000 rows, again and again. The profile of your own program with an ugly input is therefore also a security test.\nDefence: measure with ten times the usual size and look whether the time grows ten times or a hundred times; set an upper limit for the input; and do not publish profiles, they contain paths, names of customers and queries.', 'Chỗ chậm là mục tiêu. Nếu tìm trong 100 dòng mất 0,01 giây mà trong 10.000 dòng mất 100 giây thì sẽ có người tải lên 10.000 dòng, lặp đi lặp lại. Vì vậy đo chương trình của mình với một đầu vào xấu cũng là một phép thử bảo mật.\nCách phòng: đo với kích thước gấp mười lần bình thường và xem thời gian tăng mười lần hay một trăm lần; đặt chặn trên cho đầu vào; và đừng công khai bản đo, trong đó có đường dẫn, tên khách và câu truy vấn.'),
  ],
  lab: { phut: 30, viec: [
    ['Below is `pairs.py`, which finds customers who appear in both lists. Measure it with cProfile and with ten times as much data. How does the time grow?', 'Dưới đây là `pairs.py`, tìm khách có mặt trong cả hai danh sách. Hãy đo bằng cProfile, và đo với dữ liệu gấp mười lần. Thời gian tăng thế nào?'],
    ['Repair it so that the result (and its order) stays the same and the time grows only as the data does.', 'Sửa sao cho kết quả (và thứ tự) giữ nguyên, còn thời gian chỉ tăng theo dữ liệu.'],
  ], dat: ['both versions give the same list, and ten times the data takes less than thirty times as long in yours.', 'hai bản cho cùng một danh sách, và với bản của bạn thì dữ liệu gấp mười lần tốn chưa tới ba mươi lần thời gian.'],
  giai: [chay({ id: '9-6-lab', tep: { 'pairs.py': `
#---
def clean(name):
    return " ".join(name.split()).casefold()


def in_both(old, new):
    found = []
    for a in old:
        for b in new:
            if clean(a) == clean(b) and a not in found:
                found.append(a)
    return found
`, 'pairs_fast.py': `
import time

import pairs


def in_both(old, new):
    wanted = {pairs.clean(name) for name in new}
    return [name for name in dict.fromkeys(old) if pairs.clean(name) in wanted]


#---
def data(n):
    new = [f"khach {i}" for i in range(n // 2, n * 2)]
    return [f"Khach  {i}" for i in range(n)], new


def seconds(function, size):
    old, new = data(size)
    start = time.perf_counter()
    function(old, new)
    return time.perf_counter() - start


old, new = data(200)
print(pairs.in_both(old, new) == in_both(old, new))
growth = {f.__module__: seconds(f, 400) / seconds(f, 40) for f in (pairs.in_both,)}
print("slow version, 10 times the data: more than 60 times the time:",
      growth["pairs"] > 60)
fast = seconds(in_both, 20_000) / seconds(in_both, 2_000)
print("fast version, 10 times the data: less than 30 times the time:", fast < 30)
` }, lenh: 'python3 pairs_fast.py' })] },
  tu: [['profile', 'A table of how much time each function has used.', 'Bảng cho biết mỗi hàm dùng bao nhiêu thời gian.'], ['`tottime` / `cumtime`', 'Own time / time with everything called.', 'Thời gian riêng / thời gian gồm cả mọi hàm được gọi.'], ['bottleneck', 'The place that decides about the whole duration.', 'Chỗ quyết định tổng thời gian.', 'nút thắt'], ['baseline', 'The measurement before the change.', 'Kết quả đo trước khi sửa.', 'mốc ban đầu']],
  chot: [['Measure, change one thing, measure again, compare the result.', 'Đo, sửa một chỗ, đo lại, so kết quả.'], ['Look at the number of calls first.', 'Nhìn số lần gọi trước tiên.'], ['Move work out of the loop; search in a set.', 'Đưa việc ra khỏi vòng lặp; tìm trong set.'], ['Stop when it is fast enough.', 'Đủ nhanh thì dừng.']],
  nguon: [['The Python profilers', ['How to read the table.', 'Cách đọc bảng.'], 'https://docs.python.org/3/library/profile.html'], ['timeit', ['With the options for the command line.', 'Kèm tuỳ chọn cho dòng lệnh.'], 'https://docs.python.org/3/library/timeit.html'], ['tracemalloc', ['Snapshots and comparisons.', 'Bản chụp và cách so sánh.'], 'https://docs.python.org/3/library/tracemalloc.html']],
  lien: [[['Sampling profilers and flame graphs', 'Profiler lấy mẫu và biểu đồ ngọn lửa'], ['py-spy on a running program, in Operating Systems for Developers.', 'py-spy trên chương trình đang chạy, ở khoá Hệ điều hành cho lập trình viên.'], '/courses/operating-systems-for-developers/learn?lessonSlug=os-15-7-profiler']],
});

export default [B5, B6];
