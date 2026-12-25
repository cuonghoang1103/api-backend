/** Azure DevOps 4.2 — VM Scale Sets: kiểm khả năng chịu mất một availability zone và mô phỏng autoscale chống flapping. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-4-2-vmss', '4.2 Availability and scale: VM Scale Sets', [
  bai({
    ten: 'Which scale sets cannot survive a zone outage?',
    kho: 'EASY',
    phut: 10,
    ham: 'atRiskScaleSets',
    kieu: '(string[] names, int[][] zoneCounts, int[] requiredVms) -> string[]',
    kn: ['arrays', 'worst-case analysis'],
    en: '<p>Before peak lab-booking week, you audit LabFlow\'s Azure VM Scale Sets to verify single-zone fault tolerance. For scale set <em>i</em>, <code>names[i]</code> is its name, <code>zoneCounts[i]</code> lists how many VMs currently run in each availability zone it uses, and <code>requiredVms[i]</code> is the minimum number of VMs needed to serve peak traffic.</p><p>In this simplified model of Azure availability zones (ignoring shared single points of failure such as a single database, bad release, or region-wide outage), a scale set survives a single-zone outage if losing the <strong>one</strong> zone with the most VMs still leaves <strong>at least</strong> <code>requiredVms[i]</code> VMs running. Return the names of all scale sets that are <strong>at risk</strong> (do not survive losing their largest zone), keeping their original input order.</p>',
    vi: '<p>Trước tuần cao điểm đặt phòng lab, bạn rà soát các Azure VM Scale Set của LabFlow để kiểm tra khả năng chịu mất một vùng sẵn sàng. Với scale set thứ <em>i</em>, <code>names[i]</code> là tên, <code>zoneCounts[i]</code> là số VM đang chạy ở từng availability zone mà scale set đó dùng, và <code>requiredVms[i]</code> là số VM tối thiểu cần để chịu tải cao điểm.</p><p>Trong mô hình rút gọn này của Azure availability zone (bỏ qua các điểm chết chung như một cơ sở dữ liệu duy nhất, bản phát hành lỗi hay sự cố cả vùng), một scale set trụ được khi mất <strong>một</strong> zone đông VM nhất mà vẫn còn <strong>ít nhất</strong> <code>requiredVms[i]</code> VM chạy. Trả về tên mọi scale set đang <strong>gặp rủi ro</strong> (không trụ được khi mất zone đông nhất), giữ nguyên thứ tự ban đầu.</p>',
    yc: [
      ['<code>names</code>, <code>zoneCounts</code>, and <code>requiredVms</code> have the same length. If they are empty, return <code>[]</code>.', '<code>names</code>, <code>zoneCounts</code> và <code>requiredVms</code> có cùng độ dài. Nếu rỗng, trả về <code>[]</code>.'],
      ['Every count in <code>zoneCounts[i]</code> and every <code>requiredVms[i]</code> is a non-negative integer. If <code>zoneCounts[i]</code> is empty, surviving VMs is <code>0</code>.', 'Mọi số trong <code>zoneCounts[i]</code> và <code>requiredVms[i]</code> đều là số nguyên không âm. Nếu <code>zoneCounts[i]</code> rỗng, số VM còn lại là <code>0</code>.'],
      ['Only <strong>one</strong> zone fails at a time: if two zones tie for the largest count (such as <code>[3, 3, 1]</code>), losing one of them still leaves <code>4</code> VMs.', 'Chỉ <strong>một</strong> zone hỏng cùng lúc: nếu hai zone cùng đông nhất (ví dụ <code>[3, 3, 1]</code>), mất một zone vẫn còn <code>4</code> VM.'],
      ['A scale set with surviving VMs <strong>equal</strong> to <code>requiredVms[i]</code> is safe, not at risk.', 'Scale set có số VM còn lại <strong>bằng đúng</strong> <code>requiredVms[i]</code> là an toàn, không tính là rủi ro.'],
    ],
    goiY: [
      ['For each scale set, find both the sum of <code>zoneCounts[i]</code> and the largest single entry <code>maxZone</code> (<code>0</code> if the list is empty).', 'Với từng scale set, tìm cả tổng của <code>zoneCounts[i]</code> lẫn phần tử lớn nhất <code>maxZone</code> (là <code>0</code> nếu danh sách rỗng).'],
      ['After losing the largest zone, the surviving count is <code>total - maxZone</code>. Add <code>names[i]</code> to the result only when <code>total - maxZone &lt; requiredVms[i]</code>.', 'Sau khi mất zone đông nhất, số VM còn lại là <code>total - maxZone</code>. Chỉ thêm <code>names[i]</code> vào kết quả khi <code>total - maxZone &lt; requiredVms[i]</code>.'],
    ],
    loi: [
      ['Checking only <code>total &lt; requiredVms[i]</code>: 4 VMs in one zone look enough for a requirement of 4, until that zone goes down and 0 remain.', 'Chỉ kiểm <code>total &lt; requiredVms[i]</code>: 4 VM trong một zone trông như đủ cho nhu cầu 4, cho tới khi zone đó sập và còn 0 máy.'],
      ['Subtracting every zone tied for the maximum instead of only one zone: <code>[3, 3, 1]</code> loses 3 VMs in a single-zone outage, not 6.', 'Trừ hết mọi zone cùng đạt mức lớn nhất thay vì chỉ trừ một zone: <code>[3, 3, 1]</code> chỉ mất 3 VM khi sập một zone, không phải 6.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code>, which marks a scale set like <code>[2, 2, 2]</code> needing <code>4</code> VMs as at risk even though 4 survive.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code>, khiến scale set như <code>[2, 2, 2]</code> cần <code>4</code> VM bị báo rủi ro dù vẫn còn đúng 4 máy.'],
    ],
    gt: [
      'Use this check during capacity reviews before major events: spreading VMs across three zones only protects traffic if the remaining two zones can still carry peak load.',
      'Dùng phép kiểm này khi rà năng lực trước các đợt cao điểm: rải VM qua ba zone chỉ giữ được dịch vụ khi hai zone còn lại vẫn đủ gánh tải.',
    ],
    tns: [
      tn('availability zone', 'vùng sẵn sàng'),
      tn('VM Scale Set', 'bộ máy ảo co giãn'),
    ],
    dau: '/** Returns names of scale sets where losing the largest zone leaves fewer than requiredVms */\nfunction atRiskScaleSets(names, zoneCounts, requiredVms) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function atRiskScaleSets(names, zoneCounts, requiredVms) {\n  const atRisk = [];\n  for (let i = 0; i < names.length; i++) {\n    const counts = zoneCounts[i];\n    let total = 0;\n    let maxZone = 0;\n    for (let j = 0; j < counts.length; j++) {\n      total += counts[j];\n      if (counts[j] > maxZone) maxZone = counts[j];\n    }\n    if (total - maxZone < requiredVms[i]) atRisk.push(names[i]);\n  }\n  return atRisk;\n}\n',
    cases: [
      { args: [['vmss-labflow-api', 'vmss-labflow-web', 'vmss-labflow-worker'], [[2, 2, 2], [2, 2], [4]], [4, 4, 2]] },
      { args: [['vmss-booking', 'vmss-search'], [[3, 2, 2], [4, 2, 1]], [4, 4]] },
      { args: [['vmss-auth', 'vmss-notify'], [[3, 3, 1], [1, 1, 1]], [4, 2]] },
      { args: [[], [], []], an: true },
      { args: [['vmss-idle', 'vmss-empty'], [[], []], [0, 1]], an: true },
      { args: [['vmss-one-zone-zero', 'vmss-unbalanced', 'vmss-exact'], [[5], [5, 1, 1], [3, 3]], [0, 3, 3]], an: true },
      { args: [['vmss-zero-zone', 'vmss-tied-high'], [[0, 4, 0], [4, 4, 0]], [1, 4]], an: true },
    ],
    saiMau: [
      {
        ten: ['Checks total VMs instead of surviving VMs after losing the largest zone', 'Chỉ kiểm tổng số VM thay vì số VM còn lại sau khi mất zone đông nhất'],
        ma: 'function atRiskScaleSets(names, zoneCounts, requiredVms) {\n  const atRisk = [];\n  for (let i = 0; i < names.length; i++) {\n    let total = 0;\n    for (let j = 0; j < zoneCounts[i].length; j++) total += zoneCounts[i][j];\n    if (total < requiredVms[i]) atRisk.push(names[i]);\n  }\n  return atRisk;\n}\n',
      },
      {
        ten: ['Subtracts all zones tied for the maximum instead of just one zone', 'Trừ tất cả các zone cùng đạt cực đại thay vì chỉ một zone'],
        ma: 'function atRiskScaleSets(names, zoneCounts, requiredVms) {\n  const atRisk = [];\n  for (let i = 0; i < names.length; i++) {\n    const counts = zoneCounts[i];\n    const maxZone = counts.length ? Math.max(...counts) : 0;\n    let surviving = 0;\n    for (let j = 0; j < counts.length; j++) {\n      if (counts[j] < maxZone) surviving += counts[j];\n    }\n    if (surviving < requiredVms[i]) atRisk.push(names[i]);\n  }\n  return atRisk;\n}\n',
      },
      {
        ten: ['Flags exact capacity match as at risk using <= instead of <', 'Báo rủi ro cả trường hợp vừa đủ vì dùng <= thay vì <'],
        ma: 'function atRiskScaleSets(names, zoneCounts, requiredVms) {\n  const atRisk = [];\n  for (let i = 0; i < names.length; i++) {\n    const counts = zoneCounts[i];\n    let total = 0;\n    let maxZone = 0;\n    for (let j = 0; j < counts.length; j++) {\n      total += counts[j];\n      if (counts[j] > maxZone) maxZone = counts[j];\n    }\n    if (total - maxZone <= requiredVms[i]) atRisk.push(names[i]);\n  }\n  return atRisk;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Simulate VMSS autoscale with cooldown and flapping protection',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'simulateVmssAutoscale',
    kieu: '(int[] totalLoads, int[] policy) -> int[]',
    kn: ['simulation', 'integer math', 'state machine'],
    en: '<p>You are tuning the Azure Monitor autoscale rules for LabFlow\'s API VM Scale Set before registration opens. Each minute <em>t</em>, the incoming traffic produces a combined CPU load <code>totalLoads[t]</code> across the scale set, so with <code>vms</code> running VMs the average CPU percentage per VM is <code>totalLoads[t] / vms</code>.</p><p>The array <code>policy</code> holds 6 integers: <code>[startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins]</code>. Starting from <code>vms = startVms</code> with no active cooldown, process each minute <em>t</em> in order and record the resulting VM count at the end of minute <em>t</em>:</p><ul><li>If cooldown is still active (<code>wait &gt; 0</code>), keep <code>vms</code> unchanged and decrease <code>wait</code> by 1.</li><li>Otherwise, check <strong>scale out</strong> first: if average CPU is strictly greater than <code>outThreshold</code> (<code>totalLoads[t] &gt; outThreshold * vms</code>) and <code>vms &lt; maxVms</code>, increase <code>vms</code> by 1 and set <code>wait = cooldownMins</code>.</li><li>Otherwise, check <strong>scale in</strong>: if average CPU is strictly less than <code>inThreshold</code> (<code>totalLoads[t] &lt; inThreshold * vms</code>) and <code>vms &gt; minVms</code>, run Azure\'s <strong>flapping check</strong> first — estimate average CPU after removing 1 VM. If <code>totalLoads[t] &gt; outThreshold * (vms - 1)</code> (removing 1 VM would immediately trigger scale out), skip scaling in and leave <code>wait = 0</code>. Otherwise, decrease <code>vms</code> by 1 and set <code>wait = cooldownMins</code>.</li><li>If capacity does not change (already at <code>minVms</code> or <code>maxVms</code>, within thresholds, or skipped for flapping), <code>wait</code> stays <code>0</code>.</li></ul><p>This is a simplified model of Azure Monitor autoscale: real Azure aggregates metrics over a lookback window, tracks cooldown per rule, accounts for VM boot time, and runs its own load estimator, while keeping the same core principles (scale out by 1, scale in by 1, cooldown after actual changes, and flapping protection on scale in only).</p>',
    vi: '<p>Bạn đang chỉnh luật tự co giãn (Azure Monitor autoscale) cho VM Scale Set chạy API của LabFlow trước giờ mở đăng ký phòng. Ở mỗi phút <em>t</em>, lưu lượng tạo ra tổng tải CPU <code>totalLoads[t]</code> cho cả scale set, nên khi có <code>vms</code> máy đang chạy thì CPU trung bình mỗi máy là <code>totalLoads[t] / vms</code>.</p><p>Mảng <code>policy</code> gồm 6 số nguyên: <code>[startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins]</code>. Bắt đầu với <code>vms = startVms</code> và chưa có cooldown, xử lý từng phút <em>t</em> theo thứ tự rồi ghi lại số VM ở cuối phút <em>t</em>:</p><ul><li>Nếu đang trong cooldown (<code>wait &gt; 0</code>), giữ nguyên <code>vms</code> và giảm <code>wait</code> đi 1.</li><li>Ngược lại, xét <strong>thêm máy (scale out)</strong> trước: nếu CPU trung bình lớn hơn hẳn <code>outThreshold</code> (<code>totalLoads[t] &gt; outThreshold * vms</code>) và <code>vms &lt; maxVms</code>, tăng <code>vms</code> thêm 1 và đặt <code>wait = cooldownMins</code>.</li><li>Ngược lại, xét <strong>bớt máy (scale in)</strong>: nếu CPU trung bình nhỏ hơn hẳn <code>inThreshold</code> (<code>totalLoads[t] &lt; inThreshold * vms</code>) và <code>vms &gt; minVms</code>, chạy bước <strong>kiểm flapping</strong> của Azure — ước lượng CPU trung bình sau khi bớt 1 máy. Nếu <code>totalLoads[t] &gt; outThreshold * (vms - 1)</code> (bớt xong sẽ bật lại luật thêm máy), bỏ qua lần bớt này và giữ <code>wait = 0</code>. Ngược lại, giảm <code>vms</code> đi 1 và đặt <code>wait = cooldownMins</code>.</li><li>Nếu số máy không đổi (đã chạm <code>minVms</code> hoặc <code>maxVms</code>, tải ở giữa hai ngưỡng, hoặc bị bỏ qua vì flapping), <code>wait</code> giữ nguyên <code>0</code>.</li></ul><p>Đây là mô hình rút gọn của Azure Monitor autoscale: Azure thật gộp số liệu theo cửa sổ thời gian, tính cooldown riêng từng rule, có thời gian khởi động máy và cách ước lượng tải riêng, nhưng giữ đúng các nguyên tắc lõi (thêm/bớt từng máy, cooldown sau mỗi lần đổi thật sự, và kiểm flapping trước khi bớt máy).</p>',
    yc: [
      ['If <code>totalLoads</code> is empty, return <code>[]</code>.', 'Nếu <code>totalLoads</code> rỗng, trả về <code>[]</code>.'],
      ['Valid bounds are guaranteed: <code>1 &lt;= minVms &lt;= startVms &lt;= maxVms &lt;= 100</code>, <code>0 &lt;= inThreshold &lt; outThreshold &lt;= 100</code>, <code>0 &lt;= cooldownMins &lt;= 60</code>, and <code>0 &lt;= totalLoads[t] &lt;= 100000</code>.', 'Đầu vào luôn thoả: <code>1 &lt;= minVms &lt;= startVms &lt;= maxVms &lt;= 100</code>, <code>0 &lt;= inThreshold &lt; outThreshold &lt;= 100</code>, <code>0 &lt;= cooldownMins &lt;= 60</code> và <code>0 &lt;= totalLoads[t] &lt;= 100000</code>.'],
      ['Use exact integer cross-multiplication (<code>totalLoads[t] &gt; outThreshold * vms</code>, <code>totalLoads[t] &lt; inThreshold * vms</code>, and <code>totalLoads[t] &gt; outThreshold * (vms - 1)</code>) so there is no floating-point rounding error.', 'Dùng nhân chéo nguyên chính xác (<code>totalLoads[t] &gt; outThreshold * vms</code>, <code>totalLoads[t] &lt; inThreshold * vms</code> và <code>totalLoads[t] &gt; outThreshold * (vms - 1)</code>) để không bị sai số dấu phẩy động.'],
      ['A cooldown of <code>cooldownMins</code> skips the next <code>cooldownMins</code> minutes after a scaling change; when <code>cooldownMins === 0</code>, consecutive minutes can both scale.', 'Cooldown bằng <code>cooldownMins</code> bỏ qua đúng <code>cooldownMins</code> phút kế tiếp sau khi đổi số máy; khi <code>cooldownMins === 0</code>, hai phút liền nhau đều có thể đổi số máy.'],
    ],
    goiY: [
      ['Keep two state variables: <code>vms = startVms</code> and <code>wait = 0</code>. Push <code>vms</code> to the result array at the end of every minute.', 'Giữ hai biến trạng thái: <code>vms = startVms</code> và <code>wait = 0</code>. Đẩy <code>vms</code> vào mảng kết quả ở cuối mỗi phút.'],
      ['Compare with cross-multiplication instead of division: average CPU <code>&gt; outThreshold</code> is identical to <code>load &gt; outThreshold * vms</code>.', 'So sánh bằng nhân chéo thay vì chia: CPU trung bình <code>&gt; outThreshold</code> tương đương <code>load &gt; outThreshold * vms</code>.'],
      ['Set <code>wait = cooldownMins</code> only inside the branches that actually increment or decrement <code>vms</code>.', 'Chỉ gán <code>wait = cooldownMins</code> bên trong các nhánh thật sự tăng hoặc giảm <code>vms</code>.'],
    ],
    loi: [
      ['Skipping the flapping check before scaling in, which causes the scale set to bounce back and forth when <code>inThreshold</code> is close to <code>outThreshold</code>.', 'Quên bước kiểm flapping trước khi bớt máy, khiến scale set thêm rồi bớt liên tục khi <code>inThreshold</code> sát <code>outThreshold</code>.'],
      ['Using <code>&gt;=</code> or <code>&lt;=</code> on thresholds or the flapping check: an estimated post-scale-in CPU of exactly <code>outThreshold</code> does <em>not</em> trigger the strict <code>&gt;</code> scale-out rule.', 'Dùng <code>&gt;=</code> hoặc <code>&lt;=</code> cho ngưỡng hoặc bước kiểm flapping: CPU ước lượng sau khi bớt bằng đúng <code>outThreshold</code> <em>không</em> kích hoạt rule thêm máy dạng <code>&gt;</code>.'],
      ['Starting cooldown even when scaling was blocked at <code>minVms</code>/<code>maxVms</code> or skipped due to flapping.', 'Bật cooldown ngay cả khi không đổi được số máy (đã chạm <code>minVms</code>/<code>maxVms</code> hoặc bị chặn do flapping).'],
    ],
    gt: [
      'Before deploying new autoscale thresholds to production, test them against a recorded traffic trace so you catch flapping and cooldown blind spots without burning budget or starving users.',
      'Trước khi đẩy ngưỡng autoscale mới lên production, hãy chạy thử trên dữ liệu tải thật để phát hiện flapping và khoảng mù cooldown mà không làm tăng hoá đơn hay thiếu máy.',
    ],
    tns: [
      tn('autoscale', 'tự co giãn'),
      tn('flapping', 'dao động thêm–bớt'),
      tn('cooldown', 'thời gian chờ giữa hai lần co giãn'),
    ],
    dau: '/** policy = [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] */\nfunction simulateVmssAutoscale(totalLoads, policy) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function simulateVmssAutoscale(totalLoads, policy) {\n  const [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] = policy;\n  let vms = startVms;\n  let wait = 0;\n  const history = [];\n  for (let i = 0; i < totalLoads.length; i++) {\n    const load = totalLoads[i];\n    if (wait > 0) {\n      wait--;\n    } else if (load > outThreshold * vms && vms < maxVms) {\n      vms++;\n      wait = cooldownMins;\n    } else if (load < inThreshold * vms && vms > minVms) {\n      if (load <= outThreshold * (vms - 1)) {\n        vms--;\n        wait = cooldownMins;\n      }\n    }\n    history.push(vms);\n  }\n  return history;\n}\n',
    cases: [
      { args: [[40, 80, 170, 180, 177, 159, 150, 120, 99, 69, 50], [2, 2, 6, 70, 30, 5]] },
      { args: [[150, 150, 150, 150], [3, 2, 6, 70, 68, 2]] },
      { args: [[210, 220, 230, 240], [2, 2, 3, 70, 30, 1]] },
      { args: [[], [2, 2, 6, 70, 30, 5]], an: true },
      { args: [[140, 140, 140], [3, 2, 6, 70, 68, 1]], an: true },
      { args: [[140, 60, 141, 89], [2, 1, 4, 70, 30, 0]], an: true },
      { args: [[150, 500, 500, 10, 10], [3, 2, 4, 70, 68, 1]], an: true },
      { args: [[300, 300, 10, 10], [2, 2, 2, 70, 30, 2]], an: true },
    ],
    saiMau: [
      {
        ten: ['Omits the flapping check before scaling in', 'Bỏ qua bước kiểm flapping trước khi bớt máy'],
        ma: 'function simulateVmssAutoscale(totalLoads, policy) {\n  const [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] = policy;\n  let vms = startVms, wait = 0;\n  const history = [];\n  for (const load of totalLoads) {\n    if (wait > 0) wait--;\n    else if (load > outThreshold * vms && vms < maxVms) { vms++; wait = cooldownMins; }\n    else if (load < inThreshold * vms && vms > minVms) { vms--; wait = cooldownMins; }\n    history.push(vms);\n  }\n  return history;\n}\n',
      },
      {
        ten: ['Starts cooldown even when scale-in is skipped for flapping', 'Bật cooldown ngay cả khi lần bớt máy bị bỏ qua vì flapping'],
        ma: 'function simulateVmssAutoscale(totalLoads, policy) {\n  const [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] = policy;\n  let vms = startVms, wait = 0;\n  const history = [];\n  for (const load of totalLoads) {\n    if (wait > 0) wait--;\n    else if (load > outThreshold * vms && vms < maxVms) { vms++; wait = cooldownMins; }\n    else if (load < inThreshold * vms && vms > minVms) {\n      if (load <= outThreshold * (vms - 1)) vms--;\n      wait = cooldownMins;\n    }\n    history.push(vms);\n  }\n  return history;\n}\n',
      },
      {
        ten: ['Uses >= instead of > in the flapping check', 'Dùng >= thay vì > ở điều kiện kiểm flapping'],
        ma: 'function simulateVmssAutoscale(totalLoads, policy) {\n  const [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] = policy;\n  let vms = startVms, wait = 0;\n  const history = [];\n  for (const load of totalLoads) {\n    if (wait > 0) wait--;\n    else if (load > outThreshold * vms && vms < maxVms) { vms++; wait = cooldownMins; }\n    else if (load < inThreshold * vms && vms > minVms) {\n      if (load < outThreshold * (vms - 1)) { vms--; wait = cooldownMins; }\n    }\n    history.push(vms);\n  }\n  return history;\n}\n',
      },
      {
        ten: ['Uses >= and <= instead of strict > and < on CPU thresholds', 'Dùng >= và <= thay vì > và < ở ngưỡng CPU'],
        ma: 'function simulateVmssAutoscale(totalLoads, policy) {\n  const [startVms, minVms, maxVms, outThreshold, inThreshold, cooldownMins] = policy;\n  let vms = startVms, wait = 0;\n  const history = [];\n  for (const load of totalLoads) {\n    if (wait > 0) wait--;\n    else if (load >= outThreshold * vms && vms < maxVms) { vms++; wait = cooldownMins; }\n    else if (load <= inThreshold * vms && vms > minVms) {\n      if (load <= outThreshold * (vms - 1)) { vms--; wait = cooldownMins; }\n    }\n    history.push(vms);\n  }\n  return history;\n}\n',
      },
    ],
  }),
]);
