/** Chương 12 · Quiz — 10 câu phỏng vấn, đáp án rải đều (A×3 · B×2 · C×3 · D×2). Kiểm kiến thức mạng mức phỏng vấn. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 12: Networking in interviews|||Quiz — Chương 12: Mạng trong phỏng vấn',
  slug: 'netdev-12-4-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu mức phỏng vấn: thứ tự URL→trang, bắt tay 3 bước (một RTT), TCP vs UDP (đánh đổi), HTTP/1.1 vs 2 vs 3 (mỗi bản sửa gì), TLS/DNS là vòng khứ hồi, phân loại mã 504/503/502, định vị trước khi đổ lỗi, chuỗi chứng chỉ (trung gian thiếu), và khi nào cần chứng chỉ.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Quiz</span>
<h2>Quiz — Networking in interviews</h2>
<p class="lead">Ten interview-level questions. Each rewards the trade-off/measurement framing from this chapter, not a bare definition.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can walk the URL→page journey and name a measurement for each stage.</li>
<li>I can explain the 3-way handshake as one round trip, and why keep-alive matters.</li>
<li>I can frame TCP vs UDP and HTTP/1.1/2/3 as trade-offs (what each fixed).</li>
<li>I can diagnose a scenario by localising before blaming.</li>
<li>I can judge when a certification is (and is not) needed.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Quiz</span>
<h2>Quiz — Mạng trong phỏng vấn</h2>
<p class="lead">Mười câu mức phỏng vấn. Mỗi câu thưởng cách khung đánh-đổi/phép-đo của chương, không phải một định nghĩa trần.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đi được hành trình URL→trang và gọi tên một phép đo cho mỗi chặng.</li>
<li>Tôi giải thích được bắt tay 3 bước là một vòng khứ hồi, và vì sao keep-alive quan trọng.</li>
<li>Tôi khung được TCP vs UDP và HTTP/1.1/2/3 như đánh đổi (mỗi cái sửa gì).</li>
<li>Tôi chẩn đoán được một tình huống bằng cách định vị trước khi đổ lỗi.</li>
<li>Tôi đánh giá được khi nào một chứng chỉ (và không) cần.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'For a fresh HTTPS visit over HTTP/1.1 without cached DNS or a reused connection, what is the usual order?|||Khi mở HTTPS mới qua HTTP/1.1, chưa có cache DNS và chưa có kết nối để dùng lại, thứ tự thường là gì?',
        options: [
          'DNS, TCP, TLS, HTTP and rendering|||DNS, TCP, TLS, HTTP và kết xuất trang',
          'TCP, DNS, HTTP, TLS and rendering|||TCP, DNS, HTTP, TLS và kết xuất trang',
          'DNS, TLS, TCP, HTTP and rendering|||DNS, TLS, TCP, HTTP và kết xuất trang',
          'DNS, TCP, HTTP, TLS and rendering|||DNS, TCP, HTTP, TLS và kết xuất trang',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The strong answer walks DNS → TCP → TLS → HTTP → parse/render in order and flags what can be skipped (warm cache, keep-alive, CDN), ideally adding a measurement (curl -w stages). Reciting OSI by number, or jumping to the HTML parser or CPU, misses the request path the question is really about.|||Câu trả lời mạnh đi DNS → TCP → TLS → HTTP → phân tích/render theo thứ tự và chỉ cái bỏ qua được (cache ấm, keep-alive, CDN), lý tưởng thêm một phép đo (các chặng curl -w). Đọc OSI theo số, hay nhảy tới bộ phân tích HTML hay CPU, bỏ lỡ đường request câu hỏi thật sự về.',
      },
      {
        question: 'How much latency does a normal TCP handshake add before the first request, without TCP Fast Open?|||Bắt tay TCP thông thường thêm bao nhiêu độ trễ trước request đầu tiên khi không dùng TCP Fast Open?',
        options: [
          'It costs three RTTs for the three handshake packets|||Tốn ba RTT cho ba gói bắt tay',
          'It costs roughly one round trip before the client can send data|||Tốn khoảng một lượt đi về trước khi gửi dữ liệu',
          'It adds a round trip before every HTTP request|||Thêm một lượt đi về trước mỗi request HTTP',
          'It adds half an RTT before sending any data|||Thêm nửa RTT trước khi gửi dữ liệu',
        ],
        correctIndex: 1, points: 1,
        explanation: 'SYN/SYN-ACK/ACK establishes sequence numbers both ways and costs one RTT before data flows; reusing the connection (keep-alive) or multiplexing (HTTP/2) avoids paying it again. It does not encrypt (that is TLS), compress headers (HPACK), or pick a DNS server.|||SYN/SYN-ACK/ACK thiết lập số thứ tự cả hai chiều và tốn một RTT trước khi dữ liệu chảy; dùng lại kết nối (keep-alive) hay ghép kênh (HTTP/2) tránh trả lại. Nó không mã hoá (đó là TLS), nén header (HPACK), hay chọn một máy chủ DNS.',
      },
      {
        question: 'Which transport comparison is accurate for an interview?|||So sánh nào về hai giao thức vận chuyển là chính xác khi phỏng vấn?',
        options: [
          'TCP preserves messages while UDP delivers a continuous byte stream|||TCP giữ ranh giới thông điệp còn UDP chuyển luồng byte liên tục',
          'TCP and UDP both retransmit lost data but use different timers|||TCP và UDP đều gửi lại dữ liệu mất nhưng dùng bộ đếm giờ khác nhau',
          'TCP orders a byte stream while UDP preserves datagram boundaries|||TCP sắp thứ tự luồng byte còn UDP giữ ranh giới datagram',
          'TCP and UDP both preserve order but only UDP checks for corruption|||TCP và UDP đều giữ thứ tự nhưng chỉ UDP phát hiện lỗi dữ liệu',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Interviews reward the trade-off: TCP buys reliability and ordering at the cost of a handshake and head-of-line blocking; UDP is fast and unguaranteed, so you build what you need on top — which is exactly what QUIC/HTTP/3 does. "Good vs bad", "identical", or "email only" all miss it.|||Phỏng vấn thưởng đánh đổi: TCP mua tin cậy và thứ tự với giá một cú bắt tay và nghẽn đầu hàng; UDP nhanh và không bảo đảm, nên bạn dựng cái cần lên trên — đúng điều QUIC/HTTP/3 làm. "Tốt vs xấu", "giống hệt", hay "chỉ email" đều trượt.',
      },
      {
        question: 'What did HTTP/3 (over QUIC) fix that HTTP/2 could not?|||HTTP/3 (trên QUIC) sửa gì mà HTTP/2 không thể?',
        options: [
          'The lack of concurrent request streams|||Thiếu khả năng gửi nhiều stream đồng thời',
          'The need for a new connection per request|||Phải mở kết nối mới cho mỗi request',
          'The lack of HTTP header compression|||Thiếu khả năng nén header HTTP',
          'TCP head-of-line blocking across streams|||Nghẽn đầu hàng giữa các stream do TCP',
        ],
        correctIndex: 3, points: 1,
        explanation: 'HTTP/2 already multiplexes, but all its streams ride one TCP connection, so a single lost packet stalls them all (TCP head-of-line blocking). HTTP/3 runs over QUIC on UDP with per-stream ordering, removing that. Multiplexing was HTTP/2; keep-alive was HTTP/1.1; headers exist in all.|||HTTP/2 đã ghép kênh, nhưng mọi stream của nó đi trên một kết nối TCP, nên một gói mất kẹt tất cả (nghẽn đầu hàng TCP). HTTP/3 chạy trên QUIC trên UDP với thứ tự theo-stream, bỏ điều đó. Ghép kênh là HTTP/2; keep-alive là HTTP/1.1; header có ở mọi bản.',
      },
      {
        question: 'A page is slow only from one region. The first move is to…|||Một trang chậm chỉ từ một vùng. Nước đầu là…',
        options: [
          'Compare timings and paths across regions|||So sánh thời gian và đường đi giữa các vùng',
          'Restart the database and compare query plans|||Khởi động lại cơ sở dữ liệu rồi so kế hoạch truy vấn',
          'Increase origin bandwidth across all regions|||Tăng băng thông origin cho mọi vùng',
          'Measure rendering time on the developer’s laptop|||Đo thời gian kết xuất trên laptop lập trình viên',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Localise before blaming: compare the timing across regions. A big time_connect only there is distance/path; high TTFB everywhere is the origin, not the region. Restarting the DB, buying bandwidth, or rewriting the frontend are guesses made before any measurement.|||Định vị trước khi đổ lỗi: so thời gian giữa các vùng. Một time_connect lớn chỉ ở đó là khoảng cách/đường; TTFB cao mọi nơi là origin, không phải vùng. Khởi động lại DB, mua băng thông, hay viết lại frontend là các đoán trước bất kỳ phép đo nào.',
      },
      {
        question: 'An endpoint returns 504 under evening load. What does that tell you?|||Một điểm cuối trả 504 dưới tải buổi tối. Điều đó cho bạn biết gì?',
        options: [
          'The backend refused the connection immediately|||Backend từ chối kết nối ngay',
          'The resolver returned a missing domain error|||Resolver báo tên miền không tồn tại',
          'The proxy timed out waiting for the upstream|||Proxy hết thời gian chờ upstream',
          'The proxy rejected an invalid upstream response|||Proxy từ chối phản hồi không hợp lệ từ upstream',
        ],
        correctIndex: 2, points: 1,
        explanation: '504 = the proxy got no answer within the read timeout: the backend is up but too slow. Under evening load that points at pool exhaustion or a slow query — correlate TTFB with concurrency. 503 would mean no healthy capacity, 502 a broken reply; DNS and the certificate are unrelated to a 504.|||504 = proxy không nhận trả lời trong read timeout: backend đang chạy nhưng quá chậm. Dưới tải buổi tối điều đó chỉ vào cạn pool hay một truy vấn chậm — tương quan TTFB với đồng thời. 503 sẽ nghĩa là không dung lượng khoẻ, 502 một trả lời hỏng; DNS và chứng chỉ không liên quan một 504.',
      },
      {
        question: 'Older Android devices report an unknown issuer for the same site and certificate that new browsers trust. What is likely?|||Android cũ báo không biết bên cấp chứng chỉ cho cùng site và chứng chỉ mà trình duyệt mới tin cậy. Nguyên nhân nào phù hợp?',
        options: [
          'A server outage affecting all devices|||Sự cố máy chủ ảnh hưởng mọi thiết bị',
          'A trust chain unsupported by older devices|||Chuỗi tin cậy mà thiết bị cũ không hỗ trợ',
          'A missing DNS record for the site’s host name|||Thiếu bản ghi DNS cho hostname của site',
          'A mismatch between the URL and the certificate name|||Tên trên chứng chỉ không khớp URL',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A subset of clients failing TLS is a trust problem, not a down server: a missing intermediate (modern clients fetch it, old ones do not) or an expired root in the old trust store. Inspect with openssl s_client. A down server, crashed app or wrong DNS would affect all clients, not only old ones.|||Một tập con client hỏng TLS là một vấn đề tin cậy, không phải máy chủ down: một trung gian thiếu (client hiện đại lấy, cũ không) hay một root hết hạn trong kho tin cậy cũ. Soi bằng openssl s_client. Một máy chủ down, app sập hay DNS sai sẽ ảnh hưởng mọi client, không chỉ cũ.',
      },
      {
        question: 'In a scenario round, the behaviour interviewers reward most is…|||Trong một vòng tình huống, hành vi người phỏng vấn thưởng nhất là…',
        options: [
          'Picking the first plausible cause and applying a fix|||Chọn nguyên nhân hợp lý đầu tiên rồi áp dụng bản sửa',
          'Reciting the protocol steps from the relevant RFC|||Nhắc lại các bước giao thức trong RFC liên quan',
          'Listing tools before identifying what they measure|||Liệt kê công cụ trước khi xác định chúng đo gì',
          'Ranking hypotheses and proposing a test for each|||Xếp giả thuyết rồi đề xuất phép kiểm cho từng cái',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Scenario rounds grade method: ordered hypotheses across the layers, each with the one measurement that confirms or kills it, then a conclusion. Guessing looks lucky, quoting RFCs or listing certs is not diagnosis. Narrating the method is what passes.|||Vòng tình huống chấm phương pháp: giả thuyết xếp thứ tự qua các tầng, mỗi cái với một phép đo xác nhận hay giết nó, rồi một kết luận. Đoán trông may, trích RFC hay liệt kê chứng chỉ không phải chẩn đoán. Kể phương pháp là cái qua.',
      },
      {
        question: 'Which goal most directly matches the CCNA material discussed in the course?|||Mục tiêu nào sát nhất với nội dung CCNA được đề cập trong khoá học?',
        options: [
          'When learning to style a page with CSS and HTML|||Khi học làm giao diện bằng CSS và HTML',
          'When configuring a browser’s local storage policy|||Khi cấu hình chính sách lưu trữ cục bộ của trình duyệt',
          'When moving into network engineering or infrastructure|||Khi chuyển sang kỹ thuật mạng hoặc hạ tầng',
          'When replacing a frontend framework with another one|||Khi thay framework frontend bằng framework khác',
        ],
        correctIndex: 2, points: 1,
        explanation: 'CCNA is a network-engineer credential; a developer benefits mainly when moving toward infra/NetDevOps or when a specific employer or contract requires it. It is not needed by every developer, nor useless in all cases, and it has nothing to do with frontend code.|||CCNA là một chứng chỉ kỹ-sư-mạng; một lập trình viên được lợi chủ yếu khi chuyển sang hạ tầng/NetDevOps hay khi một nhà tuyển dụng hay hợp đồng cụ thể đòi. Nó không cần cho mọi lập trình viên, cũng không vô dụng mọi lúc, và không liên quan mã frontend.',
      },
      {
        question: 'What separates a memorised answer from an experienced one in a networking interview?|||Cái gì tách một câu trả lời thuộc lòng khỏi một câu có kinh nghiệm trong phỏng vấn mạng?',
        options: [
          'Supporting the claim with a concrete measurement and a trade-off|||Dùng số đo và phân tích đánh đổi để bảo vệ nhận định',
          'Describing the protocol without mentioning the workload|||Mô tả giao thức mà không nhắc tới tải thực tế',
          'Comparing tools by the number of features they provide|||So sánh công cụ theo số tính năng chúng cung cấp',
          'Quoting a benchmark from another team’s environment|||Trích benchmark từ môi trường của nhóm khác',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Experience shows when a candidate backs a claim with a measurement they have actually run (curl -w stages, a captured handshake) and frames the trade-off, rather than reciting a definition. Speaking faster, padding length, or stacking acronyms do not demonstrate it.|||Kinh nghiệm hiện khi một ứng viên chống một khẳng định bằng một phép đo họ thật sự đã chạy (các chặng curl -w, một cú bắt tay đã bắt) và khung đánh đổi, thay vì đọc một định nghĩa. Nói nhanh hơn, độn dài, hay chồng từ viết tắt không trình diễn nó.',
      },
    ],
  },
};
