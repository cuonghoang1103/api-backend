/** JGC 12.2 — GitLab CI capstone: chọn đúng biến theo scope/Protected và kiểm ma trận cửa DAG. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-12-2-gitlab', '12.2 GitLab CI capstone: DAG, scoped keys, and gates', [
  bai({
    ten: 'Which GitLab CI variable does this environment receive?',
    kho: 'EASY',
    phut: 10,
    ham: 'resolveScopedVariable',
    kieu: '(string[] scopes, bool[] isProtected, string[] values, string envName, bool onProtectedRef) -> string',
    kn: ['environment scope', 'protected variables', 'precedence'],
    en: '<p>In LabFlow\'s GitLab CI setup, the same variable name (such as <code>SSH_PRIVATE_KEY</code> or <code>DEPLOY_HOST</code>) is defined multiple times with different <code>environment_scope</code> and <code>Protected</code> settings so review apps never receive the production key. This is a simplified model of GitLab CI/CD variable resolution (project-level variables with distinct scopes using exact names, <code>"*"</code>, or trailing-<code>*</code> prefix wildcards where at most one non-<code>"*"</code> wildcard matches <code>envName</code>, without group inheritance or masking rules) that follows GitLab\'s real three-tier precedence:</p><ul><li><code>scopes[i]</code>, <code>isProtected[i]</code>, and <code>values[i]</code> describe candidate definition <em>i</em>.</li><li><strong>Protected filter:</strong> if <code>isProtected[i]</code> is <code>true</code> and <code>onProtectedRef</code> is <code>false</code> (for example, an unprotected merge request branch), candidate <em>i</em> is <strong>ineligible</strong> and must be skipped.</li><li><strong>Scope match:</strong><ul><li>An <strong>exact</strong> scope (contains no <code>*</code>) matches when <code>scopes[i] === envName</code>.</li><li>A <strong>specific wildcard</strong> scope (ends with a single <code>*</code> and has a non-empty prefix, such as <code>"review/*"</code>) matches when <code>envName</code> starts with that prefix (so <code>"review/*"</code> matches <code>"review/mr-12"</code> but not <code>"review"</code>).</li><li>The <strong>catch-all</strong> scope <code>"*"</code> matches any environment.</li></ul></li><li><strong>Precedence:</strong> among all eligible matching candidates, an <strong>exact</strong> match beats a <strong>specific wildcard</strong> match, which beats the catch-all <code>"*"</code>.</li></ul><p>Return the winning <code>values[i]</code>, or <code>""</code> if no candidate is eligible and matches <code>envName</code>.</p>',
    vi: '<p>Trong bộ GitLab CI của LabFlow, cùng một tên biến (như <code>SSH_PRIVATE_KEY</code> hay <code>DEPLOY_HOST</code>) được khai nhiều lần với <code>environment_scope</code> và cờ <code>Protected</code> khác nhau để review app không bao giờ cầm được khoá production. Đây là mô hình rút gọn của luật chọn biến trong GitLab CI/CD (biến cấp project với các scope đôi một khác nhau, gồm tên khớp thẳng, <code>"*"</code> hoặc hậu tố <code>*</code> sao cho có tối đa một scope dạng <code>prefix*</code> khớp <code>envName</code>, bỏ qua kế thừa từ group và cờ che log) và giữ đúng thứ tự ưu tiên ba bậc thật của GitLab:</p><ul><li><code>scopes[i]</code>, <code>isProtected[i]</code> và <code>values[i]</code> mô tả định nghĩa thứ <em>i</em>.</li><li><strong>Lọc Protected:</strong> nếu <code>isProtected[i]</code> là <code>true</code> mà <code>onProtectedRef</code> là <code>false</code> (chẳng hạn nhánh merge request không được bảo vệ), định nghĩa thứ <em>i</em> <strong>không hợp lệ</strong> và phải bỏ qua.</li><li><strong>Khớp scope:</strong><ul><li>Scope <strong>chính xác</strong> (không chứa <code>*</code>) khớp khi <code>scopes[i] === envName</code>.</li><li>Scope <strong>ký tự đại diện cụ thể</strong> (kết thúc bằng đúng một dấu <code>*</code> với tiền tố khác rỗng, như <code>"review/*"</code>) khớp khi <code>envName</code> bắt đầu bằng tiền tố đó (vì vậy <code>"review/*"</code> khớp <code>"review/mr-12"</code> chứ không khớp <code>"review"</code>).</li><li>Scope <strong>mọi môi trường</strong> <code>"*"</code> khớp mọi <code>envName</code>.</li></ul></li><li><strong>Ưu tiên:</strong> trong mọi định nghĩa hợp lệ và khớp, khớp <strong>chính xác</strong> thắng khớp <strong>ký tự đại diện cụ thể</strong>, và cả hai đều thắng <code>"*"</code>.</li></ul><p>Trả về <code>values[i]</code> thắng cuộc, hoặc <code>""</code> nếu không có định nghĩa nào hợp lệ và khớp <code>envName</code>.</p>',
    yc: [
      ['<code>scopes</code>, <code>isProtected</code>, and <code>values</code> have the same length. If they are empty, return <code>""</code>.', '<code>scopes</code>, <code>isProtected</code> và <code>values</code> có cùng độ dài. Nếu rỗng, trả về <code>""</code>.'],
      ['Every scope in <code>scopes</code> appears at most once (matching GitLab, where project-level variables cannot share both key and <code>environment_scope</code>), and either has no <code>*</code> or has a single <code>*</code> as its very last character.', 'Mỗi scope trong <code>scopes</code> chỉ xuất hiện tối đa một lần (như GitLab thật không cho hai biến cấp project trùng cả tên lẫn <code>environment_scope</code>), và hoặc không chứa <code>*</code>, hoặc chỉ có đúng một dấu <code>*</code> ở ký tự cuối cùng.'],
      ['At most one specific wildcard (<code>prefix*</code> with a non-empty prefix) in <code>scopes</code> matches <code>envName</code>, so overlapping wildcards never tie.', 'Có tối đa một scope dạng <code>prefix*</code> (tiền tố khác rỗng) trong <code>scopes</code> khớp <code>envName</code>, nên không có tình huống hai wildcard chồng nhau phân thắng thua.'],
      ['Exact match always beats a wildcard match even if the wildcard string is longer (for example, <code>"prod"</code> beats <code>"prod*"</code> for <code>envName = "prod"</code>).', 'Khớp chính xác luôn thắng khớp có dấu <code>*</code> dù chuỗi có <code>*</code> dài hơn (ví dụ <code>"prod"</code> thắng <code>"prod*"</code> khi <code>envName = "prod"</code>).'],
    ],
    goiY: [
      ['Loop over every index <em>i</em>, skipping immediately when <code>isProtected[i] &amp;&amp; !onProtectedRef</code>.', 'Duyệt qua từng chỉ số <em>i</em>, bỏ qua ngay nếu <code>isProtected[i] &amp;&amp; !onProtectedRef</code>.'],
      ['Classify each matching scope into three precedence tiers: <code>3</code> for an exact match (<code>scopes[i] === envName</code>), <code>2</code> for a specific wildcard (<code>scopes[i] !== "*"</code>, ends with <code>"*"</code>, and <code>envName.startsWith(scopes[i].slice(0, -1))</code>), and <code>1</code> for <code>"*"</code>.', 'Phân loại mỗi scope khớp thành ba bậc ưu tiên: <code>3</code> cho khớp chính xác (<code>scopes[i] === envName</code>), <code>2</code> cho wildcard cụ thể (<code>scopes[i] !== "*"</code>, kết thúc bằng <code>"*"</code> và <code>envName.startsWith(scopes[i].slice(0, -1))</code>), và <code>1</code> cho <code>"*"</code>.'],
      ['Keep the value from the highest-tier eligible match seen so far (because scopes are distinct and at most one specific wildcard matches, each tier can match at most once).', 'Giữ giá trị của ứng viên hợp lệ có bậc ưu tiên cao nhất (vì các scope đôi một khác nhau và có tối đa một wildcard cụ thể khớp, mỗi bậc chỉ khớp nhiều nhất một lần).'],
    ],
    loi: [
      ['Ignoring <code>isProtected[i]</code> and <code>onProtectedRef</code>, which lets an unprotected MR claim <code>environment: production</code> and read the production key.', 'Bỏ qua <code>isProtected[i]</code> và <code>onProtectedRef</code>, khiến một MR không được bảo vệ tự khai <code>environment: production</code> mà vẫn lấy được khoá production.'],
      ['Returning the first matching scope instead of the most specific one, so a broad <code>"*"</code> entry shadows <code>"review/*"</code> or <code>"staging"</code>.', 'Trả về scope khớp đầu tiên thay vì scope hẹp nhất, làm mục <code>"*"</code> che mất <code>"review/*"</code> hay <code>"staging"</code>.'],
      ['Ranking matches by <code>scopes[i].length</code> without separating exact matches from wildcards, causing <code>"prod*"</code> (length 5) to beat exact <code>"prod"</code> (length 4).', 'Xếp hạng bằng <code>scopes[i].length</code> mà không tách khớp chính xác với ký tự đại diện, làm <code>"prod*"</code> (dài 5) thắng nhầm khớp chính xác <code>"prod"</code> (dài 4).'],
    ],
    gt: [
      'When a review or staging job fails with a missing SSH key or connects to the wrong host, checking scope precedence and the Protected flag is the fastest way to see which variable GitLab actually injected.',
      'Khi job review hay staging báo thiếu khoá SSH hoặc nối nhầm máy chủ, kiểm thứ tự ưu tiên scope và cờ Protected là cách nhanh nhất để biết GitLab thật sự đã cấp biến nào.',
    ],
    tns: [
      tn('environment scope', 'phạm vi môi trường'),
      tn('protected variable', 'biến được bảo vệ'),
    ],
    dau: '/** Returns values[i] of the highest-precedence eligible variable matching envName, or "" */\nfunction resolveScopedVariable(scopes, isProtected, values, envName, onProtectedRef) {\n  // Write your solution here\n  return \'none\';\n}\n',
    giai: 'function resolveScopedVariable(scopes, isProtected, values, envName, onProtectedRef) {\n  let bestTier = 0;\n  let bestVal = \'\';\n  for (let i = 0; i < scopes.length; i++) {\n    if (isProtected[i] && !onProtectedRef) continue;\n    const s = scopes[i];\n    let tier = 0;\n    if (s === \'*\') {\n      tier = 1;\n    } else if (s.endsWith(\'*\')) {\n      if (envName.startsWith(s.slice(0, -1))) tier = 2;\n    } else if (s === envName) {\n      tier = 3;\n    }\n    if (tier > bestTier) {\n      bestTier = tier;\n      bestVal = values[i];\n    }\n  }\n  return bestVal;\n}\n',
    cases: [
      {
        args: [
          ['*', 'review/*', 'staging', 'production'],
          [false, false, true, true],
          ['key-default', 'key-review', 'key-staging', 'key-prod'],
          'production',
          true,
        ],
      },
      {
        args: [
          ['review/*', 'staging', 'production'],
          [false, true, true],
          ['key-review', 'key-staging', 'key-prod'],
          'production',
          false,
        ],
      },
      {
        args: [
          ['*', 'review/*', 'staging'],
          [false, false, true],
          ['key-default', 'key-review', 'key-staging'],
          'review/add-room-filter',
          false,
        ],
      },
      {
        args: [[], [], [], 'staging', true],
        an: true,
      },
      {
        args: [
          ['prod*', 'prod'],
          [false, false],
          ['wild-prod', 'exact-prod'],
          'prod',
          true,
        ],
        an: true,
      },
      {
        args: [
          ['*', 'review/*', 'production'],
          [false, false, true],
          ['key-default', 'key-review', 'key-prod'],
          'review',
          false,
        ],
        an: true,
      },
      {
        args: [
          ['*', 'staging/*', 'review/lab-*', 'production'],
          [false, false, true, true],
          ['key-default', 'key-staging', 'key-lab-prot', 'key-prod'],
          'review/lab-a1',
          false,
        ],
        an: true,
      },
      {
        args: [
          ['*', 'production'],
          [false, true],
          ['key-default', 'key-prod'],
          'production',
          false,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores isProtected and onProtectedRef', 'Bỏ qua isProtected và onProtectedRef'],
        ma: 'function resolveScopedVariable(scopes, isProtected, values, envName, onProtectedRef) {\n  let bestTier = 0, bestVal = \'\';\n  for (let i = 0; i < scopes.length; i++) {\n    const s = scopes[i];\n    let tier = 0;\n    if (s === \'*\') tier = 1;\n    else if (s.endsWith(\'*\')) { if (envName.startsWith(s.slice(0, -1))) tier = 2; }\n    else if (s === envName) tier = 3;\n    if (tier > bestTier) { bestTier = tier; bestVal = values[i]; }\n  }\n  return bestVal;\n}\n',
      },
      {
        ten: ['Returns the first eligible match instead of most specific scope', 'Trả về scope khớp đầu tiên thay vì scope hẹp nhất'],
        ma: 'function resolveScopedVariable(scopes, isProtected, values, envName, onProtectedRef) {\n  for (let i = 0; i < scopes.length; i++) {\n    if (isProtected[i] && !onProtectedRef) continue;\n    const s = scopes[i];\n    if (s.endsWith(\'*\') ? envName.startsWith(s.slice(0, -1)) : s === envName) return values[i];\n  }\n  return \'\';\n}\n',
      },
      {
        ten: ['Ranks by raw scope string length so prod* beats exact prod', 'So độ dài chuỗi scope thô khiến prod* thắng khớp chính xác prod'],
        ma: 'function resolveScopedVariable(scopes, isProtected, values, envName, onProtectedRef) {\n  let bestIdx = -1, bestLen = -1;\n  for (let i = 0; i < scopes.length; i++) {\n    if (isProtected[i] && !onProtectedRef) continue;\n    const s = scopes[i];\n    const ok = s.endsWith(\'*\') ? envName.startsWith(s.slice(0, -1)) : s === envName;\n    if (ok && s.length > bestLen) { bestIdx = i; bestLen = s.length; }\n  }\n  return bestIdx === -1 ? \'\' : values[bestIdx];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which required gates does a GitLab DAG job bypass?',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'bypassedPipelineGates',
    kieu: '(string[] stages, string[][] jobDefs, string[][] needs, string targetJob, string[] requiredGates) -> string[]',
    kn: ['DAG', 'graph traversal', 'pipeline gates'],
    en: '<p>In LabFlow\'s <code>.gitlab-ci.yml</code>, editing <code>needs</code> to "speed up" production (such as pointing <code>deploy-production</code> straight at <code>build-image</code>) stays valid YAML while quietly bypassing <code>lint</code> and <code>deploy-staging</code>. Before merging CI edits, you audit which required gates no longer block a target job. This is a simplified model of GitLab CI DAG dependencies (all listed jobs are present in the active pipeline, the graph is acyclic, and <code>optional</code> or <code>allow_failure</code> flags are omitted):</p><ul><li><code>stages</code> lists stage names in order from earliest to latest.</li><li><code>jobDefs[i]</code> is <code>[jobName, stageName, mode]</code>:<ul><li>When <code>mode</code> is <code>"stage"</code>, the job has no <code>needs</code> keyword and depends directly on every job in <code>jobDefs</code> whose stage appears strictly earlier in <code>stages</code>.</li><li>When <code>mode</code> is <code>"needs"</code>, the job has an explicit <code>needs</code> list and depends directly <strong>only</strong> on the jobs listed in <code>needs[i]</code> (it does not automatically wait for unlisted jobs in earlier stages; an empty <code>needs[i]</code> means <code>needs: []</code>, waiting for nothing). Each entry in <code>needs[i]</code> must refer to an existing job in <code>jobDefs</code> from the same stage or an earlier stage.</li></ul></li><li>A gate job <code>g</code> <strong>blocks</strong> <code>targetJob</code> if there is a directed dependency path of length at least <code>1</code> from <code>targetJob</code> to <code>g</code> (directly or transitively; a job does not block itself).</li></ul><p>Return every gate in <code>requiredGates</code> that does <strong>not</strong> block <code>targetJob</code>, keeping the order of <code>requiredGates</code>.</p>',
    vi: '<p>Trong tệp <code>.gitlab-ci.yml</code> của LabFlow, sửa <code>needs</code> để production "đỡ phải chờ" (như cho <code>deploy-production</code> trỏ thẳng vào <code>build-image</code>) vẫn là YAML hợp lệ nhưng âm thầm đi vòng qua <code>lint</code> và <code>deploy-staging</code>. Trước khi gộp thay đổi CI, bạn soát xem các cửa bắt buộc nào không còn chặn được job đích. Đây là mô hình rút gọn của đồ thị phụ thuộc DAG trong GitLab CI (mọi job trong danh sách đều có mặt trong pipeline hiện tại, đồ thị không có chu trình, bỏ qua cờ <code>optional</code> và <code>allow_failure</code>):</p><ul><li><code>stages</code> liệt kê tên các stage theo thứ tự từ sớm tới muộn.</li><li><code>jobDefs[i]</code> có dạng <code>[jobName, stageName, mode]</code>:<ul><li>Khi <code>mode</code> là <code>"stage"</code>, job không khai từ khoá <code>needs</code> nên phụ thuộc trực tiếp vào mọi job trong <code>jobDefs</code> thuộc các stage đứng trước nó trong <code>stages</code>.</li><li>Khi <code>mode</code> là <code>"needs"</code>, job có danh sách <code>needs</code> tường minh nên <strong>chỉ</strong> phụ thuộc trực tiếp vào các job ghi trong <code>needs[i]</code> (không tự động chờ các job khác ở stage trước; <code>needs[i]</code> rỗng ứng với <code>needs: []</code>, tức không chờ ai). Mọi mục trong <code>needs[i]</code> đều phải trỏ tới một job có trong <code>jobDefs</code> thuộc cùng stage hoặc stage trước đó.</li></ul></li><li>Một cửa <code>g</code> <strong>chặn</strong> được <code>targetJob</code> khi có đường phụ thuộc có hướng dài ít nhất <code>1</code> từ <code>targetJob</code> tới <code>g</code> (trực tiếp hoặc bắc cầu; một job không tự chặn chính nó).</li></ul><p>Trả về mọi cửa trong <code>requiredGates</code> <strong>không</strong> chặn được <code>targetJob</code>, giữ nguyên thứ tự của <code>requiredGates</code>.</p>',
    yc: [
      ['If <code>requiredGates</code> is empty, return <code>[]</code>.', 'Nếu <code>requiredGates</code> rỗng, trả về <code>[]</code>.'],
      ['If <code>targetJob</code> is not in <code>jobDefs</code>, it has no ancestors, so return a copy of <code>requiredGates</code>. Likewise, any gate missing from <code>jobDefs</code> is returned as bypassed.', 'Nếu <code>targetJob</code> không có trong <code>jobDefs</code>, nó không có tổ tiên nào nên trả về bản sao của <code>requiredGates</code>. Tương tự, cửa nào vắng mặt khỏi <code>jobDefs</code> cũng bị xem là bị bỏ qua.'],
      ['Job names in <code>jobDefs</code> are distinct, and every job\'s <code>stageName</code> exists in <code>stages</code>.', 'Tên job trong <code>jobDefs</code> đôi một khác nhau, và <code>stageName</code> của mọi job đều có trong <code>stages</code>.'],
      ['Every job name in <code>needs[i]</code> exists in <code>jobDefs</code> and belongs to the same stage or an earlier stage than <code>jobDefs[i]</code> (matching real GitLab, where <code>needs</code> cannot point to a later stage and missing jobs fail pipeline creation unless <code>optional: true</code> is set).', 'Mọi tên job trong <code>needs[i]</code> đều có mặt trong <code>jobDefs</code> và thuộc cùng stage hoặc stage trước <code>jobDefs[i]</code> (như GitLab thật: <code>needs</code> không được trỏ tới job ở stage sau, và job vắng mặt sẽ bị từ chối tạo pipeline trừ khi đặt <code>optional: true</code>).'],
      ['Jobs in the same stage do not implicitly wait for one another in <code>"stage"</code> mode.', 'Các job trong cùng một stage không tự động chờ nhau ở chế độ <code>"stage"</code>.'],
    ],
    goiY: [
      ['Map each stage name to its index in <code>stages</code>, and map each job name to its index in <code>jobDefs</code>.', 'Ánh xạ từng tên stage sang chỉ số trong <code>stages</code>, và từng tên job sang chỉ số trong <code>jobDefs</code>.'],
      ['Build a helper that returns the direct dependencies of any job: all jobs in earlier stages when <code>mode === "stage"</code>, or the jobs listed in <code>needs[i]</code> when <code>mode === "needs"</code>.', 'Viết bước lấy danh sách phụ thuộc trực tiếp của một job: mọi job ở stage trước khi <code>mode === "stage"</code>, hoặc các job liệt kê trong <code>needs[i]</code> khi <code>mode === "needs"</code>.'],
      ['Run BFS or DFS starting from <code>targetJob</code> to collect all reachable ancestor jobs in a set (do not add <code>targetJob</code> itself), then filter <code>requiredGates</code> for names absent from that set.', 'Chạy BFS hoặc DFS bắt đầu từ <code>targetJob</code> để gom mọi job tổ tiên vào một tập hợp (không thêm chính <code>targetJob</code>), rồi lọc lấy các tên trong <code>requiredGates</code> không nằm trong tập đó.'],
    ],
    loi: [
      ['Checking only direct dependencies of <code>targetJob</code> without walking transitively through intermediate jobs like <code>deploy-staging</code> and <code>build-image</code>.', 'Chỉ kiểm tra phụ thuộc trực tiếp của <code>targetJob</code> mà không đi bắc cầu qua các job trung gian như <code>deploy-staging</code> và <code>build-image</code>.'],
      ['Treating <code>mode === "needs"</code> with an empty <code>needs[i]</code> as if it fell back to <code>"stage"</code> mode, even though <code>needs: []</code> explicitly waits for nothing.', 'Coi <code>mode === "needs"</code> với <code>needs[i]</code> rỗng giống như chế độ <code>"stage"</code>, dù <code>needs: []</code> cố tình không chờ ai.'],
      ['Adding earlier-stage jobs even when <code>mode === "needs"</code>, which hides the exact bypass caused by editing <code>needs</code>.', 'Vẫn cộng thêm các job ở stage trước ngay cả khi <code>mode === "needs"</code>, làm che mất chính lỗi đi vòng do sửa <code>needs</code>.'],
    ],
    gt: [
      'When reviewing a merge request that tweaks needs in .gitlab-ci.yml or investigating how an untested commit reached production, tracing the transitive gate matrix proves which checks still guard each environment.',
      'Khi duyệt một merge request có sửa needs trong .gitlab-ci.yml hoặc điều tra vì sao mã chưa qua kiểm thử lọt ra production, chạy ma trận cửa bắc cầu cho thấy ngay cửa nào còn giữ được môi trường nào.',
    ],
    tns: [
      tn('DAG (directed acyclic graph)', 'đồ thị phụ thuộc một chiều'),
      tn('transitive dependency', 'phụ thuộc bắc cầu'),
    ],
    dau: '/** Returns gates from requiredGates not blocking targetJob (directly or transitively) */\nfunction bypassedPipelineGates(stages, jobDefs, needs, targetJob, requiredGates) {\n  // Write your solution here\n  return [\'placeholder\'];\n}\n',
    giai: 'function bypassedPipelineGates(stages, jobDefs, needs, targetJob, requiredGates) {\n  if (requiredGates.length === 0) return [];\n  const stageIdx = new Map();\n  for (let i = 0; i < stages.length; i++) stageIdx.set(stages[i], i);\n  const jobIdx = new Map();\n  for (let i = 0; i < jobDefs.length; i++) jobIdx.set(jobDefs[i][0], i);\n  if (!jobIdx.has(targetJob)) return requiredGates.slice();\n  const ancestors = new Set();\n  const queue = [targetJob];\n  let head = 0;\n  while (head < queue.length) {\n    const cur = queue[head++];\n    const idx = jobIdx.get(cur);\n    const mode = jobDefs[idx][2];\n    let deps = [];\n    if (mode === \'stage\') {\n      const curStage = stageIdx.get(jobDefs[idx][1]);\n      for (let j = 0; j < jobDefs.length; j++) {\n        if (stageIdx.get(jobDefs[j][1]) < curStage) deps.push(jobDefs[j][0]);\n      }\n    } else {\n      deps = needs[idx];\n    }\n    for (let j = 0; j < deps.length; j++) {\n      const d = deps[j];\n      if (!ancestors.has(d)) {\n        ancestors.add(d);\n        queue.push(d);\n      }\n    }\n  }\n  const out = [];\n  for (let i = 0; i < requiredGates.length; i++) {\n    if (!ancestors.has(requiredGates[i])) out.push(requiredGates[i]);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['test', 'build', 'staging', 'production'],
          [
            ['test', 'test', 'needs'],
            ['lint', 'test', 'needs'],
            ['build-image', 'build', 'needs'],
            ['deploy-staging', 'staging', 'needs'],
            ['deploy-production', 'production', 'needs'],
          ],
          [[], [], ['test'], ['build-image', 'lint'], ['deploy-staging']],
          'deploy-production',
          ['test', 'lint', 'build-image', 'deploy-staging'],
        ],
      },
      {
        args: [
          ['test', 'build', 'staging', 'production'],
          [
            ['test', 'test', 'needs'],
            ['lint', 'test', 'needs'],
            ['build-image', 'build', 'needs'],
            ['deploy-staging', 'staging', 'needs'],
            ['deploy-production', 'production', 'needs'],
          ],
          [[], [], ['test'], ['build-image', 'lint'], ['build-image']],
          'deploy-production',
          ['test', 'lint', 'build-image', 'deploy-staging'],
        ],
      },
      {
        args: [
          ['test', 'build', 'staging', 'production'],
          [
            ['test', 'test', 'needs'],
            ['lint', 'test', 'needs'],
            ['build-image', 'build', 'needs'],
            ['deploy-staging', 'staging', 'stage'],
            ['deploy-production', 'production', 'needs'],
          ],
          [[], [], ['test'], [], ['deploy-staging']],
          'deploy-production',
          ['test', 'lint', 'build-image', 'deploy-staging'],
        ],
      },
      {
        args: [
          ['test', 'build', 'production'],
          [
            ['test', 'test', 'stage'],
            ['build-image', 'build', 'stage'],
            ['deploy-production', 'production', 'needs'],
          ],
          [[], [], []],
          'deploy-production',
          ['test', 'build-image'],
        ],
        an: true,
      },
      {
        args: [
          ['test', 'production'],
          [['test', 'test', 'stage'], ['deploy-production', 'production', 'stage']],
          [[], []],
          'deploy-production',
          [],
        ],
        an: true,
      },
      {
        args: [
          ['test', 'build', 'staging'],
          [
            ['test', 'test', 'stage'],
            ['build-image', 'build', 'stage'],
            ['smoke-check', 'staging', 'stage'],
            ['deploy-staging', 'staging', 'stage'],
          ],
          [[], [], [], []],
          'deploy-staging',
          ['test', 'build-image', 'smoke-check', 'security-scan'],
        ],
        an: true,
      },
      {
        args: [
          ['test', 'build', 'staging', 'production'],
          [
            ['unit-22', 'test', 'needs'],
            ['unit-24', 'test', 'needs'],
            ['build-image', 'build', 'needs'],
            ['deploy-staging', 'staging', 'needs'],
            ['deploy-production', 'production', 'needs'],
          ],
          [[], ['unit-22'], ['unit-24'], ['build-image'], ['deploy-staging']],
          'deploy-production',
          ['unit-22', 'unit-24', 'deploy-production', 'security-scan'],
        ],
        an: true,
      },
      {
        args: [
          ['test', 'production'],
          [['test', 'test', 'stage']],
          [[]],
          'deploy-production',
          ['test'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only direct needs without transitive traversal', 'Chỉ kiểm phụ thuộc trực tiếp mà không duyệt bắc cầu'],
        ma: 'function bypassedPipelineGates(stages, jobDefs, needs, targetJob, requiredGates) {\n  const stageIdx = new Map(stages.map((s, i) => [s, i]));\n  const jobIdx = new Map(jobDefs.map((j, i) => [j[0], i]));\n  if (!jobIdx.has(targetJob)) return requiredGates.slice();\n  const idx = jobIdx.get(targetJob);\n  const direct = new Set();\n  if (jobDefs[idx][2] === \'stage\') {\n    const cs = stageIdx.get(jobDefs[idx][1]);\n    for (const [name, st] of jobDefs) if (stageIdx.get(st) < cs) direct.add(name);\n  } else {\n    for (const d of needs[idx]) if (jobIdx.has(d)) direct.add(d);\n  }\n  return requiredGates.filter((g) => !direct.has(g));\n}\n',
      },
      {
        ten: ['Treats empty needs[] as stage-order fallback', 'Coi needs rỗng giống như chạy theo thứ tự stage'],
        ma: 'function bypassedPipelineGates(stages, jobDefs, needs, targetJob, requiredGates) {\n  const stageIdx = new Map(stages.map((s, i) => [s, i]));\n  const jobIdx = new Map(jobDefs.map((j, i) => [j[0], i]));\n  if (!jobIdx.has(targetJob)) return requiredGates.slice();\n  const seen = new Set(), q = [targetJob];\n  while (q.length) {\n    const idx = jobIdx.get(q.shift());\n    const deps = needs[idx].length ? needs[idx].filter((d) => jobIdx.has(d))\n      : jobDefs.filter((j) => stageIdx.get(j[1]) < stageIdx.get(jobDefs[idx][1])).map((j) => j[0]);\n    for (const d of deps) if (!seen.has(d)) { seen.add(d); q.push(d); }\n  }\n  return requiredGates.filter((g) => !seen.has(g));\n}\n',
      },
      {
        ten: ['Always adds earlier-stage jobs even when mode is needs', 'Luôn cộng thêm mọi job ở stage trước ngay cả khi có needs'],
        ma: 'function bypassedPipelineGates(stages, jobDefs, needs, targetJob, requiredGates) {\n  const stageIdx = new Map(stages.map((s, i) => [s, i]));\n  const jobIdx = new Map(jobDefs.map((j, i) => [j[0], i]));\n  if (!jobIdx.has(targetJob)) return requiredGates.slice();\n  const seen = new Set(), q = [targetJob];\n  while (q.length) {\n    const idx = jobIdx.get(q.shift());\n    const cs = stageIdx.get(jobDefs[idx][1]);\n    const deps = jobDefs.filter((j) => stageIdx.get(j[1]) < cs).map((j) => j[0]);\n    if (jobDefs[idx][2] === \'needs\') for (const d of needs[idx]) if (jobIdx.has(d)) deps.push(d);\n    for (const d of deps) if (!seen.has(d)) { seen.add(d); q.push(d); }\n  }\n  return requiredGates.filter((g) => !seen.has(g));\n}\n',
      },
    ],
  }),
]);
