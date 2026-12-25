/**
 * Python: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/PYTHON-PT3.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "python",
 "ten": [
  "Python",
  "Python"
 ],
 "ngon": "python",
 "may": [
  "Python 3.10 or newer, standard library only",
  "Python 3.10 trở lên, chỉ thư viện chuẩn"
 ],
 "duoi": ".py",
 "lenh": "python Q1.py",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 12,
 "tenEn": "Concurrency, Data & SQL, CLI Packaging, and Scheduled Automation",
 "tenVi": "Đồng thời, Dữ liệu & SQL, Đóng gói CLI, và Tự động hoá định kỳ",
 "moTaEn": "Covers asyncio, concurrent.futures, profiling, NumPy, pandas, SQLite, CLI tool architecture, and production-ready scheduled jobs in Python 3.15. Tests practical debugging, data reconciliation, safe automation, and hands-on coding with the standard library.",
 "moTaVi": "Đánh giá kỹ năng viết mã bất đồng bộ, xử lý song song, đo hiệu năng, làm việc với NumPy, pandas, SQLite, thiết kế công cụ CLI và vận hành tác vụ định kỳ trong Python 3.15. Tập trung vào tình huống gỡ lỗi thực tế, đối chiếu dữ liệu, tự động hoá an toàn và lập trình với thư viện chuẩn.",
 "cau": [
  {
   "ch": 9,
   "nguon": "py-9-1-async-await",
   "en": "<p>What does the following Python 3.15 script print?</p><pre><code>import asyncio\n\nasync def step(name, delay):\n    print(\"start\", name)\n    await asyncio.sleep(delay)\n    print(\"end\", name)\n\nasync def main():\n    t = asyncio.create_task(step(\"A\", 0.05))\n    print(\"middle\")\n    await step(\"B\", 0.02)\n    await t\n\nasyncio.run(main())</code></pre>",
   "vi": "<p>Đoạn mã Python 3.15 sau in ra gì?</p><pre><code>import asyncio\n\nasync def step(name, delay):\n    print(\"start\", name)\n    await asyncio.sleep(delay)\n    print(\"end\", name)\n\nasync def main():\n    t = asyncio.create_task(step(\"A\", 0.05))\n    print(\"middle\")\n    await step(\"B\", 0.02)\n    await t\n\nasyncio.run(main())</code></pre>",
   "pa": [
    [
     "<code>middle</code>, <code>start B</code>, <code>start A</code>, <code>end B</code>, <code>end A</code>",
     "<code>middle</code>, <code>start B</code>, <code>start A</code>, <code>end B</code>, <code>end A</code>"
    ],
    [
     "<code>start A</code>, <code>middle</code>, <code>start B</code>, <code>end B</code>, <code>end A</code>",
     "<code>start A</code>, <code>middle</code>, <code>start B</code>, <code>end B</code>, <code>end A</code>"
    ],
    [
     "<code>middle</code>, <code>start B</code>, <code>end B</code>, <code>start A</code>, <code>end A</code>",
     "<code>middle</code>, <code>start B</code>, <code>end B</code>, <code>start A</code>, <code>end A</code>"
    ],
    [
     "<code>middle</code>, <code>start A</code>, <code>start B</code>, <code>end B</code>, <code>end A</code>",
     "<code>middle</code>, <code>start A</code>, <code>start B</code>, <code>end B</code>, <code>end A</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>create_task</code> schedules <code>A</code> on the event loop, but it cannot start until the currently running coroutine yields at an <code>await</code>. Therefore <code>main()</code> prints <code>middle</code>, enters <code>step(\"B\", 0.02)</code> and prints <code>start B</code>, and only when <code>B</code> awaits <code>sleep</code> does <code>A</code> run and print <code>start A</code>. Developers coming from JavaScript often expect <code>start A</code> first because JS Promises execute their body synchronously upon creation.",
   "gtVi": "<code>create_task</code> chỉ đưa <code>A</code> vào hàng đợi của event loop; task chỉ bắt đầu chạy khi coroutine hiện tại nhường quyền ở một lệnh <code>await</code>. Vì vậy <code>main()</code> in <code>middle</code>, vào <code>step(\"B\", 0.02)</code> in <code>start B</code>, rồi tới lúc <code>B</code> gặp <code>await asyncio.sleep</code> thì <code>A</code> mới chạy và in <code>start A</code>. Người quen JavaScript hay chọn đáp án in <code>start A</code> trước vì Promise trong JS chạy phần thân ngay lúc khởi tạo."
  },
  {
   "ch": 9,
   "nguon": "py-9-2-gather-task",
   "en": "<p>A developer converts a synchronous rate limiter (20 calls/second) to <code>asyncio</code>:</p><pre><code>class Pace:\n    def __init__(self, per_second):\n        self.gap = 1 / per_second\n        self.next = time.monotonic()\n\n    async def wait(self):\n        now = time.monotonic()\n        await asyncio.sleep(max(0, self.next - now))\n        self.next = max(now, self.next) + self.gap</code></pre><p>When 20 tasks call <code>await pace.wait()</code> inside <code>asyncio.gather(...)</code>, all 20 fire at roughly 0.0 s instead of spreading across 1 second. Why does this happen, and how should you fix it?</p>",
   "vi": "<p>Một lập trình viên chuyển bộ giữ nhịp (20 lời gọi/giây) sang <code>asyncio</code>:</p><pre><code>class Pace:\n    def __init__(self, per_second):\n        self.gap = 1 / per_second\n        self.next = time.monotonic()\n\n    async def wait(self):\n        now = time.monotonic()\n        await asyncio.sleep(max(0, self.next - now))\n        self.next = max(now, self.next) + self.gap</code></pre><p>Khi 20 task cùng gọi <code>await pace.wait()</code> trong <code>asyncio.gather(...)</code>, cả 20 đều bắn đi gần như lúc 0,0 giây thay vì dàn đều trong 1 giây. Nguyên nhân và cách sửa là gì?</p>",
   "pa": [
    [
     "An <code>await</code> splits reading and writing <code>self.next</code>, so all tasks read the same slot; update <code>self.next</code> before awaiting <code>sleep</code>.",
     "Lệnh <code>await</code> xen giữa lúc đọc và ghi <code>self.next</code> nên mọi task đọc cùng mốc; hãy cập nhật <code>self.next</code> trước khi <code>await sleep</code>."
    ],
    [
     "<code>time.monotonic()</code> stays frozen across one tick of the event loop, so all tasks compute 0; switch to <code>time.perf_counter()</code> inside <code>wait()</code>.",
     "<code>time.monotonic()</code> bị giữ nguyên trong một lượt của event loop nên mọi task đều ra 0; hãy đổi sang dùng <code>time.perf_counter()</code> bên trong <code>wait()</code>."
    ],
    [
     "<code>asyncio.gather()</code> skips <code>asyncio.sleep(0)</code> calls when tasks start together; replace <code>gather</code> with <code>asyncio.TaskGroup</code> to enforce spacing.",
     "<code>asyncio.gather()</code> bỏ qua lệnh <code>asyncio.sleep(0)</code> khi các task khởi động cùng lúc; hãy thay <code>gather</code> bằng <code>asyncio.TaskGroup</code> để giữ khoảng cách."
    ],
    [
     "<code>asyncio.sleep()</code> shares a single timer per class instance; wrap <code>pace.wait()</code> in <code>asyncio.Semaphore(20)</code> so slots are spaced evenly across each second.",
     "<code>asyncio.sleep()</code> dùng chung một đồng hồ cho mỗi đối tượng; hãy bọc <code>pace.wait()</code> trong <code>asyncio.Semaphore(20)</code> để chia đều từng lời gọi theo giây."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because every task suspends at <code>await asyncio.sleep(...)</code> before updating <code>self.next</code>, all 20 tasks read the initial <code>self.next</code> and sleep for 0 seconds. Computing <code>start = max(now, self.next)</code> and updating <code>self.next = start + self.gap</code> synchronously before the <code>await</code> reserves each slot atomically without needing a lock. Using <code>Semaphore(20)</code> only caps concurrent calls, not calls per second, so 20 fast calls still fire simultaneously.",
   "gtVi": "Vì cả 20 task đều tạm dừng ở <code>await asyncio.sleep(...)</code> trước khi cập nhật <code>self.next</code>, tất cả đều đọc cùng giá trị ban đầu và ngủ 0 giây. Tính <code>start = max(now, self.next)</code> rồi gán <code>self.next = start + self.gap</code> trước <code>await</code> sẽ giữ chỗ ngay mà không cần khoá. Dùng <code>Semaphore(20)</code> chỉ giới hạn số việc chạy cùng lúc chứ không giới hạn tốc độ theo giây, nên cả 20 lời gọi vẫn bắn đi cùng một lúc."
  },
  {
   "ch": 9,
   "nguon": "py-9-3-sync-vs-async",
   "en": "<p>An async web service needs to generate three Excel files using a synchronous library (<code>build_xlsx</code> takes 0.3 s each, mostly waiting for the disk, and has no async API). A teammate writes:</p><pre><code>async def export(city):\n    return build_xlsx(city)\n\nresults = await asyncio.gather(export(\"HN\"), export(\"DN\"), export(\"HCM\"))</code></pre><p>All three exports still take 0.9 s total and stall other requests on the server. Without rewriting <code>build_xlsx</code>, how do you fix <code>export</code>?</p>",
   "vi": "<p>Một dịch vụ web async cần xuất ba tệp Excel bằng thư viện đồng bộ (<code>build_xlsx</code> mất 0,3 giây mỗi tệp, phần lớn là chờ ổ đĩa, và không có bản async). Đồng nghiệp viết:</p><pre><code>async def export(city):\n    return build_xlsx(city)\n\nresults = await asyncio.gather(export(\"HN\"), export(\"DN\"), export(\"HCM\"))</code></pre><p>Cả ba lượt vẫn mất 0,9 giây và làm treo các request khác trên máy chủ. Không viết lại <code>build_xlsx</code>, bạn sửa <code>export</code> thế nào?</p>",
   "pa": [
    [
     "Run <code>return await asyncio.to_thread(build_xlsx, city)</code> so blocking work moves off the event loop thread.",
     "Đổi thành <code>return await asyncio.to_thread(build_xlsx, city)</code> để lời gọi chặn sang luồng khác và không đứng vòng lặp."
    ],
    [
     "Add <code>await asyncio.sleep(0)</code> right after <code>build_xlsx(city)</code> so <code>gather</code> recognizes <code>export</code> as a real coroutine and overlaps them.",
     "Thêm <code>await asyncio.sleep(0)</code> ngay sau <code>build_xlsx(city)</code> để <code>gather</code> nhận diện <code>export</code> là coroutine thật và chạy chồng lên nhau."
    ],
    [
     "Wrap each call in <code>asyncio.create_task(export(city))</code> before awaiting, because tasks run on background threads unlike bare coroutines.",
     "Bọc mỗi lời gọi bằng <code>asyncio.create_task(export(city))</code> trước khi await, vì task chạy trên luồng nền chứ không như coroutine thường."
    ],
    [
     "Call <code>asyncio.run(export(city))</code> inside a list comprehension so each city gets its own event loop and cannot block the main server loop.",
     "Gọi <code>asyncio.run(export(city))</code> trong list comprehension để mỗi thành phố có event loop riêng và không chặn vòng lặp chính của máy chủ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An <code>async def</code> with no <code>await</code> around a blocking call still hogs the single event-loop thread, so <code>gather</code> cannot switch tasks until <code>build_xlsx</code> returns. Moving the call with <code>await asyncio.to_thread(build_xlsx, city)</code> keeps the loop responsive for other requests (and for heavier CPU-bound work across many files, a process pool is even better). Adding <code>await asyncio.sleep(0)</code> after <code>build_xlsx</code> only yields once the 0.3 s blocking work is already finished.",
   "gtVi": "Hàm <code>async def</code> không có <code>await</code> quanh lời gọi chặn vẫn chiếm trọn luồng duy nhất của event loop, nên <code>gather</code> không thể chuyển việc cho tới khi <code>build_xlsx</code> chạy xong. Dùng <code>await asyncio.to_thread(build_xlsx, city)</code> đưa lời gọi chặn sang luồng khác để vòng lặp tiếp tục phục vụ request khác (nếu nặng CPU trên nhiều tệp thì dùng tiến trình). Thêm <code>await asyncio.sleep(0)</code> ở sau chỉ nhường lượt khi 0,3 giây chặn đã trôi qua mất rồi."
  },
  {
   "ch": 9,
   "nguon": "py-9-4-loi-async",
   "en": "<p>What happens when you run this function with <code>asyncio.run(fetch_pair(url))</code>?</p><pre><code>async def fetch_pair(url):\n    async with httpx.AsyncClient(base_url=url) as client:\n        calls = [client.get(f\"/orders/{n}\") for n in (1, 2)]\n    return await asyncio.gather(*calls)</code></pre>",
   "vi": "<p>Chuyện gì xảy ra khi chạy hàm sau bằng <code>asyncio.run(fetch_pair(url))</code>?</p><pre><code>async def fetch_pair(url):\n    async with httpx.AsyncClient(base_url=url) as client:\n        calls = [client.get(f\"/orders/{n}\") for n in (1, 2)]\n    return await asyncio.gather(*calls)</code></pre>",
   "pa": [
    [
     "It raises <code>RuntimeError</code> because <code>client.get()</code> only builds coroutines and <code>client</code> closes before <code>gather</code> runs them.",
     "Nó ném <code>RuntimeError</code> vì <code>client.get()</code> mới tạo coroutine và <code>client</code> đã đóng trước khi <code>gather</code> chạy chúng."
    ],
    [
     "It returns both HTTP responses cleanly because <code>client.get()</code> starts sending requests right away and <code>gather</code> just collects them.",
     "Nó trả về đủ hai phản hồi HTTP vì <code>client.get()</code> đã gửi request ngay và <code>gather</code> chỉ chờ gom kết quả."
    ],
    [
     "It hangs until the HTTP timeout expires because <code>async with</code> waits in <code>__aexit__</code> for unawaited coroutines to finish.",
     "Nó treo tới khi hết timeout HTTP vì <code>async with</code> đứng đợi trong <code>__aexit__</code> cho mọi coroutine chưa await chạy xong."
    ],
    [
     "It returns <code>[None, None]</code> with a <code>RuntimeWarning</code> because exiting the block silently cancels every coroutine tied to <code>client</code>.",
     "Nó trả về <code>[None, None]</code> kèm <code>RuntimeWarning</code> vì thoát khỏi khối sẽ âm thầm huỷ mọi coroutine gắn với <code>client</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python, calling <code>client.get(...)</code> creates a coroutine object without sending any network request. Exiting the <code>async with</code> block closes the <code>AsyncClient</code>, so when <code>await asyncio.gather(*calls)</code> finally executes those coroutines, <code>httpx</code> raises <code>RuntimeError</code> (client closed). Expecting requests to start immediately is a common JavaScript habit where <code>fetch()</code> starts on call.",
   "gtVi": "Trong Python, gọi <code>client.get(...)</code> chỉ tạo đối tượng coroutine chứ chưa gửi request mạng nào. Thoát khỏi khối <code>async with</code> là <code>AsyncClient</code> đóng ngay, nên khi <code>await asyncio.gather(*calls)</code> chạy các coroutine đó thì <code>httpx</code> báo <code>RuntimeError</code> (client đã đóng). Nghĩ rằng request đã được gửi ngay là thói quen từ JavaScript, nơi <code>fetch()</code> chạy ngay khi gọi."
  },
  {
   "ch": 9,
   "nguon": "py-9-5-thread-process-gil",
   "en": "<p>You parse 40 large <code>.xlsx</code> branch files in parallel with <code>ProcessPoolExecutor(max_workers=4)</code>, where one file may be corrupted (<code>BadZipFile</code>). Which TWO statements are true in Python 3.15? (Choose TWO)</p>",
   "vi": "<p>Bạn dùng <code>ProcessPoolExecutor(max_workers=4)</code> để đọc song song 40 tệp <code>.xlsx</code> chi nhánh nặng CPU, trong đó có thể có một tệp hỏng (<code>BadZipFile</code>). Hai phát biểu nào sau đây đúng trong Python 3.15? (Chọn HAI)</p>",
   "pa": [
    [
     "<code>list(pool.map(total, paths))</code> loses the other 39 results on the first <code>BadZipFile</code>; use <code>submit()</code> and handle each future separately.",
     "<code>list(pool.map(total, paths))</code> làm mất 39 kết quả còn lại khi gặp lỗi <code>BadZipFile</code>; hãy dùng <code>submit()</code> và bắt lỗi từng future."
    ],
    [
     "The worker must be a top-level function (not a <code>lambda</code>), and passing <code>Path</code> objects avoids pickling large tables across processes.",
     "Hàm worker phải nằm ở tầng ngoài cùng (không dùng <code>lambda</code>), và truyền <code>Path</code> giúp tránh đóng gói pickle các bảng dữ liệu lớn."
    ],
    [
     "On Linux in Python 3.15, <code>if __name__ == \"__main__\":</code> is optional because <code>ProcessPoolExecutor</code> still starts workers using <code>fork</code> by default.",
     "Trên Linux ở Python 3.15, dòng <code>if __name__ == \"__main__\":</code> không bắt buộc vì <code>ProcessPoolExecutor</code> vẫn mặc định mở worker bằng <code>fork</code>."
    ],
    [
     "Sharing an open <code>sqlite3.Connection</code> across worker processes is safe as long as each worker acquires a <code>threading.Lock</code> before writing.",
     "Dùng chung một <code>sqlite3.Connection</code> đang mở giữa các tiến trình worker là an toàn miễn là mỗi worker giữ một <code>threading.Lock</code> trước khi ghi."
    ],
    [
     "Setting <code>max_workers=40</code> on an 8-core machine makes parsing 40 Excel files five times faster than keeping <code>max_workers</code> near the core count.",
     "Đặt <code>max_workers=40</code> trên máy 8 nhân giúp đọc 40 tệp Excel nhanh gấp năm lần so với đặt <code>max_workers</code> gần bằng số nhân CPU."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>pool.map</code> raises on the first failing item so valid work is lost unless you switch to <code>submit</code> plus <code>as_completed</code> (or catch errors inside the worker). Also, process workers require top-level picklable functions and benefit from sending small inputs like file paths rather than huge objects. Note that since Python 3.14, Linux defaults to <code>forkserver</code> rather than <code>fork</code>, so the <code>__main__</code> guard is mandatory on Linux as well as macOS and Windows.",
   "gtVi": "<code>pool.map</code> ném lỗi ngay ở tệp hỏng đầu tiên làm mất kết quả các tệp tốt, nên cần <code>submit</code> kèm <code>as_completed</code> để cô lập lỗi từng tệp. Ngoài ra, worker tiến trình đòi hàm nằm ở tầng ngoài cùng để pickle được, và nên truyền đường dẫn nhỏ gọn thay vì truyền cả khối dữ liệu lớn. Lưu ý từ Python 3.14, Linux cũng chuyển sang <code>forkserver</code> chứ không còn <code>fork</code>, nên dòng chặn <code>__main__</code> là bắt buộc trên cả Linux, macOS lẫn Windows."
  },
  {
   "ch": 9,
   "nguon": "py-9-6-profiling",
   "en": "<p>A teammate compares <code>x in names</code> for a <code>list</code> versus a <code>set</code> using <code>timeit.repeat</code> on 10 elements, takes the average of 5 runs, and concludes lists are faster so they keep a 50,000-element lookup list in production. They also report the total seconds printed by <code>cProfile</code> as the script's production runtime. What is wrong with this benchmark?</p>",
   "vi": "<p>Một đồng nghiệp so <code>x in names</code> giữa <code>list</code> và <code>set</code> bằng <code>timeit.repeat</code> với 10 phần tử, lấy trung bình 5 lần chạy rồi kết luận list nhanh hơn nên giữ nguyên list 50.000 phần tử trên production. Bạn ấy cũng lấy tổng số giây của <code>cProfile</code> làm thời gian chạy thật. Cách đo này sai ở đâu?</p>",
   "pa": [
    [
     "<code>timeit</code> needs realistic input sizes and <code>min()</code> to filter OS noise; <code>cProfile</code> adds overhead, showing ratios rather than real duration.",
     "<code>timeit</code> cần kích thước thật và lấy <code>min()</code> để lọc nhiễu máy; <code>cProfile</code> tự làm chậm mã nên chỉ cho thấy tỉ lệ chứ không phải giờ chạy thật."
    ],
    [
     "<code>timeit</code> must use <code>max()</code> to measure worst-case garbage collection, and <code>cProfile</code> under-reports total runtime because it excludes built-in functions.",
     "<code>timeit</code> phải lấy <code>max()</code> để đo trường hợp bộ dọn rác xấu nhất, còn <code>cProfile</code> báo thời gian thấp hơn thực tế vì nó bỏ qua các hàm dựng sẵn."
    ],
    [
     "<code>timeit</code> disables set hashing unless <code>number=1</code> is passed, and <code>cProfile</code> only tracks memory peaks rather than CPU execution time.",
     "<code>timeit</code> tắt bảng băm của set nếu không truyền <code>number=1</code>, còn <code>cProfile</code> chỉ theo dõi đỉnh bộ nhớ chứ không đo thời gian chạy CPU."
    ],
    [
     "Lists are still faster than sets at 50,000 items because of contiguous memory, and <code>cProfile</code> gives exact wall-clock seconds whenever <code>-s cumtime</code> is enabled.",
     "List vẫn nhanh hơn set ở 50.000 phần tử nhờ bộ nhớ liên tiếp, còn <code>cProfile</code> cho ra số giây thực tế chính xác mỗi khi bật tuỳ chọn <code>-s cumtime</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "At 10 elements a linear list scan often beats hashing overhead, whereas at 50,000 elements a set is orders of magnitude faster; taking <code>min()</code> of <code>timeit.repeat</code> filters out background interference. Meanwhile, <code>cProfile</code> hooks every call and slows execution down, so you use it to locate hot functions and measure real wall-clock speed separately with <code>time.perf_counter()</code>. Taking <code>max()</code> would measure whatever unrelated process interrupted your machine.",
   "gtVi": "Với 10 phần tử thì duyệt list thường nhanh hơn chi phí băm, nhưng ở 50.000 phần tử thì set nhanh hơn rất nhiều lần; dùng <code>min()</code> của <code>timeit.repeat</code> giúp loại bỏ nhiễu do tiến trình khác gây ra. Trong khi đó <code>cProfile</code> chèn theo dõi vào mọi lời gọi làm chương trình chậm đi, nên nó chỉ dùng để xem tỉ lệ nút thắt, còn thời gian thật phải đo riêng bằng <code>time.perf_counter()</code>. Lấy <code>max()</code> chỉ đo trúng lúc máy bị chương trình khác làm phiền."
  },
  {
   "ch": 10,
   "nguon": "py-10-1-numpy-co-ban",
   "en": "<p>Given a 2D NumPy array <code>parcels</code> with shape <code>(3, 4)</code> (3 branches × 4 days), you want each cell's percentage share within its own branch (row). A teammate writes:</p><pre><code>share = parcels / parcels.sum(axis=1) * 100</code></pre><p>What happens and how do you fix it?</p>",
   "vi": "<p>Cho mảng NumPy hai chiều <code>parcels</code> có shape <code>(3, 4)</code> (3 chi nhánh × 4 ngày), bạn muốn tính phần trăm của từng ô trong tổng của chính chi nhánh đó (theo hàng). Đồng nghiệp viết:</p><pre><code>share = parcels / parcels.sum(axis=1) * 100</code></pre><p>Chuyện gì xảy ra và sửa thế nào?</p>",
   "pa": [
    [
     "It raises <code>ValueError</code> because <code>(3, 4)</code> and <code>(3,)</code> cannot broadcast from the right; pass <code>keepdims=True</code> to get <code>(3, 1)</code>.",
     "Nó báo <code>ValueError</code> vì <code>(3, 4)</code> và <code>(3,)</code> không broadcast từ phải sang được; thêm <code>keepdims=True</code> để ra <code>(3, 1)</code>."
    ],
    [
     "It runs silently but divides by column totals because NumPy aligns dimensions from the left; change <code>axis=1</code> to <code>axis=0</code> to get row shares.",
     "Nó chạy im lặng nhưng lại chia theo tổng cột vì NumPy ghép chiều từ trái sang; hãy đổi <code>axis=1</code> thành <code>axis=0</code> để lấy tỉ lệ theo hàng."
    ],
    [
     "It runs and returns a <code>(3, 4)</code> array of zeros because <code>parcels</code> has integer dtype <code>int64</code>; cast <code>parcels.astype(float)</code> first.",
     "Nó chạy được nhưng trả về mảng <code>(3, 4)</code> toàn số 0 vì <code>parcels</code> có kiểu <code>int64</code>; hãy ép kiểu <code>parcels.astype(float)</code> trước."
    ],
    [
     "It raises <code>TypeError</code> because <code>/</code> requires two arrays with identical dimensions; compute row percentages using a Python <code>for</code> loop instead.",
     "Nó báo <code>TypeError</code> vì phép <code>/</code> đòi hai mảng phải có cùng số chiều; hãy tính tỉ lệ từng hàng bằng vòng lặp <code>for</code> trong Python."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>parcels.sum(axis=1)</code> collapses the columns and produces shape <code>(3,)</code>. NumPy compares shapes from the right, sees <code>4</code> versus <code>3</code>, and raises <code>ValueError</code>; passing <code>keepdims=True</code> produces shape <code>(3, 1)</code>, where the <code>1</code> broadcasts across all 4 columns. Switching to <code>axis=0</code> would produce shape <code>(4,)</code> and compute each branch's share of a day's total instead of a day's share of a branch's total.",
   "gtVi": "<code>parcels.sum(axis=1)</code> gom các cột lại và cho ra shape <code>(3,)</code>. NumPy so shape từ phải sang, thấy <code>4</code> không khớp <code>3</code> nên báo <code>ValueError</code>; thêm <code>keepdims=True</code> cho ra shape <code>(3, 1)</code> để chiều <code>1</code> giãn ra khớp 4 cột. Đổi sang <code>axis=0</code> sẽ cho shape <code>(4,)</code> và tính tỉ trọng theo từng ngày chứ không phải theo từng chi nhánh."
  },
  {
   "ch": 10,
   "nguon": "py-10-2-pandas-doc-du-lieu",
   "en": "<p>Branch Excel sheets contain an <code>amount</code> column mixing decimal numbers entered by mistake (<code>12.345</code>) with Vietnamese text strings (<code>\"20.000\"</code>), and a <code>day</code> column typed as text, like <code>\"03/12/2026\"</code> (3 December) and <code>\"05/12/2026\"</code>. If you read the file with <code>dtype=str</code> and parse dates with bare <code>pd.to_datetime(...)</code>, what two silent bugs happen?</p>",
   "vi": "<p>Tệp Excel của chi nhánh có cột <code>amount</code> lẫn cả số thập phân gõ nhầm (<code>12.345</code>) với chuỗi kiểu Việt (<code>\"20.000\"</code>), còn cột <code>day</code> gõ dạng chữ như <code>\"03/12/2026\"</code> (ngày 3/12) và <code>\"05/12/2026\"</code>. Nếu bạn đọc bằng <code>dtype=str</code> rồi đổi ngày bằng <code>pd.to_datetime(...)</code> mặc định, hai lỗi âm thầm nào xảy ra?</p>",
   "pa": [
    [
     "<code>dtype=str</code> makes numeric <code>12.345</code> look like text <code>\"12.345\"</code>, and bare <code>pd.to_datetime</code> parses <code>\"03/12/2026\"</code> as March 12.",
     "<code>dtype=str</code> làm số <code>12.345</code> lẫn với chữ <code>\"12.345\"</code>, còn <code>pd.to_datetime</code> mặc định đọc <code>\"03/12/2026\"</code> thành ngày 12/3."
    ],
    [
     "<code>dtype=str</code> drops trailing zeros from <code>\"20.000\"</code> turning it into <code>\"20\"</code>, and bare <code>pd.to_datetime</code> refuses <code>\"03/12/2026\"</code> with <code>ValueError</code> unless <code>errors=\"coerce\"</code> is passed.",
     "<code>dtype=str</code> cắt các số 0 cuối của <code>\"20.000\"</code> thành <code>\"20\"</code>, còn <code>pd.to_datetime</code> mặc định từ chối <code>\"03/12/2026\"</code> bằng <code>ValueError</code> nếu không truyền <code>errors=\"coerce\"</code>."
    ],
    [
     "<code>dtype=str</code> turns Excel dates into integer serial numbers like <code>46359</code>, and bare <code>pd.to_datetime</code> converts every date to UTC and shifts it back by one day.",
     "<code>dtype=str</code> biến ngày thật của Excel thành số nguyên như <code>46359</code>, còn <code>pd.to_datetime</code> mặc định đổi mọi ngày sang UTC làm lùi đi một ngày."
    ],
    [
     "<code>dtype=str</code> silently replaces <code>\"#N/A\"</code> cells with <code>\"0\"</code>, and bare <code>pd.to_datetime</code> drops any row whose date was typed as text instead of parsing it.",
     "<code>dtype=str</code> tự đổi ô lỗi <code>\"#N/A\"</code> thành <code>\"0\"</code>, còn <code>pd.to_datetime</code> mặc định bỏ luôn mọi dòng có ngày gõ dạng chữ thay vì chuyển đổi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Reading with <code>dtype=object</code> preserves whether a cell came from Excel as a <code>float</code> (so fractional numbers like <code>12.345</code> can be rejected) or a <code>str</code> (where dots are thousands separators). For dates, pandas defaults to American month-first order, turning <code>\"03/12/2026\"</code> into March 12 without raising an error, so you must parse text explicitly with <code>%d/%m/%Y</code>. Passing <code>errors=\"coerce\"</code> would not stop pandas from misreading <code>03/12/2026</code> as March 12.",
   "gtVi": "Đọc với <code>dtype=object</code> giữ nguyên kiểu gốc của từng ô, giúp phân biệt số thực <code>12.345</code> (cần loại) với chuỗi <code>\"20.000\"</code> (dấu chấm ngăn nghìn). Với ngày, <code>pd.to_datetime</code> mặc định hiểu theo kiểu Mỹ tháng trước ngày sau nên biến <code>\"03/12/2026\"</code> thành 12/3 mà không báo lỗi, vì vậy phải tự đọc chuỗi theo đúng định dạng <code>%d/%m/%Y</code>. Truyền <code>errors=\"coerce\"</code> không hề sửa lỗi đọc nhầm tháng/ngày này."
  },
  {
   "ch": 10,
   "nguon": "py-10-3-pandas-bien-doi",
   "en": "<p>Consider this pandas join where both tables contain a row with a missing <code>city</code>:</p><pre><code>orders = pd.DataFrame({\"code\": [\"SM-1\", \"SM-2\"], \"city\": [\"HN\", None], \"amount\": [100, 200]})\ncities = pd.DataFrame({\"city\": [\"HN\", None], \"region\": [\"north\", \"nowhere\"]})\njoined = orders.merge(cities, on=\"city\", how=\"left\", validate=\"many_to_one\")</code></pre><p>What <code>region</code> value does <code>SM-2</code> get in <code>joined</code>, and how should you prevent this?</p>",
   "vi": "<p>Xét phép ghép bảng pandas sau, trong đó cả hai bảng đều có một dòng thiếu <code>city</code>:</p><pre><code>orders = pd.DataFrame({\"code\": [\"SM-1\", \"SM-2\"], \"city\": [\"HN\", None], \"amount\": [100, 200]})\ncities = pd.DataFrame({\"city\": [\"HN\", None], \"region\": [\"north\", \"nowhere\"]})\njoined = orders.merge(cities, on=\"city\", how=\"left\", validate=\"many_to_one\")</code></pre><p>Trong <code>joined</code>, đơn <code>SM-2</code> nhận giá trị <code>region</code> nào và bạn ngăn việc đó ra sao?</p>",
   "pa": [
    [
     "<code>SM-2</code> gets <code>\"nowhere\"</code> because pandas matches missing keys together; drop them first with <code>cities.dropna(subset=[\"city\"])</code>.",
     "<code>SM-2</code> nhận <code>\"nowhere\"</code> vì pandas ghép ô thiếu với nhau; cần bỏ trước bằng <code>cities.dropna(subset=[\"city\"])</code>."
    ],
    [
     "<code>SM-2</code> gets <code>NaN</code> because <code>None == None</code> never matches in a join, just like <code>NULL</code> in SQL; you only need <code>fillna(\"unknown\")</code> afterward.",
     "<code>SM-2</code> nhận <code>NaN</code> vì <code>None == None</code> không bao giờ khớp khi ghép bảng, y như <code>NULL</code> trong SQL; bạn chỉ cần gọi <code>fillna(\"unknown\")</code> ở sau."
    ],
    [
     "<code>validate=\"many_to_one\"</code> raises <code>MergeError</code> immediately whenever <code>None</code> appears in the right-hand key column, even if it appears only once.",
     "<code>validate=\"many_to_one\"</code> lập tức ném <code>MergeError</code> mỗi khi <code>None</code> xuất hiện ở cột khoá bên phải, kể cả khi chỉ xuất hiện đúng một lần."
    ],
    [
     "<code>SM-2</code> disappears from <code>joined</code> because <code>how=\"left\"</code> skips left rows whose key is missing; switch to <code>how=\"outer\"</code> to keep <code>SM-2</code>.",
     "<code>SM-2</code> bị rơi khỏi <code>joined</code> vì <code>how=\"left\"</code> bỏ qua các dòng bên trái bị thiếu khoá; hãy đổi sang <code>how=\"outer\"</code> để giữ lại <code>SM-2</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike SQL where <code>NULL = NULL</code> never matches, pandas <code>merge</code> treats missing keys as equal, so every order without a city silently inherits <code>\"nowhere\"</code> from the stray row in <code>cities</code>. Calling <code>cities.dropna(subset=[\"city\"])</code> before merging ensures unmatched orders stay missing and can then be filled honestly with <code>\"unknown\"</code>. Because <code>None</code> only appears once in <code>cities</code>, <code>validate=\"many_to_one\"</code> does not complain.",
   "gtVi": "Khác với SQL nơi <code>NULL = NULL</code> không bao giờ khớp, <code>merge</code> của pandas ghép luôn giá trị thiếu với giá trị thiếu, nên mọi đơn không có thành phố đều lặng lẽ nhận <code>\"nowhere\"</code>. Cần gọi <code>cities.dropna(subset=[\"city\"])</code> trước khi ghép để các đơn đó giữ nguyên trạng thái thiếu rồi mới điền <code>\"unknown\"</code>. Vì <code>None</code> chỉ đứng một lần trong <code>cities</code>, <code>validate=\"many_to_one\"</code> không báo lỗi gì."
  },
  {
   "ch": 10,
   "nguon": "py-10-4-sang-ai",
   "en": "<p>An analyst commits a Jupyter notebook (<code>.ipynb</code>) to git after preparing numbers for a meeting. When a teammate runs the notebook from top to bottom on a clean machine, the final total is different, and a secret scanner flags real customer rows and a token inside the commit even though the code cells only read from environment variables. What caused both problems?</p>",
   "vi": "<p>Một bạn commit một tệp Jupyter notebook (<code>.ipynb</code>) lên git sau khi tính số cho buổi họp. Khi đồng nghiệp chạy lại từ đầu tới cuối trên máy sạch thì tổng ra số khác, đồng thời bộ quét bảo mật báo lộ dòng khách hàng thật và token trong commit dù các ô mã chỉ đọc từ biến môi trường. Nguyên nhân của cả hai chuyện là gì?</p>",
   "pa": [
    [
     "Out-of-order cell runs leave hidden state in memory, and <code>.ipynb</code> files save rendered cell outputs like <code>df.head()</code> and tracebacks in git.",
     "Chạy lệch hoặc chạy lại ô để sót trạng thái ẩn trong bộ nhớ, và tệp <code>.ipynb</code> lưu luôn kết quả hiển thị như <code>df.head()</code> hay traceback vào git."
    ],
    [
     "Jupyter caches old variables inside <code>.venv</code> across machines, and git embeds <code>.env</code> secrets inside notebook metadata whenever a notebook is saved in VS Code.",
     "Jupyter lưu đệm biến cũ bên trong <code>.venv</code> qua các máy, còn git tự nhúng bí mật từ <code>.env</code> vào metadata của notebook mỗi khi lưu bằng VS Code."
    ],
    [
     "Notebook cells execute asynchronously in parallel by default causing race conditions, and <code>print()</code> inside Jupyter writes credentials into <code>pyproject.toml</code>.",
     "Các ô notebook mặc định chạy bất đồng bộ song song gây tranh chấp dữ liệu, còn lệnh <code>print()</code> trong Jupyter ghi thông tin đăng nhập vào <code>pyproject.toml</code>."
    ],
    [
     "Pandas uses random row sampling inside notebooks to speed up previews, and Jupyter saves environment variables in cell source code unless you convert to <code>.py</code>.",
     "Pandas tự lấy mẫu ngẫu nhiên trong notebook để xem trước cho nhanh, còn Jupyter lưu biến môi trường vào mã nguồn ô nếu chưa đổi sang tệp <code>.py</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Re-running a cell like <code>price = price * 2</code> mutates state in memory without showing that history on the page, so a notebook result only counts after Restart and Run All. Because <code>.ipynb</code> files save outputs such as <code>df.head()</code> tables or tracebacks containing secrets directly in JSON, you should strip outputs before committing and move recurring jobs into tested <code>.py</code> files. Jupyter does not automatically dump <code>.env</code> into metadata unless output cells print or leak those values.",
   "gtVi": "Chạy lại một ô kiểu <code>price = price * 2</code> làm biến trong bộ nhớ đổi mà trang không hiện lịch sử bấm chạy, nên kết quả chỉ đáng tin sau khi Restart and Run All. Tệp <code>.ipynb</code> lưu cả kết quả của ô như bảng <code>df.head()</code> hay lỗi chứa khoá vào ngay JSON, nên cần xoá output trước khi commit và chuyển việc định kỳ sang tệp <code>.py</code> có test. Jupyter không tự chép <code>.env</code> vào metadata nếu các ô output không in hoặc làm lộ chúng."
  },
  {
   "ch": 10,
   "nguon": "py-10-5-sql",
   "en": "<p>What happens when you run this Python 3.15 script?</p><pre><code>import sqlite3\n\ndb = sqlite3.connect(\":memory:\", autocommit=False)\ndb.execute(\"PRAGMA foreign_keys = ON\")\ndb.executescript(\"\"\"\n    CREATE TABLE customers (id TEXT PRIMARY KEY);\n    CREATE TABLE orders (code TEXT, customer TEXT REFERENCES customers(id));\n\"\"\")\ndb.execute(\"INSERT INTO orders VALUES ('SM-1', 'nobody')\")</code></pre>",
   "vi": "<p>Chuyện gì xảy ra khi chạy đoạn mã Python 3.15 sau?</p><pre><code>import sqlite3\n\ndb = sqlite3.connect(\":memory:\", autocommit=False)\ndb.execute(\"PRAGMA foreign_keys = ON\")\ndb.executescript(\"\"\"\n    CREATE TABLE customers (id TEXT PRIMARY KEY);\n    CREATE TABLE orders (code TEXT, customer TEXT REFERENCES customers(id));\n\"\"\")\ndb.execute(\"INSERT INTO orders VALUES ('SM-1', 'nobody')\")</code></pre>",
   "pa": [
    [
     "The insert succeeds silently because <code>autocommit=False</code> opens a transaction right away and SQLite ignores <code>PRAGMA foreign_keys = ON</code> inside one.",
     "Lệnh chèn chạy trót lọt vì <code>autocommit=False</code> mở giao dịch ngay lập tức và SQLite lặng lẽ bỏ qua <code>PRAGMA foreign_keys = ON</code> bên trong giao dịch."
    ],
    [
     "It raises <code>sqlite3.IntegrityError</code> on the <code>INSERT</code> because <code>PRAGMA foreign_keys = ON</code> was turned on before creating the tables.",
     "Nó ném <code>sqlite3.IntegrityError</code> ngay ở lệnh <code>INSERT</code> vì <code>PRAGMA foreign_keys = ON</code> đã được bật từ trước khi tạo cả hai bảng."
    ],
    [
     "It raises <code>sqlite3.OperationalError</code> on the <code>PRAGMA</code> line because SQLite forbids changing pragmas when <code>autocommit=False</code> is used.",
     "Nó báo <code>sqlite3.OperationalError</code> ngay ở dòng <code>PRAGMA</code> vì SQLite cấm đổi mọi tuỳ chọn pragma khi kết nối mở với <code>autocommit=False</code>."
    ],
    [
     "The insert succeeds only because the tables omit <code>STRICT</code>; adding <code>STRICT</code> to <code>CREATE TABLE orders</code> enforces foreign keys automatically.",
     "Lệnh chèn chạy qua chỉ vì hai bảng thiếu từ khoá <code>STRICT</code>; thêm <code>STRICT</code> vào <code>CREATE TABLE orders</code> sẽ tự động bật kiểm tra khoá ngoại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>autocommit=False</code> (introduced in Python 3.12), Python starts a transaction right away, and SQLite silently ignores <code>PRAGMA foreign_keys = ON</code> inside an active transaction—so <code>PRAGMA foreign_keys</code> stays <code>0</code> and <code>'nobody'</code> is accepted. Open with <code>autocommit=True</code>, run the PRAGMA, and then set <code>db.autocommit = False</code>. Adding <code>STRICT</code> enforces column types, not foreign keys.",
   "gtVi": "Khi mở kết nối với <code>autocommit=False</code> (từ Python 3.12), Python mở sẵn một giao dịch, mà SQLite lại lặng lẽ bỏ qua <code>PRAGMA foreign_keys = ON</code> khi đang ở trong giao dịch—nên kiểm tra khoá ngoại vẫn là <code>0</code> và <code>'nobody'</code> lọt qua. Cần mở với <code>autocommit=True</code>, bật PRAGMA rồi mới đặt <code>db.autocommit = False</code>. Từ khoá <code>STRICT</code> chỉ kiểm kiểu dữ liệu cột chứ không bật khoá ngoại."
  },
  {
   "ch": 10,
   "nguon": "py-10-6-lab",
   "en": "<p>Order <code>SM-7</code> appears in <code>phone.csv</code> with <code>amount = \"unclear\"</code> (loaded as <code>NULL</code>), and later in <code>web.csv</code> with <code>amount = 30000</code>. Your reconciliation script compares a pandas count (<code>raw.dropna(subset=[\"amount\", \"month\"]).drop_duplicates(\"code\")</code>) against this SQL query:</p><pre><code>CASE\n    WHEN amount IS NULL THEN 'no amount'\n    WHEN month IS NULL THEN 'no date'\n    WHEN row_number() OVER (PARTITION BY code ORDER BY file, line) &gt; 1 THEN 'duplicate'\n    ...\nEND</code></pre><p>Why do SQL and pandas disagree on <code>SM-7</code>?</p>",
   "vi": "<p>Đơn <code>SM-7</code> xuất hiện trong <code>phone.csv</code> với <code>amount = \"unclear\"</code> (lưu là <code>NULL</code>), rồi xuất hiện lại trong <code>web.csv</code> với <code>amount = 30000</code>. Script đối chiếu so cách đếm bằng pandas (<code>raw.dropna(subset=[\"amount\", \"month\"]).drop_duplicates(\"code\")</code>) với câu SQL:</p><pre><code>CASE\n    WHEN amount IS NULL THEN 'no amount'\n    WHEN month IS NULL THEN 'no date'\n    WHEN row_number() OVER (PARTITION BY code ORDER BY file, line) &gt; 1 THEN 'duplicate'\n    ...\nEND</code></pre><p>Vì sao SQL và pandas ra kết quả lệch nhau ở đơn <code>SM-7</code>?</p>",
   "pa": [
    [
     "<code>PARTITION BY code</code> ranks the bad row as 1 and the later valid row as 2 (<code>duplicate</code>), while pandas dropped the bad row first.",
     "<code>PARTITION BY code</code> đánh số 1 cho dòng lỗi và biến dòng tốt sau thành số 2 (<code>duplicate</code>), còn pandas đã loại dòng lỗi trước."
    ],
    [
     "SQL evaluates the <code>row_number()</code> branch before <code>WHEN amount IS NULL</code>, so the unreadable row in <code>phone.csv</code> is labeled <code>duplicate</code> instead of <code>no amount</code>.",
     "SQL đánh giá nhánh <code>row_number()</code> trước nhánh <code>WHEN amount IS NULL</code> nên dòng lỗi trong <code>phone.csv</code> bị gắn nhãn <code>duplicate</code> thay vì <code>no amount</code>."
    ],
    [
     "Pandas <code>drop_duplicates(\"code\")</code> defaults to <code>keep=\"last\"</code>, whereas SQL's <code>ORDER BY file, line</code> keeps the first row alphabetically.",
     "<code>drop_duplicates(\"code\")</code> của pandas mặc định <code>keep=\"last\"</code>, trong khi <code>ORDER BY file, line</code> của SQL lại giữ dòng đầu tiên theo thứ tự chữ cái."
    ],
    [
     "SQLite's <code>row_number()</code> skips rows where <code>amount IS NULL</code>, causing SQL to count <code>SM-7</code> twice while pandas counts it once.",
     "Hàm <code>row_number()</code> của SQLite bỏ qua các dòng có <code>amount IS NULL</code>, khiến SQL đếm đơn <code>SM-7</code> hai lần còn pandas chỉ đếm một lần."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Window functions run across the full partition before <code>CASE</code> picks a label, so <code>PARTITION BY code</code> gives the unreadable row rank 1 and marks the valid 30,000 row as <code>duplicate</code>. Partitioning by <code>code, amount IS NULL OR month IS NULL</code> separates unreadable rows from valid rows so both SQL and pandas agree. Pandas <code>drop_duplicates</code> defaults to <code>keep=\"first\"</code>, not <code>\"last\"</code>—it kept the valid row only because <code>dropna</code> removed the broken one first.",
   "gtVi": "Hàm cửa sổ chạy trên cả phân vùng trước khi <code>CASE</code> gắn nhãn, nên <code>PARTITION BY code</code> đánh số 1 cho dòng lỗi và đẩy dòng tốt 30.000 sang số 2 thành <code>duplicate</code>. Sửa thành <code>PARTITION BY code, amount IS NULL OR month IS NULL</code> sẽ tách riêng dòng lỗi để SQL khớp với pandas. <code>drop_duplicates</code> của pandas mặc định <code>keep=\"first\"</code> chứ không phải <code>\"last\"</code>—nó giữ dòng tốt vì <code>dropna</code> đã loại dòng lỗi từ trước."
  },
  {
   "ch": 11,
   "nguon": "py-11-1-thiet-ke-cong-cu",
   "en": "<p>Before building a CLI that compares delivery delays against a public weather archive API, a teammate proposes two shortcuts: (1) build the API module, pandas core, and CLI separately and wire them together on the final day, and (2) send raw customer street addresses directly to a third-party API so you do not have to maintain a local <code>cities.csv</code>. What is wrong with both proposals?</p>",
   "vi": "<p>Trước khi dựng công cụ CLI so độ trễ giao hàng với API thời tiết công khai, đồng nghiệp đề xuất hai đường tắt: (1) làm riêng từng phần API, lõi pandas và CLI rồi ngày cuối mới ghép, và (2) gửi thẳng địa chỉ nhà khách hàng lên API bên thứ ba cho khỏi phải giữ tệp <code>cities.csv</code>. Cả hai đề xuất hỏng ở đâu?</p>",
   "pa": [
    [
     "Late integration hides interface mismatches until the last day, and sending customer street addresses leaks personal data without a contract.",
     "Để cuối mới ghép sẽ giấu lỗi lệch giao diện tới phút chót, còn gửi địa chỉ nhà làm lộ dữ liệu cá nhân khách hàng ra bên ngoài."
    ],
    [
     "Building a walking skeleton prevents writing unit tests for the core, and sending street addresses fails mainly because <code>httpx</code> cannot encode Vietnamese accents in URL parameters.",
     "Dựng bộ khung biết đi sẽ không viết được unit test cho phần lõi, còn gửi địa chỉ hỏng chủ yếu vì <code>httpx</code> không mã hoá được dấu tiếng Việt trong tham số URL."
    ],
    [
     "Separating <code>analyse.py</code> from <code>weather.py</code> causes circular imports in <code>pyproject.toml</code>, and sending street addresses breaks the API's 600-calls-per-minute limit.",
     "Tách <code>analyse.py</code> khỏi <code>weather.py</code> gây lỗi import vòng trong <code>pyproject.toml</code>, còn gửi địa chỉ nhà làm vượt giới hạn 600 lời gọi mỗi phút của API."
    ],
    [
     "A walking skeleton requires paid API keys from day one, and a local <code>cities.csv</code> file cannot be bundled inside a Python wheel built with <code>uv_build</code>.",
     "Bộ khung biết đi bắt buộc phải có khoá API trả phí từ ngày đầu, còn tệp <code>cities.csv</code> nội bộ thì không đóng gói vào wheel Python bằng <code>uv_build</code> được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A walking skeleton connects a thin CLI, dummy edge, and core on day one so you replace dummies one by one while the tool stays runnable and installable. For privacy, plan explicitly what leaves your system: sending only city coordinates and dates avoids exposing customer addresses to an external service. Local package data like <code>cities.csv</code> bundles cleanly into a wheel and is read via <code>importlib.resources</code>.",
   "gtVi": "Bộ khung biết đi nối sẵn CLI, phần rìa giả và lõi ngay ngày đầu để thay dần từng mảnh mà cả công cụ vẫn chạy và cài được. Về bảo mật dữ liệu, phải chốt rõ mình gửi gì ra ngoài: chỉ gửi toạ độ thành phố và ngày thay vì tuồn địa chỉ khách cho bên thứ ba. Tệp dữ liệu như <code>cities.csv</code> đóng gói bình thường vào wheel và đọc qua <code>importlib.resources</code>."
  },
  {
   "ch": 11,
   "nguon": "py-11-2-xay-dung-goi-api",
   "en": "<p>Your CLI caches valid weather responses as JSON files on disk. For a 14-day request ending yesterday, the weather API returns HTTP 200 with valid JSON, except yesterday's <code>precipitation_sum</code> is still <code>null</code> (not measured yet). How should <code>load_city()</code> handle this response?</p>",
   "vi": "<p>Công cụ CLI lưu đệm các câu trả lời thời tiết hợp lệ thành tệp JSON trên đĩa. Với yêu cầu 14 ngày kết thúc vào hôm qua, API trả mã 200 với JSON đúng cấu trúc, chỉ có lượng mưa hôm qua còn là <code>null</code> (chưa đo xong). Hàm <code>load_city()</code> nên xử lý câu trả lời này thế nào?</p>",
   "pa": [
    [
     "Return the parsed days with yesterday marked unknown, but skip caching the file so later runs fetch the complete answer.",
     "Trả về dữ liệu đã đọc với hôm qua đánh dấu thiếu, nhưng không lưu đệm để lần chạy sau hỏi lại bản đầy đủ."
    ],
    [
     "Save the JSON to the cache immediately so offline runs stay fast, and replace <code>null</code> with <code>0.0</code> mm so yesterday counts as a dry day.",
     "Lưu ngay JSON vào bộ nhớ đệm để chạy offline cho nhanh, đồng thời thay <code>null</code> bằng <code>0.0</code> mm để tính hôm qua là ngày khô."
    ],
    [
     "Reject the entire 14-day response as <code>\"unexpected answer\"</code> and discard all 13 known days so partial data never reaches the report.",
     "Từ chối toàn bộ phản hồi 14 ngày với lý do <code>\"unexpected answer\"</code> và bỏ luôn 13 ngày đã có để dữ liệu thiếu không bao giờ vào báo cáo."
    ],
    [
     "Write the JSON to a <code>.part</code> cache file and keep retrying in a tight loop until the weather service fills in yesterday's measurement.",
     "Ghi JSON vào tệp đệm đuôi <code>.part</code> rồi gọi lại liên tục trong vòng lặp cho tới khi dịch vụ thời tiết điền xong số liệu hôm qua."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>null</code> value for yesterday is normal today, but if you cache it, next week's run will still read that stale <code>null</code> forever instead of getting the final number. Using the response without saving it keeps today's report honest while ensuring future runs ask the API again. Replacing <code>null</code> with <code>0.0</code> fabricates data and silently corrupts the dry-day statistics.",
   "gtVi": "Giá trị <code>null</code> cho hôm qua là chuyện bình thường ở thời điểm hôm nay, nhưng nếu lưu vào bộ nhớ đệm thì tuần sau chạy lại vẫn đọc phải bản thiếu đó mãi mãi. Dùng ngay cho báo cáo hôm nay nhưng không lưu đệm giúp báo cáo trung thực mà lần sau vẫn tự lấy được số đầy đủ. Thay <code>null</code> thành <code>0.0</code> là bịa số liệu và làm lệch tỉ lệ ngày khô."
  },
  {
   "ch": 11,
   "nguon": "py-11-2-xay-dung-goi-api",
   "en": "<p>The weather API returns two parallel JSON arrays, <code>daily.time</code> and <code>daily.precipitation_sum</code>. Your parser validates them with Pydantic, builds <code>rain = dict(zip(daily.time, daily.precipitation_sum, strict=True))</code>, and checks <code>if not rain.keys() &lt;= asked: raise ValueError(...)</code>. What specific bugs do <code>strict=True</code> and <code>rain.keys() &lt;= asked</code> catch?</p>",
   "vi": "<p>API thời tiết trả về hai mảng JSON song song là <code>daily.time</code> và <code>daily.precipitation_sum</code>. Hàm đọc của bạn kiểm bằng Pydantic, ghép <code>rain = dict(zip(daily.time, daily.precipitation_sum, strict=True))</code> và kiểm <code>if not rain.keys() &lt;= asked: raise ValueError(...)</code>. Hai bước <code>strict=True</code> và <code>rain.keys() &lt;= asked</code> chặn đúng những lỗi nào?</p>",
   "pa": [
    [
     "<code>strict=True</code> catches mismatched lengths that shift rain onto wrong dates, and <code>&lt;= asked</code> rejects dates outside the requested range.",
     "<code>strict=True</code> bắt lỗi lệch độ dài làm trượt mưa sang sai ngày, còn <code>&lt;= asked</code> chặn ngày nằm ngoài khoảng đã hỏi."
    ],
    [
     "<code>strict=True</code> forbids <code>None</code> values inside <code>precipitation_sum</code>, and <code>&lt;= asked</code> requires the API to return every single day in <code>asked</code> with zero gaps.",
     "<code>strict=True</code> cấm giá trị <code>None</code> trong <code>precipitation_sum</code>, còn <code>&lt;= asked</code> bắt buộc API phải trả đủ từng ngày một trong <code>asked</code> không được thiếu."
    ],
    [
     "<code>strict=True</code> stops Pydantic from converting ISO strings into <code>date</code> objects, and <code>&lt;= asked</code> removes duplicate dates returned by the API.",
     "<code>strict=True</code> ngăn Pydantic tự đổi chuỗi ISO sang đối tượng <code>date</code>, còn <code>&lt;= asked</code> tự động loại bỏ các ngày bị trùng do API trả về."
    ],
    [
     "<code>strict=True</code> sorts both arrays chronologically before zipping them, and <code>&lt;= asked</code> shifts UTC dates into the <code>Asia/Ho_Chi_Minh</code> timezone.",
     "<code>strict=True</code> tự sắp xếp hai mảng theo thứ tự thời gian trước khi ghép, còn <code>&lt;= asked</code> đổi ngày theo UTC sang múi giờ <code>Asia/Ho_Chi_Minh</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without <code>strict=True</code> (and a length validator), <code>zip</code> silently stops at the shorter list, misaligning dates and precipitation values if one entry is dropped. Using subset check <code>&lt;= asked</code> catches responses for the wrong month while still allowing valid partial responses (fewer days than <code>asked</code>) to be used for today's report—unlike <code>== asked</code>, which is checked only when deciding whether to save the cache.",
   "gtVi": "Không có <code>strict=True</code> (và kiểm độ dài), <code>zip</code> sẽ âm thầm cắt theo mảng ngắn hơn, làm ngày bị ghép nhầm sang lượng mưa của ngày bên cạnh. Phép tập con <code>&lt;= asked</code> chặn câu trả lời của nhầm tháng nhưng vẫn cho phép dùng câu trả lời thiếu vài ngày (khác với <code>== asked</code> vốn chỉ dùng để quyết định có lưu đệm hay không)."
  },
  {
   "ch": 11,
   "nguon": "py-11-3-xu-ly-pandas",
   "en": "<p>Look at this snippet that classifies delivery days by rainfall in pandas:</p><pre><code>table = deliveries.merge(weather, on=[\"city\", \"day\"], how=\"left\", validate=\"one_to_one\")\ntable[\"kind\"] = \"dry\"\ntable.loc[table[\"mm\"] &gt;= limit, \"kind\"] = \"rain\"</code></pre><p>If Da Nang is missing weather data (<code>mm</code> is <code>NaN</code>) for 3 days, what silent bug happens and how do you fix it?</p>",
   "vi": "<p>Xem đoạn mã pandas phân loại ngày giao hàng theo lượng mưa sau:</p><pre><code>table = deliveries.merge(weather, on=[\"city\", \"day\"], how=\"left\", validate=\"one_to_one\")\ntable[\"kind\"] = \"dry\"\ntable.loc[table[\"mm\"] &gt;= limit, \"kind\"] = \"rain\"</code></pre><p>Nếu Đà Nẵng bị thiếu số liệu thời tiết (<code>mm</code> là <code>NaN</code>) trong 3 ngày, lỗi âm thầm nào xảy ra và sửa ra sao?</p>",
   "pa": [
    [
     "<code>NaN &gt;= limit</code> is <code>False</code> so missing days stay <code>\"dry\"</code>; add <code>table.loc[table[\"mm\"].isna(), \"kind\"] = \"unknown\"</code>.",
     "<code>NaN &gt;= limit</code> là <code>False</code> nên ngày thiếu vẫn thành <code>\"dry\"</code>; thêm <code>table.loc[table[\"mm\"].isna(), \"kind\"] = \"unknown\"</code>."
    ],
    [
     "<code>table[\"mm\"] &gt;= limit</code> raises <code>TypeError</code> when <code>NaN</code> is present; fill missing rainfall with <code>0.0</code> right after <code>merge</code>.",
     "<code>table[\"mm\"] &gt;= limit</code> ném <code>TypeError</code> khi gặp <code>NaN</code>; hãy điền <code>0.0</code> cho các ô lượng mưa bị thiếu ngay sau <code>merge</code>."
    ],
    [
     "<code>how=\"left\"</code> drops the 3 rows whose <code>mm</code> is missing during <code>merge</code>; switch to <code>how=\"outer\"</code> so Da Nang stays in the table.",
     "<code>how=\"left\"</code> loại bỏ 3 dòng thiếu <code>mm</code> ngay lúc <code>merge</code>; hãy đổi sang <code>how=\"outer\"</code> để Đà Nẵng không bị mất khỏi bảng."
    ],
    [
     "<code>table.loc</code> sets <code>kind</code> to <code>NaN</code> for those 3 rows and <code>groupby</code> counts them as rainy; pass <code>dropna=False</code> to <code>loc</code>.",
     "<code>table.loc</code> gán <code>kind</code> thành <code>NaN</code> cho 3 dòng đó và <code>groupby</code> gom chúng vào ngày mưa; hãy truyền <code>dropna=False</code> cho <code>loc</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Every comparison with <code>NaN</code> evaluates to <code>False</code> in pandas (just like in JavaScript and NumPy), so rows without weather never match <code>&gt;= limit</code> and quietly remain <code>\"dry\"</code>. Explicitly assigning <code>\"unknown\"</code> where <code>table[\"mm\"].isna()</code> keeps missing days out of both dry and rainy shares. Filling <code>NaN</code> with <code>0.0</code> would produce the exact same bug by pretending missing days were dry.",
   "gtVi": "Mọi phép so sánh với <code>NaN</code> trong pandas đều ra <code>False</code> (y như JavaScript và NumPy), nên các ngày thiếu số liệu không thoả <code>&gt;= limit</code> và lặng lẽ giữ nhãn <code>\"dry\"</code>. Gán riêng <code>\"unknown\"</code> cho <code>table[\"mm\"].isna()</code> tách các ngày thiếu ra khỏi cả nhóm khô lẫn nhóm mưa. Điền <code>0.0</code> cho <code>NaN</code> cũng mắc đúng lỗi đó vì coi ngày không biết thời tiết là ngày khô."
  },
  {
   "ch": 11,
   "nguon": "py-11-3-xu-ly-pandas",
   "en": "<p>Your report compares dry vs. rainy late rates across 4 cities over 14 days. A manager suggests: (a) adding a combined <code>\"Total\"</code> row across all 4 cities, (b) trying cutoffs of 3 mm, 5 mm, and 8 mm and picking 8 mm because the gap looks largest, and (c) stating \"rain causes delays\" after a permutation test returns 0.03. Which TWO statements are right? (Choose TWO)</p>",
   "vi": "<p>Báo cáo so tỉ lệ trễ ngày khô và ngày mưa của 4 thành phố trong 14 ngày. Quản lý gợi ý: (a) thêm dòng <code>\"Tổng\"</code> gộp cả 4 thành phố, (b) thử các mốc 3 mm, 5 mm, 8 mm rồi chọn 8 mm vì chỗ đó chênh rõ nhất, và (c) kết luận \"mưa gây ra trễ\" khi phép thử hoán vị ra 0,03. Hai nhận định nào sau đây đúng? (Chọn HAI)</p>",
   "pa": [
    [
     "Fix the rain cutoff before seeing the results, and keep cities separate so a pooled total does not hide a city that behaves differently.",
     "Chốt mốc mưa trước khi nhìn số, và giữ riêng từng thành phố để dòng tổng gộp không che mất nơi có hành vi khác biệt."
    ],
    [
     "A permutation test under 5% only says chance rarely causes that gap; it does not prove rain itself is the direct cause of delays.",
     "Phép thử hoán vị dưới 5% chỉ nói tình cờ khó tạo ra chênh lệch đó; nó không chứng minh bản thân mưa là nguyên nhân trực tiếp."
    ],
    [
     "With 3 dry days and 3 rainy days whose late rates do not overlap at all, a two-sided permutation test always gives under 5% and confirms a real effect.",
     "Với 3 ngày khô và 3 ngày mưa có tỉ lệ trễ tách biệt hẳn không chồng lấn, phép thử hoán vị hai phía luôn cho kết quả dưới 5% và xác nhận khác biệt thật."
    ],
    [
     "Pooling all 4 cities into one <code>\"Total\"</code> row always gives a cleaner answer because larger totals remove city-level noise without hiding differences.",
     "Gộp cả 4 thành phố vào một dòng <code>\"Tổng\"</code> luôn cho câu trả lời sạch hơn vì tổng lớn giúp khử nhiễu mà không làm mất khác biệt giữa các thành phố."
    ],
    [
     "Running the 5% permutation test separately across 20 cities guarantees zero false alarms as long as every city has at least 14 days of data.",
     "Chạy phép thử hoán vị với ngưỡng 5% trên 20 thành phố riêng biệt bảo đảm không có báo động giả miễn là mỗi thành phố có đủ 14 ngày dữ liệu."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Choosing the threshold after looking at the numbers measures your wish rather than reality, and pooling cities hides cases where one city (such as Ho Chi Minh City in the lesson) shows no difference while others do. A permutation test also measures only whether random label shuffling explains the gap, not causation. Notice why 3 vs. 3 days fails: six days have only 20 possible splits and 2 are as extreme as the observed split (10% &gt;= 5%), so even zero overlap is too little data.",
   "gtVi": "Chọn mốc mưa sau khi nhìn số là tự chỉnh công tắc cho vừa ý, còn gộp dòng tổng dễ che mất nơi không bị ảnh hưởng (như TP. HCM trong bài). Phép thử hoán vị chỉ đánh giá khả năng do tình cờ khi xáo nhãn chứ không chứng minh quan hệ nhân quả. Lưu ý ca 3 ngày với 3 ngày: 6 ngày chỉ có 20 cách chia, trong đó 2 cách lệch cực đại như thật (10% &gt;= 5%), nên dù không chồng lấn vẫn chưa đủ dữ liệu."
  },
  {
   "ch": 11,
   "nguon": "py-11-4-test-va-tong-ket",
   "en": "<p>A unit test for <code>compare(deliveries, rain, limit=5)</code> uses these four rows for one city and asserts <code>late_dry == 5.0</code> and <code>late_rain == 20.0</code>:</p><ul><li>Day 1: 10 orders, 5 late, <code>0.0</code> mm</li><li>Day 2: 90 orders, 0 late, <code>4.9</code> mm</li><li>Day 3: 50 orders, 10 late, <code>5.0</code> mm</li><li>Day 4: 50 orders, 9 late, <code>None</code> (missing weather)</li></ul><p>Why is this small test set much stronger than four uniform 50-order days with 0 mm and 20 mm?</p>",
   "vi": "<p>Một bài test cho <code>compare(deliveries, rain, limit=5)</code> dùng đúng bốn dòng sau cho một thành phố và kiểm <code>late_dry == 5.0</code>, <code>late_rain == 20.0</code>:</p><ul><li>Ngày 1: 10 đơn, 5 trễ, <code>0.0</code> mm</li><li>Ngày 2: 90 đơn, 0 trễ, <code>4.9</code> mm</li><li>Ngày 3: 50 đơn, 10 trễ, <code>5.0</code> mm</li><li>Ngày 4: 50 đơn, 9 trễ, <code>None</code> (thiếu thời tiết)</li></ul><p>Vì sao bộ số nhỏ này bắt lỗi tốt hơn hẳn bốn ngày đều 50 đơn với 0 mm và 20 mm?</p>",
   "pa": [
    [
     "Unweighted averages give 25% instead of 5.0%, <code>&gt;</code> instead of <code>&gt;=</code> drops 5.0 mm, and treating <code>None</code> as dry changes 5.0%.",
     "Lấy trung bình ngày ra 25% thay vì 5,0%, viết <code>&gt;</code> thay <code>&gt;=</code> mất mốc 5,0 mm, còn coi <code>None</code> là khô làm đổi 5,0%."
    ],
    [
     "It guarantees 100% branch coverage in <code>pytest --cov</code> because pandas executes separate compiled C loops for <code>0.0</code>, <code>4.9</code>, and <code>5.0</code>.",
     "Nó bảo đảm độ phủ nhánh 100% trong <code>pytest --cov</code> vì pandas chạy các vòng lặp C biên dịch riêng cho <code>0.0</code>, <code>4.9</code> và <code>5.0</code>."
    ],
    [
     "It replaces the need to keep a recorded real API response in tests because these four rows verify the external weather JSON schema at the same time.",
     "Nó thay thế luôn việc lưu một phản hồi API thật làm test vì bốn dòng này kiểm luôn cấu trúc JSON từ dịch vụ thời tiết bên ngoài."
    ],
    [
     "It avoids floating-point rounding altogether so <code>compare()</code> can use exact integer division instead of <code>round(..., 1)</code>.",
     "Nó tránh hoàn toàn việc làm tròn số thực để <code>compare()</code> chỉ cần dùng phép chia nguyên thay cho <code>round(..., 1)</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Good test inputs are chosen so that every wrong implementation produces a distinct wrong result: unequal order counts (10 vs. 90) expose unweighted averaging, <code>4.9</code> vs. <code>5.0</code> tests the exact <code>&gt;=</code> boundary, and Day 4 with <code>None</code> catches missing weather leaking into dry days. Notice this tests the core analysis logic only—you still need a separate test with a recorded real API response in case the upstream JSON format changes.",
   "gtVi": "Dữ liệu test tốt được chọn sao cho mỗi lỗi viết sai đều cho ra một con số khác hẳn: 10 đơn bên cạnh 90 đơn làm lộ lỗi lấy trung bình tỉ lệ ngày, <code>4.9</code> cạnh <code>5.0</code> kiểm ranh giới <code>&gt;=</code>, còn ngày 4 có <code>None</code> bắt lỗi gộp ngày thiếu vào ngày khô. Test này chỉ kiểm phần lõi phân tích—bạn vẫn cần test riêng dùng câu trả lời thật đã ghi lại phòng khi API đổi định dạng."
  },
  {
   "ch": 12,
   "nguon": "py-12-1-nhan-viec",
   "en": "<p>Accounting adds a rule for COD reconciliation: \"Up to 1,000 dong short is fine as <code>'ok (coins)'</code>, but someone who paid 0 dong may have forgotten to go to the bank.\" Look at this code:</p><pre><code>def verdict(orders: int, expected: int, paid: int) -&gt; str:\n    missing = expected - paid\n    if missing == 0:\n        return \"ok\"\n    if orders == 0:\n        return \"no orders\"\n    if 0 &lt; missing &lt;= 1_000:\n        return \"ok (coins)\"\n    if paid == 0:\n        return \"nothing paid\"\n    return \"short\" if missing &gt; 0 else \"too much\"</code></pre><p>Which case produces the wrong verdict, and how should it be fixed?</p>",
   "vi": "<p>Phòng kế toán thêm luật đối chiếu COD: \"Thiếu tới 1.000 đồng thì ghi <code>'ok (coins)'</code>, nhưng ai nộp 0 đồng có khi quên chưa ra ngân hàng.\" Xem đoạn mã:</p><pre><code>def verdict(orders: int, expected: int, paid: int) -&gt; str:\n    missing = expected - paid\n    if missing == 0:\n        return \"ok\"\n    if orders == 0:\n        return \"no orders\"\n    if 0 &lt; missing &lt;= 1_000:\n        return \"ok (coins)\"\n    if paid == 0:\n        return \"nothing paid\"\n    return \"short\" if missing &gt; 0 else \"too much\"</code></pre><p>Ca nào cho ra kết luận sai và cần sửa thế nào?</p>",
   "pa": [
    [
     "<code>(1, 700, 0)</code> returns <code>\"ok (coins)\"</code> instead of <code>\"nothing paid\"</code>; check <code>paid == 0</code> before the coin rule.",
     "<code>(1, 700, 0)</code> ra <code>\"ok (coins)\"</code> thay vì <code>\"nothing paid\"</code>; kiểm tra <code>paid == 0</code> trước luật tiền xu."
    ],
    [
     "<code>(1, 0, 0)</code> returns <code>\"nothing paid\"</code> instead of <code>\"ok\"</code>; move <code>if paid == 0:</code> after <code>if missing &gt; 0:</code>.",
     "<code>(1, 0, 0)</code> trả về <code>\"nothing paid\"</code> thay vì <code>\"ok\"</code>; hãy chuyển <code>if paid == 0:</code> xuống sau <code>if missing &gt; 0:</code>."
    ],
    [
     "<code>(2, 5_000, 4_000)</code> returns <code>\"short\"</code> instead of <code>\"ok (coins)\"</code>; change <code>missing &lt;= 1_000</code> to <code>missing &lt; 1_000</code>.",
     "<code>(2, 5_000, 4_000)</code> trả về <code>\"short\"</code> thay vì <code>\"ok (coins)\"</code>; hãy đổi <code>missing &lt;= 1_000</code> thành <code>missing &lt; 1_000</code>."
    ],
    [
     "<code>(0, 0, 700)</code> returns <code>\"ok (coins)\"</code> instead of <code>\"no orders\"</code>; replace <code>0 &lt; missing</code> with <code>abs(missing) &lt;= 1_000</code>.",
     "<code>(0, 0, 700)</code> trả về <code>\"ok (coins)\"</code> thay vì <code>\"no orders\"</code>; hãy thay <code>0 &lt; missing</code> bằng <code>abs(missing) &lt;= 1_000</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For <code>(orders=1, expected=700, paid=0)</code>, <code>missing</code> is <code>700</code>, which matches <code>0 &lt; missing &lt;= 1_000</code> first and wrongly reports <code>\"ok (coins)\"</code> even though the driver paid nothing at all. Moving <code>if paid == 0:</code> above the coin tolerance fixes it—while keeping <code>if missing == 0:</code> first so <code>(1, 0, 0)</code> still returns <code>\"ok\"</code>. For <code>(0, 0, 700)</code>, <code>if orders == 0:</code> already runs earlier and returns <code>\"no orders\"</code>.",
   "gtVi": "Với ca <code>(orders=1, expected=700, paid=0)</code>, <code>missing</code> bằng <code>700</code> rơi ngay vào nhánh <code>0 &lt; missing &lt;= 1_000</code> và báo nhầm <code>\"ok (coins)\"</code> dù tài xế chưa nộp đồng nào. Đưa <code>if paid == 0:</code> lên trước ngưỡng tiền xu sẽ xử lý đúng, trong khi giữ <code>if missing == 0:</code> trên cùng vẫn cho <code>(1, 0, 0)</code> ra <code>\"ok\"</code>. Ca <code>(0, 0, 700)</code> đã được nhánh <code>if orders == 0:</code> trả về <code>\"no orders\"</code> từ trước."
  },
  {
   "ch": 12,
   "nguon": "py-12-2-doc-gom",
   "en": "<p>A branch drops <code>HN_2026-12-22.csv</code> with an order amount of <code>100</code>. An hour later, a clerk sends a mistaken correction with <code>70</code>. Realizing the mistake, the clerk re-drops the original file with <code>100</code>. If your inbox script skips any file whose content hash is already stored in a <code>seen_files</code> table, what goes wrong?</p>",
   "vi": "<p>Một chi nhánh thả tệp <code>HN_2026-12-22.csv</code> có số tiền <code>100</code>. Một giờ sau nhân viên gửi nhầm bản sửa ghi <code>70</code>, rồi phát hiện sai nên thả lại tệp gốc ghi <code>100</code>. Nếu script thu gom bỏ qua mọi tệp có mã băm nội dung đã nằm trong bảng <code>seen_files</code>, chuyện gì bị hỏng?</p>",
   "pa": [
    [
     "The re-sent <code>100</code> file is skipped as already seen, leaving accounting at <code>70</code>; compare only against current DB rows instead.",
     "Tệp <code>100</code> gửi lại bị bỏ qua vì đã thấy, khiến sổ sách kẹt ở <code>70</code>; hãy chỉ so với các dòng hiện tại trong DB."
    ],
    [
     "Both <code>70</code> and <code>100</code> get added together into <code>170</code> because SQLite keeps previous rows when a duplicate content hash is skipped.",
     "Cả <code>70</code> và <code>100</code> bị cộng dồn thành <code>170</code> vì SQLite giữ lại các dòng cũ mỗi khi một mã băm nội dung trùng bị bỏ qua."
    ],
    [
     "The re-sent file overwrites <code>70</code> cleanly, but SQLite raises <code>IntegrityError</code> because the primary key <code>(branch, day)</code> only allows two versions per day.",
     "Tệp gửi lại ghi đè được <code>70</code> nhưng SQLite báo <code>IntegrityError</code> vì khoá chính <code>(branch, day)</code> chỉ cho phép tối đa hai phiên bản mỗi ngày."
    ],
    [
     "The re-sent file is moved into <code>failed/</code> because browser downloads append <code>(1)</code> to the filename, which is rejected by the filename regex.",
     "Tệp gửi lại bị đẩy vào <code>failed/</code> vì trình duyệt tự thêm <code>(1)</code> vào tên tệp khiến biểu thức chính quy tên tệp từ chối."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A permanent \"already seen\" hash list breaks whenever someone reverts to an earlier file: <code>100 -&gt; 70 -&gt; 100</code> silently keeps <code>70</code>. Comparing incoming rows only against the <em>current</em> stored rows for <code>(branch, day)</code> makes exact consecutive repeats a safe no-op while letting a revert to <code>100</code> replace <code>70</code> and trigger an updated report. Primary keys on <code>(branch, day)</code> use <code>ON CONFLICT DO UPDATE</code> to increment <code>version</code> indefinitely.",
   "gtVi": "Danh sách \"đã thấy rồi\" vĩnh viễn sẽ hỏng mỗi khi người dùng quay về tệp cũ: chuỗi <code>100 -&gt; 70 -&gt; 100</code> bị kẹt lại ở số sai <code>70</code>. Chỉ so tệp mới với các dòng <em>hiện tại</em> của <code>(branch, day)</code> giúp lặp cùng tệp hai lần liền vô hại, còn gửi lại bản <code>100</code> sau bản <code>70</code> vẫn cập nhật đúng và kích hoạt báo cáo mới. Khoá chính <code>(branch, day)</code> dùng <code>ON CONFLICT DO UPDATE</code> nên tăng <code>version</code> bao nhiêu lần cũng được."
  },
  {
   "ch": 12,
   "nguon": "py-12-3-bao-cao-excel",
   "en": "<p>Your script fills an Excel template with <code>openpyxl</code>: driver rows start at row 7, cell <code>B3</code> holds the template formula <code>=SUM(C7:C500)</code>, and cell <code>D3</code> holds the total computed by Python. One morning there are 495 drivers, and a manager opens the attached <code>.xlsx</code> on a phone whose preview shows only stored values, before opening it in desktop Excel. What do <code>B3</code> and <code>D3</code> show in these two views?</p>",
   "vi": "<p>Script của bạn điền vào tệp mẫu Excel bằng <code>openpyxl</code>: dòng tài xế bắt đầu từ dòng 7, ô <code>B3</code> giữ công thức mẫu <code>=SUM(C7:C500)</code>, còn ô <code>D3</code> ghi tổng do Python tính. Một sáng có 495 tài xế, và quản lý mở tệp <code>.xlsx</code> trên điện thoại, nơi bản xem trước chỉ hiện giá trị đã lưu sẵn, trước khi mở bằng Excel trên máy tính. Ô <code>B3</code> và <code>D3</code> hiện ra sao ở hai nơi này?</p>",
   "pa": [
    [
     "Phone previews show <code>B3</code> blank since <code>openpyxl</code> never calculates formulas, and Excel sums only 494 rows in <code>B3</code> while <code>D3</code> includes row 501.",
     "Điện thoại thấy <code>B3</code> trống vì <code>openpyxl</code> không tính công thức, còn Excel chỉ cộng 494 dòng ở <code>B3</code> trong khi <code>D3</code> tính cả dòng 501."
    ],
    [
     "<code>openpyxl</code> automatically extends <code>=SUM(C7:C500)</code> to <code>C501</code> when row 501 is written, so <code>B3</code> and <code>D3</code> match in Excel, though <code>B3</code> shows <code>#REF!</code> on the phone.",
     "<code>openpyxl</code> tự động mở rộng <code>=SUM(C7:C500)</code> thành <code>C501</code> khi ghi dòng 501 nên <code>B3</code> và <code>D3</code> khớp nhau trong Excel, chỉ hiện <code>#REF!</code> trên điện thoại."
    ],
    [
     "<code>openpyxl</code> evaluates and caches <code>B3</code> during <code>book.save()</code> so both cells show identical totals on the phone, while <code>D3</code> exists only to block Excel formula injection.",
     "<code>openpyxl</code> tự tính và lưu sẵn kết quả <code>B3</code> lúc <code>book.save()</code> nên điện thoại thấy cả hai tổng giống nhau, còn <code>D3</code> chỉ dùng để chặn chèn công thức Excel."
    ],
    [
     "Putting totals in row 3 instead of below row 500 causes <code>openpyxl</code> to shift <code>B3</code> downward as rows are added, making <code>D3</code> necessary to keep the sum fixed at the top.",
     "Đặt tổng ở dòng 3 thay vì dưới dòng 500 làm <code>openpyxl</code> đẩy ô <code>B3</code> xuống dưới khi thêm dòng, nên cần <code>D3</code> để giữ tổng cố định ở đầu trang."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>openpyxl</code> preserves formulas but never evaluates them, so cached formula results remain empty until desktop Excel opens and recalculates the sheet. Rows 7 through 500 hold only 494 drivers, so driver #495 on row 501 falls outside <code>=SUM(C7:C500)</code>; placing Python's control total in <code>D3</code> right next to <code>B3</code> immediately catches both truncated formula ranges and manual edits. Placing sums <em>above</em> the table is actually recommended because rows appended below never displace them.",
   "gtVi": "<code>openpyxl</code> giữ nguyên công thức nhưng không bao giờ tính giúp, nên giá trị lưu sẵn bị trống cho tới khi mở bằng Excel trên máy tính. Từ dòng 7 tới dòng 500 chỉ chứa được 494 tài xế, nên người thứ 495 ở dòng 501 rơi khỏi <code>=SUM(C7:C500)</code>; đặt tổng kiểm của Python ở <code>D3</code> ngay cạnh <code>B3</code> giúp lộ ngay lỗi thiếu phạm vi hoặc sửa tay. Thực tế đặt tổng <em>phía trên</em> bảng mới là cách nên làm vì thêm dòng bên dưới không đẩy ô tổng đi."
  },
  {
   "ch": 12,
   "nguon": "py-12-4-lich-chay",
   "en": "<p>To stop a hung scheduled job from holding its SQLite lock forever, you write a watchdog on Linux/macOS that launches <code>[\"uv\", \"run\", \"--no-sync\", \"codcheck\", \"run\"]</code> with <code>subprocess.Popen(...)</code> and calls <code>process.kill()</code> if <code>process.communicate(timeout=900)</code> times out. After a timeout, the watchdog exits, yet the next scheduled run still logs <code>\"another run is still going on\"</code>. Why?</p>",
   "vi": "<p>Để chặn một lượt chạy định kỳ bị treo giữ khoá SQLite mãi mãi, bạn viết trình canh trên Linux/macOS gọi <code>[\"uv\", \"run\", \"--no-sync\", \"codcheck\", \"run\"]</code> bằng <code>subprocess.Popen(...)</code> và gọi <code>process.kill()</code> khi <code>process.communicate(timeout=900)</code> hết giờ. Sau khi hết giờ và trình canh đã thoát, lượt chạy kế tiếp vẫn ghi log <code>\"another run is still going on\"</code>. Vì sao?</p>",
   "pa": [
    [
     "<code>process.kill()</code> ends only <code>uv</code>, leaving child <code>python</code> holding the lock; use <code>start_new_session=True</code> and <code>os.killpg(...)</code>.",
     "<code>process.kill()</code> chỉ dừng <code>uv</code>, còn tiến trình con <code>python</code> vẫn giữ khoá; hãy dùng <code>start_new_session=True</code> và <code>os.killpg(...)</code>."
    ],
    [
     "<code>SIGKILL</code> skips the <code>finally</code> block in <code>only_one()</code>, so SQLite leaves <code>lock.db</code> permanently locked until you delete the file manually.",
     "<code>SIGKILL</code> bỏ qua khối <code>finally</code> trong <code>only_one()</code> nên SQLite để <code>lock.db</code> bị khoá vĩnh viễn cho tới khi bạn tự xoá tệp bằng tay."
    ],
    [
     "<code>process.communicate(timeout=900)</code> sends <code>SIGTERM</code> to <code>python</code>, which ignores it because <code>do_run()</code> catches <code>Exception</code> at the top level.",
     "<code>process.communicate(timeout=900)</code> gửi <code>SIGTERM</code> cho <code>python</code>, nhưng tiến trình bỏ qua vì <code>do_run()</code> bắt <code>Exception</code> ở tầng ngoài cùng."
    ],
    [
     "Passing <code>--no-sync</code> tells <code>uv</code> to detach <code>codcheck</code> as a background daemon, so <code>Popen</code> loses track of the process right after startup.",
     "Truyền <code>--no-sync</code> khiến <code>uv</code> tách <code>codcheck</code> ra chạy nền như daemon nên <code>Popen</code> mất dấu tiến trình ngay sau khi khởi động."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>uv run</code> spawns <code>python</code> as a child process, so killing only the parent <code>uv</code> process leaves the child running and still holding the <code>BEGIN EXCLUSIVE</code> lock. Grouping them with <code>start_new_session=True</code> and calling <code>os.killpg</code> (or <code>taskkill /F /T</code> on Windows) terminates the entire tree. Once the child process actually dies—even via <code>SIGKILL</code>—the operating system releases its SQLite lock automatically.",
   "gtVi": "<code>uv run</code> sinh ra tiến trình con <code>python</code>, nên chỉ giết tiến trình cha <code>uv</code> thì <code>python</code> vẫn chạy tiếp và giữ khoá <code>BEGIN EXCLUSIVE</code>. Đưa cả nhà vào một nhóm bằng <code>start_new_session=True</code> rồi gọi <code>os.killpg</code> (hoặc <code>taskkill /F /T</code> trên Windows) sẽ dừng trọn cây tiến trình. Khi tiến trình con chết thật—kể cả bằng <code>SIGKILL</code>—hệ điều hành sẽ tự trả khoá SQLite ngay."
  },
  {
   "ch": 12,
   "nguon": "py-12-5-van-hanh-ban-giao",
   "en": "<p>Operations complains that your morning job emails <code>\"codcheck needs help\"</code> every single day for two weeks because of one stray <code>price list.csv</code> left in <code>in/</code>. Meanwhile, a health script (table <code>runs</code> stores the time <code>at</code> and the exit <code>code</code>, 0 = everything fine) checks <code>SELECT max(at) FROM runs</code> to verify a run happened within 26 hours, so it reports green even after the bank API has returned HTTP 401 for three days. Which pair of changes fixes both issues?</p>",
   "vi": "<p>Đội vận hành phàn nàn chương trình sáng nào cũng gửi thư <code>\"codcheck needs help\"</code> suốt hai tuần chỉ vì một tệp <code>price list.csv</code> nằm lại trong <code>in/</code>. Cùng lúc đó, script theo dõi (bảng <code>runs</code> lưu giờ chạy <code>at</code> và mã thoát <code>code</code>, 0 là ổn hết) chỉ hỏi <code>SELECT max(at) FROM runs</code> trong vòng 26 giờ nên vẫn báo xanh dù API ngân hàng đã trả mã 401 suốt ba ngày. Cặp sửa đổi nào giải quyết cả hai vấn đề?</p>",
   "pa": [
    [
     "Move refused files to <code>failed/</code> with a <code>.txt</code> note so each alerts once, and filter the query with <code>WHERE code = 0</code>.",
     "Dời tệp bị từ chối sang <code>failed/</code> kèm tệp <code>.txt</code> để chỉ báo một lần, và thêm <code>WHERE code = 0</code> vào câu truy vấn theo dõi."
    ],
    [
     "Suppress all email alerts for unrecognized filenames in <code>in/</code>, and widen the health check window from 26 hours to 72 hours to cover weekend outages.",
     "Tắt mọi thư cảnh báo cho tệp sai tên trong <code>in/</code>, và nới khung kiểm tra sức khoẻ từ 26 giờ lên 72 giờ để tránh báo nhầm vào cuối tuần."
    ],
    [
     "Delete any unrecognized file in <code>in/</code> with <code>unlink()</code> so it never repeats, and have the health script check the modification time of <code>codcheck.log</code>.",
     "Xoá luôn mọi tệp sai tên trong <code>in/</code> bằng <code>unlink()</code> để không lặp cảnh báo, và cho script theo dõi kiểm giờ sửa gần nhất của <code>codcheck.log</code>."
    ],
    [
     "Catch HTTP 401 in <code>bank.py</code> to return an empty deposit list with exit code 0, and configure the ops inbox to auto-archive <code>\"codcheck needs help\"</code> emails.",
     "Bắt mã 401 trong <code>bank.py</code> để trả về danh sách nộp tiền rỗng cùng mã thoát 0, và tạo luật tự cất thư <code>\"codcheck needs help\"</code> vào thư mục riêng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An alarm that repeats every day trains people to ignore it, so refused files must be moved to <code>failed/</code> (never silently deleted with <code>unlink()</code>, because someone may need to inspect or rename them) and reported once. Likewise, <code>status</code> must check the last run with <code>code = 0</code>, because a broken job that fails every morning still updates <code>max(at)</code> and <code>codcheck.log</code>.",
   "gtVi": "Cảnh báo lặp lại mỗi sáng sẽ khiến người vận hành quen tay bỏ qua, nên tệp bị từ chối phải được dời sang <code>failed/</code> (đừng xoá bằng <code>unlink()</code> kẻo mất bằng chứng khi cần đối chiếu) và chỉ báo một lần. Tương tự, lệnh <code>status</code> phải kiểm lượt chạy gần nhất có <code>code = 0</code>, vì chương trình sáng nào cũng lỗi vẫn ghi vào <code>runs</code> và cập nhật <code>codcheck.log</code>."
  },
  {
   "ch": 12,
   "nguon": "py-12-6-lab",
   "en": "<p>The tool exits with 0 when all is fine, 1 when some data is missing, 3 when it cannot run. You run the morning report for a past date (<code>morning.py in --day 2026-12-22</code>) on a folder holding files from Dec 14 through Dec 24. On Dec 22, Hue did not send a file, and parcel <code>SM-502</code> was <code>open</code> on Dec 19, still <code>open</code> on Dec 22, and finally <code>delivered</code> in the Dec 23 file. How should the Dec 22 report represent Hue's late share and <code>SM-502</code>?</p>",
   "vi": "<p>Công cụ thoát mã 0 khi ổn hết, 1 khi thiếu một phần dữ liệu, 3 khi không chạy được. Bạn chạy báo cáo cho một ngày trong quá khứ (<code>morning.py in --day 2026-12-22</code>) trên thư mục chứa tệp từ 14/12 tới 24/12. Ngày 22/12 Huế quên gửi tệp, còn kiện <code>SM-502</code> ở trạng thái <code>open</code> ngày 19/12, vẫn <code>open</code> ngày 22/12, và tới tệp 23/12 mới là <code>delivered</code>. Báo cáo ngày 22/12 phải thể hiện tỉ lệ trễ của Huế và kiện <code>SM-502</code> thế nào?</p>",
   "pa": [
    [
     "Show <code>-</code> for Hue with exit code 1, and list <code>SM-502</code> waiting since <code>2026-12-19</code> by ignoring files dated after <code>--day</code>.",
     "Hiện <code>-</code> cho Huế với mã thoát 1, và liệt kê <code>SM-502</code> chờ từ <code>2026-12-19</code> bằng cách bỏ qua tệp sau <code>--day</code>."
    ],
    [
     "Show <code>0.0%</code> for Hue's late share with exit code 0 since zero late deliveries were reported, and omit <code>SM-502</code> because the Dec 23 file proves it was delivered.",
     "Hiện <code>0.0%</code> cho tỉ lệ trễ của Huế với mã thoát 0 vì không có đơn trễ nào được báo, và bỏ <code>SM-502</code> vì tệp 23/12 cho thấy kiện đã giao rồi."
    ],
    [
     "Display Hue's 7-day <code>usual</code> share as its Dec 22 rate so no dash appears, and list <code>SM-502</code> as waiting since <code>2026-12-22</code>.",
     "Lấy tỉ lệ <code>usual</code> 7 ngày của Huế điền tạm vào ngày 22/12 cho khỏi trống, và ghi <code>SM-502</code> đang chờ từ <code>2026-12-22</code>."
    ],
    [
     "Exit immediately with code 3 whenever a branch file is missing, and ignore Dec 19 files because only the last two days are checked for waiting parcels.",
     "Dừng ngay với mã thoát 3 mỗi khi thiếu tệp của một chi nhánh, và bỏ qua tệp ngày 19/12 vì chỉ cần xem hai ngày gần nhất để tìm kiện chờ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unknown is never zero: printing <code>0.0%</code> would reward a branch for forgetting its file, so Hue gets <code>-</code> and the tool signals partial data with exit code 1 (code 3 is reserved for unusable input folders). When re-running for a historical <code>--day</code>, files dated after that day must be ignored so the report reproduces what was true on Dec 22—meaning <code>SM-502</code> is still open and has been waiting since its first appearance on <code>2026-12-19</code>.",
   "gtVi": "Không biết không bao giờ là 0: in <code>0.0%</code> chẳng khác nào khen chi nhánh quên gửi tệp, nên Huế phải hiện <code>-</code> và chương trình trả mã thoát 1 (mã 3 dành cho lỗi thư mục không đọc được). Khi chạy lại cho một ngày cũ <code>--day</code>, phải bỏ qua mọi tệp sau ngày đó để tái hiện đúng sự thật của ngày 22/12—nên <code>SM-502</code> vẫn đang chờ tính từ lần đầu xuất hiện ngày <code>2026-12-19</code>."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Build a crash-safe concurrent async batch fetcher using only the Python standard library. The exception classes <code>FetchError</code>, <code>StatusError</code>, <code>NetworkError</code>, and dataclass <code>BatchResult(good, failed, skipped)</code> are provided at the top of the file.</p><p>Implement two functions:</p><ul><li><code>load_done(log_path: Path) -&gt; dict[str, int]</code>: If <code>log_path</code> does not exist, return <code>{}</code>. Otherwise read its bytes; if there are trailing bytes after the last newline <code>b\"\\n\"</code> (a truncated line left by a sudden crash), truncate the file in place to keep only bytes up to and including the last <code>b\"\\n\"</code> (or 0 bytes if no newline exists). Parse every non-empty JSON line <code>{\"code\": str, \"price\": int}</code> and return <code>{code: price}</code>.</li><li><code>async def fetch_batch(fetch_one, codes, log_path: Path, *, at_once: int = 4, timeout: float = 0.2) -&gt; BatchResult</code>:<ul><li>Call <code>load_done(log_path)</code> first. Deduplicate <code>codes</code> preserving first-seen order.</li><li>For each unique code already in <code>done</code>, append it to <code>result.skipped</code>, copy <code>result.good[code] = done[code]</code>, and do <b>not</b> call <code>fetch_one</code>.</li><li>Fetch all remaining codes concurrently with at most <code>at_once</code> calls running at once (<code>asyncio.Semaphore(at_once)</code>). Each call has at most <code>timeout</code> seconds; waiting in front of the semaphore gate must <b>not</b> consume the timeout.</li><li><code>await fetch_one(code)</code> returns a JSON string. Parse it and validate that it is a <code>dict</code> containing key <code>\"price\"</code> whose value is a non-negative <code>int</code> and not a <code>bool</code>.</li><li>Catch only expected errors per item: <code>TimeoutError</code> -&gt; <code>\"too slow\"</code>; <code>StatusError</code> -&gt; <code>f\"status {e.status}\"</code>; <code>NetworkError</code> -&gt; <code>type(e).__name__</code>; invalid JSON or invalid payload/price -&gt; <code>\"bad json\"</code>. Any other exception (an unexpected bug) must <b>not</b> be caught and must propagate out.</li><li>For each successful item, store <code>result.good[code] = price</code>, append <code>json.dumps({\"code\": code, \"price\": price}) + \"\\n\"</code> to <code>log_path</code> (UTF-8), and call <code>flush()</code> immediately.</li></ul></li></ul>",
   "vi": "<p>Xây dựng bộ lấy dữ liệu bất đồng bộ chạy đồng thời có khả năng chạy tiếp an toàn sau khi sập, chỉ dùng thư viện chuẩn Python. Các lớp <code>FetchError</code>, <code>StatusError</code>, <code>NetworkError</code> và dataclass <code>BatchResult(good, failed, skipped)</code> đã được cho sẵn ở đầu tệp.</p><p>Viết hai hàm sau:</p><ul><li><code>load_done(log_path: Path) -&gt; dict[str, int]</code>: Nếu <code>log_path</code> chưa tồn tại thì trả về <code>{}</code>. Ngược lại đọc byte của tệp; nếu còn byte thừa sau ký tự xuống dòng cuối cùng <code>b\"\\n\"</code> (dòng bị cụt do sập giữa chừng), cắt ngắn tệp tại chỗ chỉ giữ tới hết <code>b\"\\n\"</code> cuối (hoặc 0 byte nếu không có dấu xuống dòng nào). Đọc từng dòng JSON không rỗng dạng <code>{\"code\": str, \"price\": int}</code> và trả về <code>{code: price}</code>.</li><li><code>async def fetch_batch(fetch_one, codes, log_path: Path, *, at_once: int = 4, timeout: float = 0.2) -&gt; BatchResult</code>:<ul><li>Gọi <code>load_done(log_path)</code> trước. Loại mã trùng trong <code>codes</code>, giữ thứ tự xuất hiện đầu tiên.</li><li>Với mỗi mã đã có trong <code>done</code>, thêm vào <code>result.skipped</code>, gán <code>result.good[code] = done[code]</code>, và <b>không</b> gọi <code>fetch_one</code>.</li><li>Lấy các mã còn thiếu đồng thời, tối đa <code>at_once</code> lời gọi chạy cùng lúc (<code>asyncio.Semaphore(at_once)</code>). Mỗi lời gọi được tối đa <code>timeout</code> giây; thời gian đứng chờ trước cổng semaphore <b>không</b> tính vào <code>timeout</code>.</li><li><code>await fetch_one(code)</code> trả về chuỗi JSON. Giải mã và kiểm tra kết quả là <code>dict</code> có khoá <code>\"price\"</code> mang giá trị <code>int</code> không âm và không phải <code>bool</code>.</li><li>Chỉ bắt các lỗi dự tính cho từng mã: <code>TimeoutError</code> -&gt; <code>\"too slow\"</code>; <code>StatusError</code> -&gt; <code>f\"status {e.status}\"</code>; <code>NetworkError</code> -&gt; <code>type(e).__name__</code>; JSON hỏng hoặc dữ liệu/giá không hợp lệ -&gt; <code>\"bad json\"</code>. Mọi ngoại lệ khác (lỗi của chính mã nguồn) <b>không</b> được nuốt mà phải văng ra ngoài.</li><li>Với mỗi mã thành công, lưu <code>result.good[code] = price</code>, ghi nối dòng <code>json.dumps({\"code\": code, \"price\": price}) + \"\\n\"</code> vào <code>log_path</code> (UTF-8) và gọi <code>flush()</code> ngay lập tức.</li></ul></li></ul>",
   "cho": "import asyncio\nimport json\nfrom collections.abc import Awaitable, Callable, Iterable\nfrom dataclasses import dataclass, field\nfrom pathlib import Path\nimport os\nimport tempfile\n\n# The logs of this exercise live in a throwaway folder\nos.chdir(tempfile.mkdtemp())\n\n\nclass FetchError(Exception):\n    \"\"\"Base class for expected fetch failures.\"\"\"\n\n\nclass StatusError(FetchError):\n    def __init__(self, status: int) -> None:\n        super().__init__(f\"status {status}\")\n        self.status = status\n\n\nclass NetworkError(FetchError):\n    pass\n\n\n@dataclass\nclass BatchResult:\n    good: dict[str, int] = field(default_factory=dict)\n    failed: dict[str, str] = field(default_factory=dict)\n    skipped: list[str] = field(default_factory=list)\n",
   "viet": "def load_done(log_path: Path) -> dict[str, int]:\n    # write your solution here\n    pass\n\n\nasync def fetch_batch(\n    fetch_one: Callable[[str], Awaitable[str]],\n    codes: Iterable[str],\n    log_path: Path,\n    *, \n    at_once: int = 4,\n    timeout: float = 0.2,\n) -> BatchResult:\n    # write your solution here\n    pass\n",
   "chay": "async def main() -> None:\n    # 1. Mixed success, expected failures, duplicate input codes, and concurrency limit\n    running = most = 0\n    calls: list[str] = []\n\n    async def fake_api(code: str) -> str:\n        nonlocal running, most\n        calls.append(code)\n        running += 1\n        most = max(most, running)\n        try:\n            if code == \"SLOW\":\n                await asyncio.sleep(1.5)\n            else:\n                await asyncio.sleep(0.03)\n            if code == \"S503\":\n                raise StatusError(503)\n            if code == \"NET\":\n                raise NetworkError(\"reset\")\n            if code == \"HTML\":\n                return \"<h1>Maintenance</h1>\"\n            if code == \"BOOL\":\n                return json.dumps({\"price\": True})\n            if code == \"NEG\":\n                return json.dumps({\"price\": -50})\n            if code == \"BUG\":\n                raise RuntimeError(\"unexpected bug\")\n            return json.dumps({\"price\": int(code.split(\"-\")[1]) * 1000})\n        finally:\n            running -= 1\n\n    log1 = Path(\"run1.jsonl\")\n    codes1 = [\"P-1\", \"P-2\", \"P-1\", \"S503\", \"NET\", \"SLOW\", \"HTML\", \"BOOL\", \"NEG\", \"P-3\", \"P-4\"]\n    r1 = await fetch_batch(fake_api, codes1, log1, at_once=2, timeout=0.12)\n    print(\"run1 good:\", sorted(r1.good.items()))\n    print(\"run1 failed:\", sorted(r1.failed.items()))\n    print(\"run1 skipped:\", r1.skipped)\n    print(\"run1 most_at_once:\", most)\n    print(\"run1 calls_count:\", len(calls))\n\n    # 2. Simulate crash leaving a truncated last line, then resume\n    log1.write_bytes(log1.read_bytes() + b'{\"code\": \"P-9\", \"pri')\n    calls.clear()\n    r2 = await fetch_batch(fake_api, [\"P-1\", \"P-2\", \"P-5\"], log1, at_once=2, timeout=0.12)\n    print(\"run2 good:\", sorted(r2.good.items()))\n    print(\"run2 skipped:\", r2.skipped)\n    print(\"run2 calls:\", sorted(calls))\n    print(\"run2 load_done:\", sorted(load_done(log1).items()))\n\n    # 3. Edge case: log crashed on first line with no newline\n    log_half = Path(\"half.jsonl\")\n    log_half.write_bytes(b'{\"code\": \"X\"')\n    print(\"half load_done:\", load_done(log_half), \"size:\", log_half.stat().st_size)\n\n    # 4. Waiting at the gate must not consume per-call timeout\n    async def paced_api(code: str) -> str:\n        await asyncio.sleep(0.08)\n        return json.dumps({\"price\": 100})\n\n    log2 = Path(\"gate.jsonl\")\n    r3 = await fetch_batch(paced_api, [\"G-1\", \"G-2\", \"G-3\"], log2, at_once=1, timeout=0.14)\n    print(\"gate good:\", sorted(r3.good.items()))\n    print(\"gate failed:\", sorted(r3.failed.items()))\n\n    # 5. Unexpected bugs in our own code must propagate out\n    log3 = Path(\"bug.jsonl\")\n    caught = \"none\"\n    try:\n        await fetch_batch(fake_api, [\"P-1\", \"BUG\"], log3, at_once=2, timeout=0.12)\n    except* RuntimeError as eg:\n        caught = str(eg.exceptions[0])\n    print(\"bug propagated:\", caught)\n\n\nasyncio.run(main())\n",
   "giai": "def load_done(log_path: Path) -> dict[str, int]:\n    if not log_path.exists():\n        return {}\n    data = log_path.read_bytes()\n    cut = data.rfind(b\"\\n\") + 1\n    whole = data[:cut]\n    if whole != data:\n        with log_path.open(\"r+b\") as f:\n            f.truncate(len(whole))\n    done: dict[str, int] = {}\n    for line in whole.splitlines():\n        if not line.strip():\n            continue\n        item = json.loads(line)\n        done[item[\"code\"]] = item[\"price\"]\n    return done\n\n\nasync def fetch_batch(\n    fetch_one: Callable[[str], Awaitable[str]],\n    codes: Iterable[str],\n    log_path: Path,\n    *,\n    at_once: int = 4,\n    timeout: float = 0.2,\n) -> BatchResult:\n    done = load_done(log_path)\n    result = BatchResult()\n    todo: list[str] = []\n    for code in dict.fromkeys(codes):\n        if code in done:\n            result.skipped.append(code)\n            result.good[code] = done[code]\n        else:\n            todo.append(code)\n\n    if not todo:\n        return result\n\n    log_path.parent.mkdir(parents=True, exist_ok=True)\n    gate = asyncio.Semaphore(at_once)\n    with log_path.open(\"a\", encoding=\"utf-8\") as log_file:\n\n        async def worker(code: str) -> None:\n            try:\n                async with gate, asyncio.timeout(timeout):\n                    raw = await fetch_one(code)\n                payload = json.loads(raw)\n                if not isinstance(payload, dict) or \"price\" not in payload:\n                    raise ValueError(\"missing price\")\n                price = payload[\"price\"]\n                if isinstance(price, bool) or not isinstance(price, int) or price < 0:\n                    raise ValueError(\"invalid price\")\n            except TimeoutError:\n                result.failed[code] = \"too slow\"\n            except StatusError as e:\n                result.failed[code] = f\"status {e.status}\"\n            except NetworkError as e:\n                result.failed[code] = type(e).__name__\n            except (json.JSONDecodeError, ValueError):\n                result.failed[code] = \"bad json\"\n            else:\n                result.good[code] = price\n                log_file.write(json.dumps({\"code\": code, \"price\": price}) + \"\\n\")\n                log_file.flush()\n\n        async with asyncio.TaskGroup() as group:\n            for code in todo:\n                group.create_task(worker(code))\n\n    return result\n",
   "rubric": [
    [
     "gate_clock",
     "Enforces at_once concurrency limit with gate entered before per-call asyncio.timeout",
     "Giữ đúng giới hạn at_once và vào cổng semaphore trước khi bấm đồng hồ asyncio.timeout",
     1
    ],
    [
     "errors",
     "Records expected failures and bad payloads cleanly while propagating unexpected bugs",
     "Ghi đúng các lỗi dự tính và payload hỏng, đồng thời để ngoại lệ bất ngờ văng ra ngoài",
     1
    ],
    [
     "resume",
     "Truncates partial crash lines in load_done and skips already-fetched codes on resume",
     "Cắt dòng cụt khi sập trong load_done và bỏ qua các mã đã lấy khi chạy lại",
     1
    ],
    [
     "dedup_flush",
     "Deduplicates input codes in order, rejects bool/negative prices, and writes JSONL safely",
     "Khử trùng mã đầu vào theo thứ tự, từ chối giá kiểu bool/âm và ghi JSONL an toàn",
     1
    ]
   ],
   "sai": [
    [
     "gate around TaskGroup",
     "                async with gate, asyncio.timeout(timeout):\n                    raw = await fetch_one(code)",
     "                async with asyncio.timeout(timeout):\n                    raw = await fetch_one(code)"
    ],
    [
     "timeout before gate",
     "async with gate, asyncio.timeout(timeout):",
     "async with asyncio.timeout(timeout), gate:"
    ],
    [
     "swallow unexpected bug",
     "except (json.JSONDecodeError, ValueError):",
     "except Exception:"
    ],
    [
     "no partial line truncation",
     "    cut = data.rfind(b\"\\n\") + 1\n    whole = data[:cut]",
     "    whole = data"
    ],
    [
     "accept bool as int price",
     "if isinstance(price, bool) or not isinstance(price, int) or price < 0:",
     "if not isinstance(price, int) or price < 0:"
    ]
   ],
   "dung": [
    [
     "gather instead of TaskGroup",
     "        async with asyncio.TaskGroup() as group:\n            for code in todo:\n                group.create_task(worker(code))",
     "        await asyncio.gather(*(worker(code) for code in todo))"
    ],
    [
     "nested async with gate and timeout",
     "                async with gate, asyncio.timeout(timeout):\n                    raw = await fetch_one(code)",
     "                async with gate:\n                    async with asyncio.timeout(timeout):\n                        raw = await fetch_one(code)"
    ]
   ],
   "ket_qua": "run1 good: [('P-1', 1000), ('P-2', 2000), ('P-3', 3000), ('P-4', 4000)]\nrun1 failed: [('BOOL', 'bad json'), ('HTML', 'bad json'), ('NEG', 'bad json'), ('NET', 'NetworkError'), ('S503', 'status 503'), ('SLOW', 'too slow')]\nrun1 skipped: []\nrun1 most_at_once: 2\nrun1 calls_count: 10\nrun2 good: [('P-1', 1000), ('P-2', 2000), ('P-5', 5000)]\nrun2 skipped: ['P-1', 'P-2']\nrun2 calls: ['P-5']\nrun2 load_done: [('P-1', 1000), ('P-2', 2000), ('P-3', 3000), ('P-4', 4000), ('P-5', 5000)]\nhalf load_done: {} size: 0\ngate good: [('G-1', 100), ('G-2', 100), ('G-3', 100)]\ngate failed: []\nbug propagated: unexpected bug"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Build an idempotent SQLite order ledger and monthly reconciliation bridge using only the Python standard library. Constants <code>VALID_BRANCHES</code>, <code>VN</code> (<code>Asia/Ho_Chi_Minh</code>), <code>FILENAME_RE</code>, dataclass <code>Summary(revenue, customers, late_pct, bridge)</code>, and helper <code>parse_amount(text)</code> are provided at the top of the file.</p><p>Implement three functions (the caller passes an open <code>sqlite3.Connection</code> with <code>autocommit=False</code>):</p><ul><li><code>init_db(db: sqlite3.Connection) -&gt; None</code>: Create a <code>STRICT</code> table <code>raw_orders</code> (if not exists) inside a transaction to store raw rows with <code>(branch, file_day, filename, line_num, code, customer, amount_int, month_vn, state)</code> and primary key <code>(branch, file_day, line_num)</code>.</li><li><code>ingest(db: sqlite3.Connection, batches: list[tuple[str, int, str]]) -&gt; list[str]</code>:<ul><li>Each item in <code>batches</code> is <code>(filename, mtime, csv_text)</code>. A valid filename matches <code>FILENAME_RE</code>, has a branch in <code>VALID_BRANCHES</code>, and has a valid calendar date (reject e.g. <code>2026-02-30</code>). Collect invalid filenames and return them sorted.</li><li>Process valid batches sorted ascending by <code>(mtime, filename)</code> so a newer correction (such as <code>HN_2026-12-01 (1).csv</code> with higher <code>mtime</code>) overwrites an older file for the same <code>(branch, file_day)</code>.</li><li>For each valid batch: strip a leading UTF-8 BOM (<code>\\ufeff</code>), detect delimiter <code>;</code> vs <code>,</code> from the header line (use <code>;</code> if count of <code>;</code> &gt;= count of <code>,</code>), and read rows with <code>csv.DictReader(..., restval=\"\")</code> (line numbers start at 2).</li><li>Normalize <code>code</code> (strip + upper), <code>customer</code> (strip, or <code>None</code> if empty), <code>amount_int = parse_amount(raw[\"amount\"])</code>, <code>state</code> (strip + lower), and <code>month_vn</code> (parse <code>raw[\"at\"]</code> as a timezone-aware ISO-8601 timestamp via <code>datetime.fromisoformat</code>, convert to <code>VN</code>, format <code>\"%Y-%m\"</code>; otherwise <code>None</code>).</li><li>In a single transaction per batch, delete any existing rows for that <code>(branch, file_day)</code> and insert all rows of the batch using parameterized queries (<code>?</code>). Re-ingesting the same batches must be idempotent.</li></ul></li><li><code>report(db: sqlite3.Connection, month: str) -&gt; Summary</code>:<ul><li>Judge every row in <code>raw_orders</code> by the <b>first</b> rule that applies: (1) <code>amount_int is None</code> -&gt; <code>\"no amount\"</code>; (2) <code>month_vn is None</code> -&gt; <code>\"no date\"</code>; (3) duplicate <code>code</code> among rows that already passed rules 1 and 2, keeping the first row ordered by <code>(branch, file_day, line_num)</code> -&gt; <code>\"duplicate\"</code>; (4) <code>month_vn != month</code> -&gt; <code>\"other month\"</code>; (5) <code>state == \"cancelled\"</code> -&gt; <code>\"cancelled\"</code>; (6) otherwise -&gt; <code>\"counts\"</code>.</li><li>From <code>\"counts\"</code> rows compute <code>revenue</code> (sum of <code>amount_int</code>, 0 if none), <code>customers</code> (count of distinct non-null customers), and <code>late_pct</code> (<code>round(100 * late_count / total_count, 1)</code> where <code>state == \"late\"</code>, or <code>0.0</code> if empty).</li><li>Build <code>bridge</code> as a list of <code>(verdict, row_count, amount_sum)</code> sorted alphabetically by <code>verdict</code> (only verdicts with at least 1 row; treat null amounts as 0).</li></ul></li></ul>",
   "vi": "<p>Xây dựng sổ cái đơn hàng trên SQLite chạy lại an toàn (idempotent) và bảng cầu nối đối chiếu tháng, chỉ dùng thư viện chuẩn Python. Các hằng <code>VALID_BRANCHES</code>, <code>VN</code> (<code>Asia/Ho_Chi_Minh</code>), <code>FILENAME_RE</code>, dataclass <code>Summary(revenue, customers, late_pct, bridge)</code> và hàm hỗ trợ <code>parse_amount(text)</code> đã được cho sẵn ở đầu tệp.</p><p>Viết ba hàm sau (nơi gọi truyền vào kết nối <code>sqlite3.Connection</code> mở sẵn với <code>autocommit=False</code>):</p><ul><li><code>init_db(db: sqlite3.Connection) -&gt; None</code>: Tạo bảng <code>STRICT</code> tên <code>raw_orders</code> (nếu chưa có) trong một giao dịch để lưu từng dòng thô gồm <code>(branch, file_day, filename, line_num, code, customer, amount_int, month_vn, state)</code> với khoá chính <code>(branch, file_day, line_num)</code>.</li><li><code>ingest(db: sqlite3.Connection, batches: list[tuple[str, int, str]]) -&gt; list[str]</code>:<ul><li>Mỗi phần tử trong <code>batches</code> là <code>(filename, mtime, csv_text)</code>. Tên tệp hợp lệ khớp <code>FILENAME_RE</code>, chi nhánh thuộc <code>VALID_BRANCHES</code>, và ngày có thật trên lịch (từ chối ví dụ <code>2026-02-30</code>). Gom các tên tệp không hợp lệ và trả về danh sách đã sắp xếp.</li><li>Xử lý các tệp hợp lệ theo thứ tự tăng dần <code>(mtime, filename)</code> để bản sửa đến sau (như <code>HN_2026-12-01 (1).csv</code> có <code>mtime</code> lớn hơn) thay thế bản cũ của cùng <code>(branch, file_day)</code>.</li><li>Với mỗi tệp hợp lệ: bỏ BOM UTF-8 đầu chuỗi (<code>\\ufeff</code>), chọn dấu phân cách <code>;</code> hay <code>,</code> theo dòng tiêu đề (dùng <code>;</code> nếu số dấu <code>;</code> &gt;= số dấu <code>,</code>), đọc bằng <code>csv.DictReader(..., restval=\"\")</code> (số dòng bắt đầu từ 2).</li><li>Chuẩn hoá <code>code</code> (strip + chữ hoa), <code>customer</code> (strip, rỗng thì thành <code>None</code>), <code>amount_int = parse_amount(raw[\"amount\"])</code>, <code>state</code> (strip + chữ thường), và <code>month_vn</code> (đọc <code>raw[\"at\"]</code> bằng <code>datetime.fromisoformat</code>, bắt buộc có múi giờ, chuyển sang <code>VN</code>, định dạng <code>\"%Y-%m\"</code>; lỗi thì <code>None</code>).</li><li>Trong cùng một giao dịch cho mỗi tệp, xoá các dòng cũ của <code>(branch, file_day)</code> đó rồi chèn toàn bộ dòng mới bằng tham số <code>?</code>. Nạp lại cùng bộ dữ liệu không được nhân đôi dòng.</li></ul></li><li><code>report(db: sqlite3.Connection, month: str) -&gt; Summary</code>:<ul><li>Phân loại mỗi dòng trong <code>raw_orders</code> theo luật <b>đầu tiên</b> khớp: (1) <code>amount_int is None</code> -&gt; <code>\"no amount\"</code>; (2) <code>month_vn is None</code> -&gt; <code>\"no date\"</code>; (3) trùng <code>code</code> trong nhóm các dòng đã vượt qua luật 1 và 2, giữ dòng đầu theo thứ tự <code>(branch, file_day, line_num)</code> -&gt; <code>\"duplicate\"</code>; (4) <code>month_vn != month</code> -&gt; <code>\"other month\"</code>; (5) <code>state == \"cancelled\"</code> -&gt; <code>\"cancelled\"</code>; (6) còn lại -&gt; <code>\"counts\"</code>.</li><li>Từ các dòng <code>\"counts\"</code>, tính <code>revenue</code> (tổng <code>amount_int</code>, 0 nếu không có), <code>customers</code> (số khách khác nhau không tính <code>None</code>), và <code>late_pct</code> (<code>round(100 * so_don_tre / tong_don, 1)</code> với <code>state == \"late\"</code>, trả <code>0.0</code> nếu rỗng).</li><li>Tạo <code>bridge</code> là danh sách <code>(verdict, so_dong, tong_tien)</code> sắp theo thứ tự chữ cái của <code>verdict</code> (chỉ gồm các nhãn có ít nhất 1 dòng; số tiền rỗng tính là 0).</li></ul></li></ul>",
   "cho": "import csv\nimport io\nimport re\nimport sqlite3\nfrom dataclasses import dataclass\nfrom datetime import date, datetime\nfrom zoneinfo import ZoneInfo\n\nVALID_BRANCHES = frozenset({\"HN\", \"DN\", \"HUE\"})\nVN = ZoneInfo(\"Asia/Ho_Chi_Minh\")\nFILENAME_RE = re.compile(r\"^([A-Z]+)_(\\d{4}-\\d{2}-\\d{2})(?: \\(\\d+\\))?\\.csv$\")\n\n\n@dataclass(frozen=True)\nclass Summary:\n    revenue: int\n    customers: int\n    late_pct: float\n    bridge: list[tuple[str, int, int]]\n\n\ndef parse_amount(text: str) -> int | None:\n    \"\"\"Parse whole VND amount: plain digits or 3-digit dot/comma groups.\"\"\"\n    s = text.strip()\n    if not s:\n        return None\n    if re.fullmatch(r\"[0-9]+\", s):\n        return int(s)\n    if re.fullmatch(r\"[1-9][0-9]{0,2}([.,][0-9]{3})+\", s):\n        return int(re.sub(r\"[.,]\", \"\", s))\n    return None\n",
   "viet": "def init_db(db: sqlite3.Connection) -> None:\n    # write your solution here\n    pass\n\n\ndef ingest(db: sqlite3.Connection, batches: list[tuple[str, int, str]]) -> list[str]:\n    # write your solution here\n    pass\n\n\ndef report(db: sqlite3.Connection, month: str) -> Summary:\n    # write your solution here\n    pass\n",
   "chay": "batches = [\n    (\"price_list.csv\", 100, \"code;at;customer;amount;state\\n\"),\n    (\"HN_2026-02-30.csv\", 105, \"code;at;customer;amount;state\\n\"),\n    (\"XX_2026-12-01.csv\", 110, \"code;at;customer;amount;state\\n\"),\n    # Newer correction for HN 2026-12-01 has (1) in filename (sorts earlier alphabetically)\n    (\n        \"HN_2026-12-01 (1).csv\",\n        300,\n        \"\\ufeffcode;at;customer;amount;state\\n\"\n        \"SM-1;2026-11-30T17:30:00Z;K01;100.000;delivered\\n\"\n        \"SM-2;2026-12-05T03:00:00Z;K02;250000;delivered\\n\"\n        \"SM-3;2026-12-10T08:00:00Z;K01;80000;cancelled\\n\"\n        \"SM-4;2026-12-31T16:59:00Z;K03;120000;late\\n\"\n        \"SM-5;2026-12-31T17:00:00Z;K03;500000;delivered\\n\",\n    ),\n    # Older HN file (mtime 200 < 300) must be replaced by the (1) correction\n    (\n        \"HN_2026-12-01.csv\",\n        200,\n        \"code;at;customer;amount;state\\n\"\n        \"SM-1;2026-11-30T17:30:00Z;K01;999000;delivered\\n\"\n        \"SM-OLD;2026-12-01T02:00:00Z;K99;777000;delivered\\n\",\n    ),\n    # DN uses comma delimiter, includes duplicate SM-2, missing customer, invalid SM-7 amount\n    (\n        \"DN_2026-12-15.csv\",\n        250,\n        \"code,at,customer,amount,state\\n\"\n        \"sm-2 ,2026-12-05T03:00:00Z,K02,250000,delivered\\n\"\n        \"SM-6,2026-12-12T01:00:00Z,,40000,late\\n\"\n        \"SM-7,2026-12-15T09:00:00Z,K04,unclear,delivered\\n\"\n        \"SM-8,2026-12-20T09:00:00Z,K01,60000,delivered\\n\",\n    ),\n    # HUE has valid SM-7 (must count, not be marked duplicate by DN's bad SM-7), bad date SM-9, short line SM-10\n    (\n        \"HUE_2026-12-16.csv\",\n        260,\n        \"code;at;customer;amount;state\\n\"\n        \"SM-7;2026-12-15T09:00:00Z;K04;30.000;delivered\\n\"\n        \"SM-9;31/12/2026;K02;90.000;delivered\\n\"\n        \"SM-10;2026-12-16T09:00:00Z;K05\\n\",\n    ),\n]\n\ndb = sqlite3.connect(\":memory:\", autocommit=False)\ninit_db(db)\nskip1 = ingest(db, batches)\nskip2 = ingest(db, batches)\nprint(\"skipped:\", skip1, \"same:\", skip1 == skip2)\ns1 = report(db, \"2026-12\")\nprint(\"dec:\", s1.revenue, s1.customers, s1.late_pct)\nfor verdict, cnt, total in s1.bridge:\n    print(f\"  {verdict:<12} {cnt:>2} {total:>8}\")\nprint(\"bridge_sum:\", sum(total for _, _, total in s1.bridge))\n\n# A shorter correction for HUE must remove old extra rows from HUE 2026-12-16\nfix_hue = [\n    (\n        \"HUE_2026-12-16 (1).csv\",\n        400,\n        \"code;at;customer;amount;state\\n\"\n        \"SM-7;2026-12-15T09:00:00Z;K04;35.000;delivered\\n\"\n        \"SM-9;2026-12-31T10:00:00Z;K02;90.000;delivered\\n\",\n    )\n]\ningest(db, fix_hue)\ns2 = report(db, \"2026-12\")\nprint(\"after_fix:\", s2.revenue, s2.customers, s2.late_pct)\nfor verdict, cnt, total in s2.bridge:\n    print(f\"  {verdict:<12} {cnt:>2} {total:>8}\")\n\n# Empty month edge case\ns_empty = report(db, \"2025-01\")\nprint(\"empty_month:\", s_empty.revenue, s_empty.customers, s_empty.late_pct)\ndb.close()\n",
   "giai": "def init_db(db: sqlite3.Connection) -> None:\n    with db:\n        db.execute(\"\"\"\n            CREATE TABLE IF NOT EXISTS raw_orders (\n                branch TEXT NOT NULL,\n                file_day TEXT NOT NULL,\n                filename TEXT NOT NULL,\n                line_num INTEGER NOT NULL,\n                code TEXT NOT NULL,\n                customer TEXT,\n                amount_int INTEGER,\n                month_vn TEXT,\n                state TEXT NOT NULL,\n                PRIMARY KEY (branch, file_day, line_num)\n            ) STRICT\n        \"\"\")\n\n\ndef _parse_month_vn(text: str) -> str | None:\n    s = text.strip()\n    if not s:\n        return None\n    try:\n        dt = datetime.fromisoformat(s)\n    except ValueError:\n        return None\n    if dt.tzinfo is None:\n        return None\n    return dt.astimezone(VN).strftime(\"%Y-%m\")\n\n\ndef ingest(db: sqlite3.Connection, batches: list[tuple[str, int, str]]) -> list[str]:\n    skipped: list[str] = []\n    valid: list[tuple[int, str, str, str, str]] = []\n    for filename, mtime, text in batches:\n        m = FILENAME_RE.fullmatch(filename)\n        if not m or m[1] not in VALID_BRANCHES:\n            skipped.append(filename)\n            continue\n        try:\n            file_day = date.fromisoformat(m[2]).isoformat()\n        except ValueError:\n            skipped.append(filename)\n            continue\n        valid.append((mtime, filename, m[1], file_day, text))\n\n    # Process older files first so newer arrivals overwrite older ones\n    valid.sort(key=lambda item: (item[0], item[1]))\n\n    for _, filename, branch, file_day, text in valid:\n        clean_text = text.removeprefix(\"\\ufeff\")\n        lines = clean_text.splitlines()\n        first_line = lines[0] if lines else \"\"\n        delim = \";\" if first_line.count(\";\") >= first_line.count(\",\") else \",\"\n        reader = csv.DictReader(\n            io.StringIO(clean_text, newline=None), delimiter=delim, restval=\"\"\n        )\n        rows: list[tuple[object, ...]] = []\n        for line_num, raw in enumerate(reader, start=2):\n            code = raw[\"code\"].strip().upper()\n            customer = raw[\"customer\"].strip() or None\n            amount_int = parse_amount(raw[\"amount\"])\n            month_vn = _parse_month_vn(raw[\"at\"])\n            state = raw[\"state\"].strip().lower()\n            rows.append(\n                (branch, file_day, filename, line_num, code, customer, amount_int, month_vn, state)\n            )\n\n        with db:\n            db.execute(\n                \"DELETE FROM raw_orders WHERE branch = ? AND file_day = ?\",\n                (branch, file_day),\n            )\n            db.executemany(\n                \"INSERT INTO raw_orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\",\n                rows,\n            )\n\n    return sorted(skipped)\n\n\ndef report(db: sqlite3.Connection, month: str) -> Summary:\n    judged_cte = \"\"\"\n        WITH judged AS (\n            SELECT *,\n                CASE\n                    WHEN amount_int IS NULL THEN 'no amount'\n                    WHEN month_vn IS NULL THEN 'no date'\n                    WHEN row_number() OVER (\n                        PARTITION BY code, amount_int IS NULL OR month_vn IS NULL\n                        ORDER BY branch, file_day, line_num\n                    ) > 1 THEN 'duplicate'\n                    WHEN month_vn <> :month THEN 'other month'\n                    WHEN state = 'cancelled' THEN 'cancelled'\n                    ELSE 'counts'\n                END AS verdict\n            FROM raw_orders\n        )\n    \"\"\"\n    with db:\n        revenue, customers, late_cnt, total_cnt = db.execute(\n            judged_cte + \"\"\"\n            SELECT\n                coalesce(sum(amount_int), 0),\n                count(DISTINCT customer),\n                coalesce(sum(CASE WHEN state = 'late' THEN 1 ELSE 0 END), 0),\n                count(*)\n            FROM judged\n            WHERE verdict = 'counts'\n            \"\"\",\n            {\"month\": month},\n        ).fetchone()\n        bridge_rows = db.execute(\n            judged_cte + \"\"\"\n            SELECT verdict, count(*), coalesce(sum(amount_int), 0)\n            FROM judged\n            GROUP BY verdict\n            ORDER BY verdict\n            \"\"\",\n            {\"month\": month},\n        ).fetchall()\n\n    late_pct = round(100 * late_cnt / total_cnt, 1) if total_cnt else 0.0\n    return Summary(revenue, customers, late_pct, list(bridge_rows))\n",
   "rubric": [
    [
     "schema_tx",
     "Creates STRICT SQLite table and replaces branch-day rows atomically with parameterized queries",
     "Tạo bảng SQLite STRICT và thay thế dòng theo chi nhánh-ngày trong một giao dịch bằng tham số",
     1
    ],
    [
     "ingest_order",
     "Filters invalid filenames/dates, sorts by (mtime, filename), handles BOM and comma/semicolon CSV",
     "Lọc tên tệp/ngày lỗi, sắp theo (mtime, filename), xử lý BOM và dấu phẩy/chấm phẩy CSV",
     1
    ],
    [
     "timezone",
     "Converts aware UTC timestamps to Asia/Ho_Chi_Minh month accurately and rejects invalid dates",
     "Chuyển mốc giờ UTC sang tháng theo Asia/Ho_Chi_Minh chính xác và loại ngày hỏng",
     1
    ],
    [
     "bridge_rules",
     "Applies verdict precedence correctly (invalid rows never block later valid codes) and builds bridge",
     "Áp đúng thứ tự luật phân loại (dòng lỗi không làm dòng tốt sau thành trùng) và dựng cầu nối",
     1
    ]
   ],
   "sai": [
    [
     "sort by filename instead of mtime",
     "    valid.sort(key=lambda item: (item[0], item[1]))",
     "    valid.sort(key=lambda item: item[1])"
    ],
    [
     "UTC month instead of Vietnam timezone",
     "    return dt.astimezone(VN).strftime(\"%Y-%m\")",
     "    return dt.strftime(\"%Y-%m\")"
    ],
    [
     "deduplicate before filtering invalid rows",
     "PARTITION BY code, amount_int IS NULL OR month_vn IS NULL",
     "PARTITION BY code"
    ],
    [
     "replace without deleting old branch-day rows",
     "            db.execute(\n                \"DELETE FROM raw_orders WHERE branch = ? AND file_day = ?\",\n                (branch, file_day),\n            )\n            db.executemany(\n                \"INSERT INTO raw_orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\",",
     "            db.executemany(\n                \"INSERT OR REPLACE INTO raw_orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\","
    ],
    [
     "count NULL customer as distinct",
     "                count(DISTINCT customer),",
     "                count(DISTINCT coalesce(customer, '')),"
    ]
   ],
   "dung": [
    [
     "Python classification instead of SQL window",
     "def report(db: sqlite3.Connection, month: str) -> Summary:\n    judged_cte = \"\"\"\n        WITH judged AS (\n            SELECT *,\n                CASE\n                    WHEN amount_int IS NULL THEN 'no amount'\n                    WHEN month_vn IS NULL THEN 'no date'\n                    WHEN row_number() OVER (\n                        PARTITION BY code, amount_int IS NULL OR month_vn IS NULL\n                        ORDER BY branch, file_day, line_num\n                    ) > 1 THEN 'duplicate'\n                    WHEN month_vn <> :month THEN 'other month'\n                    WHEN state = 'cancelled' THEN 'cancelled'\n                    ELSE 'counts'\n                END AS verdict\n            FROM raw_orders\n        )\n    \"\"\"\n    with db:\n        revenue, customers, late_cnt, total_cnt = db.execute(\n            judged_cte + \"\"\"\n            SELECT\n                coalesce(sum(amount_int), 0),\n                count(DISTINCT customer),\n                coalesce(sum(CASE WHEN state = 'late' THEN 1 ELSE 0 END), 0),\n                count(*)\n            FROM judged\n            WHERE verdict = 'counts'\n            \"\"\",\n            {\"month\": month},\n        ).fetchone()\n        bridge_rows = db.execute(\n            judged_cte + \"\"\"\n            SELECT verdict, count(*), coalesce(sum(amount_int), 0)\n            FROM judged\n            GROUP BY verdict\n            ORDER BY verdict\n            \"\"\",\n            {\"month\": month},\n        ).fetchall()\n\n    late_pct = round(100 * late_cnt / total_cnt, 1) if total_cnt else 0.0\n    return Summary(revenue, customers, late_pct, list(bridge_rows))",
     "def report(db: sqlite3.Connection, month: str) -> Summary:\n    with db:\n        rows = db.execute(\n            \"\"\"\n            SELECT code, customer, amount_int, month_vn, state\n            FROM raw_orders\n            ORDER BY branch, file_day, line_num\n            \"\"\"\n        ).fetchall()\n\n    seen_codes: set[str] = set()\n    buckets: dict[str, list[int]] = {}\n    revenue = 0\n    customers: set[str] = set()\n    late_cnt = 0\n    total_cnt = 0\n\n    for code, customer, amount_int, month_vn, state in rows:\n        if amount_int is None:\n            verdict = \"no amount\"\n        elif month_vn is None:\n            verdict = \"no date\"\n        elif code in seen_codes:\n            verdict = \"duplicate\"\n        else:\n            seen_codes.add(code)\n            if month_vn != month:\n                verdict = \"other month\"\n            elif state == \"cancelled\":\n                verdict = \"cancelled\"\n            else:\n                verdict = \"counts\"\n\n        slot = buckets.setdefault(verdict, [0, 0])\n        slot[0] += 1\n        slot[1] += amount_int or 0\n        if verdict == \"counts\":\n            revenue += amount_int\n            if customer is not None:\n                customers.add(customer)\n            if state == \"late\":\n                late_cnt += 1\n            total_cnt += 1\n\n    bridge_rows = [(v, c, t) for v, (c, t) in sorted(buckets.items())]\n    late_pct = round(100 * late_cnt / total_cnt, 1) if total_cnt else 0.0\n    return Summary(revenue, len(customers), late_pct, bridge_rows)"
    ]
   ],
   "ket_qua": "skipped: ['HN_2026-02-30.csv', 'XX_2026-12-01.csv', 'price_list.csv'] same: True\ndec: 600000 4 33.3\n  cancelled     1    80000\n  counts        6   600000\n  duplicate     1   250000\n  no amount     2        0\n  no date       1    90000\n  other month   1   500000\nbridge_sum: 1520000\nafter_fix: 695000 4 28.6\n  cancelled     1    80000\n  counts        7   695000\n  duplicate     1   250000\n  no amount     1        0\n  other month   1   500000\nempty_month: 0 0 0.0"
  }
 ]
});
