/** Chương 14 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), dữ liệu từ output thật của lab "Wi-Fi trường trong một hộp". */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 14: Networking in real life|||Quiz — Chương 14: Mạng thực chiến',
  slug: 'netdev-14-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: địa chỉ Wi-Fi riêng và đăng ký MAC, lọc DNS/SNI/cổng/UDP, TTL của điểm phát, ssh.socket và cửa phụ 993, giá trị đầu tiên thắng trong ~/.ssh/config, socks5 và rò DNS, WireGuard ở mạng bỏ UDP, rò DNS khi dùng VPN, CGNAT và mở cổng, điểm phát mở.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Quiz</span>
<h2>Quiz — Networking in real life</h2>
<p class="lead">Ten situations from the school Wi-Fi, the blocked network, SSH, VPNs, hotspots and the home router — each one measured in the chapter's lab.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell which checkpoint blocked me from the error alone.</li>
<li>I can reach my server when port 22 is blocked, and tunnel -L/-R/-D.</li>
<li>I know when a VPN leaks DNS or traffic.</li>
<li>I can tell whether I am behind CGNAT.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Quiz</span>
<h2>Quiz — Mạng thực chiến</h2>
<p class="lead">Mười tình huống từ Wi-Fi trường, mạng bị chặn, SSH, VPN, điểm phát và router nhà — tình huống nào cũng đã đo trên lab của chương.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi gọi được tên trạm đã chặn mình chỉ từ thông báo lỗi.</li>
<li>Tôi vào được máy chủ khi cổng 22 bị chặn, và dùng được đường hầm -L/-R/-D.</li>
<li>Tôi biết khi nào VPN rò DNS hoặc rò lưu lượng.</li>
<li>Tôi biết mình có đang ở sau CGNAT không.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'You registered on SSID 1, but SSID 2 says "device not registered". macOS has "Private Wi-Fi address: Fixed". Why?|||Bạn đã đăng ký ở SSID 1, nhưng SSID 2 báo "thiết bị chưa đăng ký". macOS đang để "Địa chỉ Wi-Fi riêng: Cố định". Vì sao?',
        options: [
          'Each network has its own fixed private MAC address|||Mỗi mạng có MAC riêng cố định',
          'Both networks share the same private MAC|||Hai mạng dùng chung một MAC riêng',
          'The MAC changes on every reconnection to an SSID|||MAC đổi mỗi khi kết nối lại tới một SSID',
          'The access point assigns the MAC during DHCP|||Access point cấp MAC trong quá trình DHCP',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The controller registers the MAC of the frame that carried your login. With Fixed, macOS uses a different private MAC on each SSID, so the MAC on SSID 2 is unknown. Turn it Off (or log in again from SSID 2). The other options would give different errors.|||Bộ điều khiển đăng ký MAC của frame chở lời đăng nhập. Với "Cố định", macOS dùng một MAC riêng khác cho mỗi SSID, nên MAC ở SSID 2 là lạ. Đặt về Tắt (hoặc đăng nhập lại từ SSID 2). Các lựa chọn kia cho lỗi khác.',
      },
      {
        question: 'Two test sites use the same IP and TCP port. DNS works for both. The connection resets right after a cleartext ClientHello for one name. Which rule fits?|||Hai site thử nghiệm dùng chung IP và cổng TCP. DNS đều hoạt động. Kết nối bị reset ngay sau ClientHello dạng rõ với một tên miền. Luật nào phù hợp?',
        options: [
          'A DNS filter rewriting the address record|||Bộ lọc DNS sửa bản ghi địa chỉ',
          'A firewall blocking the shared IP address|||Firewall chặn địa chỉ IP dùng chung',
          'A filter matching SNI in ClientHello|||Bộ lọc khớp SNI trong ClientHello',
          'A filter dropping all UDP traffic to port 443|||Bộ lọc bỏ mọi gói UDP tới cổng 443',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The names resolve to the same IP and the TCP connection opens. The cleartext SNI in ClientHello lets the filter distinguish the names before any HTTP request arrives.|||Hai tên miền phân giải ra cùng IP và kết nối TCP mở được. SNI dạng rõ trong ClientHello cho phép bộ lọc phân biệt tên miền trước khi có request HTTP.',
      },
      {
        question: 'A laptop routes and NATs a phone’s IPv4 traffic. Both start at TTL 64. Which field reveals the extra hop in a capture just beyond the laptop?|||Laptop định tuyến và NAT lưu lượng IPv4 của điện thoại. Cả hai bắt đầu với TTL 64. Trường nào cho biết có thêm một hop khi bắt gói ngay sau laptop?',
        options: [
          'The phone’s own MAC crosses the router|||MAC của điện thoại đi qua router',
          'The TTL drops from 64 to 63|||TTL giảm từ 64 xuống 63',
          'The private source address survives NAT|||Địa chỉ nguồn riêng được giữ qua NAT',
          'The TCP port drops by one at each hop|||Cổng TCP giảm một đơn vị mỗi hop',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The laptop acts as a router and decrements the phone’s TTL. NAT replaces the source address and the outgoing frame uses the laptop’s MAC. The extra hop explains the difference between 64 and 63.|||Laptop đóng vai trò router và giảm TTL của điện thoại. NAT thay địa chỉ nguồn và frame đi ra dùng MAC của laptop. Thêm một hop khiến TTL giảm từ 64 xuống 63.',
      },
      {
        question: 'On Ubuntu 24.04 with ssh.socket active, you set Port 993 in sshd_config and restart sshd. Why does ss still show only port 22?|||Trên Ubuntu 24.04 có ssh.socket hoạt động, bạn đặt Port 993 trong sshd_config và khởi động lại sshd. Vì sao ss vẫn chỉ hiện cổng 22?',
        options: [
          'The mail protocol reserves port 993 for IMAP|||Giao thức thư dành riêng cổng 993 cho IMAP',
          'The firewall hides the new listener from ss|||Firewall che listener mới khỏi ss',
          'The SSH client still defaults to port 22|||SSH client vẫn mặc định dùng cổng 22',
          'systemd still owns the listening socket on port 22|||systemd vẫn giữ socket lắng nghe ở cổng 22',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Measured in the lab: with socket activation systemd listens, not sshd. The safe fix is a separate ssh993.service (sshd -D -p 993). A firewall would not change what ss lists; no reboot is needed; 993 is only a convention.|||Đã đo trong lab: với socket activation, systemd nghe chứ không phải sshd. Cách an toàn là một ssh993.service riêng (sshd -D -p 993). Tường lửa không đổi thứ ss liệt kê; không cần khởi động lại máy; 993 chỉ là quy ước.',
      },
      {
        question: 'An SSH client config has Host demo with Port 22, then a matching Match host demo exec … with Port 993. ssh -G demo still prints port 22. How do you give the conditional rule priority?|||Cấu hình SSH client có Host demo với Port 22, sau đó là Match host demo exec … khớp điều kiện với Port 993. ssh -G demo vẫn in cổng 22. Làm sao ưu tiên luật có điều kiện?',
        options: [
          'Move Match above the general Host block|||Đưa Match lên trước khối Host chung',
          'Repeat Port 993 inside the same Match block|||Lặp lại Port 993 trong cùng khối Match',
          'Restart ssh-agent after editing the configuration|||Khởi động lại ssh-agent sau khi sửa cấu hình',
          'Move the Match block to the end of the file|||Chuyển khối Match xuống cuối tệp',
        ],
        correctIndex: 0, points: 1,
        explanation: 'OpenSSH uses the first value it obtains for each option. Put the matching rule before the general Host demo block so the port is set before the default applies.|||OpenSSH dùng giá trị đầu tiên tìm được cho từng tuỳ chọn. Đặt luật khớp điều kiện trước khối Host demo chung để cổng được chọn trước khi áp dụng giá trị mặc định.',
      },
      {
        question: 'A lab host can resolve an internal name through its SOCKS proxy but not locally. Why does curl --socks5-hostname work when curl --socks5 fails?|||Máy trong lab phân giải được tên nội bộ qua SOCKS proxy nhưng không phân giải được tại máy. Vì sao curl --socks5-hostname chạy được còn curl --socks5 lỗi?',
        options: [
          'The local resolver handles both options identically|||Resolver cục bộ xử lý cả hai tuỳ chọn giống nhau',
          'The proxy resolves the name with --socks5 alone|||Proxy phân giải tên khi chỉ dùng --socks5',
          'The proxy resolves the name with --socks5-hostname|||Proxy phân giải tên với --socks5-hostname',
          'The second option switches the request to HTTPS|||Tuỳ chọn thứ hai chuyển request sang HTTPS',
        ],
        correctIndex: 2, points: 1,
        explanation: 'With plain socks5 the client resolves — a DNS leak to the local resolver, which says NXDOMAIN (curl 8.18 even calls it "Could not resolve proxy"). socks5h sends the name to the proxy.|||Với socks5 trơn, máy khách phân giải — rò DNS ra máy phân giải tại chỗ, vốn trả NXDOMAIN (curl 8.18 còn ghi là "Could not resolve proxy"). socks5h gửi cái tên sang proxy.',
      },
      {
        question: 'WireGuard works on one network with a fixed peer IP. On another network that permits only TCP, the handshake fails. Why?|||WireGuard hoạt động trên một mạng với IP peer cố định. Sang mạng khác chỉ cho TCP thì bắt tay thất bại. Vì sao?',
        options: [
          'The peers use incompatible public keys|||Hai đầu dùng khoá công khai không khớp',
          'The MTU prevents large payloads from passing|||MTU chặn payload kích thước lớn',
          'The resolver fails to find the peer’s hostname|||Resolver không tra được hostname của peer',
          'The firewall drops WireGuard’s UDP packets|||Firewall bỏ gói UDP của WireGuard',
        ],
        correctIndex: 3, points: 1,
        explanation: 'WireGuard uses UDP for the handshake and traffic. A TCP-only network prevents the handshake even with working keys and a known peer IP.|||WireGuard dùng UDP cho cả bắt tay lẫn lưu lượng. Mạng chỉ cho TCP sẽ chặn bước bắt tay dù khoá đúng và đã biết IP của peer.',
      },
      {
        question: 'A test VPN carries web traffic, yet a packet capture shows DNS requests going directly to a resolver on the local subnet. Why?|||VPN thử nghiệm chuyển lưu lượng web nhưng bản bắt gói cho thấy truy vấn DNS đi thẳng tới resolver trên subnet cục bộ. Vì sao?',
        options: [
          'OpenVPN exposes all DNS names inside the encrypted tunnel|||OpenVPN để lộ mọi tên DNS trong đường hầm mã hoá',
          'DNS follows a more specific route to the local resolver|||DNS đi theo tuyến cụ thể hơn tới resolver nội bộ',
          'TLS sends the SNI outside the tunnel by default|||TLS mặc định gửi SNI ra ngoài đường hầm',
          'The VPN server copies every query to the local resolver|||Máy chủ VPN sao chép mọi truy vấn tới resolver nội bộ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Measured: resolv.conf still pointed at 10.20.2.1 on the Wi-Fi subnet, so 7 queries left outside the tunnel. Using the VPN\'s DNS fixed it. SNI is inside the tunnel; there was no TLS interception.|||Đã đo: resolv.conf vẫn trỏ 10.20.2.1 thuộc mạng Wi-Fi, nên 7 câu hỏi đi ra ngoài hầm. Dùng DNS của VPN là vá được. SNI nằm trong hầm; không có chặn giải mã TLS.',
      },
      {
        question: 'A router’s WAN address is 100.64.0.2. Its ISP uses CGNAT. The local TCP 8080 forward works from the WAN subnet but not from the public Internet. Why?|||Router có địa chỉ WAN 100.64.0.2. ISP dùng CGNAT. Chuyển tiếp TCP 8080 hoạt động từ subnet WAN nhưng không được từ Internet công cộng. Vì sao?',
        options: [
          'The router’s LAN forwarding rule uses TCP|||Luật chuyển tiếp trên LAN của router dùng TCP',
          'The server port is reserved for web proxies|||Cổng máy chủ dành riêng cho proxy web',
          'The carrier’s NAT lacks a port 8080 mapping|||NAT của nhà mạng không có ánh xạ chiều vào',
          'The router needs UPnP for manual forwarding|||Router cần UPnP để chuyển tiếp thủ công',
        ],
        correctIndex: 2, points: 1,
        explanation: '100.64.0.0/10 is carrier-grade NAT. In the lab the same forward worked from inside the ISP network, so the rule is right; the ISP\'s gate is missing. UPnP also fails under CGNAT.|||100.64.0.0/10 là NAT cấp nhà mạng. Trong lab, cùng luật đó chạy khi đứng trong mạng nhà mạng, nên luật đúng; thiếu cánh cổng của nhà mạng. UPnP cũng hỏng dưới CGNAT.',
      },
      {
        question: 'A guest uses a laptop’s hotspot. A test network logs traffic by the authenticated uplink MAC address. Which account appears after NAT?|||Khách dùng hotspot của laptop. Mạng thử nghiệm ghi log theo địa chỉ MAC đã xác thực của kết nối ra ngoài. Tài khoản nào xuất hiện sau NAT?',
        options: [
          'The account associated with the laptop’s uplink|||Tài khoản gắn với kết nối của laptop',
          'The guest’s account from the hotspot connection|||Tài khoản khách từ kết nối hotspot',
          'A separate account for each private IP address|||Tài khoản riêng cho từng IP nội bộ',
          'The account linked to the destination server|||Tài khoản gắn với máy chủ đích',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The controller binds accounts to MACs; everything behind your NAT leaves with your MAC. Lock the hotspot with WPA2/WPA3 and a long passphrase, and turn it off after use.|||Bộ điều khiển gắn tài khoản với MAC; mọi thứ sau NAT của bạn đi ra bằng MAC của bạn. Khoá điểm phát bằng WPA2/WPA3 và mật khẩu dài, tắt khi xong việc.',
      },
    ],
  },
};
