/**
 * 11.5 — Kiểm tra Chương 11 (soạn 25/11/2026, agent trên Mac tiếp quản fsp). BÀI THÊM (không có trong khung), slug mới fp-11-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 11.1–11.4 (VPS mô phỏng Ubuntu 24.04, Pebble + certbot, deploy.sh R1–R7).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '11.5 — Chapter 11 quiz|||11.5 — Kiểm tra Chương 11',
  slug: 'fp-11-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống từ chính lần đưa ChiaSe lên VPS: drop-in sshd thua 50-cloud-init.conf, cổng Docker đi vòng ufw, nhóm docker ngang root, chứng chỉ chưa có thì nginx -t đỏ, certbot --dry-run gọi staging, TRUST_PROXY thiếu/thừa một lớp, CSP biến mất vì một add_header, lùi bản mà POST 500, migration Prisma hỏng giữa chừng để lại cột thừa, và báo cáo dọn token đếm trên ảnh chụp trước khi xoá.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Check</span>
<h2>Check what stuck — and close the course</h2>
<p class="lead">Ten situations taken from what actually happened while ChiaSe went to production. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>Password login to my server is refused, verified with <code>sshd -T</code> and a real attempt from outside.</li>
<li>From another machine, only 22, 80 and 443 answer.</li>
<li><code>/api/</code> and <code>/ban.txt</code> report the SHA that <code>~/chiase/.ban-dang-chay</code> says is deployed.</li>
<li>I have seen my deploy roll itself back, and I have restored a backup on purpose.</li>
<li>Checkpoint 11 passes every criterion.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì — và khép lại khoá học</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi đưa ChiaSe lên production. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Máy chủ của tôi từ chối đăng nhập bằng mật khẩu, đã kiểm bằng <code>sshd -T</code> và một lần thử thật từ bên ngoài.</li>
<li>Từ một máy khác, chỉ 22, 80 và 443 trả lời.</li>
<li><code>/api/</code> và <code>/ban.txt</code> khai đúng SHA mà <code>~/chiase/.ban-dang-chay</code> ghi là đang deploy.</li>
<li>Tôi đã thấy lần deploy của mình tự lùi, và đã cố ý phục hồi một bản sao lưu.</li>
<li>Checkpoint 11 đạt mọi tiêu chí.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      q('You wrote PasswordAuthentication no into /etc/ssh/sshd_config.d/70-chiase.conf. sshd -t passed, the reload passed, and a password still logs in. sshd -T says passwordauthentication yes. Why?|||Bạn ghi PasswordAuthentication no vào /etc/ssh/sshd_config.d/70-chiase.conf. sshd -t qua, reload qua, mà mật khẩu vẫn vào được. sshd -T báo passwordauthentication yes. Vì sao?',
        ['The new setting requires a full reboot|||Cấu hình mới cần khởi động lại máy',
         'The first setting in 50-cloud-init.conf wins|||Cấu hình đầu tiên ở 50-cloud-init.conf thắng',
         'The drop-in needs a separate Include directive|||Tệp cấu hình phụ cần chỉ thị Include riêng',
         'The key must be lowercase to take effect|||Khoá phải viết thường mới có hiệu lực'],
        1,
        'EN: Half of the file worked (kbdinteractiveauthentication no — nobody else set it), half did not: the fingerprint of an ordering conflict. Renaming to 01-chiase.conf fixed it. Verify with sshd -T and a real attempt, never with cat.|||VI: Nửa tệp có hiệu lực (kbdinteractiveauthentication no — không ai khác khai), nửa không: dấu vân tay của va chạm thứ tự. Đổi tên thành 01-chiase.conf là xong. Nghiệm thu bằng sshd -T và một lần thử thật, không bao giờ bằng cat.'),
      q('In the lab’s Docker and UFW setup, why was the published port 5432 reachable despite the INPUT policy?|||Trong cấu hình Docker và UFW của lab, vì sao cổng 5432 đã công bố vẫn truy cập được dù có luật INPUT?',
        ['UFW is disabled so every service is accessible|||UFW bị tắt nên mọi dịch vụ đều truy cập được',
         'Postgres opens its own firewall rule on startup|||Postgres tự mở luật tường lửa khi khởi động',
         'Docker forwards published traffic outside INPUT|||Docker chuyển tiếp lưu lượng cổng công bố ngoài INPUT',
         'The readiness probe bypasses password checks|||Phép kiểm sẵn sàng bỏ qua kiểm tra mật khẩu'],
        2,
        'EN: ufw was working (8080 timed out). Docker\'s docs: published ports "bypass your firewall rules". Fix: -p 127.0.0.1:5432:5432 or no -p at all; DOCKER-USER chain if you really must filter.|||VI: ufw có chạy (8080 bị treo tới hết giờ). Tài liệu Docker: cổng công bố "bypass your firewall rules". Sửa: -p 127.0.0.1:5432:5432 hoặc bỏ hẳn -p; chuỗi DOCKER-USER nếu thật sự cần lọc.'),
      q('In the lab’s rootful Docker setup, what privilege does membership in the docker group grant?|||Trong lab dùng Docker chạy bằng root, thành viên nhóm docker có quyền gì?',
        ['Manage only containers created by that user|||Chỉ quản lý container do tài khoản đó tạo',
         'Mount files only from the user’s home directory|||Chỉ gắn tệp từ thư mục riêng của tài khoản',
         'Run containers without access to host files|||Chạy container mà không truy cập tệp máy chủ',
         'Obtain root-equivalent access on the host|||Có quyền tương đương root trên máy chủ'],
        3,
        'EN: Control of the Docker daemon is root on the host ("only trusted users should be allowed to control your Docker daemon"). Guard deployer\'s key like root\'s; never mount docker.sock into an app container.|||VI: Điều khiển Docker daemon là root trên máy ("only trusted users should be allowed to control your Docker daemon"). Giữ khoá của deployer như khoá root; không bao giờ gắn docker.sock vào container ứng dụng.'),
      q('First setup: nginx -t fails with "cannot load certificate … fullchain.pem: No such file". You need Nginx running for certbot\'s http-01 challenge. What is the clean way out?|||Lần dựng đầu: nginx -t hỏng vì "cannot load certificate … fullchain.pem: No such file". Muốn certbot chạy http-01 thì cần Nginx đang chạy. Lối ra gọn gàng là gì?',
        ['Serve the challenge over HTTP and issue with --webroot|||Phục vụ challenge qua HTTP rồi cấp bằng --webroot',
         'Remove ssl_certificate and let Nginx generate the key|||Bỏ ssl_certificate rồi để Nginx tự sinh khoá',
         'Use a self-signed certificate for the public site|||Dùng chứng chỉ tự ký cho trang công khai',
         'Open port 443 before loading the unchanged config|||Mở cổng 443 trước khi nạp cấu hình hiện có'],
        0,
        'EN: The CA connects to the NAME on port 80 and fetches the token certbot wrote into the webroot (Pebble\'s log showed exactly that). Port 80 stays open afterwards for renewals, even though users are redirected.|||VI: CA nối tới cái TÊN ở cổng 80 và lấy mã certbot đã ghi vào webroot (log của Pebble cho thấy đúng vậy). Sau đó cổng 80 vẫn phải mở cho các lần gia hạn, dù người dùng đều bị chuyển hướng.'),
      q('In the lab, why did certbot renew --dry-run reject chiase.test after the local ACME server issued a certificate?|||Trong lab, vì sao certbot renew --dry-run từ chối chiase.test sau khi máy chủ ACME cục bộ đã cấp chứng chỉ?',
        ['The certificate was too new for renewal|||Chứng chỉ quá mới để gia hạn',
         'The dry run used Let’s Encrypt staging|||Lượt thử dùng staging của Let’s Encrypt',
         'The local ACME server forbids renewals|||Máy chủ ACME cục bộ cấm gia hạn',
         'The configured webroot directory was deleted|||Thư mục webroot đã cấu hình bị xoá'],
        1,
        'EN: The log showed acme-staging-v02.api.letsencrypt.org. On a real domain the dry run passes. Also measured: a renewal without a terminal sleeps a random delay first (392 s) — use --no-random-sleep-on-renew when you run it by hand, and --deploy-hook "nginx -s reload" so Nginx loads the new file.|||VI: Log ghi acme-staging-v02.api.letsencrypt.org. Với tên miền thật thì dry run qua. Đo thêm: gia hạn không có terminal ngủ ngẫu nhiên trước (392 giây) — chạy tay thì dùng --no-random-sleep-on-renew, và --deploy-hook "nginx -s reload" để Nginx nạp tệp mới.'),
      q('Requests pass VPS Nginx ⇒ web-image Nginx ⇒ API. With TRUST_PROXY: 1, an attacker makes 11 wrong logins; then a real user on another network logs in with the right password. What does the user get, and why?|||Request đi qua Nginx của VPS ⇒ Nginx của ảnh web ⇒ API. Với TRUST_PROXY: 1, kẻ tấn công đăng nhập sai 11 lần; rồi một người dùng thật ở mạng khác đăng nhập đúng mật khẩu. Người dùng nhận gì, và vì sao?',
        ['200 because the limiter tracks each account|||200 vì bộ giới hạn theo dõi từng tài khoản',
         '401 because the attack changed the password|||401 vì cuộc tấn công đã đổi mật khẩu',
         '429 because both users share the outer proxy IP|||429 vì cả hai người dùng chung IP proxy ngoài',
         '502 because the inner proxy drops the request|||502 vì proxy bên trong bỏ request'],
        2,
        'EN: Measured: TRUST_PROXY 2 ⇒ attacker 429, user 200; 1 ⇒ user 429; 3 ⇒ the attacker forges X-Forwarded-For per request and never sees 429. Count the hops, then prove the count.|||VI: Đã đo: TRUST_PROXY 2 ⇒ kẻ tấn công 429, người dùng 200; 1 ⇒ người dùng 429; 3 ⇒ kẻ tấn công giả X-Forwarded-For mỗi lần và không bao giờ thấy 429. Đếm số lớp, rồi chứng minh con số.'),
      q('In the lab’s default Nginx inheritance mode, the server sets HSTS and CSP with add_header always. A location adds Cache-Control. Which of these headers survive there?|||Trong lab dùng chế độ kế thừa mặc định của Nginx, server đặt HSTS và CSP bằng add_header always. Một location thêm Cache-Control. Header nào trong ba cái còn hiệu lực?',
        ['All three headers|||Cả ba header',
         'Cache-Control alone|||Chỉ Cache-Control',
         'CSP and HSTS alone|||Chỉ CSP và HSTS',
         'None of those headers|||Không có header nào'],
        1,
        'EN: curl counted 2 security headers on /thu-csp and 0 on /thu-csp-2; headless Chrome showed the inline script blocked on the first and executed on the second. Put security headers in an include file and include it wherever a location has its own add_header.|||VI: curl đếm 2 header bảo mật ở /thu-csp và 0 ở /thu-csp-2; Chrome không giao diện cho thấy script nội tuyến bị chặn ở trang đầu và chạy ở trang sau. Gom header bảo mật vào một tệp include và include nó ở mọi location có add_header riêng.'),
      q('R2 added posts.tom_tat with "ADD COLUMN … NOT NULL DEFAULT \'\'" then "ALTER COLUMN … DROP DEFAULT". Rolling back to R1 (which knows nothing of tom_tat): every GET in the smoke test is green. What happens next?|||R2 thêm posts.tom_tat bằng "ADD COLUMN … NOT NULL DEFAULT \'\'" rồi "ALTER COLUMN … DROP DEFAULT". Lùi về R1 (không biết gì về tom_tat): mọi GET trong smoke test đều xanh. Chuyện gì tiếp theo?',
        ['POST succeeds because old code ignores the column|||POST thành công vì mã cũ bỏ qua cột mới',
         'Prisma automatically reverses the migration|||Prisma tự đảo ngược migration',
         'R1 fails to start with the new schema|||R1 không khởi động được với schema mới',
         'POST fails because tom_tat has no default|||POST lỗi vì tom_tat thiếu mặc định'],
        3,
        'EN: Dropping the default closed a one-way door. Expand/contract: a release may only add what the previous one can ignore; tightening waits one release. After R4 (SET DEFAULT) rollback to R1 was green both ways.|||VI: Bỏ DEFAULT là đóng một cánh cửa một chiều. Expand/contract: một bản phát hành chỉ được thêm thứ bản trước bỏ qua được; siết lại phải đợi một bản. Sau R4 (SET DEFAULT), lùi về R1 xanh cả hai chiều.'),
      q('R5\'s migration ran ADD COLUMN, UPDATE, then CREATE UNIQUE INDEX, which failed on duplicate data (P3018). The next deploy stops with P3009. What is true?|||Migration của R5 chạy ADD COLUMN, UPDATE, rồi CREATE UNIQUE INDEX — câu này hỏng vì dữ liệu trùng (P3018). Lần deploy sau dừng với P3009. Điều nào đúng?',
        ['The earlier changes persisted and need inspection|||Thay đổi trước đó vẫn còn và cần kiểm tra',
         'PostgreSQL rolled back the entire migration file|||PostgreSQL hoàn tác cả tệp migration',
         'The application deployed R5 despite the error|||Ứng dụng đã triển khai R5 dù có lỗi',
         'The failed index will be retried automatically|||Index lỗi sẽ được thử lại tự động'],
        0,
        'EN: \\d users showed ten_dang_nhap after the failure. deploy.sh stopped before the swap, so users stayed on R4. Wrapped in BEGIN/COMMIT, the same failure left nothing behind (R6, and the manual test). --applied would declare a half-applied schema finished.|||VI: \\d users cho thấy ten_dang_nhap còn đó sau lần hỏng. deploy.sh dừng trước bước tráo, nên người dùng ở lại R4. Bọc BEGIN/COMMIT thì cùng lần hỏng đó không để lại gì (R6, và phép thử tay). --applied là tuyên bố một lược đồ nửa chừng đã xong.'),
      q('The first don-refresh.sh used one statement: WITH xoa AS (DELETE … RETURNING 1) SELECT count(*) FROM xoa, (SELECT count(*) FROM refresh_tokens). It printed "deleted 45, 62 left"; the next run said "deleted 0, 17 left". What was wrong?|||Bản đầu của don-refresh.sh dùng một câu: WITH xoa AS (DELETE … RETURNING 1) SELECT count(*) FROM xoa, (SELECT count(*) FROM refresh_tokens). Nó in "xoá 45, còn 62"; lần chạy sau báo "xoá 0, còn 17". Sai ở đâu?',
        ['The DELETE statement failed to commit|||Lệnh DELETE không commit được',
         'Cron launched the script twice in parallel|||Cron chạy script hai lần song song',
         'The count used the snapshot before deletion|||Phép đếm dùng snapshot trước khi xoá',
         'The token table gained 45 rows between runs|||Bảng token thêm 45 hàng giữa hai lần chạy'],
        2,
        'EN: 62 − 45 = 17: the deletion was right, the report lied. PostgreSQL documents that sub-statements in WITH run concurrently with the main query on the same snapshot. Tools are code; measure them too.|||VI: 62 − 45 = 17: xoá đúng, báo cáo nói dối. Tài liệu PostgreSQL ghi các câu con trong WITH chạy đồng thời với truy vấn chính trên cùng một ảnh chụp. Công cụ cũng là mã; đo cả nó.'),
    ],
  },
};
