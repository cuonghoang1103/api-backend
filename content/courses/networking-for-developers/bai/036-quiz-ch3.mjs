/** Chương 3 · Quiz — 10 câu tình huống, đáp án rải đều (A×2 · B×3 · C×3 · D×2), dữ liệu từ output thật của lab DNS. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 3: DNS in depth|||Quiz — Chương 3: DNS tới tận gốc',
  slug: 'netdev-3-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: cờ aa, search/ndots kiểu Kubernetes, /etc/hosts và getent, CNAME ở đỉnh tên miền, quên tăng serial, hạ TTL đúng thứ tự, cache âm, cache DNS của Java, GeoDNS nhìn resolver, chữ ký DNSSEC hết hạn.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Quiz — DNS in depth</h2>
<p class="lead">Ten situations from the DNS lab of this chapter. Most can be answered by reading an output the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can follow a name from the root with <code>dig +trace</code> or <code>+norecurse</code>, and tell a referral from an authoritative answer.</li>
<li>I know why <code>getent</code> and <code>dig</code> can disagree, and what <code>ndots</code> does.</li>
<li>I can write A/CNAME/MX/TXT/SRV/CAA records, avoid an apex CNAME, and bump the SOA serial.</li>
<li>I can plan a record change with TTLs, and explain negative caching and the Java/Node DNS caches.</li>
<li>I can explain anycast, GeoDNS and round-robin DNS, and diagnose a DNSSEC SERVFAIL with +cd and EDE.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Quiz</span>
<h2>Quiz — DNS tới tận gốc</h2>
<p class="lead">Mười tình huống lấy từ phòng lab DNS của chương. Phần lớn trả lời được bằng cách đọc một output theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi lần được một cái tên từ gốc bằng <code>dig +trace</code> hoặc <code>+norecurse</code>, và phân biệt được lời giới thiệu với câu trả lời có thẩm quyền.</li>
<li>Tôi biết vì sao <code>getent</code> và <code>dig</code> có thể khác nhau, và <code>ndots</code> làm gì.</li>
<li>Tôi viết được bản ghi A/CNAME/MX/TXT/SRV/CAA, tránh CNAME ở đỉnh, và tăng serial SOA.</li>
<li>Tôi lên kế hoạch đổi bản ghi theo TTL được, và giải thích được cache âm cùng cache DNS của Java/Node.</li>
<li>Tôi giải thích được anycast, GeoDNS và DNS round-robin, và chẩn đoán được SERVFAIL do DNSSEC bằng +cd và EDE.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'You ask `www.labflow.test` twice through the ISP resolver, then once with `dig @203.0.113.53 +norecurse`. Only the last answer carries the flag `aa`. Why?|||Bạn hỏi `www.labflow.test` hai lần qua resolver nhà mạng, rồi một lần bằng `dig @203.0.113.53 +norecurse`. Chỉ câu trả lời cuối có cờ `aa`. Vì sao?',
        options: [
          'The last server validated the DNSSEC signatures|||Máy chủ cuối xác minh chữ ký DNSSEC',
          'The last server is authoritative for the queried zone|||Máy chủ cuối có thẩm quyền với zone được hỏi',
          'The last server returned a freshly cached record|||Máy chủ cuối trả về bản ghi vừa lưu cache',
          'The last server answered a query sent over TCP|||Máy chủ cuối trả lời truy vấn gửi qua TCP',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The resolver walked root → TLD → LabFlow once and caches the result (13 ms, then 0 ms); its replies carry rd ra (and ad), never aa. The authoritative server answers from its own zone, so it sets aa. DNSSEC validation is the ad flag, the tempting confusion; transport has nothing to do with aa.|||Resolver đi gốc → TLD → LabFlow một lần rồi cache kết quả (13 ms, rồi 0 ms); câu trả lời của nó có rd ra (và ad), không bao giờ có aa. Máy chủ authoritative trả lời từ vùng của chính nó nên bật aa. Kiểm DNSSEC là cờ ad — chỗ dễ nhầm; còn giao thức vận chuyển không liên quan gì tới aa.',
      },
      {
        question: 'A pod in Kubernetes has `search default.svc.cluster.local svc.cluster.local cluster.local` and `options ndots:5`. The app looks up `api.stripe.com` (IPv4 only). How many NXDOMAIN lookups happen before the real name is asked?|||Một pod trong Kubernetes có `search default.svc.cluster.local svc.cluster.local cluster.local` và `options ndots:5`. Ứng dụng tra `api.stripe.com` (chỉ IPv4). Có bao nhiêu lần tra NXDOMAIN trước khi tên thật được hỏi?',
        options: [
          '0 lookups|||0 lượt tra cứu',
          '1 lookup|||1 lượt tra cứu',
          '3 lookups|||3 lượt tra cứu',
          '5 lookups|||5 lượt tra cứu',
        ],
        correctIndex: 2, points: 1,
        explanation: 'api.stripe.com has 2 dots, fewer than ndots 5, so the stub tries it with each search domain first — api.stripe.com.default.svc.cluster.local, …svc.cluster.local, …cluster.local — and only then as itself, exactly like labflow.cdn.test.labflow.test in lesson 3.1. Writing api.stripe.com. with a final dot skips the list. ndots is a threshold, not a count of attempts.|||api.stripe.com có 2 dấu chấm, ít hơn ndots 5, nên stub thử ghép từng tên miền search trước — api.stripe.com.default.svc.cluster.local, …svc.cluster.local, …cluster.local — rồi mới tới chính nó, y như labflow.cdn.test.labflow.test ở bài 3.1. Viết api.stripe.com. có dấu chấm cuối thì bỏ qua danh sách. ndots là ngưỡng, không phải số lần thử.',
      },
      {
        question: 'On a server, `dig +short labflow.test` prints `203.0.113.10` but `curl http://labflow.test/` reaches `203.0.113.11`. What do you check first?|||Trên một máy, `dig +short labflow.test` in `203.0.113.10` nhưng `curl http://labflow.test/` lại tới `203.0.113.11`. Bạn kiểm gì trước?',
        options: [
          'The result of getent ahosts and /etc/hosts|||Kết quả getent ahosts và tệp /etc/hosts',
          'The TTL and cached result on the DNS resolver|||TTL và kết quả đã lưu trên DNS resolver',
          'The zone’s DNSSEC signatures and trust chain|||Chữ ký DNSSEC và chuỗi tin cậy của zone',
          'The A record’s TTL on the authoritative server|||TTL bản ghi A trên máy chủ có thẩm quyền',
        ],
        correctIndex: 0, points: 1,
        explanation: 'dig speaks DNS directly; curl, browsers and Node’s dns.lookup call getaddrinfo, which follows nsswitch “files dns”. A forgotten /etc/hosts line (or extra_hosts in compose) gives exactly this split — lesson 3.1. A stale resolver cache would affect dig too, since dig asks the same resolver.|||dig nói DNS trực tiếp; curl, trình duyệt và dns.lookup của Node gọi getaddrinfo, thứ làm theo nsswitch “files dns”. Một dòng /etc/hosts bị quên (hoặc extra_hosts trong compose) cho đúng sự chênh này — bài 3.1. Cache cũ của resolver thì dig cũng bị theo, vì dig hỏi cùng resolver đó.',
      },
      {
        question: 'In a BIND zone with SOA and NS records, what happens if you add @ IN CNAME labflow.cdn.test. at the apex?|||Trong zone BIND có bản ghi SOA và NS, chuyện gì xảy ra khi thêm @ IN CNAME labflow.cdn.test. ở apex?',
        options: [
          'The apex resolves to the CDN and keeps its NS records|||Apex trỏ tới CDN và giữ các bản ghi NS',
          'The zone loads but mail delivery stops at the apex|||Zone nạp được nhưng thư gửi tới apex bị lỗi',
          'The apex keeps its records and www follows the CDN|||Apex giữ bản ghi cũ còn www trỏ tới CDN',
          'The zone fails to load due to conflicting records|||Zone không nạp được vì các bản ghi xung đột',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A CNAME means “this name has no data of its own”, so it cannot coexist with any other record — and the apex always has SOA and NS. named-checkzone refused the whole zone in lesson 3.2, not just the apex. Providers publish the CDN’s addresses as A/AAAA at the apex (flattening/ALIAS).|||CNAME nghĩa là “tên này không có dữ liệu riêng”, nên nó không đứng chung được với bản ghi nào khác — mà đỉnh luôn có SOA và NS. named-checkzone từ chối cả vùng ở bài 3.2, không chỉ riêng đỉnh. Nhà cung cấp công bố địa chỉ của CDN dưới dạng A/AAAA ở đỉnh (flattening/ALIAS).',
      },
      {
        question: 'After a change on ns1, `dig +short @ns1 api.labflow.test` gives `.11`, `@ns2` gives `.10`, and both report SOA serial `2026110101`. Users get one or the other. Fix?|||Sau một lần sửa trên ns1, `dig +short @ns1 api.labflow.test` ra `.11`, `@ns2` ra `.10`, và cả hai báo serial SOA `2026110101`. Người dùng nhận câu này hoặc câu kia. Sửa thế nào?',
        options: [
          'Restart ns2 without changing the zone serial|||Restart ns2 mà không đổi serial của zone',
          'Increase the SOA serial on ns1 and reload the zone|||Tăng SOA serial trên ns1 rồi nạp lại zone',
          'Lower the TTL of api without changing the serial|||Giảm TTL của api mà giữ nguyên serial',
          'Flush the cache of the ISP’s recursive resolver|||Xoá cache của recursive resolver bên ISP',
        ],
        correctIndex: 1, points: 1,
        explanation: 'A secondary copies the zone only when the primary’s serial is larger. With the same serial ns2 keeps the old data forever (until expire). In lesson 3.2 bumping to 2026110102 produced a NOTIFY and a transfer in 2 ms. Restarting ns2 reloads its own old copy; flushing a resolver just picks the wrong server again later.|||Máy phụ chỉ chép vùng khi serial của máy chính lớn hơn. Cùng serial thì ns2 giữ dữ liệu cũ mãi (tới khi hết expire). Ở bài 3.2, tăng lên 2026110102 sinh ra NOTIFY và một lần chép trong 2 ms. Khởi động lại ns2 chỉ nạp lại bản cũ của nó; xoá cache resolver thì lần sau nó vẫn có thể hỏi trúng máy sai.',
      },
      {
        question: 'A record has TTL 3600. At 10:00 you lower it to 60; at 10:05 you change the IP. A resolver fetched the record at 9:59. Until about when may its users still get the old IP?|||Một bản ghi có TTL 3600. Lúc 10:00 bạn hạ xuống 60; lúc 10:05 bạn đổi IP. Một resolver đã lấy bản ghi lúc 9:59. Người dùng của nó có thể vẫn nhận IP cũ tới khoảng mấy giờ?',
        options: [
          'About 10:06|||Khoảng 10:06',
          'About 10:05|||Khoảng 10:05',
          'About 10:59|||Khoảng 10:59',
          'About 11:05|||Khoảng 11:05',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Caches count down the TTL they received and never re-ask before it ends; lowering the TTL on the server does not reach a copy fetched earlier. We measured exactly this: IP changed at 16:11:02, old address served until 16:12:47 (the rest of the old 120 s). Lower the TTL, wait the old TTL, then change.|||Cache đếm ngược TTL nó đã nhận và không hỏi lại trước khi hết; hạ TTL trên máy chủ không chạm tới bản đã lấy trước đó. Ta đã đo đúng điều này: đổi IP lúc 16:11:02, địa chỉ cũ còn được trả tới 16:12:47 (phần còn lại của 120 s cũ). Hạ TTL, chờ hết TTL cũ, rồi mới đổi.',
      },
      {
        question: 'The SOA of a zone is `… 3600 IN SOA … 2026110101 3600 600 1209600 300`. A monitoring probe asked `new.labflow.test` before you created it. For how long can a resolver keep answering NXDOMAIN?|||SOA của một vùng là `… 3600 IN SOA … 2026110101 3600 600 1209600 300`. Một đầu dò giám sát đã hỏi `new.labflow.test` trước khi bạn tạo nó. Resolver có thể tiếp tục trả NXDOMAIN bao lâu?',
        options: [
          '300 s|||300 s',
          '3600 s|||3600 s',
          '600 s|||600 s',
          '0 s|||0 s',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Negative caching uses the smaller of the SOA record TTL and its minimum field. Here min(3600, 300) is 300 seconds, even if the new name appears on the authoritative server sooner.|||Cache kết quả âm dùng giá trị nhỏ hơn giữa TTL bản ghi SOA và trường minimum. Ở đây min(3600, 300) là 300 giây, dù tên mới xuất hiện trên máy chủ có thẩm quyền sớm hơn.',
      },
      {
        question: 'A service moved to a new IP. The DNS TTL is 60 s, the Node services switched within a minute, but one Java service kept calling the old IP until it was restarted the next day. Most likely cause?|||Một dịch vụ chuyển sang IP mới. TTL DNS là 60 s, các dịch vụ Node đã đổi trong vòng một phút, nhưng một dịch vụ Java vẫn gọi IP cũ tới khi được khởi động lại hôm sau. Nguyên nhân nhiều khả năng nhất?',
        options: [
          'The Java service cached the DNS record for 60 seconds|||Dịch vụ Java lưu bản ghi DNS trong 60 giây',
          'The shared resolver ignored the TTL for all clients|||Resolver dùng chung bỏ qua TTL cho mọi client',
          'The Node services cached the address longer than Java|||Dịch vụ Node lưu địa chỉ lâu hơn Java',
          'The JVM cached the old address until the service restarted|||JVM lưu địa chỉ cũ đến khi dịch vụ khởi động lại',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The JVM caches lookups itself — 30 s by default without a security manager (DEFAULT_POSITIVE = 30; in lesson 3.3 it asked the network once for five lookups). Set to -1 it never asks again. Node has no DNS cache at all (it asked five times), which is why it followed the change.|||JVM tự cache các lần tra — mặc định 30 s khi không có security manager (DEFAULT_POSITIVE = 30; ở bài 3.3 nó chỉ ra mạng một lần cho năm lần tra). Đặt -1 thì nó không bao giờ hỏi lại. Node hoàn toàn không có cache DNS (nó hỏi năm lần), vì thế nó theo kịp thay đổi.',
      },
      {
        question: 'Users in Hanoi sometimes download images from the CDN’s Singapore edge. The CDN uses GeoDNS. Which explanation fits what the lab showed?|||Người dùng ở Hà Nội thỉnh thoảng tải ảnh từ máy biên Singapore của CDN. CDN dùng GeoDNS. Giải thích nào khớp với điều lab đã cho thấy?',
        options: [
          'The CDN uses Wi-Fi speed as the location signal|||CDN dùng tốc độ Wi-Fi để xác định vị trí',
          'The resolver appears to be in Singapore|||Resolver có vẻ nằm ở Singapore',
          'The CDN chooses the edge with the oldest cached image|||CDN chọn edge lưu ảnh trong cache lâu nhất',
          'The resolver chooses the edge by DNSSEC key length|||Resolver chọn edge theo độ dài khoá DNSSEC',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The CDN’s name server only talks to resolvers. When pop1 was withdrawn, the laptop in Vietnam silently used pop2 in Singapore and got the Singapore edge (203.0.113.11). ECS could pass part of the user’s address, but 1.1.1.1 deliberately does not send it.|||Máy chủ tên của CDN chỉ nói chuyện với resolver. Khi pop1 bị rút, laptop ở Việt Nam lặng lẽ dùng pop2 ở Singapore và nhận máy biên Singapore (203.0.113.11). ECS có thể gửi một phần địa chỉ người dùng, nhưng 1.1.1.1 cố ý không gửi.',
      },
      {
        question: '`dig labflow.test` returns `SERVFAIL` with `EDE: 7 (Signature Expired)`; `dig +cd labflow.test` returns `203.0.113.10`; both name servers answer normally. What is wrong and what fixes it?|||`dig labflow.test` trả `SERVFAIL` kèm `EDE: 7 (Signature Expired)`; `dig +cd labflow.test` trả `203.0.113.10`; cả hai máy chủ tên trả lời bình thường. Hỏng gì và sửa ra sao?',
        options: [
          'The web server stopped. Restart the HTTP service.|||Máy chủ web dừng. Khởi động lại dịch vụ HTTP.',
          'The A record disappeared. Add it to the zone again.|||Bản ghi A biến mất. Thêm lại bản ghi vào zone.',
          'The DNSSEC signatures expired. Sign the zone again.|||Chữ ký DNSSEC hết hạn. Ký lại zone.',
          'The TTL is too long. Lower it on both name servers.|||TTL quá dài. Giảm TTL trên cả hai máy chủ DNS.',
        ],
        correctIndex: 2, points: 1,
        explanation: 'Works with +cd (checking disabled), fails without ⇒ DNSSEC; EDE 7 names the reason. Re-signing fixed the zone in lesson 3.5, but the resolver still returned SERVFAIL until its val-bogus-ttl (60 s) passed or flush_bogus was run. The data and servers were fine all along.|||Chạy với +cd (tắt kiểm), hỏng khi không có ⇒ DNSSEC; EDE 7 gọi tên lý do. Ký lại đã sửa được vùng ở bài 3.5, nhưng resolver vẫn trả SERVFAIL tới khi hết val-bogus-ttl (60 s) hoặc chạy flush_bogus. Dữ liệu và máy chủ lúc nào cũng ổn.',
      },
    ],
  },
};
