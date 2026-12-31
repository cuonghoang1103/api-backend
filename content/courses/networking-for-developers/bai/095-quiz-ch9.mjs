/** Chương 9 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), dữ liệu từ output thật của lab thời gian thực. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 9: Real-time connections|||Quiz — Chương 9: Kết nối thời gian thực',
  slug: 'netdev-9-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: polling vs long-polling vs SSE, đệm proxy nuốt SSE, EventSource tự nối lại, cú nâng 101 và Sec-WebSocket-Accept, frame/mặt nạ, nhịp tim ping/idle timeout, trần file descriptor, backoff + nhiễu/bầy đàn, STUN ánh xạ NAT, TURN, signalling.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>Quiz — Real-time connections</h2>
<p class="lead">Ten situations from the chapter's real-time lab. Most can be answered by reading a header, a handshake or a measurement the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can choose between polling, long-polling, SSE and WebSocket by cost.</li>
<li>I can explain the 101 upgrade and the Sec-WebSocket-Accept handshake.</li>
<li>I know why an SSE stream freezes behind a buffering proxy.</li>
<li>I can size a real-time service by connections and plan reconnects.</li>
<li>I can explain STUN, ICE, TURN and whose job signalling is.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Quiz</span>
<h2>Quiz — Kết nối thời gian thực</h2>
<p class="lead">Mười tình huống từ phòng lab thời gian thực của chương. Phần lớn trả lời được bằng cách đọc một header, một cú bắt tay hay một phép đo theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chọn được giữa polling, long-polling, SSE và WebSocket theo chi phí.</li>
<li>Tôi giải thích được cú nâng 101 và cú bắt tay Sec-WebSocket-Accept.</li>
<li>Tôi biết vì sao một dòng SSE đóng băng sau một proxy đệm.</li>
<li>Tôi đo được một dịch vụ thời gian thực theo kết nối và lập kế hoạch nối lại.</li>
<li>Tôi giải thích được STUN, ICE, TURN và signalling là việc của ai.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Which built-in browser API provides one-way HTTP events with automatic reconnection for a live build log?|||API nào có sẵn trong trình duyệt để nhận sự kiện HTTP một chiều và tự kết nối lại khi xem log build trực tiếp?',
        options: [
          'Server-Sent Events (EventSource)|||Server-Sent Events (EventSource)',
          'A bidirectional WebSocket channel|||Kênh WebSocket hai chiều',
          'HTTP polling every 100 milliseconds|||HTTP polling mỗi 100 mili giây',
          'A WebRTC peer-to-peer data channel|||Kênh dữ liệu WebRTC ngang hàng',
        ],
        correctIndex: 0, points: 1,
        explanation: 'A build log is one-way server→client, which is exactly what SSE does: one connection, pushed events, and free auto-reconnect via EventSource. WebSocket is two-way overkill, fast polling is wasteful, and WebRTC is for peer-to-peer media.|||Một build log là một chiều máy-chủ→client, đúng cái SSE làm: một kết nối, sự kiện đẩy, và tự nối lại miễn phí qua EventSource. WebSocket là hai-chiều thừa, polling nhanh lãng phí, và WebRTC dành cho media ngang hàng.',
      },
      {
        question: 'A long-poll request\'s `time_total` is ~2 s while the server\'s counter ticks every 2 s. What does that tell you?|||`time_total` của một yêu cầu long-poll là ~2 giây trong khi bộ đếm của máy chủ nhích mỗi 2 giây. Điều đó cho bạn biết gì?',
        options: [
          'The network added two seconds of latency|||Mạng làm tăng độ trễ thêm hai giây',
          'The server waited for the next update|||Máy chủ chờ lần cập nhật tiếp theo',
          'The client timed out before each update|||Client hết thời gian chờ trước mỗi lần cập nhật',
          'The proxy cached each response for two seconds|||Proxy lưu từng phản hồi trong hai giây',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Long-polling means the server does not answer until it has news. A time_total matching the tick interval shows the request waited for the next change rather than returning a duplicate immediately — the whole point, delivering news instantly with far fewer requests. It is not latency, a timeout or caching.|||Long-polling nghĩa là máy chủ không trả lời tới khi có tin. time_total khớp khoảng nhịp cho thấy yêu cầu đã chờ thay đổi kế thay vì trả một bản trùng ngay — đúng mục đích, giao tin tức thì với ít yêu cầu hơn nhiều. Không phải độ trễ, timeout hay cache.',
      },
      {
        question: 'An SSE stream arrives instantly from the app but in bursts through nginx. Which explanation fits?|||Luồng SSE đến ngay khi gọi trực tiếp ứng dụng nhưng đến theo đợt qua nginx. Vì sao?',
        options: [
          'The browser blocks SSE on HTTP/1.1 connections|||Trình duyệt chặn SSE trên kết nối HTTP/1.1',
          'The proxy rejects the upstream TLS certificate|||Proxy từ chối chứng chỉ TLS của upstream',
          'nginx buffers events before forwarding them to the browser|||nginx gom sự kiện vào bộ đệm trước khi chuyển tiếp',
          'The server waits for the client to acknowledge each event|||Máy chủ chờ client xác nhận từng sự kiện',
        ],
        correctIndex: 2, points: 1,
        explanation: 'An SSE response is a never-ending text/event-stream, and nginx buffers upstream responses by default, so it holds the events and the stream looks frozen. Sending X-Accel-Buffering: no (and proxy_buffering off) lets events flow — the number-one SSE "works on my machine" bug. It is not browser support, the certificate or HTTP/2.|||Một câu trả lời SSE là một text/event-stream không kết thúc, và nginx đệm câu trả lời thượng nguồn mặc định, nên nó giữ các sự kiện và dòng trông đóng băng. Gửi X-Accel-Buffering: no (và proxy_buffering off) để sự kiện chảy — lỗi "chạy ở máy tôi" số một của SSE. Không phải hỗ trợ trình duyệt, chứng chỉ hay HTTP/2.',
      },
      {
        question: 'A WebSocket handshake sends `Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==`. What must the server return?|||Một cú bắt tay WebSocket gửi `Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==`. Máy chủ phải trả gì?',
        options: [
          'The original Sec-WebSocket-Key value|||Giá trị Sec-WebSocket-Key ban đầu',
          'A random Sec-WebSocket-Accept value|||Giá trị Sec-WebSocket-Accept ngẫu nhiên',
          'A new Sec-WebSocket-Key for the client|||Sec-WebSocket-Key mới cho client',
          'A computed Sec-WebSocket-Accept value|||Giá trị Sec-WebSocket-Accept được tính từ key',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The server sends Sec-WebSocket-Accept computed from the client key and the fixed WebSocket GUID. In this example the header value is s3pPLMBiTxaQ9kYGzzhZRbK+xOo=. An echo or a random string fails the browser’s handshake check.|||Máy chủ gửi Sec-WebSocket-Accept tính từ khoá client và GUID cố định của WebSocket. Trong ví dụ này giá trị header là s3pPLMBiTxaQ9kYGzzhZRbK+xOo=. Trả lại nguyên khoá hoặc gửi chuỗi ngẫu nhiên sẽ khiến trình duyệt từ chối bắt tay.',
      },
      {
        question: 'A WebSocket drops after 60 seconds of silence, yet stays open during active chat. The proxy has a 60-second idle timeout. What helps?|||WebSocket ngắt sau 60 giây im lặng nhưng vẫn mở khi chat. Proxy đặt idle timeout 60 giây. Cách nào hữu ích?',
        options: [
          'An idle timeout. Send heartbeat pings.|||Timeout khi rảnh. Gửi ping định kỳ.',
          'A memory limit. Increase the server heap.|||Giới hạn bộ nhớ. Tăng heap của server.',
          'A handshake timeout. Repeat the HTTP upgrade.|||Timeout khi bắt tay. Thực hiện lại HTTP upgrade.',
          'A full receive buffer. Increase its size.|||Bộ đệm nhận đầy. Tăng kích thước bộ đệm.',
        ],
        correctIndex: 0, points: 1,
        explanation: 'An idle connection with no bytes looks dead to a proxy or load balancer, which closes it on an idle timeout (commonly ~60 s). The fix is a periodic ping (every 20–30 s) so the line is never idle, treating a missing pong as a dead peer, plus raising the proxy read timeout. It is not memory, a key or tab throttling.|||Một kết nối im không byte trông như chết với một proxy hay cân bằng tải, nó đóng ở một idle timeout (thường ~60 giây). Cách sửa là một ping định kỳ (mỗi 20–30 giây) để đường dây không bao giờ im, coi một pong thiếu là một đối tác chết, cộng nâng timeout đọc của proxy. Không phải bộ nhớ, một khoá hay bóp tab.',
      },
      {
        question: 'Why are WebSocket frames sent from the client to the server masked (XORed), while server→client frames are not?|||Vì sao các frame WebSocket gửi từ client tới máy chủ bị che mặt nạ (XOR), còn frame máy-chủ→client thì không?',
        options: [
          'To compress payloads before sending them upstream|||Để nén payload trước khi gửi lên upstream',
          'To prevent proxies from misreading client data|||Để proxy không hiểu nhầm dữ liệu client',
          'To encrypt the message against passive observers|||Để mã hoá tin nhắn trước người nghe lén',
          'To mark the final frame of a fragmented message|||Để đánh dấu frame cuối của tin nhắn bị phân mảnh',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Masking is a security measure in RFC 6455: client frames are XORed with a random key so a malicious payload cannot be crafted to look like a valid HTTP request to an old, WebSocket-unaware proxy on the path. It is not compression (that is permessage-deflate), not encryption (that is TLS/wss), and the FIN bit — not the mask — marks a message end.|||Che mặt nạ là một biện pháp bảo mật trong RFC 6455: frame client bị XOR với một khoá ngẫu nhiên để một payload ác ý không thể được dựng để trông như một yêu cầu HTTP hợp lệ với một proxy cũ, không biết WebSocket, trên đường. Không phải nén (đó là permessage-deflate), không phải mã hoá (đó là TLS/wss), và bit FIN — không phải mặt nạ — đánh dấu kết thúc một tin nhắn.',
      },
      {
        question: 'A real-time service fails with EMFILE as concurrent connections approach ulimit -n. Which limit is binding?|||Dịch vụ thời gian thực báo EMFILE khi số kết nối đồng thời gần mức ulimit -n. Giới hạn nào đang cản trở?',
        options: [
          'The number of CPU cores on the host|||Số lõi CPU của máy chủ',
          'The number of requests per second|||Số request mỗi giây',
          'The process’s open file descriptor limit|||Giới hạn số file descriptor',
          'The number of disk writes per second|||Số lượt ghi đĩa mỗi giây',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Long-lived connections stay open, and each is a file descriptor plus memory, so the service is sized by concurrent connections (ulimit -n × RAM × processes), not requests per second. Idle sockets use almost no CPU or disk. Raise the fd limit and add processes/servers; CPU, throughput and disk are not the ceiling here.|||Kết nối sống lâu cứ mở, và mỗi cái là một file descriptor cộng bộ nhớ, nên dịch vụ được đo theo kết nối đồng thời (ulimit -n × RAM × tiến trình), không phải yêu cầu mỗi giây. Socket im dùng gần như không CPU hay đĩa. Nâng trần fd và thêm tiến trình/server; CPU, thông lượng và đĩa không phải trần ở đây.',
      },
      {
        question: 'After a server restart, 10,000 clients all reconnect in the same instant and knock it over again. Best fix?|||Sau một lần khởi động lại, 10.000 client cùng nối lại trong cùng một khoảnh khắc và lại quật nó xuống. Cách sửa tốt nhất?',
        options: [
          'Retry immediately with a larger connection pool|||Thử lại ngay với connection pool lớn hơn',
          'Retry after a single fixed delay on every client|||Thử lại sau cùng một khoảng chờ cố định ở mọi client',
          'Use identical exponential delays across clients|||Dùng thời gian chờ tăng theo cấp số nhân giống nhau ở mọi client',
          'Use exponential backoff with random jitter between attempts|||Dùng exponential backoff kèm jitter giữa các lượt thử',
        ],
        correctIndex: 3, points: 1,
        explanation: 'All clients dropping together and reconnecting together is a thundering herd. Exponential backoff spaces retries out (1s, 2s, 4s…) and jitter randomizes them so they do not all land on the same tick. A single fixed delay still makes them reconnect simultaneously; removing reconnect or restarting more often makes it worse.|||Mọi client cùng rớt và cùng nối lại là một bầy đàn. Lùi dần cấp số nhân giãn các lần thử (1s, 2s, 4s…) và nhiễu ngẫu nhiên hoá chúng để chúng không cùng rơi một nhịp. Một độ trễ cố định vẫn làm chúng nối lại đồng thời; bỏ nối lại hay khởi động lại thường xuyên hơn làm tệ hơn.',
      },
      {
        question: 'A STUN request returns a public mapping whose port differs from the client\'s local port. What does that difference represent?|||Một yêu cầu STUN trả một ánh xạ công cộng có cổng khác cổng cục bộ của client. Khác biệt đó biểu thị gì?',
        options: [
          'The STUN server changed its own listening port|||Máy chủ STUN đổi cổng lắng nghe của chính nó',
          'The client switched ports after a lost packet|||Client đổi cổng sau khi mất gói',
          'The NAT mapped the client to a public port|||NAT ánh xạ client sang cổng công cộng',
          'The TLS handshake negotiated a new source port|||Bắt tay TLS thương lượng cổng nguồn mới',
        ],
        correctIndex: 2, points: 1,
        explanation: 'STUN reports the ip:port the outside world sees. The public port differing from the local port is precisely the NAT performing its translation — which is why WebRTC needs STUN to learn the address a peer should advertise. It is not an error, packet loss or encryption.|||STUN báo ip:cổng thế giới ngoài thấy. Cổng công cộng khác cổng cục bộ chính là NAT thực hiện dịch của nó — lý do WebRTC cần STUN để biết địa chỉ một bên nên quảng cáo. Không phải lỗi, mất gói hay mã hoá.',
      },
      {
        question: 'In a WebRTC video call, which part must YOU build (it is not defined by WebRTC)?|||Trong một cuộc gọi video WebRTC, phần nào BẠN phải dựng (nó không do WebRTC định nghĩa)?',
        options: [
          'Signalling for offers and ICE candidates|||Signalling để trao đổi offer và ICE candidate',
          'STUN for discovering public addresses|||STUN để tìm địa chỉ công cộng',
          'ICE checks for selecting a working path|||Kiểm tra ICE để chọn đường truyền hoạt động',
          'Media codecs for encoding the video stream|||Codec media để mã hoá luồng video',
        ],
        correctIndex: 0, points: 1,
        explanation: 'WebRTC handles STUN, ICE and the media/codecs via RTCPeerConnection, but it does not define how peers first find each other and exchange their SDP and ICE candidates — that is signalling, which you build, typically over a WebSocket. STUN, ICE checks and codecs are provided by WebRTC.|||WebRTC xử lý STUN, ICE và media/codec qua RTCPeerConnection, nhưng nó không định nghĩa cách các bên lần đầu tìm nhau và trao đổi SDP cùng ứng viên ICE — đó là signalling, cái bạn dựng, thường qua một WebSocket. STUN, kiểm ICE và codec do WebRTC cung cấp.',
      },
    ],
  },
};
