/** Azure DevOps 2.2 — Azure RBAC: kế thừa theo phạm vi và đánh giá quyền cộng dồn hai mặt phẳng. */
import { bai, mod } from './_chung.mjs';

export default mod('azd-2-2-rbac', '2.2 Azure RBAC: roles, scopes and assignments', [
  bai({
    ten: 'Which roles apply at this scope?',
    kho: 'EASY',
    phut: 10,
    ham: 'effectiveRolesAtScope',
    kieu: '(string[] memberPrincipals, string targetScope, string[][] assignments) -> string[]',
    kn: ['scope inheritance', 'path prefix', 'deduplication'],
    en: '<p>On the LabFlow project, an intern asks why their team can restart <code>app-labflow-dev</code> but cannot touch <code>app-labflow-prod</code>. This is a simplified model of Azure RBAC scope inheritance inside a single subscription (omitting management groups, deny assignments, and ABAC conditions).</p><p>You are given <code>memberPrincipals</code> (a user plus every group they belong to), a <code>targetScope</code> path (such as <code>/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/sites/app-labflow-dev</code>), and <code>assignments</code> where each row is <code>[principal, roleName, scope]</code>.</p><p>An assignment applies to <code>targetScope</code> if:</p><ul><li><code>principal</code> is in <code>memberPrincipals</code> (exact, case-sensitive match), and</li><li><code>scope</code> equals <code>targetScope</code> or is a parent path above it, ignoring letter case and any trailing <code>/</code>. Inheritance flows top-down only, and must respect <code>/</code> segment boundaries (<code>rg-labflow-dev</code> does <strong>not</strong> cover <code>rg-labflow-dev-ops</code>).</li></ul><p>Return all distinct matching <code>roleName</code> values, sorted in standard ascending alphabetical (ASCII) order.</p>',
    vi: '<p>Trong dự án LabFlow, thực tập sinh hỏi vì sao nhóm mình khởi động lại được <code>app-labflow-dev</code> mà không chạm được <code>app-labflow-prod</code>. Đây là mô hình rút gọn của quy tắc kế thừa phạm vi trong Azure RBAC bên trong một subscription (bỏ qua management group, deny assignment và điều kiện ABAC).</p><p>Bạn được cho <code>memberPrincipals</code> (gồm người dùng và mọi group họ thuộc về), đường dẫn <code>targetScope</code> (ví dụ <code>/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/sites/app-labflow-dev</code>), và danh sách <code>assignments</code> mà mỗi dòng là <code>[principal, roleName, scope]</code>.</p><p>Một gán quyền có hiệu lực tại <code>targetScope</code> khi:</p><ul><li><code>principal</code> nằm trong <code>memberPrincipals</code> (so khớp chính xác, phân biệt hoa thường), và</li><li><code>scope</code> bằng <code>targetScope</code> hoặc là đường dẫn cha phía trên nó, không phân biệt hoa thường và bỏ qua dấu <code>/</code> thừa ở cuối. Quyền chỉ chảy từ trên xuống và phải tôn trọng ranh giới đoạn <code>/</code> (<code>rg-labflow-dev</code> <strong>không</strong> phủ <code>rg-labflow-dev-ops</code>).</li></ul><p>Trả về mọi <code>roleName</code> khớp không trùng lặp, sắp tăng dần theo thứ tự từ điển chuẩn (ASCII).</p>',
    yc: [
      ['Every scope is a non-empty path starting with <code>/subscriptions/</code>.', 'Mọi đường dẫn scope đều không rỗng và bắt đầu bằng <code>/subscriptions/</code>.'],
      ['If <code>memberPrincipals</code> or <code>assignments</code> is empty, or no assignment matches, return <code>[]</code>.', 'Nếu <code>memberPrincipals</code> hoặc <code>assignments</code> rỗng, hoặc không có gán quyền nào khớp, trả về <code>[]</code>.'],
      ['Compare <code>principal</code> and deduplicate <code>roleName</code> case-sensitively; compare scope paths case-insensitively.', 'So <code>principal</code> và lọc trùng <code>roleName</code> có phân biệt hoa thường; riêng đường dẫn scope không phân biệt hoa thường.'],
      ['Child scopes never flow upward to a parent <code>targetScope</code>.', 'Quyền ở phạm vi con không bao giờ chảy ngược lên <code>targetScope</code> ở tầng cha.'],
    ],
    goiY: [
      ['Write a helper that normalizes a scope path by converting it to lowercase and stripping any trailing <code>/</code> characters.', 'Viết hàm nhỏ chuẩn hoá đường dẫn scope bằng cách đổi sang chữ thường và cắt các dấu <code>/</code> thừa ở cuối.'],
      ['After normalizing both paths, <code>scope</code> covers <code>target</code> if and only if <code>target === scope</code> or <code>target.startsWith(scope + \'/\')</code>.', 'Sau khi chuẩn hoá cả hai đường dẫn, <code>scope</code> phủ <code>target</code> khi và chỉ khi <code>target === scope</code> hoặc <code>target.startsWith(scope + \'/\')</code>.'],
      ['Store matching roles in a set to remove duplicates, then sort the resulting list.', 'Lưu các role khớp vào tập hợp để bỏ trùng, rồi sắp xếp danh sách kết quả.'],
    ],
    loi: [
      ['Checking <code>target.startsWith(scope)</code> without the <code>/</code> boundary, so <code>rg-labflow-dev</code> wrongly matches <code>rg-labflow-dev2</code>.', 'Kiểm tra <code>target.startsWith(scope)</code> mà quên ranh giới <code>/</code>, khiến <code>rg-labflow-dev</code> khớp nhầm <code>rg-labflow-dev2</code>.'],
      ['Comparing scope paths case-sensitively, which misses assignments written with <code>resourcegroups</code> instead of <code>resourceGroups</code>.', 'So đường dẫn scope có phân biệt hoa thường, làm sót gán quyền viết <code>resourcegroups</code> thay vì <code>resourceGroups</code>.'],
      ['Forgetting to deduplicate when the same role is inherited from two scopes or granted through two groups.', 'Quên bỏ trùng khi cùng một role được thừa hưởng từ hai scope hoặc cấp qua hai group.'],
    ],
    gt: [
      'When troubleshooting a 403 error or an unexpected permission on call, you expand the principal’s groups and trace parent scopes from subscription down to the resource—the same view as running <code>az role assignment list --assignee &lt;principal&gt; --scope &lt;resource-id&gt; --include-groups --include-inherited</code>.',
      'Khi xử lý lỗi 403 hoặc quyền thừa lúc trực vận hành, bạn mở rộng các group của tài khoản và lần theo cây scope từ subscription xuống tài nguyên—đúng góc nhìn của lệnh <code>az role assignment list --assignee &lt;principal&gt; --scope &lt;resource-id&gt; --include-groups --include-inherited</code>.',
    ],
    tns: [
      { en: 'role assignment', vi: 'gán quyền' },
      { en: 'scope inheritance', vi: 'kế thừa phạm vi' },
    ],
    dau: '/** Returns distinct sorted role names that apply to targetScope for any principal in memberPrincipals */\nfunction effectiveRolesAtScope(memberPrincipals, targetScope, assignments) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function effectiveRolesAtScope(memberPrincipals, targetScope, assignments) {\n  const norm = (p) => p.toLowerCase().replace(/\\/+$/, \'\');\n  const members = new Set(memberPrincipals);\n  const target = norm(targetScope);\n  const roles = new Set();\n  for (let i = 0; i < assignments.length; i++) {\n    const [principal, roleName, scope] = assignments[i];\n    if (!members.has(principal)) continue;\n    const s = norm(scope);\n    if (target === s || target.startsWith(s + \'/\')) {\n      roles.add(roleName);\n    }\n  }\n  return [...roles].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
    cases: [
      {
        args: [
          ['dev-01', 'grp-labflow-dev', 'grp-labflow-readers'],
          '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/sites/app-labflow-dev',
          [
            ['grp-labflow-readers', 'Reader', '/subscriptions/sub-labflow'],
            ['grp-labflow-dev', 'Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev'],
            ['grp-labflow-ops', 'Owner', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod'],
            ['dev-01', 'Website Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/sites/app-labflow-dev'],
          ],
        ],
      },
      {
        args: [
          ['dev-01', 'grp-labflow-dev'],
          '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod',
          [
            ['grp-labflow-dev', 'Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev'],
            ['dev-01', 'Key Vault Secrets User', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod'],
          ],
        ],
      },
      {
        args: [
          ['intern-01', 'grp-labflow-readers', 'grp-labflow-audit'],
          '/subscriptions/sub-labflow/resourcegroups/rg-labflow-dev-ops/providers/Microsoft.Web/sites/app-ops',
          [
            ['intern-01', 'Owner', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev'],
            ['grp-labflow-readers', 'Monitoring Reader', '/subscriptions/SUB-LABFLOW/RESOURCEGROUPS/RG-LABFLOW-DEV-OPS/'],
            ['grp-labflow-audit', 'Reader', '/subscriptions/sub-labflow'],
            ['intern-01', 'Reader', '/subscriptions/sub-labflow/resourcegroups/rg-labflow-dev-ops'],
          ],
        ],
      },
      {
        args: [
          [],
          '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev',
          [['grp-labflow-dev', 'Contributor', '/subscriptions/sub-labflow']],
        ],
        an: true,
      },
      {
        args: [
          ['sp-labflow-ci'],
          '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev2',
          [
            ['sp-labflow-ci', 'Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev'],
            ['sp-labflow-ci', 'Website Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev2/'],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['sp-labflow-ci'],
          '/subscriptions/sub-labflow',
          [
            ['sp-labflow-ci', 'Owner', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-dev'],
            ['sp-labflow-ci', 'Reader', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod'],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['ops-01', 'grp-labflow-ops'],
          '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod',
          [
            ['grp-labflow-ops', 'Reader', '/subscriptions/sub-labflow'],
            ['ops-01', 'Key Vault Secrets User', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod'],
            ['grp-labflow-ops', 'Contributor', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod'],
            ['ops-01', 'Reader', '/subscriptions/sub-labflow/resourceGroups/rg-labflow-prod'],
            ['other-user', 'Owner', '/subscriptions/sub-labflow'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks startsWith without a slash segment boundary', 'Dùng startsWith mà thiếu ranh giới dấu gạch chéo'],
        ma: 'function effectiveRolesAtScope(memberPrincipals, targetScope, assignments) {\n  const norm = (p) => p.toLowerCase().replace(/\\/+$/, \'\');\n  const members = new Set(memberPrincipals);\n  const target = norm(targetScope);\n  const roles = new Set();\n  for (const [p, r, s] of assignments) {\n    if (members.has(p) && target.startsWith(norm(s))) roles.add(r);\n  }\n  return [...roles].sort();\n}\n',
      },
      {
        ten: ['Compares scope paths case-sensitively', 'So đường dẫn scope có phân biệt hoa thường'],
        ma: 'function effectiveRolesAtScope(memberPrincipals, targetScope, assignments) {\n  const norm = (p) => p.replace(/\\/+$/, \'\');\n  const members = new Set(memberPrincipals);\n  const target = norm(targetScope);\n  const roles = new Set();\n  for (const [p, r, s] of assignments) {\n    const ns = norm(s);\n    if (members.has(p) && (target === ns || target.startsWith(ns + \'/\'))) roles.add(r);\n  }\n  return [...roles].sort();\n}\n',
      },
      {
        ten: ['Does not deduplicate matching role names', 'Không bỏ trùng tên role khớp nhiều lần'],
        ma: 'function effectiveRolesAtScope(memberPrincipals, targetScope, assignments) {\n  const norm = (p) => p.toLowerCase().replace(/\\/+$/, \'\');\n  const members = new Set(memberPrincipals);\n  const target = norm(targetScope);\n  const roles = [];\n  for (const [p, r, s] of assignments) {\n    const ns = norm(s);\n    if (members.has(p) && (target === ns || target.startsWith(ns + \'/\'))) roles.push(r);\n  }\n  return roles.sort();\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Are these RBAC actions allowed?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'evaluateRbacRequests',
    kieu: '(string[][] roleDefs, string[][] requests) -> bool[]',
    kn: ['wildcard matching', 'additive permissions', 'control vs data plane'],
    en: '<p>A LabFlow engineer holds two roles on <code>rg-labflow-prod</code>, and you need to predict which operations succeed. This is a simplified model of Azure RBAC role evaluation for a set of roles already matching the principal and target scope (omitting scope inheritance, deny assignments, and ABAC conditions).</p><p>Each row in <code>roleDefs</code> represents one assigned role as four comma-separated pattern lists: <code>[actionsCsv, notActionsCsv, dataActionsCsv, notDataActionsCsv]</code>. Each row in <code>requests</code> is <code>[plane, action]</code>, where <code>plane</code> is either <code>"control"</code> or <code>"data"</code>.</p><ul><li><strong>Two planes:</strong> <code>"control"</code> requests check only <code>actionsCsv</code> and <code>notActionsCsv</code>; <code>"data"</code> requests check only <code>dataActionsCsv</code> and <code>notDataActionsCsv</code>.</li><li><strong>Single role:</strong> a role allows a request if <code>action</code> matches at least one allow pattern on that plane and matches <strong>none</strong> of that role’s exclude (<code>not*</code>) patterns on that plane.</li><li><strong>Additive union (no Deny):</strong> a request is allowed (<code>true</code>) if <strong>at least one</strong> role in <code>roleDefs</code> allows it; otherwise <code>false</code>. An exclude pattern in one role never blocks another role.</li><li><strong>Wildcards:</strong> pattern matching is <strong>case-insensitive</strong>. Only <code>*</code> is a wildcard, matching zero or more of any character (including <code>/</code>); every other character, including <code>.</code>, matches literally across the entire action string.</li></ul><p>Return a list of booleans with one result per request, in the same order as <code>requests</code>.</p>',
    vi: '<p>Một kỹ sư LabFlow đang giữ hai role trên <code>rg-labflow-prod</code> và bạn cần dự đoán thao tác nào được phép. Đây là mô hình rút gọn của quy tắc đánh giá quyền Azure RBAC trên tập role đã khớp người gọi và phạm vi đích (bỏ qua kế thừa phạm vi, deny assignment và điều kiện ABAC).</p><p>Mỗi dòng trong <code>roleDefs</code> mô tả một role được gán bằng bốn chuỗi danh sách mẫu ngăn cách bằng dấu phẩy: <code>[actionsCsv, notActionsCsv, dataActionsCsv, notDataActionsCsv]</code>. Mỗi dòng trong <code>requests</code> là <code>[plane, action]</code>, với <code>plane</code> là <code>"control"</code> hoặc <code>"data"</code>.</p><ul><li><strong>Hai mặt phẳng:</strong> yêu cầu <code>"control"</code> chỉ xét <code>actionsCsv</code> và <code>notActionsCsv</code>; yêu cầu <code>"data"</code> chỉ xét <code>dataActionsCsv</code> và <code>notDataActionsCsv</code>.</li><li><strong>Trong một role:</strong> role cho phép yêu cầu nếu <code>action</code> khớp ít nhất một mẫu cho phép trên mặt phẳng đó và <strong>không</strong> khớp mẫu loại trừ (<code>not*</code>) nào của chính role đó trên cùng mặt phẳng.</li><li><strong>Cộng dồn (không có Deny):</strong> yêu cầu được phép (<code>true</code>) nếu có <strong>ít nhất một</strong> role trong <code>roleDefs</code> cho phép; ngược lại là <code>false</code>. Mẫu loại trừ ở role này không bao giờ chặn role khác.</li><li><strong>Ký tự đại diện:</strong> so khớp <strong>không phân biệt hoa thường</strong>. Chỉ dấu <code>*</code> là ký tự đại diện, khớp từ không đến nhiều ký tự bất kỳ (kể cả dấu <code>/</code>); mọi ký tự khác kể cả dấu <code>.</code> đều khớp đúng nguyên văn trên toàn chuỗi hành động.</li></ul><p>Trả về mảng giá trị đúng/sai tương ứng từng yêu cầu, theo đúng thứ tự của <code>requests</code>.</p>',
    yc: [
      ['Trim spaces around comma-separated patterns and ignore empty entries (an empty CSV string <code>""</code> has no patterns and matches nothing).', 'Cắt khoảng trắng quanh từng mẫu ngăn cách bởi dấu phẩy và bỏ qua mục rỗng (chuỗi CSV rỗng <code>""</code> không có mẫu nào và không khớp gì).'],
      ['A pattern may contain zero, one, or multiple <code>*</code> wildcards.', 'Một mẫu có thể chứa không, một hoặc nhiều dấu <code>*</code>.'],
      ['If <code>requests</code> is empty, return <code>[]</code>. If <code>roleDefs</code> is empty, return <code>false</code> for every request.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>. Nếu <code>roleDefs</code> rỗng, trả về <code>false</code> cho mọi yêu cầu.'],
    ],
    goiY: [
      ['Parse each CSV string into a list of trimmed non-empty lowercase patterns.', 'Tách từng chuỗi CSV thành danh sách mẫu chữ thường đã cắt khoảng trắng và bỏ mục rỗng.'],
      ['For each request, loop over the roles separately: pick <code>actions</code>/<code>notActions</code> for <code>"control"</code> or <code>dataActions</code>/<code>notDataActions</code> for <code>"data"</code>, and return <code>true</code> as soon as one role matches an allow pattern and no exclude pattern.', 'Với từng yêu cầu, duyệt riêng từng role: chọn <code>actions</code>/<code>notActions</code> khi là <code>"control"</code> hoặc <code>dataActions</code>/<code>notDataActions</code> khi là <code>"data"</code>, và trả <code>true</code> ngay khi có một role khớp mẫu cho phép mà không khớp mẫu loại trừ nào.'],
      ['When implementing wildcard matching with regex, escape regex metacharacters like <code>.</code> first, replace <code>*</code> with <code>.*</code>, and anchor with <code>^</code> and <code>$</code>.', 'Nếu dùng biểu thức chính quy để khớp <code>*</code>, nhớ thoát các ký tự đặc biệt như dấu <code>.</code> trước, đổi <code>*</code> thành <code>.*</code> và neo hai đầu bằng <code>^</code> và <code>$</code>.'],
    ],
    loi: [
      ['Treating <code>NotActions</code> like an AWS IAM <code>Deny</code> that overrides every other role assigned to the same principal.', 'Coi <code>NotActions</code> như <code>Deny</code> của AWS IAM rồi chặn luôn quyền từ các role khác của cùng người dùng.'],
      ['Letting control-plane <code>actions: "*"</code> allow <code>"data"</code> requests, which wrongly lets a Key Vault Owner read secret values.', 'Cho phép <code>actions: "*"</code> ở control plane khớp luôn yêu cầu <code>"data"</code>, khiến Owner của Key Vault bị tính nhầm là đọc được secret.'],
      ['Forgetting case-insensitive matching (for example <code>Microsoft.Authorization/*/Write</code> versus <code>Microsoft.Authorization/roleAssignments/write</code>) or forgetting to escape literal dots <code>.</code>.', 'Quên so khớp không phân biệt hoa thường (như <code>Microsoft.Authorization/*/Write</code> với <code>Microsoft.Authorization/roleAssignments/write</code>) hoặc quên thoát dấu chấm <code>.</code>.'],
    ],
    gt: [
      'Before designing a custom role or auditing why a pipeline can still delete a resource, you check whether NotActions is cancelled out by a broader role and whether data-plane permissions are truly separated from control-plane roles.',
      'Trước khi viết custom role hay điều tra vì sao pipeline vẫn xoá được tài nguyên, bạn cần kiểm xem NotActions có bị một role rộng hơn bù lại không và quyền data plane có thật sự tách khỏi control plane hay không.',
    ],
    tns: [
      { en: 'NotActions', vi: 'hành động bị trừ' },
      { en: 'data plane', vi: 'mặt phẳng dữ liệu' },
    ],
    dau: '/** roleDefs[i] = [actions, notActions, dataActions, notDataActions]; requests[j] = [plane, action] */\nfunction evaluateRbacRequests(roleDefs, requests) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateRbacRequests(roleDefs, requests) {\n  const toRegex = (pat) => {\n    const esc = pat.replace(/[.+?^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*/g, \'.*\');\n    return new RegExp(\'^\' + esc + \'$\', \'i\');\n  };\n  const parse = (csv) => csv.split(\',\').map((s) => s.trim()).filter(Boolean).map(toRegex);\n  const roles = roleDefs.map((r) => ({\n    a: parse(r[0]),\n    na: parse(r[1]),\n    da: parse(r[2]),\n    nda: parse(r[3]),\n  }));\n  return requests.map(([plane, action]) => {\n    for (let i = 0; i < roles.length; i++) {\n      const allow = plane === \'data\' ? roles[i].da : roles[i].a;\n      const deny = plane === \'data\' ? roles[i].nda : roles[i].na;\n      if (allow.some((re) => re.test(action)) && !deny.some((re) => re.test(action))) {\n        return true;\n      }\n    }\n    return false;\n  });\n}\n',
    cases: [
      {
        args: [
          [['*', '', '', '']],
          [
            ['control', 'Microsoft.Web/sites/delete'],
            ['control', 'Microsoft.Authorization/roleAssignments/write'],
            ['data', 'Microsoft.KeyVault/vaults/secrets/getSecret/action'],
          ],
        ],
      },
      {
        args: [
          [
            ['*', 'Microsoft.Web/sites/delete, Microsoft.Authorization/*/Write', '', ''],
            ['Microsoft.Web/sites/*', '', '', ''],
          ],
          [
            ['control', 'Microsoft.Web/sites/delete'],
            ['control', 'Microsoft.Authorization/roleAssignments/write'],
            ['control', 'Microsoft.Web/sites/restart/Action'],
          ],
        ],
      },
      {
        args: [
          [
            ['*/read', '', '', ''],
            ['', '', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', ''],
          ],
          [
            ['control', 'Microsoft.Web/sites/read'],
            ['control', 'Microsoft.KeyVault/vaults/delete'],
            ['data', 'Microsoft.KeyVault/vaults/secrets/getSecret/action'],
          ],
        ],
      },
      {
        args: [
          [],
          [
            ['control', 'Microsoft.Web/sites/read'],
            ['data', 'Microsoft.KeyVault/vaults/secrets/getSecret/action'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [['*', '', '*', '']],
          [],
        ],
        an: true,
      },
      {
        args: [
          [
            ['', '', 'Microsoft.KeyVault/vaults/secrets/*', 'Microsoft.KeyVault/vaults/secrets/delete/*'],
            ['', '', 'Microsoft.KeyVault/vaults/secrets/delete/action', ''],
          ],
          [
            ['data', 'Microsoft.KeyVault/vaults/secrets/delete/action'],
            ['data', 'Microsoft.KeyVault/vaults/secrets/delete/purge'],
            ['data', 'Microsoft.KeyVault/vaults/secrets/getSecret/action'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [
            ['Microsoft.Web/*/read', '', '', ''],
            ['', '*', '*', ''],
          ],
          [
            ['control', 'microsoft.web//read'],
            ['control', 'Microsoft.Web/sites/slots/read'],
            ['control', 'MicrosoftXWeb/sites/read'],
            ['control', 'Microsoft.Web/sites/read/extra'],
            ['data', 'Microsoft.Storage/storageAccounts/blobServices/containers/blobs/read'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats NotActions as global Deny across all roles', 'Coi NotActions như lệnh Deny chặn toàn bộ các role'],
        ma: 'function evaluateRbacRequests(roleDefs, requests) {\n  const toRegex = (pat) => new RegExp(\'^\' + pat.replace(/[.+?^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*/g, \'.*\') + \'$\', \'i\');\n  const parse = (csv) => csv.split(\',\').map((s) => s.trim()).filter(Boolean).map(toRegex);\n  const a = roleDefs.flatMap((r) => parse(r[0]));\n  const na = roleDefs.flatMap((r) => parse(r[1]));\n  const da = roleDefs.flatMap((r) => parse(r[2]));\n  const nda = roleDefs.flatMap((r) => parse(r[3]));\n  return requests.map(([plane, action]) => {\n    const allow = plane === \'data\' ? da : a;\n    const deny = plane === \'data\' ? nda : na;\n    return allow.some((re) => re.test(action)) && !deny.some((re) => re.test(action));\n  });\n}\n',
      },
      {
        ten: ['Checks control-plane actions for data-plane requests too', 'Dùng luôn actions của control plane để xét yêu cầu data plane'],
        ma: 'function evaluateRbacRequests(roleDefs, requests) {\n  const toRegex = (pat) => new RegExp(\'^\' + pat.replace(/[.+?^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*/g, \'.*\') + \'$\', \'i\');\n  const parse = (csv) => csv.split(\',\').map((s) => s.trim()).filter(Boolean).map(toRegex);\n  const roles = roleDefs.map((r) => ({ a: parse(r[0] + \',\' + r[2]), na: parse(r[1] + \',\' + r[3]) }));\n  return requests.map(([, action]) => roles.some((r) => r.a.some((re) => re.test(action)) && !r.na.some((re) => re.test(action))));\n}\n',
      },
      {
        ten: ['Uses case-sensitive matching and unescaped dots', 'So khớp phân biệt hoa thường và không thoát dấu chấm'],
        ma: 'function evaluateRbacRequests(roleDefs, requests) {\n  const toRegex = (pat) => new RegExp(\'^\' + pat.replace(/\\*/g, \'.*\') + \'$\');\n  const parse = (csv) => csv.split(\',\').map((s) => s.trim()).filter(Boolean).map(toRegex);\n  const roles = roleDefs.map((r) => ({ a: parse(r[0]), na: parse(r[1]), da: parse(r[2]), nda: parse(r[3]) }));\n  return requests.map(([plane, action]) => roles.some((r) => {\n    const allow = plane === \'data\' ? r.da : r.a;\n    const deny = plane === \'data\' ? r.nda : r.na;\n    return allow.some((re) => re.test(action)) && !deny.some((re) => re.test(action));\n  }));\n}\n',
      },
    ],
  }),
]);
