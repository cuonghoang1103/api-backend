import { bai, code } from './s03-bai.mjs';

const example = `
SELECT d.service, d.version, s.end_date, d.owner,
       s.end_date - 56 AS latest_start
FROM deployed_components d
LEFT JOIN support_calendar s
  ON s.product = d.product AND s.version = d.version
ORDER BY s.end_date NULLS FIRST;
`;

export default bai({
  title: "10.1 — Software lifecycles: end-of-life dates for Node, PostgreSQL, Ubuntu and Redis|||10.1 — Vòng đời phần mềm: ngày hết hỗ trợ của Node, PostgreSQL, Ubuntu và Redis",
  slug: 'vhl-10-1-vong-doi',
  description: "Dùng ngày hết hỗ trợ để lập lịch nâng cấp, kiểm lại nguồn chính thức và phân biệt nhánh mới với nhánh còn được bảo trì lâu hơn.",
  file: 'vong-doi.py',
  output: `
api node 22 120 180d
worker node 24 486 later
db postgres 14 -49 expired
reports postgres 15 315 365d
cache redis 8.2 1340 later
proxy nginx 1.27 -555 expired
host ubuntu 24.04 882 later
job python 3.10 -91 expired
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A team plans to upgrade its database after the next registration period. The engineer preparing the plan checks the installed version and finds PostgreSQL 14. The service is running well. The support period has already ended, and the team has built its next rehearsal on an unsupported major version.</p>
<p>You will turn an inventory into a calendar, identify work that is already overdue and decide when to start testing a replacement. You will also learn how to verify dates that can change after a lesson is published.</p>
<h3>Three dates that people confuse</h3>
<p>A release date tells you when a version became available. A support date tells you how long a maintainer expects to provide updates for a particular branch. An internal migration deadline is the date by which your own team needs to finish moving.</p>
<p>End of life, or EOL, is the end of the stated support period. The software can continue to run. The danger is that a new security fix may no longer be supplied for that branch. Check the exact product, distribution and support agreement. A vendor may maintain a package separately from the upstream project.</p>
<pre><code class="language-text">inventory → support deadline → rehearsal → rollout → verify
                              ↑                     ↓
                         time to retry       retire old build</code></pre>
<p>Long-term support, or LTS, describes a release line with a defined support policy. The word alone is not enough to plan an upgrade. Check the dates and the type of support. For Ubuntu, standard support and optional extended maintenance are different commitments.</p>
<h3>Snapshot checked on 31 December 2026</h3>
<p>The dates below come from the course editor's check of endoflife.date on the morning of 31 December 2026. They are a snapshot for this exercise. Check the project or vendor's official schedule again before making a decision. Dates are written day, month, year.</p>
<pre><code class="language-text">Node.js         20  30/04/2026     22  30/04/2027
                24  30/04/2028     25  01/06/2026
                26  30/04/2029
PostgreSQL      13  13/11/2025     14  12/11/2026
                15  11/11/2027     16  09/11/2028
                17  08/11/2029     18  14/11/2030
                19  19/11/2031
Ubuntu          24.04 LTS  31/05/2029  26.04 LTS  29/05/2031
                25.10      09/07/2026
Redis           8.0  01/12/2026    8.2  01/09/2030
                8.4  10/08/2026    8.6  25/11/2026
nginx           1.27  24/06/2025
Python          3.10  01/10/2026</code></pre>
<p>Node.js 24 entered LTS on 28 October 2025 and 26 on 28 October 2026. Node.js 25 was not an LTS line. PostgreSQL 19 was released on 19 November 2026. PostgreSQL 14 had already reached the end of support by the snapshot date.</p>
<p>The Redis dates are a particularly useful example. The newer 8.6 branch ended support in November 2026, while 8.2 has a date in September 2030. The number alone cannot tell you how long a branch is maintained. For nginx, the stable branch in this snapshot is 1.30 and the mainline branch is 1.31. The earlier configuration check used nginx 1.27. For a fresh Docker exercise use nginx:1.30-alpine. Do not use its version as a recommendation for deployment.</p>
<h3>Verify on the official schedule</h3>
<p>Look up the release schedule at nodejs.org and the versioning policy at postgresql.org. Check the Ubuntu release cycle at ubuntu.com and the Redis release and support information at redis.io. For nginx, compare the stable and mainline listings at nginx.org. For Python, check the version status at devguide.python.org.</p>
<p>Record the precise branch, the source, the date checked and who will check again. If two sources differ, ask which one applies to the package you actually run. Keep the uncertainty visible rather than silently choosing the more convenient date.</p>
<h3>Run a calendar for a fictional fleet</h3>
<p>The Python script takes a date as its argument. It compares each inventory entry with the snapshot and prints the days remaining. Negative means overdue. The 90, 180 and 365 day groups are mutually exclusive, with each item placed in the earliest applicable group.</p>
<p>Save the code as <code>vong-doi.py</code> and run the command below.</p>
<!-- lab -->
<p>At the end of 2026 the API has 120 days remaining, so it belongs in the 180-day group. The reporting database has 315 days and falls in the 365-day group. The old database is 49 days beyond support. The proxy and Python job are overdue too. No item falls in the first 90-day group for this input.</p>
<p>A missing branch gives a review result. It should never silently acquire a date from a nearby version. Rerun with a different date to see which tasks move into the next planning window.</p>
<h3>Putting it into a real system</h3>
<p>An inventory needs a record for the running build, the intended replacement, the owner and the latest safe start. This example uses a reviewed support table and an internal list of running components.</p>
<!-- real -->
<p>Suppose the team needs four weeks for testing, two for staging and two for a retry. Eight weeks is 56 days. For Node.js 22, counting back from 30 April 2027 gives 5 March 2027. If registration prevents changes for another two weeks, move the start earlier. A 120-day warning is useful only if someone turns it into scheduled work.</p>
<p>For the annual review, include base images, background jobs and developer tools that produce deployment artifacts. Compare the inventory with actual running versions. Verify the last old machine has been replaced before marking an upgrade complete.</p>
<p><strong>Make the calendar useful at the beginning of each month.</strong> Start with the overdue items. Ask who can replace them and what support is available in the meantime. For an old database, the first task may be to reproduce the upgrade on a restored copy. For an unused proxy, it may be to remove the service after proving that no traffic reaches it.</p>
<p>Next, look at the upcoming deadlines and the order in which the work needs to happen. If the reporting service cannot use a new database driver until the runtime changes, put that runtime test first. A dependency can move a task forward by months even when its own support period is long.</p>
<p>Finally, check the list of unknown branches. A missing date can be more urgent than a known deadline. Confirm the product and support arrangement, record the source and add the reviewed date to the table. The next calendar run can then place the item in a planning group.</p>
<p>When reviewing an old lesson, look at the date of the experiment as well as the version. A successful test on PostgreSQL 14 can still teach a valid principle about locks. It does not extend the support period of that branch. Repeat the test on the version selected for the next deployment.</p>
<h3>Common mistakes</h3>
<p>A team upgrades to the newest major version without checking support duration or dependency compatibility. It may trade a stable migration window for another deadline. Choose a supported branch that has enough time left for the team's next cycle.</p>
<p>Another team assumes the database version in the deployment file is the live version. An older machine may still serve a reporting job. Check the actual endpoint and include machines that are usually stopped.</p>
<h3>When volume grows tenfold</h3>
<p>Give each service a named owner and keep the support table in one place. Compare the earliest deadline across each dependency chain. A database upgrade can depend on a driver change, an operating system image and a maintenance window shared with other teams.</p>
<h3>Abuse and defence</h3>
<p>An abandoned development image can keep an unsupported runtime available to users long after the main service has moved. Restrict access, retire unused images and monitor exceptions. A temporary waiver needs a review date and a tested protective measure.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What happens to Node.js 22 on 1 February 2027?</p>
<details><summary>Show the calculation</summary><p>Run the script with 2027-02-01. There are 88 days to 30 April, so the API moves from the 180-day group to the 90-day group.</p></details>
<p><strong>Advanced.</strong> Add a worker using Redis 8.6 and compare it with the cache on 8.2.</p>
<details><summary>One solution</summary><p>Add a fleet tuple with product redis and version 8.6. At the snapshot date the new row is 36 days overdue. The cache on 8.2 still has 1,340 days. Verify both dates before planning a migration.</p></details>
<p><strong>LabFlow.</strong> Make a twelve-month calendar for the API, database and worker. Include preparation time, a retry window and evidence that each remaining old build has been retired.</p>
<h3>Check your understanding</h3>
<p>1. What does EOL indicate? A. The branch's support period has ended. B. The process stops immediately. C. All data disappears.</p>
<details><summary>Answer</summary><p>A describes the policy. B and C confuse support with runtime behaviour.</p></details>
<p>2. Which Redis branch has the later date here? A. 8.6. B. 8.2. C. Both end together.</p>
<details><summary>Answer</summary><p>B reaches September 2030. A ended in November 2026, so C is false.</p></details>
<p>3. Which deadline should drive the start of a migration? A. The release announcement alone. B. The next meeting. C. The support date minus preparation time.</p>
<details><summary>Answer</summary><p>C leaves room for work and retries. A and B do not account for the time required.</p></details>
<p>4. A branch is missing from the table. What should happen? A. Review it. B. Assume unlimited support. C. Copy the next branch's date.</p>
<details><summary>Answer</summary><p>A makes the uncertainty visible. B and C invent a schedule.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you keep a fleet supported?”</strong></p>
<p>“I'd compare running versions with a reviewed support calendar and assign each deadline to an owner. I'd work backwards from the deadline to reserve testing and a second attempt.”</p>
<p><strong>“Would you choose the newest release?”</strong></p>
<p>“I'd compare its support period and the compatibility of our dependencies. The Redis example shows why I'd check the actual dates before looking at the version numbers.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">Lesson 10.2</a> upgrades the database from PostgreSQL 14 to 18.</p>
`,
  vi: `
<p class="lead">Đội bạn định nâng cơ sở dữ liệu sau đợt đăng ký tiếp theo. Người lập kế hoạch kiểm phiên bản đang cài và thấy PostgreSQL 14. Dịch vụ vẫn chạy tốt. Thời hạn hỗ trợ đã hết, vậy mà buổi diễn tập tới lại được dựng trên bản ấy.</p>
<p>Bạn sẽ biến danh sách phần mềm thành lịch, tìm việc đã quá hạn và tính ngày bắt đầu thử bản thay thế. Bạn cũng sẽ biết cách kiểm lại số liệu có thể đổi sau ngày bài viết lên web.</p>
<h3>Ba mốc dễ nhầm</h3>
<p>Ngày phát hành cho biết lúc phiên bản xuất hiện. Ngày hết hỗ trợ cho biết tới khi nào bên bảo trì dự kiến còn cung cấp cập nhật cho nhánh đó. Hạn chuyển nội bộ là lúc đội bạn cần làm xong.</p>
<p>Hết vòng đời (end of life, EOL) là hết khoảng hỗ trợ đã công bố. Phần mềm vẫn có thể chạy. Rủi ro là bản vá bảo mật mới có thể không còn được cung cấp cho nhánh ấy. Xem đúng sản phẩm, bản phân phối và thoả thuận hỗ trợ. Nhà cung cấp có thể duy trì gói riêng ngoài dự án gốc.</p>
<pre><code class="language-text">danh mục → hạn hỗ trợ → diễn tập → triển khai → kiểm
                         ↑                       ↓
                   giờ thử lại             cho bản cũ nghỉ</code></pre>
<p>Hỗ trợ dài hạn (long-term support, LTS) chỉ nhánh phát hành có chính sách hỗ trợ xác định. Chỉ thấy chữ LTS thì chưa đủ để lên lịch. Xem ngày và loại hỗ trợ. Với Ubuntu, hỗ trợ tiêu chuẩn và bảo trì mở rộng tuỳ chọn là hai cam kết khác nhau.</p>
<h3>Bảng tra sáng 31/12/2026</h3>
<p>Các ngày dưới đây do người biên soạn tra trên endoflife.date sáng 31/12/2026. Đây là ảnh chụp tại thời điểm ấy. Trước khi quyết định, tra lại lịch chính thức của dự án hoặc nhà cung cấp vì ngày có thể đổi. Các mốc ghi theo ngày, tháng, năm.</p>
<pre><code class="language-text">Node.js         20  30/04/2026     22  30/04/2027
                24  30/04/2028     25  01/06/2026
                26  30/04/2029
PostgreSQL      13  13/11/2025     14  12/11/2026
                15  11/11/2027     16  09/11/2028
                17  08/11/2029     18  14/11/2030
                19  19/11/2031
Ubuntu          24.04 LTS  31/05/2029  26.04 LTS  29/05/2031
                25.10      09/07/2026
Redis           8.0  01/12/2026    8.2  01/09/2030
                8.4  10/08/2026    8.6  25/11/2026
nginx           1.27  24/06/2025
Python          3.10  01/10/2026</code></pre>
<p>Node.js 24 vào LTS từ 28/10/2025, bản 26 từ 28/10/2026. Node.js 25 không phải nhánh LTS. PostgreSQL 19 ra ngày 19/11/2026. Tới ngày tra bảng, PostgreSQL 14 đã hết hỗ trợ.</p>
<p>Redis cho ví dụ rất rõ. Nhánh 8.6 mới hơn đã hết hỗ trợ tháng 11/2026, còn 8.2 có mốc tháng 9/2030. Chỉ nhìn số phiên bản thì không biết nhánh ấy được bảo trì bao lâu. Với nginx, nhánh ổn định lúc tra là 1.30, nhánh chính là 1.31. Lần kiểm cấu hình trước dùng nginx 1.27. Khi dựng lab Docker mới, dùng nginx:1.30-alpine. Đừng lấy phiên bản ấy làm lựa chọn triển khai.</p>
<h3>Kiểm lại lịch chính thức</h3>
<p>Xem lịch phát hành tại nodejs.org và chính sách phiên bản ở postgresql.org. Kiểm vòng đời Ubuntu tại ubuntu.com, thông tin phát hành và hỗ trợ Redis tại redis.io. Với nginx, đối chiếu hai nhánh tại nginx.org. Với Python, xem trạng thái phiên bản ở devguide.python.org.</p>
<p>Ghi đúng nhánh, nguồn, ngày tra và người sẽ tra lần sau. Nếu hai nguồn khác nhau, hỏi nguồn nào áp dụng cho gói đang chạy. Hãy ghi rõ chỗ chưa chắc thay vì âm thầm chọn ngày thuận tiện hơn.</p>
<h3>Chạy lịch cho đội máy giả định</h3>
<p>Mã Python nhận ngày làm tham số. Nó so từng mục với bảng ngày rồi in số ngày còn lại. Số âm là quá hạn. Ba nhóm 90, 180 và 365 ngày không chồng nhau, mỗi mục vào nhóm sớm nhất phù hợp.</p>
<p>Lưu mã thành <code>vong-doi.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Cuối năm 2026, API còn 120 ngày nên vào nhóm 180 ngày. Cơ sở dữ liệu báo cáo còn 315 ngày, thuộc nhóm 365. Cơ sở dữ liệu cũ quá hạn 49 ngày. Máy trung gian và việc Python cũng quá hạn. Với đầu vào này chưa có mục nào trong nhóm 90 ngày đầu.</p>
<p>Nhánh thiếu trong bảng cho kết quả cần rà. Đừng tự lấy ngày từ nhánh gần đó. Chạy lại với ngày khác để thấy việc nào chuyển sang khoảng lập kế hoạch tiếp theo.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Danh mục cần có bản đang chạy, bản dự kiến thay, người phụ trách và ngày muộn nhất nên bắt đầu. Ví dụ này dùng bảng hỗ trợ đã duyệt và danh sách thành phần đang chạy nội bộ.</p>
<!-- real -->
<p>Giả sử đội cần bốn tuần thử, hai tuần chạy thử trên môi trường gần thật và hai tuần để thử lại. Tám tuần bằng 56 ngày. Với Node.js 22, đếm ngược từ 30/04/2027 ra 05/03/2027. Nếu ngày đăng ký khiến bạn không được đổi trong hai tuần nữa, hãy bắt đầu sớm hơn. Cảnh báo trước 120 ngày chỉ có ích khi ai đó đưa việc vào lịch.</p>
<p>Khi rà cả năm, tính cả ảnh nền, công việc chạy nền và công cụ tạo sản phẩm triển khai. So danh mục với phiên bản thật. Xác nhận máy cũ cuối cùng đã được thay trước khi báo hoàn thành.</p>
<p><strong>Dùng lịch vào đầu mỗi tháng.</strong> Bắt đầu bằng việc quá hạn. Hỏi ai thay được và trong lúc chờ còn nguồn hỗ trợ nào. Với cơ sở dữ liệu cũ, có thể phải tập nâng trên bản phục hồi trước. Với máy trung gian bỏ không, có thể gỡ sau khi chứng minh không còn tải.</p>
<p>Tiếp theo, xem hạn sắp tới và thứ tự thực hiện. Nếu dịch vụ báo cáo chưa dùng được trình điều khiển mới cho tới lúc đổi môi trường chạy, hãy thử môi trường trước. Quan hệ phụ thuộc có thể kéo một việc lên sớm hàng tháng dù bản ấy còn được hỗ trợ lâu.</p>
<p>Cuối cùng, rà các nhánh chưa biết hạn. Xác minh sản phẩm và thoả thuận hỗ trợ, ghi nguồn rồi thêm ngày đã kiểm vào bảng. Lần chạy sau mới xếp được mục ấy vào nhóm kế hoạch.</p>
<p>Khi đọc lại bài cũ, xem ngày làm thí nghiệm cùng phiên bản. Phép thử trên PostgreSQL 14 vẫn có thể dạy đúng về khoá. Nó không kéo dài hạn hỗ trợ. Hãy thử lại trên bản định triển khai.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội nâng ngay lên bản lớn mới nhất mà chưa xem thời hạn hoặc khả năng tương thích của phụ thuộc. Họ có thể tự chuốc thêm một hạn chót. Chọn nhánh còn đủ thời gian cho chu kỳ nâng cấp tiếp theo.</p>
<p>Đội khác coi bản cơ sở dữ liệu trong tệp triển khai là bản đang chạy. Máy cũ có thể vẫn phục vụ báo cáo. Kiểm đúng địa chỉ đang dùng và tính cả máy thường tắt.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Giao mỗi dịch vụ một người phụ trách và giữ bảng hỗ trợ ở một nơi. So hạn sớm nhất trong từng chuỗi phụ thuộc. Nâng cơ sở dữ liệu có thể cần đổi thư viện kết nối, ảnh hệ điều hành và giờ bảo trì chung với đội khác.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Ảnh phát triển bị bỏ quên có thể để môi trường chạy hết hỗ trợ vẫn có người dùng được sau khi dịch vụ chính đã chuyển. Hạn chế quyền, cho ảnh không dùng nữa nghỉ và theo dõi ngoại lệ. Miễn tạm cần ngày xem lại và biện pháp bảo vệ đã thử.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Node.js 22 vào nhóm nào ngày 01/02/2027?</p>
<details><summary>Xem cách tính</summary><p>Chạy với 2027-02-01. Còn 88 ngày tới 30/4 nên API chuyển từ nhóm 180 sang nhóm 90 ngày.</p></details>
<p><strong>Nâng cao.</strong> Thêm worker Redis 8.6 rồi so với bộ đệm 8.2.</p>
<details><summary>Xem cách làm</summary><p>Thêm một mục fleet có sản phẩm redis và phiên bản 8.6. Tại ngày tra, mục mới quá hạn 36 ngày. Bộ đệm 8.2 còn 1.340 ngày. Kiểm cả hai mốc trước khi lập kế hoạch đổi.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lập lịch mười hai tháng cho API, cơ sở dữ liệu và worker. Ghi thời gian chuẩn bị, khoảng thử lại và bằng chứng mỗi bản cũ đã nghỉ.</p>
<h3>Tự kiểm tra</h3>
<p>1. EOL cho biết gì? A. Nhánh đã hết hỗ trợ. B. Tiến trình dừng ngay. C. Mất hết dữ liệu.</p>
<details><summary>Đáp án</summary><p>A mô tả chính sách hỗ trợ. B và C nhầm với hành vi lúc chạy.</p></details>
<p>2. Nhánh Redis nào có mốc muộn hơn trong bảng? A. 8.6. B. 8.2. C. Cùng ngày.</p>
<details><summary>Đáp án</summary><p>B tới tháng 9/2030. A hết tháng 11/2026 nên C sai.</p></details>
<p>3. Mốc nào quyết định lúc bắt đầu chuyển? A. Chỉ ngày công bố. B. Buổi họp tới. C. Hạn hỗ trợ trừ thời gian chuẩn bị.</p>
<details><summary>Đáp án</summary><p>C chừa giờ làm và thử lại. A và B bỏ qua thời gian cần thiết.</p></details>
<p>4. Thiếu nhánh trong bảng thì sao? A. Rà lại. B. Coi hỗ trợ vô hạn. C. Chép ngày nhánh kế.</p>
<details><summary>Đáp án</summary><p>A giữ chỗ chưa chắc để xử lý. B và C tự đặt lịch không có căn cứ.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em duy trì hỗ trợ cho cả đội máy thế nào?”</strong></p>
<p>“Em so phiên bản đang chạy với lịch đã kiểm, giao từng hạn cho người phụ trách. Em đếm ngược để chừa giờ thử và một lần làm lại.”</p>
<p><strong>“Em chọn bản mới nhất à?”</strong></p>
<p>“Em xem hạn hỗ trợ và khả năng tương thích của phụ thuộc. Ví dụ Redis cho thấy em cần xem ngày thật trước khi nhìn số phiên bản.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">Bài 10.2</a>, bạn sẽ nâng PostgreSQL 14 lên 18.</p>
`,
});
