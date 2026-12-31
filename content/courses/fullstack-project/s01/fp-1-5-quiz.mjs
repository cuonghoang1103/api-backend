/**
 * 1.5 — Kiểm tra Chương 1 (soạn 24/11/2026, agent fsp). BÀI THÊM (không có trong khung), slug mới fp-1-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 1.1–1.4 (PostgreSQL 18.7, create-vite 9.3.4, typescript-eslint 8.74.0, Express 5.3.0).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '1.5 — Chapter 1 quiz|||1.5 — Kiểm tra Chương 1',
  slug: 'fp-1-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: tiêu chí chấp nhận vs Definition of Done, MoSCoW, đường không vui, khoá ghép của bảng thích, UUIDv7, lưu khoá ảnh, lỗi ERESOLVE, biến VITE_, npm run dev --workspaces, EADDRINUSE mà không ai LISTEN.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while building ChiaSe's Chapter 1. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write acceptance criteria as HTTP requests and status codes, including unhappy paths.</li>
<li>I can explain each constraint in the SQL draft and which test proves it.</li>
<li>I know what a peer-dependency conflict means and why --force is the wrong reflex.</li>
<li>I know which environment variables are public in a Vite app.</li>
<li>My Checkpoint 1 passes on a clean clone.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi dựng Chương 1 của ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được tiêu chí chấp nhận dưới dạng request HTTP và mã trạng thái, có cả đường không vui.</li>
<li>Tôi giải thích được từng ràng buộc trong SQL nháp và phép thử nào chứng minh nó.</li>
<li>Tôi biết xung đột peer dependency nghĩa là gì và vì sao --force là phản xạ sai.</li>
<li>Tôi biết biến môi trường nào là công khai trong ứng dụng Vite.</li>
<li>Checkpoint 1 của tôi đạt trên bản clone sạch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Which line is an acceptance criterion for story U4 ("author edits/deletes own posts"), rather than part of the Definition of Done?|||Dòng nào là tiêu chí chấp nhận của story U4 ("tác giả sửa/xoá bài của mình"), chứ không phải một mục của Definition of Done?',
        options: [
          'A non-author’s PATCH returns 403 and leaves the post unchanged|||PATCH của người khác trả 403 và giữ nguyên bài',
          'The npm run check command reports no errors|||Lệnh npm run check không báo lỗi',
          'Docker Compose starts the app on a clean development machine|||Docker Compose chạy ứng dụng trên máy sạch',
          'CI passes on the submitted commit|||CI xanh với commit đã nộp',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Acceptance criteria are specific to one story (this PATCH, this 403). The other three apply to every story — that is the Definition of Done.|||VI: Tiêu chí chấp nhận riêng cho một story (PATCH này, 403 này). Ba lựa chọn còn lại áp cho mọi story — đó là Definition of Done.',
      },
      {
        question: 'Under MoSCoW, where does "private messages between users" belong for ChiaSe v1, and why write it down at all?|||Theo MoSCoW, "nhắn tin riêng giữa người dùng" thuộc nhóm nào ở ChiaSe v1, và sao phải ghi nó ra?',
        options: [
          'Must for v1, to cover core social features|||Must ở v1 để đủ tính năng mạng xã hội',
          'Won’t for v1, to record the scope boundary|||Won’t ở v1 để ghi rõ giới hạn phạm vi',
          'Should for v1, to allow a short delay|||Should ở v1 để có thể lùi lịch một chút',
          'Could for v1, to fill any spare capacity|||Could ở v1 để tận dụng thời gian dư',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Messaging brings new privacy rules and flows; it was cut on purpose. Writing Won\'t items protects scope — an unwritten cut gets reopened every week.|||VI: Nhắn tin kéo theo luật riêng tư và luồng mới; nó bị cắt có chủ ý. Ghi rõ mục Won\'t để bảo vệ phạm vi — cắt mà không ghi thì tuần nào cũng bị mở lại.',
      },
      {
        question: 'In the SQL draft, a second INSERT of the same (user_id, post_id) into likes failed with "duplicate key value violates unique constraint likes_pkey". What does this prove?|||Trong SQL nháp, lần INSERT thứ hai cùng (user_id, post_id) vào likes bị lỗi "duplicate key value violates unique constraint likes_pkey". Điều đó chứng minh gì?',
        options: [
          'The script inserts the same row twice by mistake|||Script vô tình chèn hai lần cùng một hàng',
          'The table needs a separate id for each like|||Bảng cần id riêng cho từng lượt thích',
          'The key blocks duplicate likes during races|||Khoá ngăn thích trùng khi có tranh chấp',
          'The key prevents a user from liking multiple posts|||Khoá ngăn một người thích nhiều bài',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The composite primary key (user_id, post_id) is the rule. A test that must be refused and is refused proves the constraint exists. An extra id column without a unique pair would allow duplicates.|||VI: Khoá chính ghép (user_id, post_id) chính là luật. Phép thử phải bị từ chối và đã bị từ chối chứng minh ràng buộc tồn tại. Thêm cột id riêng mà không có cặp duy nhất thì sẽ cho phép trùng.',
      },
      {
        question: 'ChiaSe uses UUIDv7 primary keys. Which statement is TRUE?|||ChiaSe dùng khoá chính UUIDv7. Câu nào ĐÚNG?',
        options: [
          'The ID replaces a permission check|||ID thay cho bước kiểm tra quyền',
          'The ID uses random bits like UUIDv4 throughout|||ID dùng bit ngẫu nhiên toàn bộ như UUIDv4',
          'The ID hides the time of creation|||ID che thời điểm tạo',
          'The ID encodes the time when it was generated|||ID ghi thời điểm tạo mã',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: UUIDv7 starts with a millisecond timestamp (we printed it), then random bits — unguessable but time-revealing. It stops Parler-style enumeration, but never replaces checking who may see a row.|||VI: UUIDv7 bắt đầu bằng mốc thời gian mili giây (ta đã in ra), sau đó là bit ngẫu nhiên — không đoán được nhưng lộ thời điểm. Nó chặn kiểu dò ID của Parler, nhưng không bao giờ thay việc kiểm ai được xem dòng đó.',
      },
      {
        question: 'Why does the posts table store image_key (e.g. posts/2026/11/x.webp) instead of the full image URL?|||Vì sao bảng posts lưu image_key (vd posts/2026/11/x.webp) thay vì URL ảnh đầy đủ?',
        options: [
          'Shorter keys speed up image downloads|||Key ngắn hơn giúp tải ảnh nhanh hơn',
          'The key survives a change of CDN|||Key vẫn dùng được khi đổi CDN',
          'PostgreSQL indexes keys but rejects URLs|||PostgreSQL lập index cho key nhưng từ chối URL',
          'Browsers need relative paths for images|||Trình duyệt cần đường dẫn tương đối cho ảnh',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Moving from MinIO to R2 or adding a CDN would make every stored URL wrong. Storing the key keeps data valid; one function maps key → URL.|||VI: Chuyển từ MinIO sang R2 hay thêm CDN sẽ làm mọi URL đã lưu bị sai. Lưu khoá giữ dữ liệu đúng; một hàm duy nhất chuyển khoá → URL.',
      },
      {
        question: 'npm prints: ERESOLVE … Found: typescript@7.0.2 … peer typescript@">=4.8.4 <6.1.0" from typescript-eslint@8.74.0. What is the right reaction?|||npm in: ERESOLVE … Found: typescript@7.0.2 … peer typescript@">=4.8.4 <6.1.0" from typescript-eslint@8.74.0. Phản ứng đúng là gì?',
        options: [
          'Use --force to let npm resolve the peer conflict|||Dùng --force để npm giải quyết xung đột peer',
          'Delete the lockfile to widen the peer range|||Xoá lockfile để nới khoảng phiên bản peer',
          'Use a compatible linter or pin TypeScript 6.0.x|||Dùng linter tương thích hoặc ghim TypeScript 6.0.x',
          'Downgrade Node to satisfy the TypeScript peer|||Hạ Node để thoả điều kiện peer của TypeScript',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: A peer conflict states a real incompatibility. --force installs a combination the plugin authors say is unsupported. Deleting the lockfile does not change the peer range; Node version is unrelated.|||VI: Xung đột peer nói lên một sự không tương thích thật. --force cài một tổ hợp mà tác giả plugin nói là không hỗ trợ. Xoá lockfile không đổi được khoảng peer; phiên bản Node không liên quan.',
      },
      {
        question: 'The frontend reads import.meta.env.VITE_JWT_SECRET to sign tokens. What is the risk?|||Frontend đọc import.meta.env.VITE_JWT_SECRET để ký token. Rủi ro là gì?',
        options: [
          'Git ignores the file, so the key stays secret|||Git bỏ qua tệp nên khoá vẫn bí mật',
          'Vite skips the key without a REACT_APP_ prefix|||Vite bỏ qua khoá thiếu tiền tố REACT_APP_',
          'The key is available only to server-side code|||Chỉ mã chạy phía server đọc được khoá',
          'The client bundle exposes the signing key|||Bundle phía client làm lộ khoá ký',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Being git-ignored keeps it out of the repository, not out of the bundle. Secrets live only on the server (apps/api/.env); the frontend never signs tokens.|||VI: Bị git ignore chỉ giữ nó ngoài repo, không giữ nó ngoài bundle. Bí mật chỉ nằm ở server (apps/api/.env); frontend không bao giờ tự ký token.',
      },
      {
        question: 'You run npm run dev --workspaces. The API starts, but localhost:41811 returns nothing. Why?|||Bạn chạy npm run dev --workspaces. API chạy, nhưng localhost:41811 không trả gì. Vì sao?',
        options: [
          'The API keeps running and blocks the next workspace|||API chạy liên tục nên workspace sau chưa khởi động',
          'Vite needs elevated permissions for that port|||Vite cần quyền cao hơn để mở cổng đó',
          'The web workspace needs a production build first|||Workspace web cần build production trước',
          'npm skips workspaces with a Vite dev script|||npm bỏ qua workspace có script dev dùng Vite',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: The workspace command starts scripts in sequence. The API dev server stays alive, so npm never reaches the web script. Vite can run without a production build.|||VI: Lệnh workspace chạy các script tuần tự. Server API ở chế độ dev tiếp tục chạy nên npm chưa đến lượt chạy script web. Vite có thể chạy mà không cần bản build production.',
      },
      {
        question: 'In the Express 5 lab, listen reported EADDRINUSE on 41810 but ss -ltnp showed no listener. What occupied the port?|||Trong lab Express 5, listen báo EADDRINUSE ở 41810 nhưng ss -ltnp không thấy ai lắng nghe. Cổng bị gì chiếm?',
        options: [
          'The previous server process was still listening|||Tiến trình server cũ vẫn đang lắng nghe',
          'An outbound connection held the local port|||Một kết nối đi ra đang giữ cổng cục bộ',
          'The port exceeded the allowed Linux range|||Cổng vượt phạm vi Linux cho phép',
          'The API bound a different address from the log|||API bind vào địa chỉ khác với log',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: ss -tanp showed ESTAB 192.168.0.x:41810 → …:443. Linux hands out ephemeral ports from 32768–60999. Fix: another PORT in .env (41815 passed), and never ignore an error parameter.|||VI: ss -tanp cho thấy ESTAB 192.168.0.x:41810 → …:443. Linux cấp cổng tạm trong khoảng 32768–60999. Cách sửa: đổi PORT trong .env (41815 đã đạt), và đừng bao giờ bỏ qua tham số lỗi.',
      },
      {
        question: 'Your checkpoint passes on your laptop. Which run is the real proof that the project works for others?|||Checkpoint đạt trên laptop của bạn. Lần chạy nào mới là bằng chứng thật rằng dự án chạy được cho người khác?',
        options: [
          'Run the checkpoint again with the existing node_modules|||Chạy lại checkpoint với node_modules hiện có',
          'Install with --force and rerun the checkpoint locally|||Cài với --force rồi chạy lại checkpoint trên máy',
          'Clone into a clean folder, run npm ci and the checkpoint|||Clone vào thư mục sạch, chạy npm ci rồi kiểm tra',
          'Send a screenshot of the successful run to a teammate|||Gửi ảnh lần chạy thành công cho đồng đội',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Only a clean clone exposes files that exist only on your machine (ignored, untracked, global installs). It is how CI, teammates and interviewers meet your repo.|||VI: Chỉ bản clone sạch mới lộ ra những tệp chỉ có trên máy bạn (bị ignore, chưa theo dõi, cài toàn cục). Đó là cách CI, đồng đội và nhà tuyển dụng gặp repo của bạn.',
      },
    ],
  },
};
