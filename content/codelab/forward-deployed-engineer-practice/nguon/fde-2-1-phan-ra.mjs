/** FDE 2.1 — phân rã: lọc bước đủ chuẩn và xếp thứ tự thử bước rủi ro, rẻ trước. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-2-1-phan-ra', '2.1 Break a vague request into parts', [
  bai({
    ten: 'Steps ready to build', kho: 'EASY', phut: 10, ham: 'readySteps',
    kieu: '(string[] steps, int[] days, string[] checks, string[] fallbacks, int maxDays) -> string[]',
    kn: ['filtering', 'string trimming'],
    en: '<p>You broke Co Trang’s "help the agent" workflow into a table of steps. For each step <em>i</em>, you wrote its name <code>steps[i]</code>, the estimated days for one person <code>days[i]</code> (at least 1), how to check it alone <code>checks[i]</code>, and what happens if it fails <code>fallbacks[i]</code>.</p><p>A step is ready to build if and only if all three hold:</p><ul><li><code>days[i] &lt;= maxDays</code></li><li><code>checks[i]</code> is not empty and not spaces only</li><li><code>fallbacks[i]</code> is not empty and not spaces only</li></ul><p>Return the names of the ready steps in their original order.</p>',
    vi: '<p>Bạn đã tách quy trình "giúp nhân viên" ở Cò Trắng thành một bảng các bước. Với mỗi bước <em>i</em>, bạn ghi tên <code>steps[i]</code>, số ngày ước lượng cho một người làm <code>days[i]</code> (ít nhất là 1), cách kiểm riêng <code>checks[i]</code>, và cách xử lý khi hỏng <code>fallbacks[i]</code>.</p><p>Một bước đủ chuẩn để làm khi và chỉ khi đạt cả ba điều kiện:</p><ul><li><code>days[i] &lt;= maxDays</code></li><li><code>checks[i]</code> không rỗng và không chỉ gồm khoảng trắng</li><li><code>fallbacks[i]</code> không rỗng và không chỉ gồm khoảng trắng</li></ul><p>Trả về tên các bước đủ chuẩn theo đúng thứ tự ban đầu.</p>',
    yc: [
      ['All four arrays have the same length. If they are empty, return <code>[]</code>.', 'Cả bốn mảng có cùng độ dài. Nếu rỗng, trả về <code>[]</code>.'],
      ['<code>days[i]</code> equal to <code>maxDays</code> counts as ready. <code>maxDays</code> may be 0.', '<code>days[i]</code> bằng <code>maxDays</code> vẫn tính là đạt. <code>maxDays</code> có thể bằng 0.'],
      ['Keep duplicate step names if both pass.', 'Nếu có tên bước trùng nhau và đều đạt, giữ lại tất cả theo thứ tự.'],
    ],
    goiY: [
      ['Walk through index <code>i</code> from 0 to <code>steps.length - 1</code> and test the three conditions for each step.', 'Duyệt chỉ số <code>i</code> từ 0 tới <code>steps.length - 1</code> và kiểm tra cả ba điều kiện cho từng bước.'],
      ['Use <code>.trim().length &gt; 0</code> on both <code>checks[i]</code> and <code>fallbacks[i]</code> so strings of spaces are rejected.', 'Dùng <code>.trim().length &gt; 0</code> cho cả <code>checks[i]</code> và <code>fallbacks[i]</code> để loại chuỗi chỉ có dấu cách.'],
    ],
    loi: [
      ['Using <code>days[i] &lt; maxDays</code> instead of <code>&lt;=</code>, which drops steps right at the day limit.', 'Dùng <code>days[i] &lt; maxDays</code> thay vì <code>&lt;=</code>, làm rơi các bước vừa khít số ngày tối đa.'],
      ['Checking <code>checks[i].length &gt; 0</code> without trimming spaces: <code>"   "</code> looks filled in when it is blank.', 'Chỉ kiểm <code>checks[i].length &gt; 0</code> mà không cắt khoảng trắng: <code>"   "</code> trông như có chữ dù thực ra đang trống.'],
      ['Using <code>||</code> instead of <code>&amp;&amp;</code> between <code>checks</code> and <code>fallbacks</code>: a plan missing a safe failure is still just a drawing.', 'Dùng <code>||</code> thay vì <code>&amp;&amp;</code> giữa <code>checks</code> và <code>fallbacks</code>: thiếu cột xử lý khi hỏng thì mới là hình vẽ chứ chưa phải kế hoạch.'],
    ],
    gt: [
      'Before estimating a build at a customer site, run this filter over your step table: any row missing a test or a safe fallback needs another ten minutes with the customer before you write code.',
      'Trước khi báo giá ở chỗ khách, hãy rà bảng các bước theo bộ lọc này: dòng nào thiếu cách kiểm hay cách hỏng an toàn thì cần ngồi thêm mười phút với khách trước khi viết code.',
    ],
    tns: [tn('decomposition', 'phân rã'), tn('safe failure', 'cách hỏng an toàn')],
    dau: "/** Returns names of steps with days <= maxDays and non-blank check and fallback */\nfunction readySteps(steps, days, checks, fallbacks, maxDays) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function readySteps(steps, days, checks, fallbacks, maxDays) {\n  const out = [];\n  for (let i = 0; i < steps.length; i++) {\n    if (days[i] <= maxDays && checks[i].trim().length > 0 && fallbacks[i].trim().length > 0) {\n      out.push(steps[i]);\n    }\n  }\n  return out;\n}\n",
    cases: [
      { args: [['Find order code', 'Understand customers', 'Fetch facts', 'Write draft'], [2, 14, 3, 5], ['995 of 1296 tickets', 'manual review', 'compare 20 orders', 'agent marks fine'], ['ask customer for code', 'agent replies', '', 'agent writes by hand'], 5] },
      { args: [['Check scans', 'Label intent'], [1, 4], ['   ', '50 labeled tickets'], ['say no scan today', 'label other'], 5] },
      { args: [['Send link'], [3], ['open 10 links'], ['   '], 3] },
      { args: [[], [], [], [], 5], an: true },
      { args: [['Find code', 'Find code'], [3, 3], ['test 1', 'test 2'], ['ask code', 'ask code'], 3], an: true },
      { args: [['Find code', 'Fetch facts'], [1, 2], ['test 1', 'test 2'], ['ask code', 'no scan'], 0], an: true },
      { args: [['Alert after 5m', 'Draft reply', 'Auto send'], [2, 5, 6], ['ring test', '50 drafts', '100 tickets'], ['manual check', 'agent writes', ''], 5], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses < maxDays instead of <= maxDays', 'Dùng < maxDays thay vì <= maxDays'],
        ma: "function readySteps(steps, days, checks, fallbacks, maxDays) {\n  const out = [];\n  for (let i = 0; i < steps.length; i++) {\n    if (days[i] < maxDays && checks[i].trim().length > 0 && fallbacks[i].trim().length > 0) out.push(steps[i]);\n  }\n  return out;\n}\n",
      },
      {
        ten: ['Does not trim spaces in checks and fallbacks', 'Không cắt khoảng trắng ở checks và fallbacks'],
        ma: "function readySteps(steps, days, checks, fallbacks, maxDays) {\n  const out = [];\n  for (let i = 0; i < steps.length; i++) {\n    if (days[i] <= maxDays && checks[i].length > 0 && fallbacks[i].length > 0) out.push(steps[i]);\n  }\n  return out;\n}\n",
      },
      {
        ten: ['Uses || instead of && for checks and fallbacks', 'Dùng || thay vì && giữa checks và fallbacks'],
        ma: "function readySteps(steps, days, checks, fallbacks, maxDays) {\n  const out = [];\n  for (let i = 0; i < steps.length; i++) {\n    if (days[i] <= maxDays && (checks[i].trim().length > 0 || fallbacks[i].trim().length > 0)) out.push(steps[i]);\n  }\n  return out;\n}\n",
      },
    ],
  }),
  bai({
    ten: 'Which assumption do you test first?', kho: 'MEDIUM', phut: 14, ham: 'pickPilotOrder',
    kieu: '(string[] names, int[] risk, int[] hours, int[] level) -> string[]',
    kn: ['sorting', 'cross-multiplication'],
    en: '<p>You listed candidate steps for Co Trang’s rollout. For each step <em>i</em>, you recorded its name <code>names[i]</code>, its uncertainty score <code>risk[i]</code> (0 to 10000), how many hours a cheap test takes <code>hours[i]</code> (1 to 10000), and its intervention level <code>level[i]</code> from 1 to 6 (1 = prevent, 2 = tell first, 3 = notice sooner, 4 = self-serve, 5 = help agent, 6 = replace agent).</p><p>Return the step names ordered by when you should test them:</p><ul><li>Higher <strong>risk per test hour</strong> (<code>risk[i] / hours[i]</code>) comes first.</li><li>If two steps have the exact same ratio, smaller <code>hours[i]</code> comes first (cheaper test first).</li><li>If still tied, smaller <code>level[i]</code> comes first (act earlier in the story).</li><li>If still tied, keep the original order.</li></ul>',
    vi: '<p>Bạn liệt kê các bước dự kiến cho dự án Cò Trắng. Với mỗi bước <em>i</em>, bạn ghi tên <code>names[i]</code>, điểm rủi ro <code>risk[i]</code> (từ 0 tới 10000), số giờ để thử rẻ <code>hours[i]</code> (từ 1 tới 10000), và tầng can thiệp <code>level[i]</code> từ 1 tới 6 (1 = ngăn, 2 = báo trước, 3 = thấy sớm hơn, 4 = tự xem, 5 = giúp nhân viên, 6 = thay nhân viên).</p><p>Trả về danh sách tên bước theo thứ tự nên thử trước:</p><ul><li>Tỷ lệ <strong>rủi ro trên mỗi giờ thử</strong> (<code>risk[i] / hours[i]</code>) cao hơn đứng trước.</li><li>Nếu hai bước có tỷ lệ đúng bằng nhau, bước có <code>hours[i]</code> nhỏ hơn đứng trước (thử rẻ hơn làm trước).</li><li>Nếu vẫn bằng nhau, bước có <code>level[i]</code> nhỏ hơn đứng trước (can thiệp sớm hơn trong câu chuyện).</li><li>Nếu vẫn bằng nhau, giữ nguyên thứ tự ban đầu.</li></ul>',
    yc: [
      ['Compare ratios exactly by cross-multiplying (<code>risk[a] * hours[b]</code> vs <code>risk[b] * hours[a]</code>), not by integer division.', 'So sánh tỷ lệ chính xác bằng nhân chéo (<code>risk[a] * hours[b]</code> với <code>risk[b] * hours[a]</code>), không chia lấy phần nguyên.'],
      ['If the arrays are empty, return <code>[]</code>.', 'Nếu mảng rỗng, trả về <code>[]</code>.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['Sort an array of indices <code>[0, 1, ..., n - 1]</code> so you never lose the link between <code>names</code>, <code>risk</code>, <code>hours</code>, and <code>level</code>.', 'Sắp xếp một mảng chỉ số <code>[0, 1, ..., n - 1]</code> để không bị lệch giữa <code>names</code>, <code>risk</code>, <code>hours</code> và <code>level</code>.'],
      ['To compare <code>risk[a] / hours[a]</code> with <code>risk[b] / hours[b]</code> without decimals, compare <code>risk[b] * hours[a] - risk[a] * hours[b]</code>.', 'Để so <code>risk[a] / hours[a]</code> với <code>risk[b] / hours[b]</code> mà không dùng số lẻ, so <code>risk[b] * hours[a] - risk[a] * hours[b]</code>.'],
    ],
    loi: [
      ['Using integer division <code>Math.floor(risk[i] / hours[i])</code>: <code>3 / 2</code> and <code>1 / 1</code> look equal when 1.5 is bigger than 1.', 'Chia lấy phần nguyên <code>Math.floor(risk[i] / hours[i])</code>: <code>3 / 2</code> và <code>1 / 1</code> bị coi là bằng nhau dù 1,5 lớn hơn 1.'],
      ['Sorting by <code>risk</code> alone and ignoring <code>hours</code>: a 40-hour test jumps ahead of a 1-hour data check.', 'Chỉ sắp theo <code>risk</code> mà bỏ qua <code>hours</code>: phép thử tốn 40 giờ nhảy lên trước phép kiểm dữ liệu 1 giờ.'],
      ['Forgetting the <code>hours</code> or <code>level</code> tie-breakers when two steps share the same ratio.', 'Quên tiêu chí phụ <code>hours</code> hoặc <code>level</code> khi hai bước có cùng tỷ lệ rủi ro trên giờ.'],
    ],
    gt: [
      'In week one at Co Trang, testing whether order codes exist in messages took one hour and protected the whole project. Ordering by risk per hour keeps you from spending two weeks building on an unchecked guess.',
      'Ở tuần đầu tại Cò Trắng, kiểm tra xem lời nhắn có mã đơn không chỉ tốn một giờ mà bảo vệ cả dự án. Xếp theo rủi ro trên mỗi giờ thử giúp bạn không mất hai tuần dựng trên một giả định chưa kiểm.',
    ],
    tns: [tn('assumption', 'giả định'), tn('cross-multiplication', 'nhân chéo')],
    dau: "/** Returns step names ordered by highest risk/hours, then lower hours, then lower level, then input order */\nfunction pickPilotOrder(names, risk, hours, level) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function pickPilotOrder(names, risk, hours, level) {\n  const idx = [];\n  for (let i = 0; i < names.length; i++) idx.push(i);\n  idx.sort((a, b) => {\n    const diff = risk[b] * hours[a] - risk[a] * hours[b];\n    if (diff !== 0) return diff;\n    if (hours[a] !== hours[b]) return hours[a] - hours[b];\n    if (level[a] !== level[b]) return level[a] - level[b];\n    return a - b;\n  });\n  return idx.map((i) => names[i]);\n}\n",
    cases: [
      { args: [['Auto bot', 'Check order codes', 'Phone duty bell', 'Draft replies'], [90, 80, 60, 75], [30, 1, 4, 10], [6, 5, 3, 5]] },
      { args: [['Track link', 'Replace phones', 'Late alert'], [6, 9, 6], [2, 3, 2], [4, 1, 2]] },
      { args: [['Check scans'], [50], [2], [1]] },
      { args: [[], [], [], []], an: true },
      { args: [['Step A', 'Step B', 'Step C'], [3, 5, 1], [2, 4, 1], [5, 2, 1]], an: true },
      { args: [['First zero', 'Second zero', 'Fast zero'], [0, 0, 0], [5, 5, 2], [4, 4, 6]], an: true },
      { args: [['Deep check', 'Quick check', 'Later level', 'Earlier level'], [12, 4, 8, 8], [6, 2, 4, 4], [1, 5, 4, 2]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses integer division for risk/hours', 'Chia lấy phần nguyên cho risk/hours'],
        ma: "function pickPilotOrder(names, risk, hours, level) {\n  const idx = names.map((_, i) => i);\n  idx.sort((a, b) => {\n    const ra = Math.floor(risk[a] / hours[a]);\n    const rb = Math.floor(risk[b] / hours[b]);\n    if (rb !== ra) return rb - ra;\n    if (hours[a] !== hours[b]) return hours[a] - hours[b];\n    if (level[a] !== level[b]) return level[a] - level[b];\n    return a - b;\n  });\n  return idx.map((i) => names[i]);\n}\n",
      },
      {
        ten: ['Sorts by risk descending without dividing by hours', 'Chỉ sắp theo risk giảm dần mà bỏ qua hours'],
        ma: "function pickPilotOrder(names, risk, hours, level) {\n  const idx = names.map((_, i) => i);\n  idx.sort((a, b) => (risk[b] - risk[a]) || (hours[a] - hours[b]) || (level[a] - level[b]) || (a - b));\n  return idx.map((i) => names[i]);\n}\n",
      },
      {
        ten: ['Ignores the level tie-breaker', 'Quên tiêu chí phụ level khi bằng nhau'],
        ma: "function pickPilotOrder(names, risk, hours, level) {\n  const idx = names.map((_, i) => i);\n  idx.sort((a, b) => {\n    const diff = risk[b] * hours[a] - risk[a] * hours[b];\n    if (diff !== 0) return diff;\n    if (hours[a] !== hours[b]) return hours[a] - hours[b];\n    return a - b;\n  });\n  return idx.map((i) => names[i]);\n}\n",
      },
    ],
  }),
]);
