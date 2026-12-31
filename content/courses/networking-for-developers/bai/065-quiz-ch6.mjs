/** Chương 6 · Quiz — 10 câu tình huống, đáp án rải đều (A×2 · B×3 · C×3 · D×2), dữ liệu từ output thật của lab TLS. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 6: TLS and certificates|||Quiz — Chương 6: TLS và chứng chỉ',
  slug: 'netdev-6-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: TLS bảo đảm gì, SNI dạng chữ, bắt tay 1-RTT, giải mã bằng SSLKEYLOGFILE, chuỗi chứng chỉ, thiếu trung gian, hết hạn (10) vs chưa hiệu lực (9), sai tên, tự ký, Cloudflare Full vs Full (strict), Heartbleed.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>Quiz — TLS and certificates</h2>
<p class="lead">Ten situations from the lab of this chapter. Most can be answered by reading an <code>openssl</code> output or a <code>curl</code> error the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can state what TLS guarantees and what it does not.</li>
<li>I can read a TLS 1.3 handshake and say what is cleartext.</li>
<li>I can follow a certificate chain and spot a missing intermediate.</li>
<li>I can diagnose expired, wrong-name, self-signed and not-yet-valid from the exact error.</li>
<li>I can explain Cloudflare Full vs Full (strict) and mTLS.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Quiz</span>
<h2>Quiz — TLS và chứng chỉ</h2>
<p class="lead">Mười tình huống từ phòng lab của chương. Phần lớn trả lời được bằng cách đọc một output <code>openssl</code> hay một lỗi <code>curl</code> theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được TLS bảo đảm gì và không.</li>
<li>Tôi đọc được một cú bắt tay TLS 1.3 và nói cái gì là chữ.</li>
<li>Tôi lần được một chuỗi chứng chỉ và nhận ra một trung gian thiếu.</li>
<li>Tôi chẩn đoán được hết hạn, sai tên, tự ký và chưa hiệu lực từ lỗi chính xác.</li>
<li>Tôi giải thích được Cloudflare Full vs Full (strict) và mTLS.</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'With ordinary HTTPS, cleartext SNI and no ECH, what can a passive network observer read directly?|||Với HTTPS thông thường, SNI dạng rõ và không có ECH, người quan sát thụ động trên mạng đọc trực tiếp được gì?',
        options: [
          'The observer sees the URL path but not the host name|||Người quan sát thấy đường dẫn URL nhưng không thấy hostname',
          'The observer sees the IP and SNI, but not the path|||Người quan sát thấy IP và SNI nhưng không thấy đường dẫn',
          'The observer sees the IP but not the SNI or path|||Người quan sát thấy IP nhưng không thấy SNI hay đường dẫn',
          'The observer sees the full URL but not the body|||Người quan sát thấy URL đầy đủ nhưng không thấy body',
        ],
        correctIndex: 1, points: 1,
        explanation: 'TLS encrypts the content (confidentiality) but the SNI in the ClientHello is cleartext, and so is the destination IP. An observer sees you visited labflow.test — the domain — but not the request or response body. So HTTPS hides the body, not the domain.|||TLS mã hoá nội dung (bí mật) nhưng SNI trong ClientHello là chữ, và IP đích cũng vậy. Người quan sát thấy bạn vào labflow.test — tên miền — nhưng không thấy thân yêu cầu hay câu trả lời. Nên HTTPS giấu thân, không giấu tên miền.',
      },
      {
        question: 'openssl s_client reports Verify return code: 0 (ok), TLSv1.3 and ALPN protocol: h2. You did not specify -verify_hostname. What does the Verify line confirm?|||openssl s_client báo Verify return code: 0 (ok), TLSv1.3 và ALPN protocol: h2. Bạn không chỉ định -verify_hostname. Dòng Verify xác nhận điều gì?',
        options: [
          'The session keys were kept confidential|||Khoá phiên được giữ bí mật',
          'The server supports HTTP/2 over TLS 1.3|||Máy chủ hỗ trợ HTTP/2 qua TLS 1.3',
          'The certificate chain passed trust checks|||Chuỗi chứng chỉ qua kiểm tra độ tin cậy',
          'The certificate matches the requested host name|||Chứng chỉ khớp hostname được yêu cầu',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The verification result covers the chain back to a trusted authority. ALPN reports the negotiated protocol. Checking that the certificate names the intended host also requires a hostname check, such as -verify_hostname.|||Kết quả xác minh cho biết chuỗi chứng chỉ dẫn tới CA được tin cậy. ALPN cho biết giao thức đã thương lượng. Để kiểm tra tên trên chứng chỉ có khớp host cần truy cập, phải kiểm tra hostname, chẳng hạn với -verify_hostname.',
      },
      {
        question: 'In the lab, your own test browser supports SSLKEYLOGFILE. How can you inspect its captured TLS 1.3 HTTP traffic while retaining certificate checks?|||Trong lab, trình duyệt thử nghiệm của bạn hỗ trợ SSLKEYLOGFILE. Làm sao xem HTTP trong bản bắt gói TLS 1.3 của trình duyệt này mà vẫn kiểm tra chứng chỉ?',
        options: [
          'Load the test browser’s TLS key log in Wireshark|||Nạp nhật ký khoá TLS của trình duyệt thử nghiệm vào Wireshark',
          'Run curl -k to make tcpdump decode the HTTP body|||Chạy curl -k để tcpdump giải mã body HTTP',
          'Load the server’s public certificate in Wireshark|||Nạp chứng chỉ công khai của máy chủ vào Wireshark',
          'Filter packets by the HTTPS port in tcpdump|||Lọc gói theo cổng HTTPS trong tcpdump',
        ],
        correctIndex: 0, points: 1,
        explanation: 'curl and browsers write per-session keys to the file named in SSLKEYLOGFILE; feeding that to Wireshark decrypts your own traffic to readable GET/200 — exactly what the lab showed. curl -k and disabling TLS change what you are testing and remove security; they do not let you read the real exchange safely.|||curl và trình duyệt ghi khoá theo phiên ra tệp đặt tên trong SSLKEYLOGFILE; đưa nó cho Wireshark giải mã lưu lượng của chính bạn thành GET/200 đọc được — đúng cái lab cho thấy. curl -k và tắt TLS đổi thứ bạn đang thử và bỏ bảo mật; chúng không cho bạn đọc trao đổi thật một cách an toàn.',
      },
      {
        question: 'A client trusts Root. openssl s_client -showcerts lists only the leaf and intermediate certificates. Where does the client obtain the trusted root?|||Client tin cậy Root. openssl s_client -showcerts chỉ liệt kê chứng chỉ lá và trung gian. Client lấy chứng chỉ gốc tin cậy từ đâu?',
        options: [
          'In the server’s leaf certificate|||Trong chứng chỉ lá của máy chủ',
          'In a third certificate sent by the server|||Trong chứng chỉ thứ ba máy chủ gửi',
          'In the client’s trust store|||Trong kho chứng chỉ tin cậy của client',
          'In the intermediate certificate’s SAN|||Trong SAN của chứng chỉ trung gian',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A correctly configured server sends the leaf and the intermediate but NOT the root — the client already has the root in its trust store and walks up to it. Sending the root is unnecessary; a two-cert chain here is exactly right.|||Một máy chủ cấu hình đúng gửi lá và trung gian nhưng KHÔNG gửi gốc — client đã có gốc trong kho tin cậy và lần lên tới nó. Gửi gốc là thừa; một chuỗi hai chứng chỉ ở đây là đúng.',
      },
      {
        question: 'A new HTTPS deploy works in Chrome but curl, the mobile app and the uptime monitor all fail with “unable to get local issuer certificate”. Cause?|||Một bản deploy HTTPS mới chạy trong Chrome nhưng curl, app di động và hệ giám sát đều hỏng với “unable to get local issuer certificate”. Nguyên nhân?',
        options: [
          'The server sent a certificate with an expired leaf|||Máy chủ gửi chuỗi có chứng chỉ lá hết hạn',
          'The server used the wrong host name in the SAN|||Máy chủ dùng sai hostname trong SAN',
          'The server selected an unsupported TLS version|||Máy chủ chọn phiên bản TLS không được hỗ trợ',
          'The server omitted an intermediate certificate from the chain|||Máy chủ thiếu chứng chỉ trung gian trong chuỗi',
        ],
        correctIndex: 3, points: 1,
        explanation: '“Unable to get local issuer” is the missing-intermediate signature. Chrome hides it by fetching the intermediate via the leaf’s AIA URL; curl, Java and old Android do not, so they fail. Fix: serve the full chain (leaf + intermediate). It is not expiry, DNS or the clock.|||“Unable to get local issuer” là dấu hiệu thiếu trung gian. Chrome che nó bằng cách lấy trung gian qua URL AIA của lá; curl, Java và Android cũ thì không, nên hỏng. Sửa: phục vụ chuỗi đầy đủ (lá + trung gian). Không phải hết hạn, DNS hay đồng hồ.',
      },
      {
        question: 'The certificate is valid today on a correctly timed machine. A second client gets certificate is not yet valid (9) for that same certificate. What explains this?|||Chứng chỉ hợp lệ hôm nay trên máy đặt đúng giờ. Client thứ hai gặp certificate is not yet valid (9) với cùng chứng chỉ. Vì sao?',
        options: [
          'The client clock is ahead of real time|||Đồng hồ client chạy trước giờ thực',
          'The issuing CA revoked the certificate|||CA cấp chứng chỉ đã thu hồi chứng chỉ đó',
          'The client clock is behind real time|||Đồng hồ client chạy chậm hơn giờ thực',
          'The certificate lacks the requested host name|||Chứng chỉ thiếu hostname được yêu cầu',
        ],
        correctIndex: 2, points: 1,
        explanation: '“Not yet valid” means notBefore is in the future from the client’s point of view — which almost always means the client’s clock is set in the past, not that the certificate is bad. The fix is NTP, not a new certificate. (Expired, code 10, is the past-side twin.)|||“Not yet valid” nghĩa là notBefore ở tương lai theo góc nhìn của client — mà gần như luôn nghĩa là đồng hồ client đặt về quá khứ, không phải chứng chỉ tồi. Sửa là NTP, không phải một chứng chỉ mới. (Hết hạn, mã 10, là cặp sinh đôi phía quá khứ.)',
      },
      {
        question: 'Both devices use the same corporate proxy and see its replacement certificate. Only the phone reports self-signed certificate. Why?|||Cả hai thiết bị dùng cùng proxy công ty và nhận chứng chỉ thay thế do proxy cấp. Chỉ điện thoại báo self-signed certificate. Vì sao?',
        options: [
          'The laptop accepts a different TLS cipher suite|||Laptop chấp nhận bộ mã TLS khác',
          'The phone uses a different DNS search suffix|||Điện thoại dùng hậu tố tìm kiếm DNS khác',
          'The phone rejects the site’s expired certificate|||Điện thoại từ chối chứng chỉ hết hạn của site',
          'The laptop trusts the proxy’s private CA|||Laptop tin cậy CA riêng của proxy',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A TLS-inspecting proxy or antivirus re-signs every certificate with its own root, which is installed in the company laptop’s trust store. A device without that root — the personal phone — sees every site as self-signed. This is a trust-store difference, a classic “works here, fails there”.|||Một proxy hay antivirus soi TLS ký lại mọi chứng chỉ bằng gốc của nó, được cài trong kho tin cậy của laptop công ty. Một thiết bị không có gốc đó — điện thoại cá nhân — thấy mọi site là tự ký. Đây là khác biệt kho tin cậy, một “chạy đây, hỏng đó” kinh điển.',
      },
      {
        question: 'Cloudflare sits in front of your origin in “Full” (not “Full (strict)”) mode. What is the risk?|||Cloudflare đứng trước origin của bạn ở chế độ “Full” (không phải “Full (strict)”). Rủi ro là gì?',
        options: [
          'The edge encrypts traffic without verifying the origin certificate|||Edge mã hoá lưu lượng nhưng không xác minh chứng chỉ origin',
          'The edge verifies the origin certificate but uses HTTP for visitors|||Edge xác minh chứng chỉ origin nhưng dùng HTTP với khách',
          'The edge requires a trusted certificate but ignores its expiry date|||Edge yêu cầu chứng chỉ tin cậy nhưng bỏ qua ngày hết hạn',
          'The edge sends plain HTTP to the origin even when it supports TLS|||Edge gửi HTTP thuần tới origin ngay cả khi origin hỗ trợ TLS',
        ],
        correctIndex: 0, points: 1,
        explanation: '“Full” encrypts the Cloudflare→origin hop but accepts any origin certificate (even self-signed), so an attacker between Cloudflare and the origin could impersonate it undetected. Only “Full (strict)” both encrypts AND verifies. The browser→Cloudflare hop is separate and still encrypted.|||“Full” mã hoá chặng Cloudflare→origin nhưng chấp nhận bất kỳ chứng chỉ origin nào (kể cả tự ký), nên một kẻ tấn công giữa Cloudflare và origin có thể giả nó mà không bị phát hiện. Chỉ “Full (strict)” vừa mã hoá VỪA kiểm. Chặng trình duyệt→Cloudflare là riêng và vẫn mã hoá.',
      },
      {
        question: 'An internal service “requires a client certificate”. A caller with no cert gets a TLS error and no HTTP response at all. What is this?|||Một dịch vụ nội bộ “yêu cầu chứng chỉ client”. Một bên gọi không chứng chỉ nhận một lỗi TLS và không câu trả lời HTTP nào. Đây là gì?',
        options: [
          'HTTP authentication after the first request|||Xác thực HTTP sau request đầu tiên',
          'Mutual TLS authentication during the handshake|||Xác thực TLS hai chiều lúc bắt tay',
          'Rate limiting at the reverse proxy before routing|||Giới hạn tần suất ở reverse proxy trước khi định tuyến',
          'Server authentication with a public CA certificate|||Xác thực máy chủ bằng chứng chỉ CA công cộng',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Mutual TLS rejects a client with no (or an invalid) certificate during the TLS handshake, before the HTTP layer — so you get a TLS error and no HTTP status at all, not a 401 (which is an HTTP-level response). It is common for service-to-service auth.|||TLS hai chiều từ chối một client không (hoặc không hợp lệ) chứng chỉ trong cú bắt tay TLS, trước tầng HTTP — nên bạn nhận một lỗi TLS và không mã trạng thái HTTP nào, không phải 401 (một câu trả lời ở mức HTTP). Nó phổ biến cho xác thực dịch vụ-tới-dịch vụ.',
      },
      {
        question: 'Heartbleed (2014) leaked private keys from servers. What did it teach about TLS?|||Heartbleed (2014) làm rò khoá riêng từ máy chủ. Nó dạy gì về TLS?',
        options: [
          'TLS 1.3 exposed keys through its handshake design|||Thiết kế bắt tay TLS 1.3 làm lộ khoá',
          'A library bug can expose secrets despite TLS|||Lỗi thư viện có thể làm lộ bí mật dù dùng TLS',
          'Expired certificates let clients read server memory|||Chứng chỉ hết hạn cho phép client đọc bộ nhớ máy chủ',
          'Weak cipher selection was the cause of the leak|||Chọn bộ mã yếu là nguyên nhân làm lộ dữ liệu',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Heartbleed was a bug in OpenSSL, not in the TLS protocol: a missing bounds check leaked memory. The lesson is that the protocol being sound does not protect you from a vulnerable implementation — keep your TLS library updated and prefer TLS 1.3, which removed many sharp edges.|||Heartbleed là một lỗi trong OpenSSL, không phải trong giao thức TLS: một phép kiểm biên bị thiếu làm rò bộ nhớ. Bài học là giao thức vững không bảo vệ bạn khỏi một hiện thực dễ tổn thương — giữ thư viện TLS cập nhật và ưu tiên TLS 1.3, thứ đã bỏ nhiều cạnh sắc.',
      },
    ],
  },
};
