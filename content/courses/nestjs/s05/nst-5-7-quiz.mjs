/**
 * 5.7 — Kiểm tra Chương 5 (khoá nestjs, soạn 24/11/2026). 10 câu; đáp án đối chiếu output chạy thật (scratchpad/nst/lab/c5/o):
 * câu 1 51 (get("PORT") = "3100" string), câu 2 51 (PORT=8080 thắng .env), câu 3 51 (đọc lúc nạp tệp ⇒ undefined), câu 4 51 (4b: bốn lỗi,
 * exit=1), câu 5 51bt (z.coerce.boolean ⇒ true), câu 6 52-git (git show HEAD~1:.env vẫn in bí mật), câu 7 52-docker (ARG trong history),
 * câu 8 53 (log injection văn bản vs JSON), câu 9 53-q9 (redact không che chuỗi), câu 10 54-alias (tsc exit 0, ERR_MODULE_NOT_FOUND).
 * Phân bố đáp án: A3 B2 C2 D3.
 */
export default {
  title: '5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5',
  slug: 'nst-5-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống về Chương 5: ConfigService trả chuỗi, thứ tự ưu tiên biến tiến trình và tệp .env, đọc process.env quá sớm, schema báo mọi lỗi, bẫy z.coerce.boolean, bí mật còn trong lịch sử git và docker history, log injection, redact không che chuỗi, và bí danh tsconfig paths sập lúc chạy.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, each checked against real output from this chapter. Configuration bugs are the ones that "work on my machine" — so most questions ask what really happens at startup or in production.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain where a value in <code>ConfigService</code> comes from and in which order sources win.</li>
<li>I can write a schema that coerces, validates and rejects bad production settings.</li>
<li>I know what to do first when a secret leaks, and where secrets hide in git and Docker.</li>
<li>I can configure JSON logs with request ids and redaction, and I know what redaction does not cover.</li>
<li>I can organise a Nest project by feature and explain why path aliases can crash at runtime.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, câu nào cũng đã đối chiếu với output chạy thật trong chương. Lỗi cấu hình là loại lỗi "máy em chạy được" — nên phần lớn câu hỏi hỏi điều gì thật sự xảy ra lúc khởi động hoặc trên production.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được một giá trị trong <code>ConfigService</code> đến từ đâu và nguồn nào thắng theo thứ tự nào.</li>
<li>Tôi viết được schema vừa ép kiểu, vừa kiểm, vừa từ chối thiết lập production sai.</li>
<li>Tôi biết việc đầu tiên phải làm khi bí mật bị lộ, và bí mật ẩn ở đâu trong git và Docker.</li>
<li>Tôi cấu hình được log JSON có request id và redact, và biết redact không che được gì.</li>
<li>Tôi tổ chức được dự án Nest theo tính năng và giải thích được vì sao bí danh đường dẫn có thể sập lúc chạy.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'ConfigModule.forRoot({ envFilePath: [".env.local", ".env"] }) with no schema. .env.local has PORT=3100, .env has PORT=3000. What does configService.get("PORT") return?|||ConfigModule.forRoot({ envFilePath: [".env.local", ".env"] }) không có schema. .env.local có PORT=3100, .env có PORT=3000. configService.get("PORT") trả gì?',
        options: [
          'The string "3100"|||Chuỗi "3100"',
          'The number 3100|||Số 3100',
          'The string "3000" — the last file wins|||Chuỗi "3000" — tệp sau cùng thắng',
          'undefined until a schema is added|||undefined cho tới khi thêm schema',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.1, experiment 1: get("PORT") = "3100" string. The first file that defines a key wins, and without a schema every value is a string.|||VI: Bài 5.1, thí nghiệm 1: get("PORT") = "3100" string. Tệp đầu tiên có khoá thì thắng, và không có schema thì giá trị nào cũng là chuỗi.',
      },
      {
        question: 'Same setup. The app is started with PORT=8080 node dist/main.js. What does get("PORT") return?|||Cùng thiết lập. Ứng dụng chạy bằng PORT=8080 node dist/main.js. get("PORT") trả gì?',
        options: [
          '"3100" because the first file overrides the shell|||"3100" vì file đầu ghi đè giá trị từ shell',
          '"3000" because the last file has highest priority|||"3000" vì file cuối có ưu tiên cao nhất',
          '"8080" because the process environment wins|||"8080" vì môi trường tiến trình được ưu tiên',
          'undefined because the sources conflict|||undefined vì các nguồn xung đột',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 5.1, section 1b: "8080". Process variables beat files unless override: true — which is why Docker/CI variables control production.|||VI: Bài 5.1, phần 1b: "8080". Biến tiến trình thắng tệp trừ khi override: true — vì vậy biến của Docker/CI điều khiển production.',
      },
      {
        question: 'In the lesson\'s ESM demo, mail.module.ts reads process.env.SMTP_HOST at import time. Only ConfigModule.forRoot in AppModule loads the setting later. What does the captured constant hold?|||Trong demo ESM của bài, mail.module.ts đọc process.env.SMTP_HOST lúc import. Chỉ ConfigModule.forRoot trong AppModule nạp giá trị này về sau. Hằng đã đọc giữ giá trị nào?',
        options: [
          '"smtp.example.test" from the global module|||"smtp.example.test" từ module global',
          'A TypeError because ConfigModule is unavailable|||TypeError vì ConfigModule chưa sẵn sàng',
          'An empty string until the mail module initializes|||Chuỗi rỗng đến khi module mail khởi tạo',
          'undefined because the module ran before the config loaded|||undefined vì module chạy trước khi nạp config',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The module reads SMTP_HOST during import, before ConfigModule loads the environment file. In the demo, reading the setting later through ConfigService gives the configured host.|||VI: Module đọc SMTP_HOST lúc import, trước khi ConfigModule nạp file môi trường. Trong demo, đọc sau qua ConfigService sẽ lấy được host đã cấu hình.',
      },
      {
        question: 'A Zod validationSchema requires NODE_ENV enum, PORT ≤ 65535, a postgres DATABASE_URL and JWT_SECRET ≥ 32 chars. The .env has all four wrong. What happens?|||validationSchema Zod đòi NODE_ENV thuộc enum, PORT ≤ 65535, DATABASE_URL postgres và JWT_SECRET ≥ 32 ký tự. Tệp .env sai cả bốn. Chuyện gì xảy ra?',
        options: [
          'Only the first problem is reported; fix and retry four times|||Chỉ báo lỗi đầu tiên; sửa rồi thử lại bốn lần',
          'Startup fails with a report listing all four validation problems|||Khởi động lỗi và báo đủ bốn vấn đề validation',
          'The app starts and the first request returns 500|||Ứng dụng chạy lên và request đầu tiên trả 500',
          'Invalid values are replaced by defaults with a warning|||Giá trị sai bị thay bằng mặc định kèm cảnh báo',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 5.1, section 4b: four lines (NODE_ENV, PORT, DATABASE_URL, JWT_SECRET), exit=1, before listening on a port.|||VI: Bài 5.1, phần 4b: bốn dòng (NODE_ENV, PORT, DATABASE_URL, JWT_SECRET), exit=1, trước khi nghe cổng nào.',
      },
      {
        question: 'Schema field SWAGGER: z.coerce.boolean(). Production is started with SWAGGER=false. What is the value?|||Trường schema SWAGGER: z.coerce.boolean(). Production chạy với SWAGGER=false. Giá trị là gì?',
        options: [
          'true because the string is nonempty|||true vì chuỗi không rỗng',
          'false because the string says "false"|||false vì chuỗi ghi "false"',
          'An error because strings are invalid booleans|||Lỗi vì chuỗi không phải boolean hợp lệ',
          'undefined because production disables Swagger|||undefined vì production tắt Swagger',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.1 exercise: SWAGGER_SAI = true. Accept an explicit enum ("true"/"false") and transform; Lab 5.5 has a test for it.|||VI: Bài tập 5.1: SWAGGER_SAI = true. Nhận enum rõ ràng ("true"/"false") rồi biến đổi; Lab 5.5 có test cho chuyện này.',
      },
      {
        question: 'You committed .env with the production JWT secret, then ran git rm --cached .env, added it to .gitignore and pushed both commits to a public repository. What should you do FIRST?|||Bạn đã commit .env có khoá JWT production, rồi git rm --cached .env, thêm vào .gitignore và push cả hai commit lên kho công khai. Việc ĐẦU TIÊN phải làm là gì?',
        options: [
          'Nothing — the second commit removed the file|||Không cần gì — commit thứ hai đã xoá tệp',
          'Make the repository private|||Chuyển kho sang riêng tư',
          'Rewrite history with git filter-repo and force push|||Viết lại lịch sử bằng git filter-repo rồi force push',
          'Rotate the exposed secret and revoke the old signing key|||Đổi secret bị lộ và thu hồi key ký cũ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A later deletion leaves the old value in repository history. Rotate the signing key and invalidate the exposed one before cleaning up history.|||VI: Xoá file ở commit sau vẫn để lại giá trị cũ trong lịch sử repo. Đổi key ký và vô hiệu hoá key đã lộ trước khi dọn lịch sử.',
      },
      {
        question: 'Dockerfile: ARG NPM_TOKEN, then RUN echo "…_authToken=${NPM_TOKEN}" > /tmp/.npmrc && npm ci && rm /tmp/.npmrc, built with --build-arg NPM_TOKEN=…. Can someone with the image read the token?|||Dockerfile: ARG NPM_TOKEN, rồi RUN echo "…_authToken=${NPM_TOKEN}" > /tmp/.npmrc && npm ci && rm /tmp/.npmrc, build với --build-arg NPM_TOKEN=…. Người có image đọc được token không?',
        options: [
          'No — the file was deleted in the same layer|||Không — tệp đã bị xoá trong cùng lớp',
          'Only with root access to the registry|||Chỉ khi có quyền root trên registry',
          'Yes, the build argument can appear in image history|||Có, build argument có thể hiện trong lịch sử image',
          'Only if the container still has the original build environment|||Chỉ khi container vẫn có môi trường build ban đầu',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The lesson\'s image history contained the build argument even though the temporary file was removed. A BuildKit secret mount avoids storing the value in that instruction.|||VI: Lịch sử image trong bài chứa build argument dù file tạm đã bị xoá. Dùng secret mount của BuildKit để tránh lưu giá trị trong chỉ thị đó.',
      },
      {
        question: 'A login failure logs the user name. The supplied name contains a newline followed by a fake success message. How do the text and JSON formats differ in the lesson?|||Log đăng nhập thất bại ghi tên người dùng. Tên gửi lên chứa ký tự xuống dòng rồi đến thông báo thành công giả. Trong bài, định dạng text và JSON khác nhau thế nào?',
        options: [
          'Both modes escape the newline inside a single message|||Cả hai chế độ escape xuống dòng trong một message',
          'Text splits the line, JSON escapes the newline|||Text tách dòng, JSON escape ký tự xuống dòng',
          'Text escapes the newline, JSON rejects the input|||Text escape xuống dòng, JSON từ chối đầu vào',
          'Both modes print the forged entry as a new line|||Cả hai chế độ in mục giả thành dòng mới',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Text output lets the embedded newline start a separate line that looks like a new log event. JSON escapes it inside the message string.|||VI: Với text, ký tự xuống dòng tạo dòng riêng trông như event log mới. JSON escape ký tự đó trong chuỗi message.',
      },
      {
        question: 'new ConsoleLogger({ json: true, redact: ["password"] }), then logger.log(`login ${JSON.stringify(body)}`) where body has a password. What is printed?|||new ConsoleLogger({ json: true, redact: ["password"] }), rồi logger.log(`login ${JSON.stringify(body)}`) với body có password. In ra gì?',
        options: [
          'The password replaced with "[REDACTED]"|||Mật khẩu được thay bằng "[REDACTED]"',
          'The entire message replaced with "[REDACTED]"|||Toàn bộ message được thay bằng "[REDACTED]"',
          'An empty message with only the log level|||Message trống chỉ có mức log',
          'The plaintext password inside the string|||Mật khẩu nguyên văn trong chuỗi',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 5.3, checked: the interpolated line contains \\"password\\":\\"hunter2\\"; logger.log("login", body) prints "password":"[REDACTED]". Pass objects, not strings (Twitter 2018, Facebook 2019).|||VI: Bài 5.3, đã thử: dòng nhét chuỗi chứa \\"password\\":\\"hunter2\\"; logger.log("login", body) in "password":"[REDACTED]". Truyền object, đừng nhét chuỗi (Twitter 2018, Facebook 2019).',
      },
      {
        question: 'In the lesson\'s ESM project, tsc resolves @common/* through paths. What happens when plain node dist/main.js runs without a loader?|||Trong dự án ESM của bài, tsc phân giải @common/* qua paths. Chạy node dist/main.js không có loader thì sao?',
        options: [
          'Node reports ERR_MODULE_NOT_FOUND for the alias|||Node báo ERR_MODULE_NOT_FOUND với alias',
          'Node resolves the alias from tsconfig.json|||Node phân giải alias từ tsconfig.json',
          'Node uses the relative path emitted by tsc|||Node dùng đường dẫn tương đối do tsc sinh',
          'Node reads the alias from the source map|||Node đọc alias từ source map',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.4, experiment 1: tsc exit=0, Error [ERR_MODULE_NOT_FOUND]: Cannot find package \'@common/clock.js\'. nest build rewrites aliases; Node subpath imports need no rewriting.|||VI: Bài 5.4, thí nghiệm 1: tsc exit=0, Error [ERR_MODULE_NOT_FOUND]: Cannot find package \'@common/clock.js\'. nest build viết lại bí danh; subpath imports của Node không cần viết lại.',
      },
    ],
  },
};
