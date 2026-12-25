/** JGC 12.1 — Jenkins capstone: soát chéo quyền mượn credential theo phạm vi và chặn deploy cũ bằng milestone. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-12-1-jenkins', '12.1 Jenkins capstone: JCasC, agents, and pipelines', [
  bai({
    ten: 'Which Jenkins credential references fail pre-flight?',
    kho: 'EASY',
    phut: 10,
    ham: 'invalidJenkinsCredRefs',
    kieu: '(string[][] definedCreds, string[][] jobRefs) -> string[]',
    kn: ['credential scoping', 'set lookup', 'pre-flight audit'],
    en: '<p>Before pushing the LabFlow Jenkins controller configuration to Git, you run a pre-flight check to catch broken credential references before a build fails mid-run. This is a simplified model of Jenkins credential scoping (one folder level deep, without domain or credential-type checks) that follows the real scoping rules:</p><ul><li><code>definedCreds</code> lists available credentials as <code>[credId, scope]</code>, where <code>scope</code> is <code>"SYSTEM"</code>, <code>"GLOBAL"</code>, or a folder name such as <code>"labflow-ci"</code> or <code>"labflow-deploy"</code>.</li><li><code>jobRefs</code> lists pipeline references as <code>[jobName, folderName, credId]</code>, meaning job <code>jobName</code> inside <code>folderName</code> tries to borrow <code>credId</code>.</li><li>A reference is <strong>valid</strong> if and only if <code>definedCreds</code> has an entry with the same <code>credId</code> whose scope is either <code>"GLOBAL"</code> or <code>folderName</code>. Credentials with scope <code>"SYSTEM"</code> are for the Jenkins controller only and can never be used by jobs.</li></ul><p>Return every invalid reference formatted as <code>"jobName:credId"</code>, in order of its <strong>first</strong> appearance in <code>jobRefs</code>, with duplicates removed.</p>',
    vi: '<p>Trước khi đẩy cấu hình controller Jenkins của LabFlow lên Git, bạn chạy bước soát trước để bắt các chỗ gọi sai credential thay vì đợi build đỏ giữa chừng. Đây là mô hình rút gọn của luật phạm vi credential trên Jenkins (chỉ một cấp folder, bỏ qua kiểm tra domain và loại credential) và giữ đúng quy tắc thật:</p><ul><li><code>definedCreds</code> liệt kê các credential đã khai dưới dạng <code>[credId, scope]</code>, trong đó <code>scope</code> là <code>"SYSTEM"</code>, <code>"GLOBAL"</code> hoặc tên một folder như <code>"labflow-ci"</code>, <code>"labflow-deploy"</code>.</li><li><code>jobRefs</code> liệt kê các chỗ pipeline gọi tới dưới dạng <code>[jobName, folderName, credId]</code>, nghĩa là job <code>jobName</code> nằm trong <code>folderName</code> muốn mượn <code>credId</code>.</li><li>Một lời gọi là <strong>hợp lệ</strong> khi và chỉ khi <code>definedCreds</code> có ít nhất một mục khớp <code>credId</code> với phạm vi là <code>"GLOBAL"</code> hoặc đúng <code>folderName</code>. Credential có phạm vi <code>"SYSTEM"</code> chỉ dành cho controller Jenkins, job không bao giờ mượn được.</li></ul><p>Trả về mọi lời gọi không hợp lệ theo dạng <code>"jobName:credId"</code>, giữ thứ tự xuất hiện <strong>đầu tiên</strong> trong <code>jobRefs</code> và bỏ trùng lặp.</p>',
    yc: [
      ['If <code>jobRefs</code> is empty or every reference is valid, return <code>[]</code>.', 'Nếu <code>jobRefs</code> rỗng hoặc mọi lời gọi đều hợp lệ, trả về <code>[]</code>.'],
      ['The same <code>credId</code> may appear in multiple scopes (for example, defined separately in two different folders, or once in <code>"SYSTEM"</code> and once in a folder).', 'Cùng một <code>credId</code> có thể xuất hiện ở nhiều phạm vi (ví dụ khai riêng ở hai folder khác nhau, hoặc vừa có ở <code>"SYSTEM"</code> vừa có trong một folder).'],
      ['If the same job references the same invalid <code>credId</code> more than once, include <code>"jobName:credId"</code> only once at its first appearance.', 'Nếu cùng một job gọi lặp lại cùng một <code>credId</code> không hợp lệ, chỉ ghi <code>"jobName:credId"</code> một lần tại vị trí xuất hiện đầu tiên.'],
      ['All names and IDs are non-empty strings without colons, and folder names are never <code>"SYSTEM"</code> or <code>"GLOBAL"</code>.', 'Mọi tên và ID đều khác rỗng, không chứa dấu hai chấm, và tên folder không bao giờ là <code>"SYSTEM"</code> hay <code>"GLOBAL"</code>.'],
    ],
    goiY: [
      ['Store all <code>GLOBAL</code> credential IDs in one set, and store folder-scoped entries as <code>"folderName:credId"</code> keys in another set (skipping <code>"SYSTEM"</code> entries completely).', 'Lưu các ID phạm vi <code>GLOBAL</code> vào một tập hợp, và lưu các mục theo folder dưới dạng khoá <code>"folderName:credId"</code> vào tập hợp khác (bỏ qua hẳn các mục <code>"SYSTEM"</code>).'],
      ['Walk through <code>jobRefs</code> in order. If a reference is neither in the global set nor in the folder set, add <code>jobName + ":" + credId</code> to the result only if you have not already added it.', 'Duyệt <code>jobRefs</code> theo thứ tự. Nếu một lời gọi không có trong tập global lẫn tập theo folder, thêm <code>jobName + ":" + credId</code> vào kết quả khi chuỗi đó chưa từng được thêm.'],
    ],
    loi: [
      ['Treating <code>"SYSTEM"</code> credentials as usable by jobs: in Jenkins, agent SSH keys in <code>SYSTEM</code> scope are off-limits to pipelines.', 'Coi credential phạm vi <code>"SYSTEM"</code> là dùng được cho job: trên Jenkins, khoá SSH kết nối agent đặt ở <code>SYSTEM</code> thì pipeline không được mượn.'],
      ['Accepting a credential from a different folder, which breaks the isolation between <code>labflow-ci</code> and <code>labflow-deploy</code>.', 'Chấp nhận credential nằm ở folder khác, làm hỏng lớp tách biệt giữa <code>labflow-ci</code> và <code>labflow-deploy</code>.'],
      ['Mapping each <code>credId</code> to only one scope, so a second definition in another folder overwrites the first.', 'Lưu mỗi <code>credId</code> với đúng một phạm vi duy nhất, khiến bản khai ở folder sau ghi đè bản ở folder trước.'],
    ],
    gt: [
      'During on-call recovery after rebuilding a Jenkins controller from JCasC, a pre-flight credential check spots missing folder secrets and typos before a production deploy fails halfway through.',
      'Khi trực vận hành và phải dựng lại controller Jenkins từ JCasC, bước soát trước giúp phát hiện credential của folder bị tạo thiếu hoặc gõ sai ID trước khi lượt deploy production gãy giữa chừng.',
    ],
    tns: [
      tn('credential scope', 'phạm vi credential'),
      tn('pre-flight check', 'bước soát trước khi chạy'),
    ],
    dau: '/** definedCreds: [credId, scope]; jobRefs: [jobName, folderName, credId]. Returns unique invalid "jobName:credId" */\nfunction invalidJenkinsCredRefs(definedCreds, jobRefs) {\n  // Write your solution here\n  return [\'placeholder\'];\n}\n',
    giai: 'function invalidJenkinsCredRefs(definedCreds, jobRefs) {\n  const globalIds = new Set();\n  const folderPairs = new Set();\n  for (let i = 0; i < definedCreds.length; i++) {\n    const id = definedCreds[i][0];\n    const scope = definedCreds[i][1];\n    if (scope === \'GLOBAL\') {\n      globalIds.add(id);\n    } else if (scope !== \'SYSTEM\') {\n      folderPairs.add(scope + \':\' + id);\n    }\n  }\n  const seen = new Set();\n  const invalid = [];\n  for (let i = 0; i < jobRefs.length; i++) {\n    const job = jobRefs[i][0];\n    const folder = jobRefs[i][1];\n    const id = jobRefs[i][2];\n    const ok = globalIds.has(id) || folderPairs.has(folder + \':\' + id);\n    if (!ok) {\n      const label = job + \':\' + id;\n      if (!seen.has(label)) {\n        seen.add(label);\n        invalid.push(label);\n      }\n    }\n  }\n  return invalid;\n}\n',
    cases: [
      {
        args: [
          [['agent-ci-ssh', 'SYSTEM'], ['gitlab-read', 'GLOBAL'], ['ghcr-push', 'labflow-ci'], ['vps-ssh-key', 'labflow-deploy']],
          [['labflow', 'labflow-ci', 'gitlab-read'], ['labflow', 'labflow-ci', 'ghcr-psuh'], ['labflow', 'labflow-ci', 'agent-ci-ssh'], ['deploy-prod', 'labflow-deploy', 'vps-ssh-key']],
        ],
      },
      {
        args: [
          [['ghcr-push', 'labflow-ci'], ['vps-ssh-key', 'labflow-deploy']],
          [['labflow', 'labflow-ci', 'vps-ssh-key'], ['deploy-prod', 'labflow-deploy', 'vps-ssh-key']],
        ],
      },
      {
        args: [
          [['gitlab-read', 'GLOBAL'], ['ghcr-push', 'labflow-ci'], ['ghcr-read', 'labflow-ci'], ['vps-known-hosts', 'labflow-deploy']],
          [['labflow', 'labflow-ci', 'gitlab-read'], ['labflow', 'labflow-ci', 'ghcr-push'], ['labflow', 'labflow-ci', 'ghcr-read'], ['deploy-prod', 'labflow-deploy', 'vps-known-hosts']],
        ],
      },
      {
        args: [[['gitlab-read', 'GLOBAL']], []],
        an: true,
      },
      {
        args: [
          [['ghcr-push', 'labflow-ci']],
          [['labflow', 'labflow-ci', 'ghcr-psuh'], ['labflow', 'labflow-ci', 'ghcr-psuh'], ['nightly', 'labflow-ci', 'ghcr-psuh']],
        ],
        an: true,
      },
      {
        args: [
          [['registry-token', 'labflow-ci'], ['registry-token', 'labflow-staging'], ['ssh-key', 'SYSTEM'], ['ssh-key', 'labflow-deploy']],
          [['ci-build', 'labflow-ci', 'registry-token'], ['stage-sync', 'labflow-staging', 'registry-token'], ['qa-check', 'labflow-qa', 'registry-token'], ['deploy-prod', 'labflow-deploy', 'ssh-key'], ['ci-build', 'labflow-ci', 'ssh-key']],
        ],
        an: true,
      },
      {
        args: [
          [],
          [['deploy-prod', 'labflow-deploy', 'vps-ssh-key'], ['labflow', 'labflow-ci', 'ghcr-read']],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats SYSTEM credentials as usable by jobs', 'Cho phép job dùng credential phạm vi SYSTEM'],
        ma: 'function invalidJenkinsCredRefs(definedCreds, jobRefs) {\n  const globalIds = new Set();\n  const folderPairs = new Set();\n  for (const [id, scope] of definedCreds) {\n    if (scope === \'GLOBAL\' || scope === \'SYSTEM\') globalIds.add(id);\n    else folderPairs.add(scope + \':\' + id);\n  }\n  const seen = new Set(), invalid = [];\n  for (const [job, folder, id] of jobRefs) {\n    if (!globalIds.has(id) && !folderPairs.has(folder + \':\' + id)) {\n      const label = job + \':\' + id;\n      if (!seen.has(label)) { seen.add(label); invalid.push(label); }\n    }\n  }\n  return invalid;\n}\n',
      },
      {
        ten: ['Ignores folder boundaries and accepts any non-SYSTEM credential', 'Bỏ qua ranh giới folder và chấp nhận mọi credential khác SYSTEM'],
        ma: 'function invalidJenkinsCredRefs(definedCreds, jobRefs) {\n  const usable = new Set(definedCreds.filter(([, s]) => s !== \'SYSTEM\').map(([id]) => id));\n  const seen = new Set(), invalid = [];\n  for (const [job, , id] of jobRefs) {\n    if (!usable.has(id)) {\n      const label = job + \':\' + id;\n      if (!seen.has(label)) { seen.add(label); invalid.push(label); }\n    }\n  }\n  return invalid;\n}\n',
      },
      {
        ten: ['Stores only one scope per credential ID in a Map', 'Chỉ lưu một phạm vi cho mỗi credential ID trong Map'],
        ma: 'function invalidJenkinsCredRefs(definedCreds, jobRefs) {\n  const byId = new Map();\n  for (const [id, scope] of definedCreds) byId.set(id, scope);\n  const seen = new Set(), invalid = [];\n  for (const [job, folder, id] of jobRefs) {\n    const scope = byId.get(id);\n    if (scope !== \'GLOBAL\' && scope !== folder) {\n      const label = job + \':\' + id;\n      if (!seen.has(label)) { seen.add(label); invalid.push(label); }\n    }\n  }\n  return invalid;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which LabFlow builds survive milestone gates to deploy?',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'milestoneDeployBuilds',
    kieu: '(int[][] events, int deployMilestone) -> int[]',
    kn: ['pipeline milestones', 'state simulation', 'deploy ordering'],
    en: '<p>In LabFlow\'s <code>Jenkinsfile.deploy</code>, <code>lock</code> only queues concurrent production deploys; <code>milestone</code> steps stop an older build from overwriting a newer release after someone clicks a stale approval prompt. This is a simplified model of Jenkins\'s <code>milestone</code> step (tracking builds from their first milestone event onward, without modeling lock wait queues, timeouts, or controller restarts):</p><ul><li><code>events</code> is a chronological list of <code>[buildNumber, milestoneOrdinal]</code> pairs (both integers <code>&gt;= 1</code>) recording when a build reaches a milestone.</li><li><code>deployMilestone</code> (integer <code>&gt;= 1</code>) is the milestone ordinal that guards the production deploy stage (for example, <code>2</code> after the approval gate).</li><li>Process each event <code>[build, ord]</code> in order:<ul><li>If <code>build</code> was already aborted at an earlier event, ignore this event.</li><li>If any <strong>newer</strong> build (strictly larger <code>buildNumber</code>) has already passed any milestone with ordinal <code>&gt;= ord</code>, then <code>build</code> is <strong>aborted</strong> and cannot pass this or any later milestone.</li><li>Otherwise, <code>build</code> passes milestone <code>ord</code>. Any <strong>older</strong> build (strictly smaller <code>buildNumber</code>) that has already passed an earlier milestone (<code>&lt; ord</code>) and has not yet passed any milestone <code>&gt;= ord</code> is <strong>immediately aborted</strong> (so it cannot pass any later milestone either). If <code>ord === deployMilestone</code>, record <code>build</code> as deployed.</li></ul></li></ul><p>Return the list of deployed <code>buildNumber</code>s in the order they pass <code>deployMilestone</code>.</p>',
    vi: '<p>Trong tệp <code>Jenkinsfile.deploy</code> của LabFlow, <code>lock</code> chỉ xếp hàng các lượt deploy chạy cùng lúc; chính các bước <code>milestone</code> mới chặn lượt build cũ đè lên bản mới khi ai đó lỡ bấm duyệt một yêu cầu cũ. Đây là mô hình rút gọn của bước <code>milestone</code> trong Jenkins (theo dõi từng lượt build kể từ mốc đầu tiên nó đi qua, bỏ qua hàng đợi lock, quá hạn duyệt và khởi động lại controller):</p><ul><li><code>events</code> là danh sách theo thời gian gồm các cặp <code>[buildNumber, milestoneOrdinal]</code> (đều là số nguyên <code>&gt;= 1</code>), ghi lại thời điểm một lượt build chạm tới một mốc milestone.</li><li><code>deployMilestone</code> (số nguyên <code>&gt;= 1</code>) là số thứ tự của mốc chắn ngay trước bước deploy production (ví dụ mốc <code>2</code> sau bước duyệt).</li><li>Xử lý lần lượt từng sự kiện <code>[build, ord]</code>:<ul><li>Nếu <code>build</code> đã bị huỷ ở một sự kiện trước đó, bỏ qua sự kiện này.</li><li>Nếu đã có bất kỳ lượt build <strong>mới hơn</strong> (có <code>buildNumber</code> lớn hơn hẳn) đi qua một mốc có số thứ tự <code>&gt;= ord</code>, thì <code>build</code> bị <strong>huỷ</strong> và không thể đi qua mốc này hay bất kỳ mốc nào sau đó.</li><li>Ngược lại, <code>build</code> vượt qua mốc <code>ord</code>. Mọi lượt build <strong>cũ hơn</strong> (có <code>buildNumber</code> nhỏ hơn hẳn) đã qua một mốc trước đó (<code>&lt; ord</code>) nhưng chưa qua mốc nào <code>&gt;= ord</code> đều bị <strong>huỷ ngay lập tức</strong> (nên không thể đi qua mốc nào sau đó nữa). Nếu <code>ord === deployMilestone</code>, ghi nhận <code>build</code> được deploy.</li></ul></li></ul><p>Trả về danh sách các <code>buildNumber</code> được deploy theo đúng thứ tự chúng đi qua <code>deployMilestone</code>.</p>',
    yc: [
      ['If <code>events</code> is empty or no build passes <code>deployMilestone</code>, return <code>[]</code>.', 'Nếu <code>events</code> rỗng hoặc không có lượt nào qua được <code>deployMilestone</code>, trả về <code>[]</code>.'],
      ['For any single build, its milestone ordinals in <code>events</code> appear in strictly increasing order, though a build may skip optional milestones (for example, passing milestone 3 without an earlier milestone 2 event).', 'Với mỗi lượt build riêng lẻ, số thứ tự mốc của nó trong <code>events</code> luôn tăng dần chặt, nhưng một lượt có thể bỏ qua các mốc tuỳ chọn (ví dụ đi thẳng qua mốc 3 mà không có sự kiện mốc 2 trước đó).'],
      ['A newer build can still deploy after an older build already deployed — milestones only abort <em>older</em> builds that have not yet passed.', 'Một lượt build mới hơn vẫn deploy bình thường sau khi lượt cũ đã deploy — milestone chỉ huỷ các lượt <em>cũ hơn</em> chưa kịp đi qua mốc.'],
    ],
    goiY: [
      ['Keep a set <code>aborted</code> of canceled build numbers, a map <code>maxPassed</code> storing the highest build number that has passed each milestone ordinal, and a map <code>lastOrd</code> storing the highest milestone ordinal each active build has passed so far.', 'Giữ một tập hợp <code>aborted</code> chứa các lượt đã bị huỷ, một bảng <code>maxPassed</code> lưu số build cao nhất từng vượt qua mỗi mốc, và một bảng <code>lastOrd</code> lưu mốc cao nhất mà từng lượt đang chạy đã đi qua.'],
      ['Before letting <code>build</code> pass <code>ord</code>, scan <code>maxPassed</code> for any key <code>m &gt;= ord</code> whose value is strictly greater than <code>build</code>. If you find one, add <code>build</code> to <code>aborted</code>.', 'Trước khi cho <code>build</code> qua mốc <code>ord</code>, kiểm xem trong <code>maxPassed</code> có khoá <code>m &gt;= ord</code> nào mang giá trị lớn hơn hẳn <code>build</code> không. Nếu có, thêm <code>build</code> vào <code>aborted</code>.'],
      ['When <code>build</code> passes <code>ord</code>, update <code>maxPassed</code> and <code>lastOrd</code>, immediately add every <code>otherBuild &lt; build</code> in <code>lastOrd</code> with <code>lastOrd.get(otherBuild) &lt; ord</code> to <code>aborted</code>, and push <code>build</code> to the result if <code>ord === deployMilestone</code>.', 'Khi <code>build</code> qua mốc <code>ord</code>, cập nhật <code>maxPassed</code> và <code>lastOrd</code>, đưa ngay vào <code>aborted</code> mọi <code>otherBuild &lt; build</code> trong <code>lastOrd</code> có mốc hiện tại nhỏ hơn <code>ord</code>, rồi thêm <code>build</code> vào kết quả nếu <code>ord === deployMilestone</code>.'],
    ],
    loi: [
      ['Checking only <code>maxPassed.get(ord)</code> instead of all milestones <code>m &gt;= ord</code>: a newer build already past milestone 2 also supersedes older builds trying to pass milestone 1.', 'Chỉ kiểm <code>maxPassed.get(ord)</code> thay vì mọi mốc <code>m &gt;= ord</code>: lượt mới đã qua mốc 2 cũng phải huỷ lượt cũ đang tới mốc 1.'],
      ['Waiting to abort older builds until they reach the same milestone: in Jenkins, when build 2 passes milestone 2, build 1 (waiting after milestone 1) is aborted immediately and cannot skip ahead to milestone 3.', 'Đợi lượt cũ chạm đúng mốc mới huỷ: trên Jenkins, khi lượt 2 qua mốc 2, lượt 1 (đang dừng sau mốc 1) bị huỷ ngay lập tức nên không thể nhảy thẳng qua mốc 3.'],
      ['Forgetting to remember aborted builds, letting a build canceled at milestone 1 still deploy if a later event for milestone 2 arrives.', 'Quên đánh dấu lượt đã bị huỷ, khiến một lượt đã rớt ở mốc 1 vẫn deploy được nếu có sự kiện mốc 2 đến sau.'],
      ['Blocking a newer build because an older build already passed <code>deployMilestone</code> earlier.', 'Chặn luôn lượt mới chỉ vì một lượt cũ hơn đã qua <code>deployMilestone</code> trước đó.'],
    ],
    gt: [
      'When two hotfixes land on main minutes apart during an incident, tracing milestone order tells you immediately whether an old approval click can accidentally roll production backward.',
      'Khi hai bản vá nóng được đẩy lên main cách nhau vài phút trong lúc trực sự cố, lần theo thứ tự milestone giúp bạn biết chắc một cú bấm duyệt cũ có làm production tụt về bản cũ hay không.',
    ],
    tns: [
      tn('milestone step', 'bước milestone'),
      tn('superseded build', 'lượt build bị bản mới thay thế'),
    ],
    dau: '/** events: [buildNumber, milestoneOrdinal] in time order. Returns buildNumbers that pass deployMilestone */\nfunction milestoneDeployBuilds(events, deployMilestone) {\n  // Write your solution here\n  return [-1];\n}\n',
    giai: 'function milestoneDeployBuilds(events, deployMilestone) {\n  const aborted = new Set();\n  const maxPassed = new Map();\n  const lastOrd = new Map();\n  const deployed = [];\n  for (let i = 0; i < events.length; i++) {\n    const build = events[i][0];\n    const ord = events[i][1];\n    if (aborted.has(build)) continue;\n    let superseded = false;\n    for (const [m, maxB] of maxPassed.entries()) {\n      if (m >= ord && maxB > build) {\n        superseded = true;\n        break;\n      }\n    }\n    if (superseded) {\n      aborted.add(build);\n      continue;\n    }\n    const prev = maxPassed.get(ord) || 0;\n    if (build > prev) maxPassed.set(ord, build);\n    lastOrd.set(build, ord);\n    for (const [otherBuild, otherOrd] of lastOrd.entries()) {\n      if (otherBuild < build && otherOrd < ord) {\n        aborted.add(otherBuild);\n      }\n    }\n    if (ord === deployMilestone) deployed.push(build);\n  }\n  return deployed;\n}\n',
    cases: [
      {
        args: [[[10, 1], [11, 1], [11, 2], [10, 2]], 2],
      },
      {
        args: [[[10, 1], [11, 1], [10, 2], [11, 2]], 2],
      },
      {
        args: [[[12, 1], [11, 1], [11, 2], [12, 2]], 2],
      },
      {
        args: [[], 2],
        an: true,
      },
      {
        args: [[[20, 3], [15, 2], [25, 1], [25, 2]], 2],
        an: true,
      },
      {
        args: [[[1, 1], [2, 1], [2, 2], [1, 3]], 3],
        an: true,
      },
      {
        args: [[[5, 1], [6, 1], [7, 1]], 2],
        an: true,
      },
      {
        args: [[[1, 1], [1, 2], [1, 3], [2, 1], [3, 1], [3, 2], [2, 2], [4, 1], [4, 2], [4, 3], [3, 3]], 3],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Only checks exact milestone ordinal instead of >= ordinal', 'Chỉ so đúng số thứ tự mốc thay vì mọi mốc >= ord'],
        ma: 'function milestoneDeployBuilds(events, deployMilestone) {\n  const aborted = new Set();\n  const maxPassed = new Map();\n  const lastOrd = new Map();\n  const deployed = [];\n  for (const [build, ord] of events) {\n    if (aborted.has(build)) continue;\n    if ((maxPassed.get(ord) || 0) > build) { aborted.add(build); continue; }\n    maxPassed.set(ord, Math.max(maxPassed.get(ord) || 0, build));\n    lastOrd.set(build, ord);\n    for (const [ob, om] of lastOrd.entries()) if (ob < build && om < ord) aborted.add(ob);\n    if (ord === deployMilestone) deployed.push(build);\n  }\n  return deployed;\n}\n',
      },
      {
        ten: ['Does not keep track of aborted builds across milestones', 'Không nhớ các lượt build đã bị huỷ ở mốc trước'],
        ma: 'function milestoneDeployBuilds(events, deployMilestone) {\n  const maxPassed = new Map();\n  const deployed = [];\n  for (const [build, ord] of events) {\n    let sup = false;\n    for (const [m, maxB] of maxPassed.entries()) if (m >= ord && maxB > build) sup = true;\n    if (sup) continue;\n    maxPassed.set(ord, Math.max(maxPassed.get(ord) || 0, build));\n    if (ord === deployMilestone) deployed.push(build);\n  }\n  return deployed;\n}\n',
      },
      {
        ten: ['Does not immediately abort older builds at earlier milestones when a newer build passes', 'Không huỷ ngay lượt cũ đang ở mốc trước khi lượt mới đi qua mốc sau'],
        ma: 'function milestoneDeployBuilds(events, deployMilestone) {\n  const aborted = new Set();\n  const maxPassed = new Map();\n  const deployed = [];\n  for (const [build, ord] of events) {\n    if (aborted.has(build)) continue;\n    let sup = false;\n    for (const [m, maxB] of maxPassed.entries()) if (m >= ord && maxB > build) sup = true;\n    if (sup) { aborted.add(build); continue; }\n    maxPassed.set(ord, Math.max(maxPassed.get(ord) || 0, build));\n    if (ord === deployMilestone) deployed.push(build);\n  }\n  return deployed;\n}\n',
      },
      {
        ten: ['Aborts any build whenever another build already passed the milestone', 'Huỷ luôn lượt mới nếu đã có lượt khác qua mốc đó'],
        ma: 'function milestoneDeployBuilds(events, deployMilestone) {\n  const aborted = new Set();\n  const seenOrd = new Set();\n  const deployed = [];\n  for (const [build, ord] of events) {\n    if (aborted.has(build)) continue;\n    if (seenOrd.has(ord)) { aborted.add(build); continue; }\n    seenOrd.add(ord);\n    if (ord === deployMilestone) deployed.push(build);\n  }\n  return deployed;\n}\n',
      },
    ],
  }),
]);
