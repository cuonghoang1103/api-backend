import { bai, code } from './s03-bai.mjs';

const example = `
SELECT count(*) = 3
       AND max(id) = 3
       AND bool_or(id = 3 AND room = 'C') AS matched
FROM bookings;
`;

export default bai({
  title: "6.4 — Timed DR drills: restore, verify, measure — and GitLab 2017’s silent backups|||6.4 — Diễn tập phục hồi có bấm giờ: phục hồi, kiểm, đo — và những bản sao lưu im lặng của GitLab 2017",
  slug: 'vhl-6-4-dien-tap-dr',
  description: "Bấm giờ từ lúc bắt đầu phục hồi tới khi kiểm được giao dịch. Thử bản sao hỏng và đối chiếu dữ liệu với bằng chứng độc lập.",
  file: 'dien-tap-dr.sh',
  output: `
bad_dump=rejected
rows_and_latest=3:3
write_rollback=ok
drill ms=152
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A team receives a green message every night saying its backup job finished. On rehearsal day the restore tool refuses the newest file. The previous file opens, but the last booking in it is older than the last confirmation in the support inbox. Which result should the team report?</p>
<p>You will run a timed restoration, catch a damaged archive and check the recovered data against an independent record. By the end you can write a drill that a colleague can repeat without relying on the person who set up the backup.</p>
<h3>What a green message actually proves</h3>
<p>A backup job may report success after copying a file. The file may be empty, truncated or older than its name suggests. A restore tool can also finish successfully while omitting a table the application needs. Decide what each signal proves before putting it on an on-call dashboard.</p>
<p>The GitLab incident of January 31, 2017 is a useful case to read in the company's own postmortem. During work on database replication, data was accidentally removed from the primary. Several expected recovery paths were unavailable, and the team recovered from a snapshot taken earlier. The operational question is how the team could have discovered the state of those paths before needing them.</p>
<p>A recovery drill should exercise the actual copy, the people who can access it and the steps needed to use it. A file that passes a checksum test may still be a perfectly preserved copy of the wrong database. The <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS lesson on misleading restores</a> covers the basic failure cases.</p>
<h3>Define the finish line</h3>
<p>Before taking a backup, record the evidence you will check after recovery. For a booking database you might use the number of rows, the most recent confirmed reference and the result of a query for one known booking. Keep this evidence outside the database being restored.</p>
<p>A maximum ID is a convenient test in a lab where IDs increase in order. In a real service, a sequence can have gaps and transactions can commit out of order. Use a known operation and its committed time. Compare the result with the expected recovery point rather than blindly demanding the latest live row.</p>
<pre><code class="language-text">declare failure → find copy → restore in isolation → compare evidence
                                                      ↓
                                          test read and write
                                                      ↓
                                            approve or stop</code></pre>
<p>Set a start time and a finish condition. Suppose finding the copy takes five minutes, permissions take three, recovery takes twenty and verification takes seven. If the steps are sequential, the drill lasts thirty-five minutes. A report of twenty minutes would leave out almost half the interruption.</p>
<h3>Run a small drill</h3>
<p>The script creates a table with three bookings in a disposable PostgreSQL cluster. It takes a compressed dump and makes a damaged copy containing only the first 24 bytes. The restore tool must reject that copy. The original dump is left intact.</p>
<p>The timed part begins when the script creates a separate database for the good copy. It restores with an instruction to stop on error, checks the row count and highest ID, inserts a test booking, reads its room and rolls back. It checks the original count again before stopping the clock.</p>
<p>Save the script as <code>dien-tap-dr.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The damaged copy was rejected. The good copy returned three rows with highest ID three. The test booking was readable inside the transaction and disappeared after rollback. The elapsed time was 152 milliseconds in this run. It varies with the machine, version and filesystem.</p>
<p>The timer excludes taking the backup and trying the damaged copy. It includes database creation, restoration and the checks for the good copy. The test uses SQL directly. It cannot establish that the application can sign in, connect with its normal permissions or send a confirmation. Add those checks to a service drill.</p>
<h3>Putting it into a real system</h3>
<p>Keep the test environment isolated. Use the same application build and database role as the recovery plan specifies. Disable external notifications and payment side effects. Run a small booking journey that you can recognise in the logs. Test the page and the API rather than trusting a process health check.</p>
<p>Here is a verification query for the lab table. Use the independently recorded booking reference and room in place of the example values. The result must be true for the selected recovery point. A missing row or an unexpected room fails the drill even if the restore command returned success.</p>
<!-- real -->
<p>For a working product, compare counts by time range and check the latest recoverable event against a separate record. A single count can stay constant when one missing row is replaced by another. Record the restore exit status, the selected backup, its age and the result of every check.</p>
<p>Alert on a missing expected backup, a failed restore or a missed rehearsal. An alert should reach a named operator through a path that survives the outage. Test the alert itself by making a copy fail in the isolated environment. If the message goes to a dashboard nobody watches, the team can still be surprised.</p>
<p>Two repeat runs took 142 and 139 milliseconds for the timed section. The checks returned the same results. Keep the range in the drill record together with the exact commands and the version of the application. A later operator should be able to tell whether a change in time came from a different test.</p>
<h3>Common mistakes</h3>
<p>A team uses the same script to choose a file and to generate its expected result. When the script chooses yesterday's copy, yesterday's counts agree. Keep an independent indicator of the promised recovery point and compare it with the actual one.</p>
<p>Another team restores with an administrative account and declares success. The application role can be missing or unable to read a table. Check the roles, extensions and other dependencies that a database dump alone may not contain. See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5</a>.</p>
<h3>When volume grows tenfold</h3>
<p>A full drill can take hours and occupy a large recovery environment. Schedule frequent small checks and regular full-size exercises. Rotate the selected copy and the person running the drill. Keep a record of the slowest successful run, failed attempts and the time spent waiting for access.</p>
<h3>Abuse and defence</h3>
<p>A restored database may contain information that has since been removed from the live service. Restrict access to the rehearsal environment and clean up copies when the test ends. Keep the person who can delete backups separate from the person who verifies them. Record who opened the recovery environment and when.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which phase is missing from the lab's timed interval if you need to report the entire incident?</p>
<details><summary>See the answer</summary><p>The clock starts with the good restore. It omits detection, choosing a backup and the failed attempt. It also stops before the real application is reopened. Add those intervals to report the full service interruption.</p></details>
<p><strong>Advanced.</strong> Make the healthy dump contain only two rows while leaving the expected count at three. What should happen?</p>
<details><summary>One solution</summary><p>Remove the third row from the initial insert and leave the check unchanged. The dump is valid and pg_restore can succeed. The comparison with 3:3 fails and the script exits before printing a successful drill time.</p></details>
<p><strong>LabFlow.</strong> Ask a colleague to restore a chosen backup into an isolated environment. Provide expected evidence from outside the database, a stop condition and a deadline. Record what they had to ask you before they could finish.</p>
<h3>Check your understanding</h3>
<p>1. A restore succeeds but a known booking is missing. What should you report? A. Full recovery. B. Failed verification. C. A healthy application.</p>
<details><summary>Answer</summary><p>B reflects the missing evidence. A and C assume that the command's success proves the service works.</p></details>
<p>2. Why use a separate record of the recovery point? A. To avoid testing. B. To reduce file size. C. To detect a stale copy.</p>
<details><summary>Answer</summary><p>C compares the copy with an independent expectation. A and B are unrelated to this check.</p></details>
<p>3. Which result does the damaged file test establish? A. The tool rejected this truncation. B. Every backup is usable. C. All corruption is detectable.</p>
<details><summary>Answer</summary><p>A is the observation. B generalises to untested copies. C assumes one test covers every fault.</p></details>
<p>4. The application cannot read the restored table. What should you check? A. Only the disk space. B. The role and permissions. C. Only the file name.</p>
<details><summary>Answer</summary><p>B tests the actual access path. A and C do not explain the application's authority.</p></details>
<h3>At an interview</h3>
<p><strong>“What do you put in a recovery report?”</strong></p>
<p>“I'd include the chosen copy, the recoverable point, elapsed time and the operation we verified. I'd also list any missing data and the work needed before reopening.”</p>
<p><strong>“Would you trust a backup job that has been green for a year?”</strong></p>
<p>“I'd ask when we last restored one of those copies with the normal application role. I'd want to see a known booking and a successful write test, plus the time needed to do it.”</p>
<p>Finish with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-5-quiz">the Chapter 6 quiz</a> before moving to data protection.</p>
`,
  vi: `
<p class="lead">Đêm nào đội cũng nhận tin xanh báo sao lưu đã xong. Tới ngày diễn tập, công cụ phục hồi từ chối tệp mới nhất. Tệp trước mở được, nhưng lượt đặt cuối trong đó cũ hơn xác nhận cuối bên hỗ trợ nhận được. Cả đội nên báo kết quả thế nào?</p>
<p>Bạn sẽ bấm giờ phục hồi, phát hiện tệp hỏng và kiểm dữ liệu bằng bản ghi độc lập. Học xong, bạn có thể viết bài diễn tập mà đồng nghiệp tự làm lại được dù người dựng hệ thống sao lưu vắng mặt.</p>
<h3>Tin xanh chứng minh được gì?</h3>
<p>Việc sao lưu có thể báo thành công sau khi chép tệp. Tệp ấy có thể rỗng, bị cắt cụt hoặc cũ hơn tên tệp gợi ra. Công cụ phục hồi cũng có thể chạy xong mà thiếu bảng ứng dụng cần. Trước khi đưa tín hiệu lên bảng trực, bạn cần biết nó chứng minh được đến đâu.</p>
<p>Bạn có thể đọc vụ GitLab ngày 31/01/2017 trong báo cáo sau sự cố của chính hãng. Trong lúc xử lý việc nhân bản, dữ liệu trên máy chính bị xoá nhầm. Một số đường phục hồi dự kiến không dùng được, đội phải khôi phục từ bản chụp trước đó. Từ chỗ người vận hành, câu đáng hỏi là làm sao biết tình trạng những đường ấy trước khi cần tới.</p>
<p>Diễn tập cần dùng đúng bản sao, đúng người có quyền lấy và đúng các bước sử dụng. Tệp qua phép kiểm toàn vẹn vẫn có thể là bản sao nguyên vẹn của nhầm cơ sở dữ liệu. Những tình huống cơ bản đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a>.</p>
<h3>Chọn vạch đích</h3>
<p>Trước lúc sao lưu, ghi bằng chứng sẽ kiểm sau khi phục hồi. Với cơ sở dữ liệu đặt phòng, bạn có thể lấy số dòng, mã xác nhận gần nhất và kết quả tra một lượt đặt đã biết. Giữ bằng chứng bên ngoài nơi sắp phục hồi.</p>
<p>Mã lớn nhất tiện cho lab có mã tăng theo thứ tự. Ngoài đời, dãy số có thể có khoảng trống và giao dịch xác nhận khác thứ tự. Dùng một thao tác đã biết cùng giờ xác nhận. So với mốc phục hồi mong đợi, đừng cứ đòi dòng mới nhất của hệ thống thật.</p>
<pre><code class="language-text">Báo sự cố → tìm bản sao → phục hồi riêng → đối chiếu bằng chứng
                                              ↓
                                        thử đọc và ghi
                                              ↓
                                         duyệt hoặc dừng</code></pre>
<p>Đặt giờ bắt đầu và điều kiện kết thúc. Giả sử tìm bản sao mất năm phút, lấy quyền ba phút, phục hồi hai mươi phút và kiểm bảy phút. Nếu nối tiếp thì cả buổi mất ba mươi lăm phút. Báo hai mươi phút sẽ bỏ gần nửa thời gian gián đoạn.</p>
<h3>Chạy một buổi diễn tập nhỏ</h3>
<p>Mã dựng bảng có ba lượt đặt trên cụm PostgreSQL tạm. Nó tạo bản sao lưu nén và chép riêng 24 byte đầu thành tệp hỏng. Công cụ phục hồi phải từ chối tệp ấy. Bản gốc vẫn nguyên.</p>
<p>Phần bấm giờ bắt đầu khi tạo cơ sở dữ liệu riêng cho bản tốt. Mã phục hồi với yêu cầu dừng khi lỗi, kiểm số dòng và mã lớn nhất, chèn lượt đặt thử, đọc tên phòng rồi huỷ giao dịch. Nó kiểm lại số dòng ban đầu trước khi dừng đồng hồ.</p>
<p>Lưu mã vào tệp <code>dien-tap-dr.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Bản hỏng bị từ chối. Bản tốt trả ba dòng với mã lớn nhất là ba. Đọc được lượt đặt thử trong giao dịch và sau khi huỷ thì nó biến mất. Lần này mất 152 mili giây. Thời gian tuỳ máy, phiên bản và hệ thống tệp.</p>
<p>Đồng hồ không tính lúc sao lưu và thử tệp hỏng. Nó tính việc tạo cơ sở dữ liệu, phục hồi và kiểm bản tốt. Phép thử dùng SQL trực tiếp. Muốn biết ứng dụng đăng nhập được, kết nối bằng quyền thường và gửi xác nhận được không, bạn cần thêm các bước ấy vào buổi diễn tập dịch vụ.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Giữ môi trường thử cô lập. Dùng bản ứng dụng và vai cơ sở dữ liệu theo kế hoạch phục hồi. Tắt tác động gửi thông báo và thanh toán ra ngoài. Thử một hành trình đặt phòng nhỏ có thể nhận ra trong nhật ký. Kiểm cả trang và API thay vì chỉ tin phép kiểm tiến trình.</p>
<p>Đây là câu kiểm bảng trong lab. Thay giá trị mẫu bằng mã lượt đặt và phòng đã ghi độc lập. Với mốc phục hồi đã chọn, kết quả phải đúng. Thiếu dòng hoặc phòng khác dự kiến thì buổi diễn tập trượt dù lệnh phục hồi báo thành công.</p>
<!-- real -->
<p>Với sản phẩm đang chạy, so số dòng theo khoảng giờ và kiểm sự kiện mới nhất phục hồi được với bản ghi riêng. Số dòng có thể giữ nguyên khi một dòng thiếu được thay bằng dòng khác. Ghi mã thoát, bản sao được chọn, tuổi bản sao và kết quả từng phép kiểm.</p>
<p>Báo động khi thiếu bản sao đến hạn, phục hồi lỗi hoặc bỏ lỡ buổi diễn tập. Tin cần tới người trực có tên qua đường còn sống khi sự cố. Thử cả báo động bằng cách làm hỏng một bản sao trong môi trường riêng. Tin tới bảng chẳng ai xem thì đội vẫn có thể bất ngờ.</p>
<p>Hai lần chạy lại mất 142 và 139 mili giây cho phần bấm giờ. Các phép kiểm cho cùng kết quả. Ghi khoảng ấy cùng lệnh và phiên bản ứng dụng để người trực sau biết thời gian thay đổi có phải do phép thử khác đi không.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội dùng cùng một script để chọn tệp và tạo kết quả mong đợi. Khi mã chọn bản hôm qua, số đếm hôm qua khớp ngay. Hãy giữ dấu hiệu độc lập về mốc đã hứa rồi so với mốc thật.</p>
<p>Đội khác phục hồi bằng tài khoản quản trị rồi báo thành công. Vai ứng dụng có thể thiếu hoặc không đọc được bảng. Kiểm vai, phần mở rộng và những phụ thuộc mà bản dump riêng cơ sở dữ liệu có thể thiếu. Xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5</a>.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Diễn tập đầy đủ có thể mất hàng giờ và chiếm môi trường lớn. Lên lịch kiểm nhỏ thường xuyên và diễn tập đủ kích thước định kỳ. Luân phiên bản sao và người chạy. Giữ số đo lần thành công chậm nhất, các lần lỗi và thời gian đợi lấy quyền.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Dữ liệu phục hồi có thể chứa thông tin đã bị gỡ khỏi dịch vụ đang chạy. Giới hạn quyền vào môi trường diễn tập và dọn bản sao khi xong. Tách người được xoá bản sao khỏi người kiểm. Ghi ai mở môi trường phục hồi và lúc nào.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Muốn báo toàn bộ sự cố thì khoảng bấm giờ trong lab còn thiếu gì?</p>
<details><summary>Xem kết quả</summary><p>Đồng hồ bắt đầu với bản tốt. Nó bỏ qua phát hiện, chọn bản và lần thất bại. Nó cũng dừng trước lúc ứng dụng thật mở lại. Cộng các khoảng ấy để báo gián đoạn toàn dịch vụ.</p></details>
<p><strong>Nâng cao.</strong> Cho bản tốt chỉ chứa hai dòng nhưng giữ số mong đợi là ba. Điều gì xảy ra?</p>
<details><summary>Xem cách làm</summary><p>Bỏ dòng thứ ba trong lệnh chèn đầu, giữ nguyên phép kiểm. Tệp hợp lệ và pg_restore có thể thành công. So với 3:3 thì trượt, mã thoát trước khi in giờ diễn tập thành công.</p></details>
<p><strong>Áp vào LabFlow.</strong> Nhờ đồng nghiệp phục hồi bản đã chọn ở môi trường riêng. Đưa bằng chứng mong đợi từ bên ngoài cơ sở dữ liệu, điều kiện dừng và hạn chót. Ghi điều họ phải hỏi bạn mới làm xong được.</p>
<h3>Tự kiểm tra</h3>
<p>1. Phục hồi thành công nhưng thiếu lượt đặt đã biết. Báo gì? A. Phục hồi đủ. B. Trượt kiểm chứng. C. Ứng dụng khoẻ.</p>
<details><summary>Đáp án</summary><p>B phản ánh bằng chứng thiếu. A và C coi thành công của lệnh là đủ chứng minh dịch vụ chạy.</p></details>
<p>2. Vì sao giữ bản ghi riêng về mốc phục hồi? A. Để khỏi thử. B. Để giảm tệp. C. Để phát hiện bản cũ.</p>
<details><summary>Đáp án</summary><p>C so bản sao với kỳ vọng độc lập. A và B không liên quan tới phép kiểm ấy.</p></details>
<p>3. Thử tệp hỏng chứng minh điều gì? A. Công cụ từ chối lần cắt cụt này. B. Mọi bản đều dùng được. C. Bắt được mọi hư hỏng.</p>
<details><summary>Đáp án</summary><p>A là điều quan sát được. B suy rộng tới bản chưa thử. C coi một phép thử bao phủ mọi lỗi.</p></details>
<p>4. Ứng dụng không đọc được bảng vừa phục hồi. Kiểm gì? A. Chỉ dung lượng đĩa. B. Vai và quyền. C. Chỉ tên tệp.</p>
<details><summary>Đáp án</summary><p>B kiểm đường truy cập thật. A và C chưa giải thích quyền ứng dụng.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em ghi gì trong báo cáo phục hồi?”</strong></p>
<p>“Em ghi bản đã chọn, mốc phục hồi được, thời gian và thao tác đã kiểm. Em còn liệt kê dữ liệu thiếu và việc cần làm trước khi mở lại.”</p>
<p><strong>“Việc sao lưu xanh cả năm thì em tin chưa?”</strong></p>
<p>“Em hỏi lần cuối phục hồi một bản bằng vai ứng dụng thường là khi nào. Em muốn thấy một lượt đặt đã biết, phép ghi thử thành công và thời gian làm được cả hai.”</p>
<p>Hãy làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-5-quiz">bài kiểm tra Chương 6</a> trước khi sang phần bảo vệ dữ liệu.</p>
`,
});
