/** JGC 10.1 — sao lưu và nâng cấp Jenkins: kiểm phục hồi theo tờ kê khai và lập kế hoạch nâng dòng LTS. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-10-1-sao-luu-nang-cap', '10.1 Backing up and upgrading Jenkins', [
  bai({
    ten: 'Verify a Jenkins restore against its manifest',
    kho: 'EASY',
    phut: 10,
    ham: 'verifyRestoreManifest',
    kieu: '(string[] manifestPaths, string[] manifestHashes, string[] restoredPaths, string[] restoredHashes) -> string[]',
    kn: ['hash map', 'backup verification', 'sorting'],
    en: '<p>Before upgrading the LabFlow Jenkins controller, you run a restore drill in an isolated directory. This is a simplified model of Jenkins backup verification: the main backup archive lists relative paths and checksums in a manifest, while <code>secrets/master.key</code> is stored separately and must be copied back after unpacking.</p><p>Given parallel arrays <code>manifestPaths</code> and <code>manifestHashes</code> (expected files and checksums from the manifest) and parallel arrays <code>restoredPaths</code> and <code>restoredHashes</code> (files actually found in the restored directory and their computed checksums), return every verification error:</p><ul><li>For each manifest entry, if <code>manifestPaths[i]</code> is missing from <code>restoredPaths</code>, report <code>MISSING:&lt;path&gt;</code>.</li><li>If <code>manifestPaths[i]</code> is present but its restored checksum differs from <code>manifestHashes[i]</code>, report <code>MISMATCH:&lt;path&gt;</code>.</li><li>If <code>secrets/master.key</code> is not present in <code>restoredPaths</code>, also report <code>MISSING:secrets/master.key</code>.</li></ul><p>Return the list of error strings sorted in ascending ASCII (standard lexicographical) order, or an empty array if every check passes.</p>',
    vi: '<p>Trước khi nâng cấp Jenkins controller của dự án LabFlow, bạn diễn tập phục hồi vào một thư mục cô lập. Đây là mô hình rút gọn của bước kiểm gói sao lưu Jenkins: gói chính đi kèm tờ kê khai ghi đường dẫn tương đối và mã băm của từng tệp, còn <code>secrets/master.key</code> được cất riêng và phải chép trả lại sau khi giải gói.</p><p>Cho hai mảng song song <code>manifestPaths</code> và <code>manifestHashes</code> (tệp và mã băm kỳ vọng trong tờ kê khai) cùng hai mảng song song <code>restoredPaths</code> và <code>restoredHashes</code> (tệp thực tế trong thư mục phục hồi và mã băm tính lại được), hãy trả về mọi lỗi phát hiện được:</p><ul><li>Với từng mục trong tờ kê khai, nếu <code>manifestPaths[i]</code> không có trong <code>restoredPaths</code>, ghi <code>MISSING:&lt;path&gt;</code>.</li><li>Nếu <code>manifestPaths[i]</code> có mặt nhưng mã băm khác <code>manifestHashes[i]</code>, ghi <code>MISMATCH:&lt;path&gt;</code>.</li><li>Nếu <code>secrets/master.key</code> không có trong <code>restoredPaths</code>, ghi thêm <code>MISSING:secrets/master.key</code>.</li></ul><p>Trả về danh sách chuỗi lỗi đã sắp tăng dần theo thứ tự mã ASCII (thứ tự từ điển chuẩn), hoặc mảng rỗng nếu mọi kiểm tra đều đạt.</p>',
    yc: [
      ['Paths inside <code>manifestPaths</code> are unique and never contain <code>secrets/master.key</code>; paths inside <code>restoredPaths</code> are also unique.', 'Đường dẫn trong <code>manifestPaths</code> không trùng nhau và không bao giờ chứa <code>secrets/master.key</code>; đường dẫn trong <code>restoredPaths</code> cũng không trùng nhau.'],
      ['Ignore extra files in <code>restoredPaths</code> that are not listed in the manifest (other than checking that <code>secrets/master.key</code> exists with any checksum).', 'Bỏ qua các tệp thừa trong <code>restoredPaths</code> không có trong tờ kê khai (chỉ cần kiểm xem <code>secrets/master.key</code> có mặt với bất kỳ mã băm nào hay không).'],
      ['If <code>manifestPaths</code> is empty, still check whether <code>secrets/master.key</code> is present in <code>restoredPaths</code>.', 'Nếu <code>manifestPaths</code> rỗng, vẫn phải kiểm xem <code>secrets/master.key</code> có trong <code>restoredPaths</code> hay không.'],
      ['Sort the final strings in ascending ASCII order (so <code>MISMATCH:...</code> comes before <code>MISSING:...</code>).', 'Sắp danh sách kết quả tăng dần theo mã ASCII (vì vậy <code>MISMATCH:...</code> đứng trước <code>MISSING:...</code>).'],
    ],
    goiY: [
      ['Store every pair <code>(restoredPaths[j], restoredHashes[j])</code> in a <code>Map</code> so each lookup takes O(1) time.', 'Đưa mọi cặp <code>(restoredPaths[j], restoredHashes[j])</code> vào một <code>Map</code> để tra cứu trong O(1).'],
      ['Loop over <code>manifestPaths</code>: if the map does not have the path, push <code>MISSING:...</code>; else if the hash differs, push <code>MISMATCH:...</code>.', 'Duyệt <code>manifestPaths</code>: nếu map không có đường dẫn đó thì thêm <code>MISSING:...</code>; còn nếu mã băm khác thì thêm <code>MISMATCH:...</code>.'],
      ['After the loop, check <code>!restored.has(\'secrets/master.key\')</code>, then sort the results with an ASCII comparator.', 'Sau vòng lặp, kiểm <code>!restored.has(\'secrets/master.key\')</code>, rồi sắp danh sách kết quả theo thứ tự mã ASCII.'],
    ],
    loi: [
      ['Forgetting to check <code>secrets/master.key</code>: unpacking the archive alone passes manifest checks, yet Jenkins cannot decrypt credentials without the separate key.', 'Quên kiểm <code>secrets/master.key</code>: chỉ giải gói chính thì tờ kê khai vẫn khớp, nhưng Jenkins không giải mã được credential nếu thiếu chìa cất riêng.'],
      ['Only checking file existence and skipping checksum comparison, which misses truncated or corrupted XML files.', 'Chỉ kiểm tệp có tồn tại hay không mà bỏ qua mã băm, nên lọt các tệp XML bị cắt cụt hoặc hỏng.'],
      ['Flagging extra restored files as errors instead of ignoring them, or returning errors in unsorted order.', 'Báo lỗi cả những tệp thừa trong thư mục phục hồi thay vì bỏ qua, hoặc quên sắp thứ tự kết quả.'],
    ],
    gt: [
      'Use this verification step during periodic restore drills and right before a Jenkins upgrade to prove that the restored files match the manifest checksums and that the separately stored master key is present.',
      'Kỹ năng này dùng trong các buổi diễn tập phục hồi định kỳ và ngay trước giờ nâng cấp Jenkins để chứng minh các tệp phục hồi khớp mã băm trong tờ kê khai và tệp master.key cất riêng đã được chép trả lại.',
    ],
    tns: [
      { en: 'manifest', vi: 'tờ kê khai' },
      { en: 'checksum', vi: 'mã băm kiểm tra' },
    ],
    dau: '/** Returns sorted verification errors (MISSING:<path>, MISMATCH:<path>) for a restored JENKINS_HOME */\nfunction verifyRestoreManifest(manifestPaths, manifestHashes, restoredPaths, restoredHashes) {\n  // Write your solution here\n  return [\'MISSING:secrets/master.key\'];\n}\n',
    giai: 'function verifyRestoreManifest(manifestPaths, manifestHashes, restoredPaths, restoredHashes) {\n  const restored = new Map();\n  for (let i = 0; i < restoredPaths.length; i++) {\n    restored.set(restoredPaths[i], restoredHashes[i]);\n  }\n  const errors = [];\n  for (let i = 0; i < manifestPaths.length; i++) {\n    const p = manifestPaths[i];\n    if (!restored.has(p)) {\n      errors.push(\'MISSING:\' + p);\n    } else if (restored.get(p) !== manifestHashes[i]) {\n      errors.push(\'MISMATCH:\' + p);\n    }\n  }\n  if (!restored.has(\'secrets/master.key\')) {\n    errors.push(\'MISSING:secrets/master.key\');\n  }\n  errors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return errors;\n}\n',
    cases: [
      {
        args: [
          ['config.xml', 'jobs/labflow-api/config.xml', 'plugins/git.jpi'],
          ['h1', 'h2', 'h3'],
          ['config.xml', 'jobs/labflow-api/config.xml', 'plugins/git.jpi', 'secrets/master.key'],
          ['h1', 'h2', 'h3', 'sep1'],
        ],
      },
      {
        args: [
          ['config.xml', 'jobs/labflow-api/config.xml', 'jobs/labflow-api/nextBuildNumber'],
          ['h1', 'h2', 'h3'],
          ['config.xml', 'jobs/labflow-api/config.xml', 'secrets/master.key'],
          ['h1', 'h2-trunc', 'sep1'],
        ],
      },
      {
        args: [
          ['config.xml', 'credentials.xml'],
          ['h1', 'h2'],
          ['config.xml', 'credentials.xml'],
          ['h1', 'h2'],
        ],
      },
      {
        args: [
          [],
          [],
          [],
          [],
        ],
        an: true,
      },
      {
        args: [
          [],
          [],
          ['secrets/master.key'],
          ['sep-ok'],
        ],
        an: true,
      },
      {
        args: [
          ['plugins/git.jpi', 'config.xml', 'secrets/hudson.util.Secret'],
          ['p1', 'c1', 's1'],
          ['config.xml', 'extra/readme.txt', 'plugins/git.jpi'],
          ['c-bad', 'x1', 'p-bad'],
        ],
        an: true,
      },
      {
        args: [
          ['jobs/labflow-web/config.xml', 'jobs/labflow-api/config.xml'],
          ['w1', 'a1'],
          ['jobs/labflow-web/config.xml', 'jobs/labflow-api/config.xml', 'secrets/master.key', 'cache/tmp.bin'],
          ['w1', 'a1', 'sep2', 'tmp1'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Forgets to check secrets/master.key', 'Quên kiểm secrets/master.key'],
        ma: 'function verifyRestoreManifest(manifestPaths, manifestHashes, restoredPaths, restoredHashes) {\n  const restored = new Map();\n  for (let i = 0; i < restoredPaths.length; i++) restored.set(restoredPaths[i], restoredHashes[i]);\n  const errors = [];\n  for (let i = 0; i < manifestPaths.length; i++) {\n    const p = manifestPaths[i];\n    if (!restored.has(p)) errors.push(\'MISSING:\' + p);\n    else if (restored.get(p) !== manifestHashes[i]) errors.push(\'MISMATCH:\' + p);\n  }\n  errors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return errors;\n}\n',
      },
      {
        ten: ['Checks file existence only and skips checksums', 'Chỉ kiểm tệp có mặt mà bỏ qua so mã băm'],
        ma: 'function verifyRestoreManifest(manifestPaths, manifestHashes, restoredPaths, restoredHashes) {\n  const restored = new Set(restoredPaths);\n  const errors = [];\n  for (let i = 0; i < manifestPaths.length; i++) {\n    if (!restored.has(manifestPaths[i])) errors.push(\'MISSING:\' + manifestPaths[i]);\n  }\n  if (!restored.has(\'secrets/master.key\')) errors.push(\'MISSING:secrets/master.key\');\n  errors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return errors;\n}\n',
      },
      {
        ten: ['Does not sort the output errors', 'Không sắp thứ tự danh sách lỗi trả về'],
        ma: 'function verifyRestoreManifest(manifestPaths, manifestHashes, restoredPaths, restoredHashes) {\n  const restored = new Map();\n  for (let i = 0; i < restoredPaths.length; i++) restored.set(restoredPaths[i], restoredHashes[i]);\n  const errors = [];\n  for (let i = 0; i < manifestPaths.length; i++) {\n    const p = manifestPaths[i];\n    if (!restored.has(p)) errors.push(\'MISSING:\' + p);\n    else if (restored.get(p) !== manifestHashes[i]) errors.push(\'MISMATCH:\' + p);\n  }\n  if (!restored.has(\'secrets/master.key\')) errors.push(\'MISSING:secrets/master.key\');\n  return errors;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Plan a Jenkins LTS upgrade and Java check',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'planLtsUpgrade',
    kieu: '(string[] baselines, string currentVersion, string targetVersion, string[] nodeNames, int[] nodeJavas) -> string[]',
    kn: ['version parsing', 'policy validation', 'filtering'],
    en: '<p>You are drafting the one-page upgrade ticket for the LabFlow Jenkins server. This is a simplified model of Jenkins LTS upgrade rules and the Jenkins Java Support Policy: LTS versions have three numeric parts (<code>major.minor.patch</code>, such as <code>2.580.3</code>), while weekly versions have two parts (<code>major.minor</code>, such as <code>2.580</code>). Starting from LTS baseline <code>2.555</code>, both the controller and every agent must run Java <code>21</code> or <code>25</code>.</p><p>Given <code>baselines</code> (known LTS baselines <code>major.minor</code> in ascending version order, without duplicates), <code>currentVersion</code> (weekly or LTS), <code>targetVersion</code> (LTS), and parallel arrays <code>nodeNames</code> and <code>nodeJavas</code> (controller and agents with their Java major versions), evaluate the upgrade in this order:</p><ul><li><strong>Step 1 — Path check:</strong> Compare version numbers numerically (so <code>2.99</code> is older than <code>2.541</code>). The target baseline <code>targetMajor.targetMinor</code> must appear in <code>baselines</code>. If <code>currentVersion</code> is weekly (2 parts), the target baseline must be <strong>greater than or equal to</strong> <code>currentVersion</code> (an LTS release such as <code>2.580.3</code> is weekly baseline <code>2.580</code> plus backported fixes, so moving from weekly <code>2.580</code> is an upgrade, whereas moving from weekly <code>2.581</code> would downgrade). If <code>currentVersion</code> is LTS (3 parts), either the target baseline must be strictly greater than the current baseline, or they must share the same baseline and <code>targetPatch &gt; currentPatch</code>. If this check fails, return <code>["BLOCK:INVALID_PATH"]</code>.</li><li><strong>Step 2 — Java check:</strong> If the target baseline is at least <code>2.555</code> (<code>targetMajor &gt; 2</code>, or <code>targetMajor === 2</code> and <code>targetMinor &gt;= 555</code>), every node in <code>nodeNames</code> must have <code>nodeJavas[i]</code> equal to <code>21</code> or <code>25</code>. If any node fails, return <code>BLOCK:JAVA:&lt;nodeName&gt;</code> for each failing node in the original order of <code>nodeNames</code>.</li><li><strong>Step 3 — Upgrade guides:</strong> Otherwise, return <code>GUIDE:&lt;baseline&gt;</code> for every baseline in <code>baselines</code> that is strictly greater than <code>(currentMajor, currentMinor)</code> and less than or equal to <code>(targetMajor, targetMinor)</code>, in ascending order.</li></ul>',
    vi: '<p>Bạn đang soạn phiếu nâng cấp một trang cho máy chủ Jenkins của LabFlow. Đây là mô hình rút gọn của luật nâng cấp Jenkins LTS và chính sách Java của Jenkins: bản LTS có ba phần số (<code>major.minor.patch</code>, ví dụ <code>2.580.3</code>), còn bản weekly có hai phần (<code>major.minor</code>, ví dụ <code>2.580</code>). Từ dòng LTS <code>2.555</code> trở đi, cả controller lẫn mọi agent đều phải chạy Java <code>21</code> hoặc <code>25</code>.</p><p>Cho <code>baselines</code> (danh sách các dòng LTS <code>major.minor</code> đã biết theo thứ tự tăng dần, không trùng), <code>currentVersion</code> (weekly hoặc LTS), <code>targetVersion</code> (LTS), cùng hai mảng song song <code>nodeNames</code> và <code>nodeJavas</code> (controller và các agent kèm bản Java chính đang cài), hãy xét theo đúng thứ tự sau:</p><ul><li><strong>Bước 1 — Kiểm đường nâng:</strong> So số phiên bản theo giá trị số (nên <code>2.99</code> cũ hơn <code>2.541</code>). Dòng gốc <code>targetMajor.targetMinor</code> của bản đích phải nằm trong <code>baselines</code>. Nếu <code>currentVersion</code> là weekly (2 phần), dòng gốc đích phải <strong>lớn hơn hoặc bằng</strong> <code>currentVersion</code> (bản LTS như <code>2.580.3</code> là bản gốc weekly <code>2.580</code> cộng các bản vá backport, nên chuyển từ weekly <code>2.580</code> là nâng cấp, còn từ weekly <code>2.581</code> là hạ cấp). Nếu <code>currentVersion</code> là LTS (3 phần), thì hoặc dòng gốc đích phải lớn hơn hẳn dòng gốc hiện tại, hoặc cùng dòng gốc và <code>targetPatch &gt; currentPatch</code>. Nếu không đạt, trả về <code>["BLOCK:INVALID_PATH"]</code>.</li><li><strong>Bước 2 — Kiểm Java:</strong> Nếu dòng gốc đích từ <code>2.555</code> trở lên (<code>targetMajor &gt; 2</code>, hoặc <code>targetMajor === 2</code> và <code>targetMinor &gt;= 555</code>), mọi node trong <code>nodeNames</code> phải có <code>nodeJavas[i]</code> bằng <code>21</code> hoặc <code>25</code>. Nếu có node nào không đạt, trả về <code>BLOCK:JAVA:&lt;nodeName&gt;</code> cho từng node hỏng theo đúng thứ tự trong <code>nodeNames</code>.</li><li><strong>Bước 3 — Hướng dẫn cần đọc:</strong> Ngược lại, trả về <code>GUIDE:&lt;baseline&gt;</code> cho mọi dòng trong <code>baselines</code> lớn hơn hẳn <code>(currentMajor, currentMinor)</code> và nhỏ hơn hoặc bằng <code>(targetMajor, targetMinor)</code>, theo thứ tự tăng dần.</li></ul>',
    yc: [
      ['Every version part is a non-negative integer without leading zeros. <code>targetVersion</code> always has 3 parts; <code>currentVersion</code> has 2 or 3 parts.', 'Mọi phần của số phiên bản là số nguyên không âm không có số 0 đứng đầu. <code>targetVersion</code> luôn có 3 phần; <code>currentVersion</code> có 2 hoặc 3 phần.'],
      ['If <code>baselines</code> is empty, the target baseline is not in <code>baselines</code>, so return <code>["BLOCK:INVALID_PATH"]</code>.', 'Nếu <code>baselines</code> rỗng, dòng gốc đích không có trong <code>baselines</code> nên trả về <code>["BLOCK:INVALID_PATH"]</code>.'],
      ['Upgrading within the same baseline (for example LTS <code>2.580.1</code> to <code>2.580.3</code>, or weekly <code>2.580</code> to LTS <code>2.580.3</code>) crosses zero newer LTS lines, so Step 3 returns <code>[]</code>.', 'Nâng trong cùng một dòng gốc (ví dụ LTS <code>2.580.1</code> lên <code>2.580.3</code>, hoặc weekly <code>2.580</code> lên LTS <code>2.580.3</code>) không đi qua dòng LTS mới hơn nào, nên Bước 3 trả về <code>[]</code>.'],
      ['If the target baseline is older than <code>2.555</code>, Step 2 does not block any node in this simplified model; if <code>nodeNames</code> is empty, no node is blocked.', 'Nếu dòng gốc đích cũ hơn <code>2.555</code>, Bước 2 không chặn node nào trong mô hình rút gọn này; nếu <code>nodeNames</code> rỗng, không có node nào bị chặn.'],
    ],
    goiY: [
      ['Write two small helpers: one to split a version string into numeric parts <code>s.split(\'.\').map(Number)</code>, and one to compare two <code>(major, minor)</code> pairs numerically.', 'Viết hai hàm nhỏ: một hàm tách chuỗi phiên bản thành mảng số <code>s.split(\'.\').map(Number)</code>, và một hàm so hai cặp <code>(major, minor)</code> theo số.'],
      ['Validate Step 1 first: check that <code>targetMajor + \'.\' + targetMinor</code> is in <code>baselines</code>, then distinguish 2-part weekly (target baseline <code>&gt;=</code> current) from 3-part LTS (newer baseline, or same baseline with higher patch).', 'Kiểm Bước 1 trước: xác nhận <code>targetMajor + \'.\' + targetMinor</code> có trong <code>baselines</code>, rồi tách hai nhánh weekly 2 phần (dòng gốc đích <code>&gt;=</code> hiện tại) và LTS 3 phần (dòng gốc mới hơn, hoặc cùng dòng gốc với số patch lớn hơn).'],
      ['In Step 2, check <code>java !== 21 &amp;&amp; java !== 25</code> (not just <code>java &lt; 21</code>), because non-LTS Java releases like 22 or 23 are not supported.', 'Ở Bước 2, kiểm <code>java !== 21 &amp;&amp; java !== 25</code> (không chỉ <code>java &lt; 21</code>), vì các bản Java không phải LTS như 22 hay 23 không được hỗ trợ.'],
    ],
    loi: [
      ['Comparing version strings alphabetically (<code>"2.99" &gt; "2.555"</code>) instead of comparing numeric major and minor parts.', 'So chuỗi phiên bản theo thứ tự chữ cái (<code>"2.99" &gt; "2.555"</code>) thay vì so phần số major và minor.'],
      ['Checking <code>nodeJavas[i] &lt; 21</code> instead of allowing only Java <code>21</code> or <code>25</code>.', 'Chỉ kiểm <code>nodeJavas[i] &lt; 21</code> thay vì chỉ chấp nhận đúng Java <code>21</code> hoặc <code>25</code>.'],
      ['Rejecting weekly <code>2.580</code> moving to LTS <code>2.580.3</code> (using <code>&gt;</code> instead of <code>&gt;=</code> for weekly baselines), or including the current baseline in the <code>GUIDE:</code> list.', 'Chặn bản weekly <code>2.580</code> chuyển sang LTS <code>2.580.3</code> (dùng <code>&gt;</code> thay vì <code>&gt;=</code> cho bản weekly), hoặc đưa cả dòng gốc đang chạy vào danh sách <code>GUIDE:</code>.'],
    ],
    gt: [
      'Run this check before writing a Jenkins upgrade ticket so you know how many LTS upgrade guides to review and whether any build agent needs a Java upgrade first.',
      'Hãy chạy kiểm tra này trước khi viết phiếu nâng cấp Jenkins để biết cần đọc bao nhiêu mục upgrade guide và có agent nào phải nâng Java trước hay không.',
    ],
    tns: [
      { en: 'LTS baseline', vi: 'bản gốc LTS' },
      { en: 'upgrade guide', vi: 'hướng dẫn nâng cấp' },
    ],
    dau: '/** Returns path/Java blockers or the ordered list of GUIDE:<baseline> entries to read */\nfunction planLtsUpgrade(baselines, currentVersion, targetVersion, nodeNames, nodeJavas) {\n  // Write your solution here\n  return [\'BLOCK:INVALID_PATH\'];\n}\n',
    giai: 'function planLtsUpgrade(baselines, currentVersion, targetVersion, nodeNames, nodeJavas) {\n  const parse = (v) => v.split(\'.\').map(Number);\n  const cmpPair = (a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);\n  const cur = parse(currentVersion);\n  const tgt = parse(targetVersion);\n  const tgtLine = tgt[0] + \'.\' + tgt[1];\n  if (!baselines.includes(tgtLine)) return [\'BLOCK:INVALID_PATH\'];\n  const pairDiff = cmpPair(tgt, cur);\n  if (cur.length === 2) {\n    if (pairDiff < 0) return [\'BLOCK:INVALID_PATH\'];\n  } else {\n    if (pairDiff < 0 || (pairDiff === 0 && tgt[2] <= cur[2])) return [\'BLOCK:INVALID_PATH\'];\n  }\n  const needsJava21 = cmpPair(tgt, [2, 555]) >= 0;\n  if (needsJava21) {\n    const javaBlocks = [];\n    for (let i = 0; i < nodeNames.length; i++) {\n      if (nodeJavas[i] !== 21 && nodeJavas[i] !== 25) {\n        javaBlocks.push(\'BLOCK:JAVA:\' + nodeNames[i]);\n      }\n    }\n    if (javaBlocks.length > 0) return javaBlocks;\n  }\n  const guides = [];\n  for (let i = 0; i < baselines.length; i++) {\n    const b = parse(baselines[i]);\n    if (cmpPair(b, cur) > 0 && cmpPair(b, tgt) <= 0) {\n      guides.push(\'GUIDE:\' + baselines[i]);\n    }\n  }\n  return guides;\n}\n',
    cases: [
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.541.2',
          '2.580.3',
          ['controller', 'agent-linux-1'],
          [21, 17],
        ],
      },
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.560',
          '2.580.3',
          ['controller', 'agent-linux-1', 'agent-mac-1'],
          [21, 21, 25],
        ],
      },
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.580.3',
          '2.580.2',
          ['controller'],
          [21],
        ],
      },
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.580',
          '2.580.3',
          ['controller'],
          [21],
        ],
        an: true,
      },
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.581',
          '2.580.3',
          ['controller'],
          [21],
        ],
        an: true,
      },
      {
        args: [
          ['2.541', '2.555', '2.568', '2.580'],
          '2.580.1',
          '2.580.3',
          [],
          [],
        ],
        an: true,
      },
      {
        args: [
          ['2.99', '2.541', '2.555'],
          '2.99.1',
          '2.541.3',
          ['controller', 'agent-old'],
          [17, 17],
        ],
        an: true,
      },
      {
        args: [
          ['2.541', '2.555', '2.568'],
          '2.555.2',
          '2.568.1',
          ['controller', 'agent-a', 'agent-b'],
          [21, 22, 17],
        ],
        an: true,
      },
      {
        args: [
          [],
          '2.568.3',
          '2.580.1',
          [],
          [],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Accepts any Java >= 21 instead of only 21 or 25', 'Chấp nhận mọi Java >= 21 thay vì chỉ 21 hoặc 25'],
        ma: 'function planLtsUpgrade(baselines, currentVersion, targetVersion, nodeNames, nodeJavas) {\n  const parse = (v) => v.split(\'.\').map(Number);\n  const cmpPair = (a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);\n  const cur = parse(currentVersion);\n  const tgt = parse(targetVersion);\n  if (!baselines.includes(tgt[0] + \'.\' + tgt[1])) return [\'BLOCK:INVALID_PATH\'];\n  const d = cmpPair(tgt, cur);\n  if (cur.length === 2 ? d < 0 : (d < 0 || (d === 0 && tgt[2] <= cur[2]))) return [\'BLOCK:INVALID_PATH\'];\n  if (cmpPair(tgt, [2, 555]) >= 0) {\n    const blk = [];\n    for (let i = 0; i < nodeNames.length; i++) if (nodeJavas[i] < 21) blk.push(\'BLOCK:JAVA:\' + nodeNames[i]);\n    if (blk.length) return blk;\n  }\n  return baselines.filter((s) => { const b = parse(s); return cmpPair(b, cur) > 0 && cmpPair(b, tgt) <= 0; }).map((s) => \'GUIDE:\' + s);\n}\n',
      },
      {
        ten: ['Compares version strings lexicographically instead of numerically', 'So chuỗi phiên bản theo thứ tự chữ cái thay vì so số'],
        ma: 'function planLtsUpgrade(baselines, currentVersion, targetVersion, nodeNames, nodeJavas) {\n  const curParts = currentVersion.split(\'.\');\n  const tgtParts = targetVersion.split(\'.\');\n  const curLine = curParts[0] + \'.\' + curParts[1];\n  const tgtLine = tgtParts[0] + \'.\' + tgtParts[1];\n  if (!baselines.includes(tgtLine)) return [\'BLOCK:INVALID_PATH\'];\n  if (curParts.length === 2 ? tgtLine < curLine : (tgtLine < curLine || (tgtLine === curLine && Number(tgtParts[2]) <= Number(curParts[2])))) return [\'BLOCK:INVALID_PATH\'];\n  if (tgtLine >= \'2.555\') {\n    const blk = [];\n    for (let i = 0; i < nodeNames.length; i++) if (nodeJavas[i] !== 21 && nodeJavas[i] !== 25) blk.push(\'BLOCK:JAVA:\' + nodeNames[i]);\n    if (blk.length) return blk;\n  }\n  return baselines.filter((b) => b > curLine && b <= tgtLine).map((b) => \'GUIDE:\' + b);\n}\n',
      },
      {
        ten: ['Rejects weekly version moving to the same LTS baseline', 'Chặn bản weekly chuyển sang đúng dòng LTS cùng số gốc'],
        ma: 'function planLtsUpgrade(baselines, currentVersion, targetVersion, nodeNames, nodeJavas) {\n  const parse = (v) => v.split(\'.\').map(Number);\n  const cmpPair = (a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);\n  const cur = parse(currentVersion);\n  const tgt = parse(targetVersion);\n  if (!baselines.includes(tgt[0] + \'.\' + tgt[1])) return [\'BLOCK:INVALID_PATH\'];\n  const d = cmpPair(tgt, cur);\n  if (cur.length === 2 ? d <= 0 : (d < 0 || (d === 0 && tgt[2] <= cur[2]))) return [\'BLOCK:INVALID_PATH\'];\n  if (cmpPair(tgt, [2, 555]) >= 0) {\n    const blk = [];\n    for (let i = 0; i < nodeNames.length; i++) if (nodeJavas[i] !== 21 && nodeJavas[i] !== 25) blk.push(\'BLOCK:JAVA:\' + nodeNames[i]);\n    if (blk.length) return blk;\n  }\n  return baselines.filter((s) => { const b = parse(s); return cmpPair(b, cur) > 0 && cmpPair(b, tgt) <= 0; }).map((s) => \'GUIDE:\' + s);\n}\n',
      },
    ],
  }),
]);
