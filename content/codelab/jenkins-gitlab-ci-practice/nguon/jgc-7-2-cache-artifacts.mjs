/** Code Lab bài 7.2 — lọc job nghẽn hàng đợi và mô phỏng trúng/trượt cache theo runner. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-7-2-cache-artifacts', '7.2 cache vs artifacts, and why builds are slow', [
  bai({
    ten: 'Which slow jobs are waiting for a runner, not a cache?',
    kho: 'EASY',
    phut: 10,
    ham: 'queueBoundJobs',
    kieu: '(string[] jobNames, int[] queuedSec, int[] runSec, int minWaitPct, int minQueuedSec) -> string[]',
    kn: ['filtering', 'integer cross-multiplication', 'multi-key sorting'],
    en: '<p>Before adding cache to LabFlow\'s pipeline, you pull job timings from GitLab\'s Jobs API: <code>queued_duration</code> (seconds waiting for a runner) and <code>duration</code> (seconds running). Adding cache will not help a job that spends most of its time sitting in the queue.</p><p>This is a simplified triage model (real GitLab API timings are floating-point numbers, include retried jobs, and overlap across parallel jobs). Given parallel lists <code>jobNames</code>, <code>queuedSec</code>, and <code>runSec</code> (non-negative whole seconds, each at most <code>100000</code>), plus integer thresholds <code>minWaitPct</code> (<code>1</code> to <code>100</code>) and <code>minQueuedSec</code> (<code>&gt;= 0</code>), job <em>i</em> is <strong>queue-bound</strong> if all three hold:</p><ul><li><code>queuedSec[i] &gt;= minQueuedSec</code>,</li><li><code>queuedSec[i] + runSec[i] &gt; 0</code>, and</li><li><code>queuedSec[i]</code> is at least <code>minWaitPct</code>% of total job time <code>queuedSec[i] + runSec[i]</code>, checked with exact integer math (no rounding): <code>queuedSec[i] × 100 &gt;= (queuedSec[i] + runSec[i]) × minWaitPct</code>.</li></ul><p>Return the names of all queue-bound jobs, ordered by:</p><ul><li>Highest <code>queuedSec[i]</code> first.</li><li>Tie-breaker 1: lowest <code>runSec[i]</code> first (meaning a higher share of total time was spent waiting).</li><li>Tie-breaker 2: original input order.</li></ul>',
    vi: '<p>Trước khi thêm cache cho pipeline của LabFlow, bạn đọc số đo từng job từ Jobs API của GitLab: <code>queued_duration</code> (số giây chờ runner) và <code>duration</code> (số giây chạy thật). Thêm cache sẽ không chữa được một job mà phần lớn thời gian chỉ ngồi chờ trong hàng đợi.</p><p>Đây là mô hình sàng lọc rút gọn (số đo API thật là số thực, có job chạy lại và các job chạy song song chồng giờ lên nhau). Cho các mảng song song <code>jobNames</code>, <code>queuedSec</code> và <code>runSec</code> (số giây nguyên không âm, mỗi giá trị tối đa <code>100000</code>), cùng hai ngưỡng nguyên <code>minWaitPct</code> (từ <code>1</code> tới <code>100</code>) và <code>minQueuedSec</code> (<code>&gt;= 0</code>), job <em>i</em> bị <strong>nghẽn hàng đợi</strong> khi thoả cả ba điều kiện:</p><ul><li><code>queuedSec[i] &gt;= minQueuedSec</code>,</li><li><code>queuedSec[i] + runSec[i] &gt; 0</code>, và</li><li><code>queuedSec[i]</code> đạt ít nhất <code>minWaitPct</code>% trên tổng thời gian <code>queuedSec[i] + runSec[i]</code>, so sánh nguyên chính xác không làm tròn: <code>queuedSec[i] × 100 &gt;= (queuedSec[i] + runSec[i]) × minWaitPct</code>.</li></ul><p>Trả về tên mọi job bị nghẽn hàng đợi, sắp theo thứ tự:</p><ul><li><code>queuedSec[i]</code> cao hơn đứng trước.</li><li>Nếu bằng nhau: <code>runSec[i]</code> thấp hơn đứng trước (tức tỉ lệ thời gian chờ lớn hơn).</li><li>Nếu vẫn bằng nhau: giữ nguyên thứ tự ban đầu.</li></ul>',
    yc: [
      ['If the arrays are empty or no job qualifies, return <code>[]</code>.', 'Nếu các mảng rỗng hoặc không có job nào đạt điều kiện, trả về <code>[]</code>.'],
      ['A job with <code>queuedSec[i] === 0</code> and <code>runSec[i] === 0</code> is never queue-bound, even when <code>minQueuedSec === 0</code>.', 'Job có <code>queuedSec[i] === 0</code> và <code>runSec[i] === 0</code> không bao giờ tính là nghẽn hàng đợi, kể cả khi <code>minQueuedSec === 0</code>.'],
      ['Use exact cross-multiplication rather than rounding: <code>20</code> queued out of <code>30</code> total is 66.67% and does not meet <code>minWaitPct = 67</code>.', 'Nhân chéo nguyên thay vì làm tròn: chờ <code>20</code> trên tổng <code>30</code> là 66,67%, không đạt ngưỡng <code>minWaitPct = 67</code>.'],
    ],
    goiY: [
      ['For each index <em>i</em>, compute <code>total = queuedSec[i] + runSec[i]</code> and keep <em>i</em> only when <code>total &gt; 0</code>, <code>queuedSec[i] &gt;= minQueuedSec</code>, and <code>queuedSec[i] * 100 &gt;= total * minWaitPct</code>.', 'Với mỗi chỉ số <em>i</em>, tính <code>total = queuedSec[i] + runSec[i]</code> và chỉ giữ <em>i</em> khi <code>total &gt; 0</code>, <code>queuedSec[i] &gt;= minQueuedSec</code> và <code>queuedSec[i] * 100 &gt;= total * minWaitPct</code>.'],
      ['Sort the kept indices by <code>queuedSec[b] - queuedSec[a]</code>, then <code>runSec[a] - runSec[b]</code>, then <code>a - b</code>, and map each index to <code>jobNames[i]</code>.', 'Sắp các chỉ số giữ lại theo <code>queuedSec[b] - queuedSec[a]</code>, rồi <code>runSec[a] - runSec[b]</code>, rồi <code>a - b</code>, sau đó đổi mỗi chỉ số sang <code>jobNames[i]</code>.'],
    ],
    loi: [
      ['Comparing <code>queuedSec[i]</code> against <code>runSec[i]</code> instead of total time <code>queuedSec[i] + runSec[i]</code>.', 'So <code>queuedSec[i]</code> với <code>runSec[i]</code> thay vì tổng thời gian <code>queuedSec[i] + runSec[i]</code>.'],
      ['Rounding the wait percentage with <code>Math.round</code>, which lets 66.67% pass a 67% cutoff.', 'Làm tròn phần trăm chờ bằng <code>Math.round</code>, khiến 66,67% lọt qua ngưỡng 67%.'],
      ['Forgetting the <code>minQueuedSec</code> floor, which flags a tiny 2-second job as a runner bottleneck.', 'Quên sàn <code>minQueuedSec</code>, làm báo nhầm cả job nhỏ chỉ chờ 2 giây thành nút cổ chai runner.'],
    ],
    gt: [
      'When developers complain that builds are slow, checking queued_duration against duration first stops you from spending a day tuning cache for a pipeline that actually needs more runner concurrency.',
      'Khi cả nhóm kêu build chậm, đối chiếu queued_duration với duration trước giúp bạn không mất cả ngày chỉnh cache cho một pipeline thật ra đang thiếu chỗ chạy trên runner.',
    ],
    tns: [
      { en: 'queued_duration', vi: 'thời gian xếp hàng chờ runner' },
      { en: 'concurrency', vi: 'số job chạy song song trên runner' },
    ],
    dau: '/** Returns names of queue-bound jobs sorted by queuedSec desc, runSec asc, input order */\nfunction queueBoundJobs(jobNames, queuedSec, runSec, minWaitPct, minQueuedSec) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function queueBoundJobs(jobNames, queuedSec, runSec, minWaitPct, minQueuedSec) {\n  const kept = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const q = queuedSec[i];\n    const r = runSec[i];\n    const total = q + r;\n    if (total > 0 && q >= minQueuedSec && q * 100 >= total * minWaitPct) {\n      kept.push(i);\n    }\n  }\n  kept.sort((a, b) => (queuedSec[b] - queuedSec[a]) || (runSec[a] - runSec[b]) || (a - b));\n  return kept.map((i) => jobNames[i]);\n}\n',
    cases: [
      { args: [['test', 'build', 'lint', 'smoke'], [4, 118, 96, 3], [95, 41, 38, 12], 50, 30] },
      { args: [['smoke', 'lint', 'build-api'], [10, 30, 30], [0, 30, 10], 50, 30] },
      { args: [['test-api', 'test-web'], [15, 25], [120, 180], 50, 10] },
      { args: [[], [], [], 50, 10], an: true },
      { args: [['near-miss', 'ratio-trap', 'exact-pass'], [20, 40, 67], [10, 60, 33], 67, 10], an: true },
      { args: [['zero-job', 'e2e-b', 'e2e-a', 'build-web'], [0, 50, 50, 50], [0, 0, 0, 10], 50, 0], an: true },
      { args: [['build-api', 'test-web', 'lint', 'tiny-wait'], [50, 80, 50, 15], [80, 80, 40, 5], 50, 20], an: true },
    ],
    saiMau: [
      {
        ten: ['Compares queuedSec against runSec instead of total time', 'So queuedSec với runSec thay vì tổng thời gian'],
        ma: 'function queueBoundJobs(jobNames, queuedSec, runSec, minWaitPct, minQueuedSec) {\n  const kept = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const q = queuedSec[i], r = runSec[i];\n    if (q + r > 0 && q >= minQueuedSec && q * 100 >= r * minWaitPct) kept.push(i);\n  }\n  kept.sort((a, b) => (queuedSec[b] - queuedSec[a]) || (runSec[a] - runSec[b]) || (a - b));\n  return kept.map((i) => jobNames[i]);\n}\n',
      },
      {
        ten: ['Uses Math.round on the wait percentage', 'Dùng Math.round cho phần trăm thời gian chờ'],
        ma: 'function queueBoundJobs(jobNames, queuedSec, runSec, minWaitPct, minQueuedSec) {\n  const kept = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const q = queuedSec[i], r = runSec[i], total = q + r;\n    if (total > 0 && q >= minQueuedSec && Math.round((q * 100) / total) >= minWaitPct) kept.push(i);\n  }\n  kept.sort((a, b) => (queuedSec[b] - queuedSec[a]) || (runSec[a] - runSec[b]) || (a - b));\n  return kept.map((i) => jobNames[i]);\n}\n',
      },
      {
        ten: ['Ignores minQueuedSec floor', 'Bỏ qua ngưỡng sàn minQueuedSec'],
        ma: 'function queueBoundJobs(jobNames, queuedSec, runSec, minWaitPct, minQueuedSec) {\n  const kept = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const q = queuedSec[i], r = runSec[i], total = q + r;\n    if (total > 0 && q * 100 >= total * minWaitPct) kept.push(i);\n  }\n  kept.sort((a, b) => (queuedSec[b] - queuedSec[a]) || (runSec[a] - runSec[b]) || (a - b));\n  return kept.map((i) => jobNames[i]);\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Will each LabFlow job hit or miss runner cache?',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'traceRunnerCache',
    kieu: '(string[] runners, string[] keys, string[][] fallbacks, string[] policies, bool[] isProtected, bool[] succeeded) -> string[]',
    kn: ['cache key', 'fallback_keys', 'cache policy', 'state simulation'],
    en: '<p>LabFlow runs jobs on self-hosted Docker runners with <strong>local</strong> caches (no distributed S3 cache). You want to trace whether each job restores from cache or falls back to downloading npm packages.</p><p>This is a simplified model of GitLab CI\'s local runner cache (assuming jobs execute strictly one after another, using GitLab\'s default <code>-protected</code>/<code>-non_protected</code> cache isolation and default <code>cache:when: on_success</code>, and ignoring cache clearing or size eviction). Parallel arrays describe <em>n</em> jobs in execution order:</p><ul><li><code>runners[i]</code>: runner name (each runner has its own independent cache).</li><li><code>keys[i]</code>: primary cache key, or <code>""</code> when cache is disabled (<code>cache: []</code>).</li><li><code>fallbacks[i]</code>: ordered list of non-empty fallback keys (<code>fallback_keys</code>).</li><li><code>policies[i]</code>: <code>"pull-push"</code>, <code>"pull"</code>, or <code>"push"</code>.</li><li><code>isProtected[i]</code>: <code>true</code> if the pipeline uses the <code>-protected</code> scope (running on a protected branch or tag, <strong>or triggered by a Maintainer/Owner</strong>, even on an unprotected branch); <code>false</code> for all other pipelines (which use the <code>-non_protected</code> scope). The same scope applies to both <code>keys[i]</code> and every key in <code>fallbacks[i]</code>.</li><li><code>succeeded[i]</code>: <code>true</code> if the job succeeded, <code>false</code> if it failed.</li></ul><p>For each job <em>i</em> in order:</p><ul><li>If <code>keys[i] === ""</code>: skip both restore and save; record <code>"skip"</code>.</li><li><strong>Restore phase:</strong> if <code>policies[i] === "push"</code>, record <code>"skip"</code>. Otherwise, check <code>keys[i]</code> on <code>runners[i]</code> under <code>isProtected[i]</code>\'s scope: if found, record <code>"hit"</code>; else check <code>fallbacks[i]</code> under the same runner and scope: if any is found, record <code>"fallback"</code>; else record <code>"miss"</code>.</li><li><strong>Save phase:</strong> if <code>(policies[i] === "pull-push" || policies[i] === "push")</code> and <code>succeeded[i]</code> is <code>true</code>, store the <strong>primary</strong> key <code>keys[i]</code> (never a fallback key) on <code>runners[i]</code> under <code>isProtected[i]</code>\'s scope.</li></ul><p>Return an array of length <em>n</em> containing <code>"hit"</code>, <code>"fallback"</code>, <code>"miss"</code>, or <code>"skip"</code> for each job.</p>',
    vi: '<p>LabFlow chạy job trên các Docker runner tự host với bộ đệm <strong>cục bộ</strong> trên từng máy (chưa bật distributed cache S3). Bạn cần lần theo từng job để biết job nào khôi phục được cache và job nào vẫn phải tải lại gói npm.</p><p>Đây là mô hình rút gọn của cache cục bộ trên GitLab Runner (giả sử các job chạy lần lượt theo đúng thứ tự, giữ mặc định tách cache giữa phạm vi <code>-protected</code> và <code>-non_protected</code> của GitLab, giữ mặc định <code>cache:when: on_success</code>, và bỏ qua thao tác xoá cache hay tràn đĩa). Các mảng song song mô tả <em>n</em> job theo thứ tự chạy:</p><ul><li><code>runners[i]</code>: tên runner (mỗi runner có kho cache riêng).</li><li><code>keys[i]</code>: khoá cache chính, hoặc <code>""</code> khi tắt cache (<code>cache: []</code>).</li><li><code>fallbacks[i]</code>: danh sách các khoá dự phòng không rỗng (<code>fallback_keys</code>).</li><li><code>policies[i]</code>: <code>"pull-push"</code>, <code>"pull"</code>, hoặc <code>"push"</code>.</li><li><code>isProtected[i]</code>: <code>true</code> nếu pipeline dùng phạm vi <code>-protected</code> (chạy cho nhánh hoặc tag được bảo vệ, <strong>hoặc do người có vai trò Maintainer/Owner khởi chạy</strong>, kể cả trên nhánh thường); <code>false</code> cho các pipeline còn lại (dùng phạm vi <code>-non_protected</code>). Cùng một phạm vi được áp cho cả <code>keys[i]</code> lẫn mọi khoá trong <code>fallbacks[i]</code>.</li><li><code>succeeded[i]</code>: <code>true</code> nếu job thành công, <code>false</code> nếu job hỏng.</li></ul><p>Với từng job <em>i</em> theo thứ tự:</p><ul><li>Nếu <code>keys[i] === ""</code>: bỏ qua cả bước tải lẫn bước lưu; ghi kết quả <code>"skip"</code>.</li><li><strong>Bước khôi phục:</strong> nếu <code>policies[i] === "push"</code>, ghi <code>"skip"</code>. Ngược lại, tìm <code>keys[i]</code> trên <code>runners[i]</code> trong phạm vi của <code>isProtected[i]</code>: nếu có thì ghi <code>"hit"</code>; nếu không, kiểm tra <code>fallbacks[i]</code> trên cùng runner và phạm vi: nếu có ít nhất một khoá tồn tại thì ghi <code>"fallback"</code>; ngược lại ghi <code>"miss"</code>.</li><li><strong>Bước lưu:</strong> nếu <code>(policies[i] === "pull-push" || policies[i] === "push")</code> và <code>succeeded[i]</code> là <code>true</code>, lưu khoá <strong>chính</strong> <code>keys[i]</code> (không bao giờ lưu khoá dự phòng) vào <code>runners[i]</code> trong phạm vi của <code>isProtected[i]</code>.</li></ul><p>Trả về mảng độ dài <em>n</em> gồm <code>"hit"</code>, <code>"fallback"</code>, <code>"miss"</code> hoặc <code>"skip"</code> cho từng job.</p>',
    yc: [
      ['If the input arrays are empty, return <code>[]</code>.', 'Nếu các mảng đầu vào rỗng, trả về <code>[]</code>.'],
      ['When both the primary key and a fallback key exist on that runner and scope, the outcome must be <code>"hit"</code> (primary is checked first).', 'Khi cả khoá chính lẫn khoá dự phòng đều có trên runner và phạm vi đó, kết quả phải là <code>"hit"</code> (kiểm khoá chính trước).'],
      ['A job with <code>keys[i] === ""</code> always yields <code>"skip"</code> and saves nothing, even if <code>fallbacks[i]</code> is non-empty or <code>policies[i]</code> is <code>"push"</code>.', 'Job có <code>keys[i] === ""</code> luôn trả <code>"skip"</code> và không lưu gì, kể cả khi <code>fallbacks[i]</code> khác rỗng hay <code>policies[i]</code> là <code>"push"</code>.'],
    ],
    goiY: [
      ['Keep a <code>Map</code> from runner name (plus protection scope, such as <code>"protected"</code> vs <code>"non_protected"</code>) to a <code>Set</code> of stored cache keys.', 'Dùng một <code>Map</code> từ cặp (tên runner, phạm vi bảo vệ <code>"protected"</code> hay <code>"non_protected"</code>) sang một <code>Set</code> các khoá cache đã lưu.'],
      ['Process each job in two clear steps: first compute its restore result (<code>"skip"</code>, <code>"hit"</code>, <code>"fallback"</code>, or <code>"miss"</code>), then save <code>keys[i]</code> only when <code>keys[i] !== ""</code>, <code>succeeded[i]</code> is <code>true</code>, and <code>policies[i] !== "pull"</code>.', 'Xử lý từng job theo hai bước tách bạch: tính kết quả khôi phục trước (<code>"skip"</code>, <code>"hit"</code>, <code>"fallback"</code> hoặc <code>"miss"</code>), rồi mới lưu <code>keys[i]</code> khi <code>keys[i] !== ""</code>, <code>succeeded[i]</code> là <code>true</code> và <code>policies[i] !== "pull"</code>.'],
    ],
    loi: [
      ['Using one global cache <code>Set</code> instead of separating caches per runner — on local Docker runners, runner-B cannot see what runner-A saved.', 'Dùng một <code>Set</code> cache chung thay vì tách theo từng runner — với Docker runner cục bộ, runner-B không thấy thứ runner-A đã lưu.'],
      ['Ignoring <code>isProtected[i]</code>, which wrongly lets a pipeline in the <code>-non_protected</code> scope (for example, a Developer pushing to a feature branch) pull cache from the <code>-protected</code> scope.', 'Bỏ qua <code>isProtected[i]</code>, làm pipeline thuộc phạm vi <code>-non_protected</code> (ví dụ Developer đẩy nhánh feature) lấy nhầm cache của phạm vi <code>-protected</code>.'],
      ['Saving cache when <code>succeeded[i]</code> is <code>false</code> or when <code>policies[i]</code> is <code>"pull"</code>.', 'Vẫn lưu cache khi <code>succeeded[i]</code> là <code>false</code> hoặc khi <code>policies[i]</code> là <code>"pull"</code>.'],
    ],
    gt: [
      'When a team asks why npm ci still downloads packages after adding cache, tracing runner name, cache protection scope, policy, and fallback keys pinpoints the exact reason for every cache miss in minutes.',
      'Khi cả nhóm thắc mắc sao đã thêm cache mà npm ci vẫn tải gói, lần theo tên runner, phạm vi bảo vệ cache, policy và fallback keys giúp bạn chỉ ra đúng nguyên nhân mỗi lần trượt cache chỉ trong vài phút.',
    ],
    tns: [
      { en: 'fallback_keys', vi: 'khoá cache dự phòng' },
      { en: 'cache policy', vi: 'chính sách đọc/ghi cache' },
      { en: 'protected cache scope', vi: 'phạm vi cache bảo vệ' },
    ],
    dau: '/** Returns "hit", "fallback", "miss", or "skip" for each job in execution order */\nfunction traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  const store = new Map();\n  function bucket(runner, prot) {\n    let byScope = store.get(runner);\n    if (!byScope) {\n      byScope = { p: new Set(), n: new Set() };\n      store.set(runner, byScope);\n    }\n    return prot ? byScope.p : byScope.n;\n  }\n  const out = [];\n  for (let i = 0; i < runners.length; i++) {\n    const key = keys[i];\n    const policy = policies[i];\n    if (key === \'\') {\n      out.push(\'skip\');\n      continue;\n    }\n    const cache = bucket(runners[i], isProtected[i]);\n    if (policy === \'push\') {\n      out.push(\'skip\');\n    } else if (cache.has(key)) {\n      out.push(\'hit\');\n    } else {\n      let found = false;\n      for (let k = 0; k < fallbacks[i].length; k++) {\n        if (cache.has(fallbacks[i][k])) {\n          found = true;\n          break;\n        }\n      }\n      out.push(found ? \'fallback\' : \'miss\');\n    }\n    if (succeeded[i] && (policy === \'pull-push\' || policy === \'push\')) {\n      cache.add(key);\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['runner-A', 'runner-B', 'runner-A', 'runner-A'],
          ['npm-lock1', 'npm-lock1', '', 'npm-lock1'],
          [[], [], [], []],
          ['pull-push', 'pull', 'pull', 'pull-push'],
          [false, false, false, false],
          [true, true, true, true],
        ],
      },
      {
        args: [
          ['runner-A', 'runner-A', 'runner-A', 'runner-A', 'runner-A'],
          ['npm-shared', 'npm-lock2', 'npm-lock2', 'npm-lock3', 'npm-lock3'],
          [[], ['npm-shared'], ['npm-shared'], ['npm-shared'], []],
          ['push', 'pull-push', 'pull', 'pull', 'pull'],
          [false, false, false, false, false],
          [true, true, true, true, true],
        ],
      },
      {
        args: [
          ['runner-A', 'runner-A', 'runner-A'],
          ['npm-main', 'npm-feat', 'npm-hotfix'],
          [[], ['npm-main'], ['npm-main']],
          ['pull-push', 'pull-push', 'pull'],
          [true, false, true],
          [true, true, true],
        ],
      },
      {
        args: [[], [], [], [], [], []],
        an: true,
      },
      {
        args: [
          ['runner-A', 'runner-A', 'runner-A', 'runner-A', 'runner-A'],
          ['npm-v1', 'npm-v1', 'npm-v1', 'npm-v2', 'npm-v2'],
          [[], [], [], ['npm-v1'], []],
          ['pull-push', 'push', 'pull-push', 'pull-push', 'pull'],
          [false, false, false, false, false],
          [false, false, true, false, true],
        ],
        an: true,
      },
      {
        args: [
          ['runner-A', 'runner-A', 'runner-A', 'runner-A'],
          ['npm-base', '', 'npm-v2', 'npm-v2'],
          [[], ['npm-base'], ['npm-base'], ['npm-base']],
          ['pull-push', 'pull-push', 'pull-push', 'pull'],
          [true, true, true, true],
          [true, true, true, true],
        ],
        an: true,
      },
      {
        args: [
          ['runner-B', 'runner-A', 'runner-A', 'runner-B', 'runner-B', 'runner-B'],
          ['npm-old', 'npm-new', 'npm-new', 'npm-new', 'npm-new', 'npm-new'],
          [[], ['npm-mid', 'npm-old'], [], ['npm-mid', 'npm-old'], [], []],
          ['push', 'pull', 'pull', 'pull-push', 'pull', 'pull'],
          [false, false, false, false, true, false],
          [true, true, true, true, true, true],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Shares one global cache across all runners', 'Dùng chung một kho cache cho mọi runner'],
        ma: 'function traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  const store = { p: new Set(), n: new Set() };\n  const out = [];\n  for (let i = 0; i < runners.length; i++) {\n    const key = keys[i], pol = policies[i];\n    if (key === \'\') { out.push(\'skip\'); continue; }\n    const cache = isProtected[i] ? store.p : store.n;\n    if (pol === \'push\') out.push(\'skip\');\n    else if (cache.has(key)) out.push(\'hit\');\n    else if (fallbacks[i].some((k) => cache.has(k))) out.push(\'fallback\');\n    else out.push(\'miss\');\n    if (succeeded[i] && pol !== \'pull\') cache.add(key);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Ignores protected vs non-protected cache scope isolation', 'Bỏ qua việc tách cache giữa phạm vi -protected và -non_protected'],
        ma: 'function traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  const store = new Map();\n  const out = [];\n  for (let i = 0; i < runners.length; i++) {\n    const key = keys[i], pol = policies[i];\n    if (key === \'\') { out.push(\'skip\'); continue; }\n    if (!store.has(runners[i])) store.set(runners[i], new Set());\n    const cache = store.get(runners[i]);\n    if (pol === \'push\') out.push(\'skip\');\n    else if (cache.has(key)) out.push(\'hit\');\n    else if (fallbacks[i].some((k) => cache.has(k))) out.push(\'fallback\');\n    else out.push(\'miss\');\n    if (succeeded[i] && pol !== \'pull\') cache.add(key);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Saves cache even when the job fails', 'Vẫn lưu cache cả khi job bị hỏng'],
        ma: 'function traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  const store = new Map();\n  const out = [];\n  for (let i = 0; i < runners.length; i++) {\n    const key = keys[i], pol = policies[i];\n    if (key === \'\') { out.push(\'skip\'); continue; }\n    const bk = runners[i] + (isProtected[i] ? \'|p\' : \'|n\');\n    if (!store.has(bk)) store.set(bk, new Set());\n    const cache = store.get(bk);\n    if (pol === \'push\') out.push(\'skip\');\n    else if (cache.has(key)) out.push(\'hit\');\n    else if (fallbacks[i].some((k) => cache.has(k))) out.push(\'fallback\');\n    else out.push(\'miss\');\n    if (pol !== \'pull\') cache.add(key);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Saves cache even when policy is pull', 'Vẫn lưu cache cả khi policy là pull'],
        ma: 'function traceRunnerCache(runners, keys, fallbacks, policies, isProtected, succeeded) {\n  const store = new Map();\n  const out = [];\n  for (let i = 0; i < runners.length; i++) {\n    const key = keys[i], pol = policies[i];\n    if (key === \'\') { out.push(\'skip\'); continue; }\n    const bk = runners[i] + (isProtected[i] ? \'|p\' : \'|n\');\n    if (!store.has(bk)) store.set(bk, new Set());\n    const cache = store.get(bk);\n    if (pol === \'push\') out.push(\'skip\');\n    else if (cache.has(key)) out.push(\'hit\');\n    else if (fallbacks[i].some((k) => cache.has(k))) out.push(\'fallback\');\n    else out.push(\'miss\');\n    if (succeeded[i]) cache.add(key);\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
