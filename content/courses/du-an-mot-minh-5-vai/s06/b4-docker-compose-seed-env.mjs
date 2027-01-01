/**
 * 6.4 — Môi trường dev bằng Docker Compose, dữ liệu mẫu & cấu hình theo môi trường (dm5-6-4-docker-compose-seed-env).
 * Chương 6 — Nền kỹ thuật & quy trình code (mũ Dev, PM giám sát).
 * Nguồn đã kiểm: The Twelve-Factor App (Adam Wiggins / Heroku, 2011 — Factor III Config & Factor X Dev/Prod Parity);
 * GitLab.com Production Database Incident (Jan 31, 2017 — GitLab official Postmortem);
 * OWASP Secrets Management Cheat Sheet.
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, bash, out, ac, cs, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L64 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Chapter 6 · Lesson 6.4', 'Chương 6 · Bài 6.4', `
<h2>${t('6.4 — Reproducible dev environment with Docker Compose, seed data &amp; environment-based config', '6.4 — Môi trường dev bằng Docker Compose, dữ liệu mẫu &amp; cấu hình theo môi trường')}</h2>
<p class="lead">${t(
    '"It worked on my laptop last night!" is the most expensive sentence in student demos and real engineering teams alike. Hidden locally installed Postgres versions, manually inserted test rows nobody remembers, and hardcoded passwords inside <code>application.yml</code> turn every milestone demo into a gamble. This lesson teaches you how to make your entire development environment <strong>one-command reproducible</strong> using Docker Compose, idempotent fake seed scripts, and clean environment-based configuration (Twelve-Factor Factor III &amp; Factor X) — reusable across any project and demonstrated on LabFlow AI.',
    '"Hôm qua trên máy em chạy ngon lành mà!" là câu nói đắt giá nhất trong các buổi demo đồ án lẫn đội phần mềm ngoài đời. Phiên bản Postgres cài tay lộn xộn trên máy, vài dòng dữ liệu nhập tay không ai nhớ, cùng mật khẩu ghi cứng trong <code>application.yml</code> biến mỗi lần nộp mốc thành một canh bạc. Bài này dạy bạn biến toàn bộ môi trường lập trình thành <strong>một lệnh dựng sạch, tái lập 100%</strong> bằng Docker Compose, tập lệnh dữ liệu mẫu (seed) chạy lại an toàn và tách cấu hình theo môi trường (Twelve-Factor Nguyên tắc III &amp; X) — dùng lại được cho mọi đề tài và áp mẫu trên LabFlow AI.')}</p>

<h3>${t('Everyday picture: shipping a pre-measured meal kit vs telling a friend "just add spices from your cupboard"', 'Liên tưởng đời thường: hộp nguyên liệu nấu ăn định lượng sẵn so với dặn bạn "cứ lấy gia vị trong tủ nhà bạn"')}</h3>
<p>${t(
    'If you tell a friend "cook pho with whatever broth powder is in your kitchen," it will taste completely different in every apartment — and fail if they are missing star anise. A professional meal kit puts the exact weighed ingredients in one sealed box with a 3-step card so any kitchen produces the identical dish. In software, <strong>Docker Compose is the sealed infrastructure box</strong> (identical PostgreSQL 16, MailTrap/Mailpit, Redis/MQTT), <strong>Flyway + Seed SQL is the measured recipe</strong>, and <strong><code>.env</code> is the plug-in label</strong> that swaps only credentials and hostnames between Dev, Test, and Staging without touching a single line of code.',
    'Nếu bạn bảo bạn mình "cứ nấu phở bằng mấy gói gia vị có sẵn trong bếp nhà cậu ấy", mỗi nhà sẽ ra một mùi vị khác hẳn — và hỏng bét nếu nhà họ thiếu hoa hồi. Một hộp nguyên liệu định lượng sẵn đóng gọn đúng từng gam nguyên liệu kèm tờ hướng dẫn 3 bước để bếp nào cũng nấu ra y hệt một bát phở. Trong phần mềm, <strong>Docker Compose là hộp hạ tầng đóng gói sẵn</strong> (đúng bản PostgreSQL 16, MailTrap/Mailpit, Redis/MQTT), <strong>Flyway + Seed SQL là công thức định lượng</strong>, còn <strong><code>.env</code> là chiếc nhãn cắm ngoài</strong> chỉ thay mật khẩu và địa chỉ máy chủ giữa Dev, Test và Staging mà không sửa một dòng mã nguồn nào.')}</p>

<h3>${t('1. The Two Engineering Principles Behind Clean Environments (with verified sources)', '1. Hai nguyên tắc kỹ thuật đứng sau môi trường sạch (có nguồn kiểm chứng)')}</h3>
<ul>
<li>${t('<strong>The Twelve-Factor App (Adam Wiggins / Heroku, 2011):</strong> Two factors govern this lesson directly: <strong>Factor III (Config)</strong> — store everything that varies between deployments (DB URL, passwords, JWT secret, mail credentials, CORS origins) in <em>environment variables</em>, strictly separated from code; and <strong>Factor X (Dev/Prod Parity)</strong> — keep development, staging, and production as identical as possible in backing services (do NOT develop on H2 and deploy on PostgreSQL!).', '<strong>Chuẩn Twelve-Factor App (Adam Wiggins / Heroku, 2011):</strong> Hai nguyên tắc chi phối trực tiếp bài này: <strong>Nguyên tắc III (Config)</strong> — mọi thứ thay đổi theo môi trường (URL DB, mật khẩu, JWT secret, thông tin mail, CORS origin) phải nằm ở <em>biến môi trường</em>, tách hẳn khỏi mã nguồn; và <strong>Nguyên tắc X (Dev/Prod Parity)</strong> — giữ môi trường dev, staging và production giống nhau nhất có thể về dịch vụ nền (ĐỪNG code trên H2 rồi deploy lên PostgreSQL!).')}</li>
<li>${t('<strong>GitLab.com Production Database Outage (January 31, 2017 — GitLab Official Postmortem):</strong> During an emergency, an exhausted engineer intended to delete the PostgreSQL data directory on a <strong>replica (<code>db2</code>)</strong> to re-sync replication, but accidentally ran <code>rm -rf</code> on the <strong>primary (<code>db1</code>)</strong> — and then discovered all <strong>five backup and replication mechanisms had failed</strong>. <strong>Two direct lessons for your project:</strong> (1) always read and verify the exact hostname/target before running any destructive command (and keep reset scripts strictly scoped to local containers), and (2) regularly rehearse backup restores and full clean-start rebuild drills (Warning: this deletes project volume data. <code>docker compose down -v &amp;&amp; docker compose --profile full up --build --wait</code>) instead of assuming your schema, seed, and backup scripts truly work.', '<strong>Sự cố xoá nhầm CSDL Production của GitLab.com (31/01/2017 — Postmortem chính thức của GitLab):</strong> Giữa ca xử lý sự cố căng thẳng, một kỹ sư mệt mỏi định xoá thư mục dữ liệu của máy <strong>replica (<code>db2</code>)</strong> để đồng bộ lại, nhưng gõ nhầm <code>rm -rf</code> ngay trên máy <strong>primary (<code>db1</code>)</strong> — sau đó mới phát hiện cả <strong>5 cơ chế backup/replication đều hỏng</strong>. <strong>Hai bài học trực tiếp cho dự án của bạn:</strong> (1) luôn đọc kỹ tên máy/mục tiêu trước mọi lệnh phá huỷ (và giới hạn script reset chỉ chạy trên container cục bộ), và (2) thường xuyên diễn tập phục hồi backup và xoá trắng dựng lại CSDL từ đầu (Cảnh báo: lệnh này xoá dữ liệu volume dự án. <code>docker compose down -v &amp;&amp; docker compose --profile full up --build --wait</code>) thay vì mặc định migration, seed và bản sao lưu vẫn chạy tốt.')}</li>
</ul>

${cl('warn', `<strong>📋 ${t('Check First: Has your lecturer approved PostgreSQL (Q&amp;A 1 item)?', 'Kiểm trước khi dựng: Đã có giảng viên duyệt PostgreSQL (mục Q&amp;A 1) chưa?')}</strong><br>${t('The SWP391 Policies sheet specifies <strong>MySQL</strong> by default (see ', 'Sheet Policies của SWP391 ghi mặc định <strong>bắt buộc MySQL</strong> (xem ')}${lf(t('Technology choices', 'Stack và lý do chọn'))}${t('), so using PostgreSQL 16 + Testcontainers PostgreSQL MUST be asked and approved by your lecturer in Week 1 (card <strong>Q&amp;A 1</strong> on CT Work). <strong>Fallback if required to use MySQL:</strong> keep the exact same Twelve-Factor &amp; Docker Compose workflow using <code>mysql:8</code> + <strong>Testcontainers MySQL</strong>, replace PostgreSQL\'s exclusion constraint with <code>UNIQUE(resource_id, slot_id)</code> + a DB transaction, and record the decision in an <strong>ADR</strong>.', '), nên việc dùng PostgreSQL 16 + Testcontainers PostgreSQL PHẢI được hỏi và giảng viên duyệt ngay tuần 1 (thẻ <strong>Q&amp;A 1</strong> trên CT Work). <strong>Phương án dự phòng nếu bắt buộc dùng MySQL:</strong> giữ nguyên toàn bộ quy trình Twelve-Factor &amp; Docker Compose nhưng dùng <code>mysql:8</code> + <strong>Testcontainers MySQL</strong>, thay exclusion constraint của PostgreSQL bằng <code>UNIQUE(resource_id, slot_id)</code> + transaction, và ghi rõ quyết định vào <strong>ADR</strong>.')}`)}

<h3>${t('2. Environment Configuration Matrix (reusable 4-environment table + LabFlow mapping)', '2. Ma trận Cấu hình theo Môi trường (bảng 4 môi trường dùng lại được + ánh xạ LabFlow)')}</h3>
<p>${t('Never edit <code>application.yml</code> when switching from local dev to CI or Staging! Instead, keep ONE <code>application.yml</code> with <code>${ENV_VAR}</code> placeholders and thin Spring profiles (see ', 'Đừng bao giờ sửa <code>application.yml</code> mỗi khi chuyển từ máy cá nhân sang CI hay Staging! Hãy giữ MỘT <code>application.yml</code> dùng biến <code>${ENV_VAR}</code> kèm các Spring profile mỏng (xem chi tiết ở ')}${cs('spring-boot', 'sb-3-7-profile-config', 'Spring Boot 3.7 — Profiles &amp; typed config')} ${t('and ', 'và ')}${cs('deploy-vps', 'deploy-4-1-cau-hinh-song-ngoai-tao-tac', 'Deploy VPS 4.1 — Config lives outside the artifact')}).</p>

${bang(
  [t('Setting / Concern', 'Hạng mục cấu hình'), t('Local Dev (Docker Compose)', 'Dev cục bộ (Docker Compose)'), t('Automated Test / CI', 'Test tự động / CI'), t('Demo / Staging', 'Demo / Staging'), t('Production (Enterprise)', 'Production (Doanh nghiệp)')],
  [
    [t('<strong>Database engine</strong>', '<strong>Hệ quản trị CSDL</strong>'), t('PostgreSQL 16 container (local volume)', 'Container PostgreSQL 16 (volume cục bộ)'), t('Testcontainers PostgreSQL 16 (ephemeral)', 'Testcontainers PostgreSQL 16 (dùng xong huỷ)'), t('Managed/Docker PostgreSQL 16 (isolated DB)', 'PostgreSQL 16 riêng biệt (tách hẳn DB dev)'), t('Managed HA PostgreSQL + daily tested backups', 'PostgreSQL HA có sao lưu kiểm phục hồi hằng ngày')],
    [t('<strong>Schema creation</strong>', '<strong>Tạo lược đồ bảng</strong>'), t('Flyway auto-migrate + <code>ddl-auto: validate</code>', 'Flyway tự chạy + <code>ddl-auto: validate</code>'), t('Flyway auto-migrate on empty container', 'Flyway tự chạy trên container trắng'), t('Flyway migrate before traffic switch', 'Flyway chạy trước khi mở lưu lượng'), t('Reviewed Flyway migration + zero-downtime plan', 'Migration qua review + kế hoạch không downtime')],
    [t('<strong>Seed data</strong>', '<strong>Dữ liệu mẫu (Seed)</strong>'), t('Synthetic demo seed enabled via dev script/profile', 'Bật nạp dữ liệu giả qua script/profile dev'), t('Per-test fixtures created inside test methods', 'Mỗi test tự tạo fixture tối thiểu riêng'), t('Curated fake demo dataset (resettable before demo)', 'Bộ dữ liệu demo giả sạch (reset được trước demo)'), t('<strong>NEVER run dev seed!</strong> Only reference lookup data (roles)', '<strong>CẤM chạy seed dev!</strong> Chỉ nạp bảng tham chiếu (roles)')],
    [t('<strong>Email service</strong>', '<strong>Dịch vụ Email</strong>'), t('MailTrap sandbox (or local Mailpit)', 'MailTrap sandbox (hoặc Mailpit cục bộ)'), t('Mocked / GreenMail / disabled sender', 'Mock / GreenMail / tắt gửi thật'), t('MailTrap sandbox (SWP391 rule)', 'MailTrap sandbox (luật SWP391)'), t('Verified SMTP / SES / Postmark with SPF/DKIM', 'SMTP / SES / Postmark thật có SPF/DKIM')],
    [t('<strong>Secrets source</strong>', '<strong>Nguồn bí mật</strong>'), t('Local gitignored <code>.env</code> file', 'Tệp <code>.env</code> cục bộ nằm trong <code>.gitignore</code>'), t('Dummy test secrets inside test profile', 'Giá trị giả dùng riêng trong profile test'), t('GitHub Secrets / server env file (chmod 600)', 'GitHub Secrets / tệp env trên server (chmod 600)'), t('Vault / AWS Secrets Manager + rotation', 'Vault / AWS Secrets Manager + xoay khoá định kỳ')]
  ]
)}

<h3>${t('3. Docker Compose Architecture: Two Modes for Daily Dev vs Clean Demo', '3. Kiến trúc Docker Compose: Hai chế độ cho Code hằng ngày vs Demo trên máy sạch')}</h3>
<p>${t('For full Compose mechanics (volumes, networks, healthchecks, multi-file overrides), refer to ', 'Để xem sâu từng chỉ thị Compose (volume, mạng, healthcheck, tách file dev/prod), đọc ')}${cs('docker', 'dk-9-3-thu-tu-khoi-dong', 'Docker 9.3 — depends_on &amp; healthcheck')} ${t('and ', 'và ')}${cs('docker', 'dk-9-5-nhieu-file', 'Docker 9.5 — Dev vs Prod Compose')}${t('. On a capstone project like LabFlow (see ', '. Với đồ án như LabFlow (xem ')}${lf(t('Environment setup', 'Dựng môi trường từ số 0'))}${t('), running in <strong>two clear modes</strong> keeps your daily coding fast while guaranteeing a 1-command demo:', '), vận hành theo <strong>hai chế độ tách bạch</strong> giúp code hằng ngày cực nhanh mà vẫn bảo đảm dựng demo bằng đúng 1 lệnh:')}</p>

<pre><code>${t(`  MODE A — Daily Coding (Fast hot-reload in IDE)
  +-------------------+      +-------------------------------+
  | IDE: Spring Boot  | ---&gt; | Docker Compose (infra only):  |
  | Vite (localhost)  |      |  - postgres:16 (127.0.0.1)    |
  +-------------------+      |  - mailpit / MailTrap         |
                             +-------------------------------+

  MODE B — Clean-Machine Demo / Examiner Package (1 command)
  $ docker compose --profile full up --build --wait
  +----------------------------------------------------------+
  | Docker Network (private)                                 |
  |  [frontend :80] -&gt; [backend :8080] -&gt; [postgres:16] |
  |                         (waits for pg healthcheck!)      |
  +----------------------------------------------------------+`, `  Làm hằng ngày · Chạy Spring Boot và Vite từ máy, Compose dựng hạ tầng
    ↓
  Tích hợp · Dựng đủ dịch vụ, đợi PostgreSQL sẵn sàng, kiểm kết nối backend`)}</code></pre>

<p>${t('Illustrative minimal skeleton showing <code>127.0.0.1</code> binding + healthcheck (generic — adapt and hand-write yours):', 'Khung sườn minh hoạ tối giản cách gắn <code>127.0.0.1</code> + healthcheck (tổng quát — bạn tự viết tay bản của mình):')}</p>
${out(`services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: \${DB_NAME:-app_dev}
      POSTGRES_USER: \${DB_USER:-app_user}
      POSTGRES_PASSWORD: "\${DB_PASSWORD:?Set DB_PASSWORD in .env}"
    ports: ["127.0.0.1:5432:5432"]   # Localhost only! Never 0.0.0.0 on VPS
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${DB_USER:-app_user} -d \${DB_NAME:-app_dev}"]
      interval: 5s
      timeout: 3s
      retries: 10
    volumes: ["pgdata:/var/lib/postgresql/data"]
  backend:
    profiles: [full]
    build: ./backend
    depends_on:
      postgres: { condition: service_healthy }
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/\${DB_NAME:-app_dev}
      SPRING_DATASOURCE_USERNAME: \${DB_USER:-app_user}
      SPRING_DATASOURCE_PASSWORD: "\${DB_PASSWORD:?Set DB_PASSWORD}"
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:8080/actuator/health"]
      interval: 5s
      timeout: 3s
      retries: 20
  frontend:
    profiles: [full]
    build: ./frontend
    depends_on:
      backend: { condition: service_healthy }
    ports: ["127.0.0.1:8081:80"]
volumes:
  pgdata:`)}
<p>${t("This example assumes two Dockerfiles, a frontend proxy to backend:8080 and curl inside the backend image. Make the health endpoint report ready only after Flyway succeeds.", "Ví dụ giả định có 2 Dockerfile, giao diện chuyển tiếp tới backend:8080 và ảnh backend có curl. Chỉ báo sẵn sàng ở điểm kiểm sức khoẻ sau khi Flyway chạy xong.")}</p>

${note(t('<strong>Look at the password setting <code>\${DB_PASSWORD:?Set DB_PASSWORD in .env}</code>!</strong> Instead of silently falling back to a weak default like <code>postgres</code>, Docker Compose fails loudly with a helpful message if someone forgot to copy <code>.env.example</code> to <code>.env</code>.', '<strong>Để ý phần mật khẩu <code>\${DB_PASSWORD:?Set DB_PASSWORD in .env}</code>!</strong> Thay vì âm thầm dùng mật khẩu mặc định yếu như <code>postgres</code>, Docker Compose báo lỗi rõ ràng ngay nếu ai đó quên sao chép <code>.env.example</code> sang <code>.env</code>.'))}

<h3>${t('4. Designing Seed Data That Works Every Time (Reference Data vs Demo Data)', '4. Thiết kế Dữ liệu mẫu (Seed Data) chạy lần nào ăn lần đó (Dữ liệu tham chiếu vs Dữ liệu demo)')}</h3>
<p>${t('A very common mistake is dumping demo users and fake bookings straight into Flyway <code>V1__init.sql</code>. When the system moves to production (or when you run unit/integration tests expecting an empty table), fake demo rows pollute everything! Split seed data cleanly into <strong>two categories</strong> (see ', 'Một lỗi cực kỳ phổ biến là nhét luôn người dùng ảo và lịch đặt mẫu vào thẳng Flyway <code>V1__init.sql</code>. Khi hệ thống lên môi trường thật (hoặc khi chạy integration test cần bảng trống), dữ liệu demo sẽ làm bẩn toàn bộ! Hãy tách dữ liệu mẫu làm <strong>hai loại rõ ràng</strong> (xem ')}${cs('spring-boot', 'sb-8-3-seed-data', 'Spring Boot 8.3 — Reference seed data')}):</p>
<ol>
<li>${t('<strong>Reference / Lookup Data (inside Flyway migrations):</strong> Rows the app <em>cannot function without</em> in ANY environment — e.g., the 5 static <code>roles</code> (<code>STUDENT, LECTURER, STAFF, MANAGER, ADMIN</code>) or default system policy keys. Always written idempotently (<code>ON CONFLICT DO NOTHING</code>).', '<strong>Dữ liệu tham chiếu bắt buộc (nằm trong Flyway migration):</strong> Những dòng mà ứng dụng <em>không thể chạy nếu thiếu</em> ở MỌI môi trường — ví dụ 5 mã <code>roles</code> cố định (<code>STUDENT, LECTURER, STAFF, MANAGER, ADMIN</code>) hoặc bảng khoá chính sách mặc định. Luôn viết theo kiểu idempotent (<code>ON CONFLICT DO NOTHING</code>).')}</li>
<li>${t('<strong>Synthetic Demo Data (separate <code>database/seed/dev-seed.sql</code>):</strong> Fake buildings, labs, equipment, sample reservations, maintenance tickets, and <strong>5 demo accounts</strong> (1 per role: <code>student1@demo.local</code>, <code>lecturer1@demo.local</code>, <code>staff1@demo.local</code>, <code>manager1@demo.local</code>, <code>admin@demo.local</code> with BCrypt-hashed demo passwords documented in <code>README.md</code>). Must be <strong>idempotent</strong> (running the script twice creates ZERO duplicates) and paired with a <strong>1-command reset</strong> before every milestone demo.', '<strong>Dữ liệu demo giả lập (nằm riêng ở <code>database/seed/dev-seed.sql</code>):</strong> Toà nhà, phòng lab, thiết bị, vài lượt đặt mẫu, phiếu bảo trì và <strong>5 tài khoản demo</strong> (mỗi vai đúng 1 tài khoản: <code>student1@demo.local</code>, <code>lecturer1@demo.local</code>, <code>staff1@demo.local</code>, <code>manager1@demo.local</code>, <code>admin@demo.local</code> dùng mật khẩu đã băm BCrypt ghi rõ trong <code>README.md</code>). Phải đảm bảo <strong>idempotent</strong> (chạy hai lần KHÔNG tạo bản ghi trùng) và đi kèm <strong>lệnh reset 1 dòng</strong> dùng trước mọi buổi demo.')}</li>
</ol>

<p>${t('Standard <strong>Reset-to-Clean-Demo</strong> drill every ', 'Bài kiểm <strong>Reset về bản Demo sạch</strong> mà mũ ')}${mu('C5', en)} ${t('runs before every milestone submission (note: wrapping <code>psql</code> in single-quoted <code>sh -c</code> expands <code>$POSTGRES_USER</code> and <code>$POSTGRES_DB</code> inside the container so it works even if your host shell has not exported <code>.env</code>):', 'bắt buộc chạy trước mỗi mốc nộp (lưu ý: bọc <code>psql</code> trong nháy đơn <code>sh -c</code> để <code>$POSTGRES_USER</code> và <code>$POSTGRES_DB</code> được mở rộng ngay bên trong container, tránh lỗi rỗng biến khi shell máy chủ chưa export <code>.env</code>):')}</p>
${bash(`# ${t("WARNING: down -v deletes project volume data. Use a disposable copy only.", "CẢNH BÁO: down -v xoá dữ liệu volume dự án. Chỉ dùng bản thử riêng.")}
(
  set -e
  docker compose down -v
  docker compose --profile full up --build --wait backend
  db() {
    docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" "$@"' sh "$@"
  }
  snapshot() {
    db -At -c 'SELECT to_jsonb(u) FROM users u ORDER BY id;'
  }
  db < database/seed/dev-seed.sql
  first=$(snapshot)
  db < database/seed/dev-seed.sql
  second=$(snapshot)
  test -n "$first"
  test "$first" = "$second"
)`)}
<p>${t("This example checks users only. Repeat for every seeded table, ordering by the full key. Compare row counts and values with the expected fixture too. A zero exit code alone is insufficient.", "Ví dụ chỉ kiểm bảng users. Lặp lại cho từng bảng đã nạp, sắp theo đủ các cột khoá. So cả số dòng và giá trị với bộ mẫu dự kiến. Chỉ nhìn mã thoát 0 thì chưa đủ.")}</p>

<h3>🕵️ ${t('The security &amp; hacker angle: exposed Docker DB ports &amp; real PII inside seed files', 'Góc bảo mật &amp; hacker: mở toang cổng DB Docker ra Internet &amp; lộ dữ liệu thật trong tệp seed')}</h3>
<ul>
<li>${t('<strong>Binding <code>"5432:5432"</code> on a VPS bypasses UFW firewall:</strong> Docker writes directly to <code>iptables</code>, meaning <code>ports: ["5432:5432"]</code> exposes PostgreSQL to the entire public Internet (<code>0.0.0.0</code>)! Bots scan port 5432 continuously and ransom/wipe databases with weak passwords within hours (see ', '<strong>Gắn <code>"5432:5432"</code> trên VPS sẽ đi vòng qua tường lửa UFW:</strong> Docker ghi thẳng vào <code>iptables</code>, khiến <code>ports: ["5432:5432"]</code> phơi thẳng PostgreSQL ra toàn Internet (<code>0.0.0.0</code>)! Bot quét cổng 5432 liên tục và sẽ mã hoá tống tiền hoặc xoá sạch DB dùng mật khẩu yếu chỉ trong vài giờ (xem ')}${cs('deploy-vps', 'deploy-12-3-cong-mo-ra-internet', 'Deploy VPS 12.3')}${t('). <strong>Fix:</strong> Always bind <code>127.0.0.1:5432:5432</code> in dev, and remove host port exposure completely on staging/prod (only the internal Docker network talks to Postgres).', '). <strong>Cách phòng:</strong> Luôn gắn <code>127.0.0.1:5432:5432</code> ở dev, và bỏ hẳn <code>ports:</code> trên staging/prod (chỉ mạng nội bộ Docker mới nối tới Postgres).')}</li>
<li>${t('<strong>Real personal data (PII) in <code>seed.sql</code>:</strong> Never copy classmates\' real emails, student IDs, or phone numbers into seed files (violates privacy and SEP490 Package rules). Use strictly <code>@demo.local</code> or <code>@example.com</code> synthetic accounts.', '<strong>Dữ liệu cá nhân thật (PII) trong tệp <code>seed.sql</code>:</strong> Tuyệt đối không lấy email thật, mã sinh viên thật hay số điện thoại bạn học cho vào tệp seed (vi phạm quyền riêng tư và luật Software Package SEP490). Chỉ dùng tài khoản giả đuôi <code>@demo.local</code> hoặc <code>@example.com</code>.')}</li>
<li>${t('<strong><code>VITE_*</code> variables are PUBLIC in the browser!</strong> Remember ', '<strong>Biến <code>VITE_*</code> ở frontend hoàn toàn CÔNG KHAI trên trình duyệt!</strong> Nhớ bài ')}${cs('react', 'rx-14-2-api-that', 'React 14.2')}${t(': Vite bakes every <code>VITE_*</code> variable straight into the compiled JS bundle. Put ONLY public values (like <code>VITE_API_BASE_URL</code>) there — NEVER JWT secrets, MailTrap passwords, or AI API keys!', ': Vite nhúng thẳng mọi biến <code>VITE_*</code> vào gói JS gửi xuống trình duyệt. Chỉ đặt giá trị công khai (như <code>VITE_API_BASE_URL</code>) ở đó — TUYỆT ĐỐI không đặt JWT secret, mật khẩu MailTrap hay API key AI!')}</li>
</ul>

<h3>${t('5. Four common environment bugs — and how to prevent them', '5. Bốn lỗi môi trường hay gặp — và cách chặn trước')}</h3>
<ul>
<li>${t('<strong><code>spring.jpa.hibernate.ddl-auto=update</code> left on in dev:</strong> Hibernate silently mutates your local tables behind Flyway\'s back; then when the lecturer runs your app on a fresh DB, Flyway fails with missing columns! Fix: lock <code>ddl-auto: validate</code> from Day 1 (see ', '<strong>Để <code>spring.jpa.hibernate.ddl-auto=update</code> ở dev:</strong> Hibernate âm thầm sửa bảng sau lưng Flyway; tới lúc giảng viên chạy trên DB sạch thì Flyway nổ lỗi thiếu cột! Cách chặn: khoá cứng <code>ddl-auto: validate</code> từ Ngày 1 (xem ')}${cs('spring-boot', 'sb-8-1-vi-sao-flyway', 'Spring Boot 8.1')}).</li>
<li>${t('<strong>Backend starts before Postgres finishes booting:</strong> Compose starts containers in parallel, causing Spring Boot to crash with <code>Connection refused</code>. Fix: add a Postgres <code>healthcheck</code> and <code>depends_on: { postgres: { condition: service_healthy } }</code>.', '<strong>Backend bật trước khi Postgres kịp khởi động xong:</strong> Compose bật các container song song khiến Spring Boot sập với lỗi <code>Connection refused</code>. Cách chặn: thêm <code>healthcheck</code> cho Postgres và <code>depends_on: { postgres: { condition: service_healthy } }</code>.')}</li>
<li>${t('<strong>Timezone mismatch (local laptop UTC+7 vs Docker Linux UTC):</strong> Bookings shift by 7 hours when run inside Docker! Fix: store <code>timestamptz</code> (UTC) in PostgreSQL, set JVM/Postgres timezone explicitly to UTC, and format display in <code>Asia/Ho_Chi_Minh</code> on UI.', '<strong>Lệch múi giờ (laptop UTC+7 so với container Linux UTC):</strong> Lịch đặt phòng lệch đúng 7 tiếng khi chạy trong Docker! Cách chặn: lưu <code>timestamptz</code> (UTC) trong PostgreSQL, cố định múi giờ JVM/Postgres là UTC và chỉ định dạng hiển thị <code>Asia/Ho_Chi_Minh</code> ở giao diện.')}</li>
<li>${t('<strong>Seed data hardcoded with past dates:</strong> Bookings seeded for the example date "2026-10-15" look expired and empty during the defense demo! Fix: write SQL seed timestamps relative to <code>CURRENT_DATE</code> (e.g., <code>CURRENT_DATE + INTERVAL \'1 day\'</code>) so demo screens always look alive on any day.', '<strong>Ghi cứng ngày quá khứ trong tệp seed:</strong> Lịch đặt seed cứng ngày ví dụ "2026-10-15" đến buổi bảo vệ đều hết hạn và màn hình trống trơn! Cách chặn: viết mốc thời gian seed theo ngày tương đối <code>CURRENT_DATE</code> (vd <code>CURRENT_DATE + INTERVAL \'1 day\'</code>) để ngày nào mở demo dữ liệu cũng luôn tươi mới.')}</li>
</ul>

${phongVan([
  [t('"How do you make sure a new teammate or defense examiner can run your full project in minutes without environment bugs?"', '"Bạn làm thế nào để thành viên mới hoặc hội đồng bảo vệ chạy được trọn dự án trong vài phút mà không bị lỗi môi trường?"'), t('We follow Twelve-Factor parity: Docker Compose pins exact PostgreSQL 16 with a healthcheck and localhost-only port binding, Flyway owns 100% of schema migrations with Hibernate set to validate, all credentials live in environment variables documented in .env.example, and an idempotent dev-seed script using relative dates (CURRENT_DATE) creates realistic fake demo accounts per role — verified before every milestone on a disposable project (volume data is deleted) with docker compose down -v followed by a fresh boot.', 'Em áp dụng chuẩn Twelve-Factor: Docker Compose ghim đúng PostgreSQL 16 kèm healthcheck và chỉ mở cổng trên localhost, Flyway nắm 100% migration với Hibernate đặt chế độ validate, mọi bí mật nằm trong biến môi trường khai báo ở .env.example, và một script seed idempotent dùng ngày tương đối (CURRENT_DATE) tạo sẵn bộ tài khoản demo giả theo từng vai — được diễn tập trước mỗi mốc bằng lệnh xoá trắng volume rồi dựng lại từ đầu.')]
], en)}

${apDung([
  [t('Different topic — Multi-vendor E-commerce Marketplace', 'Đề tài khác — Sàn thương mại điện tử nhiều người bán'), t('Your <code>docker-compose.yml</code> runs PostgreSQL 16 + Redis (for cart/rate-limit) + MinIO (S3-compatible local storage for product images) + Mailpit. Your idempotent <code>dev-seed.sql</code> creates 2 fake shops, 20 products with realistic stock counts, 1 buyer, 1 seller, and 1 admin — zero real payment card numbers or customer emails.', 'Tệp <code>docker-compose.yml</code> của sàn TMĐT dựng PostgreSQL 16 + Redis (giỏ hàng/rate-limit) + MinIO (lưu ảnh sản phẩm tương thích S3 cục bộ) + Mailpit. Tệp <code>dev-seed.sql</code> idempotent tạo 2 shop ảo, 20 sản phẩm có tồn kho hợp lý, 1 người mua, 1 người bán và 1 admin — không bao giờ chứa số thẻ thật hay email thật.')],
  [t('Real 5-person team (SEP490 Capstone)', 'Đồ án nhóm thật 5 người (SEP490)'), t('One teammate owning infrastructure/DevOps maintains <code>docker-compose.yml</code> and <code>.env.example</code>, while the database owner maintains Flyway + <code>dev-seed.sql</code>. Whenever someone adds a table or env var, their PR updates Flyway + <code>.env.example</code> together so the other 4 teammates only run <code>git pull</code> and keep working.', 'Một thành viên phụ trách hạ tầng/DevOps giữ <code>docker-compose.yml</code> và <code>.env.example</code>, còn thành viên phụ trách CSDL giữ Flyway + <code>dev-seed.sql</code>. Hễ ai thêm bảng hay thêm biến môi trường, PR của họ cập nhật luôn Flyway + <code>.env.example</code> để 4 bạn còn lại chỉ cần <code>git pull</code> là chạy tiếp.')],
  [t('Large enterprise / outsourcing company (FPT Software, 20–100 people)', 'Công ty lớn / dự án outsourcing (FPT Software, 20–100 người)'), t('Companies standardize dev setups via Dev Containers (<code>.devcontainer/devcontainer.json</code>) or shared Staging Kubernetes namespaces, pull secrets dynamically from HashiCorp Vault / AWS Secrets Manager (no manual <code>.env</code> files on production servers), and run automated nightly anonymized database snapshots for QA environments.', 'Doanh nghiệp chuẩn hoá máy dev qua Dev Containers (<code>.devcontainer/devcontainer.json</code>) hoặc namespace Kubernetes Staging dùng chung, kéo bí mật động từ HashiCorp Vault / AWS Secrets Manager (không chép tay tệp <code>.env</code> lên production) và có job ẩn danh hoá dữ liệu tự động mỗi đêm cho môi trường QA.')]
], en)}

${viecLabflow([
  [t('Under hats C3 + C4, create LabFlow\'s <code>docker-compose.yml</code> (Postgres 16 pinned, <code>127.0.0.1:5432:5432</code>, healthcheck, fail-fast password env var), update <code>.env.example</code>, configure <code>application.yml</code> with <code>ddl-auto: validate</code>, and write an idempotent <code>database/seed/dev-seed.sql</code> using fake <code>@demo.local</code> accounts and relative dates.', 'Dưới mũ C3 + C4, tạo <code>docker-compose.yml</code> cho LabFlow (ghim Postgres 16, gắn <code>127.0.0.1:5432:5432</code>, có healthcheck, ép lỗi ngay nếu thiếu biến mật khẩu), cập nhật <code>.env.example</code>, đặt <code>ddl-auto: validate</code> trong <code>application.yml</code> và viết <code>database/seed/dev-seed.sql</code> idempotent dùng tài khoản giả <code>@demo.local</code> cùng ngày tương đối.'), t('C5 uses a disposable copy. This command deletes project volume data. <code>docker compose down -v &amp;&amp; docker compose --profile full up --build --wait backend</code> starts the backend. Running <code>dev-seed.sql</code> TWICE exits 0 with identical keys, row counts and values in every seeded table, <code>/actuator/health</code> returns <code>UP</code>, and every demo role logs in cleanly.', 'C5 dùng bản thử riêng. Lệnh sau xoá dữ liệu volume dự án. <code>docker compose down -v &amp;&amp; docker compose --profile full up --build --wait backend</code> khởi động backend. Nạp <code>dev-seed.sql</code> HAI LẦN liên tiếp đều thoát mã 0, so từng bảng thấy khớp khoá, số dòng và giá trị, <code>/actuator/health</code> trả <code>UP</code> và từng vai demo đăng nhập thành công.')]
], en)}

${thuatNgu([
  ['Twelve-Factor Config (Factor III)', t('Storing environment-specific settings (URLs, secrets, flags) in environment variables outside code so one build artifact runs in any environment.', 'Lưu cấu hình đặc thù theo môi trường (URL, bí mật, cờ tính năng) trong biến môi trường ngoài mã nguồn để một bản build chạy được ở mọi môi trường.')],
  ['Dev/Prod Parity (Factor X)', t('Keeping local development services (DB engine, version) identical to staging/production to prevent environment-only bugs.', 'Giữ dịch vụ ở máy dev (loại CSDL, phiên bản) giống sát staging/production để tránh lỗi chỉ nổ khi triển khai.')],
  ['Idempotent Seed Script', t('A seed script that produces the exact same database state whether executed once or ten times (e.g., using <code>ON CONFLICT DO NOTHING</code>).', 'Tập lệnh nạp dữ liệu mẫu cho ra đúng một trạng thái CSDL dù chạy một lần hay mười lần (vd dùng <code>ON CONFLICT DO NOTHING</code>).')],
  ['Docker Healthcheck', t('A command Docker runs periodically inside a container (e.g., <code>pg_isready</code>) so dependent services wait until the DB actually accepts connections.', 'Lệnh Docker chạy định kỳ trong container (vd <code>pg_isready</code>) để dịch vụ phụ thuộc chờ tới khi DB thật sự sẵn sàng nhận kết nối.')],
  [t('Synthetic Data', 'Synthetic Data (Dữ liệu giả lập)'), t('Artificially generated realistic demo records containing zero real personal information (PII).', 'Dữ liệu mẫu giống thật được tạo nhân tạo, tuyệt đối không chứa thông tin cá nhân thật (PII).')]
], en)}

${tomTat([
  t('Follow Twelve-Factor Factors III &amp; X: zero secrets in code, all config via env vars documented in <code>.env.example</code>, and real PostgreSQL 16 in Docker Compose matching production.', 'Giữ chuẩn Twelve-Factor III &amp; X: không có bí mật trong code, mọi cấu hình qua biến môi trường khai báo ở <code>.env.example</code>, và dùng đúng PostgreSQL 16 trong Docker Compose.'),
  t('Always bind local DB ports to <code>127.0.0.1:5432:5432</code>, add a Postgres <code>healthcheck</code>, and lock Hibernate to <code>ddl-auto: validate</code> so Flyway is the sole schema authority.', 'Luôn gắn cổng DB cục bộ vào <code>127.0.0.1:5432:5432</code>, thêm <code>healthcheck</code> cho Postgres và khoá Hibernate ở <code>ddl-auto: validate</code> để Flyway là nguồn sự thật duy nhất của schema.'),
  t('Separate Reference Data (inside Flyway) from Synthetic Demo Seed (<code>database/seed/dev-seed.sql</code>), make the seed idempotent with relative dates (<code>CURRENT_DATE</code>), and ban real PII.', 'Tách Dữ liệu tham chiếu (trong Flyway) khỏi Dữ liệu demo giả (<code>database/seed/dev-seed.sql</code>), viết seed idempotent dùng ngày tương đối (<code>CURRENT_DATE</code>) và cấm tuyệt đối dữ liệu cá nhân thật.'),
  t('Use a disposable copy. This deletes project volume data. <code>docker compose down -v</code> → fresh boot → double seed before every milestone so demo day never turns into a surprise.', 'Chỉ dùng bản thử riêng. Lệnh này xoá dữ liệu volume dự án. <code>docker compose down -v</code> → dựng sạch → chạy seed hai lần trước mọi mốc nộp để ngày demo không bao giờ gặp bất ngờ.')
], en)}
<p>${t('Cross-references: ', 'Đọc thêm: ')}${cs('docker', 'dk-9-3-thu-tu-khoi-dong', 'Docker 9.3 — Healthcheck &amp; startup order')} · ${cs('spring-boot', 'sb-3-7-profile-config', 'Spring Boot 3.7 — Profiles')} · ${cs('spring-boot', 'sb-8-1-vi-sao-flyway', 'Spring Boot 8.1 — Why Flyway')} · ${ac('software-development-project', 'swp391-9-1-docker-devops', 'SWP391 9.1 — Docker &amp; DevOps')}. ${t('Next: ', 'Bài tiếp: ')}${dm('dm5-6-5-tu-review-code-ai', t('6.5 — Self-reviewing code as if someone else wrote it &amp; AI review without ghostwriting', '6.5 — Tự review code như người khác viết &amp; AI review không viết hộ'))}.</p>
`);
};

export default {
  title: '6.4 — Reproducible dev environment with Docker Compose, seed data & environment-based config|||6.4 — Môi trường dev bằng Docker Compose, dữ liệu mẫu & cấu hình theo môi trường',
  slug: 'dm5-6-4-docker-compose-seed-env',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Dựng môi trường dev tái lập 1 lệnh chuẩn Twelve-Factor (Factor III & X) cùng bài học GitLab 2017: ma trận cấu hình 4 môi trường, Docker Compose hai chế độ có healthcheck & khoá 127.0.0.1, tách dữ liệu tham chiếu vs seed idempotent ngày tương đối và áp sang sàn TMĐT, SEP490 và doanh nghiệp.',
  content: L64(true) + L64(false),
};
