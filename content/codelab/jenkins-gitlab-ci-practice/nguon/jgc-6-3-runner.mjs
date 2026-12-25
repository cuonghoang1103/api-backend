/** JGC 6.3 — chọn runner hợp lệ theo tag/protected/paused và mô phỏng hàng đợi fair usage với FIFO. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-6-3-runner', '6.3 Runners and executors', [
  bai({
    ten: 'Which runners can pick up this job?',
    kho: 'EASY',
    phut: 10,
    ham: 'eligibleRunners',
    kieu: '(string[] runnerNames, string[][] runnerTags, bool[] runUntagged, bool[] isProtected, bool[] isPaused, string[] jobTags, bool refProtected) -> string[]',
    kn: ['filtering', 'set membership'],
    en: '<p>A LabFlow job is stuck in <code>pending</code>, and you want to see which registered GitLab runners are allowed to pick it up. This is a simplified model of GitLab\'s runner-matching rules: it checks pause state, protected status, untagged-job settings, and tags, while omitting runner scope, project locks, merge-request overrides, and concurrency limits.</p><p>You are given parallel arrays describing each runner <em>i</em>: <code>runnerNames[i]</code>, its tag list <code>runnerTags[i]</code>, <code>runUntagged[i]</code> (whether it accepts jobs without tags), <code>isProtected[i]</code>, and <code>isPaused[i]</code>. You are also given the job\'s tag list <code>jobTags</code> and <code>refProtected</code> (<code>true</code> if the branch or Git tag is protected).</p><p>Runner <em>i</em> is eligible if and only if all four conditions hold:</p><ul><li><code>isPaused[i]</code> is <code>false</code>.</li><li>If <code>isProtected[i]</code> is <code>true</code>, then <code>refProtected</code> must also be <code>true</code>. (An unprotected runner can run jobs on both protected and unprotected refs.)</li><li>If <code>jobTags</code> is empty, <code>runUntagged[i]</code> must be <code>true</code>.</li><li>If <code>jobTags</code> is non-empty, <code>runnerTags[i]</code> must contain <strong>every</strong> tag in <code>jobTags</code> (extra tags on the runner are allowed, and <code>runUntagged[i]</code> does not restrict tagged jobs).</li></ul><p>Return the names of all eligible runners in their original order from <code>runnerNames</code>.</p>',
    vi: '<p>Một job của dự án LabFlow đứng mãi ở <code>pending</code>, và bạn cần xem những GitLab runner nào được phép nhận nó. Đây là mô hình rút gọn của luật ghép runner trong GitLab: chỉ xét trạng thái tạm dừng, protected, nhận job không tag và danh sách tag, bỏ qua phạm vi runner, khoá project, tuỳ chọn merge request và giới hạn số chỗ chạy.</p><p>Cho các mảng song song mô tả từng runner <em>i</em>: <code>runnerNames[i]</code>, danh sách tag <code>runnerTags[i]</code>, <code>runUntagged[i]</code> (có nhận job không tag hay không), <code>isProtected[i]</code> và <code>isPaused[i]</code>. Bạn còn nhận danh sách tag của job là <code>jobTags</code> và <code>refProtected</code> (<code>true</code> nếu nhánh hoặc Git tag đang chạy được bảo vệ).</p><p>Runner <em>i</em> được phép nhận job khi và chỉ khi đủ cả bốn điều kiện:</p><ul><li><code>isPaused[i]</code> là <code>false</code>.</li><li>Nếu <code>isProtected[i]</code> là <code>true</code> thì <code>refProtected</code> cũng phải là <code>true</code>. (Runner không bật protected vẫn chạy được trên cả nhánh bảo vệ lẫn nhánh thường.)</li><li>Nếu <code>jobTags</code> rỗng thì <code>runUntagged[i]</code> phải là <code>true</code>.</li><li>Nếu <code>jobTags</code> không rỗng thì <code>runnerTags[i]</code> phải có <strong>đủ mọi</strong> tag trong <code>jobTags</code> (runner thừa tag vẫn hợp lệ, và <code>runUntagged[i]</code> không chặn job có tag).</li></ul><p>Trả về tên các runner hợp lệ theo đúng thứ tự ban đầu trong <code>runnerNames</code>.</p>',
    yc: [
      ['If <code>runnerNames</code> is empty or no runner qualifies, return <code>[]</code>.', 'Nếu <code>runnerNames</code> rỗng hoặc không có runner nào hợp lệ, trả về <code>[]</code>.'],
      ['Tag comparisons are exact and case-sensitive; duplicate tags in <code>jobTags</code> or <code>runnerTags[i]</code> have no extra effect.', 'So sánh tag phân biệt hoa thường; tag ghi lặp trong <code>jobTags</code> hoặc <code>runnerTags[i]</code> không gây thêm điều kiện.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Check the gates for each runner in order: first skip paused runners, then skip protected runners when <code>refProtected</code> is <code>false</code>.', 'Kiểm lần lượt từng cổng cho mỗi runner: bỏ runner đang tạm dừng, rồi bỏ runner protected khi <code>refProtected</code> là <code>false</code>.'],
      ['Handle <code>jobTags.length === 0</code> explicitly using <code>runUntagged[i]</code>. Otherwise put <code>runnerTags[i]</code> in a <code>Set</code> and verify that every tag in <code>jobTags</code> is in that set.', 'Tách riêng nhánh <code>jobTags.length === 0</code> để kiểm <code>runUntagged[i]</code>. Trường hợp khác thì đưa <code>runnerTags[i]</code> vào <code>Set</code> rồi kiểm mọi tag trong <code>jobTags</code> đều có mặt.'],
    ],
    loi: [
      ['Using OR (<code>some</code>) instead of AND (<code>every</code>) on <code>jobTags</code>: in GitLab a runner must carry every tag the job asks for.', 'Dùng HOẶC (<code>some</code>) thay vì VÀ (<code>every</code>) cho <code>jobTags</code>: trong GitLab runner phải có đủ mọi tag mà job yêu cầu.'],
      ['Forgetting to check <code>runUntagged[i]</code> when <code>jobTags</code> is empty, because an empty <code>every</code> check returns <code>true</code> by default.', 'Quên kiểm <code>runUntagged[i]</code> khi <code>jobTags</code> rỗng, vì kiểm <code>every</code> trên mảng rỗng mặc định trả về <code>true</code>.'],
      ['Checking <code>isProtected[i] !== refProtected</code>, which wrongly blocks unprotected runners from running jobs on <code>main</code>.', 'Kiểm <code>isProtected[i] !== refProtected</code>, khiến runner thường bị chặn oan trên nhánh bảo vệ như <code>main</code>.'],
    ],
    gt: [
      'When a CI job sits in pending with no logs during an incident or release, checking paused state, protected gates, untagged settings, and missing tags pinpoints the blocker in seconds without risking a blind tag removal.',
      'Khi một job CI đứng yên ở pending không có log giữa lúc trực hay phát hành, soát lần lượt tạm dừng, cổng protected, cờ nhận job trần và tag còn thiếu giúp tìm đúng nguyên nhân ngay mà không phải gỡ tag mò.',
    ],
    tns: [
      tn('protected runner', 'runner được bảo vệ'),
      tn('untagged job', 'job không gắn tag'),
    ],
    dau: '/** Returns names of runners eligible to pick up the job, in original order */\nfunction eligibleRunners(runnerNames, runnerTags, runUntagged, isProtected, isPaused, jobTags, refProtected) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function eligibleRunners(runnerNames, runnerTags, runUntagged, isProtected, isPaused, jobTags, refProtected) {\n  const result = [];\n  for (let i = 0; i < runnerNames.length; i++) {\n    if (isPaused[i]) continue;\n    if (isProtected[i] && !refProtected) continue;\n    if (jobTags.length === 0) {\n      if (!runUntagged[i]) continue;\n    } else {\n      const owned = new Set(runnerTags[i]);\n      let hasAll = true;\n      for (let j = 0; j < jobTags.length; j++) {\n        if (!owned.has(jobTags[j])) {\n          hasAll = false;\n          break;\n        }\n      }\n      if (!hasAll) continue;\n    }\n    result.push(runnerNames[i]);\n  }\n  return result;\n}\n',
    cases: [
      {
        args: [
          ['jgc-lab-mac', 'team-docker', 'prod-deploy'],
          [['jgc-lab'], ['linux', 'docker'], ['deploy-prod']],
          [false, true, false],
          [false, false, true],
          [false, false, false],
          ['jgc-lab'],
          false,
        ],
      },
      {
        args: [
          ['jgc-lab-mac', 'team-docker', 'prod-deploy'],
          [['jgc-lab'], ['linux', 'docker'], ['deploy-prod']],
          [false, true, false],
          [false, false, true],
          [false, false, false],
          [],
          false,
        ],
      },
      {
        args: [
          ['jgc-lab-mac', 'team-docker', 'prod-deploy'],
          [['jgc-lab'], ['linux', 'docker'], ['deploy-prod']],
          [false, true, false],
          [false, false, true],
          [false, false, false],
          ['deploy-prod'],
          false,
        ],
      },
      {
        args: [
          ['staging-runner', 'prod-deploy'],
          [['deploy-prod', 'linux'], ['deploy-prod']],
          [false, false],
          [false, true],
          [false, false],
          ['deploy-prod'],
          true,
        ],
        an: true,
      },
      {
        args: [
          ['team-docker', 'ml-box', 'paused-gpu', 'case-gpu'],
          [['linux', 'docker'], ['linux', 'docker', 'gpu'], ['docker', 'gpu'], ['Docker', 'gpu']],
          [true, false, true, true],
          [false, false, false, false],
          [false, false, true, false],
          ['docker', 'gpu'],
          false,
        ],
        an: true,
      },
      {
        args: [[], [], [], [], [], ['jgc-lab'], true],
        an: true,
      },
      {
        args: [
          ['prot-untagged', 'paused-untagged', 'tagged-only'],
          [['ops'], ['ops'], ['ops']],
          [true, true, false],
          [true, false, false],
          [false, true, false],
          [],
          true,
        ],
        an: true,
      },
      {
        args: [
          ['docker-a', 'docker-b'],
          [['docker', 'linux'], ['linux']],
          [false, true],
          [false, false],
          [false, false],
          ['docker', 'docker'],
          false,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses OR instead of AND for job tags', 'Dùng HOẶC thay vì VÀ cho danh sách tag của job'],
        ma: 'function eligibleRunners(runnerNames, runnerTags, runUntagged, isProtected, isPaused, jobTags, refProtected) {\n  const out = [];\n  for (let i = 0; i < runnerNames.length; i++) {\n    if (isPaused[i]) continue;\n    if (isProtected[i] && !refProtected) continue;\n    if (jobTags.length === 0) {\n      if (!runUntagged[i]) continue;\n    } else if (!jobTags.some((t) => runnerTags[i].includes(t))) {\n      continue;\n    }\n    out.push(runnerNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Forgets runUntagged check when jobTags is empty', 'Quên kiểm runUntagged khi jobTags rỗng'],
        ma: 'function eligibleRunners(runnerNames, runnerTags, runUntagged, isProtected, isPaused, jobTags, refProtected) {\n  const out = [];\n  for (let i = 0; i < runnerNames.length; i++) {\n    if (isPaused[i]) continue;\n    if (isProtected[i] && !refProtected) continue;\n    if (jobTags.every((t) => runnerTags[i].includes(t))) out.push(runnerNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Blocks unprotected runners on protected refs', 'Chặn runner không bật protected khi chạy trên nhánh bảo vệ'],
        ma: 'function eligibleRunners(runnerNames, runnerTags, runUntagged, isProtected, isPaused, jobTags, refProtected) {\n  const out = [];\n  for (let i = 0; i < runnerNames.length; i++) {\n    if (isPaused[i]) continue;\n    if (isProtected[i] !== refProtected) continue;\n    if (jobTags.length === 0) {\n      if (!runUntagged[i]) continue;\n    } else if (!jobTags.every((t) => runnerTags[i].includes(t))) {\n      continue;\n    }\n    out.push(runnerNames[i]);\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Fair usage vs. FIFO runner queue',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'scheduleRunnerQueue',
    kieu: '(string[] jobIds, string[] projects, int slots, bool fairUsage) -> string[]',
    kn: ['queue simulation', 'tie-breaking'],
    en: '<p>In GitLab, instance (shared) runners use a <strong>fair-usage</strong> queue so one busy project does not block everyone else, whereas group and project runners use <strong>FIFO</strong> (first in, first out). This is a simplified round-based model matching the lesson\'s queue simulation: it assumes every job takes 1 equal round, ignores tags and priorities, and resets active seats at the start of each round.</p><p>Waiting jobs arrive in order, given by parallel arrays <code>jobIds</code> and <code>projects</code> (same length). The runner has <code>slots</code> parallel seats (<code>slots &gt;= 1</code>). While waiting jobs remain, the runner fills up to <code>slots</code> seats for the current round one seat at a time:</p><ul><li>If <code>fairUsage</code> is <code>false</code> (FIFO): pick the earliest waiting job still in the queue.</li><li>If <code>fairUsage</code> is <code>true</code> (fair usage): pick the waiting job whose project currently has the <strong>fewest</strong> jobs already placed in the <strong>current round</strong>. If several waiting jobs tie for the fewest active jobs in this round, pick the one that arrived <strong>earliest</strong> (smallest original index).</li></ul><p>Once a round is full (or no waiting jobs remain), all jobs in that round finish together, every project\'s active count resets to <code>0</code>, and the next round starts. Return the list of <code>jobIds</code> in the exact order they are assigned to seats.</p>',
    vi: '<p>Trong GitLab, instance runner (dùng chung) xếp việc theo hàng đợi <strong>fair usage</strong> (chia công bằng) để một project đẩy nhiều job không chặn hết các project khác, còn group và project runner dùng <strong>FIFO</strong> (vào trước ra trước). Đây là mô hình rút gọn theo từng nhịp giống mô phỏng trong bài học: giả định mọi job dài đúng 1 nhịp như nhau, bỏ qua tag và độ ưu tiên, và đặt lại số chỗ đang chạy về 0 khi sang nhịp mới.</p><p>Các job đang chờ xếp theo thứ tự tới trong hai mảng song song <code>jobIds</code> và <code>projects</code> (cùng độ dài). Runner có <code>slots</code> chỗ chạy song song (<code>slots &gt;= 1</code>). Khi còn job chờ, runner điền tối đa <code>slots</code> chỗ cho nhịp hiện tại, mỗi lần một chỗ:</p><ul><li>Nếu <code>fairUsage</code> là <code>false</code> (FIFO): lấy job chờ đứng sớm nhất còn lại trong hàng.</li><li>Nếu <code>fairUsage</code> là <code>true</code> (fair usage): lấy job chờ thuộc project hiện đang có <strong>ít job nhất</strong> trong <strong>nhịp hiện tại</strong>. Nếu nhiều job chờ hoà nhau ở mức ít nhất này, lấy job vào hàng <strong>sớm nhất</strong> (chỉ số gốc nhỏ nhất).</li></ul><p>Khi nhịp đã đủ chỗ (hoặc hết job chờ), mọi job trong nhịp đó chạy xong cùng lúc, bộ đếm đang chạy của mọi project về <code>0</code>, rồi bắt đầu nhịp kế tiếp. Trả về danh sách <code>jobIds</code> theo đúng thứ tự được xếp vào chỗ chạy.</p>',
    yc: [
      ['If <code>jobIds</code> is empty, return <code>[]</code>.', 'Nếu <code>jobIds</code> rỗng, trả về <code>[]</code>.'],
      ['<code>slots</code> is at least <code>1</code> and may be larger than <code>jobIds.length</code>.', '<code>slots</code> ít nhất là <code>1</code> và có thể lớn hơn <code>jobIds.length</code>.'],
      ['When <code>fairUsage</code> is <code>true</code>, count only jobs already placed in the <strong>current round</strong>, not jobs from earlier rounds.', 'Khi <code>fairUsage</code> là <code>true</code>, chỉ đếm số job đã xếp trong <strong>nhịp hiện tại</strong>, không cộng dồn các nhịp trước.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Keep a boolean array <code>done</code> of length <code>n</code> (or a copy of remaining indices) so you never mutate the input arrays.', 'Dùng một mảng boolean <code>done</code> dài <code>n</code> (hoặc bản sao danh sách chỉ số còn lại) để không sửa mảng đầu vào.'],
      ['At the start of each round, create a fresh <code>activeCount</code> map for projects in this round. Repeat up to <code>slots</code> times: scan remaining jobs in index order and keep the first index with the smallest <code>activeCount</code> for its project.', 'Đầu mỗi nhịp, tạo một bản đồ <code>activeCount</code> mới cho nhịp đó. Lặp tối đa <code>slots</code> lần: quét các job chưa chạy theo thứ tự chỉ số và giữ chỉ số đầu tiên có <code>activeCount</code> nhỏ nhất.'],
    ],
    loi: [
      ['Tracking total scheduled jobs across all rounds instead of resetting counts each round: GitLab fair usage looks at currently running jobs, not history.', 'Cộng dồn tổng số job đã chạy qua mọi nhịp thay vì đặt lại mỗi nhịp: fair usage của GitLab xét số job đang chạy hiện tại, không xét lịch sử.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> when scanning for the smallest active count, which picks the latest waiting job instead of the earliest on ties.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> khi tìm mức đếm nhỏ nhất, khiến khi hoà lại chọn job vào sau thay vì job vào trước.'],
      ['Returning FIFO order even when <code>fairUsage</code> is <code>true</code>.', 'Trả về thứ tự FIFO kể cả khi <code>fairUsage</code> là <code>true</code>.'],
    ],
    gt: [
      'When a shared group runner backs up behind one team\'s large matrix pipeline, knowing the difference between FIFO and fair-usage queuing tells you whether to add capacity or give noisy teams a dedicated runner.',
      'Khi một group runner dùng chung bị nghẽn sau pipeline matrix đông job của một đội, hiểu sự khác nhau giữa FIFO và fair usage giúp bạn biết nên mở thêm chỗ chạy hay tách runner riêng cho đội tải nặng.',
    ],
    tns: [
      tn('fair usage queue', 'hàng đợi chia công bằng'),
      tn('FIFO', 'vào trước ra trước'),
    ],
    dau: '/** Returns jobIds in the order they are assigned to runner seats */\nfunction scheduleRunnerQueue(jobIds, projects, slots, fairUsage) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function scheduleRunnerQueue(jobIds, projects, slots, fairUsage) {\n  const n = jobIds.length;\n  if (n === 0) return [];\n  if (!fairUsage) return jobIds.slice();\n  const taken = new Array(n).fill(false);\n  const order = [];\n  let remaining = n;\n  while (remaining > 0) {\n    const active = new Map();\n    const seats = Math.min(slots, remaining);\n    for (let s = 0; s < seats; s++) {\n      let bestIdx = -1;\n      let bestCount = Infinity;\n      for (let i = 0; i < n; i++) {\n        if (taken[i]) continue;\n        const count = active.get(projects[i]) || 0;\n        if (count < bestCount) {\n          bestCount = count;\n          bestIdx = i;\n        }\n      }\n      taken[bestIdx] = true;\n      remaining--;\n      active.set(projects[bestIdx], bestCount + 1);\n      order.push(jobIds[bestIdx]);\n    }\n  }\n  return order;\n}\n',
    cases: [
      {
        args: [
          ['lf-1', 'lf-2', 'lf-3', 'lf-4', 'lf-5', 'api-1', 'web-1'],
          ['labflow', 'labflow', 'labflow', 'labflow', 'labflow', 'bookings', 'portal'],
          2,
          true,
        ],
      },
      {
        args: [
          ['lf-1', 'lf-2', 'lf-3', 'lf-4', 'lf-5', 'api-1', 'web-1'],
          ['labflow', 'labflow', 'labflow', 'labflow', 'labflow', 'bookings', 'portal'],
          2,
          false,
        ],
      },
      {
        args: [
          ['lf-1', 'lf-2', 'api-1', 'api-2', 'doc-1'],
          ['labflow', 'labflow', 'bookings', 'bookings', 'docs'],
          2,
          true,
        ],
      },
      {
        args: [[], [], 2, true],
        an: true,
      },
      {
        args: [
          ['lf-1', 'lf-2', 'api-1', 'web-1'],
          ['labflow', 'labflow', 'bookings', 'portal'],
          1,
          true,
        ],
        an: true,
      },
      {
        args: [
          ['lf-1', 'lf-2', 'lf-3', 'api-1', 'api-2', 'doc-1'],
          ['labflow', 'labflow', 'labflow', 'bookings', 'bookings', 'docs'],
          4,
          true,
        ],
        an: true,
      },
      {
        args: [
          ['lf-1', 'lf-2', 'api-1', 'api-2'],
          ['labflow', 'labflow', 'bookings', 'bookings'],
          10,
          true,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Always uses FIFO and ignores fairUsage', 'Luôn chạy theo FIFO và bỏ qua fairUsage'],
        ma: 'function scheduleRunnerQueue(jobIds, projects, slots, fairUsage) {\n  return jobIds.slice();\n}\n',
      },
      {
        ten: ['Counts total historical jobs instead of active jobs in the current round', 'Đếm tổng số job đã chạy qua mọi nhịp thay vì chỉ nhịp hiện tại'],
        ma: 'function scheduleRunnerQueue(jobIds, projects, slots, fairUsage) {\n  const n = jobIds.length;\n  if (!fairUsage) return jobIds.slice();\n  const taken = new Array(n).fill(false);\n  const total = new Map();\n  const order = [];\n  for (let k = 0; k < n; k++) {\n    let bestIdx = -1;\n    let bestCount = Infinity;\n    for (let i = 0; i < n; i++) {\n      if (taken[i]) continue;\n      const c = total.get(projects[i]) || 0;\n      if (c < bestCount) {\n        bestCount = c;\n        bestIdx = i;\n      }\n    }\n    taken[bestIdx] = true;\n    total.set(projects[bestIdx], bestCount + 1);\n    order.push(jobIds[bestIdx]);\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Uses <= on tie so later waiting jobs win', 'Dùng <= khi hoà khiến job vào sau thắng'],
        ma: 'function scheduleRunnerQueue(jobIds, projects, slots, fairUsage) {\n  const n = jobIds.length;\n  if (!fairUsage) return jobIds.slice();\n  const taken = new Array(n).fill(false);\n  const order = [];\n  let remaining = n;\n  while (remaining > 0) {\n    const active = new Map();\n    const seats = Math.min(slots, remaining);\n    for (let s = 0; s < seats; s++) {\n      let bestIdx = -1;\n      let bestCount = Infinity;\n      for (let i = 0; i < n; i++) {\n        if (taken[i]) continue;\n        const count = active.get(projects[i]) || 0;\n        if (count <= bestCount) {\n          bestCount = count;\n          bestIdx = i;\n        }\n      }\n      taken[bestIdx] = true;\n      remaining--;\n      active.set(projects[bestIdx], bestCount + 1);\n      order.push(jobIds[bestIdx]);\n    }\n  }\n  return order;\n}\n',
      },
    ],
  }),
]);
