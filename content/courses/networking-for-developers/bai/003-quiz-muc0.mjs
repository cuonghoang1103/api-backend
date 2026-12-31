/** Mục 0 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), số liệu lấy từ output thật của lab. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Section 0: the network, the lab and the URL journey|||Quiz — Mục 0: mạng, phòng lab và hành trình một URL',
  slug: 'netdev-0-3-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống về các cặp dễ nhầm, sự cố thật, đọc thông báo lỗi, đọc curl -w và phòng lab.',
  content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz</span>
<h2>Quiz — the network, the lab and the URL journey</h2>
<p class="lead">Ten situations, not definitions. If you can answer them, you can name every stage of a request and read the first error message you meet.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can separate Internet/Web, IP/MAC, TCP/HTTP, bandwidth/latency.</li>
<li>I can say which layer broke in the Facebook 2021 and Dyn 2016 outages.</li>
<li>I can tell "could not resolve", "refused", "timed out" and "502" apart.</li>
<li>I can turn curl -w output into stage durations.</li>
<li>I can start the lab and capture a request inside a container.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Quiz</span>
<h2>Quiz — mạng, phòng lab và hành trình một URL</h2>
<p class="lead">Mười tình huống, không phải mười định nghĩa. Trả lời được là bạn gọi tên được mọi chặng của một request và đọc được thông báo lỗi đầu tiên mình gặp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tách được Internet/Web, IP/MAC, TCP/HTTP, băng thông/độ trễ.</li>
<li>Tôi nói được tầng nào hỏng trong sự cố Facebook 2021 và Dyn 2016.</li>
<li>Tôi phân biệt được "could not resolve", "refused", "timed out" và "502".</li>
<li>Tôi đổi được output curl -w thành độ dài từng chặng.</li>
<li>Tôi khởi động được lab và bắt một request bên trong container.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'curl prints `dns=0.003260 connect=0.011939 tls=0.026036 ttfb=0.069547`. How long did the TLS handshake take?|||curl in `dns=0.003260 connect=0.011939 tls=0.026036 ttfb=0.069547`. Bắt tay TLS mất bao lâu?',
        options: [
          '26.0 ms|||26,0 ms',
          '69.5 ms|||69,5 ms',
          '14.1 ms|||14,1 ms',
          '8.7 ms|||8,7 ms',
        ],
        correctIndex: 2, points: 1,
        explanation: 'curl -w values are moments since the start: TLS ended at 26.0 ms and started when TCP finished at 11.9 ms, so it took 26.0 − 11.9 = 14.1 ms. "26 ms" is the classic mistake of reading the cumulative value as a duration; 8.7 ms is the TCP stage.|||Giá trị của curl -w là thời điểm tính từ đầu: TLS kết thúc lúc 26,0 ms và bắt đầu khi TCP xong lúc 11,9 ms, nên mất 26,0 − 11,9 = 14,1 ms. "26 ms" là lỗi kinh điển đọc giá trị cộng dồn thành độ dài; 8,7 ms là chặng TCP.',
      },
      {
        question: 'On 4 October 2021 Facebook’s DNS servers were running, yet nobody could look up facebook.com. Why?|||Ngày 4/10/2021 máy chủ DNS của Facebook vẫn chạy, nhưng không ai tra được facebook.com. Vì sao?',
        options: [
          'Their BGP routes were withdrawn|||Các tuyến BGP tới máy chủ bị rút',
          'Their DNSSEC signatures expired that morning|||Chữ ký DNSSEC hết hạn vào sáng hôm đó',
          'A botnet flooded the DNS servers with traffic|||Một botnet dội lưu lượng vào máy chủ DNS',
          'The domain registration expired at the registrar|||Tên miền hết hạn đăng ký tại nhà đăng ký',
        ],
        correctIndex: 0, points: 1,
        explanation: 'A maintenance command cut the backbone; the DNS servers, designed to stop announcing their routes when they lose the data centres, withdrew them from BGP. Alive but unreachable. The botnet option describes Dyn 2016, a different incident.|||Một lệnh bảo trì cắt mạng lõi; máy chủ DNS được thiết kế để ngừng quảng bá tuyến khi mất liên lạc với trung tâm dữ liệu, nên rút chúng khỏi BGP. Còn sống nhưng không ai tới được. Phương án botnet là sự cố Dyn 2016, một vụ khác.',
      },
      {
        question: 'A teammate’s script fails with `curl: (6) Could not resolve host: api.labflow.test`. Which layer do you check first?|||Script của bạn cùng nhóm báo `curl: (6) Could not resolve host: api.labflow.test`. Bạn kiểm tầng nào trước?',
        options: [
          'The TLS certificate chain|||Chuỗi chứng chỉ TLS',
          'The API’s listening port|||Cổng API đang lắng nghe',
          'The router’s forwarding table|||Bảng chuyển tiếp của router',
          'The DNS lookup for the API host|||Bước phân giải tên máy của API',
        ],
        correctIndex: 3, points: 1,
        explanation: '"Could not resolve host" (exit code 6) means curl never got an address, so nothing after DNS was even tried. Start with dig. A port problem would say "Could not connect / refused"; TLS problems mention certificates.|||"Could not resolve host" (mã 6) nghĩa là curl chưa bao giờ có địa chỉ, nên mọi thứ sau DNS còn chưa được thử. Bắt đầu bằng dig. Lỗi cổng sẽ báo "Could not connect / refused"; lỗi TLS nhắc tới chứng chỉ.',
      },
      {
        question: 'One curl command fetches two HTTPS URLs on the same host. The second shows dns=0 connect=0 tls=0 and num_connects=0. Why?|||Một lệnh curl lấy hai URL HTTPS trên cùng host. URL thứ hai có dns=0 connect=0 tls=0 và num_connects=0. Vì sao?',
        options: [
          'The server cached the first response|||Máy chủ lưu cache phản hồi đầu tiên',
          'curl reused the open connection|||curl dùng lại kết nối đang mở',
          'curl switched to UDP for the next URL|||curl chuyển sang UDP cho URL tiếp theo',
          'curl cached the DNS result for both URLs|||curl lưu cache kết quả DNS cho cả hai URL',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Same host ⇒ curl keeps the TCP + TLS connection alive and reuses it, so name lookup, connect and handshake cost nothing. This is keep-alive / connection pooling. A server-side cache would shorten the server stage, not the connection stages.|||Cùng host ⇒ curl giữ kết nối TCP + TLS và dùng lại, nên tra tên, kết nối và bắt tay không tốn gì. Đó là keep-alive / pool kết nối. Cache phía máy chủ chỉ rút ngắn chặng máy chủ, không làm các chặng kết nối về không.',
      },
      {
        question: 'Which activity uses the Internet without using the Web?|||Hoạt động nào dùng Internet mà không dùng Web?',
        options: [
          'Opening a web page in Chrome|||Mở trang web trong Chrome',
          'A React app calling a REST API over HTTPS|||Một app React gọi REST API qua HTTPS',
          'Logging in to a VPS over SSH|||Đăng nhập VPS qua SSH',
          'Downloading a PDF with curl over HTTP|||Tải một file PDF bằng curl qua HTTP',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The Web is HTTP pages and resources. SSH is its own protocol on TCP port 22 — it uses the Internet (IP, TCP) but has nothing to do with the Web. The REST API and curl downloads are HTTP, so they are Web traffic.|||Web là các trang và tài nguyên qua HTTP. SSH là giao thức riêng trên TCP cổng 22 — dùng Internet (IP, TCP) nhưng chẳng liên quan gì tới Web. REST API và tải bằng curl đều là HTTP, nên là lưu lượng Web.',
      },
      {
        question: 'In the lab, `nc -v 10.10.2.20 4999` fails instantly with "Connection refused", while `curl --max-time 3 http://10.10.9.9/` fails after 3 s. What does the difference tell you?|||Trong lab, `nc -v 10.10.2.20 4999` lỗi ngay với "Connection refused", còn `curl --max-time 3 http://10.10.9.9/` lỗi sau 3 giây. Khác biệt đó nói gì?',
        options: [
          'The first host rejected the connection and the second timed out|||Máy đầu từ chối kết nối, máy sau hết thời gian chờ',
          'Both hosts refused the connection on the requested port|||Cả hai máy đều từ chối kết nối ở cổng được yêu cầu',
          'The first host timed out and the second refused the connection|||Máy đầu hết thời gian chờ, máy sau từ chối kết nối',
          'Both hosts dropped the packets without sending a response|||Cả hai máy đều bỏ gói tin mà không gửi phản hồi',
        ],
        correctIndex: 0, points: 1,
        explanation: 'A refusal is an answer: the machine is up and replied that no program listens on that port. A timeout is silence: no machine, no route, or a firewall dropping packets. A firewall that drops would make 4999 time out too, not refuse instantly.|||Từ chối là một câu trả lời: máy đang chạy và đáp rằng không chương trình nào nghe ở cổng đó. Hết giờ là im lặng: không có máy, không có đường, hoặc tường lửa vứt gói. Tường lửa kiểu vứt gói sẽ làm 4999 cũng hết giờ chứ không từ chối ngay.',
      },
      {
        question: 'Users get `502 Bad Gateway` from nginx. What does that status say?|||Người dùng nhận `502 Bad Gateway` từ nginx. Mã đó nói gì?',
        options: [
          'nginx could not resolve the client’s address|||nginx không phân giải được địa chỉ client',
          'nginx rejected the client’s TLS certificate|||nginx từ chối chứng chỉ TLS của client',
          'nginx received an invalid HTTP request body|||nginx nhận nội dung request HTTP sai định dạng',
          'nginx received no valid upstream response|||nginx không nhận phản hồi hợp lệ từ upstream',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A 502 from nginx means the gateway could not obtain a valid response from the upstream. Check the upstream process, its listening port and the proxy error log.|||Lỗi 502 từ nginx cho biết gateway không nhận được phản hồi hợp lệ từ upstream. Kiểm tra tiến trình upstream, cổng lắng nghe và log lỗi của proxy.',
      },
      {
        question: 'Why does each lab client run `ip route add 10.10.2.0/24 via 10.10.1.254` at start-up?|||Vì sao mỗi máy khách trong lab chạy `ip route add 10.10.2.0/24 via 10.10.1.254` khi khởi động?',
        options: [
          'To assign the client an address on the server subnet|||Để cấp cho client một địa chỉ trong subnet máy chủ',
          'To send packets for the server subnet through the gateway|||Để chuyển gói tới subnet máy chủ qua gateway',
          'To route traffic from other clients through this client|||Để chuyển lưu lượng của client khác qua client này',
          'To select a DNS resolver for the server subnet|||Để chọn DNS resolver cho subnet máy chủ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A route says "to reach these addresses, go via that machine". 10.10.2.0/24 is not on the client’s own network, so without the route packets would go to Docker’s default gateway, which isolates the two networks. Turning a machine into a router is ip_forward=1, done on the router container.|||Một tuyến nói "muốn tới dải địa chỉ này thì đi qua máy kia". 10.10.2.0/24 không thuộc mạng của máy khách, nên thiếu tuyến này gói sẽ đi tới cổng mặc định của Docker, nơi cô lập hai mạng. Biến một máy thành router là ip_forward=1, đặt trên container router.',
      },
      {
        question: 'ping to a server shows about 8 ms. Roughly how long should the TCP connect stage take?|||ping tới một máy chủ cho khoảng 8 ms. Chặng kết nối TCP nên mất chừng bao lâu?',
        options: [
          'About 24 ms for three round trips|||Khoảng 24 ms cho ba lượt đi về',
          'About 16 ms for two round trips|||Khoảng 16 ms cho hai lượt đi về',
          'About 8 ms for one round trip|||Khoảng 8 ms cho một lượt đi về',
          'About 4 ms for half a round trip|||Khoảng 4 ms cho nửa lượt đi về',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The client sends SYN and waits for SYN-ACK: one round trip. Its final ACK goes out together with the first request, so the connect stage ≈ 1 RTT — measured 8.7 ms against a 7–10 ms ping. "Three packets = three trips" double-counts: packets in opposite directions overlap in one round trip.|||Máy khách gửi SYN rồi chờ SYN-ACK: một vòng đi-về. ACK cuối đi cùng request đầu tiên, nên chặng kết nối ≈ 1 RTT — đo được 8,7 ms so với ping 7–10 ms. "Ba gói = ba chuyến" là đếm trùng: các gói đi hai chiều chồng lên nhau trong một vòng đi-về.',
      },
      {
        question: 'On a Mac, `sudo tcpdump -i en0` shows none of the lab’s traffic between client and web. Why?|||Trên máy Mac, `sudo tcpdump -i en0` không thấy chút lưu lượng nào giữa client và web của lab. Vì sao?',
        options: [
          'The packets stay on a Docker bridge inside the Linux VM|||Gói tin đi qua bridge Docker trong máy ảo Linux',
          'The capture excludes TCP on macOS by default|||Bản bắt gói trên macOS mặc định loại TCP',
          'TLS hides the packets from the capture interface|||TLS che gói tin khỏi interface đang bắt gói',
          'The traffic uses the Mac’s loopback interface|||Lưu lượng đi qua interface loopback trên Mac',
        ],
        correctIndex: 0, points: 1,
        explanation: 'On macOS and Windows the containers and their bridges live inside a hidden Linux VM; their packets never cross your Mac’s en0. Capture inside a container (or on the VM). The lab uses plain HTTP, so encryption is not the reason; Wireshark on en0 would see nothing either.|||Trên macOS và Windows, container và các bridge sống trong một máy ảo Linux ẩn; gói của chúng không bao giờ đi qua en0 của máy Mac. Hãy bắt gói bên trong container (hoặc trong máy ảo). Lab dùng HTTP thường nên mã hoá không phải lý do; Wireshark trên en0 cũng chẳng thấy gì.',
      },
    ],
  },
};
