/** Chương 5 · Quiz — 10 câu tình huống, đáp án rải đều (A×2 · B×3 · C×2 · D×3), dữ liệu từ output thật của lab UDP/QUIC. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 5: UDP and QUIC|||Quiz — Chương 5: UDP và QUIC',
  slug: 'netdev-5-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: UDP không bắt tay, nỗ lực tối đa và mất gói, khi nào chọn UDP, socket UNCONN, QUIC = TCP+TLS trên UDP, 1-RTT, bỏ nghẽn đầu hàng, chuyển kết nối, khám phá Alt-Svc, đường lùi khi chặn UDP, vì sao không đọc QUIC bằng tcpdump.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Quiz — UDP and QUIC</h2>
<p class="lead">Ten situations from the lab of this chapter. Most can be answered by reading a capture, an <code>ss</code> line or a <code>curl</code> result the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a UDP exchange and explain why it has no handshake or retransmission.</li>
<li>I can say when UDP beats TCP, and what the app must add.</li>
<li>I can explain what QUIC is, why it is 1-RTT, and how it removes head-of-line blocking.</li>
<li>I can identify HTTP/3 from the server side (UDP listener + Alt-Svc) and explain the fallback.</li>
<li>I can say why you read QUIC from logs, not tcpdump.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Quiz</span>
<h2>Quiz — UDP và QUIC</h2>
<p class="lead">Mười tình huống từ phòng lab của chương. Phần lớn trả lời được bằng cách đọc một bản bắt gói, một dòng <code>ss</code> hay một kết quả <code>curl</code> theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được một trao đổi UDP và giải thích vì sao nó không bắt tay hay truyền lại.</li>
<li>Tôi nói được khi nào UDP thắng TCP, và ứng dụng phải thêm gì.</li>
<li>Tôi giải thích được QUIC là gì, vì sao 1-RTT, và nó bỏ nghẽn đầu hàng ra sao.</li>
<li>Tôi nhận ra HTTP/3 từ phía máy chủ (socket UDP + Alt-Svc) và giải thích đường lùi.</li>
<li>Tôi nói được vì sao đọc QUIC từ log, không phải tcpdump.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A tcpdump of a UDP request/response shows two datagrams and nothing else. What is missing compared to a TCP request?|||Một tcpdump của một yêu cầu/đáp UDP cho thấy hai gói và không gì khác. Thiếu gì so với một yêu cầu TCP?',
        options: [
          'Connection setup and teardown|||Bước mở và đóng kết nối',
          'The source and destination IP addresses|||Địa chỉ IP nguồn và đích',
          'The request and response payloads|||Nội dung yêu cầu và phản hồi',
          'The source and destination ports|||Cổng nguồn và đích',
        ],
        correctIndex: 0, points: 1,
        explanation: 'UDP sends data in the first packet — there is no handshake and no FIN teardown. The IP header, payload and ports are all present (UDP has source/destination ports). The lab capture showed exactly two useful datagrams, no [S]/[S.]/[.].|||UDP gửi dữ liệu trong gói đầu — không có bắt tay và không có cú đóng FIN. Header IP, phần tải và cổng đều có (UDP có cổng nguồn/đích). Bản bắt gói trong lab cho thấy đúng hai gói hữu ích, không [S]/[S.]/[.].',
      },
      {
        question: 'A sender transmits 20 UDP datagrams and the receiver gets 12. With no application feedback or ICMP errors, how does the sender learn about the loss?|||Bên gửi truyền 20 datagram UDP và bên nhận nhận được 12. Nếu không có phản hồi ứng dụng hay lỗi ICMP, bên gửi biết về mất gói bằng cách nào?',
        options: [
          'UDP retries each missing datagram automatically|||UDP tự gửi lại từng datagram bị mất',
          'UDP gives it no delivery confirmation|||UDP không xác nhận việc chuyển gói',
          'UDP reports the loss after a timeout|||UDP báo mất gói khi hết thời gian chờ',
          'UDP queues missing packets for later delivery|||UDP xếp gói bị mất vào hàng đợi để gửi sau',
        ],
        correctIndex: 1, points: 1,
        explanation: 'UDP is fire-and-forget: lost datagrams are simply gone, with no ACK, no retransmission and no error to the sender. If the app needs them, the app must detect and recover. The other options describe TCP, not UDP.|||UDP là gửi-rồi-quên: gói mất đơn giản biến mất, không ACK, không truyền lại và không lỗi cho bên gửi. Nếu ứng dụng cần chúng, ứng dụng phải phát hiện và phục hồi. Các phương án khác mô tả TCP, không phải UDP.',
      },
      {
        question: 'Which feature is the best fit for UDP rather than TCP?|||Tính năng nào hợp UDP hơn TCP nhất?',
        options: [
          'Downloading a software update|||Tải một bản cập nhật phần mềm',
          'A bank transfer|||Một giao dịch chuyển khoản',
          'A live voice call|||Một cuộc gọi thoại trực tiếp',
          'Submitting a web form|||Gửi một biểu mẫu web',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A voice call is the classic case: a late packet is useless (the moment passed), so skip it and keep talking — fresh-but-lossy beats complete-but-late. Updates, transfers and form submissions all need every byte, in order: that is TCP.|||Một cuộc gọi thoại là trường hợp kinh điển: một gói tới trễ là vô dụng (khoảnh khắc đã qua), nên bỏ nó và tiếp tục nói — tươi-mà-mất thắng đầy-đủ-mà-trễ. Cập nhật, chuyển khoản và gửi biểu mẫu đều cần mọi byte, đúng thứ tự: đó là TCP.',
      },
      {
        question: '`ss -ulnp` on a busy DNS server shows one socket in state UNCONN serving thousands of clients. Why no per-client state?|||`ss -ulnp` trên một máy chủ DNS bận cho thấy một socket ở trạng thái UNCONN phục vụ hàng nghìn client. Vì sao không có trạng thái theo client?',
        options: [
          'The kernel creates a hidden TCP socket for each peer|||Kernel tạo socket TCP ẩn cho từng client',
          'The server serializes clients on a single connection|||Máy chủ lần lượt phục vụ client trên một kết nối',
          'IPv6 keeps the peer state in the routing table|||IPv6 lưu trạng thái từng client trong bảng định tuyến',
          'UDP serves many peers on one unconnected socket|||UDP dùng một socket chưa kết nối cho nhiều client',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A UDP socket is UNCONN from the moment it binds; with no handshake there is no connection to track, so one socket receives from and replies to any number of peers. That is why DNS and game servers scale from a single socket — and why there is never a TIME_WAIT.|||Một socket UDP là UNCONN từ khi nó bind; không bắt tay nên không có kết nối để theo dõi, nên một socket nhận từ và trả lời bất kỳ số peer nào. Đó là lý do máy chủ DNS và game mở rộng từ một socket — và vì sao không bao giờ có TIME_WAIT.',
      },
      {
        question: 'In one sentence, what is QUIC?|||Trong một câu, QUIC là gì?',
        options: [
          'A DNS extension for faster lookups over UDP|||Phần mở rộng DNS để tra cứu nhanh hơn qua UDP',
          'A secure UDP transport with reliable streams|||Giao thức vận chuyển bảo mật trên UDP có stream tin cậy',
          'A replacement for IP that routes streams directly|||Giao thức thay IP để định tuyến trực tiếp các stream',
          'A compression layer for HTTP headers over TCP|||Lớp nén header HTTP chạy trên TCP',
        ],
        correctIndex: 1, points: 1,
        explanation: 'QUIC rebuilds a reliable, ordered, encrypted connection (everything TCP + TLS give you) as a library over UDP, in user space — which lets it fix TCP’s limits and evolve fast. It is not DNS, not an IP replacement, and not compression.|||QUIC dựng lại một kết nối đáng tin, có thứ tự, mã hoá (mọi thứ TCP + TLS cho bạn) như một thư viện trên UDP, ở không gian người dùng — cho phép nó sửa giới hạn của TCP và tiến hoá nhanh. Nó không phải DNS, không thay thế IP, không phải nén.',
      },
      {
        question: 'How can a fresh QUIC connection use one RTT for secure setup when TCP plus TLS 1.3 normally needs two?|||Vì sao QUIC có thể thiết lập kết nối bảo mật mới trong một RTT khi TCP cộng TLS 1.3 thường cần hai RTT?',
        options: [
          'QUIC starts encrypted traffic with a preinstalled key|||QUIC bắt đầu truyền mã hoá bằng khoá cài sẵn',
          'QUIC skips certificate verification on the first visit|||QUIC bỏ qua xác minh chứng chỉ ở lần truy cập đầu',
          'QUIC integrates the TLS handshake with transport setup|||QUIC gộp bắt tay TLS vào bước thiết lập kết nối',
          'QUIC opens the transport before negotiating encryption|||QUIC mở kết nối trước khi thương lượng mã hoá',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Classic HTTPS does a TCP handshake (1 RTT) then a TLS handshake (another) before data. QUIC combines transport and TLS 1.3 into one handshake — 1-RTT, or 0-RTT on resumption. It still encrypts (more than TCP+TLS, in fact) and it does have a handshake.|||HTTPS cổ điển làm một cú bắt tay TCP (1 RTT) rồi một cú bắt tay TLS (một nữa) trước dữ liệu. QUIC gộp vận chuyển và TLS 1.3 thành một cú bắt tay — 1-RTT, hoặc 0-RTT khi nối lại. Nó vẫn mã hoá (thật ra nhiều hơn TCP+TLS) và nó có bắt tay.',
      },
      {
        question: 'Over HTTP/2 on one TCP connection, one lost packet stalls all requests. How does HTTP/3 over QUIC avoid this?|||Trên HTTP/2 trên một kết nối TCP, một gói mất làm kẹt mọi yêu cầu. HTTP/3 trên QUIC tránh điều này thế nào?',
        options: [
          'QUIC orders data separately within each stream|||QUIC duy trì thứ tự dữ liệu riêng cho từng stream',
          'QUIC delivers missing data without retransmission|||QUIC chuyển dữ liệu bị mất mà không cần gửi lại',
          'QUIC creates a dedicated TCP connection per request|||QUIC tạo kết nối TCP riêng cho mỗi request',
          'QUIC delivers bytes out of order within each stream|||QUIC chuyển byte sai thứ tự trong từng stream',
        ],
        correctIndex: 0, points: 1,
        explanation: 'QUIC maintains ordering per stream. Missing data blocks delivery on the affected stream while other streams can proceed. A lost packet can contain data for several streams, and congestion control still affects the connection as a whole.|||QUIC duy trì thứ tự riêng cho từng stream. Thiếu dữ liệu khiến stream liên quan phải chờ, còn các stream khác vẫn có thể tiếp tục. Một gói bị mất có thể chứa dữ liệu của nhiều stream và điều khiển tắc nghẽn vẫn ảnh hưởng cả kết nối.',
      },
      {
        question: 'You walk out of Wi-Fi onto 4G mid-download. Over TCP the download restarts; over HTTP/3 it continues. Why?|||Bạn ra khỏi Wi-Fi sang 4G giữa chừng tải. Trên TCP lần tải dựng lại; trên HTTP/3 nó tiếp tục. Vì sao?',
        options: [
          'The new network preserves the old TCP source port|||Mạng mới giữ nguyên cổng nguồn TCP cũ',
          'The browser resumes the download using a cached copy|||Trình duyệt tiếp tục tải bằng bản sao trong cache',
          'The server identifies the connection by the client IP|||Máy chủ nhận diện kết nối theo IP của client',
          'The QUIC connection ID survives a change of IP address and port|||Connection ID của QUIC vẫn dùng được sau khi đổi địa chỉ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A TCP connection is its 4-tuple; a changed IP destroys it. QUIC carries a Connection ID independent of IP:port, so the connection migrates and the download continues. Speed, compression and caching have nothing to do with surviving a network change.|||Một kết nối TCP là bộ-4 của nó; một IP đổi phá huỷ nó. QUIC mang một Connection ID độc lập với IP:cổng, nên kết nối chuyển và lần tải tiếp tục. Tốc độ, nén và cache không liên quan gì tới việc sống sót qua một lần đổi mạng.',
      },
      {
        question: 'A site’s HTTP/2 response includes `alt-svc: h3=":443"`. What does a browser do with it?|||Câu trả lời HTTP/2 của một site có `alt-svc: h3=":443"`. Trình duyệt làm gì với nó?',
        options: [
          'It switches the current TCP connection to HTTP/3|||Nó chuyển kết nối TCP hiện tại sang HTTP/3',
          'It can try HTTP/3 on a later connection|||Nó có thể thử HTTP/3 ở kết nối sau',
          'It replaces the site’s DNS record with the new port|||Nó thay bản ghi DNS của site bằng cổng mới',
          'It starts a new HTTP/2 connection using UDP 443|||Nó mở kết nối HTTP/2 mới qua UDP 443',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Alt-Svc is how HTTP/3 is discovered: the browser keeps using the current TCP/HTTP-2 connection, remembers the h3 advertisement, and tries QUIC next time. It does not drop the current connection, block anything, or change IP version.|||Alt-Svc là cách HTTP/3 được khám phá: trình duyệt tiếp tục dùng kết nối TCP/HTTP-2 hiện tại, nhớ quảng cáo h3, và thử QUIC lần sau. Nó không bỏ kết nối hiện tại, không chặn gì, không đổi phiên bản IP.',
      },
      {
        question: 'On the office network, blocking UDP 443 makes the dashboard slower but it still works, and the Protocol column shows h2. Diagnosis?|||Trên mạng văn phòng, chặn UDP 443 làm bảng điều khiển chậm hơn nhưng vẫn chạy, và cột Protocol hiện h2. Chẩn đoán?',
        options: [
          'The browser switches QUIC to TCP port 443|||Trình duyệt chuyển QUIC sang cổng TCP 443',
          'The browser uses HTTP/3 through a different UDP port|||Trình duyệt dùng HTTP/3 qua cổng UDP khác',
          'The browser falls back to HTTP/2 over a TCP connection|||Trình duyệt chuyển về HTTP/2 qua TCP',
          'The browser serves a cached copy without a connection|||Trình duyệt dùng bản cache mà không mở kết nối',
        ],
        correctIndex: 2, points: 1,
        explanation: 'h2 where you expect h3, slower but working, points straight at a firewall dropping UDP 443: the browser tries QUIC, times out, and silently uses HTTP/2 over the working TCP path. The fix is to open UDP 443 on that network, not to touch the code — exactly the lab’s blocked-QUIC result (still 200 over h2).|||h2 nơi bạn mong h3, chậm hơn nhưng vẫn chạy, chỉ thẳng vào một tường lửa vứt UDP 443: trình duyệt thử QUIC, hết giờ, và lặng lẽ dùng HTTP/2 trên đường TCP đang chạy. Cách sửa là mở UDP 443 trên mạng đó, không đụng code — đúng kết quả chặn-QUIC của lab (vẫn 200 qua h2).',
      },
    ],
  },
};
