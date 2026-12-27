/** Giảng theo slide — bài 19.5 (deck sb-19-5, 18 slide). EN = giải thích rõ ý; VI = tự nhiên cho người mới học. */
import { walkSb } from '../_slides.mjs';

export default walkSb(
  'sb-19-5',
  'Form login, sessions and CSRF next to a JWT API',
  'Form đăng nhập, session và CSRF bên cạnh API JWT',
  [
    [
      1,
      'Form login, sessions and CSRF next to a JWT API',
      `<p>Lesson 19.5 shows how a single Spring Boot application can serve both server-rendered Thymeleaf admin pages and a stateless JWT REST API without one breaking the other. The core question is why browser pages need session cookies and CSRF protection while the API stays stateless with CSRF disabled.</p>`,
      `<p>Bài 19.5 chỉ ra cách một ứng dụng Spring Boot duy nhất phục vụ đồng thời trang quản trị Thymeleaf dựng ở server và REST API dùng JWT (JSON Web Token) không trạng thái mà không bên nào làm hỏng bên kia. Câu hỏi cốt lõi là vì sao trang trình duyệt cần session cookie và chống CSRF (Cross-Site Request Forgery — giả mạo yêu cầu liên trang), còn API thì giữ stateless và tắt CSRF.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>Four big takeaways frame this lesson: why auto-sent session cookies make browser pages vulnerable to CSRF, how to separate browser and API rules into two <code>SecurityFilterChain</code> beans, how both doors share one user table and BCrypt password check, and how to prove every behavior with real <code>curl</code> calls.</p>`,
      `<p>Bốn ý chính của bài học gồm: vì sao session cookie tự gửi khiến trang trình duyệt dễ bị tấn công CSRF, cách tách luật của trang web và API thành hai bean <code>SecurityFilterChain</code> (chuỗi bộ lọc bảo mật), cách hai cửa đăng nhập dùng chung một bảng người dùng và phép kiểm BCrypt, cùng các lệnh <code>curl</code> chứng minh thực tế.</p>`,
    ],
    [
      3,
      'Everyday example first: wristband vs keycard',
      `<p>Think of a session cookie like a nightclub wristband: once you get it at login, every door sees it automatically — even if someone tricks you into walking through a side door. A JWT bearer token is a keycard in your pocket: JavaScript has to pull it out and attach it in the <code>Authorization</code> header by hand, so a hostile page cannot tap it for you.</p>`,
      `<p>Hãy hình dung session cookie như vòng đeo tay vào cửa: một khi đã đăng nhập, mọi cánh cửa đều tự thấy vòng tay đó — ngay cả khi kẻ xấu đẩy bạn bước qua cửa phụ. Còn bearer token (token mang theo trong header) kiểu JWT giống thẻ từ để trong túi: JavaScript phải tự lấy ra gắn vào header <code>Authorization</code>, nên trang độc không thể quẹt hộ bạn.</p>`,
    ],
    [
      4,
      'Browser pages vs JWT API — side by side',
      `<p>This table contrasts the two worlds row by row. Browser pages under <code>/admin/**</code> rely on an HTTP session cookie sent automatically, redirect unauthenticated users with <code>302</code> to <code>/login</code>, and keep CSRF on; <code>/api/**</code> uses a manually attached bearer JWT, stays <code>STATELESS</code>, and disables CSRF. Because the two policies conflict, one global configuration cannot serve both safely.</p>`,
      `<p>Bảng này đặt hai thế giới cạnh nhau theo từng tiêu chí. Trang quản trị dưới <code>/admin/**</code> dùng session cookie trình duyệt tự gửi, chuyển hướng <code>302</code> về <code>/login</code> khi chưa đăng nhập và bật chống CSRF; còn <code>/api/**</code> dùng JWT gắn tay, chạy <code>STATELESS</code> (không lưu phiên trên server) và tắt CSRF. Vì hai chính sách trái ngược nhau nên không thể dùng chung một cấu hình duy nhất.</p>`,
    ],
    [
      5,
      'One application, two SecurityFilterChain beans',
      `<p>Spring Security dispatches every incoming HTTP request through <code>FilterChainProxy</code>, testing your <code>SecurityFilterChain</code> beans in <code>@Order</code> sequence. The first chain whose <code>securityMatcher</code> fits handles the request, and later chains never run. Putting <code>admin</code> at <code>@Order(1)</code> and <code>api</code> at <code>@Order(2)</code> keeps browser sessions and stateless JWT traffic cleanly isolated.</p>`,
      `<p>Spring Security điều phối mọi request HTTP đi qua <code>FilterChainProxy</code>, thử lần lượt từng bean <code>SecurityFilterChain</code> theo thứ tự <code>@Order</code>. Chuỗi đầu tiên có <code>securityMatcher</code> (bộ khớp đường dẫn) trùng sẽ xử lý request, các chuỗi sau không chạy. Đặt chuỗi <code>admin</code> ở <code>@Order(1)</code> và chuỗi <code>api</code> ở <code>@Order(2)</code> giúp tách bạch hoàn toàn phiên trình duyệt với API JWT.</p>`,
    ],
    [
      6,
      'Chain 1: admin pages with form login & CSRF',
      `<p>Chain 1 is marked <code>@Order(1)</code> and restricted with <code>securityMatcher("/admin/**", "/login", "/logout")</code>. It lets everyone open <code>/login</code>, requires <code>hasRole("STAFF")</code> for everything else in that scope, and redirects successful logins straight to <code>/admin/gear</code>. Notice what is <strong>not</strong> disabled: HTTP sessions and CSRF protection stay on by default because browsers authenticate here with cookies.</p>`,
      `<p>Chuỗi 1 gắn <code>@Order(1)</code> và giới hạn phạm vi bằng <code>securityMatcher("/admin/**", "/login", "/logout")</code>. Ai cũng mở được <code>/login</code>, mọi đường dẫn còn lại trong phạm vi này đều đòi vai trò <code>STAFF</code>, và đăng nhập thành công luôn đưa về <code>/admin/gear</code>. Để ý điều ta <strong>không</strong> tắt: session và chống CSRF vẫn bật mặc định vì trình duyệt xác thực bằng cookie.</p>`,
    ],
    [
      7,
      'Chain 2: stateless JWT API',
      `<p>Chain 2 runs at <code>@Order(2)</code> with <code>securityMatcher("/api/**")</code>. It disables CSRF because the API never authenticates via cookies, and sets <code>SessionCreationPolicy.STATELESS</code> so Spring Security never creates an HTTP session for API calls. The rest of your JWT setup from milestone 10 stays right where it was.</p>`,
      `<p>Chuỗi 2 chạy ở <code>@Order(2)</code> với <code>securityMatcher("/api/**")</code>. Ta tắt CSRF vì API không dùng cookie để xác thực, đồng thời đặt <code>SessionCreationPolicy.STATELESS</code> để Spring Security không bao giờ tạo session cho các lời gọi API. Phần cấu hình JWT từ mốc 10 được giữ nguyên không đổi.</p>`,
    ],
    [
      8,
      'One member table, two login doors',
      `<p>Even with two filter chains, you do not maintain two user tables. A single <code>UserDetailsService</code> bean loads accounts from <code>MemberRepository</code> by email (ignoring case), attaches the stored BCrypt <code>passwordHash</code> and role, and throws <code>UsernameNotFoundException</code> if missing. Form login and API login both verify passwords with the exact same <code>PasswordEncoder</code>.</p>`,
      `<p>Dù có hai chuỗi bảo mật, bạn không cần hai bảng người dùng. Một bean <code>UserDetailsService</code> (dịch vụ nạp thông tin tài khoản cho Spring Security) duy nhất đọc từ <code>MemberRepository</code> theo email không phân biệt hoa thường, lấy <code>passwordHash</code> BCrypt cùng vai trò, và ném <code>UsernameNotFoundException</code> nếu không tìm thấy. Cả đăng nhập form lẫn đăng nhập API đều kiểm mật khẩu bằng cùng một <code>PasswordEncoder</code>.</p>`,
    ],
    [
      9,
      'The Thymeleaf login page',
      `<p>Spring Security’s default form login expects a <code>POST</code> to <code>/login</code> with fields named <code>username</code> and <code>password</code>, even when the label says Email. If credentials fail, it redirects to <code>/login?error</code>, which <code>th:if="\${param.error}"</code> detects to show the error message. Using <code>th:action="@{/login}"</code> is essential because Thymeleaf automatically injects the hidden <code>_csrf</code> input.</p>`,
      `<p>Form login mặc định của Spring Security chờ lệnh <code>POST</code> tới <code>/login</code> với hai trường tên <code>username</code> và <code>password</code>, dù nhãn hiển thị là Email. Nếu sai mật khẩu, server chuyển hướng sang <code>/login?error</code> để <code>th:if="\${param.error}"</code> hiện thông báo lỗi. Dùng <code>th:action="@{/login}"</code> rất quan trọng vì Thymeleaf sẽ tự chèn thêm ô ẩn <code>_csrf</code> vào form.</p>`,
    ],
    [
      10,
      'Hacker view: how a CSRF attack works',
      `<p>Look at the attack from a hacker’s perspective. If a logged-in staff member visits a hostile website that silently submits a <code>POST</code> to <code>localhost:8090/admin/gear</code>, the browser automatically attaches the valid session cookie. Without CSRF protection the server obeys; with CSRF enabled, the hostile site cannot read the secret <code>_csrf</code> token from our page, so Spring Security rejects the forged request with <code>403 Forbidden</code>.</p>`,
      `<p>Hãy nhìn cuộc tấn công dưới góc độ hacker. Nếu nhân viên đang đăng nhập lỡ mở một trang độc âm thầm gửi <code>POST</code> tới <code>localhost:8090/admin/gear</code>, trình duyệt sẽ tự đính kèm session cookie hợp lệ. Không có chống CSRF thì server làm theo luôn; còn khi bật CSRF, trang độc không đọc được mã <code>_csrf</code> từ form của ta, nên Spring Security chặn thẳng bằng mã <code>403 Forbidden</code>.</p>`,
    ],
    [
      11,
      'Real run: redirect, login, and 403 without _csrf',
      `<p>These three steps come from a real run against <code>localhost:8090</code>. First, hitting <code>/admin/gear</code> without a cookie returns <code>302</code> to <code>/login</code>. Second, posting valid <code>STAFF</code> credentials with <code>_csrf</code> redirects to <code>/admin/gear</code> and saves the session cookie. Third, sending an add-gear <code>POST</code> with that valid cookie (<code>-b cookies</code>) but no <code>_csrf</code> returns <code>403</code> — proving CSRF protection works.</p>`,
      `<p>Ba bước trên là kết quả chạy thật trên <code>localhost:8090</code>. Thứ nhất, gọi <code>/admin/gear</code> chưa có cookie sẽ nhận <code>302</code> về <code>/login</code>. Thứ hai, đăng nhập bằng tài khoản <code>STAFF</code> kèm <code>_csrf</code> sẽ chuyển về <code>/admin/gear</code> và lưu session cookie. Thứ ba, gửi lệnh <code>POST</code> thêm thiết bị có cookie hợp lệ (<code>-b cookies</code>) nhưng thiếu <code>_csrf</code> bị trả về <code>403</code> — chứng minh tường chắn CSRF đang hoạt động.</p>`,
    ],
    [
      12,
      'Measured: two chains, one forgotten matcher',
      `<p>What happens if you delete <code>securityMatcher(...)</code> from the <code>@Order(1)</code> admin chain? A chain with no matcher defaults to matching every request, which would swallow <code>/api/**</code> and leave chain 2 completely unreachable. Spring Security 7 detects this misconfiguration and aborts boot with <code>APPLICATION FAILED TO START</code> — far safer than older setups where JWT API clients silently got redirected to <code>/login</code>.</p>`,
      `<p>Chuyện gì xảy ra nếu bạn quên <code>securityMatcher(...)</code> ở chuỗi <code>admin</code> mang <code>@Order(1)</code>? Chuỗi không có matcher sẽ khớp mọi request, nuốt luôn <code>/api/**</code> khiến chuỗi 2 không bao giờ chạy tới. Spring Security 7 phát hiện ngay lỗi này và dừng khởi động với <code>APPLICATION FAILED TO START</code> — an toàn hơn hẳn cấu hình cũ vốn âm thầm chuyển hướng client JWT về <code>/login</code>.</p>`,
    ],
    [
      13,
      'Three classic traps: wrong vs right',
      `<p>Review the three mistakes teams make most often when mixing pages and APIs: omitting <code>securityMatcher</code> on the first chain, disabling CSRF globally instead of only on the JWT chain, and hiding buttons in Thymeleaf without protecting the server route. Match each rule on the right column to avoid all three.</p>`,
      `<p>Đây là ba cái bẫy hay gặp nhất khi ghép trang web với API: quên <code>securityMatcher</code> ở chuỗi đầu, tắt CSRF cho cả ứng dụng thay vì chỉ tắt ở chuỗi JWT, và chỉ ẩn nút trên giao diện mà không khoá tuyến ở server. Đối chiếu từng cặp sai/đúng ở hai cột để tránh dẫm phải.</p>`,
    ],
    [
      14,
      'Showing parts of a page by role: UI vs server',
      `<p>Adding <code>sec:authorize="hasRole('STAFF')"</code> in Thymeleaf removes a button or panel from the rendered HTML for non-staff users, which makes the UI cleaner. However, an attacker never has to click your button — they can send a direct <code>POST</code> with <code>curl</code>. Always remember the rule: <code>sec:authorize</code> hides in the UI, while <code>anyRequest().hasRole("STAFF")</code> on the server route is what actually decides.</p>`,
      `<p>Gắn <code>sec:authorize="hasRole('STAFF')"</code> trong Thymeleaf sẽ gỡ nút hoặc khối giao diện khỏi HTML với người không có quyền <code>STAFF</code>, giúp màn hình gọn gàng. Nhưng kẻ tấn công đâu cần bấm nút — họ có thể bắn thẳng <code>POST</code> bằng <code>curl</code>. Luôn nhớ quy tắc: <code>sec:authorize</code> chỉ để ẩn trên giao diện, còn tuyến phía server như <code>anyRequest().hasRole("STAFF")</code> mới là nơi quyết định quyền truy cập.</p>`,
    ],
    [
      15,
      'Practice (20 minutes): wire and verify both chains',
      `<p>Spend twenty minutes wiring this in your own project. Add the <code>@Order(1)</code> admin chain with its <code>securityMatcher</code> while keeping your JWT chain intact, test both form login and a JWT API request with <code>curl</code>, and finally replay an admin <code>POST</code> without <code>_csrf</code> to confirm the <code>403</code> response.</p>`,
      `<p>Dành khoảng 20 phút tự nối hai chuỗi này vào dự án của bạn. Thêm chuỗi <code>admin</code> với <code>@Order(1)</code> và <code>securityMatcher</code> nhưng giữ nguyên chuỗi JWT, kiểm tra đăng nhập form lẫn gọi API bằng JWT qua <code>curl</code>, rồi gửi lại một lệnh <code>POST</code> của trang quản trị không kèm <code>_csrf</code> để xác nhận mã <code>403</code>.</p>`,
    ],
    [
      16,
      'What interviewers ask',
      `<p>Two questions come up repeatedly in Spring backend interviews. First: why disable CSRF for the API but not for browser pages? Emphasize automatic cookie submission versus manually attached bearer headers. Second: how do you combine form login and JWT in one app? Name two ordered <code>SecurityFilterChain</code> beans with distinct <code>securityMatcher</code> paths sharing one <code>UserDetailsService</code> and <code>PasswordEncoder</code>.</p>`,
      `<p>Hai câu hỏi này xuất hiện rất thường xuyên khi phỏng vấn Spring backend. Câu một: vì sao tắt CSRF cho API mà giữ cho trang web? Nhấn mạnh điểm khác biệt giữa cookie tự gửi và bearer header gắn tay. Câu hai: kết hợp form login với JWT trong một ứng dụng thế nào? Nêu rõ hai bean <code>SecurityFilterChain</code> có <code>@Order</code> và <code>securityMatcher</code> tách biệt, dùng chung <code>UserDetailsService</code> và <code>PasswordEncoder</code>.</p>`,
    ],
    [
      17,
      'Check yourself',
      `<p>Pause and answer all three questions before checking the green box: why CSRF is on for <code>/admin/**</code> and off for <code>/api/**</code>, what Spring Security 7 does when <code>@Order(1)</code> has no <code>securityMatcher</code>, and whether <code>sec:authorize</code> protects a <code>POST</code> endpoint on its own.</p>`,
      `<p>Hãy dừng lại tự trả lời cả ba câu hỏi trước khi xem hộp xanh: vì sao <code>/admin/**</code> bật CSRF còn <code>/api/**</code> tắt, Spring Security 7 phản ứng thế nào khi <code>@Order(1)</code> thiếu <code>securityMatcher</code>, và liệu <code>sec:authorize</code> có đủ bảo vệ endpoint <code>POST</code> không.</p>`,
    ],
    [
      18,
      'Summary & references',
      `<p>Three rules to take away: pages use session cookies, form login, and CSRF, while APIs stay stateless with bearer JWT and no CSRF; every chain except the last needs a <code>securityMatcher</code> or Spring Security 7 refuses to start; and <code>sec:authorize</code> only hides UI while the server route enforces access. See the two official Spring Security guides for deeper reference.</p>`,
      `<p>Ba quy tắc mang theo sau bài này: trang web dùng session cookie + form login + CSRF còn API dùng bearer JWT stateless không CSRF; mọi chuỗi trừ chuỗi cuối đều phải có <code>securityMatcher</code> nếu không Spring Security 7 sẽ từ chối khởi động; và <code>sec:authorize</code> chỉ ẩn giao diện còn tuyến server mới quyết định quyền. Bạn có thể đọc thêm hai tài liệu chính thức của Spring Security bên dưới.</p>`,
    ],
  ],
);
