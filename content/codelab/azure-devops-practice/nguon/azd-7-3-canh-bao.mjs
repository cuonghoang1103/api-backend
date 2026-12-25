/** Azure DevOps 7.3 — định tuyến và loại trùng webhook cảnh báo, mô phỏng metric alert stateful tự giải quyết. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-7-3-canh-bao', '7.3 Alerts, action groups and a first runbook', [
  bai({
    ten: 'Route and deduplicate alert webhooks',
    kho: 'EASY',
    phut: 10,
    ham: 'routeAlertWebhooks',
    kieu: '(string[][] events) -> string[]',
    kn: ['deduplication', 'hash set', 'alert routing'],
    en: '<p>LabFlow’s Azure Monitor action group sends webhook notifications to an on-call handler whenever <code>alert-labflow-5xx</code> or another rule changes state. This is a simplified model of a common alert schema webhook receiver: it assumes token and JSON schema checks already passed, and omits durable storage and key expiration.</p><p>Each entry in <code>events</code> is a 4-element array <code>[alertId, firedAt, condition, severity]</code>:</p><ul><li><code>alertId</code>: alert instance identifier (for example, <code>"alert-5xx-01"</code>).</li><li><code>firedAt</code>: UTC timestamp string when the alert fired (for example, <code>"2026-12-10T02:40Z"</code>).</li><li><code>condition</code>: either <code>"Fired"</code> or <code>"Resolved"</code>.</li><li><code>severity</code>: one of <code>"Sev0"</code>, <code>"Sev1"</code>, <code>"Sev2"</code>, <code>"Sev3"</code>, or <code>"Sev4"</code>.</li></ul><p>Process the events in order and return one action string for each event:</p><ul><li><strong>Deduplication</strong>: Azure may retry a webhook delivery. Two events are duplicates if they share the exact same <code>(alertId, firedAt, condition)</code>. Even though real Azure Monitor normally gives each new alert instance its own ID, this model defensively assumes <code>alertId</code> may repeat across incidents, so <code>firedAt</code> is part of the key. If that triple was already seen earlier in <code>events</code>, return <code>"duplicate"</code>.</li><li><strong>Routing</strong> (for non-duplicates): if <code>condition</code> is <code>"Resolved"</code>, return <code>"log_resolved"</code> regardless of severity. Otherwise (<code>"Fired"</code>), return <code>"page_oncall"</code> for <code>"Sev0"</code> or <code>"Sev1"</code>, <code>"post_chat"</code> for <code>"Sev2"</code>, and <code>"log_only"</code> for <code>"Sev3"</code> or <code>"Sev4"</code>.</li></ul>',
    vi: '<p>Action group Azure Monitor của LabFlow gửi thông báo webhook tới dịch vụ xử lý trực ca mỗi khi <code>alert-labflow-5xx</code> hoặc một luật cảnh báo khác đổi trạng thái. Đây là mô hình rút gọn của đầu nhận webhook theo common alert schema: giả định bước kiểm token và kiểm lược đồ JSON đã qua, và bỏ qua kho lưu bền vững cũng như hạn dùng của khoá loại trùng.</p><p>Mỗi phần tử trong <code>events</code> là mảng 4 chuỗi <code>[alertId, firedAt, condition, severity]</code>:</p><ul><li><code>alertId</code>: mã định danh phiên cảnh báo (ví dụ <code>"alert-5xx-01"</code>).</li><li><code>firedAt</code>: chuỗi thời điểm UTC khi cảnh báo kêu (ví dụ <code>"2026-12-10T02:40Z"</code>).</li><li><code>condition</code>: <code>"Fired"</code> hoặc <code>"Resolved"</code>.</li><li><code>severity</code>: một trong <code>"Sev0"</code>, <code>"Sev1"</code>, <code>"Sev2"</code>, <code>"Sev3"</code>, hoặc <code>"Sev4"</code>.</li></ul><p>Xử lý lần lượt từng sự kiện và trả về một chuỗi hành động cho mỗi sự kiện:</p><ul><li><strong>Loại trùng</strong>: Azure có thể gửi lại webhook khi thử lại. Hai sự kiện là trùng nếu có cùng bộ ba <code>(alertId, firedAt, condition)</code>. Dù trên Azure Monitor thật mỗi phiên cảnh báo mới thường có mã riêng, mô hình này giả định phòng thủ rằng <code>alertId</code> có thể lặp lại giữa hai đợt sự cố nên đưa cả <code>firedAt</code> vào khoá. Nếu bộ ba này đã xuất hiện trước đó trong <code>events</code>, trả về <code>"duplicate"</code>.</li><li><strong>Định tuyến</strong> (khi không trùng): nếu <code>condition</code> là <code>"Resolved"</code>, luôn trả về <code>"log_resolved"</code> bất kể mức nghiêm trọng. Ngược lại (<code>"Fired"</code>), trả về <code>"page_oncall"</code> cho <code>"Sev0"</code> hoặc <code>"Sev1"</code>, <code>"post_chat"</code> cho <code>"Sev2"</code>, và <code>"log_only"</code> cho <code>"Sev3"</code> hoặc <code>"Sev4"</code>.</li></ul>',
    yc: [
      ['If <code>events</code> is empty, return <code>[]</code>.', 'Nếu <code>events</code> rỗng, trả về <code>[]</code>.'],
      ['All fields are non-empty strings that do not contain <code>"|"</code>.', 'Mọi trường đều là chuỗi khác rỗng và không chứa ký tự <code>"|"</code>.'],
      ['This model defensively assumes <code>alertId</code> may repeat across incidents, so include <code>firedAt</code> in the deduplication key (and include <code>condition</code> so <code>"Resolved"</code> is not treated as a duplicate of <code>"Fired"</code>).', 'Bài này giả định phòng thủ rằng <code>alertId</code> có thể lặp lại giữa hai đợt, nên khoá loại trùng phải gồm cả <code>firedAt</code> (và gồm <code>condition</code> để <code>"Resolved"</code> không bị coi là trùng với <code>"Fired"</code>).'],
      ['Do not mutate the input array.', 'Không sửa mảng đầu vào.'],
    ],
    goiY: [
      ['Keep a <code>Set</code> of strings formatted as <code>alertId + "|" + firedAt + "|" + condition</code> to track events you have already handled.', 'Dùng một <code>Set</code> chứa chuỗi dạng <code>alertId + "|" + firedAt + "|" + condition</code> để nhớ các sự kiện đã xử lý.'],
      ['Check for duplicates first, then check <code>condition === "Resolved"</code> before inspecting <code>severity</code>.', 'Kiểm trùng trước, rồi kiểm <code>condition === "Resolved"</code> trước khi xét <code>severity</code>.'],
    ],
    loi: [
      ['Building the deduplication key without <code>firedAt</code>, which breaks the model’s defensive key rule and silently drops a later incident when an input repeats <code>alertId</code>.', 'Tạo khoá loại trùng mà bỏ qua <code>firedAt</code>, trái giả định phòng thủ của mô hình và làm bỏ sót đợt sự cố sau khi đầu vào có <code>alertId</code> lặp lại.'],
      ['Building the deduplication key from <code>alertId</code> alone, which drops the <code>"Resolved"</code> event right after <code>"Fired"</code>.', 'Chỉ dùng <code>alertId</code> làm khoá loại trùng, làm rơi mất sự kiện <code>"Resolved"</code> ngay sau <code>"Fired"</code>.'],
      ['Routing by <code>severity</code> before checking <code>condition === "Resolved"</code>, which wakes up the on-call engineer when an incident recovers.', 'Định tuyến theo <code>severity</code> trước khi kiểm <code>condition === "Resolved"</code>, khiến người trực bị đánh thức khi sự cố đã hồi phục.'],
    ],
    gt: [
      'You use this pattern whenever you wire an Azure Monitor action group to Slack, PagerDuty, or a custom webhook so retries never double-page and recoveries stay quiet.',
      'Bạn dùng mẫu này mỗi khi nối action group của Azure Monitor với kênh chat, hệ thống gọi trực hay webhook riêng để lần gửi lại không gọi hai lần và lúc hồi phục không đánh thức ai.',
    ],
    tns: [
      tn('action group', 'nhóm hành động'),
      tn('common alert schema', 'lược đồ cảnh báo chung'),
      tn('deduplication', 'loại trùng'),
    ],
    dau: '/** events[i] = [alertId, firedAt, condition, severity]. Returns routing action per event */\nfunction routeAlertWebhooks(events) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function routeAlertWebhooks(events) {\n  const seen = new Set();\n  const out = [];\n  for (let i = 0; i < events.length; i++) {\n    const [alertId, firedAt, condition, severity] = events[i];\n    const key = alertId + \'|\' + firedAt + \'|\' + condition;\n    if (seen.has(key)) {\n      out.push(\'duplicate\');\n      continue;\n    }\n    seen.add(key);\n    if (condition === \'Resolved\') {\n      out.push(\'log_resolved\');\n    } else if (severity === \'Sev0\' || severity === \'Sev1\') {\n      out.push(\'page_oncall\');\n    } else if (severity === \'Sev2\') {\n      out.push(\'post_chat\');\n    } else {\n      out.push(\'log_only\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [[
          ['alert-5xx-01', '2026-12-10T02:40Z', 'Fired', 'Sev1'],
          ['alert-5xx-01', '2026-12-10T02:40Z', 'Fired', 'Sev1'],
          ['alert-5xx-01', '2026-12-10T02:40Z', 'Resolved', 'Sev1'],
          ['alert-lat-02', '2026-12-10T02:45Z', 'Fired', 'Sev3'],
        ]],
      },
      {
        args: [[
          ['alert-5xx-01', '2026-12-10T09:12Z', 'Fired', 'Sev0'],
          ['alert-cpu-01', '2026-12-10T09:15Z', 'Fired', 'Sev2'],
          ['alert-mem-01', '2026-12-10T09:20Z', 'Fired', 'Sev4'],
        ]],
      },
      {
        args: [[
          ['alert-5xx-01', '2026-12-10T09:12Z', 'Fired', 'Sev1'],
          ['alert-5xx-01', '2026-12-10T09:12Z', 'Resolved', 'Sev1'],
          ['alert-5xx-01', '2026-12-10T11:05Z', 'Fired', 'Sev1'],
        ]],
      },
      { args: [[]], an: true },
      {
        args: [[
          ['alert-5xx-01', '2026-12-10T02:40Z', 'Resolved', 'Sev0'],
          ['alert-5xx-01', '2026-12-10T02:40Z', 'Resolved', 'Sev0'],
        ]],
        an: true,
      },
      {
        args: [[
          ['alert-db-01', '2026-12-10T03:00Z', 'Fired', 'Sev2'],
          ['alert-db-01', '2026-12-10T03:00Z', 'Fired', 'Sev1'],
          ['alert-db-01', '2026-12-10T03:00Z', 'Resolved', 'Sev2'],
          ['alert-db-01', '2026-12-10T04:00Z', 'Fired', 'Sev3'],
          ['alert-db-01', '2026-12-10T04:00Z', 'Resolved', 'Sev4'],
        ]],
        an: true,
      },
      {
        args: [[
          ['alert-a', '2026-12-10T01:00Z', 'Fired', 'Sev4'],
          ['alert-b', '2026-12-10T01:00Z', 'Fired', 'Sev0'],
          ['alert-a', '2026-12-10T01:00Z', 'Fired', 'Sev4'],
          ['alert-b', '2026-12-10T01:00Z', 'Resolved', 'Sev0'],
        ]],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Omits firedAt from deduplication key', 'Bỏ qua firedAt trong khoá loại trùng'],
        ma: 'function routeAlertWebhooks(events) {\n  const seen = new Set();\n  const out = [];\n  for (const [id, , cond, sev] of events) {\n    const key = id + \'|\' + cond;\n    if (seen.has(key)) { out.push(\'duplicate\'); continue; }\n    seen.add(key);\n    if (cond === \'Resolved\') out.push(\'log_resolved\');\n    else if (sev === \'Sev0\' || sev === \'Sev1\') out.push(\'page_oncall\');\n    else if (sev === \'Sev2\') out.push(\'post_chat\');\n    else out.push(\'log_only\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Omits condition from deduplication key', 'Bỏ qua condition trong khoá loại trùng'],
        ma: 'function routeAlertWebhooks(events) {\n  const seen = new Set();\n  const out = [];\n  for (const [id, firedAt, cond, sev] of events) {\n    const key = id + \'|\' + firedAt;\n    if (seen.has(key)) { out.push(\'duplicate\'); continue; }\n    seen.add(key);\n    if (cond === \'Resolved\') out.push(\'log_resolved\');\n    else if (sev === \'Sev0\' || sev === \'Sev1\') out.push(\'page_oncall\');\n    else if (sev === \'Sev2\') out.push(\'post_chat\');\n    else out.push(\'log_only\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Checks severity before checking Resolved', 'Xét severity trước khi kiểm tra Resolved'],
        ma: 'function routeAlertWebhooks(events) {\n  const seen = new Set();\n  const out = [];\n  for (const [id, firedAt, cond, sev] of events) {\n    const key = id + \'|\' + firedAt + \'|\' + cond;\n    if (seen.has(key)) { out.push(\'duplicate\'); continue; }\n    seen.add(key);\n    if (sev === \'Sev0\' || sev === \'Sev1\') out.push(\'page_oncall\');\n    else if (cond === \'Resolved\') out.push(\'log_resolved\');\n    else if (sev === \'Sev2\') out.push(\'post_chat\');\n    else out.push(\'log_only\');\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Simulate a stateful metric alert rule',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'metricAlertEvents',
    kieu: '(int[] http5xx, int windowMins, int freqMins, int threshold, int resolveChecks) -> string[]',
    kn: ['sliding window', 'state machine', 'prefix sum'],
    en: '<p>Before changing <code>alert-labflow-5xx</code> in production, you replay LabFlow’s per-minute <code>Http5xx</code> counts to see how noisy a rule is. This is a simplified model of a stateful Azure Monitor metric alert with auto-mitigate enabled: it captures window size, evaluation frequency, <code>Total &gt; threshold</code>, and the consecutive healthy evaluations required to resolve (3 in real Azure Monitor), while omitting metric ingestion delay, dynamic thresholds, dimensions, and notification rate limits.</p><p>Given <code>http5xx</code> (non-negative 5xx error counts for minutes <code>0, 1, ..., n - 1</code>), integers <code>windowMins &gt;= freqMins &gt;= 1</code> (as in Azure Monitor, evaluation frequency never exceeds the window size), <code>threshold &gt;= 0</code>, and <code>resolveChecks &gt;= 1</code>:</p><ul><li>The alert starts in the <strong>not fired</strong> state with a healthy streak of <code>0</code>.</li><li>The rule evaluates at minute indices <code>i = freqMins - 1, 2 * freqMins - 1, ...</code> while <code>i &lt; http5xx.length</code>.</li><li>At each evaluation index <code>i</code>, compute <code>total</code> as the sum of <code>http5xx[j]</code> for <code>j</code> from <code>max(0, i - windowMins + 1)</code> through <code>i</code> inclusive. The condition breaches when <code>total &gt; threshold</code>.</li><li>If currently <strong>not fired</strong> and <code>total &gt; threshold</code>: switch to <strong>fired</strong>, set healthy streak to <code>0</code>, and append <code>"Fired@" + i</code>.</li><li>If currently <strong>fired</strong>: if <code>total &gt; threshold</code>, stay fired and reset healthy streak to <code>0</code> (do not emit another <code>"Fired"</code>). If <code>total &lt;= threshold</code>, add <code>1</code> to the healthy streak; once the streak reaches <code>resolveChecks</code>, switch to <strong>not fired</strong>, reset the streak to <code>0</code>, and append <code>"Resolved@" + i</code>.</li></ul><p>Return all state transition strings in chronological order.</p>',
    vi: '<p>Trước khi đổi cấu hình <code>alert-labflow-5xx</code> trên production, bạn chạy lại chuỗi số lỗi <code>Http5xx</code> theo từng phút của LabFlow để xem luật có bị ồn không. Đây là mô hình rút gọn của cảnh báo metric stateful trên Azure Monitor có bật tự giải quyết: mô hình giữ đúng cửa sổ gộp, tần suất chấm, điều kiện <code>Total &gt; threshold</code> và số lần chấm bình thường liên tiếp cần có để hồi phục (3 lần trên Azure Monitor thật), và bỏ qua độ trễ thu thập số liệu, ngưỡng động, chiều và giới hạn tần suất thông báo.</p><p>Cho mảng <code>http5xx</code> (số lỗi 5xx không âm ở các phút <code>0, 1, ..., n - 1</code>), các số nguyên <code>windowMins &gt;= freqMins &gt;= 1</code> (giống Azure Monitor thật, tần suất chấm không vượt quá cửa sổ gộp), <code>threshold &gt;= 0</code> và <code>resolveChecks &gt;= 1</code>:</p><ul><li>Cảnh báo bắt đầu ở trạng thái <strong>chưa kêu</strong> với chuỗi chấm bình thường bằng <code>0</code>.</li><li>Luật chấm tại các chỉ số phút <code>i = freqMins - 1, 2 * freqMins - 1, ...</code> chừng nào <code>i &lt; http5xx.length</code>.</li><li>Tại mỗi lần chấm <code>i</code>, tính <code>total</code> là tổng <code>http5xx[j]</code> với <code>j</code> từ <code>max(0, i - windowMins + 1)</code> tới <code>i</code> (tính cả hai đầu). Điều kiện bị vi phạm khi <code>total &gt; threshold</code>.</li><li>Nếu đang <strong>chưa kêu</strong> và <code>total &gt; threshold</code>: chuyển sang <strong>đang kêu</strong>, đặt chuỗi bình thường về <code>0</code> và ghi <code>"Fired@" + i</code>.</li><li>Nếu <strong>đang kêu</strong>: nếu <code>total &gt; threshold</code>, giữ nguyên trạng thái đang kêu và đặt lại chuỗi bình thường về <code>0</code> (không ghi thêm <code>"Fired"</code>). Nếu <code>total &lt;= threshold</code>, tăng chuỗi bình thường lên <code>1</code>; khi chuỗi đạt <code>resolveChecks</code>, chuyển về <strong>chưa kêu</strong>, đặt lại chuỗi về <code>0</code> và ghi <code>"Resolved@" + i</code>.</li></ul><p>Trả về danh sách các chuỗi chuyển trạng thái theo thứ tự thời gian.</p>',
    yc: [
      ['If <code>http5xx</code> is empty or shorter than <code>freqMins</code>, no evaluation runs; return <code>[]</code>.', 'Nếu <code>http5xx</code> rỗng hoặc ngắn hơn <code>freqMins</code>, không có lần chấm nào; trả về <code>[]</code>.'],
      ['The breach check is strictly greater than: <code>total === threshold</code> does <strong>not</strong> breach.', 'Điều kiện vi phạm là lớn hơn hẳn: <code>total === threshold</code> <strong>không</strong> vi phạm.'],
      ['If the alert is still fired when the array ends (fewer than <code>resolveChecks</code> consecutive healthy checks at the end), do not emit a trailing <code>"Resolved"</code>.', 'Nếu cảnh báo vẫn đang kêu khi hết mảng (cuối mảng có ít hơn <code>resolveChecks</code> lần bình thường liên tiếp), không ghi thêm <code>"Resolved"</code>.'],
      ['Do not mutate <code>http5xx</code>.', 'Không sửa mảng <code>http5xx</code>.'],
    ],
    goiY: [
      ['Build a prefix-sum array <code>pref</code> of length <code>n + 1</code> so the sum over <code>[start, i]</code> is <code>pref[i + 1] - pref[start]</code>.', 'Dựng mảng tổng tiền tố <code>pref</code> dài <code>n + 1</code> để tổng đoạn <code>[start, i]</code> là <code>pref[i + 1] - pref[start]</code>.'],
      ['Track two variables: <code>fired</code> (boolean) and <code>healthy</code> (integer count of consecutive non-breaching evaluations while fired).', 'Theo dõi hai biến: <code>fired</code> (boolean) và <code>healthy</code> (số lần chấm không vi phạm liên tiếp khi đang kêu).'],
      ['When <code>fired</code> is <code>true</code> and a new breach occurs, reset <code>healthy = 0</code> without emitting another <code>"Fired"</code>.', 'Khi <code>fired</code> đang là <code>true</code> mà lại vi phạm, đặt lại <code>healthy = 0</code> và không phát thêm <code>"Fired"</code>.'],
    ],
    loi: [
      ['Resolving on the first non-breaching check instead of waiting for <code>resolveChecks</code> consecutive healthy checks.', 'Cho hồi phục ngay ở lần bình thường đầu tiên thay vì đợi đủ <code>resolveChecks</code> lần liên tiếp.'],
      ['Forgetting to reset <code>healthy</code> back to <code>0</code> when a breach interrupts recovery, which counts non-consecutive healthy checks.', 'Quên đặt lại <code>healthy</code> về <code>0</code> khi có lần vi phạm chen ngang lúc đang hồi phục, làm cộng dồn các lần không liên tiếp.'],
      ['Using <code>total &gt;= threshold</code> instead of <code>total &gt; threshold</code>, or emitting <code>"Fired"</code> on every breaching check instead of only on state transitions.', 'Dùng <code>total &gt;= threshold</code> thay vì <code>total &gt; threshold</code>, hoặc phát <code>"Fired"</code> ở mọi lần vi phạm thay vì chỉ khi đổi trạng thái.'],
    ],
    gt: [
      'Replaying historical minute-by-minute error counts lets you compare window size and evaluation frequency before touching production alerts, so you cut false pages without delaying incident recovery notices.',
      'Chạy lại số liệu lỗi từng phút trong lịch sử giúp bạn so các cặp cửa sổ và tần suất trước khi sửa cảnh báo thật, giảm báo động giả mà không làm tin hồi phục đến quá muộn.',
    ],
    tns: [
      tn('window size', 'cửa sổ gộp số liệu'),
      tn('evaluation frequency', 'tần suất chấm'),
      tn('auto-mitigate', 'tự giải quyết'),
    ],
    dau: '/** Returns stateful "Fired@i" / "Resolved@i" transitions for a metric alert rule */\nfunction metricAlertEvents(http5xx, windowMins, freqMins, threshold, resolveChecks) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function metricAlertEvents(http5xx, windowMins, freqMins, threshold, resolveChecks) {\n  const n = http5xx.length;\n  if (n < freqMins) return [];\n  const pref = new Array(n + 1).fill(0);\n  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + http5xx[i];\n  const out = [];\n  let fired = false;\n  let healthy = 0;\n  for (let i = freqMins - 1; i < n; i += freqMins) {\n    const start = Math.max(0, i - windowMins + 1);\n    const total = pref[i + 1] - pref[start];\n    const breach = total > threshold;\n    if (!fired) {\n      if (breach) {\n        fired = true;\n        healthy = 0;\n        out.push(\'Fired@\' + i);\n      }\n    } else if (breach) {\n      healthy = 0;\n    } else {\n      healthy++;\n      if (healthy >= resolveChecks) {\n        fired = false;\n        healthy = 0;\n        out.push(\'Resolved@\' + i);\n      }\n    }\n  }\n  return out;\n}\n',
    cases: [
      { args: [[0, 1, 6, 0, 0, 0, 0, 0], 2, 1, 5, 3] },
      { args: [[0, 0, 6, 0, 0, 6, 0, 0, 0], 1, 1, 5, 3] },
      { args: [[1, 2, 3, 0, 0, 0], 3, 2, 5, 1] },
      { args: [[], 5, 1, 5, 3], an: true },
      { args: [[10, 10], 5, 3, 5, 3], an: true },
      { args: [[5, 0, 5, 0, 6, 0, 0], 1, 1, 5, 3], an: true },
      { args: [[0, 8, 0, 0, 0, 0, 7, 0, 0, 0], 2, 1, 5, 2], an: true },
      { args: [[0, 0, 6, 0, 0, 6, 0, 0, 0, 0, 0, 0], 3, 3, 5, 2], an: true },
    ],
    saiMau: [
      {
        ten: ['Resolves on the first healthy check and ignores resolveChecks', 'Cho hồi phục ngay lần bình thường đầu tiên, bỏ qua resolveChecks'],
        ma: 'function metricAlertEvents(http5xx, windowMins, freqMins, threshold, resolveChecks) {\n  const out = [];\n  let fired = false;\n  for (let i = freqMins - 1; i < http5xx.length; i += freqMins) {\n    let total = 0;\n    for (let j = Math.max(0, i - windowMins + 1); j <= i; j++) total += http5xx[j];\n    if (!fired && total > threshold) { fired = true; out.push(\'Fired@\' + i); }\n    else if (fired && total <= threshold) { fired = false; out.push(\'Resolved@\' + i); }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Does not reset healthy streak on a new breach during recovery', 'Không đặt lại chuỗi bình thường khi có lần vi phạm chen ngang'],
        ma: 'function metricAlertEvents(http5xx, windowMins, freqMins, threshold, resolveChecks) {\n  const out = [];\n  let fired = false;\n  let healthy = 0;\n  for (let i = freqMins - 1; i < http5xx.length; i += freqMins) {\n    let total = 0;\n    for (let j = Math.max(0, i - windowMins + 1); j <= i; j++) total += http5xx[j];\n    if (!fired) {\n      if (total > threshold) { fired = true; healthy = 0; out.push(\'Fired@\' + i); }\n    } else if (total <= threshold) {\n      healthy++;\n      if (healthy >= resolveChecks) { fired = false; healthy = 0; out.push(\'Resolved@\' + i); }\n    }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses >= threshold instead of > threshold', 'Dùng >= threshold thay vì > threshold'],
        ma: 'function metricAlertEvents(http5xx, windowMins, freqMins, threshold, resolveChecks) {\n  const out = [];\n  let fired = false;\n  let healthy = 0;\n  for (let i = freqMins - 1; i < http5xx.length; i += freqMins) {\n    let total = 0;\n    for (let j = Math.max(0, i - windowMins + 1); j <= i; j++) total += http5xx[j];\n    const breach = total >= threshold;\n    if (!fired) {\n      if (breach) { fired = true; healthy = 0; out.push(\'Fired@\' + i); }\n    } else if (breach) {\n      healthy = 0;\n    } else {\n      healthy++;\n      if (healthy >= resolveChecks) { fired = false; healthy = 0; out.push(\'Resolved@\' + i); }\n    }\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
