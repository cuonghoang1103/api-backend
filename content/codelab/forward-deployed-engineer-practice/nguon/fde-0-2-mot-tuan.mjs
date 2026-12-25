/** FDE 0.2 — kiểm bản cập nhật thứ Sáu và tận dụng giờ chờ cho việc dự phòng. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-0-2-mot-tuan', '0.2 A week in the job', [
  bai({
    ten: 'Check the five-line Friday update',
    kho: 'EASY',
    phut: 10,
    ham: 'missingUpdateLines',
    kieu: '(string[] lines) -> string[]',
    kn: ['string parsing', 'validation'],
    en: '<p>Every Friday you send Co Trang Delivery a five-line update with five required sections: <code>Done</code>, <code>Number</code>, <code>Problem</code>, <code>Need</code>, and <code>Next</code>. Given the <code>lines</code> of your draft message, return the names of the sections that are still missing or empty, in that fixed order. A line fills section <em>S</em> if, after trimming leading and trailing spaces, it starts with <code>S:</code> (exact capitalization, no space before the colon) and has at least one non-space character after that colon.</p>',
    vi: '<p>Mỗi chiều thứ Sáu, bạn gửi Chuyển phát Cò Trắng bản cập nhật năm dòng gồm đủ năm mục: <code>Done</code>, <code>Number</code>, <code>Problem</code>, <code>Need</code> và <code>Next</code>. Cho danh sách các dòng <code>lines</code> của bản nháp, trả về tên những mục còn thiếu hoặc còn trống, đúng theo thứ tự cố định đó. Một dòng được tính là đã điền mục <em>S</em> nếu sau khi bỏ khoảng trắng đầu và cuối dòng, nó bắt đầu bằng <code>S:</code> (đúng chữ hoa thường, không có khoảng trắng trước dấu hai chấm) và có ít nhất một ký tự khác khoảng trắng sau dấu hai chấm đó.</p>',
    yc: [
      ['Other lines (such as <code>Subject: Co Trang assistant, week 3</code> or blank lines) are ignored.', 'Các dòng khác (như <code>Subject: Co Trang assistant, week 3</code> hay dòng trống) được bỏ qua.'],
      ['Text after the label may contain colons, such as <code>Next: Demo on Wednesday, 10:00.</code>', 'Nội dung sau nhãn có thể chứa thêm dấu hai chấm, ví dụ <code>Next: Demo on Wednesday, 10:00.</code>'],
      ['If a section appears more than once, it counts as filled if at least one line fills it. If all five are filled, return <code>[]</code>.', 'Nếu một mục xuất hiện nhiều lần, chỉ cần ít nhất một dòng điền đủ là được tính. Nếu đủ cả năm mục, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Store the five required labels in an array in fixed order: <code>["Done", "Number", "Problem", "Need", "Next"]</code>.', 'Lưu năm nhãn bắt buộc vào mảng theo đúng thứ tự: <code>["Done", "Number", "Problem", "Need", "Next"]</code>.'],
      ['For each line, trim it, check whether it starts with <code>label + ":"</code>, and verify the text after the colon is not empty after trimming.', 'Với mỗi dòng, cắt khoảng trắng hai đầu, kiểm xem có bắt đầu bằng <code>label + ":"</code> không, rồi kiểm phần sau dấu hai chấm sau khi cắt khoảng trắng có khác rỗng không.'],
    ],
    loi: [
      ['Splitting by <code>:</code> and requiring only two parts: that breaks on times like <code>10:00</code>.', 'Tách chuỗi bằng <code>:</code> rồi đòi chỉ có hai mảnh: cách này hỏng ngay khi có giờ như <code>10:00</code>.'],
      ['Accepting <code>Need:   </code> as filled without checking that there is real text after the colon.', 'Tính nhầm <code>Need:   </code> là đã điền mà không kiểm có chữ thật sau dấu hai chấm hay không.'],
    ],
    gt: [
      '<p>When a week goes badly, it is tempting to drop the Problem or Need line. Checking all five lines before sending keeps trust steady every Friday.</p>',
      '<p>Gặp tuần trục trặc, ta rất dễ bỏ quên dòng Vướng hoặc dòng Cần. Kiểm đủ năm dòng trước khi gửi giúp giữ lòng tin ổn định mỗi thứ Sáu.</p>',
    ],
    tns: [tn('weekly update', 'bản cập nhật cuối tuần')],
    dau: '/** Returns missing or empty sections from [\'Done\', \'Number\', \'Problem\', \'Need\', \'Next\'] */\nfunction missingUpdateLines(lines) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function missingUpdateLines(lines) {\n  const required = [\'Done\', \'Number\', \'Problem\', \'Need\', \'Next\'];\n  const filled = new Set();\n  for (const raw of lines) {\n    const line = raw.trim();\n    for (const label of required) {\n      const prefix = label + \':\';\n      if (line.startsWith(prefix) && line.slice(prefix.length).trim().length > 0) {\n        filled.add(label);\n      }\n    }\n  }\n  return required.filter((label) => !filled.has(label));\n}\n',
    cases: [
      { args: [['Subject: Co Trang assistant, week 3', 'Done: Added North and South scan times.', 'Number: 61 of 100 drafts sent unchanged.', 'Next: Demo on Wednesday, 10:00.']] },
      { args: [['Done: Removed unused button for Linh and Mai.', 'Number: 61 of 100 drafts unchanged.', 'Problem: East depot has few scans.', 'Need: Khoa, read-only account by Tuesday.', 'Next: Address change drafts, demo 10:00.']] },
      { args: [['Done: Fixed scan lookup.', 'Number:   ', 'Problem: East depot missing scans.', 'Need:', 'Next: Demo 10:00.']] },
      { args: [[]], an: true },
      { args: [['  Done:   Ready  ', 'number: 48 of 100', 'Problem : Slow reply', 'Need:   ', 'Need: Khoa account by Tuesday', 'Next: Demo at 10:00:00']], an: true },
      { args: [['Next: Demo 10:00', 'Need: Khoa access', 'Problem: East scans', 'Number: 61/100', 'Done: North/South']], an: true },
      { args: [['Done:Yes', 'Number: 0', 'Problem:None yet', 'Need:   ', 'Next:   ']], an: true },
    ],
    saiMau: [
      {
        ten: ['Splits by colon and rejects lines with multiple colons', 'Tách theo dấu hai chấm và loại dòng có nhiều dấu hai chấm'],
        ma: 'function missingUpdateLines(lines) {\n  const req = [\'Done\', \'Number\', \'Problem\', \'Need\', \'Next\'];\n  const ok = new Set();\n  for (const raw of lines) {\n    const parts = raw.trim().split(\':\');\n    if (parts.length === 2 && req.includes(parts[0]) && parts[1].trim().length > 0) ok.add(parts[0]);\n  }\n  return req.filter((x) => !ok.has(x));\n}\n',
      },
      {
        ten: ['Accepts sections with blank text after the colon', 'Chấp nhận mục chỉ có khoảng trắng sau dấu hai chấm'],
        ma: 'function missingUpdateLines(lines) {\n  const req = [\'Done\', \'Number\', \'Problem\', \'Need\', \'Next\'];\n  const ok = new Set();\n  for (const raw of lines) {\n    const line = raw.trim();\n    for (const label of req) {\n      if (line.startsWith(label + \':\')) ok.add(label);\n    }\n  }\n  return req.filter((x) => !ok.has(x));\n}\n',
      },
      {
        ten: ['Matches section labels case-insensitively', 'Không phân biệt hoa thường khi khớp tên mục'],
        ma: 'function missingUpdateLines(lines) {\n  const req = [\'Done\', \'Number\', \'Problem\', \'Need\', \'Next\'];\n  const ok = new Set();\n  for (const raw of lines) {\n    const line = raw.trim();\n    for (const label of req) {\n      const prefix = label.toLowerCase() + \':\';\n      if (line.toLowerCase().startsWith(prefix) && line.slice(prefix.length).trim().length > 0) ok.add(label);\n    }\n  }\n  return req.filter((x) => !ok.has(x));\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Use waiting windows for backup tasks',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'fillWaitSlots',
    kieu: '(int[] waitSlots, int[] taskMinutes) -> int[]',
    kn: ['greedy simulation', 'state tracking'],
    en: '<p>At Co Trang Delivery, you often wait for an account from Khoa, a reply, or a depot call. You keep a list of waiting windows <code>waitSlots</code> (in minutes, in order through the week) and a priority-ordered list of independent backup tasks <code>taskMinutes</code> (minutes needed for each task, with task 0 highest priority). Go through each waiting window in order. Inside a window, repeatedly pick the <strong>first</strong> unfinished task that fits in the remaining minutes of that window, complete it, and subtract its duration, until no unfinished task fits. Return the indices of the completed tasks in the exact order you completed them.</p>',
    vi: '<p>Ở Chuyển phát Cò Trắng, bạn hay phải chờ anh Khoa cấp tài khoản, chờ câu trả lời, hay chờ cuộc gọi từ kho. Bạn có danh sách các khoảng thời gian chờ <code>waitSlots</code> (tính bằng phút, theo thứ tự trong tuần) và danh sách các việc dự phòng độc lập <code>taskMinutes</code> xếp theo độ ưu tiên (số phút cần cho từng việc, việc 0 ưu tiên nhất). Hãy đi qua từng khoảng chờ theo thứ tự. Trong mỗi khoảng chờ, lặp lại bước chọn việc chưa làm <strong>đầu tiên</strong> vừa với số phút còn lại của khoảng đó, làm xong nó và trừ thời lượng đi, cho tới khi không còn việc chưa làm nào vừa nữa. Trả về chỉ số các việc đã hoàn thành đúng theo thứ tự bạn làm xong.</p>',
    yc: [
      ['A task cannot be split across two waiting windows, and each task can be completed at most once.', 'Một việc không được chia đôi qua hai khoảng chờ, và mỗi việc chỉ làm nhiều nhất một lần.'],
      ['Multiple tasks can fit inside a single waiting window if enough minutes remain.', 'Một khoảng chờ có thể chứa nhiều việc nếu còn đủ phút.'],
      ['Every duration in <code>taskMinutes</code> is at least 1, and every window in <code>waitSlots</code> is at least 0. If no task can be completed (or either list is empty), return <code>[]</code>.', 'Mỗi thời lượng trong <code>taskMinutes</code> ít nhất là 1, và mỗi khoảng chờ trong <code>waitSlots</code> ít nhất là 0. Nếu không làm được việc nào (hoặc một trong hai danh sách rỗng), trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Keep a boolean array <code>done</code> of length <code>taskMinutes.length</code>, all initially <code>false</code>.', 'Dùng một mảng boolean <code>done</code> dài bằng <code>taskMinutes.length</code>, ban đầu đều là <code>false</code>.'],
      ['For each waiting window, track <code>left = waitSlots[w]</code>. Scan tasks from index 0 to the end; whenever <code>!done[t]</code> and <code>taskMinutes[t] &lt;= left</code>, mark it done, push <code>t</code>, and subtract from <code>left</code>.', 'Với từng khoảng chờ, giữ biến <code>left = waitSlots[w]</code>. Duyệt các việc từ chỉ số 0 tới cuối; hễ <code>!done[t]</code> và <code>taskMinutes[t] &lt;= left</code> thì đánh dấu đã xong, thêm <code>t</code> vào kết quả và trừ khỏi <code>left</code>.'],
    ],
    loi: [
      ['Stopping after one task per waiting window instead of checking if smaller tasks also fit in the remaining minutes.', 'Dừng lại sau một việc mỗi khoảng chờ thay vì kiểm xem việc nhỏ hơn có vừa phần phút còn lại không.'],
      ['Adding all waiting windows into one total time, which falsely allows splitting a long task across two short waits.', 'Cộng gộp mọi khoảng chờ thành một tổng, làm sai vì cho phép cắt đôi một việc dài qua hai khoảng chờ ngắn.'],
    ],
    gt: [
      '<p>Waiting for access is normal in field work, not wasted time. Keeping small independent tasks ready turns dead gaps between calls into shipped tests and cleaner notes.</p>',
      '<p>Chờ cấp quyền là chuyện bình thường khi làm tại chỗ khách, không phải giờ chết. Có sẵn vài việc nhỏ độc lập giúp bạn biến khoảng trống giữa các cuộc gọi thành bộ test và ghi chép gọn gàng.</p>',
    ],
    tns: [tn('blocked time', 'thời gian bị kẹt chờ'), tn('backup task', 'việc dự phòng độc lập')],
    dau: '/** Returns indices of completed backup tasks in the order completed */\nfunction fillWaitSlots(waitSlots, taskMinutes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function fillWaitSlots(waitSlots, taskMinutes) {\n  const done = new Array(taskMinutes.length).fill(false);\n  const order = [];\n  for (let w = 0; w < waitSlots.length; w++) {\n    let left = waitSlots[w];\n    for (let t = 0; t < taskMinutes.length; t++) {\n      if (!done[t] && taskMinutes[t] <= left) {\n        done[t] = true;\n        left -= taskMinutes[t];\n        order.push(t);\n      }\n    }\n  }\n  return order;\n}\n',
    cases: [
      { args: [[45, 25], [50, 20, 30, 15]] },
      { args: [[30, 50], [45, 20, 10, 5]] },
      { args: [[15, 15], [20, 30]] },
      { args: [[], [10, 20]], an: true },
      { args: [[30, 20], []], an: true },
      { args: [[0, 25, 0, 25], [25, 10, 15, 25]], an: true },
      { args: [[40, 40], [35, 20, 20, 5]], an: true },
    ],
    saiMau: [
      {
        ten: ['Does at most one task per waiting window', 'Chỉ làm tối đa một việc mỗi khoảng chờ'],
        ma: 'function fillWaitSlots(waitSlots, taskMinutes) {\n  const done = new Array(taskMinutes.length).fill(false);\n  const order = [];\n  for (const w of waitSlots) {\n    for (let t = 0; t < taskMinutes.length; t++) {\n      if (!done[t] && taskMinutes[t] <= w) {\n        done[t] = true;\n        order.push(t);\n        break;\n      }\n    }\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Pools all waiting windows together', 'Cộng gộp mọi khoảng chờ làm một'],
        ma: 'function fillWaitSlots(waitSlots, taskMinutes) {\n  let left = 0;\n  for (const w of waitSlots) left += w;\n  const order = [];\n  for (let t = 0; t < taskMinutes.length; t++) {\n    if (taskMinutes[t] <= left) { left -= taskMinutes[t]; order.push(t); }\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Forgets to mark tasks as completed', 'Quên đánh dấu việc đã làm xong'],
        ma: 'function fillWaitSlots(waitSlots, taskMinutes) {\n  const order = [];\n  for (const w of waitSlots) {\n    let left = w;\n    for (let t = 0; t < taskMinutes.length; t++) {\n      if (taskMinutes[t] <= left) { left -= taskMinutes[t]; order.push(t); }\n    }\n  }\n  return order;\n}\n',
      },
    ],
  }),
]);
