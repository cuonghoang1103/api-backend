import { bai, code } from './s03-bai.mjs';

const example = `
checks = {"page": True, "login": False, "database": True}
missing = [name for name, passed in checks.items() if not passed]
print("hold" if missing else "open", missing)
`;

export default bai({
  title: "6.3 — Disaster recovery architectures: backup-restore, pilot light, warm standby, multi-site|||6.3 — Kiến trúc phục hồi thảm hoạ: sao lưu–phục hồi, pilot light, warm standby, nhiều vùng",
  slug: 'vhl-6-3-dr',
  description: "So bốn phương án phục hồi thảm hoạ bằng chi phí giả định, RPO và RTO. Kiểm tra phụ thuộc dùng chung trước khi chọn kiến trúc nhiều vùng.",
  file: 'dr.py',
  output: `
plan monthly loss_min outage_min
backup-restore 10 60 180
pilot-light 35 15 60
warm-standby 80 5 20
multi-site 160 1 3
target 60 180 backup-restore
target 15 60 pilot-light
target 5 30 warm-standby
target 1 5 multi-site
target 0 5 none
`,
  real: { en: code('python', example), vi: code('python', example) },
  en: `
<p class="lead">The booking team pays for a second region. During a rehearsal the first region disappears. The second region can serve the page and reach its database, but every login waits for an identity service in the missing region. Students still cannot book anything.</p>
<p>You will compare four recovery plans using a small worksheet, identify the shared dependency that makes a second region useless and decide what the team must prove before spending more money.</p>
<h3>What survives the loss of a region?</h3>
<p>Disaster recovery, or DR, is the work of bringing a service back after a failure too large for ordinary redundancy. A region here means a group of facilities that can fail together for the purpose of this exercise. Start by naming the failure. Losing one database machine and losing access to a whole region are different tests.</p>
<p>Draw the path a student needs to complete. Include the identity provider, name resolution, application, database, keys and the ability to change routing. A standby with encrypted data is of little use if the only way to retrieve the key has gone away.</p>
<pre><code class="language-text">Student → routing → login → booking service → database
              ↓        ↓         ↓              ↓
          alternate   shared   alternate     replica
                       ↑
                missing region</code></pre>
<p>For each dependency, ask what remains usable without the primary region. Then test the answer with the connection disabled in an isolated environment. A cached login can make the first test pass. Repeat with a new session and a user who has never opened the site.</p>
<h3>Four approaches in the AWS Well-Architected framework</h3>
<p>With <strong>backup and restore</strong>, keep copies outside the failure area and build or recover the service when needed. The team pays less for idle infrastructure in this example. It needs the deployment files, access credentials and enough capacity at the destination when the disaster occurs.</p>
<p>With <strong>pilot light</strong>, keep the essential core alive at the recovery site. The data store may already receive changes while most application machines are absent. Before serving a class you must start the remaining parts and prove that they can use the current data.</p>
<p>With <strong>warm standby</strong>, a smaller working service is already running. It can take some traffic and needs to grow for a full peak. Test what happens during the growth interval. A small standby that receives all traffic at once may fail before the extra machines are ready.</p>
<p>With <strong>multi-site active/active</strong>, more than one site serves users in normal operation. Losing a site shifts demand to the survivors. The hard question for bookings is how two active sites agree on the last seat. A shared writer can simplify that decision but may become the very dependency that takes both sites down.</p>
<p>These are ways to prepare the service, not guarantees of recovery time. Measure the recovery point and the time to complete a booking for your own design. A pilot light with well-tested automation may recover faster than a warm standby nobody has exercised recently.</p>
<h3>How much spare capacity is enough?</h3>
<p>Two active regions each serve 400 requests per second. Each can handle 500 at the chosen latency target. Losing one sends 800 to the survivor. It is short by 300 requests per second. If a waiting room admits only 500, the service survives but the line grows by 300 every second until demand falls or capacity arrives.</p>
<p>If the peak lasts ten seconds, the line grows by 3,000. At a later arrival rate of 350, the survivor has 150 places per second for the waiting group. It needs twenty more seconds to drain that line under those assumptions. Include the waiting time in the user-facing objective.</p>
<h3>Compare hypothetical plans</h3>
<p>Save the worksheet as <code>dr.py</code> and run it with Python 3. It uses fictional monthly cost units and hypothetical rehearsal results in minutes. They are not AWS prices or advertised recovery times. Each row gives one plan's cost, recoverable history gap and outage duration.</p>
<p>The function filters by both targets before choosing the least expensive eligible row. It returns no plan if the requirements cannot be met. I ran the worksheet with the following result.</p>

<!-- lab -->
<p>For a five-minute recovery point and thirty-minute recovery time, the first two plans fail the history requirement. Warm standby meets both with a gap of five and an outage of twenty. Multi-site also fits but costs twice as much in this worksheet. For the last target, even the most expensive row has a one-minute gap, so the answer is none.</p>
<p>The table lets you test a decision, not the resilience of an architecture. Replace the sample times with measured values from your own drills. Include the cost of the standby, copying data, monitoring, rehearsals and the staff time needed to keep the plan current.</p>
<h3>Putting it into a real system</h3>
<p>Before a rehearsal, give the driver a list of the essential checks. The following Python fragment uses results recorded by a test driver. Each entry stores the name of a dependency and whether the operation succeeded with the primary region unavailable.</p>
<!-- real -->
<p>The example reports the missing login path. A page check alone would have passed. In a real drill, replace the sample values with an independent login, a test booking and a read of its confirmation. Record which region answered and whether the old writer was isolated.</p>
<p>Test the return journey as well. If the recovered site has accepted new bookings, the old site may no longer be current. Rebuild or reconcile it before moving traffic back. Agree who can authorise the return and keep the working site available until the checks finish.</p>
<h3>Common mistakes</h3>
<p>A team chooses the cheapest option that meets the RTO and forgets the recovery point. A fast return with an hour of missing bookings can be unacceptable. Ask the business owner to sign off on both measurements.</p>
<p>Another team counts two copies in different regions as independent. Both use the same control service, identity provider and deployment credentials. Follow the dependencies behind the first visible connection. Test whether a clean machine can obtain everything it needs when the usual administration path is unavailable.</p>
<h3>When volume grows tenfold</h3>
<p>At a larger scale, one service may need a different plan for each journey. Keep booking and payment recovery tightly coordinated. A public catalogue may be able to serve a dated copy while search and reporting are rebuilt. Check the recovery order against actual dependencies.</p>
<h3>Abuse and defence</h3>
<p>The recovery site can become an easier way into the service if its permissions and controls are out of date. Apply the same access checks and audit requirements to both sites. Test a new account and a revoked account during the drill. A successful login for a revoked user is a reason to stop.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which plan meets an RPO of fifteen minutes and an RTO of sixty at the lowest cost?</p>
<details><summary>See the result</summary><p>Pilot light costs 35 units. Its fifteen-minute gap and sixty-minute interruption meet both limits exactly. The cheaper row fails both.</p></details>
<p><strong>Advanced.</strong> The warm standby now needs thirty-five minutes to grow. Keep the target at five and thirty. What changes?</p>
<details><summary>One solution</summary><p>Replace the final value in the warm standby row with 35. The new result for target 5 30 is multi-site. Warm standby still meets the history target but misses the time target.</p></details>
<p><strong>LabFlow.</strong> Draw the dependencies for a new student signing in and booking a room. Identify the shared component most likely to prevent recovery. Suggest one rehearsal that would reveal the problem.</p>
<h3>Check your understanding</h3>
<p>1. Which plan starts from copies and rebuilds the service after failure? A. Warm standby. B. Backup and restore. C. Active/active.</p>
<details><summary>Answer</summary><p>B matches the described starting point. A already runs a smaller service and C already serves traffic at several sites.</p></details>
<p>2. What distinguishes warm standby from pilot light? A. A working smaller service. B. A different file extension. C. A guaranteed zero gap.</p>
<details><summary>Answer</summary><p>A describes operational readiness. B is irrelevant and C is not guaranteed by either approach.</p></details>
<p>3. Two regions share one login service. What should the team test? A. Only a cached session. B. Only database access. C. A fresh login during isolation.</p>
<details><summary>Answer</summary><p>C exercises the missing dependency. A can hide it and B never reaches the login step.</p></details>
<p>4. No plan meets both targets. What should the worksheet return? A. None. B. The cheapest plan. C. The largest plan.</p>
<details><summary>Answer</summary><p>A reports the gap honestly. B and C could select a plan that fails a requirement.</p></details>
<h3>At an interview</h3>
<p><strong>“Why pay for a warm standby?”</strong></p>
<p>“I'd compare the time to start the application with the time the business can accept. If a smaller live service lets us meet that target, I'd test its capacity while it grows and compare the cost with the other options.”</p>
<p><strong>“What is the first thing you'd test in a second region?”</strong></p>
<p>“I'd try a new login and a booking with the first region unavailable. I'd check that the recovery site can get its keys and that we have exactly one authority for the last seat.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a> you will time the drill and test a damaged backup.</p>
`,
  vi: `
<p class="lead">Đội đặt phòng trả tiền cho vùng thứ hai. Trong buổi diễn tập, vùng đầu biến mất. Vùng thứ hai vẫn trả trang và nối được cơ sở dữ liệu, nhưng mọi lượt đăng nhập đều đợi dịch vụ xác thực nằm ở vùng vừa mất. Sinh viên vẫn chẳng đặt được phòng.</p>
<p>Bạn sẽ so bốn phương án bằng bảng tính nhỏ, tìm phụ thuộc dùng chung khiến vùng thứ hai vô dụng và quyết định cần chứng minh điều gì trước khi chi thêm tiền.</p>
<h3>Mất một vùng thì còn gì?</h3>
<p>Phục hồi thảm hoạ (disaster recovery, DR) là đưa dịch vụ trở lại sau sự cố vượt quá khả năng dự phòng thường ngày. Trong bài này, vùng là nhóm cơ sở có thể cùng mất trong tình huống đang xét. Hãy gọi tên sự cố trước. Mất một máy cơ sở dữ liệu và mất đường vào cả vùng là hai phép thử khác nhau.</p>
<p>Vẽ đường sinh viên cần đi để đặt phòng. Tính cả xác thực, phân giải tên, ứng dụng, cơ sở dữ liệu, khoá và khả năng đổi đường truy cập. Bản sao có dữ liệu mã hoá chẳng giúp được mấy nếu nơi duy nhất lấy được khoá đã mất.</p>
<pre><code class="language-text">Sinh viên → định tuyến → đăng nhập → đặt phòng → cơ sở dữ liệu
                ↓           ↓           ↓             ↓
            đường khác    dùng chung   máy khác      bản sao
                            ↑
                         vùng đã mất</code></pre>
<p>Với mỗi phụ thuộc, hỏi điều gì còn dùng được khi thiếu vùng chính. Rồi thử ngắt đường ấy trong môi trường riêng. Phiên đăng nhập đã lưu có thể giúp lần đầu qua được. Thử lại với phiên mới và người chưa từng mở trang.</p>
<h3>Bốn mức trong AWS Well-Architected</h3>
<p>Với <strong>sao lưu và phục hồi</strong> (backup and restore), giữ bản sao ngoài phạm vi sự cố và dựng lại dịch vụ khi cần. Trong ví dụ này, đội ít phải trả tiền cho máy đang rảnh. Khi xảy ra sự cố, bạn cần tệp triển khai, quyền truy cập và đủ sức máy ở đích.</p>
<p>Với <strong>pilot light</strong>, giữ phần cốt lõi hoạt động ở nơi phục hồi. Kho dữ liệu có thể đã nhận thay đổi trong khi phần lớn máy ứng dụng chưa có. Trước khi phục vụ lớp học, bạn phải bật các phần còn lại rồi chứng minh chúng dùng được dữ liệu hiện tại.</p>
<p>Với <strong>warm standby</strong>, một bản thu nhỏ hoạt động được đã chạy sẵn. Nó nhận được một phần tải và cần tăng máy để chịu cả đỉnh. Hãy thử khoảng thời gian tăng máy. Nếu đẩy mọi người sang ngay, bản nhỏ có thể hỏng trước lúc máy mới sẵn sàng.</p>
<p>Với <strong>multi-site active/active</strong>, nhiều nơi cùng phục vụ khách trong ngày thường. Mất một nơi thì tải chuyển sang các nơi còn lại. Câu khó của đặt phòng là hai nơi cùng chạy sẽ thống nhất ghế cuối thế nào. Dùng chung một nơi ghi giúp quyết định đơn giản hơn nhưng chính chỗ ấy có thể kéo cả hai nơi xuống.</p>
<p>Đây là các cách chuẩn bị, mỗi cách vẫn cần đo thời gian phục hồi thực tế. Hãy đo mốc dữ liệu và giờ hoàn tất lượt đặt với thiết kế của bạn. Pilot light có tự động hoá đã thử kỹ có thể phục hồi nhanh hơn warm standby lâu rồi chưa diễn tập.</p>
<h3>Chừa bao nhiêu sức thì đủ?</h3>
<p>Hai vùng đang phục vụ, mỗi vùng nhận 400 lượt mỗi giây, chịu được 500 ở độ trễ mục tiêu. Mất một vùng thì nơi còn lại nhận 800, thiếu 300 mỗi giây. Nếu phòng chờ chỉ cho vào 500, dịch vụ vẫn sống nhưng hàng dài thêm 300 người mỗi giây tới khi tải giảm hoặc có máy mới.</p>
<p>Đỉnh kéo dài mười giây thì thêm 3.000 người chờ. Sau đó lượt đến giảm còn 350, nơi đang chạy còn sức cho 150 người trong hàng mỗi giây. Cần thêm hai mươi giây để rút hết theo giả định ấy. Tính cả lúc chờ vào mục tiêu người dùng cảm nhận.</p>
<h3>So các phương án giả định</h3>
<p>Lưu bảng tính thành <code>dr.py</code> và chạy bằng Python 3. Chi phí theo tháng dùng đơn vị giả định, kết quả diễn tập cũng giả định và tính bằng phút. Những con số này không phải giá hay cam kết phục hồi của AWS. Mỗi dòng cho biết chi phí, khoảng lùi dữ liệu và thời gian gián đoạn.</p>
<p>Hàm lọc theo cả hai mục tiêu rồi chọn dòng rẻ nhất còn lại. Nếu chẳng có phương án nào đạt thì trả về không có. Mình chạy được kết quả sau.</p>

<!-- lab -->
<p>Với điểm phục hồi năm phút và thời gian phục hồi ba mươi phút, hai phương án đầu trượt yêu cầu về lịch sử. Warm standby đạt cả hai với khoảng lùi năm phút và gián đoạn hai mươi phút. Multi-site cũng đạt nhưng trong bảng này tốn gấp đôi. Với mục tiêu cuối, ngay dòng đắt nhất vẫn lùi một phút nên không có phương án phù hợp.</p>
<p>Bảng giúp thử cách quyết định. Muốn biết kiến trúc chịu được gì, hãy thay thời gian mẫu bằng số đo diễn tập. Tính cả chi phí máy chờ, sao chép dữ liệu, theo dõi, diễn tập và công giữ kế hoạch luôn cập nhật.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Trước khi diễn tập, đưa danh sách kiểm tra thiết yếu cho chương trình chạy thử. Đoạn Python sau dùng kết quả mà bên chạy thử ghi lại. Mỗi mục có tên phụ thuộc và kết quả khi vùng chính không dùng được.</p>
<!-- real -->
<p>Ví dụ báo thiếu đường đăng nhập. Chỉ kiểm trang thì đã qua. Trong buổi thật, thay giá trị mẫu bằng một lần đăng nhập độc lập, một lượt đặt thử và lần đọc xác nhận. Ghi vùng nào trả lời và máy ghi cũ có bị cô lập chưa.</p>
<p>Thử cả đường về. Nếu nơi phục hồi đã nhận lượt đặt mới, nơi cũ có thể đã lạc hậu. Dựng lại hoặc đối soát trước khi chuyển khách về. Thống nhất ai duyệt và giữ nơi đang chạy tới lúc kiểm xong.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chọn phương án rẻ nhất đạt RTO rồi quên điểm phục hồi. Mở lại nhanh mà mất một giờ đặt phòng có thể vượt sức chịu của nghiệp vụ. Nhờ người phụ trách xác nhận cả hai số.</p>
<p>Đội khác coi hai bản ở hai vùng là độc lập. Cả hai dùng chung nơi điều khiển, xác thực và thông tin triển khai. Lần theo phụ thuộc phía sau kết nối đầu tiên. Thử xem máy mới có lấy được mọi thứ cần thiết khi đường quản trị thường ngày biến mất không.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Hệ thống lớn có thể cần kế hoạch riêng theo hành trình. Phục hồi đặt phòng và thanh toán phải phối hợp chặt. Danh mục công khai có thể dùng bản có ghi giờ cập nhật trong lúc dựng lại tìm kiếm và báo cáo. Kiểm thứ tự phục hồi theo phụ thuộc thật.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Nơi dự phòng có thể thành đường vào dễ hơn nếu quyền và kiểm soát lạc hậu. Dùng cùng yêu cầu kiểm quyền và nhật ký ở hai nơi. Thử tài khoản mới lẫn tài khoản đã thu hồi trong buổi diễn tập. Tài khoản đã thu hồi mà đăng nhập được là lý do dừng.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Phương án nào đạt RPO mười lăm phút và RTO sáu mươi phút với chi phí thấp nhất?</p>
<details><summary>Xem kết quả</summary><p>Pilot light giá 35 đơn vị. Khoảng lùi mười lăm phút và gián đoạn sáu mươi phút vừa đúng hai mức. Dòng rẻ hơn trượt cả hai.</p></details>
<p><strong>Nâng cao.</strong> Warm standby giờ cần ba mươi lăm phút để tăng máy. Giữ mục tiêu năm và ba mươi phút. Điều gì đổi?</p>
<details><summary>Xem cách làm</summary><p>Thay giá trị cuối dòng warm standby bằng 35. Kết quả target 5 30 thành multi-site. Warm standby vẫn đạt yêu cầu lịch sử nhưng trượt thời gian.</p></details>
<p><strong>Áp vào LabFlow.</strong> Vẽ phụ thuộc của sinh viên mới đăng nhập và đặt phòng. Chọn thành phần chung dễ làm hỏng việc phục hồi nhất. Gợi ý là thiết kế một buổi thử làm lộ đúng vấn đề đó.</p>
<h3>Tự kiểm tra</h3>
<p>1. Phương án nào dựng lại dịch vụ từ bản sao sau sự cố? A. Warm standby. B. Sao lưu và phục hồi. C. Active/active.</p>
<details><summary>Đáp án</summary><p>B đúng điểm xuất phát. A đã chạy bản nhỏ, C đã có nhiều nơi phục vụ.</p></details>
<p>2. Warm standby khác pilot light ở đâu? A. Có dịch vụ nhỏ hoạt động được. B. Đuôi tệp khác. C. Bảo đảm không mất dữ liệu.</p>
<details><summary>Đáp án</summary><p>A mô tả mức sẵn sàng. B không liên quan, C không được bảo đảm bởi cả hai cách.</p></details>
<p>3. Hai vùng dùng chung đăng nhập. Thử gì? A. Chỉ phiên đã lưu. B. Chỉ cơ sở dữ liệu. C. Đăng nhập mới lúc cô lập.</p>
<details><summary>Đáp án</summary><p>C đi qua phụ thuộc bị mất. A có thể che lỗi, B chưa qua bước đăng nhập.</p></details>
<p>4. Chẳng phương án nào đạt cả hai mục tiêu. Bảng trả gì? A. Không có. B. Dòng rẻ nhất. C. Dòng lớn nhất.</p>
<details><summary>Đáp án</summary><p>A phản ánh đúng phần thiếu. B và C có thể chọn phương án trượt yêu cầu.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Vì sao trả tiền cho warm standby?”</strong></p>
<p>“Em so thời gian khởi động ứng dụng với mức nghiệp vụ chịu được. Nếu bản nhỏ chạy sẵn giúp đạt mục tiêu, em sẽ thử sức chịu lúc tăng máy rồi so chi phí với các cách còn lại.”</p>
<p><strong>“Em thử gì đầu tiên ở vùng thứ hai?”</strong></p>
<p>“Em đăng nhập mới rồi đặt phòng khi vùng đầu không dùng được. Em kiểm nơi phục hồi có lấy được khoá và chỉ có một nơi quyết định ghế cuối.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>, bạn sẽ bấm giờ diễn tập và thử bản sao lưu hỏng.</p>
`,
});
