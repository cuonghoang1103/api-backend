/** FDE 1.5 — đo mức ban đầu: phát hiện cột giờ bị dồn một khung và đếm phiếu khách phải hỏi lại. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-1-5-do-muc-hien-tai', '1.5 Measure today first', [
  bai({
    ten: 'Does one hour hide a closing habit?', kho: 'EASY', phut: 10, ham: 'suspiciousHour', kieu: '(int[] hours, int minSharePct) -> int', kn: ['counting', 'integer math'],
    en: '<p>At Co Trang, 72% of closed tickets were closed between 17:00 and 17:59 because the team clears the queue before going home. Before you trust a time column, check whether one hour holds too large a share. Given <code>hours</code> (each entry is an hour from 0 to 23) and an integer threshold <code>minSharePct</code> (from 1 to 100), find the hour with the most entries. If its share is <strong>at least</strong> <code>minSharePct</code>% of all entries, return that hour; otherwise return <code>-1</code>.</p>',
    vi: '<p>Ở Cò Trắng, 72% số phiếu đã đóng rơi vào khung 17 giờ vì cả nhóm dọn hộp phiếu một lượt trước khi về. Trước khi tin một cột thời gian, hãy kiểm xem có giờ nào gom phần quá lớn không. Cho mảng <code>hours</code> (mỗi phần tử là một giờ từ 0 tới 23) và ngưỡng phần trăm nguyên <code>minSharePct</code> (từ 1 tới 100), tìm giờ xuất hiện nhiều nhất. Nếu tỉ lệ của giờ đó đạt <strong>ít nhất</strong> <code>minSharePct</code>% trên tổng số dòng, trả về giờ đó; ngược lại trả về <code>-1</code>.</p>',
    yc: [
      ['If <code>hours</code> is empty, return <code>-1</code>.', 'Nếu <code>hours</code> rỗng, trả về <code>-1</code>.'],
      ['If two or more hours tie for the highest count, choose the <strong>earliest</strong> (smallest) hour.', 'Nếu nhiều giờ có cùng số lượt cao nhất, chọn giờ <strong>sớm nhất</strong> (nhỏ nhất).'],
      ['Use exact integer math without rounding: count <code>c</code> out of <code>n</code> meets <code>minSharePct</code>% if and only if <code>c × 100 &gt;= n × minSharePct</code>.', 'So sánh nguyên chính xác, không làm tròn: số đếm <code>c</code> trên tổng <code>n</code> đạt <code>minSharePct</code>% khi và chỉ khi <code>c × 100 &gt;= n × minSharePct</code>.'],
    ],
    goiY: [
      ['Use an array of 24 counters (0 through 23) to count how many tickets fall into each hour.', 'Dùng một mảng 24 bộ đếm (từ 0 tới 23) để đếm số phiếu rơi vào từng giờ.'],
      ['Scan hours from 0 to 23 and update the best hour only when <code>counts[h] &gt; bestCount</code> so ties stay with the earlier hour.', 'Quét từ 0 tới 23 và chỉ cập nhật khi <code>counts[h] &gt; bestCount</code> để khi bằng nhau thì giữ giờ sớm hơn.'],
      ['Check the threshold with cross-multiplication: <code>bestCount * 100 &gt;= hours.length * minSharePct</code>.', 'Kiểm ngưỡng bằng cách nhân chéo: <code>bestCount * 100 &gt;= hours.length * minSharePct</code>.'],
    ],
    loi: [
      ['Rounding percentages with <code>Math.round</code>: 2 out of 3 is 66.67%, which rounds up to 67% even though it is below 67%.', 'Làm tròn phần trăm bằng <code>Math.round</code>: 2 trên 3 là 66,67%, bị làm tròn lên 67% dù thật ra nhỏ hơn 67%.'],
      ['Using <code>&gt;=</code> while scanning hours 0..23, which returns the latest tied hour instead of the earliest.', 'Dùng <code>&gt;=</code> khi quét giờ 0..23, trả về giờ muộn nhất thay vì sớm nhất khi bằng nhau.'],
      ['Returning <code>0</code> instead of <code>-1</code> when no hour qualifies, or confusing hour <code>0</code> with "none".', 'Trả về <code>0</code> thay vì <code>-1</code> khi không có giờ nào đạt, hoặc nhầm giờ <code>0</code> với "không có".'],
    ],
    gt: [
      'Before building a baseline from a timestamp column, inspect its hourly bars. A single tall spike usually marks an end-of-day cleanup habit or a nightly batch job, not when problems were actually solved.',
      'Trước khi dựng mức ban đầu từ một cột thời gian, hãy xem cột giờ của nó. Một cột cao vọt thường là dấu của thói quen dọn phiếu cuối ngày hoặc tác vụ chạy đêm, chứ không phải lúc việc thật sự xong.',
    ],
    tns: [tn('baseline', 'mức ban đầu'), tn('hourly distribution', 'phân bố theo giờ')],
    dau: '/** hours: integers 0..23. Returns earliest peak hour if its share >= minSharePct%, else -1 */\nfunction suspiciousHour(hours, minSharePct) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function suspiciousHour(hours, minSharePct) {\n  if (hours.length === 0) return -1;\n  const counts = new Array(24).fill(0);\n  for (let i = 0; i < hours.length; i++) counts[hours[i]]++;\n  let bestHour = 0;\n  let bestCount = counts[0];\n  for (let h = 1; h < 24; h++) {\n    if (counts[h] > bestCount) {\n      bestCount = counts[h];\n      bestHour = h;\n    }\n  }\n  return bestCount * 100 >= hours.length * minSharePct ? bestHour : -1;\n}\n',
    cases: [
      { args: [[9, 10, 17, 17, 17, 17, 17], 50] },
      { args: [[9, 10, 11, 14, 15, 16], 30] },
      { args: [[12, 17, 12, 17], 50] },
      { args: [[], 50], an: true },
      { args: [[17, 17, 9], 67], an: true },
      { args: [[0, 0, 0], 100], an: true },
      { args: [[17, 10, 17, 10, 17, 10], 50], an: true },
    ],
    saiMau: [
      {
        ten: ['Rounds percentage with Math.round', 'Làm tròn phần trăm bằng Math.round'],
        ma: 'function suspiciousHour(hours, minSharePct) {\n  if (hours.length === 0) return -1;\n  const counts = new Array(24).fill(0);\n  for (const h of hours) counts[h]++;\n  let bestHour = 0, bestCount = counts[0];\n  for (let h = 1; h < 24; h++) if (counts[h] > bestCount) { bestCount = counts[h]; bestHour = h; }\n  return Math.round((bestCount * 100) / hours.length) >= minSharePct ? bestHour : -1;\n}\n',
      },
      {
        ten: ['Uses >= when scanning hours so later hour wins ties', 'Dùng >= khi quét giờ khiến giờ sau thắng khi bằng nhau'],
        ma: 'function suspiciousHour(hours, minSharePct) {\n  if (hours.length === 0) return -1;\n  const counts = new Array(24).fill(0);\n  for (const h of hours) counts[h]++;\n  let bestHour = 0, bestCount = counts[0];\n  for (let h = 1; h < 24; h++) if (counts[h] >= bestCount) { bestCount = counts[h]; bestHour = h; }\n  return bestCount * 100 >= hours.length * minSharePct ? bestHour : -1;\n}\n',
      },
      {
        ten: ['Uses > instead of >= on the share threshold', 'Dùng > thay vì >= ở ngưỡng phần trăm'],
        ma: 'function suspiciousHour(hours, minSharePct) {\n  if (hours.length === 0) return -1;\n  const counts = new Array(24).fill(0);\n  for (const h of hours) counts[h]++;\n  let bestHour = 0, bestCount = counts[0];\n  for (let h = 1; h < 24; h++) if (counts[h] > bestCount) { bestCount = counts[h]; bestHour = h; }\n  return bestCount * 100 > hours.length * minSharePct ? bestHour : -1;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'How many customers had to ask again?', kho: 'MEDIUM', phut: 14, ham: 'repeatQuestions', kieu: '(string[] orders, int[] openedAt, int windowMins) -> int', kn: ['grouping', 'sorting', 'time windows'],
    en: '<p>To measure how often Co Trang customers have to follow up, you count repeat tickets about the same order within a short window (for example, 6 hours = 360 minutes). Given parallel lists <code>orders</code> (order code, or <code>""</code> if missing) and <code>openedAt</code> (minute each ticket opened), plus a non-negative integer <code>windowMins</code>, count how many tickets are <strong>repeat questions</strong>. Ticket <em>i</em> is a repeat question if <code>orders[i]</code> is not empty and there is an earlier ticket <em>j</em> for the same order — meaning <code>openedAt[j] &lt; openedAt[i]</code>, or <code>openedAt[j] === openedAt[i]</code> with <code>j &lt; i</code> — such that <code>openedAt[i] - openedAt[j] &lt;= windowMins</code>.</p>',
    vi: '<p>Để đo xem khách ở Cò Trắng phải hỏi lại nhiều tới đâu, bạn đếm những phiếu hỏi lặp về cùng một đơn trong một khoảng thời gian ngắn (ví dụ 6 giờ = 360 phút). Cho hai mảng song song <code>orders</code> (mã đơn, hoặc <code>""</code> nếu để trống) và <code>openedAt</code> (phút mở từng phiếu), cùng số nguyên không âm <code>windowMins</code>, hãy đếm có bao nhiêu phiếu là <strong>phiếu hỏi lại</strong>. Phiếu <em>i</em> là phiếu hỏi lại nếu <code>orders[i]</code> khác rỗng và tồn tại một phiếu trước đó <em>j</em> của cùng đơn — tức <code>openedAt[j] &lt; openedAt[i]</code>, hoặc <code>openedAt[j] === openedAt[i]</code> với <code>j &lt; i</code> — sao cho <code>openedAt[i] - openedAt[j] &lt;= windowMins</code>.</p>',
    yc: [
      ['Return <code>0</code> if <code>orders</code> is empty.', 'Trả về <code>0</code> nếu <code>orders</code> rỗng.'],
      ['Ignore tickets whose order code is <code>""</code>.', 'Bỏ qua các phiếu có mã đơn là <code>""</code>.'],
      ['<code>openedAt</code> is <strong>not</strong> guaranteed to be sorted, and timestamps are non-negative integers.', '<code>openedAt</code> <strong>không</strong> chắc đã sắp theo thời gian, và mọi mốc phút đều là số nguyên không âm.'],
      ['Compare against the most recent earlier ticket for that order: with tickets at 100, 200, and 500 and <code>windowMins = 360</code>, both 200 and 500 count as repeats.', 'So với phiếu gần nhất trước đó của cùng đơn: nếu có các phiếu ở phút 100, 200 và 500 với <code>windowMins = 360</code>, cả 200 lẫn 500 đều tính là hỏi lại.'],
    ],
    goiY: [
      ['Group the <code>openedAt</code> times by non-empty order code.', 'Gom các mốc <code>openedAt</code> theo từng mã đơn khác rỗng.'],
      ['Sort each order’s times numerically with <code>(a, b) =&gt; a - b</code>. Ticket <code>k &gt;= 1</code> has an earlier ticket within <code>windowMins</code> if and only if <code>times[k] - times[k - 1] &lt;= windowMins</code>.', 'Sắp các mốc của từng đơn tăng dần bằng <code>(a, b) =&gt; a - b</code>. Phiếu thứ <code>k &gt;= 1</code> có phiếu trước đó trong vòng <code>windowMins</code> khi và chỉ khi <code>times[k] - times[k - 1] &lt;= windowMins</code>.'],
    ],
    loi: [
      ['Comparing every ticket only to the first ticket of that order instead of the latest earlier one.', 'Chỉ so mọi phiếu với phiếu đầu tiên của đơn đó thay vì phiếu gần nhất trước nó.'],
      ['Counting blank order codes <code>""</code> as repeats of each other.', 'Đếm các phiếu trống mã <code>""</code> như thể chúng cùng một đơn.'],
      ['Assuming <code>openedAt</code> is already sorted, or using <code>&lt;</code> instead of <code>&lt;=</code> on <code>windowMins</code>.', 'Tưởng <code>openedAt</code> đã sắp sẵn, hoặc dùng <code>&lt;</code> thay vì <code>&lt;=</code> với <code>windowMins</code>.'],
    ],
    gt: [
      'Repeat questions show whether the first answer actually helped. Reporting this count together with the share of blank order codes ("at least 81") tells the customer both what you proved and which way the truth leans.',
      'Số phiếu hỏi lại cho biết câu trả lời đầu có thật sự giúp được khách không. Báo con số này kèm tỉ lệ phiếu thiếu mã ("ít nhất 81") giúp khách thấy cả điều bạn chứng minh được lẫn hướng lệch của thực tế.',
    ],
    tns: [tn('lower bound', 'cận dưới'), tn('follow-up ticket', 'phiếu hỏi lại')],
    dau: '/** Counts non-empty-order tickets with an earlier same-order ticket within windowMins (inclusive) */\nfunction repeatQuestions(orders, openedAt, windowMins) {\n  // Write your solution here\n  return 0;\n}\n',
    giai: 'function repeatQuestions(orders, openedAt, windowMins) {\n  const byOrder = new Map();\n  for (let i = 0; i < orders.length; i++) {\n    if (orders[i] === \'\') continue;\n    if (!byOrder.has(orders[i])) byOrder.set(orders[i], []);\n    byOrder.get(orders[i]).push(openedAt[i]);\n  }\n  let repeats = 0;\n  for (const times of byOrder.values()) {\n    times.sort((a, b) => a - b);\n    for (let k = 1; k < times.length; k++) {\n      if (times[k] - times[k - 1] <= windowMins) repeats++;\n    }\n  }\n  return repeats;\n}\n',
    cases: [
      { args: [['CT118002', 'CT118004', 'CT118002', 'CT118002'], [60, 70, 180, 480], 360] },
      { args: [['CT118001', '', '', 'CT118001'], [100, 105, 110, 500], 360] },
      { args: [['CT118005', 'CT118005'], [460, 100], 360] },
      { args: [[], [], 360], an: true },
      { args: [['CT118007', 'CT118007', 'CT118007'], [90, 90, 90], 0], an: true },
      { args: [['CT118008', 'CT118008', 'CT118008'], [1000, 90, 1200], 250], an: true },
      { args: [['CT118003', 'CT118003', 'CT118009', 'CT118009', 'CT118003'], [500, 100, 300, 300, 460], 360], an: true },
      { args: [['CT118006', 'CT118006', 'CT118010', 'CT118010', 'CT118010'], [900, 100, 900, 100, 950], 200], an: true },
    ],
    saiMau: [
      {
        ten: ['Compares only to the first ticket per order', 'Chỉ so với phiếu đầu tiên của mỗi đơn'],
        ma: 'function repeatQuestions(orders, openedAt, windowMins) {\n  const byOrder = new Map();\n  for (let i = 0; i < orders.length; i++) {\n    if (!orders[i]) continue;\n    if (!byOrder.has(orders[i])) byOrder.set(orders[i], []);\n    byOrder.get(orders[i]).push(openedAt[i]);\n  }\n  let repeats = 0;\n  for (const times of byOrder.values()) {\n    times.sort((a, b) => a - b);\n    for (let k = 1; k < times.length; k++) if (times[k] - times[0] <= windowMins) repeats++;\n  }\n  return repeats;\n}\n',
      },
      {
        ten: ['Does not skip empty order codes', 'Không bỏ qua mã đơn rỗng'],
        ma: 'function repeatQuestions(orders, openedAt, windowMins) {\n  const byOrder = new Map();\n  for (let i = 0; i < orders.length; i++) {\n    if (!byOrder.has(orders[i])) byOrder.set(orders[i], []);\n    byOrder.get(orders[i]).push(openedAt[i]);\n  }\n  let repeats = 0;\n  for (const times of byOrder.values()) {\n    times.sort((a, b) => a - b);\n    for (let k = 1; k < times.length; k++) if (times[k] - times[k - 1] <= windowMins) repeats++;\n  }\n  return repeats;\n}\n',
      },
      {
        ten: ['Assumes openedAt is already sorted', 'Giả sử openedAt đã sắp sẵn theo thời gian'],
        ma: 'function repeatQuestions(orders, openedAt, windowMins) {\n  const last = new Map();\n  let repeats = 0;\n  for (let i = 0; i < orders.length; i++) {\n    const ord = orders[i];\n    if (!ord) continue;\n    if (last.has(ord) && openedAt[i] - last.get(ord) <= windowMins) repeats++;\n    last.set(ord, openedAt[i]);\n  }\n  return repeats;\n}\n',
      },
    ],
  }),
]);
