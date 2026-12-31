/**
 * 11.8 — Kiểm tra Chương 11 (soạn 24/11/2026, agent lgz). 10 câu; đáp số dựa trên output thật OUT['s11/*'].
 * Phân bố đáp án: A ×2 (4, 9) · B ×3 (1, 6, 10) · C ×3 (2, 5, 8) · D ×2 (3, 7).
 */
export default {
  title: '11.8 — Chapter 11 quiz|||11.8 — Kiểm tra Chương 11',
  slug: 'log-11-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: log router mất khi khởi động lại, MAC ngẫu nhiên, AP-STA-POSSIBLE-PSK-MISMATCH, UPnP ghi yêu cầu chứ không ghi quyết định, cache che truy vấn DNS, ba mẫu DNS xấu, pfirewall.log không ghi mọi cổng bị quét, giới hạn tốc độ ghi log của ufw, RST so với im lặng trong bản bắt gói, IP ảo của OpenVPN.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>Network logs</h2>
<p class="lead">Ten questions built on the real output of this chapter. For each one, ask: which device wrote this line, and what could it not see?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a DHCP lease line and a hostapd join/failed-password sequence.</li>
<li>I can send a router's log to a Linux machine and explain why.</li>
<li>I can read dnsmasq query lines and spot DGA, tunnelling and beaconing.</li>
<li>I can enable and read pfirewall.log and 5156/5157 on Windows.</li>
<li>I can read every field of a [UFW BLOCK] line and explain log rate limits.</li>
<li>I can filter a pcap with tshark and match a request with an access-log line.</li>
<li>I can say who was on the VPN at a given time for WireGuard, OpenVPN and Windows.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Log mạng</h2>
<p class="lead">Mười câu dựa trên output thật của chương. Với mỗi câu, tự hỏi: thiết bị nào đã ghi dòng này, và nó không thể thấy được gì?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được một dòng lease DHCP và chuỗi dòng hostapd khi vào Wi‑Fi được/sai mật khẩu.</li>
<li>Tôi gửi được log của router về máy Linux và giải thích được vì sao.</li>
<li>Tôi đọc được dòng truy vấn của dnsmasq và nhận ra DGA, đường hầm, gọi về.</li>
<li>Tôi bật và đọc được pfirewall.log và 5156/5157 trên Windows.</li>
<li>Tôi đọc được mọi trường của một dòng [UFW BLOCK] và giải thích giới hạn tốc độ ghi log.</li>
<li>Tôi lọc được pcap bằng tshark và ghép một request với một dòng access log.</li>
<li>Tôi nói được ai đang ở trên VPN tại một thời điểm, với WireGuard, OpenVPN và Windows.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'An OpenWrt lab router keeps logs only in logd’s RAM buffer. What happens on reboot?|||Router OpenWrt trong lab chỉ lưu log trong bộ đệm RAM của logd. Reboot thì sao?',
        options: [
          'The buffer is saved to /var/log/messages|||Bộ đệm được lưu vào /var/log/messages',
          'The RAM ring buffer is cleared on reboot|||Bộ đệm vòng RAM bị xoá khi reboot',
          'The buffer is compressed into logread.1.gz|||Bộ đệm được nén thành logread.1.gz',
          'The buffer moves to the WAN interface log|||Bộ đệm chuyển sang log giao diện WAN',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 11.1: after the reboot the router had 642 new lines and the test message count was 0 on the router, 1 on lab7. Even the copy misses the kernel boot lines, because the forwarder starts late.|||VI: Bài 11.1: sau khi khởi động lại router có 642 dòng mới, dòng thử đếm được 0 trên router và 1 trên lab7. Bản sao cũng thiếu các dòng nhân lúc khởi động vì bộ chuyển tiếp chạy muộn.',
      },
      {
        question: 'hostapd logs: associated → AP-STA-POSSIBLE-PSK-MISMATCH (×4) → deauthenticated. What happened?|||hostapd ghi: associated → AP-STA-POSSIBLE-PSK-MISMATCH (×4) → deauthenticated. Chuyện gì đã xảy ra?',
        options: [
          'The client connected successfully and then left|||Client kết nối thành công rồi rời đi',
          'The router rejected the client before association|||Router từ chối client trước khi association',
          'The WPA2 handshake likely failed due to a wrong key|||Handshake WPA2 có thể lỗi vì sai khoá',
          'The DHCP server failed to assign an address|||Server DHCP không cấp được địa chỉ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: A successful join ends with "WPA: pairwise key handshake completed" and EAPOL-4WAY-HS-COMPLETED (Lesson 11.1); PSK mismatch means the key derived from the password did not match.|||VI: Vào thành công thì kết thúc bằng "WPA: pairwise key handshake completed" và EAPOL-4WAY-HS-COMPLETED (Bài 11.1); PSK mismatch nghĩa là khoá suy ra từ mật khẩu không khớp.',
      },
      {
        question: 'A lab miniupnpd log records an AddPortMapping request. What does that line alone establish?|||Log miniupnpd trong lab ghi request AddPortMapping. Riêng dòng đó xác nhận gì?',
        options: [
          'A mapping was installed and is reachable from the internet|||Ánh xạ đã được cài và truy cập được từ internet',
          'A device is accepting SSH connections on the mapped port|||Thiết bị đang nhận kết nối SSH trên cổng ánh xạ',
          'A firewall rule was deleted by the router|||Router đã xoá quy tắc firewall',
          'A mapping was requested, but success needs verification|||Đã yêu cầu ánh xạ nhưng cần xác minh thành công',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The request line looked the same for 2323 (accepted) and 22 (refused by the perm rules allowing only ≥ 1024). The log records the request, not the decision.|||VI: Dòng yêu cầu giống hệt nhau cho 2323 (được nhận) và 22 (bị luật quyền chỉ cho ≥ 1024 từ chối). Log ghi yêu cầu, không ghi quyết định.',
      },
      {
        question: 'A device resolves example.org twice through a caching resolver. A packet capture shows only the first query left the device. Why?|||Thiết bị tra example.org hai lần qua resolver có cache. Bản bắt gói cho thấy chỉ truy vấn đầu rời thiết bị. Vì sao?',
        options: [
          'The local resolver cached the first answer|||Resolver cục bộ cache câu trả lời đầu tiên',
          'The router silently discarded the second query|||Router âm thầm bỏ truy vấn thứ hai',
          'The client sent only every other query by design|||Client được thiết kế để chỉ gửi cách một truy vấn',
          'The router logged only failed lookups|||Router chỉ ghi các lượt tra cứu lỗi',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The second lookup can reuse the cached answer while its TTL is valid. The router never receives that query.|||Lần tra thứ hai có thể dùng lại kết quả trong cache khi TTL còn hiệu lực. Router không nhận truy vấn đó.',
      },
      {
        question: 'Which log pattern best indicates DNS tunnelling / exfiltration?|||Mẫu log nào cho thấy rõ nhất đường hầm DNS / rút dữ liệu qua DNS?',
        options: [
          'Frequent A queries for popular sites with short names|||Nhiều truy vấn A tới trang phổ biến có tên ngắn',
          'Repeated queries for the same short domain every minute|||Truy vấn lặp lại cùng tên miền ngắn mỗi phút',
          'Frequent TXT queries with long random-looking labels|||Nhiều truy vấn TXT có nhãn dài trông ngẫu nhiên',
          'Occasional NXDOMAIN responses for mistyped names|||Thỉnh thoảng có NXDOMAIN do gõ sai tên',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Long, irregular labels under one domain warrant investigation. Regular lookups at a fixed interval suggest a different pattern.|||VI: Nhãn dài, bất thường dưới cùng domain cần được kiểm tra thêm. Truy vấn định kỳ theo khoảng cố định gợi ý kiểu hoạt động khác.',
      },
      {
        question: 'In a lab, a capture shows probes to 25 ports but pfirewall.log shows DROP on three. What can you conclude?|||Trong lab, bản bắt gói thấy thăm dò 25 cổng nhưng pfirewall.log ghi DROP ở ba cổng. Suy ra gì?',
        options: [
          'Only the three ports in the log were probed|||Chỉ ba cổng trong log được thăm dò',
          'The DROP lines show only part of the observed traffic|||Dòng DROP chỉ thể hiện một phần lưu lượng',
          'All other ports were allowed through the firewall|||Mọi cổng khác đều được firewall cho qua',
          'The log was full before the first probe arrived|||Log đã đầy trước khi gói thăm dò đầu tới',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 11.3, real output. Treat firewall logs as "at least", never "exactly".|||VI: Bài 11.3, output thật. Coi log tường lửa là "ít nhất", không bao giờ là "chính xác".',
      },
      {
        question: 'In the UFW lab, a burst exhausted the logging allowance. Why did the next blocked packets leave no entries?|||Trong lab UFW, một đợt gói tin dùng hết hạn mức ghi log. Vì sao các gói bị chặn tiếp theo không có bản ghi?',
        options: [
          'The firewall allowed all later packets through|||Firewall cho qua mọi gói tiếp theo',
          'The second test used a different protocol|||Phép thử thứ hai dùng giao thức khác',
          'The log service stopped receiving all messages|||Dịch vụ log ngừng nhận mọi thông báo',
          'The rate limit suppressed further log entries|||Giới hạn tốc độ bỏ các mục log sau đó',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 11.4: absence of log lines is not absence of traffic — check rule counters (iptables -L -v, nft list ruleset).|||VI: Bài 11.4: không có dòng log không có nghĩa là không có lưu lượng — xem bộ đếm quy tắc (iptables -L -v, nft list ruleset).',
      },
      {
        question: 'An app log says only "cannot connect". The capture shows a SYN followed by [R.] from the server. What does that tell you?|||Log ứng dụng chỉ ghi "cannot connect". Bản bắt gói có một SYN rồi [R.] từ máy chủ. Điều đó cho biết gì?',
        options: [
          'The firewall silently dropped the packet|||Firewall âm thầm bỏ gói tin',
          'The TLS certificate failed validation|||Chứng chỉ TLS không qua xác minh',
          'The TCP connection was actively refused|||Kết nối TCP bị từ chối chủ động',
          'The resolver failed to find the host name|||Resolver không tìm được tên host',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: RST = refused (router port 8081 in Lesson 11.5). A dropping firewall sends nothing and the client times out.|||VI: RST = từ chối (cổng 8081 của router ở Bài 11.5). Tường lửa kiểu drop không gửi gì và máy khách chờ tới hết giờ.',
      },
      {
        question: 'An app sees a request from a VPN address at 12:29. How do you identify the corresponding OpenVPN session?|||App thấy request từ địa chỉ VPN lúc 12:29. Làm sao xác định phiên OpenVPN tương ứng?',
        options: [
          'Match the tunnel IP and time to the VPN session records|||So IP đường hầm và thời điểm với bản ghi phiên VPN',
          'Reverse the tunnel IP through public DNS|||Tra ngược IP đường hầm qua DNS công khai',
          'Match the tunnel address to local router DHCP leases|||Khớp địa chỉ đường hầm với DHCP lease trên router nội bộ',
          'Identify the user from the encrypted payload alone|||Nhận diện người dùng chỉ từ payload mã hoá',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The VPN status or assignment log can link an address at a specific time to a certificate identity. That alone does not identify the person at the keyboard.|||Trạng thái VPN hoặc log cấp địa chỉ có thể nối IP tại thời điểm cụ thể với danh tính trên chứng chỉ. Riêng thông tin này chưa xác định người đang dùng máy.',
      },
      {
        question: 'WireGuard shows "latest handshake: 41 seconds ago" for a peer, and the kernel logged nothing. What is true?|||WireGuard hiện "latest handshake: 41 seconds ago" cho một peer, và nhân không ghi gì. Điều nào đúng?',
        options: [
          'The peer is certainly connected right now|||Peer chắc chắn đang kết nối ngay lúc này',
          'A recent handshake does not prove current activity|||Handshake gần đây chưa chứng minh còn kết nối',
          'The handshake failed 41 seconds ago|||Handshake thất bại cách đây 41 giây',
          'The kernel always writes handshakes to a dedicated file|||Kernel luôn ghi handshake vào file riêng',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 11.6: only "module loaded" in the kernel log; with dynamic debug: "Receiving handshake initiation from peer…", "Invalid handshake initiation from 192.168.56.66".|||VI: Bài 11.6: log nhân chỉ có "module loaded"; bật dynamic debug mới có "Receiving handshake initiation from peer…", "Invalid handshake initiation from 192.168.56.66".',
      },
    ],
  },
};
