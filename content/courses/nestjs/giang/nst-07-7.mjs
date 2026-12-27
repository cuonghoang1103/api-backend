/** Giảng theo slide — bài 7.7 (deck nst-07-7, 19 slide). EN = giải thích súc tích; VI = tự nhiên cho người mới. */
import { walkNst } from '../_slides.mjs';

export default walkNst(
  'nst-07-7',
  'Project milestone 7: accounts, roles & ownership',
  'Mốc dự án 7: tài khoản, vai trò và quyền sở hữu',
  [
    [
      1,
      'Project milestone 7: accounts, roles & ownership',
      `<p>Lesson 7.7 is Project Milestone 7 for <code>lab-booking</code>. Everything from Chapter 7 — passwords, JWTs, refresh token rotation, guards, CASL policies, and rate limiting — comes together inside one working NestJS codebase. As we walk through the changes, map each decision onto your own course project.</p>`,
      `<p>Bài 7.7 là Mốc dự án 7 của ứng dụng <code>lab-booking</code>. Toàn bộ kiến thức Chương 7 — mật khẩu, JWT (JSON Web Token), xoay vòng refresh token, guard, chính sách CASL và giới hạn tốc độ đăng nhập — được ghép lại trong một mã nguồn NestJS chạy thật. Khi đi qua từng phần, hãy đối chiếu ngay sang đề tài dự án của chính bạn.</p>`,
    ],
    [
      2,
      'What you will build in Milestone 7',
      `<p>Milestone 7 adds four security pillars to the Milestone 6 database app: real user accounts with rotating tokens, a closed-by-default global guard pipeline, three roles plus record-level ownership, and a NAT-safe login throttler. After Milestone 6 every caller still shared one <code>x-api-key</code> and could type any <code>studentId</code> in the JSON body; Milestone 7 closes both holes completely.</p>`,
      `<p>Mốc 7 bổ sung bốn trụ cột bảo mật lên nền ứng dụng cơ sở dữ liệu của Mốc 6: tài khoản thật kèm token xoay vòng, chuỗi guard toàn cục mặc định đóng, ba vai trò kèm quyền sở hữu từng bản ghi, và bộ giới hạn đăng nhập an toàn cho mạng NAT. Sau Mốc 6 mọi người gọi vẫn dùng chung một <code>x-api-key</code> và tự điền <code>studentId</code> bất kỳ vào body; Mốc 7 bịt kín cả hai lỗ hổng này.</p>`,
    ],
    [
      3,
      'Everyday analogy: shared spare key vs campus ID card',
      `<p>Think of Milestone 6 as leaving one spare key under the doormat: anyone holding <code>x-api-key</code> can enter and write someone else’s name on the booking sheet. Milestone 7 replaces that shared key with a personal campus ID card: the JWT proves who you are, the guard checks your role, and CASL verifies whether a specific booking or room belongs to you.</p><p>Before writing code for your own project, answer three questions first: who are the actors, what coarse actions does each role have, and which record belongs to whom?</p>`,
      `<p>Hãy hình dung Mốc 6 giống như để chung một chiếc chìa khoá dự phòng dưới thảm cửa: ai cầm <code>x-api-key</code> cũng vào được và ghi tên người khác lên sổ đặt phòng. Mốc 7 đổi sang thẻ sinh viên và thẻ giảng viên cá nhân: JWT chứng minh bạn là ai, guard kiểm tra vai trò của bạn, còn CASL kiểm xem lịch hay phòng cụ thể này có thuộc về bạn không.</p><p>Trước khi viết mã cho đề tài của mình, hãy trả lời ba câu hỏi trước: các tác nhân là ai, mỗi vai trò làm được thao tác gì, và bản ghi nào thuộc về ai?</p>`,
    ],
    [
      4,
      'What changes from Milestone 6 to Milestone 7',
      `<p>The diff between <code>moc6/src</code> and <code>moc7/src</code> shows a clean swap rather than a rewrite: <code>api-key.guard.ts</code> and <code>API_KEYS</code> disappear, while <code>src/auth</code>, two database migrations, a test auth helper, and <code>moc7.e2e.spec.ts</code> arrive. Existing booking DTOs drop <code>studentId</code> so callers can never forge another student’s identity.</p>`,
      `<p>Lệnh <code>diff</code> giữa <code>moc6/src</code> và <code>moc7/src</code> cho thấy đây là bước nâng cấp gọn gàng chứ không phải viết lại từ đầu: bỏ <code>api-key.guard.ts</code> và <code>API_KEYS</code>, thêm thư mục <code>src/auth</code>, hai migration cơ sở dữ liệu, tệp phụ trợ test xác thực và bộ test <code>moc7.e2e.spec.ts</code>. Các DTO đặt lịch bỏ hẳn <code>studentId</code> để client không thể mạo danh sinh viên khác.</p>`,
    ],
    [
      5,
      'Schema: users, refresh tokens & record owners',
      `<p>Two new tables enter PostgreSQL: <code>users</code> stores credentials, role, and <code>token_version</code>, while <code>refresh_tokens</code> stores only the 64-character SHA-256 hash and a login <code>family</code> UUID. Two existing tables gain owner foreign keys: <code>rooms.manager_id</code> names the approving lecturer, and <code>bookings.user_id</code> marks the booking owner.</p><p>Notice that <code>bookings.user_id</code> is intentionally nullable so legacy rows from Milestones 3–6 survive the migration; only an <strong>ADMIN</strong> can manage ownerless rows.</p>`,
      `<p>Hai bảng mới được thêm vào PostgreSQL: bảng <code>users</code> lưu thông tin đăng nhập, vai trò và <code>token_version</code>, còn bảng <code>refresh_tokens</code> chỉ lưu chuỗi băm SHA-256 dài 64 ký tự cùng mã họ đăng nhập (<code>family</code> UUID). Hai bảng cũ thêm khoá ngoại chủ sở hữu: <code>rooms.manager_id</code> chỉ giảng viên phụ trách phòng, và <code>bookings.user_id</code> chỉ chủ lịch đặt.</p><p>Chú ý <code>bookings.user_id</code> cố ý cho phép null để các dòng lịch cũ từ Mốc 3–6 không bị gãy khi migrate; những dòng không chủ này chỉ có <strong>ADMIN</strong> mới được xử lý.</p>`,
    ],
    [
      6,
      'Prisma models & the Milestone 6 cancel bug',
      `<p>On the left are the core Prisma additions: <code>Role</code> enum, <code>User</code> with <code>tokenVersion</code>, and <code>RefreshToken</code> with hashed tokens and <code>revokedAt</code>. On the right is a real bug uncovered the moment cancellation was implemented: Milestone 6’s GiST exclusion constraint only skipped <code>REJECTED</code> rows, so a <strong>CANCELLED</strong> booking kept blocking the room.</p><p>A hand-written migration drops and recreates <code>bookings_khong_trung</code> with <code>status NOT IN ('REJECTED','CANCELLED')</code> so cancelling immediately releases the time slot.</p>`,
      `<p>Bên trái là các khai báo Prisma chính: enum <code>Role</code>, model <code>User</code> có <code>tokenVersion</code>, và <code>RefreshToken</code> lưu mã băm kèm <code>revokedAt</code>. Bên phải là một lỗi thật lộ ra ngay khi làm chức năng huỷ lịch: ràng buộc loại trừ (exclusion constraint) từ Mốc 6 chỉ bỏ qua trạng thái <code>REJECTED</code>, khiến lịch đã <strong>CANCELLED</strong> vẫn chiếm chỗ phòng.</p><p>Một migration viết tay xoá và tạo lại ràng buộc <code>bookings_khong_trung</code> với điều kiện <code>NOT IN ('REJECTED','CANCELLED')</code> để lịch vừa huỷ là trả lại khung giờ ngay lập tức.</p>`,
    ],
    [
      7,
      'Closed by default: three global guards in order',
      `<p>Every incoming request passes through a fixed global pipeline registered in <code>AppModule</code>: first <code>ThrottlerGuard</code> counts traffic (including unauthenticated spam), next <code>JwtAuthGuard</code> identifies the caller from PostgreSQL, then <code>PermGuard</code> enforces route declarations, and finally <code>ValidationPipe</code> rejects unexpected fields like <code>role</code> or <code>studentId</code>.</p><p>Registering these providers inside <code>AppModule</code> instead of only in <code>main.ts</code> ensures your E2E tests exercise the exact same security stack as production.</p>`,
      `<p>Mọi request đi vào đều qua một chuỗi bảo vệ toàn cục theo đúng thứ tự trong <code>AppModule</code>: đầu tiên <code>ThrottlerGuard</code> đếm lưu lượng (kể cả request không có token), kế đến <code>JwtAuthGuard</code> xác định người gọi từ PostgreSQL, sau đó <code>PermGuard</code> kiểm khai báo quyền của route, và cuối cùng <code>ValidationPipe</code> chặn các trường lạ như <code>role</code> hay <code>studentId</code>.</p><p>Khai báo các provider này trong <code>AppModule</code> thay vì chỉ gắn ở <code>main.ts</code> giúp bộ test E2E chạy qua đúng cùng một hàng rào bảo mật như khi lên production.</p>`,
    ],
    [
      8,
      'Route declarations: @Public, @AnyUser, @CanPerm',
      `<p>Closed-by-default means a developer must make an explicit choice on every single controller method: <code>@Public()</code> for open auth routes, <code>@AnyUser()</code> when any logged-in user may enter and the service enforces finer ownership rules, or <code>@CanPerm(perm)</code> for role-gated actions. Forget to put a decorator on a new route and <code>PermGuard</code> refuses it with <strong>403 ROUTE_NOT_DECLARED</strong>.</p><p>Keeping the <code>QUYEN</code> role-to-permission table in one small file (<code>permissions.ts</code>) makes auditing permissions effortless.</p>`,
      `<p>Mặc định đóng (closed by default) nghĩa là lập trình viên bắt buộc phải chọn rõ một trong ba decorator cho từng route: <code>@Public()</code> cho endpoint mở như đăng nhập, <code>@AnyUser()</code> khi chỉ cần đã đăng nhập còn luật chi tiết để ở service, hoặc <code>@CanPerm(perm)</code> khi cần quyền theo vai trò. Nếu lỡ quên gắn decorator cho route mới, <code>PermGuard</code> sẽ chặn ngay bằng mã <strong>403 ROUTE_NOT_DECLARED</strong>.</p><p>Gom bảng phân quyền <code>QUYEN</code> vào duy nhất tệp <code>permissions.ts</code> giúp cả đội dễ kiểm tra vai trò nào làm được gì chỉ trong một cái nhìn.</p>`,
    ],
    [
      9,
      'JwtAuthGuard & PermGuard: fresh role on every call',
      `<p>Look closely at lines 8–13 of <code>JwtAuthGuard</code>: after verifying the JWT signature, it fetches the user’s current <code>role</code> and <code>tokenVersion</code> from PostgreSQL by primary key. If an admin demotes a lecturer or increments <code>tokenVersion</code>, the old JWT fails with <strong>401</strong> on the very next request rather than staying valid for 15 minutes.</p><p><code>PermGuard</code> runs second, reads the verified <code>req.user</code>, enforces that a route declaration exists, and checks <code>QUYEN[u.role]</code>.</p>`,
      `<p>Hãy chú ý các dòng được tô sáng ở <code>JwtAuthGuard</code>: sau khi kiểm tra chữ ký JWT, guard truy vấn lại <code>role</code> và <code>tokenVersion</code> hiện tại của người dùng trong PostgreSQL theo khoá chính. Nhờ vậy, khi admin hạ vai trò một giảng viên hoặc tăng <code>tokenVersion</code>, token cũ bị trả <strong>401</strong> ngay ở request kế tiếp thay vì vẫn sống thêm 15 phút.</p><p><code>PermGuard</code> chạy ngay sau đó, đọc <code>req.user</code> đã xác thực, đảm bảo route có khai báo quyền rồi mới kiểm tra trong bảng <code>QUYEN[u.role]</code>.</p>`,
    ],
    [
      10,
      'AuthService: register, timing-safe login & secrets',
      `<p>In <code>AuthService</code>, <code>register()</code> normalizes email to lowercase, hashes the password with <code>argon2</code>, never returns the hash, and turns unique violations (<code>P2002</code>) into <strong>409 ACCOUNT_EXISTS</strong>. During <code>login()</code>, even a non-existent email runs <code>argon2.verify</code> against a dummy hash <code>hashGia</code> and returns the exact same 401 message so attackers cannot enumerate accounts by response text or timing.</p><p>On the config side, Zod enforces a 32+ character <code>JWT_SECRET</code> (rejecting sample secrets in production) along with TTLs and <code>TRUST_PROXY</code>.</p>`,
      `<p>Trong <code>AuthService</code>, hàm <code>register()</code> đổi email về chữ thường, băm mật khẩu bằng <code>argon2</code>, tuyệt đối không trả chuỗi băm về client, và biến lỗi trùng lặp (<code>P2002</code>) thành mã <strong>409 ACCOUNT_EXISTS</strong>. Ở hàm <code>login()</code>, kể cả khi email không tồn tại hệ thống vẫn chạy <code>argon2.verify</code> với một chuỗi băm giả <code>hashGia</code> và trả cùng một thông báo lỗi 401, giúp chặn kẻ tấn công dò xem email nào đã đăng ký qua nội dung lỗi hay độ trễ phản hồi.</p><p>Về cấu hình môi trường, Zod ép <code>JWT_SECRET</code> phải dài từ 32 ký tự trở lên (chặn giá trị mẫu ở production) cùng các tham số thời hạn token và <code>TRUST_PROXY</code>.</p>`,
    ],
    [
      11,
      'Refresh token rotation & family reuse detection',
      `<p>Every refresh token is a 32-byte random opaque string stored only as a SHA-256 hash inside a login <code>family</code>. Calling <code>/auth/refresh</code> marks the old token revoked using an atomic conditional <code>updateMany</code> with <code>revokedAt: null</code> and issues a fresh token in the same family.</p><p>If a stolen token is replayed — or two parallel refresh calls race with the same token — the loser gets <code>count === 0</code>, which immediately revokes the entire family and kills even the newest token with <strong>401 REFRESH_REUSED</strong>.</p>`,
      `<p>Mỗi refresh token là chuỗi ngẫu nhiên 32 byte không chứa dữ liệu đọc được (opaque token) và chỉ lưu mã băm SHA-256 gắn với một họ đăng nhập (<code>family</code>). Khi gọi <code>/auth/refresh</code>, hệ thống đánh dấu token cũ đã thu hồi bằng câu lệnh <code>updateMany</code> có điều kiện <code>revokedAt: null</code> rồi cấp token mới cùng họ.</p><p>Nếu token bị đánh cắp đem dùng lại — hoặc hai request refresh chạy song song cùng một token — bên đến sau nhận <code>count === 0</code>, kích hoạt thu hồi toàn bộ cả họ đó khiến ngay cả token mới nhất cũng mất hiệu lực với mã <strong>401 REFRESH_REUSED</strong>.</p>`,
    ],
    [
      12,
      'Record-level ownership: pure CASL policy',
      `<p>Coarse route guards cannot decide whether An may cancel booking #1 or whether Lecturer Lan manages room AL-201 — that requires record-level data. <code>bookingAbility(u)</code> expresses every ownership and status rule in one pure CASL function that can be unit-tested in milliseconds without HTTP or a database.</p><p>Notice the final <code>cannot</code> rule with <code>.because('Lịch đã kết thúc')</code>: once a booking is <code>CANCELLED</code> or <code>REJECTED</code>, nobody can cancel, approve, or reject it again, and CASL hands us the exact reason for the 403 error.</p>`,
      `<p>Guard ở tầng route không thể tự biết An có phải chủ của lịch số 1 hay giảng viên Lan có quản lý phòng AL-201 không — việc đó cần dữ liệu của từng bản ghi. Hàm thuần <code>bookingAbility(u)</code> viết bằng thư viện CASL gom toàn bộ luật sở hữu và trạng thái vào một chỗ, cho phép viết unit test chạy trong vài mili-giây mà không cần bật HTTP hay cơ sở dữ liệu.</p><p>Chú ý luật <code>cannot</code> cuối cùng kèm <code>.because('Lịch đã kết thúc')</code>: khi lịch đã sang <code>CANCELLED</code> hoặc <code>REJECTED</code> thì không ai được huỷ hay duyệt lại nữa, và CASL trả luôn câu giải thích đó cho phản hồi 403.</p>`,
    ],
    [
      13,
      'Enforcing ownership: 404 vs 403 & version lock',
      `<p>The service follows a strict four-step decision chain. First load the booking together with its room’s <code>managerId</code>. Second check <code>can('read')</code>: if the caller cannot even view the record, throw <strong>404 Not Found</strong> so an attacker probing sequential IDs (IDOR) learns nothing about whether the record exists.</p><p>Third, if the caller can view the booking but cannot perform the action (like a student trying to approve their own booking), return <strong>403 Forbidden</strong> with CASL’s reason. Fourth, update the status with an optimistic <code>version</code> condition so a simultaneous approve and cancel cannot both win — the loser gets <strong>409 Conflict</strong>.</p>`,
      `<p>Service đặt lịch đi qua chuỗi kiểm tra bốn bước chặt chẽ. Bước 1 nạp lịch đặt kèm <code>managerId</code> của phòng. Bước 2 kiểm <code>can('read')</code>: nếu người gọi không được phép xem thì ném ngay <strong>404 Not Found</strong> để kẻ tấn công dò ID lần lượt (lỗ hổng IDOR — truy cập trực tiếp đối tượng trái phép) không biết bản ghi đó có tồn tại hay không.</p><p>Bước 3: nếu được xem nhưng không được thực hiện hành động (ví dụ sinh viên tự duyệt lịch của mình) thì trả <strong>403 Forbidden</strong> kèm lý do từ CASL. Bước 4: cập nhật trạng thái bằng khoá lạc quan (optimistic lock) theo cột <code>version</code> để hai thao tác duyệt và huỷ bấm cùng lúc không thể cùng thắng — bên chậm hơn nhận <strong>409 Conflict</strong>.</p>`,
    ],
    [
      14,
      'A real trap: one @Throttle decorator, two counters',
      `<p>Here is a genuine bug caught by the E2E test suite while building Milestone 7. Putting <code>@Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })</code> on <code>/auth/login</code> did not configure only the email guard — the global per-IP <code>ThrottlerGuard</code> also read the <code>default</code> bucket name and capped the entire IP to five logins per 15 minutes.</p><p>In the test, earlier logins from <code>127.0.0.1</code> caused attempt #3 to return <strong>429</strong>; in production, a 40-student campus computer lab sharing one NAT IP would be locked out after five logins. The fix is giving the email throttler its own separate name.</p>`,
      `<p>Đây là một chiếc bẫy có thật đã bị bộ test E2E bắt quả tang khi xây dựng Mốc 7. Khi gắn <code>@Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })</code> lên route <code>/auth/login</code>, cấu hình này không chỉ áp cho guard đếm theo email — <code>ThrottlerGuard</code> toàn cục theo IP cũng đọc chung tên bộ đếm <code>default</code> và khoá luôn cả địa chỉ IP sau 5 lần đăng nhập mỗi 15 phút.</p><p>Trong bài test, các lần đăng nhập trước từ <code>127.0.0.1</code> khiến ngay lần thử thứ 3 đã ăn lỗi <strong>429</strong>; ngoài thực tế, cả phòng máy 40 sinh viên đi qua một IP NAT của trường sẽ bị khoá sạch sau 5 người đầu tiên. Cách sửa là tách bộ đếm theo email sang một tên riêng.</p>`,
    ],
    [
      15,
      'Named throttlers & AuthController in practice',
      `<p><code>login-throttle.ts</code> defines two independent buckets in <code>THROTTLERS</code>: <code>default</code> stays at 100 requests per minute per IP across all routes, while <code>login-email</code> caps at 5 attempts per 15 minutes per lowercase email and skips every route that lacks <code>@DemDangNhap()</code>. Even a botnet rotating IP addresses still hits the per-email limit on attempt #6.</p><p>When deploying behind nginx or another reverse proxy, remember to set <code>TRUST_PROXY=1</code> so Express reads the real client IP rather than collapsing everyone onto nginx’s IP.</p>`,
      `<p>Tệp <code>login-throttle.ts</code> khai báo hai bộ đếm độc lập trong mảng <code>THROTTLERS</code>: bộ đếm <code>default</code> giữ mức 100 request mỗi phút theo IP cho toàn bộ ứng dụng, còn bộ đếm <code>login-email</code> giới hạn 5 lần trong 15 phút theo email (đã chuyển chữ thường) và dùng <code>skipIf</code> để chỉ kích hoạt trên route gắn <code>@DemDangNhap()</code>. Nhờ đó, dù botnet liên tục đổi IP để dò mật khẩu một tài khoản thì lần thứ 6 vẫn bị chặn.</p><p>Khi triển khai sau reverse proxy như nginx, nhớ đặt <code>TRUST_PROXY=1</code> để Express đọc đúng IP thật của người dùng thay vì gộp tất cả vào IP của nginx.</p>`,
    ],
    [
      16,
      'Proving security with E2E tests (31/31 green)',
      `<p>Security claims do not count until automated tests prove them. All 10 new tests in <code>moc7.e2e.spec.ts</code> — and all 21 updated tests from earlier milestones — pass in Vitest v4.1.12 (31/31 green in 10.39 seconds).</p><p>Notice how old tests were updated rather than deleted: a helper signs real Bearer tokens with the app’s <code>JwtService</code>, <code>ValidationPipe</code> proves body spoofing returns 400, and the revocation test proves incrementing <code>tokenVersion</code> cuts off an active token immediately.</p>`,
      `<p>Mọi tuyên bố về bảo mật chỉ thực sự có giá trị khi có test tự động chứng minh. Toàn bộ 10 bài test mới trong <code>moc7.e2e.spec.ts</code> cùng 21 bài test cũ được cập nhật từ các mốc trước đều vượt qua trên Vitest v4.1.12 (31/31 test xanh trong 10,39 giây).</p><p>Điểm quan trọng là test cũ được sửa lại theo chuẩn mới chứ không xoá bỏ: một hàm phụ trợ ký Bearer token thật bằng chính <code>JwtService</code> của ứng dụng, <code>ValidationPipe</code> chứng minh việc nhét <code>role</code> hay <code>studentId</code> vào body bị trả 400, và bài test thu hồi chứng minh tăng <code>tokenVersion</code> cắt quyền ngay lập tức.</p>`,
    ],
    [
      17,
      'Running it for real & the 10-point rubric',
      `<p>Running the built app end to end confirms every response code: seeding reads passwords from <code>SEED_PASSWORD</code> instead of hardcoding them in source code; An books room AL-201; Bình’s attempt to delete booking #1 gets a <strong>404</strong>; Lecturer Lan approves it; An is blocked from creating rooms with <strong>403</strong>; and an unauthenticated call gets <strong>401</strong>.</p><p>Below the terminal is the 10-point self-assessment rubric for Milestone 7 toward your 100-point project score — check off every row with a passing test before submitting.</p>`,
      `<p>Chạy thực tế bản build xác nhận đầy đủ từng mã trạng thái: script seed lấy mật khẩu từ biến môi trường <code>SEED_PASSWORD</code> chứ không viết cứng trong mã nguồn; An đặt được phòng AL-201; Bình thử xoá lịch số 1 nhận <strong>404</strong>; giảng viên Lan phụ trách phòng duyệt thành công; An thử tạo phòng bị chặn với <strong>403</strong>; còn gọi không có token nhận <strong>401</strong>.</p><p>Bên dưới cửa sổ terminal là bảng tự chấm 10 điểm của Mốc 7 trong tổng thang điểm 100 của dự án — hãy đối chiếu và có test chứng minh cho từng dòng trước khi nộp bài.</p>`,
    ],
    [
      18,
      'Apply to your project & check yourself',
      `<p>On the left is your four-step checklist to apply Milestone 7 to your own project topic: define roles in <code>permissions.ts</code>, annotate every route, write a pure CASL ownership policy, and document the auth contract in your README.</p><p>On the right are three quick self-check questions covering live database lookups in <code>JwtAuthGuard</code>, hiding IDOR behind 404, and why shared <code>default</code> throttlers break campus NATs. Pause and answer all three before reading the green box.</p>`,
      `<p>Bên trái là danh sách bốn bước để bạn áp dụng Mốc 7 vào đề tài dự án riêng: khai báo vai trò trong <code>permissions.ts</code>, gắn decorator rõ ràng cho mọi route, viết chính sách sở hữu thuần bằng CASL, và ghi lại hợp đồng xác thực vào tệp README.</p><p>Bên phải là ba câu tự kiểm tra nhanh về lý do <code>JwtAuthGuard</code> đọc lại database, vì sao giấu lỗi IDOR sau mã 404, và vì sao dùng chung bộ đếm <code>default</code> lại khoá cả mạng NAT trường học. Hãy dừng lại tự trả lời trước khi xem hộp đáp án xanh.</p>`,
    ],
    [
      19,
      'Summary & Milestone 7 README contract',
      `<p>Milestone 7 turns an open database API into a real multi-user backend: Argon2id passwords and rotating SHA-256 refresh tokens, a closed-by-default global guard pipeline, pure CASL record ownership with optimistic locking, and NAT-safe login rate limiting backed by 31 green tests.</p><p>Finish by updating your project README with all auth endpoints, token TTLs, roles, <code>TRUST_PROXY=1</code>, and <code>SEED_PASSWORD</code> — then you are ready for Chapter 8.</p>`,
      `<p>Mốc 7 biến một API cơ sở dữ liệu mở thành một backend đa người dùng thực thụ: mật khẩu băm Argon2id cùng refresh token SHA-256 xoay vòng, chuỗi guard toàn cục mặc định đóng, quyền sở hữu bản ghi bằng CASL kèm khoá lạc quan, và giới hạn tốc độ đăng nhập an toàn cho NAT với 31 bài test xanh.</p><p>Bước cuối cùng là cập nhật README dự án ghi rõ các endpoint <code>/auth/*</code>, thời hạn token, các vai trò, <code>TRUST_PROXY=1</code> và cách chạy seed bằng <code>SEED_PASSWORD</code> — sau đó bạn đã sẵn sàng bước sang Chương 8.</p>`,
    ],
  ],
);
