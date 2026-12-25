/** FDE 1.4 — vẽ quy trình hiện tại: đếm chuyển giao và phát hiện đơn có hai nhân viên làm chồng giờ. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-1-4-ve-quy-trinh', '1.4 Draw the process as it is', [
  bai({
    ten: 'Counting handoffs and the wait they add', kho: 'EASY', phut: 10, ham: 'handoffStats', kieu: '(string[] owners, int[] waits) -> int[]', kn: ['adjacent comparison', 'aggregation'],
    en: '<p>When you map one real ticket at Co Trang, work passes between people — from Linh to a driver, or from an agent to Tam and back. Step <em>i</em> is done by <code>owners[i]</code> after the ticket waited <code>waits[i]</code> minutes right before step <em>i</em> began. A <strong>handoff</strong> occurs at step <em>i</em> (<code>i &gt;= 1</code>) whenever <code>owners[i]</code> differs from <code>owners[i - 1]</code>. Return <code>[handoffs, handoffWait]</code>: how many handoffs occurred and the total minutes waited at those handoff steps.</p>',
    vi: '<p>Khi vẽ một phiếu thật ở Cò Trắng, công việc chuyển qua lại giữa nhiều người — từ Linh sang tài xế, hay từ nhân viên sang chị Tâm rồi quay lại. Bước <em>i</em> do <code>owners[i]</code> làm sau khi phiếu nằm chờ <code>waits[i]</code> phút ngay trước khi bước <em>i</em> bắt đầu. Một lần <strong>chuyển giao</strong> xảy ra ở bước <em>i</em> (<code>i &gt;= 1</code>) khi <code>owners[i]</code> khác <code>owners[i - 1]</code>. Trả về <code>[handoffs, handoffWait]</code>: số lần chuyển giao và tổng số phút chờ ở đúng các bước chuyển giao đó.</p>',
    yc: [
      ['<code>owners</code> and <code>waits</code> have the same length, and every wait is 0 or greater.', '<code>owners</code> và <code>waits</code> cùng độ dài, và mọi thời gian chờ đều từ 0 trở lên.'],
      ['With fewer than 2 steps, return <code>[0, 0]</code>.', 'Ít hơn 2 bước thì trả về <code>[0, 0]</code>.'],
      ['Compare names exactly (case-sensitive). Waits before step 0 or between consecutive steps by the same person do not count.', 'So tên chính xác (phân biệt hoa thường). Giờ chờ trước bước 0 hoặc giữa hai bước liền nhau của cùng một người không tính.'],
      ['A handoff with <code>waits[i] === 0</code> still counts as 1 handoff.', 'Một lần chuyển giao có <code>waits[i] === 0</code> vẫn tính là 1 lần chuyển giao.'],
    ],
    goiY: [
      ['Start your loop at <code>i = 1</code> and compare <code>owners[i]</code> to <code>owners[i - 1]</code>.', 'Bắt đầu vòng lặp từ <code>i = 1</code> và so <code>owners[i]</code> với <code>owners[i - 1]</code>.'],
      ['Whenever they differ, add 1 to the count and add <code>waits[i]</code> (the wait right before the new owner starts) to the wait total.', 'Mỗi khi hai tên khác nhau, cộng 1 vào số lần chuyển giao và cộng <code>waits[i]</code> (khoảng chờ ngay trước khi người mới nhận việc) vào tổng phút chờ.'],
    ],
    loi: [
      ['Adding <code>waits[i - 1]</code> instead of <code>waits[i]</code>, which grabs the wait before the previous step.', 'Cộng <code>waits[i - 1]</code> thay vì <code>waits[i]</code>, tức lấy nhầm khoảng chờ của bước trước.'],
      ['Summing every number in <code>waits</code>, which mixes same-person pauses with handoff delays.', 'Cộng hết mọi số trong <code>waits</code>, làm lẫn khoảng nghỉ của cùng một người với giờ chờ chuyển giao.'],
      ['Counting distinct people minus 1: <code>Linh -&gt; Tam -&gt; Linh</code> is 2 handoffs, not 1.', 'Đếm số người khác nhau rồi trừ 1: <code>Linh -&gt; Tam -&gt; Linh</code> có 2 lần chuyển giao chứ không phải 1.'],
    ],
    gt: [
      'On an as-is process map, handoffs are where tickets sit idle and context gets lost. Splitting handoff wait from same-person wait shows whether to speed up a task or remove a handoff.',
      'Trên bản đồ quy trình hiện tại, chỗ chuyển giao là nơi phiếu nằm yên và thông tin rơi vãi. Tách giờ chờ chuyển giao khỏi giờ chờ cùng một người cho biết nên tăng tốc thao tác hay bỏ bớt một bước chuyển tay.',
    ],
    tns: [tn('handoff', 'chuyển giao công việc'), tn('as-is process', 'quy trình hiện tại')],
    dau: '/** owners[i]: who does step i; waits[i]: minutes waited before step i. Returns [handoffs, handoffWait] */\nfunction handoffStats(owners, waits) {\n  // Write your solution here\n  return [0, 0];\n}\n',
    giai: 'function handoffStats(owners, waits) {\n  let handoffs = 0;\n  let handoffWait = 0;\n  for (let i = 1; i < owners.length; i++) {\n    if (owners[i] !== owners[i - 1]) {\n      handoffs++;\n      handoffWait += waits[i];\n    }\n  }\n  return [handoffs, handoffWait];\n}\n',
    cases: [
      { args: [['Linh', 'Linh', 'Driver', 'Linh'], [0, 2, 18, 4]] },
      { args: [['Linh', 'Tam', 'Tam', 'Linh'], [5, 25, 3, 10]] },
      { args: [['Mai', 'Mai', 'Mai'], [10, 15, 20]] },
      { args: [[], []], an: true },
      { args: [['Linh'], [30]], an: true },
      { args: [['Linh', 'Phuc', 'Linh', 'Tam'], [4, 0, 7, 0]], an: true },
      { args: [['Linh', 'linh', 'Linh'], [1, 8, 9]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses waits[i - 1] instead of waits[i]', 'Cộng waits[i - 1] thay vì waits[i]'],
        ma: 'function handoffStats(owners, waits) {\n  let handoffs = 0, wait = 0;\n  for (let i = 1; i < owners.length; i++) {\n    if (owners[i] !== owners[i - 1]) { handoffs++; wait += waits[i - 1]; }\n  }\n  return [handoffs, wait];\n}\n',
      },
      {
        ten: ['Sums all waits regardless of handoff', 'Cộng toàn bộ waits không phân biệt chuyển giao'],
        ma: 'function handoffStats(owners, waits) {\n  let handoffs = 0, wait = 0;\n  for (let i = 0; i < owners.length; i++) {\n    wait += waits[i];\n    if (i > 0 && owners[i] !== owners[i - 1]) handoffs++;\n  }\n  return [handoffs, wait];\n}\n',
      },
      {
        ten: ['Counts distinct owners minus 1', 'Đếm số người khác nhau trừ 1'],
        ma: 'function handoffStats(owners, waits) {\n  if (owners.length < 2) return [0, 0];\n  let wait = 0;\n  for (let i = 1; i < owners.length; i++) if (owners[i] !== owners[i - 1]) wait += waits[i];\n  return [new Set(owners).size - 1, wait];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'One order, two agents at the same time', kho: 'MEDIUM', phut: 15, ham: 'doubleHandledOrders', kieu: '(string[] orders, string[] agents, int[] start, int[] end) -> string[]', kn: ['intervals', 'grouping', 'sorting'],
    en: '<p>At Co Trang, Vy messaged Linh on Zalo about order <code>CT120750</code> and then called Phuc by phone about the same order while Linh’s ticket was still open. Neither agent could see the other’s ticket, so Vy got two answers. Given parallel lists <code>orders</code> (order code, or <code>""</code> if blank), <code>agents</code> (agent name), <code>start</code> (minute opened), and <code>end</code> (minute closed), return every order code that had at least one pair of overlapping tickets handled by <strong>different</strong> agents.</p>',
    vi: '<p>Ở Cò Trắng, chị Vy nhắn Zalo cho Linh hỏi đơn <code>CT120750</code>, rồi trong lúc phiếu của Linh vẫn mở lại gọi điện cho Phúc hỏi đúng đơn đó. Hai nhân viên không thấy phiếu của nhau nên chị Vy nhận hai câu trả lời. Cho bốn mảng song song <code>orders</code> (mã đơn, hoặc <code>""</code> nếu bỏ trống), <code>agents</code> (tên nhân viên), <code>start</code> (phút mở phiếu) và <code>end</code> (phút đóng phiếu), trả về mọi mã đơn có ít nhất một cặp phiếu chồng thời gian do hai nhân viên <strong>khác nhau</strong> xử lý.</p>',
    yc: [
      ['Return each colliding order code once, sorted in ascending alphabetical (code-unit) order. Return <code>[]</code> if none collide or the input is empty.', 'Trả về mỗi mã đơn bị trùng một lần, sắp tăng dần theo bảng chữ cái. Trả về <code>[]</code> nếu không có đơn nào hoặc danh sách rỗng.'],
      ['Ignore tickets with an empty order code (<code>""</code>).', 'Bỏ qua các phiếu có mã đơn rỗng (<code>""</code>).'],
      ['Every ticket has <code>0 &lt;= start[i] &lt; end[i]</code>. Two tickets overlap if and only if <code>start[i] &lt; end[j]</code> and <code>start[j] &lt; end[i]</code> (closing at the exact minute another opens is <strong>not</strong> an overlap).', 'Mọi phiếu đều có <code>0 &lt;= start[i] &lt; end[i]</code>. Hai phiếu chồng nhau khi và chỉ khi <code>start[i] &lt; end[j]</code> và <code>start[j] &lt; end[i]</code> (một phiếu đóng đúng phút phiếu kia mở thì <strong>không</strong> tính là chồng).'],
    ],
    goiY: [
      ['Group tickets by non-empty order code first so you only compare tickets on the same order.', 'Gom các phiếu có mã khác rỗng theo từng mã đơn trước, để chỉ so sánh phiếu của cùng một đơn.'],
      ['For each order, sort its tickets by <code>start</code> and keep track of the largest <code>end</code> seen so far (plus the largest <code>end</code> from a second agent), or check pairs directly.', 'Với mỗi đơn, sắp các phiếu theo <code>start</code> rồi giữ mốc <code>end</code> lớn nhất đã gặp (cùng mốc <code>end</code> lớn nhất của một nhân viên khác), hoặc kiểm từng cặp trực tiếp.'],
      ['Collect matching order codes without duplicates and sort the final list alphabetically.', 'Gom các mã đơn trùng lắp không lặp lại rồi sắp xếp danh sách kết quả theo thứ tự chữ cái.'],
    ],
    loi: [
      ['Forgetting to skip empty order codes <code>""</code>, which treats every blank ticket as the same order.', 'Quên bỏ qua mã đơn rỗng <code>""</code>, coi mọi phiếu trống mã là cùng một đơn.'],
      ['Flagging two overlapping tickets worked by the <strong>same</strong> agent.', 'Báo trùng khi hai phiếu chồng giờ nhưng do <strong>cùng một</strong> nhân viên xử lý.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> for overlap, which falsely flags back-to-back tickets.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> khi kiểm chồng giờ, làm báo nhầm hai phiếu nối tiếp nhau.'],
    ],
    gt: [
      'A sequence diagram turns a vague complaint like "customers get mixed answers" into a countable defect. Running this check on the ticket log gives you real order codes where two desks worked blind at the same time.',
      'Sơ đồ tuần tự biến lời phàn nàn chung chung kiểu "khách nhận hai câu trả lời" thành một lỗi đếm được. Chạy phép sàng này trên nhật ký phiếu giúp bạn có đúng các mã đơn mà hai bàn làm việc cùng lúc mà không thấy nhau.',
    ],
    tns: [tn('sequence diagram', 'sơ đồ tuần tự'), tn('overlap', 'chồng thời gian')],
    dau: '/** Returns sorted unique order codes handled by two different agents at overlapping times */\nfunction doubleHandledOrders(orders, agents, start, end) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function doubleHandledOrders(orders, agents, start, end) {\n  const byOrder = new Map();\n  for (let i = 0; i < orders.length; i++) {\n    if (orders[i] === \'\') continue;\n    if (!byOrder.has(orders[i])) byOrder.set(orders[i], []);\n    byOrder.get(orders[i]).push([start[i], end[i], agents[i]]);\n  }\n  const hits = [];\n  for (const [code, list] of byOrder) {\n    list.sort((a, b) => a[0] - b[0]);\n    let end1 = -1;\n    let ag1 = null;\n    let end2 = -1;\n    let collided = false;\n    for (const [s, e, ag] of list) {\n      const otherEnd = ag === ag1 ? end2 : end1;\n      if (otherEnd > s) {\n        collided = true;\n        break;\n      }\n      if (ag === ag1) {\n        if (e > end1) end1 = e;\n      } else if (e > end1) {\n        end2 = end1;\n        end1 = e;\n        ag1 = ag;\n      } else if (e > end2) {\n        end2 = e;\n      }\n    }\n    if (collided) hits.push(code);\n  }\n  return hits.sort();\n}\n',
    cases: [
      { args: [['CT120750', 'CT120750', 'CT118001'], ['Linh', 'Phuc', 'Mai'], [10, 42, 15], [55, 70, 30]] },
      { args: [['CT118009', 'CT118009', 'CT118002', 'CT118002'], ['Linh', 'Mai', 'Phuc', 'Linh'], [10, 40, 20, 25], [40, 60, 50, 35]] },
      { args: [['CT118005', 'CT118005'], ['Linh', 'Linh'], [10, 20], [50, 60]] },
      { args: [['', ''], ['Linh', 'Phuc'], [10, 15], [40, 45]], an: true },
      { args: [[], [], [], []], an: true },
      { args: [['CT120003', 'CT120001', 'CT120003', 'CT120001', 'CT120003'], ['Linh', 'Mai', 'Phuc', 'Linh', 'Mai'], [50, 10, 10, 20, 55], [80, 40, 60, 30, 90]], an: true },
      { args: [['CT118010', 'CT118010', 'CT118010'], ['Linh', 'Linh', 'Phuc'], [0, 5, 45], [50, 20, 60]], an: true },
    ],
    saiMau: [
      {
        ten: ['Does not skip empty order codes', 'Không bỏ qua mã đơn rỗng'],
        ma: 'function doubleHandledOrders(orders, agents, start, end) {\n  const hits = new Set();\n  for (let i = 0; i < orders.length; i++) {\n    for (let j = i + 1; j < orders.length; j++) {\n      if (orders[i] === orders[j] && agents[i] !== agents[j] && start[i] < end[j] && start[j] < end[i]) hits.add(orders[i]);\n    }\n  }\n  return [...hits].sort();\n}\n',
      },
      {
        ten: ['Forgets to require different agents', 'Quên kiểm tra hai nhân viên khác nhau'],
        ma: 'function doubleHandledOrders(orders, agents, start, end) {\n  const hits = new Set();\n  for (let i = 0; i < orders.length; i++) {\n    if (!orders[i]) continue;\n    for (let j = i + 1; j < orders.length; j++) {\n      if (orders[i] === orders[j] && start[i] < end[j] && start[j] < end[i]) hits.add(orders[i]);\n    }\n  }\n  return [...hits].sort();\n}\n',
      },
      {
        ten: ['Treats touching endpoints as overlap', 'Coi hai phiếu chạm đúng mốc kết thúc là chồng nhau'],
        ma: 'function doubleHandledOrders(orders, agents, start, end) {\n  const hits = new Set();\n  for (let i = 0; i < orders.length; i++) {\n    if (!orders[i]) continue;\n    for (let j = i + 1; j < orders.length; j++) {\n      if (orders[i] === orders[j] && agents[i] !== agents[j] && start[i] <= end[j] && start[j] <= end[i]) hits.add(orders[i]);\n    }\n  }\n  return [...hits].sort();\n}\n',
      },
    ],
  }),
]);
