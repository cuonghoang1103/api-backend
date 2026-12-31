/** Chương 1 · Quiz — 10 câu tình huống, đáp án rải đều (A×2 · B×3 · C×2 · D×3), dữ liệu từ output thật của lab. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 1: layers and packets|||Quiz — Chương 1: các tầng và gói tin',
  slug: 'netdev-1-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: byte và thứ tự byte, các tầng L2–L7, đọc hex một frame thật, MTU/MSS, ARP và cache cũ, cổng, socket, 127.0.0.1 với 0.0.0.0.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Quiz — layers and packets</h2>
<p class="lead">Ten situations taken from the lab. Most can be answered by reading an output the way you learned in this chapter.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a byte in hex and a 2-byte number in network byte order.</li>
<li>I can name the four TCP/IP layers, where each runs, and what L2/L4/L7 devices read.</li>
<li>I can find the MACs, IPs and ports inside a hex dump and explain 14 + 20 + 32 + 83.</li>
<li>I can explain MTU 1500 → MSS 1460 → 1448, and the segmentation-offload trap.</li>
<li>I can explain ARP for the next hop, a stale ARP cache, and 127.0.0.1 vs 0.0.0.0.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Quiz</span>
<h2>Quiz — các tầng và gói tin</h2>
<p class="lead">Mười tình huống lấy từ phòng lab. Phần lớn trả lời được bằng cách đọc output theo đúng cách chương này đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được một byte ở dạng hex và một số 2 byte theo thứ tự byte của mạng.</li>
<li>Tôi kể được bốn tầng TCP/IP, mỗi tầng chạy ở đâu, và thiết bị L2/L4/L7 đọc gì.</li>
<li>Tôi tìm được MAC, IP và cổng trong một hex dump và giải thích được 14 + 20 + 32 + 83.</li>
<li>Tôi giải thích được MTU 1500 → MSS 1460 → 1448, và bẫy segmentation offload.</li>
<li>Tôi giải thích được ARP cho chặng kế, cache ARP cũ, và 127.0.0.1 với 0.0.0.0.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'In a captured TCP header the destination port bytes are `01 bb`. Which port is it?|||Trong header TCP bắt được, hai byte cổng đích là `01 bb`. Đó là cổng nào?',
        options: [
          '47873|||47873',
          '443|||443',
          '187|||187',
          '80|||80',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Ports travel big-endian: 0x01 × 256 + 0xbb = 256 + 187 = 443 (HTTPS). 47873 = 0xbb01 is what you get by reading the bytes little-endian — the mistake htons() exists to prevent.|||Cổng đi theo big-endian: 0x01 × 256 + 0xbb = 256 + 187 = 443 (HTTPS). 47873 = 0xbb01 là kết quả khi đọc ngược kiểu little-endian — đúng cái lỗi mà htons() sinh ra để tránh.',
      },
      {
        question: 'An HTTP/1.1 server sends UTF-8 JSON {"name":"Nguyễn"} with Content-Length: 17 based on the character count. The body is 19 bytes. What does the client read as this response body?|||Máy chủ HTTP/1.1 gửi JSON UTF-8 {"name":"Nguyễn"} với Content-Length: 17 theo số ký tự. Body dài 19 byte. Client đọc gì làm body của phản hồi này?',
        options: [
          'The client reads all 19 bytes as 17 characters|||Client đọc đủ 19 byte thành 17 ký tự',
          'The client reads a truncated JSON body|||Client đọc phần JSON bị cắt cụt',
          'The client refuses the TCP connection|||Client từ chối kết nối TCP',
          'The client receives an HTTP 502 from nginx|||Client nhận HTTP 502 từ nginx',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Content-Length counts bytes. The UTF-8 representation takes 19 bytes, so a client reading 17 bytes misses the closing quote and brace. The resulting JSON is incomplete.|||Content-Length đếm byte. Chuỗi UTF-8 dài 19 byte nên client đọc 17 byte sẽ thiếu dấu ngoặc kép và ngoặc nhọn đóng. JSON nhận được không hoàn chỉnh.',
      },
      {
        question: 'Your team wants requests for `/api/*` to go to one server and everything else to another. Which device can do it?|||Nhóm muốn request `/api/*` tới một máy chủ, còn lại tới máy khác. Thiết bị nào làm được?',
        options: [
          'An L2 Ethernet switch|||Switch Ethernet lớp 2',
          'An L3 IP router|||Router IP lớp 3',
          'An L4 load balancer|||Bộ cân bằng tải lớp 4',
          'An L7 reverse proxy|||Reverse proxy lớp 7',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The path /api is inside the HTTP request, so only a device that reads layer 7 can route on it. An L4 balancer sees addresses and ports but not the URL; a router reads up to IP; a switch only reads MACs.|||Đường dẫn /api nằm trong request HTTP, nên chỉ thiết bị đọc tới tầng 7 mới định tuyến theo nó được. Bộ cân bằng L4 thấy địa chỉ và cổng nhưng không thấy URL; router đọc tới IP; switch chỉ đọc MAC.',
      },
      {
        question: 'The lab’s GET frame is 149 bytes: Ethernet 14, IPv4 20, TCP 32, data 83. Why is the TCP header 32 bytes, not 20?|||Frame GET của lab dài 149 byte: Ethernet 14, IPv4 20, TCP 32, dữ liệu 83. Vì sao header TCP dài 32 byte chứ không phải 20?',
        options: [
          'TCP options for padding and timestamps|||Tuỳ chọn TCP để căn hàng và ghi timestamp',
          'Extra space for the TCP checksum|||Phần mở rộng cho checksum của TCP',
          'HTTP headers counted as TCP options|||Header HTTP được tính là tuỳ chọn TCP',
          'Ethernet padding counted as TCP data|||Phần đệm Ethernet được tính vào dữ liệu TCP',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The basic TCP header is 20 bytes; Linux adds the timestamp option (10 bytes) padded with two NOPs to a 4-byte boundary: 32. HTTP headers are TCP payload (they are in the 83 bytes), and the checksum is a 2-byte field.|||Header TCP cơ bản dài 20 byte; Linux thêm tuỳ chọn timestamp (10 byte) đệm thêm hai NOP cho tròn bội 4: 32. Header HTTP là phần tải của TCP (nằm trong 83 byte), còn checksum chỉ là một trường 2 byte.',
      },
      {
        question: 'On a busy server, tshark shows a single outgoing TCP “packet” of 23 000 bytes. The MTU is 1500. Most likely?|||Trên một máy chủ đang tải nặng, tshark hiện một “gói” TCP đi ra dài 23 000 byte. MTU là 1500. Khả năng cao nhất là gì?',
        options: [
          'A jumbo frame enabled by an MTU of 23,000|||Jumbo frame nhờ MTU đặt ở 23.000',
          'IP fragmentation before the capture point|||IP chia mảnh trước điểm bắt gói',
          'TCP segmentation offload on the NIC|||Card mạng chia segment TCP',
          'TCP reassembly of incoming segments|||TCP ghép lại các segment nhận vào',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The capture can see a large TCP buffer before the NIC splits it into segments for the link. The size shown in the capture is not necessarily the size on the wire. An incoming reassembly would not explain an outgoing capture.|||Bản bắt gói có thể thấy bộ đệm TCP lớn trước khi card mạng chia thành các segment phù hợp với đường truyền. Kích thước trong bản bắt gói có thể khác kích thước thực trên dây. Ghép gói chiều vào không giải thích được bản bắt gói chiều ra.',
      },
      {
        question: 'The lab client (10.10.1.10/24) pings 10.10.2.10 with an empty ARP cache. Which ARP request does it send?|||Máy khách của lab (10.10.1.10/24) ping 10.10.2.10 khi cache ARP trống. Nó gửi request ARP nào?',
        options: [
          'who-has 10.10.2.10|||who-has 10.10.2.10',
          'who-has 10.10.2.254|||who-has 10.10.2.254',
          'who-has 10.10.1.10|||who-has 10.10.1.10',
          'who-has 10.10.1.254|||who-has 10.10.1.254',
        ],
        correctIndex: 3, points: 1,
        explanation: '10.10.2.10 is not on the client’s /24, so the route says “via 10.10.1.254”: the frame goes to the router, and ARP asks for the router’s address on the client’s own link. 10.10.2.254 is the router’s other leg, unreachable by ARP from the LAN.|||10.10.2.10 không thuộc /24 của máy khách, nên tuyến nói “via 10.10.1.254”: frame gửi tới router, và ARP hỏi địa chỉ của router trên chính đường truyền của máy khách. 10.10.2.254 là chân bên kia của router, ARP từ LAN không với tới được.',
      },
      {
        question: 'A replacement server has the same IP but a new MAC. LAN clients still cache the old MAC. What can the new server do at startup to refresh those entries?|||Máy chủ thay thế giữ IP cũ nhưng có MAC mới. Client trong LAN còn lưu MAC cũ. Máy mới có thể làm gì lúc khởi động để cập nhật các mục này?',
        options: [
          'Send a gratuitous ARP announcement at startup|||Gửi gratuitous ARP khi khởi động',
          'Lower the DNS TTL before the replacement|||Giảm TTL DNS trước khi thay máy',
          'Restart nginx to refresh client connections|||Khởi động lại nginx để làm mới kết nối client',
          'Flush the ARP cache on the new server|||Xoá ARP cache trên máy chủ mới',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Neighbours still map the IP to the old MAC until their entry goes DELAY → PROBE → FAILED (≈9 s in our run). A gratuitous ARP announces the new MAC and updates caches at once — failover tools do exactly this. DNS is not involved: the IP did not change.|||Các máy hàng xóm vẫn gắn IP với MAC cũ cho tới khi mục ARP đi DELAY → PROBE → FAILED (≈9 giây trong lần chạy của ta). Gratuitous ARP thông báo MAC mới và cập nhật cache ngay — công cụ chuyển dự phòng làm đúng việc này. DNS không liên quan: IP có đổi đâu.',
      },
      {
        question: 'Comparing the same request captured on both sides of the router, which field is identical?|||So sánh cùng một request bắt ở hai phía router, trường nào giống hệt nhau?',
        options: [
          'Source MAC|||MAC nguồn',
          'IP TTL|||TTL của IP',
          'Destination IP|||IP đích',
          'IP header checksum|||Checksum header IP',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The router builds a new frame (new source and destination MACs), lowers the TTL 64 → 63, and therefore recomputes the IP checksum. The IP addresses and ports stay end to end — without NAT, which Chapter 2 introduces.|||Router dựng frame mới (MAC nguồn và đích mới), giảm TTL 64 → 63, vì thế phải tính lại checksum IP. Địa chỉ IP và cổng giữ nguyên từ đầu tới cuối — khi không có NAT, thứ Chương 2 sẽ dạy.',
      },
      {
        question: '`ss -tanp` on the web server shows one `LISTEN 0.0.0.0:80` and three `ESTAB 10.10.2.10:80` lines. How does the kernel know which socket a new data segment belongs to?|||`ss -tanp` trên máy web hiện một dòng `LISTEN 0.0.0.0:80` và ba dòng `ESTAB 10.10.2.10:80`. Nhân biết một segment dữ liệu mới thuộc socket nào bằng cách nào?',
        options: [
          'By the destination IP and port alone|||Dựa vào địa chỉ IP và cổng đích',
          'By the IP and port at both ends|||Dựa vào IP và cổng ở cả hai đầu',
          'By the source MAC and destination port|||Dựa vào MAC nguồn và cổng đích',
          'By the source IP and destination port|||Dựa vào IP nguồn và cổng đích',
        ],
        correctIndex: 1, points: 1,
        explanation: 'All four sockets share local port 80, so the port alone cannot decide. The kernel matches the exact local and remote address and port; only a SYN that matches no connection goes to the listener; otherwise it answers RST.|||Cả bốn socket chung cổng 80 phía mình, nên chỉ cổng thì không quyết được. Nhân khớp chính xác địa chỉ và cổng hai đầu; chỉ gói SYN không khớp kết nối nào mới tới socket nghe; ngoài ra nó trả lời RST.',
      },
      {
        question: 'The API host is reachable and has no firewall. ss -tlnp shows LISTEN 127.0.0.1:4000 only. What does nc -v 10.10.2.20 4000 report from another host?|||Máy API truy cập được và không có firewall. ss -tlnp chỉ hiện LISTEN 127.0.0.1:4000. Chạy nc -v 10.10.2.20 4000 từ máy khác cho kết quả gì?',
        options: [
          'Connection timed out|||Connection timed out',
          'A successful connection|||Kết nối thành công',
          'Could not resolve host|||Could not resolve host',
          'Connection refused|||Connection refused',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The socket only listens on the loopback address, so nothing listens on 10.10.2.20:4000; the kernel answers the SYN with RST and nc reports “Connection refused” immediately — exactly the lab output. A timeout would need a firewall that drops packets.|||Socket chỉ nghe trên địa chỉ loopback, nên không có gì nghe ở 10.10.2.20:4000; nhân trả lời gói SYN bằng RST và nc báo “Connection refused” ngay lập tức — đúng output trong lab. Muốn hết giờ chờ thì phải có tường lửa vứt gói.',
      },
    ],
  },
};
