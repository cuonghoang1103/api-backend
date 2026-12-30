import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-3-6-dien-tap-dinh',
  title: "3.6 — Preparing a sale day: the T-7 checklist, pre-warming, freezes and the war room|||3.6 — Chuẩn bị một ngày cao điểm: checklist trước 7 ngày, làm nóng trước, đóng băng và phòng chiến sự",
  description: "Lập lịch chuẩn bị từ T-7, thử tăng máy và làm nóng bộ đệm trước giờ mở cổng, đặt điều kiện dừng và đối chiếu kết quả với dự báo.",
  output: `
early False warm False
sec demand nodes cold served refused
0 582 4 67 132 450
1 547 4 31 276 271
2 542 4 2 392 150
3 642 8 0 642 0
4 657 8 0 657 0
5 656 8 0 656 0
6 641 8 0 641 0
7 576 8 0 576 0
peak 657 served 3972 refused 871 cold 100
early True warm False
sec demand nodes cold served refused
0 582 8 99 404 178
1 547 8 1 547 0
2 542 8 0 542 0
3 642 8 0 642 0
4 657 8 0 657 0
5 656 8 0 656 0
6 641 8 0 641 0
7 576 8 0 576 0
peak 657 served 4665 refused 178 cold 100
early True warm True
sec demand nodes cold served refused
0 582 8 20 582 0
1 547 8 0 547 0
2 542 8 0 542 0
3 642 8 0 642 0
4 657 8 0 657 0
5 656 8 0 656 0
6 641 8 0 641 0
7 576 8 0 576 0
peak 657 served 4843 refused 0 cold 20
`,
  real: { file: 'san-sang.mjs', output: `
before 503
started 503
MISS
HIT
admit 200
`,
  },
  en: `
<p class="lead">The registration rehearsal went well on Friday. On Monday the first students get a busy message at 08:00. Four additional machines are starting up, just as the plan says. Someone changed the opening time from 08:15 to 08:00 and the scheduled job is still using the original timetable. By the time the machines are ready, most of the students who needed them have left.</p>
<p>For the next opening you'll own a plan that another engineer can run. You'll turn a forecast into a rehearsal, decide when to start machines and warm the cache, practise a decision to slow admissions and write a short report showing how far the actual peak was from the forecast.</p>

<h3>Seven days out, start with the calendar</h3>
<p>Call the agreed opening time T. Then T−7 means seven days before it. Put the actual date, time and time zone on the plan, along with the person who can change the schedule. Include the time when students first receive a link. People may start reading the timetable long before they can book anything.</p>
<p>Ask the registrar for the number of eligible students, the groups that open together and the last chance to change a booking. Ask the communications team when they plan to send reminders. A message sent to everyone at once can produce a larger peak than opening the button itself.</p>
<p>Take the forecast from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> and put it next to the previous event's actual arrivals by second. Suppose 6,000 students are expected in the first ten seconds. That gives a mean of 600 arrivals per second. If the previous event put a quarter of the ten-second arrivals into the first second, test a burst of 1,500 in that second too. Record whether these counts represent people, initial calls or all calls including retries.</p>
<p>Agree on an outcome the registrar can understand. For example, in a test with an available seat, at least 98 of every 100 eligible students should receive a decision within five seconds. A correctly reported full room can be a good decision in a different test. A request accepted for later processing is still waiting for a decision. Write down how you count each case before running the test.</p>

<h3>Five days out, run the awkward cases</h3>
<p>Reproduce the mix of reads, writes and status checks in a separate environment with invented accounts and inventory. Use the expected arrival schedule even when responses slow down. If your load generator waits for one answer before sending the next request, the test can quietly reduce demand just when you need to see the service under pressure.</p>
<p>Run the ordinary day first to check that the test data and measurements make sense. Then run the forecast and a larger burst. Repeat with a cold cache and with a machine unavailable. Keep the request sequence fixed when comparing two changes. For each run save the start time, build and configuration versions, number of ready machines, offered work, completion times and final inventory.</p>
<p>A small team can rehearse with a copy of one workshop. If there are 60 seats, let enough students apply to fill it and send a few duplicate submissions. Count confirmations, live holds and free places when the workers finish. If those numbers do not add up to sixty, fix that before working on speed.</p>
<p>Make a decision while the test is still running. If the oldest booking has waited three seconds and the team has allowed five seconds for the whole decision, ask the operator to lower admissions. Watch the next few seconds of arrivals and completions. Did the line start to shrink? Did people already inside still get a result? An instruction to slow down is only useful if somebody has practised carrying it out.</p>

<h3>Two days out, settle what can change</h3>
<p>A <strong>deployment freeze</strong> is a period during which the team holds routine releases. In this example it starts at T−2 and ends after the final backlog and inventory checks. Name the release that passed the rehearsal. Record the configuration, scheduled jobs and feature flags that went with it. A changed cache expiry can undo a good rehearsal just as effectively as a new build.</p>
<p>Keep a path for urgent fixes. Agree who can authorise a change, how to check it on a small group and who can reverse it. A calendar correction should trigger a review of every scheduled action. In the story at the start, checking the date of the scale-up job against the new opening time would have caught the problem.</p>
<pre><code class="language-text">T−7      T−5         T−2        Before T        T          After T
date → rehearsal → freeze → ready + warm → admit slowly → reconcile
                               |               |
                    missing capacity?     queue too old?
                               ↓               ↓
                       delay opening       reduce entry</code></pre>

<h3>Work backwards from the first click</h3>
<p><strong>Pre-scaling</strong> means starting extra machines before the event. Suppose the slowest recent start took four minutes, the readiness check took another minute and you want three minutes to investigate a failure. The latest start under those assumptions is 08:00 minus eight minutes, or 07:52. If students start browsing at 07:45, count back from that earlier time for the machines serving the timetable.</p>
<p>Look at the number of machines actually taking traffic. A running process can still be opening connections or loading data. Send a small representative request through the same route as a student. Check that losing one machine still leaves the capacity you planned for. The figures for starting and scaling machines come from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>.</p>
<p><strong>Pre-warming</strong> means filling useful caches before the crowd arrives. Take the list of popular public pages from the last opening. Fetch them at a controlled rate, check the returned version and look for hits on a second visit. If a copy expires after ten minutes, warming it at 07:30 for an 08:00 opening will do little good unless something refreshes it in between.</p>
<p>Set a limit for the warming job. If it reads 2,000 room records and the database has room for fifty more reads per second, allow at least forty seconds. Include time for checking the result. Avoid warming personal booking pages in a shared cache. A warm timetable with yesterday's rooms can be worse for students than a slow one.</p>

<h3>Three rehearsals on the same schedule</h3>
<p>Save the script as <code>dien-tap-dinh.py</code> and run it with Python 3. Here the forecast is 600 public room lookups per second. Seed 36 generates eight seconds of arrivals and the rooms they ask for. Four machines are ready at the start. Four more take three simulated seconds to join unless we started them early.</p>
<p>Each machine has a budget of 100 work units per second. A cached room costs one unit, and fetching a cold room costs five including the lookup itself. A successful cold fetch warms the shared cache. If a request cannot fit, the model refuses it and moves to the next one. No work carries over. Warming ahead of time fills eighty of the hundred room entries outside the measurement window.</p>
<p>I ran the script three times with Python 3.15.2 and got the same results. Different random draws can change the counts on another implementation. The model measures reads only. Its numbers are useful for comparing preparations, and the booking and payment tests still need their own acceptance criteria.</p>
<!-- lab -->
<p>At second zero, four machines have 400 units. The first run serves 132 requests, including 67 cold ones. The bill is 132 + 4 × 67 = 400. The other 450 requests get refused. Even with all eight machines ready, the second run spends 4 × 99 extra units on filling the cache and refuses 178.</p>
<p>With both preparations in place, the first second uses 582 + 4 × 20 = 662 units out of 800. All 4,843 requests across eight seconds get through. Warming eighty entries also used work before the opening. At five units each that is 400 units outside the window, so include that load when scheduling the job.</p>
<p>The actual peak in this exercise is 657 against a forecast of 600. The difference is 57, or 57 ÷ 600 × 100 = 9.5% above forecast. The peak occurs at second 4. If we had reported only the peak second, all three rehearsals would have looked equally successful. The losses occurred earlier.</p>

<h3>Who makes the call at opening time?</h3>
<p>For this event, assign one person to decide whether to open, one to operate the waiting room and one to check booking results. Have a named person speak to the registrar. In a small team one person may cover several jobs. Write the names and a backup contact beside the current plan.</p>
<p>Use one shared channel for decisions and keep a second way to reach the operator. The <strong>war room</strong> is where the team shares the current situation and agrees on action. The full incident procedure belongs in <a href="/courses/incident-response/learn?lessonSlug=ir-5-2-phong-chien">Incident Response 5.2</a>. For this rehearsal, practise a single exchange. The booking engineer reports the oldest job's age, the decision maker orders a lower admission rate and the operator confirms the new rate and time.</p>
<p>Before opening, ask for a clear answer on ready capacity, current inventory and the ability to slow entry. Agree on the action if any check fails. If a seat count is inconsistent, hold the opening while the team reconciles it. If only the optional chart is slow, the owner can disable it and repeat the booking check.</p>

<h3>Putting it into a real system</h3>
<p>Make the opening check prove something the student needs. In this example the timetable must be ready and the public room card must be warm. The test starts the service, reads the card twice and checks its version before giving the go-ahead.</p>
<p>Save the whole block as one file and run it with Node 22 or later. The helper opens an ephemeral port on 127.0.0.1, sends requests and closes the server in a finally block. The output below matched on three runs here with Node 26.8.1.</p>
<!-- real -->
<p>Both the initial check and the check after startup return 503. The first fetch fills the cache, the second finds the copy, and the next readiness check returns 200. The flags are local test fixtures. In practice check each serving location and use a sample of the pages that matter most. A single warm card cannot certify the whole site.</p>
<p>Write the opening time beside the result. If the date changes, rerun the check near the new time. Keep an independent test of booking and stock alongside it. A warm read path tells you very little about the first write.</p>
<h3>Common mistakes after the crowd leaves</h3>
<p>Someone sees new arrivals fall and immediately removes the extra machines. The workers are still clearing the line, and the next group of students is checking results. Keep capacity until the backlog and status traffic have returned to agreed levels. Then remove it in steps and check the service after each step.</p>
<p>Another team compares an hourly forecast with the busiest second. Put forecast and actual on the same time scale and use the same definitions. Record how many requests were refused before reaching the origin. A quiet origin could mean the waiting room worked well, or that nobody was allowed inside.</p>

<h3>When attendance grows tenfold</h3>
<p>At 60,000 students the same ten-second average becomes 6,000 arrivals a second. If all groups depend on one eligibility service, rehearse the combined peak there even when each campus has its own booking system. Check the effect of losing a region and decide which groups can be admitted later without losing their place.</p>

<h3>Abuse and defence</h3>
<p>A rehearsal account with permission to create unlimited bookings can become a problem if it reaches the live system. Keep test identities and inventory separate, set an end time for temporary permissions and verify that test notifications stay in the rehearsal environment. Limit who can change the opening schedule and record the old and new times.</p>

<h3>Practice before the next opening</h3>
<p><strong>Basic.</strong> Warm only forty rooms. How many requests fail in the first second with all machines ready?</p>
<details><summary>Show the result</summary><p>Replace <code>set(range(80))</code> with <code>set(range(40))</code>. My run fetched sixty cold rooms and served 560 requests at second zero. The cost was 560 + 4 × 60 = 800. Of 582 arrivals, 22 were refused.</p></details>
<p><strong>Advanced.</strong> Add 180 arrivals to each second. Find the first refusal and the total number refused even with both preparations.</p>
<details><summary>Show one run</summary><p>Call <code>drill(early, warm, growth=180)</code> in the final loop. My prepared run refused 42 in second zero, then 22, 37, 36 and 21 in seconds 3 through 6. The total was 158. The first loss came from warming the remaining rooms. Later demand exceeded 800 even with a warm cache.</p></details>
<p><strong>LabFlow.</strong> Produce a one-page plan for the next registration with the actual date and time zone, named roles, decision thresholds and a report template. Ask a colleague to move the opening fifteen minutes earlier and see which actions you need to reschedule.</p>

<h3>Check the plan</h3>
<p>1. What time should you count back from for timetable capacity? A. The first public link. B. The last booking deadline. C. The end of the freeze.</p>
<details><summary>Answer</summary><p>A is when browsing can begin. B and C come after the demand has already arrived.</p></details>
<p>2. Why did eight ready machines still refuse 178 requests? A. They were still starting. B. The queue expired. C. Cold fetches.</p>
<details><summary>Answer</summary><p>C accounts for the extra work. A contradicts readiness. B cannot occur because the model has no queue.</p></details>
<p>3. What should stop an opening? A. A missing optional chart. B. A stock mismatch. C. A different photo.</p>
<details><summary>Answer</summary><p>B threatens the booking promise. A and C can be handled separately if they leave the core journey intact.</p></details>
<p>4. Which comparison is fair? A. Forecast and observed arrivals per second. B. Hourly average against peak second. C. Successful writes against all page reads.</p>
<details><summary>Answer</summary><p>A compares like quantities. B mixes windows. C mixes operations and outcomes.</p></details>

<h3>Interview practice</h3>
<p><strong>“How would you know that the rehearsal was worth doing?”</strong></p>
<p>“I'd want to show a decision that changed. In the exercise, starting machines early still left 178 refusals. We changed the warming schedule and ran the same arrivals again. I'd also show that the bookings reconciled in a separate write test.”</p>
<p><strong>“What if the business moves the opening forward?”</strong></p>
<p>“I'd check the first public link, move the preparation jobs and ask for a fresh readiness check. If we cannot be ready in time, I'd give the decision maker a smaller admission plan or a later opening time, with the numbers behind each option.”</p>
<p>Try the <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-7-quiz">Chapter 3 quiz</a> before moving on to changes made while the service is live.</p>
`,
  vi: `
<p class="lead">Chiều thứ sáu diễn tập đăng ký phòng rất suôn sẻ. Sáng thứ hai, đúng tám giờ, nhóm sinh viên đầu tiên nhận thông báo hệ thống bận. Bốn máy bổ sung đang khởi động theo kế hoạch. Có người dời giờ mở cổng từ 08:15 lên 08:00 mà lịch tăng máy vẫn theo giờ cũ. Đến lúc máy sẵn sàng, phần lớn sinh viên cần chúng đã bỏ đi.</p>
<p>Lần tới, bạn sẽ có một kế hoạch mà đồng nghiệp cầm lên là làm được. Bạn sẽ dùng dự báo để diễn tập, tính giờ tăng máy và làm nóng bộ đệm, tập ra quyết định giảm lượt vào rồi đối chiếu đỉnh thật với dự báo.</p>

<h3>Trước bảy ngày, mở lịch ra xem</h3>
<p>Gọi giờ mở cổng đã thống nhất là T. Vậy T−7 là trước đó bảy ngày. Ghi ngày, giờ, múi giờ và tên người có quyền đổi lịch. Ghi cả lúc sinh viên nhận đường dẫn đầu tiên. Các bạn có thể xem thời khoá biểu từ lâu trước khi được đặt phòng.</p>
<p>Hỏi phòng đào tạo có bao nhiêu sinh viên đủ điều kiện, nhóm nào đăng ký cùng lúc, tới lúc nào còn được đổi chỗ. Hỏi đội truyền thông giờ gửi lời nhắc. Một tin gửi đồng loạt có thể tạo đỉnh cao hơn cả lúc mở nút đặt phòng.</p>
<p>Đặt dự báo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> cạnh số lượt đến từng giây của đợt trước. Nếu dự kiến 6.000 người trong mười giây đầu thì trung bình có 600 người mỗi giây. Đợt trước có một phần tư số người ấy vào ngay giây đầu thì lần này hãy thử cả đỉnh 1.500 người trong một giây. Ghi rõ bạn đếm người, lượt gọi đầu hay mọi lượt kể cả thử lại.</p>
<p>Chốt với phòng đào tạo một kết quả họ hiểu được. Ví dụ, khi thử với phòng còn chỗ, cứ 100 sinh viên đủ điều kiện thì ít nhất 98 người nhận quyết định trong năm giây. Ở bài thử phòng đầy, báo hết chỗ đúng cũng có thể tính là trả lời tốt. Đã nhận yêu cầu để xử lý sau thì sinh viên vẫn đang đợi quyết định. Ghi cách tính trước khi chạy.</p>

<h3>Trước năm ngày, thử những tình huống khó</h3>
<p>Dựng lại tỉ lệ đọc, ghi và tra trạng thái trong môi trường riêng với tài khoản và chỗ giả lập. Giữ lịch gửi theo dự báo kể cả khi phản hồi chậm. Nếu máy tạo tải đợi xong câu trước mới gửi câu sau, nó có thể tự giảm tải đúng lúc bạn cần thấy hệ thống chịu sức ép.</p>
<p>Chạy ngày thường trước để kiểm tra dữ liệu thử và phép đo. Sau đó thử mức dự báo rồi thử đợt đông hơn. Lặp lại khi bộ đệm trống và khi thiếu một máy. Giữ cùng thứ tự yêu cầu khi so hai cách làm. Lưu giờ bắt đầu, phiên bản mã và cấu hình, số máy sẵn sàng, lượt đến, thời gian hoàn tất và số ghế cuối buổi.</p>
<p>Đội nhỏ có thể bắt đầu với bản sao của một buổi học. Phòng có sáu mươi chỗ thì cho đủ người đăng ký để lấp đầy, thêm vài lượt gửi trùng. Khi worker làm xong, cộng số chỗ xác nhận, đang giữ và còn trống. Nếu tổng khác sáu mươi, sửa chỗ ấy trước khi lo chuyện nhanh chậm.</p>
<p>Hãy tập ra quyết định ngay khi đang chạy. Nếu đơn cũ nhất đã đợi ba giây trong khi cả quá trình chỉ được phép mất năm giây, nhờ người trực giảm lượt vào. Xem vài giây sau hàng có ngắn lại không, người đã vào có còn nhận được kết quả không. Câu “giảm tốc độ” trong kế hoạch chỉ có ích khi đã có người tập làm.</p>

<h3>Trước hai ngày, chốt những gì được đổi</h3>
<p><strong>Đóng băng triển khai</strong> (deployment freeze) là khoảng thời gian tạm dừng phát hành thường lệ. Trong ví dụ này, bắt đầu từ T−2 tới khi đã kiểm tra xong hàng đợi và số ghế sau sự kiện. Ghi bản mã đã qua diễn tập, cấu hình, công việc đặt lịch và cờ tính năng đi kèm. Chỉ cần đổi hạn bộ đệm cũng có thể làm kết quả diễn tập mất giá trị.</p>
<p>Chừa đường cho bản sửa khẩn. Thống nhất ai duyệt, thử trên nhóm nhỏ thế nào và ai có thể lùi bản. Khi đổi giờ mở cổng, xem lại mọi việc đã đặt lịch. Trong chuyện đầu bài, chỉ cần đối chiếu giờ tăng máy với giờ mở mới là phát hiện được lỗi.</p>
<pre><code class="language-text">T−7       T−5         T−2         Trước T       T          Sau T
chốt giờ → diễn tập → đóng băng → máy sẵn sàng → mở từ từ → đối soát
                                   + làm nóng       |
                                        |      hàng đợi quá lâu?
                                  thiếu máy?        ↓
                                        ↓       giảm lượt vào
                                    hoãn mở</code></pre>

<h3>Đếm ngược từ lượt bấm đầu tiên</h3>
<p>Tăng máy trước (pre-scaling) nghĩa là khởi động thêm máy trước giờ đông. Giả sử lần khởi động chậm nhất gần đây mất bốn phút, kiểm tra sẵn sàng mất một phút và bạn muốn chừa ba phút tìm lỗi. Muộn nhất phải bắt đầu lúc 08:00 trừ tám phút, tức 07:52. Nếu sinh viên xem lịch từ 07:45, hãy đếm ngược từ mốc ấy cho máy phục vụ trang lịch.</p>
<p>Nhìn số máy đang thật sự nhận khách. Tiến trình đã chạy có khi vẫn đang mở kết nối hoặc nạp dữ liệu. Gửi một yêu cầu mẫu theo đúng đường của sinh viên. Kiểm tra mất một máy thì còn đủ sức theo kế hoạch không. Cách lấy số đo khởi động đã có ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>.</p>
<p><strong>Làm nóng trước</strong> (pre-warming) là đưa dữ liệu hay dùng vào bộ đệm trước lúc đông. Lấy danh sách trang công khai được xem nhiều ở đợt trước. Tải với tốc độ có kiểm soát, kiểm tra phiên bản trả về và xem lần thứ hai có trúng bộ đệm không. Nếu bản lưu hết hạn sau mười phút, làm nóng lúc 07:30 cho giờ mở 08:00 thì đến lúc ấy chẳng còn tác dụng mấy, trừ khi có lượt làm mới ở giữa.</p>
<p>Giới hạn tốc độ làm nóng. Đọc 2.000 bản ghi phòng mà cơ sở dữ liệu chỉ còn sức cho năm mươi lượt đọc mỗi giây thì cần ít nhất bốn mươi giây. Chừa thêm giờ kiểm tra. Tránh đưa lịch riêng vào bộ đệm chung. Thời khoá biểu mở nhanh mà còn nguyên danh sách phòng hôm qua có thể gây phiền hơn cả trang chậm.</p>

<h3>Ba lần diễn tập với cùng lịch gửi</h3>
<p>Lưu mã thành <code>dien-tap-dinh.py</code> và chạy bằng Python 3. Dự báo ở đây là 600 lượt xem thông tin phòng công khai mỗi giây. Hạt giống 36 tạo lượt đến và phòng được hỏi trong tám giây. Ban đầu có bốn máy sẵn sàng. Bốn máy nữa cần ba giây mô phỏng để vào phục vụ nếu chưa được khởi động trước.</p>
<p>Mỗi máy có 100 đơn vị công việc mỗi giây. Phòng có sẵn trong bộ đệm tốn một đơn vị, lấy phòng chưa có tốn năm, tính cả lượt đọc. Lấy thành công thì bản ấy được lưu chung. Nếu không đủ sức, mô hình từ chối rồi xét lượt tiếp theo. Công việc không chuyển sang giây sau. Làm nóng trước đưa tám mươi trong một trăm phòng vào bộ đệm ngoài khoảng đo.</p>
<p>Mình chạy ba lần với Python 3.15.2 đều ra như sau. Bản khác có thể cho dãy ngẫu nhiên khác. Mô hình chỉ đo đọc, còn đặt phòng và thanh toán cần tiêu chí đạt riêng.</p>
<!-- lab -->
<p>Giây 0, bốn máy có 400 đơn vị. Lần đầu phục vụ 132 lượt, trong đó 67 lượt phải lấy dữ liệu mới. Chi phí là 132 + 4 × 67 = 400. Còn 450 lượt bị từ chối. Lần thứ hai dù đủ tám máy vẫn tốn thêm 4 × 99 đơn vị để điền bộ đệm và từ chối 178 lượt.</p>
<p>Chuẩn bị cả hai việc thì giây đầu dùng 582 + 4 × 20 = 662 trong 800 đơn vị. Cả 4.843 lượt trong tám giây đều qua. Làm nóng tám mươi phòng trước giờ mở cũng tốn 80 × 5 = 400 đơn vị ngoài khoảng đo. Nhớ tính phần ấy khi chọn giờ chạy.</p>
<p>Đỉnh quan sát được là 657 so với dự báo 600. Chênh 57, tức cao hơn 57 ÷ 600 × 100 = 9,5%. Đỉnh rơi vào giây 4. Nếu chỉ báo cáo giây đông nhất thì cả ba lần diễn tập đều có vẻ tốt như nhau. Các lượt bị từ chối rơi vào mấy giây trước đó.</p>

<h3>Đúng giờ, ai quyết định?</h3>
<p>Chỉ định người quyết định mở cổng, người điều khiển phòng chờ, người kiểm tra kết quả đặt phòng và người liên lạc với phòng đào tạo. Đội nhỏ có thể kiêm nhiệm. Ghi tên và cách liên lạc dự phòng cạnh bản kế hoạch mới nhất.</p>
<p>Dùng một kênh chung để ghi quyết định và có cách thứ hai để gọi người trực. Phòng chiến sự (war room) là nơi cả đội cùng nắm tình hình và thống nhất hành động. Quy trình đầy đủ đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-5-2-phong-chien">Incident Response 5.2</a>. Trong lần diễn tập này, hãy tập một cuộc trao đổi. Người lo đặt phòng báo tuổi đơn cũ nhất, người có quyền quyết định yêu cầu giảm lượt vào, người trực xác nhận tốc độ mới và giờ đổi.</p>
<p>Trước khi mở, hỏi rõ số máy sẵn sàng, số ghế hiện có và khả năng giảm lượt vào. Thống nhất cách xử lý nếu một mục không đạt. Nếu số ghế lệch chưa rõ lý do, hoãn mở để đối soát. Nếu chỉ biểu đồ phụ chậm, người phụ trách có thể tắt rồi thử đặt phòng lại.</p>

<h3>Đưa vào hệ thống thật</h3>
<p>Để kiểm trước giờ mở, bạn thử đúng việc sinh viên sắp làm. Trong ví dụ này, trang lịch phải sẵn sàng và mô tả phòng công khai đã được làm nóng. Mã khởi động dịch vụ, đọc hai lần và kiểm phiên bản trước khi cho mở.</p>
<p>Lưu nguyên khối mã vào một tệp, chạy bằng Node 22 trở lên. Hàm dùng chung mở cổng tạm trên 127.0.0.1, gửi yêu cầu rồi đóng máy chủ trong finally. Mình chạy ba lần với Node 26.8.1 đều ra kết quả dưới đây.</p>
<!-- real -->
<p>Lần đầu và lần ngay sau khi khởi động đều trả 503. Lượt đọc đầu điền bộ đệm, lượt thứ hai lấy được bản lưu, lần kiểm tiếp theo trả 200. Hai biến trong mã chỉ đại diện cho trạng thái thử. Ngoài đời, hãy kiểm từng điểm phục vụ với một nhóm trang quan trọng. Một phòng đã nóng chưa đủ để kết luận cả trang sẵn sàng.</p>
<p>Ghi giờ mở cạnh kết quả. Nếu đổi lịch, chạy lại phép kiểm gần giờ mới. Thử riêng việc đặt và kiểm tồn kho. Đường đọc đã nóng vẫn cho biết rất ít về lệnh ghi đầu tiên.</p>
<h3>Lỗi hay gặp sau lúc hết đông</h3>
<p>Thấy lượt mới giảm, có người tắt ngay máy bổ sung. Worker vẫn đang xử lý hàng đợi và nhóm sinh viên tiếp theo đang tra kết quả. Giữ máy tới khi lượng việc tồn và lượt tra về mức đã thống nhất. Sau đó giảm từng bước, kiểm tra sau mỗi bước.</p>
<p>Có đội so dự báo trung bình giờ với giây đông nhất. Hãy dùng cùng khoảng đo và cách đếm. Ghi cả lượt bị từ chối trước khi tới máy gốc. Máy gốc yên ắng có thể do phòng chờ làm tốt, cũng có thể vì chẳng ai được vào.</p>

<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với 60.000 sinh viên, trung bình mười giây đầu thành 6.000 người mỗi giây. Nếu mọi nhóm cùng dùng một dịch vụ kiểm tra điều kiện, hãy diễn tập đỉnh gộp ở đó dù mỗi cơ sở có hệ thống đặt phòng riêng. Thử mất một vùng và thống nhất nhóm nào có thể vào muộn mà vẫn giữ được thứ tự.</p>

<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tài khoản diễn tập được phép tạo lượt đặt không giới hạn có thể gây rắc rối nếu dùng được trên hệ thống thật. Tách tài khoản và chỗ thử, đặt hạn cho quyền tạm thời, kiểm tra thông báo thử chỉ đi trong môi trường diễn tập. Giới hạn quyền đổi giờ mở cổng và lưu cả giờ cũ lẫn giờ mới.</p>

<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Chỉ làm nóng bốn mươi phòng. Đủ máy rồi thì giây đầu có bao nhiêu lượt bị từ chối?</p>
<details><summary>Xem kết quả</summary><p>Đổi <code>set(range(80))</code> thành <code>set(range(40))</code>. Mình chạy thấy giây 0 lấy mới sáu mươi phòng và phục vụ 560 lượt. Chi phí là 560 + 4 × 60 = 800. Trong 582 lượt tới, có 22 lượt bị từ chối.</p></details>
<p><strong>Nâng cao.</strong> Mỗi giây thêm 180 lượt. Tìm thời điểm bị từ chối đầu tiên và tổng lượt bị từ chối dù đã chuẩn bị cả hai việc.</p>
<details><summary>Xem một lần chạy</summary><p>Gọi <code>drill(early, warm, growth=180)</code> ở vòng lặp cuối. Lần chuẩn bị đủ từ chối 42 lượt ở giây 0, rồi 22, 37, 36 và 21 lượt từ giây 3 tới 6. Tổng là 158. Lần đầu tốn sức lấy các phòng còn thiếu. Về sau, dù bộ đệm nóng, số lượt vẫn vượt 800.</p></details>
<p><strong>Áp vào LabFlow.</strong> Soạn kế hoạch một trang cho đợt đăng ký tới, ghi ngày giờ và múi giờ, người phụ trách, ngưỡng ra quyết định và mẫu báo cáo. Gợi ý là nhờ đồng nghiệp dời giờ mở sớm mười lăm phút để xem phải đổi lịch những việc nào.</p>

<h3>Tự kiểm tra</h3>
<p>1. Nên đếm ngược từ mốc nào để chuẩn bị máy phục vụ lịch? A. Lúc công bố đường dẫn. B. Hạn đặt cuối. C. Lúc hết đóng băng.</p>
<details><summary>Đáp án</summary><p>A là lúc người xem có thể bắt đầu vào. B và C đều tới sau khi tải đã xuất hiện.</p></details>
<p>2. Vì sao đủ tám máy vẫn từ chối 178 lượt? A. Các máy vẫn đang khởi động. B. Hàng đợi hết hạn. C. Bộ đệm còn lạnh.</p>
<details><summary>Đáp án</summary><p>C giải thích phần việc tăng thêm. A trái với việc máy đã sẵn sàng. B không xảy ra vì mô hình không có hàng đợi.</p></details>
<p>3. Khi nào nên hoãn mở? A. Thiếu biểu đồ phụ. B. Số ghế lệch. C. Ảnh phòng khác trước.</p>
<details><summary>Đáp án</summary><p>B đe doạ cam kết đặt chỗ. A và C có thể xử lý riêng nếu hành trình chính vẫn hoạt động đúng.</p></details>
<p>4. So sánh nào hợp lý? A. Dự báo và lượt đến quan sát theo giây. B. Trung bình giờ với giây đông nhất. C. Lượt ghi thành công với mọi lượt đọc trang.</p>
<details><summary>Đáp án</summary><p>A dùng cùng đại lượng. B trộn khoảng đo. C trộn hai thao tác và kết quả khác nhau.</p></details>

<h3>Trong buổi phỏng vấn</h3>
<p><strong>“Làm sao biết buổi diễn tập đáng công?”</strong></p>
<p>“Em sẽ chỉ ra quyết định nào đã đổi. Trong bài thử, tăng máy sớm vẫn còn 178 lượt bị từ chối. Bọn em đổi lịch làm nóng rồi chạy lại cùng lượt đến. Em cũng sẽ đưa kết quả đối soát đặt phòng trong phép thử ghi riêng.”</p>
<p><strong>“Nếu bên kinh doanh dời giờ mở sớm hơn thì sao?”</strong></p>
<p>“Em kiểm tra giờ công bố đường dẫn đầu tiên, đổi lịch chuẩn bị và kiểm lại mức sẵn sàng. Nếu không kịp, em đưa người quyết định hai phương án, giảm lượt vào hoặc dời giờ mở, kèm số đo để họ chọn.”</p>
<p>Hãy làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-7-quiz">bài kiểm tra Chương 3</a> trước khi sang phần thay đổi hệ thống đang phục vụ khách.</p>
`,
});
