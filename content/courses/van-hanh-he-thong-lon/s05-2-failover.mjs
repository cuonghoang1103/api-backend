import { bai, code } from './s03-bai.mjs';

const example = `
SELECT pg_is_in_recovery(), current_setting('transaction_read_only');
-- Dedicated test table, one fresh reference per trial
INSERT INTO failover_probe(ref) VALUES ($1) RETURNING ref;
`;

export default bai({
  title: "5.2 — Failover: promoting a replica, split-brain, fencing and timing it|||5.2 — Chuyển dự phòng: thăng cấp bản sao, não chia đôi, rào chắn và bấm giờ",
  slug: 'vhl-5-2-failover',
  description: "Thăng cấp bản sao bằng tay, đo thời gian tới lệnh ghi đầu tiên, quan sát hai nhánh dữ liệu và kiểm tra cách ngăn máy cũ nhận ghi.",
  file: 'failover.sh',
  output: `
promotion_to_write_s=0
old=old new=new
old_offline new=new
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">The database goes quiet just before the registration deadline. A colleague promotes the standby. Bookings start working again, until a technician brings the old machine back and half the application servers reconnect to it. Two students now have a confirmation for the same seat.</p>
<p>You will practise a failover on two disposable clusters and measure the interval from promotion to the first successful write. You'll also learn why stopping the old machine once gives you very little protection against its return.</p>
<h3>Who is allowed to write?</h3>
<p>A <strong>failover</strong> transfers service to another machine after a failure. A planned transfer while both machines are healthy is often called a switchover. In either case the application needs one authoritative place to write.</p>
<p>Promotion tells a standby to finish recovery and become a writable primary. It starts a new timeline, a branch of the database's history. The old machine may still have the previous history and may still accept writes. A network partition can make a healthy primary look dead to the person doing the promotion.</p>
<pre><code class="language-text">old primary ── WAL ──→ standby
     ↓ isolated           ↓ promoted
old history ends      new timeline accepts writes
     ↑ accidental return creates a second writer</code></pre>
<p>The dangerous case is <strong>split-brain</strong>. Both machines think they can make decisions independently. Each can enforce a unique seat constraint locally and still sell the same seat as the other. Comparing row counts will miss a disagreement when both insert one row with a different owner.</p>
<h3>A fence that survives a restart</h3>
<p>Fencing means taking away the old primary's ability to accept writes before another machine takes over. Imagine two people with keys to the same cash drawer. Taking the drawer away from one desk works only while nobody puts it back. Revoking access at a shared control point survives the return of the old desk.</p>
<p>A production fence might isolate the old server at the network boundary or revoke its access to shared storage. Check that every path is covered, including direct client connections, scheduled jobs and automatic restarts. A changed DNS name alone leaves existing connections open.</p>
<p>If you cannot establish that the previous writer has been isolated, follow the agreed failure policy. For a booking system that must never double-sell, the team may have to pause writes while it verifies the fence. A read-only page can still show the timetable with an update time.</p>
<h3>Measure the interval that matters</h3>
<p>Suppose the first write fails at 10:00:00. Detection takes twelve seconds, fencing takes eight and promotion takes five. The application needs another ten seconds to reconnect and the test booking takes two. If these steps are sequential, the interruption is 12 + 8 + 5 + 10 + 2 = 37 seconds.</p>
<p>The promotion tool reports only one part of this interval. In a rehearsal, write down the first failed request and the first successful end-to-end operation. Include the time taken by the slowest pool to stop using the old address. The time when an operator presses a button is rarely the beginning of the customer's wait.</p>
<h3>Try a controlled failure</h3>
<p>The script makes two clusters and waits for the standby to apply the initial booking. It stops the primary cleanly, promotes the standby and writes a row with ID two. To reproduce split-brain it then deliberately starts the old primary again and writes a different value under the same ID. Do this only in the disposable lab.</p>
<p>Save the script as <code>failover.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The measured interval starts after the old primary stops. It ends after the new write, and the clock has whole-second resolution. Zero means both clock readings fell within the same second. It says nothing about an instantaneous recovery. The value varies with startup time and the position of the second boundary.</p>
<p>Both servers accepted ID two. The old one says old and the new one says new. The final step stops the old process and checks that its port no longer responds. This is a demonstration of stopping access at that moment. A production fence has to remain effective even after a restart.</p>
<p>The lab deliberately waits for replay before the switch. With an unplanned failure the latest acknowledged writes may be missing on an asynchronous standby. Check the last known positions and identify the operations whose outcome is uncertain. Do not assume that a smaller gap in bytes means a particular booking survived.</p>
<h3>Putting it into a real system</h3>
<p>From the application network, check the candidate endpoint using the account that will actually book rooms. The first query identifies a server in recovery and its transaction mode. For a writable primary, expect false and off. Run the second check against a dedicated probe table in a test environment. Use a unique test reference and verify that the application can read the result.</p>
<!-- real -->
<p>A successful probe on the new primary does not prove that the old primary is fenced. Test the old route separately. If the old machine can still accept a write, keep admissions closed until the fence is effective. In the lab you can use the two socket ports to see how easily a client can choose the wrong destination.</p>
<p>Patroni coordinates leadership using a shared coordination service. Managed database services may handle promotion and endpoint changes for you. Ask which failure modes their mechanism covers and how your application discovers the new writer. Practise a connection failure with a real pool and check how many old sessions remain.</p>
<p>For a rehearsal, save the time and result of each probe separately. If a second attempt succeeds after the first timed out, keep the first result. Otherwise the report can hide the delay that the first student actually experienced.</p>
<h3>Common mistakes</h3>
<p>A team changes the connection address and leaves the existing pool untouched. Old sessions can keep sending work to the wrong server. Retire those connections, reopen them gradually and check the target role before restoring traffic.</p>
<p>Another team retries every write after a disconnect. A transaction may have committed before the connection broke. Use the operation reference to check its outcome. When that outcome is uncertain, reconcile it before issuing another charge or confirming another seat.</p>
<h3>When the fleet grows tenfold</h3>
<p>A thousand processes reconnecting at once can overwhelm the new primary before the first booking completes. Give each group a small reconnect allowance, vary the retry time and keep a path open for probes. Test a regional failure with enough surviving load to reveal the actual bottleneck.</p>
<h3>Abuse and defence</h3>
<p>Promotion privileges can turn an ordinary service account into a source of conflicting writes. Restrict them to the authorised control path, record the decision and require evidence of isolation. Test that an application identity cannot initiate failover or bypass the approved endpoint.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> If promotion takes two seconds in the lab, can you promise two seconds of downtime?</p>
<details><summary>See the answer</summary><p>No. The clock excludes detection, stopping the old primary and reconnecting the application. The complete example above takes 37 seconds.</p></details>
<p><strong>Advanced.</strong> Remove the unsafe restart from the script. Add a check that the old socket is offline before promotion.</p>
<details><summary>One solution</summary><p>Move the pg_isready test to just after the first stop and remove the second start, old insert and second stop. Expect the final new value and no conflicting old value. This verifies a stopped process, so a restart test is still needed for a real fence.</p></details>
<p><strong>LabFlow.</strong> Define who authorises promotion, how the old writer is isolated and how a booking with an uncertain result is checked. Rehearse with one test account and record the whole interruption.</p>
<h3>Check your understanding</h3>
<p>1. Which action protects against the old writer returning? A. Rename the service. B. Restart the app. C. Maintain a verified fence.</p>
<details><summary>Answer</summary><p>C covers the return. A can leave connections open. B can reconnect to the old address.</p></details>
<p>2. What does a new timeline represent? A. A branch of history. B. A new user account. C. A fresh cache.</p>
<details><summary>Answer</summary><p>A describes the promoted database. B and C are separate application concerns.</p></details>
<p>3. Both servers have two rows. What can you conclude? A. They agree. B. Check the contents. C. The old server is safe.</p>
<details><summary>Answer</summary><p>B is needed because equal counts can hide different values. A and C assume agreement without evidence.</p></details>
<p>4. What should happen after a lost commit response? A. Repeat every write. B. Delete the row. C. Check the operation reference.</p>
<details><summary>Answer</summary><p>C helps establish the outcome. A risks duplicate work and B may destroy a valid booking.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you know a failover was successful?”</strong></p>
<p>“I'd verify that the old writer is isolated and the application can complete a booking through the new endpoint. I'd then check that the booking is visible and that no pool is still using the old server.”</p>
<p><strong>“What if the old primary returns?”</strong></p>
<p>“I'd keep it isolated and preserve its history for comparison. I'd check for divergent writes before rebuilding it as a standby. I'd never just put it back behind the writer address.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Lesson 5.3</a> the application fleet tries to reconnect at the same time.</p>
`,
  vi: `
<p class="lead">Sát giờ chốt đăng ký, cơ sở dữ liệu im bặt. Đồng nghiệp thăng cấp bản sao. Sinh viên đặt phòng trở lại được, cho đến khi kỹ thuật viên bật máy cũ và một nửa số máy ứng dụng nối lại vào đó. Giờ có hai bạn cùng nhận xác nhận cho một ghế.</p>
<p>Bạn sẽ tập chuyển dự phòng trên hai cụm dùng một lần, đo từ lúc thăng cấp đến lệnh ghi thành công đầu tiên và hiểu vì sao tắt máy cũ một lần vẫn chưa đủ để ngăn nó quay lại.</p>
<h3>Ai được phép ghi?</h3>
<p><strong>Chuyển dự phòng</strong> (failover) chuyển việc phục vụ sang máy khác sau sự cố. Chuyển có kế hoạch khi cả hai máy khoẻ thường gọi là switchover. Dù cách nào, ứng dụng cần một nơi có thẩm quyền ghi.</p>
<p>Thăng cấp (promotion) cho bản sao kết thúc phục hồi và trở thành máy chính ghi được. Nó mở một dòng thời gian mới (timeline), tức một nhánh lịch sử cơ sở dữ liệu. Máy cũ có thể vẫn giữ lịch sử trước đó và vẫn nhận ghi. Mạng bị chia cắt có thể khiến người thăng cấp tưởng máy chính khoẻ đã chết.</p>
<pre><code class="language-text">máy chính cũ ── WAL ──→ bản sao
      ↓ cô lập             ↓ thăng cấp
lịch sử cũ dừng        nhánh mới nhận ghi
      ↑ bật nhầm tạo thêm nơi ghi</code></pre>
<p>Trường hợp nguy hiểm gọi là <strong>não chia đôi</strong> (split-brain). Cả hai máy đều tự ra quyết định. Mỗi bên có thể giữ đúng ràng buộc một ghế chỉ bán một lần tại chỗ mà vẫn bán trùng với bên kia. Đếm dòng sẽ bỏ sót khác biệt khi mỗi bên thêm một dòng cho một người khác nhau.</p>
<h3>Rào chắn phải chịu được lần khởi động lại</h3>
<p>Dựng rào chắn (fencing) là tước khả năng nhận ghi của máy chính cũ trước khi máy khác tiếp quản. Hình dung hai người có chìa khoá cùng một ngăn tiền. Mang ngăn tiền khỏi quầy đầu chỉ có tác dụng chừng nào chưa ai đặt lại. Thu hồi quyền ở điểm kiểm soát chung vẫn có tác dụng khi quầy cũ mở lại.</p>
<p>Ngoài đời, bạn có thể cô lập máy cũ ở biên mạng hoặc thu hồi quyền dùng kho lưu trữ chung. Kiểm mọi đường vào, kể cả kết nối trực tiếp, việc đặt lịch và tự khởi động lại. Đổi tên DNS vẫn để các kết nối đang mở hoạt động.</p>
<p>Nếu chưa xác minh được máy cũ đã bị cô lập, làm theo chính sách đã thống nhất. Với hệ thống tuyệt đối tránh bán trùng, đội có thể phải dừng ghi trong lúc kiểm tra rào chắn. Trang chỉ đọc vẫn có thể hiện lịch kèm giờ cập nhật.</p>
<h3>Bấm giờ phần người dùng phải đợi</h3>
<p>Giả sử lệnh ghi đầu tiên lỗi lúc 10:00:00. Phát hiện mất mười hai giây, dựng rào tám giây, thăng cấp năm giây. Ứng dụng cần thêm mười giây nối lại và phép đặt thử mất hai giây. Nếu các bước nối tiếp, gián đoạn kéo dài 12 + 8 + 5 + 10 + 2 = 37 giây.</p>
<p>Công cụ thăng cấp chỉ báo một phần. Khi diễn tập, ghi lúc yêu cầu đầu tiên lỗi và lúc thao tác trọn vẹn đầu tiên thành công. Tính cả thời gian nhóm kết nối chậm nhất thôi dùng địa chỉ cũ. Lúc người trực bấm nút thường muộn hơn lúc khách bắt đầu đợi.</p>
<h3>Thử chuyển trong phòng lab</h3>
<p>Mã dựng hai cụm, đợi bản sao áp dụng lượt đặt đầu. Nó dừng máy chính bình thường, thăng cấp bản sao rồi ghi dòng mã hai. Để thấy não chia đôi, mã cố ý bật máy chính cũ và ghi giá trị khác với cùng mã. Chỉ làm vậy trên cụm tạm này.</p>
<p>Lưu mã vào tệp <code>failover.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Khoảng đo bắt đầu sau khi máy chính cũ dừng và kết thúc sau lệnh ghi mới. Đồng hồ chỉ đếm giây nguyên. Số không nghĩa là hai lần xem giờ rơi trong cùng một giây. Kết quả thay đổi theo thời gian máy chạy và lúc đồng hồ chuyển giây.</p>
<p>Cả hai máy đã nhận mã hai. Máy cũ ghi old, máy mới ghi new. Bước cuối dừng máy cũ và kiểm cổng không còn trả lời. Phép thử chỉ chứng minh đã chặn được tại thời điểm ấy. Rào chắn thật cần tiếp tục có hiệu lực sau lần bật máy.</p>
<p>Lab chủ động đợi phát lại xong. Khi sự cố bất ngờ xảy ra, bản sao bất đồng bộ có thể thiếu lệnh ghi vừa xác nhận. Xem các vị trí cuối đã biết và tìm thao tác chưa rõ kết quả. Khoảng cách byte nhỏ chưa chứng minh một lượt đặt cụ thể còn nguyên.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Từ mạng ứng dụng, kiểm tra địa chỉ dự kiến bằng chính tài khoản sẽ đặt phòng. Câu đầu cho biết máy đang phục hồi không và chế độ giao dịch. Máy chính ghi được thì mong đợi false và off. Câu thứ hai dùng bảng thử riêng trong môi trường thử. Dùng mã riêng cho từng lượt và kiểm ứng dụng đọc được kết quả.</p>
<!-- real -->
<p>Thử thành công trên máy mới chưa chứng minh máy cũ đã bị chặn. Kiểm riêng đường cũ. Nếu vẫn ghi được, giữ cửa nhận đơn đóng tới khi rào chắn có hiệu lực. Trong lab, hai cổng trên cùng socket cho thấy bên gọi dễ chọn nhầm đích ra sao.</p>
<p>Patroni phối hợp việc chọn máy chính bằng dịch vụ điều phối chung. Dịch vụ cơ sở dữ liệu được quản lý có thể lo thăng cấp và đổi địa chỉ giúp bạn. Hỏi cơ chế của họ xử lý được dạng hỏng nào và ứng dụng tìm máy ghi mới ra sao. Thử đứt kết nối với nhóm kết nối thật, đếm xem còn bao nhiêu phiên cũ.</p>
<p>Khi diễn tập, lưu riêng giờ và kết quả mỗi phép thử. Nếu lần sau thành công sau khi lần đầu hết giờ, vẫn giữ kết quả đầu. Bỏ nó đi thì báo cáo dễ che mất khoảng đợi của sinh viên đầu tiên.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội đổi địa chỉ kết nối mà giữ nguyên nhóm kết nối đang dùng. Phiên cũ vẫn có thể gửi việc sai nơi. Loại các kết nối ấy, mở lại từ từ và kiểm vai trò máy đích trước khi trả tải.</p>
<p>Đội khác thử lại mọi lệnh ghi sau khi đứt mạng. Giao dịch có thể đã xong trước lúc kết nối rơi. Dùng mã thao tác kiểm kết quả. Chưa rõ thì đối soát trước khi thu tiền lần nữa hoặc xác nhận thêm ghế.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một nghìn tiến trình nối lại cùng lúc có thể làm máy mới đuối trước cả lượt đặt đầu tiên. Cấp cho từng nhóm một phần nhỏ số lượt nối lại, rải giờ thử và giữ đường cho phép kiểm. Thử mất một vùng với đủ tải còn lại để thấy đúng chỗ nghẽn.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Quyền thăng cấp có thể khiến tài khoản dịch vụ thường tạo ra các lệnh ghi xung đột. Chỉ cấp qua đường quản trị được phép, ghi quyết định và yêu cầu bằng chứng cô lập. Kiểm tra tài khoản ứng dụng không thể tự chuyển dự phòng hoặc đi vòng qua địa chỉ đã duyệt.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Nếu lab thăng cấp mất hai giây, bạn hứa chỉ gián đoạn hai giây được không?</p>
<details><summary>Xem kết quả</summary><p>Không. Đồng hồ bỏ qua phát hiện, dừng máy cũ và nối lại ứng dụng. Ví dụ tính đủ ở trên mất 37 giây.</p></details>
<p><strong>Nâng cao.</strong> Bỏ lần bật lại nguy hiểm. Thêm phép kiểm socket cũ đã ngừng phục vụ trước khi thăng cấp.</p>
<details><summary>Xem cách làm</summary><p>Chuyển phép thử pg_isready ngay sau lần dừng đầu. Bỏ lần bật lại, lệnh ghi cũ và lần dừng thứ hai. Kết quả chỉ có giá trị new, không có dòng cũ xung đột. Phép kiểm mới xác nhận tiến trình đã dừng, rào thật còn cần thử lúc bật lại.</p></details>
<p><strong>Áp vào LabFlow.</strong> Ghi ai duyệt thăng cấp, cách cô lập máy cũ và cách kiểm đơn chưa rõ kết quả. Diễn tập bằng tài khoản thử và ghi toàn bộ thời gian gián đoạn.</p>
<h3>Tự kiểm tra</h3>
<p>1. Việc nào bảo vệ khi máy cũ quay lại? A. Đổi tên dịch vụ. B. Khởi động lại ứng dụng. C. Duy trì rào đã kiểm.</p>
<details><summary>Đáp án</summary><p>C có tác dụng khi máy quay lại. A có thể để kết nối mở. B có thể nối về địa chỉ cũ.</p></details>
<p>2. Dòng thời gian mới là gì? A. Nhánh lịch sử. B. Tài khoản mới. C. Bộ đệm mới.</p>
<details><summary>Đáp án</summary><p>A mô tả cơ sở dữ liệu vừa thăng cấp. B và C thuộc phần khác của ứng dụng.</p></details>
<p>3. Hai máy đều có hai dòng. Kết luận gì? A. Dữ liệu giống nhau. B. Cần kiểm nội dung. C. Máy cũ an toàn.</p>
<details><summary>Đáp án</summary><p>B cần thiết vì số dòng bằng nhau có thể che giá trị khác. A và C đều thiếu bằng chứng.</p></details>
<p>4. Mất phản hồi xác nhận giao dịch. Làm gì? A. Ghi lại hết. B. Xoá dòng. C. Tra mã thao tác.</p>
<details><summary>Đáp án</summary><p>C giúp tìm kết quả. A dễ làm trùng, B có thể xoá lượt đặt hợp lệ.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Làm sao biết chuyển dự phòng thành công?”</strong></p>
<p>“Em kiểm máy cũ đã bị cô lập và ứng dụng đặt phòng được qua địa chỉ mới. Sau đó em kiểm lượt đặt có hiện lên không và còn nhóm kết nối nào dùng máy cũ không.”</p>
<p><strong>“Máy chính cũ quay lại thì sao?”</strong></p>
<p>“Em giữ nó cô lập, bảo toàn lịch sử để so sánh. Em kiểm lệnh ghi khác nhau trước khi dựng lại nó làm bản sao. Em sẽ không đưa nó thẳng về địa chỉ nhận ghi.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Bài 5.3</a>, cả đội máy ứng dụng cùng tìm cách nối lại.</p>
`,
});
