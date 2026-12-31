import { bai, code } from './s03-bai.mjs';

const example = `
-- Primary, after COMMIT
SELECT pg_current_wal_flush_lsn();
-- Standby, before starting the read transaction
SELECT COALESCE(pg_last_wal_replay_lsn() >= $1::pg_lsn, false);
`;

export default bai({
  title: "5.1 — Streaming replication in production: lag, read replicas and read-after-write|||5.1 — Nhân bản streaming trong vận hành: độ trễ, bản sao đọc và đọc-sau-ghi",
  slug: 'vhl-5-1-nhan-ban',
  description: "Đo khoảng cách giữa WAL đã nhận và đã áp dụng. Dùng mốc LSN để chọn nơi đọc sau khi ghi, kể cả lúc bản sao đang phục vụ báo cáo dài.",
  file: 'nhan-ban.sh',
  output: `
primary=1001 standby=1
received=true replayed=false gap_bytes=330784
streaming|t|f|330784
after_replay=1001
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">At 08:02 a student receives a booking confirmation. She opens her timetable and finds the room still free. By the time support looks at the same page the booking is there. The team has moved timetable reads to a replica, and two people have just looked at two different points in the history of the same database.</p>
<p>You will learn to locate the delay, decide when a replica is safe for a particular read and keep a long report from turning every new booking into a support call.</p>
<h3>What has to travel?</h3>
<p>A primary accepts changes. A physical standby follows the primary by receiving a stream of records describing changes to database pages. PostgreSQL writes these records to the write-ahead log, or WAL. The standby applies the records in order. This application step is called replay.</p>
<p>Think of a clerk reading aloud the entries in a ledger to a second clerk. Hearing the last entry and copying it into the second ledger are separate events. The customer at the second desk can only see what has been copied.</p>
<pre><code class="language-text">Primary commit → WAL sent → received → flushed → replayed
                                                   ↓
                                           visible to a new read</code></pre>
<p>A log sequence number, or LSN, marks a position in the stream. It looks like two hexadecimal numbers separated by a slash. Compare positions using PostgreSQL's pg_lsn type. Comparing their printed forms as ordinary text can put them in the wrong order.</p>
<p>The mechanics of creating a replica are covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a>. Here we care about the gap between what the user expects and what the replica can show.</p>
<h3>Read the sender's view</h3>
<p>On the primary, pg_stat_replication has a row for each directly connected sender. Check application_name and state first. A missing row can mean the connection is down. A row marked streaming tells you that streaming is taking place. It does not guarantee that every change is visible.</p>
<p>Compare the current WAL position with sent_lsn to find work still waiting to go out. Compare sent_lsn with write_lsn and flush_lsn to see what the standby has reported writing and flushing. Compare flush_lsn with replay_lsn to see what has yet to be applied. The reports can arrive a little after the work itself.</p>
<p>Suppose the primary writes 12 MiB of WAL each second and the standby applies 9 MiB. The gap grows by 3 MiB each second. After twenty seconds the extra backlog is 60 MiB. If incoming work later falls to 6 MiB per second, the standby can clear 3 MiB per second and will need another twenty seconds under those assumptions.</p>
<p>A byte gap is useful for sizing the work left. To measure the delay a student sees, commit a small test record and time how long it takes to appear through the actual reading path. A timestamp of the last replayed transaction can grow old on a quiet system even when there is nothing left to apply.</p>
<h3>Pause one step</h3>
<p>The script creates a primary, takes a base backup with standby settings and starts a second process group on a different port in the same socket directory. It waits for the first booking to appear before asking the standby to pause replay.</p>
<p>The pause request is asynchronous. The script checks the actual pause state, writes a thousand rows, then waits until the standby has received WAL through the captured position. That lets us compare two ledgers while the second clerk is still listening.</p>
<p>Save the script as <code>nhan-ban.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The primary has 1,001 rows and the standby has one. The first boolean confirms receipt and the second shows that replay has not caught up. The sender's row gives state, whether the target was sent, whether it was replayed and the current byte gap. In this run the gap was 330,784 bytes. WAL volume and feedback timing can vary with the version and the machine.</p>
<p>After resuming, the script waits for replay to reach the target before reading again. All 1,001 rows are now visible. In a live system the wait must have a deadline. A service that waits forever for a replica can fail even when the primary is healthy.</p>
<h3>Putting it into a real system</h3>
<p>After a successful commit, capture a position on the same primary. With ordinary locally durable commits, a flush position obtained just afterwards covers that commit. It may cover other people's work too. Pass the value with the booking result and bind it as a parameter on the selected standby.</p>
<!-- real -->
<p>Use the second query on the same replica that will serve the read. If it returns false or the check times out, send the read to the primary. Open the read transaction after the check. A transaction already holding an older snapshot may keep showing old rows even after replay catches up.</p>
<p>For the lab, try the check before and after resuming. A practical test records the proportion of reads sent back to the primary and the number of confirmations followed by a missing booking. A fallback that saves correctness can still overload the primary, so reserve capacity for it.</p>
<p>When a read goes back to the primary, log the reason alongside the request. A missing token, a slow replica and a failed check call for different fixes. If all three appear as a single fallback counter, you may spend time tuning replication when the client has simply forgotten to send its token.</p>
<h3>Common mistakes</h3>
<p>A team sends every read to the fastest replica because the connection is healthy. A confirmation screen can then contradict a successful write. Start with public catalogues and move a journey only after specifying how old its answer may be.</p>
<p>A long report can conflict with replay when the primary cleans up old row versions. PostgreSQL may delay replay or cancel the standby query. Check recovery conflicts and the report's duration before increasing the wait. Feedback from the standby can reduce some conflicts at the cost of keeping old versions on the primary.</p>
<h3>When traffic grows tenfold</h3>
<p>Ten replicas with ten independent backlogs make one average lag hard to use. Measure each replica and each route. Give reporting work a separate destination and remove a slow replica from the pool for fresh reads. Recheck the capacity of the remaining machines before moving all its traffic.</p>
<h3>Abuse and defence</h3>
<p>A caller who can supply an arbitrary future LSN can keep requests waiting. Accept only a bounded, authenticated token issued for that user's operation. Include the relevant cluster history and expire the token. After a promotion, verify that the new primary contains the write before trusting a position from the old timeline.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many bookings were invisible during the pause?</p>
<details><summary>Work it out</summary><p>Subtract the standby count from the primary count. The result is 1,001 minus one, or 1,000. Receipt of the corresponding WAL did not make the rows visible.</p></details>
<p><strong>Advanced.</strong> Change the insert to end at 501. Predict both counts and check whether the byte gap halves exactly.</p>
<details><summary>One solution</summary><p>Use generate_series(2,501). During the pause the counts are 501 and one. After replay both are 501. WAL includes other records and page effects, so an exact half is not required.</p></details>
<p><strong>LabFlow.</strong> Choose a timetable read and a booking confirmation. Specify a freshness rule for each and test both during a paused replica. Record the destination and the result seen by the student.</p>
<h3>Check your understanding</h3>
<p>1. Which position matters for a fresh read? A. Sent. B. Replayed. C. Received.</p>
<details><summary>Answer</summary><p>B represents applied records. A can still be in transit and C can be waiting for replay.</p></details>
<p>2. A quiet standby has an old replay timestamp. What should you check? A. The byte gap. B. Only the clock. C. The number of clients.</p>
<details><summary>Answer</summary><p>A shows whether work is pending. B can age during inactivity and C does not establish freshness.</p></details>
<p>3. A sender row disappears. What follows? A. The standby is current. B. The data is lost. C. Check the connection.</p>
<details><summary>Answer</summary><p>C is the next check. A and B both claim knowledge the missing row cannot provide.</p></details>
<p>4. A report holds an old snapshot. What may happen after replay catches up? A. The report still sees old data. B. It always refreshes. C. It writes to the primary.</p>
<details><summary>Answer</summary><p>A follows from the snapshot. B assumes a new snapshot and C confuses reading with writing.</p></details>
<h3>At an interview</h3>
<p><strong>“Why did the replica show stale data while streaming?”</strong></p>
<p>“I'd compare received and replayed positions. In my test the standby had received the target and still showed only the original row. I'd check for conflicts and measure the delay through the actual booking page.”</p>
<p><strong>“Would you send all reads to the primary?”</strong></p>
<p>“I'd keep the confirmation path there until we can prove the replica has applied the write. For public information with a known tolerance for age, I'd use the replica and monitor its delay.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a> gives that standby responsibility for new writes.</p>
`,
  vi: `
<p class="lead">Tám giờ hai phút, một bạn nhận xác nhận đặt phòng. Mở lịch lên, bạn vẫn thấy phòng trống. Tới lúc bên hỗ trợ mở cùng trang thì chỗ đã được đặt. Đội bạn vừa chuyển phần đọc lịch sang bản sao. Hai người đã nhìn thấy hai thời điểm khác nhau trong lịch sử cùng một cơ sở dữ liệu.</p>
<p>Bạn sẽ tìm được độ trễ nằm ở đâu, quyết định lúc nào có thể đọc từ bản sao và xử lý chuyện một báo cáo dài khiến người vừa đặt phòng phải gọi hỗ trợ.</p>
<h3>Thứ gì phải đi từ máy này sang máy kia?</h3>
<p>Máy chính nhận thay đổi. Bản sao vật lý nhận luồng bản ghi mô tả thay đổi trên các trang dữ liệu. PostgreSQL ghi chúng vào nhật ký ghi trước (write-ahead log, viết tắt WAL). Bản sao áp dụng từng bản ghi theo thứ tự. Việc ấy gọi là phát lại (replay).</p>
<p>Hình dung một nhân viên đọc từng dòng trong sổ cho người bên cạnh chép. Nghe tới dòng cuối và chép xong dòng cuối là hai việc khác nhau. Khách ở quầy thứ hai chỉ xem được phần đã chép.</p>
<pre><code class="language-text">Máy chính ghi → gửi WAL → nhận → ghi bền vững → phát lại
                                                  ↓
                                      lượt đọc mới nhìn thấy</code></pre>
<p>Số thứ tự trong nhật ký (log sequence number, viết tắt LSN) đánh dấu một vị trí trong luồng. Nó có dạng hai số hệ mười sáu cách nhau bằng dấu gạch chéo. Hãy so bằng kiểu pg_lsn của PostgreSQL. So chuỗi thông thường có thể xếp sai thứ tự.</p>
<p>Cách dựng bản sao đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a>. Ở đây mình quan tâm khoảng cách giữa điều người dùng mong đợi và điều bản sao đang cho xem.</p>
<h3>Đọc từ phía gửi</h3>
<p>Trên máy chính, pg_stat_replication có một dòng cho mỗi tiến trình gửi đang kết nối trực tiếp. Xem application_name và state trước. Mất một dòng có thể là mất kết nối. Thấy streaming nghĩa là đang truyền, chưa đủ để kết luận mọi thay đổi đã nhìn thấy được.</p>
<p>So vị trí WAL hiện tại với sent_lsn để tìm phần chưa gửi. So sent_lsn với write_lsn và flush_lsn để biết phía nhận đã báo ghi tới đâu, đã đẩy xuống nơi lưu trữ bền vững tới đâu. So flush_lsn với replay_lsn để xem phần chưa áp dụng. Tin báo có thể về sau lúc việc đã xong một chút.</p>
<p>Giả sử máy chính sinh 12 MiB WAL mỗi giây, bản sao áp dụng được 9 MiB. Khoảng cách tăng 3 MiB mỗi giây. Sau hai mươi giây có thêm 60 MiB tồn đọng. Nếu sau đó tải giảm còn 6 MiB mỗi giây, bản sao rút được 3 MiB mỗi giây và cần thêm hai mươi giây theo giả định ấy.</p>
<p>Khoảng cách tính bằng byte giúp ước lượng việc còn lại. Muốn biết sinh viên đợi bao lâu, hãy ghi một bản thử rồi bấm giờ tới khi đọc được qua đúng đường ứng dụng. Giờ giao dịch cuối được phát lại có thể rất cũ lúc máy vắng dù chẳng còn gì để áp dụng.</p>
<h3>Tạm dừng một bước</h3>
<p>Mã dựng máy chính, lấy bản sao lưu nền kèm thiết lập cho bản sao, rồi khởi động cụm thứ hai ở cổng khác trong cùng thư mục socket. Đợi lượt đặt đầu xuất hiện rồi mới yêu cầu tạm dừng phát lại.</p>
<p>Lệnh yêu cầu dừng trả về trước khi việc dừng hoàn tất. Mã kiểm trạng thái đã dừng, ghi thêm một nghìn dòng rồi đợi bản sao nhận WAL tới mốc vừa lấy. Nhờ thế ta so được hai cuốn sổ trong lúc người thứ hai vẫn nghe.</p>
<p>Lưu mã vào tệp <code>nhan-ban.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Máy chính có 1.001 dòng, bản sao có một. Giá trị đúng đầu tiên xác nhận đã nhận, giá trị sai tiếp theo cho biết chưa phát lại tới mốc. Dòng phía gửi lần lượt cho biết trạng thái, đã gửi tới mốc chưa, đã phát lại tới mốc chưa và khoảng cách tính bằng byte. Lần này chênh 330.784 byte. Lượng WAL và thời điểm báo về có thể khác theo máy và phiên bản.</p>
<p>Sau khi cho chạy tiếp, mã đợi phát lại tới mốc rồi mới đọc. Giờ đã thấy đủ 1.001 dòng. Ngoài đời, việc đợi cần có hạn. Cứ chờ bản sao mãi thì dịch vụ có thể hỏng dù máy chính vẫn khoẻ.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Sau khi ghi thành công, lấy vị trí trên cùng máy chính. Với chế độ xác nhận thông thường có ghi bền vững tại máy chính, mốc vừa lấy bao phủ giao dịch ấy. Nó có thể bao gồm cả việc của người khác. Gửi mốc cùng kết quả đặt phòng rồi truyền làm tham số trên bản sao đã chọn.</p>
<!-- real -->
<p>Chạy câu thứ hai trên chính bản sao sắp phục vụ lượt đọc. Nếu trả về sai hoặc hết giờ, đọc từ máy chính. Mở giao dịch đọc sau phép kiểm. Giao dịch đã giữ ảnh chụp dữ liệu cũ có thể vẫn thấy dòng cũ dù phát lại đã bắt kịp.</p>
<p>Trong lab, thử kiểm trước và sau khi cho chạy tiếp. Khi vận hành, ghi tỉ lệ lượt phải quay về máy chính và số lần vừa xác nhận xong lại không thấy lượt đặt. Đường dự phòng giúp đọc đúng nhưng có thể làm máy chính quá tải, nên cần chừa sức cho nó.</p>
<p>Khi phải đọc về máy chính, ghi lý do cạnh yêu cầu. Thiếu mã, bản sao chậm và phép kiểm thất bại cần ba cách sửa khác nhau. Nếu gộp cả ba vào một bộ đếm, bạn có thể mất công chỉnh nhân bản trong khi ứng dụng chỉ quên gửi mã.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội đưa mọi lượt đọc sang bản sao nhanh nhất vì kết nối vẫn tốt. Trang xác nhận có thể mâu thuẫn với lệnh ghi vừa xong. Hãy bắt đầu từ danh mục công khai và chỉ chuyển một hành trình khi biết câu trả lời được phép cũ bao lâu.</p>
<p>Báo cáo dài có thể xung đột với việc phát lại khi máy chính dọn phiên bản dòng cũ. PostgreSQL có thể trì hoãn phát lại hoặc huỷ truy vấn trên bản sao. Xem số xung đột phục hồi và thời gian báo cáo trước khi tăng hạn chờ. Phản hồi từ bản sao có thể giảm một số xung đột, đổi lại máy chính phải giữ phiên bản cũ lâu hơn.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mười bản sao có mười hàng chờ riêng, lấy độ trễ trung bình rất khó ra quyết định. Đo theo máy và đường đọc. Tách nơi chạy báo cáo, loại máy chậm khỏi nhóm phục vụ dữ liệu mới. Kiểm tra sức các máy còn lại trước khi chuyển hết tải sang đó.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Nếu khách tự gửi mốc LSN bất kỳ ở tương lai, họ có thể giữ yêu cầu đợi rất lâu. Chỉ nhận mã có xác thực, giới hạn thời gian và gắn với thao tác của người đó. Ghi cả lịch sử cụm liên quan. Sau khi thăng cấp, kiểm tra máy mới có lệnh ghi ấy trước khi tin mốc từ nhánh cũ.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Lúc tạm dừng, bao nhiêu lượt đặt chưa nhìn thấy được?</p>
<details><summary>Xem cách tính</summary><p>Lấy 1.001 trừ một, còn 1.000. Nhận đủ WAL vẫn chưa làm các dòng ấy hiện ra.</p></details>
<p><strong>Nâng cao.</strong> Đổi dãy chèn để kết thúc ở 501. Dự đoán số dòng và kiểm xem khoảng cách byte có giảm đúng một nửa không.</p>
<details><summary>Xem cách làm</summary><p>Dùng generate_series(2,501). Lúc dừng có 501 và một dòng. Sau phát lại cả hai có 501. WAL còn chứa bản ghi khác và thay đổi trang nên không nhất thiết giảm đúng một nửa.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn đường xem lịch và đường xác nhận đặt phòng. Ghi yêu cầu về độ mới cho từng đường, thử lúc bản sao tạm dừng. Lưu nơi đọc và kết quả sinh viên thấy.</p>
<h3>Tự kiểm tra</h3>
<p>1. Vị trí nào quyết định lượt đọc mới? A. Đã gửi. B. Đã phát lại. C. Đã nhận.</p>
<details><summary>Đáp án</summary><p>B là phần đã áp dụng. A có thể đang trên đường, C có thể còn đợi phát lại.</p></details>
<p>2. Bản sao vắng khách có giờ phát lại cũ. Xem gì? A. Khoảng cách byte. B. Chỉ xem đồng hồ. C. Số khách.</p>
<details><summary>Đáp án</summary><p>A cho biết có việc tồn không. B vẫn tăng lúc vắng, C không cho biết độ mới.</p></details>
<p>3. Dòng phía gửi biến mất. Làm gì? A. Kết luận đã bắt kịp. B. Kết luận mất dữ liệu. C. Kiểm kết nối.</p>
<details><summary>Đáp án</summary><p>C là bước tiếp theo. A và B đều suy diễn quá điều quan sát được.</p></details>
<p>4. Báo cáo giữ ảnh chụp cũ. Phát lại bắt kịp thì sao? A. Có thể vẫn thấy dữ liệu cũ. B. Luôn làm mới. C. Ghi vào máy chính.</p>
<details><summary>Đáp án</summary><p>A đúng với ảnh chụp cũ. B giả định lấy ảnh mới, C nhầm đọc với ghi.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Đang streaming mà sao dữ liệu vẫn cũ?”</strong></p>
<p>“Em so vị trí nhận và phát lại. Trong bài thử, bản sao đã nhận đủ mà vẫn chỉ thấy dòng đầu. Em sẽ kiểm xung đột và đo độ trễ qua trang đặt phòng.”</p>
<p><strong>“Em đưa mọi lượt đọc về máy chính à?”</strong></p>
<p>“Em giữ đường xác nhận ở đó tới khi chứng minh được bản sao đã áp dụng lệnh ghi. Thông tin công khai có mức cũ cho phép thì em dùng bản sao và theo dõi độ trễ.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a>, bản sao ấy sẽ nhận trách nhiệm ghi mới.</p>
`,
});
