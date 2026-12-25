/** Azure DevOps 12.3 — vận hành và bàn giao LabFlow: bắt ngày chi phí bất thường và kiểm gói bàn giao. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-12-3-van-hanh', '12.3 Operate and hand over', [
  bai({
    ten: 'Flag anomalous daily cost spikes',
    kho: 'EASY',
    phut: 12,
    ham: 'anomalousCostDays',
    kieu: '(string[] dates, int[] costs) -> string[]',
    kn: ['aggregation', 'median', 'exact integer math'],
    en: '<p>In LabFlow\'s cost report, multiple Azure resources (App Service, PostgreSQL, Log Analytics, disks, public IPs) are billed on each day. To spot sudden spikes such as a runaway log ingestion day, the report sums spend per date and flags every day whose total is <strong>strictly greater</strong> than <code>1.5 × median</code> of the daily totals.</p><p>This is a simplified model of the lesson\'s cost report (<code>&gt; 1.5 × median</code> is a team heuristic, not a fixed Azure rule): instead of parsing Cost Management CSV exports with decimal currency values, you receive parallel arrays <code>dates</code> (<code>YYYY-MM-DD</code> strings) and <code>costs</code> (non-negative integer units). Sum <code>costs[i]</code> for each unique date, compute the median across all unique days, and return all anomalous dates sorted in ascending chronological order.</p>',
    vi: '<p>Trong báo cáo chi phí của LabFlow, mỗi ngày có nhiều tài nguyên Azure (App Service, PostgreSQL, Log Analytics, đĩa, IP công khai) phát sinh dòng phí riêng. Để phát hiện các ngày tăng đột biến như ngày log nạp bất thường, báo cáo cộng tổng chi phí theo từng ngày và gắn cờ mọi ngày có tổng <strong>lớn hơn hẳn</strong> <code>1,5 × trung vị</code> của các tổng theo ngày.</p><p>Đây là mô hình rút gọn của báo cáo chi phí trong bài (ngưỡng <code>&gt; 1,5 × trung vị</code> là quy ước của đội mẫu, không phải quy định cố định của Azure): thay vì đọc tệp CSV Cost Management có số lẻ thập phân, bạn nhận hai mảng song song <code>dates</code> (chuỗi ngày <code>YYYY-MM-DD</code>) và <code>costs</code> (số nguyên không âm). Cộng dồn <code>costs[i]</code> cho mỗi ngày duy nhất, tính trung vị trên tất cả các ngày duy nhất, rồi trả về danh sách các ngày bất thường sắp tăng dần theo thời gian.</p>',
    yc: [
      ['If <code>dates</code> is empty, return <code>[]</code>.', 'Nếu <code>dates</code> rỗng, trả về <code>[]</code>.'],
      ['<code>dates</code> and <code>costs</code> have the same length (up to 1000), entries may be in any order, multiple entries can share the same date, and each <code>costs[i]</code> is an integer from <code>0</code> to <code>100000</code>.', '<code>dates</code> và <code>costs</code> có cùng độ dài (tối đa 1000), các dòng có thể không theo thứ tự thời gian, nhiều dòng có thể trùng cùng một ngày, và mỗi <code>costs[i]</code> là số nguyên từ <code>0</code> tới <code>100000</code>.'],
      ['For <code>m</code> unique daily totals sorted ascending <code>s[0..m-1]</code>, let <code>median2</code> be twice the median: <code>2 × s[(m - 1) / 2]</code> if <code>m</code> is odd, or <code>s[m / 2 - 1] + s[m / 2]</code> if <code>m</code> is even. Use exact integer math with no rounding: a day\'s <code>total</code> is anomalous if and only if <code>total × 4 &gt; median2 × 3</code>.', 'Với <code>m</code> tổng chi phí ngày đã sắp tăng dần <code>s[0..m-1]</code>, đặt <code>median2</code> là hai lần trung vị: <code>2 × s[(m - 1) / 2]</code> nếu <code>m</code> lẻ, hoặc <code>s[m / 2 - 1] + s[m / 2]</code> nếu <code>m</code> chẵn. Dùng phép so nguyên chính xác, không làm tròn: tổng <code>total</code> của một ngày là bất thường khi và chỉ khi <code>total × 4 &gt; median2 × 3</code>.'],
      ['Return the flagged <code>YYYY-MM-DD</code> dates sorted ascending (lexicographical order matches chronological order).', 'Trả về các ngày <code>YYYY-MM-DD</code> bị gắn cờ theo thứ tự tăng dần (thứ tự từ điển trùng thứ tự thời gian).'],
    ],
    goiY: [
      ['First accumulate daily totals in a <code>Map</code> from date string to summed integer cost.', 'Trước hết cộng dồn tổng theo ngày vào một <code>Map</code> ánh xạ từ chuỗi ngày sang tổng chi phí nguyên.'],
      ['Extract the daily totals into an array and sort them numerically with <code>(a, b) =&gt; a - b</code> before computing <code>median2</code>.', 'Lấy mảng các tổng theo ngày và sắp tăng dần bằng <code>(a, b) =&gt; a - b</code> trước khi tính <code>median2</code>.'],
      ['Keep every date whose total satisfies <code>total * 4 &gt; median2 * 3</code>, then sort the matching date strings ascending.', 'Giữ mọi ngày có tổng thoả <code>total * 4 &gt; median2 * 3</code>, rồi sắp danh sách chuỗi ngày tăng dần.'],
    ],
    loi: [
      ['Using default <code>.sort()</code> on numbers without <code>(a, b) =&gt; a - b</code>, which sorts <code>100</code> before <code>20</code> and computes the wrong median.', 'Gọi <code>.sort()</code> mặc định trên mảng số mà không truyền <code>(a, b) =&gt; a - b</code>, làm <code>100</code> đứng trước <code>20</code> và tính sai trung vị.'],
      ['Flooring the median when the number of days is even, or using <code>&gt;=</code> instead of strict <code>&gt;</code> on the <code>1.5×</code> threshold.', 'Làm tròn xuống trung vị khi số ngày chẵn, hoặc dùng <code>&gt;=</code> thay vì <code>&gt;</code> ở ngưỡng <code>1,5×</code>.'],
      ['Forgetting to sum multiple billing rows that share the same date before finding the median.', 'Quên cộng gộp nhiều dòng chi phí cùng một ngày trước khi tính trung vị.'],
    ],
    gt: [
      'When reviewing weekly cloud bills, comparing each day against the median rather than the mean keeps one runaway spike from hiding itself in a skewed average.',
      'Khi soát hoá đơn đám mây hằng tuần, so từng ngày với trung vị thay vì trung bình giúp một ngày đột biến không tự kéo ngưỡng lên để che giấu chính nó.',
    ],
    tns: [tn('cost anomaly', 'ngày chi phí bất thường'), tn('median', 'trung vị')],
    dau: '/** Sums integer costs per YYYY-MM-DD date and returns dates strictly above 1.5x daily median, sorted ascending */\nfunction anomalousCostDays(dates, costs) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function anomalousCostDays(dates, costs) {\n  if (dates.length === 0) return [];\n  const byDate = new Map();\n  for (let i = 0; i < dates.length; i++) {\n    byDate.set(dates[i], (byDate.get(dates[i]) || 0) + costs[i]);\n  }\n  const totals = [...byDate.values()].sort((a, b) => a - b);\n  const m = totals.length;\n  const median2 = m % 2 === 1 ? 2 * totals[(m - 1) / 2] : totals[m / 2 - 1] + totals[m / 2];\n  const flagged = [];\n  for (const [day, total] of byDate.entries()) {\n    if (total * 4 > median2 * 3) flagged.push(day);\n  }\n  flagged.sort();\n  return flagged;\n}\n',
    cases: [
      { args: [['2026-12-09', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-06', '2026-12-07', '2026-12-10', '2026-12-09'], [150, 60, 120, 150, 120, 60, 130, 150]] },
      { args: [['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], [10, 11, 12, 18]] },
      { args: [['2026-12-01', '2026-12-02', '2026-12-03'], [120, 120, 120]] },
      { args: [[], []], an: true },
      { args: [['2026-12-05', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-01'], [31, 20, 20, 30, 10]], an: true },
      { args: [['2026-12-04', '2026-12-02', '2026-12-01', '2026-12-03'], [17, 11, 10, 12]], an: true },
      { args: [['2026-12-04', '2026-12-02', '2026-12-01', '2026-12-03', '2026-12-05'], [100, 10, 9, 10, 80]], an: true },
      { args: [['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-03', '2026-12-03'], [10, 10, 6, 6, 6]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses >= instead of strict > on the 1.5x threshold', 'Dùng >= thay vì > ở ngưỡng 1,5 lần trung vị'],
        ma: 'function anomalousCostDays(dates, costs) {\n  if (dates.length === 0) return [];\n  const byDate = new Map();\n  for (let i = 0; i < dates.length; i++) byDate.set(dates[i], (byDate.get(dates[i]) || 0) + costs[i]);\n  const totals = [...byDate.values()].sort((a, b) => a - b);\n  const m = totals.length;\n  const median2 = m % 2 === 1 ? 2 * totals[(m - 1) / 2] : totals[m / 2 - 1] + totals[m / 2];\n  return [...byDate.entries()].filter(([, t]) => t * 4 >= median2 * 3).map(([d]) => d).sort();\n}\n',
      },
      {
        ten: ['Floors the median when the number of days is even', 'Làm tròn xuống trung vị khi số ngày chẵn'],
        ma: 'function anomalousCostDays(dates, costs) {\n  if (dates.length === 0) return [];\n  const byDate = new Map();\n  for (let i = 0; i < dates.length; i++) byDate.set(dates[i], (byDate.get(dates[i]) || 0) + costs[i]);\n  const totals = [...byDate.values()].sort((a, b) => a - b);\n  const m = totals.length;\n  const med = m % 2 === 1 ? totals[(m - 1) / 2] : Math.floor((totals[m / 2 - 1] + totals[m / 2]) / 2);\n  return [...byDate.entries()].filter(([, t]) => t * 2 > med * 3).map(([d]) => d).sort();\n}\n',
      },
      {
        ten: ['Does not sum multiple rows that share the same date', 'Không cộng gộp nhiều dòng có cùng ngày'],
        ma: 'function anomalousCostDays(dates, costs) {\n  if (dates.length === 0) return [];\n  const totals = [...costs].sort((a, b) => a - b);\n  const m = totals.length;\n  const median2 = m % 2 === 1 ? 2 * totals[(m - 1) / 2] : totals[m / 2 - 1] + totals[m / 2];\n  const out = new Set();\n  for (let i = 0; i < dates.length; i++) if (costs[i] * 4 > median2 * 3) out.add(dates[i]);\n  return [...out].sort();\n}\n',
      },
      {
        ten: ['Sorts numeric totals lexicographically without a comparator', 'Sắp mảng số theo thứ tự chữ mà không truyền hàm so sánh'],
        ma: 'function anomalousCostDays(dates, costs) {\n  if (dates.length === 0) return [];\n  const byDate = new Map();\n  for (let i = 0; i < dates.length; i++) byDate.set(dates[i], (byDate.get(dates[i]) || 0) + costs[i]);\n  const totals = [...byDate.values()].sort();\n  const m = totals.length;\n  const median2 = m % 2 === 1 ? 2 * totals[(m - 1) / 2] : totals[m / 2 - 1] + totals[m / 2];\n  return [...byDate.entries()].filter(([, t]) => t * 4 > median2 * 3).map(([d]) => d).sort();\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Audit LabFlow handover pack',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'handoverFindings',
    kieu: '(string[][] alerts, string[][] runbooks, string[] panelIds, string[][] assignments, string[] departed) -> string[]',
    kn: ['cross-referencing', 'RBAC scope audit', 'deduplication', 'sorting'],
    en: '<p>Before handing LabFlow over to the next on-call team, an automated check verifies that every alert links to a real, complete runbook and a dashboard panel, and that no risky Azure RBAC role assignments remain.</p><p>This is a simplified model of the lesson\'s handover checker (rules <code>B2</code>, <code>B3</code>, <code>B4</code>, and <code>B7</code> are team handover policies, and live MFA/Conditional Access or custom role checks are outside this function). Here, <code>B7</code> also folds in rules from the lesson\'s RBAC inventory simulation (departed principals and subscription-level <code>Contributor</code>), making it broader than <code>B7</code> in <code>05-kiem-ban-giao.mjs</code>. You receive:</p><ul><li><code>alerts</code>: each entry is <code>[alertName, runbookName, panelId]</code>.</li><li><code>runbooks</code>: each entry is <code>[runbookName, owner, escalateTo, lastStepId]</code> (unique <code>runbookName</code> values).</li><li><code>panelIds</code>: list of panel IDs defined in <code>panels.yml</code>.</li><li><code>assignments</code>: each entry is <code>[principal, principalType, role, scope]</code>.</li><li><code>departed</code>: list of principals who have left the project.</li></ul><p>Emit a finding string for every violation:</p><ul><li><strong>B2 (missing runbook):</strong> for each alert whose <code>runbookName</code> is not in <code>runbooks</code>, emit <code>"B2:" + alertName</code>.</li><li><strong>B3 (incomplete runbook):</strong> only when the alert\'s <code>runbookName</code> <em>does</em> exist in <code>runbooks</code>, if its <code>owner</code> is <code>""</code>, its <code>escalateTo</code> is <code>""</code>, or its <code>lastStepId</code> is not <code>"verify"</code>, emit <code>"B3:" + alertName</code>.</li><li><strong>B4 (missing dashboard panel):</strong> for each alert whose <code>panelId</code> is not in <code>panelIds</code>, emit <code>"B4:" + alertName</code>.</li><li><strong>B7 (risky RBAC assignment):</strong> for each assignment, emit <code>"B7:" + principal</code> if <code>principalType === "User"</code>, <em>or</em> <code>principal</code> is in <code>departed</code>, <em>or</em> (<code>role</code> is <code>"Owner"</code> or <code>"Contributor"</code> and <code>scope</code> is at subscription level: starts with <code>"/subscriptions/"</code> and does not contain <code>"/resourceGroups/"</code>). <em>Simplification:</em> management group scopes are not checked; <code>Owner</code>/<code>Contributor</code> assigned there is not flagged by <code>B7</code> under this scope condition, even though in real Azure that scope is broader and inherited by subscriptions underneath.</li></ul><p>Return all unique findings sorted in ascending lexicographical order.</p>',
    vi: '<p>Trước khi bàn giao LabFlow cho đội trực tiếp theo, bộ kiểm tự động rà xem mọi cảnh báo có trỏ tới runbook thật, đầy đủ và một ô trên dashboard không, đồng thời kiểm tra không còn phép gán quyền Azure RBAC rủi ro nào sót lại.</p><p>Đây là mô hình rút gọn của bộ kiểm gói bàn giao trong bài (các quy tắc <code>B2</code>, <code>B3</code>, <code>B4</code> và <code>B7</code> là chuẩn bàn giao của đội mẫu; việc kiểm MFA/Conditional Access hay role tuỳ chỉnh trên Entra ID thật nằm ngoài hàm này). Quy tắc <code>B7</code> ở đề này gộp thêm quy tắc từ mô phỏng kiểm kê quyền của bài (người đã rời dự án và <code>Contributor</code> ở cấp subscription), nên rộng hơn <code>B7</code> của <code>05-kiem-ban-giao.mjs</code>. Bạn nhận:</p><ul><li><code>alerts</code>: mỗi phần tử là <code>[alertName, runbookName, panelId]</code>.</li><li><code>runbooks</code>: mỗi phần tử là <code>[runbookName, owner, escalateTo, lastStepId]</code> (các <code>runbookName</code> không trùng nhau).</li><li><code>panelIds</code>: danh sách mã ô trong <code>panels.yml</code>.</li><li><code>assignments</code>: mỗi phần tử là <code>[principal, principalType, role, scope]</code>.</li><li><code>departed</code>: danh sách các <code>principal</code> đã rời dự án.</li></ul><p>Ghi một chuỗi lỗi cho mỗi vi phạm:</p><ul><li><strong>B2 (thiếu runbook):</strong> với mỗi cảnh báo có <code>runbookName</code> không tồn tại trong <code>runbooks</code>, ghi <code>"B2:" + alertName</code>.</li><li><strong>B3 (runbook chưa đủ):</strong> chỉ khi <code>runbookName</code> <em>có tồn tại</em> trong <code>runbooks</code>, nếu <code>owner</code> là <code>""</code>, hoặc <code>escalateTo</code> là <code>""</code>, hoặc <code>lastStepId</code> khác <code>"verify"</code>, ghi <code>"B3:" + alertName</code>.</li><li><strong>B4 (thiếu ô dashboard):</strong> với mỗi cảnh báo có <code>panelId</code> không nằm trong <code>panelIds</code>, ghi <code>"B4:" + alertName</code>.</li><li><strong>B7 (quyền RBAC rủi ro):</strong> với mỗi phép gán, ghi <code>"B7:" + principal</code> nếu <code>principalType === "User"</code>, <em>hoặc</em> <code>principal</code> nằm trong <code>departed</code>, <em>hoặc</em> (<code>role</code> là <code>"Owner"</code> hay <code>"Contributor"</code> và <code>scope</code> ở cấp cả subscription: bắt đầu bằng <code>"/subscriptions/"</code> và không chứa <code>"/resourceGroups/"</code>). <em>Rút gọn:</em> không xét scope management group; <code>Owner</code>/<code>Contributor</code> gán ở đó không bị <code>B7</code> bắt theo điều kiện phạm vi này, dù trên Azure thật quyền ấy rộng hơn và được subscription bên dưới thừa kế.</li></ul><p>Trả về danh sách các chuỗi lỗi đã bỏ trùng, sắp theo thứ tự từ điển tăng dần.</p>',
    yc: [
      ['If all inputs are empty or no rule is violated, return <code>[]</code>.', 'Nếu mọi mảng đầu vào đều rỗng hoặc không có vi phạm nào, trả về <code>[]</code>.'],
      ['When an alert\'s runbook is missing, emit <code>B2</code> only — do <strong>not</strong> also emit <code>B3</code> for that alert.', 'Khi runbook của một cảnh báo không tồn tại, chỉ ghi <code>B2</code> — <strong>không</strong> ghi thêm <code>B3</code> cho cảnh báo đó.'],
      ['<code>Reader</code> at subscription scope, or <code>Owner</code>/<code>Contributor</code> scoped to a resource group (containing <code>"/resourceGroups/"</code>) for a non-departed <code>Group</code> or <code>ServicePrincipal</code>, is allowed.', '<code>Reader</code> ở cấp subscription, hoặc <code>Owner</code>/<code>Contributor</code> ở cấp resource group (có chứa <code>"/resourceGroups/"</code>) cho <code>Group</code> hoặc <code>ServicePrincipal</code> chưa rời dự án thì hợp lệ.'],
      ['Remove duplicate findings (for instance, if the same principal violates <code>B7</code> across two assignments) and sort results in ascending ASCII/lexicographical order.', 'Bỏ các chuỗi lỗi trùng lặp (ví dụ một principal vi phạm <code>B7</code> ở hai dòng phân quyền) và sắp kết quả tăng dần theo thứ tự từ điển ASCII.'],
    ],
    goiY: [
      ['Index <code>runbooks</code> into a <code>Map</code> by <code>runbookName</code>, and put <code>panelIds</code> and <code>departed</code> into <code>Set</code> objects for fast lookups.', 'Đưa <code>runbooks</code> vào một <code>Map</code> theo khoá <code>runbookName</code>, và đưa <code>panelIds</code> cùng <code>departed</code> vào hai <code>Set</code> để tra cứu nhanh.'],
      ['Store findings in a <code>Set</code> so duplicate violations collapse automatically, and only run the <code>B3</code> check inside the <code>else</code> branch of the <code>B2</code> check.', 'Lưu các lỗi vào một <code>Set</code> để tự động bỏ trùng, và chỉ chạy kiểm tra <code>B3</code> trong nhánh <code>else</code> của kiểm tra <code>B2</code>.'],
      ['For subscription scope in <code>B7</code>, check both <code>scope.startsWith("/subscriptions/")</code> and <code>!scope.includes("/resourceGroups/")</code>, combined with <code>role === "Owner" || role === "Contributor"</code>.', 'Với phạm vi subscription ở <code>B7</code>, kiểm đồng thời <code>scope.startsWith("/subscriptions/")</code> và <code>!scope.includes("/resourceGroups/")</code>, kết hợp với <code>role === "Owner" || role === "Contributor"</code>.'],
    ],
    loi: [
      ['Emitting <code>B3</code> alongside <code>B2</code> when a runbook does not exist.', 'Ghi luôn cả <code>B3</code> cùng <code>B2</code> khi tệp runbook không tồn tại.'],
      ['Checking only <code>scope.startsWith("/subscriptions/")</code> for subscription scope, which falsely flags resource-group scopes like <code>/subscriptions/sub-01/resourceGroups/rg-labflow-lab</code>.', 'Chỉ kiểm <code>scope.startsWith("/subscriptions/")</code> cho cấp subscription, gắn cờ oan các phạm vi resource group như <code>/subscriptions/sub-01/resourceGroups/rg-labflow-lab</code>.'],
      ['Flagging read-only roles like <code>Reader</code> at subscription scope, or forgetting to deduplicate principals that have multiple risky assignments.', 'Gắn cờ cả quyền chỉ đọc như <code>Reader</code> ở cấp subscription, hoặc quên bỏ trùng khi cùng một principal có nhiều dòng phân quyền rủi ro.'],
    ],
    gt: [
      'Running this handover check in CI catches broken runbook links, orphaned alerts, and lingering user or subscription-wide roles before a teammate leaves the project.',
      'Chạy bộ kiểm bàn giao này trong CI giúp phát hiện sớm liên kết runbook gãy, cảnh báo thiếu biểu đồ, và quyền gán tay hoặc quá rộng còn sót lại trước khi thành viên rời dự án.',
    ],
    tns: [tn('runbook', 'sổ tay xử lý sự cố'), tn('RBAC scope', 'phạm vi phân quyền RBAC')],
    dau: '/** Audits LabFlow handover links (B2, B3, B4) and RBAC assignments (B7). Returns unique sorted findings */\nfunction handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  const rbByName = new Map();\n  for (let i = 0; i < runbooks.length; i++) {\n    rbByName.set(runbooks[i][0], runbooks[i]);\n  }\n  const panelSet = new Set(panelIds);\n  const departedSet = new Set(departed);\n  const findings = new Set();\n  for (let i = 0; i < alerts.length; i++) {\n    const [alertName, rbName, panelId] = alerts[i];\n    if (!rbByName.has(rbName)) {\n      findings.add(\'B2:\' + alertName);\n    } else {\n      const [, owner, escalateTo, lastStep] = rbByName.get(rbName);\n      if (owner === \'\' || escalateTo === \'\' || lastStep !== \'verify\') {\n        findings.add(\'B3:\' + alertName);\n      }\n    }\n    if (!panelSet.has(panelId)) {\n      findings.add(\'B4:\' + alertName);\n    }\n  }\n  for (let i = 0; i < assignments.length; i++) {\n    const [principal, pType, role, scope] = assignments[i];\n    const isSubScope = scope.startsWith(\'/subscriptions/\') && !scope.includes(\'/resourceGroups/\');\n    const tooBroad = (role === \'Owner\' || role === \'Contributor\') && isSubScope;\n    if (pType === \'User\' || departedSet.has(principal) || tooBroad) {\n      findings.add(\'B7:\' + principal);\n    }\n  }\n  return [...findings].sort();\n}\n',
    cases: [
      {
        args: [
          [['alert-labflow-5xx', 'runbooks/5xx.yml', 'p-5xx'], ['alert-labflow-latency', 'runbooks/latency.yml', 'p-latency']],
          [['runbooks/5xx.yml', 'ops-team', 'oncall-lead', 'verify'], ['runbooks/latency.yml', 'ops-team', 'oncall-lead', 'verify']],
          ['p-healthz', 'p-5xx', 'p-latency'],
          [
            ['grp-labflow-operators', 'Group', 'Contributor', '/subscriptions/sub-01/resourceGroups/rg-labflow-lab'],
            ['grp-labflow-admins', 'Group', 'Owner', '/subscriptions/sub-01/resourceGroups/rg-labflow-stg'],
            ['app-labflow-lab', 'ServicePrincipal', 'Key Vault Secrets User', '/subscriptions/sub-01/resourceGroups/rg-labflow-lab/providers/Microsoft.KeyVault/vaults/kv-labflow-lab'],
          ],
          ['intern-01@labflow.example'],
        ],
      },
      {
        args: [
          [['alert-labflow-5xx', 'runbooks/5xx.yml', 'p-5xx'], ['alert-labflow-latency', 'runbooks/latency.yml', 'p-missing']],
          [['runbooks/5xx.yml', 'ops-team', 'oncall-lead', 'restart']],
          ['p-healthz', 'p-5xx'],
          [['eng-b@labflow.example', 'User', 'Owner', '/subscriptions/sub-01']],
          [],
        ],
      },
      {
        args: [
          [],
          [],
          [],
          [
            ['pipeline-labflow-prod', 'ServicePrincipal', 'Contributor', '/subscriptions/sub-01'],
            ['grp-labflow-auditors', 'Group', 'Reader', '/subscriptions/sub-01'],
            ['grp-labflow-admins', 'Group', 'Owner', '/subscriptions/sub-01/resourceGroups/rg-labflow-stg'],
          ],
          [],
        ],
      },
      { args: [[], [], [], [], []], an: true },
      {
        args: [
          [['alert-db-disk', 'runbooks/disk.yml', 'p-db-storage'], ['alert-cpu', 'runbooks/cpu.yml', 'p-cpu']],
          [['runbooks/disk.yml', '', 'oncall-lead', 'verify'], ['runbooks/cpu.yml', 'ops-team', '', 'verify']],
          ['p-db-storage', 'p-cpu'],
          [
            ['eng-c@labflow.example', 'User', 'Reader', '/subscriptions/sub-01/resourceGroups/rg-labflow-lab'],
            ['eng-c@labflow.example', 'User', 'Contributor', '/subscriptions/sub-01/resourceGroups/rg-labflow-stg'],
            ['sp-old-contractor', 'ServicePrincipal', 'Reader', '/subscriptions/sub-01/resourceGroups/rg-labflow-lab'],
          ],
          ['sp-old-contractor'],
        ],
        an: true,
      },
      {
        args: [
          [['alert-5xx', 'runbooks/5xx.yml', 'p-5xx'], ['alert-health', 'runbooks/missing.yml', 'p-healthz']],
          [['runbooks/5xx.yml', 'ops-team', 'oncall-lead', 'rollback']],
          ['p-5xx', 'p-healthz'],
          [],
          [],
        ],
        an: true,
      },
      {
        args: [
          [['alert-api-5xx', 'runbooks/shared.yml', 'p-5xx'], ['alert-web-5xx', 'runbooks/shared.yml', 'p-5xx']],
          [['runbooks/shared.yml', 'ops-team', 'oncall-lead', 'check']],
          ['p-5xx'],
          [
            ['grp-labflow-ops', 'Group', 'Contributor', '/subscriptions/sub-01'],
            ['grp-labflow-lab', 'Group', 'Contributor', '/subscriptions/sub-01/resourceGroups/rg-labflow-lab'],
          ],
          [],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Emits B3 even when the runbook does not exist', 'Ghi thêm B3 kể cả khi runbook không tồn tại'],
        ma: 'function handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  const rb = new Map(runbooks.map((r) => [r[0], r]));\n  const panels = new Set(panelIds), dep = new Set(departed), out = new Set();\n  for (const [a, rName, p] of alerts) {\n    const r = rb.get(rName);\n    if (!r) out.add(\'B2:\' + a);\n    if (!r || !r[1] || !r[2] || r[3] !== \'verify\') out.add(\'B3:\' + a);\n    if (!panels.has(p)) out.add(\'B4:\' + a);\n  }\n  for (const [pr, t, role, sc] of assignments) {\n    const sub = sc.startsWith(\'/subscriptions/\') && !sc.includes(\'/resourceGroups/\');\n    if (t === \'User\' || dep.has(pr) || ((role === \'Owner\' || role === \'Contributor\') && sub)) out.add(\'B7:\' + pr);\n  }\n  return [...out].sort();\n}\n',
      },
      {
        ten: ['Treats any /subscriptions/ path as subscription scope, flagging resource-group scopes', 'Coi mọi đường dẫn bắt đầu bằng /subscriptions/ là cấp subscription, gắn cờ oan phạm vi resource group'],
        ma: 'function handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  const rb = new Map(runbooks.map((r) => [r[0], r]));\n  const panels = new Set(panelIds), dep = new Set(departed), out = new Set();\n  for (const [a, rName, p] of alerts) {\n    if (!rb.has(rName)) out.add(\'B2:\' + a);\n    else { const [, o, e, s] = rb.get(rName); if (!o || !e || s !== \'verify\') out.add(\'B3:\' + a); }\n    if (!panels.has(p)) out.add(\'B4:\' + a);\n  }\n  for (const [pr, t, role, sc] of assignments) {\n    if (t === \'User\' || dep.has(pr) || ((role === \'Owner\' || role === \'Contributor\') && sc.startsWith(\'/subscriptions/\'))) out.add(\'B7:\' + pr);\n  }\n  return [...out].sort();\n}\n',
      },
      {
        ten: ['Flags Reader at subscription scope as too broad', 'Gắn cờ cả quyền Reader ở cấp subscription'],
        ma: 'function handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  const rb = new Map(runbooks.map((r) => [r[0], r]));\n  const panels = new Set(panelIds), dep = new Set(departed), out = new Set();\n  for (const [a, rName, p] of alerts) {\n    if (!rb.has(rName)) out.add(\'B2:\' + a);\n    else { const [, o, e, s] = rb.get(rName); if (!o || !e || s !== \'verify\') out.add(\'B3:\' + a); }\n    if (!panels.has(p)) out.add(\'B4:\' + a);\n  }\n  for (const [pr, t, role, sc] of assignments) {\n    const sub = sc.startsWith(\'/subscriptions/\') && !sc.includes(\'/resourceGroups/\');\n    if (t === \'User\' || dep.has(pr) || sub) out.add(\'B7:\' + pr);\n  }\n  return [...out].sort();\n}\n',
      },
      {
        ten: ['Does not deduplicate B7 findings for repeated principals', 'Không bỏ trùng lỗi B7 khi một principal có nhiều dòng phân quyền xấu'],
        ma: 'function handoverFindings(alerts, runbooks, panelIds, assignments, departed) {\n  const rb = new Map(runbooks.map((r) => [r[0], r]));\n  const panels = new Set(panelIds), dep = new Set(departed), out = [];\n  for (const [a, rName, p] of alerts) {\n    if (!rb.has(rName)) out.push(\'B2:\' + a);\n    else { const [, o, e, s] = rb.get(rName); if (!o || !e || s !== \'verify\') out.push(\'B3:\' + a); }\n    if (!panels.has(p)) out.push(\'B4:\' + a);\n  }\n  for (const [pr, t, role, sc] of assignments) {\n    const sub = sc.startsWith(\'/subscriptions/\') && !sc.includes(\'/resourceGroups/\');\n    if (t === \'User\' || dep.has(pr) || ((role === \'Owner\' || role === \'Contributor\') && sub)) out.push(\'B7:\' + pr);\n  }\n  return out.sort();\n}\n',
      },
    ],
  }),
]);
