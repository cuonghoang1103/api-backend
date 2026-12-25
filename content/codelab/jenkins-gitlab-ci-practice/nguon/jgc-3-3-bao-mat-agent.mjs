/** JGC 3.3 — bảo mật agent: kiểm quy tắc chiều mạng ra (egress) và rà soát vi phạm cách ly build. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-3-3-bao-mat-agent', '3.3 Agent security', [
  bai({
    ten: 'Which outbound connections pass the egress policy?',
    kho: 'EASY',
    phut: 10,
    ham: 'checkEgressPolicy',
    kieu: '(bool hasEgressPolicy, string[][] allowRules, string[][] requests) -> bool[]',
    kn: ['set lookup', 'network policy', 'default allow vs deny'],
    en: '<p>LabFlow\'s untrusted PR agents run in the <code>jenkins-agents</code> namespace with Kubernetes <code>NetworkPolicy</code> egress rules (such as allowing DNS on <code>kube-system</code> UDP/TCP 53 and Jenkins on TCP 8080 while blocking external sites and cloud metadata endpoints).</p><p>This is a simplified model of Kubernetes egress <code>NetworkPolicy</code>: it assumes the cluster\'s network plugin enforces policies, all requests are non-loopback outbound connections, and every egress rule selecting the pod has been flattened to an exact triple <code>[destination, protocol, port]</code> with no wildcards or CIDR ranges. Given <code>hasEgressPolicy</code> (whether at least one <code>NetworkPolicy</code> with <code>Egress</code> selects the pod), <code>allowRules</code>, and a list of outbound <code>requests</code> (each <code>[destination, protocol, port]</code>), return a boolean list of the same length where entry <em>i</em> is <code>true</code> if request <em>i</em> is allowed and <code>false</code> if blocked:</p><ul><li>If <code>hasEgressPolicy</code> is <code>false</code>, Kubernetes defaults to allowing all egress: every request returns <code>true</code>, even if <code>allowRules</code> is empty.</li><li>If <code>hasEgressPolicy</code> is <code>true</code>, default-deny applies: a request is allowed if and only if there is at least one single rule in <code>allowRules</code> matching its exact <code>destination</code>, <code>protocol</code>, and <code>port</code>.</li></ul>',
    vi: '<p>Các agent chạy PR không tin cậy của LabFlow nằm trong namespace <code>jenkins-agents</code> kèm quy tắc chiều ra <code>NetworkPolicy</code> của Kubernetes (như mở DNS tới <code>kube-system</code> cổng 53 UDP/TCP và mở đường về <code>jenkins</code> cổng 8080 TCP, còn lại chặn cả internet lẫn địa chỉ metadata của cloud).</p><p>Đây là mô hình rút gọn cho <code>NetworkPolicy</code> chiều ra của Kubernetes: giả sử plugin mạng của cụm có thực thi chính sách, mọi kết nối đều là chiều ra không phải loopback, và các quy tắc áp lên pod đã được trải phẳng thành từng bộ ba chính xác <code>[destination, protocol, port]</code> không có ký tự đại diện hay dải CIDR. Cho <code>hasEgressPolicy</code> (có ít nhất một <code>NetworkPolicy</code> loại <code>Egress</code> chọn pod hay không), danh sách <code>allowRules</code> và các kết nối đi ra <code>requests</code> (mỗi phần tử là <code>[destination, protocol, port]</code>), trả về mảng boolean cùng độ dài cho biết từng kết nối được đi (<code>true</code>) hay bị chặn (<code>false</code>):</p><ul><li>Nếu <code>hasEgressPolicy</code> là <code>false</code>, Kubernetes mặc định cho phép mọi chiều ra: mọi kết nối đều trả về <code>true</code>, kể cả khi <code>allowRules</code> rỗng.</li><li>Nếu <code>hasEgressPolicy</code> là <code>true</code>, mặc định chặn hết: một kết nối chỉ được phép khi có ít nhất một quy tắc trong <code>allowRules</code> mà riêng nó khớp đúng cả <code>destination</code>, <code>protocol</code> lẫn <code>port</code>.</li></ul>',
    yc: [
      ['If <code>requests</code> is empty, return <code>[]</code>.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>.'],
      ['String comparisons are exact and case-sensitive. A rule matches only when all three fields match in the <strong>same</strong> entry of <code>allowRules</code>.', 'So sánh chuỗi chính xác có phân biệt hoa thường. Một quy tắc chỉ khớp khi cả ba trường khớp trong <strong>cùng một</strong> phần tử của <code>allowRules</code>.'],
      ['Duplicate entries may appear in <code>allowRules</code> and do not change the result.', '<code>allowRules</code> có thể có dòng trùng nhau và không làm đổi kết quả.'],
    ],
    goiY: [
      ['Handle <code>!hasEgressPolicy</code> first: return an array of <code>requests.length</code> copies of <code>true</code>.', 'Xử lý <code>!hasEgressPolicy</code> trước: trả về mảng gồm <code>requests.length</code> phần tử <code>true</code>.'],
      ['When <code>hasEgressPolicy</code> is <code>true</code>, check each request against every rule as a complete triple (or store each rule as a joined key in a <code>Set</code> using a separator that cannot collide with field text, such as <code>"\\0"</code>).', 'Khi <code>hasEgressPolicy</code> là <code>true</code>, so từng kết nối với trọn bộ ba của từng quy tắc (hoặc lưu mỗi quy tắc thành một khoá trong <code>Set</code> bằng ký tự phân tách không đụng chữ thật như <code>"\\0"</code>).'],
    ],
    loi: [
      ['Checking destinations, protocols, and ports in three separate sets: allowing <code>kube-system</code> UDP/53 and <code>jenkins</code> TCP/8080 must not allow <code>kube-system</code> TCP/8080.', 'Kiểm đích, giao thức và cổng bằng ba tập riêng: mở <code>kube-system</code> UDP/53 và <code>jenkins</code> TCP/8080 không được phép mở luôn <code>kube-system</code> TCP/8080.'],
      ['Forgetting that Kubernetes pods allow all outbound traffic by default when <code>hasEgressPolicy</code> is <code>false</code>.', 'Quên rằng pod Kubernetes mặc định được gọi ra mọi nơi khi <code>hasEgressPolicy</code> là <code>false</code>.'],
      ['Ignoring <code>protocol</code> and checking only destination and port, which confuses <code>UDP/53</code> with <code>TCP/53</code>.', 'Bỏ qua <code>protocol</code> mà chỉ so đích với cổng, gây nhầm <code>UDP/53</code> với <code>TCP/53</code>.'],
    ],
    gt: [
      'When locking down untrusted build pods, you must verify both that blocked destinations fail and that required paths like DNS (UDP and TCP 53) and the Jenkins controller still pass.',
      'Khi khoá chiều mạng ra của pod build không tin cậy, bạn cần kiểm cả hai mặt: đích lạ phải bị chặn, còn những đường bắt buộc như DNS (53 UDP và TCP) và controller Jenkins vẫn phải đi được.',
    ],
    tns: [
      tn('egress', 'chiều mạng ra'),
      tn('allowlist', 'danh sách cho phép'),
    ],
    dau: '/** allowRules & requests: entries of [destination, protocol, port] */\nfunction checkEgressPolicy(hasEgressPolicy, allowRules, requests) {\n  // Write your solution here\n  return [false];\n}\n',
    giai: 'function checkEgressPolicy(hasEgressPolicy, allowRules, requests) {\n  if (!hasEgressPolicy) return requests.map(() => true);\n  const allowed = new Set();\n  for (let i = 0; i < allowRules.length; i++) {\n    const r = allowRules[i];\n    allowed.add(r[0] + \'\\0\' + r[1] + \'\\0\' + r[2]);\n  }\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const q = requests[i];\n    out.push(allowed.has(q[0] + \'\\0\' + q[1] + \'\\0\' + q[2]));\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          true,
          [['kube-system', 'UDP', '53'], ['kube-system', 'TCP', '53'], ['jenkins', 'TCP', '8080']],
          [['kube-system', 'UDP', '53'], ['kube-system', 'TCP', '53'], ['jenkins', 'TCP', '8080'], ['example.com', 'TCP', '443'], ['169.254.169.254', 'TCP', '80']],
        ],
      },
      {
        args: [
          true,
          [],
          [['kube-system', 'UDP', '53'], ['jenkins', 'TCP', '8080']],
        ],
      },
      {
        args: [
          false,
          [],
          [['example.com', 'TCP', '443'], ['169.254.169.254', 'TCP', '80']],
        ],
      },
      {
        args: [true, [['jenkins', 'TCP', '8080']], []],
        an: true,
      },
      {
        args: [
          true,
          [['kube-system', 'UDP', '53'], ['jenkins', 'TCP', '8080']],
          [['kube-system', 'TCP', '8080'], ['jenkins', 'UDP', '53'], ['kube-system', 'TCP', '53'], ['jenkins', 'TCP', '8080']],
        ],
        an: true,
      },
      {
        args: [
          false,
          [['jenkins', 'TCP', '8080']],
          [['example.com', 'TCP', '443'], ['jenkins', 'TCP', '8080']],
        ],
        an: true,
      },
      {
        args: [
          true,
          [['npm-proxy', 'TCP', '3128'], ['npm-proxy', 'TCP', '3128'], ['kube-system', 'UDP', '53']],
          [['npm-proxy', 'TCP', '3128'], ['npm-proxy', 'UDP', '3128'], ['npm-proxy', 'tcp', '3128']],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks destination, protocol, and port in separate sets', 'Kiểm đích, giao thức và cổng bằng ba tập riêng lẻ'],
        ma: 'function checkEgressPolicy(hasEgressPolicy, allowRules, requests) {\n  if (!hasEgressPolicy) return requests.map(() => true);\n  const dests = new Set(), protos = new Set(), ports = new Set();\n  for (const r of allowRules) { dests.add(r[0]); protos.add(r[1]); ports.add(r[2]); }\n  return requests.map((q) => dests.has(q[0]) && protos.has(q[1]) && ports.has(q[2]));\n}\n',
      },
      {
        ten: ['Ignores hasEgressPolicy and denies by default when allowRules is empty', 'Bỏ qua hasEgressPolicy và luôn chặn mặc định khi allowRules rỗng'],
        ma: 'function checkEgressPolicy(hasEgressPolicy, allowRules, requests) {\n  const allowed = new Set(allowRules.map((r) => r.join(\'\\0\')));\n  return requests.map((q) => allowed.has(q.join(\'\\0\')));\n}\n',
      },
      {
        ten: ['Matches destination and port while ignoring protocol', 'Chỉ so đích và cổng mà bỏ qua giao thức'],
        ma: 'function checkEgressPolicy(hasEgressPolicy, allowRules, requests) {\n  if (!hasEgressPolicy) return requests.map(() => true);\n  const allowed = new Set(allowRules.map((r) => r[0] + \'\\0\' + r[2]));\n  return requests.map((q) => allowed.has(q[0] + \'\\0\' + q[2]));\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Find builds that break agent isolation',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'auditBuildIsolation',
    kieu: '(string[] nodeNames, string[] nodeTypes, bool[] hasSecrets, string[][] builds) -> string[]',
    kn: ['state tracking', 'trust zones', 'ephemeral agents'],
    en: '<p>You are auditing a chronological Jenkins build log for LabFlow to catch builds that break agent isolation. Three parallel arrays describe the Jenkins nodes and agent pools (all <code>nodeNames</code> are unique):</p><ul><li><code>nodeNames[k]</code>: node or pool name (for example, <code>"built-in"</code>, <code>"agent-shared"</code>, <code>"k8s-pr-pool"</code>).</li><li><code>nodeTypes[k]</code>: <code>"controller"</code> (the Jenkins built-in node), <code>"persistent"</code> (a long-lived agent reused across builds), or <code>"ephemeral"</code> (a fresh agent created and destroyed for each build).</li><li><code>hasSecrets[k]</code>: <code>true</code> if deploy keys, registry tokens, or Jenkins credentials are accessible to builds on that node or pool.</li></ul><p>This is a simplified model of Jenkins trust zones and ephemeral agents: it models persistence at the node level and omits external shared caches, network egress, and controller plugins. Each entry in <code>builds</code> is <code>[buildId, kind, nodeName]</code> in chronological order, where <code>kind</code> is <code>"pr"</code> (an untrusted pull-request build) or <code>"release"</code> (a reviewed main-branch or deploy build). Flag a build if <strong>any</strong> of these rules is broken:</p><ul><li>Its node has type <code>"controller"</code> (neither <code>"pr"</code> nor <code>"release"</code> builds may run on the controller).</li><li>Its <code>kind</code> is <code>"pr"</code> and its node has <code>hasSecrets === true</code> (even on an <code>"ephemeral"</code> pool).</li><li>Its <code>kind</code> is <code>"release"</code>, its node has type <code>"persistent"</code>, and at least one earlier <code>"pr"</code> build already ran on that same node (tainting it with leftover files or tools).</li></ul><p>Return the <code>buildId</code>s of all flagged builds in their original chronological order.</p>',
    vi: '<p>Bạn đang rà nhật ký build Jenkins theo thứ tự thời gian của LabFlow để tìm các build vi phạm cách ly agent. Ba mảng song song mô tả các node và nhóm agent của Jenkins (mọi tên trong <code>nodeNames</code> đều khác nhau):</p><ul><li><code>nodeNames[k]</code>: tên node hoặc nhóm agent (ví dụ <code>"built-in"</code>, <code>"agent-shared"</code>, <code>"k8s-pr-pool"</code>).</li><li><code>nodeTypes[k]</code>: <code>"controller"</code> (built-in node của Jenkins), <code>"persistent"</code> (agent sống lâu dùng lại qua nhiều build) hoặc <code>"ephemeral"</code> (agent tạo mới cho từng build rồi xoá).</li><li><code>hasSecrets[k]</code>: <code>true</code> nếu build chạy trên node hoặc nhóm đó đọc được khoá deploy, token kho ảnh hoặc credential của Jenkins.</li></ul><p>Đây là mô hình rút gọn cho vùng tin cậy và agent dùng một lần trên Jenkins: chỉ xét khả năng bám lại ở mức node và bỏ qua ổ cache dùng chung bên ngoài, chiều mạng ra hay lỗ hổng plugin. Mỗi phần tử trong <code>builds</code> là <code>[buildId, kind, nodeName]</code> theo thứ tự thời gian, với <code>kind</code> là <code>"pr"</code> (build PR không tin cậy) hoặc <code>"release"</code> (build nhánh chính đã duyệt hoặc deploy). Gắn cờ một build nếu vi phạm <strong>bất kỳ</strong> quy tắc nào sau đây:</p><ul><li>Node của nó thuộc loại <code>"controller"</code> (cả <code>"pr"</code> lẫn <code>"release"</code> đều không được chạy trên controller).</li><li>Build thuộc loại <code>"pr"</code> và node của nó có <code>hasSecrets === true</code> (kể cả trên nhóm <code>"ephemeral"</code>).</li><li>Build thuộc loại <code>"release"</code>, chạy trên node loại <code>"persistent"</code>, và trước đó đã có ít nhất một build <code>"pr"</code> chạy trên chính node ấy (làm bẩn máy bằng tệp hoặc công cụ để lại).</li></ul><p>Trả về danh sách <code>buildId</code> của các build bị gắn cờ theo đúng thứ tự thời gian ban đầu.</p>',
    yc: [
      ['If <code>builds</code> is empty, return <code>[]</code>. Every <code>nodeName</code> in <code>builds</code> exists in <code>nodeNames</code>.', 'Nếu <code>builds</code> rỗng, trả về <code>[]</code>. Mọi <code>nodeName</code> trong <code>builds</code> đều có mặt trong <code>nodeNames</code>.'],
      ['A <code>"pr"</code> build on a <code>"persistent"</code> node taints that node for all later <code>"release"</code> builds even if <code>hasSecrets</code> is <code>false</code>. A <code>"release"</code> build that ran <em>before</em> the first <code>"pr"</code> build is not tainted.', 'Build <code>"pr"</code> trên node <code>"persistent"</code> làm bẩn node đó cho mọi build <code>"release"</code> về sau kể cả khi <code>hasSecrets</code> là <code>false</code>. Build <code>"release"</code> chạy <em>trước</em> build <code>"pr"</code> đầu tiên không bị tính là bẩn.'],
      ['An <code>"ephemeral"</code> pool never carries taint from one build to the next.', 'Nhóm <code>"ephemeral"</code> không bao giờ mang vết bẩn từ build này sang build sau.'],
      ['All <code>buildId</code>s in <code>builds</code> are unique. Include each flagged <code>buildId</code> only once, even if a build triggers more than one rule.', 'Mọi <code>buildId</code> trong <code>builds</code> đều khác nhau. Mỗi <code>buildId</code> bị gắn cờ chỉ xuất hiện một lần, kể cả khi vi phạm nhiều hơn một quy tắc.'],
    ],
    goiY: [
      ['Build a lookup map from <code>nodeNames[k]</code> to <code>{ type: nodeTypes[k], secrets: hasSecrets[k] }</code>, and keep a <code>Set</code> of tainted persistent node names.', 'Tạo bảng tra từ <code>nodeNames[k]</code> sang <code>{ type: nodeTypes[k], secrets: hasSecrets[k] }</code>, kèm một <code>Set</code> ghi các node persistent đã bị bẩn.'],
      ['Walk through <code>builds</code> in order. Check the three violation conditions for the current build, push <code>buildId</code> once if any holds, and if <code>kind === "pr"</code> on a <code>"persistent"</code> node, add <code>nodeName</code> to the tainted set.', 'Duyệt <code>builds</code> theo thứ tự. Kiểm ba điều kiện vi phạm cho build hiện tại, thêm <code>buildId</code> một lần nếu có vi phạm, và nếu <code>kind === "pr"</code> trên node <code>"persistent"</code> thì thêm <code>nodeName</code> vào tập bị bẩn.'],
    ],
    loi: [
      ['Allowing <code>"release"</code> builds on <code>"controller"</code>: any build on the built-in node shares filesystem access with Jenkins credentials and configuration.', 'Cho phép build <code>"release"</code> chạy trên <code>"controller"</code>: mọi build trên built-in node đều dùng chung quyền đọc hệ tệp với kho credential và cấu hình của Jenkins.'],
      ['Assuming <code>"ephemeral"</code> makes a PR build safe even when <code>hasSecrets</code> is <code>true</code>: a fresh pod still leaks any token you give it.', 'Tưởng <code>"ephemeral"</code> là tự động an toàn cho build PR dù <code>hasSecrets</code> là <code>true</code>: pod mới tinh vẫn làm lộ mọi token bạn cấp cho nó.'],
      ['Pre-scanning all PR builds before checking release builds, which wrongly flags a <code>"release"</code> build that finished before the first <code>"pr"</code> touched that node.', 'Quét trước toàn bộ build PR rồi mới kiểm build release, khiến gắn cờ oan build <code>"release"</code> đã chạy xong trước khi build <code>"pr"</code> đầu tiên đụng vào node đó.'],
    ],
    gt: [
      'When onboarding onto an existing Jenkins instance that builds external PRs, auditing which jobs shared controllers, secrets, or long-lived agents shows you which credentials to rotate and which pools to split first.',
      'Khi tiếp nhận một Jenkins có sẵn đang build cả PR bên ngoài, rà soát xem job nào đã chạy trên controller, đụng khoá hay dùng chung agent sống lâu cho biết ngay cần đổi khoá nào và tách nhóm máy nào trước.',
    ],
    tns: [
      tn('trust zone', 'vùng tin cậy'),
      tn('ephemeral agent', 'agent dùng một lần'),
    ],
    dau: '/** builds[i] = [buildId, kind, nodeName] where kind is "pr" or "release" */\nfunction auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  const info = new Map();\n  for (let k = 0; k < nodeNames.length; k++) {\n    info.set(nodeNames[k], { type: nodeTypes[k], secrets: hasSecrets[k] });\n  }\n  const tainted = new Set();\n  const flagged = [];\n  for (let i = 0; i < builds.length; i++) {\n    const [buildId, kind, nodeName] = builds[i];\n    const node = info.get(nodeName);\n    const bad =\n      node.type === \'controller\' ||\n      (kind === \'pr\' && node.secrets) ||\n      (kind === \'release\' && node.type === \'persistent\' && tainted.has(nodeName));\n    if (bad) flagged.push(buildId);\n    if (kind === \'pr\' && node.type === \'persistent\') tainted.add(nodeName);\n  }\n  return flagged;\n}\n',
    cases: [
      {
        args: [
          ['agent-shared', 'k8s-ephemeral'],
          ['persistent', 'ephemeral'],
          [false, false],
          [['main-47', 'release', 'agent-shared'], ['pr-12', 'pr', 'agent-shared'], ['main-48', 'release', 'agent-shared'], ['pr-13', 'pr', 'k8s-ephemeral'], ['main-49', 'release', 'k8s-ephemeral']],
        ],
      },
      {
        args: [
          ['built-in', 'agent-deploy', 'k8s-clean'],
          ['controller', 'persistent', 'ephemeral'],
          [true, true, false],
          [['pr-1', 'pr', 'built-in'], ['pr-2', 'pr', 'agent-deploy'], ['main-1', 'release', 'agent-deploy'], ['pr-3', 'pr', 'k8s-clean']],
        ],
      },
      {
        args: [
          ['k8s-with-token'],
          ['ephemeral'],
          [true],
          [['pr-5', 'pr', 'k8s-with-token'], ['main-5', 'release', 'k8s-with-token']],
        ],
      },
      {
        args: [['built-in'], ['controller'], [true], []],
        an: true,
      },
      {
        args: [
          ['built-in', 'agent-rel'],
          ['controller', 'persistent'],
          [false, true],
          [['main-10', 'release', 'built-in'], ['main-11', 'release', 'agent-rel']],
        ],
        an: true,
      },
      {
        args: [
          ['agent-a', 'agent-b'],
          ['persistent', 'persistent'],
          [false, true],
          [['pr-20', 'pr', 'agent-a'], ['main-20', 'release', 'agent-b'], ['main-21', 'release', 'agent-a']],
        ],
        an: true,
      },
      {
        args: [
          ['agent-reuse'],
          ['persistent'],
          [false],
          [['pr-30', 'pr', 'agent-reuse'], ['main-31', 'release', 'agent-reuse'], ['main-32', 'release', 'agent-reuse']],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Allows release builds on controller', 'Cho phép build release chạy trên controller'],
        ma: 'function auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  const info = new Map();\n  for (let k = 0; k < nodeNames.length; k++) info.set(nodeNames[k], { type: nodeTypes[k], secrets: hasSecrets[k] });\n  const tainted = new Set();\n  const flagged = [];\n  for (const [id, kind, name] of builds) {\n    const n = info.get(name);\n    const bad = (kind === \'pr\' && (n.type === \'controller\' || n.secrets)) || (kind === \'release\' && n.type === \'persistent\' && tainted.has(name));\n    if (bad) flagged.push(id);\n    if (kind === \'pr\' && n.type === \'persistent\') tainted.add(name);\n  }\n  return flagged;\n}\n',
      },
      {
        ten: ['Ignores hasSecrets on ephemeral agents', 'Bỏ qua hasSecrets khi agent là ephemeral'],
        ma: 'function auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  const info = new Map();\n  for (let k = 0; k < nodeNames.length; k++) info.set(nodeNames[k], { type: nodeTypes[k], secrets: hasSecrets[k] });\n  const tainted = new Set();\n  const flagged = [];\n  for (const [id, kind, name] of builds) {\n    const n = info.get(name);\n    const bad = n.type === \'controller\' || (kind === \'pr\' && n.type !== \'ephemeral\' && n.secrets) || (kind === \'release\' && n.type === \'persistent\' && tainted.has(name));\n    if (bad) flagged.push(id);\n    if (kind === \'pr\' && n.type === \'persistent\') tainted.add(name);\n  }\n  return flagged;\n}\n',
      },
      {
        ten: ['Taints persistent nodes before checking chronological order', 'Đánh dấu bẩn node persistent mà không xét thứ tự thời gian'],
        ma: 'function auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  const info = new Map();\n  for (let k = 0; k < nodeNames.length; k++) info.set(nodeNames[k], { type: nodeTypes[k], secrets: hasSecrets[k] });\n  const tainted = new Set();\n  for (const [, kind, name] of builds) if (kind === \'pr\' && info.get(name).type === \'persistent\') tainted.add(name);\n  const flagged = [];\n  for (const [id, kind, name] of builds) {\n    const n = info.get(name);\n    if (n.type === \'controller\' || (kind === \'pr\' && n.secrets) || (kind === \'release\' && tainted.has(name))) flagged.push(id);\n  }\n  return flagged;\n}\n',
      },
      {
        ten: ['Taints ephemeral pools just like persistent nodes', 'Đánh dấu bẩn cả nhóm ephemeral giống như persistent'],
        ma: 'function auditBuildIsolation(nodeNames, nodeTypes, hasSecrets, builds) {\n  const info = new Map();\n  for (let k = 0; k < nodeNames.length; k++) info.set(nodeNames[k], { type: nodeTypes[k], secrets: hasSecrets[k] });\n  const tainted = new Set();\n  const flagged = [];\n  for (const [id, kind, name] of builds) {\n    const n = info.get(name);\n    const bad = n.type === \'controller\' || (kind === \'pr\' && n.secrets) || (kind === \'release\' && tainted.has(name));\n    if (bad) flagged.push(id);\n    if (kind === \'pr\') tainted.add(name);\n  }\n  return flagged;\n}\n',
      },
    ],
  }),
]);
