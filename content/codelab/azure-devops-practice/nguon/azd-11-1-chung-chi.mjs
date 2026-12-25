/** AZD 11.1 — chứng chỉ Azure: kiểm hạn ghi chú đề cương và xếp lịch ôn nối tiếp theo thứ tự ôn tự đặt. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-11-1-chung-chi', '11.1 Azure certifications', [
  bai({
    ten: 'Which exam notes need a check?',
    kho: 'EASY',
    phut: 10,
    ham: 'examNotesToUpdate',
    kieu: '(string[] examCodes, int[][] examDates, int bookingDate) -> string[]',
    kn: ['filtering', 'date comparison'],
    en: '<p>Before booking an Azure exam while working on the LabFlow project, you compare your team\'s study-guide log against Microsoft\'s certification and retired-exam pages. This is a <strong>simplified model</strong> of that manual check: Microsoft retires exams at the end of the retirement date in its announced time zone, so here we compare calendar dates only (treating <code>retireDate</code> as the last day the exam can be taken), and you still read prerequisites and pricing on each official exam page.</p><p>You are given <code>examCodes</code> (unique exam codes such as <code>AZ-900</code>, <code>AZ-104</code>, <code>AZ-400</code>), a parallel list <code>examDates</code> where <code>examDates[i] = [notedAsOf, liveAsOf, retireDate]</code>, and a planned exam date <code>bookingDate</code>. Every date is an 8-digit integer in <code>YYYYMMDD</code> format (for example, <code>20260720</code> means July 20, 2026), except <code>retireDate</code> is <code>0</code> when no retirement date is announced.</p><p>Return a list of flagged exams in their original input order:</p><ul><li>If <code>retireDate &gt; 0</code> and <code>retireDate &lt; bookingDate</code>, the exam has already retired before <code>bookingDate</code> — include <code>examCodes[i] + \':retired\'</code>.</li><li>Otherwise, if <code>liveAsOf &gt; notedAsOf</code>, Microsoft updated the study guide since your last note — include <code>examCodes[i] + \':updated\'</code>.</li><li>Otherwise, your note is still valid for <code>bookingDate</code> — do not include it.</li></ul>',
    vi: '<p>Trước khi đặt lịch thi chứng chỉ Azure trong lúc làm dự án LabFlow, bạn đối chiếu bảng ghi chú đề cương của nhóm với trang chứng chỉ và trang mã thi đã nghỉ của Microsoft. Đây là <strong>mô hình rút gọn</strong> của thao tác kiểm thật: Microsoft ngừng thi vào cuối ngày nghỉ theo múi giờ công bố, nên ở đây ta chỉ so ngày lịch (coi <code>retireDate</code> là ngày cuối cùng còn thi được), và bạn vẫn phải đọc điều kiện tiên quyết cùng lệ phí trên từng trang chính thức.</p><p>Cho mảng <code>examCodes</code> (các mã thi không trùng như <code>AZ-900</code>, <code>AZ-104</code>, <code>AZ-400</code>), mảng song song <code>examDates</code> với <code>examDates[i] = [notedAsOf, liveAsOf, retireDate]</code>, và ngày dự định thi <code>bookingDate</code>. Mọi ngày là số nguyên 8 chữ số dạng <code>YYYYMMDD</code> (ví dụ <code>20260720</code> là ngày 20/07/2026), riêng <code>retireDate</code> bằng <code>0</code> khi chưa có thông báo nghỉ.</p><p>Trả về danh sách mã thi cần xử lý theo đúng thứ tự đầu vào:</p><ul><li>Nếu <code>retireDate &gt; 0</code> và <code>retireDate &lt; bookingDate</code>, mã thi đã nghỉ trước ngày <code>bookingDate</code> — thêm <code>examCodes[i] + \':retired\'</code>.</li><li>Ngược lại, nếu <code>liveAsOf &gt; notedAsOf</code>, đề cương đã đổi từ sau lần ghi chú trước — thêm <code>examCodes[i] + \':updated\'</code>.</li><li>Ngược lại, ghi chú vẫn còn khớp cho ngày <code>bookingDate</code> — bỏ qua.</li></ul>',
    yc: [
      ['If <code>examCodes</code> is empty or every exam is ready to book, return <code>[]</code>.', 'Nếu <code>examCodes</code> rỗng hoặc mọi mã thi đều sẵn sàng đặt lịch, trả về <code>[]</code>.'],
      ['If an exam has already retired before <code>bookingDate</code> (<code>retireDate &gt; 0 &amp;&amp; retireDate &lt; bookingDate</code>) and also has a newer <code>liveAsOf</code> date, report only <code>:retired</code>.', 'Nếu một mã thi vừa đã nghỉ trước <code>bookingDate</code> (<code>retireDate &gt; 0 &amp;&amp; retireDate &lt; bookingDate</code>) vừa có <code>liveAsOf</code> mới hơn, chỉ báo <code>:retired</code>.'],
      ['<code>retireDate === bookingDate</code> is still the last day the exam can be taken (not <code>:retired</code>, though it still reports <code>:updated</code> if <code>liveAsOf &gt; notedAsOf</code>).', '<code>retireDate === bookingDate</code> vẫn là ngày cuối cùng còn thi được (không báo <code>:retired</code>, nhưng vẫn báo <code>:updated</code> nếu <code>liveAsOf &gt; notedAsOf</code>).'],
      ['<code>retireDate === 0</code> means no retirement date is announced, never a past date.', '<code>retireDate === 0</code> nghĩa là chưa có ngày nghỉ, không phải ngày trong quá khứ.'],
      ['Do not mutate <code>examCodes</code> or <code>examDates</code>.', 'Không sửa mảng <code>examCodes</code> hay <code>examDates</code>.'],
    ],
    goiY: [
      ['Loop over <code>i</code> from <code>0</code> to <code>examCodes.length - 1</code> and unpack <code>[notedAsOf, liveAsOf, retireDate]</code> from <code>examDates[i]</code>.', 'Duyệt <code>i</code> từ <code>0</code> tới <code>examCodes.length - 1</code> và lấy <code>[notedAsOf, liveAsOf, retireDate]</code> từ <code>examDates[i]</code>.'],
      ['Check the retirement rule first (<code>retireDate &gt; 0 &amp;&amp; retireDate &lt; bookingDate</code>), and only in the <code>else if</code> branch check <code>liveAsOf &gt; notedAsOf</code>.', 'Kiểm điều kiện nghỉ trước (<code>retireDate &gt; 0 &amp;&amp; retireDate &lt; bookingDate</code>), rồi mới kiểm <code>liveAsOf &gt; notedAsOf</code> ở nhánh <code>else if</code>.'],
    ],
    loi: [
      ['Forgetting <code>retireDate &gt; 0</code>: because <code>0 &lt; bookingDate</code> is always true, active exams without a retirement date get marked <code>:retired</code>.', 'Quên kiểm <code>retireDate &gt; 0</code>: vì <code>0 &lt; bookingDate</code> luôn đúng nên mọi mã thi chưa nghỉ đều bị gắn nhầm <code>:retired</code>.'],
      ['Checking <code>liveAsOf &gt; notedAsOf</code> before retirement, which tells the team to re-read the syllabus of an exam that is already retired.', 'Kiểm <code>liveAsOf &gt; notedAsOf</code> trước điều kiện nghỉ, khiến nhóm đọc lại đề cương của một mã thi đã nghỉ.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> on <code>retireDate</code>, which falsely flags an exam as retired on its last available day (<code>retireDate === bookingDate</code>).', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> cho <code>retireDate</code>, báo nhầm mã thi đã nghỉ ngay vào ngày cuối cùng còn thi được (<code>retireDate === bookingDate</code>).'],
    ],
    gt: [
      'Before scheduling team certifications or platform upgrades during operations, check deprecation dates first so you never spend prep time on an exam or API version that is already retiring.',
      'Trước khi xếp lịch thi cho nhóm hay nâng cấp nền tảng khi vận hành, luôn kiểm ngày ngừng hỗ trợ trước để không mất công chuẩn bị cho mã thi hoặc phiên bản sắp nghỉ.',
    ],
    tns: [
      tn('study guide', 'hướng dẫn đề cương'),
      tn('retired exam', 'kỳ thi đã nghỉ'),
    ],
    dau: '/** examDates[i] = [notedAsOf, liveAsOf, retireDate] as YYYYMMDD (0 = no retirement). */\nfunction examNotesToUpdate(examCodes, examDates, bookingDate) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function examNotesToUpdate(examCodes, examDates, bookingDate) {\n  const result = [];\n  for (let i = 0; i < examCodes.length; i++) {\n    const [notedAsOf, liveAsOf, retireDate] = examDates[i];\n    if (retireDate > 0 && retireDate < bookingDate) {\n      result.push(examCodes[i] + \':retired\');\n    } else if (liveAsOf > notedAsOf) {\n      result.push(examCodes[i] + \':updated\');\n    }\n  }\n  return result;\n}\n',
    cases: [
      {
        args: [
          ['AZ-900', 'AZ-104', 'AZ-400'],
          [[20260720, 20260720, 0], [20260417, 20261101, 0], [20260301, 20260301, 20270201]],
          20270301,
        ],
      },
      {
        args: [
          ['AZ-900', 'AZ-400'],
          [[20260720, 20260720, 0], [20260301, 20260301, 20270201]],
          20270115,
        ],
      },
      {
        args: [
          ['AZ-204', 'AZ-400'],
          [[20260110, 20260501, 20260731], [20260601, 20260601, 20270201]],
          20270201,
        ],
      },
      { args: [[], [], 20270115], an: true },
      {
        args: [
          ['AZ-900', 'AI-200'],
          [[20260720, 20260720, 0], [20261015, 20261015, 0]],
          20270501,
        ],
        an: true,
      },
      {
        args: [
          ['AZ-400', 'AZ-305', 'AZ-104'],
          [[20260501, 20260901, 20270201], [20260501, 20260501, 20270202], [20260801, 20260701, 0]],
          20270201,
        ],
        an: true,
      },
      {
        args: [
          ['DP-900', 'AZ-104', 'AZ-204', 'AI-200'],
          [[20260101, 20260901, 0], [20260417, 20260417, 0], [20251201, 20260201, 20260731], [20260801, 20261215, 20270601]],
          20270110,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Forgets retireDate > 0 so active exams are flagged retired', 'Quên kiểm retireDate > 0 khiến mã thi chưa nghỉ bị báo retired'],
        ma: 'function examNotesToUpdate(examCodes, examDates, bookingDate) {\n  const result = [];\n  for (let i = 0; i < examCodes.length; i++) {\n    const [notedAsOf, liveAsOf, retireDate] = examDates[i];\n    if (retireDate < bookingDate) result.push(examCodes[i] + \':retired\');\n    else if (liveAsOf > notedAsOf) result.push(examCodes[i] + \':updated\');\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Checks study-guide updates before retirement', 'Kiểm đề cương đổi trước điều kiện nghỉ'],
        ma: 'function examNotesToUpdate(examCodes, examDates, bookingDate) {\n  const result = [];\n  for (let i = 0; i < examCodes.length; i++) {\n    const [notedAsOf, liveAsOf, retireDate] = examDates[i];\n    if (liveAsOf > notedAsOf) result.push(examCodes[i] + \':updated\');\n    else if (retireDate > 0 && retireDate < bookingDate) result.push(examCodes[i] + \':retired\');\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Uses <= instead of < on retireDate', 'Dùng <= thay vì < cho retireDate'],
        ma: 'function examNotesToUpdate(examCodes, examDates, bookingDate) {\n  const result = [];\n  for (let i = 0; i < examCodes.length; i++) {\n    const [notedAsOf, liveAsOf, retireDate] = examDates[i];\n    if (retireDate > 0 && retireDate <= bookingDate) result.push(examCodes[i] + \':retired\');\n    else if (liveAsOf > notedAsOf) result.push(examCodes[i] + \':updated\');\n  }\n  return result;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which exams fit before the deadline?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'planCertSchedule',
    kieu: '(string[] examCodes, string[] prereqs, int[][] specs, int hoursPerWeek, int deadlineDay) -> string[]',
    kn: ['simulation', 'integer math', 'set'],
    en: '<p>While wrapping up the LabFlow portfolio for a DevOps internship application, you run a back-of-the-envelope study schedule across a candidate list of Azure exams. This is a <strong>simplified planning model</strong>: study hours are personal estimates rather than official Microsoft numbers, we assume you study one exam at a time in whole-week blocks and skip any exam that cannot finish in time, and <code>prereqs</code> represents a <strong>self-imposed study order</strong> (in reality, Microsoft lets you take exams in any order and only requires holding the prerequisite certification before awarding an Expert certification — always verify current prerequisites on Microsoft\'s certification pages).</p><p>Today is day <code>0</code>. You can study <code>hoursPerWeek</code> hours each week (<code>hoursPerWeek &gt;= 1</code>) and want to finish exams on or before <code>deadlineDay</code> (<code>deadlineDay &gt;= 0</code>). You are given three parallel lists in the exact order you consider each exam:</p><ul><li><code>examCodes</code>: unique exam codes.</li><li><code>prereqs</code>: the exam code you choose to finish first in your study order before starting <code>examCodes[i]</code>, or <code>""</code> if none.</li><li><code>specs</code>: <code>[studyHours, retireDay]</code> where <code>studyHours &gt;= 0</code> and <code>retireDay</code> is the last day the exam can be taken (<code>retireDay &gt;= 0</code>), or <code>-1</code> if no retirement date is announced.</li></ul><p>Process exams strictly from index <code>0</code> to the end, starting at <code>currentDay = 0</code>:</p><ul><li>If <code>prereqs[i]</code> is non-empty and has not already been completed earlier in this run, skip exam <em>i</em> (do not advance <code>currentDay</code>).</li><li>Compute whole weeks needed by rounding up: <code>weeks = 0</code> if <code>studyHours === 0</code>, otherwise <code>floor((studyHours + hoursPerWeek - 1) / hoursPerWeek)</code>.</li><li>The candidate completion day is <code>finishDay = currentDay + weeks * 7</code>.</li><li>Exam <em>i</em> fits if <code>finishDay &lt;= deadlineDay</code> and either <code>retireDay === -1</code> or <code>finishDay &lt;= retireDay</code>.</li><li>If it fits, add <code>examCodes[i]</code> to the completed list and set <code>currentDay = finishDay</code>; otherwise skip it without advancing <code>currentDay</code>.</li></ul><p>Return the list of completed exam codes in completion order.</p>',
    vi: '<p>Trong lúc hoàn thiện hồ sơ LabFlow để nộp đơn thực tập DevOps, bạn chạy phép tính lịch ôn ước lượng cho danh sách các mã thi Azure dự kiến. Đây là <strong>mô hình lập kế hoạch rút gọn</strong>: số giờ ôn là ước lượng cá nhân chứ không phải con số của Microsoft, ta giả định bạn ôn từng kỳ nối tiếp theo từng tuần trọn vẹn rồi bỏ qua kỳ nào không kịp hạn, và mảng <code>prereqs</code> là <strong>thứ tự ôn bạn tự đặt</strong> (thực tế Microsoft cho thi theo thứ tự bất kỳ và chỉ cấp chứng chỉ Expert khi bạn đã đủ chứng chỉ tiên quyết — luôn kiểm điều kiện tiên quyết hiện hành trên trang chứng chỉ của Microsoft).</p><p>Hôm nay là ngày <code>0</code>. Mỗi tuần bạn học được <code>hoursPerWeek</code> giờ (<code>hoursPerWeek &gt;= 1</code>) và muốn xong vào hoặc trước ngày <code>deadlineDay</code> (<code>deadlineDay &gt;= 0</code>). Cho ba mảng song song theo đúng thứ tự bạn xét từng mã thi:</p><ul><li><code>examCodes</code>: các mã thi không trùng nhau.</li><li><code>prereqs</code>: mã thi bạn tự đặt làm mốc cần xong trước khi ôn <code>examCodes[i]</code>, hoặc <code>""</code> nếu không có.</li><li><code>specs</code>: <code>[studyHours, retireDay]</code> với <code>studyHours &gt;= 0</code> và <code>retireDay</code> là ngày cuối cùng còn thi được (<code>retireDay &gt;= 0</code>), hoặc <code>-1</code> nếu chưa có thông báo nghỉ.</li></ul><p>Duyệt lần lượt từ chỉ số <code>0</code> tới hết, bắt đầu ở <code>currentDay = 0</code>:</p><ul><li>Nếu <code>prereqs[i]</code> khác rỗng và chưa nằm trong các mã đã hoàn thành trước đó trong lượt chạy này, bỏ qua mã <em>i</em> (không cộng thêm ngày vào <code>currentDay</code>).</li><li>Tính số tuần trọn vẹn bằng cách làm tròn lên: <code>weeks = 0</code> nếu <code>studyHours === 0</code>, ngược lại <code>floor((studyHours + hoursPerWeek - 1) / hoursPerWeek)</code>.</li><li>Ngày dự kiến xong là <code>finishDay = currentDay + weeks * 7</code>.</li><li>Mã <em>i</em> kịp nếu <code>finishDay &lt;= deadlineDay</code>, đồng thời thoả một trong hai: <code>retireDay === -1</code> hoặc <code>finishDay &lt;= retireDay</code>.</li><li>Nếu kịp, thêm <code>examCodes[i]</code> vào danh sách hoàn thành và đặt <code>currentDay = finishDay</code>; ngược lại bỏ qua mà không cộng <code>currentDay</code>.</li></ul><p>Trả về danh sách các mã thi hoàn thành theo đúng thứ tự.</p>',
    yc: [
      ['If <code>examCodes</code> is empty or no exam fits, return <code>[]</code>.', 'Nếu <code>examCodes</code> rỗng hoặc không mã nào kịp, trả về <code>[]</code>.'],
      ['If the exam listed in <code>prereqs[i]</code> appears later than index <em>i</em>, it has not been completed yet when exam <em>i</em> is checked.', 'Nếu mã ghi trong <code>prereqs[i]</code> đứng sau chỉ số <em>i</em> trong danh sách thì tại thời điểm xét mã <em>i</em> nó vẫn chưa hoàn thành.'],
      ['Use exact integer ceiling division so partial weeks count as a full 7-day week (for example, 25 hours at 6 hours/week takes 5 weeks = 35 days).', 'Dùng phép chia nguyên làm tròn lên để tuần lẻ vẫn tính trọn 7 ngày (ví dụ 25 giờ với 6 giờ/tuần tốn 5 tuần = 35 ngày).'],
      ['<code>retireDay === 0</code> means the exam retires today (only a 0-hour exam on day 0 can fit), while <code>retireDay === -1</code> means no retirement date.', '<code>retireDay === 0</code> nghĩa là mã thi nghỉ ngay hôm nay (chỉ mã 0 giờ ở ngày 0 mới kịp), còn <code>retireDay === -1</code> nghĩa là chưa có ngày nghỉ.'],
    ],
    goiY: [
      ['Keep a <code>Set</code> of completed exam codes and an integer <code>currentDay = 0</code>.', 'Giữ một <code>Set</code> các mã thi đã hoàn thành và biến nguyên <code>currentDay = 0</code>.'],
      ['Check <code>prereqs[i]</code> first against the completed <code>Set</code>. Then compute <code>weeks</code> with integer ceiling division and <code>finishDay = currentDay + weeks * 7</code>.', 'Kiểm <code>prereqs[i]</code> trong <code>Set</code> đã hoàn thành trước. Sau đó tính <code>weeks</code> bằng chia nguyên làm tròn lên và <code>finishDay = currentDay + weeks * 7</code>.'],
      ['Only update <code>currentDay</code> and add to the completed <code>Set</code> when both <code>finishDay &lt;= deadlineDay</code> and <code>(retireDay === -1 || finishDay &lt;= retireDay)</code> hold.', 'Chỉ cập nhật <code>currentDay</code> và thêm vào <code>Set</code> đã xong khi cả <code>finishDay &lt;= deadlineDay</code> và <code>(retireDay === -1 || finishDay &lt;= retireDay)</code> đều đúng.'],
    ],
    loi: [
      ['Using <code>Math.floor(studyHours / hoursPerWeek)</code> instead of rounding up: 25 hours at 6 hours/week becomes 4 weeks instead of 5.', 'Dùng <code>Math.floor(studyHours / hoursPerWeek)</code> thay vì làm tròn lên: 25 giờ với 6 giờ/tuần bị tính thành 4 tuần thay vì 5.'],
      ['Advancing <code>currentDay</code> even when an exam is skipped, which blocks smaller exams later in the list.', 'Cộng thêm ngày vào <code>currentDay</code> ngay cả khi đã bỏ qua mã thi, làm mất chỗ của các mã nhẹ hơn phía sau.'],
      ['Forgetting to check <code>prereqs[i]</code> against exams already completed earlier in the schedule, or treating <code>retireDay === -1</code> as an already-passed retirement date.', 'Quên kiểm <code>prereqs[i]</code> trong tập các mã đã hoàn thành trước đó trong lịch, hoặc coi nhầm <code>retireDay === -1</code> là ngày nghỉ đã qua.'],
    ],
    gt: [
      'When planning certification waves or migration milestones for an ops team, chaining whole-week estimates against fixed deprecation and delivery dates exposes impossible plans before you commit to them.',
      'Khi xếp đợt thi chứng chỉ hay mốc chuyển đổi cho đội vận hành, nối ước lượng theo tuần với ngày ngừng hỗ trợ và hạn bàn giao giúp thấy sớm kế hoạch bất khả thi trước khi hứa lịch.',
    ],
    tns: [
      tn('prerequisite certification', 'chứng chỉ tiên quyết'),
      tn('back-of-the-envelope estimate', 'phép tính ước lượng'),
    ],
    dau: '/** specs[i] = [studyHours, retireDay] (-1 = no retirement). Returns completed exam codes in order. */\nfunction planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  const completed = new Set();\n  const order = [];\n  let currentDay = 0;\n  for (let i = 0; i < examCodes.length; i++) {\n    const prereq = prereqs[i];\n    if (prereq !== \'\' && !completed.has(prereq)) continue;\n    const [studyHours, retireDay] = specs[i];\n    const weeks = studyHours === 0 ? 0 : Math.floor((studyHours + hoursPerWeek - 1) / hoursPerWeek);\n    const finishDay = currentDay + weeks * 7;\n    const beforeDeadline = finishDay <= deadlineDay;\n    const beforeRetire = retireDay === -1 || finishDay <= retireDay;\n    if (beforeDeadline && beforeRetire) {\n      currentDay = finishDay;\n      completed.add(examCodes[i]);\n      order.push(examCodes[i]);\n    }\n  }\n  return order;\n}\n',
    cases: [
      {
        args: [
          ['AZ-900', 'AZ-104', 'AZ-400'],
          ['', '', 'AZ-104'],
          [[25, -1], [90, -1], [110, 53]],
          6,
          81,
        ],
      },
      {
        args: [
          ['AZ-900', 'AZ-400', 'AZ-104', 'AZ-305'],
          ['', 'AZ-104', '', 'AZ-104'],
          [[20, -1], [40, 200], [60, -1], [30, -1]],
          10,
          100,
        ],
      },
      {
        args: [
          ['AZ-900', 'AZ-104'],
          ['', 'AZ-900'],
          [[12, 14], [19, 42]],
          6,
          42,
        ],
      },
      { args: [[], [], [], 6, 90], an: true },
      {
        args: [
          ['AZ-900', 'AZ-104', 'AZ-400'],
          ['', 'AZ-900', 'AZ-104'],
          [[0, 0], [0, -1], [5, 14]],
          5,
          0,
        ],
        an: true,
      },
      {
        args: [
          ['AZ-104', 'AZ-900'],
          ['', ''],
          [[7, -1], [6, -1]],
          6,
          13,
        ],
        an: true,
      },
      {
        args: [
          ['AZ-305', 'AZ-104', 'AI-200'],
          ['AZ-104', '', 'AZ-305'],
          [[10, -1], [20, 21], [10, -1]],
          10,
          60,
        ],
        an: true,
      },
      {
        args: [
          ['AZ-400', 'AZ-900', 'AZ-104', 'AZ-305'],
          ['', '', '', 'AZ-104'],
          [[10, 0], [12, 14], [18, 35], [12, -1]],
          6,
          49,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses Math.floor instead of ceiling weeks', 'Dùng Math.floor thay vì làm tròn lên số tuần'],
        ma: 'function planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  const completed = new Set();\n  const order = [];\n  let currentDay = 0;\n  for (let i = 0; i < examCodes.length; i++) {\n    if (prereqs[i] !== \'\' && !completed.has(prereqs[i])) continue;\n    const [studyHours, retireDay] = specs[i];\n    const weeks = Math.floor(studyHours / hoursPerWeek);\n    const finishDay = currentDay + weeks * 7;\n    if (finishDay <= deadlineDay && (retireDay === -1 || finishDay <= retireDay)) {\n      currentDay = finishDay;\n      completed.add(examCodes[i]);\n      order.push(examCodes[i]);\n    }\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Advances currentDay even when an exam is skipped', 'Cộng ngày ngay cả khi mã thi bị bỏ qua'],
        ma: 'function planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  const completed = new Set();\n  const order = [];\n  let currentDay = 0;\n  for (let i = 0; i < examCodes.length; i++) {\n    const [studyHours, retireDay] = specs[i];\n    const weeks = studyHours === 0 ? 0 : Math.floor((studyHours + hoursPerWeek - 1) / hoursPerWeek);\n    const finishDay = currentDay + weeks * 7;\n    currentDay = finishDay;\n    if (prereqs[i] !== \'\' && !completed.has(prereqs[i])) continue;\n    if (finishDay <= deadlineDay && (retireDay === -1 || finishDay <= retireDay)) {\n      completed.add(examCodes[i]);\n      order.push(examCodes[i]);\n    }\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Ignores the prereqs study order when scheduling exams', 'Bỏ qua thứ tự ôn trong prereqs khi xếp lịch thi'],
        ma: 'function planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  const order = [];\n  let currentDay = 0;\n  for (let i = 0; i < examCodes.length; i++) {\n    const [studyHours, retireDay] = specs[i];\n    const weeks = studyHours === 0 ? 0 : Math.floor((studyHours + hoursPerWeek - 1) / hoursPerWeek);\n    const finishDay = currentDay + weeks * 7;\n    if (finishDay <= deadlineDay && (retireDay === -1 || finishDay <= retireDay)) {\n      currentDay = finishDay;\n      order.push(examCodes[i]);\n    }\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Forgets that retireDay === -1 means no retirement date', 'Quên rằng retireDay === -1 nghĩa là chưa có ngày nghỉ'],
        ma: 'function planCertSchedule(examCodes, prereqs, specs, hoursPerWeek, deadlineDay) {\n  const completed = new Set();\n  const order = [];\n  let currentDay = 0;\n  for (let i = 0; i < examCodes.length; i++) {\n    if (prereqs[i] !== \'\' && !completed.has(prereqs[i])) continue;\n    const [studyHours, retireDay] = specs[i];\n    const weeks = studyHours === 0 ? 0 : Math.floor((studyHours + hoursPerWeek - 1) / hoursPerWeek);\n    const finishDay = currentDay + weeks * 7;\n    if (finishDay <= deadlineDay && finishDay <= retireDay) {\n      currentDay = finishDay;\n      completed.add(examCodes[i]);\n      order.push(examCodes[i]);\n    }\n  }\n  return order;\n}\n',
      },
    ],
  }),
]);
