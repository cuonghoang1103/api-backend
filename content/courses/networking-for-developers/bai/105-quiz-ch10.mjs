/** Chương 10 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), dữ liệu từ output thật của lab cân bằng tải. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 10: Load balancing and proxies|||Quiz — Chương 10: Cân bằng tải và proxy',
  slug: 'netdev-10-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: L4 vs L7, X-Forwarded-For, round robin, least connections, consistent hashing, kiểm sức khoẻ bị động/chủ động, draining, reverse/forward proxy, tunnel, và mã 502/503/504/524.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>Quiz — Load balancing and proxies</h2>
<p class="lead">Ten situations from the chapter's load-balancer lab. Most can be answered by reading what a backend saw, a distribution, or a status code the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell L4 from L7 and say what each can and cannot do.</li>
<li>I can choose round robin, least connections or consistent hashing.</li>
<li>I can explain passive vs active health checks and draining.</li>
<li>I can classify a reverse proxy, a forward proxy and a tunnel.</li>
<li>I can read 502, 503, 504 and 524 and name the backend cause.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Quiz</span>
<h2>Quiz — Cân bằng tải và proxy</h2>
<p class="lead">Mười tình huống từ phòng lab cân bằng tải của chương. Phần lớn trả lời được bằng cách đọc cái một backend thấy, một phân phối, hay một mã trạng thái theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được L4 với L7 và nói mỗi cái làm được và không làm được gì.</li>
<li>Tôi chọn được round robin, least connections hay consistent hashing.</li>
<li>Tôi giải thích được kiểm sức khoẻ bị động so với chủ động và draining.</li>
<li>Tôi phân loại được một reverse proxy, một forward proxy và một tunnel.</li>
<li>Tôi đọc được 502, 503, 504 và 524 và gọi tên nguyên nhân backend.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Through an L7 proxy the backend sees `X-Forwarded-For: 10.10.1.10`; through an L4 proxy it sees `forwardedFor: null`. Why?|||Qua một proxy L7 backend thấy `X-Forwarded-For: 10.10.1.10`; qua một proxy L4 nó thấy `forwardedFor: null`. Vì sao?',
        options: [
          'The L7 proxy can add HTTP headers|||Proxy L7 có thể thêm header HTTP',
          'The L4 proxy removes HTTP forwarding headers|||Proxy L4 xoá header chuyển tiếp HTTP',
          'The backend adds headers based on the TCP port|||Backend thêm header theo cổng TCP',
          'The L7 proxy embeds the IP in the TLS certificate|||Proxy L7 nhúng IP vào chứng chỉ TLS',
        ],
        correctIndex: 0, points: 1,
        explanation: 'An L7 proxy reads the HTTP request, so it can insert X-Forwarded-For with the real client IP. An L4 proxy only forwards TCP/UDP bytes and never looks inside, so no header is added and the backend sees the proxy’s IP. Speed, backend config and encryption are not the reason.|||Một proxy L7 đọc yêu cầu HTTP, nên nó chèn được X-Forwarded-For với IP client thật. Một proxy L4 chỉ chuyển byte TCP/UDP và không nhìn vào trong, nên không header nào được thêm và backend thấy IP của proxy. Tốc độ, cấu hình backend và mã hoá không phải lý do.',
      },
      {
        question: 'You need the load balancer to route `/api` to one pool and `/static` to another. Which layer must it be?|||Bạn cần bộ cân bằng tải định tuyến `/api` tới một dàn và `/static` tới một dàn khác. Nó phải ở tầng nào?',
        options: [
          'L4|||L4',
          'L7|||L7',
          'L3|||L3',
          'L2|||L2',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Routing by URL path requires reading the HTTP request, which only an L7 proxy does. An L4 proxy forwards raw connections and is blind to the path, so it cannot split /api from /static. L7 is required.|||Định tuyến theo path của URL cần đọc yêu cầu HTTP, điều chỉ một proxy L7 làm. Một proxy L4 chuyển tiếp kết nối thô và mù với path, nên nó không tách /api khỏi /static được. L7 là bắt buộc.',
      },
      {
        question: 'A per-user cache has a low hit rate behind a round-robin LB. Which algorithm helps?|||Một cache theo người dùng có tỷ lệ trúng thấp sau một LB round-robin. Thuật toán nào giúp?',
        options: [
          'Least connections per backend|||Chọn backend ít kết nối nhất',
          'Weighted round robin by capacity|||Round robin theo trọng số công suất',
          'Consistent hashing by user ID|||Consistent hashing theo ID người dùng',
          'Random selection per request|||Chọn ngẫu nhiên theo từng request',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Consistent hashing on the user sends each user’s requests to the same backend, so they keep hitting the cache that already holds their data — raising the hit rate. Round robin scatters a user across backends, so each backend’s cache misses. Least connections, weighted and random do not create stickiness.|||Consistent hashing theo user gửi yêu cầu của mỗi người dùng tới cùng một backend, nên họ tiếp tục đụng cache đã giữ dữ liệu của họ — tăng tỷ lệ trúng. Round robin rải một người dùng qua các backend, nên cache mỗi backend trượt. Least connections, weighted và random không tạo tính dính.',
      },
      {
        question: 'On the lab, after a backend is killed it is removed from rotation and the request still succeeds. What made the request succeed?|||Trên lab, sau khi một backend bị giết nó bị gỡ khỏi vòng xoay và yêu cầu vẫn thành công. Cái gì làm yêu cầu thành công?',
        options: [
          'nginx served a cached copy of the response|||nginx trả bản phản hồi đã lưu cache',
          'The client retried after receiving a 502|||Client thử lại sau khi nhận 502',
          'DNS switched the client to another address|||DNS chuyển client sang địa chỉ khác',
          'nginx retried on a healthy upstream|||nginx thử lại trên upstream còn khoẻ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'nginx’s passive health check retried the request on a healthy backend via proxy_next_upstream and marked the dead backend down (max_fails) so later requests skip it — the user never saw the failure. It was not a client retry, DNS, or a real failure.|||Kiểm bị động của nginx thử lại yêu cầu trên một backend khoẻ qua proxy_next_upstream và đánh dấu backend chết down (max_fails) để yêu cầu sau bỏ qua nó — người dùng không bao giờ thấy lỗi. Không phải client thử lại, DNS, hay một lỗi thật.',
      },
      {
        question: 'What is the difference between a passive and an active health check?|||Khác biệt giữa một kiểm sức khoẻ bị động và một chủ động là gì?',
        options: [
          'Passive checks use live requests and active checks send probes|||Kiểm tra thụ động dựa vào request thật, chủ động gửi probe',
          'Passive checks send probes and active checks use live requests|||Kiểm tra thụ động gửi probe, chủ động dựa vào request thật',
          'Passive checks inspect TCP and active checks inspect HTTP|||Kiểm tra thụ động xem TCP, chủ động xem HTTP',
          'Passive checks use one endpoint and active checks use all routes|||Kiểm tra thụ động dùng một endpoint, chủ động dùng mọi route',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Passive health checks watch real user traffic and mark a backend down after failures (free, but only after a user is affected). Active health checks periodically probe a /health endpoint independent of user traffic, catching a sick backend before a user does. Accuracy, L4-only and sameness are wrong.|||Kiểm bị động canh lưu lượng người dùng thật và đánh dấu một backend down sau các lỗi (miễn phí, nhưng chỉ sau khi một người dùng bị ảnh hưởng). Kiểm chủ động định kỳ dò một điểm cuối /health độc lập với lưu lượng, bắt một backend bệnh trước khi một người dùng bắt. Chính xác, chỉ-L4 và giống nhau đều sai.',
      },
      {
        question: 'A corporate proxy that all employee traffic goes through, so the destination sees the proxy not the employee, is a…|||Một proxy công ty mà mọi lưu lượng nhân viên đi qua, nên đích thấy proxy không phải nhân viên, là một…',
        options: [
          'Reverse proxy|||Reverse proxy',
          'Load balancer|||Load balancer',
          'Forward proxy|||Forward proxy',
          'CDN|||CDN',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A forward proxy fronts the clients and makes their outbound requests, so the destination sees the proxy. A reverse proxy (and a CDN/LB) fronts the servers instead. The distinction is which side the proxy stands in front of.|||Một forward proxy đứng trước client và ra các yêu cầu đi ra của chúng, nên đích thấy proxy. Một reverse proxy (và một CDN/LB) đứng trước máy chủ thay vào. Sự phân biệt là proxy đứng trước phía nào.',
      },
      {
        question: 'A corporate network allows SSH on 993 but blocks 22. On Ubuntu 24.04 with ssh.socket active, how can you add access on 993 while leaving the existing listener untouched?|||Mạng công ty cho phép SSH trên 993 nhưng chặn 22. Trên Ubuntu 24.04 có ssh.socket hoạt động, làm sao mở thêm 993 mà giữ nguyên listener hiện tại?',
        options: [
          'Reload sshd after setting only Port 993|||Nạp lại sshd sau khi chỉ đặt Port 993',
          'Run an independent SSH listener on the allowed port 993|||Chạy SSH listener riêng trên cổng 993 được phép',
          'Set Port 993 in the client configuration alone|||Chỉ đặt Port 993 trong cấu hình client',
          'Add a firewall rule for port 22 on the server|||Thêm luật firewall cho cổng 22 trên máy chủ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'On Ubuntu 24.04 socket activation owns the port, so a sshd_config Port change needs daemon-reload + restart ssh.socket, and Port 993 alone replaces 22. Safer and non-disruptive: run a second independent listener (ssh993.service) on an allowed port, leaving 22 untouched. A protocol can ride any port that is open. Rebooting, disabling the firewall or changing the client are not it.|||Trên Ubuntu 24.04 socket activation sở hữu cổng, nên đổi Port trong sshd_config cần daemon-reload + restart ssh.socket, và Port 993 một mình thay 22. An toàn và không gián đoạn hơn: chạy một listener thứ hai độc lập (ssh993.service) trên một cổng được phép, để 22 nguyên vẹn. Một giao thức đi được trên bất kỳ cổng nào mở. Khởi động lại, tắt tường lửa hay đổi client đều không phải.',
      },
      {
        question: 'nginx consistently returns 502 and logs connection refused while connecting to upstream. Where do you look first?|||nginx liên tục trả 502 và log ghi connection refused while connecting to upstream. Bạn kiểm tra đâu trước?',
        options: [
          'The public DNS records for the domain|||Bản ghi DNS công cộng của tên miền',
          'The TLS certificate presented to browsers|||Chứng chỉ TLS gửi tới trình duyệt',
          'The browser cache for the affected page|||Cache trình duyệt của trang bị lỗi',
          'The upstream process and its listening port|||Tiến trình upstream và cổng lắng nghe',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The proxy received a connection refusal from the upstream address. Check whether the service is listening on the expected address and port. DNS for the public site and browser caching do not explain the upstream refusal.|||Proxy nhận thông báo từ chối kết nối từ địa chỉ upstream. Kiểm tra dịch vụ có lắng nghe đúng địa chỉ và cổng không. DNS của site và cache trình duyệt không giải thích được lỗi từ upstream.',
      },
      {
        question: 'Which status does nginx normally return when it times out waiting for the upstream response headers?|||nginx thường trả mã nào khi hết thời gian chờ header phản hồi từ upstream?',
        options: [
          '502|||502',
          '500|||500',
          '504|||504',
          '503|||503',
        ],
        correctIndex: 2, points: 1,
        explanation: '504 Gateway Timeout is the backend being too slow — up, but past the read timeout. 502 is a broken/empty reply, 503 is no healthy backend, and 500 is your own app throwing. Only 504 is the timeout-from-upstream.|||504 Gateway Timeout là backend quá chậm — đang chạy, nhưng quá timeout đọc. 502 là một trả lời hỏng/rỗng, 503 là không backend khoẻ, và 500 là app của chính bạn ném. Chỉ 504 là timeout-từ-upstream.',
      },
      {
        question: 'A load balancer has other healthy backends. After removing one from rotation, what should you do before deploying to it?|||Bộ cân bằng tải còn các backend khoẻ khác. Sau khi ngừng chuyển request mới tới một backend, cần làm gì trước khi deploy lên đó?',
        options: [
          'Drain existing requests before stopping the backend|||Đợi request đang xử lý xong rồi dừng backend',
          'Stop the process and let clients retry failed requests|||Dừng tiến trình rồi để client thử lại request lỗi',
          'Lower DNS TTL before stopping the current backend|||Giảm TTL DNS trước khi dừng backend hiện tại',
          'Switch to L4 routing before killing the process|||Chuyển sang định tuyến L4 trước khi tắt tiến trình',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Connection draining stops new requests to the backend and lets the in-flight ones finish before you stop it, so no user gets a 502 mid-request; then you update and return it, one backend at a time (rolling deploy). Killing it mid-request errors users; TTL and L4 are unrelated.|||Rút kết nối ngừng yêu cầu mới tới backend và để các cái đang bay xong trước khi bạn dừng nó, nên không người dùng nào nhận một 502 giữa chừng; rồi bạn cập nhật và trả nó về, một backend một lần (rolling deploy). Giết nó giữa chừng gây lỗi cho người dùng; TTL và L4 không liên quan.',
      },
    ],
  },
};
