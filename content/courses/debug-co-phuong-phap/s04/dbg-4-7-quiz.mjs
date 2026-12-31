/**
 * 4.7 — Kiểm tra Chương 4 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 4.1–4.6
 * (JDK 25 + Temurin 21.0.13.1, Spring Boot 4.1.1, Spring Security 7, Hibernate 7, jdb/JDI). Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '4.7 — Chapter 4 quiz|||4.7 — Kiểm tra Chương 4',
  slug: 'dbg-4-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: Evaluate có tác dụng phụ, Set Value trong transaction, Suspend All vs Thread, giá của breakpoint điều kiện và method breakpoint, field watchpoint và Hibernate, breakpoint trên dòng có lambda, HotSwap làm được gì, 403 do CsrfFilter, address=5005 trong container, an toàn JDWP.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from sessions you ran in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can start a Spring Boot app or a Tomcat in debug mode and find my frames among a hundred.</li>
<li>I evaluate sub-expressions and know that Evaluate and Set Value have real side effects.</li>
<li>I choose suspend policy, condition, log-only, watchpoint or exception breakpoint from the question.</li>
<li>I can stop inside a lambda, HotSwap a method body and Reset Frame, and Force Return to simulate failures.</li>
<li>I find the Spring component that refused a request, and I attach to a container without ever exposing 5005.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các phiên bạn đã chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chạy được Spring Boot hoặc Tomcat ở chế độ debug và tìm ra frame của mình giữa cả trăm frame.</li>
<li>Tôi evaluate biểu thức con và biết Evaluate, Set Value có tác dụng phụ thật.</li>
<li>Tôi chọn suspend policy, điều kiện, chỉ ghi log, watchpoint hay exception breakpoint theo câu hỏi cần trả lời.</li>
<li>Tôi dừng được trong lambda, HotSwap thân hàm rồi Reset Frame, và Force Return để giả lập lỗi.</li>
<li>Tôi tìm ra thành phần Spring đã từ chối request, và gắn vào container mà không bao giờ để lộ 5005.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Paused in a @Transactional service method, you use Set Value to change the soPhut field of a managed DatCho entity from 90 to 120 "just to try", then resume. What happens?|||Đang dừng trong một hàm service @Transactional, bạn dùng Set Value đổi trường soPhut của một entity DatCho đang được quản lý từ 90 thành 120 "để thử", rồi cho chạy tiếp. Chuyện gì xảy ra?',
        options: [
          'The debugger changes only a local copy|||Debugger chỉ sửa bản sao cục bộ',
          'Dirty checking can persist 120 at commit|||Dirty checking có thể ghi 120 khi commit',
          'The JVM rejects edits to managed entities|||JVM từ chối sửa entity đang được quản lý',
          'Hibernate rolls back any debugger change|||Hibernate rollback mọi thay đổi từ debugger',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In lesson 4.1 the GET ran outside a write transaction, so nothing was flushed. Inside a read-write transaction, a changed field of a managed entity is detected at flush and saved. Know which situation you are in before trying values.|||VI: Ở bài 4.1, request GET chạy ngoài transaction ghi nên không có gì được flush. Trong transaction đọc-ghi, trường bị đổi của entity đang quản lý được phát hiện khi flush và được lưu. Biết mình đang ở tình huống nào trước khi thử giá trị.',
      },
      {
        question: 'You debug on the shared DEV server with a breakpoint in a controller (default settings). Colleagues report the whole API, even /actuator/health, stopped answering. What fixes it?|||Bạn debug trên server DEV dùng chung với một breakpoint trong controller (thiết lập mặc định). Đồng nghiệp báo cả API, kể cả /actuator/health, không trả lời. Sửa thế nào?',
        options: [
          'Increase the Tomcat thread pool size|||Tăng kích thước thread pool của Tomcat',
          'Use a method breakpoint instead|||Dùng method breakpoint thay thế',
          'Suspend only the hitting thread|||Chỉ dừng thread chạm breakpoint',
          'Restart with more worker threads|||Khởi động lại với thêm worker thread',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The default Suspend All froze every JVM thread (health timed out after 3 s with HTTP 000). With Suspend Thread, health answered in 4.6 ms while only the paused request waited.|||VI: Mặc định Suspend All làm đứng mọi luồng của JVM (health hết giờ sau 3 s, HTTP 000). Với Suspend Thread, health trả lời trong 4,6 ms, chỉ request đang dừng phải chờ.',
      },
      {
        question: 'In the measurement of lesson 4.2, 300 requests took 1.90 s without a debugger client. Which breakpoint made them take 22.89 s?|||Trong phép đo bài 4.2, 300 request mất 1,90 s khi không có debugger. Breakpoint nào làm chúng mất 22,89 s?',
        options: [
          'A conditional breakpoint on the same line|||Breakpoint có điều kiện trên cùng dòng',
          'A logging breakpoint in the service method|||Breakpoint ghi log trong phương thức service',
          'An exception breakpoint for service failures|||Breakpoint bắt ngoại lệ của service',
          'A method breakpoint on HoaDonService.tinh|||Method breakpoint trên HoaDonService.tinh',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Method breakpoints use method entry events, which make the JVM check every method call — 12× slower although only one method matched. The conditional breakpoint cost about 1.3 ms per hit (2.29 s). Prefer a line breakpoint on the method\'s first line ("Emulated").|||VI: Method breakpoint dùng sự kiện vào hàm, buộc JVM kiểm mọi lời gọi hàm — chậm 12× dù chỉ khớp một hàm. Breakpoint điều kiện tốn khoảng 1,3 ms mỗi lượt (2,29 s). Hãy dùng breakpoint dòng ở dòng đầu hàm ("Emulated").',
      },
      {
        question: 'Why does a conditional breakpoint still slow a hot loop even when its condition is almost never true?|||Vì sao breakpoint điều kiện vẫn làm chậm vòng lặp nóng dù điều kiện gần như không bao giờ đúng?',
        options: [
          'The condition is checked on every hit|||Điều kiện được kiểm tra mỗi lần chạm',
          'The compiler turns the condition into a loop|||Trình biên dịch đổi điều kiện thành vòng lặp',
          'The condition disables JIT for every method|||Điều kiện tắt JIT cho mọi phương thức',
          'The debugger evaluates it only on true hits|||Debugger chỉ tính điều kiện khi kết quả đúng',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Our JDI client received 301 breakpoint events for 1 match: each false hit is a stop, an event over JDWP, an evaluation and a resume.|||VI: Client JDI của chúng ta nhận 301 sự kiện breakpoint cho 1 lần khớp: mỗi lượt sai là một lần dừng, một sự kiện qua JDWP, một lần tính và một lần cho chạy tiếp.',
      },
      {
        question: 'A field watchpoint on DatCho.trangThai stops in the constructor and in setTrangThai(), but not when Hibernate loads DA_DUYET from the database. Why?|||Field watchpoint trên DatCho.trangThai dừng ở constructor và trong setTrangThai(), nhưng không dừng khi Hibernate nạp DA_DUYET từ database. Vì sao?',
        options: [
          'Hibernate loads the value through a setter|||Hibernate nạp giá trị qua setter',
          'Hibernate uses reflection or method handles|||Hibernate dùng reflection khi gán trường',
          'The JVM excludes enum fields from watchpoints|||JVM loại trường enum khỏi watchpoint',
          'The watchpoint tracks reads instead of writes|||Watchpoint theo dõi lượt đọc thay vì ghi',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Observed for real: the value changed from id 15627 to 15650 between the two stops with no event. A watchpoint answers "which of my code changed it", not "what did the ORM load" — for that, read the SQL log.|||VI: Quan sát thật: giá trị đổi từ id 15627 sang 15650 giữa hai lần dừng mà không có sự kiện nào. Watchpoint trả lời "code nào của tôi đã đổi nó", không trả lời "ORM đã nạp gì" — muốn biết thì đọc log SQL.',
      },
      {
        question: 'A line breakpoint on .map(d -> new DongLich(...)) stops once, and evaluating d fails with "Name unknown". What is going on?|||Breakpoint dòng trên .map(d -> new DongLich(...)) dừng một lần, và evaluate d báo "Name unknown". Chuyện gì đang xảy ra?',
        options: [
          'The stream contains no matching elements|||Stream không có phần tử khớp',
          'The bytecode no longer matches the source|||Bytecode không còn khớp mã nguồn',
          'The debugger stops during pipeline setup|||Debugger dừng lúc dựng pipeline',
          'The debugger cannot inspect lambda variables|||Debugger không xem được biến lambda',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: A line with a lambda has two stop points. Stopping in lambda$lichTuan$1 showed 7 elements entering map while 6 came out — distinct() merged two students.|||VI: Dòng có lambda có hai điểm dừng. Dừng trong lambda$lichTuan$1 cho thấy 7 phần tử vào map trong khi ra 6 — distinct() đã gộp hai sinh viên.',
      },
      {
        question: 'With standard JVM HotSwap in the lab, what happens when you first change a method body, then add a helper method?|||Với HotSwap chuẩn của JVM trong lab, chuyện gì xảy ra khi sửa thân phương thức rồi thêm hàm phụ?',
        options: [
          'Both swaps update the paused frame immediately|||Cả hai lần đều cập nhật frame đang dừng ngay',
          'The body swaps, but adding a method fails|||Đổi được thân hàm nhưng thêm hàm thì lỗi',
          'Both swaps fail without restarting the JVM|||Cả hai lần đều lỗi nếu không khởi động lại JVM',
          'Only the added method can be swapped|||Chỉ phương thức thêm mới đổi được',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Real output: after redefine, the old frame\'s locals were gone ("Name unknown"); reenter (Reset Frame) ran the new body (67,500). Adding a method gave UnsupportedOperationException: add method not implemented.|||VI: Output thật: sau redefine, biến của frame cũ biến mất ("Name unknown"); reenter (Reset Frame) chạy thân hàm mới (67.500). Thêm hàm thì báo UnsupportedOperationException: add method not implemented.',
      },
      {
        question: 'A POST returns 403 before the controller. How can you identify the rejecting filter without changing the security rules?|||POST trả 403 trước controller. Làm sao xác định bộ lọc từ chối mà không đổi quy tắc bảo mật?',
        options: [
          'Add @PermitAll to the controller|||Thêm @PermitAll vào controller',
          'Disable security and repeat the request|||Tắt bảo mật rồi gửi lại request',
          'Read the Spring Security filter trace|||Đọc trace bộ lọc Spring Security',
          'Change the request method to GET|||Đổi phương thức request sang GET',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The TRACE log showed CsrfFilter (5/12) finding no token and "Responding with 403". The fix is a security decision: stateless API → ignore CSRF for /api/**; cookie session → keep CSRF and send the token.|||VI: Log TRACE cho thấy CsrfFilter (5/12) không tìm thấy token và "Responding with 403". Sửa là một quyết định bảo mật: API stateless → bỏ CSRF cho /api/**; xác thực bằng cookie session → giữ CSRF và gửi token.',
      },
      {
        question: 'On JDK 17, JDWP uses address=5005 in a container. The published host port resets connections. What does that address bind to?|||Trên JDK 17, JDWP dùng address=5005 trong container. Cổng công bố trên host ngắt kết nối. Địa chỉ đó bind vào đâu?',
        options: [
          'JDWP listens on the container loopback|||JDWP nghe trên loopback của container',
          'Docker blocks JDWP transport by default|||Docker mặc định chặn giao thức JDWP',
          'The host firewall rejects the mapped port|||Tường lửa host từ chối cổng đã ánh xạ',
          'The debugger requires suspend=y to attach|||Debugger cần suspend=y để attach',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: /proc/net/tcp in the container showed 0100007F:138D (127.0.0.1:5005). Use address=*:5005 inside, and publish only on the host\'s 127.0.0.1.|||VI: /proc/net/tcp trong container hiện 0100007F:138D (127.0.0.1:5005). Dùng address=*:5005 bên trong, và chỉ publish trên 127.0.0.1 của máy chủ.',
      },
      {
        question: 'Which statement about JDWP security is correct?|||Phát biểu nào về bảo mật JDWP là đúng?',
        options: [
          'The JVM requires a password for each connection|||JVM yêu cầu mật khẩu cho từng kết nối',
          'The port allows read-only access to logs|||Cổng chỉ cho phép đọc log',
          'The port is safe when the app runs as non-root|||Cổng an toàn khi ứng dụng không chạy bằng root',
          'A reachable debugger can execute code in the JVM|||Debugger truy cập được có thể chạy mã trong JVM',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: JDWP has no authentication or encryption. In lesson 4.5, print Runtime.getRuntime().exec("id") returned uid=0(root). Wiz\'s 2025 honeypot was turned into a cryptominer within hours. Loopback + SSH tunnel; never production.|||VI: JDWP không có xác thực hay mã hoá. Ở bài 4.5, print Runtime.getRuntime().exec("id") trả về uid=0(root). Honeypot của Wiz năm 2025 bị biến thành máy đào tiền ảo trong vài giờ. Loopback + đường hầm SSH; không bao giờ trên production.',
      },
    ],
  },
};
