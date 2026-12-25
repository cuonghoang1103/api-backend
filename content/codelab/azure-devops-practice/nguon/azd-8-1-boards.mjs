/** Azure DevOps 8.1 — Azure Boards: lọc bug theo Area Path (WIQL UNDER) và cộng Story Points còn lại theo Feature. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-8-1-boards', '8.1 Azure Boards: work items, sprints, queries', [
  bai({
    ten: 'Triage unassigned open bugs under an Area Path',
    kho: 'EASY',
    phut: 10,
    ham: 'triageAreaBugs',
    kieu: '(int[] itemIds, string[][] items, string rootArea) -> int[]',
    kn: ['filtering', 'path prefix matching', 'sorting'],
    en: '<p>Every morning on LabFlow, the on-call engineer runs a saved Azure Boards WIQL triage query to find <strong>unassigned, open Bugs</strong> under a team’s Area Path. This function is a simplified model of that Agile WIQL query (it checks four fields locally instead of querying the server).</p><p>You are given <code>itemIds</code> (unique positive work item IDs), parallel rows <code>items</code> where <code>items[i]</code> is <code>[workItemType, state, areaPath, assignedTo]</code>, and a non-empty <code>rootArea</code>. Return the IDs of all matching items, sorted in <strong>ascending numeric order</strong>. An item matches if all four conditions hold:</p><ul><li><code>workItemType</code> is <code>Bug</code>.</li><li><code>state</code> is an open Agile state: <code>New</code>, <code>Active</code>, or <code>Resolved</code> (not <code>Closed</code> or <code>Removed</code>; a <code>Resolved</code> bug still awaits QA sign-off. In the default Agile process, <code>Bug</code> only has <code>New</code>, <code>Active</code>, <code>Resolved</code>, and <code>Closed</code>; this problem assumes the team added a custom <code>Removed</code> state on an inherited process).</li><li><code>assignedTo</code> is empty (<code>""</code>).</li><li><code>areaPath</code> is <code>UNDER</code> <code>rootArea</code>: either equal to <code>rootArea</code>, or starting with <code>rootArea</code> followed by a single backslash separator (<code>\\</code> in string literals). For example, <code>LabFlow\\Booking</code> matches <code>LabFlow\\Booking</code> and <code>LabFlow\\Booking\\Api</code>, but <strong>not</strong> <code>LabFlow\\BookingAdmin</code>.</li></ul>',
    vi: '<p>Mỗi sáng ở dự án LabFlow, người trực chạy một truy vấn WIQL đã lưu trên Azure Boards để tìm các <strong>Bug đang mở và chưa có người nhận</strong> dưới Area Path của đội. Hàm này là mô hình rút gọn của truy vấn WIQL cho quy trình Agile đó (chỉ kiểm bốn trường trên mảng thay vì gọi máy chủ).</p><p>Cho <code>itemIds</code> (các mã phiếu nguyên dương khác nhau), mảng song song <code>items</code> với <code>items[i]</code> là <code>[workItemType, state, areaPath, assignedTo]</code>, và <code>rootArea</code> khác rỗng. Trả về mã của mọi phiếu khớp, sắp theo <strong>thứ tự số tăng dần</strong>. Một phiếu khớp khi đủ cả bốn điều kiện:</p><ul><li><code>workItemType</code> là <code>Bug</code>.</li><li><code>state</code> thuộc trạng thái đang mở của Agile: <code>New</code>, <code>Active</code>, hoặc <code>Resolved</code> (không phải <code>Closed</code> hay <code>Removed</code>; bug <code>Resolved</code> vẫn chờ QA kiểm lại trước khi đóng. Trong quy trình Agile mặc định, <code>Bug</code> chỉ có <code>New</code>, <code>Active</code>, <code>Resolved</code>, <code>Closed</code>; bài này giả định đội đã thêm trạng thái tuỳ biến <code>Removed</code> trên quy trình kế thừa).</li><li><code>assignedTo</code> là chuỗi rỗng (<code>""</code>).</li><li><code>areaPath</code> thoả toán tử <code>UNDER</code> với <code>rootArea</code>: bằng đúng <code>rootArea</code>, hoặc bắt đầu bằng <code>rootArea</code> nối thêm đúng một dấu gạch chéo ngược (viết là <code>\\</code> trong chuỗi). Ví dụ, <code>LabFlow\\Booking</code> khớp <code>LabFlow\\Booking</code> và <code>LabFlow\\Booking\\Api</code>, nhưng <strong>không</strong> khớp <code>LabFlow\\BookingAdmin</code>.</li></ul>',
    yc: [
      ['Compare <code>workItemType</code>, <code>state</code>, and <code>areaPath</code> <strong>case-insensitively</strong>, matching WIQL behavior.', 'So sánh <code>workItemType</code>, <code>state</code> và <code>areaPath</code> <strong>không phân biệt chữ hoa thường</strong>, đúng như WIQL.'],
      ['Every <code>state</code> is one of <code>New</code>, <code>Active</code>, <code>Resolved</code>, <code>Closed</code>, or <code>Removed</code> (default Agile <code>Bug</code> has only the first four; this problem assumes the team added a custom <code>Removed</code> state via an inherited process). Paths have no leading or trailing backslash.', 'Mọi <code>state</code> đều là một trong <code>New</code>, <code>Active</code>, <code>Resolved</code>, <code>Closed</code>, hoặc <code>Removed</code> (<code>Bug</code> trong quy trình Agile mặc định chỉ có bốn trạng thái đầu; bài này giả định đội đã thêm trạng thái tuỳ biến <code>Removed</code> qua quy trình kế thừa). Đường dẫn không có dấu gạch chéo ngược ở đầu hay cuối.'],
      ['If <code>itemIds</code> is empty or no item matches, return <code>[]</code>.', 'Nếu <code>itemIds</code> rỗng hoặc không có phiếu nào khớp, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Normalize <code>rootArea</code> and each item’s <code>workItemType</code>, <code>state</code>, and <code>areaPath</code> with <code>toLowerCase()</code> before comparing.', 'Đổi <code>rootArea</code> cùng <code>workItemType</code>, <code>state</code>, <code>areaPath</code> của từng phiếu sang chữ thường bằng <code>toLowerCase()</code> trước khi so.'],
      ['Check <code>UNDER</code> on a path boundary: <code>area === root || area.startsWith(root + \'\\\\\')</code>.', 'Kiểm toán tử <code>UNDER</code> đúng ranh giới thư mục: <code>area === root || area.startsWith(root + \'\\\\\')</code>.'],
      ['Sort the collected IDs numerically with <code>(a, b) =&gt; a - b</code> so <code>9</code> comes before <code>100</code>.', 'Sắp các mã thu được theo số bằng <code>(a, b) =&gt; a - b</code> để <code>9</code> đứng trước <code>100</code>.'],
    ],
    loi: [
      ['Using <code>area.startsWith(root)</code> without a backslash separator, which falsely matches sibling areas like <code>LabFlow\\BookingAdmin</code>.', 'Dùng <code>area.startsWith(root)</code> mà quên dấu gạch chéo ngược, làm khớp nhầm khu vực anh em như <code>LabFlow\\BookingAdmin</code>.'],
      ['Filtering only <code>New</code> and <code>Active</code> bugs and forgetting <code>Resolved</code> bugs that have not been closed yet.', 'Chỉ lọc bug <code>New</code> và <code>Active</code> mà bỏ sót bug <code>Resolved</code> chưa được đóng.'],
      ['Calling <code>.sort()</code> without a numeric comparator in JavaScript, which sorts <code>100</code> before <code>9</code>.', 'Gọi <code>.sort()</code> không có hàm so sánh số trong JavaScript, khiến <code>100</code> đứng trước <code>9</code>.'],
    ],
    gt: [
      'During daily triage, a saved WIQL query scoped with Area Path UNDER keeps each team focused on its own unowned bugs without missing Resolved items still waiting on QA.',
      'Trong buổi phân loại lỗi hằng ngày, một truy vấn WIQL lọc theo Area Path UNDER giúp mỗi đội nhìn đúng bug chưa ai nhận của phần mình mà không bỏ sót bug Resolved đang chờ QA.',
    ],
    tns: [
      tn('Area Path', 'đường dẫn khu vực'),
      tn('WIQL', 'ngôn ngữ truy vấn work item'),
    ],
    dau: '/** items[i] = [workItemType, state, areaPath, assignedTo]. Returns matching bug IDs sorted ascending */\nfunction triageAreaBugs(itemIds, items, rootArea) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function triageAreaBugs(itemIds, items, rootArea) {\n  const root = rootArea.toLowerCase();\n  const prefix = root + \'\\\\\';\n  const result = [];\n  for (let i = 0; i < itemIds.length; i++) {\n    const [workType, state, areaPath, assignedTo] = items[i];\n    const t = workType.toLowerCase();\n    const s = state.toLowerCase();\n    const a = areaPath.toLowerCase();\n    const isOpen = s === \'new\' || s === \'active\' || s === \'resolved\';\n    const underArea = a === root || a.startsWith(prefix);\n    if (t === \'bug\' && isOpen && assignedTo === \'\' && underArea) {\n      result.push(itemIds[i]);\n    }\n  }\n  result.sort((a, b) => a - b);\n  return result;\n}\n',
    cases: [
      {
        args: [
          [11, 12, 13, 19, 20],
          [
            ['Bug', 'Active', 'LabFlow\\Booking', 'dev-a'],
            ['Bug', 'New', 'LabFlow\\Booking', ''],
            ['Task', 'New', 'LabFlow\\Booking\\Api', ''],
            ['Bug', 'Active', 'LabFlow\\Booking\\Api', ''],
            ['Bug', 'Closed', 'LabFlow\\Booking', ''],
          ],
          'LabFlow\\Booking',
        ],
      },
      {
        args: [
          [105, 9, 42, 7],
          [
            ['Bug', 'New', 'LabFlow\\BookingAdmin', ''],
            ['Bug', 'Resolved', 'LabFlow\\Booking\\Ui', ''],
            ['Bug', 'New', 'LabFlow\\Booking', ''],
            ['Bug', 'Removed', 'LabFlow\\Booking', ''],
          ],
          'LabFlow\\Booking',
        ],
      },
      {
        args: [
          [31, 32],
          [
            ['Bug', 'Active', 'LabFlow\\Iot', ''],
            ['Bug', 'New', 'LabFlow\\Booking', 'qa-1'],
          ],
          'LabFlow\\Booking',
        ],
      },
      { args: [[], [], 'LabFlow\\Booking'], an: true },
      {
        args: [
          [55, 8, 14, 2],
          [
            ['bug', 'resolved', 'labflow\\booking\\api', ''],
            ['BUG', 'NEW', 'LABFLOW\\BOOKING', ''],
            ['Bug', 'removed', 'LabFlow\\Booking', ''],
            ['User Story', 'New', 'LabFlow\\Booking', ''],
          ],
          'LabFlow\\Booking',
        ],
        an: true,
      },
      {
        args: [
          [100, 9, 20, 3],
          [
            ['Bug', 'New', 'LabFlow\\Iot', ''],
            ['Bug', 'Active', 'LabFlow\\Iot\\Sensors', ''],
            ['Bug', 'Resolved', 'LabFlow\\Iot\\Gateways', ''],
            ['Bug', 'New', 'LabFlow\\Iot', ''],
          ],
          'LabFlow\\Iot',
        ],
        an: true,
      },
      {
        args: [
          [1, 2, 3, 4],
          [
            ['Bug', 'New', 'LabFlow', ''],
            ['Bug', 'New', 'LabFlow\\Booking2\\Api', ''],
            ['Bug', 'Active', 'LabFlow\\Booking\\Api\\V2', ''],
            ['Bug', 'Resolved', 'LabFlow\\Booking\\Web', ''],
          ],
          'LabFlow\\Booking',
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks startsWith without backslash separator', 'Dùng startsWith mà không kiểm dấu gạch chéo ngược'],
        ma: 'function triageAreaBugs(itemIds, items, rootArea) {\n  const root = rootArea.toLowerCase();\n  const res = [];\n  for (let i = 0; i < itemIds.length; i++) {\n    const [t, s, a, who] = items[i];\n    const sl = s.toLowerCase();\n    if (t.toLowerCase() === \'bug\' && (sl === \'new\' || sl === \'active\' || sl === \'resolved\') && who === \'\' && a.toLowerCase().startsWith(root)) {\n      res.push(itemIds[i]);\n    }\n  }\n  return res.sort((a, b) => a - b);\n}\n',
      },
      {
        ten: ['Drops Resolved bugs instead of keeping them open', 'Bỏ qua bug ở trạng thái Resolved'],
        ma: 'function triageAreaBugs(itemIds, items, rootArea) {\n  const root = rootArea.toLowerCase();\n  const prefix = root + \'\\\\\';\n  const res = [];\n  for (let i = 0; i < itemIds.length; i++) {\n    const [t, s, a, who] = items[i];\n    const sl = s.toLowerCase();\n    const al = a.toLowerCase();\n    if (t.toLowerCase() === \'bug\' && (sl === \'new\' || sl === \'active\') && who === \'\' && (al === root || al.startsWith(prefix))) {\n      res.push(itemIds[i]);\n    }\n  }\n  return res.sort((a, b) => a - b);\n}\n',
      },
      {
        ten: ['Sorts IDs lexicographically with default .sort()', 'Sắp mã phiếu theo chuỗi bằng .sort() mặc định'],
        ma: 'function triageAreaBugs(itemIds, items, rootArea) {\n  const root = rootArea.toLowerCase();\n  const prefix = root + \'\\\\\';\n  const res = [];\n  for (let i = 0; i < itemIds.length; i++) {\n    const [t, s, a, who] = items[i];\n    const sl = s.toLowerCase();\n    const al = a.toLowerCase();\n    if (t.toLowerCase() === \'bug\' && (sl === \'new\' || sl === \'active\' || sl === \'resolved\') && who === \'\' && (al === root || al.startsWith(prefix))) {\n      res.push(itemIds[i]);\n    }\n  }\n  return res.sort();\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Roll up remaining Story Points per Feature',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'featureRemainingPoints',
    kieu: '(int[] itemIds, string[] itemTypes, string[] states, int[] parentIds, int[] storyPoints) -> int[][]',
    kn: ['tree traversal', 'cycle detection', 'aggregation', 'sorting'],
    en: '<p>Before Monday’s status call on LabFlow, the customer asks how many Story Points remain in each Feature. This function is a simplified model of an Azure Boards Agile rollup query (using parent–child links locally, without Azure Analytics views or custom process rules, and applying the nearest-Feature simplification below).</p><p>You are given five parallel arrays describing the project’s work items: <code>itemIds</code> (unique positive integers), <code>itemTypes</code> (one of <code>Epic</code>, <code>Feature</code>, <code>User Story</code>, <code>Task</code>, <code>Bug</code>, <code>Issue</code>), Agile <code>states</code> (<code>New</code>, <code>Active</code>, <code>Resolved</code>, <code>Closed</code>, <code>Removed</code>), <code>parentIds</code> (<code>0</code> if the item has no parent, or another work item ID), and non-negative <code>storyPoints</code>.</p><p>For every <code>Feature</code> whose state is <strong>not</strong> <code>Removed</code>, compute the total <code>storyPoints</code> of all <strong>unfinished</strong> <code>User Story</code> items belonging to it:</p><ul><li>Only items with type <code>User Story</code> contribute points (ignore points on <code>Task</code>, <code>Bug</code>, <code>Feature</code>, <code>Epic</code>, and <code>Issue</code>).</li><li>A <code>User Story</code> is unfinished if its state is <code>New</code>, <code>Active</code>, or <code>Resolved</code> (neither <code>Closed</code> nor <code>Removed</code>).</li><li>Follow <code>parentIds</code> upward from a <code>User Story</code> to find its <strong>nearest</strong> ancestor of type <code>Feature</code>. Stop if you hit <code>0</code>, a missing ID not in <code>itemIds</code>, or a previously visited ID (cycle). If that nearest <code>Feature</code> is <code>Removed</code>, or no <code>Feature</code> ancestor exists, the story does not count toward any Feature. <em>Simplification convention:</em> this problem attributes each story only to its nearest <code>Feature</code> so points are not double-counted; real Azure Boards rollup sums all descendants, including through nested Features.</li></ul><p>Return an array of <code>[featureId, remainingPoints]</code> pairs for every non-<code>Removed</code> Feature (including Features with <code>0</code> remaining points), ordered by <code>remainingPoints</code> <strong>descending</strong>, then <code>featureId</code> <strong>ascending</strong>.</p>',
    vi: '<p>Trước buổi họp tiến độ sáng thứ Hai của LabFlow, khách hàng hỏi mỗi Feature còn lại bao nhiêu Story Points chưa xong. Hàm này là mô hình rút gọn của báo cáo cộng dồn theo quan hệ cha–con trong quy trình Agile của Azure Boards (tính trực tiếp trên mảng thay vì gọi Analytics views hay luật tuỳ biến, và áp dụng quy ước rút gọn theo Feature gần nhất nêu bên dưới).</p><p>Cho năm mảng song song mô tả các work item: <code>itemIds</code> (mã nguyên dương không trùng), <code>itemTypes</code> (một trong <code>Epic</code>, <code>Feature</code>, <code>User Story</code>, <code>Task</code>, <code>Bug</code>, <code>Issue</code>), trạng thái Agile <code>states</code> (<code>New</code>, <code>Active</code>, <code>Resolved</code>, <code>Closed</code>, <code>Removed</code>), <code>parentIds</code> (<code>0</code> nếu không có cha, hoặc mã của một phiếu khác), và <code>storyPoints</code> nguyên không âm.</p><p>Với mỗi <code>Feature</code> có trạng thái <strong>khác</strong> <code>Removed</code>, tính tổng <code>storyPoints</code> của mọi <code>User Story</code> <strong>chưa xong</strong> thuộc về nó:</p><ul><li>Chỉ các phiếu loại <code>User Story</code> mới cộng điểm (bỏ qua điểm ghi trên <code>Task</code>, <code>Bug</code>, <code>Feature</code>, <code>Epic</code>, <code>Issue</code>).</li><li>Một <code>User Story</code> là chưa xong nếu trạng thái là <code>New</code>, <code>Active</code>, hoặc <code>Resolved</code> (không phải <code>Closed</code> hay <code>Removed</code>).</li><li>Lần ngược theo <code>parentIds</code> từ mỗi <code>User Story</code> để tìm tổ tiên loại <code>Feature</code> <strong>gần nhất</strong>. Dừng khi gặp <code>0</code>, mã cha không tồn tại trong <code>itemIds</code>, hoặc mã đã đi qua (vòng lặp). Nếu <code>Feature</code> gần nhất đó đang <code>Removed</code>, hoặc không có tổ tiên <code>Feature</code> nào, story đó không cộng vào Feature nào. <em>Quy ước rút gọn của bài:</em> mỗi story chỉ tính cho <code>Feature</code> gần nhất để không cộng trùng; rollup thật của Azure Boards cộng mọi hậu duệ, kể cả qua Feature lồng nhau.</li></ul><p>Trả về mảng các cặp <code>[featureId, remainingPoints]</code> cho mọi Feature khác <code>Removed</code> (kể cả Feature còn <code>0</code> điểm), sắp theo <code>remainingPoints</code> <strong>giảm dần</strong>, nếu bằng nhau thì <code>featureId</code> <strong>tăng dần</strong>.</p>',
    yc: [
      ['All string comparisons in this problem are exact (case-sensitive) Agile names.', 'Mọi phép so sánh chuỗi trong bài này khớp chính xác chữ hoa thường theo tên Agile chuẩn.'],
      ['A <code>Closed</code> Feature is still included in the output (its remaining points may be <code>0</code>, or positive if an unfinished story is still linked under it).', 'Một Feature ở trạng thái <code>Closed</code> vẫn nằm trong kết quả (điểm còn lại có thể là <code>0</code>, hoặc dương nếu vẫn còn story chưa xong gắn dưới nó).'],
      ['If there are no non-<code>Removed</code> Features (or arrays are empty), return <code>[]</code>.', 'Nếu không có Feature nào khác <code>Removed</code> (hoặc mảng rỗng), trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Build a map from each <code>itemIds[i]</code> to its index <code>i</code> so you can jump to a parent in O(1) time.', 'Tạo một Map ánh xạ từ <code>itemIds[i]</code> sang chỉ số <code>i</code> để tra phiếu cha trong O(1).'],
      ['Initialize a map of <code>featureId -&gt; 0</code> for every <code>Feature</code> whose state is not <code>Removed</code> so zero-point Features are never dropped.', 'Khởi tạo sẵn Map <code>featureId -&gt; 0</code> cho mọi <code>Feature</code> khác <code>Removed</code> để không bỏ sót Feature có 0 điểm.'],
      ['When walking upward from an unfinished <code>User Story</code>, keep a <code>visited</code> set to break cycles, and stop immediately at the <em>first</em> ancestor with type <code>Feature</code>.', 'Khi lần ngược từ một <code>User Story</code> chưa xong, giữ tập <code>visited</code> để tránh vòng lặp, và dừng ngay tại tổ tiên <em>đầu tiên</em> có loại <code>Feature</code>.'],
    ],
    loi: [
      ['Checking only the direct <code>parentIds[i]</code> instead of walking upward, which misses stories nested under another story.', 'Chỉ kiểm tra cha trực tiếp <code>parentIds[i]</code> thay vì lần lên trên, làm sót story nằm dưới một story khác.'],
      ['Continuing upward past a <code>Feature</code> (especially a <code>Removed</code> one) and adding points to a grandparent Feature, violating this problem’s nearest-Feature convention.', 'Lần vượt qua một <code>Feature</code> (nhất là Feature đã <code>Removed</code>) rồi cộng điểm lên Feature cấp trên, trái với quy ước chỉ tính cho Feature gần nhất của bài.'],
      ['Forgetting cycle detection on messy <code>parentIds</code>, or adding points from <code>Task</code> and <code>Bug</code> items.', 'Quên chống vòng lặp khi <code>parentIds</code> có dữ liệu lỗi, hoặc cộng cả điểm từ <code>Task</code> và <code>Bug</code>.'],
    ],
    gt: [
      'Customer status reports rely on parent–child rollup across Features; validating the chain catches orphan stories, nested Feature mislinks, and leftover Resolved work before the sprint review.',
      'Báo cáo tiến độ cho khách hàng dựa vào phép cộng dồn cha–con lên từng Feature; lần đúng chuỗi liên kết giúp phát hiện story mồ côi, nối nhầm tầng và các mục Resolved còn treo trước buổi sprint review.',
    ],
    tns: [
      tn('parent–child link', 'liên kết cha–con'),
      tn('Story Points', 'điểm ước lượng story'),
      tn('orphan work item', 'phiếu việc mồ côi'),
    ],
    dau: '/** Returns [featureId, remainingPoints] for non-Removed Features, sorted by points desc then featureId asc */\nfunction featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  const indexById = new Map();\n  const totals = new Map();\n  for (let i = 0; i < itemIds.length; i++) {\n    indexById.set(itemIds[i], i);\n    if (itemTypes[i] === \'Feature\' && states[i] !== \'Removed\') {\n      totals.set(itemIds[i], 0);\n    }\n  }\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] !== \'User Story\') continue;\n    const st = states[i];\n    if (st !== \'New\' && st !== \'Active\' && st !== \'Resolved\') continue;\n    const visited = new Set([itemIds[i]]);\n    let curParent = parentIds[i];\n    while (curParent !== 0 && indexById.has(curParent) && !visited.has(curParent)) {\n      visited.add(curParent);\n      const idx = indexById.get(curParent);\n      if (itemTypes[idx] === \'Feature\') {\n        if (states[idx] !== \'Removed\') {\n          totals.set(curParent, totals.get(curParent) + storyPoints[i]);\n        }\n        break;\n      }\n      curParent = parentIds[idx];\n    }\n  }\n  const out = [];\n  for (const [fid, pts] of totals.entries()) out.push([fid, pts]);\n  out.sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));\n  return out;\n}\n',
    cases: [
      {
        args: [
          [1, 2, 3, 5, 6, 7, 8, 11, 13],
          ['Epic', 'Feature', 'Feature', 'User Story', 'User Story', 'User Story', 'User Story', 'Bug', 'Task'],
          ['Active', 'Active', 'Active', 'Active', 'New', 'New', 'Closed', 'Active', 'Active'],
          [0, 1, 1, 2, 2, 3, 2, 2, 0],
          [0, 0, 0, 5, 3, 5, 2, 3, 4],
        ],
      },
      {
        args: [
          [20, 10, 15, 21, 11],
          ['Feature', 'Feature', 'Feature', 'User Story', 'User Story'],
          ['Active', 'Active', 'New', 'Resolved', 'Active'],
          [0, 0, 0, 20, 10],
          [0, 0, 0, 5, 5],
        ],
      },
      {
        args: [
          [1, 2, 5, 6, 7, 8],
          ['Epic', 'Feature', 'User Story', 'User Story', 'User Story', 'User Story'],
          ['Active', 'Active', 'Closed', 'Active', 'New', 'Active'],
          [0, 1, 2, 5, 0, 1],
          [0, 0, 3, 4, 8, 5],
        ],
      },
      { args: [[], [], [], [], []], an: true },
      {
        args: [
          [2, 5, 6, 7, 8, 9],
          ['Feature', 'User Story', 'User Story', 'User Story', 'User Story', 'User Story'],
          ['Active', 'Active', 'New', 'New', 'Active', 'Resolved'],
          [0, 6, 5, 999, 2, 8],
          [0, 5, 3, 8, 2, 3],
        ],
        an: true,
      },
      {
        args: [
          [2, 3, 4, 5, 6, 7],
          ['Feature', 'Feature', 'Feature', 'Feature', 'User Story', 'User Story'],
          ['Active', 'Active', 'Active', 'Removed', 'Active', 'New'],
          [0, 2, 0, 4, 3, 5],
          [0, 0, 0, 0, 8, 13],
        ],
        an: true,
      },
      {
        args: [
          [10, 11, 12, 13, 14, 15],
          ['Feature', 'User Story', 'User Story', 'Bug', 'Task', 'User Story'],
          ['Closed', 'Removed', 'Closed', 'Active', 'New', 'Resolved'],
          [0, 10, 10, 10, 10, 10],
          [99, 8, 5, 3, 2, 1],
        ],
        an: true,
      },
      {
        args: [
          [1, 2, 3],
          ['Epic', 'Feature', 'User Story'],
          ['Active', 'Removed', 'Active'],
          [0, 1, 2],
          [0, 0, 5],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only direct parentId instead of walking ancestors', 'Chỉ kiểm cha trực tiếp thay vì lần ngược lên tổ tiên'],
        ma: 'function featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  const totals = new Map();\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] === \'Feature\' && states[i] !== \'Removed\') totals.set(itemIds[i], 0);\n  }\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] !== \'User Story\') continue;\n    if (states[i] !== \'New\' && states[i] !== \'Active\' && states[i] !== \'Resolved\') continue;\n    if (totals.has(parentIds[i])) totals.set(parentIds[i], totals.get(parentIds[i]) + storyPoints[i]);\n  }\n  return [...totals.entries()].sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));\n}\n',
      },
      {
        ten: ['Ignores Resolved stories as already finished', 'Coi User Story ở trạng thái Resolved là đã xong'],
        ma: 'function featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  const indexById = new Map();\n  const totals = new Map();\n  for (let i = 0; i < itemIds.length; i++) {\n    indexById.set(itemIds[i], i);\n    if (itemTypes[i] === \'Feature\' && states[i] !== \'Removed\') totals.set(itemIds[i], 0);\n  }\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] !== \'User Story\') continue;\n    if (states[i] !== \'New\' && states[i] !== \'Active\') continue;\n    const visited = new Set([itemIds[i]]);\n    let p = parentIds[i];\n    while (p !== 0 && indexById.has(p) && !visited.has(p)) {\n      visited.add(p);\n      const idx = indexById.get(p);\n      if (itemTypes[idx] === \'Feature\') {\n        if (states[idx] !== \'Removed\') totals.set(p, totals.get(p) + storyPoints[i]);\n        break;\n      }\n      p = parentIds[idx];\n    }\n  }\n  return [...totals.entries()].sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));\n}\n',
      },
      {
        ten: ['Walks past Removed or nested Features to ancestor Features', 'Đi xuyên qua Feature con hoặc Feature Removed lên Feature cấp trên'],
        ma: 'function featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  const indexById = new Map();\n  const totals = new Map();\n  for (let i = 0; i < itemIds.length; i++) {\n    indexById.set(itemIds[i], i);\n    if (itemTypes[i] === \'Feature\' && states[i] !== \'Removed\') totals.set(itemIds[i], 0);\n  }\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] !== \'User Story\') continue;\n    if (states[i] !== \'New\' && states[i] !== \'Active\' && states[i] !== \'Resolved\') continue;\n    const visited = new Set([itemIds[i]]);\n    let p = parentIds[i];\n    while (p !== 0 && indexById.has(p) && !visited.has(p)) {\n      visited.add(p);\n      const idx = indexById.get(p);\n      if (itemTypes[idx] === \'Feature\' && states[idx] !== \'Removed\') {\n        totals.set(p, totals.get(p) + storyPoints[i]);\n      }\n      p = parentIds[idx];\n    }\n  }\n  return [...totals.entries()].sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));\n}\n',
      },
      {
        ten: ['Sums storyPoints from Bug and Task items too', 'Cộng cả storyPoints từ Bug và Task'],
        ma: 'function featureRemainingPoints(itemIds, itemTypes, states, parentIds, storyPoints) {\n  const indexById = new Map();\n  const totals = new Map();\n  for (let i = 0; i < itemIds.length; i++) {\n    indexById.set(itemIds[i], i);\n    if (itemTypes[i] === \'Feature\' && states[i] !== \'Removed\') totals.set(itemIds[i], 0);\n  }\n  for (let i = 0; i < itemIds.length; i++) {\n    if (itemTypes[i] === \'Feature\' || itemTypes[i] === \'Epic\') continue;\n    if (states[i] !== \'New\' && states[i] !== \'Active\' && states[i] !== \'Resolved\') continue;\n    const visited = new Set([itemIds[i]]);\n    let p = parentIds[i];\n    while (p !== 0 && indexById.has(p) && !visited.has(p)) {\n      visited.add(p);\n      const idx = indexById.get(p);\n      if (itemTypes[idx] === \'Feature\') {\n        if (states[idx] !== \'Removed\') totals.set(p, totals.get(p) + storyPoints[i]);\n        break;\n      }\n      p = parentIds[idx];\n    }\n  }\n  return [...totals.entries()].sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));\n}\n',
      },
    ],
  }),
]);
