/** JGC 9.1 — pipeline gốc trên GitHub Actions: rà tiêu chí nghiệm thu T1–T9 và mô phỏng luật chạy job. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-9-1-ban-goc', '9.1 Reference pipeline on GitHub Actions', [
  bai({
    ten: 'Which port criteria still lack proof?', kho: 'EASY', phut: 10, ham: 'unverifiedPortCriteria',
    kieu: '(string[] criteriaIds, string[] expected, string[] reportedIds, string[] observed, string[] evidences) -> string[]',
    kn: ['hash map', 'data validation', 'preserving order'],
    en: '<p>Before cutting LabFlow over from GitHub Actions to Jenkins or GitLab CI, the team defines acceptance criteria (such as <code>T1</code> through <code>T9</code>). A green build is not enough: each criterion must match its expected behavior <strong>and</strong> include non-empty proof (such as a run link or screenshot).</p><p>Given parallel lists <code>criteriaIds</code> and <code>expected</code> describing all required checks, plus parallel report lists <code>reportedIds</code>, <code>observed</code>, and <code>evidences</code> from test runs, return the IDs of every criterion that is <strong>not yet verified</strong>. This is a simplified model of a port acceptance check; in real migrations, another engineer also inspects each evidence link to confirm it proves the claim.</p>',
    vi: '<p>Trước khi chuyển LabFlow từ GitHub Actions sang Jenkins hoặc GitLab CI, đội chốt một bộ tiêu chí nghiệm thu (như <code>T1</code> tới <code>T9</code>). Một lượt chạy xanh là chưa đủ: mỗi tiêu chí phải khớp hành vi mong đợi <strong>và</strong> kèm bằng chứng không rỗng (như link lượt chạy hoặc ảnh chụp).</p><p>Cho hai mảng song song <code>criteriaIds</code> và <code>expected</code> mô tả các tiêu chí bắt buộc, cùng ba mảng song song <code>reportedIds</code>, <code>observed</code> và <code>evidences</code> ghi lại các lượt thử, hãy trả về mã của mọi tiêu chí <strong>chưa đạt nghiệm thu</strong>. Đây là mô hình rút gọn của bước nghiệm thu port; khi chuyển thật, một kỹ sư khác còn phải mở từng bằng chứng để xem nó có chứng minh đúng điều ghi không.</p>',
    yc: [
      ['<code>criteriaIds</code> and <code>expected</code> have the same length and <code>criteriaIds</code> contains unique IDs. If <code>criteriaIds</code> is empty, return <code>[]</code>.', '<code>criteriaIds</code> và <code>expected</code> có cùng độ dài và các mã trong <code>criteriaIds</code> không trùng nhau. Nếu <code>criteriaIds</code> rỗng, trả về <code>[]</code>.'],
      ['<code>reportedIds</code>, <code>observed</code>, and <code>evidences</code> have the same length (which may be 0). Ignore any entry whose ID is not in <code>criteriaIds</code>.', '<code>reportedIds</code>, <code>observed</code> và <code>evidences</code> có cùng độ dài (có thể bằng 0). Bỏ qua mọi dòng có mã không nằm trong <code>criteriaIds</code>.'],
      ['If the same criterion ID appears more than once in <code>reportedIds</code> (for example, after fixing a bug and re-running), the <strong>last</strong> entry overrides earlier ones.', 'Nếu cùng một mã tiêu chí xuất hiện nhiều lần trong <code>reportedIds</code> (ví dụ sau khi sửa lỗi và thử lại), dòng <strong>cuối cùng</strong> sẽ đè lên các dòng trước.'],
      ['A criterion is verified if and only if its latest report entry exists, <code>observed</code> equals <code>expected</code> (exact match), and <code>evidence</code> still has at least one character after trimming whitespace.', 'Một tiêu chí được coi là đạt khi và chỉ khi có dòng báo cáo mới nhất, <code>observed</code> khớp chính xác <code>expected</code>, và <code>evidence</code> vẫn còn ít nhất một ký tự sau khi cắt khoảng trắng ở hai đầu.'],
      ['Return the unverified IDs in the same order they appear in <code>criteriaIds</code>.', 'Trả về các mã chưa đạt theo đúng thứ tự xuất hiện trong <code>criteriaIds</code>.'],
    ],
    goiY: [
      ['Build a map from each ID in <code>reportedIds</code> to its latest <code>{ observed, evidence }</code> by scanning from left to right and overwriting previous entries.', 'Dựng một bảng tra từ mỗi mã trong <code>reportedIds</code> sang <code>{ observed, evidence }</code> mới nhất bằng cách duyệt từ trái sang phải và ghi đè các lần trước.'],
      ['Walk through <code>criteriaIds</code> in order and collect every ID that is missing from the map, has <code>entry.observed !== expected[i]</code>, or has <code>entry.evidence.trim().length === 0</code>.', 'Duyệt <code>criteriaIds</code> theo thứ tự và gom những mã không có trong bảng tra, có <code>entry.observed !== expected[i]</code>, hoặc có <code>entry.evidence.trim().length === 0</code>.'],
    ],
    loi: [
      ['Accepting a criterion whose <code>observed</code> matches <code>expected</code> even when <code>evidence</code> is empty or only spaces.', 'Cho đạt một tiêu chí có <code>observed</code> khớp <code>expected</code> dù <code>evidence</code> rỗng hoặc toàn dấu cách.'],
      ['Keeping the first report entry instead of the last when a check was re-run after a fix or regression.', 'Giữ dòng báo cáo đầu tiên thay vì dòng cuối cùng khi một tiêu chí được thử lại sau khi sửa hoặc bị hỏng ngược.'],
      ['Looping over <code>reportedIds</code> instead of <code>criteriaIds</code>, which misses untested criteria and breaks the required output order.', 'Duyệt theo <code>reportedIds</code> thay vì <code>criteriaIds</code>, làm sót tiêu chí chưa thử và sai thứ tự kết quả.'],
    ],
    gt: [
      'Use this check during a platform cutover review so an untested gate or a missing run link cannot slip past a "looks green" sign-off.',
      'Dùng phép soát này khi rà nghiệm thu trước lúc đổi nền CI để không bỏ lọt cửa chặn chưa thử hoặc thiếu link bằng chứng chỉ vì thấy pipeline xanh.',
    ],
    tns: [tn('acceptance criteria', 'tiêu chí nghiệm thu'), tn('reference pipeline', 'pipeline gốc')],
    dau: '/** Returns criterion IDs in criteriaIds order that are not verified with matching outcome and non-blank evidence */\nfunction unverifiedPortCriteria(criteriaIds, expected, reportedIds, observed, evidences) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function unverifiedPortCriteria(criteriaIds, expected, reportedIds, observed, evidences) {\n  const latest = new Map();\n  for (let i = 0; i < reportedIds.length; i++) {\n    latest.set(reportedIds[i], { obs: observed[i], ev: evidences[i] });\n  }\n  const missing = [];\n  for (let i = 0; i < criteriaIds.length; i++) {\n    const id = criteriaIds[i];\n    const rec = latest.get(id);\n    if (!rec || rec.obs !== expected[i] || rec.ev.trim().length === 0) {\n      missing.push(id);\n    }\n  }\n  return missing;\n}\n',
    cases: [
      {
        args: [
          ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
          ['test-only', 'blocked', 'await-approval', 'unchanged', 'blocked', 'rollback-and-red'],
          ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
          ['test-only', 'blocked', 'await-approval', 'unchanged', 'blocked', 'red-no-rollback'],
          ['run/101', 'merge-locked.png', 'run/102+image', '', 'run/103-scan', 'deploy-log-104'],
        ],
      },
      {
        args: [
          ['T1', 'T6', 'T7'],
          ['test-only', 'rollback-and-red', 'serialized'],
          ['T1', 'T6', 'T6', 'T7'],
          ['test-only', 'red-no-rollback', 'rollback-and-red', 'serialized'],
          ['run/201', 'log-old', 'log-fixed', 'run/202+203'],
        ],
      },
      {
        args: [
          ['T7', 'T8', 'T9'],
          ['serialized', 'no-key-leak', 'clean-logs'],
          ['T9', 'T99'],
          ['clean-logs', 'extra'],
          ['log-grep-ok', 'note'],
        ],
      },
      { args: [[], [], ['T1'], ['test-only'], ['run/1']], an: true },
      { args: [['T1', 'T2'], ['test-only', 'blocked'], [], [], []], an: true },
      {
        args: [
          ['T3', 'T4', 'T8'],
          ['await-approval', 'unchanged', 'no-key-leak'],
          ['T3', 'T4', 'T8', 'T3'],
          ['await-approval', 'unchanged', 'no-key-leak', 'deployed-without-gate'],
          ['run/301', '   \t ', 'run/302', 'run/303'],
        ],
        an: true,
      },
      {
        args: [
          ['T1', 'T2', 'T5', 'T9'],
          ['test-only', 'blocked', 'blocked', 'clean-logs'],
          ['T9', 'T5', 'T2', 'T1', 'T0'],
          ['clean-logs', 'Blocked', 'blocked', 'test-only', 'ok'],
          ['grep-0', 'run/401', '  img-ok  ', 'run/400', 'extra'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores empty evidence when observed matches expected', 'Bỏ qua kiểm tra bằng chứng rỗng khi observed khớp expected'],
        ma: 'function unverifiedPortCriteria(criteriaIds, expected, reportedIds, observed, evidences) {\n  const latest = new Map();\n  for (let i = 0; i < reportedIds.length; i++) latest.set(reportedIds[i], observed[i]);\n  return criteriaIds.filter((id, i) => latest.get(id) !== expected[i]);\n}\n',
      },
      {
        ten: ['Does not trim whitespace on evidence', 'Không cắt khoảng trắng ở chuỗi bằng chứng'],
        ma: 'function unverifiedPortCriteria(criteriaIds, expected, reportedIds, observed, evidences) {\n  const latest = new Map();\n  for (let i = 0; i < reportedIds.length; i++) latest.set(reportedIds[i], { obs: observed[i], ev: evidences[i] });\n  return criteriaIds.filter((id, i) => {\n    const r = latest.get(id);\n    return !r || r.obs !== expected[i] || r.ev.length === 0;\n  });\n}\n',
      },
      {
        ten: ['Keeps the first report entry instead of the latest re-run', 'Giữ dòng báo cáo đầu tiên thay vì lần thử lại mới nhất'],
        ma: 'function unverifiedPortCriteria(criteriaIds, expected, reportedIds, observed, evidences) {\n  const first = new Map();\n  for (let i = 0; i < reportedIds.length; i++) {\n    if (!first.has(reportedIds[i])) first.set(reportedIds[i], { obs: observed[i], ev: evidences[i] });\n  }\n  return criteriaIds.filter((id, i) => {\n    const r = first.get(id);\n    return !r || r.obs !== expected[i] || r.ev.trim().length === 0;\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Trace every job in the reference workflow', kho: 'MEDIUM', phut: 16, ham: 'simulateReferenceRun',
    kieu: '(string event, string branch, string[] jobs, string[][] needs, string[] gates, string[] failingJobs, bool approved) -> string[]',
    kn: ['DAG traversal', 'memoization', 'workflow gating'],
    en: '<p>LabFlow’s reference GitHub Actions workflow (<code>release.yml</code>) runs <code>test</code>, <code>build</code>, <code>scan</code>, and <code>deploy</code> under four rules: triggers on <code>pull_request</code> or <code>push</code> targeting <code>main</code>, job dependencies via <code>needs</code>, a <code>push</code>-only condition on image building, and manual approval on the <code>production</code> environment.</p><p>Write a simulator for any acyclic job list under this simplified model of GitHub Actions (omitting matrix expansion, custom <code>always()</code>/<code>failure()</code> overrides, concurrency queues, and timeouts). Given <code>event</code>, <code>branch</code>, parallel job definitions <code>jobs</code>, <code>needs</code>, and <code>gates</code>, plus <code>failingJobs</code> and <code>approved</code>, return each job’s final status (<code>"ok"</code>, <code>"failed"</code>, <code>"skipped"</code>, or <code>"rejected"</code>) in the same order as <code>jobs</code>, or <code>[]</code> if no run is created.</p><ul><li><strong>Trigger rule:</strong> a run is created only when <code>event</code> is <code>"pull_request"</code> or <code>"push"</code> <strong>and</strong> <code>branch</code> is <code>"main"</code>. Otherwise return <code>[]</code>.</li></ul><p>Evaluate each job <em>i</em> by checking these rules in order:</p><ul><li>If any upstream job in <code>needs[i]</code> does not finish as <code>"ok"</code> (whether it is <code>"failed"</code>, <code>"skipped"</code>, or <code>"rejected"</code>), job <em>i</em> is <code>"skipped"</code>.</li><li>Else if <code>gates[i]</code> is <code>"push"</code> or <code>"push+approval"</code> and <code>event !== "push"</code>, job <em>i</em> is <code>"skipped"</code>.</li><li>Else if <code>gates[i]</code> is <code>"approval"</code> or <code>"push+approval"</code> and <code>approved</code> is <code>false</code>, job <em>i</em> is <code>"rejected"</code>.</li><li>Else if <code>jobs[i]</code> is in <code>failingJobs</code>, job <em>i</em> is <code>"failed"</code>; otherwise it is <code>"ok"</code>.</li></ul><p>Note: <code>"rejected"</code> is a simplified label in this model. On real GitHub Actions, a job rejected by a reviewer concludes as <code>failure</code> and turns the run red; a job that nobody has reviewed yet stays <code>waiting</code> and only fails after 30 days. Here, <code>approved = false</code> means a reviewer has already rejected the deployment.</p>',
    vi: '<p>Workflow gốc trên GitHub Actions của LabFlow (<code>release.yml</code>) chạy <code>test</code>, <code>build</code>, <code>scan</code> và <code>deploy</code> theo bốn luật: chỉ kích hoạt khi có <code>pull_request</code> hoặc <code>push</code> vào nhánh <code>main</code>, thứ tự phụ thuộc qua <code>needs</code>, điều kiện chỉ chạy khi <code>push</code> ở bước dựng ảnh, và cổng duyệt tay của môi trường <code>production</code>.</p><p>Hãy viết bộ mô phỏng cho một danh sách job không có chu trình theo mô hình rút gọn này của GitHub Actions (bỏ qua ma trận, các ngoại lệ <code>always()</code>/<code>failure()</code>, hàng đợi concurrency và thời hạn). Cho <code>event</code>, <code>branch</code>, các mảng song song <code>jobs</code>, <code>needs</code>, <code>gates</code>, cùng <code>failingJobs</code> và <code>approved</code>, hãy trả về trạng thái cuối của từng job (<code>"ok"</code>, <code>"failed"</code>, <code>"skipped"</code> hoặc <code>"rejected"</code>) theo đúng thứ tự của <code>jobs</code>, hoặc <code>[]</code> nếu không tạo lượt chạy nào.</p><ul><li><strong>Luật kích hoạt:</strong> chỉ tạo lượt chạy khi <code>event</code> là <code>"pull_request"</code> hoặc <code>"push"</code> <strong>và</strong> <code>branch</code> là <code>"main"</code>. Ngược lại trả về <code>[]</code>.</li></ul><p>Với mỗi job <em>i</em>, xét các luật sau theo đúng thứ tự:</p><ul><li>Nếu có bất kỳ job đầu nguồn nào trong <code>needs[i]</code> không kết thúc ở trạng thái <code>"ok"</code> (dù là <code>"failed"</code>, <code>"skipped"</code> hay <code>"rejected"</code>), job <em>i</em> là <code>"skipped"</code>.</li><li>Ngược lại, nếu <code>gates[i]</code> là <code>"push"</code> hoặc <code>"push+approval"</code> mà <code>event !== "push"</code>, job <em>i</em> là <code>"skipped"</code>.</li><li>Ngược lại, nếu <code>gates[i]</code> là <code>"approval"</code> hoặc <code>"push+approval"</code> mà <code>approved</code> là <code>false</code>, job <em>i</em> là <code>"rejected"</code>.</li><li>Ngược lại, nếu <code>jobs[i]</code> nằm trong <code>failingJobs</code> thì là <code>"failed"</code>; không thì là <code>"ok"</code>.</li></ul><p>Lưu ý: <code>"rejected"</code> là nhãn rút gọn trong mô hình này. Trên GitHub Actions thật, job bị người duyệt từ chối được tính là thất bại (<code>failure</code>) và làm lượt chạy đỏ; job chưa ai duyệt thì ở trạng thái chờ (<code>waiting</code>), quá 30 ngày mới thất bại. Ở đây, <code>approved = false</code> nghĩa là người duyệt đã từ chối.</p>',
    yc: [
      ['<code>jobs</code>, <code>needs</code>, and <code>gates</code> have the same length. Job names in <code>jobs</code> are unique; if <code>jobs</code> is empty, return <code>[]</code>.', '<code>jobs</code>, <code>needs</code> và <code>gates</code> có cùng độ dài. Tên các job trong <code>jobs</code> không trùng nhau; nếu <code>jobs</code> rỗng, trả về <code>[]</code>.'],
      ['<code>jobs</code> is <strong>not</strong> guaranteed to be in dependency order — a downstream job may appear earlier in <code>jobs</code> than a job in its <code>needs</code> list.', '<code>jobs</code> <strong>không</strong> chắc đã sắp theo thứ tự phụ thuộc — một job phía sau có thể đứng trước job mà nó chờ trong <code>needs</code>.'],
      ['Every name in <code>needs[i]</code> exists in <code>jobs</code>, and the dependency graph is acyclic. Each <code>gates[i]</code> is one of <code>""</code>, <code>"push"</code>, <code>"approval"</code>, or <code>"push+approval"</code>.', 'Mọi tên trong <code>needs[i]</code> đều có trong <code>jobs</code> và đồ thị phụ thuộc không có chu trình. Mỗi <code>gates[i]</code> nhận một trong bốn giá trị <code>""</code>, <code>"push"</code>, <code>"approval"</code> hoặc <code>"push+approval"</code>.'],
      ['<code>failingJobs</code> may contain duplicates or names not in <code>jobs</code>; ignore unknown names.', '<code>failingJobs</code> có thể có tên trùng hoặc tên không nằm trong <code>jobs</code>; hãy bỏ qua tên lạ.'],
    ],
    goiY: [
      ['First check the workflow trigger: if <code>(event !== "pull_request" &amp;&amp; event !== "push") || branch !== "main"</code>, return <code>[]</code> right away.', 'Kiểm tra luật kích hoạt trước: nếu <code>(event !== "pull_request" &amp;&amp; event !== "push") || branch !== "main"</code> thì trả về <code>[]</code> ngay.'],
      ['Map each job name to its index, then write a memoized helper <code>statusOf(name)</code> that resolves every dependency in <code>needs[i]</code> first before checking the job’s own gates.', 'Ánh xạ mỗi tên job sang chỉ số của nó, rồi viết hàm có ghi nhớ <code>statusOf(name)</code> để tính xong mọi job trong <code>needs[i]</code> trước khi xét cổng của chính job đó.'],
      ['Check <code>"push"</code> before <code>"approval"</code> so a job with <code>"push+approval"</code> is <code>"skipped"</code> on a pull request instead of being marked <code>"rejected"</code>.', 'Kiểm điều kiện <code>"push"</code> trước <code>"approval"</code> để job có <code>"push+approval"</code> bị <code>"skipped"</code> trên pull request chứ không báo <code>"rejected"</code>.'],
    ],
    loi: [
      ['Looping through <code>jobs</code> once from 0 to <code>n - 1</code>: when a YAML file lists <code>deploy</code> above <code>scan</code>, reading <code>status["scan"]</code> before it is computed gives the wrong answer.', 'Duyệt một vòng từ 0 tới <code>n - 1</code>: khi tệp YAML viết <code>deploy</code> phía trên <code>scan</code>, đọc <code>status["scan"]</code> trước lúc tính sẽ ra sai.'],
      ['Skipping downstream jobs only when a dependency is <code>"failed"</code>, forgetting that <code>"skipped"</code> and <code>"rejected"</code> upstream jobs also skip everything waiting on them.', 'Chỉ bỏ qua job phía sau khi job đầu nguồn <code>"failed"</code>, quên rằng trạng thái <code>"skipped"</code> và <code>"rejected"</code> cũng kéo theo bỏ qua dây chuyền.'],
      ['Checking <code>approval</code> before <code>needs</code> or the <code>push</code> condition, which wrongly marks skipped PR or failed-scan deploys as <code>"rejected"</code>.', 'Xét duyệt tay trước <code>needs</code> hoặc điều kiện <code>push</code>, khiến lượt deploy vốn đã bị bỏ qua lại hiện thành <code>"rejected"</code>.'],
    ],
    gt: [
      'When porting a workflow to Jenkins or GitLab CI, compare this status matrix across pull requests, failed scans, and rejected approvals so silent cascading-skip bugs never open a path to production.',
      'Khi port pipeline sang Jenkins hay GitLab CI, hãy đối chiếu bảng trạng thái này qua các kịch bản PR, quét đỏ và từ chối duyệt để lỗi rơi bỏ qua dây chuyền không vô tình mở đường lên production.',
    ],
    tns: [tn('dependency graph', 'đồ thị phụ thuộc'), tn('cascading skip', 'bỏ qua dây chuyền'), tn('approval gate', 'cổng duyệt')],
    dau: '/** Returns final job statuses ("ok", "failed", "skipped", "rejected") in jobs order, or [] if not triggered */\nfunction simulateReferenceRun(event, branch, jobs, needs, gates, failingJobs, approved) {\n  // Write your solution here\n  return [];\n}\n',
    giai: "function simulateReferenceRun(event, branch, jobs, needs, gates, failingJobs, approved) {\n  if ((event !== 'pull_request' && event !== 'push') || branch !== 'main') return [];\n  if (jobs.length === 0) return [];\n  const indexOf = new Map();\n  for (let i = 0; i < jobs.length; i++) indexOf.set(jobs[i], i);\n  const failing = new Set(failingJobs);\n  const memo = new Map();\n  function resolve(name) {\n    if (memo.has(name)) return memo.get(name);\n    const i = indexOf.get(name);\n    const deps = needs[i];\n    let status;\n    if (deps.some((d) => resolve(d) !== 'ok')) {\n      status = 'skipped';\n    } else if ((gates[i] === 'push' || gates[i] === 'push+approval') && event !== 'push') {\n      status = 'skipped';\n    } else if ((gates[i] === 'approval' || gates[i] === 'push+approval') && !approved) {\n      status = 'rejected';\n    } else if (failing.has(name)) {\n      status = 'failed';\n    } else {\n      status = 'ok';\n    }\n    memo.set(name, status);\n    return status;\n  }\n  return jobs.map((name) => resolve(name));\n}\n",
    cases: [
      {
        args: [
          'pull_request', 'main',
          ['test', 'build', 'scan', 'deploy'],
          [[], ['test'], ['build'], ['scan']],
          ['', 'push', '', 'approval'],
          [], true,
        ],
      },
      {
        args: [
          'push', 'main',
          ['test', 'build', 'scan', 'deploy'],
          [[], ['test'], ['build'], ['scan']],
          ['', 'push', '', 'approval'],
          ['scan'], true,
        ],
      },
      {
        args: [
          'push', 'main',
          ['test', 'build', 'scan', 'deploy'],
          [[], ['test'], ['build'], ['scan']],
          ['', 'push', '', 'approval'],
          [], false,
        ],
      },
      {
        args: [
          'push', 'feature/room-filter',
          ['test', 'build'],
          [[], ['test']],
          ['', 'push'],
          [], true,
        ],
        an: true,
      },
      {
        args: [
          'schedule', 'main',
          ['test'],
          [[]],
          [''],
          [], true,
        ],
        an: true,
      },
      {
        args: ['push', 'main', [], [], [], [], true],
        an: true,
      },
      {
        args: [
          'push', 'main',
          ['notify', 'deploy', 'scan', 'build', 'test'],
          [['deploy'], ['scan'], ['build'], ['test'], []],
          ['', 'approval', '', 'push', ''],
          [], false,
        ],
        an: true,
      },
      {
        args: [
          'pull_request', 'main',
          ['publish', 'release', 'build', 'lint', 'test'],
          [['build'], ['lint'], ['lint', 'test'], [], []],
          ['', 'push+approval', '', '', ''],
          ['test', 'unknown-job', 'test'], false,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Evaluates jobs in array order without resolving dependencies first', 'Duyệt job một lượt theo thứ tự mảng mà không giải phụ thuộc trước'],
        ma: "function simulateReferenceRun(event, branch, jobs, needs, gates, failingJobs, approved) {\n  if ((event !== 'pull_request' && event !== 'push') || branch !== 'main') return [];\n  const failing = new Set(failingJobs);\n  const status = {};\n  for (let i = 0; i < jobs.length; i++) {\n    const name = jobs[i];\n    if (needs[i].some((d) => status[d] !== 'ok')) status[name] = 'skipped';\n    else if ((gates[i] === 'push' || gates[i] === 'push+approval') && event !== 'push') status[name] = 'skipped';\n    else if ((gates[i] === 'approval' || gates[i] === 'push+approval') && !approved) status[name] = 'rejected';\n    else status[name] = failing.has(name) ? 'failed' : 'ok';\n  }\n  return jobs.map((name) => status[name]);\n}\n",
      },
      {
        ten: ['Only skips when an upstream job failed, not when it was skipped or rejected', 'Chỉ bỏ qua khi job đầu nguồn failed, quên bỏ qua khi đầu nguồn skipped hoặc rejected'],
        ma: "function simulateReferenceRun(event, branch, jobs, needs, gates, failingJobs, approved) {\n  if ((event !== 'pull_request' && event !== 'push') || branch !== 'main') return [];\n  const indexOf = new Map(jobs.map((j, i) => [j, i]));\n  const failing = new Set(failingJobs);\n  const memo = new Map();\n  function resolve(name) {\n    if (memo.has(name)) return memo.get(name);\n    const i = indexOf.get(name);\n    let s;\n    if (needs[i].some((d) => resolve(d) === 'failed')) s = 'skipped';\n    else if ((gates[i] === 'push' || gates[i] === 'push+approval') && event !== 'push') s = 'skipped';\n    else if ((gates[i] === 'approval' || gates[i] === 'push+approval') && !approved) s = 'rejected';\n    else s = failing.has(name) ? 'failed' : 'ok';\n    memo.set(name, s);\n    return s;\n  }\n  return jobs.map(resolve);\n}\n",
      },
      {
        ten: ['Checks approval gate before push gate on push+approval jobs', 'Kiểm cổng duyệt tay trước điều kiện push trên job push+approval'],
        ma: "function simulateReferenceRun(event, branch, jobs, needs, gates, failingJobs, approved) {\n  if ((event !== 'pull_request' && event !== 'push') || branch !== 'main') return [];\n  const indexOf = new Map(jobs.map((j, i) => [j, i]));\n  const failing = new Set(failingJobs);\n  const memo = new Map();\n  function resolve(name) {\n    if (memo.has(name)) return memo.get(name);\n    const i = indexOf.get(name);\n    let s;\n    if (needs[i].some((d) => resolve(d) !== 'ok')) s = 'skipped';\n    else if ((gates[i] === 'approval' || gates[i] === 'push+approval') && !approved) s = 'rejected';\n    else if ((gates[i] === 'push' || gates[i] === 'push+approval') && event !== 'push') s = 'skipped';\n    else s = failing.has(name) ? 'failed' : 'ok';\n    memo.set(name, s);\n    return s;\n  }\n  return jobs.map(resolve);\n}\n",
      },
    ],
  }),
]);
