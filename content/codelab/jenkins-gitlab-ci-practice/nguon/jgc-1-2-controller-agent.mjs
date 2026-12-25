/** JGC 1.2 — chẩn đoán hàng đợi build theo label/executor và tính số executor tối thiểu để không chờ quá hạn. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-1-2-controller-agent', '1.2 Controller, agents, executors and labels', [
  bai({
    ten: 'Why is this LabFlow build stuck in the queue?',
    kho: 'EASY',
    phut: 10,
    ham: 'diagnoseQueueWait',
    kieu: '(string[] nodeNames, string[][] nodeLabels, int[][] stats, string requiredLabel) -> string',
    kn: ['filtering', 'queue diagnostics', 'node labels'],
    en: '<p>A LabFlow build has just entered the Jenkins queue. In this <strong>simplified model</strong> of Jenkins node matching and queue blockage reasons (real Jenkins also supports boolean label expressions such as <code>&amp;&amp;</code>, <code>||</code>, and <code>!</code>, as well as extra node health checks), each node <em>i</em> has a name <code>nodeNames[i]</code>, a list of configured labels <code>nodeLabels[i]</code>, and four integers in <code>stats[i] = [executors, busy, online, exclusive]</code>:</p><ul><li><code>executors</code>: total executors on the node (recommended <code>0</code> for the built-in node; in this problem, always use the value in <code>stats</code>).</li><li><code>busy</code>: currently occupied executors (<code>0 &lt;= busy &lt;= executors</code>).</li><li><code>online</code>: <code>1</code> if the node is online, <code>0</code> if offline.</li><li><code>exclusive</code>: <code>1</code> if Usage is set to only build jobs with matching label expressions, <code>0</code> if it accepts any job.</li></ul><p>A node matches <code>requiredLabel</code> when: if <code>requiredLabel</code> is <code>""</code> (representing <code>agent any</code>), the node has <code>exclusive === 0</code>; otherwise, <code>requiredLabel</code> equals <code>nodeNames[i]</code> (every Jenkins node implicitly has its own name as a label) or appears in <code>nodeLabels[i]</code>. Return:</p><ul><li><code>"RUN"</code> if at least one matching node is online (<code>online === 1</code>) and has a free executor (<code>busy &lt; executors</code>).</li><li><code>"NO_MATCH"</code> if no node matches.</li><li><code>"ALL_OFFLINE"</code> if at least one node matches and every matching node is offline (<code>online === 0</code>).</li><li><code>"WAIT_EXECUTOR"</code> otherwise (at least one matching node is online, but none has a free executor).</li></ul>',
    vi: '<p>Một build của LabFlow vừa vào hàng đợi Jenkins. Trong <strong>mô hình rút gọn</strong> này của luật khớp node và lý do chờ trong Jenkins (Jenkins thật còn hỗ trợ biểu thức label dùng <code>&amp;&amp;</code>, <code>||</code>, <code>!</code> và nhiều điều kiện kiểm tra sức khoẻ node khác), mỗi node <em>i</em> có tên <code>nodeNames[i]</code>, danh sách nhãn được gắn <code>nodeLabels[i]</code>, và bốn số nguyên trong <code>stats[i] = [executors, busy, online, exclusive]</code>:</p><ul><li><code>executors</code>: tổng số executor của node (built-in node nên đặt <code>0</code> theo khuyến nghị; trong đề này luôn lấy giá trị từ <code>stats</code>).</li><li><code>busy</code>: số executor đang bận (<code>0 &lt;= busy &lt;= executors</code>).</li><li><code>online</code>: <code>1</code> nếu node đang online, <code>0</code> nếu offline.</li><li><code>exclusive</code>: <code>1</code> nếu ô Usage đặt chế độ chỉ nhận job khớp biểu thức label, <code>0</code> nếu nhận mọi job.</li></ul><p>Một node khớp với <code>requiredLabel</code> khi: nếu <code>requiredLabel</code> là <code>""</code> (tương ứng <code>agent any</code>), node phải có <code>exclusive === 0</code>; ngược lại, <code>requiredLabel</code> bằng <code>nodeNames[i]</code> (mọi node Jenkins tự mang tên của nó làm một nhãn) hoặc có mặt trong <code>nodeLabels[i]</code>. Trả về:</p><ul><li><code>"RUN"</code> nếu có ít nhất một node khớp đang online (<code>online === 1</code>) và còn executor trống (<code>busy &lt; executors</code>).</li><li><code>"NO_MATCH"</code> nếu không có node nào khớp.</li><li><code>"ALL_OFFLINE"</code> nếu có ít nhất một node khớp và mọi node khớp đều offline (<code>online === 0</code>).</li><li><code>"WAIT_EXECUTOR"</code> trong các trường hợp còn lại (có ít nhất một node khớp đang online, nhưng không node nào còn executor trống).</li></ul>',
    yc: [
      ['<code>nodeNames</code>, <code>nodeLabels</code>, and <code>stats</code> have the same length (possibly <code>0</code>). If empty, return <code>"NO_MATCH"</code>.', '<code>nodeNames</code>, <code>nodeLabels</code> và <code>stats</code> có cùng độ dài (có thể bằng <code>0</code>). Nếu rỗng, trả về <code>"NO_MATCH"</code>.'],
      ['When <code>requiredLabel</code> is non-empty, an exclusive node (<code>exclusive === 1</code>) still matches if its name or labels match.', 'Khi <code>requiredLabel</code> khác rỗng, node có <code>exclusive === 1</code> vẫn khớp nếu tên hoặc nhãn của nó khớp.'],
      ['An online node with <code>executors === 0</code> (such as a built-in node set to 0 executors) cannot run a build, but still counts as an online matching node if it matches.', 'Một node đang online nhưng có <code>executors === 0</code> (như built-in node đã đặt 0 executor) không chạy được build, nhưng vẫn được tính là node khớp đang online nếu nó khớp.'],
    ],
    goiY: [
      ['First write a helper check for whether node <em>i</em> matches <code>requiredLabel</code>, handling <code>requiredLabel === ""</code> separately from a named label.', 'Trước hết hãy viết phép kiểm xem node <em>i</em> có khớp <code>requiredLabel</code> không, tách riêng trường hợp <code>requiredLabel === ""</code> với trường hợp có tên nhãn.'],
      ['Track three booleans while scanning all nodes: <code>hasMatch</code>, <code>hasOnlineMatch</code>, and <code>canRun</code> (matched, <code>online === 1</code>, and <code>busy &lt; executors</code>).', 'Theo dõi ba biến boolean khi duyệt mọi node: <code>hasMatch</code>, <code>hasOnlineMatch</code> và <code>canRun</code> (khớp, <code>online === 1</code> và <code>busy &lt; executors</code>).'],
      ['Check in order: <code>canRun</code> -&gt; <code>"RUN"</code>, <code>!hasMatch</code> -&gt; <code>"NO_MATCH"</code>, <code>!hasOnlineMatch</code> -&gt; <code>"ALL_OFFLINE"</code>, else <code>"WAIT_EXECUTOR"</code>.', 'Kiểm theo thứ tự: <code>canRun</code> -&gt; <code>"RUN"</code>, <code>!hasMatch</code> -&gt; <code>"NO_MATCH"</code>, <code>!hasOnlineMatch</code> -&gt; <code>"ALL_OFFLINE"</code>, còn lại -&gt; <code>"WAIT_EXECUTOR"</code>.'],
    ],
    loi: [
      ['Forgetting that a node implicitly carries its own name <code>nodeNames[i]</code> as a label even when it is not listed in <code>nodeLabels[i]</code>.', 'Quên rằng mỗi node tự mang tên <code>nodeNames[i]</code> làm một nhãn dù tên đó không ghi trong <code>nodeLabels[i]</code>.'],
      ['Checking <code>busy &lt; executors</code> without checking <code>online === 1</code>, which tries to run builds on an offline agent.', 'Kiểm <code>busy &lt; executors</code> mà quên kiểm <code>online === 1</code>, khiến build bị coi là chạy được trên agent đang offline.'],
      ['Ignoring <code>exclusive === 1</code> for <code>agent any</code> (<code>""</code>), or mistakenly rejecting exclusive nodes even when a matching label is requested.', 'Bỏ qua <code>exclusive === 1</code> với <code>agent any</code> (<code>""</code>), hoặc lại loại nhầm node exclusive ngay cả khi build xin đúng nhãn của nó.'],
    ],
    gt: [
      'When a build sits pending in Jenkins with no command output yet, the queue reason immediately tells you whether to fix a typo in a Jenkinsfile label, reconnect an offline agent, or inspect which running build is holding an executor.',
      'Khi một build nằm chờ trong Jenkins mà chưa có output của lệnh nào, lý do hàng đợi cho bạn biết ngay cần sửa chính tả nhãn trong Jenkinsfile, nối lại agent đang offline, hay xem build nào đang giữ executor.',
    ],
    tns: [tn('executor', 'suất chạy'), tn('label', 'nhãn'), tn('queue', 'hàng đợi')],
    dau: '/** stats[i] = [executors, busy, online, exclusive]. Returns "RUN", "NO_MATCH", "ALL_OFFLINE", or "WAIT_EXECUTOR" */\nfunction diagnoseQueueWait(nodeNames, nodeLabels, stats, requiredLabel) {\n  // Write your solution here\n  return \'\';\n}\n',
    giai: 'function diagnoseQueueWait(nodeNames, nodeLabels, stats, requiredLabel) {\n  let hasMatch = false;\n  let hasOnlineMatch = false;\n  for (let i = 0; i < nodeNames.length; i++) {\n    const [executors, busy, online, exclusive] = stats[i];\n    const matched = requiredLabel === \'\'\n      ? exclusive === 0\n      : (nodeNames[i] === requiredLabel || nodeLabels[i].includes(requiredLabel));\n    if (!matched) continue;\n    hasMatch = true;\n    if (online === 1) {\n      hasOnlineMatch = true;\n      if (busy < executors) return \'RUN\';\n    }\n  }\n  if (!hasMatch) return \'NO_MATCH\';\n  if (!hasOnlineMatch) return \'ALL_OFFLINE\';\n  return \'WAIT_EXECUTOR\';\n}\n',
    cases: [
      { args: [['built-in', 'agent1', 'agent2', 'win-box', 'gpu-box'], [[], ['linux'], ['linux', 'docker'], ['windows'], ['gpu']], [[0, 0, 1, 0], [1, 1, 1, 0], [2, 1, 1, 0], [1, 0, 1, 1], [1, 0, 0, 0]], 'linux'] },
      { args: [['built-in', 'agent1', 'gpu-box'], [[], ['linux'], ['gpu']], [[0, 0, 1, 0], [1, 0, 1, 0], [1, 0, 0, 0]], 'gpu'] },
      { args: [['built-in', 'agent1', 'agent2'], [[], ['linux'], ['linux', 'docker']], [[0, 0, 1, 0], [1, 0, 1, 0], [2, 0, 1, 0]], 'node22'] },
      { args: [[], [], [], ''], an: true },
      { args: [['built-in', 'win-box'], [[], ['windows']], [[0, 0, 1, 0], [1, 0, 1, 1]], 'win-box'], an: true },
      { args: [['agent1', 'deploy-prod'], [['linux'], ['prod']], [[1, 1, 1, 0], [1, 0, 1, 1]], ''], an: true },
      { args: [['agent1', 'agent2'], [['linux'], ['linux']], [[2, 0, 0, 0], [1, 1, 1, 0]], 'linux'], an: true },
      { args: [['built-in', 'agent1'], [[], ['linux']], [[0, 0, 1, 0], [1, 0, 0, 0]], ''], an: true },
    ],
    saiMau: [
      {
        ten: ['Forgets that node name is an implicit label', 'Quên rằng tên node cũng là một nhãn tự có'],
        ma: 'function diagnoseQueueWait(nodeNames, nodeLabels, stats, requiredLabel) {\n  let hasMatch = false, hasOnline = false;\n  for (let i = 0; i < nodeNames.length; i++) {\n    const [exec, busy, online, excl] = stats[i];\n    const matched = requiredLabel === \'\' ? excl === 0 : nodeLabels[i].includes(requiredLabel);\n    if (!matched) continue;\n    hasMatch = true;\n    if (online === 1) {\n      hasOnline = true;\n      if (busy < exec) return \'RUN\';\n    }\n  }\n  if (!hasMatch) return \'NO_MATCH\';\n  return hasOnline ? \'WAIT_EXECUTOR\' : \'ALL_OFFLINE\';\n}\n',
      },
      {
        ten: ['Checks free executor without checking online status', 'Kiểm executor trống mà không kiểm trạng thái online'],
        ma: 'function diagnoseQueueWait(nodeNames, nodeLabels, stats, requiredLabel) {\n  let hasMatch = false, hasOnline = false;\n  for (let i = 0; i < nodeNames.length; i++) {\n    const [exec, busy, online, excl] = stats[i];\n    const matched = requiredLabel === \'\' ? excl === 0 : (nodeNames[i] === requiredLabel || nodeLabels[i].includes(requiredLabel));\n    if (!matched) continue;\n    hasMatch = true;\n    if (busy < exec) return \'RUN\';\n    if (online === 1) hasOnline = true;\n  }\n  if (!hasMatch) return \'NO_MATCH\';\n  return hasOnline ? \'WAIT_EXECUTOR\' : \'ALL_OFFLINE\';\n}\n',
      },
      {
        ten: ['Ignores exclusive mode when requiredLabel is empty', 'Bỏ qua chế độ exclusive khi requiredLabel rỗng'],
        ma: 'function diagnoseQueueWait(nodeNames, nodeLabels, stats, requiredLabel) {\n  let hasMatch = false, hasOnline = false;\n  for (let i = 0; i < nodeNames.length; i++) {\n    const [exec, busy, online] = stats[i];\n    const matched = requiredLabel === \'\' || nodeNames[i] === requiredLabel || nodeLabels[i].includes(requiredLabel);\n    if (!matched) continue;\n    hasMatch = true;\n    if (online === 1) {\n      hasOnline = true;\n      if (busy < exec) return \'RUN\';\n    }\n  }\n  if (!hasMatch) return \'NO_MATCH\';\n  return hasOnline ? \'WAIT_EXECUTOR\' : \'ALL_OFFLINE\';\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Minimum executors to meet a queue wait target',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'minExecutorsForWait',
    kieu: '(int[] arrivals, int[] durations, int maxWait, int maxExecutors) -> int',
    kn: ['simulation', 'sorting', 'greedy scheduling'],
    en: '<p>LabFlow’s CI queue backs up every Friday afternoon before release. You want to size the Linux executor pool without exceeding the machine’s safe cap <code>maxExecutors</code> (since adding executors past the CPU core count slows builds down). This is a <strong>simplified model</strong> of Jenkins FIFO executor queuing: all builds share one pool of <em>k</em> identical executors, and builds do not slow each other down within the cap <code>maxExecutors</code>.</p><p>Build <em>i</em> enters the queue at minute <code>arrivals[i]</code> (<code>&gt;= 0</code>) and runs for <code>durations[i]</code> minutes (<code>&gt;= 1</code>). Builds are processed in ascending order of <code>arrivals[i]</code>; if two builds arrive at the same minute, the one that appeared earlier in the input enters the queue first. With <em>k</em> executors (all initially free at minute <code>0</code>), each build is assigned to whichever executor becomes free earliest: it starts at <code>start = max(arrival, earliestFree)</code>, waits <code>start - arrival</code> minutes, and keeps that executor busy until <code>start + duration</code>.</p><p>Return the <strong>smallest</strong> integer <em>k</em> in <code>1..maxExecutors</code> such that <strong>every</strong> build waits at most <code>maxWait</code> minutes. If no such <em>k</em> exists, return <code>-1</code>.</p>',
    vi: '<p>Hàng đợi CI của LabFlow thường ùn tắc mỗi chiều thứ Sáu trước giờ phát hành. Bạn cần chọn số executor Linux đủ dùng mà không vượt quá trần an toàn <code>maxExecutors</code> của máy (vì tăng executor quá số lõi CPU sẽ làm mọi build chậm đi). Đây là <strong>mô hình rút gọn</strong> của hàng đợi executor kiểu vào-trước-ra-trước trong Jenkins: mọi build dùng chung một nhóm <em>k</em> executor giống nhau và không làm chậm nhau trong giới hạn <code>maxExecutors</code>.</p><p>Build thứ <em>i</em> vào hàng đợi ở phút <code>arrivals[i]</code> (<code>&gt;= 0</code>) và chạy trong <code>durations[i]</code> phút (<code>&gt;= 1</code>). Các build được xử lý theo thứ tự tăng dần của <code>arrivals[i]</code>; nếu hai build tới cùng một phút, build đứng trước trong mảng đầu vào được vào hàng đợi trước. Với <em>k</em> executor (đều rảnh từ phút <code>0</code>), mỗi build được giao cho executor rảnh sớm nhất: nó bắt đầu ở phút <code>start = max(arrival, earliestFree)</code>, phải chờ <code>start - arrival</code> phút, và giữ executor đó tới phút <code>start + duration</code>.</p><p>Trả về số nguyên <em>k</em> <strong>nhỏ nhất</strong> trong đoạn <code>1..maxExecutors</code> sao cho <strong>mọi</strong> build đều chờ không quá <code>maxWait</code> phút. Nếu không có <em>k</em> nào đạt, trả về <code>-1</code>.</p>',
    yc: [
      ['If <code>arrivals</code> is empty, return <code>0</code> (no executors needed).', 'Nếu <code>arrivals</code> rỗng, trả về <code>0</code> (không cần executor nào).'],
      ['If <code>arrivals</code> is non-empty and <code>maxExecutors === 0</code>, return <code>-1</code>.', 'Nếu <code>arrivals</code> không rỗng và <code>maxExecutors === 0</code>, trả về <code>-1</code>.'],
      ['<code>arrivals</code> is <strong>not</strong> guaranteed to be sorted. Exact boundary <code>wait === maxWait</code> counts as passing.', '<code>arrivals</code> <strong>không</strong> chắc đã sắp sẵn theo thời gian. Ca biên <code>wait === maxWait</code> vẫn tính là đạt.'],
      ['<code>arrivals</code> and <code>durations</code> have the same length (at most 200), <code>maxWait &gt;= 0</code>, and <code>0 &lt;= maxExecutors &lt;= 200</code>.', '<code>arrivals</code> và <code>durations</code> có cùng độ dài (tối đa 200), <code>maxWait &gt;= 0</code> và <code>0 &lt;= maxExecutors &lt;= 200</code>.'],
    ],
    goiY: [
      ['First pair each build as <code>[arrivals[i], durations[i], i]</code> and sort by arrival time ascending, breaking ties by original index <code>i</code>.', 'Trước hết ghép mỗi build thành <code>[arrivals[i], durations[i], i]</code> rồi sắp theo thời gian tới tăng dần, bằng nhau thì giữ theo chỉ số gốc <code>i</code>.'],
      ['Write a helper <code>meetsTarget(k)</code> that tracks an array <code>freeAt</code> of <em>k</em> zeros, picks the smallest <code>freeAt[e]</code> for each build, checks <code>Math.max(arrival, freeAt[e]) - arrival &lt;= maxWait</code>, and updates <code>freeAt[e]</code>.', 'Viết hàm phụ <code>meetsTarget(k)</code> giữ mảng <code>freeAt</code> gồm <em>k</em> số 0, chọn <code>freeAt[e]</code> nhỏ nhất cho từng build, kiểm <code>Math.max(arrival, freeAt[e]) - arrival &lt;= maxWait</code> rồi cập nhật <code>freeAt[e]</code>.'],
      ['Try <code>k</code> from <code>1</code> to <code>maxExecutors</code> (or binary search <code>k</code>) and return the first <code>k</code> that passes.', 'Thử <code>k</code> từ <code>1</code> tới <code>maxExecutors</code> (hoặc tìm kiếm nhị phân theo <code>k</code>) và trả về <code>k</code> đầu tiên đạt yêu cầu.'],
    ],
    loi: [
      ['Assuming <code>arrivals</code> is already sorted instead of sorting builds by arrival time first.', 'Tưởng <code>arrivals</code> đã sắp sẵn thay vì sắp các build theo phút tới trước.'],
      ['Setting <code>start = freeAt[e]</code> without <code>Math.max(arrival, freeAt[e])</code>, which starts a build before it arrives after an idle gap.', 'Đặt <code>start = freeAt[e]</code> mà quên <code>Math.max(arrival, freeAt[e])</code>, khiến build sau khoảng nghỉ bị tính như chạy trước lúc nó tới.'],
      ['Checking average wait time instead of the maximum wait across all builds, or using <code>&lt;</code> instead of <code>&lt;=</code> on <code>maxWait</code>.', 'Kiểm thời gian chờ trung bình thay vì chờ lớn nhất của mọi build, hoặc dùng <code>&lt;</code> thay vì <code>&lt;=</code> với <code>maxWait</code>.'],
    ],
    gt: [
      'Before cranking up executor counts or buying more build nodes, replay recent arrival and runtime logs to see how much extra capacity actually cuts peak queue wait without oversubscribing CPU.',
      'Trước khi tăng vống số executor hay mua thêm máy build, hãy chạy mô phỏng trên log giờ tới và thời lượng gần đây để biết cần thêm bao nhiêu suất mới thật sự giảm đỉnh chờ mà không vượt quá CPU.',
    ],
    tns: [tn('queue wait time', 'thời gian chờ hàng đợi'), tn('executor pool', 'nhóm executor')],
    dau: '/** Returns smallest k in 1..maxExecutors so every build waits <= maxWait, 0 if no builds, or -1 if impossible */\nfunction minExecutorsForWait(arrivals, durations, maxWait, maxExecutors) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function minExecutorsForWait(arrivals, durations, maxWait, maxExecutors) {\n  const n = arrivals.length;\n  if (n === 0) return 0;\n  if (maxExecutors <= 0) return -1;\n  const builds = [];\n  for (let i = 0; i < n; i++) builds.push([arrivals[i], durations[i], i]);\n  builds.sort((a, b) => (a[0] - b[0]) || (a[2] - b[2]));\n\n  function ok(k) {\n    const freeAt = new Array(k).fill(0);\n    for (let i = 0; i < n; i++) {\n      let best = 0;\n      for (let e = 1; e < k; e++) {\n        if (freeAt[e] < freeAt[best]) best = e;\n      }\n      const start = Math.max(builds[i][0], freeAt[best]);\n      if (start - builds[i][0] > maxWait) return false;\n      freeAt[best] = start + builds[i][1];\n    }\n    return true;\n  }\n\n  let lo = 1;\n  let hi = maxExecutors;\n  let ans = -1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (ok(mid)) {\n      ans = mid;\n      hi = mid - 1;\n    } else {\n      lo = mid + 1;\n    }\n  }\n  return ans;\n}\n',
    cases: [
      { args: [[0, 1, 2, 3, 4, 5], [6, 6, 6, 6, 6, 6], 5, 6] },
      { args: [[0, 1, 2, 3, 4, 5], [6, 6, 6, 6, 6, 6], 8, 6] },
      { args: [[0, 1, 2, 3, 4, 5], [6, 6, 6, 6, 6, 6], 2, 3] },
      { args: [[], [], 0, 4], an: true },
      { args: [[0], [5], 10, 0], an: true },
      { args: [[20, 0, 20, 0], [5, 5, 5, 5], 0, 4], an: true },
      { args: [[0, 20, 21], [5, 10, 4], 5, 3], an: true },
      { args: [[0, 0, 7], [10, 2, 1], 5, 3], an: true },
    ],
    saiMau: [
      {
        ten: ['Assumes arrivals is already sorted', 'Giả sử arrivals đã sắp sẵn theo thời gian'],
        ma: 'function minExecutorsForWait(arrivals, durations, maxWait, maxExecutors) {\n  if (arrivals.length === 0) return 0;\n  for (let k = 1; k <= maxExecutors; k++) {\n    const freeAt = new Array(k).fill(0);\n    let pass = true;\n    for (let i = 0; i < arrivals.length; i++) {\n      let best = 0;\n      for (let e = 1; e < k; e++) if (freeAt[e] < freeAt[best]) best = e;\n      const start = Math.max(arrivals[i], freeAt[best]);\n      if (start - arrivals[i] > maxWait) { pass = false; break; }\n      freeAt[best] = start + durations[i];\n    }\n    if (pass) return k;\n  }\n  return -1;\n}\n',
      },
      {
        ten: ['Forgets Math.max(arrival, freeAt) after idle gaps', 'Quên Math.max(arrival, freeAt) sau khoảng rảnh'],
        ma: 'function minExecutorsForWait(arrivals, durations, maxWait, maxExecutors) {\n  const n = arrivals.length;\n  if (n === 0) return 0;\n  const builds = arrivals.map((a, i) => [a, durations[i], i]).sort((x, y) => (x[0] - y[0]) || (x[2] - y[2]));\n  for (let k = 1; k <= maxExecutors; k++) {\n    const freeAt = new Array(k).fill(0);\n    let pass = true;\n    for (const [a, d] of builds) {\n      let best = 0;\n      for (let e = 1; e < k; e++) if (freeAt[e] < freeAt[best]) best = e;\n      const start = freeAt[best];\n      if (start - a > maxWait) { pass = false; break; }\n      freeAt[best] = start + d;\n    }\n    if (pass) return k;\n  }\n  return -1;\n}\n',
      },
      {
        ten: ['Checks average wait instead of max wait', 'Kiểm thời gian chờ trung bình thay vì chờ lớn nhất'],
        ma: 'function minExecutorsForWait(arrivals, durations, maxWait, maxExecutors) {\n  const n = arrivals.length;\n  if (n === 0) return 0;\n  const builds = arrivals.map((a, i) => [a, durations[i], i]).sort((x, y) => (x[0] - y[0]) || (x[2] - y[2]));\n  for (let k = 1; k <= maxExecutors; k++) {\n    const freeAt = new Array(k).fill(0);\n    let totalWait = 0;\n    for (const [a, d] of builds) {\n      let best = 0;\n      for (let e = 1; e < k; e++) if (freeAt[e] < freeAt[best]) best = e;\n      const start = Math.max(a, freeAt[best]);\n      totalWait += start - a;\n      freeAt[best] = start + d;\n    }\n    if (totalWait <= maxWait * n) return k;\n  }\n  return -1;\n}\n',
      },
    ],
  }),
]);
