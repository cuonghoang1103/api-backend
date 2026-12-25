/** Azure DevOps 1.4 — ước tính hoá đơn nhiều công tơ (gồm hạn mức giờ máy dùng chung) và mô phỏng ngày kêu cảnh báo ngân sách. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-1-4-chi-phi', '1.4 Pricing, budgets, and cost analysis', [
  bai({
    ten: 'Estimate LabFlow monthly cost across meters',
    kho: 'EASY',
    phut: 10,
    ham: 'estimateMonthlyBill',
    kieu: '(string[] vmStates, int[] vmHours, int freeVmHours, int diskGb, int staticIpHours, int[] unitPrices) -> int',
    kn: ['filtering', 'quota clamping', 'integer arithmetic'],
    en: '<p>On Azure, one virtual machine spins several billing meters at once: compute hours, managed disk capacity, and static public IP hours. You are estimating a monthly bill for LabFlow\'s dev subscription in fictional integer billing units. This is a simplified model of Azure multi-meter billing and the 12-month free VM hour allowance (it uses fictional integer unit prices, assumes every listed VM uses an eligible free-tier size, and ignores taxes, credits, snapshots, egress, and the free-tier allowances for disks and public IPs).</p><p>You are given:</p><ul><li>Parallel lists <code>vmStates</code> and <code>vmHours</code> for the subscription\'s VMs. Each <code>vmStates[i]</code> is <code>Running</code>, <code>Stopped</code>, or <code>Deallocated</code>, and <code>vmHours[i]</code> is the non-negative number of hours VM <em>i</em> spent in that state.</li><li><code>freeVmHours</code>: the single monthly free VM compute allowance shared across all billable VMs in this model (for example, 750).</li><li><code>diskGb</code>: total provisioned managed disk capacity in GB.</li><li><code>staticIpHours</code>: total static public IP hours.</li><li><code>unitPrices</code>: <code>[vmHourPrice, diskGbPrice, ipHourPrice]</code>, three non-negative integer unit prices.</li></ul><p>Just like real Azure billing:</p><ul><li>Both <code>Running</code> and <code>Stopped</code> VMs still reserve hardware and consume billable VM hours; only <code>Deallocated</code> VMs consume 0 compute hours.</li><li>Unused free VM hours do <strong>not</strong> offset disk or IP charges.</li><li>Managed disks and static public IPs keep billing even when all VMs are deallocated or deleted.</li></ul><p>Simplifications in this model:</p><ul><li>Billable VM hours from all listed VMs are pooled into one shared <code>freeVmHours</code> allowance, so charged VM hours equal <code>max(0, totalBillableVmHours - freeVmHours)</code> (real Azure tracks separate 750-hour pools per eligible VM size and OS, such as B1s Linux vs. B1s Windows).</li><li>Managed disks are billed linearly per GB (<code>diskGb * diskGbPrice</code>), whereas real Azure Standard HDD/SSD and Premium SSD disks are billed by provisioned size tiers (for example, a 65 GiB disk is billed at the 128 GiB tier).</li></ul><p>Return the total estimated cost: <code>chargedVmHours * vmHourPrice + diskGb * diskGbPrice + staticIpHours * ipHourPrice</code>.</p>',
    vi: '<p>Trên Azure, một máy ảo làm quay nhiều công tơ tính tiền cùng lúc: giờ chạy máy, dung lượng đĩa và giờ IP công khai tĩnh. Bạn đang ước tính hoá đơn tháng cho subscription dev của LabFlow theo đơn vị tính tiền nguyên giả định. Đây là mô hình rút gọn của cách tính nhiều công tơ và hạn mức giờ máy miễn phí 12 tháng trên Azure (dùng đơn giá nguyên giả định, coi mọi máy trong danh sách đều dùng cỡ thuộc diện miễn phí, và bỏ qua thuế, tín dụng, snapshot, dữ liệu đi ra và hạn mức miễn phí cho đĩa, IP công khai).</p><p>Cho đầu vào:</p><ul><li>Hai mảng song song <code>vmStates</code> và <code>vmHours</code> của các máy ảo trong subscription. Mỗi <code>vmStates[i]</code> là <code>Running</code>, <code>Stopped</code> hoặc <code>Deallocated</code>, còn <code>vmHours[i]</code> là số giờ nguyên không âm mà máy <em>i</em> ở trạng thái đó.</li><li><code>freeVmHours</code>: một hạn mức giờ máy miễn phí trong tháng dùng chung cho mọi máy tính giờ trong mô hình này (ví dụ 750).</li><li><code>diskGb</code>: tổng dung lượng đĩa quản lý đã cấp phát (GB).</li><li><code>staticIpHours</code>: tổng số giờ của các địa chỉ IP công khai tĩnh.</li><li><code>unitPrices</code>: <code>[vmHourPrice, diskGbPrice, ipHourPrice]</code>, ba đơn giá nguyên không âm.</li></ul><p>Đúng như cách tính thật của Azure:</p><ul><li>Cả máy <code>Running</code> lẫn máy <code>Stopped</code> đều giữ phần cứng và tốn giờ máy tính tiền; chỉ máy <code>Deallocated</code> mới tốn 0 giờ máy.</li><li>Giờ máy miễn phí dùng không hết <strong>không</strong> trừ sang tiền đĩa hay tiền IP.</li><li>Đĩa quản lý và IP công khai tĩnh vẫn tính tiền ngay cả khi mọi máy ảo đã deallocate hoặc bị xoá.</li></ul><p>Các giả định rút gọn trong mô hình này:</p><ul><li>Giờ máy tính tiền của mọi máy trong danh sách được gộp chung vào một hạn mức <code>freeVmHours</code>, nên số giờ máy phải trả là <code>max(0, totalBillableVmHours - freeVmHours)</code> (Azure thật tính hạn mức 750 giờ riêng theo từng cỡ máy và hệ điều hành, ví dụ B1s Linux và B1s Windows là hai hạn mức khác nhau).</li><li>Đĩa quản lý được tính tuyến tính theo từng GB (<code>diskGb * diskGbPrice</code>), trong khi đĩa Standard HDD/SSD và Premium SSD thật trên Azure tính theo bậc dung lượng cấp phát (ví dụ đĩa 65 GiB bị tính theo bậc 128 GiB).</li></ul><p>Trả về tổng chi phí ước tính: <code>chargedVmHours * vmHourPrice + diskGb * diskGbPrice + staticIpHours * ipHourPrice</code>.</p>',
    yc: [
      ['<code>vmStates</code> and <code>vmHours</code> have the same length (possibly <code>0</code> when all VMs have been deleted while disks or static IPs remain).', '<code>vmStates</code> và <code>vmHours</code> có cùng độ dài (có thể bằng <code>0</code> khi đã xoá hết máy ảo nhưng đĩa hay IP tĩnh vẫn còn).'],
      ['<code>unitPrices</code> always contains 3 non-negative integers: <code>[vmHourPrice, diskGbPrice, ipHourPrice]</code>.', '<code>unitPrices</code> luôn gồm 3 số nguyên không âm: <code>[vmHourPrice, diskGbPrice, ipHourPrice]</code>.'],
      ['All inputs are non-negative integers and the final answer fits within a 32-bit signed integer.', 'Mọi đầu vào là số nguyên không âm và kết quả cuối nằm gọn trong số nguyên 32-bit có dấu.'],
    ],
    goiY: [
      ['Sum <code>vmHours[i]</code> only when <code>vmStates[i]</code> is <code>Running</code> or <code>Stopped</code>; skip <code>Deallocated</code>.', 'Chỉ cộng <code>vmHours[i]</code> khi <code>vmStates[i]</code> là <code>Running</code> hoặc <code>Stopped</code>; bỏ qua <code>Deallocated</code>.'],
      ['Subtract <code>freeVmHours</code> once from the combined VM hour total and clamp at <code>0</code> with <code>Math.max(0, totalVmHours - freeVmHours)</code>.', 'Trừ <code>freeVmHours</code> một lần từ tổng giờ máy rồi chặn dưới ở <code>0</code> bằng <code>Math.max(0, totalVmHours - freeVmHours)</code>.'],
      ['Add the three meter totals: <code>chargedVmHours * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2]</code>.', 'Cộng tiền ba công tơ: <code>chargedVmHours * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2]</code>.'],
    ],
    loi: [
      ['Treating <code>Stopped</code> VMs as free: in Azure, stopping a VM inside the OS still reserves hardware and keeps billing compute until it is <code>Deallocated</code>.', 'Coi máy <code>Stopped</code> là miễn phí: trên Azure, dừng máy bên trong hệ điều hành vẫn giữ phần cứng và tính giờ cho tới khi <code>Deallocated</code>.'],
      ['Subtracting <code>freeVmHours</code> separately from each VM instead of sharing one monthly allowance across all VMs.', 'Trừ <code>freeVmHours</code> riêng cho từng máy thay vì dùng chung một hạn mức cho cả danh sách.'],
      ['Forgetting to clamp <code>totalVmHours - freeVmHours</code> at <code>0</code>, which lets leftover free hours turn negative and shrink disk or IP charges.', 'Quên chặn dưới ở <code>0</code> cho <code>totalVmHours - freeVmHours</code>, khiến giờ miễn phí dư thành số âm và trừ oan vào tiền đĩa hay IP.'],
    ],
    gt: [
      'When a dev subscription bill stays high after a cleanup, breaking the cost down meter by meter quickly exposes Stopped (not deallocated) VMs, orphaned disks, and leftover static public IPs.',
      'Khi hoá đơn subscription dev vẫn cao sau đợt dọn dẹp, tách chi phí theo từng công tơ sẽ chỉ ngay ra máy đang Stopped (chưa deallocate), đĩa mồ côi và IP công khai tĩnh còn sót.',
    ],
    tns: [tn('meter', 'công tơ tính tiền'), tn('deallocated', 'đã giải phóng máy'), tn('orphaned resource', 'tài nguyên mồ côi')],
    dau: '/** Returns total estimated monthly cost across VM hours (minus shared freeVmHours), disks, and static IPs */\nfunction estimateMonthlyBill(vmStates, vmHours, freeVmHours, diskGb, staticIpHours, unitPrices) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function estimateMonthlyBill(vmStates, vmHours, freeVmHours, diskGb, staticIpHours, unitPrices) {\n  let billableVmHours = 0;\n  for (let i = 0; i < vmStates.length; i++) {\n    if (vmStates[i] === \'Running\' || vmStates[i] === \'Stopped\') {\n      billableVmHours += vmHours[i];\n    }\n  }\n  const chargedVmHours = Math.max(0, billableVmHours - freeVmHours);\n  return chargedVmHours * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2];\n}\n',
    cases: [
      { args: [['Running'], [744], 750, 64, 744, [3, 2, 1]] },
      { args: [['Running', 'Running'], [744, 744], 750, 128, 1488, [3, 2, 1]] },
      { args: [[], [], 750, 128, 1488, [3, 2, 1]] },
      { args: [['Running', 'Stopped', 'Deallocated'], [500, 400, 700], 750, 32, 100, [4, 2, 1]], an: true },
      { args: [['Running'], [744], 0, 64, 744, [3, 2, 1]], an: true },
      { args: [['Running', 'Running', 'Running', 'Running', 'Running', 'Stopped'], [150, 150, 150, 150, 150, 50], 750, 0, 0, [5, 2, 1]], an: true },
      { args: [['Deallocated', 'Deallocated'], [744, 500], 750, 0, 0, [3, 2, 1]], an: true },
    ],
    saiMau: [
      {
        ten: ['Treats Stopped VMs as free', 'Coi máy ảo Stopped là không tốn giờ máy'],
        ma: 'function estimateMonthlyBill(vmStates, vmHours, freeVmHours, diskGb, staticIpHours, unitPrices) {\n  let h = 0;\n  for (let i = 0; i < vmStates.length; i++) if (vmStates[i] === \'Running\') h += vmHours[i];\n  return Math.max(0, h - freeVmHours) * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2];\n}\n',
      },
      {
        ten: ['Applies freeVmHours separately to each VM', 'Áp hạn mức freeVmHours riêng cho từng máy ảo'],
        ma: 'function estimateMonthlyBill(vmStates, vmHours, freeVmHours, diskGb, staticIpHours, unitPrices) {\n  let charged = 0;\n  for (let i = 0; i < vmStates.length; i++) {\n    if (vmStates[i] === \'Running\' || vmStates[i] === \'Stopped\') charged += Math.max(0, vmHours[i] - freeVmHours);\n  }\n  return charged * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2];\n}\n',
      },
      {
        ten: ['Does not clamp charged VM hours at zero', 'Không chặn dưới số giờ máy tính tiền ở 0'],
        ma: 'function estimateMonthlyBill(vmStates, vmHours, freeVmHours, diskGb, staticIpHours, unitPrices) {\n  let h = 0;\n  for (let i = 0; i < vmStates.length; i++) if (vmStates[i] !== \'Deallocated\') h += vmHours[i];\n  return (h - freeVmHours) * unitPrices[0] + diskGb * unitPrices[1] + staticIpHours * unitPrices[2];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'When do Actual and Forecasted budget alerts fire?',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'budgetAlertDays',
    kieu: '(int budgetAmount, int totalDays, int[] dailySpend, string[] ruleTypes, int[] thresholds) -> int[]',
    kn: ['sliding window', 'simulation', 'exact integer math'],
    en: '<p>LabFlow\'s dev subscription uses a monthly cost budget with both <code>Actual</code> and <code>Forecasted</code> alert rules. You are simulating which day each alert triggers so you can verify your thresholds before deploying them. This is a simplified model of Azure Cost Management Budgets that estimates forecasted spend from a 3-day trailing average (real Azure uses its own forecasting model and has reporting delay; just like real Azure, crossing a budget alert never stops resources or caps spending).</p><p>You are given <code>budgetAmount</code> (positive monthly budget), <code>totalDays</code> (days in the billing period, for example 30), <code>dailySpend</code> (spend for observed days 1, 2, …, up to at most <code>totalDays</code>), and parallel alert lists <code>ruleTypes</code> (<code>Actual</code> or <code>Forecasted</code>) and <code>thresholds</code> (positive integer percentages such as 50, 90, 100, or 120).</p><p>Walk through each observed day <em>d</em> from 1 to <code>dailySpend.length</code>:</p><ul><li>Let <code>actual</code> be the cumulative spend from day 1 through day <em>d</em>.</li><li>Let <code>k = min(3, d)</code> be the number of recent days available (days <code>d - k + 1</code> through <code>d</code>), and let <code>recentSum</code> be the total spend across those <code>k</code> days.</li><li>The exact forecasted end-of-period spend is <code>actual + (recentSum / k) * (totalDays - d)</code>.</li></ul><p>An <code>Actual</code> rule fires when <code>actual &gt;= budgetAmount * threshold / 100</code>. A <code>Forecasted</code> rule fires when its exact forecasted spend is at least <code>budgetAmount * threshold / 100</code>. Each rule fires <strong>at most once</strong>, on the first day it qualifies. Return an <code>int[]</code> of the same length as <code>ruleTypes</code> giving the 1-indexed trigger day for each rule, or <code>-1</code> if it never fires during <code>dailySpend</code>.</p>',
    vi: '<p>Subscription dev của LabFlow dùng một ngân sách chi phí theo tháng gồm cả hai loại cảnh báo <code>Actual</code> và <code>Forecasted</code>. Bạn mô phỏng ngày từng cảnh báo kêu để kiểm ngưỡng trước khi triển khai. Đây là mô hình rút gọn của Azure Cost Management Budgets dùng trung bình 3 ngày gần nhất để dự báo (Azure thật dùng mô hình dự báo khác và có độ trễ dữ liệu; đúng như Azure thật, vượt ngưỡng ngân sách không bao giờ tự tắt tài nguyên hay chặn chi tiêu).</p><p>Cho <code>budgetAmount</code> (ngân sách tháng dương), <code>totalDays</code> (tổng số ngày trong kỳ, ví dụ 30), <code>dailySpend</code> (chi phí từng ngày đã ghi nhận 1, 2, …, nhiều nhất bằng <code>totalDays</code>), và hai mảng quy tắc song song <code>ruleTypes</code> (<code>Actual</code> hoặc <code>Forecasted</code>) và <code>thresholds</code> (ngưỡng phần trăm nguyên dương như 50, 90, 100 hay 120).</p><p>Duyệt từng ngày đã ghi nhận <em>d</em> từ 1 tới <code>dailySpend.length</code>:</p><ul><li>Gọi <code>actual</code> là tổng chi phí tích luỹ từ ngày 1 hết ngày <em>d</em>.</li><li>Gọi <code>k = min(3, d)</code> là số ngày gần nhất có sẵn (từ ngày <code>d - k + 1</code> tới ngày <em>d</em>), và <code>recentSum</code> là tổng chi phí trong <code>k</code> ngày đó.</li><li>Chi phí dự báo cuối kỳ chính xác là <code>actual + (recentSum / k) * (totalDays - d)</code>.</li></ul><p>Quy tắc <code>Actual</code> kêu khi <code>actual &gt;= budgetAmount * threshold / 100</code>. Quy tắc <code>Forecasted</code> kêu khi chi phí dự báo chính xác đạt ít nhất <code>budgetAmount * threshold / 100</code>. Mỗi quy tắc kêu <strong>nhiều nhất một lần</strong>, vào ngày đầu tiên đạt ngưỡng. Trả về mảng <code>int[]</code> cùng độ dài với <code>ruleTypes</code> ghi ngày kêu (đếm từ 1) của từng quy tắc, hoặc <code>-1</code> nếu quy tắc không kêu trong suốt <code>dailySpend</code>.</p>',
    yc: [
      ['If <code>ruleTypes</code> is empty, return <code>[]</code>. If <code>dailySpend</code> is empty, return an array of <code>-1</code> with the same length as <code>ruleTypes</code>.', 'Nếu <code>ruleTypes</code> rỗng, trả về <code>[]</code>. Nếu <code>dailySpend</code> rỗng, trả về mảng toàn <code>-1</code> có cùng độ dài với <code>ruleTypes</code>.'],
      ['Use exact integer cross-multiplication with no rounding: <code>actual * 100 &gt;= budgetAmount * threshold</code> for <code>Actual</code>, and <code>(actual * k + recentSum * (totalDays - d)) * 100 &gt;= budgetAmount * threshold * k</code> for <code>Forecasted</code>.', 'Dùng nhân chéo số nguyên chính xác, không làm tròn: <code>actual * 100 &gt;= budgetAmount * threshold</code> cho <code>Actual</code>, và <code>(actual * k + recentSum * (totalDays - d)) * 100 &gt;= budgetAmount * threshold * k</code> cho <code>Forecasted</code>.'],
      ['Bounds: <code>1 &lt;= budgetAmount &lt;= 100000</code>, <code>1 &lt;= totalDays &lt;= 31</code>, <code>dailySpend.length &lt;= totalDays</code>, <code>0 &lt;= dailySpend[i] &lt;= 10000</code>, <code>1 &lt;= thresholds[i] &lt;= 500</code>. All intermediate products fit in a 32-bit signed integer.', 'Giới hạn: <code>1 &lt;= budgetAmount &lt;= 100000</code>, <code>1 &lt;= totalDays &lt;= 31</code>, <code>dailySpend.length &lt;= totalDays</code>, <code>0 &lt;= dailySpend[i] &lt;= 10000</code>, <code>1 &lt;= thresholds[i] &lt;= 500</code>. Mọi tích trung gian đều vừa trong số nguyên 32-bit có dấu.'],
      ['Multiple rules may fire on the same day, and duplicate rules each receive their own trigger day. Spending continues after any alert fires.', 'Nhiều quy tắc có thể kêu cùng một ngày, và quy tắc trùng nhau vẫn nhận ngày kêu riêng. Chi phí vẫn tiếp tục cộng sau khi cảnh báo kêu.'],
    ],
    goiY: [
      ['Initialize an output array filled with <code>-1</code>, then step through <code>d = 1 .. dailySpend.length</code> while keeping a running sum <code>actual</code> and a trailing window sum <code>recentSum</code> of at most 3 days.', 'Khởi tạo mảng kết quả toàn <code>-1</code>, rồi duyệt <code>d = 1 .. dailySpend.length</code> với tổng tích luỹ <code>actual</code> và tổng cửa sổ trượt <code>recentSum</code> gồm tối đa 3 ngày gần nhất.'],
      ['On days 1 and 2, the trailing window size is <code>k = d</code>, not 3.', 'Ở ngày 1 và ngày 2, cỡ cửa sổ gần nhất là <code>k = d</code> chứ không phải 3.'],
      ['Cross-multiply to avoid floating-point or rounding drift, and only record day <em>d</em> for rule <em>r</em> if its result is still <code>-1</code>.', 'Nhân chéo để tránh lệch do số lẻ hay làm tròn, và chỉ ghi ngày <em>d</em> cho quy tắc <em>r</em> khi kết quả của nó vẫn là <code>-1</code>.'],
    ],
    loi: [
      ['Dividing <code>recentSum</code> by 3 on days 1 and 2 instead of <code>min(3, d)</code>, which underestimates early forecasts.', 'Chia <code>recentSum</code> cho 3 ở ngày 1 và ngày 2 thay vì <code>min(3, d)</code>, làm dự báo đầu tháng bị tụt thấp.'],
      ['Using <code>Math.round</code> or <code>Math.floor</code> on the forecast or daily average, which triggers alerts a day early or misses exact thresholds.', 'Dùng <code>Math.round</code> hay <code>Math.floor</code> lên dự báo hoặc trung bình ngày, làm cảnh báo kêu sớm một ngày hoặc bỏ lỡ ngưỡng đúng bằng.'],
      ['Stopping the loop after actual spend reaches 100% of the budget, forgetting that Azure budgets only send alerts and do not cap spending.', 'Dừng vòng lặp sau khi chi phí thật chạm 100% ngân sách, quên rằng ngân sách Azure chỉ gửi cảnh báo chứ không khoá chi tiêu.'],
    ],
    gt: [
      'On-call teams pair Actual alerts with Forecasted alerts because a mid-month spend jump (like a forgotten test VM) triggers a forecasted warning days before actual spend crosses 50% or 90% of the budget.',
      'Đội trực vận hành luôn đặt song song cảnh báo Actual và Forecasted vì khi chi phí nhảy vọt giữa tháng (như quên tắt máy ảo thử nghiệm), cảnh báo dự báo kêu sớm nhiều ngày trước khi chi phí thật chạm mốc 50% hay 90% ngân sách.',
    ],
    tns: [tn('actual spend', 'chi phí thực tế'), tn('forecasted spend', 'chi phí dự báo'), tn('budget threshold', 'ngưỡng ngân sách')],
    dau: '/** Returns 1-indexed first trigger day per rule, or -1 if a rule never fires */\nfunction budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  const fired = new Array(ruleTypes.length).fill(-1);\n  let actual = 0;\n  let recentSum = 0;\n  for (let i = 0; i < dailySpend.length; i++) {\n    const d = i + 1;\n    actual += dailySpend[i];\n    recentSum += dailySpend[i];\n    if (i >= 3) recentSum -= dailySpend[i - 3];\n    const k = d < 3 ? d : 3;\n    const forecastScaled = (actual * k + recentSum * (totalDays - d)) * 100;\n    const actualScaled = actual * 100;\n    for (let r = 0; r < ruleTypes.length; r++) {\n      if (fired[r] !== -1) continue;\n      const limit = budgetAmount * thresholds[r];\n      if (ruleTypes[r] === \'Actual\') {\n        if (actualScaled >= limit) fired[r] = d;\n      } else {\n        if (forecastScaled >= limit * k) fired[r] = d;\n      }\n    }\n  }\n  return fired;\n}\n',
    cases: [
      {
        args: [
          100,
          30,
          [1, 1, 1, 1, 1, 1, 1, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
          ['Actual', 'Actual', 'Forecasted'],
          [50, 90, 100],
        ],
      },
      {
        args: [
          100,
          30,
          [1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
          ['Actual', 'Actual', 'Forecasted'],
          [50, 90, 100],
        ],
      },
      {
        args: [100, 10, [12, 8, 2, 2], ['Forecasted', 'Actual'], [100, 20]],
      },
      {
        args: [100, 30, [], ['Actual', 'Forecasted'], [50, 100]],
        an: true,
      },
      {
        args: [100, 30, [10, 20, 30], [], []],
        an: true,
      },
      {
        args: [10, 10, [0, 1, 1, 0], ['Forecasted', 'Forecasted', 'Forecasted', 'Actual'], [70, 60, 66, 20]],
        an: true,
      },
      {
        args: [100, 5, [50, 50, 25, 25, 10], ['Actual', 'Actual', 'Forecasted'], [100, 150, 250]],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Always divides recentSum by 3 even on days 1 and 2', 'Luôn chia recentSum cho 3 kể cả ngày 1 và ngày 2'],
        ma: 'function budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  const fired = new Array(ruleTypes.length).fill(-1);\n  let actual = 0, recentSum = 0;\n  for (let i = 0; i < dailySpend.length; i++) {\n    const d = i + 1;\n    actual += dailySpend[i];\n    recentSum += dailySpend[i];\n    if (i >= 3) recentSum -= dailySpend[i - 3];\n    const forecastScaled = (actual * 3 + recentSum * (totalDays - d)) * 100;\n    for (let r = 0; r < ruleTypes.length; r++) {\n      if (fired[r] !== -1) continue;\n      const limit = budgetAmount * thresholds[r];\n      if (ruleTypes[r] === \'Actual\' ? actual * 100 >= limit : forecastScaled >= limit * 3) fired[r] = d;\n    }\n  }\n  return fired;\n}\n',
      },
      {
        ten: ['Rounds forecasted spend with Math.round before comparing', 'Làm tròn dự báo bằng Math.round trước khi so ngưỡng'],
        ma: 'function budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  const fired = new Array(ruleTypes.length).fill(-1);\n  let actual = 0, recentSum = 0;\n  for (let i = 0; i < dailySpend.length; i++) {\n    const d = i + 1;\n    actual += dailySpend[i];\n    recentSum += dailySpend[i];\n    if (i >= 3) recentSum -= dailySpend[i - 3];\n    const k = Math.min(3, d);\n    const forecast = Math.round(actual + (recentSum / k) * (totalDays - d));\n    for (let r = 0; r < ruleTypes.length; r++) {\n      if (fired[r] !== -1) continue;\n      const val = ruleTypes[r] === \'Actual\' ? actual : forecast;\n      if (val * 100 >= budgetAmount * thresholds[r]) fired[r] = d;\n    }\n  }\n  return fired;\n}\n',
      },
      {
        ten: ['Floors the 3-day average with Math.floor', 'Làm tròn xuống trung bình 3 ngày bằng Math.floor'],
        ma: 'function budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  const fired = new Array(ruleTypes.length).fill(-1);\n  let actual = 0, recentSum = 0;\n  for (let i = 0; i < dailySpend.length; i++) {\n    const d = i + 1;\n    actual += dailySpend[i];\n    recentSum += dailySpend[i];\n    if (i >= 3) recentSum -= dailySpend[i - 3];\n    const k = Math.min(3, d);\n    const forecast = actual + Math.floor(recentSum / k) * (totalDays - d);\n    for (let r = 0; r < ruleTypes.length; r++) {\n      if (fired[r] !== -1) continue;\n      const val = ruleTypes[r] === \'Actual\' ? actual : forecast;\n      if (val * 100 >= budgetAmount * thresholds[r]) fired[r] = d;\n    }\n  }\n  return fired;\n}\n',
      },
      {
        ten: ['Stops simulating once actual spend reaches 100% of budget', 'Dừng mô phỏng khi chi phí thật chạm 100% ngân sách'],
        ma: 'function budgetAlertDays(budgetAmount, totalDays, dailySpend, ruleTypes, thresholds) {\n  const fired = new Array(ruleTypes.length).fill(-1);\n  let actual = 0, recentSum = 0;\n  for (let i = 0; i < dailySpend.length; i++) {\n    const d = i + 1;\n    actual += dailySpend[i];\n    recentSum += dailySpend[i];\n    if (i >= 3) recentSum -= dailySpend[i - 3];\n    const k = Math.min(3, d);\n    for (let r = 0; r < ruleTypes.length; r++) {\n      if (fired[r] !== -1) continue;\n      const limit = budgetAmount * thresholds[r];\n      if (ruleTypes[r] === \'Actual\' ? actual * 100 >= limit : (actual * k + recentSum * (totalDays - d)) * 100 >= limit * k) fired[r] = d;\n    }\n    if (actual >= budgetAmount) break;\n  }\n  return fired;\n}\n',
      },
    ],
  }),
]);
