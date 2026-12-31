import { bai, code } from './s03-bai.mjs';

const example = `
const pending = new Map();

export function readPage(scope, channel, cursor, load) {
  const key = JSON.stringify([scope, channel, cursor]);
  if (pending.has(key)) return pending.get(key);
  const work = Promise.resolve()
    .then(() => load(scope, channel, cursor))
    .finally(() => pending.delete(key));
  pending.set(key, work);
  return work;
}
`;

export default bai({
  title: "12.5 — Discord’s message-store migration done right, and Ticketmaster’s 2022 peak|||12.5 — Discord chuyển kho tin nhắn làm ĐÚNG, và đỉnh tải của Ticketmaster 2022",
  slug: "vhl-12-5-discord-ticketmaster",
  description: "Đọc cách Discord chuyển kho tin nhắn, đo truy vấn tránh được khi gom lượt đọc và phân biệt các loại nhu cầu trong đỉnh tải Ticketmaster.",
  file: "discord-ticketmaster.mjs",
  output: `
shared false queries 100 correct 100
later_queries 101 pending 0
shared true queries 2 correct 100
later_queries 3 pending 0
`,
  real: { en: code('javascript', example), vi: code('javascript', example) },
  en: `
<p class="lead">A lecturer posts a link to a room list. Ninety students open the same page and ten more follow a link to another page. The storage team sees a hundred queries. A developer suggests moving to a faster database. Before planning that move, the team wants to know how many distinct answers it actually needs.</p>
<p>You will read how Discord prepared a migration and reduced repeated work upstream. You will then measure the effect of sharing an in-flight query and use the Ticketmaster peak to ask what this technique can do for a different kind of demand.</p>
<h3>A busy partition can affect its neighbours</h3>
<p>In <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord's engineering account of its message store</a>, messages in Cassandra were partitioned by channel and a time bucket. A partition is a group of records stored together. A busy channel can attract many concurrent reads to the same group even if other channels are quiet.</p>
<p>A read may need to consult several files on disk. A backlog of compaction, the process that combines those files, can increase that work. Discord describes unpredictable latency, operational effort and the impact of hot partitions on other traffic.</p>
<p>A new database can improve the cost of individual operations while the incoming requests still concentrate on the same data. Discord worked on the route between the application and the database as well as preparing ScyllaDB.</p>
<h3>One query for several callers</h3>
<p>Request coalescing means sharing work that is already in progress. Discord's data services sit between the API and storage. When concurrent requests need the same row, the first triggers a query and others wait for its result.</p>
<pre><code class="language-text">same channel → same service instance → matching work in progress
                                          ↓
                                   one storage read
                                          ↓
                                    several replies</code></pre>
<p>The team used consistent hashing to route requests for a channel to the same instance. This is a way of choosing a destination from a stable key. Bringing related requests together makes local sharing more effective. Requests within one channel can still need different pages.</p>
<p>Consider a group of ninety identical reads and another ten identical reads for a different page. One query per request gives a hundred. One query per group gives two. Subtract two from a hundred to get 98 avoided queries, a reduction of 98 percent for this particular batch.</p>
<h3>How the move proceeded</h3>
<p>Discord began writing new data to Cassandra and ScyllaDB. A first migration tool gave an estimate of three months. The team built another approach that copied ranges of data and recorded progress locally in SQLite. Its estimate fell to nine days. These were forecasts for that project. A checkpoint records which range is complete so the copying process can resume from a known position. Checkpoints alone cannot show that the target contains the right rows.</p>
<p>Near the end, a few ranges were still timing out because they contained many tombstones. A tombstone records a deletion until the storage system can safely remove the corresponding data. Compaction of the affected range allowed the team to finish.</p>
<p>The team compared results from a small share of reads sent to both stores. It also checked how the new cluster handled production traffic before making ScyllaDB primary. My inference for a migration review is to track the oldest unfinished range and the result of comparison reads alongside the percentage copied.</p>
<h3>A different peak in November 2022</h3>
<p>In <a href="https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/">Ticketmaster's explanation of the sale</a>, more than 3.5 million people had registered in advance. More than two million tickets were sold on November 15, 2022. The company reported bots and record traffic. The general sale was cancelled.</p>
<p>These figures count different things. Registration counts people and sales count tickets. They do not establish a request rate or tell us how many requests were identical. The date is given as a calendar date without a clock time here.</p>
<p>For a booking service, I would distinguish readers looking at a shared availability page from buyers trying to reserve a particular seat. Several readers may need the same answer. Each reservation needs its own decision about ownership and remaining capacity.</p>
<h3>Measure the work reaching storage</h3>
<p>Use Node 22 or later. The query function represents a small store, counts every call and waits five milliseconds. That wait gives other callers time to arrive. The returned string identifies the page so that we can check every reply.</p>
<p>The driver starts a hundred reads before waiting for the group. Without sharing, each calls the store. With sharing, the first caller puts a promise in a map under its key. Later callers use that promise until the query settles.</p>
<p>After each group, the driver requests A once more. The map removes completed work, so a later request starts a new query. This is a count of calls to a local function, with no external service, persistent cache or actual ticket inventory.</p>
<p>Press Ctrl+C to stop, or put STOP in the working directory to prevent the next case from starting. The timers finish within the run and no files or child processes are created.</p>
<p>Save this as <code>discord-ticketmaster.mjs</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>The first group makes a hundred calls and gets a hundred correct replies. The second needs only two calls for the same number of correct replies. Both make another call for the later read. The final pending count is zero.</p>
<p>The result depends on overlap. If the first query finishes before the next starts, the second caller must start fresh work. A count of distinct page names over a whole day would give a poor estimate of the benefit.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>The example uses a structured key containing an authorised scope, a channel and a cursor. A cursor identifies the position from which a page should be read. The scope must already reflect the caller's permission to see the result. Include any other input that changes the answer.</p>
<p>Promise.resolve schedules the loader after the map entry is installed. The finally handler removes the entry even if the load fails. In a test, make the first read fail and check that all waiting callers see the error. Then make the loader healthy and check that a new request can succeed.</p>
<p>Also issue two requests with different scopes. Expect two loads even when the channel and cursor match. For a caller that leaves early, cancel its own wait without unexpectedly cancelling work still needed by other callers.</p>
<h3>Common mistakes</h3>
<p>A developer uses only the channel as the key because routing already uses it. Two pages then share one result and somebody sees messages from the wrong position. Use the full identity of the requested answer.</p>
<p>A migration dashboard shows nearly all data copied, so the team assumes the final ranges are cheap. The slowest range can dominate the remaining time. Check its progress and compare the new store with the old one on representative reads.</p>
<h3>When volume grows tenfold</h3>
<p>Track the number of distinct in-flight keys and waiters per key. A rush of distinct pages can still exhaust the database pool. Limit concurrent loads, set a deadline and measure the effect of a failed shared query on all its callers.</p>
<h3>Abuse and defence</h3>
<p>Enforce authorisation before sharing work. Bound the number of keys and waiting callers per account, and keep sensitive identifiers out of metric labels. Verify with two test accounts that private results cannot cross a permission boundary.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What is the reduction for the first hundred reads?</p>
<details><summary>Work it out</summary><p>The count falls from 100 to two. Divide the 98 avoided calls by 100 to get 98 percent. The later read belongs to a different interval.</p></details>
<p><strong>Advanced.</strong> Give each caller a different key. What happens to the two counts?</p>
<details><summary>Try a different fixture</summary><p>Use String(i) for each key. Both runs now make a hundred calls and return a hundred correct replies. Each later read adds one call.</p></details>
<p><strong>LabFlow.</strong> Identify a shared read during registration and a write that must remain separate. Propose a key and a way to compare both stores during migration.</p>
<h3>Check your understanding</h3>
<p>What is shared by callers that overlap? A. The pending query. B. A permanent copy. C. A seat reservation.</p>
<details><summary>Answer</summary><p>A is the in-flight work. B would survive completion and C needs a separate ownership decision.</p></details>
<p>Why route by channel? A. To make every page identical. B. To bring related reads together. C. To remove access checks.</p>
<details><summary>Answer</summary><p>B increases opportunities to share. A ignores the cursor and C would break isolation.</p></details>
<p>What held up the final ranges? A. A shortage of users. B. A ticket sale. C. Many deletion markers.</p>
<details><summary>Answer</summary><p>C follows from the migration account. A and B do not explain those read timeouts.</p></details>
<p>What can you infer from ticket sales alone? A. The number of requests per second. B. The reported sales volume. C. The number of unique queries.</p>
<details><summary>Answer</summary><p>B is the quantity reported. A needs a traffic trace and C needs information about individual requests.</p></details>
<h3>At an interview</h3>
<p><strong>“When would you avoid sharing a query?”</strong></p>
<p>I'd avoid it if two callers could legitimately receive different answers. I'd check permissions, filters and the requested page first. For a write I'd want a separate decision about the intended effect.</p>
<p><strong>“When would you switch the primary store?”</strong></p>
<p>I'd want evidence that copying finished, new writes reached the target and comparison reads agreed. Then I'd check the target under representative demand and agree on what would make us stop.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-6-quiz">Next lesson</a> tests your decisions across the five cases.</p>
<h3>Where would LabFlow intervene?</h3>
<table><tr><th>Point</th><th>Control</th><th>Evidence</th></tr>
<tr><td>Shared reads</td><td>Combine identical pending work</td><td>Fewer queries with correct replies</td></tr>
<tr><td>Migration</td><td>Compare reads and track ranges</td><td>No unfinished range at cutover</td></tr>
<tr><td>Booking peak</td><td>Limit admission to writes</td><td>Capacity remains consistent</td></tr></table>
`,
  vi: `
<p class="lead">Giảng viên gửi đường dẫn danh sách phòng. Chín mươi sinh viên cùng mở một trang, mười bạn khác mở trang kế bên. Đội quản lý dữ liệu thấy một trăm câu truy vấn. Có người đề nghị chuyển sang cơ sở dữ liệu nhanh hơn. Trước khi tính chuyện chuyển, cả đội muốn biết thực ra cần bao nhiêu câu trả lời khác nhau.</p>
<p>Bạn sẽ xem Discord chuẩn bị chuyển kho và giảm việc lặp ở phía trước cơ sở dữ liệu thế nào. Sau đó mình đo hiệu quả khi dùng chung truy vấn đang chạy rồi nhìn sang đỉnh tải Ticketmaster để biết cách ấy giúp được phần nào.</p>
<h3>Một phân vùng bận có thể làm hàng xóm chậm theo</h3>
<p>Trong <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">bài kỹ thuật về kho tin nhắn của Discord</a>, tin nhắn ở Cassandra được chia theo kênh và khoảng thời gian. Một phân vùng (partition) là nhóm bản ghi được lưu cùng nhau. Một kênh đông người có thể kéo hàng loạt lượt đọc đồng thời tới cùng nhóm dù những kênh khác rất vắng.</p>
<p>Một lượt đọc có thể phải xem nhiều tệp trên ổ. Nếu việc gộp tệp (compaction) bị tồn, lượng việc cần làm còn tăng. Discord kể về độ trễ khó đoán, công sức vận hành và cách phân vùng quá bận ảnh hưởng tới lưu lượng khác.</p>
<p>Đổi cơ sở dữ liệu có thể giảm chi phí từng thao tác, trong khi yêu cầu vẫn dồn vào cùng một chỗ. Vì vậy, bên cạnh việc chuẩn bị ScyllaDB, Discord còn sửa đường đi từ ứng dụng tới kho dữ liệu.</p>
<h3>Một truy vấn phục vụ nhiều người</h3>
<p>Gom yêu cầu trùng (request coalescing) là chia sẻ việc đang chạy. Dịch vụ dữ liệu của Discord nằm giữa API và kho. Khi nhiều người cần cùng một dòng trong cùng khoảng thời gian, người đầu làm phát sinh truy vấn, những người sau đợi kết quả ấy.</p>
<pre><code class="language-text">Cùng kênh → cùng tiến trình phục vụ → tìm việc đang chạy
                                          ↓
                                    một lượt đọc kho
                                          ↓
                                    nhiều câu trả lời</code></pre>
<p>Đội dùng băm nhất quán (consistent hashing) để đưa yêu cầu của một kênh về cùng một tiến trình. Cách này chọn đích từ một khoá ổn định. Đưa những lượt liên quan về gần nhau giúp dễ dùng chung việc đang làm. Tuy nhiên, trong một kênh vẫn có thể có người cần trang khác.</p>
<p>Quay lại lớp học. Chín mươi lượt đọc giống nhau ở trang đầu, mười lượt khác cùng đọc trang kế. Mỗi lượt một truy vấn thì có một trăm. Mỗi nhóm một truy vấn thì còn hai. Lấy một trăm trừ hai, tiết kiệm 98 lượt, tức giảm 98 phần trăm trong đúng lô này.</p>
<h3>Chuyện chuyển kho diễn ra thế nào?</h3>
<p>Discord bắt đầu ghi dữ liệu mới vào cả Cassandra lẫn ScyllaDB. Công cụ chuyển đầu tiên ước tính cần ba tháng. Đội làm cách khác, sao chép theo từng dải dữ liệu và ghi tiến độ cục bộ vào SQLite. Ước tính mới còn chín ngày. Đây là dự báo cho chính dự án ấy. Mốc tiến độ (checkpoint) ghi dải đã hoàn tất để lần chạy sau biết chép tiếp từ đâu. Chỉ nhìn mốc này thì chưa biết các dòng ở đích đã đúng hay chưa.</p>
<p>Gần xong, vài dải vẫn bị hết hạn chờ vì chứa nhiều dấu xoá (tombstone). Dấu này ghi nhận một lần xoá tới khi kho có thể bỏ phần dữ liệu tương ứng một cách an toàn. Sau khi gộp tệp ở dải bị ảnh hưởng, đội hoàn tất được việc chuyển.</p>
<p>Đội gửi một phần nhỏ lượt đọc tới cả hai kho để so kết quả. Họ còn kiểm cụm mới dưới tải thật trước khi chuyển vai chính sang ScyllaDB. Từ đây mình suy ra khi duyệt kế hoạch chuyển, nên xem dải chưa xong lâu nhất và kết quả so lượt đọc bên cạnh phần trăm đã chép.</p>
<h3>Một kiểu đỉnh tải khác vào tháng 11/2022</h3>
<p>Theo <a href="https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/">thông báo của Ticketmaster về đợt bán vé</a>, hơn 3,5 triệu người đăng ký trước. Ngày 15/11/2022, hơn hai triệu vé được bán. Công ty cho biết có bot và lượng truy cập đạt mức kỷ lục. Đợt mở bán chung bị huỷ.</p>
<p>Hai con số đếm hai thứ khác nhau. Đăng ký đếm người, bán vé đếm vé. Từ đó mình chưa biết mỗi giây có bao nhiêu lượt gọi hay bao nhiêu lượt giống nhau. Ở đây mình dùng ngày bán, không gán giờ cho sự kiện.</p>
<p>Nếu vận hành một hệ thống đặt chỗ, mình sẽ tách người xem trang tình trạng chung khỏi người muốn giữ một ghế cụ thể. Nhiều người xem có thể dùng chung câu trả lời. Mỗi lượt giữ chỗ cần quyết định riêng về người được giữ và số chỗ còn lại.</p>
<h3>Đo lượng việc tới kho</h3>
<p>Dùng Node 22 trở lên. Hàm query đóng vai một kho nhỏ, đếm từng lượt gọi rồi đợi năm mili giây. Khoảng đợi cho những người khác kịp tới. Chuỗi trả về cho biết trang nào đã được đọc để mình kiểm từng câu trả lời.</p>
<p>Chương trình khởi động một trăm lượt đọc trước khi đợi cả nhóm. Khi chưa gom, mỗi lượt gọi xuống kho. Khi có gom, người đầu đặt một lời hứa (promise) vào bảng theo khoá. Những người tới sau dùng chung lời hứa đó cho tới khi truy vấn kết thúc.</p>
<p>Sau mỗi nhóm, chương trình hỏi trang A thêm lần nữa. Bảng đã bỏ việc hoàn tất nên lượt tới sau mở truy vấn mới. Mình đếm lượt gọi hàm cục bộ, không có dịch vụ ngoài, bộ nhớ đệm lâu dài hay kho vé thật.</p>
<p>Nhấn Ctrl+C để dừng hoặc đặt tệp STOP vào thư mục chạy để ngăn trường hợp tiếp theo bắt đầu. Các bộ hẹn giờ kết thúc trong lần chạy, chương trình không tạo tệp hay tiến trình con.</p>
<p>Lưu mã vào <code>discord-ticketmaster.mjs</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Nhóm đầu gọi một trăm lần và nhận một trăm câu trả lời đúng. Nhóm sau chỉ cần hai lần gọi để trả đúng cho từng ấy người. Cả hai đều thêm một lượt gọi khi đọc lại sau đó. Cuối cùng không còn việc nào đang đợi.</p>
<p>Kết quả tuỳ vào khoảng thời gian chồng nhau. Nếu truy vấn đầu xong trước lúc người sau tới, người sau phải bắt đầu việc mới. Chỉ đếm số trang khác nhau trong cả ngày sẽ khó ước tính được phần tiết kiệm.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Ví dụ dùng khoá có cấu trúc gồm phạm vi đã cấp quyền, kênh và con trỏ (cursor). Con trỏ chỉ vị trí bắt đầu đọc trang. Phạm vi phải phản ánh đúng quyền xem kết quả của bên gọi. Thêm vào khoá mọi đầu vào khác có thể làm đổi câu trả lời.</p>
<p>Promise.resolve giúp hàm tải chạy sau khi bảng đã có mục tương ứng. Khối finally xoá mục cả khi tải lỗi. Khi thử, cho lượt đầu hỏng rồi kiểm mọi người đang đợi đều nhận lỗi. Sau đó cho hàm tải hoạt động lại, kiểm lượt mới có thể thành công.</p>
<p>Gửi thêm hai yêu cầu có phạm vi khác nhau. Bạn cần thấy hai lượt tải dù kênh và con trỏ giống nhau. Nếu một người bỏ đi sớm, chỉ huỷ phần chờ của người ấy để những người khác vẫn nhận được kết quả.</p>
<h3>Lỗi hay gặp</h3>
<p>Có bạn lấy mỗi tên kênh làm khoá vì đường đi đã dùng tên ấy. Hai trang bị gom chung, người dùng nhìn thấy tin nhắn ở sai vị trí. Hãy dùng đủ các yếu tố quyết định câu trả lời.</p>
<p>Bảng chuyển dữ liệu báo gần xong nên đội nghĩ các dải cuối sẽ dễ chép. Dải chậm nhất có thể chiếm phần lớn thời gian còn lại. Kiểm tiến độ riêng và so kết quả đọc ở hai kho với các lượt đại diện.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Theo dõi số khoá đang chạy và số người đợi mỗi khoá. Một đợt dồn toàn trang khác nhau vẫn có thể dùng hết nhóm kết nối. Giới hạn số lượt tải đồng thời, đặt hạn chờ rồi đo một truy vấn chung bị hỏng ảnh hưởng bao nhiêu người.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Kiểm quyền trước khi chia sẻ việc. Giới hạn số khoá và số lượt chờ theo tài khoản, tránh đưa mã nhạy cảm vào nhãn số đo. Dùng hai tài khoản thử để kiểm kết quả riêng không lọt qua ranh giới quyền.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Lô một trăm lượt đầu giảm được bao nhiêu phần trăm truy vấn?</p>
<details><summary>Xem cách tính</summary><p>Từ 100 xuống hai, tránh được 98 lượt. Chia 98 cho 100, được 98 phần trăm. Lượt đọc sau thuộc khoảng khác.</p></details>
<p><strong>Nâng cao.</strong> Cho mỗi người một khoá riêng. Hai lần chạy cho kết quả gì?</p>
<details><summary>Thử đổi dữ liệu</summary><p>Dùng String(i) cho từng khoá. Cả hai lần đều gọi một trăm lượt và trả đúng một trăm câu. Lượt đọc sau thêm một lần gọi ở mỗi trường hợp.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một lượt đọc có thể dùng chung trong giờ đăng ký và một lệnh ghi cần tách riêng. Đề xuất khoá và cách so hai kho khi chuyển dữ liệu.</p>
<h3>Tự kiểm tra</h3>
<p>Người gọi trùng nhau về thời gian dùng chung gì? A. Truy vấn đang chạy. B. Bản lưu vĩnh viễn. C. Một lượt giữ ghế.</p>
<details><summary>Đáp án</summary><p>A là phần việc đang làm. B vẫn tồn tại sau khi xong, C cần quyết định riêng về quyền giữ.</p></details>
<p>Vì sao định tuyến theo kênh? A. Để mọi trang giống nhau. B. Để đưa các lượt liên quan về cùng nơi. C. Để bỏ kiểm quyền.</p>
<details><summary>Đáp án</summary><p>B tăng cơ hội dùng chung. A bỏ qua con trỏ, C làm mất cách ly dữ liệu.</p></details>
<p>Điều gì làm chậm các dải cuối? A. Thiếu người dùng. B. Đợt bán vé. C. Nhiều dấu xoá.</p>
<details><summary>Đáp án</summary><p>C đúng theo báo cáo chuyển kho. A và B không giải thích việc đọc bị hết hạn.</p></details>
<p>Chỉ từ số vé bán, bạn biết được gì? A. Lượt gọi mỗi giây. B. Lượng vé bán được báo cáo. C. Số truy vấn khác nhau.</p>
<details><summary>Đáp án</summary><p>B là đại lượng được công bố. A cần dấu vết lưu lượng, C cần thông tin về từng lượt gọi.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Khi nào em tránh gom truy vấn?”</strong></p>
<p>Em tránh gom nếu hai người có thể nhận hai câu trả lời khác nhau mà cả hai đều đúng. Em xem quyền, bộ lọc và trang cần đọc trước. Với lệnh ghi, em cần quyết định riêng về tác động mong muốn.</p>
<p><strong>“Khi nào em chuyển vai chính sang kho mới?”</strong></p>
<p>Em cần bằng chứng đã chép xong, lượt ghi mới tới được đích và kết quả đọc đối chiếu khớp. Sau đó em kiểm sức chịu tải của kho mới rồi thống nhất điều kiện dừng.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-6-quiz">Bài kế tiếp</a> kiểm tra các quyết định qua năm tình huống.</p>
<h3>Nếu là LabFlow thì chặn ở đâu?</h3>
<table><tr><th>Điểm chặn</th><th>Cách làm</th><th>Bằng chứng</th></tr>
<tr><td>Lượt đọc chung</td><td>Gom việc trùng đang chạy</td><td>Ít truy vấn hơn, trả đúng từng người</td></tr>
<tr><td>Khi chuyển kho</td><td>So lượt đọc và theo dõi từng dải</td><td>Không còn dải dở lúc chuyển</td></tr>
<tr><td>Giờ đặt phòng</td><td>Giới hạn lượt ghi được nhận</td><td>Số chỗ còn lại vẫn khớp</td></tr></table>
`,
});
