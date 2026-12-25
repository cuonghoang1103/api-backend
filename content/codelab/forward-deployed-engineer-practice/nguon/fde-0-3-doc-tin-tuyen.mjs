/** FDE 0.3 — soi dấu hiệu đáng ngờ trong tin tuyển và xếp hạng lỗ hổng phỏng vấn. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-0-3-doc-tin-tuyen', '0.3 Reading a real job ad', [
  bai({
    ten: 'Spot warning signs in a job ad',
    kho: 'EASY',
    phut: 9,
    ham: 'adWarningSigns',
    kieu: '(string[] kinds, int basePay, int commissionPay, bool asksForDepositOrId) -> string[]',
    kn: ['counting', 'cross-multiplication', 'flags'],
    en: '<p>Before applying to an FDE job ad, you tag every line in <code>kinds</code> as <code>"task"</code>, <code>"proof"</code>, <code>"bonus"</code>, or <code>"decoration"</code>, and note <code>basePay</code>, <code>commissionPay</code> (in million VND, both at least 0), and whether the ad <code>asksForDepositOrId</code> before an interview. Return a list of all triggered warning codes, in this fixed order:</p><ul><li><code>"fraud"</code>: <code>asksForDepositOrId</code> is <code>true</code>.</li><li><code>"no-tasks"</code>: there are 0 lines tagged <code>"task"</code>.</li><li><code>"sales-role"</code>: <code>commissionPay &gt; 0</code> and commission is <strong>at least half</strong> of total pay (<code>basePay + commissionPay</code>).</li><li><code>"mostly-fluff"</code>: <code>kinds</code> is not empty and <strong>strictly more than half</strong> of its lines are tagged <code>"decoration"</code>.</li></ul>',
    vi: '<p>Trước khi nộp hồ sơ cho một tin tuyển FDE, bạn gắn nhãn từng dòng trong <code>kinds</code> là <code>"task"</code>, <code>"proof"</code>, <code>"bonus"</code> hoặc <code>"decoration"</code>, đồng thời ghi lại <code>basePay</code>, <code>commissionPay</code> (tính bằng triệu đồng, đều từ 0 trở lên) và việc tin có đòi tiền cọc hay ảnh căn cước trước phỏng vấn hay không (<code>asksForDepositOrId</code>). Trả về danh sách các mã cảnh báo bị kích hoạt, đúng theo thứ tự cố định sau:</p><ul><li><code>"fraud"</code>: <code>asksForDepositOrId</code> là <code>true</code>.</li><li><code>"no-tasks"</code>: có 0 dòng mang nhãn <code>"task"</code>.</li><li><code>"sales-role"</code>: <code>commissionPay &gt; 0</code> và phần hoa hồng chiếm <strong>ít nhất một nửa</strong> tổng thu nhập (<code>basePay + commissionPay</code>).</li><li><code>"mostly-fluff"</code>: <code>kinds</code> không rỗng và có <strong>nhiều hơn một nửa</strong> số dòng mang nhãn <code>"decoration"</code>.</li></ul>',
    yc: [
      ['Avoid floating-point division: use integer comparisons such as <code>commissionPay * 2 &gt;= basePay + commissionPay</code> and <code>decorationCount * 2 &gt; kinds.length</code>.', 'Tránh chia ra số lẻ: dùng phép so nguyên như <code>commissionPay * 2 &gt;= basePay + commissionPay</code> và <code>decorationCount * 2 &gt; kinds.length</code>.'],
      ['If no warning is triggered, return <code>[]</code>.', 'Nếu không có cảnh báo nào bị kích hoạt, trả về <code>[]</code>.'],
      ['When <code>basePay</code> and <code>commissionPay</code> are both 0 (pay not listed), <code>"sales-role"</code> does not trigger. When <code>kinds</code> is empty, <code>"no-tasks"</code> triggers, while <code>"mostly-fluff"</code> does not.', 'Khi cả <code>basePay</code> và <code>commissionPay</code> đều là 0 (tin không ghi lương), không báo <code>"sales-role"</code>. Khi <code>kinds</code> rỗng, báo <code>"no-tasks"</code> nhưng không báo <code>"mostly-fluff"</code>.'],
    ],
    goiY: [
      ['Count how many items in <code>kinds</code> equal <code>"task"</code> and how many equal <code>"decoration"</code>.', 'Đếm xem có bao nhiêu phần tử trong <code>kinds</code> bằng <code>"task"</code> và bao nhiêu bằng <code>"decoration"</code>.'],
      ['Check the four conditions in the exact required order and push each matching code into the result array.', 'Kiểm tra bốn điều kiện đúng theo thứ tự yêu cầu và thêm từng mã khớp vào mảng kết quả.'],
    ],
    loi: [
      ['Forgetting <code>commissionPay &gt; 0</code>: when both pay numbers are 0, <code>0 * 2 &gt;= 0 + 0</code> wrongly flags <code>"sales-role"</code>.', 'Quên điều kiện <code>commissionPay &gt; 0</code>: khi cả hai số lương là 0, <code>0 * 2 &gt;= 0 + 0</code> sẽ báo nhầm <code>"sales-role"</code>.'],
      ['Using <code>&gt;=</code> instead of <code>&gt;</code> for <code>"mostly-fluff"</code> (flagging an ad where exactly half the lines are decoration).', 'Dùng <code>&gt;=</code> thay vì <code>&gt;</code> cho <code>"mostly-fluff"</code> (báo nhầm tin có đúng một nửa dòng là trang trí).'],
    ],
    gt: [
      '<p>Five minutes of checking an ad saves weeks of interviews for a pure sales job or a scam post. Look at what is built and how pay is split before you spend your weekend on a take-home.</p>',
      '<p>Năm phút soi tin tuyển giúp bạn đỡ tốn nhiều tuần phỏng vấn cho một việc bán hàng thuần tuý hay tin lừa đảo. Hãy xem bạn sẽ dựng gì và lương trả kiểu nào trước khi bỏ cuối tuần làm bài test.</p>',
    ],
    tns: [tn('warning sign', 'dấu hiệu đáng ngờ'), tn('decoration line', 'dòng trang trí')],
    dau: '/** Returns triggered warning codes in order: fraud, no-tasks, sales-role, mostly-fluff */\nfunction adWarningSigns(kinds, basePay, commissionPay, asksForDepositOrId) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function adWarningSigns(kinds, basePay, commissionPay, asksForDepositOrId) {\n  let tasks = 0;\n  let decorations = 0;\n  for (const k of kinds) {\n    if (k === \'task\') tasks++;\n    else if (k === \'decoration\') decorations++;\n  }\n  const flags = [];\n  if (asksForDepositOrId) flags.push(\'fraud\');\n  if (tasks === 0) flags.push(\'no-tasks\');\n  if (commissionPay > 0 && commissionPay * 2 >= basePay + commissionPay) flags.push(\'sales-role\');\n  if (kinds.length > 0 && decorations * 2 > kinds.length) flags.push(\'mostly-fluff\');\n  return flags;\n}\n',
    cases: [
      { args: [['task', 'task', 'task', 'proof', 'proof', 'bonus'], 15, 0, false] },
      { args: [['decoration', 'decoration', 'proof'], 8, 12, true] },
      { args: [['task', 'decoration'], 10, 10, false] },
      { args: [[], 0, 0, false], an: true },
      { args: [['decoration', 'decoration', 'task'], 15, 5, false], an: true },
      { args: [['proof', 'bonus'], 0, 1, false], an: true },
      { args: [['task', 'decoration', 'decoration', 'proof'], 10, 9, true], an: true },
    ],
    saiMau: [
      {
        ten: ['Forgets commissionPay > 0 check', 'Quên kiểm tra commissionPay > 0'],
        ma: 'function adWarningSigns(kinds, basePay, commissionPay, asksForDepositOrId) {\n  let tasks = 0, dec = 0;\n  for (const k of kinds) { if (k === \'task\') tasks++; else if (k === \'decoration\') dec++; }\n  const out = [];\n  if (asksForDepositOrId) out.push(\'fraud\');\n  if (tasks === 0) out.push(\'no-tasks\');\n  if (commissionPay * 2 >= basePay + commissionPay) out.push(\'sales-role\');\n  if (kinds.length > 0 && dec * 2 > kinds.length) out.push(\'mostly-fluff\');\n  return out;\n}\n',
      },
      {
        ten: ['Flags mostly-fluff at exactly half', 'Báo mostly-fluff ngay khi đúng một nửa'],
        ma: 'function adWarningSigns(kinds, basePay, commissionPay, asksForDepositOrId) {\n  let tasks = 0, dec = 0;\n  for (const k of kinds) { if (k === \'task\') tasks++; else if (k === \'decoration\') dec++; }\n  const out = [];\n  if (asksForDepositOrId) out.push(\'fraud\');\n  if (tasks === 0) out.push(\'no-tasks\');\n  if (commissionPay > 0 && commissionPay * 2 >= basePay + commissionPay) out.push(\'sales-role\');\n  if (kinds.length > 0 && dec * 2 >= kinds.length) out.push(\'mostly-fluff\');\n  return out;\n}\n',
      },
      {
        ten: ['Uses strict > instead of >= for sales-role', 'Dùng > thay vì >= cho sales-role'],
        ma: 'function adWarningSigns(kinds, basePay, commissionPay, asksForDepositOrId) {\n  let tasks = 0, dec = 0;\n  for (const k of kinds) { if (k === \'task\') tasks++; else if (k === \'decoration\') dec++; }\n  const out = [];\n  if (asksForDepositOrId) out.push(\'fraud\');\n  if (tasks === 0) out.push(\'no-tasks\');\n  if (commissionPay > 0 && commissionPay * 2 > basePay + commissionPay) out.push(\'sales-role\');\n  if (kinds.length > 0 && dec * 2 > kinds.length) out.push(\'mostly-fluff\');\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which gaps will hurt most in the interview?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'topInterviewGaps',
    kieu: '(string[] reqSkills, string[] reqKinds, string[] mySkills, int[] myLevels, int limit) -> string[]',
    kn: ['aggregation', 'multi-key sort'],
    en: '<p>You turn a job ad into a gap list before Monday. The ad lists skills in <code>reqSkills</code> with matching line kinds in <code>reqKinds</code> (<code>"proof"</code>, <code>"task"</code>, <code>"bonus"</code>, or <code>"decoration"</code>). Your honest self-check lists <code>mySkills</code> and <code>myLevels</code>: <code>0</code> means only "familiar with" (no proof), <code>1</code> means working code with no real users or measured result, and <code>2</code> means real users and a measured result. Cross out <code>"decoration"</code> lines and skills where your level is <code>2</code>. Return up to <code>limit</code> remaining gap skills, ranked by what will hurt most in an interview.</p>',
    vi: '<p>Bạn biến một tin tuyển thành danh sách phần thiếu trước ngày thứ Hai. Tin tuyển liệt kê kỹ năng trong <code>reqSkills</code> cùng loại dòng tương ứng trong <code>reqKinds</code> (<code>"proof"</code>, <code>"task"</code>, <code>"bonus"</code> hoặc <code>"decoration"</code>). Bảng tự chấm trung thực của bạn ghi <code>mySkills</code> và <code>myLevels</code>: <code>0</code> nghĩa là chỉ "có biết qua" (chưa có bằng chứng), <code>1</code> nghĩa là có code chạy nhưng chưa có người dùng thật hay con số đo được, và <code>2</code> nghĩa là có người dùng thật cùng kết quả đo được. Gạch bỏ các dòng <code>"decoration"</code> và những kỹ năng bạn đã đạt mức <code>2</code>. Trả về tối đa <code>limit</code> kỹ năng còn thiếu, xếp theo thứ tự chỗ thiếu nào đau nhất khi phỏng vấn.</p>',
    yc: [
      ['If a skill appears more than once in <code>reqSkills</code>, keep its highest importance (<code>"proof"</code> &gt; <code>"task"</code> &gt; <code>"bonus"</code>; ignore <code>"decoration"</code>).', 'Nếu một kỹ năng xuất hiện nhiều lần trong <code>reqSkills</code>, lấy mức quan trọng cao nhất (<code>"proof"</code> &gt; <code>"task"</code> &gt; <code>"bonus"</code>; bỏ qua <code>"decoration"</code>).'],
      ['If a skill appears more than once in <code>mySkills</code>, keep your highest level. If a required skill is not in <code>mySkills</code>, your level is <code>0</code>.', 'Nếu một kỹ năng xuất hiện nhiều lần trong <code>mySkills</code>, lấy mức cao nhất của bạn. Kỹ năng tin đòi mà không có trong <code>mySkills</code> thì tính mức <code>0</code>.'],
      ['Rank gaps by: (1) higher importance first (<code>"proof"</code>, then <code>"task"</code>, then <code>"bonus"</code>), (2) lower current level first (<code>0</code> before <code>1</code>), (3) skill name alphabetically (A to Z).', 'Xếp thứ tự phần thiếu theo: (1) mức quan trọng cao trước (<code>"proof"</code>, rồi <code>"task"</code>, rồi <code>"bonus"</code>), (2) mức hiện tại thấp trước (<code>0</code> trước <code>1</code>), (3) tên kỹ năng theo thứ tự chữ cái (A tới Z).'],
      ['If <code>limit &lt;= 0</code> or no gaps remain, return <code>[]</code>. Skill names use lowercase letters and hyphens.', 'Nếu <code>limit &lt;= 0</code> hoặc không còn phần thiếu nào, trả về <code>[]</code>. Tên kỹ năng dùng chữ thường và dấu gạch ngang.'],
    ],
    goiY: [
      ['First build two maps: one for each non-decoration required skill\'s highest rank (3 for <code>"proof"</code>, 2 for <code>"task"</code>, 1 for <code>"bonus"</code>), and one for your highest level per skill.', 'Trước tiên dựng hai bảng ánh xạ: một bảng lưu hạng cao nhất của mỗi kỹ năng không phải trang trí (3 cho <code>"proof"</code>, 2 cho <code>"task"</code>, 1 cho <code>"bonus"</code>), và một bảng lưu mức cao nhất của bạn cho từng kỹ năng.'],
      ['Filter to required skills with level below 2, sort by the three tie-breaking rules, and take the first <code>limit</code> names.', 'Lọc lấy các kỹ năng tin đòi có mức nhỏ hơn 2, sắp theo đúng ba quy tắc ưu tiên, rồi lấy <code>limit</code> tên đầu tiên.'],
    ],
    loi: [
      ['Overwriting the first entry when a skill appears twice in <code>reqSkills</code>, which lets a later <code>"bonus"</code> or <code>"decoration"</code> line downgrade a <code>"proof"</code>.', 'Ghi đè mục trước khi một kỹ năng lặp lại trong <code>reqSkills</code>, khiến dòng <code>"bonus"</code> hay <code>"decoration"</code> ở sau làm tụt hạng một <code>"proof"</code>.'],
      ['Treating level <code>1</code> as fully proven, or treating presence in <code>mySkills</code> with level <code>0</code> ("familiar with") as proof.', 'Coi mức <code>1</code> là đã đủ bằng chứng, hoặc coi việc có tên trong <code>mySkills</code> ở mức <code>0</code> ("có biết qua") là đã có bằng chứng.'],
    ],
    gt: [
      '<p>You cannot close ten gaps before an interview. Ranking them by what the employer asks to see and staying honest about "familiar with" tells you what to build on Monday.</p>',
      '<p>Bạn không thể vá cùng lúc mười lỗ hổng trước buổi phỏng vấn. Xếp hạng theo thứ nhà tuyển dụng đòi xem và trung thực với những dòng "có biết qua" cho bạn biết thứ Hai phải dựng gì trước.</p>',
    ],
    tns: [tn('interview gap', 'lỗ hổng phỏng vấn'), tn('measured result', 'kết quả đo được')],
    dau: '/** Returns up to limit top interview gaps ranked by importance, level, and name */\nfunction topInterviewGaps(reqSkills, reqKinds, mySkills, myLevels, limit) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function topInterviewGaps(reqSkills, reqKinds, mySkills, myLevels, limit) {\n  if (limit <= 0) return [];\n  const kindRank = { bonus: 1, task: 2, proof: 3 };\n  const needed = new Map();\n  for (let i = 0; i < reqSkills.length; i++) {\n    const rank = kindRank[reqKinds[i]] || 0;\n    if (rank === 0) continue;\n    const prev = needed.get(reqSkills[i]) || 0;\n    if (rank > prev) needed.set(reqSkills[i], rank);\n  }\n  const levels = new Map();\n  for (let i = 0; i < mySkills.length; i++) {\n    const prev = levels.get(mySkills[i]) || 0;\n    if (myLevels[i] > prev) levels.set(mySkills[i], myLevels[i]);\n  }\n  const gaps = [];\n  for (const [skill, rank] of needed.entries()) {\n    const level = levels.get(skill) || 0;\n    if (level < 2) gaps.push([skill, rank, level]);\n  }\n  gaps.sort((a, b) => {\n    if (b[1] !== a[1]) return b[1] - a[1];\n    if (a[2] !== b[2]) return a[2] - b[2];\n    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;\n  });\n  return gaps.slice(0, limit).map((item) => item[0]);\n}\n',
    cases: [
      { args: [['sql-join', 'llm-api', 'real-users', 'n8n', 'team-spirit', 'sql-join'], ['proof', 'proof', 'proof', 'bonus', 'decoration', 'bonus'], ['sql-join', 'real-users', 'docker', 'llm-api'], [1, 1, 0, 0], 3] },
      { args: [['sql-join', 'guardrails', 'evals'], ['proof', 'task', 'task'], ['sql-join', 'guardrails', 'evals'], [2, 2, 2], 5] },
      { args: [['n8n', 'evals', 'sql-join', 'api-flow'], ['bonus', 'task', 'proof', 'task'], ['sql-join'], [1], 10] },
      { args: [[], [], ['sql-join'], [1], 3], an: true },
      { args: [['sql-join', 'llm-api'], ['proof', 'task'], [], [], 0], an: true },
      { args: [['guardrails', 'sql-join', 'sql-join', 'evals', 'passion'], ['proof', 'proof', 'decoration', 'task', 'decoration'], ['guardrails', 'guardrails', 'evals'], [2, 0, 1], 3], an: true },
      { args: [['sql-join', 'sql-join', 'llm-api', 'n8n', 'evals'], ['bonus', 'proof', 'proof', 'bonus', 'task'], ['llm-api', 'n8n'], [0, 1], 3], an: true },
    ],
    saiMau: [
      {
        ten: ['Overwrites duplicates instead of taking the highest rank or level', 'Ghi đè mục trùng thay vì lấy hạng hoặc mức cao nhất'],
        ma: 'function topInterviewGaps(reqSkills, reqKinds, mySkills, myLevels, limit) {\n  if (limit <= 0) return [];\n  const kr = { bonus: 1, task: 2, proof: 3 };\n  const needed = new Map();\n  for (let i = 0; i < reqSkills.length; i++) needed.set(reqSkills[i], kr[reqKinds[i]] || 0);\n  const levels = new Map();\n  for (let i = 0; i < mySkills.length; i++) levels.set(mySkills[i], myLevels[i]);\n  const gaps = [];\n  for (const [s, rk] of needed.entries()) {\n    const lv = levels.get(s) || 0;\n    if (rk > 0 && lv < 2) gaps.push([s, rk, lv]);\n  }\n  gaps.sort((a, b) => b[1] - a[1] || a[2] - b[2] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n  return gaps.slice(0, limit).map((x) => x[0]);\n}\n',
      },
      {
        ten: ['Treats level 1 as fully proven', 'Coi mức 1 là đã đủ bằng chứng'],
        ma: 'function topInterviewGaps(reqSkills, reqKinds, mySkills, myLevels, limit) {\n  if (limit <= 0) return [];\n  const kr = { bonus: 1, task: 2, proof: 3 };\n  const needed = new Map();\n  for (let i = 0; i < reqSkills.length; i++) {\n    const rk = kr[reqKinds[i]] || 0;\n    if (rk > (needed.get(reqSkills[i]) || 0)) needed.set(reqSkills[i], rk);\n  }\n  const levels = new Map();\n  for (let i = 0; i < mySkills.length; i++) {\n    if (myLevels[i] > (levels.get(mySkills[i]) || 0)) levels.set(mySkills[i], myLevels[i]);\n  }\n  const gaps = [];\n  for (const [s, rk] of needed.entries()) {\n    const lv = levels.get(s) || 0;\n    if (lv === 0) gaps.push([s, rk, lv]);\n  }\n  gaps.sort((a, b) => b[1] - a[1] || a[2] - b[2] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n  return gaps.slice(0, limit).map((x) => x[0]);\n}\n',
      },
      {
        ten: ['Sorts level 1 before level 0', 'Xếp mức 1 đứng trước mức 0'],
        ma: 'function topInterviewGaps(reqSkills, reqKinds, mySkills, myLevels, limit) {\n  if (limit <= 0) return [];\n  const kr = { bonus: 1, task: 2, proof: 3 };\n  const needed = new Map();\n  for (let i = 0; i < reqSkills.length; i++) {\n    const rk = kr[reqKinds[i]] || 0;\n    if (rk > (needed.get(reqSkills[i]) || 0)) needed.set(reqSkills[i], rk);\n  }\n  const levels = new Map();\n  for (let i = 0; i < mySkills.length; i++) {\n    if (myLevels[i] > (levels.get(mySkills[i]) || 0)) levels.set(mySkills[i], myLevels[i]);\n  }\n  const gaps = [];\n  for (const [s, rk] of needed.entries()) {\n    const lv = levels.get(s) || 0;\n    if (lv < 2) gaps.push([s, rk, lv]);\n  }\n  gaps.sort((a, b) => b[1] - a[1] || b[2] - a[2] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n  return gaps.slice(0, limit).map((x) => x[0]);\n}\n',
      },
    ],
  }),
]);
