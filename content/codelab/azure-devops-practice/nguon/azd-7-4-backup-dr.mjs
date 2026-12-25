/** Azure DevOps 7.4 — ước lượng thời gian recovery plan của Site Recovery và tìm recovery point theo chính sách giữ bản GFS. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-7-4-backup-dr', '7.4 Azure Backup and Site Recovery', [
  bai({
    ten: 'Estimate recovery plan failover time',
    kho: 'EASY',
    phut: 10,
    ham: 'recoveryPlanMinutes',
    kieu: '(int[][] groupBootMins, int[] postActionMins) -> int',
    kn: ['parallel vs sequential', 'validation', 'aggregation'],
    en: '<p>LabFlow’s Azure Site Recovery plan fails over VMs in ordered groups (for example: database VMs first, then API VMs, then web VMs). This is a simplified model of an Azure Site Recovery plan: it preserves sequential groups, parallel VM startup inside each group, post-group manual or script steps, and Azure’s limit of 100 protected VMs per recovery plan, while omitting real boot variance, network delays, and recovery point selection.</p><p>You are given two parallel arrays of the same length:</p><ul><li><code>groupBootMins[g]</code>: list of non-negative integer startup times (in minutes) for the VMs in group <em>g</em>. A group may be empty (<code>[]</code>).</li><li><code>postActionMins[g]</code>: non-negative integer minutes for the manual check or automation script that runs right after group <em>g</em> finishes (<code>0</code> if none).</li></ul><p>Rules:</p><ul><li>If the total number of VMs across all groups is <strong>strictly greater than 100</strong>, the plan exceeds Azure Site Recovery’s limit — return <code>-1</code>.</li><li>Groups run one after another in order. Inside a group, all VMs start in <strong>parallel</strong>, so VM startup takes the maximum boot time in that group (or <code>0</code> if the group has no VMs).</li><li>After group <em>g</em>’s VMs finish booting, add <code>postActionMins[g]</code> before starting group <em>g + 1</em>.</li></ul><p>Return the total estimated failover time in minutes (or <code>0</code> if there are no groups).</p>',
    vi: '<p>Recovery plan trên Azure Site Recovery của LabFlow chuyển dự phòng các máy ảo theo từng nhóm có thứ tự (ví dụ: nhóm CSDL trước, rồi nhóm API, rồi nhóm web). Đây là mô hình rút gọn của recovery plan trên Azure Site Recovery: mô hình giữ đúng việc các nhóm chạy tuần tự, các máy trong cùng một nhóm khởi động song song, bước thủ công hoặc kịch bản chạy sau mỗi nhóm và giới hạn 100 máy ảo được bảo vệ trong một plan, và bỏ qua sai số khởi động thực tế, độ trễ mạng và việc chọn điểm khôi phục.</p><p>Cho hai mảng cùng độ dài:</p><ul><li><code>groupBootMins[g]</code>: danh sách thời gian khởi động nguyên không âm (tính bằng phút) của các máy ảo trong nhóm <em>g</em>. Một nhóm có thể rỗng (<code>[]</code>).</li><li><code>postActionMins[g]</code>: số phút nguyên không âm của bước kiểm tra thủ công hoặc kịch bản chạy ngay sau khi nhóm <em>g</em> xong (<code>0</code> nếu không có).</li></ul><p>Quy tắc:</p><ul><li>Nếu tổng số máy ảo qua tất cả các nhóm <strong>lớn hơn hẳn 100</strong>, plan vượt giới hạn của Azure Site Recovery — trả về <code>-1</code>.</li><li>Các nhóm chạy lần lượt theo thứ tự. Trong cùng một nhóm, các máy khởi động <strong>song song</strong>, nên phần khởi động máy tốn bằng thời gian lớn nhất trong nhóm (hoặc <code>0</code> nếu nhóm không có máy nào).</li><li>Sau khi các máy trong nhóm <em>g</em> khởi động xong, cộng thêm <code>postActionMins[g]</code> rồi mới sang nhóm <em>g + 1</em>.</li></ul><p>Trả về tổng thời gian chuyển dự phòng ước lượng tính bằng phút (hoặc <code>0</code> nếu không có nhóm nào).</p>',
    yc: [
      ['If <code>groupBootMins</code> is empty, return <code>0</code>.', 'Nếu <code>groupBootMins</code> rỗng, trả về <code>0</code>.'],
      ['A plan with <strong>exactly 100</strong> VMs is valid; only 101 or more VMs returns <code>-1</code>.', 'Plan có <strong>đúng 100</strong> máy ảo vẫn hợp lệ; chỉ từ 101 máy trở lên mới trả về <code>-1</code>.'],
      ['An empty group <code>[]</code> has <code>0</code> minutes of VM startup, but its <code>postActionMins[g]</code> still counts.', 'Nhóm rỗng <code>[]</code> tốn <code>0</code> phút khởi động máy, nhưng <code>postActionMins[g]</code> của nó vẫn được cộng.'],
      ['Do not mutate the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Loop over each group <code>g</code>, adding <code>groupBootMins[g].length</code> to a running <code>totalVms</code> counter.', 'Duyệt từng nhóm <code>g</code>, cộng <code>groupBootMins[g].length</code> vào bộ đếm <code>totalVms</code>.'],
      ['For a non-empty group, find its maximum boot time with a loop (not <code>Math.max</code> on an empty array), then add <code>groupMax + postActionMins[g]</code> to the total time.', 'Với nhóm khác rỗng, tìm thời gian khởi động lớn nhất bằng vòng lặp (tránh gọi <code>Math.max</code> trên mảng rỗng), rồi cộng <code>groupMax + postActionMins[g]</code> vào tổng thời gian.'],
      ['Return <code>-1</code> if <code>totalVms &gt; 100</code>.', 'Trả về <code>-1</code> nếu <code>totalVms &gt; 100</code>.'],
    ],
    loi: [
      ['Summing all VM boot times inside a group instead of taking the maximum — VMs in the same recovery group start in parallel.', 'Cộng dồn thời gian khởi động của mọi máy trong nhóm thay vì lấy giá trị lớn nhất — các máy trong cùng nhóm khởi động song song.'],
      ['Rejecting 100 VMs with <code>totalVms &gt;= 100</code> instead of <code>totalVms &gt; 100</code>, or forgetting the 100-VM limit completely.', 'Từ chối cả mức 100 máy bằng <code>totalVms &gt;= 100</code> thay vì <code>totalVms &gt; 100</code>, hoặc quên hẳn giới hạn 100 máy.'],
      ['Calling <code>Math.max(...group)</code> on an empty group <code>[]</code>, which yields <code>-Infinity</code>.', 'Gọi <code>Math.max(...group)</code> lên nhóm rỗng <code>[]</code> khiến kết quả thành <code>-Infinity</code>.'],
    ],
    gt: [
      'Before running a Site Recovery test failover, checking group structure and estimated total duration helps you spot serial bottlenecks and confirm the plan stays within Azure’s 100-VM limit; you then replace estimates with measured RTO from the drill.',
      'Trước khi chạy test failover trên Site Recovery, kiểm cấu trúc nhóm và ước lượng tổng thời gian giúp bạn thấy điểm nghẽn tuần tự và chắc chắn plan không vượt giới hạn 100 máy; sau đó bạn thay số ước lượng bằng RTO đo thật trong buổi diễn tập.',
    ],
    tns: [
      tn('recovery plan', 'kế hoạch khôi phục'),
      tn('failover', 'chuyển dự phòng'),
      tn('RTO', 'thời gian chạy lại mục tiêu'),
    ],
    dau: '/** Returns total failover minutes across sequential groups (parallel VMs), or -1 if > 100 VMs */\nfunction recoveryPlanMinutes(groupBootMins, postActionMins) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function recoveryPlanMinutes(groupBootMins, postActionMins) {\n  let totalVms = 0;\n  let totalMins = 0;\n  for (let g = 0; g < groupBootMins.length; g++) {\n    const group = groupBootMins[g];\n    totalVms += group.length;\n    if (totalVms > 100) return -1;\n    let slowest = 0;\n    for (let i = 0; i < group.length; i++) {\n      if (group[i] > slowest) slowest = group[i];\n    }\n    totalMins += slowest + postActionMins[g];\n  }\n  return totalMins;\n}\n',
    cases: [
      { args: [[[12], [8, 9], [7]], [5, 2, 0]] },
      { args: [[[6, 10, 4]], [3]] },
      { args: [[[], [5, 5]], [4, 1]] },
      { args: [[], []], an: true },
      { args: [[new Array(50).fill(6), new Array(50).fill(9)], [2, 3]], an: true },
      { args: [[new Array(50).fill(6), new Array(51).fill(9)], [2, 3]], an: true },
      { args: [[[0, 0], [], [15, 3, 15]], [0, 7, 4]], an: true },
    ],
    saiMau: [
      {
        ten: ['Sums VM boot times in each group instead of taking max', 'Cộng thời gian mọi máy trong nhóm thay vì lấy max'],
        ma: 'function recoveryPlanMinutes(groupBootMins, postActionMins) {\n  let totalVms = 0;\n  let totalMins = 0;\n  for (let g = 0; g < groupBootMins.length; g++) {\n    totalVms += groupBootMins[g].length;\n    if (totalVms > 100) return -1;\n    for (const m of groupBootMins[g]) totalMins += m;\n    totalMins += postActionMins[g];\n  }\n  return totalMins;\n}\n',
      },
      {
        ten: ['Forgets the 100-VM limit check', 'Quên kiểm giới hạn 100 máy ảo'],
        ma: 'function recoveryPlanMinutes(groupBootMins, postActionMins) {\n  let totalMins = 0;\n  for (let g = 0; g < groupBootMins.length; g++) {\n    let slowest = 0;\n    for (const m of groupBootMins[g]) if (m > slowest) slowest = m;\n    totalMins += slowest + postActionMins[g];\n  }\n  return totalMins;\n}\n',
      },
      {
        ten: ['Rejects exactly 100 VMs using >= 100', 'Từ chối đúng 100 máy vì dùng >= 100'],
        ma: 'function recoveryPlanMinutes(groupBootMins, postActionMins) {\n  let totalVms = 0;\n  let totalMins = 0;\n  for (let g = 0; g < groupBootMins.length; g++) {\n    totalVms += groupBootMins[g].length;\n    if (totalVms >= 100) return -1;\n    let slowest = 0;\n    for (const m of groupBootMins[g]) if (m > slowest) slowest = m;\n    totalMins += slowest + postActionMins[g];\n  }\n  return totalMins;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Find the right recovery point to restore',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'resolveRestorePoints',
    kieu: '(int today, int[] policy, int[] targetDays) -> string[]',
    kn: ['retention policy', 'binary search', 'simulation'],
    en: '<p>LabFlow’s worker VM has been backed up once every day from day <code>0</code> through <code>today</code> (<code>0 &lt;= today &lt;= 3650</code>) into a Recovery Services vault. When an incident happens or an auditor asks to restore a past day, you need to know which recovery point is still available on or before that day, and whether it is on the fast snapshot tier (instant restore) or must be read from the vault. This is a simplified model of Azure Backup’s grandfather-father-son (GFS) retention policy and instant-restore tier: weekly anchors are days divisible by 7, monthly anchors are days divisible by 30, <code>instantDays</code> is treated only as a tier label rather than a separate retention rule (unlike real Azure Backup, where an unexpired instant-restore snapshot is itself a recovery point), and it omits clock times, failed jobs, leap years, and the yearly tier.</p><p>You are given <code>today</code>, a 4-element integer array <code>policy = [dailyDays, weeklyWeeks, monthlyMonths, instantDays]</code> (all non-negative), and an array <code>targetDays</code> of requested restore days:</p><ul><li>For any backup taken on integer day <code>d</code> (<code>0 &lt;= d &lt;= today</code>), let <code>age = today - d</code>.</li><li>Day <code>d</code> is <strong>retained</strong> if at least one rule holds:<ul><li><strong>Daily</strong>: <code>age &lt; dailyDays</code>.</li><li><strong>Weekly</strong>: <code>d % 7 === 0</code> and <code>age &lt; weeklyWeeks * 7</code>.</li><li><strong>Monthly</strong>: <code>d % 30 === 0</code> and <code>age &lt; monthlyMonths * 30</code>.</li></ul></li><li>For each <code>target</code> in <code>targetDays</code>, find the <strong>largest retained day</strong> <code>best</code> such that <code>best &lt;= target</code> (you cannot restore from a backup taken after the requested day).</li><li>If no retained day exists with <code>best &lt;= target</code>, output <code>"none"</code>.</li><li>Otherwise, if <code>today - best &lt; instantDays</code>, output <code>"instant@" + best</code>; else output <code>"vault@" + best</code>.</li></ul><p>Return the result strings in the same order as <code>targetDays</code>.</p>',
    vi: '<p>Máy ảo worker của LabFlow được sao lưu mỗi ngày một lần từ ngày <code>0</code> tới <code>today</code> (<code>0 &lt;= today &lt;= 3650</code>) vào Recovery Services vault. Khi có sự cố hoặc kiểm toán hỏi khôi phục về một ngày trong quá khứ, bạn cần biết điểm khôi phục nào vẫn còn được giữ vào đúng ngày đó hoặc gần nhất trước đó, và nó còn nằm trên tầng snapshot khôi phục nhanh (instant restore) hay phải lấy từ vault. Đây là mô hình rút gọn của chính sách giữ bản ông-cha-con (GFS) và tầng instant restore của Azure Backup: mốc tuần là ngày chia hết cho 7, mốc tháng là ngày chia hết cho 30, <code>instantDays</code> chỉ dùng để gắn nhãn tầng chứ không tính là luật giữ bản riêng (khác với Azure Backup thật, nơi snapshot instant restore còn hạn tự nó cũng là một điểm khôi phục), và bỏ qua giờ chạy thật, job lỗi, năm nhuận và luật năm.</p><p>Cho <code>today</code>, mảng 4 số nguyên không âm <code>policy = [dailyDays, weeklyWeeks, monthlyMonths, instantDays]</code> và mảng <code>targetDays</code> chứa các ngày muốn khôi phục:</p><ul><li>Với mỗi bản sao lưu chụp vào ngày nguyên <code>d</code> (<code>0 &lt;= d &lt;= today</code>), đặt <code>age = today - d</code>.</li><li>Ngày <code>d</code> còn <strong>được giữ</strong> nếu thoả ít nhất một luật:<ul><li><strong>Ngày</strong>: <code>age &lt; dailyDays</code>.</li><li><strong>Tuần</strong>: <code>d % 7 === 0</code> và <code>age &lt; weeklyWeeks * 7</code>.</li><li><strong>Tháng</strong>: <code>d % 30 === 0</code> và <code>age &lt; monthlyMonths * 30</code>.</li></ul></li><li>Với từng <code>target</code> trong <code>targetDays</code>, tìm <strong>ngày được giữ lớn nhất</strong> <code>best</code> sao cho <code>best &lt;= target</code> (không thể khôi phục từ bản chụp sau ngày cần lấy).</li><li>Nếu không có ngày được giữ nào thoả <code>best &lt;= target</code>, trả về <code>"none"</code>.</li><li>Ngược lại, nếu <code>today - best &lt; instantDays</code>, trả về <code>"instant@" + best</code>; còn không thì trả về <code>"vault@" + best</code>.</li></ul><p>Trả về mảng chuỗi kết quả đúng theo thứ tự của <code>targetDays</code>.</p>',
    yc: [
      ['If <code>targetDays</code> is empty, return <code>[]</code>.', 'Nếu <code>targetDays</code> rỗng, trả về <code>[]</code>.'],
      ['All retention and instant-restore age bounds are strict (<code>&lt;</code>): a backup with <code>age === dailyDays</code> is not kept by the daily rule, and <code>today - best === instantDays</code> is <code>"vault@"</code>.', 'Mọi mốc tuổi giữ bản và instant restore đều nhỏ hơn hẳn (<code>&lt;</code>): bản có <code>age === dailyDays</code> không còn giữ theo luật ngày, và <code>today - best === instantDays</code> là <code>"vault@"</code>.'],
      ['As a simplification of real Azure Backup (where an unexpired instant-restore snapshot is itself a recovery point), this model does not count <code>instantDays</code> as a retention rule: a day must be retained by daily, weekly, or monthly rules to be restorable, and <code>instantDays</code> only decides the label (<code>"instant@"</code> vs <code>"vault@"</code>) for an already-retained backup.', 'Như một bước rút gọn so với Azure Backup thật (nơi snapshot instant restore còn hạn cũng là một điểm khôi phục), mô hình này không tính <code>instantDays</code> là luật giữ bản: một ngày phải được giữ theo ít nhất một luật ngày/tuần/tháng mới khôi phục được, còn <code>instantDays</code> chỉ quyết định nhãn (<code>"instant@"</code> hay <code>"vault@"</code>) cho bản đang còn giữ.'],
      ['<code>targetDays</code> may contain negative numbers (always <code>"none"</code>) or values greater than <code>today</code> (resolves to the latest retained day <code>&lt;= today</code>, or <code>"none"</code> if none).', '<code>targetDays</code> có thể chứa số âm (luôn ra <code>"none"</code>) hoặc số lớn hơn <code>today</code> (lấy ngày được giữ mới nhất <code>&lt;= today</code>, hoặc <code>"none"</code> nếu không còn bản nào).'],
    ],
    goiY: [
      ['First build a sorted list <code>retained</code> of all days <code>d</code> from <code>0</code> to <code>today</code> that pass at least one of the three retention rules.', 'Trước tiên dựng mảng tăng dần <code>retained</code> gồm mọi ngày <code>d</code> từ <code>0</code> tới <code>today</code> thoả ít nhất một trong ba luật giữ bản.'],
      ['For each <code>target</code>, use binary search on <code>retained</code> to find the rightmost element <code>&lt;= target</code>.', 'Với mỗi <code>target</code>, tìm kiếm nhị phân trên <code>retained</code> để lấy phần tử ngoài cùng bên phải <code>&lt;= target</code>.'],
      ['Once you have <code>best</code>, check <code>today - best &lt; instantDays</code> to choose between <code>"instant@" + best</code> and <code>"vault@" + best</code>.', 'Khi đã có <code>best</code>, kiểm <code>today - best &lt; instantDays</code> để chọn giữa <code>"instant@" + best</code> và <code>"vault@" + best</code>.'],
    ],
    loi: [
      ['Checking <code>age % 7 === 0</code> or <code>age % 30 === 0</code> instead of <code>d % 7 === 0</code> and <code>d % 30 === 0</code>: weekly and monthly anchors are fixed calendar days, not offsets from today.', 'Kiểm <code>age % 7 === 0</code> hay <code>age % 30 === 0</code> thay vì <code>d % 7 === 0</code> và <code>d % 30 === 0</code>: mốc tuần và tháng gắn với ngày trên lịch, không phải khoảng cách từ hôm nay.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> on age limits, which keeps one extra expired backup or labels a vault backup as instant.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> ở mốc tuổi, làm giữ thừa một bản đã hết hạn hoặc gắn nhầm nhãn instant cho bản lấy từ vault.'],
      ['Returning the nearest retained day even when it is newer than <code>target</code>, instead of stepping backward to a backup on or before <code>target</code>.', 'Trả về ngày được giữ gần nhất dù nó mới hơn <code>target</code>, thay vì lùi về bản chụp vào hoặc trước <code>target</code>.'],
    ],
    gt: [
      'When customers ask whether you can restore a specific date from three months ago, walking through GFS retention shows the exact fallback date and whether recovery will be fast from snapshot or slower from the vault.',
      'Khi khách hỏi có khôi phục được đúng một ngày cách đây ba tháng không, tra theo chính sách ông-cha-con cho ra đúng ngày gần nhất còn giữ và biết ngay sẽ lấy nhanh từ snapshot hay lấy chậm hơn từ vault.',
    ],
    tns: [
      tn('recovery point', 'điểm khôi phục'),
      tn('retention policy', 'chính sách giữ bản'),
      tn('instant restore', 'khôi phục tức thì từ snapshot'),
    ],
    dau: '/** policy = [dailyDays, weeklyWeeks, monthlyMonths, instantDays]. Returns "instant@d", "vault@d", or "none" */\nfunction resolveRestorePoints(today, policy, targetDays) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function resolveRestorePoints(today, policy, targetDays) {\n  const [dailyDays, weeklyWeeks, monthlyMonths, instantDays] = policy;\n  const weeklyLimit = weeklyWeeks * 7;\n  const monthlyLimit = monthlyMonths * 30;\n  const retained = [];\n  for (let d = 0; d <= today; d++) {\n    const age = today - d;\n    if (\n      age < dailyDays ||\n      (d % 7 === 0 && age < weeklyLimit) ||\n      (d % 30 === 0 && age < monthlyLimit)\n    ) {\n      retained.push(d);\n    }\n  }\n  const out = [];\n  for (let i = 0; i < targetDays.length; i++) {\n    const target = targetDays[i];\n    let lo = 0;\n    let hi = retained.length - 1;\n    let best = -1;\n    while (lo <= hi) {\n      const mid = (lo + hi) >> 1;\n      if (retained[mid] <= target) {\n        best = retained[mid];\n        lo = mid + 1;\n      } else {\n        hi = mid - 1;\n      }\n    }\n    if (best === -1) {\n      out.push(\'none\');\n    } else if (today - best < instantDays) {\n      out.push(\'instant@\' + best);\n    } else {\n      out.push(\'vault@\' + best);\n    }\n  }\n  return out;\n}\n',
    cases: [
      { args: [100, [7, 4, 3, 2], [100, 96, 80, 50, 10]] },
      { args: [60, [5, 2, 2, 0], [60, 56, 48, 30, 0]] },
      { args: [30, [0, 0, 0, 3], [30, 15]] },
      { args: [100, [7, 4, 3, 2], []], an: true },
      { args: [100, [7, 4, 3, 2], [-5, 98, 93, 72, 120]], an: true },
      { args: [20, [0, 2, 0, 7], [20, 14, 13, 7, 6]], an: true },
      { args: [90, [3, 2, 3, 1], [90, 89, 87, 77, 76, 30, 0]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses <= instead of < for retention age limits', 'Dùng <= thay vì < ở giới hạn tuổi giữ bản'],
        ma: 'function resolveRestorePoints(today, policy, targetDays) {\n  const [daily, weekly, monthly, instant] = policy;\n  const retained = [];\n  for (let d = 0; d <= today; d++) {\n    const age = today - d;\n    if (age <= daily || (d % 7 === 0 && age <= weekly * 7) || (d % 30 === 0 && age <= monthly * 30)) {\n      retained.push(d);\n    }\n  }\n  return targetDays.map((target) => {\n    let best = -1;\n    for (const d of retained) if (d <= target) best = d;\n    if (best === -1) return \'none\';\n    return today - best < instant ? \'instant@\' + best : \'vault@\' + best;\n  });\n}\n',
      },
      {
        ten: ['Checks age % 7 and age % 30 instead of calendar day d', 'Kiểm age % 7 và age % 30 thay vì ngày d trên lịch'],
        ma: 'function resolveRestorePoints(today, policy, targetDays) {\n  const [daily, weekly, monthly, instant] = policy;\n  const retained = [];\n  for (let d = 0; d <= today; d++) {\n    const age = today - d;\n    if (age < daily || (age % 7 === 0 && age < weekly * 7) || (age % 30 === 0 && age < monthly * 30)) {\n      retained.push(d);\n    }\n  }\n  return targetDays.map((target) => {\n    let best = -1;\n    for (const d of retained) if (d <= target) best = d;\n    if (best === -1) return \'none\';\n    return today - best < instant ? \'instant@\' + best : \'vault@\' + best;\n  });\n}\n',
      },
      {
        ten: ['Picks nearest retained day even if it is after target', 'Chọn ngày được giữ gần nhất kể cả khi mới hơn target'],
        ma: 'function resolveRestorePoints(today, policy, targetDays) {\n  const [daily, weekly, monthly, instant] = policy;\n  const retained = [];\n  for (let d = 0; d <= today; d++) {\n    const age = today - d;\n    if (age < daily || (d % 7 === 0 && age < weekly * 7) || (d % 30 === 0 && age < monthly * 30)) {\n      retained.push(d);\n    }\n  }\n  return targetDays.map((target) => {\n    if (retained.length === 0 || target < 0) return \'none\';\n    let best = retained[0];\n    for (const d of retained) if (Math.abs(d - target) < Math.abs(best - target)) best = d;\n    return today - best < instant ? \'instant@\' + best : \'vault@\' + best;\n  });\n}\n',
      },
    ],
  }),
]);
