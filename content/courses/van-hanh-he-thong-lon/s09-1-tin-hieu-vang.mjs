import { bai, code } from './s03-bai.mjs';

const example = `
histogram_quantile(0.99,
  sum by (le, service, route) (
    rate(http_request_duration_seconds_bucket{route="/book"}[5m])
  )
)

sum by (service, route) (
  rate(http_request_duration_seconds_count{route="/book"}[5m])
)
`;

export default bai({
  title: "9.1 — Golden signals, USE and RED for every layer: one standard dashboard per service|||9.1 — Bốn tín hiệu vàng, USE và RED cho từng tầng: một bảng theo dõi chuẩn cho mỗi dịch vụ",
  slug: 'vhl-9-1-tin-hieu-vang',
  description: "Đo bốn tín hiệu trên cùng cửa sổ, kiểm cách gộp phân vị và dùng RED cùng USE để chọn nơi cần xem trước.",
  file: 'tin-hieu-vang.py',
  output: `
A n 100 rps 10.0 bad 1 error_pct 1.0 mean_ms 17.9 p50 10 p95 10 p99 10
B n 900 rps 90.0 bad 20 error_pct 2.22 mean_ms 27.56 p50 10 p95 10 p99 800
mean_of_p99 405
all n 1000 rps 100.0 bad 21 error_pct 2.1 mean_ms 26.59 p50 10 p95 10 p99 800
A busy_pct 30.0 waiting 0
B busy_pct 100.0 waiting 7
`,
  real: { en: code('promql', example), vi: code('promql', example) },
  en: `
<p class="lead">At 08:05 the booking desk calls. Students say the last step keeps timing out. A colleague points to the average response time of 27 milliseconds and asks whether the problem might be on campus Wi-Fi. Then someone opens the graph for one application instance. Its slowest requests take nearly a second.</p>
<p>By the end of this lesson you can build a small dashboard that makes this disagreement visible. You will decide what to measure at the edge, what to compare across instances and when to follow the request into a shared resource.</p>
<h3>Start with the journey</h3>
<p>A student clicks Book. The browser waits for a gateway, the gateway calls the booking service and the service borrows a database connection. Each team can report a different time for that same click. Before comparing two figures, ask where each timer starts and ends.</p>
<pre><code class="language-text">student → edge → booking API → connection pool → database
           ↓         ↓               ↓
        outcome   route time    busy slots and waiters</code></pre>
<p>The four golden signals give the on-call engineer a common starting point. Latency is how long the work takes. Traffic is the amount of work arriving. Errors describe failed outcomes. Saturation tells you how close a resource is to its working limit and whether work is piling up.</p>
<p>An API can return a fast error. If you combine fast failures with slow successes, the average may improve while the service gets worse. Keep a separate view for successful requests and show the failed count beside it. At the edge, include requests that never reached the API.</p>
<h3>A dashboard with the same shape for every service</h3>
<p>Put the service, region, version and observation window at the top. Add the count of requests behind every rate. A rate without its denominator makes a single failed request in a quiet region look as alarming as a thousand failed bookings.</p>
<p>For the service itself, use RED. Rate tells you how many calls arrive per second, errors tell you how many fail and duration describes the distribution of times. For the connection pool, use USE. Utilisation tells you how many slots are busy, saturation tells you whether borrowers are waiting and errors include failures to obtain a connection.</p>
<p>A pool with ten busy slots out of ten may be operating normally if each borrower returns a slot quickly. Seven people waiting behind those slots changes the decision. The queue can keep growing even when the CPU graph looks comfortable.</p>
<p>The mechanics of collecting a distribution are in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>. The point here is to give the person on duty the same questions to ask of a search service, a booking service and the database they share.</p>
<h3>Which number represents the slowest students?</h3>
<p>A percentile is a position in an ordered set. In this exercise the p99 is the value at rank rounded up from 0.99 times the number of observations. With 100 observations the rank is 99. With 900 it is 891. A single slow request in the first group can sit beyond its p99.</p>
<p>Now suppose the second group has twenty slow requests. Its p99 is already in the slow part. An average of the two p99 values would treat the groups as equally important. Even weighting the two percentiles by their counts cannot reconstruct the distribution that produced them.</p>
<h3>Read a synthetic access log</h3>
<p>The script generates a thousand JSON lines for one ten-second interval. Each line has a route, an instance, an elapsed time and an HTTP status. The separate pool counters are a snapshot taken at the same instant for both machines. They are not inferred from the access log.</p>
<p>Save the code as <code>tin-hieu-vang.py</code> and run the command below.</p>
<!-- lab -->
<p>Instance A served 100 requests and one was slow. Its p99 is 10 ms. B served 900 and twenty were slow. Its p99 is 800 ms. The arithmetic mean of those two numbers is 405 ms, a duration that nobody in the sample experienced.</p>
<p>In the combined log, 979 requests took ten milliseconds and 21 took eight hundred. Rank 990 is therefore in the slow group. The mean is (979 × 10 + 21 × 800) ÷ 1,000 = 26.59 ms. The p50 and p95 are both ten milliseconds, while the p99 is 800.</p>
<p>The combined error fraction is 21 ÷ 1,000 = 2.1%. The two instances handled ten and ninety requests per second. B has all ten slots busy and seven borrowers waiting. I would inspect B's connection wait and routing first. The snapshot suggests a direction for investigation. It cannot establish that the pool caused each error.</p>
<h3>Putting it into a real system</h3>
<p>Here is a PromQL example for a classic histogram. It assumes that all instances use the same bucket boundaries and that the duration is in seconds. Adapt the metric and label names to the service. The first expression combines bucket rates before estimating the percentile. The second gives the count rate for the same window.</p>
<!-- real -->
<p>Compare the total with the gateway count and run a short test with a known distribution. Histogram estimates can differ from exact ranks because they interpolate within buckets. A boundary close to the service objective helps you count how many requests met it.</p>
<p>Put a link from the service view to the pool and database view. If the change appeared only on one version, compare the same route and period on the previous version. A dashboard should let the next person reproduce the comparison without asking you which filters you used.</p>
<p>Before changing the routing, check how many requests each machine was meant to receive. A and B might have different capacities. An uneven split alone is not enough to diagnose a fault. If they are identical and the split changed with a release, look at the routing history and compare the next ten-second window after a small correction. Verify that the pressure on B fell without making A the next bottleneck.</p>
<p>For a quiet route, show the actual number of slow requests beside the percentile. With fewer than one hundred observations the nearest-rank p99 can simply be the maximum.</p>
<h3>Common mistakes</h3>
<p>A team adds the p99 of the gateway to the p99 of the database. The slowest requests at each layer may belong to different users. Use end-to-end timings for the journey and individual traces when you need to explain a particular delay.</p>
<p>Another team reports an empty graph as zero errors. Check the last sample time and whether the expected instances are still reporting. A missing series is a reason to check the measurement path.</p>
<h3>When volume grows tenfold</h3>
<p>With a hundred services, a separate layout for each one slows the first decision. Keep the same first screen and let teams add their own details below it. Compare regions separately before combining them. A small region can be completely unavailable while the global rate barely moves.</p>
<h3>Abuse and defence</h3>
<p>Requests can carry arbitrary identifiers. Avoid using them as metric labels or copying personal details into a shared dashboard. Use a restricted trace lookup for a specific booking and review who can open the underlying records.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What is the combined traffic rate and error fraction?</p>
<details><summary>Show the calculation</summary><p>The log contains 1,000 requests over ten seconds, giving 100 per second. Twenty-one failed, so the error fraction is 2.1%.</p></details>
<p><strong>Advanced.</strong> Change the slow count on B to eight. Predict the combined p99.</p>
<details><summary>One solution</summary><p>Change the B tuple to 900 total and eight slow requests. Nine slow requests remain across both machines. Rank 990 falls among the 991 fast requests, so the combined p99 is ten milliseconds.</p></details>
<p><strong>LabFlow.</strong> Prepare the first screen for booking and search. Use the same layout and name the resource you would inspect if one service slowed down while the other remained healthy.</p>
<h3>Check your understanding</h3>
<p>1. Which calculation gives the combined p99? A. Average the instance values. B. Rank the combined observations. C. Take the fastest instance.</p>
<details><summary>Answer</summary><p>B preserves the distribution. A loses it and C ignores other users.</p></details>
<p>2. Which observation shows demand waiting for a pool? A. Seven borrowers in line. B. A green health check. C. A large host.</p>
<details><summary>Answer</summary><p>A measures waiting work. B and C cannot establish saturation.</p></details>
<p>3. What does an empty graph prove? A. Zero errors. B. A healthy service. C. Check for missing data.</p>
<details><summary>Answer</summary><p>C is the appropriate next step. A and B assume the measurements arrived.</p></details>
<p>4. Which view best describes a student's completion time? A. A database average. B. An end-to-end timer. C. A host CPU graph.</p>
<details><summary>Answer</summary><p>B follows the journey. A and C measure only part of the work.</p></details>
<h3>At an interview</h3>
<p><strong>“Why is the average fine while customers complain?”</strong></p>
<p>“I'd compare the distribution and the number of failed requests by route. In our example the average was under thirty milliseconds, but 21 students hit an eight-hundred-millisecond failure.”</p>
<p><strong>“Which graph would you open next?”</strong></p>
<p>“I'd check the pool on B because it has waiters and carries most of the traffic. I'd compare the time spent borrowing a connection with the time spent executing the query.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">Lesson 9.2</a>, a single failure sets off alarms across the fleet.</p>
`,
  vi: `
<p class="lead">Tám giờ năm phút, quầy đăng ký gọi lên. Sinh viên nói cứ tới bước cuối là hết giờ chờ. Đồng nghiệp chỉ vào độ trễ trung bình 27 mili giây rồi hỏi có khi nào mạng ở cơ sở gặp vấn đề không. Có người mở đồ thị riêng của một máy ứng dụng. Những lượt chậm nhất trên máy ấy mất gần một giây.</p>
<p>Bạn sẽ dựng bảng nhỏ để nhìn ra chỗ hai người đang nói khác nhau. Bạn sẽ chọn số đo ở biên, biết cách so các máy và quyết định lúc nào cần lần xuống tài nguyên dùng chung.</p>
<h3>Bắt đầu từ hành trình</h3>
<p>Sinh viên bấm Đặt phòng. Trình duyệt đợi cổng API, cổng gọi dịch vụ đặt phòng, dịch vụ mượn kết nối cơ sở dữ liệu. Mỗi đội có thể báo một thời gian khác nhau cho cùng lượt bấm. Trước khi so hai số, hỏi đồng hồ bắt đầu và kết thúc ở đâu.</p>
<pre><code class="language-text">sinh viên → biên → API đặt phòng → nhóm kết nối → cơ sở dữ liệu
             ↓          ↓                ↓
          kết quả   thời gian xử lý    chỗ bận và lượt đợi</code></pre>
<p>Bốn tín hiệu vàng (golden signals) cho người trực điểm bắt đầu chung. Độ trễ là thời gian hoàn tất việc. Lưu lượng cho biết có bao nhiêu việc tới. Lỗi mô tả kết quả thất bại. Độ bão hoà cho biết tài nguyên đã gần giới hạn hoạt động tới đâu và việc có đang dồn lại không.</p>
<p>API có thể trả lỗi rất nhanh. Gộp lỗi nhanh với lượt thành công chậm, trung bình có thể đẹp lên trong lúc dịch vụ xấu đi. Giữ phần xem riêng cho lượt thành công, đặt số lượt lỗi bên cạnh. Ở biên, tính cả lượt chưa bao giờ tới API.</p>
<h3>Mỗi dịch vụ có cùng bố cục</h3>
<p>Đặt tên dịch vụ, vùng, phiên bản và khoảng đo lên đầu. Thêm số yêu cầu làm mẫu số cho từng tỉ lệ. Thiếu mẫu số, một lượt lỗi lúc vắng có thể trông đáng báo động như một nghìn lượt đặt thất bại.</p>
<p>Với dịch vụ, dùng RED. Rate là số lượt mỗi giây, errors là số lượt lỗi và duration mô tả phân bố thời gian. Với nhóm kết nối, dùng USE. Utilisation là số chỗ đang bận, saturation cho biết có người đợi không, errors gồm cả lần mượn kết nối thất bại.</p>
<p>Mười trên mười chỗ bận có khi vẫn bình thường nếu ai cũng trả nhanh. Có bảy người đang đợi phía sau thì quyết định đã khác. Hàng có thể dài thêm dù đồ thị CPU còn rất thoải mái.</p>
<p>Cách thu phân bố đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Observability 4.3</a>. Ở đây người trực cần hỏi được cùng những câu ấy với tìm kiếm, đặt phòng và cơ sở dữ liệu dùng chung.</p>
<h3>Số nào đại diện cho nhóm đợi lâu?</h3>
<p>Phân vị (percentile) là vị trí trong tập đã sắp thứ tự. Bài này lấy p99 ở hạng bằng 0,99 nhân số quan sát rồi làm tròn lên. Với 100 lượt, hạng là 99. Với 900 lượt, hạng là 891. Một lượt chậm duy nhất ở nhóm đầu có thể nằm sau p99.</p>
<p>Giả sử nhóm sau có hai mươi lượt chậm. P99 của nhóm ấy đã nằm trong phần chậm. Lấy trung bình hai số p99 coi hai nhóm quan trọng ngang nhau. Ngay cả khi tính trọng số theo số lượt, bạn vẫn không dựng lại được phân bố từ hai giá trị ấy.</p>
<h3>Đọc nhật ký truy cập giả</h3>
<p>Mã tạo một nghìn dòng JSON trong khoảng mười giây. Mỗi dòng có đường API, máy phục vụ, thời gian và mã HTTP. Bộ đếm nhóm kết nối là ảnh chụp riêng cùng thời điểm cho hai máy. Bạn không suy ra chúng từ nhật ký truy cập được.</p>
<p>Lưu mã thành <code>tin-hieu-vang.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Máy A phục vụ 100 lượt, một lượt chậm. P99 là 10 ms. B phục vụ 900 lượt, hai mươi lượt chậm. P99 là 800 ms. Trung bình cộng của hai số là 405 ms, thời gian mà chẳng người nào trong mẫu gặp.</p>
<p>Gộp nhật ký thì 979 lượt mất mười mili giây và 21 lượt mất tám trăm. Hạng 990 nằm trong nhóm chậm. Trung bình là (979 × 10 + 21 × 800) ÷ 1.000 = 26,59 ms. P50 và p95 đều là mười mili giây, còn p99 là 800.</p>
<p>Tỉ lệ lỗi chung bằng 21 ÷ 1.000 = 2,1%. Hai máy nhận mười và chín mươi lượt mỗi giây. B có đủ mười chỗ bận và bảy người đợi. Mình sẽ xem thời gian mượn kết nối ở B và cách chia tải trước. Ảnh chụp cho hướng điều tra, chưa chứng minh nhóm kết nối gây ra từng lỗi.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đây là ví dụ PromQL cho histogram cổ điển. Giả sử mọi máy dùng cùng ranh giới nhóm và thời gian tính bằng giây. Đổi tên chỉ số và nhãn cho đúng dịch vụ. Biểu thức đầu gộp tốc độ của từng nhóm trước khi ước lượng phân vị. Biểu thức sau cho tốc độ lượt gọi cùng khoảng đo.</p>
<!-- real -->
<p>So tổng lượt với số đếm ở cổng rồi chạy thử với phân bố đã biết. Histogram có thể cho kết quả khác hạng chính xác vì nội suy trong nhóm. Có ranh giới gần mục tiêu dịch vụ sẽ giúp đếm bao nhiêu lượt đạt hạn.</p>
<p>Đặt đường dẫn từ bảng dịch vụ tới bảng nhóm kết nối và cơ sở dữ liệu. Nếu chỉ một bản mới gặp lỗi, so cùng đường và khoảng giờ với bản trước. Người trực tiếp theo cần tự lặp lại được phép so mà không phải hỏi bạn đã chọn bộ lọc nào.</p>
<p>Trước khi đổi đường đi, xem mỗi máy dự kiến nhận bao nhiêu lượt. A và B có thể khác sức. Nếu chúng giống nhau mà tỉ lệ chia đổi sau phát hành, xem lịch sử định tuyến rồi so mười giây tiếp theo sau một điều chỉnh nhỏ. Kiểm B đã nhẹ đi mà A chưa thành chỗ nghẽn mới.</p>
<p>Với đường ít khách, ghi số lượt chậm cạnh phân vị. Nếu có dưới một trăm lượt, p99 theo cách tính này có thể chính là giá trị lớn nhất.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội cộng p99 của cổng với p99 cơ sở dữ liệu. Hai lượt chậm nhất có thể thuộc về hai người khác nhau. Đo từ đầu tới cuối hành trình, rồi dùng dấu vết từng lượt khi cần giải thích độ trễ cụ thể.</p>
<p>Đội khác coi đồ thị trống là không có lỗi. Kiểm giờ mẫu cuối và xem các máy dự kiến còn gửi số đo không. Thiếu chuỗi là lý do kiểm đường đo.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một trăm dịch vụ mà mỗi bảng một kiểu sẽ làm chậm quyết định đầu tiên. Giữ cùng màn hình đầu, cho từng đội thêm chi tiết bên dưới. So từng vùng trước khi gộp. Một vùng nhỏ có thể ngừng hẳn mà tỉ lệ chung hầu như không đổi.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Yêu cầu có thể mang mã tuỳ ý. Tránh dùng chúng làm nhãn hoặc chép thông tin cá nhân vào bảng chung. Với một lượt đặt cụ thể, dùng đường tra dấu vết có hạn chế quyền và rà ai mở được bản ghi gốc.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Lưu lượng và tỉ lệ lỗi chung là bao nhiêu?</p>
<details><summary>Xem cách tính</summary><p>Một nghìn yêu cầu trong mười giây là 100 lượt mỗi giây. Có 21 lượt lỗi nên tỉ lệ là 2,1%.</p></details>
<p><strong>Nâng cao.</strong> Đổi số lượt chậm ở B thành tám. Dự đoán p99 chung.</p>
<details><summary>Xem cách làm</summary><p>Đổi bộ số của B thành 900 lượt, tám lượt chậm. Hai máy còn chín lượt chậm. Hạng 990 nằm trong 991 lượt nhanh, nên p99 chung là mười mili giây.</p></details>
<p><strong>Áp vào LabFlow.</strong> Dựng màn hình đầu cho đặt phòng và tìm kiếm. Giữ cùng bố cục và ghi tài nguyên sẽ xem nếu một dịch vụ chậm còn dịch vụ kia vẫn khoẻ.</p>
<h3>Tự kiểm tra</h3>
<p>1. Tính p99 chung bằng cách nào? A. Trung bình từng máy. B. Xếp hạng tập gộp. C. Lấy máy nhanh nhất.</p>
<details><summary>Đáp án</summary><p>B giữ phân bố. A làm mất thông tin ấy, C bỏ qua người dùng khác.</p></details>
<p>2. Dấu hiệu nào cho biết có người đợi nhóm kết nối? A. Bảy người trong hàng. B. Kiểm sức khoẻ xanh. C. Máy lớn.</p>
<details><summary>Đáp án</summary><p>A đo việc đang đợi. B và C chưa cho biết độ bão hoà.</p></details>
<p>3. Đồ thị trống thì sao? A. Không lỗi. B. Dịch vụ khoẻ. C. Kiểm dữ liệu thiếu.</p>
<details><summary>Đáp án</summary><p>C là bước cần làm. A và B giả định số đo đã tới.</p></details>
<p>4. Xem gì để biết sinh viên đợi bao lâu? A. Trung bình cơ sở dữ liệu. B. Đồng hồ đầu tới cuối. C. CPU máy chủ.</p>
<details><summary>Đáp án</summary><p>B theo cả hành trình. A và C chỉ đo một phần.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Vì sao trung bình đẹp mà khách vẫn phàn nàn?”</strong></p>
<p>“Em sẽ xem phân bố và số lượt lỗi từng đường. Trong ví dụ, trung bình dưới ba mươi mili giây nhưng 21 sinh viên gặp lỗi sau tám trăm mili giây.”</p>
<p><strong>“Em mở đồ thị gì tiếp?”</strong></p>
<p>“Em xem nhóm kết nối ở B vì đang có người chờ và máy ấy nhận phần lớn tải. Em so thời gian đợi mượn với thời gian thực thi truy vấn.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">Bài 9.2</a>, một lỗi khiến cả đội máy cùng phát cảnh báo.</p>
`,
});
