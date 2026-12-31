/**
 * 9.6 — Kiểm tra Chương 9 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 9.1–9.5.
 * Phân bố đáp án: A ×2 (3, 8) · B ×3 (1, 6, 9) · C ×3 (2, 5, 10) · D ×2 (4, 7).
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9',
  slug: 'mgo-9-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 9: -p không ghi IP và tường lửa ufw, CVE-2025-14847 trước xác thực, localhost exception qua cổng Docker, cái bẫy readWrite drop được collection, authSource sai, {"$ne": null} vào ô mật khẩu, Express 5 và query parser extended, regex do người dùng gửi, chứng chỉ tự ký và tlsAllowInvalidCertificates, CSFLE deterministic với random.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>Chapter 9 check: security</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 9.1–9.5. Most real incidents in this chapter were configuration or validation mistakes, not exotic exploits — so the questions are about what you would check and what the server actually did.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can prove with two commands who can reach my database and which version it runs.</li>
<li>Every application has its own account with the smallest role that works.</li>
<li>Every request field is type-checked before it reaches a filter.</li>
<li>I know which data is encrypted on the wire, on disk and in the database — and which is not.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Kiểm Chương 9: bảo mật</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 9.1–9.5. Phần lớn sự cố thật trong chương này là lỗi cấu hình hoặc thiếu kiểm đầu vào, không phải kỹ thuật khai thác cao siêu. Vì vậy các câu hỏi xoay quanh việc bạn sẽ kiểm gì, và máy chủ đã thật sự làm gì.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chứng minh được bằng hai câu lệnh: ai tới được database của mình, và nó chạy bản nào.</li>
<li>Mỗi ứng dụng có tài khoản riêng với vai trò nhỏ nhất mà vẫn chạy được.</li>
<li>Mọi trường của request đều được kiểm kiểu trước khi tới bộ lọc.</li>
<li>Tôi biết dữ liệu nào được mã hoá trên đường truyền, trên đĩa, trong database — và dữ liệu nào không.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      q('In the Ubuntu lab, what happened with ufw deny 27017 and docker run -d -p 27017:27017 mongo:8.0?|||Trong lab Ubuntu, chuyện gì xảy ra với ufw deny 27017 và docker run -d -p 27017:27017 mongo:8.0?',
        ['Ufw blocks all traffic to the published port|||Ufw chặn mọi lưu lượng tới cổng đã publish',
         'Docker publishes on all interfaces despite the ufw rule|||Docker publish trên mọi interface dù có quy tắc ufw',
         'The container binds only to the host loopback address|||Container chỉ bind vào địa chỉ loopback của host',
         'Docker refuses to publish a port blocked by ufw|||Docker từ chối publish cổng bị ufw chặn'], 1,
        'EN: docker inspect showed {"HostIp":"","HostPort":"47022"} for the short -p form, and the official image\'s argv was [mongod, --bind_ip_all]. Docker\'s documentation states Docker and ufw are incompatible: published-port traffic is diverted before ufw\'s rules. Write 127.0.0.1: in -p, or do not publish.|||VI: docker inspect cho thấy {"HostIp":"","HostPort":"47022"} với cách viết -p gọn, và argv của ảnh chính thức là [mongod, --bind_ip_all]. Tài liệu Docker ghi rõ Docker và ufw không tương thích: lưu lượng tới cổng đã xuất bị chuyển hướng trước luật của ufw. Hãy ghi 127.0.0.1: trong -p, hoặc đừng xuất cổng.'),
      q('Your MongoDB 8.0.16 server has authorization enabled and a 30-character password. Why is it still at risk from CVE-2025-14847?|||Máy MongoDB 8.0.16 của bạn đã bật phân quyền và có mật khẩu 30 ký tự. Vì sao vẫn có rủi ro với CVE-2025-14847?',
        ['The server rejects passwords longer than 30 characters|||Server từ chối mật khẩu dài hơn 30 ký tự',
         'The flaw requires a privileged database account|||Lỗi yêu cầu tài khoản database có đặc quyền',
         'The affected code runs before authentication|||Mã bị ảnh hưởng chạy trước bước xác thực',
         'The flaw affects only hosted Atlas clusters|||Lỗi chỉ ảnh hưởng cluster Atlas được quản lý'], 2,
        'EN: NVD: "read of uninitialized heap memory by an unauthenticated client"; fixed in 8.0.17, 8.2.3, 7.0.28, 6.0.27, 5.0.32, 4.4.30; CISA listed it as actively exploited on 29/12/2025. tu-kiem.js flagged the 8.0.16 image. SCRAM never sends the password in clear (Lesson 9.4 proxy: 0 occurrences).|||VI: NVD: "client chưa xác thực đọc được vùng nhớ heap chưa khởi tạo"; vá ở 8.0.17, 8.2.3, 7.0.28, 6.0.27, 5.0.32, 4.4.30; CISA xác nhận đang bị khai thác ngày 29/12/2025. tu-kiem.js đã bắt lỗi ảnh 8.0.16. SCRAM không bao giờ gửi mật khẩu dạng rõ (proxy ở Bài 9.4: xuất hiện 0 lần).'),
      q('In the lab’s Docker setup, what happened when createUser ran via the host port with --auth and no users yet?|||Trong cấu hình Docker của lab, createUser qua cổng host khi bật --auth và chưa có user thì sao?',
        ['The gateway connection requires authentication|||Lệnh cần xác thực vì Docker chuyển tiếp qua gateway',
         'The user is created because the host uses 127.0.0.1|||User được tạo vì host dùng 127.0.0.1',
         'The user is created and the exception lasts until restart|||User được tạo và ngoại lệ còn đến khi khởi động lại',
         'The command fails because the database lacks a collection|||Lệnh lỗi vì database chưa có collection'], 0,
        'EN: From the host it was refused; inside the container getUsers was refused but the first createUser returned 1, and a second createUser without logging in was refused again. The localhost exception allows exactly one first user or role.|||VI: Từ máy host thì bị từ chối; bên trong container, getUsers bị từ chối nhưng createUser đầu tiên trả 1, và createUser thứ hai khi chưa đăng nhập lại bị từ chối. Localhost exception chỉ cho tạo đúng một user hoặc role đầu tiên.'),
      q('The API account has the built-in role readWrite on ctshop. Which of these did it succeed at in Lesson 9.2?|||Tài khoản API có vai trò readWrite trên ctshop. Ở Bài 9.2, nó làm được việc nào sau đây?',
        ['Dropping the entire ctshop database|||Xoá toàn bộ database ctshop',
         'Listing all users in the admin database|||Liệt kê mọi user trong database admin',
         'Inserting documents into another database|||Insert document vào database khác',
         'Dropping a collection and creating an index|||Xoá collection và tạo index trong ctshop'], 3,
        'EN: dropDatabase, getUsers and writes to khac were "not authorized", but tam.drop() returned true and createIndex returned x_1. A custom role with find/insert/update/remove kept the API working and made orders.drop() fail.|||VI: dropDatabase, getUsers và ghi vào khac đều "not authorized", nhưng tam.drop() trả true và createIndex trả x_1. Vai trò tự định nghĩa với find/insert/update/remove giữ API chạy được và làm orders.drop() thất bại.'),
      q('A user exists only in ctshop. With the correct password and authSource=admin, what happens in the lab?|||User chỉ có trong ctshop. Với mật khẩu đúng và authSource=admin, lab cho kết quả gì?',
        ['Authentication succeeds because the URI names ctshop|||Xác thực thành công vì URI ghi ctshop',
         'Authentication succeeds but only read access is granted|||Xác thực thành công nhưng chỉ có quyền đọc',
         'Authentication fails with UserNotFound in the log|||Xác thực lỗi, log ghi UserNotFound trong database admin',
         'Authorisation fails after successful authentication|||Phân quyền lỗi sau khi xác thực thành công'], 2,
        'EN: Both the wrong authSource and the wrong password printed "MongoServerError: Authentication failed."; the mongod log distinguished UserNotFound (db admin) from "storedKey mismatch" (db ctshop). Same client message on purpose: no user enumeration.|||VI: Cả authSource sai lẫn mật khẩu sai đều in "MongoServerError: Authentication failed."; log mongod phân biệt UserNotFound (db admin) với "storedKey mismatch" (db ctshop). Client nhận cùng một câu là cố ý: để không dò được user nào tồn tại.'),
      q('In the lesson’s mock login, a password object reaches a raw MongoDB filter. What is the issue and first defence?|||Trong ví dụ đăng nhập giả lập, object mật khẩu đi vào bộ lọc MongoDB thuần. Vấn đề và cách phòng đầu tiên là gì?',
        ['The driver rejects JSON operators, so no type check is needed|||Driver từ chối toán tử JSON nên không cần kiểm tra kiểu',
         'The object acts as a filter operator, so require string inputs|||Object thành toán tử lọc nên phải yêu cầu đầu vào là chuỗi',
         'The driver casts the object to a string before matching|||Driver ép object thành chuỗi trước khi so khớp',
         'The query matches only if the password is stored as JSON|||Truy vấn chỉ khớp nếu mật khẩu được lưu dạng JSON'], 1,
        'EN: The raw driver treats an operator object as a filter. The patched example rejects the wrong type before querying.|||VI: Driver thuần hiểu object chứa toán tử là bộ lọc. Ví dụ đã sửa từ chối dữ liệu sai kiểu trước khi truy vấn.'),
      q('In the Express 5 lab, how did simple and extended query parsers handle a bracketed query key?|||Trong lab Express 5, parser query simple và extended xử lý key có ngoặc vuông khác nhau thế nào?',
        ['Both parsers turn bracket notation into a nested object|||Cả hai parser đổi cú pháp ngoặc vuông thành object lồng',
         'Both parsers remove operator names from query strings|||Cả hai parser xoá tên toán tử khỏi query string',
         'The simple parser builds an object, the extended parser keeps a literal key|||Parser simple tạo object, extended giữ key nguyên văn',
         'The simple parser keeps a literal key, the extended parser builds an object|||Parser simple giữ key nguyên văn, extended tạo object'], 3,
        'EN: In the test, the simple parser preserved brackets in the key. The extended parser built a nested object. Validate types before passing input to the driver.|||VI: Trong phép thử, parser simple giữ ngoặc vuông trong key. Parser extended tạo object lồng. Cần kiểm tra kiểu trước khi đưa đầu vào cho driver.'),
      q('In the lab’s search benchmark, what happened with an expensive regex and how can a literal search avoid it?|||Trong phép đo tìm kiếm của lab, regex tốn công gây gì và tìm chuỗi nguyên văn tránh được thế nào?',
        ['CPU time rose sharply, so escape user text as a literal|||CPU tăng mạnh, nên escape chuỗi đầu vào',
         'Memory ran out, so increase the server’s cache size|||Hết bộ nhớ nên tăng kích thước cache server',
         'CPU time stayed flat because regex results were cached|||Thời gian CPU không đổi do cache kết quả regex',
         'The pattern was rejected, so change the regex engine|||Pattern bị từ chối nên đổi regex engine'], 0,
        'EN: Three runs: 529, 496, 403 ms. In mongosh the cost grew ~4× per 2 extra characters, then plateaued at ~2 ms per document — bounded per document but multiplied by documents scanned. Patched: the escaped pattern took ~1–2 ms.|||VI: Ba lần chạy: 529, 496, 403 ms. Trong mongosh, chi phí tăng ~4 lần mỗi khi dài thêm 2 ký tự, rồi chững ở ~2 ms mỗi tài liệu — có giới hạn trên từng tài liệu nhưng nhân theo số tài liệu quét. Bản vá: mẫu đã thoát ký tự chỉ mất ~1–2 ms.'),
      q('Your app gets "self-signed certificate in certificate chain" connecting to a TLS mongod with an internal CA. A colleague suggests tlsAllowInvalidCertificates=true. Why not?|||Ứng dụng nhận lỗi "self-signed certificate in certificate chain" khi kết nối tới mongod TLS dùng CA nội bộ. Đồng nghiệp gợi ý tlsAllowInvalidCertificates=true. Vì sao không nên?',
        ['It disables TLS encryption for the entire connection|||Nó tắt mã hoá TLS cho cả kết nối',
         'It disables certificate checks, allowing impersonation|||Nó bỏ kiểm tra chứng chỉ nên có thể bị giả mạo',
         'It forces the server to require client certificates|||Nó buộc server yêu cầu chứng chỉ client',
         'It trusts only certificates issued by the internal CA|||Nó chỉ tin chứng chỉ do CA nội bộ cấp'], 1,
        'EN: --tls without CA gave "self-signed certificate in certificate chain"; a wrong name gave "Hostname/IP does not match certificate\'s altnames"; with tlsCAFile and a SAN name it worked and the proxy saw no readable text. Note mongod 8.0 itself refused to start without --tlsCAFile.|||VI: --tls không có CA ra lỗi "self-signed certificate in certificate chain"; sai tên ra "Hostname/IP does not match certificate\'s altnames"; có tlsCAFile và tên nằm trong SAN thì chạy được, và proxy không đọc được chữ nào. Lưu ý chính mongod 8.0 cũng không chịu khởi động nếu thiếu --tlsCAFile.'),
      q('With classic CSFLE, how do you support equality search by phone while avoiding repeated ciphertext for the ID?|||Với CSFLE cổ điển, làm sao tìm theo số điện thoại bằng so sánh bằng mà tránh lặp ciphertext cho ID?',
        ['Random for both fields|||Random cho cả hai trường',
         'Random for phone, deterministic for ID|||Random cho số điện thoại, deterministic cho ID',
         'Deterministic for phone, random for ID|||Deterministic cho số điện thoại, random cho ID',
         'Deterministic for both fields|||Deterministic cho cả hai trường'], 2,
        'EN: "Deterministic giống nhau: true · Random giống nhau: false"; a plain client found 0 documents by plaintext phone; the keyed client found customer 2 by the encrypted phone. A different CMK gave "HMAC validation failure", and deleting the DEK made the data unreadable (crypto-shredding). TLS protects only the wire.|||VI: "Deterministic giống nhau: true · Random giống nhau: false"; client thường tìm theo số điện thoại rõ được 0 tài liệu; client có khoá tìm ra khách số 2 bằng số điện thoại đã mã hoá. CMK khác ra lỗi "HMAC validation failure", xoá DEK thì dữ liệu không đọc được nữa (crypto-shredding). TLS chỉ bảo vệ đường truyền.'),
    ],
  },
};
