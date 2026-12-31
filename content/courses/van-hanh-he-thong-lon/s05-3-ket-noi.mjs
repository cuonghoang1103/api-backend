import { bai, code } from './s03-bai.mjs';

const example = `
[databases]
labflow = host=127.0.0.1 port=5432 dbname=labflow

[pgbouncer]
pool_mode = transaction
max_client_conn = 300
default_pool_size = 20
reserve_pool_size = 0
`;

export default bai({
  title: "5.3 — Connections at scale: max_connections, PgBouncer modes and connection storms|||5.3 — Kết nối ở quy mô lớn: max_connections, chế độ PgBouncer và bão kết nối",
  slug: 'vhl-5-3-ket-noi',
  description: "Đo trần kết nối cho tài khoản ứng dụng, tính ngân sách theo số máy và thử cách chia sẻ kết nối trong chế độ transaction của PgBouncer.",
  file: 'ket-noi.sh',
  output: `
clients=1 ok
clients=6 ok
clients=9 ok
clients=10 rejected
admin=postgres
`,
  real: { en: code('ini', example), vi: code('ini', example) },
  en: `
<p class="lead">A new group of application machines comes online before registration. The old machines still serve requests, but the new ones cannot log in to PostgreSQL. A few minutes later the old machines begin losing connections too. The team added capacity to the application and accidentally exhausted the database.</p>
<p>You will calculate a connection budget for a rollout, reproduce the limit with pgbench and decide whether sharing database sessions through PgBouncer would help the workload.</p>
<h3>Count the connections nobody is using</h3>
<p>A connection pool keeps database sessions ready for application work. A request borrows a session and returns it when the work finishes. A pool may keep an idle session open for the next borrower. PostgreSQL still counts that session against its limit.</p>
<p>Think of a workshop with a fixed number of benches. A class that reserves ten benches and uses only two still prevents another class from using the other eight. The database sees the reservations even when the application reports little activity.</p>
<p>Start with the maximum number of processes that might run together. Six machines with four processes each and a pool limit of eight give 6 × 4 × 8 = 192 possible connections. During a release, another two machines bring the total to 256. If a background worker has a separate pool, count that separately.</p>
<pre><code class="language-text">Requests → app processes → local pools → database sessions
                           ↓              ↓
                      wait for loan    count all open sessions</code></pre>
<p>If the database allows 240 connections, reserve twenty for administration and recovery and another thirty for background work. That leaves 190 for the application. With eight machines and four processes per machine, a budget of five per process uses 160. Six per process would use 192, already above the allowance.</p>
<p>These are limits, so the actual count can be lower. Check the open sessions during startup as well as in steady operation. The <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL lesson on connection cost</a> explains what the database spends on each session.</p>
<h3>What happens when the whole fleet reconnects?</h3>
<p>A connection storm is a burst of new sessions arriving in a short interval. A database restart, a network interruption or a rollout can cause it. An application that opens a minimum of five sessions at startup can create hundreds of simultaneous connection attempts before a single student arrives.</p>
<p>Suppose 120 processes each open five connections. If they all start in one second, the database sees up to 600 attempts in that second. Spread startup over ten seconds and the average falls to sixty per second. The final count is still 600. Spreading helps with the burst, and the budget must still fit the steady count.</p>
<p>Keep the pool's minimum small enough for quiet periods. Set a deadline for waiting to borrow a connection. Record the number waiting, the time to borrow and the duration of each loan. If borrowers hold sessions while waiting for an email service, adding sessions may simply let more people wait for email.</p>
<h3>Bring the limit down to a count you can see</h3>
<p>The lab sets max_connections to twelve and reserves three for superusers. An ordinary role called app can read a small table. The test uses pgbench with one thread and a single transaction per client. The short sleep keeps the sessions overlapping. No benchmark score is needed.</p>
<p>Save the script as <code>ket-noi.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>One, six and nine clients connect. The tenth is rejected while an administrative connection still succeeds. The last line proves the test can still reach the database with the administrative role. It does not measure how quickly the database could process nine real bookings.</p>
<p>The script checks for a connection-limit error instead of counting any command failure as success. Different releases can phrase the message differently. The test runs each group separately, so the nine clients are gone before the next trial starts.</p>
<h3>Putting it into a real system</h3>
<p>PgBouncer sits between application clients and database sessions. In session mode a client keeps the same backend for its connection. In transaction mode the backend goes back to the pool at the end of a transaction. Several clients can take turns on a much smaller set of database connections.</p>
<p>This is a reference configuration for PgBouncer and was not run here. It assumes a local database, an existing authentication setup and one application role. The pool settings apply inside the existing configuration.</p>
<!-- real -->
<p>The client limit controls how many clients may connect to the pooler. The default pool size limits backend connections per database and user pair. Three active pairs with a size of twenty can require sixty backend sessions. Two poolers can double that number. Count the administrative and background sessions outside the pooler as well.</p>
<p>Check the pooler's SHOW POOLS output while sending a burst. Look for waiting clients and active servers. Compare those counts with pg_stat_activity on the database. A growing wait with all servers occupied is evidence to inspect the duration of the transactions before raising the limit.</p>
<p>Transaction mode changes what the client can assume. A session-level setting, temporary table or session advisory lock may belong to a different backend by the next transaction. Test the actual driver and its prepared statement behaviour with your pooler version. See <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a> for the pooling mechanisms.</p>
<p>For a first trial, run the same business request with and without the pooler. Log the number of open database sessions and the time spent waiting before the first statement. A smaller session count is useful only if the user still gets a decision in time.</p>
<h3>Common mistakes</h3>
<p>A team raises max_connections whenever a pool times out. If transactions are slow because many writers compete for one row, the change can add more contenders. Measure the time a session spends waiting for a lock and compare it with the time spent executing useful work.</p>
<p>Another team keeps a database connection while calling a payment provider. The provider slows down and the pool fills. Where the business operation allows it, finish the transaction before the external call and use a durable reference to resume afterwards.</p>
<h3>When the fleet grows tenfold</h3>
<p>At sixty machines a pool of eight per process can represent thousands of sessions. Set a fleet-wide budget and check it before changing the number of replicas. Test the simultaneous restart of a whole group. Include the old and new versions and the capacity of the pooler itself in the calculation.</p>
<h3>Abuse and defence</h3>
<p>A single account can consume shared capacity with long-running requests. Limit work per account, cap time spent waiting for a session and keep administrative access separate. Test that the application role cannot use reserved administrative slots. A pooler should accept connections only from authorised clients.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Set max_connections to thirteen with three reserved slots. Predict the result at ten clients.</p>
<details><summary>See the answer</summary><p>Thirteen minus three gives ten. Replace the value in the configuration line and run the same group sizes. All four should connect, assuming no other clients are present.</p></details>
<p><strong>Advanced.</strong> Keep twelve slots and reserve four. Add a group of eight clients. Which groups should fail?</p>
<details><summary>One solution</summary><p>Set superuser_reserved_connections to four and use the list 1 6 8 9 10. Eight is the last successful group. Nine and ten should be rejected. The administrative probe should still succeed.</p></details>
<p><strong>LabFlow.</strong> Count every pool in the application, including scheduled jobs. Prepare a budget for an overlapping release and a restart. Show the peak open sessions and the longest loan you observed.</p>
<h3>Check your understanding</h3>
<p>1. A pool has five idle sessions. How many count against PostgreSQL's limit? A. Zero. B. One. C. Five.</p>
<details><summary>Answer</summary><p>C counts open sessions. A counts only busy work. B treats a pool as a single connection.</p></details>
<p>2. Two machines run three processes each with a pool of four. What is the maximum? A. 24. B. 12. C. 8.</p>
<details><summary>Answer</summary><p>A multiplies all three factors. B omits one machine and C omits the processes.</p></details>
<p>3. When does transaction pooling normally release the backend? A. At login. B. At transaction end. C. At client shutdown only.</p>
<details><summary>Answer</summary><p>B is the transaction boundary. A comes before the work and C describes session pooling.</p></details>
<p>4. What does spreading a restart change? A. The burst rate. B. The final pool size. C. The database limit.</p>
<details><summary>Answer</summary><p>A changes arrivals over time. B and C remain configured as before.</p></details>
<h3>At an interview</h3>
<p><strong>“Why can more app machines cause database errors?”</strong></p>
<p>“Each process brings its own pool. I'd count the old and new processes together and leave room for jobs and administrators. Then I'd compare the budget with real sessions during startup.”</p>
<p><strong>“What would you measure before raising a pool limit?”</strong></p>
<p>“I'd measure how long callers wait to borrow a session and how long they keep it. If the loan includes a slow network call, I'd look at that code first. I'd also check the database has room for more connections.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Lesson 5.4</a> follows a session that has kept a pool busy for too long.</p>
`,
  vi: `
<p class="lead">Trước giờ đăng ký, đội bạn bật thêm một nhóm máy ứng dụng. Máy cũ vẫn phục vụ, máy mới lại không đăng nhập được vào PostgreSQL. Vài phút sau máy cũ cũng bắt đầu mất kết nối. Bạn vừa tăng sức ứng dụng mà lại dùng hết chỗ của cơ sở dữ liệu.</p>
<p>Bài này giúp bạn tính ngân sách kết nối khi thay bản, chạm giới hạn bằng pgbench và quyết định liệu chia sẻ phiên qua PgBouncer có ích cho công việc của mình không.</p>
<h3>Đếm cả kết nối chẳng ai dùng</h3>
<p>Nhóm kết nối (connection pool) giữ sẵn phiên cơ sở dữ liệu cho ứng dụng. Yêu cầu mượn một phiên rồi trả lại khi xong. Nhóm có thể giữ phiên rảnh để người kế tiếp mượn. PostgreSQL vẫn tính phiên ấy vào giới hạn.</p>
<p>Hình dung phòng thực hành có số bàn cố định. Một lớp đặt mười bàn rồi chỉ dùng hai thì lớp khác vẫn không dùng được tám bàn kia. Cơ sở dữ liệu thấy số bàn đã đặt dù ứng dụng báo rất ít việc.</p>
<p>Bắt đầu từ số tiến trình tối đa có thể chạy cùng lúc. Sáu máy, mỗi máy bốn tiến trình, mỗi nhóm tối đa tám kết nối, vậy có 6 × 4 × 8 = 192 kết nối. Lúc phát hành thêm hai máy thì tổng lên 256. Worker có nhóm riêng thì tính thêm.</p>
<pre><code class="language-text">Yêu cầu → tiến trình → nhóm kết nối → phiên cơ sở dữ liệu
                            ↓               ↓
                        đợi mượn       đếm cả phiên rảnh</code></pre>
<p>Nếu cơ sở dữ liệu cho phép 240 kết nối, chừa hai mươi cho quản trị và phục hồi, ba mươi cho việc nền. Còn 190 cho ứng dụng. Tám máy, mỗi máy bốn tiến trình, cấp năm cho mỗi tiến trình thì dùng 160. Cấp sáu sẽ cần 192, đã vượt phần được phép.</p>
<p>Đó là các mức tối đa nên số thật có thể thấp hơn. Xem số phiên mở lúc khởi động và lúc chạy ổn định. Chi phí từng phiên đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1</a>.</p>
<h3>Khi cả đội máy cùng nối lại</h3>
<p>Bão kết nối (connection storm) là một đợt mở phiên mới dồn trong thời gian ngắn. Cơ sở dữ liệu khởi động lại, mạng gián đoạn hoặc thay bản đều có thể gây ra. Ứng dụng mở tối thiểu năm phiên lúc bật máy có thể tạo hàng trăm lượt nối cùng lúc trước khi sinh viên đầu tiên tới.</p>
<p>Giả sử 120 tiến trình mở năm kết nối mỗi tiến trình. Khởi động cùng một giây thì có tới 600 lượt nối trong giây ấy. Rải trong mười giây thì trung bình còn sáu mươi lượt mỗi giây. Số cuối vẫn là 600. Rải giờ giúp giảm đỉnh, còn ngân sách vẫn phải đủ cho số phiên giữ lại.</p>
<p>Đặt mức tối thiểu đủ nhỏ cho lúc vắng. Giới hạn thời gian đợi mượn kết nối. Ghi số người đang đợi, thời gian mượn được và thời gian giữ mỗi phiên. Nếu bên mượn giữ phiên trong lúc đợi gửi thư, thêm kết nối có khi chỉ giúp thêm người đứng chờ thư.</p>
<h3>Hạ trần xuống mức đếm được</h3>
<p>Lab đặt max_connections bằng mười hai và dành ba chỗ cho tài khoản quản trị cao nhất. Vai thường tên app được đọc một bảng nhỏ. Pgbench dùng một luồng, mỗi khách một giao dịch. Lệnh đợi ngắn giúp các phiên chồng lên nhau. Ta chỉ cần biết có nối được không.</p>
<p>Lưu mã vào tệp <code>ket-noi.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Một, sáu và chín khách kết nối được. Khách thứ mười bị từ chối trong khi tài khoản quản trị vẫn vào được. Dòng cuối chứng minh còn đường quản trị. Từ đây chưa thể biết máy xử lý chín lượt đặt thật nhanh tới đâu.</p>
<p>Mã kiểm đúng lỗi giới hạn kết nối thay vì coi mọi lỗi chạy lệnh là đạt. Các phiên bản có thể diễn đạt lỗi khác nhau. Mỗi nhóm chạy riêng nên chín khách đã rời đi trước lần thử kế tiếp.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>PgBouncer đứng giữa ứng dụng và phiên cơ sở dữ liệu. Ở chế độ session, khách giữ cùng phiên phía sau suốt kết nối. Ở chế độ transaction, phiên được trả về nhóm khi giao dịch kết thúc. Nhiều khách có thể thay nhau dùng số phiên ít hơn nhiều.</p>
<p>Đây là cấu hình PgBouncer tham khảo, chưa chạy ở đây. Ví dụ giả định cơ sở dữ liệu cục bộ, đã có phần xác thực và một vai ứng dụng. Đặt các thiết lập vào cấu hình hiện có.</p>
<!-- real -->
<p>Trần khách cho biết bao nhiêu khách được nối tới bộ gom. Kích thước nhóm mặc định giới hạn kết nối phía sau theo từng cặp cơ sở dữ liệu và người dùng. Ba cặp hoạt động, mỗi cặp hai mươi, có thể cần sáu mươi phiên. Hai bộ gom có thể nhân đôi số ấy. Tính cả phiên quản trị và việc nền đi ngoài bộ gom.</p>
<p>Xem kết quả SHOW POOLS trong lúc gửi dồn. Tìm khách đang chờ và máy chủ đang bận. So với pg_stat_activity ở cơ sở dữ liệu. Nếu hàng chờ tăng trong lúc mọi phiên đều bận, hãy xem thời gian giao dịch trước khi nâng trần.</p>
<p>Chế độ transaction thay đổi điều bên gọi có thể trông đợi. Thiết lập theo phiên, bảng tạm hay khoá tư vấn theo phiên có thể thuộc máy khác khi tới giao dịch sau. Thử đúng thư viện kết nối và cách nó dùng câu lệnh chuẩn bị sẵn với bản PgBouncer đang dùng. Phần cơ chế đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>.</p>
<p>Lần thử đầu, chạy cùng thao tác nghiệp vụ khi có và khi chưa có bộ gom. Ghi số phiên mở và thời gian chờ trước câu lệnh đầu. Giảm số phiên chỉ có ích nếu khách vẫn nhận quyết định đúng hạn.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội cứ thấy hết giờ đợi mượn là tăng max_connections. Nếu giao dịch chậm vì nhiều người tranh một dòng, thay đổi ấy có thể làm thêm người tranh. Đo thời gian đợi khoá rồi so với lúc thực sự làm việc.</p>
<p>Đội khác giữ kết nối trong lúc gọi bên thanh toán. Bên đó chậm thì nhóm đầy. Khi nghiệp vụ cho phép, kết thúc giao dịch trước lúc gọi ngoài rồi dùng mã đã lưu bền vững để tiếp tục.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Sáu mươi máy, mỗi tiến trình giữ tám kết nối, có thể lên tới hàng nghìn phiên. Đặt ngân sách toàn cụm và kiểm trước khi đổi số máy. Thử khởi động lại cả nhóm cùng lúc. Tính cả bản cũ, bản mới và sức chịu của chính bộ gom.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Một tài khoản có thể chiếm tài nguyên chung bằng yêu cầu chạy lâu. Giới hạn việc theo tài khoản, đặt hạn đợi phiên và giữ riêng đường quản trị. Thử xem vai ứng dụng có dùng được chỗ dành cho quản trị không. Bộ gom chỉ nên nhận kết nối từ bên được phép.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Đặt max_connections bằng mười ba, giữ ba chỗ dự phòng. Dự đoán lần mười khách.</p>
<details><summary>Xem kết quả</summary><p>Mười ba trừ ba còn mười. Đổi giá trị cấu hình rồi chạy cùng các nhóm. Cả bốn nhóm đều có thể nối nếu không có khách khác.</p></details>
<p><strong>Nâng cao.</strong> Giữ mười hai chỗ, dành riêng bốn. Thêm nhóm tám khách. Nhóm nào lỗi?</p>
<details><summary>Xem cách làm</summary><p>Đặt superuser_reserved_connections bằng bốn rồi dùng danh sách 1 6 8 9 10. Tám là nhóm cuối qua được. Chín và mười bị từ chối. Phép kiểm quản trị vẫn thành công.</p></details>
<p><strong>Áp vào LabFlow.</strong> Đếm mọi nhóm kết nối, kể cả việc đặt lịch. Lập ngân sách lúc hai bản chạy chồng và lúc khởi động lại. Ghi đỉnh số phiên mở và lần mượn lâu nhất.</p>
<h3>Tự kiểm tra</h3>
<p>1. Nhóm có năm phiên rảnh. Bao nhiêu phiên tính vào trần? A. Không. B. Một. C. Năm.</p>
<details><summary>Đáp án</summary><p>C đếm phiên mở. A chỉ đếm việc bận. B coi cả nhóm là một kết nối.</p></details>
<p>2. Hai máy, mỗi máy ba tiến trình, nhóm có bốn kết nối. Tối đa bao nhiêu? A. 24. B. 12. C. 8.</p>
<details><summary>Đáp án</summary><p>A nhân cả ba số. B bỏ một máy, C bỏ số tiến trình.</p></details>
<p>3. Chế độ transaction thường trả phiên lúc nào? A. Lúc đăng nhập. B. Khi giao dịch kết thúc. C. Chỉ khi khách ngắt.</p>
<details><summary>Đáp án</summary><p>B đúng ranh giới giao dịch. A tới trước công việc, C mô tả chế độ session.</p></details>
<p>4. Rải giờ khởi động thay đổi gì? A. Nhịp dồn kết nối. B. Số phiên cuối. C. Trần cơ sở dữ liệu.</p>
<details><summary>Đáp án</summary><p>A thay đổi lượng đến theo giờ. B và C vẫn theo cấu hình.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Vì sao thêm máy ứng dụng lại gây lỗi cơ sở dữ liệu?”</strong></p>
<p>“Tiến trình nào cũng mang theo nhóm kết nối. Em sẽ tính cả tiến trình cũ và mới, chừa chỗ cho việc nền với quản trị rồi so ngân sách với số phiên thật lúc bật máy.”</p>
<p><strong>“Em đo gì trước khi nâng giới hạn nhóm?”</strong></p>
<p>“Em đo thời gian đợi mượn và thời gian giữ phiên. Nếu trong lúc giữ có cuộc gọi mạng chậm, em sẽ xem đoạn mã ấy trước. Em cũng kiểm cơ sở dữ liệu còn chỗ không.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Bài 5.4</a>, bạn lần theo một phiên giữ cả nhóm bận quá lâu.</p>
`,
});
