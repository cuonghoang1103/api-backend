/** FDE 2.4 — kiểm luật dừng thử nghiệm và đếm câu hỏi lại trong khung 6 giờ. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-2-4-tieu-chi-thanh-cong', '2.4 What counts as success?', [
  bai({
    ten: 'Check the pilot stop rules', kho: 'EASY', phut: 10, ham: 'checkStopRule',
    kieu: '(int[] leaks, int[] wrongPromises, int[] drafts, int[] unchanged) -> string',
    kn: ['threshold check', 'cross-multiplication'],
    en: '<p>Hanh and Dung agreed on two stop rules for Co Trang’s pilot. For each day <em>i</em>, Hanh logged four non-negative integers:</p><ul><li><code>leaks[i]</code>: customers who received another customer’s data on day <em>i</em>.</li><li><code>wrongPromises[i]</code>: wrong delivery promises sent on day <em>i</em>.</li><li><code>drafts[i]</code>: drafts shown to agents on day <em>i</em>.</li><li><code>unchanged[i]</code>: drafts sent without edits on day <em>i</em> (<code>unchanged[i] &lt;= drafts[i]</code>).</li></ul><p>Check the rules in this order:</p><ul><li>Return <code>"STOP_NOW"</code> if on <strong>any single day</strong>, <code>leaks[i] &gt;= 1</code> or <code>wrongPromises[i] &gt;= 2</code>.</li><li>Else if total drafts across all days is at least 1, and fewer than 40% of all drafts were sent unchanged (<code>totalUnchanged * 100 &lt; 40 * totalDrafts</code>), return <code>"STOP_PROJECT"</code>.</li><li>Otherwise, return <code>"CONTINUE"</code>.</li></ul>',
    vi: '<p>Chị Hạnh và anh Dũng đã thống nhất hai luật dừng cho đợt chạy thử ở Cò Trắng. Mỗi ngày <em>i</em>, chị Hạnh ghi lại bốn số nguyên không âm:</p><ul><li><code>leaks[i]</code>: số khách nhận nhầm dữ liệu của khách khác trong ngày <em>i</em>.</li><li><code>wrongPromises[i]</code>: số câu hứa giao sai bị gửi đi trong ngày <em>i</em>.</li><li><code>drafts[i]</code>: tổng số câu nháp hiện cho nhân viên trong ngày <em>i</em>.</li><li><code>unchanged[i]</code>: số câu nháp được gửi đi mà không sửa trong ngày <em>i</em> (<code>unchanged[i] &lt;= drafts[i]</code>).</li></ul><p>Kiểm tra các luật theo đúng thứ tự sau:</p><ul><li>Trả về <code>"STOP_NOW"</code> nếu có <strong>bất kỳ một ngày nào</strong> mà <code>leaks[i] &gt;= 1</code> hoặc <code>wrongPromises[i] &gt;= 2</code>.</li><li>Nếu không, và tổng số câu nháp qua mọi ngày ít nhất là 1 nhưng tỷ lệ gửi không sửa thấp hơn 40% (<code>totalUnchanged * 100 &lt; 40 * totalDrafts</code>), trả về <code>"STOP_PROJECT"</code>.</li><li>Còn lại, trả về <code>"CONTINUE"</code>.</li></ul>',
    yc: [
      ['<code>"STOP_NOW"</code> always takes priority over <code>"STOP_PROJECT"</code>.', '<code>"STOP_NOW"</code> luôn ưu tiên hơn <code>"STOP_PROJECT"</code>.'],
      ['One wrong promise per day on two separate days is NOT <code>"STOP_NOW"</code>; it must be at least 2 on the same day.', 'Mỗi ngày một câu hứa sai ở hai ngày khác nhau KHÔNG phải <code>"STOP_NOW"</code>; phải ít nhất 2 câu trong cùng một ngày.'],
      ['Exactly 40% unchanged (for example 40 of 100) returns <code>"CONTINUE"</code>. Empty logs or 0 total drafts with no leak/promise breach also return <code>"CONTINUE"</code>.', 'Đúng 40% không sửa (ví dụ 40 trên 100) trả về <code>"CONTINUE"</code>. Log rỗng hoặc tổng số nháp bằng 0 mà không vi phạm luật dừng ngay cũng trả về <code>"CONTINUE"</code>.'],
    ],
    goiY: [
      ['Scan all days once: if any day hits <code>leaks[i] &gt;= 1 || wrongPromises[i] &gt;= 2</code>, you can return <code>"STOP_NOW"</code> right away.', 'Duyệt các ngày một lượt: gặp ngày nào có <code>leaks[i] &gt;= 1 || wrongPromises[i] &gt;= 2</code> thì trả <code>"STOP_NOW"</code> ngay.'],
      ['While scanning, sum <code>drafts[i]</code> and <code>unchanged[i]</code> across all days, then check <code>totalDrafts &gt; 0 &amp;&amp; totalUnchanged * 100 &lt; 40 * totalDrafts</code>.', 'Trong cùng lượt duyệt, cộng dồn <code>drafts[i]</code> và <code>unchanged[i]</code> qua mọi ngày, rồi kiểm <code>totalDrafts &gt; 0 &amp;&amp; totalUnchanged * 100 &lt; 40 * totalDrafts</code>.'],
    ],
    loi: [
      ['Summing <code>wrongPromises</code> across all days instead of checking each day separately.', 'Cộng dồn <code>wrongPromises</code> qua mọi ngày thay vì kiểm riêng từng ngày.'],
      ['Averaging daily percentages instead of dividing total unchanged by total drafts: a quiet day with 1/1 hides a busy day with 10/100.', 'Tính trung bình phần trăm từng ngày thay vì lấy tổng không sửa chia tổng nháp: một ngày vắng 1/1 sẽ che mất ngày đông 10/100.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> at 40%, stopping a pilot that met the floor.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> ở mốc 40%, dừng nhầm đợt thử đã đạt ngưỡng.'],
    ],
    gt: [
      'Writing stop rules in code before launch protects both the customer and your team: Hanh knows exactly when to hit pause, and nobody argues over vague feelings after week four.',
      'Viết sẵn luật dừng bằng quy tắc rõ ràng trước khi chạy bảo vệ cả khách lẫn đội bạn: chị Hạnh biết chính xác khi nào bấm dừng, và sau tuần thứ tư không ai phải tranh cãi bằng cảm tính.',
    ],
    tns: [tn('acceptance criteria', 'tiêu chí nghiệm thu'), tn('stop rule', 'luật dừng')],
    dau: "/** Returns \"STOP_NOW\", \"STOP_PROJECT\", or \"CONTINUE\" */\nfunction checkStopRule(leaks, wrongPromises, drafts, unchanged) {\n  // Write your solution here\n  return '';\n}\n",
    giai: "function checkStopRule(leaks, wrongPromises, drafts, unchanged) {\n  let totalDrafts = 0;\n  let totalUnchanged = 0;\n  for (let i = 0; i < leaks.length; i++) {\n    if (leaks[i] >= 1 || wrongPromises[i] >= 2) return 'STOP_NOW';\n    totalDrafts += drafts[i];\n    totalUnchanged += unchanged[i];\n  }\n  if (totalDrafts > 0 && totalUnchanged * 100 < 40 * totalDrafts) return 'STOP_PROJECT';\n  return 'CONTINUE';\n}\n",
    cases: [
      { args: [[0, 0, 0], [0, 1, 1], [30, 40, 30], [20, 25, 22]] },
      { args: [[0, 1, 0], [0, 0, 0], [50, 50, 50], [45, 45, 45]] },
      { args: [[0, 0], [0, 0], [1, 100], [1, 10]] },
      { args: [[], [], [], []], an: true },
      { args: [[0, 0], [1, 2], [50, 50], [5, 5]], an: true },
      { args: [[0, 0], [0, 0], [50, 50], [20, 20]], an: true },
      { args: [[0, 0], [0, 1], [0, 0], [0, 0]], an: true },
    ],
    saiMau: [
      {
        ten: ['Sums wrongPromises across all days instead of per day', 'Cộng dồn wrongPromises qua nhiều ngày thay vì kiểm từng ngày'],
        ma: "function checkStopRule(leaks, wrongPromises, drafts, unchanged) {\n  let wp = 0, td = 0, tu = 0;\n  for (let i = 0; i < leaks.length; i++) {\n    if (leaks[i] >= 1) return 'STOP_NOW';\n    wp += wrongPromises[i]; td += drafts[i]; tu += unchanged[i];\n  }\n  if (wp >= 2) return 'STOP_NOW';\n  if (td > 0 && tu * 100 < 40 * td) return 'STOP_PROJECT';\n  return 'CONTINUE';\n}\n",
      },
      {
        ten: ['Uses <= 40% instead of < 40%', 'Dùng <= 40% thay vì < 40%'],
        ma: "function checkStopRule(leaks, wrongPromises, drafts, unchanged) {\n  let td = 0, tu = 0;\n  for (let i = 0; i < leaks.length; i++) {\n    if (leaks[i] >= 1 || wrongPromises[i] >= 2) return 'STOP_NOW';\n    td += drafts[i]; tu += unchanged[i];\n  }\n  if (td > 0 && tu * 100 <= 40 * td) return 'STOP_PROJECT';\n  return 'CONTINUE';\n}\n",
      },
      {
        ten: ['Averages daily unchanged rates instead of weighting by total drafts', 'Lấy trung bình tỷ lệ từng ngày thay vì tính trên tổng số nháp'],
        ma: "function checkStopRule(leaks, wrongPromises, drafts, unchanged) {\n  let sumPct = 0, active = 0;\n  for (let i = 0; i < leaks.length; i++) {\n    if (leaks[i] >= 1 || wrongPromises[i] >= 2) return 'STOP_NOW';\n    if (drafts[i] > 0) { sumPct += unchanged[i] / drafts[i]; active++; }\n  }\n  if (active > 0 && sumPct / active < 0.4) return 'STOP_PROJECT';\n  return 'CONTINUE';\n}\n",
      },
    ],
  }),
  bai({
    ten: 'Count follow-up questions within six hours', kho: 'MEDIUM', phut: 15, ham: 'countFollowUps',
    kieu: '(string[] customers, int[] minutes, int window) -> int',
    kn: ['grouping', 'sorting', 'guardrail metric'],
    en: '<p>To make sure agents do not game the 15-minute reply target by sending "please wait", Co Trang tracks a guardrail metric: <strong>second questions within <code>window</code> minutes</strong> (for example, 360 minutes = 6 hours).</p><p>You have a ticket log where ticket <em>i</em> was opened by shop <code>customers[i]</code> at timestamp <code>minutes[i]</code> (minutes since Monday 00:00, non-negative). The log is <strong>not guaranteed to be sorted by time</strong>.</p><p>Group tickets by exact customer name and sort each customer’s timestamps from earliest to latest. A ticket counts as a follow-up if the <strong>immediately previous</strong> ticket from the same customer was opened at most <code>window</code> minutes earlier (<code>t[k] - t[k - 1] &lt;= window</code>). Return the total number of follow-up tickets across all customers.</p>',
    vi: '<p>Để tránh việc nhân viên "lách" mục tiêu trả lời trong 15 phút bằng cách gửi câu "chị chờ chút", Cò Trắng theo dõi một con số canh chừng: <strong>hỏi lại trong vòng <code>window</code> phút</strong> (ví dụ 360 phút = 6 giờ).</p><p>Bạn có log phiếu trong đó phiếu thứ <em>i</em> do shop <code>customers[i]</code> mở tại mốc <code>minutes[i]</code> (số phút tính từ 00:00 thứ Hai, không âm). Log <strong>không đảm bảo đã sắp theo thời gian</strong>.</p><p>Gom các phiếu theo đúng tên khách rồi sắp các mốc thời gian của từng khách từ sớm tới muộn. Một phiếu được tính là hỏi lại nếu phiếu <strong>ngay trước đó</strong> của cùng khách đó được mở cách không quá <code>window</code> phút (<code>t[k] - t[k - 1] &lt;= window</code>). Trả về tổng số phiếu hỏi lại của mọi khách.</p>',
    yc: [
      ['<code>customers</code> and <code>minutes</code> have the same length; <code>window &gt;= 0</code>. Empty logs return <code>0</code>.', '<code>customers</code> và <code>minutes</code> có cùng độ dài; <code>window &gt;= 0</code>. Log rỗng trả về <code>0</code>.'],
      ['Two tickets at the exact same minute (gap 0) or separated by exactly <code>window</code> minutes count as a follow-up.', 'Hai phiếu mở cùng một phút (cách 0 phút) hoặc cách đúng <code>window</code> phút đều tính là hỏi lại.'],
      ['Compare each ticket with the immediately previous ticket from that customer, so timestamps <code>[0, 300, 600]</code> with <code>window = 360</code> give <code>2</code> follow-ups.', 'So từng phiếu với phiếu ngay trước đó của cùng khách, nên các mốc <code>[0, 300, 600]</code> với <code>window = 360</code> cho <code>2</code> lượt hỏi lại.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Use a <code>Map</code> from customer name to a list of that customer’s timestamps.', 'Dùng <code>Map</code> ánh xạ từ tên khách sang danh sách các mốc thời gian của khách đó.'],
      ['Sort each customer’s list numerically with <code>(a, b) =&gt; a - b</code> (never plain <code>.sort()</code>!), then count every adjacent pair with <code>ts[k] - ts[k - 1] &lt;= window</code>.', 'Sắp danh sách từng khách theo số với <code>(a, b) =&gt; a - b</code> (đừng dùng <code>.sort()</code> trần!), rồi đếm mọi cặp kề nhau có <code>ts[k] - ts[k - 1] &lt;= window</code>.'],
    ],
    loi: [
      ['Calling <code>ts.sort()</code> with no comparator: JavaScript sorts numbers as text, putting <code>1000</code> before <code>200</code>.', 'Gọi <code>ts.sort()</code> không truyền hàm so sánh: JavaScript sắp số theo kiểu chữ, đặt <code>1000</code> trước <code>200</code>.'],
      ['Assuming the log is already sorted by time and only keeping the last seen timestamp per customer.', 'Tưởng log đã sắp sẵn theo thời gian rồi chỉ giữ mốc gần nhất từng thấy của mỗi khách.'],
      ['Using <code>&lt; window</code> instead of <code>&lt;= window</code>, missing a follow-up right at 360 minutes.', 'Dùng <code>&lt; window</code> thay vì <code>&lt;= window</code>, bỏ sót lượt hỏi lại đúng phút thứ 360.'],
    ],
    gt: [
      'A guardrail metric is only useful if you compute it automatically from the real ticket log every week. Watching follow-ups within six hours catches empty "we are checking" replies immediately.',
      'Con số canh chừng chỉ có ích khi bạn tự động tính nó từ log phiếu thật mỗi tuần. Đếm số lần hỏi lại trong sáu giờ sẽ bắt ngay những câu trả lời đối phó kiểu "bên em đang kiểm tra".',
    ],
    tns: [tn('guardrail metric', 'con số canh chừng'), tn('cobra effect', 'hiệu ứng rắn hổ mang')],
    dau: "/** Returns total follow-up tickets opened within window minutes of the same customer's previous ticket */\nfunction countFollowUps(customers, minutes, window) {\n  // Write your solution here\n  return -1;\n}\n",
    giai: "function countFollowUps(customers, minutes, window) {\n  const byShop = new Map();\n  for (let i = 0; i < customers.length; i++) {\n    const name = customers[i];\n    if (!byShop.has(name)) byShop.set(name, []);\n    byShop.get(name).push(minutes[i]);\n  }\n  let total = 0;\n  for (const ts of byShop.values()) {\n    ts.sort((a, b) => a - b);\n    for (let k = 1; k < ts.length; k++) {\n      if (ts[k] - ts[k - 1] <= window) total++;\n    }\n  }\n  return total;\n}\n",
    cases: [
      { args: [['Shop My pham Vy', 'Shop Phu kien An Khang', 'Shop My pham Vy', 'Shop My pham Vy'], [100, 120, 250, 700], 360] },
      { args: [['Shop My pham Vy', 'Shop My pham Vy', 'Shop My pham Vy'], [600, 0, 300], 360] },
      { args: [['Tiem Sach Nam', 'Tiem Banh Minh'], [10, 20], 360] },
      { args: [[], [], 360], an: true },
      { args: [['Shop My pham Vy', 'Shop My pham Vy', 'Shop My pham Vy'], [1000, 200, 560], 360], an: true },
      { args: [['Shop Phu kien An Khang', 'Shop Phu kien An Khang', 'Shop Phu kien An Khang'], [50, 50, 51], 0], an: true },
      { args: [['Shop My pham Vy', 'Shop My pham Vy', 'Shop Phu kien An Khang', 'Shop Phu kien An Khang'], [500, 100, 460, 100], 360], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses default lexicographic .sort() on numbers', 'Dùng .sort() mặc định sắp số theo kiểu chữ'],
        ma: "function countFollowUps(customers, minutes, window) {\n  const byShop = new Map();\n  for (let i = 0; i < customers.length; i++) {\n    if (!byShop.has(customers[i])) byShop.set(customers[i], []);\n    byShop.get(customers[i]).push(minutes[i]);\n  }\n  let total = 0;\n  for (const ts of byShop.values()) {\n    ts.sort();\n    for (let k = 1; k < ts.length; k++) if (ts[k] - ts[k - 1] <= window) total++;\n  }\n  return total;\n}\n",
      },
      {
        ten: ['Assumes input is already sorted by time', 'Giả định đầu vào đã sắp sẵn theo thời gian'],
        ma: "function countFollowUps(customers, minutes, window) {\n  const last = new Map();\n  let total = 0;\n  for (let i = 0; i < customers.length; i++) {\n    if (last.has(customers[i]) && minutes[i] - last.get(customers[i]) <= window) total++;\n    last.set(customers[i], minutes[i]);\n  }\n  return total;\n}\n",
      },
      {
        ten: ['Uses < window instead of <= window', 'Dùng < window thay vì <= window'],
        ma: "function countFollowUps(customers, minutes, window) {\n  const byShop = new Map();\n  for (let i = 0; i < customers.length; i++) {\n    if (!byShop.has(customers[i])) byShop.set(customers[i], []);\n    byShop.get(customers[i]).push(minutes[i]);\n  }\n  let total = 0;\n  for (const ts of byShop.values()) {\n    ts.sort((a, b) => a - b);\n    for (let k = 1; k < ts.length; k++) if (ts[k] - ts[k - 1] < window) total++;\n  }\n  return total;\n}\n",
      },
    ],
  }),
]);
