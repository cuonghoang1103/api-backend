import { bai, code } from './s03-bai.mjs';

const example = `
purpose      destination   fields           reader         retention   owner
booking      database      student,room     booking API    term        registrar
reminder     mail service  email,time       sender         7 days      messaging
diagnosis    event log     job ID,status    support        2 days      operations
`;

export default bai({
  title: "7.1 — Mapping personal data: what you hold, where it flows, who reads it, how long you keep it|||7.1 — Lập bản đồ dữ liệu cá nhân: giữ gì, chảy đi đâu, ai đọc, giữ bao lâu",
  slug: 'vhl-7-1-ban-do-du-lieu',
  description: "Lần theo dữ liệu của một lượt đặt phòng từ biểu mẫu tới nhật ký, bản sao và dịch vụ ngoài. Kiểm tra bản đồ bằng dữ liệu giả trong SQLite.",
  file: 'ban-do-du-lieu.py',
  output: `
before
students.id matches 0
students.email matches 2
bookings.student_id matches 0
bookings.note matches 1
events.message matches 1
after
students.id matches 0
students.email matches 2
bookings.student_id matches 0
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">A student asks which people have seen her email address. The support engineer checks the account table and names two teams. Later a developer finds the address in a booking note, a delivery log and a spreadsheet on a laptop. The answer was wrong even though the database permissions were correct.</p>
<p>You will trace a single booking through LabFlow, build a map that a colleague can use during a deletion request and test whether a change actually stopped a copy from being made.</p>
<h3>Start with a person and a purpose</h3>
<p>Imagine a student who needs a room for an afternoon. The desk needs to know who can use the room, when it is available and how to reach the student if the room closes. A second contact address might be convenient. Ask what decision depends on it before putting it on the form.</p>
<p>A data inventory names the information you hold. A data flow map adds the places it travels, the reason for each copy and the people or services that can read it. A diagram of machines alone misses the spreadsheet someone downloads at the end of the day.</p>
<pre><code class="language-text">Booking form → API → booking table → replica → backup
                 ↓          ↓
             access log   notification worker → delivery service
                            ↓
                     support export → laptop</code></pre>
<p>Follow one fictional booking from the form. The API receives an account identifier from the session. It writes a room number and time. The worker looks up an address and passes it to a delivery service. Support can see the delivery state. Ask whether support needs the address itself or just the result of the send.</p>
<h3>What counts as personal data?</h3>
<p>Article 2 of Vietnam's Law 91/2025/QH15 covers information that identifies or helps identify a particular person. A student number can do that when the school can connect it to a name. A room number alone might say very little. A room number and a precise time can reveal a person's movements when combined with a timetable.</p>
<p>The law distinguishes basic and sensitive personal data. Basic information includes familiar identity details under the applicable list. Sensitive information is closely tied to privacy and can cause direct harm when exposed. Health information and biometric data deserve special care. Check the current lists under Decree 356/2025/ND-CP before assigning a legal category.</p>
<p>Article 3 requires a clear purpose and a scope suited to it. The period of storage must fit that purpose unless another legal rule applies. For a booking reminder, retaining a delivery result for a short troubleshooting window may suffice. Keeping the full message for years needs its own justification.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<h3>Count copies as well as rows</h3>
<p>Suppose 2,000 students make three bookings each. That is 6,000 booking rows. A delivery service receives one address per booking and a debug log records it once more. You have 12,000 extra appearances of the address, even though the number of people remains 2,000.</p>
<p>If the team stops logging addresses tomorrow, yesterday's records remain. Give the old log a separate entry with its own expiry and owner. Record the same distinction for backups, which may contain a copy long after the live row has changed.</p>
<p>On a development laptop, ask whether the engineer really needs the original export. A small synthetic set can reproduce a defect in date handling. If a case needs a particular pattern, preserve the pattern and replace the person's details before the data reaches the laptop.</p>
<h3>Look inside the sample</h3>
<p>This exercise uses SQLite in memory. The schema contains two student records, two bookings and a debug event. The scanner uses a simple pattern for email-like text. It also reports known identifiers even though they contain no email.</p>
<p>Save the code as <code>ban-do-du-lieu.py</code> and run the command below.</p>
<!-- lab -->
<p>The two addresses in students.email are expected. The booking note and the debug message each contain an extra match. After replacing those two values, the scanner still finds the two legitimate addresses and reports the identifiers.</p>
<p>Notice what a zero beside bookings.student_id means. The scanner found no email there. The identifier can still link a booking to a student. A pattern is a useful lead for a reviewer. It cannot classify a column by itself.</p>
<p>The lab changes existing rows. To stop new copies in a real service, change the code that writes them. Submit a fresh synthetic booking, then inspect the output of the worker, the log collector and the export. If the address reappears, the map is still incomplete.</p>
<h3>Putting it into a real system</h3>
<p>Start with one row per purpose and destination. The example below is a working inventory for a fictional service. The retention periods are sample engineering choices. Ask the owner to justify each one and check applicable requirements.</p>
<!-- real -->
<p>The first row gives the operator a place to check when someone asks about a booking. The second identifies the outside service and the person responsible for its configuration. The third explains why an engineer can troubleshoot a send without reading the destination address.</p>
<p>During a release, compare the fields that leave the service with this inventory. Ask the delivery provider what it retains and whether another organisation receives the message. Record the region of processing. Article 20 covers several forms of cross-border transfer, including certain uses of platforms outside Vietnam.</p>
<h3>Common mistakes</h3>
<p>A team searches only for columns called name or email because it expects the schema to tell the whole story. Notes, filenames and error text can carry the same information. Inspect a controlled sample with restricted access and report counts rather than raw values.</p>
<p>Another team records only the destination it owns. That leaves out exports retained by support and contractors. Ask the person who receives the file what happens after the first download. A second copy in a shared folder needs its own controls.</p>
<h3>When volume grows tenfold</h3>
<p>At twenty thousand students, a manual review of every record is expensive and risky. Track changes to schemas and outgoing fields in the release process. Sample each new route with test data and assign an owner to every destination. Reconcile the map with the service list periodically.</p>
<p>A new analytics pipeline can turn several harmless-looking fields into a detailed profile. Review combinations when a new consumer joins data from different services. An inventory built one field at a time can hide this effect.</p>
<h3>Abuse and defence</h3>
<p>An employee with permission to export a timetable may be able to collect contact details that the task does not require. Provide a restricted export and log the purpose, number of rows and requesting role. Keep the output out of shared logs. Test with a support account that should see the room but not the address.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many email appearances disappear from the sample?</p>
<details><summary>Show the count</summary><p>There are four matches across the two student rows, the note and the message. Two remain in the student table. The cleanup removes two appearances.</p></details>
<p><strong>Advanced.</strong> Add a third booking with an address in a free-text note. Make the cleanup cover it and check that the two legitimate addresses survive.</p>
<details><summary>One solution</summary><p>Insert a booking for student two with a note containing b@example.test. The note now has two matches. Change the update to select notes containing the test address marker, then run the inventory again. Only students.email should still have email matches. In a real dataset review the intended rows before changing them.</p></details>
<p><strong>LabFlow.</strong> Trace a borrowed device from the request to the return receipt. Record who reads each copy, how long it stays and what happens when the student asks for a correction. Start with one fictional request.</p>
<h3>Check your understanding</h3>
<p>1. Which field can identify a student through another table? A. An internal student ID. B. A room count alone. C. A fixed page title.</p>
<details><summary>Answer</summary><p>A links to the account. B and C describe the service without identifying anyone in this example.</p></details>
<p>2. The scanner finds zero emails in a column. What follows? A. It is anonymous. B. It has no pattern matches. C. It can be published.</p>
<details><summary>Answer</summary><p>B is the observation. A and C require separate checks of meaning and access.</p></details>
<p>3. A worker sends an address to a vendor. What belongs in the map? A. Only the API name. B. Only the table. C. The destination and purpose.</p>
<details><summary>Answer</summary><p>C records the transfer. A and B stop before the external copy.</p></details>
<p>4. What proves a new log policy works? A. A fresh synthetic booking. B. An old spreadsheet. C. A renamed column.</p>
<details><summary>Answer</summary><p>A lets you inspect the new output. B describes earlier behaviour. C changes a label without testing the flow.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you find personal data in a large system?”</strong></p>
<p>“I'd start with one user journey and follow it into the logs, backups and external services. I'd use a scanner to find candidates and ask each owner to confirm the purpose and access.”</p>
<p><strong>“Why keep a map after the first review?”</strong></p>
<p>“A new export can change who sees the same information without changing the database. I'd review the map when the service adds a destination and verify it with a test booking.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">Lesson 7.2</a> you will decide which copies need encryption and where the keys should live.</p>
`,
  vi: `
<p class="lead">Một bạn hỏi ai từng xem địa chỉ thư của mình. Người hỗ trợ nhìn bảng tài khoản rồi kể tên hai đội. Sau đó, lập trình viên tìm thấy địa chỉ ấy trong ghi chú đặt phòng, nhật ký gửi thư và bảng tính trên máy cá nhân. Quyền đọc cơ sở dữ liệu đặt đúng mà câu trả lời vẫn sai.</p>
<p>Bạn sẽ lần theo một lượt đặt trên LabFlow, lập bản đồ để đồng nghiệp dùng lúc có yêu cầu xoá và kiểm xem thay đổi đã ngăn được việc tạo thêm bản sao chưa.</p>
<h3>Bắt đầu từ một người và một việc</h3>
<p>Một bạn cần phòng cho buổi chiều. Quầy đặt cần biết ai được dùng phòng, giờ nào còn trống và cách liên lạc nếu phòng đóng. Thêm địa chỉ liên hệ thứ hai có vẻ tiện. Trước khi đưa vào biểu mẫu, hãy hỏi quyết định nào cần tới nó.</p>
<p>Danh mục dữ liệu (data inventory) ghi những gì bạn giữ. Bản đồ luồng dữ liệu (data flow map) ghi thêm nơi dữ liệu đi tới, lý do có từng bản sao và người hay dịch vụ được đọc. Sơ đồ máy móc dễ bỏ sót bảng tính có người tải về cuối ngày.</p>
<pre><code class="language-text">Biểu mẫu → API → bảng đặt phòng → bản sao → bản lưu
             ↓            ↓
         nhật ký      worker gửi thư → dịch vụ ngoài
                          ↓
                    tệp hỗ trợ → máy cá nhân</code></pre>
<p>Theo một lượt đặt giả từ biểu mẫu. API lấy mã tài khoản từ phiên, ghi số phòng và giờ. Worker tra địa chỉ rồi chuyển cho dịch vụ gửi thư. Nhân viên hỗ trợ xem được trạng thái gửi. Hãy hỏi họ cần nhìn địa chỉ hay chỉ cần biết thư đã đi chưa.</p>
<h3>Thông tin nào là dữ liệu cá nhân?</h3>
<p>Điều 2 Luật 91/2025/QH15 bao gồm thông tin xác định hoặc giúp xác định một người cụ thể. Mã sinh viên có thể làm được việc ấy khi trường nối được mã với tên. Riêng số phòng có thể nói rất ít. Ghép số phòng và giờ chính xác với lịch học, bạn có thể biết một người đã đi đâu.</p>
<p>Luật phân biệt dữ liệu cá nhân cơ bản và nhạy cảm. Nhóm cơ bản gồm các thông tin nhân thân thường dùng thuộc danh mục áp dụng. Nhóm nhạy cảm gắn chặt với đời tư, khi lộ có thể gây thiệt hại trực tiếp. Thông tin sức khoẻ và dữ liệu sinh trắc học cần được chú ý đặc biệt. Hãy tra danh mục hiện hành theo Nghị định 356/2025/NĐ-CP trước khi phân loại.</p>
<p>Điều 3 yêu cầu mục đích rõ ràng và phạm vi phù hợp. Thời gian lưu phải phù hợp mục đích trừ khi luật có quy định khác. Để nhắc lịch, có thể chỉ cần giữ kết quả gửi trong khoảng ngắn để xử lý lỗi. Muốn giữ cả nội dung thư nhiều năm thì cần lý do riêng.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<h3>Đếm bản sao bên cạnh số dòng</h3>
<p>Giả sử 2.000 sinh viên mỗi người đặt ba lần. Có 6.000 dòng đặt phòng. Dịch vụ gửi thư nhận một địa chỉ mỗi lượt và nhật ký gỡ lỗi ghi thêm một lần. Bạn có thêm 12.000 lần xuất hiện địa chỉ dù vẫn chỉ có 2.000 người.</p>
<p>Nếu mai ngừng ghi địa chỉ, dữ liệu hôm qua vẫn còn. Ghi riêng nhật ký cũ cùng hạn dùng và người phụ trách. Làm tương tự với bản sao lưu vì nó có thể còn giữ bản cũ lâu sau khi dòng thật đã đổi.</p>
<p>Với máy lập trình viên, hỏi xem có thật sự cần tệp xuất gốc không. Tập dữ liệu giả nhỏ có thể tái hiện lỗi xử lý ngày. Nếu cần một mẫu đặc biệt, giữ đặc điểm ấy và thay thông tin cá nhân trước khi dữ liệu tới máy.</p>
<h3>Nhìn vào dữ liệu mẫu</h3>
<p>Bài thử dùng SQLite trong bộ nhớ. Cấu trúc có hai sinh viên, hai lượt đặt và một sự kiện gỡ lỗi. Mã tìm chuỗi trông giống địa chỉ thư. Nó còn báo các mã định danh đã biết dù chúng không chứa địa chỉ.</p>
<p>Lưu mã thành <code>ban-do-du-lieu.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Hai địa chỉ trong students.email đúng dự kiến. Ghi chú đặt phòng và thông báo gỡ lỗi mỗi nơi có thêm một lượt khớp. Sau khi thay hai giá trị đó, mã vẫn tìm thấy hai địa chỉ cần dùng và báo các mã định danh.</p>
<p>Số không cạnh bookings.student_id cho biết không tìm thấy địa chỉ thư. Mã này vẫn nối được một lượt đặt với sinh viên. Mẫu tìm kiếm giúp người kiểm tra có đầu mối. Muốn phân loại cột, bạn còn phải biết nó dùng làm gì.</p>
<p>Lab sửa dữ liệu đã có. Muốn ngăn bản mới ngoài đời, sửa nơi ghi. Gửi lượt đặt giả mới rồi kiểm đầu ra của worker, nơi gom nhật ký và tệp xuất. Nếu địa chỉ lại xuất hiện, bản đồ còn thiếu.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Bắt đầu bằng một dòng cho mỗi mục đích và điểm đến. Bảng dưới là ví dụ cho dịch vụ giả định. Thời hạn giữ do mình đặt để minh hoạ. Hỏi người phụ trách lý do chọn từng mức và kiểm quy định áp dụng.</p>
<!-- real -->
<p>Dòng đầu cho người trực nơi tra khi có yêu cầu về lượt đặt. Dòng hai chỉ ra dịch vụ ngoài và người quản lý cấu hình. Dòng ba cho biết cách tìm lỗi gửi thư mà kỹ sư không cần đọc địa chỉ nhận.</p>
<p>Khi phát hành, so các trường gửi đi với danh mục. Hỏi bên gửi thư giữ gì và có chuyển tiếp cho tổ chức nào không. Ghi vùng xử lý. Điều 20 quy định nhiều trường hợp chuyển dữ liệu xuyên biên giới, kể cả một số cách dùng nền tảng ngoài Việt Nam.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chỉ tìm cột tên hoặc thư vì nghĩ cấu trúc bảng đã nói hết. Ghi chú, tên tệp và nội dung lỗi cũng có thể chứa dữ liệu ấy. Kiểm mẫu có giới hạn quyền xem rồi báo số đếm thay vì giá trị gốc.</p>
<p>Đội khác chỉ ghi điểm đến mình quản lý. Tệp hỗ trợ hay nhà thầu giữ bị bỏ qua. Hỏi người nhận xem tải lần đầu xong họ làm gì. Bản thứ hai trong thư mục chung cần kiểm soát riêng.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với hai mươi nghìn sinh viên, đọc từng bản ghi bằng tay vừa tốn công vừa rủi ro. Theo dõi thay đổi cấu trúc và trường gửi ra khi phát hành. Thử từng đường mới bằng dữ liệu giả rồi giao người phụ trách mỗi điểm đến. Định kỳ so bản đồ với danh sách dịch vụ.</p>
<p>Một luồng phân tích mới có thể ghép vài trường tưởng vô hại thành hồ sơ chi tiết. Hãy xem các tổ hợp khi có bên mới ghép dữ liệu từ nhiều dịch vụ. Danh mục lập theo từng trường dễ che mất tác động này.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Người được xuất thời khoá biểu có thể thu cả thông tin liên hệ mà công việc không cần. Cấp bản xuất giới hạn, ghi mục đích, số dòng và vai yêu cầu. Tránh đưa nội dung vào nhật ký chung. Thử tài khoản hỗ trợ được xem phòng nhưng không được xem địa chỉ.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Bao nhiêu lần xuất hiện địa chỉ thư biến mất?</p>
<details><summary>Xem cách tính</summary><p>Có bốn lượt khớp ở hai dòng sinh viên, ghi chú và thông báo. Hai lượt còn trong bảng sinh viên. Việc dọn bỏ hai lần xuất hiện.</p></details>
<p><strong>Nâng cao.</strong> Thêm lượt đặt thứ ba có địa chỉ trong ghi chú. Dọn cả lượt mới và giữ hai địa chỉ cần dùng.</p>
<details><summary>Xem cách làm</summary><p>Chèn lượt đặt của sinh viên hai với ghi chú chứa b@example.test. Giờ ghi chú có hai lượt khớp. Đổi điều kiện cập nhật để chọn ghi chú chứa dấu hiệu địa chỉ thử rồi chạy lại. Chỉ students.email còn khớp. Với dữ liệu thật cần xem đúng dòng trước khi sửa.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lần theo một thiết bị mượn từ lúc yêu cầu tới biên nhận trả. Ghi ai đọc mỗi bản, giữ bao lâu và làm gì khi sinh viên yêu cầu sửa. Bắt đầu từ một lượt giả.</p>
<h3>Tự kiểm tra</h3>
<p>1. Trường nào nhận diện được sinh viên qua bảng khác? A. Mã nội bộ. B. Tổng số phòng. C. Tiêu đề cố định.</p>
<details><summary>Đáp án</summary><p>A nối với tài khoản. B và C mô tả dịch vụ mà trong ví dụ này không xác định ai.</p></details>
<p>2. Mã quét tìm thấy không địa chỉ nào. Kết luận gì? A. Đã ẩn danh. B. Không khớp mẫu. C. Được phép công khai.</p>
<details><summary>Đáp án</summary><p>B đúng điều quan sát. A và C cần kiểm ý nghĩa và quyền riêng.</p></details>
<p>3. Worker gửi địa chỉ cho nhà cung cấp. Ghi gì trên bản đồ? A. Chỉ tên API. B. Chỉ tên bảng. C. Đích và mục đích.</p>
<details><summary>Đáp án</summary><p>C ghi được lần chuyển. A và B dừng trước bản sao bên ngoài.</p></details>
<p>4. Kiểm chính sách nhật ký mới bằng gì? A. Lượt đặt giả mới. B. Bảng tính cũ. C. Cột đổi tên.</p>
<details><summary>Đáp án</summary><p>A cho xem đầu ra mới. B phản ánh trước đây. C chỉ đổi nhãn.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em tìm dữ liệu cá nhân trong hệ thống lớn thế nào?”</strong></p>
<p>“Em bắt đầu từ một hành trình, lần tới nhật ký, bản sao lưu và dịch vụ ngoài. Em dùng bộ quét tìm đầu mối rồi nhờ người phụ trách xác nhận mục đích và quyền.”</p>
<p><strong>“Sao còn giữ bản đồ sau lần rà đầu?”</strong></p>
<p>“Thêm một tệp xuất có thể đổi người xem dù cơ sở dữ liệu giữ nguyên. Em sẽ rà khi dịch vụ thêm điểm đến và kiểm lại bằng lượt đặt thử.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">Bài 7.2</a>, bạn chọn bản nào cần mã hoá và khoá nên nằm ở đâu.</p>
`,
});
