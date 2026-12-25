/** Azure DevOps 1.2 — soát tag trên tài nguyên (không thừa hưởng từ nhóm) và soát quyền RBAC chảy xuống theo cây phạm vi. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-1-2-phan-cap', '1.2 Resource hierarchy', [
  bai({
    ten: 'Which LabFlow resources are missing required tags?',
    kho: 'EASY',
    phut: 10,
    ham: 'missingResourceTags',
    kieu: '(string[] resources, string[][] ownTags, string[][] groupTags, string[] requiredKeys) -> string[]',
    kn: ['string parsing', 'hash set', 'case-insensitive matching'],
    en: '<p>Before deploying a LabFlow change, your CI pipeline audits Azure resources to verify that every resource carries the team\'s required management tags (such as <code>owner</code>, <code>environment</code>, and <code>costCenter</code>). This is a simplified model of Azure Resource Manager tag auditing (it ignores Azure Policy auto-tagging and Cost Management tag inheritance).</p><p>You are given parallel lists <code>resources</code>, <code>ownTags</code>, and <code>groupTags</code>, plus <code>requiredKeys</code>:</p><ul><li><code>resources[i]</code> is the resource name (for example, <code>app-labflow-dev</code>).</li><li><code>ownTags[i]</code> lists <code>key=value</code> tag strings attached directly to <code>resources[i]</code>.</li><li><code>groupTags[i]</code> lists <code>key=value</code> tag strings attached to the resource group that holds <code>resources[i]</code>.</li><li><code>requiredKeys</code> lists the tag names every resource must have.</li></ul><p>Just like real Azure Resource Manager, resources do <strong>not</strong> inherit tags from their resource group, and tag names are <strong>case-insensitive</strong> (so <code>Owner=team-api</code> satisfies <code>owner</code>). Return the names of all resources missing at least one key from <code>requiredKeys</code>, in their original input order.</p>',
    vi: '<p>Trước khi triển khai một thay đổi cho LabFlow, pipeline CI soát các tài nguyên Azure để chắc rằng mỗi tài nguyên đều có đủ nhãn quản lý bắt buộc của đội (như <code>owner</code>, <code>environment</code>, <code>costCenter</code>). Đây là mô hình rút gọn của luật soát tag trong Azure Resource Manager (bỏ qua việc tự gắn tag bằng Azure Policy và tính năng kế thừa tag trong báo cáo Cost Management).</p><p>Cho các mảng song song <code>resources</code>, <code>ownTags</code>, <code>groupTags</code> và mảng <code>requiredKeys</code>:</p><ul><li><code>resources[i]</code> là tên tài nguyên (ví dụ <code>app-labflow-dev</code>).</li><li><code>ownTags[i]</code> là danh sách chuỗi <code>key=value</code> gắn trực tiếp trên <code>resources[i]</code>.</li><li><code>groupTags[i]</code> là danh sách chuỗi <code>key=value</code> gắn trên resource group chứa <code>resources[i]</code>.</li><li><code>requiredKeys</code> là danh sách tên tag mà mọi tài nguyên bắt buộc phải có.</li></ul><p>Đúng như Azure Resource Manager thật, tài nguyên <strong>không</strong> thừa hưởng tag từ resource group, và tên tag <strong>không phân biệt hoa thường</strong> (nên <code>Owner=team-api</code> đạt yêu cầu <code>owner</code>). Trả về tên mọi tài nguyên thiếu ít nhất một khoá trong <code>requiredKeys</code>, giữ nguyên thứ tự ban đầu.</p>',
    yc: [
      ['If <code>resources</code> or <code>requiredKeys</code> is empty, return <code>[]</code>.', 'Nếu <code>resources</code> hoặc <code>requiredKeys</code> rỗng, trả về <code>[]</code>.'],
      ['Each tag string in <code>ownTags[i]</code> and <code>groupTags[i]</code> has the form <code>key=value</code>, where <code>key</code> is the non-empty substring before the first <code>=</code> (the value may be empty or contain <code>=</code>).', 'Mỗi chuỗi trong <code>ownTags[i]</code> và <code>groupTags[i]</code> có dạng <code>key=value</code>, trong đó <code>key</code> là phần khác rỗng trước dấu <code>=</code> đầu tiên (phần giá trị có thể rỗng hoặc chứa <code>=</code>).'],
      ['A required key counts as present if at least one entry in <code>ownTags[i]</code> matches it ignoring ASCII letter case, regardless of the tag value.', 'Một khoá bắt buộc được tính là có mặt nếu ít nhất một mục trong <code>ownTags[i]</code> khớp tên khoá không phân biệt hoa thường ASCII, không xét giá trị tag.'],
      ['<code>requiredKeys</code> or <code>ownTags[i]</code> may contain duplicate keys in different cases; each non-compliant resource still appears once in original order.', '<code>requiredKeys</code> hoặc <code>ownTags[i]</code> có thể chứa khoá lặp khác kiểu chữ hoa thường; mỗi tài nguyên không đạt vẫn chỉ xuất hiện một lần theo thứ tự ban đầu.'],
    ],
    goiY: [
      ['Ignore <code>groupTags</code>: in Azure Resource Manager, tags placed on a resource group stay on the group and do not flow down to resources inside it.', 'Bỏ qua <code>groupTags</code>: trong Azure Resource Manager, tag đặt ở resource group chỉ nằm trên nhóm và không tự chảy xuống tài nguyên bên trong.'],
      ['For each resource <em>i</em>, extract the key before the first <code>=</code> from every entry in <code>ownTags[i]</code>, convert it to lowercase, and store it in a set.', 'Với từng tài nguyên <em>i</em>, cắt lấy phần khoá trước dấu <code>=</code> đầu tiên ở mỗi phần tử của <code>ownTags[i]</code>, đổi sang chữ thường và cho vào một tập hợp.'],
      ['Check that every lowercased key in <code>requiredKeys</code> exists in that set; if any key is missing, push <code>resources[i]</code> to the output.', 'Kiểm xem mọi khoá chữ thường trong <code>requiredKeys</code> đều có trong tập đó không; thiếu dù chỉ một khoá thì thêm <code>resources[i]</code> vào kết quả.'],
    ],
    loi: [
      ['Merging <code>groupTags[i]</code> with <code>ownTags[i]</code>: RBAC permissions flow down from a resource group, but tags do not.', 'Gộp <code>groupTags[i]</code> vào <code>ownTags[i]</code>: quyền RBAC chảy xuống từ resource group, nhưng tag thì không.'],
      ['Comparing tag names with case sensitivity, so <code>Owner=team-api</code> fails to match <code>owner</code>.', 'So tên tag có phân biệt hoa thường, khiến <code>Owner=team-api</code> không khớp <code>owner</code>.'],
      ['Splitting on <code>=</code> carelessly or checking only tag count instead of verifying every required key by name.', 'Tách chuỗi theo dấu <code>=</code> cẩu thả hoặc kiểm sơ sài bằng số lượng tag thay vì kiểm đúng tên từng khoá bắt buộc.'],
    ],
    gt: [
      'Run this tag audit in CI before deployments or during weekly governance reviews so LabFlow resources never land in a subscription without an owner or cost center.',
      'Chạy phép soát tag này trong CI trước khi triển khai hoặc trong buổi rà soát hằng tuần để tài nguyên LabFlow không bao giờ lọt vào subscription mà thiếu chủ sở hữu hay mã chi phí.',
    ],
    tns: [tn('resource group', 'nhóm tài nguyên'), tn('tag', 'nhãn khoá=giá trị')],
    dau: '/** Returns resources missing at least one required tag key (case-insensitive, ownTags only) */\nfunction missingResourceTags(resources, ownTags, groupTags, requiredKeys) {\n  // Write your solution here\n  return [\'\'];\n}\n',
    giai: 'function missingResourceTags(resources, ownTags, groupTags, requiredKeys) {\n  const req = requiredKeys.map((k) => k.toLowerCase());\n  const bad = [];\n  for (let i = 0; i < resources.length; i++) {\n    const present = new Set();\n    for (const entry of ownTags[i]) {\n      const eq = entry.indexOf(\'=\');\n      const key = eq === -1 ? entry : entry.slice(0, eq);\n      present.add(key.toLowerCase());\n    }\n    let ok = true;\n    for (const k of req) {\n      if (!present.has(k)) {\n        ok = false;\n        break;\n      }\n    }\n    if (!ok) bad.push(resources[i]);\n  }\n  return bad;\n}\n',
    cases: [
      {
        args: [
          ['app-labflow-dev', 'stlabflowdev01', 'pgsql-labflow-prod'],
          [[], ['owner=team-web'], ['environment=prod', 'owner=team-data', 'costCenter=lab-01']],
          [
            ['owner=team-ops', 'environment=dev', 'costCenter=lab-01'],
            ['environment=dev', 'costCenter=lab-01'],
            ['owner=team-ops'],
          ],
          ['owner', 'environment', 'costCenter'],
        ],
      },
      {
        args: [
          ['kv-labflow-dev-sea', 'app-labflow-api'],
          [['Owner=team-sec', 'ENVIRONMENT=dev', 'costcenter=lab-02'], ['owner=team-api', 'env=dev']],
          [[], ['environment=dev', 'costCenter=lab-02']],
          ['owner', 'environment', 'costCenter'],
        ],
      },
      {
        args: [
          ['vnet-labflow-dev', 'crlabflow01'],
          [['owner=team-net', 'environment=dev'], ['OWNER=team-plat', 'Environment=dev', 'tier=basic']],
          [[], []],
          ['owner', 'environment'],
        ],
      },
      { args: [[], [], [], ['owner', 'environment']], an: true },
      { args: [['app-labflow-dev'], [[]], [['owner=team-ops']], []], an: true },
      {
        args: [
          ['app-labflow-a', 'app-labflow-b', 'app-labflow-c'],
          [
            ['owner=team-a', 'costCenter='],
            ['owner=team-b', 'Owner=team-b2'],
            ['note=owner=team-c', 'costCenter=lab-03'],
          ],
          [['owner=team-ops'], ['costCenter=lab-03'], ['owner=team-ops']],
          ['owner', 'COSTCENTER', 'Owner'],
        ],
        an: true,
      },
      {
        args: [
          ['stlabflow01', 'stlabflow02'],
          [
            ['tier=standard', 'region=sea', 'project=labflow'],
            ['owner=team-ops', 'environment=prod', 'costCenter=lab-01'],
          ],
          [['owner=team-ops', 'environment=prod', 'costCenter=lab-01'], []],
          ['owner', 'environment', 'costCenter'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Inherits tags from groupTags', 'Thừa hưởng tag từ groupTags'],
        ma: 'function missingResourceTags(resources, ownTags, groupTags, requiredKeys) {\n  const req = requiredKeys.map((k) => k.toLowerCase());\n  const bad = [];\n  for (let i = 0; i < resources.length; i++) {\n    const present = new Set();\n    for (const entry of [...ownTags[i], ...groupTags[i]]) {\n      present.add(entry.slice(0, entry.indexOf(\'=\')).toLowerCase());\n    }\n    if (req.some((k) => !present.has(k))) bad.push(resources[i]);\n  }\n  return bad;\n}\n',
      },
      {
        ten: ['Uses case-sensitive tag key matching', 'So tên tag có phân biệt hoa thường'],
        ma: 'function missingResourceTags(resources, ownTags, groupTags, requiredKeys) {\n  const bad = [];\n  for (let i = 0; i < resources.length; i++) {\n    const present = new Set(ownTags[i].map((e) => e.slice(0, e.indexOf(\'=\'))));\n    if (requiredKeys.some((k) => !present.has(k))) bad.push(resources[i]);\n  }\n  return bad;\n}\n',
      },
      {
        ten: ['Passes if at least one required key is present', 'Cho đạt chỉ cần có ít nhất một khoá bắt buộc'],
        ma: 'function missingResourceTags(resources, ownTags, groupTags, requiredKeys) {\n  if (requiredKeys.length === 0) return [];\n  const req = requiredKeys.map((k) => k.toLowerCase());\n  const bad = [];\n  for (let i = 0; i < resources.length; i++) {\n    const present = new Set(ownTags[i].map((e) => e.slice(0, e.indexOf(\'=\')).toLowerCase()));\n    if (!req.some((k) => present.has(k))) bad.push(resources[i]);\n  }\n  return bad;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Who has access to a LabFlow scope?',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'principalsWithAccess',
    kieu: '(string[] nodes, string[] parents, string[][] assignments, string targetScope, string minRole) -> string[]',
    kn: ['tree traversal', 'hash map', 'role hierarchy'],
    en: '<p>LabFlow organizes its Azure tenant as a tree of management groups, subscriptions, resource groups, and resources. Before a production deployment or incident handoff, you need to see which Entra ID groups effectively hold at least a given role on a target scope. This is a simplified model of Azure RBAC scope inheritance for the three built-in roles <code>Reader</code>, <code>Contributor</code>, and <code>Owner</code> (it ignores custom roles, deny assignments, group nesting, and conditions).</p><p>You are given:</p><ul><li>Parallel lists <code>nodes</code> and <code>parents</code> describing the hierarchy: node <code>nodes[i]</code> has parent <code>parents[i]</code>, or <code>""</code> if it is the tenant root management group.</li><li><code>assignments</code>: a list of <code>[principal, role, scope]</code> entries, where <code>role</code> is <code>Reader</code>, <code>Contributor</code>, or <code>Owner</code>.</li><li><code>targetScope</code>: the node ID to audit, and <code>minRole</code>: the minimum role required (<code>Reader</code>, <code>Contributor</code>, or <code>Owner</code>).</li></ul><p>Just like real Azure RBAC, an assignment at <code>scope</code> applies to <code>scope</code> itself and every descendant below it (never upward to parents and never sideways to sibling branches). Role ranks are <code>Reader</code> (1) &lt; <code>Contributor</code> (2) &lt; <code>Owner</code> (3). Because RBAC is <strong>additive</strong>, a principal\'s effective role on <code>targetScope</code> is the <strong>highest</strong> role among all applicable assignments. Return all distinct principals whose effective role is at least <code>minRole</code>, sorted in ascending alphabetical (ASCII code-point) order.</p>',
    vi: '<p>LabFlow tổ chức tenant Azure thành một cây gồm management group, subscription, resource group và tài nguyên. Trước một đợt triển khai prod hay khi bàn giao sự cố, bạn cần kiểm xem những nhóm Entra ID nào thật sự có ít nhất một vai trò nhất định trên một phạm vi đích. Đây là mô hình rút gọn của luật thừa hưởng quyền theo phạm vi trong Azure RBAC cho ba role dựng sẵn <code>Reader</code>, <code>Contributor</code> và <code>Owner</code> (bỏ qua custom role, deny assignment, nhóm lồng nhau và điều kiện đi kèm).</p><p>Cho đầu vào:</p><ul><li>Hai mảng song song <code>nodes</code> và <code>parents</code> mô tả cây phân cấp: nút <code>nodes[i]</code> có cha là <code>parents[i]</code>, hoặc <code>""</code> nếu đó là management group gốc của tenant.</li><li><code>assignments</code>: danh sách các bộ ba <code>[principal, role, scope]</code>, với <code>role</code> là <code>Reader</code>, <code>Contributor</code> hoặc <code>Owner</code>.</li><li><code>targetScope</code>: mã nút cần soát, và <code>minRole</code>: vai trò tối thiểu cần kiểm (<code>Reader</code>, <code>Contributor</code> hoặc <code>Owner</code>).</li></ul><p>Đúng như Azure RBAC thật, một phép gán ở <code>scope</code> có hiệu lực cho chính <code>scope</code> và mọi nút con cháu bên dưới (không chảy ngược lên cha và không sang nhánh ngang hàng). Thứ bậc role là <code>Reader</code> (1) &lt; <code>Contributor</code> (2) &lt; <code>Owner</code> (3). Vì quyền RBAC <strong>cộng dồn</strong>, role hiệu lực của một nhóm trên <code>targetScope</code> là role <strong>cao nhất</strong> trong mọi phép gán áp dụng lên nó. Trả về danh sách các nhóm không trùng lặp có role hiệu lực ít nhất là <code>minRole</code>, sắp tăng dần theo bảng chữ cái (mã ký tự ASCII).</p>',
    yc: [
      ['If <code>nodes</code> or <code>assignments</code> is empty, or if <code>targetScope</code> is not in <code>nodes</code>, return <code>[]</code>.', 'Nếu <code>nodes</code> hoặc <code>assignments</code> rỗng, hoặc <code>targetScope</code> không có trong <code>nodes</code>, trả về <code>[]</code>.'],
      ['<code>nodes</code> may appear in any order (a child may appear before its parent). Node IDs in <code>nodes</code> are unique and parent links have no cycles.', '<code>nodes</code> có thể đứng theo bất kỳ thứ tự nào (con có thể đứng trước cha). Mã nút trong <code>nodes</code> là duy nhất và liên kết cha không có vòng lặp.'],
      ['Ignore any assignment whose <code>scope</code> is not in <code>nodes</code>.', 'Bỏ qua mọi phép gán có <code>scope</code> không nằm trong <code>nodes</code>.'],
      ['Each qualifying principal must appear once, sorted using standard code-point order (<code>a &lt; b ? -1 : a &gt; b ? 1 : 0</code>).', 'Mỗi nhóm đạt yêu cầu chỉ xuất hiện một lần, sắp theo thứ tự mã ký tự chuẩn (<code>a &lt; b ? -1 : a &gt; b ? 1 : 0</code>).'],
    ],
    goiY: [
      ['Map each node ID to its parent ID, then walk upward from <code>targetScope</code> to <code>""</code> to collect the set of ancestor scopes (including <code>targetScope</code> itself).', 'Tạo bảng ánh xạ mỗi nút tới cha của nó, rồi đi ngược từ <code>targetScope</code> lên tới <code>""</code> để gom tập các phạm vi tổ tiên (gồm cả chính <code>targetScope</code>).'],
      ['Assign numeric ranks <code>Reader: 1</code>, <code>Contributor: 2</code>, <code>Owner: 3</code>. For every assignment whose <code>scope</code> is in that ancestor set, keep the maximum rank seen for each principal.', 'Gán bậc số <code>Reader: 1</code>, <code>Contributor: 2</code>, <code>Owner: 3</code>. Với mỗi phép gán có <code>scope</code> thuộc tập tổ tiên đó, giữ bậc lớn nhất của từng nhóm.'],
      ['Keep every principal whose maximum rank is at least the rank of <code>minRole</code>, then sort ascending by standard code-point comparison.', 'Giữ mọi nhóm có bậc lớn nhất lớn hơn hoặc bằng bậc của <code>minRole</code>, rồi sắp tăng dần theo so sánh mã ký tự chuẩn.'],
    ],
    loi: [
      ['Letting a lower role on a closer scope (such as <code>Reader</code> on a resource group) overwrite a higher role inherited from a management group.', 'Để role thấp hơn ở phạm vi gần (như <code>Reader</code> trên resource group) ghi đè role cao hơn thừa hưởng từ management group.'],
      ['Checking only <code>targetScope</code> and its direct parent instead of walking all the way up to the tenant root.', 'Chỉ kiểm <code>targetScope</code> và cha trực tiếp thay vì đi lên tới management group gốc.'],
      ['Returning duplicate principals when two assignments both qualify, or letting assignments on child scopes flow upward.', 'Trả về trùng tên nhóm khi có nhiều phép gán cùng đạt, hoặc để quyền ở phạm vi con chảy ngược lên cha.'],
    ],
    gt: [
      'On-call engineers run this scope audit before granting temporary access or investigating who can touch a production database. A single broad Contributor or Owner role on a management group silently reaches every subscription beneath it.',
      'Kỹ sư trực vận hành chạy bước kiểm phạm vi này trước khi cấp quyền tạm hoặc soát xem ai chạm được vào cơ sở dữ liệu prod. Chỉ một phép gán Contributor hay Owner đặt quá cao ở management group sẽ âm thầm với tới mọi subscription bên dưới.',
    ],
    tns: [tn('scope', 'phạm vi'), tn('RBAC', 'kiểm soát truy cập theo vai trò'), tn('management group', 'nhóm quản lý')],
    dau: '/** Returns sorted distinct principals with effective role >= minRole on targetScope */\nfunction principalsWithAccess(nodes, parents, assignments, targetScope, minRole) {\n  // Write your solution here\n  return [\'\'];\n}\n',
    giai: 'function principalsWithAccess(nodes, parents, assignments, targetScope, minRole) {\n  const rank = { Reader: 1, Contributor: 2, Owner: 3 };\n  const parentOf = new Map();\n  for (let i = 0; i < nodes.length; i++) parentOf.set(nodes[i], parents[i]);\n  if (!parentOf.has(targetScope)) return [];\n  const ancestors = new Set();\n  let cur = targetScope;\n  while (cur !== \'\' && parentOf.has(cur) && !ancestors.has(cur)) {\n    ancestors.add(cur);\n    cur = parentOf.get(cur);\n  }\n  const best = new Map();\n  for (const [principal, role, scope] of assignments) {\n    if (!ancestors.has(scope)) continue;\n    const r = rank[role] || 0;\n    if (r > (best.get(principal) || 0)) best.set(principal, r);\n  }\n  const need = rank[minRole] || 0;\n  const out = [];\n  for (const [principal, r] of best.entries()) {\n    if (r >= need) out.push(principal);\n  }\n  out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['mg-root', 'mg-labflow', 'sub-labflow-nonprod', 'sub-labflow-prod', 'rg-labflow-dev', 'rg-labflow-prod', 'app-labflow-dev', 'pgsql-labflow-prod'],
          ['', 'mg-root', 'mg-labflow', 'mg-labflow', 'sub-labflow-nonprod', 'sub-labflow-prod', 'rg-labflow-dev', 'rg-labflow-prod'],
          [
            ['grp-platform', 'Contributor', 'mg-labflow'],
            ['grp-interns', 'Reader', 'sub-labflow-nonprod'],
            ['grp-interns', 'Contributor', 'rg-labflow-dev'],
          ],
          'app-labflow-dev',
          'Contributor',
        ],
      },
      {
        args: [
          ['mg-root', 'mg-labflow', 'sub-labflow-nonprod', 'sub-labflow-prod', 'rg-labflow-dev', 'rg-labflow-prod', 'app-labflow-dev', 'pgsql-labflow-prod'],
          ['', 'mg-root', 'mg-labflow', 'mg-labflow', 'sub-labflow-nonprod', 'sub-labflow-prod', 'rg-labflow-dev', 'rg-labflow-prod'],
          [
            ['grp-platform', 'Contributor', 'mg-labflow'],
            ['grp-interns', 'Reader', 'sub-labflow-nonprod'],
            ['grp-interns', 'Contributor', 'rg-labflow-dev'],
          ],
          'pgsql-labflow-prod',
          'Reader',
        ],
      },
      {
        args: [
          ['app-labflow-dev', 'rg-labflow-dev', 'sub-dev', 'mg-root'],
          ['rg-labflow-dev', 'sub-dev', 'mg-root', ''],
          [
            ['grp-ops', 'Owner', 'mg-root'],
            ['grp-ops', 'Reader', 'rg-labflow-dev'],
            ['grp-dev', 'Contributor', 'rg-labflow-dev'],
          ],
          'app-labflow-dev',
          'Owner',
        ],
      },
      {
        args: [
          ['mg-root', 'sub-dev'],
          ['', 'mg-root'],
          [['grp-ops', 'Owner', 'mg-root']],
          'rg-missing',
          'Reader',
        ],
        an: true,
      },
      {
        args: [
          ['mg-root', 'sub-nonprod', 'rg-dev', 'app-dev'],
          ['', 'mg-root', 'sub-nonprod', 'rg-dev'],
          [
            ['grp-child', 'Owner', 'rg-dev'],
            ['grp-self', 'Contributor', 'sub-nonprod'],
            ['grp-ghost', 'Owner', 'mg-deleted'],
          ],
          'sub-nonprod',
          'Reader',
        ],
        an: true,
      },
      {
        args: [
          ['mg-root', 'mg-1', 'mg-2', 'mg-3', 'mg-4', 'sub-prod', 'rg-prod', 'kv-prod'],
          ['', 'mg-root', 'mg-1', 'mg-2', 'mg-3', 'mg-4', 'sub-prod', 'rg-prod'],
          [
            ['grp-z', 'Contributor', 'mg-root'],
            ['grp-z', 'Owner', 'kv-prod'],
            ['grp-a', 'Owner', 'mg-2'],
            ['grp-a', 'Reader', 'rg-prod'],
            ['grp-m', 'Reader', 'mg-root'],
            ['grp-b', 'Owner', 'mg-3'],
          ],
          'kv-prod',
          'Contributor',
        ],
        an: true,
      },
      {
        args: [[], [], [], 'rg-labflow-dev', 'Reader'],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Overwrites ancestor role with later or closer assignment', 'Ghi đè role tổ tiên bằng phép gán sau hoặc gần hơn'],
        ma: 'function principalsWithAccess(nodes, parents, assignments, targetScope, minRole) {\n  const rank = { Reader: 1, Contributor: 2, Owner: 3 };\n  const parentOf = new Map();\n  for (let i = 0; i < nodes.length; i++) parentOf.set(nodes[i], parents[i]);\n  if (!parentOf.has(targetScope)) return [];\n  const ancestors = new Set();\n  let cur = targetScope;\n  while (cur !== \'\' && parentOf.has(cur)) { ancestors.add(cur); cur = parentOf.get(cur); }\n  const best = new Map();\n  for (const [p, role, scope] of assignments) {\n    if (ancestors.has(scope)) best.set(p, rank[role] || 0);\n  }\n  return [...best.entries()].filter(([, r]) => r >= rank[minRole]).map(([p]) => p).sort();\n}\n',
      },
      {
        ten: ['Checks only targetScope and its immediate parent', 'Chỉ kiểm targetScope và cha trực tiếp'],
        ma: 'function principalsWithAccess(nodes, parents, assignments, targetScope, minRole) {\n  const rank = { Reader: 1, Contributor: 2, Owner: 3 };\n  const parentOf = new Map();\n  for (let i = 0; i < nodes.length; i++) parentOf.set(nodes[i], parents[i]);\n  if (!parentOf.has(targetScope)) return [];\n  const near = new Set([targetScope, parentOf.get(targetScope)]);\n  const best = new Map();\n  for (const [p, role, scope] of assignments) {\n    if (!near.has(scope)) continue;\n    best.set(p, Math.max(best.get(p) || 0, rank[role] || 0));\n  }\n  return [...best.entries()].filter(([, r]) => r >= rank[minRole]).map(([p]) => p).sort();\n}\n',
      },
      {
        ten: ['Does not deduplicate principals with multiple qualifying assignments', 'Không loại trùng nhóm có nhiều phép gán cùng đạt'],
        ma: 'function principalsWithAccess(nodes, parents, assignments, targetScope, minRole) {\n  const rank = { Reader: 1, Contributor: 2, Owner: 3 };\n  const parentOf = new Map();\n  for (let i = 0; i < nodes.length; i++) parentOf.set(nodes[i], parents[i]);\n  if (!parentOf.has(targetScope)) return [];\n  const ancestors = new Set();\n  let cur = targetScope;\n  while (cur !== \'\' && parentOf.has(cur)) { ancestors.add(cur); cur = parentOf.get(cur); }\n  const out = [];\n  for (const [p, role, scope] of assignments) {\n    if (ancestors.has(scope) && (rank[role] || 0) >= rank[minRole]) out.push(p);\n  }\n  return out.sort();\n}\n',
      },
    ],
  }),
]);
