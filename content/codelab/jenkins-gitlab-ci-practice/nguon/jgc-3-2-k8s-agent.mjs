/** JGC 3.2 — agent trên Kubernetes: tính số pod vừa hạn mức và mô phỏng nhận, xếp pod vào node. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-3-2-k8s-agent', '3.2 Kubernetes agents: pod templates', [
  bai({
    ten: 'How many LabFlow build pods fit in the quota?',
    kho: 'EASY',
    phut: 10,
    ham: 'maxConcurrentPods',
    kieu: '(int[][] containers, int[] quota, int[] used) -> int',
    kn: ['summation', 'integer math', 'resource quotas'],
    en: '<p>LabFlow runs each Jenkins build as a one-off pod in the <code>jenkins-agents</code> namespace. Every pod uses the same pod template with several containers (such as <code>jnlp</code>, <code>node</code>, and <code>redis</code>). Each entry in <code>containers</code> is <code>[cpuReqM, memReqMi, memLimMi]</code>: CPU request in millicores, memory request in MiB, and memory limit in MiB (all positive integers).</p><p>This is a simplified model of Kubernetes <code>ResourceQuota</code>: it ignores <code>LimitRange</code> defaults, init containers, and per-node capacity. A pod consumes <code>1</code> pod slot plus the sum of its containers\' <code>cpuReqM</code>, <code>memReqMi</code>, and <code>memLimMi</code>. Given the namespace\'s hard limits <code>quota = [maxPods, maxCpuReqM, maxMemReqMi, maxMemLimMi]</code> and current usage <code>used = [usedPods, usedCpuReqM, usedMemReqMi, usedMemLimMi]</code>, return the maximum number of <strong>additional</strong> build pods that can be created at the same time without exceeding any limit.</p>',
    vi: '<p>LabFlow chạy mỗi build Jenkins trong một pod dùng một lần thuộc namespace <code>jenkins-agents</code>. Mọi pod dùng chung một pod template gồm nhiều container (như <code>jnlp</code>, <code>node</code> và <code>redis</code>). Mỗi phần tử của <code>containers</code> là <code>[cpuReqM, memReqMi, memLimMi]</code>: mức xin CPU theo millicore, mức xin RAM theo MiB và mức trần RAM theo MiB (đều là số nguyên dương).</p><p>Đây là mô hình rút gọn của <code>ResourceQuota</code> trong Kubernetes: bỏ qua giá trị mặc định từ <code>LimitRange</code>, init container và chỗ trống trên từng node. Một pod chiếm <code>1</code> suất pod cùng tổng <code>cpuReqM</code>, <code>memReqMi</code> và <code>memLimMi</code> của các container trong nó. Cho hạn mức cứng của namespace <code>quota = [maxPods, maxCpuReqM, maxMemReqMi, maxMemLimMi]</code> và mức đang dùng <code>used = [usedPods, usedCpuReqM, usedMemReqMi, usedMemLimMi]</code>, trả về số pod build <strong>tạo thêm</strong> tối đa cùng lúc mà không vượt bất kỳ hạn mức nào.</p>',
    yc: [
      ['If <code>containers</code> is empty, return <code>0</code>.', 'Nếu <code>containers</code> rỗng, trả về <code>0</code>.'],
      ['All values in <code>quota</code> and <code>used</code> are non-negative integers. If any remaining budget <code>quota[k] - used[k]</code> is <code>0</code> or negative (for example, after a quota was tightened while pods were running), return <code>0</code>.', 'Mọi giá trị trong <code>quota</code> và <code>used</code> đều là số nguyên không âm. Nếu bất kỳ phần còn lại <code>quota[k] - used[k]</code> nào bằng <code>0</code> hoặc âm (ví dụ sau khi hạ hạn mức lúc pod đang chạy), trả về <code>0</code>.'],
      ['Use exact integer floor division for each resource dimension and take the minimum across all four limits.', 'Chia nguyên làm tròn xuống cho từng loại tài nguyên và lấy giá trị nhỏ nhất trong cả bốn hạn mức.'],
    ],
    goiY: [
      ['First sum <code>cpuReqM</code>, <code>memReqMi</code>, and <code>memLimMi</code> across all containers to get the footprint of one pod: <code>[1, podCpu, podMemReq, podMemLim]</code>.', 'Trước tiên cộng tổng <code>cpuReqM</code>, <code>memReqMi</code> và <code>memLimMi</code> của mọi container để ra mức dùng của một pod: <code>[1, podCpu, podMemReq, podMemLim]</code>.'],
      ['Compute the remaining budget <code>rem = quota[k] - used[k]</code> for each of the four resources. If any <code>rem &lt;= 0</code>, return <code>0</code> immediately.', 'Tính phần còn lại <code>rem = quota[k] - used[k]</code> cho cả bốn tài nguyên. Nếu có bất kỳ <code>rem &lt;= 0</code> nào, trả về <code>0</code> ngay.'],
      ['Return the smallest of <code>Math.floor(rem / need)</code> across all four dimensions.', 'Trả về giá trị nhỏ nhất của <code>Math.floor(rem / need)</code> trên cả bốn chiều tài nguyên.'],
    ],
    loi: [
      ['Checking only <code>pods</code>, <code>requests.cpu</code>, and <code>requests.memory</code> while forgetting <code>limits.memory</code> — lowering CPU requests often shifts the bottleneck to memory limits.', 'Chỉ kiểm <code>pods</code>, <code>requests.cpu</code> và <code>requests.memory</code> mà quên <code>limits.memory</code> — giảm CPU request thường làm nút thắt chuyển sang trần RAM.'],
      ['Taking the maximum across containers instead of summing them: regular containers in a pod run together, so Kubernetes sums their resources.', 'Lấy giá trị lớn nhất giữa các container thay vì cộng tổng: các container thường trong cùng pod chạy đồng thời nên Kubernetes cộng dồn tài nguyên của chúng.'],
      ['Using <code>Math.round</code> instead of flooring, or returning a negative number when <code>used[k] &gt; quota[k]</code>.', 'Dùng <code>Math.round</code> thay vì làm tròn xuống, hoặc trả về số âm khi <code>used[k] &gt; quota[k]</code>.'],
    ],
    gt: [
      'When parallel Jenkins builds stall with 403 exceeded quota errors, this calculation tells you immediately which resource is the bottleneck and whether trimming a container request actually frees room for another build.',
      'Khi các build Jenkins song song đứng vì lỗi 403 vượt quota, phép tính này chỉ ra ngay tài nguyên nào đang là nút thắt và việc hạ request của một container có thật sự mở thêm chỗ cho build mới hay không.',
    ],
    tns: [
      tn('ResourceQuota', 'hạn mức namespace'),
      tn('pod template', 'mẫu pod'),
    ],
    dau: '/** containers[i] = [cpuReqM, memReqMi, memLimMi]; quota & used = [pods, cpuReqM, memReqMi, memLimMi] */\nfunction maxConcurrentPods(containers, quota, used) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function maxConcurrentPods(containers, quota, used) {\n  if (containers.length === 0) return 0;\n  let podCpu = 0;\n  let podMemReq = 0;\n  let podMemLim = 0;\n  for (let i = 0; i < containers.length; i++) {\n    podCpu += containers[i][0];\n    podMemReq += containers[i][1];\n    podMemLim += containers[i][2];\n  }\n  const need = [1, podCpu, podMemReq, podMemLim];\n  let ans = quota[0] - used[0];\n  for (let k = 0; k < 4; k++) {\n    const rem = quota[k] - used[k];\n    if (rem <= 0) return 0;\n    const fit = Math.floor(rem / need[k]);\n    if (fit < ans) ans = fit;\n  }\n  return ans;\n}\n',
    cases: [
      { args: [[[100, 256, 512], [500, 512, 1024], [100, 64, 128]], [5, 2000, 4096, 6144], [0, 0, 0, 0]] },
      { args: [[[100, 256, 512], [250, 512, 1024], [100, 64, 128]], [5, 2000, 4096, 6144], [0, 0, 0, 0]] },
      { args: [[[100, 256, 512], [500, 512, 1024]], [5, 2000, 4096, 6144], [2, 1200, 1536, 3072]] },
      { args: [[], [5, 2000, 4096, 6144], [0, 0, 0, 0]], an: true },
      { args: [[[100, 128, 256]], [4, 1000, 2048, 4096], [2, 1200, 512, 1024]], an: true },
      { args: [[[100, 128, 256], [100, 128, 256]], [2, 4000, 8192, 16384], [1, 200, 256, 512]], an: true },
      { args: [[[100, 300, 400], [100, 400, 500]], [10, 5000, 2099, 10000], [0, 0, 0, 0]], an: true },
      { args: [[[250, 512, 1024]], [4, 2000, 4096, 4096], [1, 250, 512, 1024]], an: true },
    ],
    saiMau: [
      {
        ten: ['Ignores limits.memory when computing capacity', 'Bỏ qua limits.memory khi tính số pod'],
        ma: 'function maxConcurrentPods(containers, quota, used) {\n  if (containers.length === 0) return 0;\n  let podCpu = 0, podMemReq = 0;\n  for (const c of containers) { podCpu += c[0]; podMemReq += c[1]; }\n  const need = [1, podCpu, podMemReq];\n  let ans = quota[0] - used[0];\n  for (let k = 0; k < 3; k++) {\n    const rem = quota[k] - used[k];\n    if (rem <= 0) return 0;\n    ans = Math.min(ans, Math.floor(rem / need[k]));\n  }\n  return ans;\n}\n',
      },
      {
        ten: ['Takes container maximum instead of sum', 'Lấy mức lớn nhất giữa các container thay vì cộng tổng'],
        ma: 'function maxConcurrentPods(containers, quota, used) {\n  if (containers.length === 0) return 0;\n  let podCpu = 0, podMemReq = 0, podMemLim = 0;\n  for (const c of containers) {\n    podCpu = Math.max(podCpu, c[0]);\n    podMemReq = Math.max(podMemReq, c[1]);\n    podMemLim = Math.max(podMemLim, c[2]);\n  }\n  const need = [1, podCpu, podMemReq, podMemLim];\n  let ans = quota[0] - used[0];\n  for (let k = 0; k < 4; k++) {\n    const rem = quota[k] - used[k];\n    if (rem <= 0) return 0;\n    ans = Math.min(ans, Math.floor(rem / need[k]));\n  }\n  return ans;\n}\n',
      },
      {
        ten: ['Rounds instead of flooring resource division', 'Dùng Math.round thay vì làm tròn xuống'],
        ma: 'function maxConcurrentPods(containers, quota, used) {\n  if (containers.length === 0) return 0;\n  let podCpu = 0, podMemReq = 0, podMemLim = 0;\n  for (const c of containers) { podCpu += c[0]; podMemReq += c[1]; podMemLim += c[2]; }\n  const need = [1, podCpu, podMemReq, podMemLim];\n  let ans = quota[0] - used[0];\n  for (let k = 0; k < 4; k++) {\n    const rem = quota[k] - used[k];\n    if (rem <= 0) return 0;\n    ans = Math.min(ans, Math.round(rem / need[k]));\n  }\n  return ans;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Admit and schedule LabFlow build pods',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'scheduleBuildPods',
    kieu: '(int[][] pods, bool[] violatesSecurity, int[] quota, int[][] nodes) -> string[]',
    kn: ['simulation', 'admission control', 'scheduling'],
    en: '<p>A burst of LabFlow build pods arrives in order in the <code>jenkins-agents</code> namespace. Pod <em>i</em> has total resources <code>pods[i] = [cpuReqM, memReqMi, memLimMi]</code> (all positive integers), and <code>violatesSecurity[i]</code> is <code>true</code> if it breaks the namespace\'s <code>baseline</code> Pod Security standard (for example, by asking for <code>privileged</code> or <code>hostPath</code>).</p><p>This is a simplified model of Kubernetes pod admission and scheduling: it assumes no pods finish during the batch, starts from zero namespace usage, and uses a deterministic node-spread rule instead of full scheduler scoring. The namespace has hard limits <code>quota = [maxPods, maxCpuReqM, maxMemReqMi, maxMemLimMi]</code>, and cluster node <em>j</em> starts with free capacity <code>nodes[j] = [freeCpuM, freeMemMi]</code>. Process pods one by one and return a list of outcomes, one per pod:</p><ul><li>If <code>violatesSecurity[i]</code> is <code>true</code>, reject the pod with <code>"SECURITY"</code> (no pod is created; neither quota nor node capacity is consumed).</li><li>Otherwise, if adding <code>[1, cpuReqM, memReqMi, memLimMi]</code> would exceed any limit in <code>quota</code>, reject the pod with <code>"QUOTA"</code> (no pod is created; neither quota nor node capacity is consumed).</li><li>Otherwise, the API server creates the pod and <strong>immediately charges</strong> <code>[1, cpuReqM, memReqMi, memLimMi]</code> to the namespace quota. Next, find all nodes <em>j</em> with <code>freeCpuM &gt;= cpuReqM</code> and <code>freeMemMi &gt;= memReqMi</code> (the scheduler checks requests, not memory limits).</li><li>If no node fits, record <code>"PENDING"</code> (quota stays consumed; no node is changed).</li><li>Otherwise, pick the fitting node with the <strong>largest</strong> <code>freeMemMi</code>, breaking ties by <strong>largest</strong> <code>freeCpuM</code>, then <strong>smallest</strong> node index <em>j</em>. Subtract <code>cpuReqM</code> and <code>memReqMi</code> from that node and record <code>"node-" + j</code>.</li></ul>',
    vi: '<p>Một đợt pod build LabFlow tới lần lượt trong namespace <code>jenkins-agents</code>. Pod thứ <em>i</em> có tổng tài nguyên <code>pods[i] = [cpuReqM, memReqMi, memLimMi]</code> (đều là số nguyên dương), và <code>violatesSecurity[i]</code> là <code>true</code> nếu pod vi phạm mức <code>baseline</code> của Pod Security (ví dụ xin <code>privileged</code> hoặc <code>hostPath</code>).</p><p>Đây là mô hình rút gọn cho bước nhận và xếp pod của Kubernetes: giả sử chưa có pod nào chạy xong trong đợt này, mức đang dùng quota của namespace bắt đầu từ 0 và dùng quy tắc chọn node cố định thay cho toàn bộ bộ chấm điểm của scheduler. Namespace có hạn mức cứng <code>quota = [maxPods, maxCpuReqM, maxMemReqMi, maxMemLimMi]</code>, còn node thứ <em>j</em> trong cụm bắt đầu với chỗ trống <code>nodes[j] = [freeCpuM, freeMemMi]</code>. Xử lý từng pod theo thứ tự và trả về mảng kết quả tương ứng:</p><ul><li>Nếu <code>violatesSecurity[i]</code> là <code>true</code>, từ chối với <code>"SECURITY"</code> (pod không được tạo; không trừ quota lẫn chỗ trống trên node).</li><li>Ngược lại, nếu cộng thêm <code>[1, cpuReqM, memReqMi, memLimMi]</code> làm vượt bất kỳ hạn mức nào trong <code>quota</code>, từ chối với <code>"QUOTA"</code> (pod không được tạo; không trừ quota lẫn chỗ trống trên node).</li><li>Ngược lại, API server tạo pod và <strong>trừ ngay</strong> <code>[1, cpuReqM, memReqMi, memLimMi]</code> vào hạn mức namespace. Tiếp theo, tìm mọi node <em>j</em> thoả <code>freeCpuM &gt;= cpuReqM</code> và <code>freeMemMi &gt;= memReqMi</code> (scheduler chỉ xét request, không xét limit RAM).</li><li>Nếu không node nào đủ chỗ, ghi <code>"PENDING"</code> (quota vẫn bị giữ; không đổi node nào).</li><li>Ngược lại, chọn node đủ chỗ có <code>freeMemMi</code> <strong>lớn nhất</strong>; nếu bằng nhau chọn <code>freeCpuM</code> <strong>lớn nhất</strong>; nếu vẫn bằng nhau chọn chỉ số node <em>j</em> <strong>nhỏ nhất</strong>. Trừ <code>cpuReqM</code> và <code>memReqMi</code> khỏi node đó rồi ghi <code>"node-" + j</code>.</li></ul>',
    yc: [
      ['If <code>pods</code> is empty, return <code>[]</code>.', 'Nếu <code>pods</code> rỗng, trả về <code>[]</code>.'],
      ['If <code>nodes</code> is empty, every pod that passes security and quota checks becomes <code>"PENDING"</code> and still consumes namespace quota.', 'Nếu <code>nodes</code> rỗng, mọi pod qua được kiểm tra bảo mật và quota đều thành <code>"PENDING"</code> và vẫn tiêu tốn quota của namespace.'],
      ['Pod Security is checked before <code>ResourceQuota</code>, and exact equality with a quota limit or node free capacity is allowed.', 'Pod Security được kiểm trước <code>ResourceQuota</code>, và mức bằng đúng hạn mức quota hoặc bằng đúng chỗ trống trên node vẫn được nhận.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Copy <code>nodes</code> into your own working array and keep a four-element <code>used</code> array starting at <code>[0, 0, 0, 0]</code>.', 'Sao chép <code>nodes</code> sang mảng làm việc riêng và giữ mảng <code>used</code> bốn phần tử bắt đầu từ <code>[0, 0, 0, 0]</code>.'],
      ['Check <code>violatesSecurity[i]</code> first, then check whether <code>used[k] + need[k] &gt; quota[k]</code> for any <code>k</code>. Only charge <code>used</code> after both checks pass.', 'Kiểm <code>violatesSecurity[i]</code> trước, sau đó kiểm xem có chiều <code>k</code> nào mà <code>used[k] + need[k] &gt; quota[k]</code> không. Chỉ cộng vào <code>used</code> sau khi cả hai bước đều qua.'],
      ['Scan all nodes to find the best fitting index by comparing <code>freeMemMi</code>, then <code>freeCpuM</code>, then keeping the earlier index on exact ties. Remember to compare against <code>memReqMi</code>, not <code>memLimMi</code>.', 'Duyệt mọi node để tìm chỉ số tốt nhất bằng cách so <code>freeMemMi</code>, rồi <code>freeCpuM</code>, và giữ chỉ số nhỏ hơn khi bằng nhau. Nhớ so với <code>memReqMi</code>, không phải <code>memLimMi</code>.'],
    ],
    loi: [
      ['Checking node capacity against <code>memLimMi</code> instead of <code>memReqMi</code>: Kubernetes schedules pods by requests, while limits are enforced at runtime.', 'So chỗ trống của node với <code>memLimMi</code> thay vì <code>memReqMi</code>: Kubernetes xếp chỗ theo request, còn limit chỉ chặn lúc chạy.'],
      ['Skipping the quota update for <code>"PENDING"</code> pods: in Kubernetes, a Pending pod already exists in the namespace and counts against <code>ResourceQuota</code>.', 'Không trừ quota cho pod <code>"PENDING"</code>: trong Kubernetes, pod Pending đã tồn tại trong namespace nên vẫn tính vào <code>ResourceQuota</code>.'],
      ['Checking <code>ResourceQuota</code> before <code>violatesSecurity</code>, which mislabels an unsafe pod when the namespace is full.', 'Kiểm <code>ResourceQuota</code> trước <code>violatesSecurity</code>, làm gắn nhầm nhãn cho pod vi phạm bảo mật khi namespace đã đầy.'],
    ],
    gt: [
      'When a Jenkins build hangs for 15 minutes, distinguishing 403 admission rejections (no pod exists) from Pending pods (pod exists, holds quota, waits for a node) tells you whether to inspect controller logs or run kubectl describe pod.',
      'Khi build Jenkins treo 15 phút, phân biệt lỗi 403 ở bước nhận pod (không có pod nào) với pod Pending (pod đã tạo, đang giữ quota và chờ node) giúp bạn biết ngay nên mở log controller hay chạy kubectl describe pod.',
    ],
    tns: [
      tn('Pod Security baseline', 'chuẩn bảo mật pod baseline'),
      tn('Pending pod', 'pod đang chờ xếp chỗ'),
    ],
    dau: '/** pods[i] = [cpuReqM, memReqMi, memLimMi]; nodes[j] = [freeCpuM, freeMemMi] */\nfunction scheduleBuildPods(pods, violatesSecurity, quota, nodes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function scheduleBuildPods(pods, violatesSecurity, quota, nodes) {\n  const used = [0, 0, 0, 0];\n  const free = nodes.map((n) => [n[0], n[1]]);\n  const out = [];\n  for (let i = 0; i < pods.length; i++) {\n    if (violatesSecurity[i]) {\n      out.push(\'SECURITY\');\n      continue;\n    }\n    const [cpuReq, memReq, memLim] = pods[i];\n    const need = [1, cpuReq, memReq, memLim];\n    let overQuota = false;\n    for (let k = 0; k < 4; k++) {\n      if (used[k] + need[k] > quota[k]) {\n        overQuota = true;\n        break;\n      }\n    }\n    if (overQuota) {\n      out.push(\'QUOTA\');\n      continue;\n    }\n    for (let k = 0; k < 4; k++) used[k] += need[k];\n    let best = -1;\n    for (let j = 0; j < free.length; j++) {\n      if (free[j][0] < cpuReq || free[j][1] < memReq) continue;\n      if (\n        best === -1 ||\n        free[j][1] > free[best][1] ||\n        (free[j][1] === free[best][1] && free[j][0] > free[best][0])\n      ) {\n        best = j;\n      }\n    }\n    if (best === -1) {\n      out.push(\'PENDING\');\n    } else {\n      free[best][0] -= cpuReq;\n      free[best][1] -= memReq;\n      out.push(\'node-\' + best);\n    }\n  }\n  return out;\n}\n',
    cases: [
      { args: [[[700, 832, 1664], [700, 832, 1664], [700, 832, 1664]], [false, true, false], [5, 2000, 4096, 6144], [[1000, 1024], [1000, 2048]]] },
      { args: [[[1200, 2048, 3072], [500, 512, 1024]], [false, false], [5, 1500, 4096, 6144], [[1000, 1024], [1000, 1024]]] },
      { args: [[[500, 512, 1536]], [false], [5, 2000, 4096, 6144], [[1000, 1024]]] },
      { args: [[], [], [5, 2000, 4096, 6144], [[1000, 2048]]], an: true },
      { args: [[[500, 512, 1024], [500, 512, 1024], [500, 512, 1024]], [false, false, false], [2, 2000, 4096, 6144], []], an: true },
      { args: [[[500, 512, 1024], [500, 512, 1024]], [false, true], [1, 500, 512, 1024], [[1000, 1024]]], an: true },
      { args: [[[400, 500, 800], [400, 500, 800], [200, 500, 800]], [false, false, false], [3, 1000, 1500, 2400], [[600, 1000], [800, 1000], [800, 1000]]], an: true },
    ],
    saiMau: [
      {
        ten: ['Checks node free memory against memLimMi instead of memReqMi', 'So chỗ trống của node với memLimMi thay vì memReqMi'],
        ma: 'function scheduleBuildPods(pods, violatesSecurity, quota, nodes) {\n  const used = [0, 0, 0, 0];\n  const free = nodes.map((n) => [n[0], n[1]]);\n  const out = [];\n  for (let i = 0; i < pods.length; i++) {\n    if (violatesSecurity[i]) { out.push(\'SECURITY\'); continue; }\n    const [cpuReq, memReq, memLim] = pods[i];\n    const need = [1, cpuReq, memReq, memLim];\n    if (need.some((v, k) => used[k] + v > quota[k])) { out.push(\'QUOTA\'); continue; }\n    for (let k = 0; k < 4; k++) used[k] += need[k];\n    let best = -1;\n    for (let j = 0; j < free.length; j++) {\n      if (free[j][0] < cpuReq || free[j][1] < memLim) continue;\n      if (best === -1 || free[j][1] > free[best][1] || (free[j][1] === free[best][1] && free[j][0] > free[best][0])) best = j;\n    }\n    if (best === -1) out.push(\'PENDING\');\n    else { free[best][0] -= cpuReq; free[best][1] -= memReq; out.push(\'node-\' + best); }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Does not charge ResourceQuota for Pending pods', 'Không trừ quota cho các pod Pending'],
        ma: 'function scheduleBuildPods(pods, violatesSecurity, quota, nodes) {\n  const used = [0, 0, 0, 0];\n  const free = nodes.map((n) => [n[0], n[1]]);\n  const out = [];\n  for (let i = 0; i < pods.length; i++) {\n    if (violatesSecurity[i]) { out.push(\'SECURITY\'); continue; }\n    const [cpuReq, memReq, memLim] = pods[i];\n    const need = [1, cpuReq, memReq, memLim];\n    if (need.some((v, k) => used[k] + v > quota[k])) { out.push(\'QUOTA\'); continue; }\n    let best = -1;\n    for (let j = 0; j < free.length; j++) {\n      if (free[j][0] < cpuReq || free[j][1] < memReq) continue;\n      if (best === -1 || free[j][1] > free[best][1] || (free[j][1] === free[best][1] && free[j][0] > free[best][0])) best = j;\n    }\n    if (best === -1) { out.push(\'PENDING\'); }\n    else {\n      for (let k = 0; k < 4; k++) used[k] += need[k];\n      free[best][0] -= cpuReq; free[best][1] -= memReq;\n      out.push(\'node-\' + best);\n    }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Checks ResourceQuota before Pod Security', 'Kiểm ResourceQuota trước Pod Security'],
        ma: 'function scheduleBuildPods(pods, violatesSecurity, quota, nodes) {\n  const used = [0, 0, 0, 0];\n  const free = nodes.map((n) => [n[0], n[1]]);\n  const out = [];\n  for (let i = 0; i < pods.length; i++) {\n    const [cpuReq, memReq, memLim] = pods[i];\n    const need = [1, cpuReq, memReq, memLim];\n    if (need.some((v, k) => used[k] + v > quota[k])) { out.push(\'QUOTA\'); continue; }\n    if (violatesSecurity[i]) { out.push(\'SECURITY\'); continue; }\n    for (let k = 0; k < 4; k++) used[k] += need[k];\n    let best = -1;\n    for (let j = 0; j < free.length; j++) {\n      if (free[j][0] < cpuReq || free[j][1] < memReq) continue;\n      if (best === -1 || free[j][1] > free[best][1] || (free[j][1] === free[best][1] && free[j][0] > free[best][0])) best = j;\n    }\n    if (best === -1) out.push(\'PENDING\');\n    else { free[best][0] -= cpuReq; free[best][1] -= memReq; out.push(\'node-\' + best); }\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
