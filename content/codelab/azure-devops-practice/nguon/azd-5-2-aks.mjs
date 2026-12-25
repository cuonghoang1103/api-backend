/** Azure DevOps 5.2 — AKS: tính đỉnh vCPU khi nâng cấp cuốn chiếu có surge và chẩn đoán phân quyền hai lớp Entra/RBAC. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-5-2-aks', '5.2 Azure Kubernetes Service', [
  bai({
    ten: 'Peak vCPUs during an AKS rolling upgrade',
    kho: 'EASY',
    phut: 10,
    ham: 'aksUpgradePeakVcpu',
    kieu: '(int[] nodeCounts, int[] vcpuPerNode, string[] maxSurges) -> int',
    kn: ['integer ceiling', 'capacity planning', 'rolling upgrade'],
    en: '<p>Before upgrading LabFlow’s AKS cluster, you check whether your subscription has enough vCPU quota for temporary surge nodes. This is a simplified model of AKS rolling node pool upgrades (real AKS also involves PodDisruptionBudgets, drain timeouts, soak time, and autoscaler activity).</p><p>You are given parallel lists describing the cluster’s node pools:</p><ul><li><code>nodeCounts[i]</code>: current VM count in pool <em>i</em> (<code>&gt;= 0</code>).</li><li><code>vcpuPerNode[i]</code>: vCPUs per VM in pool <em>i</em> (<code>&gt;= 1</code>).</li><li><code>maxSurges[i]</code>: the pool’s <code>--max-surge</code> setting, either a non-negative integer string like <code>"1"</code> or a percentage string like <code>"33%"</code> (<code>0</code> to <code>100</code> followed by <code>%</code>).</li></ul><p>For pool <em>i</em>, the temporary surge node count is computed as follows:</p><ul><li>If <code>nodeCounts[i] === 0</code>, surge is <code>0</code>.</li><li>If <code>maxSurges[i]</code> ends with <code>%</code>, parse percentage <code>p</code> and round <strong>up</strong>: <code>ceil(nodeCounts[i] * p / 100)</code> (using exact integer math: <code>floor((nodeCounts[i] * p + 99) / 100)</code>). Otherwise parse the integer directly.</li><li>Cap surge at <code>nodeCounts[i]</code> (AKS adds at most one surge node per existing node in the pool).</li></ul><p>Because AKS upgrades node pools <strong>one at a time</strong>, while pool <em>i</em> upgrades, the cluster runs its baseline nodes plus pool <em>i</em>’s surge nodes. Return the <strong>peak total vCPUs</strong> needed across the entire upgrade.</p>',
    vi: '<p>Trước khi nâng cấp cụm AKS của LabFlow, bạn kiểm xem subscription có đủ hạn mức vCPU cho các node phụ tạm thời (surge) không. Đây là mô hình rút gọn của cơ chế nâng cấp cuốn chiếu node pool trên AKS (AKS thật còn liên quan tới PodDisruptionBudget, thời gian chờ drain, soak time và autoscaler).</p><p>Bạn nhận các mảng song song mô tả các node pool của cụm:</p><ul><li><code>nodeCounts[i]</code>: số máy ảo hiện có ở pool <em>i</em> (<code>&gt;= 0</code>).</li><li><code>vcpuPerNode[i]</code>: số vCPU trên mỗi máy ảo của pool <em>i</em> (<code>&gt;= 1</code>).</li><li><code>maxSurges[i]</code>: cấu hình <code>--max-surge</code> của pool, là chuỗi số nguyên không âm như <code>"1"</code> hoặc chuỗi phần trăm như <code>"33%"</code> (số từ <code>0</code> tới <code>100</code> kèm <code>%</code>).</li></ul><p>Số node phụ tạm thời của pool <em>i</em> tính như sau:</p><ul><li>Nếu <code>nodeCounts[i] === 0</code>, số node phụ là <code>0</code>.</li><li>Nếu <code>maxSurges[i]</code> kết thúc bằng <code>%</code>, lấy phần trăm <code>p</code> rồi làm tròn <strong>lên</strong>: <code>ceil(nodeCounts[i] * p / 100)</code> (tính nguyên chính xác: <code>floor((nodeCounts[i] * p + 99) / 100)</code>). Ngược lại lấy trực tiếp số nguyên đó.</li><li>Giới hạn số node phụ không vượt quá <code>nodeCounts[i]</code> (AKS chỉ tạo tối đa một node phụ cho mỗi node hiện có trong pool).</li></ul><p>Vì AKS nâng cấp <strong>từng node pool một</strong>, khi pool <em>i</em> đang nâng cấp thì cả cụm chạy toàn bộ node nền cộng thêm số node phụ của riêng pool <em>i</em>. Trả về <strong>tổng số vCPU cao nhất</strong> cần dùng trong suốt đợt nâng cấp.</p>',
    yc: [
      ['If <code>nodeCounts</code> is empty, return <code>0</code>.', 'Nếu <code>nodeCounts</code> rỗng, trả về <code>0</code>.'],
      ['A setting of <code>"0"</code> or <code>"0%"</code> produces <code>0</code> surge nodes. Simplification: real AKS only accepts <code>--max-surge</code> of <code>0</code> when <code>--max-unavailable</code> is greater than <code>0</code> (not supported for system node pools); in this problem, assume such a pool is already configured that way and creates no surge nodes.', 'Cấu hình <code>"0"</code> hoặc <code>"0%"</code> cho <code>0</code> node phụ. Rút gọn: AKS thật chỉ nhận <code>--max-surge</code> bằng <code>0</code> khi <code>--max-unavailable</code> lớn hơn <code>0</code> (không áp dụng cho system node pool); ở đề này coi pool đó đã được cấu hình như vậy và không tạo node phụ.'],
      ['Use exact integer ceiling for percentages so floating-point rounding cannot distort the result.', 'Dùng phép làm tròn lên bằng số nguyên cho phần trăm để tránh sai số dấu phẩy động.'],
    ],
    goiY: [
      ['First sum <code>nodeCounts[i] * vcpuPerNode[i]</code> across all pools to get the cluster’s baseline vCPU count.', 'Trước hết cộng <code>nodeCounts[i] * vcpuPerNode[i]</code> trên mọi pool để có tổng vCPU nền của cụm.'],
      ['For each pool, compute <code>rawSurge</code> (using <code>Math.floor((nodeCounts[i] * pct + 99) / 100)</code> for percentages), cap it with <code>Math.min(rawSurge, nodeCounts[i])</code>, and multiply by <code>vcpuPerNode[i]</code>.', 'Với từng pool, tính <code>rawSurge</code> (dùng <code>Math.floor((nodeCounts[i] * pct + 99) / 100)</code> với phần trăm), chặn trên bằng <code>Math.min(rawSurge, nodeCounts[i])</code>, rồi nhân với <code>vcpuPerNode[i]</code>.'],
      ['Since pools upgrade sequentially, add only the <strong>largest</strong> single-pool extra vCPU to the baseline.', 'Vì các pool nâng cấp tuần tự, chỉ cộng phần vCPU tăng thêm <strong>lớn nhất</strong> của một pool vào tổng vCPU nền.'],
    ],
    loi: [
      ['Adding surge vCPUs from all pools at once instead of taking the maximum across pools: AKS upgrades one pool at a time.', 'Cộng dồn vCPU surge của mọi pool cùng lúc thay vì lấy mức cao nhất: AKS nâng từng pool một.'],
      ['Using <code>Math.floor</code> or <code>Math.round</code> on percentage surge: <code>33%</code> of <code>10</code> is <code>3.3</code>, which AKS rounds up to <code>4</code> nodes.', 'Dùng <code>Math.floor</code> hay <code>Math.round</code> cho surge phần trăm: <code>33%</code> của <code>10</code> là <code>3,3</code>, AKS làm tròn lên thành <code>4</code> node.'],
      ['Forgetting to cap fixed surge at <code>nodeCounts[i]</code>, which overcounts empty pools or small pools with a large <code>--max-surge</code>.', 'Quên chặn số node phụ ở mức <code>nodeCounts[i]</code>, làm tính thừa cho pool 0 node hoặc pool nhỏ có <code>--max-surge</code> lớn.'],
    ],
    gt: [
      'Checking peak surge vCPUs before starting an AKS upgrade prevents mid-window quota failures when a large user pool spins up temporary replacement VMs.',
      'Tính trước đỉnh vCPU cho node phụ trước khi bấm nâng cấp AKS giúp tránh lỗi hết hạn mức vCPU giữa cửa sổ bảo trì khi user pool tạo các máy ảo thay thế tạm thời.',
    ],
    tns: [tn('surge node', 'node phụ tạm thời'), tn('rolling upgrade', 'nâng cấp cuốn chiếu'), tn('vCPU quota', 'hạn mức vCPU')],
    dau: '/** Returns peak total vCPUs across all pools during a sequential AKS rolling upgrade */\nfunction aksUpgradePeakVcpu(nodeCounts, vcpuPerNode, maxSurges) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function aksUpgradePeakVcpu(nodeCounts, vcpuPerNode, maxSurges) {\n  let base = 0;\n  let maxExtra = 0;\n  for (let i = 0; i < nodeCounts.length; i++) {\n    const n = nodeCounts[i];\n    const v = vcpuPerNode[i];\n    base += n * v;\n    if (n === 0) continue;\n    const s = maxSurges[i];\n    let raw;\n    if (s.endsWith(\'%\')) {\n      const pct = Number(s.slice(0, -1));\n      raw = Math.floor((n * pct + 99) / 100);\n    } else {\n      raw = Number(s);\n    }\n    const surge = Math.min(raw, n);\n    const extra = surge * v;\n    if (extra > maxExtra) maxExtra = extra;\n  }\n  return base + maxExtra;\n}\n',
    cases: [
      { args: [[3, 10], [2, 4], ['1', '33%']] },
      { args: [[2, 12], [2, 4], ['1', '25%']] },
      { args: [[2, 5], [8, 2], ['5', '1']] },
      { args: [[], [], []], an: true },
      { args: [[0, 4], [8, 2], ['3', '0%']], an: true },
      { args: [[3, 1], [4, 16], ['10%', '1%']], an: true },
      { args: [[9, 6, 7], [2, 4, 4], ['33%', '100%', '50%']], an: true },
    ],
    saiMau: [
      {
        ten: ['Sums surge vCPUs across all pools as if they upgrade in parallel', 'Cộng dồn vCPU surge của mọi pool như thể nâng cấp song song'],
        ma: 'function aksUpgradePeakVcpu(nodeCounts, vcpuPerNode, maxSurges) {\n  let total = 0;\n  for (let i = 0; i < nodeCounts.length; i++) {\n    const n = nodeCounts[i];\n    const s = maxSurges[i];\n    const raw = s.endsWith(\'%\') ? Math.floor((n * Number(s.slice(0, -1)) + 99) / 100) : Number(s);\n    total += (n + Math.min(raw, n)) * vcpuPerNode[i];\n  }\n  return total;\n}\n',
      },
      {
        ten: ['Uses Math.round instead of ceiling for percentage surge', 'Dùng Math.round thay vì làm tròn lên cho surge phần trăm'],
        ma: 'function aksUpgradePeakVcpu(nodeCounts, vcpuPerNode, maxSurges) {\n  let base = 0;\n  let maxExtra = 0;\n  for (let i = 0; i < nodeCounts.length; i++) {\n    const n = nodeCounts[i];\n    base += n * vcpuPerNode[i];\n    const s = maxSurges[i];\n    const raw = s.endsWith(\'%\') ? Math.round((n * Number(s.slice(0, -1))) / 100) : Number(s);\n    const extra = Math.min(raw, n) * vcpuPerNode[i];\n    if (extra > maxExtra) maxExtra = extra;\n  }\n  return base + maxExtra;\n}\n',
      },
      {
        ten: ['Forgets to cap surge nodes at nodeCounts[i]', 'Quên chặn số node phụ ở mức nodeCounts[i]'],
        ma: 'function aksUpgradePeakVcpu(nodeCounts, vcpuPerNode, maxSurges) {\n  let base = 0;\n  let maxExtra = 0;\n  for (let i = 0; i < nodeCounts.length; i++) {\n    const n = nodeCounts[i];\n    base += n * vcpuPerNode[i];\n    const s = maxSurges[i];\n    const raw = s.endsWith(\'%\') ? Math.floor((n * Number(s.slice(0, -1)) + 99) / 100) : Number(s);\n    const extra = raw * vcpuPerNode[i];\n    if (extra > maxExtra) maxExtra = extra;\n  }\n  return base + maxExtra;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Diagnose two-layer AKS Entra ID access',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'diagnoseAksAccess',
    kieu: '(string[][] memberships, string[][] assignments, string[][] requests) -> string[]',
    kn: ['access control', 'hash map', 'two-layer authorization'],
    en: '<p>LabFlow’s AKS cluster uses Microsoft Entra ID, Azure RBAC for Kubernetes, and <code>--disable-local-accounts</code>. When a teammate reports that <code>kubectl</code> fails, you check two separate authorization layers. This is a simplified model of AKS Entra ID and Azure RBAC (real Azure RBAC also includes resource-group inheritance, <code>Owner</code>, nested groups, deny assignments, and custom roles).</p><ul><li><code>memberships</code>: list of <code>[user, group]</code> pairs for direct (one-level) Entra group membership.</li><li><code>assignments</code>: list of <code>[principal, role, scope]</code>, where <code>principal</code> is a user ID or group ID, and <code>scope</code> is <code>"*"</code> (whole cluster) or a namespace name such as <code>"default"</code>.</li><li><code>requests</code>: list of <code>[user, namespace, action]</code>, where <code>action</code> is <code>"read"</code>, <code>"write"</code>, <code>"secret"</code>, or <code>"rbac"</code>.</li></ul><p>Supported roles (all other role names grant nothing):</p><ul><li><strong>Layer 1 (get kubeconfig)</strong>: <code>"cluster-user"</code> or <code>"contributor"</code>, effective <strong>only</strong> when <code>scope === "*"</code>. Neither grants Layer 2 Kubernetes permissions.</li><li><strong>Layer 2 (inside Kubernetes)</strong>: <code>"rbac-reader"</code> allows <code>"read"</code> only (not <code>"secret"</code>); <code>"rbac-writer"</code> allows <code>"read"</code>, <code>"write"</code>, and <code>"secret"</code>; <code>"rbac-admin"</code> allows <code>"read"</code>, <code>"write"</code>, <code>"secret"</code>, and <code>"rbac"</code>. A Layer 2 role at scope <code>"*"</code> covers every namespace; at a namespace scope it covers only that namespace.</li></ul><p>A user’s effective permissions combine all assignments to the user and to every group they belong to. For each request, return:</p><ul><li><code>"NO_KUBECONFIG"</code> if the user lacks Layer 1 at scope <code>"*"</code>.</li><li><code>"FORBIDDEN"</code> if the user has Layer 1, but lacks a Layer 2 role permitting <code>action</code> in <code>namespace</code>.</li><li><code>"ALLOWED"</code> if both Layer 1 and Layer 2 succeed.</li></ul>',
    vi: '<p>Cụm AKS của LabFlow bật Microsoft Entra ID, Azure RBAC cho Kubernetes và <code>--disable-local-accounts</code>. Khi đồng đội báo lỗi <code>kubectl</code>, bạn phải kiểm hai lớp quyền riêng biệt. Đây là mô hình rút gọn của Entra ID và Azure RBAC trên AKS (Azure RBAC thật còn có kế thừa từ resource group, vai trò <code>Owner</code>, nhóm lồng nhau, deny assignment và vai trò tuỳ biến).</p><ul><li><code>memberships</code>: danh sách cặp <code>[user, group]</code> thể hiện thành viên trực tiếp (một cấp) của nhóm Entra.</li><li><code>assignments</code>: danh sách <code>[principal, role, scope]</code>, trong đó <code>principal</code> là mã người dùng hoặc mã nhóm, còn <code>scope</code> là <code>"*"</code> (cả cụm) hoặc tên một namespace như <code>"default"</code>.</li><li><code>requests</code>: danh sách <code>[user, namespace, action]</code>, với <code>action</code> là một trong bốn giá trị <code>"read"</code>, <code>"write"</code>, <code>"secret"</code>, <code>"rbac"</code>.</li></ul><p>Các vai trò hợp lệ (tên vai trò khác không cấp quyền gì):</p><ul><li><strong>Lớp 1 (lấy kubeconfig)</strong>: <code>"cluster-user"</code> hoặc <code>"contributor"</code>, <strong>chỉ</strong> có hiệu lực khi <code>scope === "*"</code>. Hai vai trò này không cấp quyền lớp 2 bên trong Kubernetes.</li><li><strong>Lớp 2 (bên trong Kubernetes)</strong>: <code>"rbac-reader"</code> chỉ cho phép <code>"read"</code> (không xem được <code>"secret"</code>); <code>"rbac-writer"</code> cho phép <code>"read"</code>, <code>"write"</code> và <code>"secret"</code>; <code>"rbac-admin"</code> cho phép <code>"read"</code>, <code>"write"</code>, <code>"secret"</code> và <code>"rbac"</code>. Vai trò lớp 2 ở phạm vi <code>"*"</code> áp cho mọi namespace; ở phạm vi namespace thì chỉ áp cho đúng namespace đó.</li></ul><p>Quyền hiệu lực của một người dùng là hợp của mọi vai trò gán cho chính người đó và cho mọi nhóm họ thuộc về. Với từng yêu cầu, trả về:</p><ul><li><code>"NO_KUBECONFIG"</code> nếu người dùng thiếu quyền lớp 1 ở phạm vi <code>"*"</code>.</li><li><code>"FORBIDDEN"</code> nếu đã có lớp 1 nhưng thiếu vai trò lớp 2 cho phép <code>action</code> trong <code>namespace</code>.</li><li><code>"ALLOWED"</code> nếu đạt cả lớp 1 lẫn lớp 2.</li></ul>',
    yc: [
      ['If <code>requests</code> is empty, return <code>[]</code>.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>.'],
      ['A user may appear in zero, one, or multiple groups, and duplicate entries in <code>memberships</code> or <code>assignments</code> may exist.', 'Một người dùng có thể thuộc không, một hoặc nhiều nhóm, và trong <code>memberships</code> hay <code>assignments</code> có thể có dòng lặp.'],
      ['Layer 1 is checked first: a user with <code>"rbac-admin"</code> at <code>"*"</code> but without <code>"cluster-user"</code> or <code>"contributor"</code> at <code>"*"</code> still gets <code>"NO_KUBECONFIG"</code>.', 'Kiểm lớp 1 trước: người có <code>"rbac-admin"</code> ở <code>"*"</code> nhưng không có <code>"cluster-user"</code> hay <code>"contributor"</code> ở <code>"*"</code> vẫn nhận <code>"NO_KUBECONFIG"</code>.'],
      ['Permissions from direct assignments and multiple groups are additive — for example, Layer 1 from one group and Layer 2 from another group together produce <code>"ALLOWED"</code>.', 'Quyền gán trực tiếp và quyền từ nhiều nhóm được cộng gộp — ví dụ lớp 1 từ một nhóm ghép với lớp 2 từ nhóm khác vẫn cho ra <code>"ALLOWED"</code>.'],
    ],
    goiY: [
      ['Build a map from each user to the set of their effective principals (the user ID itself plus every group from <code>memberships</code>).', 'Dựng bảng ánh xạ từ mỗi người dùng sang tập các danh tính hiệu lực của họ (chính mã người dùng cộng mọi nhóm trong <code>memberships</code>).'],
      ['Index <code>assignments</code> by principal: record whether it has Layer 1 (<code>role</code> is <code>"cluster-user"</code> or <code>"contributor"</code> AND <code>scope === "*"</code>), plus the Layer 2 actions granted per scope (<code>"*"</code> or namespace).', 'Lập chỉ mục <code>assignments</code> theo từng principal: ghi nhận có lớp 1 hay không (<code>role</code> là <code>"cluster-user"</code> hoặc <code>"contributor"</code> VÀ <code>scope === "*"</code>), cùng tập hành động lớp 2 theo từng phạm vi (<code>"*"</code> hoặc namespace).'],
      ['For each request <code>[user, ns, action]</code>, first check if any effective principal of <code>user</code> has Layer 1; if not, push <code>"NO_KUBECONFIG"</code>. Otherwise check if any effective principal grants <code>action</code> at scope <code>"*"</code> or scope <code>ns</code>.', 'Với mỗi yêu cầu <code>[user, ns, action]</code>, trước hết kiểm xem có principal hiệu lực nào của <code>user</code> có lớp 1 không; nếu không thì ghi <code>"NO_KUBECONFIG"</code>. Ngược lại kiểm xem có principal nào cấp <code>action</code> ở phạm vi <code>"*"</code> hoặc phạm vi <code>ns</code> không.'],
    ],
    loi: [
      ['Treating <code>"contributor"</code> as full admin inside Kubernetes: Contributor lets you run <code>az aks get-credentials</code>, but <code>kubectl</code> still returns Forbidden without a Kubernetes RBAC role.', 'Tưởng <code>"contributor"</code> có toàn quyền trong Kubernetes: Contributor cho chạy <code>az aks get-credentials</code>, nhưng <code>kubectl</code> vẫn báo Forbidden nếu thiếu vai trò Kubernetes RBAC.'],
      ['Allowing <code>"rbac-reader"</code> to read <code>"secret"</code>, or forgetting that <code>"rbac-writer"</code> can read <code>"secret"</code>.', 'Cho <code>"rbac-reader"</code> xem được <code>"secret"</code>, hoặc quên rằng <code>"rbac-writer"</code> có quyền đọc <code>"secret"</code>.'],
      ['Accepting <code>"cluster-user"</code> at a namespace scope instead of requiring cluster scope <code>"*"</code>, or returning <code>"ALLOWED"</code> when Layer 2 passes without Layer 1.', 'Chấp nhận <code>"cluster-user"</code> ở phạm vi namespace thay vì bắt buộc ở phạm vi cụm <code>"*"</code>, hoặc trả <code>"ALLOWED"</code> khi qua lớp 2 mà thiếu lớp 1.'],
    ],
    gt: [
      'When an engineer says they can see the AKS cluster in the portal but kubectl returns Forbidden (or az aks get-credentials fails), checking Layer 1 and Layer 2 role assignments immediately pinpoints which single role is missing.',
      'Khi kỹ sư báo thấy cụm AKS trên portal nhưng kubectl báo Forbidden (hoặc az aks get-credentials thất bại), kiểm lần lượt lớp 1 và lớp 2 chỉ ra ngay vai trò nào đang thiếu.',
    ],
    tns: [tn('Cluster User Role', 'vai trò lấy kubeconfig'), tn('Azure RBAC for Kubernetes', 'phân quyền Kubernetes bằng Azure RBAC'), tn('namespace scope', 'phạm vi namespace')],
    dau: '/** Returns "NO_KUBECONFIG", "FORBIDDEN", or "ALLOWED" for each [user, namespace, action] request */\nfunction diagnoseAksAccess(memberships, assignments, requests) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function diagnoseAksAccess(memberships, assignments, requests) {\n  const roleActions = {\n    \'rbac-reader\': [\'read\'],\n    \'rbac-writer\': [\'read\', \'write\', \'secret\'],\n    \'rbac-admin\': [\'read\', \'write\', \'secret\', \'rbac\'],\n  };\n  const userGroups = new Map();\n  for (let i = 0; i < memberships.length; i++) {\n    const user = memberships[i][0];\n    const group = memberships[i][1];\n    if (!userGroups.has(user)) userGroups.set(user, new Set());\n    userGroups.get(user).add(group);\n  }\n  const hasL1 = new Set();\n  const grants = new Map();\n  for (let i = 0; i < assignments.length; i++) {\n    const principal = assignments[i][0];\n    const role = assignments[i][1];\n    const scope = assignments[i][2];\n    if ((role === \'cluster-user\' || role === \'contributor\') && scope === \'*\') {\n      hasL1.add(principal);\n    }\n    const acts = roleActions[role];\n    if (acts) {\n      if (!grants.has(principal)) grants.set(principal, new Map());\n      const byScope = grants.get(principal);\n      if (!byScope.has(scope)) byScope.set(scope, new Set());\n      const set = byScope.get(scope);\n      for (let j = 0; j < acts.length; j++) set.add(acts[j]);\n    }\n  }\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const user = requests[i][0];\n    const ns = requests[i][1];\n    const action = requests[i][2];\n    const principals = [user];\n    const groups = userGroups.get(user);\n    if (groups) {\n      for (const g of groups) principals.push(g);\n    }\n    let l1 = false;\n    let l2 = false;\n    for (let j = 0; j < principals.length; j++) {\n      const p = principals[j];\n      if (hasL1.has(p)) l1 = true;\n      const byScope = grants.get(p);\n      if (byScope) {\n        const allScope = byScope.get(\'*\');\n        const nsScope = byScope.get(ns);\n        if ((allScope && allScope.has(action)) || (nsScope && nsScope.has(action))) l2 = true;\n      }\n    }\n    if (!l1) out.push(\'NO_KUBECONFIG\');\n    else if (!l2) out.push(\'FORBIDDEN\');\n    else out.push(\'ALLOWED\');\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [['dev-1', 'grp-labflow-dev']],
          [['intern-1', 'contributor', '*'], ['grp-labflow-dev', 'cluster-user', '*'], ['grp-labflow-dev', 'rbac-reader', 'default'], ['dev-2', 'rbac-reader', 'default']],
          [['intern-1', 'default', 'read'], ['dev-1', 'default', 'read'], ['dev-1', 'default', 'secret'], ['dev-2', 'default', 'read']],
        ],
      },
      {
        args: [
          [['dev-1', 'grp-eng'], ['ops-1', 'grp-eng']],
          [['grp-eng', 'cluster-user', '*'], ['dev-1', 'rbac-writer', 'labflow-dev'], ['dev-1', 'rbac-reader', '*'], ['ops-1', 'rbac-admin', '*']],
          [['dev-1', 'labflow-dev', 'secret'], ['dev-1', 'labflow-dev', 'rbac'], ['dev-1', 'labflow-prod', 'read'], ['ops-1', 'labflow-prod', 'rbac']],
        ],
      },
      {
        args: [
          [],
          [['dev-1', 'cluster-user', 'default'], ['dev-1', 'rbac-admin', '*']],
          [['dev-1', 'default', 'read']],
        ],
      },
      { args: [[], [], []], an: true },
      {
        args: [
          [['dev-1', 'grp-base'], ['dev-1', 'grp-base'], ['dev-1', 'grp-writers']],
          [['grp-base', 'contributor', '*'], ['grp-writers', 'rbac-writer', 'labflow-dev'], ['dev-1', 'unknown-role', '*']],
          [['dev-1', 'labflow-dev', 'write'], ['dev-1', 'labflow-dev', 'secret'], ['dev-1', 'labflow-dev', 'rbac'], ['dev-1', 'other', 'read']],
        ],
        an: true,
      },
      {
        args: [
          [['ops-ns', 'grp-users']],
          [['grp-users', 'cluster-user', '*'], ['ops-ns', 'rbac-admin', 'labflow-staging'], ['intern-2', 'contributor', 'labflow-staging'], ['intern-2', 'rbac-writer', '*']],
          [['ops-ns', 'labflow-staging', 'rbac'], ['ops-ns', 'labflow-prod', 'read'], ['intern-2', 'labflow-staging', 'read']],
        ],
        an: true,
      },
      {
        args: [
          [['dev-3', 'grp-readers']],
          [['grp-readers', 'cluster-user', '*'], ['grp-readers', 'rbac-reader', '*'], ['dev-4', 'cluster-user', '*']],
          [['dev-3', 'default', 'read'], ['dev-3', 'default', 'write'], ['dev-3', 'default', 'secret'], ['dev-3', 'default', 'rbac'], ['dev-4', 'default', 'read'], ['ghost', 'default', 'read']],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats Contributor as having full Kubernetes RBAC permissions', 'Coi Contributor có luôn toàn quyền Kubernetes RBAC bên trong cụm'],
        ma: 'function diagnoseAksAccess(memberships, assignments, requests) {\n  const roleActions = {\n    \'contributor\': [\'read\', \'write\', \'secret\', \'rbac\'],\n    \'rbac-reader\': [\'read\'],\n    \'rbac-writer\': [\'read\', \'write\', \'secret\'],\n    \'rbac-admin\': [\'read\', \'write\', \'secret\', \'rbac\'],\n  };\n  return requests.map(([user, ns, action]) => {\n    const ps = new Set([user, ...memberships.filter((m) => m[0] === user).map((m) => m[1])]);\n    const l1 = assignments.some(([p, r, s]) => ps.has(p) && (r === \'cluster-user\' || r === \'contributor\') && s === \'*\');\n    if (!l1) return \'NO_KUBECONFIG\';\n    const l2 = assignments.some(([p, r, s]) => ps.has(p) && (s === \'*\' || s === ns) && (roleActions[r] || []).includes(action));\n    return l2 ? \'ALLOWED\' : \'FORBIDDEN\';\n  });\n}\n',
      },
      {
        ten: ['Allows rbac-reader to view secrets', 'Cho phép rbac-reader đọc được secret'],
        ma: 'function diagnoseAksAccess(memberships, assignments, requests) {\n  const roleActions = {\n    \'rbac-reader\': [\'read\', \'secret\'],\n    \'rbac-writer\': [\'read\', \'write\', \'secret\'],\n    \'rbac-admin\': [\'read\', \'write\', \'secret\', \'rbac\'],\n  };\n  return requests.map(([user, ns, action]) => {\n    const ps = new Set([user, ...memberships.filter((m) => m[0] === user).map((m) => m[1])]);\n    const l1 = assignments.some(([p, r, s]) => ps.has(p) && (r === \'cluster-user\' || r === \'contributor\') && s === \'*\');\n    if (!l1) return \'NO_KUBECONFIG\';\n    const l2 = assignments.some(([p, r, s]) => ps.has(p) && (s === \'*\' || s === ns) && (roleActions[r] || []).includes(action));\n    return l2 ? \'ALLOWED\' : \'FORBIDDEN\';\n  });\n}\n',
      },
      {
        ten: ['Allows Layer 1 role at namespace scope instead of requiring cluster scope', 'Chấp nhận vai trò lớp 1 ở phạm vi namespace thay vì phạm vi cụm'],
        ma: 'function diagnoseAksAccess(memberships, assignments, requests) {\n  const roleActions = {\n    \'rbac-reader\': [\'read\'],\n    \'rbac-writer\': [\'read\', \'write\', \'secret\'],\n    \'rbac-admin\': [\'read\', \'write\', \'secret\', \'rbac\'],\n  };\n  return requests.map(([user, ns, action]) => {\n    const ps = new Set([user, ...memberships.filter((m) => m[0] === user).map((m) => m[1])]);\n    const l1 = assignments.some(([p, r]) => ps.has(p) && (r === \'cluster-user\' || r === \'contributor\'));\n    if (!l1) return \'NO_KUBECONFIG\';\n    const l2 = assignments.some(([p, r, s]) => ps.has(p) && (s === \'*\' || s === ns) && (roleActions[r] || []).includes(action));\n    return l2 ? \'ALLOWED\' : \'FORBIDDEN\';\n  });\n}\n',
      },
    ],
  }),
]);
