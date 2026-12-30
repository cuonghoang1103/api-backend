import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "java-core-chuyen-sau",
 "ten": [
  "Java Core",
  "Java Core"
 ],
 "ngon": "java",
 "may": [
  "Java 21, standard library only",
  "Java 21, chỉ thư viện chuẩn"
 ],
 "duoi": ".java",
 "lenh": "java Q1.java",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 10,
 "den": 14,
 "tenEn": "Java Core · Production, interviews and CTCache",
 "tenVi": "Java Core · Production, phỏng vấn và CTCache",
 "moTaEn": "Chapter 10 – Chapter 14. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Chương 10 – Chương 14. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "Under load, transfers sometimes freeze: one thread moves money from account 7 to 9 while another moves money from 9 to 7. Which change makes this freeze impossible?<pre><code>synchronized (from) {\n    synchronized (to) {\n        from.withdraw(amount);\n        to.deposit(amount);\n    }\n}</code></pre>",
   "vi": "Khi tải cao, thỉnh thoảng việc chuyển tiền đứng hẳn: một luồng chuyển từ tài khoản 7 sang 9, luồng kia chuyển từ 9 sang 7. Thay đổi nào khiến việc đứng này không thể xảy ra?<pre><code>synchronized (from) {\n    synchronized (to) {\n        from.withdraw(amount);\n        to.deposit(amount);\n    }\n}</code></pre>",
   "pa": [
    [
     "Always lock the account with the smaller ID first",
     "Luôn khoá tài khoản có ID nhỏ hơn trước"
    ],
    [
     "Always release the inner lock before the outer one",
     "Luôn nhả khoá bên trong trước khoá bên ngoài"
    ],
    [
     "Use <code>new ReentrantLock(true)</code> for every account",
     "Dùng <code>new ReentrantLock(true)</code> cho mọi tài khoản"
    ],
    [
     "Give one of the two threads a higher priority",
     "Cho một trong hai luồng mức ưu tiên cao hơn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each thread holds the lock the other one wants. If everybody takes 7 before 9, whoever gets 7 first can also get 9, and a circle of waiting threads cannot form.<br>• Nested <code>synchronized</code> blocks already release in reverse order. The problem arises while acquiring; a stuck thread never reaches the release.<br>• A fair lock decides who goes next among the waiting threads. Here each thread waits for a lock that will never be freed, so there is no next.<br>• Priority affects who gets CPU time. A blocked thread needs a lock, not a CPU.<br>In an interview, name the four conditions (mutual exclusion, hold and wait, no preemption, circular wait) and say that lock ordering removes the last one.",
   "gtVi": "Mỗi luồng giữ đúng khoá mà luồng kia cần. Nếu ai cũng lấy 7 trước 9 thì người lấy được 7 trước cũng lấy được 9, vòng chờ không thể hình thành.<br>• Các khối <code>synchronized</code> lồng nhau vốn đã nhả theo thứ tự ngược. Vấn đề nằm lúc lấy khoá; luồng bị kẹt không bao giờ tới bước nhả.<br>• Khoá công bằng quyết định ai tới lượt trong hàng chờ. Ở đây mỗi luồng chờ một khoá không bao giờ được nhả, nên chẳng có lượt nào.<br>• Mức ưu tiên ảnh hưởng tới việc được cấp CPU. Luồng bị chặn cần khoá chứ không cần CPU.<br>Khi phỏng vấn, kể đủ bốn điều kiện (độc quyền, giữ và chờ, không tước đoạt, chờ vòng) rồi nói thứ tự khoá phá điều kiện cuối."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-1-deadlock-livelock",
   "en": "Two workers collide on the same pair of records. Each one rolls back, waits 50 ms and tries again. The log shows thousands of attempts by both, at the same instants, and no work gets done. What is most likely to break the pattern?",
   "vi": "Hai worker đụng nhau ở cùng một cặp bản ghi. Mỗi bên hoàn tác, chờ 50 ms rồi thử lại. Log cho thấy cả hai thử hàng nghìn lần, cùng những thời điểm, mà không việc nào xong. Cách nào dễ phá được vòng này nhất?",
   "pa": [
    [
     "Let each worker wait a random time between 10 and 100 ms",
     "Cho mỗi worker chờ một khoảng ngẫu nhiên từ 10 tới 100 ms"
    ],
    [
     "Let both workers wait 200 ms instead of 50 ms each time",
     "Cho cả hai worker chờ 200 ms thay vì 50 ms mỗi lần"
    ],
    [
     "Let both workers retry at once, without any waiting time",
     "Cho cả hai worker thử lại ngay, không chờ chút nào"
    ],
    [
     "Let both workers keep trying up to 100,000 times each",
     "Cho cả hai worker thử tới tối đa 100.000 lần mỗi bên"
    ]
   ],
   "so_dung": 1,
   "gtEn": "This is a livelock: nobody is blocked, both keep reacting to each other in step. A random delay breaks the symmetry, so sooner or later one of them gets through while the other still waits.<br>• A longer delay that is equal for both keeps them in step. They collide less often per minute but on every attempt.<br>• Retrying at once keeps the same rhythm and burns more CPU.<br>• A higher limit only extends the failure.<br>Networks have used this idea for decades: exponential backoff <b>with jitter</b>. For HTTP retries the jitter matters just as much, since a thousand clients that failed together will otherwise return together.",
   "gtVi": "Đây là livelock: không ai bị chặn, hai bên cứ phản ứng với nhau đều tăm tắp. Khoảng chờ ngẫu nhiên phá thế đối xứng, sớm muộn sẽ có một bên đi lọt trong khi bên kia còn chờ.<br>• Chờ lâu hơn nhưng bằng nhau thì vẫn cùng nhịp. Số lần đụng mỗi phút ít đi, còn lần thử nào cũng đụng.<br>• Thử lại ngay thì vẫn nhịp cũ và tốn CPU hơn.<br>• Nâng giới hạn chỉ kéo dài thất bại.<br>Mạng máy tính dùng ý này từ lâu: lùi theo cấp số nhân <b>kèm jitter</b>. Với việc gọi lại HTTP, jitter cũng quan trọng y vậy, vì một nghìn client hỏng cùng lúc sẽ quay lại cùng lúc."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "A service handles each request in its own virtual thread. A request calls two slow HTTP services and then the database, which accepts at most 12 connections. How do you protect the database without slowing down the HTTP part?",
   "vi": "Một dịch vụ xử lý mỗi request trong một virtual thread. Mỗi request gọi hai dịch vụ HTTP chậm rồi mới tới CSDL, nơi chỉ nhận tối đa 12 kết nối. Làm sao bảo vệ CSDL mà không làm chậm phần HTTP?",
   "pa": [
    [
     "Keep a thread per request and share a pool of 12 connections",
     "Giữ mỗi request một luồng và dùng chung một pool 12 kết nối"
    ],
    [
     "Run all the requests on a fixed pool of 12 virtual threads",
     "Chạy mọi request trên một pool cố định gồm 12 virtual thread"
    ],
    [
     "Open a new connection per request, as virtual threads are cheap",
     "Mở kết nối mới cho mỗi request, vì virtual thread rất rẻ"
    ],
    [
     "Set the scheduler parallelism to 12, so that only 12 threads run",
     "Đặt parallelism của scheduler là 12 để chỉ có 12 luồng chạy"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Limit the scarce thing itself. With 12 connections in the pool, a thirteenth request waits only at the moment it needs the database, and waiting costs a virtual thread almost nothing.<br>• A pool of 12 threads does protect the database, and that is the habit from platform threads. It also caps the HTTP calls at 12 requests, although those could run by the thousand.<br>• The thread is cheap, the connection is not. The database would refuse number 13.<br>• Parallelism sets the number of carrier threads. A virtual thread waiting for the network leaves its carrier, so far more than 12 requests can hold a database call at the same time.<br>A <code>Semaphore(12)</code> around the query gives the same protection when there is no pool.",
   "gtVi": "Hãy giới hạn đúng thứ khan hiếm. Pool có 12 kết nối thì request thứ mười ba chỉ chờ ở lúc nó cần CSDL, mà việc chờ gần như không tốn gì với virtual thread.<br>• Pool 12 luồng có bảo vệ được CSDL, và đó là thói quen từ thời platform thread. Nhưng nó cũng bóp phần gọi HTTP xuống 12 request, trong khi phần đó chạy hàng nghìn cũng được.<br>• Luồng thì rẻ, kết nối thì không. CSDL sẽ từ chối kết nối thứ 13.<br>• Parallelism là số luồng mang. Virtual thread đang chờ mạng thì rời luồng mang, nên số request cùng gọi CSDL vẫn có thể vượt xa 12.<br>Không có pool thì <code>Semaphore(12)</code> quanh câu truy vấn cho cùng tác dụng."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-3-kiem-thu-dong-thoi",
   "en": "This test passes on a laptop and fails about once a day on CI. <code>counter.add()</code> is correct. Which replacement for the <code>sleep</code> line makes the test reliable?<pre><code>List&lt;Future&lt;?&gt;&gt; jobs = new ArrayList&lt;&gt;();\nfor (int i = 0; i &lt; 100; i++) jobs.add(pool.submit(counter::add));\nThread.sleep(200);\nassertEquals(100, counter.get());</code></pre>",
   "vi": "Test này xanh trên máy cá nhân và mỗi ngày đỏ khoảng một lần trên CI. <code>counter.add()</code> viết đúng. Thay dòng <code>sleep</code> bằng gì để test đáng tin?<pre><code>List&lt;Future&lt;?&gt;&gt; jobs = new ArrayList&lt;&gt;();\nfor (int i = 0; i &lt; 100; i++) jobs.add(pool.submit(counter::add));\nThread.sleep(200);\nassertEquals(100, counter.get());</code></pre>",
   "pa": [
    [
     "<code>for (var job : jobs) job.get(5, SECONDS);</code>",
     "<code>for (var job : jobs) job.get(5, SECONDS);</code>"
    ],
    [
     "<code>pool.shutdown();</code>",
     "<code>pool.shutdown();</code>"
    ],
    [
     "<code>Thread.sleep(2_000);</code>",
     "<code>Thread.sleep(2_000);</code>"
    ],
    [
     "<code>while (counter.get() == 0) Thread.onSpinWait();</code>",
     "<code>while (counter.get() == 0) Thread.onSpinWait();</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>get()</code> returns only when that task is finished, so after the loop all 100 are done, whatever the speed of the machine. It also rethrows an exception from the task, and the five seconds keep a hung task from blocking the build.<br>• <code>shutdown()</code> stops accepting new tasks and returns at once. The submitted ones may still be running. You would also need <code>awaitTermination</code>.<br>• A longer sleep makes the failure rarer and every run slower. A busy CI machine will still beat it some day.<br>• The spin loop waits until the first task has counted, not until all have.<br>Rule: in a concurrency test, wait for an event, never for a length of time.",
   "gtVi": "<code>get()</code> chỉ trả về khi tác vụ đó đã xong, nên hết vòng lặp là cả 100 đều xong, máy nhanh hay chậm cũng vậy. Nó còn ném lại ngoại lệ trong tác vụ, và năm giây kia giữ cho một tác vụ treo không chặn cả lượt build.<br>• <code>shutdown()</code> ngừng nhận việc mới rồi trả về ngay. Các tác vụ đã nộp có thể vẫn đang chạy. Phải thêm <code>awaitTermination</code>.<br>• Ngủ lâu hơn thì đỏ thưa hơn và lượt nào cũng chậm. Một ngày CI bận hơn, nó lại đỏ.<br>• Vòng quay chờ tới khi tác vụ đầu tiên đếm xong, chưa phải tất cả.<br>Nguyên tắc: test đồng thời thì chờ một sự kiện, đừng chờ một khoảng thời gian."
  },
  {
   "ch": 10,
   "nguon": "jvc-10-2-virtual-thread-ben-trong",
   "en": "An image service on an 8-core machine resizes images on 8 platform threads. All cores are at 100% and it finishes 100 images per second. A colleague moves the same work to one virtual thread per image, 10,000 at a time. What throughput do you expect?",
   "vi": "Dịch vụ ảnh trên máy 8 nhân thu nhỏ ảnh bằng 8 platform thread. Cả 8 nhân chạy 100% và xong 100 ảnh mỗi giây. Đồng nghiệp chuyển việc này sang mỗi ảnh một virtual thread, 10.000 ảnh một lượt. Bạn dự đoán thông lượng bao nhiêu?",
   "pa": [
    [
     "About 100 per second, since the cores were already fully used",
     "Khoảng 100 ảnh mỗi giây, vì các nhân vốn đã dùng hết"
    ],
    [
     "Several thousand per second, since far more images run at once",
     "Vài nghìn ảnh mỗi giây, vì có nhiều ảnh chạy cùng lúc hơn hẳn"
    ],
    [
     "About 200 per second, since virtual threads switch much faster",
     "Khoảng 200 ảnh mỗi giây, vì virtual thread chuyển đổi nhanh hơn"
    ],
    [
     "About 12 per second, since virtual threads share a single core",
     "Khoảng 12 ảnh mỗi giây, vì các virtual thread dùng chung một nhân"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Resizing is pure computation. Eight cores were busy all the time before and they are busy all the time now, so the amount of work per second stays about the same.<br>• \"10,000 at once\" only means 10,000 have started. At any instant eight of them are computing.<br>• Cheaper switching saves very little here: with 8 threads on 8 cores there was hardly any switching to begin with.<br>• By default the scheduler uses as many carrier threads as there are cores, not one.<br>Virtual threads pay off when threads <b>wait</b>: for sockets, files, a database. A good interview answer names both halves: more concurrency for blocking work, no extra speed for CPU work.",
   "gtVi": "Thu nhỏ ảnh là tính toán thuần. Trước đây tám nhân bận suốt, bây giờ cũng bận suốt, nên lượng việc mỗi giây gần như không đổi.<br>• \"10.000 ảnh cùng lúc\" chỉ có nghĩa 10.000 việc đã bắt đầu. Ở mỗi thời điểm chỉ có tám việc đang được tính.<br>• Chuyển đổi rẻ hơn ở đây tiết kiệm rất ít: 8 luồng trên 8 nhân thì vốn gần như không phải chuyển.<br>• Mặc định scheduler dùng số luồng mang bằng số nhân, không phải một.<br>Virtual thread có lợi khi luồng phải <b>chờ</b>: socket, tệp, CSDL. Trả lời phỏng vấn cho đủ thì nêu cả hai vế: tăng số việc đồng thời với việc phải chờ, không tăng tốc với việc tính toán."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "<code>create</code> returns an e-mail or an SMS notifier depending on the configuration. Next month SMS is replaced by a push notifier. Which signature lets every caller compile unchanged and still call <code>send(message)</code> directly?",
   "vi": "<code>create</code> trả về bộ gửi e-mail hoặc SMS tuỳ cấu hình. Tháng sau SMS được thay bằng thông báo đẩy. Chữ ký nào giúp mọi nơi gọi biên dịch nguyên như cũ mà vẫn gọi thẳng được <code>send(message)</code>?",
   "pa": [
    [
     "<code>static Notifier create(Config config)</code>",
     "<code>static Notifier create(Config config)</code>"
    ],
    [
     "<code>static EmailNotifier create(Config config)</code>",
     "<code>static EmailNotifier create(Config config)</code>"
    ],
    [
     "<code>static Object create(Config config)</code>",
     "<code>static Object create(Config config)</code>"
    ],
    [
     "<code>static Class&lt;? extends Notifier&gt; create(Config config)</code>",
     "<code>static Class&lt;? extends Notifier&gt; create(Config config)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Notifier</code> is the interface that both classes implement. Callers know only that name, so adding, removing or swapping an implementation stays inside the factory.<br>• <code>EmailNotifier</code> ties callers to one class. The method could not even return the SMS version.<br>• <code>Object</code> accepts anything, and then every caller has to cast, usually to a concrete class, which brings back the dependency you wanted to hide.<br>• Returning a <code>Class</code> hands the construction back to the callers.<br>The JDK does this too: <code>List.of(...)</code> promises a <code>List</code> and picks among several hidden classes depending on the number of elements.",
   "gtVi": "<code>Notifier</code> là giao diện mà cả hai lớp hiện thực. Nơi gọi chỉ biết cái tên đó, nên thêm, bớt hay đổi lớp cài đặt đều nằm gọn trong factory.<br>• <code>EmailNotifier</code> buộc nơi gọi vào một lớp. Hàm còn không trả về được bản SMS.<br>• <code>Object</code> nhận mọi thứ, và rồi nơi gọi nào cũng phải ép kiểu, thường là về lớp cụ thể, kéo lại đúng sự phụ thuộc bạn muốn giấu.<br>• Trả về <code>Class</code> là đẩy việc khởi tạo ngược về cho nơi gọi.<br>JDK cũng làm vậy: <code>List.of(...)</code> chỉ hứa trả về <code>List</code> và chọn trong vài lớp ẩn tuỳ số phần tử."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "Offers are sorted by price for some requests and by delivery time for others, and requests run in parallel. More orderings will come. Which design avoids touching the sorting code each time?",
   "vi": "Có request cần xếp ưu đãi theo giá, có request theo thời gian giao, và các request chạy song song. Sau này còn thêm kiểu xếp khác. Thiết kế nào khỏi phải động vào phần sắp xếp mỗi lần?",
   "pa": [
    [
     "Pass the request's <code>Comparator&lt;Offer&gt;</code> to <code>offers.sort(...)</code>",
     "Truyền <code>Comparator&lt;Offer&gt;</code> của từng request vào <code>offers.sort(...)</code>"
    ],
    [
     "Make <code>Offer</code> <code>Comparable</code> and switch its rule by a static field",
     "Cho <code>Offer</code> là <code>Comparable</code> và đổi luật bằng một trường static"
    ],
    [
     "Write one sorting method per ordering and choose with a <code>switch</code>",
     "Viết mỗi kiểu xếp một hàm sắp và chọn bằng <code>switch</code>"
    ],
    [
     "Keep the offers in a <code>TreeSet</code> and reinsert them per request",
     "Giữ ưu đãi trong một <code>TreeSet</code> và thêm lại theo từng request"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The comparator is the part that varies, so it becomes a parameter. The sorting algorithm stays as it is, and a new ordering is one new expression such as <code>Comparator.comparing(Offer::deliveryTime)</code>. This is the Strategy pattern in one line.<br>• A static field is shared by all threads. One request can change the rule while another is in the middle of sorting.<br>• A <code>switch</code> works, but each new ordering edits the same method again.<br>• A <code>TreeSet</code> has one comparator for life, and it drops offers that compare as equal: two offers at the same price would become one.<br><code>Comparable</code> still has its place for a natural order that everyone agrees on, such as dates.",
   "gtVi": "Phần thay đổi là comparator, nên cho nó thành tham số. Thuật toán sắp giữ nguyên, kiểu xếp mới chỉ là một biểu thức như <code>Comparator.comparing(Offer::deliveryTime)</code>. Đây là mẫu Strategy gói trong một dòng.<br>• Trường static dùng chung cho mọi luồng. Request này có thể đổi luật khi request kia đang sắp dở.<br>• <code>switch</code> chạy được, nhưng mỗi kiểu xếp mới lại phải sửa đúng hàm đó.<br>• <code>TreeSet</code> có một comparator cho cả đời, và nó bỏ các phần tử so ra bằng nhau: hai ưu đãi cùng giá chỉ còn một.<br><code>Comparable</code> vẫn có chỗ của nó, khi có một thứ tự tự nhiên ai cũng đồng ý, như ngày tháng."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<code>TimedPayment</code> wraps another <code>Payment</code>. It must record the duration of successful <b>and</b> failed calls, and callers must get exactly the same result or exception as before. Which body of <code>charge</code> does that?",
   "vi": "<code>TimedPayment</code> bọc một <code>Payment</code> khác. Nó phải ghi thời lượng của cả lời gọi thành công <b>lẫn</b> thất bại, và nơi gọi phải nhận đúng kết quả hoặc ngoại lệ như trước. Thân hàm <code>charge</code> nào làm được?",
   "pa": [
    [
     "<code>try { return next.charge(order); } finally { timer.stop(); }</code>",
     "<code>try { return next.charge(order); } finally { timer.stop(); }</code>"
    ],
    [
     "<code>var r = next.charge(order); timer.stop(); return r;</code>",
     "<code>var r = next.charge(order); timer.stop(); return r;</code>"
    ],
    [
     "<code>try { return next.charge(order); } finally { timer.stop(); return null; }</code>",
     "<code>try { return next.charge(order); } finally { timer.stop(); return null; }</code>"
    ],
    [
     "<code>try { return next.charge(order); } catch (Exception e) { timer.stop(); return null; }</code>",
     "<code>try { return next.charge(order); } catch (Exception e) { timer.stop(); return null; }</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>finally</code> runs on both paths and, as long as it does not return or throw, leaves the result or the exception alone.<br>• The straight-line version skips <code>timer.stop()</code> when <code>charge</code> throws. The dashboard would then show only the good calls, and slow failures would be missing.<br>• A <code>return</code> inside <code>finally</code> replaces everything: successful calls now return <code>null</code>, and exceptions vanish without a trace.<br>• The <code>catch</code> version turns a failed payment into <code>null</code> and never times the successful ones.<br>A decorator should be invisible except for the one thing it adds. Test it with a delegate that throws.",
   "gtVi": "<code>finally</code> chạy ở cả hai đường và, miễn là bên trong nó không return hay ném lỗi, nó để yên kết quả hoặc ngoại lệ.<br>• Bản viết thẳng bỏ qua <code>timer.stop()</code> khi <code>charge</code> ném lỗi. Bảng theo dõi khi đó chỉ có các lời gọi tốt, còn những lần hỏng chậm thì biến mất.<br>• <code>return</code> trong <code>finally</code> đè lên tất cả: lời gọi thành công trả <code>null</code>, còn ngoại lệ mất tăm.<br>• Bản <code>catch</code> biến một lần thanh toán hỏng thành <code>null</code> và không hề đo các lần thành công.<br>Decorator nên vô hình, trừ đúng điều nó thêm vào. Hãy test nó với một đối tượng bên trong biết ném lỗi."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-1-pattern-khoi-tao",
   "en": "A controller keeps <code>private final MailBuilder builder = new MailBuilder();</code> and uses it for every request. Occasionally a customer receives a mail with someone else's subject line. What is the right fix?",
   "vi": "Một controller giữ <code>private final MailBuilder builder = new MailBuilder();</code> và dùng nó cho mọi request. Thỉnh thoảng một khách nhận được thư mang tiêu đề của người khác. Sửa thế nào cho đúng?",
   "pa": [
    [
     "Create a new <code>MailBuilder</code> inside each request method",
     "Tạo <code>MailBuilder</code> mới bên trong từng hàm xử lý request"
    ],
    [
     "Declare the <code>build()</code> method of <code>MailBuilder</code> <code>synchronized</code>",
     "Khai báo hàm <code>build()</code> của <code>MailBuilder</code> là <code>synchronized</code>"
    ],
    [
     "Clear all the builder's fields at the end of <code>build()</code>",
     "Xoá mọi trường của builder ở cuối hàm <code>build()</code>"
    ],
    [
     "Make the <code>builder</code> field <code>volatile</code> instead of <code>final</code>",
     "Đổi trường <code>builder</code> từ <code>final</code> thành <code>volatile</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A builder collects state over several calls: <code>to(...)</code>, <code>subject(...)</code>, <code>build()</code>. When two requests share it, their calls interleave and the fields mix. A builder that lives only inside one method cannot be shared.<br>• Locking <code>build()</code> protects the last step. The subject was already overwritten before that.<br>• Clearing at the end stops values leaking into the <b>next</b> request, and that is why it looks like a fix. Two requests at the same time still write into each other.<br>• <code>volatile</code> makes the latest value visible sooner, including the wrong customer's subject.<br>Creating a small object per request costs next to nothing. The same reasoning applies to <code>SimpleDateFormat</code> and <code>StringBuilder</code> fields in shared beans.",
   "gtVi": "Builder gom trạng thái qua nhiều lời gọi: <code>to(...)</code>, <code>subject(...)</code>, <code>build()</code>. Hai request dùng chung thì các lời gọi xen kẽ và các trường trộn vào nhau. Builder chỉ sống trong một hàm thì không ai chung được.<br>• Khoá <code>build()</code> chỉ bảo vệ bước cuối. Tiêu đề đã bị ghi đè từ trước đó.<br>• Xoá ở cuối ngăn giá trị rò sang request <b>kế tiếp</b>, nên trông như đã sửa. Hai request cùng lúc vẫn ghi lẫn vào nhau.<br>• <code>volatile</code> làm giá trị mới nhất được thấy sớm hơn, kể cả tiêu đề của người khác.<br>Tạo một đối tượng nhỏ cho mỗi request gần như không tốn gì. Lập luận này cũng áp cho trường <code>SimpleDateFormat</code> hay <code>StringBuilder</code> trong bean dùng chung."
  },
  {
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "en": "<code>publish</code> loops over an <code>ArrayList</code> of listeners and sometimes throws <code>ConcurrentModificationException</code>, because listeners unsubscribe while events are being sent. Choose TWO designs that fix it.",
   "vi": "<code>publish</code> lặp qua một <code>ArrayList</code> các listener và đôi khi ném <code>ConcurrentModificationException</code>, vì có listener huỷ đăng ký trong lúc sự kiện đang được gửi. Chọn HAI thiết kế sửa được lỗi này.",
   "pa": [
    [
     "Store the listeners in a <code>CopyOnWriteArrayList</code>",
     "Lưu các listener trong một <code>CopyOnWriteArrayList</code>"
    ],
    [
     "Copy the list under a lock, then loop over the copy",
     "Chép danh sách khi đang giữ khoá rồi lặp trên bản chép"
    ],
    [
     "Loop over <code>Collections.unmodifiableList(listeners)</code>",
     "Lặp trên <code>Collections.unmodifiableList(listeners)</code>"
    ],
    [
     "Declare <code>listeners</code> as <code>final</code>, so it cannot be replaced",
     "Khai báo <code>listeners</code> là <code>final</code> để không ai thay được nó"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Both correct designs let the loop run over a list that nobody changes. <code>CopyOnWriteArrayList</code> creates a new array on every change, and a running iterator keeps the old one. Copying under the lock does the same by hand.<br>• <code>unmodifiableList</code> is a view. You cannot change it through the view, but <code>unsubscribe</code> still changes the list underneath, and the iterator notices.<br>• <code>final</code> fixes which list the field refers to. The contents remain as mutable as before.<br>Copy-on-write suits listeners because they change rarely and are read constantly. Whichever you choose, call the listeners <b>outside</b> the lock, or a slow one blocks everyone who wants to subscribe. A listener may also receive one last event after it unsubscribed.",
   "gtVi": "Cả hai thiết kế đúng đều cho vòng lặp chạy trên một danh sách không ai sửa. <code>CopyOnWriteArrayList</code> tạo mảng mới mỗi lần thay đổi, iterator đang chạy vẫn giữ mảng cũ. Chép khi giữ khoá là làm điều đó bằng tay.<br>• <code>unmodifiableList</code> là khung nhìn. Không sửa được qua khung nhìn, nhưng <code>unsubscribe</code> vẫn sửa danh sách bên dưới và iterator phát hiện ra.<br>• <code>final</code> cố định trường trỏ tới danh sách nào. Nội dung vẫn sửa được như thường.<br>Copy-on-write hợp với listener vì hiếm khi đổi mà đọc liên tục. Chọn cách nào thì cũng nên gọi listener <b>bên ngoài</b> khoá, không thì một listener chậm chặn hết những ai muốn đăng ký. Listener cũng có thể nhận thêm một sự kiện cuối sau khi đã huỷ."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "en": "After an optimisation, mean response time drops from 120 ms to 90 ms, yet complaints about \"the page hanging\" do not stop. Which number should the team look at next?",
   "vi": "Sau một đợt tối ưu, thời gian phản hồi trung bình giảm từ 120 ms xuống 90 ms, vậy mà người dùng vẫn than \"trang bị đơ\". Nhóm nên xem con số nào tiếp theo?",
   "pa": [
    [
     "The 99th percentile of each endpoint",
     "Phân vị 99 của từng endpoint"
    ],
    [
     "The median of all endpoints together",
     "Trung vị của mọi endpoint gộp lại"
    ],
    [
     "The mean of each endpoint over a week",
     "Trung bình của từng endpoint trong một tuần"
    ],
    [
     "The number of requests per second",
     "Số request xử lý được mỗi giây"
    ]
   ],
   "so_dung": 1,
   "gtEn": "People complain about their slowest experiences. If one request in a hundred takes four seconds, the mean hardly moves, while p99 shows it immediately. Splitting by endpoint tells you where to look.<br>• The median describes the typical request, the one nobody complains about. Mixing endpoints also lets a fast, busy one hide a slow, rare one.<br>• A longer mean is still a mean. It smooths the stalls even more.<br>• Throughput can be excellent while a few users wait.<br>Keep in mind that a page making 50 calls has about a 40% chance of hitting at least one request slower than p99. Rare for the server is common for the user.",
   "gtVi": "Người ta than phiền về những lần chậm nhất. Nếu một trong một trăm request mất bốn giây thì trung bình gần như không nhúc nhích, còn p99 cho thấy ngay. Tách theo endpoint thì biết phải nhìn vào đâu.<br>• Trung vị tả request điển hình, loại không ai phàn nàn. Gộp endpoint còn làm cái nhanh và đông che mất cái chậm và hiếm.<br>• Trung bình dài ngày hơn vẫn là trung bình, nó còn san phẳng các lần đơ kỹ hơn.<br>• Thông lượng có thể rất đẹp trong khi vài người vẫn đang chờ.<br>Nhớ rằng một trang gọi 50 lần thì có khoảng 40% khả năng dính ít nhất một request chậm hơn p99. Hiếm với máy chủ lại là thường gặp với người dùng."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-2-jfr-jmc",
   "en": "Latency spikes for two seconds about once an hour, at unpredictable times. An alert fires after each spike. Which setup gives you data from the seconds <b>before</b> the alert?",
   "vi": "Khoảng mỗi giờ một lần, độ trễ vọt lên trong hai giây, không đoán trước được lúc nào. Cảnh báo kêu sau mỗi lần vọt. Cách cài đặt nào cho bạn dữ liệu của những giây <b>trước</b> khi cảnh báo kêu?",
   "pa": [
    [
     "Keep a JFR recording running with <code>maxage=10m</code>, dump it on the alert",
     "Cho JFR ghi liên tục với <code>maxage=10m</code>, có cảnh báo thì dump ra"
    ],
    [
     "Start a JFR recording with <code>jcmd</code> as soon as the alert has fired",
     "Dùng <code>jcmd</code> bật ghi JFR ngay khi cảnh báo vừa kêu"
    ],
    [
     "Take three thread dumps, five seconds apart, after the alert",
     "Lấy ba thread dump, cách nhau năm giây, sau khi có cảnh báo"
    ],
    [
     "Take a heap dump on the alert and compare it with last week's",
     "Lấy heap dump khi có cảnh báo rồi so với bản tuần trước"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A continuous recording works like a dashcam: it keeps the last ten minutes and overwrites older data. When the alert fires, <code>jcmd &lt;pid&gt; JFR.dump</code> saves a file that contains the spike.<br>• Starting on the alert records the calm afterwards.<br>• Thread dumps show what threads are doing now. They are excellent while a problem lasts, and this one lasts two seconds.<br>• A heap dump shows objects, not time, and writing it pauses the application, so it adds a stall of its own.<br>With the default settings JFR usually costs around one per cent or less, which is what makes leaving it on reasonable.",
   "gtVi": "Ghi liên tục giống camera hành trình: giữ mười phút gần nhất, dữ liệu cũ hơn bị ghi đè. Cảnh báo kêu thì <code>jcmd &lt;pid&gt; JFR.dump</code> lưu ra tệp có chứa cả lúc vọt.<br>• Bật ghi khi có cảnh báo là ghi lại khoảng yên ắng phía sau.<br>• Thread dump cho thấy luồng đang làm gì lúc này. Rất tốt khi sự cố còn kéo dài, mà sự cố này chỉ có hai giây.<br>• Heap dump cho thấy đối tượng chứ không cho thấy thời gian, và lúc ghi nó dừng ứng dụng, tự thêm một lần đơ nữa.<br>Với cấu hình mặc định, JFR thường chỉ tốn khoảng một phần trăm trở xuống, nên để bật suốt là hợp lý."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-3-thread-dump-cpu",
   "en": "On a JDK 21 server, <code>top -H</code> shows native thread 21437 at 99% CPU. You take a thread dump with <code>jstack</code>. Which header line (shortened here) belongs to the hot thread?",
   "vi": "Trên máy chủ JDK 21, <code>top -H</code> cho thấy luồng hệ điều hành 21437 chiếm 99% CPU. Bạn lấy thread dump bằng <code>jstack</code>. Dòng tiêu đề nào (đã rút gọn) là của luồng nóng đó?",
   "pa": [
    [
     "<code>\"http-8\" #41 prio=5 tid=0x00007f3a5c0e1000 nid=21437 runnable</code>",
     "<code>\"http-8\" #41 prio=5 tid=0x00007f3a5c0e1000 nid=21437 runnable</code>"
    ],
    [
     "<code>\"worker-21437\" #52 prio=5 tid=0x00007f3a5c0f2000 nid=21390 runnable</code>",
     "<code>\"worker-21437\" #52 prio=5 tid=0x00007f3a5c0f2000 nid=21390 runnable</code>"
    ],
    [
     "<code>\"report-2\" #21437 prio=5 tid=0x00007f3a5c103000 nid=21502 runnable</code>",
     "<code>\"report-2\" #21437 prio=5 tid=0x00007f3a5c103000 nid=21502 runnable</code>"
    ],
    [
     "<code>\"cache-1\" #47 prio=5 tid=0x00007f3a5c121437 nid=21466 runnable</code>",
     "<code>\"cache-1\" #47 prio=5 tid=0x00007f3a5c121437 nid=21466 runnable</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>nid</code> is the native thread ID, the same number that the operating system shows in <code>top -H</code>. It is the only field shared by both tools.<br>• <code>worker-21437</code> is a name chosen by a programmer. It proves nothing about the thread's ID.<br>• <code>#21437</code> is Java's own counter, <code>Thread.threadId()</code>.<br>• <code>tid</code> is a memory address inside the JVM. The digits match by coincidence.<br>All four are <code>runnable</code>, so that word does not help; threads waiting in a socket read show it as well.<br>Watch the JDK version: JDK 17 prints <code>nid</code> in hexadecimal, so there you search for <code>0x53bd</code>. JDK 21 prints it in decimal. Look at one line of your own dump before converting anything.",
   "gtVi": "<code>nid</code> là mã luồng của hệ điều hành, đúng con số <code>top -H</code> hiện ra. Đó là trường duy nhất hai công cụ cùng có.<br>• <code>worker-21437</code> là tên do lập trình viên đặt. Nó không chứng minh gì về mã luồng.<br>• <code>#21437</code> là bộ đếm riêng của Java, tức <code>Thread.threadId()</code>.<br>• <code>tid</code> là một địa chỉ bộ nhớ bên trong JVM. Các chữ số trùng nhau chỉ do tình cờ.<br>Cả bốn đều <code>runnable</code> nên chữ này không giúp gì; luồng đang chờ đọc socket cũng hiện như vậy.<br>Để ý phiên bản JDK: JDK 17 in <code>nid</code> dạng thập lục phân, khi đó phải tìm <code>0x53bd</code>. JDK 21 in thập phân. Nhìn một dòng trong dump của chính bạn trước khi đổi cơ số."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-4-heap-dump-ro-ri",
   "en": "Eclipse MAT shows 480,000 <code>Session</code> objects in a heap dump, almost all of them long expired. You want to know which code still holds on to them. What do you do with one expired session?",
   "vi": "Eclipse MAT cho thấy 480.000 đối tượng <code>Session</code> trong heap dump, gần như tất cả đã hết hạn từ lâu. Bạn muốn biết đoạn mã nào còn giữ chúng. Bạn làm gì với một session đã hết hạn?",
   "pa": [
    [
     "Show its path to GC roots, without weak or soft references",
     "Xem đường tới GC root của nó, bỏ qua tham chiếu weak và soft"
    ],
    [
     "List its outgoing references, to see which objects it points to",
     "Liệt kê tham chiếu đi ra, xem nó trỏ tới những đối tượng nào"
    ],
    [
     "Compare its shallow size with its retained size in the histogram",
     "So shallow size với retained size của nó trong histogram"
    ],
    [
     "Read its <code>expiresAt</code> field, to find out when it should have gone",
     "Đọc trường <code>expiresAt</code> để biết đáng ra nó phải mất lúc nào"
    ]
   ],
   "so_dung": 1,
   "gtEn": "An object stays in memory because some chain of references leads to it from a GC root. Following that chain backwards ends at the owner, typically a static <code>Map</code> or a listener list that nobody cleans up.<br>• Outgoing references go the wrong way: they show what the session keeps alive, not what keeps the session alive.<br>• The sizes tell you how much one session costs. You already know there are too many.<br>• <code>expiresAt</code> confirms that it is stale. The garbage collector does not read that field, it only follows references.<br>Weak and soft references are left out because they alone never prevent collection. If many sessions share a path, \"merge shortest paths to GC roots\" on the whole class shows the common owner at once.",
   "gtVi": "Một đối tượng còn trong bộ nhớ vì có chuỗi tham chiếu nào đó dẫn tới nó từ một GC root. Lần ngược chuỗi này sẽ tới kẻ đang giữ, thường là một <code>Map</code> static hoặc danh sách listener không ai dọn.<br>• Tham chiếu đi ra là đi sai hướng: nó cho biết session đang giữ ai, không phải ai đang giữ session.<br>• Hai con số kích thước cho biết mỗi session tốn bao nhiêu. Bạn đã biết là có quá nhiều rồi.<br>• <code>expiresAt</code> xác nhận nó đã cũ. GC không đọc trường đó, nó chỉ đi theo tham chiếu.<br>Bỏ qua weak và soft vì một mình chúng không bao giờ ngăn việc thu hồi. Nếu nhiều session chung một đường, \"merge shortest paths to GC roots\" trên cả lớp cho thấy ngay kẻ giữ chung."
  },
  {
   "ch": 12,
   "nguon": "jvc-12-5-toi-uu-thuong-gap",
   "en": "A profiler attributes 62% of an import to this method, almost all of it inside <code>ofPattern</code>. Rows are processed by several threads. Which change removes that cost safely?<pre><code>LocalDate parse(String text) {\n    var format = DateTimeFormatter.ofPattern(\"dd/MM/uuuu\");\n    return LocalDate.parse(text, format);\n}</code></pre>",
   "vi": "Profiler cho biết 62% thời gian nhập liệu nằm ở hàm này, gần như toàn bộ là trong <code>ofPattern</code>. Nhiều luồng cùng xử lý các dòng. Thay đổi nào bỏ được chi phí đó một cách an toàn?<pre><code>LocalDate parse(String text) {\n    var format = DateTimeFormatter.ofPattern(\"dd/MM/uuuu\");\n    return LocalDate.parse(text, format);\n}</code></pre>",
   "pa": [
    [
     "Keep the <code>DateTimeFormatter</code> in a <code>static final</code> field",
     "Giữ <code>DateTimeFormatter</code> trong một trường <code>static final</code>"
    ],
    [
     "Keep a <code>SimpleDateFormat</code> in a <code>static final</code> field",
     "Giữ một <code>SimpleDateFormat</code> trong một trường <code>static final</code>"
    ],
    [
     "Cache the parsed dates in a shared static <code>HashMap</code>",
     "Nhớ lại các ngày đã đọc trong một <code>HashMap</code> static dùng chung"
    ],
    [
     "Run the import with a larger heap and the parallel GC",
     "Chạy việc nhập với heap lớn hơn và parallel GC"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The pattern never changes, yet it is compiled again for every row. <code>DateTimeFormatter</code> is immutable and thread-safe, so one instance can serve all threads.<br>• <code>SimpleDateFormat</code> has the same idea and a nasty flaw: it keeps the date being parsed in its own fields. Two threads sharing it produce wrong dates without any exception.<br>• An unsynchronised <code>HashMap</code> written by several threads can lose entries or corrupt itself. Even a correct cache would still build a formatter for each new date.<br>• A larger heap gives the garbage more room. The work of compiling the pattern stays the same.<br>Look for the same shape elsewhere: <code>Pattern.compile</code>, <code>new ObjectMapper()</code> and <code>String.matches</code> inside hot loops.",
   "gtVi": "Mẫu ngày không đổi mà dòng nào cũng biên dịch lại. <code>DateTimeFormatter</code> bất biến và an toàn đa luồng, nên một đối tượng phục vụ được mọi luồng.<br>• <code>SimpleDateFormat</code> cùng ý tưởng nhưng có một tật xấu: nó giữ ngày đang đọc trong trường của chính nó. Hai luồng dùng chung sẽ ra ngày sai mà không ném lỗi nào.<br>• <code>HashMap</code> không khoá mà nhiều luồng cùng ghi có thể mất mục hoặc tự hỏng. Kể cả cache viết đúng thì mỗi ngày mới vẫn dựng một formatter.<br>• Heap lớn hơn cho rác thêm chỗ. Công biên dịch mẫu vẫn y nguyên.<br>Tìm cùng kiểu này ở chỗ khác: <code>Pattern.compile</code>, <code>new ObjectMapper()</code> và <code>String.matches</code> trong vòng lặp nóng."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-1-cau-hoi-fresher",
   "en": "Interview question: two request IDs of type <code>String</code> come from HTTP headers, and either of them may be missing (<code>null</code>). Which expression correctly says whether they are the same?",
   "vi": "Câu hỏi phỏng vấn: hai mã request kiểu <code>String</code> lấy từ header HTTP, mã nào cũng có thể thiếu (<code>null</code>). Biểu thức nào cho biết đúng chúng có giống nhau không?",
   "pa": [
    [
     "<code>Objects.equals(first, second)</code>",
     "<code>Objects.equals(first, second)</code>"
    ],
    [
     "<code>first == second</code>",
     "<code>first == second</code>"
    ],
    [
     "<code>first.equals(second)</code>",
     "<code>first.equals(second)</code>"
    ],
    [
     "<code>first.intern() == second.intern()</code>",
     "<code>first.intern() == second.intern()</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Objects.equals</code> compares the contents and handles <code>null</code> on either side: two missing IDs are equal, one missing ID is not.<br>• <code>==</code> asks whether both variables refer to the same object. Strings read from two requests are separate objects even when the text matches. It appears to work in small examples because literals are shared.<br>• <code>first.equals(second)</code> is right as long as <code>first</code> exists, and throws <code>NullPointerException</code> when it does not.<br>• <code>intern()</code> makes <code>==</code> valid, but it also fails on <code>null</code> and fills the string pool with values used once.<br>A stronger answer adds the reason: <code>==</code> on references compares identity, <code>equals</code> compares what the class defines as equality.",
   "gtVi": "<code>Objects.equals</code> so nội dung và lo được <code>null</code> ở cả hai phía: hai mã cùng thiếu thì bằng nhau, thiếu một thì không.<br>• <code>==</code> hỏi hai biến có trỏ vào cùng một đối tượng không. Chuỗi đọc từ hai request là hai đối tượng dù chữ giống nhau. Trong ví dụ nhỏ nó có vẻ chạy đúng vì các hằng chuỗi được dùng chung.<br>• <code>first.equals(second)</code> đúng miễn là <code>first</code> có giá trị, còn thiếu thì ném <code>NullPointerException</code>.<br>• <code>intern()</code> làm <code>==</code> dùng được, nhưng cũng hỏng với <code>null</code> và nhồi vào kho chuỗi những giá trị chỉ dùng một lần.<br>Trả lời tốt hơn thì nói thêm lý do: <code>==</code> trên tham chiếu so danh tính, <code>equals</code> so theo điều lớp đó định nghĩa là bằng nhau."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-2-cau-hoi-junior",
   "en": "A candidate writes a <code>CouponKey</code> class with <code>equals</code> but forgets <code>hashCode</code>. <code>a</code> and <code>b</code> are two objects with the same code. Which test exposes the mistake every time?",
   "vi": "Một ứng viên viết lớp <code>CouponKey</code> có <code>equals</code> mà quên <code>hashCode</code>. <code>a</code> và <code>b</code> là hai đối tượng cùng mã. Test nào làm lộ lỗi này ở mọi lần chạy?",
   "pa": [
    [
     "Assert that <code>a.equals(b)</code> implies <code>a.hashCode() == b.hashCode()</code>",
     "Khẳng định <code>a.equals(b)</code> thì <code>a.hashCode() == b.hashCode()</code>"
    ],
    [
     "Assert that two different codes never have the same <code>hashCode()</code>",
     "Khẳng định hai mã khác nhau không bao giờ trùng <code>hashCode()</code>"
    ],
    [
     "Assert that <code>a.equals(b)</code> and <code>b.equals(a)</code> return the same value",
     "Khẳng định <code>a.equals(b)</code> và <code>b.equals(a)</code> trả về cùng giá trị"
    ],
    [
     "Assert that a <code>HashSet</code> holding <code>a</code> also reports <code>contains(a)</code>",
     "Khẳng định một <code>HashSet</code> chứa <code>a</code> cũng báo <code>contains(a)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The contract has one hard rule: equal objects must have equal hash codes. Without an override, <code>a</code> and <code>b</code> use <code>Object.hashCode()</code>, which practically always differs, so a <code>HashSet</code> looks in the wrong bucket and does not find an equal key.<br>• Different objects are allowed to collide. A test that forbids it would reject correct classes; <code>\"Aa\"</code> and <code>\"BB\"</code> already share a hash code.<br>• Symmetry of <code>equals</code> is a real rule, but this class keeps it.<br>• Looking up the very same object works even here, because its hash code is the same as before. This is the test people usually write, and it stays green.<br>Records generate both methods together, so for a plain key a <code>record</code> avoids the problem.",
   "gtVi": "Hợp đồng có một luật cứng: đối tượng bằng nhau thì mã băm phải bằng nhau. Không ghi đè thì <code>a</code> và <code>b</code> dùng <code>Object.hashCode()</code>, gần như luôn khác nhau, nên <code>HashSet</code> tìm nhầm bucket và không thấy khoá bằng nó.<br>• Đối tượng khác nhau được phép trùng mã băm. Test cấm điều này sẽ loại cả lớp viết đúng; <code>\"Aa\"</code> và <code>\"BB\"</code> vốn đã trùng.<br>• Tính đối xứng của <code>equals</code> là luật thật, nhưng lớp này không vi phạm.<br>• Tra lại đúng đối tượng đó thì ở đây vẫn thấy, vì mã băm của nó không đổi. Đây là test người ta hay viết, và nó cứ xanh.<br>Record sinh cả hai hàm cùng lúc, nên khoá đơn giản thì dùng <code>record</code> là khỏi lo."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-3-cau-hoi-3-4-nam",
   "en": "A candidate says this quota check is safe because <code>used</code> is an <code>AtomicInteger</code>. The limit is 100 and <code>used</code> is 99. Two requests arrive together. What can happen?<pre><code>if (used.get() &lt; 100) {\n    used.incrementAndGet();\n    serve();\n}</code></pre>",
   "vi": "Ứng viên nói phép kiểm hạn mức này an toàn vì <code>used</code> là <code>AtomicInteger</code>. Hạn mức là 100 và <code>used</code> đang là 99. Hai request tới cùng lúc. Chuyện gì có thể xảy ra?<pre><code>if (used.get() &lt; 100) {\n    used.incrementAndGet();\n    serve();\n}</code></pre>",
   "pa": [
    [
     "Both requests are served and <code>used</code> becomes 101",
     "Cả hai request được phục vụ và <code>used</code> thành 101"
    ],
    [
     "Both requests are served and <code>used</code> becomes 100",
     "Cả hai request được phục vụ và <code>used</code> thành 100"
    ],
    [
     "Neither request is served and <code>used</code> stays at 99",
     "Không request nào được phục vụ và <code>used</code> vẫn là 99"
    ],
    [
     "Only one is served, since each call is atomic",
     "Chỉ một request được phục vụ, vì từng lời gọi đều nguyên tử"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>get</code> is atomic and <code>incrementAndGet</code> is atomic, but the pair is not. Both threads can read 99 before either one adds, so both enter the block.<br>• A result of 100 would need a lost update. <code>incrementAndGet</code> never loses one, and that is precisely what <code>AtomicInteger</code> does guarantee.<br>• Nothing here makes both threads give up: someone always reads a value below 100.<br>• \"Each step is atomic, therefore the whole is atomic\" is the mistake the interviewer is fishing for. One request served is the lucky outcome, not the only one.<br>Fix it by deciding and changing in one step, for example <code>used.getAndUpdate(n -&gt; n &lt; 100 ? n + 1 : n) &lt; 100</code>, or take a permit with <code>Semaphore.tryAcquire()</code>.",
   "gtVi": "<code>get</code> nguyên tử, <code>incrementAndGet</code> nguyên tử, nhưng cả cặp thì không. Hai luồng có thể cùng đọc 99 trước khi ai kịp cộng, nên cả hai vào khối lệnh.<br>• Muốn ra 100 thì phải mất một lượt cộng. <code>incrementAndGet</code> không bao giờ để mất, đó chính là điều <code>AtomicInteger</code> bảo đảm.<br>• Không có gì ở đây khiến cả hai cùng bỏ cuộc: luôn có người đọc thấy số nhỏ hơn 100.<br>• \"Từng bước nguyên tử nên cả đoạn nguyên tử\" là lỗi người phỏng vấn đang chờ. Chỉ một request được phục vụ là khi gặp may, không phải kết quả duy nhất.<br>Sửa bằng cách quyết định và thay đổi trong một bước, ví dụ <code>used.getAndUpdate(n -&gt; n &lt; 100 ? n + 1 : n) &lt; 100</code>, hoặc xin một lượt bằng <code>Semaphore.tryAcquire()</code>."
  },
  {
   "ch": 13,
   "nguon": "jvc-13-4-coding-dac-trung-java",
   "en": "Coding interview: return the first character that occurs exactly once in an ASCII string of length n, for example <code>w</code> for <code>\"swiss\"</code>. Which approach is correct and runs in O(n)?",
   "vi": "Phỏng vấn viết mã: trả về ký tự đầu tiên chỉ xuất hiện đúng một lần trong chuỗi ASCII dài n, ví dụ <code>\"swiss\"</code> cho <code>w</code>. Cách nào vừa đúng vừa chạy O(n)?",
   "pa": [
    [
     "Count all characters in an <code>int[128]</code>, then scan again for a count of 1",
     "Đếm mọi ký tự vào <code>int[128]</code> rồi quét lại chuỗi tìm số đếm bằng 1"
    ],
    [
     "Sort the characters, then return the first one without an equal neighbour",
     "Sắp các ký tự rồi trả ký tự đầu tiên không có ký tự kề giống nó"
    ],
    [
     "Add characters to a <code>HashSet</code>, return the first one that <code>add</code> accepts",
     "Thêm ký tự vào <code>HashSet</code>, trả ký tự đầu tiên mà <code>add</code> chấp nhận"
    ],
    [
     "For each position, compare <code>indexOf</code> with <code>lastIndexOf</code> of the character",
     "Ở mỗi vị trí, so <code>indexOf</code> với <code>lastIndexOf</code> của ký tự đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first pass learns every total, the second pass walks the string in its original order, so the first count of 1 is the answer. Two passes are still O(n), and the array has a fixed size.<br>• Sorting costs O(n log n) and destroys the order: it returns the smallest unique character, not the first one. For <code>\"swiss\"</code> that is <code>i</code>.<br>• <code>add</code> returns <code>true</code> the first time any character is seen. For <code>\"swiss\"</code> that gives <code>s</code>. You only know a character is unique after reading everything.<br>• <code>indexOf == lastIndexOf</code> is correct and short, but each call may scan the string again. With half a million <code>a</code> followed by half a million <code>b</code>, it becomes quadratic.<br>Say the trade-off aloud: for full Unicode, count code points in a <code>LinkedHashMap</code>.",
   "gtVi": "Lượt đầu biết hết các tổng, lượt sau đi theo thứ tự gốc của chuỗi, nên số đếm 1 đầu tiên gặp là đáp án. Hai lượt vẫn là O(n), và mảng có kích thước cố định.<br>• Sắp xếp tốn O(n log n) và phá thứ tự: nó trả ký tự duy nhất nhỏ nhất chứ không phải đầu tiên. Với <code>\"swiss\"</code> nó cho <code>i</code>.<br>• <code>add</code> trả <code>true</code> ngay lần đầu gặp bất kỳ ký tự nào. Với <code>\"swiss\"</code> nó cho <code>s</code>. Phải đọc hết mới biết ký tự nào là duy nhất.<br>• <code>indexOf == lastIndexOf</code> đúng và ngắn, nhưng mỗi lời gọi có thể quét lại cả chuỗi. Nửa triệu chữ <code>a</code> rồi nửa triệu chữ <code>b</code> là thành bậc hai.<br>Hãy nói ra đánh đổi: với Unicode đầy đủ thì đếm code point trong một <code>LinkedHashMap</code>."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "The CTCache specification says: an entry may be served only <b>strictly before</b> its expiry time. Times are in milliseconds. Which condition should <code>get</code> use to treat the entry as missing?",
   "vi": "Đặc tả CTCache ghi: một mục chỉ được phục vụ khi thời điểm hiện tại <b>nhỏ hơn hẳn</b> thời điểm hết hạn. Thời gian tính bằng mili giây. <code>get</code> nên dùng điều kiện nào để coi mục đó là không còn?",
   "pa": [
    [
     "<code>now &gt;= entry.expiresAt()</code>",
     "<code>now &gt;= entry.expiresAt()</code>"
    ],
    [
     "<code>now &gt; entry.expiresAt()</code>",
     "<code>now &gt; entry.expiresAt()</code>"
    ],
    [
     "<code>now == entry.expiresAt()</code>",
     "<code>now == entry.expiresAt()</code>"
    ],
    [
     "<code>now - 1 &gt; entry.expiresAt()</code>",
     "<code>now - 1 &gt; entry.expiresAt()</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Valid means <code>now &lt; expiresAt</code>. The opposite of <code>&lt;</code> is <code>&gt;=</code>, so at the expiry instant itself the entry is already gone.<br>• <code>&gt;</code> serves it for one more millisecond. The mistake comes from reading \"expires at 5000\" as \"is still good at 5000\".<br>• <code>==</code> only fires if a request happens to arrive in that exact millisecond; later requests would get stale data again.<br>• <code>now - 1 &gt;</code> is off by two in the same direction.<br>Boundary bugs need a boundary test: with a controllable clock check <code>expiresAt - 1</code>, <code>expiresAt</code> and <code>expiresAt + 1</code>. Also note that <code>get</code> must check by itself. If only the background sweeper removes entries, clients can see expired values until its next round.",
   "gtVi": "Còn hạn nghĩa là <code>now &lt; expiresAt</code>. Ngược của <code>&lt;</code> là <code>&gt;=</code>, nên ngay tại thời điểm hết hạn thì mục đã mất.<br>• <code>&gt;</code> phục vụ thêm một mili giây nữa. Lỗi này tới từ việc đọc \"hết hạn lúc 5000\" thành \"tới 5000 vẫn còn\".<br>• <code>==</code> chỉ đúng khi có request rơi trúng mili giây đó; các request sau lại nhận dữ liệu cũ.<br>• <code>now - 1 &gt;</code> lệch hai đơn vị, cùng hướng.<br>Lỗi biên thì phải test ở biên: dùng đồng hồ điều khiển được, thử <code>expiresAt - 1</code>, <code>expiresAt</code> và <code>expiresAt + 1</code>. Cũng để ý <code>get</code> phải tự kiểm. Nếu chỉ có tiến trình dọn nền xoá mục, client có thể thấy giá trị quá hạn tới vòng dọn kế tiếp."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-2-ctcache-lam-mau",
   "en": "CTCache commands end with a newline. In a test, one <code>read</code> returns <code>PING\\nGET a\\n</code>; in another run the same bytes arrive as <code>PING\\nGE</code> and <code>T a\\n</code>. How should the connection handler find the commands?",
   "vi": "Mỗi lệnh CTCache kết thúc bằng ký tự xuống dòng. Trong một lần test, một lần <code>read</code> trả về <code>PING\\nGET a\\n</code>; lần khác vẫn những byte đó tới thành <code>PING\\nGE</code> và <code>T a\\n</code>. Phần xử lý kết nối nên tách lệnh thế nào?",
   "pa": [
    [
     "Append to a per-connection buffer, take each full line, keep the rest",
     "Nối vào bộ đệm riêng của kết nối, lấy từng dòng đủ, giữ lại phần thừa"
    ],
    [
     "Treat the bytes of each <code>read</code> as one command and trim the newline",
     "Coi số byte của mỗi lần <code>read</code> là một lệnh rồi bỏ ký tự xuống dòng"
    ],
    [
     "Split each <code>read</code> at the newlines and discard an unfinished last part",
     "Cắt mỗi lần <code>read</code> tại chỗ xuống dòng và bỏ phần cuối chưa trọn"
    ],
    [
     "Set <code>TCP_NODELAY</code>, so that every command arrives in a <code>read</code> of its own",
     "Bật <code>TCP_NODELAY</code> để mỗi lệnh tới trong một lần <code>read</code> riêng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "TCP delivers a stream of bytes in order and knows nothing about messages. Where one command ends is a matter for the protocol, here the newline. The unfinished tail <code>GE</code> must wait for <code>T a</code>.<br>• One <code>read</code> per command works on localhost with a slow client, and that is why it survives until two commands arrive together.<br>• Splitting handles the first run and loses <code>GE</code> in the second, so the server later sees a command called <code>T</code>.<br>• <code>TCP_NODELAY</code> turns off one source of merging on the sender's side. Routers and the receiver's own buffer can still join or split the data.<br>Also limit the buffer, or a client that never sends a newline can use up the memory.",
   "gtVi": "TCP giao một dòng byte đúng thứ tự và không biết gì về thông điệp. Một lệnh kết thúc ở đâu là việc của giao thức, ở đây là ký tự xuống dòng. Phần đuôi dở dang <code>GE</code> phải chờ <code>T a</code>.<br>• Mỗi <code>read</code> một lệnh chạy được trên localhost với client chậm, nên lỗi sống sót tới khi hai lệnh tới cùng lúc.<br>• Cắt theo dòng xử lý được lần đầu nhưng làm mất <code>GE</code> ở lần sau, để rồi máy chủ thấy một lệnh tên là <code>T</code>.<br>• <code>TCP_NODELAY</code> tắt một nguyên nhân gộp ở phía gửi. Đường truyền và bộ đệm bên nhận vẫn có thể gộp hoặc cắt dữ liệu.<br>Nhớ đặt giới hạn cho bộ đệm, không thì một client không bao giờ gửi xuống dòng sẽ ngốn hết bộ nhớ."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "In your CTCache defence you claim that acknowledged writes survive a crash. Which demonstration actually tests the claim?",
   "vi": "Khi bảo vệ CTCache, bạn tuyên bố các lần ghi đã được xác nhận sẽ sống sót qua sự cố. Màn trình diễn nào thật sự kiểm được tuyên bố này?",
   "pa": [
    [
     "<code>SET</code>, wait for <code>OK</code>, <code>kill -9</code> the server, start it again, <code>GET</code>",
     "<code>SET</code>, chờ <code>OK</code>, <code>kill -9</code> máy chủ, khởi động lại, rồi <code>GET</code>"
    ],
    [
     "<code>SET</code>, wait for <code>OK</code>, disconnect the client, connect again, <code>GET</code>",
     "<code>SET</code>, chờ <code>OK</code>, ngắt client, kết nối lại, rồi <code>GET</code>"
    ],
    [
     "<code>SET</code>, wait for <code>OK</code>, stop with Ctrl+C, start it again, <code>GET</code>",
     "<code>SET</code>, chờ <code>OK</code>, dừng bằng Ctrl+C, khởi động lại, rồi <code>GET</code>"
    ],
    [
     "<code>SET</code>, wait for <code>OK</code>, show the size of the log file on disk",
     "<code>SET</code>, chờ <code>OK</code>, cho xem kích thước tệp nhật ký trên đĩa"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kill -9</code> ends the process without running any cleanup, which is what a crash looks like. If the value is back after the restart, it came from the disk.<br>• Reconnecting the client leaves the server's memory intact, so even a cache without any persistence passes.<br>• Ctrl+C runs the shutdown hook, which may flush everything on the way out. It proves a clean stop, not a crash. This is the demo that fools the presenter as well.<br>• A file with some bytes in it does not show that recovery can read it.<br>Be ready for the follow-up: <code>kill -9</code> does not test a power cut. Data that is still in the operating system's page cache survives the first and not the second, and only <code>force()</code> covers both.",
   "gtVi": "<code>kill -9</code> kết thúc tiến trình mà không chạy bước dọn dẹp nào, đúng như một lần sập. Khởi động lại mà giá trị còn thì nó phải tới từ đĩa.<br>• Nối lại client thì bộ nhớ máy chủ vẫn nguyên, nên một cache không hề lưu đĩa cũng qua được.<br>• Ctrl+C chạy shutdown hook, thứ có thể ghi hết ra đĩa trước khi thoát. Nó chứng minh việc dừng êm, không phải sự cố. Màn này lừa được cả người trình bày.<br>• Tệp có vài byte bên trong không cho thấy phần khôi phục đọc được nó.<br>Chuẩn bị câu hỏi nối tiếp: <code>kill -9</code> không kiểm được mất điện. Dữ liệu còn trong page cache của hệ điều hành sống qua trường hợp đầu mà không qua trường hợp sau, chỉ <code>force()</code> lo được cả hai."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-1-ctcache-de-bai",
   "en": "The expiry tests of CTCache sleep for real and take 40 seconds, and two of them are flaky. Choose TWO changes that make them fast and repeatable.",
   "vi": "Các test hết hạn của CTCache ngủ thật, mất 40 giây, và có hai test chập chờn. Chọn HAI thay đổi giúp chúng nhanh và lặp lại được.",
   "pa": [
    [
     "Give the cache a clock object that tests can replace",
     "Cho cache nhận một đối tượng đồng hồ mà test thay được"
    ],
    [
     "Move the test clock forward by hand past the expiry time",
     "Tự tay đẩy đồng hồ của test vượt qua thời điểm hết hạn"
    ],
    [
     "Shorten every TTL to 5 ms and sleep for 6 ms instead",
     "Rút mọi TTL còn 5 ms và chỉ ngủ 6 ms"
    ],
    [
     "Rerun a failing test up to three times before reporting it",
     "Chạy lại test đỏ tối đa ba lần rồi mới báo"
    ]
   ],
   "so_dung": 2,
   "gtEn": "The cache needs to know the time, but it does not have to ask the system directly. When the clock is passed in, for example as a <code>LongSupplier</code>, the test sets it to 0, stores a value with a TTL of 60 seconds, sets it to 60,000 and checks. No waiting, and the same result every time.<br>• Millisecond TTLs save time and add flakiness: one pause of the machine and the entry expires before the check that expects it to be there.<br>• Reruns hide the symptom. A real expiry bug that shows up one time in five would also be hidden.<br>In production pass <code>System.nanoTime()</code> converted to milliseconds, or an equivalent that never jumps. The wall clock can move backwards when the machine synchronises its time.",
   "gtVi": "Cache cần biết giờ, nhưng không nhất thiết phải tự hỏi hệ thống. Khi đồng hồ được truyền vào, chẳng hạn dưới dạng <code>LongSupplier</code>, test đặt nó về 0, lưu một giá trị có TTL 60 giây, đặt nó thành 60.000 rồi kiểm. Không phải chờ, lần nào cũng ra như nhau.<br>• TTL tính bằng mili giây tiết kiệm thời gian nhưng thêm chập chờn: máy khựng một nhịp là mục hết hạn trước cả phép kiểm đang mong nó còn.<br>• Chạy lại chỉ giấu triệu chứng. Một lỗi hết hạn thật, năm lần mới lộ một lần, cũng bị giấu theo.<br>Trên production, truyền <code>System.nanoTime()</code> đổi ra mili giây hoặc nguồn tương đương không bao giờ nhảy. Đồng hồ treo tường có thể lùi khi máy đồng bộ giờ."
  },
  {
   "ch": 14,
   "nguon": "jvc-14-3-ctcache-bao-ve",
   "en": "Your slide says: \"CTCache handles 40,000 commands per second with 50 clients and 10% writes.\" Which measurement supports this sentence?",
   "vi": "Slide của bạn ghi: \"CTCache xử lý 40.000 lệnh mỗi giây với 50 client và 10% lệnh ghi.\" Phép đo nào chứng minh được câu này?",
   "pa": [
    [
     "50 clients at once, 9 <code>GET</code> to 1 <code>SET</code>, throughput and p99 reported",
     "50 client cùng lúc, 9 <code>GET</code> với 1 <code>SET</code>, báo cáo thông lượng và p99"
    ],
    [
     "1 client with the same mix, throughput multiplied by 50 at the end",
     "1 client với cùng tỉ lệ, cuối cùng nhân thông lượng với 50"
    ],
    [
     "50 clients at once, all of them sending <code>GET</code> for one popular key",
     "50 client cùng lúc, tất cả gửi <code>GET</code> cho một khoá phổ biến"
    ],
    [
     "50 clients sending <code>GET</code>, then 50 sending <code>SET</code>, results averaged",
     "50 client gửi <code>GET</code>, sau đó 50 client gửi <code>SET</code>, lấy trung bình"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A measurement supports a claim when it was taken under the conditions the claim names: that many clients, that mix, at the same time.<br>• Multiplying assumes that clients never get in each other's way. Locks, CPU and the network are shared, and that is exactly what the test should reveal.<br>• Reads of a single key show the best case. Writes, locks and evictions never appear.<br>• Separate runs never have a reader waiting for a writer. Averaging two rates is also wrong arithmetic for a mix.<br>Add the value size, the number of keys, the machine and whether the load generator ran on the same host. An examiner who asks \"under which conditions?\" should find the answer on the slide.",
   "gtVi": "Phép đo chứng minh được tuyên bố khi nó được làm trong đúng điều kiện mà tuyên bố nêu: từng đó client, tỉ lệ đó, cùng lúc.<br>• Nhân lên là giả định các client không cản nhau. Khoá, CPU và mạng là dùng chung, và đó chính là điều phép đo cần làm lộ ra.<br>• Chỉ đọc một khoá là trường hợp đẹp nhất. Ghi, khoá và loại bỏ không hề xuất hiện.<br>• Chạy riêng từng loại thì không bao giờ có cảnh bên đọc chờ bên ghi. Lấy trung bình hai tốc độ cũng là phép tính sai cho một tỉ lệ trộn.<br>Ghi thêm kích thước giá trị, số khoá, cấu hình máy và việc bộ tạo tải có chạy cùng máy không. Người chấm hỏi \"trong điều kiện nào?\" thì câu trả lời nên có sẵn trên slide."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "ch": 11,
   "nguon": "jvc-11-2-pattern-cau-truc-hanh-vi",
   "points": 4,
   "en": "<p>A search page ranks offers. Write the ordering as one comparator that can be passed to <code>sorted</code> or <code>sort</code>.</p><p>Implement <code>static Comparator&lt;Offer&gt; order()</code>. Apply the rules from top to bottom; a rule only matters when all rules above it are tied:</p><ul><li>Available offers come before sold-out ones.</li><li>The lower price (<code>cents</code>) comes first.</li><li>The higher <code>rating</code> comes first.</li><li>The smaller <code>id</code> in natural <code>String</code> order comes first.</li><li><code>cents</code> and <code>rating</code> can be any <code>int</code>, including <code>Integer.MIN_VALUE</code> and <code>Integer.MAX_VALUE</code>.</li></ul><p><b>Example.</b> <code>x</code> (available, 500, rating 3), <code>y</code> (available, 500, rating 4) and <code>w</code> (sold out, 100, rating 5) come out as <code>y, x, w</code>. <code>w</code> is the cheapest and best rated, but it is sold out. <code>x</code> and <code>y</code> cost the same, so the rating decides.</p><p><b>Grading, one point each:</b> availability; price without overflow; rating descending; ID as the last tie-break. Two traps: subtracting two <code>int</code> values can overflow, and <code>reversed()</code> turns around everything that has been chained <b>before</b> it.</p>",
   "vi": "<p>Trang tìm kiếm xếp hạng các ưu đãi. Hãy viết thứ tự này thành một comparator, dùng được cho <code>sorted</code> hoặc <code>sort</code>.</p><p>Viết <code>static Comparator&lt;Offer&gt; order()</code>. Áp các luật từ trên xuống; luật dưới chỉ xét khi mọi luật trên đều hoà:</p><ul><li>Ưu đãi còn hàng đứng trước ưu đãi hết hàng.</li><li>Giá (<code>cents</code>) thấp hơn đứng trước.</li><li><code>rating</code> cao hơn đứng trước.</li><li><code>id</code> nhỏ hơn theo thứ tự tự nhiên của <code>String</code> đứng trước.</li><li><code>cents</code> và <code>rating</code> có thể là mọi giá trị <code>int</code>, kể cả <code>Integer.MIN_VALUE</code> và <code>Integer.MAX_VALUE</code>.</li></ul><p><b>Ví dụ.</b> <code>x</code> (còn hàng, 500, điểm 3), <code>y</code> (còn hàng, 500, điểm 4) và <code>w</code> (hết hàng, 100, điểm 5) xếp thành <code>y, x, w</code>. <code>w</code> rẻ nhất, điểm cao nhất, nhưng đã hết hàng. <code>x</code> và <code>y</code> cùng giá nên xét tới điểm.</p><p><b>Cách chấm, mỗi ý một điểm:</b> còn hàng; giá không bị tràn số; điểm giảm dần; ID để phân định cuối. Hai cái bẫy: trừ hai số <code>int</code> có thể tràn, và <code>reversed()</code> đảo tất cả những gì đã nối <b>trước</b> nó.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Offer(String id, boolean available, int cents, int rating) {}",
   "viet": "// price",
   "chay": "    public static void main(String[] args) throws Exception {\n        var items = List.of(new Offer(\"z\",false,1,5), new Offer(\"b\",true,9,2),\n            new Offer(\"a\",true,9,2), new Offer(\"c\",true,9,5),\n            new Offer(\"e\",true,Integer.MIN_VALUE,0), new Offer(\"d\",true,Integer.MAX_VALUE,6));\n        System.out.println(items.stream().sorted(order()).map(Offer::id).toList());\n        System.out.println(order().compare(items.getFirst(), items.getFirst()));\n    }\n}",
   "giai": "    static Comparator<Offer> order() {\n        return Comparator.comparing(Offer::available).reversed()\n            .thenComparingInt(Offer::cents)\n            .thenComparing(Comparator.comparingInt(Offer::rating).reversed())\n            .thenComparing(Offer::id);\n    }",
   "ket_qua": "[e, c, a, b, d, z]\n0",
   "rubric": [
    [
     "part1",
     "Prioritize availability",
     "Ưu tiên hàng còn",
     1
    ],
    [
     "part2",
     "Order prices safely",
     "Sắp giá an toàn",
     1
    ],
    [
     "part3",
     "Break ties by rating",
     "Phân hạng theo điểm",
     1
    ],
    [
     "part4",
     "Use ID as final tie-break",
     "Dùng ID khi vẫn hoà",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     ".thenComparing(Offer::id)",
     ".thenComparing(Offer::id, Comparator.reverseOrder())"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Comparator.comparing(Offer::available).reversed()",
     "Comparator.comparing((Offer o) -> !o.available())"
    ]
   ]
  },
  {
   "id": "PT3-B",
   "ch": 12,
   "nguon": "jvc-12-1-do-hieu-nang-dung",
   "points": 4,
   "en": "<p>A team wants the list of endpoints whose slow requests are too slow. They use the 95th percentile, computed by the nearest-rank method.</p><p>Implement <code>static List&lt;String&gt; tail(List&lt;Sample&gt; samples, long threshold)</code>:</p><ul><li>Group the samples by <code>path</code>. Every endpoint is judged on its own samples only.</li><li>Sort the times of one endpoint in ascending order. With <code>n</code> samples, p95 is the value at rank <code>ceil(0.95 × n)</code>, where the <b>first</b> value has rank 1.</li><li>Return the paths whose p95 is <b>strictly greater</b> than <code>threshold</code>, sorted by name.</li><li>Do not change <code>samples</code>. No samples means an empty list.</li></ul><p><b>Example.</b> An endpoint has the 10 times <code>1, 2, 3, 4, 5, 6, 7, 8, 9, 400</code>. The rank is <code>ceil(9.5) = 10</code>, so p95 is 400. With 20 samples the rank is 19, so a single outlier no longer counts. With a threshold of 400, the first endpoint is <b>not</b> listed, because 400 is not greater than 400.</p><p><b>Grading, one point each:</b> grouping; the right rank; the strict comparison; sorted output with the input unchanged. Remember that rank 1 is index 0.</p>",
   "vi": "<p>Nhóm muốn có danh sách endpoint mà các request chậm của nó chậm quá mức. Họ dùng phân vị 95, tính theo cách nearest rank.</p><p>Viết <code>static List&lt;String&gt; tail(List&lt;Sample&gt; samples, long threshold)</code>:</p><ul><li>Gom mẫu theo <code>path</code>. Mỗi endpoint chỉ xét trên các mẫu của chính nó.</li><li>Sắp thời gian của một endpoint tăng dần. Có <code>n</code> mẫu thì p95 là giá trị ở hạng <code>ceil(0.95 × n)</code>, trong đó giá trị <b>đầu tiên</b> có hạng 1.</li><li>Trả các path có p95 <b>lớn hơn hẳn</b> <code>threshold</code>, sắp theo tên.</li><li>Không sửa <code>samples</code>. Không có mẫu nào thì trả danh sách rỗng.</li></ul><p><b>Ví dụ.</b> Một endpoint có 10 thời gian <code>1, 2, 3, 4, 5, 6, 7, 8, 9, 400</code>. Hạng là <code>ceil(9.5) = 10</code> nên p95 là 400. Có 20 mẫu thì hạng là 19, khi đó một giá trị vọt lên không còn tính. Với ngưỡng 400, endpoint đầu tiên <b>không</b> có trong danh sách, vì 400 không lớn hơn 400.</p><p><b>Cách chấm, mỗi ý một điểm:</b> gom nhóm; đúng hạng; so sánh lớn hơn hẳn; đầu ra đã sắp và đầu vào giữ nguyên. Nhớ rằng hạng 1 là chỉ số 0.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Sample(String path, long millis) {}",
   "viet": "// tail",
   "chay": "    public static void main(String[] args) throws Exception {\n        var samples = new ArrayList<Sample>();\n        samples.add(new Sample(\"z\",101));\n        samples.add(new Sample(\"equal\",100));\n        samples.add(new Sample(\"a\",102));\n        samples.add(new Sample(\"b\",180));\n        for (int i = 0; i < 19; i++) {\n            samples.add(new Sample(\"b\",1));\n            if (i < 18) samples.add(new Sample(\"a\",2));\n        }\n        System.out.println(tail(samples,100));\n        System.out.println(tail(samples,0));\n        System.out.println(tail(List.of(),0));\n    }\n}",
   "giai": "    static List<String> tail(List<Sample> samples, long threshold) {\n        var groups = new TreeMap<String,List<Long>>();\n        for (var s : samples) {\n            groups.computeIfAbsent(s.path(), key -> new ArrayList<>()).add(s.millis());\n        }\n        var result = new ArrayList<String>();\n        groups.forEach((path, values) -> {\n            values.sort(null);\n            int rank = values.size() - values.size() / 20;\n            if (values.get(rank - 1) > threshold) result.add(path);\n        });\n        return result;\n    }",
   "ket_qua": "[a, z]\n[a, b, equal, z]\n[]",
   "rubric": [
    [
     "part1",
     "Group per endpoint",
     "Nhóm theo endpoint",
     1
    ],
    [
     "part2",
     "Compute nearest rank",
     "Tính nearest rank",
     1
    ],
    [
     "part3",
     "Apply strict threshold",
     "Áp ngưỡng nghiêm ngặt",
     1
    ],
    [
     "part4",
     "Sort output only",
     "Sắp đầu ra",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "> threshold",
     ">= threshold"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "values.size() - values.size() / 20",
     "(int)((95L * values.size() + 99) / 100)"
    ]
   ]
  }
 ]
});
