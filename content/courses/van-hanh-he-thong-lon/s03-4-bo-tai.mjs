import { bai, code, source } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-3-4-bo-tai',
  title: "3.4 — Load shedding and graceful degradation: fail fast, keep the core alive|||3.4 — Bỏ bớt tải và suy giảm có chủ đích: hỏng nhanh, giữ phần lõi sống",
  description: "Đo số yêu cầu lõi hoàn thành đúng hạn khi bỏ tải sớm, ưu tiên lượt đặt chỗ và tạm ngừng tính năng phụ. Từ số đo, chọn giới hạn đồng thời cho từng máy.",
  output: `
wait 503 0 peak_wait 78 extra_done 70
core_on_time 5 core_late 25 core_503 0
early 503 79 peak_wait 0 extra_done 14
core_on_time 7 core_late 0 core_503 23
priority 503 74 peak_wait 0 extra_done 8
core_on_time 18 core_late 0 core_503 12
lean 503 4 peak_wait 0 extra_done 0
core_on_time 26 core_late 0 core_503 4
`,
  real: { file: 'dong-thoi.mjs', output: `
cap 20 peak 20 503 0 active 0
cap 4 peak 4 503 16 active 0
`,
  },
  en: `
<p class="lead">The booking page shows a spinning circle. A student has been waiting long enough to walk across the hall and ask the technician to put her name down by hand. On the engineer's screen every request is still running. There are no errors yet. When the browser finally gives up, a long list of successful writes appears in the log.</p>
<p>That afternoon the technician has to reconcile the handwritten list with bookings made after people thought they had failed. In this lesson you'll measure how often a service finishes in time to be useful, choose a limit for one machine and decide which work to drop first. You'll also see why answering quickly with an error can be a poor outcome if you refuse the wrong people.</p>

<h3>Who is still waiting for this answer?</h3>
<p>At a busy lunch counter, a customer asks for a dish that takes fifteen minutes. The bus leaves in five. The most helpful thing the cook can do is say how long it will take while the customer still has time to order something else. In a service, that decision is called <strong>load shedding</strong>. You decline some work while you can still give the caller a useful answer.</p>
<p>Imagine the app has 800 milliseconds to return a booking result. The gateway and network use 100, leaving 700 for the booking service. If the database normally needs 300 and the oldest job is already waiting 600, a new job joining that line is unlikely to finish on time. The service can return HTTP 503 before starting the write. A caller then knows the service is temporarily unavailable.</p>
<p>When you have a reasonable estimate, include <code>Retry-After</code> and let the client stagger requests after the indicated delay. A refusal before work starts is easy to explain. Once a transaction has started, preserve a way to check the result. A lost response can leave the caller uncertain about a committed booking. A generic “try again” at that point can create the duplicate from Lesson 3.1.</p>
<p>Measure the result from the user's side. Suppose a machine takes 100 requests and eventually completes all of them, but only fifteen finish within the deadline. Another machine accepts twenty, finishes eighteen on time and refuses eighty immediately. Its useful throughput, or <strong>goodput</strong>, is higher for the same interval. The remaining eighty-two users still need help. Keep the refusals in the denominator when reporting the fraction served on time.</p>

<h3>Ten spaces on one machine</h3>
<p>A <strong>concurrency limit</strong> is a cap on work in progress. A request occupies a slot from admission until it releases the resource that matters. If ten requests each use a database connection for two seconds, the machine can finish about five such requests per second in steady operation. If the same operations take four seconds, the rate falls to about two and a half. A limit expressed only in requests per second can miss that change.</p>
<pre><code class="language-text">New request → check deadline and available slots
                |                        |
          capacity left              slots full
                |                        |
           start work              early refusal
                |
          finish or fail → release slot</code></pre>
<p>Put the check before expensive work. If your application reads a large body, starts a transaction and only then checks the limit, much of the cost has already been paid. Keep a little capacity for the refusal itself. If the process is too busy to answer even a simple request, the gateway needs its own protection.</p>
<p>Release the slot when the work really stops, including on exceptions. A client disconnect can leave a database query running. Returning the slot immediately on disconnect can make the actual concurrency exceed the number on your dashboard. Check cancellation at the dependency and measure the difference between open client connections and active backend work.</p>

<h3>What you can afford to lose</h3>
<p>A booking page can display suggestions for other rooms, a chart of recent attendance and a large photograph. Ask a user who has reached the last step which feature they would miss most. Most of the time the answer is the ability to complete the booking and find out whether it succeeded.</p>
<p>Keeping that part usable while reducing the rest is <strong>graceful degradation</strong>. Replace a large image with a small version that already exists. Leave the chart out and label the missing section. Ask for suggestions only while spare capacity remains. Keep the price, eligibility rules and confirmation checks intact. A blank chart is inconvenient. A missing condition on who may use the room can make the booking invalid.</p>
<p>Make a list of the calls behind each feature. Removing a chart from the screen saves little if the backend still runs the query for every visitor. Check that the query count falls. If the feature was already cheap, your change may save bandwidth while leaving the database as busy as before.</p>
<p>Priority needs a place to take effect. A queue that sorts new arrivals can put a booking ahead of a recommendation that arrived at the same time. It cannot reclaim a slot already held by a long request. For that, set aside slots for essential operations or cap the number of optional jobs that can run together.</p>

<h3>Measure four ways to handle the same burst</h3>
<p>Save the script as <code>bo-tai.py</code> and use Python 3. Each tick is a simulated second. For five ticks, six core requests and fourteen optional ones arrive together in a shuffled batch. The seed is 34. Ten slots are available. Core work takes two ticks and must finish within four ticks of arrival. Optional work takes four ticks. The simulator lets overdue jobs finish so you can count the effort that went into them.</p>
<p>In <code>wait</code> everything enters the line. In <code>early</code> a request gets a simulated 503 if there is no immediate slot. In <code>priority</code> the core jobs go first within each batch. In <code>lean</code> the page skips optional requests altogether. These counts come from three identical runs. The test measures decisions on a clock you control, with no actual HTTP traffic or database calls.</p>
<!-- lab -->
<p>The first result is a good one to show a colleague who looks only at HTTP errors. The machine refuses nobody. Yet only five of thirty core requests finish within four ticks. The rest finish late. At the busiest point, 78 are still waiting after all available slots have been filled.</p>
<p>Early refusal raises the number of useful core responses from five to seven and eliminates the long wait in the service. It also rejects 23 core requests. Within a batch, whichever job happens to be first has the advantage. Giving core work first choice raises the number on time to eighteen. Look at the eight optional jobs that still got through. Some are occupying slots when the next batch arrives.</p>
<p>In the lean run, six core jobs start at tick zero. At tick one all six are still running, leaving four slots. Two new requests get refused. At tick two the first six finish and the pattern starts again. Over five ticks the machine finishes 6 + 4 + 6 + 4 + 6 = 26 core requests in time. The other four get a quick refusal. Seventy optional jobs were never submitted, so they appear in neither the completion count nor the 503 count.</p>
<p>Notice how much the answer depends on the definition of success. If you computed latency only for admitted work, every core response in the last three runs would look good. The five, seven, eighteen and twenty-six successes all need the same denominator of thirty.</p>

<h3>Putting it into a real system</h3>
<p>For this test the work waits behind a barrier until all twenty calls arrive. That gives us a repeatable overlap. In a live handler you would replace the barrier with the actual work and keep the check and the release in place.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>With four slots the peak falls from twenty to four. Sixteen clients get 503 and the final count returns to zero. Try throwing an error inside the work and check that the slot still comes back. In production handle the error before returning from the request handler.</p>
<p>The following Spring Boot configuration for Resilience4j is a reference example and was not run here.</p>
${code('yaml',source('suc-may.yml'))}
<p>Attach the named Bulkhead and RateLimiter to the booking method through the Spring proxy. The first allows four simultaneous calls, the second allows ten starts per second-long refresh period. Zero wait means immediate refusal. Map exhaustion to a response appropriate to the scope. Run a burst against one instance and check both the active count and the rate of starts. These limits are local to the instance.</p>
<p>Envoy also has an experimental adaptive concurrency filter that adjusts the limit using latency measurements. Its overload manager can react to resource pressure. Test the fixed limit first so that you have a baseline for comparison.</p>
<h3>Common mistakes in the first rollout</h3>
<p>Someone sets the limit at the number of database connections, assuming every request needs one. A report may take several connections in parallel. Another route may spend most of its time waiting for an external service. Start with a measured limit per class of work, then watch actual resource use at the busiest stage. Include the connection pool's own waiting time in the trace.</p>
<p>Another team sees a low average response time after enabling early refusal. Fast 503s now dominate the average. Keep separate latency distributions for successful work and refusals, and track the fraction of all attempts that got a useful response before the deadline. The <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability lesson on averages</a> has a worked example of this kind of measurement trap.</p>

<h3>When your fleet grows tenfold</h3>
<p>Ten machines each admit ten jobs, giving a possible hundred active jobs. If the shared database can serve sixty at once and each active job needs one connection, the individual limits allow forty more than the database can handle. A starting allocation of six per machine fits sixty. Leave room for other consumers and test the case where a load balancer sends most of the traffic to a few machines.</p>
<p>At this size I would keep local admission fast and distribute a separate allowance for shared resources. If a machine disappears, reclaim its share only when its outstanding work has finished or its allocation has expired safely. A new machine should start with a small share until it has finished warming up.</p>

<h3>Abuse and defence</h3>
<p>Priority attracts abuse when callers can choose it themselves. Classify a request from its verified identity and the operation the server is about to perform. A client header saying “urgent” is a poor basis for taking a slot away from someone else. Limit expensive requests within each class and test that one account cannot occupy every booking slot.</p>

<h3>Practice with the simulator</h3>
<p><strong>Basic.</strong> Let the machine run twelve jobs at once. How many core requests finish on time when optional work is disabled?</p>
<details><summary>Show the calculation</summary><p>Set <code>SLOTS = 12</code>. Two batches of six fit while the first is still active. From the third tick onward, six slots open each tick. My lean run served all thirty core requests with zero refusals.</p></details>
<p><strong>Advanced.</strong> Keep ten slots and double the deadline. Which policy benefits, and why?</p>
<details><summary>Show one run</summary><p>Set <code>DEADLINE = 8</code>. The wait policy now serves eight core requests in time and 22 late. The other three still serve seven, eighteen and twenty-six. They never queue a core job beyond its two ticks of service, so changing the deadline cannot create room for more work.</p></details>
<p><strong>LabFlow.</strong> Pick a core path and two optional calls. Decide how to measure the cost of each and show a before-and-after table for a burst. Include the number of students who got a timely booking result and what the others saw on screen.</p>

<h3>Check four choices</h3>
<p>1. Ten slots stay busy for two seconds per job. What steady rate fits? A. Twenty per second. B. Five per second. C. Ten per second.</p>
<details><summary>Answer</summary><p>B divides ten slots by two seconds. A multiplies the numbers. C assumes each slot becomes free every second.</p></details>
<p>2. Which request should be cheapest to refuse? A. One still waiting for admission. B. A committed write. C. A payment with an unknown result.</p>
<details><summary>Answer</summary><p>A has used little capacity and has no side effect. B already changed state. C needs reconciliation before another attempt.</p></details>
<p>3. Why does priority leave twelve core requests refused? A. Their deadlines are shorter than service time. B. The queue is unlimited. C. Earlier jobs still occupy slots.</p>
<details><summary>Answer</summary><p>C follows from the two- and four-tick durations. A is false because two ticks fit within four. B describes the wait policy.</p></details>
<p>4. What should stay active in a reduced page? A. The attendance chart. B. Confirmations. C. The large photo.</p>
<details><summary>Answer</summary><p>B protects the promise to the student. A and C are useful extras that can be omitted in this example.</p></details>

<h3>Interview practice</h3>
<p><strong>“Would you ever accept a higher error rate on purpose?”</strong></p>
<p>“Yes, if the alternative was to let people wait past their deadline and still change their bookings. I'd count timely results and early refusals separately, then check whether the change helps the users we're trying to protect.”</p>
<p><strong>“How do you know your degraded mode actually works?”</strong></p>
<p>“I'd compare the expensive query count before and after. If the chart disappeared and the same query kept running, I'd follow the request through the backend. I'd also make a booking and check its final state from a second session.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a> you'll give the engineer on duty a way to change what the page does while the sale is running.</p>
`,
  vi: `
<p class="lead">Trang đặt phòng quay vòng mãi. Một bạn đợi lâu đến mức đi bộ qua hành lang, nhờ anh kỹ thuật viên ghi tên mình vào sổ. Trên màn hình của người trực, mọi yêu cầu vẫn đang chạy, chưa có lỗi nào. Đến khi trình duyệt bỏ cuộc, nhật ký mới hiện ra một loạt lệnh ghi thành công.</p>
<p>Chiều ấy, anh kỹ thuật viên phải đối chiếu sổ tay với những lượt đặt mà sinh viên tưởng đã thất bại. Bài này giúp bạn đo xem máy trả lời kịp bao nhiêu lần, chọn giới hạn cho từng máy và quyết định bỏ việc nào trước. Bạn cũng sẽ thấy trả lỗi nhanh mà từ chối nhầm người thì kết quả vẫn tệ.</p>

<h3>Ai còn đợi câu trả lời này?</h3>
<p>Ở quán cơm đông khách, bạn gọi món mất mười lăm phút để làm. Năm phút nữa xe buýt chạy. Người nấu báo ngay phải đợi bao lâu thì bạn còn kịp gọi món khác. Trong vận hành, cách chủ động từ chối bớt công việc khi còn kịp trả lời gọi là <strong>bỏ tải</strong> (load shedding).</p>
<p>Giả sử ứng dụng có 800 mili giây để trả kết quả đặt phòng. Cổng API và đường truyền dùng hết 100, dịch vụ đặt phòng còn 700. Nếu cơ sở dữ liệu thường cần 300 mà đơn đầu hàng đã đợi 600, một đơn mới xếp cuối hàng khó kịp giờ. Bạn có thể trả HTTP 503 trước khi bắt đầu ghi để báo dịch vụ tạm thời không phục vụ được.</p>
<p>Nếu ước tính được lúc nào nên thử lại, gửi kèm <code>Retry-After</code> và cho ứng dụng rải thời điểm gửi sau khoảng chờ ấy. Từ chối trước khi làm thì dễ giải thích. Một khi đã bắt đầu giao dịch, hãy giữ cách tra kết quả. Phản hồi bị mất có thể khiến người dùng không biết lượt đặt đã ghi thành công. Lúc ấy cứ hiện nút “Thử lại” là dễ gặp tình huống trùng đơn ở Bài 3.1.</p>
<p>Hãy tính từ phía người dùng. Một máy nhận 100 yêu cầu, cuối cùng làm xong cả 100 nhưng chỉ mười lăm lượt kịp hạn. Máy khác nhận hai mươi, hoàn tất mười tám lượt đúng giờ và từ chối ngay tám mươi lượt. Trong cùng khoảng đo, máy thứ hai có thông lượng hữu ích (goodput) cao hơn. Vẫn còn 82 người cần được giúp. Khi báo tỉ lệ hoàn tất đúng hạn, bạn nhớ tính cả lượt từ chối vào mẫu số.</p>

<h3>Mười chỗ làm việc trên một máy</h3>
<p><strong>Giới hạn đồng thời</strong> (concurrency limit) là trần số việc đang làm. Mỗi yêu cầu chiếm một chỗ từ lúc được nhận đến khi trả tài nguyên cần bảo vệ. Nếu mười yêu cầu mỗi lượt dùng một kết nối cơ sở dữ liệu trong hai giây, máy xử lý đều được khoảng năm lượt mỗi giây. Khi mỗi lượt kéo dài bốn giây, tốc độ còn khoảng hai lượt rưỡi. Chỉ giới hạn theo số yêu cầu mỗi giây thì dễ bỏ sót thay đổi ấy.</p>
<pre><code class="language-text">Yêu cầu mới → kiểm tra thời hạn và số chỗ trống
                   |                      |
                còn chỗ                đầy chỗ
                   |                      |
                làm việc              từ chối sớm
                   |
           xong hoặc lỗi → trả chỗ</code></pre>
<p>Hãy kiểm tra trước khi làm việc tốn sức. Nếu ứng dụng đọc cả tệp lớn, mở giao dịch rồi mới xem còn chỗ không thì phần lớn chi phí đã phát sinh. Bạn cũng cần chừa sức để trả lời từ chối. Tiến trình bận tới mức không trả được câu đơn giản thì cổng API phải có cách tự bảo vệ.</p>
<p>Chỉ trả chỗ khi công việc đã dừng hẳn, kể cả lúc gặp lỗi. Người dùng ngắt kết nối mà truy vấn vẫn chạy, bạn trả chỗ ngay thì số việc thực tế có thể vượt con số trên bảng theo dõi. Hãy kiểm tra phía dịch vụ phụ thuộc đã huỷ việc chưa, rồi so số kết nối còn mở với số việc phía sau đang chạy.</p>

<h3>Chấp nhận mất phần nào?</h3>
<p>Trang đặt phòng có thể gợi ý phòng khác, vẽ biểu đồ số người tham dự gần đây và hiện ảnh lớn. Hãy hỏi một bạn đang ở bước cuối xem bạn ấy cần gì nhất. Thường người ta chỉ muốn đặt được và biết chắc mình đã có chỗ hay chưa.</p>
<p>Giữ phần ấy hoạt động trong lúc giảm bớt phần còn lại gọi là <strong>suy giảm có chủ đích</strong> (graceful degradation). Thay ảnh lớn bằng ảnh nhỏ đã có sẵn. Tạm bỏ biểu đồ và báo phần đó đang tạm ngưng. Chỉ tính gợi ý khi còn sức. Giữ nguyên giá, điều kiện sử dụng phòng và bước kiểm tra xác nhận. Thiếu biểu đồ thì hơi bất tiện, thiếu điều kiện sử dụng có thể khiến lượt đặt vô hiệu.</p>
<p>Hãy liệt kê những cuộc gọi phía sau từng tính năng. Giấu biểu đồ trên màn hình mà máy chủ vẫn chạy truy vấn cho từng khách thì chẳng tiết kiệm được bao nhiêu. Kiểm tra xem số lần truy vấn có giảm không. Nếu tính năng vốn đã nhẹ, có khi bạn chỉ tiết kiệm được băng thông còn cơ sở dữ liệu vẫn bận như cũ.</p>
<p>Muốn ưu tiên thì phải biết ưu tiên ở đâu. Sắp thứ tự các lượt mới tới có thể đưa đơn đặt phòng lên trước gợi ý đến cùng lúc. Nhưng chỗ đã bị yêu cầu dài chiếm thì vẫn phải đợi. Bạn có thể dành riêng một số chỗ cho thao tác thiết yếu hoặc đặt trần số việc phụ chạy đồng thời.</p>

<h3>Đo bốn cách xử lý cùng một đợt đông</h3>
<p>Lưu mã thành <code>bo-tai.py</code> và chạy bằng Python 3. Một vòng là một giây mô phỏng. Trong năm vòng, mỗi vòng có sáu yêu cầu lõi và mười bốn yêu cầu phụ tới cùng lúc, xáo thứ tự bằng hạt giống 34. Máy có mười chỗ. Việc lõi mất hai vòng, phải xong trong bốn vòng kể từ khi tới. Việc phụ mất bốn vòng. Việc quá hạn vẫn chạy đến cùng để bạn đếm được công sức đã bỏ ra.</p>
<p>Với <code>wait</code>, mọi yêu cầu đều xếp hàng. Với <code>early</code>, hết chỗ thì trả 503 ngay. Với <code>priority</code>, việc lõi được xếp trước trong từng đợt. Với <code>lean</code>, trang bỏ hẳn các cuộc gọi phụ. Mình chạy ba lần được cùng số đếm. Đây là phép đo trên đồng hồ mô phỏng, không phát lưu lượng HTTP hay gọi cơ sở dữ liệu thật.</p>
<!-- lab -->
<p>Dòng đầu rất đáng đưa cho người chỉ nhìn mã lỗi HTTP. Máy chẳng từ chối ai, vậy mà chỉ năm trong ba mươi yêu cầu lõi hoàn tất trong bốn vòng. Hai mươi lăm lượt còn lại trễ. Lúc bận nhất, sau khi lấp đầy mọi chỗ vẫn còn 78 yêu cầu chờ.</p>
<p>Từ chối sớm giúp số lượt lõi kịp giờ tăng từ năm lên bảy, hàng chờ trong máy biến mất. Nhưng có tới 23 lượt lõi bị từ chối. Trong cùng đợt, việc nào tình cờ tới trước thì có lợi. Đưa việc lõi lên đầu giúp mười tám lượt kịp giờ. Bạn nhìn tám việc phụ vẫn được nhận. Có việc còn chiếm chỗ khi đợt sau tới.</p>
<p>Ở lần bỏ việc phụ, giây 0 có sáu việc lõi bắt đầu. Giây 1 cả sáu vẫn đang chạy, chỉ còn bốn chỗ nên hai lượt mới bị từ chối. Giây 2 sáu việc đầu xong, cứ thế lặp lại. Qua năm vòng, máy hoàn thành kịp 6 + 4 + 6 + 4 + 6 = 26 lượt. Bốn lượt kia được trả lời từ chối ngay. Bảy mươi lượt phụ chưa từng gửi nên không xuất hiện trong số đã làm hay số 503.</p>
<p>Nếu chỉ tính độ trễ của phần được nhận, cả ba cách cuối đều có vẻ phục vụ việc lõi rất tốt. Muốn biết người dùng được lợi bao nhiêu, bạn phải đặt năm, bảy, mười tám và hai mươi sáu lượt thành công trên cùng mẫu số ba mươi.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Trong phép thử, công việc đợi đến khi đủ hai mươi yêu cầu cùng tới. Nhờ vậy ta tái hiện được lúc các lượt chồng nhau. Trong dịch vụ thật, thay phần đợi bằng việc cần làm, giữ bước kiểm tra và trả chỗ.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Với bốn chỗ, đỉnh giảm từ hai mươi xuống bốn. Mười sáu người nhận 503, cuối cùng số việc đang chạy về không. Hãy thử gây lỗi trong phần xử lý và xem chỗ có được trả không. Khi chạy thật, nhớ xử lý lỗi trước khi thoát hàm nhận yêu cầu.</p>
<p>Đoạn Spring Boot dùng Resilience4j dưới đây là cấu hình tham khảo, chưa chạy ở đây.</p>
${code('yaml',source('suc-may.yml'))}
<p>Gắn Bulkhead và RateLimiter cùng tên vào phương thức đặt phòng qua proxy của Spring. Cái đầu cho chạy đồng thời bốn lượt, cái sau cho bắt đầu mười lượt mỗi chu kỳ một giây. Đợi bằng không nghĩa là từ chối ngay. Chọn mã trả về theo phạm vi bị quá tải. Gửi một đợt vào một máy rồi kiểm số đang chạy và nhịp bắt đầu. Giới hạn này tính riêng từng máy.</p>
<p>Envoy còn có bộ lọc tự chỉnh giới hạn đồng thời theo độ trễ (adaptive concurrency filter), tài liệu ghi là thử nghiệm. Bộ quản lý quá tải (overload manager) có thể phản ứng khi tài nguyên căng. Hãy đo với giới hạn cố định trước để có mốc so sánh.</p>
<h3>Lỗi hay gặp khi đưa lên hệ thống thật</h3>
<p>Có người đặt trần bằng số kết nối cơ sở dữ liệu vì nghĩ mỗi yêu cầu dùng một kết nối. Một báo cáo có thể dùng nhiều kết nối cùng lúc. Đường khác lại dành phần lớn thời gian đợi dịch vụ ngoài. Hãy thử giới hạn theo từng loại việc, theo dõi mức dùng tài nguyên ở khâu bận nhất và tính cả thời gian đợi lấy kết nối.</p>
<p>Có đội thấy độ trễ trung bình giảm nên nghĩ hệ thống đã khoẻ. Hoá ra các lượt 503 trả nhanh chiếm phần lớn. Bạn tách phân bố độ trễ của lượt thành công và lượt từ chối, rồi đếm tỉ lệ được trả lời hữu ích đúng hạn trên tổng lượt đến. <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> có phép đo riêng về chuyện số trung bình đánh lừa người xem.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mười máy, mỗi máy nhận mười việc, có thể có một trăm việc chạy cùng lúc. Cơ sở dữ liệu chung chỉ phục vụ được sáu mươi việc, mỗi việc cần một kết nối, vậy có thể dư tới bốn mươi việc so với sức chịu. Tạm chia sáu chỗ cho mỗi máy thì vừa sáu mươi. Bạn còn phải trừ phần dành cho dịch vụ khác và thử lúc bộ cân bằng tải dồn khách vào vài máy.</p>
<p>Ở quy mô ấy, mình sẽ để từng máy quyết định nhanh tại chỗ và chia riêng phần tài nguyên dùng chung. Một máy biến mất thì chỉ thu hồi phần của nó khi việc cũ đã xong hoặc quyền sử dụng đã hết hạn an toàn. Máy mới nên nhận phần nhỏ trong lúc làm nóng.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Ai cũng có thể tự nhận việc của mình khẩn cấp nếu ứng dụng tin lời bên gọi. Bạn phân loại theo danh tính đã xác thực và thao tác thực tế trên máy chủ. Một dòng tiêu đề do khách gửi lên ghi “khẩn” khó đủ căn cứ để lấy chỗ của người khác. Giới hạn việc tốn sức trong từng nhóm, thử xem một tài khoản có chiếm được hết chỗ dành cho đặt phòng không.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Cho máy làm mười hai việc cùng lúc. Khi bỏ việc phụ, có bao nhiêu yêu cầu lõi kịp hạn?</p>
<details><summary>Xem phép tính</summary><p>Đổi <code>SLOTS = 12</code>. Hai đợt sáu việc cùng nằm vừa trong máy. Từ vòng thứ ba, mỗi vòng có sáu chỗ trống ra. Mình chạy thấy cả ba mươi lượt lõi đều kịp, không có lượt bị từ chối ở <code>lean</code>.</p></details>
<p><strong>Nâng cao.</strong> Giữ mười chỗ, tăng gấp đôi thời hạn. Cách nào được lợi và vì sao?</p>
<details><summary>Xem một lần chạy</summary><p>Đặt <code>DEADLINE = 8</code>. Cách xếp hàng có tám lượt lõi kịp và 22 lượt trễ. Ba cách kia vẫn đạt bảy, mười tám và hai mươi sáu. Các lượt lõi được nhận đều làm ngay trong hai vòng, nên kéo dài thời hạn cũng không tạo thêm chỗ.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một đường lõi và hai cuộc gọi phụ. Ghi cách đo chi phí từng cuộc gọi và lập bảng trước, sau một đợt đông. Gợi ý là đếm số sinh viên nhận kết quả đặt phòng đúng giờ và ghi lại những gì các bạn còn lại nhìn thấy.</p>

<h3>Tự kiểm tra</h3>
<p>1. Mười chỗ đều bận hai giây cho mỗi việc. Tốc độ đều đặn là bao nhiêu? A. Hai mươi lượt mỗi giây. B. Năm lượt mỗi giây. C. Mười lượt mỗi giây.</p>
<details><summary>Đáp án</summary><p>B lấy mười chỗ chia cho hai giây. A nhân hai số. C coi mỗi giây chỗ nào cũng trống ra.</p></details>
<p>2. Từ chối lượt nào ít tốn sức nhất? A. Lượt đang xin vào. B. Lệnh ghi đã hoàn tất. C. Khoản thanh toán chưa rõ kết quả.</p>
<details><summary>Đáp án</summary><p>A chưa gây thay đổi và mới dùng ít tài nguyên. B đã đổi trạng thái. C cần đối soát trước khi thử tiếp.</p></details>
<p>3. Vì sao ưu tiên rồi vẫn có mười hai lượt lõi bị từ chối? A. Hạn ngắn hơn thời gian làm. B. Hàng đợi vô hạn. C. Việc trước vẫn chiếm chỗ.</p>
<details><summary>Đáp án</summary><p>C đúng vì việc kéo dài hai hoặc bốn vòng. A sai vì hai vòng vẫn kịp hạn bốn vòng. B mô tả cách xếp hàng ban đầu.</p></details>
<p>4. Trang rút gọn cần giữ phần nào? A. Biểu đồ số người tham dự. B. Xác nhận đặt phòng. C. Ảnh lớn.</p>
<details><summary>Đáp án</summary><p>B giúp bảo đảm lời hứa với sinh viên. A và C là phần phụ có thể bỏ trong ví dụ này.</p></details>

<h3>Trong buổi phỏng vấn</h3>
<p><strong>“Em có bao giờ chủ động chấp nhận tỉ lệ lỗi cao hơn không?”</strong></p>
<p>“Có, nếu cứ nhận thì khách đợi quá giờ mà hệ thống vẫn ghi đơn. Em sẽ đếm riêng số lượt kịp giờ và số lượt từ chối sớm, rồi xem nhóm người mình cần bảo vệ có được lợi thật không.”</p>
<p><strong>“Làm sao biết chế độ rút gọn có tác dụng?”</strong></p>
<p>“Em sẽ so số lần chạy truy vấn tốn sức trước và sau. Biểu đồ biến mất mà truy vấn vẫn chạy thì em lần theo yêu cầu phía máy chủ. Em cũng thử đặt một chỗ rồi dùng phiên khác kiểm tra kết quả cuối.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>, bạn sẽ cho người trực cách đổi hành vi của trang ngay trong giờ mở bán.</p>
`,
});
