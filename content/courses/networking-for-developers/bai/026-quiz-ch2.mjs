/** Chương 2 · Quiz — 10 câu tình huống, đáp án rải đều (A×2 · B×3 · C×2 · D×3), dữ liệu từ output thật của lab "Internet trong một hộp". */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 2: IP addressing, routing and NAT|||Quiz — Chương 2: địa chỉ IP, định tuyến và NAT',
  slug: 'netdev-2-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: chia subnet, mặt nạ gõ sai, khớp tiền tố dài nhất, đọc "* * *", NAT và đụng cổng, CGNAT, viết gọn IPv6, localhost = ::1, cướp tuyến BGP và RPKI, sự cố Facebook 2021.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Quiz — IP addressing, routing and NAT</h2>
<p class="lead">Ten situations taken from the two labs of this chapter. Most can be answered by reading an output the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can find the network, broadcast and usable range of any IPv4 address/prefix by hand.</li>
<li>I can read a routing table, apply longest prefix match, and read traceroute including <code>* * *</code> and loops.</li>
<li>I can explain what a home NAT, a carrier NAT and <code>docker run -p</code> do to addresses and ports.</li>
<li>I can compress an IPv6 address and explain Happy Eyeballs and the localhost = ::1 bug.</li>
<li>I can read a BGP table, recognise a hijack and say what RPKI and a withdrawal do.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Quiz</span>
<h2>Quiz — địa chỉ IP, định tuyến và NAT</h2>
<p class="lead">Mười tình huống lấy từ hai phòng lab của chương. Phần lớn trả lời được bằng cách đọc một output theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được bằng tay mạng, broadcast và dải dùng được của bất kỳ địa chỉ/prefix IPv4 nào.</li>
<li>Tôi đọc được bảng định tuyến, áp dụng khớp tiền tố dài nhất, và đọc traceroute kể cả <code>* * *</code> và vòng lặp.</li>
<li>Tôi giải thích được NAT ở nhà, NAT của nhà mạng và <code>docker run -p</code> làm gì với địa chỉ và cổng.</li>
<li>Tôi viết gọn được một địa chỉ IPv6 và giải thích được Happy Eyeballs cùng lỗi localhost = ::1.</li>
<li>Tôi đọc được bảng BGP, nhận ra một vụ cướp tuyến và nói được RPKI cùng việc rút tuyến làm gì.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'The LabFlow office plan gives a camera the address `10.30.0.200/26`. Which network is it in?|||Kế hoạch văn phòng LabFlow cấp cho một camera địa chỉ `10.30.0.200/26`. Nó thuộc mạng nào?',
        options: [
          '10.30.0.128/26|||10.30.0.128/26',
          '10.30.0.192/26|||10.30.0.192/26',
          '10.30.0.0/24|||10.30.0.0/24',
          '10.30.0.200/32|||10.30.0.200/32',
        ],
        correctIndex: 1, points: 1,
        explanation: '/26 leaves 6 host bits: block size 256 − 192 = 64, so networks start at .0, .64, .128, .192. 200 AND 192 = 192 ⇒ 10.30.0.192/26 (hosts .193–.254, broadcast .255) — exactly what cidr.py printed. .128/26 ends at .191; a /24 is not the prefix you were given.|||/26 còn 6 bit host: cỡ khối 256 − 192 = 64, nên các mạng bắt đầu ở .0, .64, .128, .192. 200 AND 192 = 192 ⇒ 10.30.0.192/26 (host .193–.254, broadcast .255) — đúng như cidr.py in ra. .128/26 kết thúc ở .191; còn /24 không phải prefix bạn được cho.',
      },
      {
        question: 'client2 was configured as `10.10.1.11/16` (meant to be /24), default gateway 10.10.1.254. You ping `10.10.2.10` and capture outgoing frames. What do you see?|||client2 bị cấu hình `10.10.1.11/16` (đáng ra là /24), cổng mặc định 10.10.1.254. Bạn ping `10.10.2.10` và bắt các frame đi ra. Bạn thấy gì?',
        options: [
          'Repeated ARP queries for 10.10.1.11|||Các truy vấn ARP lặp lại cho 10.10.1.11',
          'ICMP requests to the gateway at 10.10.1.254|||Yêu cầu ICMP tới gateway 10.10.1.254',
          'Repeated ARP queries for 10.10.1.254|||Các truy vấn ARP lặp lại cho 10.10.1.254',
          'Repeated ARP queries for 10.10.2.10|||Các truy vấn ARP lặp lại cho 10.10.2.10',
        ],
        correctIndex: 3, points: 1,
        explanation: 'With /16 the machine believes 10.10.2.10 is on its own link (ip route get shows no “via”), so it ARPs for the server itself. Nobody on that LAN has it: the entry goes FAILED and ping prints “Destination Host Unreachable” from its own address. It never asks for the router (10.10.1.254), which is the tempting answer — that is what happens with the correct /24.|||Với /16, máy tin 10.10.2.10 ở cùng đường truyền với nó (ip route get không có “via”), nên nó hỏi ARP cho chính máy chủ. Trên LAN đó không ai có địa chỉ ấy: mục chuyển FAILED và ping báo “Destination Host Unreachable” từ chính địa chỉ của nó. Nó không hề hỏi router (10.10.1.254) — phương án hấp dẫn đó là chuyện xảy ra khi mặt nạ đúng /24.',
      },
      {
        question: 'A router has: `default via A`, `203.0.113.0/24 via B`, `203.0.113.0/26 via C`. Where does it send a packet for `203.0.113.10`?|||Một router có: `default via A`, `203.0.113.0/24 via B`, `203.0.113.0/26 via C`. Nó gửi gói tới `203.0.113.10` đi đâu?',
        options: [
          'Via C|||Qua C',
          'Via B|||Qua B',
          'Via A|||Qua A',
          'Via B and C in turn|||Luân phiên qua B và C',
        ],
        correctIndex: 0, points: 1,
        explanation: 'All three lines match (.10 is inside .0–.63), and longest prefix match picks the most specific: /26 beats /24 beats /0. That is exactly how the forgotten 203.0.113.0/26 on the DC router created the loop in Lab 2. Order in the table does not matter.|||Cả ba dòng đều khớp (.10 nằm trong .0–.63), và khớp tiền tố dài nhất chọn dòng cụ thể nhất: /26 thắng /24 thắng /0. Đó đúng là cách tuyến 203.0.113.0/26 bị quên trên router DC tạo ra vòng lặp ở Lab 2. Thứ tự trong bảng không quan trọng.',
      },
      {
        question: 'A customer sends: traceroute hop 3 is `* * *`, hop 4 (your server) answers; `mtr` shows 100 % loss at hop 3 and 0 % at hop 4. What do you conclude?|||Khách hàng gửi: traceroute chặng 3 là `* * *`, chặng 4 (máy chủ của bạn) trả lời; `mtr` báo mất 100 % ở chặng 3 và 0 % ở chặng 4. Bạn kết luận gì?',
        options: [
          'Hop 3 loses all packets destined for the server|||Hop 3 làm mất mọi gói gửi tới máy chủ',
          'Hop 4 answers from cache because the server is down|||Hop 4 trả lời từ cache vì máy chủ đã dừng',
          'Hop 3 forwards traffic but may suppress ICMP Time Exceeded|||Hop 3 chuyển tiếp gói nhưng có thể bỏ phản hồi ICMP',
          'Hop 3 sends traffic around a persistent routing loop|||Hop 3 chuyển gói vào vòng lặp định tuyến kéo dài',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Loss only matters if it continues to every later hop. Here the destination has 0 % loss, so packets cross hop 3; the router just does not generate ICMP Time exceeded (blocked or rate-limited on its control CPU) — exactly the lab with the silent DC router. A loop would show alternating addresses.|||Mất gói chỉ đáng lo nếu nó tiếp diễn tới mọi chặng sau. Ở đây đích mất 0 %, nên gói đi xuyên qua chặng 3; router chỉ không tạo ICMP Time exceeded (bị chặn hoặc giới hạn tốc độ trên CPU điều khiển) — đúng như lab với router DC im lặng. Vòng lặp thì sẽ hiện các địa chỉ xen kẽ.',
      },
      {
        question: 'On 4 October 2021 Facebook’s servers were running, yet users everywhere got “facebook.com not found”. What was the mechanism?|||Ngày 4/10/2021 các máy chủ của Facebook vẫn chạy, vậy mà người dùng khắp nơi nhận “facebook.com not found”. Cơ chế là gì?',
        options: [
          'Browsers rejected Facebook’s expired TLS certificates|||Trình duyệt từ chối chứng chỉ TLS hết hạn của Facebook',
          'Resolvers lost the BGP path to Facebook’s DNS servers|||Resolver mất tuyến BGP tới máy chủ DNS của Facebook',
          'A DDoS attack disabled public DNS resolvers worldwide|||DDoS làm tê liệt các DNS resolver công cộng trên toàn cầu',
          'Resolvers cached a stale IP for the web servers|||Resolver lưu IP cũ của máy chủ web',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A maintenance command took the backbone down; Facebook’s DNS servers then withdrew their own prefixes by design. With no route to the authoritative servers, every resolver returned SERVFAIL (our lab’s dnsmasq answered REFUSED + EDE 23 “Network Error” — same effect). The public resolvers were healthy; they simply had nobody to ask.|||Một lệnh bảo trì làm sập mạng xương sống; máy chủ DNS của Facebook theo thiết kế tự rút prefix của mình. Không còn tuyến tới máy chủ tên gốc, mọi resolver trả SERVFAIL (dnsmasq trong lab trả REFUSED + EDE 23 “Network Error” — cùng hiệu ứng). Các resolver công cộng vẫn khoẻ; chỉ là chúng không còn ai để hỏi.',
      },
      {
        question: 'Two devices behind one home NAT connect to the same server IP and port from local port 41000. The server sees 198.51.100.2:41000 and 198.51.100.2:4734. Why?|||Hai thiết bị sau cùng NAT gia đình kết nối tới cùng IP và cổng máy chủ từ cổng nội bộ 41000. Máy chủ thấy 198.51.100.2:41000 và 198.51.100.2:4734. Vì sao?',
        options: [
          'The phone picked another source port after the TCP handshake|||Điện thoại chọn cổng nguồn khác sau khi bắt tay TCP',
          'The server chose a different destination port for the phone|||Máy chủ chọn cổng đích khác cho điện thoại',
          'The router assigned the phone a separate public address|||Router cấp cho điện thoại một địa chỉ công cộng riêng',
          'The router translated the second port to avoid a collision|||Router đổi cổng của kết nối thứ hai để tránh trùng',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Both devices share one public address. Two connections from 198.51.100.2:41000 to the same server port would be indistinguishable, so the NAT rewrites the second one’s port and records it in conntrack (sport=41000 … dport=4734). IPv6 would show the phone’s own address, not 198.51.100.2.|||Hai thiết bị dùng chung một địa chỉ công cộng. Hai kết nối cùng từ 198.51.100.2:41000 tới cùng một cổng máy chủ sẽ không phân biệt được, nên NAT viết lại cổng của kết nối thứ hai và ghi vào conntrack (sport=41000 … dport=4734). Nếu là IPv6, máy chủ sẽ thấy địa chỉ riêng của điện thoại chứ không phải 198.51.100.2.',
      },
      {
        question: 'A phone on 4G has address 100.64.0.10. The carrier shares one public IPv4 address across subscribers. Why can’t the phone alone forward port 8080 from that address?|||Điện thoại 4G có địa chỉ 100.64.0.10. Nhà mạng dùng chung một IPv4 công cộng cho nhiều thuê bao. Vì sao chỉ cấu hình trên điện thoại thì không chuyển tiếp được cổng 8080 từ địa chỉ đó?',
        options: [
          'The carrier uses CGNAT without an inbound mapping|||Nhà mạng dùng CGNAT mà chưa có ánh xạ chiều vào',
          'The phone has a public address with a local firewall|||Điện thoại có địa chỉ công cộng và firewall cục bộ',
          'The phone has a public address reserved for outbound DNS|||Điện thoại có địa chỉ công cộng dành cho DNS chiều ra',
          'The carrier routes the public IP directly to the phone|||Nhà mạng định tuyến IP công cộng thẳng tới điện thoại',
        ],
        correctIndex: 0, points: 1,
        explanation: '100.64.0.0/10 is the shared range for CGNAT (RFC 6598). 198.51.100.200 belongs to the ISP and is shared by many customers; the ISP’s box answered “refused”. A rule on the phone cannot help because the translation happens on equipment you do not control. Outbound tunnels (or IPv6) are the way out.|||100.64.0.0/10 là dải dùng chung cho CGNAT (RFC 6598). 198.51.100.200 thuộc nhà mạng và dùng chung cho nhiều khách; chính hộp của nhà mạng trả lời “refused”. Một luật trên điện thoại không giúp được vì phép biên dịch diễn ra trên thiết bị bạn không điều khiển. Đường hầm đi ra (hoặc IPv6) là lối thoát.',
      },
      {
        question: 'Which is the canonical RFC 5952 form of 2001:0db8:0000:0000:0001:0000:0000:0001?|||Dạng chuẩn theo RFC 5952 của 2001:0db8:0000:0000:0001:0000:0000:0001 là gì?',
        options: [
          '2001:db8:0:0:1::1|||2001:db8:0:0:1::1',
          '2001:db8::1::1|||2001:db8::1::1',
          '2001:db8::1:0:0:1|||2001:db8::1:0:0:1',
          '2001:db8:0:0:1:0:0:1|||2001:db8:0:0:1:0:0:1',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Drop leading zeros, then replace ONE run of zero groups with ::. There are two runs of equal length (two groups each); RFC 5952 says take the first ⇒ 2001:db8::1:0:0:1 (Python’s ipaddress prints the same). Two :: are illegal — nobody could tell how many zeros each hides; leaving the zeros is valid but not the compressed form.|||Bỏ số 0 đầu nhóm, rồi thay MỘT dãy nhóm số 0 bằng ::. Có hai dãy dài bằng nhau (mỗi dãy hai nhóm); RFC 5952 nói lấy dãy đầu ⇒ 2001:db8::1:0:0:1 (ipaddress của Python cũng in vậy). Hai dấu :: là sai luật — không ai biết mỗi cái che bao nhiêu số 0; để nguyên số 0 thì hợp lệ nhưng không phải dạng viết gọn.',
      },
      {
        question: 'After upgrading Node.js, tests fail with `ECONNREFUSED ::1:5432`. PostgreSQL runs and listens on `127.0.0.1:5432`; the connection string says `localhost`. Best explanation?|||Sau khi nâng cấp Node.js, test hỏng với `ECONNREFUSED ::1:5432`. PostgreSQL vẫn chạy và nghe trên `127.0.0.1:5432`; chuỗi kết nối ghi `localhost`. Giải thích tốt nhất?',
        options: [
          'The client used a port different from PostgreSQL’s port|||Client dùng cổng khác cổng của PostgreSQL',
          'The client resolved localhost to the LAN address|||Client phân giải localhost thành địa chỉ LAN',
          'The client used IPv4 but PostgreSQL listens on IPv6|||Client dùng IPv4 nhưng PostgreSQL lắng nghe trên IPv6',
          'The client tried IPv6 but PostgreSQL listens on IPv4|||Client thử IPv6 nhưng PostgreSQL lắng nghe trên IPv4',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Since Node 17 addresses keep the system order, and localhost lists ::1 first. Nothing listens on ::1:5432, so the kernel refuses at once (the lab reproduced ECONNREFUSED ::1:5000). Clients with address auto-selection try 127.0.0.1 next; many libraries do not. If IPv6 were disabled, ::1 would not be tried at all.|||Từ Node 17, địa chỉ giữ nguyên thứ tự của hệ thống, và localhost liệt kê ::1 trước. Không có gì nghe ở ::1:5432, nên nhân từ chối ngay (lab đã dựng lại ECONNREFUSED ::1:5000). Client có tự chọn địa chỉ sẽ thử 127.0.0.1 kế tiếp; nhiều thư viện thì không. Nếu IPv6 bị tắt, ::1 đã chẳng được thử.',
      },
      {
        question: 'The ISP’s BGP table shows `203.0.113.0/24` path `64510` and `203.0.113.0/25` path `64511`. LabFlow’s ROA says “203.0.113.0/24, origin AS64510, max /24”. What is the RPKI status of the /25, and where does traffic to 203.0.113.10 go on a network that does not validate?|||Bảng BGP của nhà mạng có `203.0.113.0/24` path `64510` và `203.0.113.0/25` path `64511`. ROA của LabFlow ghi “203.0.113.0/24, AS gốc AS64510, tối đa /24”. Trạng thái RPKI của /25 là gì, và lưu lượng tới 203.0.113.10 đi đâu trên một mạng không kiểm tra?',
        options: [
          'Valid, with traffic going to AS64510|||Valid, lưu lượng đi tới AS64510',
          'Invalid, with traffic going to AS64511|||Invalid, lưu lượng đi tới AS64511',
          'Not found, with traffic split between both ASes|||Not found, lưu lượng chia cho cả hai AS',
          'Invalid, with traffic going to AS64510|||Invalid, lưu lượng đi tới AS64510',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The ROA covers the prefix, so the status is not “not found”; the /25 has the wrong origin and is longer than /24 ⇒ invalid. Networks that validate drop it; networks that do not install it, and the more specific /25 wins for .0–.127 — the YouTube 2008 mechanism replayed in lesson 2.5. Age plays no role in route selection.|||ROA bao phủ prefix đó nên trạng thái không phải “not found”; /25 sai AS gốc và dài hơn /24 ⇒ invalid. Mạng có kiểm tra sẽ bỏ nó; mạng không kiểm tra sẽ cài nó, và /25 cụ thể hơn thắng cho .0–.127 — đúng cơ chế YouTube 2008 đã dựng lại ở bài 2.5. Tuổi của tuyến không có vai trò gì trong việc chọn tuyến.',
      },
    ],
  },
};
