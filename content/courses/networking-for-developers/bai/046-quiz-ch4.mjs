/** Chương 4 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×3 · C×2 · D×2), dữ liệu từ output thật của lab TCP. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 4: TCP|||Quiz — Chương 4: TCP',
  slug: 'netdev-4-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: đọc bắt tay/đóng, connect vs ttfb, RST khác timeout, số thứ tự, SACK, nghẽn đầu hàng, slow start và cwnd, TIME_WAIT và cạn cổng, hàng đợi accept, Nagle × delayed-ACK, connect timeout.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>Quiz — TCP</h2>
<p class="lead">Ten situations from the lab of this chapter. Most can be answered by reading a capture, an <code>ss</code> line or a <code>curl -w</code> result the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a handshake and a teardown in tcpdump, and tell RST from a dropped SYN.</li>
<li>I can explain why a new connection costs a round trip and how keep-alive removes it.</li>
<li>I can describe retransmission, SACK and head-of-line blocking.</li>
<li>I can read slow start in <code>ss -ti</code>, and explain TIME_WAIT, port exhaustion and the accept queue.</li>
<li>I can tell a connect timeout from a read timeout, and recognise the Nagle stall.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Quiz</span>
<h2>Quiz — TCP</h2>
<p class="lead">Mười tình huống từ phòng lab của chương. Phần lớn trả lời được bằng cách đọc một bản bắt gói, một dòng <code>ss</code> hay một kết quả <code>curl -w</code> theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được cú bắt tay và cú đóng trong tcpdump, và phân biệt RST với SYN bị vứt.</li>
<li>Tôi giải thích được vì sao kết nối mới tốn một vòng khứ hồi và keep-alive bỏ nó ra sao.</li>
<li>Tôi mô tả được truyền lại, SACK và nghẽn đầu hàng.</li>
<li>Tôi đọc được slow start trong <code>ss -ti</code>, và giải thích TIME_WAIT, cạn cổng và hàng đợi accept.</li>
<li>Tôi phân biệt được connect timeout với read timeout, và nhận ra cú kẹt Nagle.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A capture shows `[S]` then, 25 ms later, `[S.]`, then `[.]`, then `[P.] GET`. What is the 25 ms?|||Một bản bắt gói cho thấy `[S]` rồi 25 ms sau là `[S.]`, rồi `[.]`, rồi `[P.] GET`. 25 ms là gì?',
        options: [
          'The server’s HTTP processing time|||Thời gian máy chủ xử lý HTTP',
          'The TLS handshake round trip|||Một lượt đi về khi bắt tay TLS',
          'The time to resolve the server name|||Thời gian phân giải tên máy chủ',
          'The SYN to SYN-ACK round trip|||Một lượt SYN đi và SYN-ACK về',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The gap between the SYN and the SYN-ACK is one round trip — here the 25 ms the router added to replies. Data (the GET) only flows after the third packet, so the first byte waits this round trip. There is no TLS on port 80, and DNS happened before any packet.|||Khoảng cách giữa SYN và SYN-ACK là một vòng khứ hồi — ở đây là 25 ms router thêm vào chiều hồi đáp. Dữ liệu (GET) chỉ chảy sau gói thứ ba, nên byte đầu chờ vòng này. Không có TLS trên cổng 80, và DNS xảy ra trước mọi gói.',
      },
      {
        question: 'Three separate requests each show `connect=0.026`, but three URLs in one `curl` show `num_connects=1` then `0,0` with `ttfb` dropping to ~0.027. Why?|||Ba yêu cầu riêng mỗi cái `connect=0.026`, nhưng ba URL trong một `curl` cho `num_connects=1` rồi `0,0` với `ttfb` tụt còn ~0.027. Vì sao?',
        options: [
          'The server reused a cached HTTP response|||Máy chủ dùng lại phản hồi HTTP đã lưu',
          'curl reused the open TCP connection|||curl dùng lại kết nối TCP đang mở',
          'curl reused the cached DNS result alone|||curl chỉ dùng lại kết quả DNS đã lưu',
          'curl resumed TLS on new TCP connections|||curl nối lại phiên TLS trên kết nối TCP mới',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A single curl with several URLs keeps the connection alive, so only the first request pays the handshake round trip; the rest reuse it and drop to one round trip. It is not response caching (the body is served fresh) nor DNS (same host, already resolved).|||Một curl với nhiều URL giữ kết nối sống, nên chỉ yêu cầu đầu trả vòng bắt tay; phần còn lại dùng lại và tụt còn một vòng. Không phải cache câu trả lời (thân vẫn phục vụ mới) cũng không phải DNS (cùng host, đã phân giải).',
      },
      {
        question: 'Service A errors in 3 ms with “connection refused”; service B hangs ~2 minutes then errors. What does each mean?|||Dịch vụ A lỗi trong 3 ms với “connection refused”; dịch vụ B treo ~2 phút rồi lỗi. Mỗi cái nghĩa là gì?',
        options: [
          'A timed out and B received a reset from its host|||A hết thời gian chờ còn B nhận RST từ máy đích',
          'A and B both received resets at different times|||A và B đều nhận RST ở những thời điểm khác nhau',
          'A received a reset and B timed out after retries|||A nhận RST còn B hết thời gian chờ sau khi thử lại',
          'A and B both timed out after different retry counts|||A và B đều hết thời gian chờ sau số lượt thử khác nhau',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A RST comes back instantly when a port is closed — exit 7, milliseconds. A dropped SYN gets no answer, so the kernel retransmits (1, 2, 4, 8 s…) and gives up after ~2 minutes — exit 28. The time to fail is the diagnosis: fast = refused, slow = blackholed.|||Một RST quay về ngay khi cổng đóng — exit 7, vài mili giây. SYN bị vứt không có câu trả lời, nên nhân truyền lại (1, 2, 4, 8 s…) và bỏ cuộc sau ~2 phút — exit 28. Thời gian hỏng chính là chẩn đoán: nhanh = bị từ chối, chậm = bị hố đen.',
      },
      {
        question: 'In a capture, the server’s data segment has `seq 390` and length 2896; the next server segment starts at `seq ?`|||Trong một bản bắt gói, đoạn dữ liệu của máy chủ có `seq 390` dài 2896; đoạn kế của máy chủ bắt đầu ở `seq ?`',
        options: [
          '391|||391',
          '3286|||3286',
          '2896|||2896',
          'It resets to 0|||Đặt lại về 0',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A sequence number counts bytes: the next segment starts at 390 + 2896 = 3286. It does not increment by one (that counts packets) and does not reset. This is exactly what the lab capture of /big showed.|||Số thứ tự đếm byte: đoạn kế bắt đầu ở 390 + 2896 = 3286. Nó không tăng một (đó là đếm gói) và không reset. Đây đúng là điều bản bắt gói /big trong lab cho thấy.',
      },
      {
        question: 'Over one TCP connection carrying many HTTP/2 streams, one packet is lost. What happens to the other streams?|||Trên một kết nối TCP mang nhiều luồng HTTP/2, một gói bị mất. Các luồng khác ra sao?',
        options: [
          'They continue independently on the same connection|||Các stream tiếp tục độc lập trên cùng kết nối',
          'They wait for the missing bytes in the shared TCP stream|||Các stream chờ dữ liệu TCP bị thiếu',
          'They switch to a second TCP connection automatically|||Các stream tự chuyển sang kết nối TCP thứ hai',
          'They restart after the server resets the connection|||Các stream khởi động lại sau khi server reset kết nối',
        ],
        correctIndex: 1, points: 1,
        explanation: 'TCP delivers one ordered byte stream, so a gap holds back everything behind it — including data for other HTTP/2 streams that already arrived. That is TCP-layer head-of-line blocking, the problem QUIC/HTTP/3 fix by giving each stream its own ordering.|||TCP giao một luồng byte có thứ tự, nên một lỗ hổng giữ lại mọi thứ phía sau — kể cả dữ liệu cho các luồng HTTP/2 khác đã tới. Đó là nghẽn đầu hàng tầng TCP, vấn đề QUIC/HTTP/3 sửa bằng cách cho mỗi luồng thứ tự riêng.',
      },
      {
        question: '`ss -ti` early in a transfer shows `cwnd:10`; a few round trips later `cwnd:133`, then `cwnd:1086`. What is happening?|||`ss -ti` đầu một lần truyền cho `cwnd:10`; vài vòng sau `cwnd:133`, rồi `cwnd:1086`. Chuyện gì xảy ra?',
        options: [
          'Slow start expands the congestion window each round trip|||Slow start mở rộng cửa sổ tắc nghẽn qua từng lượt đi về',
          'Flow control expands the advertised receive window|||Điều khiển luồng mở rộng cửa sổ nhận được quảng bá',
          'Packet loss triggers repeated congestion recovery|||Mất gói kích hoạt khôi phục tắc nghẽn liên tiếp',
          'Path discovery increases the maximum segment size|||Dò đường truyền làm tăng kích thước segment tối đa',
        ],
        correctIndex: 0, points: 1,
        explanation: 'That exponential growth of cwnd per round trip is slow start probing for capacity. A short request finishes while still in slow start and never reaches full speed. Loss would cut cwnd, not grow it; rwnd and MSS are separate.|||Sự tăng theo hàm mũ của cwnd mỗi vòng là slow start dò sức chứa. Một yêu cầu ngắn kết thúc khi còn slow start và không bao giờ đạt tốc độ tối đa. Mất gói sẽ cắt cwnd, không làm lớn; rwnd và MSS là chuyện riêng.',
      },
      {
        question: 'A batch job opening a new connection per call starts failing with “cannot assign requested address”, then recovers minutes later. Cause?|||Một việc chạy lô mở kết nối mới mỗi lần gọi bắt đầu hỏng với “cannot assign requested address”, rồi tự khỏi vài phút sau. Nguyên nhân?',
        options: [
          'The resolver has exhausted its DNS query quota|||Resolver đã dùng hết hạn mức truy vấn DNS',
          'The server’s listening socket has a full accept queue|||Socket lắng nghe trên server có hàng đợi accept đầy',
          'Local ephemeral ports are tied up in TIME_WAIT|||Các cổng tạm cục bộ còn ở trạng thái TIME_WAIT',
          'The remote server ran out of available worker threads|||Máy chủ đích hết worker thread khả dụng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Each short connection the client actively closes sits in TIME_WAIT (~60 s), locking its source port to that destination. Churn enough and you run out — EADDRNOTAVAIL — until they expire. The fix is a keep-alive pool, not more DNS or a restart. In the lab, forcing 3 ports made the 4th fail with exit 45.|||Mỗi kết nối ngắn client đóng chủ động nằm trong TIME_WAIT (~60 s), khoá cổng nguồn của nó với đích đó. Xoay vòng đủ nhiều thì hết — EADDRNOTAVAIL — tới khi chúng hết hạn. Cách sửa là một pool keep-alive, không phải thêm DNS hay khởi động lại. Trong lab, ép 3 cổng làm cái thứ 4 hỏng exit 45.',
      },
      {
        question: 'Under load, `ss -ltn` shows the listening socket’s `Recv-Q` stuck at `Send-Q` (511), and clients time out although the process is alive. What is this?|||Khi tải cao, `ss -ltn` cho thấy `Recv-Q` của socket nghe kẹt ở `Send-Q` (511), và client hết giờ dù tiến trình còn sống. Đây là gì?',
        options: [
          'The app runs out of ephemeral client ports|||Ứng dụng hết cổng tạm phía client',
          'The app has too many sockets in TIME_WAIT|||Ứng dụng có quá nhiều socket ở TIME_WAIT',
          'The app’s TCP congestion window has collapsed|||Cửa sổ tắc nghẽn TCP của ứng dụng bị thu hẹp',
          'The app drains the accept queue too slowly|||Ứng dụng lấy kết nối khỏi hàng đợi accept quá chậm',
        ],
        correctIndex: 3, points: 1,
        explanation: 'For a listening socket, Recv-Q counts completed connections waiting for accept and Send-Q shows the backlog limit. At 511 the queue is full. New connections may time out when the kernel cannot queue them, even though the process is alive.|||Với socket lắng nghe, Recv-Q đếm các kết nối đã bắt tay xong đang chờ accept, còn Send-Q cho biết giới hạn backlog. Ở mức 511, hàng đợi đã đầy. Kết nối mới có thể hết thời gian chờ khi kernel không thể xếp chúng vào hàng đợi dù tiến trình vẫn sống.',
      },
      {
        question: 'An RPC call that splits its request into two small writes measures 57 ms/transaction with Nagle on and 30 ms with `setNoDelay(true)`. What caused the extra time?|||Một lời gọi RPC tách yêu cầu làm hai lần ghi nhỏ đo được 57 ms/giao dịch khi bật Nagle và 30 ms với `setNoDelay(true)`. Cái gì gây thêm thời gian?',
        options: [
          'TLS renegotiates the session between the two writes|||TLS thương lượng lại phiên giữa hai lần ghi',
          'TCP retransmits the first write after packet loss|||TCP gửi lại lần ghi đầu sau khi mất gói',
          'Slow start cuts the congestion window after each write|||Slow start thu hẹp cửa sổ tắc nghẽn sau mỗi lần ghi',
          'Nagle waits for a delayed ACK before sending again|||Nagle chờ ACK bị trì hoãn trước khi gửi tiếp',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Nagle + delayed ACK on a write-write-read pattern adds a ~40 ms stall per transaction; TCP_NODELAY (or coalescing the two writes into one) removes it. It is not TLS, loss, or slow start — the difference is exactly the delayed-ACK timer.|||Nagle + delayed ACK trên kiểu ghi-ghi-đọc thêm một cú kẹt ~40 ms mỗi giao dịch; TCP_NODELAY (hoặc gộp hai lần ghi thành một) bỏ nó. Không phải TLS, mất gói hay slow start — chênh lệch đúng bằng bộ đếm delayed-ACK.',
      },
      {
        question: 'A WebSocket repeatedly freezes after a fixed idle period behind a corporate NAT. The NAT table no longer shows the flow. What happened and what helps?|||WebSocket sau NAT công ty cứ treo sau một khoảng thời gian rảnh cố định. Bảng NAT không còn luồng này. Chuyện gì xảy ra và nên làm gì?',
        options: [
          'The NAT expired idle state. Send periodic pings.|||NAT xoá trạng thái khi kết nối rảnh. Gửi ping định kỳ.',
          'The server ran out of memory. Raise its memory limit.|||Máy chủ hết RAM. Tăng giới hạn bộ nhớ.',
          'The TLS certificate expired. Renew it on the server.|||Chứng chỉ TLS hết hạn. Gia hạn trên máy chủ.',
          'The receive window closed. Increase the socket buffer.|||Cửa sổ nhận đóng. Tăng bộ đệm socket.',
        ],
        correctIndex: 0, points: 1,
        explanation: 'A stateful NAT/firewall drops idle entries after minutes without telling either end, so the next write hangs. TCP keepalive defaults to 2 hours — too long — so set it low or send heartbeats. It is not RAM, TLS (that would error) or cwnd (which never silently freezes a connection).|||Một NAT/tường lửa có trạng thái vứt mục rảnh sau vài phút mà không báo bên nào, nên lần ghi kế treo. TCP keepalive mặc định 2 giờ — quá dài — nên hạ nó hoặc gửi nhịp tim. Không phải RAM, TLS (sẽ báo lỗi) hay cwnd (không bao giờ đơ kết nối âm thầm).',
      },
    ],
  },
};
