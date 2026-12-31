import { bai, code } from './s03-bai.mjs';

const example = `
ingest     1500 GB × 0.15  = 225
hot          80 GB × 0.20  =  16
warm        300 GB × 0.05  =  15
cold       1000 GB × 0.01  =  10
total before retrieval     = 266
`;

export default bai({
  title: "9.3 — The cost of observability: cardinality, sampling and tiered retention|||9.3 — Chi phí của việc quan sát: số chuỗi chỉ số, lấy mẫu và lưu trữ theo tầng",
  slug: 'vhl-9-3-chi-phi-quan-sat',
  description: "Đếm chuỗi chỉ số theo tổ hợp nhãn, so hai cách lấy mẫu vết lỗi và tính chi phí lưu trữ theo đơn giá giả định.",
  file: 'chi-phi-quan-sat.py',
  output: `
base series 60 daily_samples 345600 daily_bytes 691200
user series 120000 daily_samples 691200000 daily_bytes 1382400000
head kept 100 errors 0
tail kept 100 errors 2
ingest_30d 225.0
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">The search team adds a user ID to a latency metric so support can find one slow request. The next morning the metrics service is short of memory and several dashboards have stopped updating. The team has gained a way to look up one person and lost the view of the service.</p>
<p>You will estimate the number of time series before adding a label, compare two sampling policies against the same rare failures and build a cost estimate that the team can check against actual usage.</p>
<h3>Count combinations before counting bytes</h3>
<p>A time series is a sequence of measurements with the same metric name and label values. Cardinality is the number of distinct values or combinations you need to track. Five routes, four regions and three outcome classes can create up to 5 × 4 × 3 = 60 combinations for one metric.</p>
<p>Add two thousand users who each exercise every combination and the count becomes 120,000. That is an upper bound for these inputs. Real users may visit only a few routes. Count observed combinations in a representative period rather than assuming the maximum is the usual case.</p>
<pre><code class="language-text">request → bounded labels → aggregate metric
        ↘ request reference → restricted log or trace
                                  ↓
                            individual investigation</code></pre>
<p>A histogram can add a series for each bucket and separate series for the count and sum. A label that looks harmless on one counter may therefore cost much more on a distribution. Check the actual exported series before deciding what to keep. The <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability lesson on label cardinality</a> covers the collection mechanics.</p>
<h3>How much does one more label cost?</h3>
<p>Suppose each series is sampled every fifteen seconds. A day has 86,400 seconds, so a continuously active series produces 5,760 samples. With sixty series that gives 345,600 samples. With 120,000 it gives 691,200,000 samples.</p>
<p>For the exercise, assume two bytes per stored sample. This is a placeholder for an estimate, not a storage guarantee. Indexes, labels, replication, compaction and the cost of keeping current series in memory may dominate the bill. A new user identifier every day can also leave old series in the index after the traffic stops.</p>
<p>Ask the monitoring team for the measured bytes per day and the peak number of active series. If the figure jumps after a release, compare label sets before and after the change. A graph of total traffic alone will miss a large change in the number of distinct series.</p>
<h3>Choose what you need to see</h3>
<p>Head sampling decides whether to keep a trace near the start of the request. At that point the final result is usually unknown. Tail sampling waits for more of the trace and can favour errors or slow journeys. Waiting means holding data somewhere until the decision can be made.</p>
<p>For logs, a similar decision arises when a service emits a line for every successful request. A team might retain aggregate counts for all requests and a sample of detailed records for investigation. Keep security and audit records under their own policy. A diagnostic sampling rule should not quietly remove evidence needed for accountability.</p>
<p>The <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Observability lesson on sampling</a> covers the basic probability calculation. Here you will compare the effect on one particular investigation.</p>
<h3>Run the comparison</h3>
<p>The script builds the actual sets of label combinations and counts them. It then creates a fixed sequence of a thousand traces. Two traces end in error. The head policy starts at index 0 and keeps every tenth trace from there, at indices 0, 10, 20 and so on. The tail policy keeps both errors and fills the remaining allowance with ordinary traces.</p>
<p>Save the code as <code>chi-phi-quan-sat.py</code> and run the command below.</p>
<!-- lab -->
<p>Both policies save a hundred traces. The head sample contains no errors, while the tail sample contains both. The fixture deliberately places errors outside the head sample. It demonstrates a possible loss. It does not establish that one in ten sampling always loses every rare error.</p>
<p>The tail sample contains two errors among a hundred records. The original set has two among a thousand. Estimating the service error rate from the selected traces gives two percent instead of 0.2%. Keep the original counters for that decision.</p>
<p>The estimate for the larger set is 1,382,400,000 bytes per day under the two-byte assumption. The actual cost of retaining those series must come from your storage system. The last line uses a fictional ingestion price of 0.15 units per GB and fifty GB per day. Over thirty days the estimate is 225 units.</p>
<h3>Putting it into a real system</h3>
<p>This worksheet separates ingestion from retained storage. The figures are illustrative monthly units. Replace each price with the rate in your own agreement and each volume with an observed value. The storage quantities below are average occupied GB during the month.</p>
<!-- real -->
<p>A hot tier holds recent data for fast searches. Warm storage can be slower and cheaper for weekly reviews. Cold storage may require a retrieval step before a search. Include the time and cost of retrieval in a rehearsal. If the on-call team needs yesterday's trace immediately, a cheap archive that takes hours to open is a poor substitute.</p>
<p>Before enabling a new log stream, measure a short representative interval. If it produces 500 MB in ten minutes and the rate stays constant, that is 72 GB per day in decimal units. Check the busy and quiet hours separately. Confirm whether the bill uses compressed bytes, uncompressed bytes or a different unit.</p>
<p>Ask the team to describe one decision that would change if the data were available. If the only use is to diagnose a specific request, a short-lived trace may be enough. If the question is whether an upgrade improved the service over a month, retain a stable aggregate across the whole interval. Comparing two releases becomes difficult when the labels or sampling rule change halfway through the month.</p>
<p>Before committing to a retention period, ask a colleague to retrieve a record from each tier. Measure the elapsed time and check the permissions used.</p>
<h3>Common mistakes</h3>
<p>A developer puts a booking reference in every metric because it makes debugging easy. The number of series can grow with each booking. Keep a limited set of labels for aggregate decisions and use a controlled lookup for the individual case.</p>
<p>Another team chooses tail sampling without a limit on waiting traces. If the collector receives 2,000 traces per second and waits ten seconds, it may hold around 20,000 traces at once. Set a memory budget, monitor incomplete traces and decide what happens when the buffer fills.</p>
<h3>When volume grows tenfold</h3>
<p>At larger scale, separate budgets by service and give each team a view of its highest-volume sources. Test a short outage of the collection path. A backlog of detailed logs can compete with the service for disk and network capacity when transmission resumes.</p>
<h3>Abuse and defence</h3>
<p>An incoming value controlled by a caller can create many distinct labels. Use a bounded vocabulary and reject unexpected dimensions at collection. Remove sensitive fields before export and limit access to the detailed records that remain.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many samples does one continuously active series produce per day at a thirty-second interval?</p>
<details><summary>Show the calculation</summary><p>Divide 86,400 by thirty. The result is 2,880 samples. Sixty series produce 172,800 samples per day.</p></details>
<p><strong>Advanced.</strong> Number the traces from 0. Move the two errors to indices 310 and 740. What changes?</p>
<details><summary>One solution</summary><p>Replace 317 and 742 in the fixture. Both numbers are divisible by ten. The head sample now keeps both errors, as does the tail sample. The result depends on which traces were selected.</p></details>
<p><strong>LabFlow.</strong> Estimate the volume of booking logs for a busy day. Choose a retention tier for diagnostics and a separate policy for audit evidence. Show which fields you would remove before exporting them.</p>
<h3>Check your understanding</h3>
<p>1. Which change can multiply the series count by two thousand? A. Add a user label. B. Change the graph colour. C. Rename a dashboard.</p>
<details><summary>Answer</summary><p>A creates new combinations. B and C affect presentation only.</p></details>
<p>2. Which sampling decision can use the final outcome? A. Head sampling at entry. B. Tail sampling. C. A fixed interval for metrics.</p>
<details><summary>Answer</summary><p>B can wait for the result. A occurs before it is known. C concerns metric collection.</p></details>
<p>3. Which sample should determine the failure rate? A. Only retained errors. B. Only slow traces. C. Counters covering all eligible calls.</p>
<details><summary>Answer</summary><p>C preserves the denominator. A and B select unusual outcomes.</p></details>
<p>4. What cost belongs in a cold archive estimate? A. Retrieval. B. Only the label name. C. The colour of the graph.</p>
<details><summary>Answer</summary><p>A affects the actual cost of investigation. B and C ignore the work of retrieving records.</p></details>
<h3>At an interview</h3>
<p><strong>“Why not put the user ID on every metric?”</strong></p>
<p>“I'd first count how many new series it creates. For individual support cases I'd use a protected lookup with a request reference. The dashboard needs aggregate behaviour.”</p>
<p><strong>“Would you retain all failed traces?”</strong></p>
<p>“I'd check the budget and the burst size. If failures exceed the allowance I'd preserve representative evidence and keep accurate aggregate counters. I'd also check that the sampling system itself is healthy.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-4-runbook-truc">Lesson 9.4</a>, the person receiving a page needs a reliable first step.</p>
`,
  vi: `
<p class="lead">Đội tìm kiếm thêm mã người dùng vào chỉ số độ trễ để bên hỗ trợ tìm một lượt chậm. Sáng hôm sau, dịch vụ chỉ số thiếu bộ nhớ, vài bảng ngừng cập nhật. Đội vừa có cách tra một người thì lại mất tầm nhìn cả dịch vụ.</p>
<p>Bạn sẽ ước tính số chuỗi trước khi thêm nhãn, so hai cách lấy mẫu trên cùng lỗi hiếm và tính chi phí để đối chiếu với mức dùng thật.</p>
<h3>Đếm tổ hợp trước khi đếm byte</h3>
<p>Một chuỗi thời gian (time series) là dãy số đo cùng tên chỉ số và cùng giá trị nhãn. Lực lượng nhãn (cardinality) cho biết có bao nhiêu giá trị hay tổ hợp riêng biệt cần theo dõi. Năm đường API, bốn vùng và ba nhóm kết quả có thể tạo tối đa 5 × 4 × 3 = 60 tổ hợp cho một chỉ số.</p>
<p>Thêm hai nghìn người, mỗi người dùng mọi tổ hợp, số chuỗi thành 120.000. Đây là trần với bộ đầu vào ấy. Ngoài đời mỗi người có thể chỉ dùng vài đường. Đếm tổ hợp thực sự xuất hiện trong khoảng đại diện trước khi coi mức tối đa là thường ngày.</p>
<pre><code class="language-text">yêu cầu → nhãn hữu hạn → chỉ số tổng hợp
        ↘ mã yêu cầu → nhật ký hoặc trace giới hạn quyền
                                  ↓
                           điều tra từng lượt</code></pre>
<p>Histogram có thể thêm một chuỗi mỗi nhóm giá trị cùng chuỗi riêng cho số đếm và tổng. Nhãn tưởng nhẹ trên bộ đếm có thể tốn hơn nhiều khi dùng cho phân bố. Xem số chuỗi thực sự xuất ra trước khi chọn giữ gì. Phần thu thập đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>.</p>
<h3>Thêm một nhãn tốn bao nhiêu?</h3>
<p>Giả sử mỗi chuỗi lấy mẫu mười lăm giây một lần. Một ngày có 86.400 giây nên chuỗi chạy liên tục sinh 5.760 mẫu. Sáu mươi chuỗi cho 345.600 mẫu. Với 120.000 chuỗi thì có 691.200.000 mẫu.</p>
<p>Bài thử giả định hai byte mỗi mẫu lưu. Đây là số để ước tính. Chỉ mục, nhãn, bản sao, việc nén gộp và bộ nhớ giữ chuỗi đang hoạt động có thể chiếm phần lớn chi phí. Mỗi ngày thêm mã người dùng mới thì chuỗi cũ còn có thể nằm trong chỉ mục sau khi hết lưu lượng.</p>
<p>Hỏi đội theo dõi số byte đo được mỗi ngày và đỉnh chuỗi hoạt động. Nếu số tăng sau phát hành, so bộ nhãn trước và sau. Đồ thị tổng lưu lượng có thể bỏ qua thay đổi lớn về số chuỗi riêng biệt.</p>
<h3>Chọn điều cần nhìn thấy</h3>
<p>Lấy mẫu đầu (head sampling) quyết định giữ dấu vết gần lúc yêu cầu bắt đầu. Khi ấy thường chưa biết kết quả cuối. Lấy mẫu cuối (tail sampling) đợi thêm thông tin rồi có thể ưu tiên lỗi hoặc hành trình chậm. Trong lúc đợi phải có nơi giữ dữ liệu.</p>
<p>Với nhật ký, bạn gặp quyết định tương tự khi dịch vụ ghi một dòng mỗi lượt thành công. Đội có thể giữ số đếm chung của mọi lượt và chọn một phần bản ghi chi tiết để điều tra. Nhật ký bảo mật và kiểm toán cần chính sách riêng. Đừng để luật lấy mẫu chẩn đoán âm thầm bỏ bằng chứng trách nhiệm.</p>
<p>Phép tính xác suất cơ bản đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Observability 6.3</a>. Ở đây bạn sẽ so tác động lên một cuộc điều tra cụ thể.</p>
<h3>Chạy phép so</h3>
<p>Mã dựng tập tổ hợp nhãn thật rồi đếm. Sau đó tạo dãy cố định một nghìn dấu vết. Hai dấu vết kết thúc bằng lỗi. Cách lấy mẫu đầu giữ các dấu vết có chỉ số chia hết cho mười, bắt đầu từ 0, 10, 20 và cứ thế tiếp tục. Cách lấy mẫu cuối giữ cả hai lỗi rồi lấp phần còn lại bằng lượt thường.</p>
<p>Lưu mã thành <code>chi-phi-quan-sat.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Cả hai giữ một trăm dấu vết. Mẫu đầu không có lỗi, mẫu cuối giữ đủ hai. Dữ liệu giả cố ý đặt lỗi ngoài mẫu đầu. Kết quả cho thấy một khả năng mất dấu, chưa chứng minh cứ lấy một trên mười là mất hết lỗi hiếm.</p>
<p>Mẫu cuối có hai lỗi trên một trăm. Tập gốc có hai trên một nghìn. Tính tỉ lệ lỗi dịch vụ từ mẫu đã chọn sẽ ra 2% thay vì 0,2%. Hãy giữ bộ đếm gốc để ra quyết định ấy.</p>
<p>Tập lớn ước tính 1.382.400.000 byte mỗi ngày với giả định hai byte. Chi phí thật cần lấy từ hệ thống lưu trữ. Dòng cuối dùng đơn giá giả định 0,15 đơn vị cho mỗi GB nạp vào và năm mươi GB mỗi ngày. Ba mươi ngày ước tính 225 đơn vị.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Bảng tính này tách tiền nạp dữ liệu khỏi tiền giữ lại. Đơn vị tháng chỉ để minh hoạ. Thay giá bằng mức trong hợp đồng của bạn, thay dung lượng bằng số đo. Các số lưu trữ dưới đây là GB sử dụng trung bình trong tháng.</p>
<!-- real -->
<p>Tầng nóng (hot) giữ dữ liệu mới để tìm nhanh. Tầng ấm (warm) có thể chậm và rẻ hơn cho việc rà hằng tuần. Tầng lạnh (cold) có thể cần lấy dữ liệu về trước khi tìm. Diễn tập cả thời gian và chi phí lấy về. Nếu người trực cần dấu vết hôm qua ngay lập tức, kho rẻ mà mở mất hàng giờ sẽ khó đáp ứng.</p>
<p>Trước khi bật luồng nhật ký mới, đo khoảng ngắn đại diện. Nếu mười phút sinh 500 MB và nhịp giữ nguyên, mỗi ngày có 72 GB theo hệ thập phân. Xem riêng giờ đông và vắng. Hỏi hoá đơn tính byte đã nén, chưa nén hay đơn vị khác.</p>
<p>Hỏi đội xem có dữ liệu ấy thì quyết định nào sẽ đổi. Tra một lượt cụ thể có thể chỉ cần dấu vết giữ ngắn hạn. Muốn biết nâng cấp có giúp dịch vụ khá hơn trong tháng, giữ số tổng hợp ổn định suốt tháng. Đổi nhãn hay luật lấy mẫu giữa chừng sẽ làm hai bản khó so sánh.</p>
<p>Trước khi chốt thời hạn giữ, nhờ đồng nghiệp tìm một bản ghi ở mỗi tầng. Đo thời gian và kiểm quyền đã dùng.</p>
<h3>Lỗi hay gặp</h3>
<p>Lập trình viên gắn mã lượt đặt vào mọi chỉ số để tìm lỗi cho tiện. Số chuỗi có thể tăng theo mỗi lượt đặt. Giữ tập nhãn giới hạn cho quyết định chung, dùng đường tra có kiểm soát cho từng trường hợp.</p>
<p>Đội khác chọn lấy mẫu cuối mà không giới hạn dấu vết đang đợi. Nếu nơi thu nhận 2.000 dấu vết mỗi giây và đợi mười giây, có thể giữ cùng lúc khoảng 20.000 dấu vết. Đặt ngân sách bộ nhớ, theo dõi vết thiếu và quyết định khi bộ đệm đầy thì làm gì.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Ở quy mô lớn, tách ngân sách theo dịch vụ và cho từng đội xem nguồn lớn nhất. Thử gián đoạn đường thu thập trong thời gian ngắn. Nhật ký chi tiết tồn lại có thể tranh đĩa và mạng với dịch vụ khi việc truyền tiếp tục.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Giá trị do bên gọi kiểm soát có thể sinh nhiều nhãn riêng biệt. Dùng tập giá trị hữu hạn và từ chối chiều dữ liệu ngoài dự kiến lúc thu. Bỏ trường nhạy cảm trước khi xuất, giới hạn quyền với bản ghi chi tiết còn lại.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Một chuỗi chạy liên tục, mỗi ba mươi giây lấy mẫu, một ngày có bao nhiêu mẫu?</p>
<details><summary>Xem cách tính</summary><p>Lấy 86.400 chia ba mươi, được 2.880 mẫu. Sáu mươi chuỗi cho 172.800 mẫu mỗi ngày.</p></details>
<p><strong>Nâng cao.</strong> Đánh số dấu vết từ 0. Chuyển hai lỗi sang chỉ số 310 và 740. Điều gì đổi?</p>
<details><summary>Xem cách làm</summary><p>Thay 317 và 742 trong dữ liệu mẫu. Cả hai số mới đều chia hết cho mười. Mẫu đầu giờ giữ cả hai lỗi, mẫu cuối cũng vậy. Kết quả phụ thuộc những lượt được chọn.</p></details>
<p><strong>Áp vào LabFlow.</strong> Ước tính lượng nhật ký đặt phòng trong ngày đông. Chọn tầng giữ dữ liệu chẩn đoán và chính sách riêng cho kiểm toán. Ghi trường nào cần bỏ trước khi xuất.</p>
<h3>Tự kiểm tra</h3>
<p>1. Thay đổi nào có thể nhân số chuỗi lên hai nghìn lần? A. Thêm nhãn người dùng. B. Đổi màu đồ thị. C. Đổi tên bảng.</p>
<details><summary>Đáp án</summary><p>A sinh tổ hợp mới. B và C chỉ đổi hiển thị.</p></details>
<p>2. Cách lấy mẫu nào dùng được kết quả cuối? A. Lấy mẫu đầu. B. Lấy mẫu cuối. C. Đo chỉ số định kỳ.</p>
<details><summary>Đáp án</summary><p>B có thể đợi kết quả. A xảy ra trước, C nói về thu chỉ số.</p></details>
<p>3. Dùng gì tính tỉ lệ lỗi? A. Chỉ lỗi giữ lại. B. Chỉ lượt chậm. C. Bộ đếm mọi lượt đủ điều kiện.</p>
<details><summary>Đáp án</summary><p>C giữ mẫu số đúng. A và B chọn kết quả bất thường.</p></details>
<p>4. Ước tính kho lạnh cần tính gì? A. Lấy dữ liệu về. B. Chỉ tên nhãn. C. Màu đồ thị.</p>
<details><summary>Đáp án</summary><p>A ảnh hưởng chi phí điều tra thực. B và C bỏ qua việc lấy bản ghi.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Sao không gắn mã người dùng vào mọi chỉ số?”</strong></p>
<p>“Em sẽ đếm số chuỗi phát sinh trước. Với từng việc hỗ trợ, em dùng đường tra có bảo vệ theo mã yêu cầu. Bảng theo dõi cần hành vi tổng hợp.”</p>
<p><strong>“Em giữ mọi dấu vết lỗi không?”</strong></p>
<p>“Em xem ngân sách và kích thước đợt dồn. Nếu lỗi vượt phần được cấp, em giữ bằng chứng đại diện và duy trì bộ đếm chung chính xác. Em cũng kiểm hệ thống lấy mẫu còn khoẻ không.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-4-runbook-truc">Bài 9.4</a>, người nhận tin cần biết bước đầu tiên phải làm gì.</p>
`,
});
