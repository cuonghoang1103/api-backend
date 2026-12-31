/** Chương 11 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), dữ liệu từ output thật của lab công cụ. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 11: Tools and troubleshooting|||Quiz — Chương 11: Công cụ và chẩn đoán',
  slug: 'netdev-11-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: tcpdump + namespace container, bộ lọc BPF, -w/-r, follow stream của tshark, bộ lọc bắt vs hiển thị, retransmit/zero-window/RST, curl -w (TTFB), ping/mtr, iperf3, băng thông vs độ trễ, bảng kiểm theo tầng, nc -zv, openssl s_client.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>Quiz — Tools and troubleshooting</h2>
<p class="lead">Ten situations from the chapter's tooling lab. Most can be answered by thinking about what a capture, a timing or a layer check would show.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can capture with tcpdump (incl. in a container) and read a .pcap.</li>
<li>I can follow a TCP stream and filter a capture to HTTP.</li>
<li>I can read curl -w stages, ping, mtr and iperf3.</li>
<li>I can tell bandwidth from latency.</li>
<li>I can walk the layered checklist and name the failing layer.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Quiz</span>
<h2>Quiz — Công cụ và chẩn đoán</h2>
<p class="lead">Mười tình huống từ phòng lab công cụ của chương. Phần lớn trả lời được bằng cách nghĩ một bản bắt, một phép đo thời gian hay một kiểm tầng sẽ cho thấy gì.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi bắt được với tcpdump (kể cả trong container) và đọc một .pcap.</li>
<li>Tôi theo được một luồng TCP và lọc một bản bắt xuống HTTP.</li>
<li>Tôi đọc được các chặng curl -w, ping, mtr và iperf3.</li>
<li>Tôi phân biệt được băng thông với độ trễ.</li>
<li>Tôi đi được bảng kiểm theo tầng và gọi tên tầng hỏng.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A container uses its own loopback interface for an internal call. Why does tcpdump on the host’s lo show nothing?|||Container gọi nội bộ qua loopback của nó. Vì sao tcpdump trên lo của host không thấy gì?',
        options: [
          'The traffic stays in the container’s network namespace|||Lưu lượng nằm trong network namespace của container',
          'The host’s TCP checksum offload hides local connections|||TCP checksum offload của host che kết nối cục bộ',
          'The container sends loopback traffic over the host bridge|||Container gửi lưu lượng loopback qua bridge của host',
          'The host firewall strips loopback headers before capture|||Firewall trên host bỏ header loopback trước khi bắt gói',
        ],
        correctIndex: 0, points: 1,
        explanation: 'A container runs in its own network namespace, so its packets cross a virtual interface the host’s tcpdump may not see. Capture inside the namespace with nsenter -t PID -n tcpdump, or a sidecar with docker run --net container:name. The tool is not broken, containers do have networking, and root alone does not cross the namespace.|||Một container chạy trong namespace mạng riêng, nên gói của nó vượt một giao diện ảo mà tcpdump của host có thể không thấy. Bắt bên trong namespace với nsenter -t PID -n tcpdump, hay một sidecar với docker run --net container:name. Công cụ không hỏng, container có mạng, và chỉ root không vượt namespace.',
      },
      {
        question: 'What does `tcpdump -w cap.pcap` then `tcpdump -r cap.pcap` let you do?|||`tcpdump -w cap.pcap` rồi `tcpdump -r cap.pcap` cho bạn làm gì?',
        options: [
          'Encrypt captured packets before sending them to clients|||Mã hoá gói đã bắt trước khi gửi tới client',
          'Capture packets to a file and inspect them later|||Ghi gói tin vào tệp rồi phân tích sau',
          'Count packets without saving their contents to disk|||Đếm gói tin mà không lưu nội dung ra đĩa',
          'Replay the captured traffic on the same interface|||Phát lại lưu lượng đã bắt trên cùng interface',
        ],
        correctIndex: 1, points: 1,
        explanation: '-w writes raw packets to a .pcap with minimal overhead on the server; -r reads them back (or you open the file in Wireshark). This separates capturing from analysing. It does not encrypt, merely count, or affect network speed.|||-w ghi các gói thô vào một .pcap với chi phí tối thiểu trên máy chủ; -r đọc chúng lại (hay bạn mở tệp trong Wireshark). Điều này tách bắt khỏi phân tích. Nó không mã hoá, chỉ đếm, hay ảnh hưởng tốc độ mạng.',
      },
      {
        question: 'A client capture shows repeated SYNs with no SYN-ACK or RST. Which failure fits?|||Bản bắt gói phía client có nhiều SYN lặp lại nhưng không có SYN-ACK hay RST. Lỗi nào phù hợp?',
        options: [
          'An HTTP cache hit on the reverse proxy|||Cache hit HTTP ở reverse proxy',
          'A failed TLS handshake with the server|||Bắt tay TLS với máy chủ thất bại',
          'A dropped SYN or a missing return path|||SYN bị bỏ hoặc thiếu đường về',
          'An HTTP 500 response from the application|||Phản hồi HTTP 500 từ ứng dụng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A SYN with no SYN-ACK means the server never accepted the connection: nothing is listening on that port, or a firewall silently dropped the SYN. It is a port/reachability problem, below TLS and HTTP. Caching, TLS and a 500 all require the connection to succeed first.|||Một SYN không có SYN-ACK nghĩa là máy chủ không bao giờ chấp nhận kết nối: không gì đang nghe trên cổng đó, hay một tường lửa âm thầm bỏ SYN. Nó là một vấn đề cổng/với-tới, dưới TLS và HTTP. Cache, TLS và một 500 đều cần kết nối thành công trước.',
      },
      {
        question: 'On the server, a capture shows three seconds between receiving the full HTTP request and sending the first response byte. No retransmissions occur. What explains the gap?|||Bản bắt gói trên máy chủ cho thấy ba giây từ lúc nhận đủ request HTTP đến lúc gửi byte phản hồi đầu tiên. Không có truyền lại. Vì sao?',
        options: [
          'The client took time to open the TCP connection|||Client mất thời gian mở kết nối TCP',
          'The DNS resolver took time to find the server|||DNS resolver mất thời gian tra địa chỉ máy chủ',
          'The TCP sender waited to retransmit lost data|||Bên gửi TCP chờ truyền lại dữ liệu bị mất',
          'The server took time to produce its response|||Máy chủ mất thời gian tạo phản hồi',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A single gap with no retransmissions, right before the response, is the server computing the answer — the app or database is slow, not the network. Scattered retransmissions across the transfer would indicate network loss. It is not the client, DNS (that is before connect), or loss (there are no retransmissions).|||Một khoảng trống đơn không truyền lại, ngay trước câu trả lời, là máy chủ đang tính câu trả lời — app hay cơ sở dữ liệu chậm, không phải mạng. Truyền lại rải khắp cuộc truyền sẽ chỉ mất gói mạng. Không phải client, DNS (đó là trước connect), hay mất gói (không có truyền lại).',
      },
      {
        question: 'curl -w shows short DNS, TCP and TLS stages for a small GET, but a long wait for the first response byte. What should you investigate first?|||curl -w cho thấy DNS, TCP và TLS đều nhanh với một GET nhỏ nhưng chờ byte phản hồi đầu tiên rất lâu. Nên kiểm tra gì trước?',
        options: [
          'Slow application or database work before the first byte|||Ứng dụng hoặc cơ sở dữ liệu chậm trước byte đầu tiên',
          'Slow DNS resolution before the TCP handshake|||Tra cứu DNS chậm trước khi bắt tay TCP',
          'Low bandwidth during the response body download|||Băng thông thấp khi tải body phản hồi',
          'Slow TLS negotiation before sending the request|||Thương lượng TLS chậm trước khi gửi request',
        ],
        correctIndex: 0, points: 1,
        explanation: 'time_connect being small means the network/TCP (and TLS) were fine; a large time_starttransfer (TTFB) is the gap from connected to first byte — the server’s thinking time, i.e. the app or database. DNS shows in time_namelookup, bandwidth is not a curl -w stage, and the cert shows in time_appconnect.|||time_connect nhỏ nghĩa là mạng/TCP (và TLS) ổn; một time_starttransfer (TTFB) lớn là khoảng trống từ đã-nối tới byte đầu — thời gian máy chủ nghĩ, tức app hay cơ sở dữ liệu. DNS hiện ở time_namelookup, băng thông không phải một chặng curl -w, và cert hiện ở time_appconnect.',
      },
      {
        question: 'With an iperf3 server available at host, which command measures throughput between the two machines?|||Có server iperf3 ở host. Lệnh nào đo thông lượng giữa hai máy?',
        options: [
          'ping -c 10 host|||ping -c 10 host',
          'dig +stats host|||dig +stats host',
          'iperf3 -c host|||iperf3 -c host',
          'openssl s_client -connect host:443|||openssl s_client -connect host:443',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Low RTT and no loss rule out a latency/loss problem, so a slow large transfer is likely bandwidth — measure it with iperf3 (-s one side, -c the other). ping measures latency/loss, dig is DNS, openssl is TLS; none measures bandwidth.|||RTT thấp và không mất loại một vấn đề độ trễ/mất, nên một cuộc truyền lớn chậm có khả năng là băng thông — đo nó với iperf3 (-s một bên, -c bên kia). ping đo độ trễ/mất, dig là DNS, openssl là TLS; không cái nào đo băng thông.',
      },
      {
        question: 'A page makes 30 sequential calls with tiny bodies and 100 ms RTT. Will increasing bandwidth alone remove the three-second delay?|||Trang gửi 30 lời gọi tuần tự với body rất nhỏ và RTT 100 ms. Chỉ tăng băng thông có xoá được độ trễ ba giây không?',
        options: [
          'Yes, greater bandwidth shortens each network round trip|||Có, băng thông lớn hơn rút ngắn từng lượt đi về',
          'No, thirty sequential round trips still cost about three seconds|||Không, các lượt đi về tuần tự vẫn tốn khoảng ba giây',
          'Yes, a faster link lets the requests run in parallel|||Có, đường truyền nhanh hơn cho phép request chạy song song',
          'No, the delay comes from DNS resolution on every request|||Không, độ trễ đến từ tra DNS cho từng request',
        ],
        correctIndex: 1, points: 1,
        explanation: '30 × 100 ms = 3 s is bounded by latency and the number of round trips, not bandwidth, so a fatter pipe does nothing. The fix is fewer or closer round trips: keep-alive (skip handshakes), HTTP/2 (one connection), a CDN (nearer edge). It is not bandwidth, not DNS, and it is fixable.|||30 × 100 ms = 3 giây bị chặn bởi độ trễ và số vòng khứ hồi, không phải băng thông, nên một ống béo hơn chẳng làm gì. Cách sửa là ít hay gần vòng khứ hồi hơn: keep-alive (bỏ bắt tay), HTTP/2 (một kết nối), một CDN (biên gần hơn). Không phải băng thông, không phải DNS, và sửa được.',
      },
      {
        question: 'Which command tests TCP connectivity to a port without sending application data or requiring TLS?|||Lệnh nào kiểm tra kết nối TCP tới một cổng mà không gửi dữ liệu ứng dụng hay yêu cầu TLS?',
        options: [
          'dig +short host|||dig +short host',
          'ip route get host|||ip route get host',
          'openssl s_client -connect host:port|||openssl s_client -connect host:port',
          'nc -zv host port|||nc -zv host port',
        ],
        correctIndex: 3, points: 1,
        explanation: 'nc -zv host port tests the port layer: it reports "succeeded" if something is listening, or "refused/timeout" if not. dig is the DNS layer, ip route get is routing, openssl s_client is TLS. Each layer has its own one command.|||nc -zv host port thử tầng cổng: nó báo "succeeded" nếu có gì đang nghe, hay "refused/timeout" nếu không. dig là tầng DNS, ip route get là định tuyến, openssl s_client là TLS. Mỗi tầng có một lệnh riêng.',
      },
      {
        question: 'A request works locally but fails in production. How does the layered checklist isolate the difference?|||Request chạy được ở máy local nhưng lỗi trên production. Dùng bảng kiểm từng tầng thế nào để tìm khác biệt?',
        options: [
          'Compare the source code before testing connectivity|||So mã nguồn trước khi kiểm tra kết nối',
          'Repeat the production request until the error clears|||Lặp lại request ở production tới khi hết lỗi',
          'Compare the same layer checks in both environments|||So sánh cùng phép kiểm từng tầng ở cả hai môi trường',
          'Replace the production resolver with the local one|||Thay resolver ở production bằng resolver cục bộ',
        ],
        correctIndex: 2, points: 1,
        explanation: '"Works here, not there" is always some layer that differs between the environments — a resolver, a firewall rule, a cert, an env var, a proxy. Running the identical layer checklist in both places and comparing finds the first layer whose answer differs. It is not luck, a compiler bug, or always DNS.|||"Chạy đây, không chạy đó" luôn là một tầng nào đó khác biệt giữa các môi trường — một resolver, một luật tường lửa, một cert, một biến môi trường, một proxy. Chạy bảng kiểm tầng y hệt ở cả hai nơi và so tìm tầng đầu tiên có câu trả lời khác. Không phải xui, lỗi trình biên dịch, hay luôn là DNS.',
      },
      {
        question: 'Small transfers work but full-size packets disappear and ICMP messages about packet size never arrive. What is the likely cause?|||Truyền dữ liệu nhỏ được nhưng gói kích thước lớn biến mất và không nhận được ICMP về kích thước gói. Nguyên nhân nào phù hợp?',
        options: [
          'A path MTU black hole|||Hố đen MTU trên đường truyền',
          'A slow database query on the server|||Truy vấn cơ sở dữ liệu chậm trên máy chủ',
          'An expired server certificate|||Chứng chỉ máy chủ hết hạn',
          'A missing route in the application|||Thiếu route trong ứng dụng',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Small requests fitting in one packet work while large ones (needing big packets) hang is the signature of an MTU black hole: oversized packets are dropped and path MTU discovery is blocked, so the sender never learns to shrink them. A slow DB or expired cert would affect all requests; a 404 is an HTTP answer, not a hang.|||Yêu cầu nhỏ vừa một gói chạy trong khi lớn (cần gói to) treo là dấu hiệu của một hố đen MTU: gói quá cỡ bị bỏ và path MTU discovery bị chặn, nên bên gửi không bao giờ học thu nhỏ chúng. Một DB chậm hay cert hết hạn sẽ ảnh hưởng mọi yêu cầu; một 404 là một câu trả lời HTTP, không phải một lần treo.',
      },
    ],
  },
};
