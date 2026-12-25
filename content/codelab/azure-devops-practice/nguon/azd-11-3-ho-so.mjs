/** AZD 11.3 — hồ sơ dự án: so lệch sơ đồ kiến trúc với Bicep và phân loại bí mật lộ theo lịch sử git. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-11-3-ho-so', '11.3 A portfolio project that proves it', [
  bai({
    ten: 'Does the diagram match your Bicep?',
    kho: 'EASY',
    phut: 11,
    ham: 'architectureDrift',
    kieu: '(string[] diagramTypes, string[] bicepTypes, string[] ignoredTypes) -> string[]',
    kn: ['set difference', 'normalization', 'sorting'],
    en: '<p>In the LabFlow Azure portfolio repo (<code>labflow-azure</code>), <code>docs/architecture.json</code> lists the node types drawn in the Mermaid diagram and <code>infra/</code> declares the Azure resources in Bicep. Before sharing the repo, you check whether the diagram and the Bicep code still tell the same story. This is a <strong>simplified model</strong> of that check: it compares resource type names only (without compiling Bicep, evaluating conditions or loops, or inspecting properties). Consistent with Azure Resource Manager, resource type comparisons are case-insensitive.</p><p>You are given three lists of strings:</p><ul><li><code>diagramTypes</code>: the <code>type</code> field of every node in <code>docs/architecture.json</code>. Entries starting with <code>microsoft.</code> (case-insensitive) are Azure resources; non-Azure entries such as <code>actor</code> or <code>cicd</code> are ignored.</li><li><code>bicepTypes</code>: Azure resource type names declared across your Bicep files (duplicates are possible if two resources share a type).</li><li><code>ignoredTypes</code>: supporting Azure resource types (such as <code>Microsoft.Authorization/roleAssignments</code> or <code>Microsoft.Insights/diagnosticSettings</code>) that are intentionally omitted from the high-level diagram.</li></ul><p>Report every unique mismatch in lowercase:</p><ul><li><code>\'diagram-only:\' + type</code> for each unique Azure resource type in <code>diagramTypes</code> that does not appear in <code>bicepTypes</code>.</li><li><code>\'bicep-only:\' + type</code> for each unique type in <code>bicepTypes</code> that does not appear in <code>diagramTypes</code> and is not in <code>ignoredTypes</code>.</li></ul><p>Return all mismatch strings sorted in ascending ASCII order, or <code>[]</code> if there is no drift.</p>',
    vi: '<p>Trong repo hồ sơ LabFlow trên Azure (<code>labflow-azure</code>), tệp <code>docs/architecture.json</code> liệt kê loại các nút vẽ trên sơ đồ Mermaid còn thư mục <code>infra/</code> khai báo tài nguyên thật bằng Bicep. Trước khi gửi đường dẫn repo, bạn kiểm xem sơ đồ và mã Bicep có còn nói cùng một chuyện không. Đây là <strong>mô hình rút gọn</strong> của phép kiểm đó: chỉ so tên loại tài nguyên (không biên dịch Bicep, không xét điều kiện hay vòng lặp, không so thuộc tính). Đúng với Azure Resource Manager, việc so tên loại tài nguyên không phân biệt chữ hoa chữ thường.</p><p>Cho ba mảng chuỗi:</p><ul><li><code>diagramTypes</code>: trường <code>type</code> của mọi nút trong <code>docs/architecture.json</code>. Mục bắt đầu bằng <code>microsoft.</code> (không phân biệt hoa thường) là tài nguyên Azure; các mục ngoài Azure như <code>actor</code> hay <code>cicd</code> được bỏ qua.</li><li><code>bicepTypes</code>: tên loại tài nguyên Azure khai báo trong các tệp Bicep (có thể lặp nếu có nhiều tài nguyên cùng loại).</li><li><code>ignoredTypes</code>: các loại tài nguyên hỗ trợ (như <code>Microsoft.Authorization/roleAssignments</code> hay <code>Microsoft.Insights/diagnosticSettings</code>) cố ý không vẽ trên sơ đồ tổng quan.</li></ul><p>Báo mọi sai lệch không trùng nhau bằng chữ thường:</p><ul><li><code>\'diagram-only:\' + type</code> với mỗi loại tài nguyên Azure trong <code>diagramTypes</code> nhưng không có trong <code>bicepTypes</code>.</li><li><code>\'bicep-only:\' + type</code> với mỗi loại trong <code>bicepTypes</code> nhưng không có trong <code>diagramTypes</code> và không nằm trong <code>ignoredTypes</code>.</li></ul><p>Trả về danh sách các chuỗi sai lệch sắp tăng dần theo thứ tự ASCII, hoặc <code>[]</code> nếu khớp hoàn toàn.</p>',
    yc: [
      ['If all arrays are empty or everything matches, return <code>[]</code>.', 'Nếu các mảng đều rỗng hoặc khớp hết, trả về <code>[]</code>.'],
      ['Compare all strings case-insensitively and emit every resource type in lowercase.', 'So sánh mọi chuỗi không phân biệt hoa thường và xuất tên loại tài nguyên bằng chữ thường.'],
      ['If a type in <code>ignoredTypes</code> is drawn in <code>diagramTypes</code> anyway but missing from <code>bicepTypes</code>, still report it as <code>diagram-only:</code>.', 'Nếu một loại trong <code>ignoredTypes</code> vẫn được vẽ ở <code>diagramTypes</code> nhưng thiếu trong <code>bicepTypes</code>, vẫn báo là <code>diagram-only:</code>.'],
      ['Report each mismatched type at most once, even if it appears multiple times in the input.', 'Mỗi loại bị lệch chỉ báo một lần, dù xuất hiện nhiều lần ở đầu vào.'],
    ],
    goiY: [
      ['Normalize every string with <code>.toLowerCase()</code> and store unique entries in three <code>Set</code>s: <code>diag</code> (only those starting with <code>\'microsoft.\'</code>), <code>bicep</code>, and <code>ignored</code>.', 'Chuẩn hoá mọi chuỗi bằng <code>.toLowerCase()</code> và lưu các mục duy nhất vào ba <code>Set</code>: <code>diag</code> (chỉ giữ mục bắt đầu bằng <code>\'microsoft.\'</code>), <code>bicep</code> và <code>ignored</code>.'],
      ['Add <code>\'diagram-only:\' + t</code> when <code>t</code> is in <code>diag</code> and not in <code>bicep</code>; add <code>\'bicep-only:\' + t</code> when <code>t</code> is in <code>bicep</code>, not in <code>diag</code>, and not in <code>ignored</code>.', 'Thêm <code>\'diagram-only:\' + t</code> khi <code>t</code> thuộc <code>diag</code> mà không thuộc <code>bicep</code>; thêm <code>\'bicep-only:\' + t</code> khi <code>t</code> thuộc <code>bicep</code>, không thuộc <code>diag</code> và không thuộc <code>ignored</code>.'],
      ['Sort the final list with standard lexicographical order before returning.', 'Sắp danh sách kết quả theo thứ tự từ điển chuẩn trước khi trả về.'],
    ],
    loi: [
      ['Forgetting to filter out non-Azure nodes (<code>actor</code>, <code>cicd</code>) from <code>diagramTypes</code>, causing false <code>diagram-only:</code> errors.', 'Quên lọc bỏ các nút ngoài Azure (<code>actor</code>, <code>cicd</code>) trong <code>diagramTypes</code>, gây báo sai <code>diagram-only:</code>.'],
      ['Forgetting to exclude <code>ignoredTypes</code> when checking <code>bicepTypes</code>, which flags helper resources like <code>roleAssignments</code>.', 'Quên loại trừ <code>ignoredTypes</code> khi kiểm <code>bicepTypes</code>, làm báo nhầm các tài nguyên hỗ trợ như <code>roleAssignments</code>.'],
      ['Comparing strings case-sensitively: <code>Microsoft.KeyVault/vaults</code> and <code>microsoft.keyvault/vaults</code> are the same ARM type.', 'So sánh phân biệt hoa thường: <code>Microsoft.KeyVault/vaults</code> và <code>microsoft.keyvault/vaults</code> là cùng một loại ARM.'],
    ],
    gt: [
      'Running an automated diagram-versus-IaC check in CI catches architecture drift as soon as someone removes a module or adds a resource, keeping handover docs truthful during on-call incidents.',
      'Chạy bước tự động so sơ đồ với mã hạ tầng trong CI giúp bắt lệch kiến trúc ngay khi có người xoá module hoặc thêm tài nguyên, giữ tài liệu bàn giao luôn đúng sự thật lúc trực sự cố.',
    ],
    tns: [
      tn('architecture drift', 'lệch kiến trúc'),
      tn('resource type', 'loại tài nguyên'),
    ],
    dau: '/** Returns sorted lowercase drift entries (\'bicep-only:...\' / \'diagram-only:...\'). */\nfunction architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  const diag = new Set();\n  for (let i = 0; i < diagramTypes.length; i++) {\n    const t = diagramTypes[i].toLowerCase();\n    if (t.startsWith(\'microsoft.\')) diag.add(t);\n  }\n  const bicep = new Set();\n  for (let i = 0; i < bicepTypes.length; i++) {\n    bicep.add(bicepTypes[i].toLowerCase());\n  }\n  const ignored = new Set();\n  for (let i = 0; i < ignoredTypes.length; i++) {\n    ignored.add(ignoredTypes[i].toLowerCase());\n  }\n  const drift = [];\n  for (const t of diag) {\n    if (!bicep.has(t)) drift.push(\'diagram-only:\' + t);\n  }\n  for (const t of bicep) {\n    if (!diag.has(t) && !ignored.has(t)) drift.push(\'bicep-only:\' + t);\n  }\n  drift.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return drift;\n}\n',
    cases: [
      {
        args: [
          ['actor', 'cicd', 'Microsoft.Web/serverfarms', 'Microsoft.Web/sites', 'Microsoft.KeyVault/vaults', 'Microsoft.Storage/storageAccounts', 'Microsoft.OperationalInsights/workspaces'],
          ['Microsoft.Web/serverfarms', 'Microsoft.Web/sites', 'Microsoft.KeyVault/vaults', 'Microsoft.Storage/storageAccounts', 'Microsoft.OperationalInsights/workspaces', 'Microsoft.Authorization/roleAssignments', 'Microsoft.Insights/diagnosticSettings'],
          ['Microsoft.Authorization/roleAssignments', 'Microsoft.Insights/diagnosticSettings'],
        ],
      },
      {
        args: [
          ['actor', 'Microsoft.Web/sites', 'Microsoft.KeyVault/vaults', 'Microsoft.Cache/redis'],
          ['Microsoft.Web/sites'],
          ['Microsoft.Authorization/roleAssignments'],
        ],
      },
      {
        args: [
          ['Microsoft.Web/sites', 'Microsoft.Cache/redis'],
          ['microsoft.web/sites', 'Microsoft.Storage/storageAccounts', 'Microsoft.Storage/storageAccounts'],
          [],
        ],
      },
      { args: [[], [], []], an: true },
      {
        args: [
          ['actor', 'cicd', 'external'],
          ['Microsoft.Authorization/roleAssignments', 'Microsoft.Insights/diagnosticSettings'],
          ['microsoft.authorization/roleassignments', 'MICROSOFT.INSIGHTS/DIAGNOSTICSETTINGS'],
        ],
        an: true,
      },
      {
        args: [
          ['Microsoft.Authorization/roleAssignments', 'Microsoft.KeyVault/vaults'],
          ['microsoft.keyvault/vaults'],
          ['Microsoft.Authorization/roleAssignments'],
        ],
        an: true,
      },
      {
        args: [
          ['Microsoft.Web/sites', 'Microsoft.Web/sites', 'Microsoft.Sql/servers', 'cicd'],
          ['Microsoft.Storage/storageAccounts', 'Microsoft.Network/virtualNetworks', 'Microsoft.Network/virtualNetworks', 'Microsoft.Insights/diagnosticSettings'],
          ['Microsoft.Insights/diagnosticSettings'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Does not ignore non-Azure diagram nodes', 'Không bỏ qua các nút ngoài Azure trên sơ đồ'],
        ma: 'function architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  const diag = new Set(diagramTypes.map((s) => s.toLowerCase()));\n  const bicep = new Set(bicepTypes.map((s) => s.toLowerCase()));\n  const ignored = new Set(ignoredTypes.map((s) => s.toLowerCase()));\n  const drift = [];\n  for (const t of diag) if (!bicep.has(t)) drift.push(\'diagram-only:\' + t);\n  for (const t of bicep) if (!diag.has(t) && !ignored.has(t)) drift.push(\'bicep-only:\' + t);\n  drift.sort();\n  return drift;\n}\n',
      },
      {
        ten: ['Ignores the ignoredTypes exclusion list', 'Quên loại trừ danh sách ignoredTypes'],
        ma: 'function architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  const diag = new Set(diagramTypes.map((s) => s.toLowerCase()).filter((s) => s.startsWith(\'microsoft.\')));\n  const bicep = new Set(bicepTypes.map((s) => s.toLowerCase()));\n  const drift = [];\n  for (const t of diag) if (!bicep.has(t)) drift.push(\'diagram-only:\' + t);\n  for (const t of bicep) if (!diag.has(t)) drift.push(\'bicep-only:\' + t);\n  drift.sort();\n  return drift;\n}\n',
      },
      {
        ten: ['Uses case-sensitive string comparison', 'So sánh chuỗi phân biệt chữ hoa chữ thường'],
        ma: 'function architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  const diag = new Set(diagramTypes.filter((s) => s.startsWith(\'Microsoft.\')));\n  const bicep = new Set(bicepTypes);\n  const ignored = new Set(ignoredTypes);\n  const drift = [];\n  for (const t of diag) if (!bicep.has(t)) drift.push(\'diagram-only:\' + t.toLowerCase());\n  for (const t of bicep) if (!diag.has(t) && !ignored.has(t)) drift.push(\'bicep-only:\' + t.toLowerCase());\n  drift.sort();\n  return drift;\n}\n',
      },
      {
        ten: ['Checks only diagram-only drift and forgets bicep-only', 'Chỉ kiểm lệch phía sơ đồ mà quên kiểm lệch phía Bicep'],
        ma: 'function architectureDrift(diagramTypes, bicepTypes, ignoredTypes) {\n  const diag = new Set(diagramTypes.map((s) => s.toLowerCase()).filter((s) => s.startsWith(\'microsoft.\')));\n  const bicep = new Set(bicepTypes.map((s) => s.toLowerCase()));\n  const drift = [];\n  for (const t of diag) if (!bicep.has(t)) drift.push(\'diagram-only:\' + t);\n  drift.sort();\n  return drift;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which leaked secrets still need action?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'triageRepoLeaks',
    kieu: '(string[][] commits) -> string[]',
    kn: ['state tracking', 'hash map', 'set', 'sorting'],
    en: '<p>Before switching the <code>labflow-azure</code> portfolio repo to Public on GitHub, you inspect a chronological log of secret-scanner events across commits. This is a <strong>simplified model</strong> of <code>gitleaks git</code> and <code>gitleaks dir</code>: a real repo can have multiple findings per file, multiple branches, and a <code>.gitleaksignore</code> file, whereas here we track a single linear branch with at most one synthetic finding label per file version (no real credentials are used). Consistent with real <code>gitleaks</code>, a <code>gitleaks:allow</code> comment suppresses a finding on that commit\'s version of the file, and deleting or editing a file in a later commit does <strong>not</strong> erase an earlier un-suppressed finding from git history.</p><p>Each entry in <code>commits</code> (ordered from oldest to newest) is a 4-string record <code>[filePath, action, findingId, allowFlag]</code>:</p><ul><li><code>filePath</code>: non-empty repository file path (such as <code>infra/deploy.env</code>).</li><li><code>action</code>: either <code>\'set\'</code> (file added or overwritten) or <code>\'delete\'</code> (file removed from the working tree).</li><li><code>findingId</code>: synthetic finding label (such as <code>pat-demo-01</code> or <code>role-kv-user</code>), or <code>""</code> when clean (always <code>""</code> for <code>\'delete\'</code>).</li><li><code>allowFlag</code>: <code>\'allow\'</code> if that line carries a <code>gitleaks:allow</code> annotation, or <code>""</code> otherwise (always <code>""</code> when <code>findingId</code> is <code>""</code>).</li></ul><p>Replay all commits in order. A <code>findingId</code> is considered <strong>exposed in history</strong> if it ever appeared in a <code>\'set\'</code> entry with <code>findingId !== ""</code> and <code>allowFlag !== \'allow\'</code>. After the last commit, a <code>findingId</code> is <strong>active</strong> if at least one file still present in the working tree currently holds that <code>findingId</code> with <code>allowFlag !== \'allow\'</code>.</p><p>For every unique <code>findingId</code> that was exposed in history, emit:</p><ul><li><code>\'active:\' + findingId</code> if it is currently active in the working tree.</li><li><code>\'history-only:\' + findingId</code> otherwise (it is gone from the current files or suppressed there, but still in git history so it must be rotated and scrubbed).</li></ul><p>Return the list sorted in ascending ASCII order.</p>',
    vi: '<p>Trước khi chuyển repo hồ sơ <code>labflow-azure</code> sang công khai trên GitHub, bạn đọc nhật ký các sự kiện quét bí mật theo thứ tự commit. Đây là <strong>mô hình rút gọn</strong> của <code>gitleaks git</code> và <code>gitleaks dir</code>: repo thật có thể có nhiều phát hiện trên một tệp, nhiều nhánh và tệp <code>.gitleaksignore</code>, còn ở đây ta xét một nhánh thẳng với tối đa một nhãn phát hiện giả lập trên mỗi phiên bản tệp (không dùng khoá thật). Đúng với cách <code>gitleaks</code> thật chạy, chú thích <code>gitleaks:allow</code> bỏ qua phát hiện ở phiên bản tệp trong commit đó, còn việc xoá hay sửa tệp ở commit sau <strong>không</strong> xoá phát hiện chưa được bỏ qua khỏi lịch sử git.</p><p>Mỗi phần tử trong <code>commits</code> (theo thứ tự từ cũ tới mới) là mảng 4 chuỗi <code>[filePath, action, findingId, allowFlag]</code>:</p><ul><li><code>filePath</code>: đường dẫn tệp khác rỗng trong repo (như <code>infra/deploy.env</code>).</li><li><code>action</code>: <code>\'set\'</code> (thêm mới hoặc ghi đè tệp) hoặc <code>\'delete\'</code> (xoá tệp khỏi cây làm việc).</li><li><code>findingId</code>: nhãn phát hiện giả lập (như <code>pat-demo-01</code> hay <code>role-kv-user</code>), hoặc <code>""</code> nếu sạch (luôn là <code>""</code> khi <code>action</code> là <code>\'delete\'</code>).</li><li><code>allowFlag</code>: <code>\'allow\'</code> nếu dòng đó có chú thích <code>gitleaks:allow</code>, ngược lại là <code>""</code> (luôn là <code>""</code> khi <code>findingId</code> rỗng).</li></ul><p>Chạy lại mọi commit theo thứ tự. Một <code>findingId</code> được coi là <strong>đã lộ trong lịch sử</strong> nếu nó từng xuất hiện ở một mục <code>\'set\'</code> với <code>findingId !== ""</code> và <code>allowFlag !== \'allow\'</code>. Sau commit cuối, một <code>findingId</code> đang <strong>còn hiện diện</strong> (<code>active</code>) nếu còn ít nhất một tệp trong cây làm việc hiện tại giữ <code>findingId</code> đó với <code>allowFlag !== \'allow\'</code>.</p><p>Với mỗi <code>findingId</code> duy nhất đã lộ trong lịch sử, xuất:</p><ul><li><code>\'active:\' + findingId</code> nếu nó vẫn đang hiện diện trong cây làm việc.</li><li><code>\'history-only:\' + findingId</code> trong trường hợp ngược lại (đã mất hoặc đã che ở tệp hiện tại, nhưng vẫn còn trong lịch sử git nên phải xoay khoá và dọn lịch sử).</li></ul><p>Trả về danh sách sắp tăng dần theo thứ tự ASCII.</p>',
    yc: [
      ['If <code>commits</code> is empty or every finding was always marked <code>\'allow\'</code>, return <code>[]</code>.', 'Nếu <code>commits</code> rỗng hoặc mọi phát hiện đều luôn có <code>\'allow\'</code>, trả về <code>[]</code>.'],
      ['Deleting a file that is not currently in the working tree is a harmless no-op.', 'Xoá một tệp không có trong cây làm việc hiện tại thì bỏ qua bình thường.'],
      ['If the same <code>findingId</code> is committed to two files and only one file is later deleted, it is still <code>active:</code> because the other file still holds it.', 'Nếu cùng một <code>findingId</code> nằm ở hai tệp và chỉ xoá một tệp, nó vẫn là <code>active:</code> vì tệp kia còn giữ nó.'],
      ['Adding <code>\'allow\'</code> in a later commit suppresses the finding on the current working tree, but does not remove the earlier un-annotated commit from git history (so it becomes <code>history-only:</code>).', 'Thêm <code>\'allow\'</code> ở commit sau bỏ báo phát hiện ở cây làm việc hiện tại nhưng không xoá commit trước đó khỏi lịch sử (nên thành <code>history-only:</code>).'],
    ],
    goiY: [
      ['Use a <code>Map</code> from <code>filePath</code> to the file\'s latest active <code>findingId</code> (store <code>""</code> when the file is clean or marked <code>\'allow\'</code>) and a <code>Set</code> for <code>exposedInHistory</code>.', 'Dùng một <code>Map</code> từ <code>filePath</code> tới <code>findingId</code> hiện hoạt của tệp (lưu <code>""</code> khi tệp sạch hoặc có <code>\'allow\'</code>) và một <code>Set</code> cho <code>exposedInHistory</code>.'],
      ['On <code>\'set\'</code>, compute <code>activeId = (findingId !== \'\' &amp;&amp; allowFlag !== \'allow\') ? findingId : \'\'</code>, update the map, and if <code>activeId !== \'\'</code> add it to <code>exposedInHistory</code>. On <code>\'delete\'</code>, remove <code>filePath</code> from the map.', 'Khi gặp <code>\'set\'</code>, tính <code>activeId = (findingId !== \'\' &amp;&amp; allowFlag !== \'allow\') ? findingId : \'\'</code>, cập nhật map, và nếu <code>activeId !== \'\'</code> thì thêm vào <code>exposedInHistory</code>. Khi gặp <code>\'delete\'</code>, xoá <code>filePath</code> khỏi map.'],
      ['After the loop, collect all non-empty values left in the map into an <code>activeNow</code> set, then format each ID in <code>exposedInHistory</code> and sort.', 'Sau vòng lặp, gom mọi giá trị khác rỗng còn lại trong map vào tập <code>activeNow</code>, rồi định dạng từng mã trong <code>exposedInHistory</code> và sắp xếp.'],
    ],
    loi: [
      ['Checking only the final working tree and forgetting <code>exposedInHistory</code>, which misses every secret that was committed and then deleted.', 'Chỉ kiểm cây làm việc cuối cùng mà quên <code>exposedInHistory</code>, bỏ sót mọi bí mật từng commit rồi mới xoá tệp.'],
      ['Ignoring <code>allowFlag === \'allow\'</code>, which turns annotated public constants like built-in Azure role IDs into false alarms.', 'Bỏ qua <code>allowFlag === \'allow\'</code>, biến các hằng công khai có chú thích như mã role dựng sẵn của Azure thành báo động giả.'],
      ['Marking a <code>findingId</code> inactive as soon as one file is deleted, even though a second file still contains that same secret.', 'Đánh dấu một <code>findingId</code> hết hiện diện ngay khi xoá một tệp, dù tệp thứ hai vẫn đang chứa bí mật đó.'],
    ],
    gt: [
      'When triaging secret-scanner alerts before opening a repo or during a security incident, separating findings still flagged on the current working tree from findings only flagged in git history reminds you that both exposed credentials must be rotated while showing which ones still trigger current-tree alerts.',
      'Khi phân loại cảnh báo từ máy quét bí mật trước lúc công khai repo hay lúc xử lý sự cố bảo mật, tách phát hiện mà bản hiện tại còn báo với phát hiện chỉ còn bị báo trong lịch sử nhắc bạn rằng cả hai đều phải xoay khoá, đồng thời thấy rõ phát hiện nào vẫn còn bật cảnh báo ở bản hiện tại.',
    ],
    tns: [
      tn('false positive', 'báo nhầm'),
      tn('secret rotation', 'xoay bí mật'),
    ],
    dau: '/** commits[i] = [filePath, action, findingId, allowFlag]. Returns sorted \'active:...\' / \'history-only:...\' list. */\nfunction triageRepoLeaks(commits) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function triageRepoLeaks(commits) {\n  const workingTree = new Map();\n  const exposedInHistory = new Set();\n  for (let i = 0; i < commits.length; i++) {\n    const [filePath, action, findingId, allowFlag] = commits[i];\n    if (action === \'delete\') {\n      workingTree.delete(filePath);\n    } else {\n      const unallowed = findingId !== \'\' && allowFlag !== \'allow\' ? findingId : \'\';\n      workingTree.set(filePath, unallowed);\n      if (unallowed !== \'\') exposedInHistory.add(unallowed);\n    }\n  }\n  const activeNow = new Set();\n  for (const id of workingTree.values()) {\n    if (id !== \'\') activeNow.add(id);\n  }\n  const result = [];\n  for (const id of exposedInHistory) {\n    result.push((activeNow.has(id) ? \'active:\' : \'history-only:\') + id);\n  }\n  result.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return result;\n}\n',
    cases: [
      {
        args: [[
          ['infra/deploy.env', 'set', 'pat-demo-01', ''],
          ['infra/deploy.env', 'delete', '', ''],
          ['infra/modules/keyvault.bicep', 'set', 'role-kv-user', 'allow'],
        ]],
      },
      {
        args: [[
          ['infra/deploy.env', 'set', 'pat-demo-01', ''],
          ['infra/app.env', 'set', 'conn-demo-02', ''],
          ['infra/deploy.env', 'set', '', ''],
          ['infra/modules/keyvault.bicep', 'set', 'role-kv-user', 'allow'],
        ]],
      },
      {
        args: [[
          ['infra/a.env', 'set', 'pat-demo-03', ''],
          ['infra/b.env', 'set', 'pat-demo-03', ''],
          ['infra/a.env', 'delete', '', ''],
        ]],
      },
      { args: [[]], an: true },
      {
        args: [[
          ['infra/main.bicep', 'set', 'pat-demo-04', ''],
          ['infra/main.bicep', 'set', 'pat-demo-04', 'allow'],
        ]],
        an: true,
      },
      {
        args: [[
          ['scripts/run.sh', 'set', 'tok-a', ''],
          ['scripts/run.sh', 'set', 'tok-b', ''],
          ['scripts/run.sh', 'delete', '', ''],
          ['scripts/run.sh', 'set', 'tok-a', ''],
        ]],
        an: true,
      },
      {
        args: [[
          ['ghost.env', 'delete', '', ''],
          ['infra/keyvault.bicep', 'set', 'role-kv-user', 'allow'],
          ['README.md', 'set', '', ''],
        ]],
        an: true,
      },
      {
        args: [[
          ['z.env', 'set', 'key-z', ''],
          ['a.env', 'set', 'key-a', ''],
          ['m.env', 'set', 'key-m', ''],
          ['m.env', 'delete', '', ''],
          ['b.env', 'set', 'key-b', ''],
          ['b.env', 'set', '', ''],
          ['z.env', 'set', 'key-z', ''],
        ]],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only the final working tree and ignores git history', 'Chỉ kiểm cây làm việc cuối cùng mà bỏ qua lịch sử git'],
        ma: 'function triageRepoLeaks(commits) {\n  const tree = new Map();\n  for (const [filePath, action, findingId, allowFlag] of commits) {\n    if (action === \'delete\') tree.delete(filePath);\n    else tree.set(filePath, findingId !== \'\' && allowFlag !== \'allow\' ? findingId : \'\');\n  }\n  const active = new Set();\n  for (const id of tree.values()) if (id !== \'\') active.add(\'active:\' + id);\n  return [...active].sort();\n}\n',
      },
      {
        ten: ['Ignores gitleaks:allow and reports suppressed false positives', 'Bỏ qua gitleaks:allow nên báo nhầm các hằng đã chú thích'],
        ma: 'function triageRepoLeaks(commits) {\n  const tree = new Map();\n  const exposed = new Set();\n  for (const [filePath, action, findingId] of commits) {\n    if (action === \'delete\') tree.delete(filePath);\n    else {\n      tree.set(filePath, findingId);\n      if (findingId !== \'\') exposed.add(findingId);\n    }\n  }\n  const active = new Set([...tree.values()].filter(Boolean));\n  return [...exposed].map((id) => (active.has(id) ? \'active:\' : \'history-only:\') + id).sort();\n}\n',
      },
      {
        ten: ['Marks a secret history-only when one file is deleted even if another file still holds it', 'Chuyển bí mật sang history-only khi xoá một tệp dù tệp khác vẫn còn chứa nó'],
        ma: 'function triageRepoLeaks(commits) {\n  const fileSecret = new Map();\n  const status = new Map();\n  for (const [filePath, action, findingId, allowFlag] of commits) {\n    if (action === \'delete\') {\n      const prev = fileSecret.get(filePath);\n      if (prev) status.set(prev, \'history-only\');\n      fileSecret.delete(filePath);\n    } else {\n      const prev = fileSecret.get(filePath);\n      if (prev) status.set(prev, \'history-only\');\n      const cur = findingId !== \'\' && allowFlag !== \'allow\' ? findingId : \'\';\n      fileSecret.set(filePath, cur);\n      if (cur !== \'\') status.set(cur, \'active\');\n    }\n  }\n  return [...status.entries()].map(([id, st]) => st + \':\' + id).sort();\n}\n',
      },
    ],
  }),
]);
