/**
 * 10.5 — Kiểm tra Chương 10 (soạn 25/11/2026, agent trên Mac tiếp quản fsp). BÀI THÊM (không có trong khung), slug mới fp-10-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 10.1–10.4 (act 0.2.98 trên máy nhà, registry cục bộ, cổng git cục bộ).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '10.5 — Chapter 10 quiz|||10.5 — Kiểm tra Chương 10',
  slug: 'fp-10-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống từ chính lúc dựng CI cho ChiaSe: test nối nhầm vào Postgres của người khác, cache npm thật ra cache gì, secret lọt log dạng base64, pull_request_target, tag action bị dời (tj-actions 2025), tag ảnh theo mã commit, tên ảnh chữ hoa trên GHCR, vì sao PR không đẩy ảnh, job bị bỏ qua vẫn "đạt", và force push bị cổng từ chối.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while ChiaSe got its CI. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>My workflow runs <code>check</code> and <code>test</code> on every PR, with a real Postgres service, and both are green on a clean checkout.</li>
<li>Every <code>uses:</code> is a 40-character SHA, every job has a timeout, the token is <code>contents: read</code> except in the image job.</li>
<li>A push to <code>main</code> builds three images tagged with the commit SHA; a PR builds them without pushing.</li>
<li>I can explain why the required check is <code>ci-xanh</code> and not <code>image</code>.</li>
<li>My Checkpoint 10 passes every criterion.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi dựng CI cho ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Workflow của tôi chạy <code>check</code> và <code>test</code> cho mọi PR, có service Postgres thật, và cả hai xanh trên một bản checkout sạch.</li>
<li>Mọi <code>uses:</code> là SHA 40 ký tự, job nào cũng có timeout, token chỉ <code>contents: read</code> trừ job dựng ảnh.</li>
<li>Push lên <code>main</code> dựng ba ảnh gắn tag mã commit; PR dựng mà không đẩy.</li>
<li>Tôi giải thích được vì sao check bắt buộc là <code>ci-xanh</code> chứ không phải <code>image</code>.</li>
<li>Checkpoint 10 của tôi đạt mọi tiêu chí.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      q('In the local act run, the Postgres service was healthy but Prisma returned P1010. What happened to the interpolated port?|||Khi chạy act cục bộ, dịch vụ Postgres vẫn ổn nhưng Prisma trả P1010. Điều gì xảy ra với cổng được nội suy?',
        ['The container used a changed default password|||Container dùng mật khẩu mặc định đã đổi',
         'Prisma could not reach any service container|||Prisma không kết nối được container dịch vụ nào',
         'An empty port sent the job to local Postgres|||Cổng trống khiến job kết nối Postgres cục bộ',
         'The database was still starting during the check|||CSDL vẫn khởi động khi chạy phép kiểm'],
        2,
        'EN: "Denied access" proves something answered. The probe workflow printed services: null, and act\'s job container is on the host network, so localhost:5432 was another user\'s database. With a matching password, the integration tests (TRUNCATE between tests) would have wiped it. A test URL must never be able to fall back to something real.|||VI: "Denied access" chứng tỏ có cái gì đó trả lời. Workflow dò in ra services: null, và container job của act ở mạng máy chủ, nên localhost:5432 là CSDL của người khác. Nếu mật khẩu trùng, test tích hợp (TRUNCATE giữa các test) đã xoá sạch nó. URL test không bao giờ được phép rơi về một thứ có thật.'),
      q('setup-node with cache: npm restored a 169 MB cache, yet npm ci still took 16–20 s instead of 24.8 s. What does that cache contain?|||setup-node với cache: npm khôi phục được cache 169 MB, vậy mà npm ci vẫn mất 16–20 s thay vì 24,8 s. Cache đó chứa gì?',
        ['The npm download cache in the .npm folder|||Cache tải gói của npm trong thư mục .npm',
         'The installed packages in node_modules|||Các gói đã cài trong node_modules',
         'The Docker layers for the API image|||Các layer Docker của image API',
         'The compiled JavaScript in dist/|||JavaScript đã biên dịch trong dist/'],
        0,
        'EN: It saves the download, not the install. 424 packages still have to be unpacked and prisma generate still runs. On a slow network the gain is larger; measure before promising speed-ups.|||VI: Nó tiết kiệm phần tải về, không phải phần cài. 424 gói vẫn phải giải nén và prisma generate vẫn chạy. Mạng chậm thì lợi nhiều hơn; đo trước khi hứa tăng tốc.'),
      q('A teammate\'s debug step printed $(printf %s "$KEY" | base64) for the production S3 key. The log shows a long base64 string, not ***. What must you do first?|||Bước gỡ lỗi của một đồng đội in $(printf %s "$KEY" | base64) cho khoá S3 production. Log hiện một chuỗi base64 dài, không phải ***. Việc đầu tiên phải làm là gì?',
        ['Keep the key because base64 protects it|||Giữ khoá vì base64 đã bảo vệ nó',
         'Make the repository private before any rotation|||Chuyển kho sang riêng tư trước khi đổi khoá',
         'Delete the log and keep the existing key|||Xoá log rồi giữ khoá đang dùng',
         'Revoke and replace the exposed key|||Thu hồi và thay khoá bị lộ'],
        3,
        'EN: Masking replaces only the exact stored string; base64, reversed or split values print in clear (measured in 10.1). tj-actions/changed-files (March 2025) leaked secrets exactly this way, double base64 in public logs. Once a secret has been visible, assume it is copied: rotate first.|||VI: Che bí mật chỉ thay đúng chuỗi đã lưu; base64, đảo ngược hay cắt đôi đều in rõ (đo ở 10.1). tj-actions/changed-files (03/2025) làm lộ secret đúng kiểu này, base64 hai lần trong log công khai. Secret đã từng hiện ra thì coi như đã bị chép: xoay khoá trước.'),
      q('A pull_request_target job has secrets and a write token. It checks out the fork’s head and runs npm ci and npm test. What is the risk?|||Job pull_request_target có secret và token quyền ghi. Job checkout head của fork rồi chạy npm ci và npm test. Rủi ro là gì?',
        ['The trigger prevents checkout of fork code|||Trigger ngăn checkout mã từ fork',
         'Fork code runs with privileged credentials|||Mã từ fork chạy với quyền cao',
         'The trigger runs the tests twice per PR|||Trigger chạy test hai lần mỗi PR',
         'The token loses permission to label the PR|||Token mất quyền gắn nhãn cho PR'],
        1,
        'EN: GitHub Security Lab\'s name for it. Ultralytics (December 2024): pull_request_target and a poisoned Actions cache led to malicious 8.3.41/8.3.42 on PyPI. Use pull_request for untrusted code; if you need pull_request_target, never check out or run the PR\'s code.|||VI: Tên do GitHub Security Lab đặt. Ultralytics (12/2024): pull_request_target cộng cache Actions bị đầu độc dẫn tới bản 8.3.41/8.3.42 chứa mã độc trên PyPI. Mã không tin cậy thì dùng pull_request; nếu cần pull_request_target thì không bao giờ checkout hay chạy mã của PR.'),
      q('Which reference pins a reviewed commit if tags move? Here <sha> represents its full 40-character SHA.|||Tham chiếu nào ghim commit đã review khi tag đổi? Ở đây <sha> là SHA đầy đủ 40 ký tự.',
        ['uses: tj-actions/changed-files@v45',
         'uses: tj-actions/changed-files@<sha>',
         'uses: tj-actions/changed-files@v45.0.7',
         'uses: tj-actions/changed-files@main'],
        1,
        'The workflow pins the full commit SHA. A tag or branch can move to a different commit, even when its name looks like an exact version such as v45.0.7.|||Workflow ghim SHA đầy đủ của commit. Tag hay nhánh có thể chuyển sang commit khác, kể cả khi tên có vẻ là phiên bản cụ thể như v45.0.7.'),
      q('Chapter 11 will deploy the API image. Which tag should the deploy step pull?|||Chương 11 sẽ deploy ảnh API. Bước deploy nên kéo tag nào?',
        ['The latest tag for the most recent build|||Tag latest cho bản build gần nhất',
         'The main branch tag for the current trunk|||Tag main cho nhánh chính hiện tại',
         'The full SHA of the commit that passed CI|||SHA đầy đủ của commit đã qua CI',
         'The date of deployment|||Ngày triển khai'],
        2,
        'EN: latest moves with every push: "deploy latest" twice may give two different programs, and rolling back to "the previous latest" is impossible. The SHA tag is immutable, ties the running image to exact code (org.opencontainers.image.revision label) and makes rollback = deploy the previous SHA.|||VI: latest dịch chuyển sau mỗi lần push: "deploy latest" hai lần có thể ra hai chương trình khác nhau, và không thể quay về "latest hôm trước". Tag SHA bất biến, gắn ảnh đang chạy với đúng mã nguồn (nhãn org.opencontainers.image.revision) và quay lui = deploy SHA trước đó.'),
      q('A sample workflow builds ghcr.io/ExampleTeam/chiase-api:<sha>. What happens to the mixed-case repository name and how does the workflow handle it?|||Workflow mẫu build ghcr.io/ExampleTeam/chiase-api:<sha>. Tên kho có chữ hoa gây vấn đề gì và workflow xử lý thế nào?',
        ['The name is rejected, so the workflow lowercases it|||Tên bị từ chối nên workflow đổi sang chữ thường',
         'The registry lowercases the name automatically|||Registry tự chuyển tên sang chữ thường',
         'The mixed-case name works for private packages|||Tên có chữ hoa dùng được với gói riêng tư',
         'The Dockerfile parser rejects capital letters|||Bộ đọc Dockerfile từ chối chữ hoa'],
        0,
        'EN: Image references must be lowercase. docker/metadata-action lowercases for you, but it calls GitHub\'s REST API (under act: "Bad credentials"), so ChiaSe computes tags in one shell line — one fewer third-party action to trust.|||VI: Tham chiếu ảnh phải viết thường. docker/metadata-action tự đổi giúp, nhưng nó gọi REST API của GitHub (chạy bằng act: "Bad credentials"), nên ChiaSe tự tính tag bằng một dòng shell — bớt một action bên thứ ba phải tin.'),
      q('Why does the image job use push: ${{ github.event_name == \'push\' }} instead of always pushing?|||Vì sao job dựng ảnh dùng push: ${{ github.event_name == \'push\' }} thay vì lúc nào cũng đẩy?',
        ['It makes pull request builds faster by skipping layers|||Nó tăng tốc build PR bằng cách bỏ qua layer',
         'It lets GHCR accept images from forks without a token|||Nó giúp GHCR nhận image từ fork mà không cần token',
         'It lets act publish the image on every local run|||Nó cho act phát hành image mỗi lần chạy cục bộ',
         'It tests PR builds without publishing unreviewed code|||Nó thử build PR mà không phát hành mã chưa review'],
        3,
        'EN: Only main, after check + test passed and after review, produces artifacts that Chapter 11 may deploy. packages: write is granted to this job alone.|||VI: Chỉ main, sau khi check + test xanh và sau review, mới tạo ra sản phẩm mà Chương 11 được phép deploy. packages: write chỉ cấp cho riêng job này.'),
      q('A ruleset requires only the check "image (api)". A PR introduces the IDOR bug: test fails. What does GitHub do with the merge button?|||Một ruleset chỉ bắt buộc check "image (api)". Một PR đưa vào lỗi IDOR: test đỏ. GitHub làm gì với nút merge?',
        ['Merge is blocked by the test failure|||Lỗi test chặn merge',
         'Merge waits for a manual image build|||Merge chờ build image thủ công',
         'Merge may remain enabled if image is skipped|||Vẫn có thể merge nếu job image bị bỏ qua',
         'Merge requires another test run on main|||Merge cần chạy lại test trên main'],
        2,
        'EN: GitHub Docs: successful statuses are success, skipped and neutral; a job depending on a failed job is skipped and may not block merging. ChiaSe requires one aggregate job, ci-xanh, with if: always() that fails unless check, test and image are all success.|||VI: GitHub Docs: trạng thái thành công gồm success, skipped và neutral; job phụ thuộc job hỏng bị bỏ qua và có thể không chặn merge. ChiaSe chỉ bắt buộc một job tổng ci-xanh, chạy if: always() và đỏ trừ khi check, test, image đều success.'),
      q('On the local gate, git push -f of a rewritten history to main was refused with "cổng: TỪ CHỐI force push — … không nối tiếp main hiện tại". Which ruleset switch is this equivalent to?|||Ở cổng cục bộ, git push -f một lịch sử viết lại lên main bị từ chối với "cổng: TỪ CHỐI force push — … không nối tiếp main hiện tại". Nó tương đương công tắc nào của ruleset?',
        ['Require status checks|||Bắt buộc kiểm tra trạng thái',
         'Block force pushes|||Chặn force push',
         'Restrict branch deletion|||Hạn chế xoá nhánh',
         'Require pull requests|||Bắt buộc dùng pull request'],
        1,
        'EN: Refusing updates that do not continue main = Block force pushes; refusing deletion = Restrict deletions; running CI before accepting = required status checks. The hook checks the first two itself because git applies receive.denyNonFastForwards/denyDeletes only after pre-receive (Checkpoint 10 caught it). Reviews and the merge button are what a platform adds on top.|||VI: Từ chối cập nhật không nối tiếp main = Block force pushes; từ chối xoá = Restrict deletions; chạy CI trước khi nhận = required status checks. Hook tự kiểm hai việc đầu vì git chỉ xét receive.denyNonFastForwards/denyDeletes sau pre-receive (Checkpoint 10 bắt được). Review và nút merge là phần nền tảng thêm vào.'),
    ],
  },
};
