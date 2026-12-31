/**
 * 12.6 — Kiểm tra tổng kết (20 câu trộn cả khoá, dựa trên output chạy thật của các chương) + checklist gỡ lỗi in ra dán cạnh màn hình.
 * Phân bố đáp án: A5 B5 C5 D5.
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

const CHECKLIST_VI = `<ol>
<li><strong>Tái hiện</strong>: một lệnh, tự kiểm, thoát ≠ 0 khi lỗi còn. Ghi tần suất (10/10? 3/10?).</li>
<li><strong>Đọc thông báo lỗi tới hết</strong> — dòng đầu stack trace thuộc mã của mình, "Caused by" cuối cùng, Console của trình duyệt.</li>
<li><strong>Bản đang chạy là bản nào?</strong> /health: phiên bản + commit. Bộ đệm ở tầng nào?</li>
<li><strong>Khoanh vùng theo tầng</strong>: trình duyệt → mạng → API → CSDL. Gọi thẳng tầng dưới bằng curl/psql.</li>
<li><strong>Ghi giả thuyết trước khi kiểm</strong>, mỗi lần một thay đổi.</li>
<li><strong>Đếm, đừng đoán</strong>: số câu SQL, số lượt 201/409/500, số đối tượng trong heap.</li>
<li><strong>Đồng thời?</strong> Script song song, kết nối đã làm nóng, chạy nhiều vòng.</li>
<li><strong>Hôm qua còn chạy?</strong> git bisect run với test ngoài repo, 125 cho commit không kiểm được.</li>
<li><strong>Production</strong>: chỉ đọc trước, không dừng tiến trình, che dữ liệu nhạy cảm.</li>
<li><strong>Sửa</strong>: một lỗi một PR, test thấy đỏ trước, xanh sau, mô tả "vì sao".</li>
<li><strong>Ghi lại</strong>: sổ lỗi 5 dòng; lỗi đáng kể thì postmortem một trang.</li>
</ol>`;
const CHECKLIST_EN = `<ol>
<li><strong>Reproduce</strong>: one self-checking command, exits non-zero while the bug exists. Note the frequency (10/10? 3/10?).</li>
<li><strong>Read the error to the end</strong> — first stack frame in your code, the last "Caused by", the browser Console.</li>
<li><strong>Which version is running?</strong> /health: version + commit. Which layer caches?</li>
<li><strong>Narrow by layer</strong>: browser → network → API → database. Call the lower layer directly with curl/psql.</li>
<li><strong>Write the hypothesis before testing</strong>, one change at a time.</li>
<li><strong>Count, do not guess</strong>: SQL statements, 201/409/500 counts, objects in the heap.</li>
<li><strong>Concurrency?</strong> Parallel script, warm connections, several rounds.</li>
<li><strong>Worked yesterday?</strong> git bisect run with a test outside the repo, 125 for untestable commits.</li>
<li><strong>Production</strong>: read-only first, never pause the process, mask sensitive data.</li>
<li><strong>Fix</strong>: one bug one PR, a test seen red then green, a "why" description.</li>
<li><strong>Write it down</strong>: five-line bug log; one-page postmortem for anything significant.</li>
</ol>`;

export default {
  title: '12.6 — Final quiz and checklist|||12.6 — Kiểm tra tổng kết và checklist',
  slug: 'dbg-12-6-tong-ket',
  type: 'QUIZ',
  isFreePreview: true,
  description: '20 câu tình huống trộn cả khoá (tái hiện, stack trace, debugger VS Code/IntelliJ/DevTools, CORS, SQL, khoá, race, múi giờ, bộ nhớ, bisect, production, bug report, postmortem) — đáp án dựa trên output chạy thật của các chương — và checklist gỡ lỗi 11 bước in ra dán cạnh màn hình.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Final check</span>
<h2>Twenty situations from the whole course</h2>
<p class="lead">Each question comes from a run you saw in a lesson. Aim for 16/20; for every miss, reopen the chapter named in the explanation.</p>
<h3>The checklist — print it and keep it next to your screen</h3>
${CHECKLIST_EN}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra cuối</span>
<h2>Hai mươi tình huống từ cả khoá</h2>
<p class="lead">Mỗi câu lấy từ một lần chạy bạn đã thấy trong bài. Hãy nhắm 16/20; câu nào sai thì mở lại chương được nêu trong phần giải thích.</p>
<h3>Checklist — in ra và dán cạnh màn hình</h3>
${CHECKLIST_VI}
</div>
`,
  quiz: {
    timeLimitSeconds: 1800,
    questions: [
      q('A ticket says "booking fails sometimes". What is the first deliverable?|||Ticket ghi "thỉnh thoảng đặt không được". Sản phẩm đầu tiên là gì?', [
        'A repeatable check with a failure rate|||Phép kiểm lặp lại kèm tỉ lệ lỗi',
        'A fix for the most suspicious line|||Bản sửa dòng mã đáng ngờ nhất',
        'Extra logging across the entire service|||Log bổ sung trên toàn bộ service',
        'A restart of the booking service|||Lần khởi động lại service đặt lịch',
      ], 0, 'EN: Chapter 1 — without a reproduction you cannot tell whether a change fixed anything.|||VI: Chương 1 — không có bản tái hiện thì không biết thay đổi nào sửa được gì.'),
      q('The log says: Cannot invoke "NguoiDung.getTen()" because the return value of "Phong.getQuanLy()" is null. What is null?|||Log ghi: Cannot invoke "NguoiDung.getTen()" because the return value of "Phong.getQuanLy()" is null. Cái gì null?', [
        'The class reference for NguoiDung|||Tham chiếu lớp NguoiDung',
        'The value returned by getQuanLy()|||Giá trị trả về từ getQuanLy()',
        'The room passed to the method|||Phòng truyền vào phương thức',
        'The method reference for getTen()|||Tham chiếu phương thức getTen()',
      ], 1, 'EN: JEP 358 messages name the null expression: the return value of getQuanLy() (rooms 7 and 19 have no manager). Chapter 2, 12.2.|||VI: Thông điệp JEP 358 nêu biểu thức bị null: giá trị trả về của getQuanLy() (phòng 7 và 19 chưa có người quản lý). Chương 2, 12.2.'),
      q('An IntelliJ breakpoint for NullPointerException never fires although Spring logs that exception in its handler. What setting could explain this?|||Breakpoint IntelliJ cho NullPointerException không dừng dù Spring ghi ngoại lệ đó trong handler. Cấu hình nào giải thích được?', [
        'The JVM is missing the exception class|||JVM thiếu lớp ngoại lệ',
        'The debugger cannot catch null errors|||Debugger không bắt được lỗi null',
        'Spring catches it and only Uncaught is enabled|||Spring bắt lỗi nhưng chỉ bật Uncaught',
        'The breakpoint targets the wrong exception type|||Breakpoint nhắm vào sai loại ngoại lệ',
      ], 2, 'EN: jdb showed "to be caught at DirectMethodHandleAccessor.invoke()" — the framework catches it. Tick Caught. 4.2, 12.2.|||VI: jdb in "to be caught at DirectMethodHandleAccessor.invoke()" — framework bắt nó. Hãy tick Caught. 4.2, 12.2.'),
      q('While paused, you print a lazy Hibernate collection in the debugger. What can happen?|||Đang dừng ở breakpoint, bạn in một collection lười của Hibernate trong debugger. Điều gì có thể xảy ra?', [
        'The debugger reads only cached fields|||Debugger chỉ đọc trường trong cache',
        'The JVM terminates the current thread|||JVM kết thúc thread hiện tại',
        'The collection is cleared on inspection|||Collection bị xoá khi quan sát',
        'The debugger may trigger a SQL query|||Debugger có thể chạy truy vấn SQL',
      ], 3, 'EN: In 12.2, "print p.datCho" ran SELECT … FROM dat_cho six seconds after the first query. The debugger is not neutral.|||VI: Ở 12.2, "print p.datCho" chạy SELECT … FROM dat_cho sáu giây sau câu đầu. Debugger không trung lập.'),
      q('Postman can POST, but the browser’s Network panel shows a failed CORS preflight. What should you reproduce?|||Postman gửi POST được, nhưng Network của trình duyệt báo preflight CORS lỗi. Nên tái hiện gì?', [
        'The OPTIONS preflight with the browser’s headers|||Preflight OPTIONS với header của trình duyệt',
        'The same POST with Postman’s default headers|||Cùng POST với header mặc định của Postman',
        'A ping to the API host from the browser machine|||Ping máy chủ API từ máy chạy trình duyệt',
        'A DNS lookup for the API’s public host name|||Tra DNS tên máy chủ công khai của API',
      ], 0, 'EN: Postman sends no preflight; Chrome reported HeaderDisallowedByPreflightResponse for x-request-id. 5.2, 12.2.|||VI: Postman không gửi preflight; Chrome báo HeaderDisallowedByPreflightResponse cho x-request-id. 5.2, 12.2.'),
      q('The fix for that CORS error that is NOT acceptable:|||Cách sửa lỗi CORS đó KHÔNG chấp nhận được:', [
        'Allow X-Request-Id in preflight responses|||Cho phép X-Request-Id trong phản hồi preflight',
        'Reflect any origin with credentials|||Phản chiếu mọi origin và cho phép credentials',
        'Serve the API and web app from one origin|||Phục vụ API và web từ cùng origin',
        'Allow the exact origin of the web app|||Cho phép đúng origin của ứng dụng web',
      ], 1, 'EN: Reflecting every origin with credentials lets any site call the API as the user. API Design 6.4.|||VI: Phản chiếu mọi origin kèm credentials cho phép bất kỳ trang nào gọi API dưới danh nghĩa người dùng. API Design 6.4.'),
      q('Page 1 of a history API starts at the 11th newest row; page 0 shows the newest. Cause?|||Trang 1 của API lịch sử bắt đầu ở dòng mới thứ 11; trang 0 mới là dòng mới nhất. Nguyên nhân?', [
        'A missing index skipped the first ten records|||Thiếu index làm bỏ qua mười bản ghi đầu',
        'The query sorts results in ascending order|||Truy vấn sắp kết quả tăng dần',
        'A one-based page number reached a zero-based API|||Số trang bắt đầu từ 1 truyền vào API đếm từ 0',
        'A stale cache returned the previous page|||Cache cũ trả trang trước',
      ], 2, 'EN: The bind log showed OFFSET = 10 for trang=1. 7.1, 12.2.|||VI: Log tham số cho thấy OFFSET = 10 với trang=1. 7.1, 12.2.'),
      q('A daily report has the right total but the wrong rows (6 missing, 6 extra, all at 06:30 Vietnam time). Cause?|||Báo cáo ngày đúng tổng nhưng sai dòng (thiếu 6, thừa 6, đều là 06:30 giờ VN). Nguyên nhân?', [
        'Daylight saving shifts the local day boundary|||Giờ mùa hè dịch ranh giới ngày địa phương',
        'Minute rounding moves rows across midnight|||Làm tròn phút chuyển hàng qua nửa đêm',
        'Duplicate rows replace the missing bookings|||Hàng trùng thay thế các lượt đặt thiếu',
        'UTC grouping places 06:30 on the previous day|||Nhóm theo UTC đưa 06:30 về ngày trước',
      ], 3, 'EN: Vietnam has no DST. Compare sets, and cut days with AT TIME ZONE \'Asia/Ho_Chi_Minh\'. 8.2, 12.2.|||VI: Việt Nam không có giờ mùa hè. So tập hợp, và cắt ngày bằng AT TIME ZONE \'Asia/Ho_Chi_Minh\'. 8.2, 12.2.'),
      q('The lesson’s room API is slower on staging. Which measurement tests the N+1 hypothesis first?|||API phòng trong bài chậm hơn ở staging. Phép đo nào kiểm tra giả thuyết N+1 trước?', [
        'Count SQL statements per request|||Đếm câu SQL cho mỗi request',
        'Measure average CPU usage across the JVM|||Đo mức dùng CPU trung bình của JVM',
        'Measure the configured maximum heap size|||Đo giới hạn heap đã cấu hình',
        'Time browser rendering after the response|||Đo thời gian render sau phản hồi',
      ], 0, 'EN: 47 statements × ~4 ms round trip ≈ the 0.24 s; the fix made it 1 statement. 7.1, 12.2.|||VI: 47 câu × ~4 ms mỗi lượt đi-về ≈ 0,24 s; bản sửa còn 1 câu. 7.1, 12.2.'),
      q('Your race reproduction with 20 parallel requests shows no duplicates. Next step?|||Bản tái hiện race với 20 request song song không ra lượt trùng. Bước kế?', [
        'Close the ticket after one clean run|||Đóng ticket sau một lượt không lỗi',
        'Warm up both pools and repeat the test|||Làm nóng hai pool rồi lặp lại phép thử',
        'Add a delay to the live request handler|||Thêm độ trễ cho handler đang phục vụ',
        'Increase concurrency to 10,000 immediately|||Tăng ngay số request đồng thời lên 10.000',
      ], 1, 'EN: Cold connections staggered the requests by milliseconds (1×201, 19×409); warmed: 16×201. 8.1, 12.3.|||VI: Kết nối nguội làm request lệch nhau vài ms (1×201, 19×409); làm nóng rồi: 16×201. 8.1, 12.3.'),
      q('After adding an EXCLUDE constraint, a burst of 20 identical bookings returns 1×201 and 19×500. The PostgreSQL log says "deadlock detected" between INSERTs. Best fix?|||Sau khi thêm ràng buộc EXCLUDE, 20 lượt đặt giống nhau cùng lúc trả 1×201 và 19×500. Log PostgreSQL ghi "deadlock detected" giữa các INSERT. Sửa tốt nhất?', [
        'Drop the constraint and use a pre-insert check|||Bỏ ràng buộc và kiểm tra trước khi chèn',
        'Raise deadlock_timeout to avoid conflicting writes|||Tăng deadlock_timeout để tránh xung đột ghi',
        'Serialize writes per room and keep the constraint|||Tuần tự hoá ghi theo phòng và giữ ràng buộc',
        'Convert all 500 responses to 409 without inspection|||Đổi mọi phản hồi 500 thành 409 mà không kiểm tra',
      ], 2, 'EN: The final fix gave 1×201 + 19×409 in every round; EXCLUDE stays as the last guard. 12.3.|||VI: Bản sửa cuối cho 1×201 + 19×409 ở mọi vòng; EXCLUDE giữ làm lưới cuối. 12.3.'),
      q('Swap(a, b) and swap(b, a) run together and one dies with 40P01. The durable fix:|||Đổi(a, b) và đổi(b, a) chạy cùng lúc và một bên chết với 40P01. Cách sửa bền:', [
        'Retry the failed operation indefinitely|||Thử lại thao tác lỗi vô thời hạn',
        'Increase the size of the connection pool|||Tăng kích thước pool kết nối',
        'Remove the transaction around both writes|||Bỏ giao dịch bao quanh hai lượt ghi',
        'Acquire row locks in a consistent order|||Khoá hàng theo thứ tự nhất quán',
      ], 3, 'EN: PostgreSQL docs 13.3.4: acquire locks in a consistent order. 37/40 → 0/40 errors. 7.4, 12.3.|||VI: Tài liệu PostgreSQL 13.3.4: xin khoá theo thứ tự nhất quán. 37/40 → 0/40 lỗi. 7.4, 12.3.'),
      q('Two heap snapshots around 2,000 closed SSE connections show +2,000 ServerResponse, +2,000 Socket, +2,001 Timeout. Where do you look next?|||Hai heap snapshot kẹp 2.000 kết nối SSE đã đóng cho thấy +2.000 ServerResponse, +2.000 Socket, +2.001 Timeout. Nhìn tiếp vào đâu?', [
        'Retainers of a ServerResponse instance|||Tham chiếu giữ lại một ServerResponse',
        'The largest string in the later snapshot|||Chuỗi lớn nhất trong snapshot sau',
        'The heap limit configured for the process|||Giới hạn heap cấu hình cho tiến trình',
        'The version of V8 used by the application|||Phiên bản V8 ứng dụng đang dùng',
      ], 0, 'EN: Retainers showed Timeout → closure → res: a setInterval never cleared on close. 8.4, 12.3.|||VI: Retainers cho thấy Timeout → closure → res: một setInterval không được dọn khi đóng. 8.4, 12.3.'),
      q('The service logs a cache hit for the old name, while a direct database read shows the new name. The lab uses an in-process cache. Where is the stale copy?|||Service báo cache hit với tên cũ, còn đọc trực tiếp CSDL thấy tên mới. Lab dùng cache trong tiến trình. Bản cũ nằm ở đâu?', [
        'The browser’s HTTP cache|||Cache HTTP của trình duyệt',
        'The service’s in-memory cache|||Cache trong RAM của service',
        'The database’s query cache|||Cache truy vấn của CSDL',
        'The DNS resolver’s cache|||Cache của bộ phân giải DNS',
      ], 1, 'EN: lich-api already had the new name; dat-api served HIT; age=2 for up to 600 s. Fixed with LISTEN/NOTIFY. 8.3, 12.3.|||VI: lich-api đã có tên mới; dat-api trả HIT; age=2 tới 600 s. Sửa bằng LISTEN/NOTIFY. 8.3, 12.3.'),
      q('git bisect run npm test blames a "wip" commit that does not even load. What went wrong?|||git bisect run npm test đổ cho một commit "wip" mà mã còn không nạp được. Sai ở đâu?', [
        'Git skipped the revision because it lacked tests|||Git bỏ qua revision vì thiếu test',
        'The good tag was automatically reclassified|||Tag tốt tự bị phân loại lại',
        'The script marked an untestable commit as bad|||Script đánh dấu commit chưa kiểm được là lỗi',
        'The search exceeded Git’s commit limit|||Lượt tìm vượt giới hạn commit của Git',
      ], 2, 'EN: The correct script skipped 3 commits and found the < → <= refactor. 9.1, 12.3.|||VI: Script đúng bỏ qua 3 commit và tìm ra refactor đổi < thành <=. 9.1, 12.3.'),
      q('A bug only appears in production. Which action is NOT appropriate as a first step?|||Một lỗi chỉ xuất hiện trên production. Việc nào KHÔNG phù hợp làm bước đầu?', [
        'Check the deployed version via health|||Kiểm phiên bản triển khai qua health',
        'Search the logs by request ID|||Tìm trong log theo request ID',
        'Compare deployed configuration values|||So sánh giá trị cấu hình triển khai',
        'Pause the hot path with a breakpoint|||Dừng luồng chính bằng breakpoint',
      ], 3, 'EN: A breakpoint pauses real users\' requests. Read-only first. Chapter 10.|||VI: Breakpoint làm dừng request của người dùng thật. Chỉ đọc trước. Chương 10.'),
      q('Which regression test do you trust?|||Bạn tin test chặn tái phát nào?', [
        'It fails for the reported reason before the fix and passes after|||Test lỗi đúng lý do đã báo trước khi sửa rồi qua sau khi sửa',
        'It passes on both versions with the same expected output|||Test qua trên cả hai bản với cùng đầu ra mong đợi',
        'It checks the status code without reproducing the failure|||Test kiểm mã trạng thái mà không tái hiện lỗi',
        'It runs after merging without checking the old behavior|||Test chạy sau merge mà không kiểm hành vi cũ',
      ], 0, 'EN: The hasty "returns 200" test in 11.4 was green on the buggy build. 11.2, 11.4.|||VI: Test vội "trả về 200" ở 11.4 xanh cả trên bản lỗi. 11.2, 11.4.'),
      q('You attach a HAR file to a bug report. What must you do first?|||Bạn đính kèm tệp HAR vào bug report. Phải làm gì trước?', [
        'Compress the file with default settings|||Nén tệp theo cấu hình mặc định',
        'Redact secrets in headers, bodies and URLs|||Che secret trong header, body và URL',
        'Convert the entire trace to a PDF file|||Chuyển toàn bộ trace thành tệp PDF',
        'Trust the browser’s sanitized export|||Tin bản xuất đã lọc của trình duyệt',
      ], 1, 'EN: Chrome\'s sanitized export still left the password, a token in the body and a token in the URL (11.1). Okta 10/2023.|||VI: Bản xuất "sanitized" của Chrome vẫn còn mật khẩu, token trong body và token trong URL (11.1). Okta 10/2023.'),
      q('A five-whys review ends at “the developer forgot”. What should a blameless postmortem do next?|||Phân tích 5 lần hỏi vì sao dừng ở “lập trình viên quên”. Buổi rút kinh nghiệm không đổ lỗi nên làm gì tiếp?', [
        'Name the person who missed the check in the summary|||Nêu tên người bỏ sót bước kiểm tra trong tóm tắt',
        'Ask the team to be more careful next time|||Nhắc nhóm cẩn thận hơn lần sau',
        'List system factors and assign actions|||Liệt kê yếu tố hệ thống rồi giao việc',
        'Skip the review once the immediate bug is fixed|||Bỏ buổi đánh giá khi lỗi trước mắt đã sửa',
      ], 2, 'EN: The LAB-1206 postmortem lists five factors and four owned actions. 11.3, 12.4.|||VI: Postmortem LAB-1206 liệt kê năm yếu tố và bốn hành động có người nhận. 11.3, 12.4.'),
      q('After a whole day on one ticket you are stuck. What do you bring to the senior?|||Sau cả ngày với một ticket, bạn bế tắc. Bạn mang gì tới người đi trước?', [
        'A short message asking someone to take over the ticket|||Tin nhắn ngắn nhờ người khác làm thay ticket',
        'A zipped copy of the entire project and all dependencies|||Bản nén toàn dự án và mọi thư viện',
        'A screenshot of the error without the input or environment|||Ảnh lỗi thiếu đầu vào và thông tin môi trường',
        'A reproduction, ruled-out causes and a specific question|||Cách tái hiện, nguyên nhân đã loại và câu hỏi cụ thể',
      ], 3, 'EN: The journal from 12.1 is exactly this. 12.5.|||VI: Nhật ký ở 12.1 chính là thứ này. 12.5.'),
    ],
  },
};
