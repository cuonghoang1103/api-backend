/**
 * Docker — Progress Test 3 (chương s09–s12).
 *
 * Đề tự soạn, bám sát `content/courses/docker/s09…s12`. 30 câu trắc nghiệm +
 * 2 câu lập trình làm ngay trong phòng thi (chấm bằng AI theo rubric).
 *
 * ⚠️ MỌI đoạn terminal trong đề đều CHẠY THẬT trên máy này, ngày 10/09/2026:
 *   Docker Engine 29.5.3 (client + server), API 1.54, Docker Desktop 4.78.0
 *   (229452), containerd v2.2.4, runc 1.3.5, BuildKit v0.30.0, buildx
 *   v0.34.1-desktop.1, Compose v5.1.4, node:22-alpine (Node v22.23.2) —
 *   nền tảng linux/arm64 trong máy ảo của Desktop, máy chủ macOS 25.6.0 /
 *   Apple M1 Max, 32 GiB RAM, 10 nhân.
 *
 * ⚠️ BA CHỖ MÁY KHÁC GIÁO TRÌNH, đã đo lại và ĐỀ THEO MÁY:
 *   • Giáo trình (11.2) nói Node lấy cỡ heap từ RAM của MÁY CHỦ, và in ví dụ
 *     `heap cap: 2048MB` bên trong một container `-m 512m`. ĐO THẬT với Node
 *     v22.23.2: `-m 512m` → **259MB**, `-m 2g` → **1048MB**, không đặt trần →
 *     2096MB. Tức Node 22 CÓ đọc trần cgroup. Nhưng ở trần nhỏ thì nó chạm
 *     sàn: `-m 256m` vẫn ra **259MB**, tức heap được phép lớn HƠN cả container
 *     — chỗ đó mới là chỗ còn nguy hiểm, và câu 17 ra đúng theo số đo này.
 *   • Giáo trình (9.2 và quiz 9.6) nói YAML đọc `22:22` thành số hệ sáu mươi
 *     nên phải bọc nháy cho ánh xạ cổng. Compose v5.1.4 phân giải đúng thành
 *     `target: 22, published: "22"` (đã ghi trong `DOCKER-FE.mjs`), nên đề
 *     KHÔNG có câu nào dựa vào cái bẫy đó.
 *   • Giáo trình (12.3) in `127: /bin/sh: wget: not found` cho một healthcheck
 *     gọi nhầm chương trình. ĐO THẬT với `--health-cmd 'curl … || exit 1'`:
 *     `.State.Health.Log` ghi **ExitCode 1**, không phải 127, vì `|| exit 1`
 *     nuốt mất mã 127; phần chữ vẫn là `/bin/sh: curl: not found`. Câu 26 dùng
 *     đúng đoạn đo được, và hỏi vào phần chữ chứ không hỏi con số.
 *
 * Phân bố vị trí đáp án (kiểm bằng lệnh dưới): A 8 · B 8 · C 7 · D 7.
 *   node -e "import('./content/exams/DOCKER-PT3.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/DOCKER-PT3.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/docker-exam-kit.mjs';

export default {
  course: { slug: 'docker' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 9–12 (Compose, a real stack, production, diagnosis)',
        'Kiểm tra tiến độ 3 — Chương 9–12 (Compose, một stack thật, production, chẩn đoán)',
      ),
      description: B(
        'The last third of the Docker course: the compose file and the service reference, depends_on and healthchecks, variables, profiles and override files, a seven-service stack with a public and a private tier, the data tier, one image with three commands, Next.js and nginx, restart policies, limits and exit 137, log rotation, deploys and rollback, disk and monitoring, and a method for diagnosing a container that will not start, will not stay up, or only fails in CI. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba cuối của khoá Docker: file compose và bảng tra dịch vụ, depends_on và healthcheck, biến, profile và file ghi đè, một stack bảy dịch vụ với tầng công khai và tầng riêng, tầng dữ liệu, một ảnh ba câu lệnh, Next.js và nginx, chính sách khởi động lại, hạn mức và mã thoát 137, xoay vòng log, deploy và quay lui, đĩa và giám sát, cùng một phương pháp chẩn đoán khi container không khởi động, không trụ được, hoặc chỉ hỏng trong CI. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '9–12'),
      questions: [
        /* ── Chương 9 — Docker Compose (8 câu) ────────────────────────────── */

        // q1 · đáp án 1
        mcq({
          prompt: B(
            'Real output on this machine, where <code>api</code> depends on <code>migrate</code> with <code>condition: service_completed_successfully</code>. What does that condition guarantee that a plain <code>depends_on: [db, migrate]</code> cannot?' + code(
              '$ docker compose up -d\n' +
              ' Container pt3demo-db-1 Waiting\n' +
              ' Container pt3demo-migrate-1 Waiting\n' +
              ' Container pt3demo-db-1 Healthy\n' +
              ' Container pt3demo-migrate-1 Exited\n' +
              ' Container pt3demo-api-1 Starting\n' +
              ' Container pt3demo-api-1 Started\n' +
              '\n' +
              "$ docker compose ps -a --format 'table {{.Service}}\\t{{.Status}}'\n" +
              'SERVICE   STATUS\n' +
              'api       Up Less than a second\n' +
              'db        Up 6 seconds (healthy)\n' +
              'migrate   Exited (0) Less than a second ago',
            ),
            'Output thật trên máy này, trong đó <code>api</code> phụ thuộc vào <code>migrate</code> với <code>condition: service_completed_successfully</code>. Điều kiện đó bảo đảm được điều gì mà một <code>depends_on: [db, migrate]</code> trần không làm được?' + code(
              '$ docker compose up -d\n' +
              ' Container pt3demo-db-1 Waiting\n' +
              ' Container pt3demo-migrate-1 Waiting\n' +
              ' Container pt3demo-db-1 Healthy\n' +
              ' Container pt3demo-migrate-1 Exited\n' +
              ' Container pt3demo-api-1 Starting\n' +
              ' Container pt3demo-api-1 Started\n' +
              '\n' +
              "$ docker compose ps -a --format 'table {{.Service}}\\t{{.Status}}'\n" +
              'SERVICE   STATUS\n' +
              'api       Up Less than a second\n' +
              'db        Up 6 seconds (healthy)\n' +
              'migrate   Exited (0) Less than a second ago',
            ),
          ),
          options: [
            B(
              'That the migration container is restarted until it succeeds, because compose treats a job gated this way as retryable and keeps trying until the schema applies',
              'Rằng container migration được khởi động lại tới khi nó thành công, vì compose coi một công việc bị chốt kiểu này là thử-lại-được và cứ thử tới khi schema áp xong',
            ),
            B(
              'That <code>api</code> will not start until <code>migrate</code> exits with code 0 — Compose waits for the job to finish, so a failed migration aborts <code>up</code> instead of running on a half-migrated schema',
              'Rằng <code>api</code> sẽ không khởi động cho tới khi <code>migrate</code> thoát với mã 0 — Compose chờ tác vụ chạy xong, nên một migration hỏng sẽ huỷ lệnh <code>up</code> thay vì chạy trên schema di trú dở',
            ),
            B(
              'That the migration runs inside the database container, which is why its status is <code>Exited (0)</code> while the database itself stays up and healthy',
              'Rằng migration chạy bên trong container cơ sở dữ liệu, và vì thế trạng thái của nó là <code>Exited (0)</code> trong khi bản thân cơ sở dữ liệu vẫn chạy và khoẻ',
            ),
            B(
              'That compose applies the migration itself using the schema files in the build context, so the container is only a placeholder recording that it happened',
              'Rằng chính compose áp migration bằng các file schema trong ngữ cảnh dựng, nên container chỉ là một chỗ giữ chỗ ghi lại rằng việc đó đã xảy ra',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Three conditions, three different guarantees. <code>service_started</code> (the default) says only that the container was created and started. <code>service_healthy</code> waits for the dependency\'s healthcheck to pass, and errors out if the dependency defines none. <code>service_completed_successfully</code> waits for an exit code of 0 — which is how migrations, seeds and one-off setup jobs slot into a stack correctly. Note the migration service must also carry <code>restart: "no"</code>, because exiting is its job.',
            'Ba điều kiện, ba bảo đảm khác nhau. <code>service_started</code> (mặc định) chỉ nói rằng container đã được tạo và khởi chạy. <code>service_healthy</code> chờ healthcheck của thứ phụ thuộc chạy đạt, và báo lỗi nếu thứ đó không khai healthcheck nào. <code>service_completed_successfully</code> chờ mã thoát bằng 0 — và đó là cách migration, seed cùng các công việc cài đặt một lần lắp đúng vào một stack. Để ý dịch vụ migration còn phải mang <code>restart: "no"</code>, vì thoát ra chính là việc của nó.',
          ),
        }),

        // q2 · đáp án 2
        mcq({
          prompt: B(
            'Real, verbatim, from a compose file whose <code>.env</code> was missing. Which syntax produced it, and why is it worth using?' + code(
              '$ docker compose config\n' +
              'error while interpolating services.db.environment.POSTGRES_PASSWORD:\n' +
              'required variable POSTGRES_PASSWORD is missing a value:\n' +
              'set POSTGRES_PASSWORD in .env',
            ),
            'Nguyên văn, chạy thật, từ một file compose thiếu <code>.env</code>. Cú pháp nào sinh ra nó, và vì sao đáng dùng?' + code(
              '$ docker compose config\n' +
              'error while interpolating services.db.environment.POSTGRES_PASSWORD:\n' +
              'required variable POSTGRES_PASSWORD is missing a value:\n' +
              'set POSTGRES_PASSWORD in .env',
            ),
          ),
          options: [
            B(
              '<code>${POSTGRES_PASSWORD:-set POSTGRES_PASSWORD in .env}</code> — substitutes the fallback string when unset, and Compose rejects that text because spaces are not allowed in a password value',
              '<code>${POSTGRES_PASSWORD:-set POSTGRES_PASSWORD in .env}</code> — thay bằng chuỗi dự phòng khi biến chưa đặt, rồi Compose báo lỗi vì giá trị mật khẩu chứa khoảng trắng không hợp lệ',
            ),
            B(
              '<code>${POSTGRES_PASSWORD}</code> alone — Compose treats every unguarded variable as required during <code>config</code> and appends the hint from the service\'s <code>env_file</code> comment',
              'Chỉ dùng <code>${POSTGRES_PASSWORD}</code> — Compose mặc định coi mọi biến không có giá trị dự phòng là bắt buộc lúc chạy <code>config</code> và lấy câu gợi ý từ chú thích của <code>env_file</code>',
            ),
            B(
              '<code>${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD in .env}</code> — fails fast with your message when unset or empty, instead of starting the database with an empty password',
              '<code>${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD in .env}</code> — báo lỗi ngay kèm thông báo của bạn khi biến trống hoặc chưa đặt, tránh chạy cơ sở dữ liệu với mật khẩu rỗng',
            ),
            B(
              '<code>${POSTGRES_PASSWORD:+set POSTGRES_PASSWORD in .env}</code> — the <code>:+</code> form substitutes the alternate text only when the variable IS set, so an unset variable is reported instead',
              '<code>${POSTGRES_PASSWORD:+set POSTGRES_PASSWORD in .env}</code> — dạng <code>:+</code> chỉ thay bằng phần chữ thay thế khi biến ĐÃ được đặt, nên biến chưa đặt thì bị báo ra',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Without it, a plain <code>${VAR}</code> resolves to an empty string with a warning nobody reads, and one missing variable produces three downstream mysteries at once: an image reference with an empty tag (<code>invalid reference format</code>), a connection string with an empty password, and a database whose superuser has no password. Use <code>:-default</code> for optional values and <code>:?message</code> for required ones, and remember <code>docker compose config</code> shows the merged, interpolated truth in one command.',
            'Không có nó, một <code>${VAR}</code> trần ra chuỗi rỗng kèm một cảnh báo chẳng ai đọc, và một biến thiếu sinh ra ba bí ẩn phía sau cùng lúc: một tham chiếu ảnh có tag rỗng (<code>invalid reference format</code>), một chuỗi kết nối có mật khẩu rỗng, và một cơ sở dữ liệu mà siêu người dùng không có mật khẩu. Hãy dùng <code>:-mặc định</code> cho giá trị tuỳ chọn và <code>:?thông báo</code> cho giá trị bắt buộc, và nhớ rằng <code>docker compose config</code> cho thấy sự thật đã hợp nhất và đã thay biến chỉ trong một lệnh.',
          ),
        }),

        // q3 · đáp án 3
        mcq({
          prompt: B(
            'Measured. The compose file declares <code>name: pt3demo</code>, a network called <code>private</code> and a volume called <code>pgdata</code>. What is the prefix, and what breaks without it?' + code(
              '$ docker compose config\n' +
              'name: pt3demo\n' +
              '      POSTGRES_PASSWORD: secret\n' +
              '    name: pt3demo_private\n' +
              '    internal: true\n' +
              '    name: pt3demo_pgdata',
            ),
            'Đo thật. File compose khai <code>name: pt3demo</code>, một mạng tên <code>private</code> và một volume tên <code>pgdata</code>. Tiền tố đó là gì, và không có nó thì hỏng chuyện gì?' + code(
              '$ docker compose config\n' +
              'name: pt3demo\n' +
              '      POSTGRES_PASSWORD: secret\n' +
              '    name: pt3demo_private\n' +
              '    internal: true\n' +
              '    name: pt3demo_pgdata',
            ),
          ),
          options: [
            B(
              'It is the name of the default network, which compose reuses as a prefix so that services can resolve each other by their fully qualified names rather than by the short service name',
              'Đó là tên của mạng mặc định, được compose dùng lại làm tiền tố để các dịch vụ phân giải nhau bằng tên đầy đủ thay vì bằng tên dịch vụ ngắn',
            ),
            B(
              'It is a hash of the compose file contents, so editing the file produces a new prefix and a clean set of resources on the next <code>up</code>',
              'Đó là một mã băm của nội dung file compose, nên sửa file là ra một tiền tố mới và một bộ tài nguyên sạch ở lần <code>up</code> kế tiếp',
            ),
            B(
              'It is the Docker context name, which is why the same stack gets different resource names on a laptop and on a remote engine reached over SSH',
              'Đó là tên của Docker context, và vì thế cùng một stack có tên tài nguyên khác nhau trên laptop và trên một engine ở xa nối qua SSH',
            ),
            B(
              'It is the project name (directory basename unless set via <code>name:</code>, <code>-p</code>, or <code>COMPOSE_PROJECT_NAME</code>); renaming the directory without pinning it starts a second stack with empty volumes',
              'Tên dự án (mặc định theo tên thư mục nếu không đặt <code>name:</code>, <code>-p</code> hay <code>COMPOSE_PROJECT_NAME</code>); đổi tên thư mục mà không ghim sẽ dựng stack mới với các volume rỗng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The project name namespaces every container, network, and volume so two copies of the same stack can run side by side without colliding, and <code>docker compose down -v</code> removes only this project\'s volumes. Because the default comes from the directory\'s basename (not its full path — moving <code>a/proj</code> to <code>b/proj</code> keeps <code>proj</code>, while renaming it changes the prefix), set <code>name:</code> explicitly (or pass <code>-p</code> / <code>COMPOSE_PROJECT_NAME</code>) so a tidy directory rename never makes your data appear to vanish.',
            'Tên dự án gắn không gian tên cho mọi container, mạng và volume để hai bản của cùng một stack chạy cạnh nhau không đụng nhau, và <code>docker compose down -v</code> chỉ xoá đúng volume của dự án này. Vì tên mặc định lấy theo tên thư mục chứa file (không theo đường dẫn đầy đủ — dời <code>a/proj</code> sang <code>b/proj</code> vẫn ra <code>proj</code>, chỉ đổi tên thư mục mới đổi tiền tố), hãy đặt <code>name:</code> tường minh (hoặc dùng <code>-p</code> / <code>COMPOSE_PROJECT_NAME</code>) để việc đổi tên thư mục cho gọn không bao giờ làm dữ liệu trông như bốc hơi.',
          ),
        }),

        // q4 · đáp án 0
        mcq({
          prompt: B(
            'Measured. A base file and an override, merged by <code>docker compose config</code>. Three fields, three different behaviours — which sentence describes all three?' + code(
              '# base                          # compose.override.yaml\n' +
              'command: ["sleep","300"]        command: ["sleep","600"]\n' +
              'ports:  ["18201:3000"]          ports:  ["18202:3000"]\n' +
              'environment:                    environment:\n' +
              '  NODE_ENV: production            NODE_ENV: development\n' +
              '  KEEP_ME: "yes"\n' +
              '\n' +
              '# merged result\n' +
              'command: [sleep, "600"]\n' +
              'environment: { KEEP_ME: "yes", NODE_ENV: development }\n' +
              'ports: [ {published: "18201", target: 3000}, {published: "18202", target: 3000} ]',
            ),
            'Đo thật. Một file nền và một file ghi đè, hợp nhất bằng <code>docker compose config</code>. Ba trường, ba hành vi khác nhau — câu nào mô tả đúng cả ba?' + code(
              '# nền                           # compose.override.yaml\n' +
              'command: ["sleep","300"]        command: ["sleep","600"]\n' +
              'ports:  ["18201:3000"]          ports:  ["18202:3000"]\n' +
              'environment:                    environment:\n' +
              '  NODE_ENV: production            NODE_ENV: development\n' +
              '  KEEP_ME: "yes"\n' +
              '\n' +
              '# kết quả hợp nhất\n' +
              'command: [sleep, "600"]\n' +
              'environment: { KEEP_ME: "yes", NODE_ENV: development }\n' +
              'ports: [ {published: "18201", target: 3000}, {published: "18202", target: 3000} ]',
            ),
          ),
          options: [
            B(
              '<code>command</code> (and single-value fields) are replaced, maps merge key by key (<code>KEEP_ME</code> survives), and collections like <code>ports</code> combine unique entries — <code>!override</code> and <code>!reset</code> let you replace or clear them',
              '<code>command</code> (cùng các trường giá trị đơn) bị thay thế, map hợp nhất theo từng khoá (<code>KEEP_ME</code> vẫn còn), còn các tập hợp như <code>ports</code> gộp theo mục duy nhất — dùng <code>!override</code> và <code>!reset</code> khi cần thay hẳn hoặc xoá sạch',
            ),
            B(
              'The later file always wins outright for every field type, and <code>KEEP_ME</code> survives only because the override happens not to declare an <code>environment</code> key with that exact name',
              'File đứng sau luôn thắng dứt khoát với mọi kiểu trường, còn <code>KEEP_ME</code> sống sót chỉ vì file ghi đè tình cờ không khai một khoá <code>environment</code> đúng tên đó',
            ),
            B(
              'Compose merges anything it can parse as a list and replaces anything it can parse as a mapping, which is why <code>environment</code> kept one value from each side and <code>ports</code> kept only the newer one',
              'Compose hợp nhất mọi thứ nó phân tích được thành danh sách và thay mọi thứ nó phân tích được thành ánh xạ, và vì thế <code>environment</code> giữ một giá trị từ mỗi phía còn <code>ports</code> chỉ giữ cái mới hơn',
            ),
            B(
              'The order of the files decides everything: the first file supplies defaults and the second supplies the whole service, so any key absent from the override is dropped from the merged result entirely',
              'Thứ tự các file quyết định tất cả: file đầu cung cấp giá trị mặc định còn file sau cung cấp trọn dịch vụ, nên khoá nào vắng mặt trong file ghi đè thì bị loại hẳn khỏi kết quả hợp nhất',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Even when written as a YAML list, <code>command</code> and <code>entrypoint</code> are replaced as a unit rather than appended. Collections like <code>ports</code> and <code>volumes</code> merge by unique key, which is what surprises people: here both <code>18201:3000</code> and <code>18202:3000</code> stay published instead of the override replacing the base port, and binding the same host port to a different container port fails at <code>up</code>. Keep lists in one layer when you can (or use <code>!override</code> / <code>!reset</code>), and always check with <code>docker compose -f a.yaml -f b.yaml config</code> instead of guessing.',
            'Kể cả khi viết dạng danh sách YAML, <code>command</code> và <code>entrypoint</code> vẫn bị thay trọn gói chứ không nối thêm. Các tập hợp như <code>ports</code> và <code>volumes</code> gộp theo khoá duy nhất, và chính điểm này dễ gây bất ngờ: ở đây cả <code>18201:3000</code> lẫn <code>18202:3000</code> đều được công bố thay vì file ghi đè thay cổng nền, còn gắn cùng một cổng máy chủ vào hai cổng container khác nhau sẽ lỗi bind lúc <code>up</code>. Hãy giữ danh sách ở một lớp khi có thể (hoặc dùng <code>!override</code> / <code>!reset</code>), và luôn kiểm bằng <code>docker compose -f a.yaml -f b.yaml config</code> thay vì đoán.',
          ),
        }),

        // q5 · đáp án 1
        mcq({
          prompt: B(
            'The same directory, the same two files, measured back to back. Why does the second command lose the override?' + code(
              '$ docker compose config          # compose.yaml + compose.override.yaml\n' +
              '  command: [sleep, "600"]\n' +
              '  environment: { KEEP_ME: "yes", NODE_ENV: development }\n' +
              '\n' +
              '$ docker compose -f compose.yaml config\n' +
              '  command: [sleep, "300"]\n' +
              '  environment: { KEEP_ME: "yes", NODE_ENV: production }',
            ),
            'Cùng thư mục, cùng hai file, đo liền nhau. Vì sao lệnh thứ hai mất phần ghi đè?' + code(
              '$ docker compose config          # compose.yaml + compose.override.yaml\n' +
              '  command: [sleep, "600"]\n' +
              '  environment: { KEEP_ME: "yes", NODE_ENV: development }\n' +
              '\n' +
              '$ docker compose -f compose.yaml config\n' +
              '  command: [sleep, "300"]\n' +
              '  environment: { KEEP_ME: "yes", NODE_ENV: production }',
            ),
          ),
          options: [
            B(
              'Passing <code>-f</code> switches Compose into strict production parsing, so development-only keys inside <code>compose.override.yaml</code> are discarded before the final merge',
              'Truyền <code>-f</code> chuyển Compose sang chế độ phân tích nghiêm cho production, nên các khoá chỉ dùng lúc phát triển trong <code>compose.override.yaml</code> bị loại trước khi hợp nhất',
            ),
            B(
              '<code>compose.override.yaml</code> is loaded automatically only when no <code>-f</code> flag is passed; once you specify <code>-f</code>, Compose reads only the files you explicitly list',
              '<code>compose.override.yaml</code> chỉ được tự động nạp khi không truyền cờ <code>-f</code>; hễ đã chỉ định <code>-f</code>, Compose chỉ đọc đúng những file bạn liệt kê tường minh',
            ),
            B(
              '<code>compose.override.yaml</code> is matched by project name, and passing <code>-f</code> makes Compose derive that name from the file path instead of the working directory',
              '<code>compose.override.yaml</code> chỉ được ghép khi tên dự án lấy theo thư mục hiện tại, còn cờ <code>-f</code> khiến Compose đổi sang lấy tên dự án theo đường dẫn của file',
            ),
            B(
              'Override files apply to runtime commands like <code>up</code> and <code>run</code>, whereas <code>config -f</code> intentionally prints only the base file for review',
              'File ghi đè chỉ áp dụng cho các lệnh chạy như <code>up</code> và <code>run</code>, còn <code>config -f</code> cố tình chỉ in file nền để tiện soát lại bản đã commit',
            ),
          ],
          correct: 1,
          explanation: EX(
            'That gives you the ideal split with no flags at all: <code>docker compose up</code> on a developer\'s machine picks up build, bind mounts, hot reload and a debugger port, while the deploy script runs <code>docker compose -f compose.yaml -f compose.prod.yaml up -d --no-build</code> and gets exactly the two files it named, so a local override never reaches the server. Verify the combination the server will use before deploying it — <code>config</code> on that exact pair costs a second and shows you what will really run.',
            'Cách đó cho bạn kiểu tách lý tưởng mà không cần cờ nào: <code>docker compose up</code> trên máy lập trình viên lấy phần dựng, bind mount, nạp nóng và cổng gỡ lỗi, còn script deploy chạy <code>docker compose -f compose.yaml -f compose.prod.yaml up -d --no-build</code> và nhận đúng hai file nó gọi tên, nhờ vậy file ghi đè cục bộ không bao giờ lọt lên máy chủ. Hãy kiểm chính tổ hợp mà máy chủ sẽ dùng trước khi deploy — chạy <code>config</code> trên đúng cặp đó tốn một giây và cho thấy thứ sẽ thật sự chạy.',
          ),
        }),

        // q6 · đáp án 2
        mcq({
          prompt: B(
            'Measured. The file declares two services; one has <code>profiles: [tools]</code>. What do the three results tell you?' + code(
              '$ docker compose config --services\n' +
              'api\n' +
              '\n' +
              '$ docker compose --profile tools config --services\n' +
              'adminer\n' +
              'api\n' +
              '\n' +
              '$ docker compose config --profiles\n' +
              'tools',
            ),
            'Đo thật. File khai hai dịch vụ; một cái có <code>profiles: [tools]</code>. Ba kết quả đó nói lên điều gì?' + code(
              '$ docker compose config --services\n' +
              'api\n' +
              '\n' +
              '$ docker compose --profile tools config --services\n' +
              'adminer\n' +
              'api\n' +
              '\n' +
              '$ docker compose config --profiles\n' +
              'tools',
            ),
          ),
          options: [
            B(
              'A profiled service is defined but not validated until its profile is enabled, so <code>config</code> hides it to avoid reporting errors in a block nobody asked for',
              'Một dịch vụ có profile thì được định nghĩa nhưng chưa được kiểm cho tới khi profile của nó được bật, nên <code>config</code> giấu nó đi để khỏi báo lỗi trong một khối chẳng ai yêu cầu',
            ),
            B(
              'Profiles are an alternative to override files: enabling one replaces the default set of services rather than adding to it, which is why <code>api</code> disappears from other profiles',
              'Profile là một lựa chọn thay cho file ghi đè: bật một profile là THAY bộ dịch vụ mặc định chứ không phải thêm vào, và vì thế <code>api</code> biến mất khỏi các profile khác',
            ),
            B(
              'Unprofiled services like <code>api</code> always run, <code>--profile tools</code> adds <code>adminer</code> on top, and <code>config --profiles</code> lists all declared profiles (targeting <code>adminer</code> with <code>run</code> auto-enables its profile)',
              'Dịch vụ không có profile như <code>api</code> luôn chạy, <code>--profile tools</code> thêm <code>adminer</code> vào cùng, còn <code>config --profiles</code> liệt kê mọi profile đã khai (gọi thẳng <code>adminer</code> bằng <code>run</code> sẽ tự bật profile của nó)',
            ),
            B(
              'The third command lists the profiles that are currently enabled in this shell, so <code>tools</code> is already active and the first command simply filtered it out by name',
              'Lệnh thứ ba liệt kê những profile đang được bật trong shell này, nên <code>tools</code> đã hoạt động rồi và lệnh đầu chỉ lọc nó ra theo tên',
            ),
          ],
          correct: 2,
          explanation: EX(
            'One file can then describe optional tools, a mail catcher, or a one-off seed job alongside the core services, with only the core running by default — better than a second file that drifts out of sync. When you target a profiled service directly on the command line (such as <code>docker compose run --rm adminer ...</code>), Compose automatically enables that service\'s profile so you do not need to pass <code>--profile</code> manually. Two extra details: a service can list multiple profiles (<code>profiles: [debug, ci]</code>, or <code>COMPOSE_PROFILES=tools,debug</code>), and a non-profiled service that <code>depends_on</code> a profiled one fails unless that profile is active or the dependency sets <code>required: false</code>.',
            'Nhờ vậy một file duy nhất mô tả được cả công cụ tuỳ chọn, bộ bắt mail hay tác vụ seed chạy một lần nằm cạnh các dịch vụ lõi, mà mặc định chỉ phần lõi chạy — tốt hơn hẳn việc tách file thứ hai rồi lệch nhau. Khi bạn gọi thẳng một dịch vụ có profile trên dòng lệnh (như <code>docker compose run --rm adminer ...</code>), Compose tự động bật profile của dịch vụ đó nên bạn không cần truyền tay cờ <code>--profile</code>. Hai chi tiết nữa: một dịch vụ khai được nhiều profile (<code>profiles: [debug, ci]</code>, hoặc <code>COMPOSE_PROFILES=tools,debug</code>), và một dịch vụ không có profile mà <code>depends_on</code> một dịch vụ có profile sẽ lỗi trừ khi profile đó đang bật hoặc phụ thuộc đặt <code>required: false</code>.',
          ),
        }),

        // q7 · đáp án 3
        mcq({
          prompt: B(
            'Four timing and retry fields sit below <code>test</code>. Which statement accurately describes the cost of omitting one of them?' + code(
              'healthcheck:\n' +
              '  test: ["CMD-SHELL", "pg_isready -U postgres -d demo"]\n' +
              '  interval: 5s\n' +
              '  timeout: 3s\n' +
              '  retries: 10\n' +
              '  start_period: 30s',
            ),
            'Bốn trường thời gian và số lần thử nằm dưới <code>test</code>. Câu nào mô tả đúng cái giá khi bỏ sót một trong số chúng?' + code(
              'healthcheck:\n' +
              '  test: ["CMD-SHELL", "pg_isready -U postgres -d demo"]\n' +
              '  interval: 5s\n' +
              '  timeout: 3s\n' +
              '  retries: 10\n' +
              '  start_period: 30s',
            ),
          ),
          options: [
            B(
              '<code>timeout</code>. Without it a check that hangs blocks the container\'s own start-up, so a slow dependency freezes the whole service instead of merely delaying it',
              '<code>timeout</code>. Không có nó thì một phép kiểm bị treo sẽ chặn luôn quá trình khởi động của container, nên một phụ thuộc chậm làm đông cứng cả dịch vụ chứ không chỉ làm nó trễ',
            ),
            B(
              '<code>retries</code>. Without it a single transient failure marks the container unhealthy immediately, and any dependent service waiting on <code>service_healthy</code> gives up at once',
              '<code>retries</code>. Không có nó thì một lần hỏng thoáng qua cũng đánh dấu container là không khoẻ ngay lập tức, và mọi dịch vụ đang chờ <code>service_healthy</code> bỏ cuộc tức thì',
            ),
            B(
              '<code>interval</code>. Without it the check runs once at start and never again, so a service that dies later stays marked healthy for the rest of its life',
              '<code>interval</code>. Không có nó thì phép kiểm chạy đúng một lần lúc khởi động rồi thôi, nên một dịch vụ chết về sau vẫn bị đánh dấu là khoẻ tới hết đời',
            ),
            B(
              '<code>start_period</code> (default <code>0s</code>). Without this grace window, failing checks count immediately, so a slow-starting app or database can be marked unhealthy while still booting',
              '<code>start_period</code> (mặc định <code>0s</code>). Không có khoảng ân hạn này thì các lần kiểm lỗi bị tính ngay, khiến một ứng dụng hay cơ sở dữ liệu khởi động chậm bị đánh dấu không khoẻ khi vẫn đang bật lên',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Docker gives <code>interval</code> (30s), <code>timeout</code> (30s), and <code>retries</code> (3) sensible non-zero defaults, whereas <code>start_period</code> defaults to <code>0s</code>. Without it, a slow-starting JVM, database running <code>initdb</code>, or Next.js server accumulates failures during boot and can block anything waiting on <code>service_healthy</code>. Also verify that the check binary actually exists inside the image — a check calling a missing tool fails forever while the app is healthy. Unlike a <code>sleep</code>, a healthcheck polls until ready and keeps reporting afterwards.',
            'Docker đặt sẵn giá trị mặc định khác 0 cho <code>interval</code> (30s), <code>timeout</code> (30s) và <code>retries</code> (3), còn <code>start_period</code> mặc định là <code>0s</code>. Không có nó, một JVM, cơ sở dữ liệu đang chạy <code>initdb</code> hay máy chủ Next.js khởi động chậm sẽ bị tính lỗi ngay lúc bật lên và chặn mọi dịch vụ chờ <code>service_healthy</code>. Cũng nhớ kiểm tra xem chương trình dùng để kiểm có sẵn trong ảnh không — gọi một công cụ không tồn tại thì phép kiểm hỏng mãi dù ứng dụng vẫn ổn. Khác với <code>sleep</code>, healthcheck dò liên tục tới khi sẵn sàng và tiếp tục báo cáo về sau.',
          ),
        }),

        // q8 · đáp án 0
        mcq({
          prompt: B(
            'With overrides and <code>.env</code> in play, you are not sure what final value Compose will pass to a service. Which command settles it, and what is the one caution?',
            'Khi có cả file ghi đè lẫn <code>.env</code>, bạn không chắc Compose sẽ thật sự truyền giá trị cuối cùng nào cho một dịch vụ. Lệnh nào dẹp được tranh cãi, và điều cần dè chừng duy nhất là gì?',
          ),
          options: [
            B(
              '<code>docker compose config</code> — it validates the YAML and prints the fully merged, interpolated configuration Compose will act on. The caution: it prints secrets in full',
              '<code>docker compose config</code> — nó kiểm tra YAML và in ra trọn bộ cấu hình đã hợp nhất, đã thay biến mà Compose sẽ dùng. Điều cần dè chừng: nó in đầy đủ mọi bí mật',
            ),
            B(
              '<code>docker compose ps --format json</code> — it reports the effective configuration of each running container, which is the only view that accounts for values a container computed for itself at start-up',
              '<code>docker compose ps --format json</code> — nó báo cấu hình có hiệu lực của từng container đang chạy, và đó là góc nhìn duy nhất tính được cả những giá trị mà container tự tính ra lúc khởi động',
            ),
            B(
              '<code>docker compose logs --tail 0 -f</code> — compose emits the resolved configuration of every service as its first log line, so following the logs from a fresh start shows the values in use',
              '<code>docker compose logs --tail 0 -f</code> — compose phát ra cấu hình đã phân giải của mọi dịch vụ ở dòng log đầu tiên, nên theo dõi log từ một lần khởi động mới sẽ thấy các giá trị đang dùng',
            ),
            B(
              '<code>docker compose build --dry-run</code> — it resolves the file the same way a build would and reports the values without creating any container, which is why it is safe on a production host',
              '<code>docker compose build --dry-run</code> — nó phân giải file y như một lượt dựng và báo lại các giá trị mà không tạo container nào, và vì thế nó an toàn trên một máy chủ production',
            ),
          ],
          correct: 0,
          explanation: EX(
            'It answers three questions at once: which override won, what each <code>${VAR}</code> resolved to, and whether the YAML is valid. Note that <code>config</code> resolves the current files and environment on disk — to inspect what an already-running container actually started with before later edits, use <code>docker inspect</code> or <code>docker compose exec</code>. Use <code>--no-interpolate</code> to see raw placeholders, <code>--services</code> or <code>--profiles</code> to list definitions, and never paste its output into chat because it exposes secrets.',
            'Lệnh này trả lời cùng lúc ba câu hỏi: file ghi đè nào thắng, từng <code>${VAR}</code> phân giải ra gì, và YAML có hợp lệ không. Lưu ý <code>config</code> chỉ phân giải các file và biến môi trường hiện tại trên đĩa — muốn xem một container đang chạy thật sự đã khởi động với giá trị gì trước khi bạn sửa file, hãy dùng <code>docker inspect</code> hoặc <code>docker compose exec</code>. Dùng <code>--no-interpolate</code> để xem bản chưa thay biến, <code>--services</code> hay <code>--profiles</code> để liệt kê khai báo, và đừng bao giờ dán output này vào khung chat vì nó lộ bí mật.',
          ),
        }),

        /* ── Chương 10 — một stack thật (8 câu) ───────────────────────────── */

        // q9 · đáp án 1
        mcq({
          prompt: B(
            'Three services in the stack share one image and differ only in <code>command</code>. What does that buy, beyond disk space?' + code(
              'api:     image: ghcr.io/me/api:${TAG}    # CMD: node dist/index.js\n' +
              'worker:  image: ghcr.io/me/api:${TAG}    command: ["node","dist/worker.js"]\n' +
              'migrate: image: ghcr.io/me/api:${TAG}    command: ["npx","prisma","migrate","deploy"]',
            ),
            'Ba dịch vụ trong stack dùng chung một ảnh và chỉ khác nhau ở <code>command</code>. Ngoài chỗ trống trên đĩa, cách đó được lợi gì?' + code(
              'api:     image: ghcr.io/me/api:${TAG}    # CMD: node dist/index.js\n' +
              'worker:  image: ghcr.io/me/api:${TAG}    command: ["node","dist/worker.js"]\n' +
              'migrate: image: ghcr.io/me/api:${TAG}    command: ["npx","prisma","migrate","deploy"]',
            ),
          ),
          options: [
            B(
              'Compose can then start all three from a single container, so the worker and the migration share the API\'s process table and its open database connections',
              'Compose khi đó khởi chạy được cả ba từ một container duy nhất, nên worker và migration dùng chung bảng tiến trình và các kết nối cơ sở dữ liệu đang mở của API',
            ),
            B(
              'One build and one artifact to scan and patch — when the stack deploys a shared <code>TAG</code> together, all three roles run the exact same code instead of drifting across separate builds',
              'Một lượt dựng và một hiện vật để quét, vá — khi cả stack cùng deploy một <code>TAG</code> chung, cả ba vai trò chạy đúng cùng một bản mã thay vì trôi dạt giữa các bản dựng riêng',
            ),
            B(
              'The image layers are deduplicated on the host, which is the only way three services can be pulled in parallel without exhausting the registry rate limit',
              'Các tầng của ảnh được khử trùng lặp trên máy chủ, và đó là cách duy nhất để ba dịch vụ được kéo về song song mà không cạn hạn mức tần suất của registry',
            ),
            B(
              'Compose can restart the three together as one unit, so a failed migration automatically takes the API and the worker down with it',
              'Compose khởi động lại được cả ba như một khối, nên một migration hỏng sẽ tự động kéo API và worker chết theo',
            ),
          ],
          correct: 1,
          explanation: EX(
            'It is a correctness property, not just an optimization. Two images built at different moments from the same repo can still differ — a dependency resolved differently or a base image moved — leaving the worker running code the API does not have. One artifact tagged by commit removes build-to-build drift, as long as you recreate all services sharing <code>${TAG}</code> together (running <code>up -d api</code> alone can still leave <code>worker</code> on an older tag). The same idea applies to putting a seed job on that image behind a profile.',
            'Đó là tính chất về độ đúng chứ không chỉ để tối ưu. Hai ảnh dựng ở hai thời điểm khác nhau từ cùng một kho vẫn có thể lệch nhau — thư viện phân giải khác đi hay ảnh nền đã đổi — khiến worker chạy mã mà API không có. Một hiện vật gắn tag theo commit loại bỏ sự trôi dạt giữa các bản dựng, miễn là bạn dựng lại đồng bộ mọi dịch vụ dùng chung <code>${TAG}</code> (chạy riêng <code>up -d api</code> vẫn có thể để <code>worker</code> ở tag cũ). Cùng lý lẽ đó, tác vụ seed cũng nên dùng chung ảnh này sau một profile.',
          ),
        }),

        // q10 · đáp án 2
        mcq({
          prompt: B(
            'A team runs <code>prisma migrate deploy</code> from the API container\'s entrypoint instead of a separate service. Which pair of failures does that invite?',
            'Một nhóm chạy <code>prisma migrate deploy</code> từ entrypoint của container API thay vì một dịch vụ riêng. Cách đó mời gọi cặp lỗi nào?',
          ),
          options: [
            B(
              'The entrypoint runs before the network is attached, so the migration cannot resolve the database name; and it runs as root, so the schema ends up owned by the wrong role',
              'Entrypoint chạy trước khi mạng được gắn nên migration không phân giải được tên cơ sở dữ liệu; và nó chạy bằng root nên schema rốt cuộc thuộc quyền một vai sai',
            ),
            B(
              'Compose cannot apply a restart policy to a container whose entrypoint exits, so the API can never come back after a crash; and the migration output is discarded because it happens before logging starts',
              'Compose không áp được chính sách khởi động lại cho một container có entrypoint thoát ra, nên API không bao giờ trở lại sau một lần sập; và output của migration bị vứt vì nó xảy ra trước khi việc ghi log bắt đầu',
            ),
            B(
              'Multiple API replicas race to apply the same migration at startup, and a failed migration puts the API into a restart crash loop instead of cleanly failing the deploy',
              'Nhiều bản sao API đua nhau áp cùng một migration lúc khởi động, và một migration lỗi khiến API rơi vào vòng lặp khởi động lại thay vì làm lượt deploy dừng rõ ràng',
            ),
            B(
              'The migration inherits the API\'s memory limit and is OOM-killed on a large schema change; and Prisma refuses to run <code>migrate deploy</code> from a process that also opens an HTTP listener',
              'Migration thừa hưởng trần bộ nhớ của API rồi bị OOM giết khi thay đổi schema lớn; và Prisma từ chối chạy <code>migrate deploy</code> từ một tiến trình cũng mở một cổng nghe HTTP',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Running migrations in the API entrypoint lets replicas race (an advisory lock usually saves you, until it does not) and turns a bad migration into a crash-looping API whose deploy looks successful while the logs repeat one error. A dedicated <code>migrate</code> service with <code>restart: "no"</code> and <code>condition: service_completed_successfully</code> gives you one run, one clear exit code, and a deploy that stops when the schema change fails. Note also which migration command belongs in a container: <code>migrate deploy</code> applies pending migrations and never creates or resets anything, while <code>migrate dev</code> needs a shadow database and is a developer command.',
            'Chạy migration trong entrypoint của API khiến các bản sao đua nhau (khoá tư vấn thường cứu được, nhưng không phải lúc nào cũng vậy) và biến một migration hỏng thành API quay vòng sập mà lượt deploy vẫn báo thành công trong khi log đầy một lỗi lặp lại. Một dịch vụ <code>migrate</code> riêng với <code>restart: "no"</code> và <code>condition: service_completed_successfully</code> cho bạn một lượt chạy, một mã thoát rõ ràng, và một lượt deploy dừng lại khi thay đổi schema hỏng. Cũng lưu ý lệnh migration nào mới thuộc về một container: <code>migrate deploy</code> áp những migration còn treo và không bao giờ tạo hay đặt lại thứ gì, còn <code>migrate dev</code> cần một cơ sở dữ liệu bóng và là lệnh dành cho lập trình viên.',
          ),
        }),

        // q11 · đáp án 3
        mcq({
          prompt: B(
            'A new statement is added to the SQL file in the mounted init directory and the stack is redeployed. The new extension never appears in the existing database. Why?' + code(
              'volumes:\n' +
              '  - pgdata:/var/lib/postgresql/data\n' +
              '  - ./ops/postgres-init:/docker-entrypoint-initdb.d:ro\n' +
              '\n' +
              '# ops/postgres-init/01-extensions.sql\n' +
              'CREATE EXTENSION IF NOT EXISTS pg_trgm;\n' +
              'CREATE EXTENSION IF NOT EXISTS unaccent;    -- added today',
            ),
            'Một câu lệnh mới được thêm vào file SQL trong thư mục khởi tạo đang gắn và stack được deploy lại. Extension mới chẳng bao giờ xuất hiện trong cơ sở dữ liệu đang có. Vì sao?' + code(
              'volumes:\n' +
              '  - pgdata:/var/lib/postgresql/data\n' +
              '  - ./ops/postgres-init:/docker-entrypoint-initdb.d:ro\n' +
              '\n' +
              '# ops/postgres-init/01-extensions.sql\n' +
              'CREATE EXTENSION IF NOT EXISTS pg_trgm;\n' +
              'CREATE EXTENSION IF NOT EXISTS unaccent;    -- thêm hôm nay',
            ),
          ),
          options: [
            B(
              'The directory is mounted read-only, so the entrypoint cannot mark the script as executed and skips it defensively on every start after the first',
              'Thư mục được gắn ở chế độ chỉ-đọc nên entrypoint không đánh dấu được là script đã chạy, và nó bỏ qua một cách phòng thủ ở mọi lần khởi động sau lần đầu',
            ),
            B(
              'Scripts in that directory run in alphabetical order and stop at the first statement that is already satisfied, so <code>IF NOT EXISTS</code> on the first line ends the file',
              'Các script trong thư mục đó chạy theo thứ tự bảng chữ cái và dừng ở câu lệnh đầu tiên đã thoả, nên <code>IF NOT EXISTS</code> ở dòng đầu kết thúc luôn cả file',
            ),
            B(
              'Extensions must be created by a superuser, and the entrypoint drops to the <code>POSTGRES_USER</code> role before running anything in that directory',
              'Extension phải do siêu người dùng tạo, mà entrypoint hạ xuống vai <code>POSTGRES_USER</code> trước khi chạy bất cứ thứ gì trong thư mục đó',
            ),
            B(
              'Scripts in <code>/docker-entrypoint-initdb.d</code> run ONLY on an empty data directory; on an existing volume they are silently skipped, just like later edits to <code>POSTGRES_PASSWORD</code>',
              'Script trong <code>/docker-entrypoint-initdb.d</code> CHỈ chạy khi thư mục dữ liệu còn rỗng; trên volume đã có dữ liệu chúng bị bỏ qua lặng lẽ, y như việc sửa <code>POSTGRES_PASSWORD</code> về sau',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The dangerous half of this rule is the password: the application then fails to authenticate with the new value while the database still holds the old one, and the obvious-looking fix — <code>docker compose down -v</code> to "start fresh" — deletes the database. The actual fix is one SQL statement (<code>ALTER USER … PASSWORD …</code>), then update <code>.env</code> and the connection string to match. Anything that must apply to an existing database belongs in a migration, not in the init directory.',
            'Nửa nguy hiểm của quy tắc này là cái mật khẩu: ứng dụng sẽ xác thực hỏng với giá trị mới trong khi cơ sở dữ liệu vẫn giữ giá trị cũ, và cách chữa trông có vẻ hiển nhiên — <code>docker compose down -v</code> để "làm lại từ đầu" — thì xoá mất cơ sở dữ liệu. Cách chữa thật là một câu SQL (<code>ALTER USER … PASSWORD …</code>), rồi cập nhật <code>.env</code> và chuỗi kết nối cho khớp. Thứ gì phải áp lên một cơ sở dữ liệu đã có thì thuộc về một migration, không thuộc thư mục khởi tạo.',
          ),
        }),

        // q12 · đáp án 0
        mcq({
          prompt: B(
            'Redis is declared with a memory limit but no eviction policy. What happens when the working set outgrows it?' + code(
              'cache:\n' +
              '  image: redis:7.4-alpine\n' +
              '  command: ["redis-server", "--appendonly", "yes"]\n' +
              '  deploy:\n' +
              '    resources:\n' +
              '      limits: { memory: 256M }',
            ),
            'Redis được khai với một trần bộ nhớ nhưng không có chính sách loại bỏ. Chuyện gì xảy ra khi tập dữ liệu đang dùng vượt quá nó?' + code(
              'cache:\n' +
              '  image: redis:7.4-alpine\n' +
              '  command: ["redis-server", "--appendonly", "yes"]\n' +
              '  deploy:\n' +
              '    resources:\n' +
              '      limits: { memory: 256M }',
            ),
          ),
          options: [
            B(
              'Redis ignores the container cap and keeps allocating until the cgroup OOM killer terminates it; set both <code>--maxmemory</code> and an eviction policy like <code>allkeys-lru</code>',
              'Redis không tự nhận trần container và cứ cấp phát tới khi bị cgroup OOM giết; cần đặt cả <code>--maxmemory</code> lẫn chính sách loại bỏ như <code>allkeys-lru</code>',
            ),
            B(
              'Redis reads the cgroup memory limit at startup and sets <code>maxmemory</code> automatically to match it, so the container never hits OOM and only pays the cost of a rising eviction rate',
              'Redis tự đọc trần bộ nhớ của cgroup lúc khởi động rồi đặt <code>maxmemory</code> khớp theo, nên container không bao giờ dính OOM và chỉ chịu tỉ lệ loại bỏ khoá tăng dần',
            ),
            B(
              'Because <code>--appendonly yes</code> is enabled, Redis spills cold keys to the AOF file on disk once RAM fills up, keeping memory flat until the mounted volume runs out of space',
              'Vì đã bật <code>--appendonly yes</code>, Redis tự đẩy các khoá ít dùng xuống file AOF trên đĩa khi RAM đầy, giữ bộ nhớ đi ngang cho tới khi volume gắn vào hết dung lượng',
            ),
            B(
              'Redis defaults to <code>noeviction</code> at the container limit, rejecting new writes with an OOM error while continuing to serve reads',
              'Redis mặc định <code>noeviction</code> tại trần container, từ chối các lệnh ghi mới bằng lỗi OOM trong khi vẫn phục vụ lệnh đọc cho khoá sẵn có',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Because Redis does not auto-cap itself from the cgroup limit, pairing <code>--maxmemory</code> (below the container limit) with an eviction policy like <code>allkeys-lru</code> turns a hard OOM restart into graceful eviction. The persistence decision sits next to it and is separate: no persistence is correct only if Redis holds derived data you can recompute; RDB snapshots (<code>--save "300 10"</code>) lose everything written since the last dump; and <code>--appendonly yes</code> is the right choice when sessions or queues live there, because otherwise every user is logged out on a deploy. Pick the eviction policy from what the data is: <code>allkeys-lru</code> for a cache, <code>noeviction</code> for a queue where losing data is worse than an error.',
            'Vì Redis không tự giới hạn bộ nhớ theo trần cgroup, việc đặt kèm <code>--maxmemory</code> (thấp hơn trần container) với chính sách như <code>allkeys-lru</code> sẽ biến một cú sập OOM thành việc loại bớt khoá êm ái. Quyết định về tính bền vững nằm ngay cạnh và là chuyện riêng: không lưu gì chỉ đúng khi Redis giữ dữ liệu dẫn xuất mà bạn tính lại được; ảnh chụp RDB (<code>--save "300 10"</code>) mất hết những gì ghi từ lần chụp cuối; còn <code>--appendonly yes</code> là lựa chọn đúng khi phiên đăng nhập hay hàng đợi nằm ở đó, vì nếu không thì mỗi lần deploy là mọi người dùng bị đăng xuất. Hãy chọn chính sách loại bỏ theo bản chất dữ liệu: <code>allkeys-lru</code> cho một bộ đệm, <code>noeviction</code> cho một hàng đợi mà mất dữ liệu còn tệ hơn báo lỗi.',
          ),
        }),

        // q13 · đáp án 1
        mcq({
          prompt: B(
            'A Next.js image built with <code>output: \'standalone\'</code> serves pages, but every stylesheet, script chunk and image 404s. What is missing?' + code(
              'FROM node:22.11-alpine AS production\n' +
              'ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000\n' +
              'WORKDIR /app\n' +
              'COPY --from=build /app/.next/standalone ./\n' +
              'USER node\n' +
              'CMD ["node", "server.js"]',
            ),
            'Một ảnh Next.js dựng với <code>output: \'standalone\'</code> phục vụ được trang, nhưng mọi file style, mảnh script và ảnh đều 404. Thiếu gì?' + code(
              'FROM node:22.11-alpine AS production\n' +
              'ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000\n' +
              'WORKDIR /app\n' +
              'COPY --from=build /app/.next/standalone ./\n' +
              'USER node\n' +
              'CMD ["node", "server.js"]',
            ),
          ),
          options: [
            B(
              'A <code>RUN npm run build</code> in this stage — the standalone output contains the server but the assets are generated on first start, and a read-only or non-root stage cannot write them',
              'Một lệnh <code>RUN npm run build</code> ở stage này — bản standalone chứa máy chủ nhưng tài nguyên tĩnh được sinh ra ở lần khởi động đầu, và một stage chỉ-đọc hay không phải root thì không ghi được chúng',
            ),
            B(
              '<code>.next/static</code> and <code>public</code> must be copied separately — the standalone output deliberately excludes them, expecting a CDN, so the server starts perfectly and serves a site with no CSS and no images',
              'Phải chép <code>.next/static</code> và <code>public</code> riêng — bản standalone cố ý loại chúng ra vì cho rằng sẽ có một CDN, nên máy chủ khởi động ngon lành và phục vụ một trang không có CSS lẫn ảnh',
            ),
            B(
              'The <code>USER node</code> line comes after the COPY, so the copied files are owned by root and the server process cannot read them — add <code>--chown=node:node</code> to make the assets readable',
              'Dòng <code>USER node</code> đứng sau lệnh COPY nên các file đã chép thuộc quyền root và tiến trình máy chủ không đọc được — hãy thêm <code>--chown=node:node</code> để tài nguyên đọc được',
            ),
            B(
              'The <code>PORT=3000</code> variable conflicts with the standalone server\'s own asset port, which defaults to 3001 and must be published separately for static files to resolve',
              'Biến <code>PORT=3000</code> xung đột với cổng tài nguyên riêng của máy chủ standalone, cổng này mặc định là 3001 và phải được công bố riêng thì file tĩnh mới phân giải được',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Two more things this file gets right and one it must not lose. <code>output: \'standalone\'</code> traces exactly which files the server needs and turns a 1.3GB image into roughly 190MB. <code>HOSTNAME=0.0.0.0</code> is the difference between a working container and a 502 from nginx, because Next binds to localhost by default and inside a container that means only itself. And in development, keep <code>/app/.next</code> and <code>/app/node_modules</code> as anonymous volumes over the source bind mount, or the host\'s stale build shadows the container\'s.',
            'Hai thứ nữa mà file này làm đúng và một thứ nó không được để mất. <code>output: \'standalone\'</code> lần ra đúng những file mà máy chủ cần và biến một cái ảnh 1,3GB thành khoảng 190MB. <code>HOSTNAME=0.0.0.0</code> là ranh giới giữa một container chạy được và một cú 502 từ nginx, vì Next mặc định gắn vào localhost mà bên trong container thì điều đó nghĩa là chỉ chính nó. Và lúc phát triển, hãy giữ <code>/app/.next</code> với <code>/app/node_modules</code> làm volume vô danh đè lên bind mount mã nguồn, không thì bản dựng cũ trên máy chủ che mất bản của container.',
          ),
        }),

        // q14 · đáp án 2
        mcq({
          prompt: B(
            'The same Next.js code runs in two places and needs two different API addresses. Which pair is right, and why?' + code(
              '// lib/api.ts — one file, two execution contexts\n' +
              'const BASE = typeof window === \'undefined\'\n' +
              '  ? process.env.INTERNAL_API_URL   // server-side render\n' +
              '  : \'\';                            // in the browser',
            ),
            'Cùng một đoạn mã Next.js chạy ở hai nơi và cần hai địa chỉ API khác nhau. Cặp nào đúng, và vì sao?' + code(
              '// lib/api.ts — một file, hai ngữ cảnh thực thi\n' +
              'const BASE = typeof window === \'undefined\'\n' +
              '  ? process.env.INTERNAL_API_URL   // kết xuất phía máy chủ\n' +
              '  : \'\';                            // trong trình duyệt',
            ),
          ),
          options: [
            B(
              'Both should be the public URL. Using one address everywhere is what makes the code identical in both contexts, and the extra hop through the proxy is negligible on a single host',
              'Cả hai nên là URL công khai. Dùng một địa chỉ ở khắp nơi là thứ khiến mã giống hệt nhau ở cả hai ngữ cảnh, và một chặng thêm qua proxy thì không đáng kể trên một máy chủ đơn',
            ),
            B(
              'Both should be <code>http://api:3000</code>, because the browser resolves container names through the same embedded DNS server once the page is served from the same origin',
              'Cả hai nên là <code>http://api:3000</code>, vì trình duyệt phân giải tên container qua chính bộ DNS nhúng đó khi trang được phục vụ từ cùng một nguồn gốc',
            ),
            B(
              'Server-side: <code>http://api:3000</code> on the container network; browser: a relative path for nginx. The public URL adds needless DNS, TLS, and proxy or CDN hops inside the stack, and browsers cannot resolve <code>api</code>',
              'Phía máy chủ: <code>http://api:3000</code> qua mạng container; trình duyệt: đường dẫn tương đối qua nginx. Dùng URL công khai từ container thêm bước DNS, TLS và proxy hay CDN thừa thãi, còn trình duyệt không phân giải được <code>api</code>',
            ),
            B(
              'Server-side: a relative path, because the Next server proxies it internally. Browser: the container name, because the browser inherits the page\'s network namespace from the server that rendered it',
              'Phía máy chủ: một đường dẫn tương đối, vì máy chủ Next tự chuyển tiếp nó ở bên trong. Trình duyệt: tên container, vì trình duyệt thừa hưởng network namespace của trang từ chính máy chủ đã kết xuất ra nó',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Two paths, two addresses, one API. The relative form in the browser is also what frees you from the <code>NEXT_PUBLIC_*</code> problem entirely: values with that prefix are substituted into the JavaScript bundle at BUILD time, so they are string literals inside the image that a restart cannot change, and they are shipped to every visitor — which makes a third-party key with that prefix a published secret. If there is no URL to bake in, there is nothing to get wrong per environment.',
            'Hai đường đi, hai địa chỉ, một API. Dạng tương đối ở phía trình duyệt còn giải phóng bạn khỏi hẳn vấn đề <code>NEXT_PUBLIC_*</code>: giá trị mang tiền tố đó được thay vào gói JavaScript lúc DỰNG, nên chúng là chuỗi hằng nằm trong cái ảnh mà một lần khởi động lại không đổi được, và chúng được giao tới mọi khách truy cập — khiến một khoá của bên thứ ba mang tiền tố đó thành một bí mật đã công bố. Không có URL nào để nướng vào thì cũng chẳng có gì để làm sai theo từng môi trường.',
          ),
        }),

        // q15 · đáp án 3
        mcq({
          prompt: B(
            'A reverse proxy is added in front of an Express API. Redirects start downgrading to <code>http://</code>, secure cookies are never set, and every client IP in the logs is the same address. Which header pair was forgotten?' + code(
              'location /api/ {\n' +
              '  proxy_pass http://api;\n' +
              '  proxy_http_version 1.1;\n' +
              '  proxy_set_header Host $host;\n' +
              '}',
            ),
            'Một reverse proxy được đặt trước một API Express. Các lệnh chuyển hướng bắt đầu tụt về <code>http://</code>, cookie secure không bao giờ được đặt, và mọi IP khách trong log đều là cùng một địa chỉ. Cặp header nào bị quên?' + code(
              'location /api/ {\n' +
              '  proxy_pass http://api;\n' +
              '  proxy_http_version 1.1;\n' +
              '  proxy_set_header Host $host;\n' +
              '}',
            ),
          ),
          options: [
            B(
              '<code>Upgrade</code> and <code>Connection</code> — without them, nginx falls back to HTTP/1.0 on upstream calls, which strips the TLS scheme from redirects and collapses all client addresses into one',
              '<code>Upgrade</code> và <code>Connection</code> — thiếu chúng, nginx hạ kết nối tới upstream xuống HTTP/1.0, làm mất giao thức HTTPS ở lệnh chuyển hướng và gộp mọi địa chỉ khách thành một',
            ),
            B(
              '<code>Accept-Encoding</code> and <code>Vary</code> — without them, Express cannot detect that responses pass through a TLS-terminating proxy, so it skips secure cookies and writes plain HTTP URLs',
              '<code>Accept-Encoding</code> và <code>Vary</code> — thiếu chúng, Express không nhận ra phản hồi đi qua proxy kết thúc TLS, nên nó bỏ qua cookie secure và viết lại các URL dạng HTTP trần',
            ),
            B(
              '<code>X-Request-Id</code> and <code>X-Forwarded-Host</code> — without a request ID, Express cannot match redirects to the original request and falls back to the proxy hostname',
              '<code>X-Request-Id</code> và <code>X-Forwarded-Host</code> — thiếu mã yêu cầu, Express không nối được lệnh chuyển hướng với yêu cầu gốc và lùi về tên máy của proxy',
            ),
            B(
              '<code>X-Forwarded-Proto</code> and <code>X-Forwarded-For</code> — without them, Express treats requests as plain HTTP and logs the proxy\'s IP for every client (pair with <code>trust proxy</code>)',
              '<code>X-Forwarded-Proto</code> và <code>X-Forwarded-For</code> — thiếu chúng, Express coi mọi yêu cầu là HTTP trần và ghi IP của proxy cho mọi khách (cần bật kèm <code>trust proxy</code>)',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Always pair <code>X-Forwarded-Proto</code> and <code>X-Forwarded-For</code> with <code>app.set(\'trust proxy\', 1)</code> in Express; otherwise every request shares the proxy container\'s IP and one abusive client can trigger your rate limiter for everyone. Three neighbouring proxy settings are worth knowing before they bite. <code>client_max_body_size</code> defaults to 1MB, so nginx rejects a larger upload with a 413 before your app ever sees it — a confusing failure because the application\'s own limit was set correctly. <code>proxy_read_timeout</code> defaults to 60s and cuts streamed responses off mid-stream. And the trailing slash in <code>proxy_pass</code> silently rewrites the path: <code>http://api;</code> passes <code>/api/v1/posts</code> through unchanged, <code>http://api/;</code> strips the prefix and sends <code>/v1/posts</code>.',
            'Luôn ghép <code>X-Forwarded-Proto</code> và <code>X-Forwarded-For</code> với <code>app.set(\'trust proxy\', 1)</code> trong Express; nếu không mọi yêu cầu đều mang IP của container proxy và một người dùng phá phách có thể làm bộ giới hạn tần suất chặn cả toàn bộ hệ thống. Ba thiết lập proxy hàng xóm đáng biết trước khi chúng cắn. <code>client_max_body_size</code> mặc định 1MB, nên nginx từ chối một lượt tải lên lớn hơn bằng mã 413 trước khi ứng dụng của bạn kịp thấy — một kiểu hỏng khó hiểu vì giới hạn của chính ứng dụng đã đặt đúng. <code>proxy_read_timeout</code> mặc định 60 giây và cắt ngang những phản hồi đang chảy dần. Còn dấu gạch chéo cuối trong <code>proxy_pass</code> âm thầm viết lại đường dẫn: <code>http://api;</code> chuyển <code>/api/v1/posts</code> qua nguyên vẹn, còn <code>http://api/;</code> bóc mất tiền tố và gửi đi <code>/v1/posts</code>.',
          ),
        }),

        // q16 · đáp án 0
        mcq({
          prompt: B(
            'After <code>docker compose up -d</code> reports every container <code>Up (healthy)</code>, a deploy script runs this bare GET smoke test across public and auth-protected feature routes. Which result should fail the deploy, and why?' + code(
              'for r in /health /api/posts /api/me /api/gifs; do\n' +
              '  code=$(curl -s -o /dev/null -w \'%{http_code}\' "http://localhost:3000$r")\n' +
              '  printf \'%-14s %s\\n\' "$r" "$code"\n' +
              'done',
            ),
            'Sau khi <code>docker compose up -d</code> báo mọi container đều <code>Up (healthy)</code>, một script deploy chạy vòng kiểm khói bằng GET trần qua các tuyến công khai lẫn tuyến cần xác thực. Kết quả nào nên làm lượt deploy đỏ, và vì sao?' + code(
              'for r in /health /api/posts /api/me /api/gifs; do\n' +
              '  code=$(curl -s -o /dev/null -w \'%{http_code}\' "http://localhost:3000$r")\n' +
              '  printf \'%-14s %s\\n\' "$r" "$code"\n' +
              'done',
            ),
          ),
          options: [
            B(
              'A <code>404</code> on a route the release should mount (like <code>/api/gifs</code>): <code>200</code> and <code>401</code> both prove the route is wired up, whereas <code>404</code> points to a stale image or partial deploy',
              'Mã <code>404</code> trên một tuyến mà bản phát hành phải gắn (như <code>/api/gifs</code>): <code>200</code> và <code>401</code> đều chứng tỏ tuyến đã được nối, còn <code>404</code> chỉ ra ảnh cũ hoặc lượt deploy dở dang',
            ),
            B(
              'A <code>401</code> on <code>/api/me</code>, because an unauthorized status during a smoke test means the reverse proxy stripped backend credentials and real users will be locked out',
              'Mã <code>401</code> trên <code>/api/me</code>, vì mã chưa xác thực lúc kiểm khói nghĩa là reverse proxy đã tước thông tin đăng nhập của backend và người dùng thật sẽ bị khoá ngoài',
            ),
            B(
              'Any status other than <code>200</code>, because a post-deploy smoke test is only valid when every route it checks answers <code>200</code> without credentials or query parameters',
              'Bất kỳ mã nào khác <code>200</code>, vì phép kiểm khói sau deploy chỉ hợp lệ khi mọi tuyến nó kiểm đều trả <code>200</code> mà không cần thông tin đăng nhập hay tham số',
            ),
            B(
              'None of them, as long as <code>/health</code> returns <code>200</code> and <code>docker compose ps</code> reports every container healthy — checking feature routes only repeats what the healthcheck already proved',
              'Không mã nào cả, miễn <code>/health</code> trả <code>200</code> và <code>docker compose ps</code> báo mọi container đều khoẻ — kiểm thêm từng tuyến tính năng chỉ lặp lại điều healthcheck đã chứng minh',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A <code>--no-build</code> or stale-tag deploy can leave production running an older build that never mounted a new router (such as <code>/api/gifs</code>): every container stays healthy and the logs stay quiet, yet the feature is dead. Checking one param-less GET route per feature module catches this — include only routes expected to return non-404 on a bare GET (such as <code>200</code> for public endpoints or <code>401</code> for auth-protected ones), or the script will false-fail. A deploy is finished when the routes answer, not when the containers start.',
            'Một lượt deploy <code>--no-build</code> hoặc nhầm tag cũ có thể để production chạy bản dựng trước chưa từng gắn router mới (như <code>/api/gifs</code>): mọi container vẫn khoẻ, log vẫn êm, nhưng tính năng đó chết lặng. Kiểm một tuyến GET không tham số cho mỗi module tính năng sẽ bắt được lỗi này — chỉ chọn những tuyến dự kiến trả khác 404 với một lệnh GET trần (như <code>200</code> cho tuyến công khai hay <code>401</code> cho tuyến cần đăng nhập), nếu không script sẽ báo đỏ oan. Một lượt deploy xong khi các tuyến trả lời, chứ chưa xong lúc container vừa khởi chạy.',
          ),
        }),

        /* ── Chương 11 — chạy trên production (7 câu) ─────────────────────── */

        // q17 · đáp án 1
        mcq({
          prompt: B(
            'Measured on this machine with Node v22.23.2. At which limit can the V8 heap alone still push the container into OOM before GC treats it as full, and why?' + code(
              "$ docker run --rm       node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '2096MB\n' +
              "$ docker run --rm -m 2g   node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '1048MB\n' +
              "$ docker run --rm -m 512m node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '259MB\n' +
              "$ docker run --rm -m 256m node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '259MB',
            ),
            'Đo trên máy này với Node v22.23.2. Ở trần nào thì riêng heap của V8 vẫn đẩy container chết OOM trước khi bộ gom rác coi là đầy, và vì sao?' + code(
              "$ docker run --rm       node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '2096MB\n' +
              "$ docker run --rm -m 2g   node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '1048MB\n' +
              "$ docker run --rm -m 512m node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '259MB\n' +
              "$ docker run --rm -m 256m node:22-alpine node -e \"…heap_size_limit…\"\n" +
              '259MB',
            ),
          ),
          options: [
            B(
              '<code>-m 2g</code>, because a heap of 1048MB leaves only half the container for everything else — the runtime, the native modules and the page cache all have to fit in the other gigabyte',
              '<code>-m 2g</code>, vì một heap 1048MB chỉ chừa lại nửa container cho mọi thứ còn lại — môi trường chạy, các module gốc và bộ đệm trang đều phải nhét vừa vào một gigabyte kia',
            ),
            B(
              '<code>-m 256m</code>. Node 22 reads the cgroup limit down to a floor, so at 256m its planned 259MB heap exceeds the container; set <code>NODE_OPTIONS=--max-old-space-size</code> below the limit',
              '<code>-m 256m</code>. Node 22 đọc trần cgroup nhưng dừng ở một mức sàn, nên ở 256m mức heap dự tính 259MB vượt cả container; cần đặt <code>NODE_OPTIONS=--max-old-space-size</code> thấp hơn trần',
            ),
            B(
              'The one with no limit at all, since 2096MB of heap on a machine whose Docker VM has under 8GB is the only figure here that exceeds what the host can actually provide',
              'Cái không đặt trần gì cả, vì 2096MB heap trên một cỗ máy mà máy ảo Docker có dưới 8GB là con số duy nhất ở đây vượt quá thứ máy chủ thật sự cấp được',
            ),
            B(
              'None of them. Every figure is below its own container limit, so the heap can never be the cause — an OOM at any of these settings must come from native allocations outside the V8 heap',
              'Không cái nào. Mọi con số đều thấp hơn trần container của chính nó, nên cái heap không bao giờ là nguyên nhân — một cú OOM ở bất kỳ thiết lập nào trong số này chắc chắn đến từ phần cấp phát gốc nằm ngoài heap của V8',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Any memory-limited container can still OOM from off-heap or native allocations, but at <code>-m 256m</code> V8\'s own planned heap (259MB) already exceeds the container cap. The course text describes an older Node that sized its heap from the host\'s RAM regardless of the cgroup; measured here, that is no longer true — yet the conclusion survives at small limits. The symptom to recognize is a container that OOMs under load while its own logs show free heap: GC is not getting aggressive because, by its arithmetic, there is still room. The same applies to the JVM (<code>-XX:MaxRAMPercentage</code>).',
            'Bất kỳ container nào có trần bộ nhớ vẫn có thể OOM do phần cấp phát ngoài heap hoặc module gốc, nhưng riêng ở <code>-m 256m</code> thì mức heap dự tính của V8 (259MB) đã vượt luôn trần container. Giáo trình mô tả bản Node cũ tính cỡ heap theo RAM máy chủ bất kể cgroup; đo ở đây thì điều đó không còn đúng — nhưng kết luận vẫn đúng ở các trần nhỏ. Triệu chứng cần nhận ra là container chết OOM khi có tải trong khi log vẫn báo còn trống heap: bộ gom rác chưa quyết liệt lên vì theo phép tính của nó vẫn còn chỗ. Cùng quy luật đó đúng với JVM (<code>-XX:MaxRAMPercentage</code>).',
          ),
        }),

        // q18 · đáp án 2
        mcq({
          prompt: B(
            'The stack has <code>depends_on</code> with healthcheck conditions everywhere and every service is <code>restart: unless-stopped</code>. The server reboots. What actually happens?',
            'Stack có <code>depends_on</code> kèm điều kiện healthcheck ở khắp nơi và mọi dịch vụ đều <code>restart: unless-stopped</code>. Máy chủ khởi động lại. Thực tế xảy ra chuyện gì?',
          ),
          options: [
            B(
              'The daemon replays the last <code>docker compose up</code> from the project labels it stored on each container, so the same ordering is reproduced exactly, every healthcheck condition is honoured a second time, and the stack comes back in full dependency order',
              'Tiến trình nền phát lại lệnh <code>docker compose up</code> gần nhất dựa vào các nhãn dự án nó đã lưu trên từng container, nên đúng thứ tự đó được tái hiện, mọi điều kiện healthcheck được tôn trọng thêm một lần nữa, và stack trở lại theo trọn vẹn thứ tự phụ thuộc',
            ),
            B(
              'Nothing comes back until someone runs <code>up</code> again, because a restart policy applies to a process that crashed while the daemon was running and never to a host reboot, where every container is stopped deliberately as the machine shuts down',
              'Không gì trở lại cho tới khi có người chạy <code>up</code> lần nữa, vì chính sách khởi động lại chỉ áp cho một tiến trình sập trong lúc tiến trình nền đang chạy, chứ không bao giờ áp cho một lần khởi động lại máy chủ, nơi mọi container đều bị dừng có chủ đích lúc cỗ máy tắt đi',
            ),
            B(
              'The daemon brings containers back, but <code>depends_on</code> has NO effect — it only orders <code>docker compose up</code>, not daemon restarts on boot. The API may start before the database accepts connections, so the app must retry on startup',
              'Tiến trình nền khởi chạy lại các container, nhưng <code>depends_on</code> vô hiệu — nó chỉ sắp thứ tự lúc <code>docker compose up</code>, không áp khi máy khởi động lại. API có thể chạy trước cơ sở dữ liệu, nên ứng dụng phải tự thử lại lúc khởi động',
            ),
            B(
              'Only the services with a healthcheck come back, because the daemon uses the check to decide whether a container was healthy when the machine went down',
              'Chỉ những dịch vụ có healthcheck mới trở lại, vì tiến trình nền dùng phép kiểm đó để quyết định container có khoẻ hay không lúc cỗ máy tắt',
            ),
          ],
          correct: 2,
          explanation: EX(
            'If you want a systemd unit running <code>docker compose up</code> to enforce dependency order on boot, you must stop the stack cleanly on shutdown (or avoid <code>restart: unless-stopped</code> / <code>always</code>) — otherwise the daemon auto-starts those containers first, and <code>compose up -d</code> leaves already-running containers untouched without reordering them. Two more reboot facts: only <code>always</code> and <code>unless-stopped</code> bring containers back on daemon start (<code>on-failure</code> quietly stays down), and the daemon itself must be enabled (<code>systemctl is-enabled docker</code>). Test a reboot once on a quiet afternoon rather than discovering surprises during an outage.',
            'Nếu bạn muốn một unit systemd chạy <code>docker compose up</code> giữ đúng thứ tự phụ thuộc khi máy bật lên, unit đó phải dừng stack gọn gàng lúc tắt máy (hoặc không dùng <code>restart: unless-stopped</code> / <code>always</code>) — nếu không, tiến trình nền sẽ tự khởi động các container đó trước, rồi <code>compose up -d</code> thấy chúng đã chạy nên giữ nguyên mà chẳng sắp lại thứ tự. Hai sự thật nữa về khởi động lại: chỉ <code>always</code> và <code>unless-stopped</code> mới đưa container trở lại khi tiến trình nền bật lên (<code>on-failure</code> thì lặng lẽ nằm im), và bản thân tiến trình nền phải được bật sẵn (<code>systemctl is-enabled docker</code>). Hãy thử khởi động lại một lần vào buổi chiều vắng thay vì chờ tới sự cố thật.',
          ),
        }),

        // q19 · đáp án 3
        mcq({
          prompt: B(
            'Measured on a plain container. The log file is 4.1GB and the disk is nearly full. What does <code>map[]</code> mean, and what is the correct first move?' + code(
              "$ docker inspect c --format '{{.HostConfig.LogConfig.Type}} {{.HostConfig.LogConfig.Config}}'\n" +
              'json-file map[]\n' +
              "$ docker inspect c --format '{{.LogPath}}'\n" +
              '/var/lib/docker/containers/723d6f74c050…/723d6f74c050…-json.log',
            ),
            'Đo trên một container thường. File log nặng 4,1GB và đĩa gần đầy. <code>map[]</code> nghĩa là gì, và nước đi đầu tiên đúng là gì?' + code(
              "$ docker inspect c --format '{{.HostConfig.LogConfig.Type}} {{.HostConfig.LogConfig.Config}}'\n" +
              'json-file map[]\n' +
              "$ docker inspect c --format '{{.LogPath}}'\n" +
              '/var/lib/docker/containers/723d6f74c050…/723d6f74c050…-json.log',
            ),
          ),
          options: [
            B(
              'It means the driver is buffering in memory with no file backing yet; restart the container and the buffered lines are flushed and rotated automatically',
              'Nó nghĩa là trình ghi đang đệm trong bộ nhớ và chưa có file nào phía sau; khởi động lại container là các dòng đã đệm được xả ra và xoay vòng tự động',
            ),
            B(
              'It means rotation is handled by the daemon rather than the container, so the file will be rotated at the next daemon reload and nothing needs doing now',
              'Nó nghĩa là việc xoay vòng do tiến trình nền lo chứ không phải container, nên file sẽ được xoay ở lần nạp lại kế tiếp của tiến trình nền và bây giờ không cần làm gì',
            ),
            B(
              'It means the container uses the <code>local</code> driver internally, which compresses on the fly — so the 4.1GB is already compressed and deleting it is the only way to reclaim anything',
              'Nó nghĩa là container đang dùng trình ghi <code>local</code> bên trong có nén ngay lúc ghi — nên 4,1GB đó đã là dữ liệu nén và xoá file đi là cách duy nhất để giải phóng dung lượng đĩa',
            ),
            B(
              'No rotation is set, so <code>json-file</code> never rotates. Reclaim space now with <code>truncate -s 0</code>, not <code>rm</code> — <code>dockerd</code> holds the log open, so <code>rm</code> frees nothing and breaks <code>docker logs</code>',
              'Chưa đặt xoay vòng nên <code>json-file</code> không tự xoay. Giải cứu đĩa ngay bằng <code>truncate -s 0</code>, đừng <code>rm</code> — <code>dockerd</code> đang giữ file log mở nên <code>rm</code> không trả đĩa mà còn hỏng <code>docker logs</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'These files live outside everything <code>docker system df</code> counts — they are not images, container layers, or volumes — so a server can report plenty of Docker space and still run out of disk. Treat <code>truncate -s 0</code> strictly as an emergency stopgap (Docker advises against external tools touching <code>json-file</code> logs routinely); the real fix is setting <code>max-size</code> and <code>max-file</code> in <code>/etc/docker/daemon.json</code> and in Compose, then recreating existing containers since daemon defaults only apply to newly created ones.',
            'Những file này nằm ngoài mọi thứ mà <code>docker system df</code> đếm — chúng không phải ảnh, không phải tầng container, không phải volume — nên một máy chủ có thể báo còn nhiều chỗ cho Docker mà vẫn hết đĩa. Hãy coi <code>truncate -s 0</code> chỉ là giải pháp chữa cháy tức thời (tài liệu Docker khuyên không để công cụ ngoài tác động thường xuyên vào file <code>json-file</code>); cách xử lý dứt điểm là đặt <code>max-size</code> và <code>max-file</code> trong <code>/etc/docker/daemon.json</code> lẫn trong Compose, rồi dựng lại các container đang có vì cấu hình mặc định của tiến trình nền chỉ áp cho container tạo mới.',
          ),
        }),

        // q20 · đáp án 0
        mcq({
          prompt: B(
            'A deploy script builds the images on the production VPS. Which two costs is it paying, beyond the build time itself?',
            'Một script deploy dựng ảnh ngay trên VPS production. Ngoài chính thời gian dựng, nó đang trả hai cái giá nào?',
          ),
          options: [
            B(
              'The build competes for CPU and memory with the live site — risking slowdowns or OOM kills during heavy builds — and fills the production disk with build cache alongside the database until deploys hit <code>no space left on device</code>',
              'Lượt dựng tranh CPU và bộ nhớ với trang đang chạy — dễ gây chậm hoặc bị OOM giết khi dựng nặng — và làm đầy đĩa production bằng bộ đệm dựng ngay cạnh cơ sở dữ liệu tới khi deploy lỗi <code>no space left on device</code>',
            ),
            B(
              'The daemon cannot build and serve containers at the same time, so every running service is paused for the duration; and the resulting image is tagged locally only, so a rollback has nothing to return to',
              'Tiến trình nền không thể vừa dựng vừa phục vụ container cùng lúc nên mọi dịch vụ đang chạy bị tạm dừng suốt thời gian đó; và cái ảnh thu được chỉ được gắn tag cục bộ nên một lượt quay lui chẳng có gì để trở về',
            ),
            B(
              'Images built on the server cannot be signed, so a supply-chain policy will reject them; and the build layers are written to the container writable layer rather than the image store',
              'Ảnh dựng trên máy chủ không ký được nên một chính sách chuỗi cung ứng sẽ từ chối chúng; và các tầng dựng bị ghi vào tầng ghi được của container chứ không vào kho ảnh',
            ),
            B(
              'The server has no build cache from previous runs, so every build is cold; and building requires the daemon to run in privileged mode, which removes the container boundary for everything else on the host',
              'Máy chủ không có bộ đệm dựng từ các lượt trước nên mọi lượt dựng đều nguội; và việc dựng đòi tiến trình nền chạy ở chế độ đặc quyền, thứ xoá bỏ ranh giới container cho mọi thứ khác trên máy',
            ),
          ],
          correct: 0,
          explanation: EX(
            'In practice, parallel cold builds can OOM on a 6GB VPS, and an unpruned build cache can easily grow past 7.6GB on the same disk as the database until a deploy dies with <code>no space left on device</code>. Build on a machine with headroom, push to a registry, and let the server do one thing: pull and swap. Seconds instead of minutes, no build cache on the production disk, and an artifact byte-identical to the one you tested. Two habits go with it: only committed code goes out (building from a push rather than rsyncing a working tree keeps half-edited files off production), and tag by commit SHA rather than a moving tag.',
            'Thực tế, dựng nguội song song từng bị OOM giết trên một VPS 6GB, còn bộ đệm dựng không dọn từng phình lên tới 7,6GB trên cùng ổ đĩa với cơ sở dữ liệu khiến một lượt deploy chết vì <code>no space left on device</code>. Hãy dựng trên một máy còn dư sức, đẩy lên registry, và để máy chủ làm đúng một việc: kéo về và tráo. Vài giây thay vì vài phút, không có bộ đệm dựng trên đĩa production, và hiện vật giống hệt từng byte với thứ bạn đã kiểm. Hai thói quen đi kèm: chỉ mã đã commit mới đi ra (dựng từ một lượt push thay vì rsync cây làm việc để file sửa dở không lên production), và gắn tag theo mã commit thay vì tag di động.',
          ),
        }),

        // q21 · đáp án 1
        mcq({
          prompt: B(
            'A bad release is live. Images are tagged by commit SHA. Which situation makes the forty-second rollback the WRONG first move?' + code(
              "$ docker images --format '{{.Repository}}:{{.Tag}}\\t{{.CreatedSince}}' | grep api | head -2\n" +
              'ghcr.io/me/api:9f2ac1e\t14 minutes ago\n' +
              'ghcr.io/me/api:3b81e77\t2 days ago\n' +
              '\n' +
              '$ TAG=3b81e77 docker compose -f compose.yaml -f compose.prod.yaml up -d --no-build api',
            ),
            'Một bản phát hành hỏng đang chạy. Ảnh được gắn tag theo mã commit. Tình huống nào khiến cú quay lui bốn mươi giây thành nước đi đầu tiên SAI?' + code(
              "$ docker images --format '{{.Repository}}:{{.Tag}}\\t{{.CreatedSince}}' | grep api | head -2\n" +
              'ghcr.io/me/api:9f2ac1e\t14 minutes ago\n' +
              'ghcr.io/me/api:3b81e77\t2 days ago\n' +
              '\n' +
              '$ TAG=3b81e77 docker compose -f compose.yaml -f compose.prod.yaml up -d --no-build api',
            ),
          ),
          options: [
            B(
              'When the previous image is no longer on the host, because a rollback that pulls layers back from the registry is slower than fixing forward and should never be attempted',
              'Khi ảnh trước đó không còn trên máy chủ nữa, vì lượt quay lui phải kéo lại các tầng ảnh từ registry sẽ chậm hơn sửa tiếp và không bao giờ nên thử',
            ),
            B(
              'When the release included a database migration — rolling back the image does not revert the schema, so older code may fail against the new schema',
              'Khi bản phát hành có kèm migration cơ sở dữ liệu — quay lui ảnh không hoàn tác schema, nên mã cũ có thể không chạy được trên cấu trúc bảng mới',
            ),
            B(
              'When more than one service changed in the release, because <code>up -d</code> recreates only the service you name and the stack would end up with mismatched versions',
              'Khi bản phát hành đổi nhiều hơn một dịch vụ, vì <code>up -d</code> chỉ dựng lại đúng dịch vụ bạn gọi tên và stack sẽ rơi vào cảnh lệch phiên bản',
            ),
            B(
              'When the previous tag is more than twenty-four hours old, because a base image may have been patched since and redeploying it reintroduces the vulnerabilities that patch fixed',
              'Khi tag trước đã cũ hơn hai mươi tư giờ, vì ảnh nền có thể đã có bản vá mới và deploy lại tag cũ sẽ mở lại đúng các lỗ hổng bảo mật đã được vá trong bản mới',
            ),
          ],
          correct: 1,
          explanation: EX(
            'For a code-only change the rollback is forty seconds, no data involved and no thinking required — which is exactly why tagging by commit matters. When a migration is in the release, a down-migration is a separate, deliberate decision to talk through, not a reflex under pressure. Two closing habits: <code>git revert &lt;sha&gt;</code> then deploy normally is the durable fix once the emergency is handled (never <code>push --force</code>, which loses the record of what happened), and the real output of an incident is one new check — the missing check is the actual finding.',
            'Với một thay đổi chỉ có mã, cú quay lui mất bốn mươi giây, không dính dữ liệu và không cần suy nghĩ — và đó chính là lý do gắn tag theo commit quan trọng. Khi bản phát hành có migration, một lượt di trú lùi là một quyết định riêng, có chủ ý, cần bàn bạc, không phải một phản xạ dưới áp lực. Hai thói quen khép lại: <code>git revert &lt;sha&gt;</code> rồi deploy như bình thường là cách chữa bền vững sau khi dập xong đám cháy (đừng bao giờ <code>push --force</code>, nó xoá mất dấu vết chuyện đã xảy ra), và sản phẩm thật sự của một sự cố là MỘT phép kiểm mới — cái phép kiểm còn thiếu mới là phát hiện thật.',
          ),
        }),

        // q22 · đáp án 2
        mcq({
          prompt: B(
            'Every deploy drops in-flight requests and <code>docker compose stop api</code> always takes the full grace period. Which pair of changes fixes it?',
            'Mỗi lượt deploy đều làm rơi các yêu cầu đang dở và <code>docker compose stop api</code> lần nào cũng ăn trọn thời gian ân hạn. Cặp thay đổi nào chữa được?',
          ),
          options: [
            B(
              'Set <code>restart: always</code> and shorten <code>stop_grace_period</code>, so a container that refuses to stop is killed sooner and immediately replaced by a fresh one',
              'Đặt <code>restart: always</code> và rút ngắn <code>stop_grace_period</code>, để một container không chịu dừng bị giết sớm hơn rồi được thay ngay bằng một cái mới',
            ),
            B(
              'Add a healthcheck with a short <code>interval</code> and set <code>stop_signal: SIGKILL</code> so the reverse proxy stops routing traffic before the container is forced to stop',
              'Thêm healthcheck với <code>interval</code> ngắn và đặt <code>stop_signal: SIGKILL</code> để reverse proxy ngừng đẩy lưu lượng tới container trước khi nó bị buộc dừng hẳn',
            ),
            B(
              'Handle <code>SIGTERM</code> in the app (as PID 1) to drain in-flight requests and exit 0, and set <code>stop_grace_period</code> longer than its shutdown timeout',
              'Xử lý <code>SIGTERM</code> trong ứng dụng (ở PID 1) để chạy nốt yêu cầu đang dở rồi thoát 0, và đặt <code>stop_grace_period</code> dài hơn hạn giờ tắt của nó',
            ),
            B(
              'Run two replicas behind the reverse proxy and add <code>--remove-orphans</code>, because Docker skips the grace period wait only when another replica is still serving traffic',
              'Chạy hai bản sao sau reverse proxy kèm cờ <code>--remove-orphans</code>, vì Docker chỉ bỏ qua bước chờ hết thời gian ân hạn khi vẫn còn một bản sao khác đang phục vụ lưu lượng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A proper <code>SIGTERM</code> handler stops accepting new connections, finishes in-flight requests, closes the database pool, and exits 0 — paired with a <code>stop_grace_period</code> longer than the app\'s own shutdown timeout. The grace period is a negotiation, not a delay: a process that exits during it ends the wait immediately. Measured in this project, the difference is 412ms instead of ten seconds, with no dropped requests. The PID 1 half is the part people miss — a shell-form <code>CMD</code> wraps your process in <code>/bin/sh -c</code> on some base images, and that shell neither forwards the signal nor exits, which is what <code>tini</code> and <code>init: true</code> fix. The remaining gap between the old container stopping and the new one being ready is real, and the two honest answers are to deploy when it is quiet or to run two replicas behind the proxy.',
            'Bộ xử lý <code>SIGTERM</code> đúng cách sẽ ngừng nhận kết nối mới, chạy nốt yêu cầu đang dở, đóng bể kết nối cơ sở dữ liệu rồi thoát 0 — đi kèm <code>stop_grace_period</code> dài hơn hạn giờ tắt của chính ứng dụng. Thời gian ân hạn là một cuộc thương lượng chứ không phải một khoảng trễ: một tiến trình thoát ra trong khoảng đó là chấm dứt việc chờ ngay lập tức. Đo trong chính dự án này, khác biệt là 412ms thay vì mười giây, và không rơi yêu cầu nào. Nửa về PID 1 mới là chỗ người ta hay bỏ sót — một <code>CMD</code> dạng shell bọc tiến trình của bạn trong <code>/bin/sh -c</code> trên vài ảnh nền, mà cái shell đó không chuyển tiếp tín hiệu cũng không thoát, và đó là thứ <code>tini</code> với <code>init: true</code> chữa. Khoảng hở còn lại giữa lúc container cũ dừng và container mới sẵn sàng là có thật, và hai câu trả lời thật thà là deploy lúc vắng, hoặc chạy hai bản sao sau proxy.',
          ),
        }),

        // q23 · đáp án 0
        mcq({
          prompt: B(
            'What is compose telling you here, and why is it safe to run <code>up -d</code> repeatedly?' + code(
              '$ docker compose up -d\n' +
              '[+] Running 3/3\n' +
              ' ✔ Container blog-api-1  Recreated                          10.4s\n' +
              ' ✔ Container blog-web-1  Running                             0.0s\n' +
              ' ✔ Container blog-db-1   Running                             0.0s',
            ),
            'Compose đang nói gì ở đây, và vì sao chạy <code>up -d</code> nhiều lần lại an toàn?' + code(
              '$ docker compose up -d\n' +
              '[+] Running 3/3\n' +
              ' ✔ Container blog-api-1  Recreated                          10.4s\n' +
              ' ✔ Container blog-web-1  Running                             0.0s\n' +
              ' ✔ Container blog-db-1   Running                             0.0s',
            ),
          ),
          options: [
            B(
              'Compose diffs running containers against the file and recreates only those whose image or config changed — "Running" means untouched, so an API deploy leaves the database alone',
              'Compose so sánh container đang chạy với file và chỉ dựng lại những cái đổi ảnh hoặc cấu hình — "Running" nghĩa là không bị đụng tới, nên deploy API không làm gián đoạn cơ sở dữ liệu',
            ),
            B(
              'Compose restarts every container in dependency order but reports only the slowest one as recreated, so the other two lines are a summary rather than a statement about what happened',
              'Compose khởi động lại mọi container theo thứ tự phụ thuộc nhưng chỉ báo cái chậm nhất là đã dựng lại, nên hai dòng kia là phần tóm tắt chứ không phải một lời khẳng định về chuyện đã xảy ra',
            ),
            B(
              'Only the service whose image tag changed is pulled; the other two keep running because compose skips any service that declares a healthcheck currently reporting healthy',
              'Chỉ dịch vụ có tag ảnh thay đổi mới được kéo về; hai cái kia vẫn chạy vì compose bỏ qua mọi dịch vụ có khai một healthcheck đang báo khoẻ',
            ),
            B(
              'The 10.4s on the API is the pull time; "Running" on the other two means their images were already present locally, and all three containers were in fact replaced',
              'Con số 10,4 giây ở API là thời gian kéo ảnh; chữ "Running" ở hai cái kia nghĩa là ảnh của chúng đã có sẵn tại chỗ, và thật ra cả ba container đều đã bị thay',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Compose compares each running container\'s image, environment, mounts, and settings against the file and recreates only what changed. That idempotence is the point, and it also names the cost of the one service that did change: recreating means stopping one container and starting another, so there is a gap. During it requests fail — ten seconds of 502s per deploy unless the application handles SIGTERM and drains. Note that <code>--force-recreate</code> deliberately throws the diff away, and <code>--no-build</code> after a code change is how a stack ends up running an older image than you think.',
            'Compose đối chiếu ảnh, biến môi trường, phép gắn và cấu hình của từng container đang chạy với file rồi chỉ dựng lại những thứ đã đổi. Tính bất biến khi lặp lại đó chính là điểm mấu chốt, và nó cũng gọi tên cái giá của dịch vụ duy nhất đã đổi: dựng lại nghĩa là dừng một container rồi khởi chạy một cái khác, tức là có một khoảng hở. Trong khoảng đó các yêu cầu hỏng — mười giây 502 mỗi lượt deploy, trừ khi ứng dụng xử lý SIGTERM và rút lui có trật tự. Để ý <code>--force-recreate</code> cố ý vứt bỏ phép so sánh đó, còn <code>--no-build</code> sau khi đổi mã là cách một stack rốt cuộc chạy một cái ảnh cũ hơn thứ bạn nghĩ.',
          ),
        }),

        /* ── Chương 12 — chẩn đoán (7 câu) ────────────────────────────────── */

        // q24 · đáp án 1
        mcq({
          prompt: B(
            'Measured. Same image, one argument apart. Why did the first container finish immediately with a clean exit code?' + code(
              '$ docker run -d --name q nginx:1.27-alpine nginx\n' +
              "$ docker ps -a --filter name=q --format '{{.Status}}'\n" +
              'Exited (0) 2 seconds ago\n' +
              '\n' +
              "$ docker run -d --name l nginx:1.27-alpine nginx -g 'daemon off;'\n" +
              "$ docker ps --filter name=l --format '{{.Status}}'\n" +
              'Up 1 second',
            ),
            'Đo thật. Cùng một ảnh, khác nhau một tham số. Vì sao container đầu kết thúc ngay với một mã thoát sạch?' + code(
              '$ docker run -d --name q nginx:1.27-alpine nginx\n' +
              "$ docker ps -a --filter name=q --format '{{.Status}}'\n" +
              'Exited (0) 2 seconds ago\n' +
              '\n' +
              "$ docker run -d --name l nginx:1.27-alpine nginx -g 'daemon off;'\n" +
              "$ docker ps --filter name=l --format '{{.Status}}'\n" +
              'Up 1 second',
            ),
          ),
          options: [
            B(
              'Without arguments nginx runs a configuration test and exits, which is why the exit code is 0; the second form is what actually starts the server',
              'Không có tham số thì nginx chạy một lượt kiểm cấu hình rồi thoát, và vì thế mã thoát là 0; dạng thứ hai mới là dạng thật sự khởi chạy máy chủ',
            ),
            B(
              'Nginx daemonized into the background and PID 1 exited 0, so Docker stopped the container — containers must keep their main process in the foreground',
              'Nginx tự tách xuống chạy nền khiến PID 1 thoát 0 nên Docker coi container đã kết thúc — tiến trình chính trong container bắt buộc phải chạy tiền cảnh',
            ),
            B(
              'The <code>-d</code> flag detached the session before nginx finished binding port 80, so the daemon reaped the master process as an orphan and recorded a clean exit',
              'Cờ <code>-d</code> tách phiên chạy trước khi nginx kịp gắn xong cổng 80, nên tiến trình nền thu dọn tiến trình chủ như tiến trình mồ côi và ghi nhận mã thoát sạch',
            ),
            B(
              'The official image\'s entrypoint script expects at least one flag after <code>nginx</code>; with none, it prints usage to stdout and exits 0 without starting the server',
              'Script entrypoint của ảnh chính thức đòi ít nhất một cờ sau <code>nginx</code>; khi không có cờ nào, nó in hướng dẫn sử dụng rồi thoát 0 mà không khởi chạy máy chủ',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Foreground mode is mandatory for every service in a container — run <code>postgres</code> directly instead of <code>pg_ctl start</code>, and <code>redis-server</code> without <code>--daemonize yes</code>. Three other reasons a container exits 0 immediately are worth keeping next to this one. The command genuinely finished — <code>CMD ["npm","run","build"]</code> in a service definition, where exit 0 is correct behaviour and the mistake is calling it a service. It wanted a TTY and had none: <code>docker run -d alpine sh</code> exits instantly because stdin is closed. And a wrapper swallowed the real command, which <code>docker inspect -f \'{{ .Config.Entrypoint }} {{ .Config.Cmd }}\'</code> settles in one line.',
            'Chế độ chạy tiền cảnh là bắt buộc với mọi dịch vụ trong container — chạy thẳng <code>postgres</code> thay vì <code>pg_ctl start</code>, và chạy <code>redis-server</code> không kèm <code>--daemonize yes</code>. Ba lý do khác khiến một container thoát 0 ngay lập tức cũng đáng để cạnh cái này. Câu lệnh thật sự đã chạy xong — <code>CMD ["npm","run","build"]</code> trong một định nghĩa dịch vụ, chỗ mà thoát 0 là hành vi đúng còn sai lầm là gọi nó là một dịch vụ. Nó cần một TTY mà không có: <code>docker run -d alpine sh</code> thoát tức thì vì stdin đã đóng. Và một lớp bọc nuốt mất câu lệnh thật, chuyện mà <code>docker inspect -f \'{{ .Config.Entrypoint }} {{ .Config.Cmd }}\'</code> dẹp gọn trong một dòng.',
          ),
        }),

        // q25 · đáp án 3
        mcq({
          prompt: B(
            'Measured on this machine. The file is plainly there and executable. What is the message actually telling you?' + code(
              '$ file crlf.sh lf.sh\n' +
              'crlf.sh: POSIX shell script text executable, ASCII text, with CRLF line terminators\n' +
              'lf.sh:   POSIX shell script text executable, ASCII text\n' +
              '\n' +
              '$ docker run --rm -v "$PWD/crlf.sh:/s.sh" alpine:3.20 /s.sh\n' +
              'exec /s.sh: no such file or directory\n' +
              '\n' +
              '$ docker run --rm -v "$PWD/lf.sh:/s.sh" alpine:3.20 /s.sh\n' +
              'hello',
            ),
            'Đo trên máy này. File rõ ràng có ở đó và có quyền chạy. Thông báo đó thật ra đang nói gì?' + code(
              '$ file crlf.sh lf.sh\n' +
              'crlf.sh: POSIX shell script text executable, ASCII text, with CRLF line terminators\n' +
              'lf.sh:   POSIX shell script text executable, ASCII text\n' +
              '\n' +
              '$ docker run --rm -v "$PWD/crlf.sh:/s.sh" alpine:3.20 /s.sh\n' +
              'exec /s.sh: no such file or directory\n' +
              '\n' +
              '$ docker run --rm -v "$PWD/lf.sh:/s.sh" alpine:3.20 /s.sh\n' +
              'hello',
            ),
          ),
          options: [
            B(
              'The bind mount of a single file failed silently, so the path exists as an empty placeholder — mounting the containing directory instead makes the script readable',
              'Phép bind mount một file đơn đã hỏng trong im lặng nên đường dẫn tồn tại như một chỗ giữ chỗ rỗng — gắn cả thư mục chứa nó thì script đọc được',
            ),
            B(
              'Alpine cannot execute a script written on macOS, because the executable bit does not survive the file-sharing layer and the kernel refuses a non-executable file',
              'Alpine không chạy được một script viết trên macOS, vì bit thực thi không sống sót qua lớp chia sẻ file và nhân từ chối một file không có quyền chạy',
            ),
            B(
              'The script has no interpreter at all — a shebang is only honoured for files under <code>/usr/bin</code>, so a script mounted at the root has to be invoked as <code>sh /s.sh</code>',
              'Script không có trình thông dịch hợp lệ — nhân Linux chỉ áp dụng dòng shebang cho file nằm dưới <code>/usr/bin</code>, nên script gắn ở thư mục gốc phải gọi bằng <code>sh /s.sh</code>',
            ),
            B(
              'The missing file is the interpreter, not the script: CRLF endings make the shebang <code>#!/bin/sh\\r</code>, so the kernel cannot find a program named <code>sh\\r</code>',
              'Thứ thiếu là trình thông dịch chứ không phải script: dòng CRLF biến shebang thành <code>#!/bin/sh\\r</code>, nên nhân không tìm thấy chương trình nào tên <code>sh\\r</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Two neighbouring causes produce a similar-looking message. An exec-form <code>CMD</code> containing <code>$VAR</code> passes the literal dollar sign as part of the program name, because exec form invokes no shell. And a binary compiled for another architecture is reported as <code>exec format error</code>, which reads like corruption. The one command that separates all three: <code>docker run --rm --entrypoint sh &lt;image&gt; -c \'file /app/entrypoint.sh; command -v node\'</code>. Prevent the CRLF case with <code>git update-index --chmod=+x</code> plus a <code>.gitattributes</code> line <code>*.sh text eol=lf</code>.',
            'Hai nguyên nhân hàng xóm cho ra thông báo trông na ná. Một <code>CMD</code> dạng exec chứa <code>$VAR</code> sẽ truyền nguyên dấu đô-la như một phần của tên chương trình, vì dạng exec không gọi shell nào. Còn một tệp nhị phân biên dịch cho kiến trúc khác thì bị báo là <code>exec format error</code>, đọc lên như thể file bị hỏng. Một câu lệnh tách bạch cả ba: <code>docker run --rm --entrypoint sh &lt;ảnh&gt; -c \'file /app/entrypoint.sh; command -v node\'</code>. Ngừa ca CRLF bằng <code>git update-index --chmod=+x</code> cộng một dòng <code>.gitattributes</code> ghi <code>*.sh text eol=lf</code>.',
          ),
        }),

        // q26 · đáp án 0
        mcq({
          prompt: B(
            'Measured on this machine. The container is marked unhealthy and keeps running. Which thing is actually broken?' + code(
              "$ docker inspect c --format 'health={{.State.Health.Status}} status={{.State.Status}} restarts={{.RestartCount}}'\n" +
              'health=unhealthy status=running restarts=0\n' +
              '\n' +
              "$ docker inspect c --format '{{range .State.Health.Log}}{{.ExitCode}}: {{.Output}}{{end}}'\n" +
              '1: /bin/sh: curl: not found\n' +
              '1: /bin/sh: curl: not found\n' +
              '\n' +
              "$ docker exec c node -e \"fetch('http://127.0.0.1:3000/health').then(r=>r.text()).then(t=>console.log('app says:',t))\"\n" +
              'app says: ok',
            ),
            'Đo trên máy này. Container bị đánh dấu không khoẻ mà vẫn chạy. Thứ thật sự hỏng là gì?' + code(
              "$ docker inspect c --format 'health={{.State.Health.Status}} status={{.State.Status}} restarts={{.RestartCount}}'\n" +
              'health=unhealthy status=running restarts=0\n' +
              '\n' +
              "$ docker inspect c --format '{{range .State.Health.Log}}{{.ExitCode}}: {{.Output}}{{end}}'\n" +
              '1: /bin/sh: curl: not found\n' +
              '1: /bin/sh: curl: not found\n' +
              '\n' +
              "$ docker exec c node -e \"fetch('http://127.0.0.1:3000/health').then(r=>r.text()).then(t=>console.log('app says:',t))\"\n" +
              'app says: ok',
            ),
          ),
          options: [
            B(
              'The healthcheck itself, not the app: it invokes <code>curl</code>, which this image does not ship, so every probe fails even though the server answers normally',
              'Chính phép kiểm chứ không phải ứng dụng: nó gọi <code>curl</code> vốn không có trong ảnh, nên mọi lần dò đều hỏng dù máy chủ vẫn trả lời bình thường',
            ),
            B(
              'The application: it answers on <code>127.0.0.1</code> but the healthcheck runs from outside the network namespace, so a check that works must use the container name instead of loopback',
              'Ứng dụng: nó trả lời ở <code>127.0.0.1</code> nhưng healthcheck chạy từ ngoài network namespace, nên một phép kiểm chạy được phải dùng tên container thay cho loopback',
            ),
            B(
              'The restart policy: with <code>restarts=0</code> Docker never acted on the unhealthy state, and setting <code>restart: on-failure</code> is what makes an unhealthy container recover',
              'Chính sách khởi động lại: với <code>restarts=0</code> thì Docker chưa hề xử lý trạng thái không khoẻ, và đặt <code>restart: on-failure</code> mới là thứ giúp một container không khoẻ hồi phục',
            ),
            B(
              'The exit code: a healthcheck must return 0 or 1 and this one returned 1 twice, which Docker reads as an error in the check protocol rather than as a failing check',
              'Mã thoát: một healthcheck phải trả về 0 hoặc 1 mà cái này trả về 1 hai lần, và Docker đọc đó là một lỗi trong giao thức kiểm chứ không phải một phép kiểm không đạt',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Inside a Node image, write the probe with <code>node -e</code>; inside a distroless image, use a built-in subcommand of the app binary itself — and always test the check command via <code>docker exec</code> before trusting it. This project burned about 25 seconds on every deploy for months on exactly this — a frontend check calling <code>wget</code> inside a container whose Dockerfile deliberately installs neither <code>wget</code> nor <code>curl</code>. It failed every time, the loop ran all its retries, and nothing was ever checked. Note also what the status line proves: an unhealthy container keeps running and Docker never restarts it. Only something else acts on health — <code>depends_on: condition: service_healthy</code>, an orchestrator, a load balancer, or your deploy script.',
            'Trong ảnh Node hãy viết phép dò bằng <code>node -e</code>; trong ảnh distroless hãy dùng chính tệp nhị phân của ứng dụng — và luôn chạy thử lệnh kiểm qua <code>docker exec</code> trước khi tin kết quả của nó. Dự án này đốt khoảng 25 giây mỗi lượt deploy suốt nhiều tháng vì đúng chuyện này — một phép kiểm frontend gọi <code>wget</code> bên trong một container mà Dockerfile của nó cố ý không cài cả <code>wget</code> lẫn <code>curl</code>. Nó hỏng lần nào cũng hỏng, vòng lặp quay hết số lần thử, và chẳng có gì được kiểm cả. Cũng để ý dòng trạng thái chứng minh điều gì: một container không khoẻ vẫn chạy tiếp và Docker không bao giờ khởi động lại nó. Chỉ có thứ khác mới hành động dựa trên sức khoẻ — <code>depends_on: condition: service_healthy</code>, một bộ điều phối, một bộ cân bằng tải, hay script deploy của bạn.',
          ),
        }),

        // q27 · đáp án 1
        mcq({
          prompt: B(
            'Measured. The container was never started, yet a file came out of it. When is this the right tool?' + code(
              '$ cid=$(docker create nginx:1.27-alpine)\n' +
              '$ docker cp "$cid:/etc/nginx/nginx.conf" - | tar -t\n' +
              'nginx.conf\n' +
              "$ docker ps -a --filter id=$cid --format '{{.Status}}'\n" +
              'Created',
            ),
            'Đo thật. Container chưa từng được khởi chạy, vậy mà một file vẫn được lấy ra. Khi nào thì đây là công cụ đúng?' + code(
              '$ cid=$(docker create nginx:1.27-alpine)\n' +
              '$ docker cp "$cid:/etc/nginx/nginx.conf" - | tar -t\n' +
              'nginx.conf\n' +
              "$ docker ps -a --filter id=$cid --format '{{.Status}}'\n" +
              'Created',
            ),
          ),
          options: [
            B(
              'When the image is too large to pull in full: <code>create</code> fetches only the manifest, so <code>cp</code> streams the one layer that holds the file you asked for',
              'Khi ảnh quá lớn để kéo trọn về máy: <code>create</code> chỉ tải manifest, nên <code>cp</code> chỉ cần kéo đúng một tầng chứa file bạn yêu cầu',
            ),
            B(
              'When the entrypoint is broken or the image has no shell to <code>exec</code> into — <code>docker create</code> prepares the filesystem so you can copy files out without starting it',
              'Khi entrypoint bị hỏng hoặc ảnh không có shell để <code>exec</code> vào — <code>docker create</code> tạo sẵn hệ thống file để bạn chép file ra mà không cần khởi chạy container',
            ),
            B(
              'When you need the file exactly as the running process would see it, including anything the entrypoint generates at start-up, which a plain <code>docker run</code> would overwrite',
              'Khi bạn cần lấy file đúng như tiến trình đang chạy nhìn thấy, kể cả những file cấu hình do entrypoint tự sinh lúc khởi động mà lệnh <code>docker run</code> thường sẽ ghi đè',
            ),
            B(
              'When the container must stay hidden from <code>docker ps -a</code>, since a created-but-never-started container is not recorded in daemon state and leaves nothing behind to remove',
              'Khi container không được xuất hiện trong <code>docker ps -a</code>, vì một container đã tạo mà chưa từng khởi chạy thì không được ghi vào trạng thái của tiến trình nền và chẳng để lại gì phải dọn',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Note that <code>docker cp</code> also works on a stopped container, not only a freshly created one. It is genuinely recorded — the STATUS line says <code>Created</code>, and you should <code>docker rm</code> it afterwards. Pair it with <code>--entrypoint sh</code> for images that do have a shell, and with a sidecar (<code>--pid container:X --network container:X</code>) reading <code>/proc/1/root/</code> for a running one that has none, and there is almost nothing you cannot inspect. The general habit it belongs to: when a container will not start, <code>docker ps -a</code> first — the STATUS column distinguishes <code>Created</code> (never started) from <code>Exited (1)</code> (ran and failed) from <code>Restarting</code> before you read a single log line.',
            'Lưu ý <code>docker cp</code> cũng dùng được trên container đã dừng, không chỉ trên container mới tạo. Nó CÓ được ghi lại — dòng STATUS ghi <code>Created</code>, và sau đó bạn nên <code>docker rm</code> nó đi. Hãy ghép nó với <code>--entrypoint sh</code> cho những ảnh có shell, và với một container phụ trợ (<code>--pid container:X --network container:X</code>) đọc <code>/proc/1/root/</code> cho một container đang chạy mà không có shell, thế là gần như không còn gì bạn không soi được. Thói quen chung mà nó thuộc về: khi một container không khởi động, hãy <code>docker ps -a</code> trước — cột STATUS phân biệt <code>Created</code> (chưa từng khởi chạy) với <code>Exited (1)</code> (đã chạy rồi hỏng) với <code>Restarting</code> trước khi bạn đọc một dòng log nào.',
          ),
        }),

        // q28 · đáp án 0
        mcq({
          prompt: B(
            'Real BuildKit output, then a technique. What does the second command buy you?' + code(
              '$ docker build -t app .\n' +
              'Dockerfile:5\n' +
              '--------------------\n' +
              '   3 |     FROM deps AS build\n' +
              '   4 |     COPY src /app/src\n' +
              '   5 | >>> RUN test -f /app/src/MISSING.txt\n' +
              '   6 |     FROM alpine:3.20\n' +
              '--------------------\n' +
              'ERROR: failed to solve: process "/bin/sh -c test -f /app/src/MISSING.txt"\n' +
              'did not complete successfully: exit code: 1\n' +
              '\n' +
              '$ docker build --target deps -t app:dbg .\n' +
              "$ docker run --rm app:dbg sh -c 'ls -la /app'\n" +
              'total 12\n' +
              '…\n' +
              '-rw-r--r--    1 root     root             4 Sep 10 00:06 dep.txt',
            ),
            'Output thật của BuildKit, rồi tới một kỹ thuật. Câu lệnh thứ hai cho bạn cái gì?' + code(
              '$ docker build -t app .\n' +
              'Dockerfile:5\n' +
              '--------------------\n' +
              '   3 |     FROM deps AS build\n' +
              '   4 |     COPY src /app/src\n' +
              '   5 | >>> RUN test -f /app/src/MISSING.txt\n' +
              '   6 |     FROM alpine:3.20\n' +
              '--------------------\n' +
              'ERROR: failed to solve: process "/bin/sh -c test -f /app/src/MISSING.txt"\n' +
              'did not complete successfully: exit code: 1\n' +
              '\n' +
              '$ docker build --target deps -t app:dbg .\n' +
              "$ docker run --rm app:dbg sh -c 'ls -la /app'\n" +
              'total 12\n' +
              '…\n' +
              '-rw-r--r--    1 root     root             4 Sep 10 00:06 dep.txt',
            ),
          ),
          options: [
            B(
              '<code>--target</code> stops the build at the named <code>deps</code> stage (before the failing stage), giving you a runnable image to inspect its files and environment or test next steps interactively',
              '<code>--target</code> dừng lượt dựng ở stage có tên <code>deps</code> (trước stage bị hỏng), cho bạn một cái ảnh chạy được để kiểm tra file và biến môi trường của stage đó hoặc thử các bước tiếp theo tương tác',
            ),
            B(
              '<code>--target</code> re-runs the build with the failing instruction skipped, which is how you confirm that the rest of the Dockerfile is correct before fixing the one line',
              '<code>--target</code> chạy lại lượt dựng với chỉ thị đang hỏng bị bỏ qua, và đó là cách xác nhận phần còn lại của Dockerfile là đúng trước khi sửa một dòng kia',
            ),
            B(
              '<code>--target</code> tags every intermediate stage so they survive a <code>docker builder prune</code>, which is what lets you compare two builds layer by layer afterwards',
              '<code>--target</code> gắn tag cho mọi stage trung gian để chúng sống sót qua <code>docker builder prune</code>, và đó là thứ cho phép bạn so hai lượt dựng theo từng tầng về sau',
            ),
            B(
              '<code>--target</code> switches BuildKit into a single-threaded mode so the interleaved progress output cannot hide the failing step behind a parallel stage',
              '<code>--target</code> chuyển BuildKit sang chế độ một luồng để phần output tiến độ đan xen không thể giấu bước đang hỏng sau một stage chạy song song',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Read BuildKit output bottom-up: the last line names the failing command and its exit code, the block above points at the exact Dockerfile line with context, and above that is the command\'s own output with elapsed-second prefixes. Note that <code>--target deps</code> stops at the end of <code>deps</code> — before <code>COPY src /app/src</code> in <code>build</code> — so you inspect what <code>deps</code> produced (and can mount <code>src</code> to test manually). To drop straight into a shell right at the failing <code>RUN</code> step with <code>COPY src</code> already applied, use <code>docker buildx debug --invoke</code>; use <code>--progress=plain</code> when collapsed output hides details.',
            'Hãy đọc output của BuildKit từ dưới lên: dòng cuối gọi tên câu lệnh hỏng và mã thoát, khối trên chỉ đúng dòng trong Dockerfile kèm ngữ cảnh, và phía trên nữa là output của chính lệnh đó kèm số giây đã trôi. Lưu ý <code>--target deps</code> dừng ở cuối stage <code>deps</code> — tức trước bước <code>COPY src /app/src</code> của stage <code>build</code> — nên bạn kiểm tra được những gì <code>deps</code> đã tạo (và có thể gắn <code>src</code> vào để thử tay). Muốn thả thẳng vào một shell ngay tại bước <code>RUN</code> đang hỏng khi <code>COPY src</code> đã chạy xong, hãy dùng <code>docker buildx debug --invoke</code>; dùng <code>--progress=plain</code> khi chế độ gom gọn che mất chi tiết.',
          ),
        }),

        // q29 · đáp án 2
        mcq({
          prompt: B(
            'A build passes on a developer\'s Mac and fails on the Linux CI runner every time. Running this local CI-repro sequence surfaces the error below. What is the classic cause of this failure?' + code(
              '$ git stash -u\n' +
              '$ docker build --no-cache --pull --platform linux/amd64 -f Dockerfile.backend -t api:ci .\n' +
              '17.4 src/routes/index.ts(8,24): error TS2307: Cannot find module \'./Auth.routes\'\n' +
              '$ git stash pop',
            ),
            'Một lượt dựng xanh trên máy Mac của lập trình viên nhưng đỏ trên máy chạy Linux CI, lần nào cũng vậy. Chạy chuỗi lệnh tái hiện CI tại máy dưới đây thì lộ ra lỗi bên dưới. Nguyên nhân kinh điển của lỗi này là gì?' + code(
              '$ git stash -u\n' +
              '$ docker build --no-cache --pull --platform linux/amd64 -f Dockerfile.backend -t api:ci .\n' +
              '17.4 src/routes/index.ts(8,24): error TS2307: Cannot find module \'./Auth.routes\'\n' +
              '$ git stash pop',
            ),
          ),
          options: [
            B(
              'A missing registry token: the local Docker config has credentials the runner does not, so a private base image resolves locally and fails in CI with a module error from the wrong image',
              'Thiếu một token registry: cấu hình Docker tại máy có thông tin đăng nhập mà máy chạy CI không có, nên một ảnh nền riêng tư phân giải được tại chỗ và hỏng trong CI với một lỗi module đến từ cái ảnh sai',
            ),
            B(
              'A different Node minor version on the runner, which changes how TypeScript resolves relative imports — pinning the base image to an exact patch version is the fix',
              'Một phiên bản Node phụ khác trên máy chạy CI, thứ làm đổi cách TypeScript phân giải các lệnh import tương đối — ghim ảnh nền vào đúng một bản vá cụ thể là cách chữa',
            ),
            B(
              'Case sensitivity: macOS filesystems are case-insensitive by default, so importing <code>./Auth.routes</code> passes on Mac when the file is <code>auth.routes.ts</code>, but fails on Linux inside Docker or CI',
              'Phân biệt hoa thường: hệ thống file macOS mặc định không phân biệt hoa thường, nên import <code>./Auth.routes</code> chạy được trên Mac khi file tên <code>auth.routes.ts</code>, nhưng lỗi trên Linux trong Docker hay CI',
            ),
            B(
              'A <code>.dockerignore</code> in the wrong directory: it must sit next to the Dockerfile, and the runner reads the context root instead, which excludes the routes directory entirely',
              'Một file <code>.dockerignore</code> đặt sai thư mục: nó phải nằm cạnh Dockerfile, còn máy chạy CI lại đọc ở gốc ngữ cảnh, và điều đó loại hẳn thư mục routes ra',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A CI-only failure is never random — the usual suspects are <code>.dockerignore</code>, stale build cache (<code>--no-cache</code>), stale base images (<code>--pull</code>), uncommitted files (<code>git stash -u</code>), CPU architecture (<code>--platform linux/amd64</code>), case sensitivity, runner memory, and secrets or network differences. One macOS caveat: if a file was case-renamed on disk (e.g., <code>Auth.routes.ts</code> locally while Git still tracks <code>auth.routes.ts</code>), <code>git stash -u</code> will not reset its casing under <code>core.ignorecase=true</code> — use a fresh clone to match CI. Note also that the last option reverses the <code>.dockerignore</code> rule: it belongs at the build context root, not next to the Dockerfile.',
            'Một lỗi chỉ xảy ra trong CI không bao giờ ngẫu nhiên — các thủ phạm quen mặt là <code>.dockerignore</code>, bộ đệm dựng cũ (<code>--no-cache</code>), ảnh nền cũ (<code>--pull</code>), file chưa commit (<code>git stash -u</code>), kiến trúc CPU (<code>--platform linux/amd64</code>), phân biệt hoa thường, bộ nhớ máy chạy CI, và khác biệt về bí mật hay mạng. Một điểm cần lưu ý trên macOS: nếu file trên đĩa bị đổi chữ hoa thường so với bản Git đang theo dõi (ví dụ đĩa là <code>Auth.routes.ts</code> còn Git lưu <code>auth.routes.ts</code>), <code>git stash -u</code> sẽ không khôi phục lại tên hoa thường do <code>core.ignorecase=true</code> — khi đó cần clone mới để tái hiện đúng CI. Cũng để ý phương án cuối nói ngược quy tắc <code>.dockerignore</code>: nó phải nằm ở gốc ngữ cảnh dựng chứ không phải cạnh Dockerfile.',
          ),
        }),

        // q30 · đáp án 3
        mcq({
          prompt: B(
            'Measured. The service as defined dies before it can log anything. What does the second command give you that reading the logs cannot?' + code(
              '$ docker compose up -d\n' +
              'Error response from daemon: … error during container init:\n' +
              'exec: "/bin/nope": stat /bin/nope: no such file or directory\n' +
              "$ docker compose ps -a --format 'table {{.Service}}\\t{{.Status}}'\n" +
              'SERVICE   STATUS\n' +
              'api       Created\n' +
              '\n' +
              "$ docker compose run --rm --entrypoint sh api -c 'env | grep -E \"DATABASE_URL|NODE_ENV\"'\n" +
              'DATABASE_URL=postgres://demo@db:5432/demo\n' +
              'NODE_ENV=production',
            ),
            'Đo thật. Dịch vụ như đang khai chết trước khi kịp ghi log gì. Câu lệnh thứ hai cho bạn thứ mà đọc log không cho được là gì?' + code(
              '$ docker compose up -d\n' +
              'Error response from daemon: … error during container init:\n' +
              'exec: "/bin/nope": stat /bin/nope: no such file or directory\n' +
              "$ docker compose ps -a --format 'table {{.Service}}\\t{{.Status}}'\n" +
              'SERVICE   STATUS\n' +
              'api       Created\n' +
              '\n' +
              "$ docker compose run --rm --entrypoint sh api -c 'env | grep -E \"DATABASE_URL|NODE_ENV\"'\n" +
              'DATABASE_URL=postgres://demo@db:5432/demo\n' +
              'NODE_ENV=production',
            ),
          ),
          options: [
            B(
              'A clean container started directly from the base image without the Compose file\'s environment or mounts, which isolates a Dockerfile bug from a Compose issue',
              'Một container sạch khởi chạy thẳng từ ảnh nền mà không nạp biến môi trường hay phép gắn của Compose, giúp tách lỗi Dockerfile khỏi lỗi file Compose',
            ),
            B(
              'The logs of the failed container, recovered from the writable layer — <code>run</code> reattaches to the container that just died rather than creating a new one',
              'Log của container vừa hỏng được khôi phục từ tầng ghi được — lệnh <code>run</code> gắn lại vào đúng container đã chết thay vì khởi tạo một container mới',
            ),
            B(
              'A dry run that reports what the service would do without starting anything, which is the only safe way to inspect a service on a production host',
              'Một lượt chạy thử báo lại dịch vụ sẽ làm gì mà không khởi chạy container nào, là cách an toàn duy nhất để soi dịch vụ trên production',
            ),
            B(
              'A live shell inside the service\'s exact image, environment, networks, and mounts, so you can inspect them and run the failing command interactively',
              'Một shell trực tiếp trong đúng ảnh, biến môi trường, mạng và phép gắn của dịch vụ, để bạn kiểm tra ngay và chạy tay lại câu lệnh đang lỗi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Starting a shell with <code>docker compose run --rm --entrypoint sh</code> puts you inside the service\'s exact image, environment, networks, and mounts so you can run the real command by hand and see the failure live. Note what <code>docker compose ps -a</code> already told you before any of this: <code>Created</code> means the container never started, so <code>docker logs</code> is empty by design and the real message is on stderr from the CLI. That is the layer-first method — image, container configuration, the process inside, or the environment around it — and naming the layer eliminates three quarters of the possibilities before you run a diagnostic. Under pressure, change one thing at a time, and treat a rollback that buys quiet time as a legitimate first move.',
            'Mở shell bằng <code>docker compose run --rm --entrypoint sh</code> đưa bạn vào đúng ảnh, biến môi trường, mạng và phép gắn của dịch vụ để tự tay chạy lại lệnh thật và quan sát lỗi trực tiếp. Để ý <code>docker compose ps -a</code> đã nói với bạn điều gì trước tất cả những thứ này: <code>Created</code> nghĩa là container chưa từng khởi chạy, nên <code>docker logs</code> rỗng theo đúng thiết kế và thông báo thật nằm ở stderr của CLI. Đó chính là phương pháp xác định TẦNG trước — cái ảnh, cấu hình container, tiến trình bên trong, hay môi trường xung quanh nó — và gọi tên được cái tầng là loại bỏ ba phần tư khả năng trước khi chạy một công cụ chẩn đoán nào. Dưới áp lực, hãy đổi một thứ mỗi lần, và coi một cú quay lui mua lấy chút thời gian yên tĩnh là một nước đi đầu tiên chính đáng.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q31 — Merge and interpolate a compose file (chapter 9).</b> Implement what <code>docker compose config</code> does: apply the override, then substitute the variables.</p>' +
            '<p><code>thay(s, env)</code> replaces every <code>${...}</code> in a string:</p>' +
            '<ul>' +
            '<li><code>${VAR}</code> → the value, or the empty string when unset.</li>' +
            '<li><code>${VAR:-default}</code> → the value, or <code>default</code> when the variable is unset OR empty.</li>' +
            '<li><code>${VAR:?message}</code> → the value, or <b>throw</b> <code>new Error("required variable " + VAR + " is missing a value: " + message)</code> when unset or empty.</li>' +
            '</ul>' +
            '<p><code>hopNhat(base, over)</code> merges one override onto one base service, with compose\'s three rules:</p>' +
            '<ul>' +
            '<li>The keys <code>ports</code>, <code>volumes</code>, <code>dns</code> and <code>expose</code> are sequences — <b>append</b> the override\'s entries after the base\'s.</li>' +
            '<li>A plain object (a map, such as <code>environment</code>) is <b>merged key by key</b>, the override winning per key.</li>' +
            '<li>Everything else — including an array such as <code>command</code> — is a scalar and is <b>replaced</b>.</li>' +
            '</ul>' +
            '<p><code>dungFile(base, over, env)</code> merges, then walks the whole result and calls <code>thay</code> on every string, at any depth. If anything throws, return <code>{ loi: &lt;the message&gt; }</code> instead.</p>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 31 — Hợp nhất và thay biến cho một file compose (chương 9).</b> Hãy cài đặt đúng thứ <code>docker compose config</code> làm: áp phần ghi đè, rồi thay các biến.</p>' +
            '<p><code>thay(s, env)</code> thay mọi <code>${...}</code> trong một chuỗi:</p>' +
            '<ul>' +
            '<li><code>${VAR}</code> → giá trị, hoặc chuỗi rỗng khi biến chưa đặt.</li>' +
            '<li><code>${VAR:-mặc định}</code> → giá trị, hoặc <code>mặc định</code> khi biến chưa đặt HOẶC rỗng.</li>' +
            '<li><code>${VAR:?thông báo}</code> → giá trị, hoặc <b>ném</b> <code>new Error("required variable " + VAR + " is missing a value: " + thông báo)</code> khi chưa đặt hoặc rỗng.</li>' +
            '</ul>' +
            '<p><code>hopNhat(base, over)</code> hợp nhất một phần ghi đè lên một dịch vụ nền, theo ba quy tắc của compose:</p>' +
            '<ul>' +
            '<li>Các khoá <code>ports</code>, <code>volumes</code>, <code>dns</code> và <code>expose</code> là dãy — <b>nối thêm</b> các phần tử của file ghi đè vào sau phần tử của file nền.</li>' +
            '<li>Một object thường (một map, ví dụ <code>environment</code>) thì <b>hợp nhất theo từng khoá</b>, file ghi đè thắng ở từng khoá.</li>' +
            '<li>Mọi thứ còn lại — kể cả một mảng như <code>command</code> — là giá trị đơn và bị <b>thay thế</b>.</li>' +
            '</ul>' +
            '<p><code>dungFile(base, over, env)</code> hợp nhất, rồi đi khắp kết quả và gọi <code>thay</code> lên mọi chuỗi, ở mọi độ sâu. Nếu có gì ném lỗi thì trả về <code>{ loi: &lt;thông báo&gt; }</code> thay vì kết quả.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không cài thêm thư viện nào.</p>',
          ),
          starterCode: "// \u2500\u2500 \u0110\u1ec0 CHO S\u1eb4N \u2014 KH\u00d4NG S\u1eecA \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\nconst BASE = {\n  image: 'ghcr.io/me/api:${TAG:-latest}',\n  command: ['node', 'dist/index.js'],\n  restart: 'unless-stopped',\n  environment: { NODE_ENV: 'production', KEEP_ME: 'yes', PORT: '${PORT:-3000}' },\n  ports: ['${HTTP_PORT:-8080}:3000'],\n  volumes: ['certs:/etc/letsencrypt'],\n};\nconst OVERRIDE = {\n  command: ['npm', 'run', 'dev'],\n  environment: { NODE_ENV: 'development', DEBUG: '${DEBUG:?set DEBUG for the dev override}' },\n  ports: ['9229:9229'],\n  volumes: ['.:/app', '/app/node_modules'],\n};\nconst CA = [\n  { ten: 'no vars',      env: { DEBUG: '1' } },\n  { ten: 'tag + port',   env: { DEBUG: '1', TAG: '1.4.2', HTTP_PORT: '80' } },\n  { ten: 'empty PORT',   env: { DEBUG: '1', PORT: '' } },\n  { ten: 'DEBUG unset',  env: {} },\n];\n\n// \u2500\u2500 VI\u1ebeT L\u1edcI GI\u1ea2I C\u1ee6A B\u1ea0N \u1ede \u0110\u00c2Y \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n\nfunction thay(s, env) {\n  // TODO\n}\n\nfunction hopNhat(base, over) {\n  // TODO\n}\n\nfunction dungFile(base, over, env) {\n  // TODO\n}\n\n// \u2500\u2500 \u0110\u1ec0 CHO S\u1eb4N \u2014 KH\u00d4NG S\u1eecA \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\nfor (const c of CA) {\n  const r = dungFile(BASE, OVERRIDE, c.env);\n  console.log('== ' + c.ten);\n  if (r.loi) { console.log('  error: ' + r.loi); continue; }\n  console.log('  image=' + r.image + ' command=' + r.command.join(' ') + ' restart=' + r.restart);\n  console.log('  env=' + JSON.stringify(r.environment));\n  console.log('  ports=' + JSON.stringify(r.ports) + ' volumes=' + JSON.stringify(r.volumes));\n}\n",
          expectedOutput: "== no vars\n  image=ghcr.io/me/api:latest command=npm run dev restart=unless-stopped\n  env={\"NODE_ENV\":\"development\",\"KEEP_ME\":\"yes\",\"PORT\":\"3000\",\"DEBUG\":\"1\"}\n  ports=[\"8080:3000\",\"9229:9229\"] volumes=[\"certs:/etc/letsencrypt\",\".:/app\",\"/app/node_modules\"]\n== tag + port\n  image=ghcr.io/me/api:1.4.2 command=npm run dev restart=unless-stopped\n  env={\"NODE_ENV\":\"development\",\"KEEP_ME\":\"yes\",\"PORT\":\"3000\",\"DEBUG\":\"1\"}\n  ports=[\"80:3000\",\"9229:9229\"] volumes=[\"certs:/etc/letsencrypt\",\".:/app\",\"/app/node_modules\"]\n== empty PORT\n  image=ghcr.io/me/api:latest command=npm run dev restart=unless-stopped\n  env={\"NODE_ENV\":\"development\",\"KEEP_ME\":\"yes\",\"PORT\":\"3000\",\"DEBUG\":\"1\"}\n  ports=[\"8080:3000\",\"9229:9229\"] volumes=[\"certs:/etc/letsencrypt\",\".:/app\",\"/app/node_modules\"]\n== DEBUG unset\n  error: required variable DEBUG is missing a value: set DEBUG for the dev override",
          sampleSolution: "function thay(s, env) {\n  return s.replace(/\\$\\{([A-Za-z_][A-Za-z0-9_]*)(?::([-?])([^}]*))?\\}/g, (_, ten, dau, phan) => {\n    const co = Object.prototype.hasOwnProperty.call(env, ten) && env[ten] !== '';\n    if (co) return env[ten];\n    if (dau === '-') return phan;\n    if (dau === '?') throw new Error('required variable ' + ten + ' is missing a value: ' + phan);\n    return '';\n  });\n}\n\nconst NOI_THEM = new Set(['ports', 'volumes', 'dns', 'expose']);\n\nfunction hopNhat(base, over) {\n  const ra = { ...base };\n  for (const [k, v] of Object.entries(over)) {\n    const cu = base[k];\n    if (NOI_THEM.has(k)) ra[k] = [...(cu || []), ...v];\n    else if (v && typeof v === 'object' && !Array.isArray(v)) ra[k] = { ...(cu || {}), ...v };\n    else ra[k] = v;\n  }\n  return ra;\n}\n\nfunction dungFile(base, over, env) {\n  let hop;\n  try {\n    hop = hopNhat(base, over);\n  } catch (e) {\n    return { loi: e.message };\n  }\n  const di = (x) => (Array.isArray(x) ? x.map(di)\n    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, di(v)]))\n    : typeof x === 'string' ? thay(x, env) : x);\n  try {\n    return di(hop);\n  } catch (e) {\n    return { loi: e.message };\n  }\n}\n",
        }),

        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q32 — Resolve the start order (chapters 9 + 10).</b> Given a stack, work out what compose would start, in what order, and what it would refuse to start. Implement <code>khoiDong(stack)</code>.</p>' +
            '<p>Each service has <code>{ name, healthcheck, exits, depends }</code>, where <code>exits</code> is <code>null</code> for a long-running service and a number for a job, and <code>depends</code> is a list of <code>[name, condition]</code> pairs.</p>' +
            '<p>Resolve repeatedly, scanning the array in order, until nothing changes. A service gets a status the moment it can:</p>' +
            '<ul>' +
            '<li><b>config-error</b> — it depends on a name that is not in the stack, or it uses <code>service_healthy</code> against a dependency whose <code>healthcheck</code> is false.</li>' +
            '<li><b>blocked</b> — some dependency is already resolved in a way that can never satisfy it: the dependency is <code>blocked</code>/<code>config-error</code>; or the condition is <code>service_healthy</code> and the dependency is not <code>started</code>; or the condition is <code>service_completed_successfully</code> and the dependency is not <code>exited-ok</code>; or the condition is <code>service_started</code> and the dependency is <code>exited-fail</code>.</li>' +
            '<li>Otherwise, once every dependency is resolved and satisfied: <b>started</b> when <code>exits</code> is null, <b>exited-ok</b> when it is 0, <b>exited-fail</b> otherwise.</li>' +
            '</ul>' +
            '<p>Anything still unresolved when nothing can change any more is part of a dependency cycle — give it the status <b>cycle</b>, in <code>stack</code> order.</p>' +
            '<p>Return an array of <code>{ name, status }</code> in RESOLUTION order, which is the start order.</p>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 32 — Suy ra thứ tự khởi động (chương 9 + 10).</b> Cho một stack, hãy tính xem compose sẽ khởi chạy những gì, theo thứ tự nào, và nó sẽ từ chối khởi chạy cái gì. Hãy cài đặt <code>khoiDong(stack)</code>.</p>' +
            '<p>Mỗi dịch vụ có <code>{ name, healthcheck, exits, depends }</code>, trong đó <code>exits</code> là <code>null</code> với một dịch vụ chạy dài và là một con số với một công việc, còn <code>depends</code> là danh sách các cặp <code>[tên, điều kiện]</code>.</p>' +
            '<p>Hãy giải lặp đi lặp lại, quét mảng theo đúng thứ tự, cho tới khi không còn gì đổi. Một dịch vụ nhận trạng thái ngay khi nó có thể:</p>' +
            '<ul>' +
            '<li><b>config-error</b> — nó phụ thuộc vào một cái tên không có trong stack, hoặc nó dùng <code>service_healthy</code> với một phụ thuộc có <code>healthcheck</code> là false.</li>' +
            '<li><b>blocked</b> — một phụ thuộc nào đó đã có trạng thái theo kiểu không bao giờ thoả được: phụ thuộc đó là <code>blocked</code>/<code>config-error</code>; hoặc điều kiện là <code>service_healthy</code> mà phụ thuộc không phải <code>started</code>; hoặc điều kiện là <code>service_completed_successfully</code> mà phụ thuộc không phải <code>exited-ok</code>; hoặc điều kiện là <code>service_started</code> mà phụ thuộc là <code>exited-fail</code>.</li>' +
            '<li>Còn lại, khi mọi phụ thuộc đã có trạng thái và đều thoả: <b>started</b> nếu <code>exits</code> là null, <b>exited-ok</b> nếu là 0, <b>exited-fail</b> nếu khác.</li>' +
            '</ul>' +
            '<p>Thứ nào vẫn chưa có trạng thái khi không còn gì thay đổi được nữa thì thuộc một vòng phụ thuộc — hãy cho nó trạng thái <b>cycle</b>, theo thứ tự trong <code>stack</code>.</p>' +
            '<p>Trả về một mảng <code>{ name, status }</code> theo thứ tự ĐƯỢC GIẢI, tức là thứ tự khởi động.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không cài thêm thư viện nào.</p>',
          ),
          starterCode: "// \u2500\u2500 \u0110\u1ec0 CHO S\u1eb4N \u2014 KH\u00d4NG S\u1eecA \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\nconst STACK = [\n  { name: 'db',      healthcheck: true,  exits: null, depends: [] },\n  { name: 'cache',   healthcheck: false, exits: null, depends: [] },\n  { name: 'migrate', healthcheck: false, exits: 0,    depends: [['db', 'service_healthy']] },\n  { name: 'seed',    healthcheck: false, exits: 1,    depends: [['migrate', 'service_completed_successfully']] },\n  { name: 'api',     healthcheck: true,  exits: null, depends: [['db', 'service_healthy'], ['migrate', 'service_completed_successfully']] },\n  { name: 'report',  healthcheck: false, exits: null, depends: [['seed', 'service_completed_successfully']] },\n  { name: 'worker',  healthcheck: false, exits: null, depends: [['cache', 'service_healthy']] },\n  { name: 'web',     healthcheck: false, exits: null, depends: [['api', 'service_started']] },\n  { name: 'left',    healthcheck: false, exits: null, depends: [['right', 'service_started']] },\n  { name: 'right',   healthcheck: false, exits: null, depends: [['left', 'service_started']] },\n];\n\n// \u2500\u2500 VI\u1ebeT L\u1edcI GI\u1ea2I C\u1ee6A B\u1ea0N \u1ede \u0110\u00c2Y \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n\nfunction khoiDong(stack) {\n  // TODO\n}\n\n// \u2500\u2500 \u0110\u1ec0 CHO S\u1eb4N \u2014 KH\u00d4NG S\u1eecA \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\nconst ra = khoiDong(STACK);\nra.forEach((r, i) => console.log(String(i + 1).padStart(2) + '. ' + r.name.padEnd(9) + r.status));\nconst d = {};\nfor (const r of ra) d[r.status] = (d[r.status] || 0) + 1;\nconsole.log('tomTat:', Object.keys(d).sort().map((k) => k + '=' + d[k]).join(' '));\n",
          expectedOutput: " 1. db       started\n 2. cache    started\n 3. migrate  exited-ok\n 4. seed     exited-fail\n 5. api      started\n 6. report   blocked\n 7. worker   config-error\n 8. web      started\n 9. left     cycle\n10. right    cycle\ntomTat: blocked=1 config-error=1 cycle=2 exited-fail=1 exited-ok=1 started=4",
          sampleSolution: "function khoiDong(stack) {\n  const theoTen = new Map(stack.map((s) => [s.name, s]));\n  const trangThai = new Map();\n  const thuTu = [];\n\n  const chotCua = (dich, dieuKien) => {\n    const tt = trangThai.get(dich.name);\n    if (tt === undefined) return 'cho';\n    if (tt === 'blocked' || tt === 'config-error') return 'hong';\n    if (dieuKien === 'service_started') return tt === 'exited-fail' ? 'hong' : 'dat';\n    if (dieuKien === 'service_healthy') return tt === 'started' ? 'dat' : 'hong';\n    return tt === 'exited-ok' ? 'dat' : 'hong';\n  };\n\n  let doi = true;\n  while (doi) {\n    doi = false;\n    for (const s of stack) {\n      if (trangThai.has(s.name)) continue;\n      const thieu = s.depends.find(([d]) => !theoTen.has(d));\n      const khongCheck = s.depends.find(([d, c]) => c === 'service_healthy' && theoTen.get(d) && !theoTen.get(d).healthcheck);\n      if (thieu || khongCheck) {\n        trangThai.set(s.name, 'config-error');\n        thuTu.push(s.name);\n        doi = true;\n        continue;\n      }\n      const cua = s.depends.map(([d, c]) => chotCua(theoTen.get(d), c));\n      if (cua.includes('hong')) {\n        trangThai.set(s.name, 'blocked');\n        thuTu.push(s.name);\n        doi = true;\n        continue;\n      }\n      if (cua.includes('cho')) continue;\n      trangThai.set(s.name, s.exits === null ? 'started' : s.exits === 0 ? 'exited-ok' : 'exited-fail');\n      thuTu.push(s.name);\n      doi = true;\n    }\n  }\n\n  for (const s of stack) if (!trangThai.has(s.name)) { trangThai.set(s.name, 'cycle'); thuTu.push(s.name); }\n  return thuTu.map((n) => ({ name: n, status: trangThai.get(n) }));\n}\n",
          rubric: RUBRIC_CODE,
        }),
      ],
    },
  ],
};
