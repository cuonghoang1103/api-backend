import { bai, code } from './s03-bai.mjs';

const example = `
BEGIN;
SELECT version FROM endpoint WHERE name = $1 FOR UPDATE;
UPDATE endpoint
SET version = $2, addresses = $3
WHERE name = $1 AND version < $2
  AND cardinality($3::text[]) > 0
RETURNING version;
COMMIT;
`;

export default bai({
  title: "12.3 — Cloudflare November 2025 and AWS us-east-1: global config files, automation races and regional dependency|||12.3 — Cloudflare 11/2025 và AWS us-east-1: tệp cấu hình lan toàn cầu, tự động hoá đua nhau và phụ thuộc một vùng",
  slug: "vhl-12-3-cloudflare-aws",
  description: "Đối chiếu ba sự cố Cloudflare và AWS, thử giới hạn tệp cấu hình và cuộc đua giữa các bên ghi.",
  file: "cloudflare-aws.py",
  output: `
reader_failed reader_limit
guarded False active 2 addresses 0
rejected 6 kept 3
guarded True active 3 addresses 1
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">At a company with several regions, an engineer sees errors disappear and return at regular intervals. Another team notices a worker reporting success for a change that should have been obsolete. Both teams have plenty of replicas. Neither can explain why the copies agree on an unusable result.</p>
<p>You will read three official accounts and trace the state each automated process could see. Then you will test two controls, one for the contents of a file and another for the order of writes.</p>
<h3>A larger file travels everywhere</h3>
<p>In <a href="https://blog.cloudflare.com/18-november-2025-outage/">Cloudflare's account of November 18, 2025</a>, all times are UTC. At 11:05 a permissions change began making additional table metadata visible in ClickHouse. A query used to build a file for Bot Management selected a table name without limiting the database name. It began to return duplicate feature rows.</p>
<p>A feature is an input used by a model. The file carried the list of inputs to machines handling requests. Its size roughly doubled. The reader had a limit of 200 features and the bad file exceeded that limit. Loading it caused a failure in the proxy software. Significant traffic failures began at 11:20.</p>
<pre><code class="language-text">metadata → file generator → network distribution → reader limit
                                                  ↓
                                           request failures</code></pre>
<p>The generator ran every five minutes. During the gradual permissions change, a query could reach a part of the cluster that still returned the previous result. A good file could replace a bad one, then another bad file could arrive. The report explains why this initially looked like an attack to the team.</p>
<p>Once the change reached all the relevant nodes, the failures became steady. Cloudflare stopped generation and distribution of the bad file, supplied a known good version and restarted the core proxy. By 14:30 core traffic was largely back to normal. That milestone leaves room for further recovery work.</p>
<h3>Two writers and one disappearing address list</h3>
<p>The <a href="https://aws.amazon.com/message/101925/">AWS report for October 19 and 20, 2025</a> describes a different sequence in Northern Virginia, us-east-1. The regional DynamoDB endpoint began failing DNS resolution at 23:48 PDT on October 19. DNS information was restored by 02:25 PDT on October 20. Clients recovered as cached records expired, through 02:40 PDT.</p>
<p>A planner generated versions of the address and weight information. Independent processes applied plans to endpoints. One process checked that its plan was newer than the applied one, then spent unusually long retrying updates. Another process meanwhile applied a much newer plan.</p>
<p>The delayed process eventually overwrote the regional endpoint with the older plan. The newer process's cleanup removed this old plan, now active, taking away the endpoint's addresses. Automation could no longer repair the resulting state. Manual intervention was needed.</p>
<p>This is a race condition. The result depends on the order in which independent operations finish. The early freshness check had been valid when performed. By the time it mattered, another writer had changed the answer.</p>
<h3>A region can matter even when machines stay up</h3>
<p>In <a href="https://aws.amazon.com/message/12721/">AWS's account of December 7, 2021</a>, an automated scaling operation at 07:30 PST led to a surge in connections between the main and internal networks in the same region. Delays produced more connection attempts and retries. Congestion also impaired real-time monitoring, making diagnosis harder.</p>
<p>The team used logs and moved internal DNS traffic away from congested paths. DNS resolution errors recovered by 09:28 PST, while other effects continued. This was a different mechanism from the empty record in 2025.</p>
<p>For a design review, my inference is to trace every dependency of a recovery operation. A service can have working machines in two regions yet need one region to issue credentials or change traffic routing. Verify that path under an isolated rehearsal of regional loss.</p>
<h3>Run both mechanisms locally</h3>
<p>The first Python example writes a private file containing three features twice. The reader accepts at most four. Three plus three gives six, two beyond the cap. Without a guard the reader raises an error. The driver catches it so the second example can run.</p>
<p>The second example schedules the order explicitly. Plan one is current. A delayed writer checks that two is newer than one. Plan three then wins the first write. The delayed writer finishes and cleanup removes plans older than three.</p>
<p>The guarded variant checks the candidate before activation and compares the delayed version again at the write. Cleanup also protects the active version. The model uses a fixed order to make the race reproducible. It does not implement a distributed database or a DNS server.</p>
<p>Use Ctrl+C to stop or put STOP in the working directory before the next variant. A temporary directory holds the feature file and is removed on exit. No network or existing configuration is touched.</p>
<p>Save this as <code>cloudflare-aws.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>The first reader fails at its limit. The active version is then two, but its address count is zero. The guard rejects the six rows. The <code>active</code> list in memory still holds three entries. The program already overwrote the <code>features</code> file before checking it, so the file still contains all six rows. The delayed write cannot replace version three, which retains one address.</p>
<p>The model changes two controls at once. To distinguish their effects, disable just the protection during cleanup while keeping the write condition. With this precise ordering, version three still survives. A different cleanup policy could still remove a valid plan, so test that invariant separately.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This PostgreSQL example assumes a unique endpoint name, a non-null numeric version and an array of text addresses. The row lock serialises writers to that endpoint. The update accepts a newer version with a nonempty address list, and RETURNING tells the caller whether anything changed.</p>
<p>Try two sessions in a private database. Commit version three, then submit version two and expect zero returned rows. Repeat with an empty array for version four. Read the endpoint again to confirm that version three remains. Validate individual addresses separately. I ran the three updates in sequence on a temporary PostgreSQL 18.4 cluster. Only version three changed the row. The two-session exercise checks the extra case of one writer waiting on another.</p>
<p>The example assumes ordinary read committed transactions. If you run the test at a stricter isolation level, a competing transaction may need to retry after a serialization failure. If plans live in another table, make cleanup respect the same lock and protect referenced plans with a foreign key. A version check in the client alone leaves a gap between checking the state and writing it.</p>
<h3>Common mistakes</h3>
<p>A team watches file bytes because transport capacity is limited. A small file can still contain too many features. Check the unit the reader actually limits and validate uniqueness before distribution.</p>
<p>Another team assumes replicas prevent stale writes. More writers can create more opportunities for an old decision to arrive late. Check the version at the point of commitment.</p>
<h3>When volume grows tenfold</h3>
<p>Roll out to a small set of readers from each supported version. Track the active version and age by region. Alert if a region has no usable endpoints even when the publishing service reports success.</p>
<h3>Abuse and defence</h3>
<p>Restrict publication and cleanup to distinct service roles. Reject unapproved sources and validate the candidate independently. Rehearse a refusal of an empty list and preserve an audit trail of the previous active version.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many distinct features are in the rejected file?</p>
<details><summary>Count the names</summary><p>There are six rows but only three distinct names. Both the count and uniqueness checks matter.</p></details>
<p><strong>Advanced.</strong> Keep the stale write but protect the active plan in cleanup. What remains?</p>
<details><summary>Trace the versions</summary><p>Allow the delayed write and skip the active version when deleting. Plan two remains with one address. The record is populated but the newer plan has still been lost.</p></details>
<p><strong>LabFlow.</strong> Identify a generated file and a job that can publish an old result. Propose a reader limit and a rule for accepting a newer revision.</p>
<h3>Check your understanding</h3>
<p>Why did the Cloudflare symptoms fluctuate? A. A fixed cache lifetime. B. Good and bad files alternated. C. A scheduled restart.</p>
<details><summary>Answer</summary><p>B follows from the mixed cluster state. A and C do not explain the reported generation pattern.</p></details>
<p>What made the AWS freshness check stale? A. A different region. B. A shorter plan. C. A newer write during the delay.</p>
<details><summary>Answer</summary><p>C changed the active version. A is outside this race and B says nothing about version order.</p></details>
<p>Which signal was impaired in 2021? A. Live monitoring. B. A file checksum. C. The reader's field count.</p>
<details><summary>Answer</summary><p>A was affected by congestion. B and C concern different checks.</p></details>
<p>Where should the write condition run? A. At job creation. B. At the protected update. C. After cleanup.</p>
<details><summary>Answer</summary><p>B checks current state at commitment. A can become stale and C is too late.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you test a race without relying on luck?”</strong></p>
<p>I'd pause one writer after its initial check, let another commit and then resume the first. I'd verify the final version and run cleanup before checking that the active target still exists.</p>
<p><strong>“What would you measure during a configuration rollout?”</strong></p>
<p>I'd compare candidate size with each reader's limit, then watch the accepted version and request success by group. I'd stop further publication if readers start failing.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Next lesson</a> examines the evidence that a database can be recovered.</p>
<h3>Where would LabFlow intervene?</h3>
<table><tr><th>Point</th><th>Control</th><th>Evidence</th></tr>
<tr><td>Generation</td><td>Count distinct entries</td><td>Duplicates stop publication</td></tr>
<tr><td>Write</td><td>Compare versions atomically</td><td>A delayed writer loses</td></tr>
<tr><td>Cleanup</td><td>Protect live references</td><td>Active addresses remain</td></tr></table>
`,
  vi: `
<p class="lead">Ở công ty có nhiều vùng phục vụ, bạn trực thấy lỗi biến mất rồi quay lại đều đặn. Đội khác phát hiện một tiến trình báo ghi thành công cho thay đổi đáng lẽ đã cũ. Hai đội đều có nhiều bản sao. Điều khó hiểu là vì sao các bản sao lại cùng thống nhất một kết quả chẳng dùng được.</p>
<p>Bạn sẽ đọc ba báo cáo chính thức, lần theo trạng thái mà từng chương trình tự động nhìn thấy. Sau đó mình thử hai cách chặn, một cách kiểm nội dung tệp và một cách kiểm thứ tự ghi.</p>
<h3>Một tệp lớn hơn đi khắp mạng</h3>
<p>Trong <a href="https://blog.cloudflare.com/18-november-2025-outage/">bài của Cloudflare về ngày 18/11/2025</a>, mọi giờ đều tính theo UTC. Lúc 11:05, thay đổi quyền bắt đầu cho phép nhìn thêm thông tin mô tả bảng trong ClickHouse. Truy vấn dựng tệp cho Bot Management chọn tên bảng mà không giới hạn tên cơ sở dữ liệu. Kết quả bắt đầu có các dòng đặc trưng trùng nhau.</p>
<p>Đặc trưng (feature) là một đầu vào của mô hình. Tệp mang danh sách đầu vào tới các máy xử lý yêu cầu. Kích thước tệp tăng khoảng gấp đôi. Bộ đọc giới hạn 200 đặc trưng, trong khi tệp lỗi vượt ngưỡng ấy. Khi nạp tệp, phần mềm proxy gặp lỗi. Từ 11:20, lưu lượng qua mạng bị ảnh hưởng nghiêm trọng.</p>
<pre><code class="language-text">Thông tin bảng → bộ dựng tệp → phát đi toàn mạng → giới hạn bộ đọc
                                                       ↓
                                                Yêu cầu thất bại</code></pre>
<p>Bộ dựng chạy mỗi năm phút. Trong lúc quyền được đổi dần, truy vấn có thể rơi vào phần cụm vẫn trả kết quả cũ. Tệp tốt thay tệp lỗi rồi tệp lỗi lại tới. Báo cáo giải thích vì sao ban đầu đội vận hành nghi có cuộc tấn công.</p>
<p>Khi thay đổi tới mọi máy liên quan trong cụm, lỗi xuất hiện liên tục. Cloudflare dừng cả khâu dựng lẫn phát tệp lỗi, đưa vào một bản tốt đã biết và khởi động lại proxy chính. Đến 14:30, phần lớn lưu lượng chính đã trở lại bình thường. Những phần khác vẫn cần thêm thời gian.</p>
<h3>Hai bên ghi và danh sách địa chỉ biến mất</h3>
<p><a href="https://aws.amazon.com/message/101925/">Báo cáo AWS ngày 19 và 20/10/2025</a> kể một chuỗi khác ở vùng Bắc Virginia, us-east-1. Từ 23:48 PDT ngày 19/10, việc phân giải DNS cho điểm truy cập DynamoDB của vùng gặp lỗi. Đến 02:25 PDT ngày 20/10, thông tin DNS đã được khôi phục. Các bên gọi kết nối lại được khi bản ghi trong bộ nhớ đệm hết hạn, tới 02:40 PDT.</p>
<p>Một bộ lập kế hoạch tạo các phiên bản chứa địa chỉ và trọng số. Những tiến trình độc lập áp dụng kế hoạch cho từng điểm truy cập. Một tiến trình kiểm thấy bản mình cầm mới hơn bản đang dùng, rồi mất nhiều thời gian bất thường để thử lại các lượt cập nhật. Trong lúc đó, tiến trình khác đã áp dụng bản mới hơn nhiều.</p>
<p>Bên đi chậm cuối cùng ghi đè điểm truy cập của vùng bằng bản cũ. Khâu dọn dẹp của bên đi nhanh xoá bản cũ ấy dù nó đang được dùng, khiến điểm truy cập mất hết địa chỉ. Trạng thái sau đó khiến hệ thống tự động không sửa được nữa. Đội vận hành phải can thiệp bằng tay.</p>
<p>Đây là điều kiện đua (race condition). Kết quả phụ thuộc thứ tự hoàn tất của các thao tác độc lập. Phép kiểm phiên bản ban đầu đúng vào lúc chạy. Đến lúc cần dùng kết quả ấy, bên khác đã thay đổi trạng thái.</p>
<h3>Một vùng có thể rất quan trọng dù máy bên ngoài vẫn chạy</h3>
<p>Trong <a href="https://aws.amazon.com/message/12721/">báo cáo AWS ngày 07/12/2021</a>, lúc 07:30 PST, hoạt động tự động tăng năng lực phục vụ làm số kết nối giữa mạng chính và mạng nội bộ ở cùng vùng tăng vọt. Độ trễ khiến các bên gọi tiếp tục kết nối và thử lại. Tắc nghẽn còn làm suy giảm khả năng theo dõi tức thời, khiến việc tìm nguyên nhân khó hơn.</p>
<p>Đội vận hành dùng nhật ký rồi chuyển lưu lượng DNS nội bộ khỏi các đường đang tắc. Đến 09:28 PST, lỗi phân giải DNS đã hết nhưng các ảnh hưởng khác còn kéo dài. Cơ chế lần này khác với chuyện bản ghi rỗng năm 2025.</p>
<p>Khi xem thiết kế, mình suy ra cần lần theo từng phụ thuộc của thao tác phục hồi. Dịch vụ có thể còn máy chạy ở hai vùng nhưng vẫn phải gọi một vùng duy nhất để cấp quyền hoặc đổi đường lưu lượng. Hãy kiểm đường ấy trong buổi diễn tập mất vùng ở môi trường riêng.</p>
<h3>Thử cả hai cơ chế trên máy</h3>
<p>Ví dụ Python đầu tiên ghi một tệp riêng chứa ba đặc trưng lặp hai lần. Bộ đọc nhận tối đa bốn. Ba cộng ba thành sáu, vượt trần hai mục. Khi thiếu chốt kiểm, bộ đọc báo lỗi. Chương trình bắt lỗi để tiếp tục ví dụ thứ hai.</p>
<p>Ví dụ sau sắp trước thứ tự các bước. Bản một đang dùng. Bên đi chậm thấy bản hai mới hơn một. Bản ba được ghi trước. Bên đi chậm làm xong rồi khâu dọn dẹp xoá những bản cũ hơn ba.</p>
<p>Ở lần có chốt, chương trình kiểm ứng viên trước khi kích hoạt và so lại phiên bản ngay lúc ghi. Khâu dọn còn giữ bản đang dùng. Mình cố định thứ tự để lặp lại được cuộc đua. Lab không dựng cơ sở dữ liệu phân tán hay máy DNS.</p>
<p>Nhấn Ctrl+C để dừng hoặc đặt STOP trong thư mục chạy trước lượt thử tiếp. Tệp đặc trưng nằm trong thư mục tạm được dọn khi thoát. Chương trình không đụng tới mạng hay cấu hình sẵn có.</p>
<p>Lưu mã vào <code>cloudflare-aws.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Bộ đọc đầu gặp lỗi vì vượt trần. Bản đang dùng sau đó là hai nhưng số địa chỉ bằng 0. Chốt kiểm từ chối nạp sáu dòng mới. Danh sách <code>active</code> trong bộ nhớ vẫn có ba mục. Tệp <code>features</code> đã bị ghi đè trước lúc kiểm nên vẫn chứa cả sáu dòng. Lượt ghi muộn không thay được bản ba, bản này vẫn giữ một địa chỉ.</p>
<p>Mô hình đổi hai cách bảo vệ cùng lúc. Để tách tác dụng, thử bỏ riêng phần giữ bản đang dùng lúc dọn, vẫn giữ điều kiện ghi. Với thứ tự này, bản ba vẫn còn. Quy tắc dọn khác vẫn có thể xoá bản hợp lệ, nên hãy kiểm riêng điều kiện giữ bản đang dùng.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Ví dụ PostgreSQL giả định tên điểm truy cập là duy nhất, phiên bản là số luôn có giá trị và địa chỉ nằm trong mảng văn bản. Khoá dòng buộc các bên ghi vào cùng đích phải lần lượt làm việc. Lệnh cập nhật chỉ nhận bản mới hơn có danh sách khác rỗng. RETURNING cho bên gọi biết có dòng nào đổi không.</p>
<p>Thử hai phiên trong cơ sở dữ liệu riêng. Ghi xong bản ba rồi gửi bản hai, bạn cần thấy không có dòng nào trả về. Thử tiếp bản bốn với mảng rỗng. Đọc lại để xác nhận bản ba vẫn còn. Từng địa chỉ trong mảng cần được kiểm riêng. Mình đã chạy lần lượt ba lượt cập nhật trên cụm PostgreSQL 18.4 tạm. Chỉ bản ba làm đổi dòng. Bài thử hai phiên còn kiểm được chuyện một bên phải đợi bên kia.</p>
<p>Ví dụ dùng mức cô lập Read Committed. Nếu thử ở mức chặt hơn, một giao dịch cạnh tranh có thể cần chạy lại sau lỗi tuần tự hoá. Nếu kế hoạch nằm ở bảng khác, cho khâu dọn dùng cùng khoá và bảo vệ bản còn được tham chiếu bằng khoá ngoại. Chỉ kiểm phiên bản ở phía gọi sẽ để hở khoảng thời gian giữa lúc xem và lúc ghi.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chỉ theo dõi số byte vì đường truyền có giới hạn. Tệp nhỏ vẫn có thể chứa quá nhiều đặc trưng. Kiểm đúng đơn vị mà bộ đọc giới hạn rồi kiểm các mục có trùng trước khi phát đi.</p>
<p>Có đội tin nhiều bản sao sẽ ngăn ghi đè bằng dữ liệu cũ. Càng nhiều bên ghi, quyết định cũ càng có cơ hội tới muộn. Kiểm phiên bản ngay lúc chốt thay đổi.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Phát trước cho nhóm nhỏ có đủ các phiên bản bộ đọc đang hỗ trợ. Theo dõi phiên bản đang dùng và tuổi bản ấy theo vùng. Báo lỗi nếu một vùng không còn điểm truy cập dùng được dù nơi phát vẫn báo thành công.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tách quyền phát hành và quyền dọn dẹp cho hai vai dịch vụ. Từ chối nguồn chưa được duyệt rồi kiểm ứng viên độc lập. Diễn tập từ chối danh sách rỗng và lưu dấu vết phiên bản trước đó.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Tệp bị từ chối có bao nhiêu đặc trưng khác nhau?</p>
<details><summary>Xem cách đếm</summary><p>Có sáu dòng nhưng chỉ ba tên khác nhau. Cả phép đếm lẫn phép kiểm trùng đều có ích.</p></details>
<p><strong>Nâng cao.</strong> Cho ghi bản cũ nhưng bảo vệ bản đang dùng lúc dọn. Kết quả còn gì?</p>
<details><summary>Lần theo phiên bản</summary><p>Cho phép lượt ghi muộn và bỏ qua bản đang dùng lúc xoá. Bản hai còn một địa chỉ. Bản ghi có dữ liệu nhưng bản mới hơn vẫn bị thay mất.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một tệp tự sinh và một việc có thể phát kết quả cũ. Đề xuất giới hạn của bộ đọc và quy tắc nhận bản mới.</p>
<h3>Tự kiểm tra</h3>
<p>Vì sao lỗi Cloudflare lúc có lúc không? A. Bộ nhớ đệm có hạn cố định. B. Tệp tốt và lỗi thay nhau tới. C. Máy khởi động theo lịch.</p>
<details><summary>Đáp án</summary><p>B phù hợp trạng thái khác nhau trong cụm. A và C không giải thích cách tệp được dựng theo báo cáo.</p></details>
<p>Điều gì khiến phép kiểm phiên bản của AWS hết giá trị? A. Vùng khác. B. Kế hoạch ngắn hơn. C. Bên khác ghi bản mới trong lúc chờ.</p>
<details><summary>Đáp án</summary><p>C làm đổi phiên bản đang dùng. A nằm ngoài cuộc đua này, B chưa nói gì về thứ tự.</p></details>
<p>Tín hiệu nào bị ảnh hưởng năm 2021? A. Theo dõi tức thời. B. Tổng kiểm tệp. C. Số trường bộ đọc.</p>
<details><summary>Đáp án</summary><p>A chịu ảnh hưởng của tắc nghẽn. B và C thuộc các phép kiểm khác.</p></details>
<p>Nên đặt điều kiện ghi ở đâu? A. Lúc tạo việc. B. Ngay trong lượt cập nhật có khoá. C. Sau khi dọn.</p>
<details><summary>Đáp án</summary><p>B kiểm trạng thái hiện tại lúc ghi. A có thể hết giá trị, C quá muộn.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Em thử cuộc đua thế nào để khỏi chờ may mắn?”</strong></p>
<p>Em dừng một bên sau phép kiểm đầu, cho bên kia ghi xong rồi mới cho bên đầu đi tiếp. Em kiểm phiên bản cuối, chạy khâu dọn rồi xác nhận đích đang dùng vẫn còn.</p>
<p><strong>“Em đo gì khi phát cấu hình?”</strong></p>
<p>Em so kích thước ứng viên với giới hạn từng bộ đọc rồi xem bản được nhận và tỉ lệ thành công theo nhóm. Nếu bộ đọc bắt đầu lỗi, em dừng phát tiếp.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Bài kế tiếp</a> sẽ xem bằng chứng nào giúp mình tin cơ sở dữ liệu có thể phục hồi.</p>
<h3>Nếu là LabFlow thì chặn ở đâu?</h3>
<table><tr><th>Điểm chặn</th><th>Cách làm</th><th>Bằng chứng</th></tr>
<tr><td>Khi dựng</td><td>Đếm mục khác nhau</td><td>Dòng trùng chặn phát hành</td></tr>
<tr><td>Lúc ghi</td><td>So phiên bản ngay khi ghi</td><td>Bản tới muộn bị từ chối</td></tr>
<tr><td>Lúc dọn</td><td>Giữ bản còn tham chiếu</td><td>Địa chỉ đang dùng vẫn còn</td></tr></table>
`,
});
