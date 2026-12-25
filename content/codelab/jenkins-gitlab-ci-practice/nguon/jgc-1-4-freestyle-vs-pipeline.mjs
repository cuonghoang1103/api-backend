/** JGC 1.4 — mô phỏng lượt quét Multibranch Pipeline và kiểm tra credential nhạy cảm bị hở theo thư mục. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-1-4-freestyle-vs-pipeline', '1.4 Freestyle jobs vs Pipeline as code', [
  bai({
    ten: 'What changes in a Multibranch Pipeline scan?',
    kho: 'EASY',
    phut: 10,
    ham: 'scanBranchJobs',
    kieu: '(string[] existingJobs, string[] branches, bool[] hasJenkinsfile) -> string[][]',
    kn: ['set operations', 'sorting', 'multibranch indexing'],
    en: '<p>LabFlow’s Multibranch Pipeline is about to run a branch indexing scan. In this <strong>simplified model</strong> of Jenkins Multibranch indexing (real Jenkins also handles pull/merge requests, branch filters, and Orphaned Item Strategy retention rules), Jenkins compares the currently existing child branch jobs <code>existingJobs</code> against the Git repository’s current <code>branches</code>, where <code>hasJenkinsfile[i]</code> is <code>true</code> if <code>branches[i]</code> contains a <code>Jenkinsfile</code> at the configured Script Path.</p><p>Classify the branches into three lists and return <code>[created, kept, orphaned]</code>:</p><ul><li><code>created</code>: branches with a <code>Jenkinsfile</code> that are <strong>not</strong> in <code>existingJobs</code> (new child jobs to create).</li><li><code>kept</code>: branches with a <code>Jenkinsfile</code> that <strong>are</strong> in <code>existingJobs</code> (existing child jobs to keep).</li><li><code>orphaned</code>: jobs in <code>existingJobs</code> that are no longer an active branch with a <code>Jenkinsfile</code> (either the branch was deleted or its <code>Jenkinsfile</code> was removed).</li></ul><p>Branches without a <code>Jenkinsfile</code> that are not in <code>existingJobs</code> are ignored. Sort each of the three returned arrays in ascending ASCII alphabetical order.</p>',
    vi: '<p>Job Multibranch Pipeline của LabFlow sắp chạy một lượt quét nhánh (indexing). Trong <strong>mô hình rút gọn</strong> này của cơ chế quét Multibranch trong Jenkins (Jenkins thật còn xử lý pull/merge request, bộ lọc nhánh và luật giữ/xoá Orphaned Item Strategy), Jenkins đối chiếu danh sách job con hiện có <code>existingJobs</code> với các nhánh hiện có trong kho Git <code>branches</code>, trong đó <code>hasJenkinsfile[i]</code> là <code>true</code> nếu nhánh <code>branches[i]</code> có tệp <code>Jenkinsfile</code> tại đúng Script Path.</p><p>Phân loại các nhánh thành ba danh sách và trả về <code>[created, kept, orphaned]</code>:</p><ul><li><code>created</code>: các nhánh có <code>Jenkinsfile</code> và <strong>chưa</strong> có trong <code>existingJobs</code> (cần tạo job con mới).</li><li><code>kept</code>: các nhánh có <code>Jenkinsfile</code> và <strong>đã</strong> có trong <code>existingJobs</code> (giữ lại job con).</li><li><code>orphaned</code>: các job trong <code>existingJobs</code> không còn là nhánh đang tồn tại có <code>Jenkinsfile</code> (nhánh đã bị xoá hoặc tệp <code>Jenkinsfile</code> trên nhánh đó đã bị bỏ).</li></ul><p>Nhánh không có <code>Jenkinsfile</code> và chưa có trong <code>existingJobs</code> thì bỏ qua. Sắp xếp mỗi mảng trong ba mảng kết quả theo thứ tự từ điển ASCII tăng dần.</p>',
    yc: [
      ['<code>branches</code> and <code>hasJenkinsfile</code> have the same length. Branch names are unique within <code>existingJobs</code> and unique within <code>branches</code>, using only ASCII characters.', '<code>branches</code> và <code>hasJenkinsfile</code> có cùng độ dài. Tên nhánh không trùng trong <code>existingJobs</code> và không trùng trong <code>branches</code>, chỉ dùng ký tự ASCII.'],
      ['If both <code>existingJobs</code> and <code>branches</code> are empty, return <code>[[], [], []]</code>.', 'Nếu cả <code>existingJobs</code> và <code>branches</code> đều rỗng, trả về <code>[[], [], []]</code>.'],
      ['Sort with standard ASCII code-point order (for example, <code>"feature/10"</code> comes before <code>"feature/2"</code>).', 'Sắp theo thứ tự mã ASCII chuẩn (ví dụ <code>"feature/10"</code> đứng trước <code>"feature/2"</code>).'],
    ],
    goiY: [
      ['Put <code>existingJobs</code> into a <code>Set</code>, and build a second <code>Set</code> of active pipeline branches (<code>branches[i]</code> where <code>hasJenkinsfile[i]</code> is <code>true</code>).', 'Đưa <code>existingJobs</code> vào một <code>Set</code>, và dựng một <code>Set</code> thứ hai gồm các nhánh hợp lệ (<code>branches[i]</code> có <code>hasJenkinsfile[i]</code> là <code>true</code>).'],
      ['An active branch goes into <code>kept</code> if it is in <code>existingSet</code>, otherwise into <code>created</code>. Any job in <code>existingJobs</code> missing from <code>activeSet</code> goes into <code>orphaned</code>.', 'Nhánh hợp lệ nằm trong <code>existingSet</code> thì vào <code>kept</code>, ngược lại vào <code>created</code>. Job nào trong <code>existingJobs</code> không có trong <code>activeSet</code> thì vào <code>orphaned</code>.'],
      ['Sort each of the three lists using <code>(a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)</code>.', 'Sắp cả ba danh sách bằng <code>(a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)</code>.'],
    ],
    loi: [
      ['Checking only whether an existing job still exists in <code>branches</code> without checking <code>hasJenkinsfile</code>: a branch whose <code>Jenkinsfile</code> was removed must become orphaned.', 'Chỉ kiểm xem job cũ còn tên trong <code>branches</code> hay không mà quên kiểm <code>hasJenkinsfile</code>: nhánh bị xoá <code>Jenkinsfile</code> phải thành job mồ côi.'],
      ['Putting branches without a <code>Jenkinsfile</code> that never had a job into <code>orphaned</code> instead of ignoring them.', 'Đẩy nhánh không có <code>Jenkinsfile</code> và chưa từng có job vào <code>orphaned</code> thay vì bỏ qua.'],
      ['Returning the lists in input order instead of sorting each list in ascending ASCII order.', 'Trả về danh sách theo thứ tự đầu vào thay vì sắp mỗi danh sách theo thứ tự ASCII tăng dần.'],
    ],
    gt: [
      'When a teammate pushes a new branch and asks why Jenkins did not build it, checking the Multibranch scan log tells you immediately whether the Jenkinsfile is missing, the branch was skipped, or a full rescan has not run yet.',
      'Khi đồng đội đẩy nhánh mới mà hỏi sao Jenkins không build, đọc log quét Multibranch giúp bạn thấy ngay là nhánh thiếu Jenkinsfile, bị bỏ qua, hay chưa có lượt quét lại.',
    ],
    tns: [tn('branch indexing', 'quét nhánh'), tn('orphaned item', 'job mồ côi')],
    dau: '/** Returns [created, kept, orphaned], each sorted in ascending ASCII order */\nfunction scanBranchJobs(existingJobs, branches, hasJenkinsfile) {\n  // Write your solution here\n  return [[], [], []];\n}\n',
    giai: 'function scanBranchJobs(existingJobs, branches, hasJenkinsfile) {\n  const existing = new Set(existingJobs);\n  const active = new Set();\n  const created = [];\n  const kept = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!hasJenkinsfile[i]) continue;\n    const b = branches[i];\n    active.add(b);\n    if (existing.has(b)) kept.push(b);\n    else created.push(b);\n  }\n  const orphaned = [];\n  for (let i = 0; i < existingJobs.length; i++) {\n    if (!active.has(existingJobs[i])) orphaned.push(existingJobs[i]);\n  }\n  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);\n  created.sort(cmp);\n  kept.sort(cmp);\n  orphaned.sort(cmp);\n  return [created, kept, orphaned];\n}\n',
    cases: [
      { args: [[], ['main', 'release/1.0', 'feature/booking', 'docs/guide'], [true, true, true, false]] },
      { args: [['feature/booking', 'main', 'release/1.0'], ['main', 'release/1.0', 'docs/guide'], [true, true, true]] },
      { args: [['main', 'feature/smoke'], ['main', 'feature/smoke'], [true, false]] },
      { args: [[], [], []], an: true },
      { args: [['release/2.0', 'main', 'feature/a'], [], []], an: true },
      { args: [['main'], ['main-hotfix', 'feature/2', 'feature/10', 'main', 'docs/readme'], [true, true, true, true, false]], an: true },
      { args: [['old/gone', 'old/no-jf', 'main'], ['old/no-jf', 'main', 'feat/new', 'chore/notes'], [false, true, true, false]], an: true },
    ],
    saiMau: [
      {
        ten: ['Keeps existing job when branch stays but Jenkinsfile is removed', 'Giữ job cũ khi nhánh còn nhưng Jenkinsfile đã bị xoá'],
        ma: 'function scanBranchJobs(existingJobs, branches, hasJenkinsfile) {\n  const existing = new Set(existingJobs);\n  const branchSet = new Set(branches);\n  const created = [], kept = [], orphaned = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (hasJenkinsfile[i] && !existing.has(branches[i])) created.push(branches[i]);\n  }\n  for (const j of existingJobs) {\n    if (branchSet.has(j)) kept.push(j);\n    else orphaned.push(j);\n  }\n  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);\n  return [created.sort(cmp), kept.sort(cmp), orphaned.sort(cmp)];\n}\n',
      },
      {
        ten: ['Marks branches without Jenkinsfile as orphaned even if they had no job', 'Đưa nhánh chưa từng có job và không có Jenkinsfile vào orphaned'],
        ma: 'function scanBranchJobs(existingJobs, branches, hasJenkinsfile) {\n  const existing = new Set(existingJobs);\n  const active = new Set();\n  const created = [], kept = [], orphaned = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (hasJenkinsfile[i]) {\n      active.add(branches[i]);\n      if (existing.has(branches[i])) kept.push(branches[i]);\n      else created.push(branches[i]);\n    } else {\n      orphaned.push(branches[i]);\n    }\n  }\n  for (const j of existingJobs) {\n    if (!active.has(j) && !orphaned.includes(j)) orphaned.push(j);\n  }\n  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);\n  return [created.sort(cmp), kept.sort(cmp), orphaned.sort(cmp)];\n}\n',
      },
      {
        ten: ['Forgets to sort output arrays alphabetically', 'Quên sắp xếp các mảng kết quả theo thứ tự ASCII'],
        ma: 'function scanBranchJobs(existingJobs, branches, hasJenkinsfile) {\n  const existing = new Set(existingJobs);\n  const active = new Set();\n  const created = [], kept = [], orphaned = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!hasJenkinsfile[i]) continue;\n    active.add(branches[i]);\n    if (existing.has(branches[i])) kept.push(branches[i]);\n    else created.push(branches[i]);\n  }\n  for (const j of existingJobs) if (!active.has(j)) orphaned.push(j);\n  return [created, kept, orphaned];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which restricted credentials are exposed to branch Jenkinsfiles?',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'exposedCredentials',
    kieu: '(string[] credNames, string[] credScopes, bool[] credRestricted, string[] pipelines, bool[] canEditJenkinsfile) -> string[]',
    kn: ['hierarchy matching', 'security audit', 'multi-key sorting'],
    en: '<p>As LabFlow moves from Freestyle jobs to Multibranch Pipelines, any developer who can push a branch can edit its <code>Jenkinsfile</code> and use every credential visible to that pipeline’s folder. In this <strong>simplified model</strong> of Jenkins folder-scoped credentials (real Jenkins also has domain filters, system-only scope, and per-job authorization plugins), credential <em>i</em> has unique ID <code>credNames[i]</code>, scope path <code>credScopes[i]</code>, and flag <code>credRestricted[i]</code> (<code>true</code> for sensitive deploy credentials that untrusted branch pipelines must not access).</p><p>A scope of <code>""</code> means Jenkins <strong>Global</strong> scope (visible to every pipeline). A non-empty scope like <code>"labflow"</code> or <code>"labflow/prod"</code> is a folder path whose segments are separated by <code>"/"</code> (no leading or trailing slash). Pipeline <em>j</em> lives at non-empty path <code>pipelines[j]</code>, and <code>canEditJenkinsfile[j]</code> is <code>true</code> if branch pushers can edit its <code>Jenkinsfile</code> (untrusted). Pipeline <em>j</em> can access credential <em>i</em> if and only if:</p><ul><li><code>credScopes[i]</code> is <code>""</code> (Global), <strong>or</strong></li><li><code>pipelines[j] === credScopes[i]</code> (same folder), <strong>or</strong></li><li><code>pipelines[j]</code> is inside a descendant folder of <code>credScopes[i]</code> (starts with <code>credScopes[i] + "/"</code>).</li></ul><p>A credential is <strong>exposed</strong> if <code>credRestricted[i]</code> is <code>true</code> and at least one untrusted pipeline (<code>canEditJenkinsfile[j] === true</code>) can access it. Return all exposed credential names, ordered by:</p><ul><li>Highest number of untrusted pipelines that can access it first.</li><li>Tie-breaker: ascending ASCII alphabetical order of <code>credNames[i]</code>.</li></ul>',
    vi: '<p>Khi LabFlow chuyển từ Freestyle job sang Multibranch Pipeline, bất kỳ ai đẩy được nhánh đều sửa được <code>Jenkinsfile</code> và dùng được mọi credential mà thư mục của pipeline đó nhìn thấy. Trong <strong>mô hình rút gọn</strong> này của phạm vi credential theo thư mục trong Jenkins (Jenkins thật còn có domain filter, phạm vi System và các plugin phân quyền theo job), credential thứ <em>i</em> có mã duy nhất <code>credNames[i]</code>, đường dẫn phạm vi <code>credScopes[i]</code> và cờ <code>credRestricted[i]</code> (<code>true</code> với credential nhạy cảm như khoá deploy mà pipeline nhánh không đáng tin không được chạm tới).</p><p>Phạm vi <code>""</code> là phạm vi <strong>Global</strong> toàn Jenkins (mọi pipeline đều thấy). Phạm vi khác rỗng như <code>"labflow"</code> hay <code>"labflow/prod"</code> là đường dẫn thư mục gồm các đoạn cách nhau bởi <code>"/"</code> (không có dấu gạch chéo ở đầu hay cuối). Pipeline thứ <em>j</em> nằm ở đường dẫn khác rỗng <code>pipelines[j]</code>, và <code>canEditJenkinsfile[j]</code> là <code>true</code> nếu người đẩy nhánh sửa được <code>Jenkinsfile</code> của nó (không đáng tin). Pipeline <em>j</em> dùng được credential <em>i</em> khi và chỉ khi:</p><ul><li><code>credScopes[i]</code> là <code>""</code> (Global), <strong>hoặc</strong></li><li><code>pipelines[j] === credScopes[i]</code> (cùng thư mục), <strong>hoặc</strong></li><li><code>pipelines[j]</code> nằm trong thư mục con của <code>credScopes[i]</code> (bắt đầu bằng <code>credScopes[i] + "/"</code>).</li></ul><p>Một credential bị coi là <strong>hở</strong> nếu <code>credRestricted[i]</code> là <code>true</code> và có ít nhất một pipeline không đáng tin (<code>canEditJenkinsfile[j] === true</code>) dùng được nó. Trả về danh sách tên các credential bị hở, sắp theo thứ tự:</p><ul><li>Số pipeline không đáng tin dùng được nó cao hơn đứng trước.</li><li>Nếu bằng nhau: thứ tự từ điển ASCII tăng dần của <code>credNames[i]</code>.</li></ul>',
    yc: [
      ['Folder matching must respect <code>"/"</code> boundaries: scope <code>"lab"</code> does <strong>not</strong> match pipeline <code>"labflow/ci"</code>.', 'Khớp thư mục phải tôn trọng ranh giới <code>"/"</code>: phạm vi <code>"lab"</code> <strong>không</strong> khớp với pipeline <code>"labflow/ci"</code>.'],
      ['If <code>credNames</code> or <code>pipelines</code> is empty, or no restricted credential is exposed, return <code>[]</code>.', 'Nếu <code>credNames</code> hoặc <code>pipelines</code> rỗng, hoặc không có credential nhạy cảm nào bị hở, trả về <code>[]</code>.'],
      ['All <code>credNames</code> are unique, all <code>pipelines</code> are unique, and all strings use ASCII characters.', 'Mọi phần tử trong <code>credNames</code> không trùng nhau, mọi phần tử trong <code>pipelines</code> không trùng nhau, và mọi chuỗi đều dùng ký tự ASCII.'],
    ],
    goiY: [
      ['First filter <code>pipelines</code> down to only the untrusted ones where <code>canEditJenkinsfile[j]</code> is <code>true</code>.', 'Trước hết lọc <code>pipelines</code> để chỉ giữ các pipeline không đáng tin có <code>canEditJenkinsfile[j]</code> là <code>true</code>.'],
      ['Write a helper <code>canAccess(scope, path)</code> that returns <code>scope === "" || path === scope || path.startsWith(scope + "/")</code>.', 'Viết hàm phụ <code>canAccess(scope, path)</code> trả về <code>scope === "" || path === scope || path.startsWith(scope + "/")</code>.'],
      ['For each restricted credential, count how many untrusted pipelines match. Keep those with <code>count &gt; 0</code> and sort by <code>count</code> descending, then name ascending in ASCII order.', 'Với mỗi credential nhạy cảm, đếm số pipeline không đáng tin khớp với nó. Giữ những cái có <code>count &gt; 0</code> rồi sắp theo <code>count</code> giảm dần, bằng nhau thì theo tên tăng dần theo mã ASCII.'],
    ],
    loi: [
      ['Using <code>path.startsWith(scope)</code> without checking the <code>"/"</code> boundary, so scope <code>"lab"</code> falsely flags <code>"labflow/ci"</code>.', 'Dùng <code>path.startsWith(scope)</code> mà không kiểm ranh giới <code>"/"</code>, khiến phạm vi <code>"lab"</code> khớp nhầm với <code>"labflow/ci"</code>.'],
      ['Forgetting that Global scope <code>""</code> is inherited by every pipeline, or forgetting to ignore locked-down pipelines where <code>canEditJenkinsfile[j]</code> is <code>false</code>.', 'Quên rằng phạm vi Global <code>""</code> được mọi pipeline thừa hưởng, hoặc quên bỏ qua pipeline đã khoá quyền sửa (<code>canEditJenkinsfile[j] === false</code>).'],
      ['Flagging non-restricted credentials (<code>credRestricted[i] === false</code>) or forgetting to sort by exposure count before credential name.', 'Báo cả credential không nhạy cảm (<code>credRestricted[i] === false</code>) hoặc quên sắp theo số pipeline tiếp cận được trước tên credential.'],
    ],
    gt: [
      'Before moving a team to Multibranch Pipelines, audit Global and parent-folder credentials so production keys live in a separate locked-down deploy folder where feature-branch Jenkinsfiles cannot reach them.',
      'Trước khi đưa cả đội sang Multibranch Pipeline, hãy rà soát credential ở cấp Global và thư mục cha để đưa khoá production sang một thư mục deploy khoá kín riêng, tách khỏi các Jenkinsfile ở nhánh tính năng.',
    ],
    tns: [tn('folder scope', 'phạm vi thư mục'), tn('blast radius', 'phạm vi ảnh hưởng')],
    dau: '/** Returns exposed restricted credential names, sorted by untrusted pipeline count desc then ASCII name asc */\nfunction exposedCredentials(credNames, credScopes, credRestricted, pipelines, canEditJenkinsfile) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function exposedCredentials(credNames, credScopes, credRestricted, pipelines, canEditJenkinsfile) {\n  const untrusted = [];\n  for (let j = 0; j < pipelines.length; j++) {\n    if (canEditJenkinsfile[j]) untrusted.push(pipelines[j]);\n  }\n  const exposed = [];\n  for (let i = 0; i < credNames.length; i++) {\n    if (!credRestricted[i]) continue;\n    const scope = credScopes[i];\n    const prefix = scope + \'/\';\n    let count = 0;\n    for (let j = 0; j < untrusted.length; j++) {\n      const p = untrusted[j];\n      if (scope === \'\' || p === scope || p.startsWith(prefix)) count++;\n    }\n    if (count > 0) exposed.push({ name: credNames[i], count });\n  }\n  exposed.sort((a, b) => (b.count - a.count) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));\n  return exposed.map((x) => x.name);\n}\n',
    cases: [
      { args: [['prod-deploy-key', 'ci-staging-token', 'gitlab-read', 'prod-db-secret'], ['', 'labflow/ci', 'labflow/ci', 'labflow/prod'], [true, true, false, true], ['labflow/ci/labflow-branches', 'labflow/prod/deploy', 'tools/sandbox'], [true, false, true]] },
      { args: [['ops-prod-key', 'app-prod-key'], ['lab', 'lab/app'], [true, true], ['labflow/ci', 'lab/app'], [true, true]] },
      { args: [['prod-key', 'clone-ro'], ['labflow/prod', ''], [true, false], ['labflow/ci/app', 'labflow/prod/release'], [true, false]] },
      { args: [[], [], [], ['labflow/ci'], [true]], an: true },
      { args: [['global-prod'], [''], [true], ['labflow/prod/deploy', 'labflow/ops/backup'], [false, false]], an: true },
      { args: [['lab-secret'], ['lab'], [true], ['lab-v2/branches', 'labflow/app'], [true, true]], an: true },
      { args: [['cred-2', 'cred-10', 'sibling-key'], ['labflow/branches', 'labflow', 'labflow/deploy'], [true, true, true], ['labflow/branches'], [true]], an: true },
      { args: [['a-sub', 'm-team', 'z-global'], ['labflow/ci/web', 'labflow/ci', ''], [true, true, true], ['labflow/ci/web/pr', 'labflow/ci/api/pr', 'other/pr'], [true, true, true]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses startsWith(scope) without checking slash boundary', 'Dùng startsWith(scope) mà không kiểm ranh giới dấu gạch chéo'],
        ma: 'function exposedCredentials(credNames, credScopes, credRestricted, pipelines, canEditJenkinsfile) {\n  const untrusted = pipelines.filter((_, j) => canEditJenkinsfile[j]);\n  const out = [];\n  for (let i = 0; i < credNames.length; i++) {\n    if (!credRestricted[i]) continue;\n    let count = 0;\n    for (const p of untrusted) if (credScopes[i] === \'\' || p.startsWith(credScopes[i])) count++;\n    if (count > 0) out.push({ name: credNames[i], count });\n  }\n  out.sort((a, b) => (b.count - a.count) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));\n  return out.map((x) => x.name);\n}\n',
      },
      {
        ten: ['Counts locked-down pipelines as untrusted exposure', 'Tính cả pipeline đã khoá quyền sửa là nguồn làm hở credential'],
        ma: 'function exposedCredentials(credNames, credScopes, credRestricted, pipelines, canEditJenkinsfile) {\n  const out = [];\n  for (let i = 0; i < credNames.length; i++) {\n    if (!credRestricted[i]) continue;\n    const scope = credScopes[i];\n    let count = 0;\n    for (const p of pipelines) if (scope === \'\' || p === scope || p.startsWith(scope + \'/\')) count++;\n    if (count > 0) out.push({ name: credNames[i], count });\n  }\n  out.sort((a, b) => (b.count - a.count) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));\n  return out.map((x) => x.name);\n}\n',
      },
      {
        ten: ['Sorts only alphabetically and ignores exposure count', 'Chỉ sắp theo tên bảng chữ cái mà bỏ qua số pipeline bị hở'],
        ma: 'function exposedCredentials(credNames, credScopes, credRestricted, pipelines, canEditJenkinsfile) {\n  const untrusted = pipelines.filter((_, j) => canEditJenkinsfile[j]);\n  const out = [];\n  for (let i = 0; i < credNames.length; i++) {\n    if (!credRestricted[i]) continue;\n    const scope = credScopes[i];\n    const hit = untrusted.some((p) => scope === \'\' || p === scope || p.startsWith(scope + \'/\'));\n    if (hit) out.push(credNames[i]);\n  }\n  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
      },
    ],
  }),
]);
