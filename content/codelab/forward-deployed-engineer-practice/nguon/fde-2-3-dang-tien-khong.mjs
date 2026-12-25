/** FDE 2.3 — tính phút tiết kiệm đúng loại phiếu và chọn phương án hoàn vốn kịp hạn. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-2-3-dang-tien-khong', '2.3 Is it worth the money?', [
  bai({
    ten: 'Saved minutes on tickets with data', kho: 'EASY', phut: 10, ham: 'savedMinutesPerDay',
    kieu: '(int[] seconds, bool[] hasData, int savePct, int days) -> int',
    kn: ['filtering', 'integer arithmetic'],
    en: '<p>You timed Linh on "where is my order" tickets over <code>days</code> working days (<code>days &gt;= 1</code>). Ticket <em>i</em> took <code>seconds[i]</code> seconds, and <code>hasData[i]</code> is <code>true</code> if the database had scan data so our tool could help (<code>false</code> when she had to call a driver).</p><p>Assume the tool saves <code>savePct</code> percent (<code>0</code> to <code>100</code>) of Linh’s time on tickets where <code>hasData[i]</code> is <code>true</code>, and 0 on all other tickets. Return the whole number of <strong>minutes saved per day</strong>, rounded down:</p><p><code>floor(totalHelpSeconds * savePct / (days * 60 * 100))</code></p>',
    vi: '<p>Bạn bấm giờ Linh xử lý phiếu "đơn ở đâu" trong <code>days</code> ngày làm việc (<code>days &gt;= 1</code>). Phiếu thứ <em>i</em> tốn <code>seconds[i]</code> giây, và <code>hasData[i]</code> là <code>true</code> nếu cơ sở dữ liệu có lượt quét để công cụ giúp được (<code>false</code> khi bạn ấy phải gọi tài xế).</p><p>Giả sử công cụ giảm được <code>savePct</code> phần trăm (từ <code>0</code> tới <code>100</code>) thời gian của Linh trên các phiếu có <code>hasData[i]</code> là <code>true</code>, và không giảm được gì trên các phiếu còn lại. Trả về số <strong>phút tiết kiệm mỗi ngày</strong> (làm tròn xuống số nguyên):</p><p><code>floor(totalHelpSeconds * savePct / (days * 60 * 100))</code></p>',
    yc: [
      ['<code>seconds</code> and <code>hasData</code> have the same length (up to 1000), with <code>0 &lt;= seconds[i] &lt;= 3600</code>.', '<code>seconds</code> và <code>hasData</code> có cùng độ dài (tối đa 1000), với <code>0 &lt;= seconds[i] &lt;= 3600</code>.'],
      ['If <code>seconds</code> is empty or no ticket has <code>hasData[i] === true</code>, return <code>0</code>.', 'Nếu <code>seconds</code> rỗng hoặc không phiếu nào có <code>hasData[i] === true</code>, trả về <code>0</code>.'],
      ['Sum all eligible seconds first, then divide once at the end so rounding does not stack up.', 'Cộng hết số giây của các phiếu giúp được trước, rồi mới chia một lần ở cuối để không bị cộng dồn sai số làm tròn.'],
    ],
    goiY: [
      ['Keep a running sum <code>totalHelp</code> of <code>seconds[i]</code> only when <code>hasData[i]</code> is <code>true</code>.', 'Cộng dồn <code>totalHelp</code> từ <code>seconds[i]</code> chỉ khi <code>hasData[i]</code> là <code>true</code>.'],
      ['At the end, return <code>Math.floor((totalHelp * savePct) / (days * 6000))</code>.', 'Cuối cùng, trả về <code>Math.floor((totalHelp * savePct) / (days * 6000))</code>.'],
    ],
    loi: [
      ['Including tickets where <code>hasData[i]</code> is <code>false</code>: driver-call tickets are twice as long, so the savings look far bigger than reality.', 'Cộng cả phiếu có <code>hasData[i]</code> là <code>false</code>: phiếu gọi tài xế dài gấp đôi, làm số tiết kiệm đẹp giả.'],
      ['Rounding down each ticket before summing instead of dividing once at the end.', 'Làm tròn xuống trên từng phiếu rồi mới cộng thay vì chia một lần ở cuối.'],
      ['Dividing by <code>days * 100</code> instead of <code>days * 60 * 100</code>, which returns seconds instead of minutes.', 'Chia cho <code>days * 100</code> thay vì <code>days * 60 * 100</code>, trả về giây thay vì phút.'],
    ],
    gt: [
      'When pitching ROI to a customer, only count the slice of cases your tool can actually touch. Separating 206-second scan tickets from 429-second driver calls kept the Co Trang estimate honest.',
      'Khi tính giá trị để báo khách, chỉ được tính đúng phần công việc mà công cụ thật sự chạm tới. Tách phiếu 206 giây có lượt quét khỏi phiếu 429 giây gọi tài xế giúp bảng tính ở Cò Trắng trung thực.',
    ],
    tns: [tn('ROI', 'tỷ suất sinh lời'), tn('assumption', 'giả định')],
    dau: "/** Returns whole minutes saved per day on tickets where hasData is true */\nfunction savedMinutesPerDay(seconds, hasData, savePct, days) {\n  // Write your solution here\n  return -1;\n}\n",
    giai: "function savedMinutesPerDay(seconds, hasData, savePct, days) {\n  let totalHelp = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (hasData[i]) totalHelp += seconds[i];\n  }\n  return Math.floor((totalHelp * savePct) / (days * 6000));\n}\n",
    cases: [
      { args: [[206, 429, 206, 429, 206, 206], [true, false, true, false, true, true], 70, 1] },
      { args: [[300, 300, 300, 600], [true, true, true, false], 100, 1] },
      { args: [[429, 500], [false, false], 70, 1] },
      { args: [[], [], 70, 2], an: true },
      { args: [[120, 120, 120], [true, true, true], 0, 1], an: true },
      { args: [[50, 50, 50, 50], [true, true, true, true], 30, 1], an: true },
      { args: [[1800, 1800, 1800, 900], [true, true, true, false], 50, 3], an: true },
    ],
    saiMau: [
      {
        ten: ['Sums all tickets and ignores hasData', 'Cộng mọi phiếu mà bỏ qua hasData'],
        ma: "function savedMinutesPerDay(seconds, hasData, savePct, days) {\n  let total = 0;\n  for (const s of seconds) total += s;\n  return Math.floor((total * savePct) / (days * 6000));\n}\n",
      },
      {
        ten: ['Rounds down each ticket to whole minutes before summing', 'Làm tròn xuống phút trên từng phiếu trước khi cộng'],
        ma: "function savedMinutesPerDay(seconds, hasData, savePct, days) {\n  let mins = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (hasData[i]) mins += Math.floor((seconds[i] * savePct) / 6000);\n  }\n  return Math.floor(mins / days);\n}\n",
      },
      {
        ten: ['Uses Math.round instead of flooring', 'Dùng Math.round thay vì làm tròn xuống'],
        ma: "function savedMinutesPerDay(seconds, hasData, savePct, days) {\n  let totalHelp = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (hasData[i]) totalHelp += seconds[i];\n  }\n  return Math.round((totalHelp * savePct) / (days * 6000));\n}\n",
      },
    ],
  }),
  bai({
    ten: 'Which options pay back in time?', kho: 'MEDIUM', phut: 16, ham: 'paybackOptions',
    kieu: '(string[] names, int[][] options, int marginPct, int maxMonths) -> string[]',
    kn: ['profit calculation', 'sorting', 'exact arithmetic'],
    en: '<p>You are comparing project options for Dung (all amounts in thousand VND). Option <em>i</em> has name <code>names[i]</code> and four non-negative integers in <code>options[i]</code>: <code>[buildCost, runCost, savedHours, protectedRevenue]</code>.</p><ul><li><code>buildCost</code>: one-time cost to build.</li><li><code>runCost</code>: monthly cost to run (server, AI calls, support).</li><li><code>savedHours</code>: monthly value of saved staff time.</li><li><code>protectedRevenue</code>: monthly revenue of shops kept from leaving.</li></ul><p>Revenue is not profit: only <code>marginPct</code> percent (<code>0</code> to <code>100</code>) of <code>protectedRevenue</code> is profit. So an option’s exact monthly net gain is:</p><p><code>savedHours + protectedRevenue * marginPct / 100 - runCost</code></p><p>An option qualifies if its total net profit after <code>maxMonths</code> months (<code>maxMonths &gt;= 1</code>) is at least <code>0</code> — that is, <code>monthlyNetGain * maxMonths &gt;= buildCost</code>. Return the names of all qualifying options, ordered by:</p><ul><li>Highest total net profit after <code>maxMonths</code> months first.</li><li>Tie-breaker 1: lowest <code>buildCost</code> first.</li><li>Tie-breaker 2: original input order.</li></ul>',
    vi: '<p>Bạn đang so sánh các phương án cho anh Dũng (mọi số tiền tính bằng nghìn đồng). Phương án <em>i</em> có tên <code>names[i]</code> và bốn số nguyên không âm trong <code>options[i]</code>: <code>[buildCost, runCost, savedHours, protectedRevenue]</code>.</p><ul><li><code>buildCost</code>: chi phí dựng một lần.</li><li><code>runCost</code>: chi phí vận hành mỗi tháng (máy chủ, tiền gọi AI, trực hỗ trợ).</li><li><code>savedHours</code>: giá trị giờ công tiết kiệm mỗi tháng.</li><li><code>protectedRevenue</code>: doanh thu mỗi tháng của các shop giữ lại được.</li></ul><p>Doanh thu không phải lợi nhuận: chỉ <code>marginPct</code> phần trăm (từ <code>0</code> tới <code>100</code>) của <code>protectedRevenue</code> là lợi nhuận. Vậy lợi ích ròng chính xác mỗi tháng là:</p><p><code>savedHours + protectedRevenue * marginPct / 100 - runCost</code></p><p>Một phương án đạt yêu cầu nếu tổng lợi nhuận ròng sau <code>maxMonths</code> tháng (<code>maxMonths &gt;= 1</code>) ít nhất là <code>0</code> — tức là <code>monthlyNetGain * maxMonths &gt;= buildCost</code>. Trả về tên các phương án đạt yêu cầu, sắp theo thứ tự:</p><ul><li>Tổng lợi nhuận ròng sau <code>maxMonths</code> tháng cao hơn đứng trước.</li><li>Nếu bằng nhau: <code>buildCost</code> thấp hơn đứng trước.</li><li>Nếu vẫn bằng nhau: giữ nguyên thứ tự ban đầu.</li></ul>',
    yc: [
      ['Keep exact arithmetic by scaling by 100: <code>gain100 = (savedHours - runCost) * 100 + protectedRevenue * marginPct</code>, and total profit scaled by 100 is <code>gain100 * maxMonths - buildCost * 100</code>.', 'Tính chính xác bằng cách nhân 100: <code>gain100 = (savedHours - runCost) * 100 + protectedRevenue * marginPct</code>, và tổng lợi nhuận nhân 100 là <code>gain100 * maxMonths - buildCost * 100</code>.'],
      ['Exact break-even (total net profit equal to 0) counts as qualifying.', 'Hoà vốn đúng hạn (tổng lợi nhuận ròng bằng 0) vẫn tính là đạt.'],
      ['All amounts are at most 50000 and <code>maxMonths</code> is at most 36. If no option qualifies or input is empty, return <code>[]</code>.', 'Mọi số tiền không quá 50000 và <code>maxMonths</code> không quá 36. Nếu không phương án nào đạt hoặc mảng rỗng, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Multiply every money term by 100 so you never divide by 100 or lose fractional profit.', 'Nhân mọi khoản tiền với 100 để không bao giờ phải chia 100 hay mất phần lẻ của lợi nhuận.'],
      ['For option <em>i</em>, compute <code>net100 = ((savedHours - runCost) * 100 + protectedRevenue * marginPct) * maxMonths - buildCost * 100</code>. Keep only options with <code>net100 &gt;= 0</code>.', 'Với phương án <em>i</em>, tính <code>net100 = ((savedHours - runCost) * 100 + protectedRevenue * marginPct) * maxMonths - buildCost * 100</code>. Chỉ giữ những phương án có <code>net100 &gt;= 0</code>.'],
      ['Sort the kept indices by <code>net100</code> descending, then <code>buildCost</code> ascending, then original index ascending.', 'Sắp các chỉ số giữ lại theo <code>net100</code> giảm dần, rồi <code>buildCost</code> tăng dần, rồi chỉ số ban đầu tăng dần.'],
    ],
    loi: [
      ['Adding full <code>protectedRevenue</code> instead of multiplying by <code>marginPct / 100</code>: revenue is money coming in, not money left after costs.', 'Cộng nguyên <code>protectedRevenue</code> thay vì nhân <code>marginPct / 100</code>: doanh thu là tiền vào, chưa phải tiền còn lại sau chi phí.'],
      ['Using <code>Math.floor(protectedRevenue * marginPct / 100)</code> each month: dropping fractional profit makes an exact break-even option look unprofitable.', 'Dùng <code>Math.floor(protectedRevenue * marginPct / 100)</code> mỗi tháng: bỏ phần lẻ làm phương án hoà vốn đúng hạn bị loại oan.'],
      ['Using <code>&gt; 0</code> instead of <code>&gt;= 0</code>, which drops an option that breaks even right on month <code>maxMonths</code>.', 'Dùng <code>&gt; 0</code> thay vì <code>&gt;= 0</code>, làm rơi phương án hoà vốn đúng tháng <code>maxMonths</code>.'],
    ],
    gt: [
      'Presenting three options with clear payback math stops you from pitching a build that loses money once fuel, driver costs, and monthly upkeep are counted. It is the exact sheet Dung’s accountant will check.',
      'Đưa ra ba phương án kèm phép tính hoàn vốn rõ ràng giúp bạn không đề xuất dự án lỗ sau khi trừ chi phí vận hành và biên lợi nhuận. Đây chính là trang tính mà kế toán của anh Dũng sẽ hỏi lại.',
    ],
    tns: [tn('profit margin', 'biên lợi nhuận'), tn('payback period', 'thời gian hoàn vốn')],
    dau: "/** options[i] = [buildCost, runCost, savedHours, protectedRevenue] in thousand VND */\nfunction paybackOptions(names, options, marginPct, maxMonths) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function paybackOptions(names, options, marginPct, maxMonths) {\n  const kept = [];\n  for (let i = 0; i < names.length; i++) {\n    const [buildCost, runCost, savedHours, protectedRevenue] = options[i];\n    const gain100 = (savedHours - runCost) * 100 + protectedRevenue * marginPct;\n    const net100 = gain100 * maxMonths - buildCost * 100;\n    if (net100 >= 0) kept.push({ i, buildCost, net100 });\n  }\n  kept.sort((a, b) => (b.net100 - a.net100) || (a.buildCost - b.buildCost) || (a.i - b.i));\n  return kept.map((x) => names[x.i]);\n}\n",
    cases: [
      { args: [['A: repair', 'B: assist', 'C: automate'], [[8000, 200, 0, 10000], [25000, 900, 700, 21000], [45000, 2000, 1200, 21000]], 20, 7] },
      { args: [['B: assist', 'A: repair'], [[28000, 900, 700, 21000], [8000, 200, 0, 10000]], 20, 7] },
      { args: [['Too costly'], [[30000, 1000, 700, 5000]], 20, 6] },
      { args: [[], [], 20, 6], an: true },
      { args: [['Exact fraction', 'Just short'], [[2325, 0, 0, 1550], [2326, 0, 0, 1550]], 15, 10], an: true },
      { args: [['Free flat', 'Free loss', 'Tie low build', 'Tie high build'], [[0, 500, 500, 0], [0, 600, 500, 0], [1000, 0, 500, 0], [3000, 0, 1000, 0]], 20, 4], an: true },
      { args: [['First tie', 'Second tie'], [[2000, 100, 600, 0], [2000, 100, 600, 0]], 0, 4], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses full protectedRevenue instead of profit margin', 'Dùng toàn bộ doanh thu thay vì nhân biên lợi nhuận'],
        ma: "function paybackOptions(names, options, marginPct, maxMonths) {\n  const kept = [];\n  for (let i = 0; i < names.length; i++) {\n    const [b, r, s, rev] = options[i];\n    const net = (s + rev - r) * maxMonths - b;\n    if (net >= 0) kept.push({ i, b, net });\n  }\n  kept.sort((a, b) => (b.net - a.net) || (a.b - b.b) || (a.i - b.i));\n  return kept.map((x) => names[x.i]);\n}\n",
      },
      {
        ten: ['Floors monthly profit before multiplying by maxMonths', 'Làm tròn xuống lợi nhuận từng tháng trước khi nhân số tháng'],
        ma: "function paybackOptions(names, options, marginPct, maxMonths) {\n  const kept = [];\n  for (let i = 0; i < names.length; i++) {\n    const [b, r, s, rev] = options[i];\n    const monthly = s + Math.floor((rev * marginPct) / 100) - r;\n    const net = monthly * maxMonths - b;\n    if (net >= 0) kept.push({ i, b, net });\n  }\n  kept.sort((a, b) => (b.net - a.net) || (a.b - b.b) || (a.i - b.i));\n  return kept.map((x) => names[x.i]);\n}\n",
      },
      {
        ten: ['Requires strict profit > 0 instead of >= 0', 'Đòi lời hẳn > 0 thay vì >= 0'],
        ma: "function paybackOptions(names, options, marginPct, maxMonths) {\n  const kept = [];\n  for (let i = 0; i < names.length; i++) {\n    const [b, r, s, rev] = options[i];\n    const net100 = ((s - r) * 100 + rev * marginPct) * maxMonths - b * 100;\n    if (net100 > 0) kept.push({ i, b, net100 });\n  }\n  kept.sort((a, b) => (b.net100 - a.net100) || (a.b - b.b) || (a.i - b.i));\n  return kept.map((x) => names[x.i]);\n}\n",
      },
    ],
  }),
]);
