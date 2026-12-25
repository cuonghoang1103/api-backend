/** FDE 0.1 — việc vặt ngoài phạm vi và nhu cầu lặp lại cần đưa về nhóm sản phẩm. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-0-1-vai-tro', '0.1 FDE and the neighboring jobs', [
  bai({
    ten: 'How much time went to side favors?',
    kho: 'EASY',
    phut: 9,
    ham: 'countSideFavors',
    kieu: '(string[] requestTags, int[] minutes, string[] scopeTags) -> int[]',
    kn: ['filtering', 'set'],
    en: '<p>At Co Trang Delivery, people ask you for small favors alongside your agreed project work: fixing a printer, tweaking a spreadsheet, or pulling a one-off report. You log each request in two lists of the same length: <code>requestTags[i]</code> is its category tag, and <code>minutes[i]</code> is how many minutes you spent on it. Any request whose tag is <strong>not</strong> in <code>scopeTags</code> is a side favor. Return <code>[favorCount, favorMinutes]</code>: how many requests were side favors, and the total minutes spent on them.</p>',
    vi: '<p>Ở Chuyển phát Cò Trắng, mọi người nhờ bạn làm vài việc vặt xen giữa dự án đã thống nhất: sửa máy in, chỉnh bảng tính, hay xuất một báo cáo lẻ. Bạn ghi từng yêu cầu vào hai danh sách cùng độ dài: <code>requestTags[i]</code> là nhãn phân loại, còn <code>minutes[i]</code> là số phút bạn bỏ ra. Yêu cầu nào có nhãn <strong>không</strong> nằm trong <code>scopeTags</code> thì là việc vặt ngoài phạm vi. Trả về <code>[favorCount, favorMinutes]</code>: số yêu cầu ngoài phạm vi và tổng số phút bạn đã dành cho chúng.</p>',
    yc: [
      ['Tag matching is exact (case-sensitive).', 'So khớp nhãn chính xác (phân biệt chữ hoa, chữ thường).'],
      ['If <code>requestTags</code> is empty, or every request is in scope, return <code>[0, 0]</code>.', 'Nếu <code>requestTags</code> rỗng, hoặc mọi yêu cầu đều nằm trong phạm vi, trả về <code>[0, 0]</code>.'],
      ['A side favor with <code>0</code> minutes still counts toward <code>favorCount</code>. <code>scopeTags</code> may be empty or contain duplicates.', 'Việc vặt tốn <code>0</code> phút vẫn được tính vào <code>favorCount</code>. <code>scopeTags</code> có thể rỗng hoặc có nhãn trùng nhau.'],
    ],
    goiY: [
      ['Put <code>scopeTags</code> into a set first so checking each request is fast and clear.', 'Đưa <code>scopeTags</code> vào một tập hợp trước để kiểm tra từng yêu cầu cho gọn.'],
      ['Loop through the requests once, and when a tag is not in the set, add 1 to the count and add <code>minutes[i]</code> to the total.', 'Duyệt qua danh sách yêu cầu một lượt; khi nhãn không có trong tập hợp, cộng 1 vào số đếm và cộng <code>minutes[i]</code> vào tổng.'],
    ],
    loi: [
      ['Counting requests that <em>are</em> in scope instead of the ones outside scope.', 'Đếm nhầm các yêu cầu <em>nằm trong</em> phạm vi thay vì ngoài phạm vi.'],
      ['Skipping side favors with 0 minutes when incrementing <code>favorCount</code>, or counting unique out-of-scope tags instead of requests.', 'Bỏ qua việc vặt tốn 0 phút khi cộng <code>favorCount</code>, hoặc chỉ đếm số nhãn khác nhau thay vì số yêu cầu.'],
    ],
    gt: [
      '<p>Saying yes to small favors feels polite until they quietly eat half your week. Logging every request against the agreed scope gives you plain numbers for a calm conversation.</p>',
      '<p>Gật đầu với từng việc vặt nghe rất lịch sự cho tới khi chúng âm thầm ăn hết nửa tuần của bạn. Ghi lại mọi yêu cầu rồi so với phạm vi giúp bạn có con số rõ ràng để trao đổi nhẹ nhàng.</p>',
    ],
    tns: [tn('scope', 'phạm vi dự án'), tn('side favor', 'việc vặt ngoài phạm vi')],
    dau: '/** Returns [favorCount, favorMinutes] for requests whose tag is not in scopeTags */\nfunction countSideFavors(requestTags, minutes, scopeTags) {\n  // Write your solution here\n  return [0, 0];\n}\n',
    giai: 'function countSideFavors(requestTags, minutes, scopeTags) {\n  const allowed = new Set(scopeTags);\n  let favorCount = 0;\n  let favorMinutes = 0;\n  for (let i = 0; i < requestTags.length; i++) {\n    if (!allowed.has(requestTags[i])) {\n      favorCount++;\n      favorMinutes += minutes[i];\n    }\n  }\n  return [favorCount, favorMinutes];\n}\n',
    cases: [
      { args: [['draft-fix', 'printer', 'scan-sync', 'excel-report'], [40, 25, 60, 35], ['draft-fix', 'scan-sync']] },
      { args: [['draft-fix', 'scan-sync'], [30, 45], ['draft-fix', 'scan-sync', 'runbook']] },
      { args: [['printer', 'printer', 'wifi'], [15, 20, 10], ['draft-fix']] },
      { args: [[], [], ['draft-fix']], an: true },
      { args: [['printer', 'report'], [0, 25], ['draft-fix']], an: true },
      { args: [['Draft-Fix', 'draft-fix'], [20, 30], ['draft-fix', 'draft-fix']], an: true },
      { args: [['printer', 'wifi'], [12, 18], []], an: true },
    ],
    saiMau: [
      {
        ten: ['Counts in-scope requests instead of side favors', 'Đếm việc trong phạm vi thay vì ngoài phạm vi'],
        ma: 'function countSideFavors(requestTags, minutes, scopeTags) {\n  const allowed = new Set(scopeTags);\n  let c = 0, m = 0;\n  for (let i = 0; i < requestTags.length; i++) {\n    if (allowed.has(requestTags[i])) { c++; m += minutes[i]; }\n  }\n  return [c, m];\n}\n',
      },
      {
        ten: ['Skips zero-minute side favors', 'Bỏ qua việc vặt tốn 0 phút'],
        ma: 'function countSideFavors(requestTags, minutes, scopeTags) {\n  const allowed = new Set(scopeTags);\n  let c = 0, m = 0;\n  for (let i = 0; i < requestTags.length; i++) {\n    if (!allowed.has(requestTags[i]) && minutes[i] > 0) { c++; m += minutes[i]; }\n  }\n  return [c, m];\n}\n',
      },
      {
        ten: ['Counts unique out-of-scope tags instead of requests', 'Chỉ đếm số nhãn ngoài phạm vi khác nhau thay vì số yêu cầu'],
        ma: 'function countSideFavors(requestTags, minutes, scopeTags) {\n  const allowed = new Set(scopeTags);\n  const seen = new Set();\n  let m = 0;\n  for (let i = 0; i < requestTags.length; i++) {\n    if (!allowed.has(requestTags[i])) { seen.add(requestTags[i]); m += minutes[i]; }\n  }\n  return [seen.size, m];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which requests belong to the product team?',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'productPatterns',
    kieu: '(string[] customers, string[] needs, int minCustomers) -> string[]',
    kn: ['grouping', 'distinct count', 'sorting'],
    en: '<p>When one customer asks for something, an FDE handles it on site. When several customers ask for the same thing, it belongs to the product team. You collect requests from multiple customers in two lists of the same length: <code>customers[i]</code> asked for <code>needs[i]</code>. A customer may mention the same need many times, but that still counts as <strong>one</strong> customer. Return every need requested by at least <code>minCustomers</code> distinct customers.</p>',
    vi: '<p>Một khách hỏi thì FDE xử lý tại chỗ. Nhiều khách cùng hỏi một thứ thì việc đó thuộc về nhóm sản phẩm. Bạn gom yêu cầu từ nhiều khách vào hai danh sách cùng độ dài: <code>customers[i]</code> đã hỏi về <code>needs[i]</code>. Một khách có thể nhắc lại cùng một nhu cầu nhiều lần, nhưng vẫn chỉ tính là <strong>một</strong> khách. Trả về mọi nhu cầu được ít nhất <code>minCustomers</code> khách khác nhau yêu cầu.</p>',
    yc: [
      ['Sort the result from most distinct customers to fewest. If two needs tie, sort them alphabetically (A to Z).', 'Sắp kết quả theo số khách khác nhau giảm dần. Hai nhu cầu bằng nhau thì xếp theo thứ tự chữ cái (A tới Z).'],
      ['If the lists are empty or no need reaches <code>minCustomers</code>, return an empty list <code>[]</code>.', 'Nếu danh sách rỗng hoặc không có nhu cầu nào đạt <code>minCustomers</code>, trả về danh sách rỗng <code>[]</code>.'],
      ['<code>minCustomers</code> is at least 1. Customer names and need names are exact strings (case-sensitive); need names use lowercase letters and hyphens.', '<code>minCustomers</code> ít nhất là 1. Tên khách và tên nhu cầu so khớp chính xác (phân biệt hoa thường); tên nhu cầu dùng chữ thường và dấu gạch ngang.'],
    ],
    goiY: [
      ['Group by need: map each need to a set of customers who asked for it.', 'Gom theo nhu cầu: ánh xạ mỗi nhu cầu tới một tập hợp các khách đã yêu cầu nó.'],
      ['Keep only needs whose set size is at least <code>minCustomers</code>, then sort by size descending and name ascending.', 'Chỉ giữ các nhu cầu có kích thước tập hợp từ <code>minCustomers</code> trở lên, rồi sắp theo kích thước giảm dần và tên tăng dần.'],
    ],
    loi: [
      ['Counting total mentions instead of distinct customers: one customer asking four times looks like four customers.', 'Đếm tổng số lần nhắc thay vì số khách khác nhau: một khách hỏi bốn lần bị tính thành bốn khách.'],
      ['Forgetting the alphabetical tie-breaker, or using <code>&gt;</code> instead of <code>&gt;=</code> when comparing with <code>minCustomers</code>.', 'Quên quy tắc xếp chữ cái khi bằng nhau, hoặc dùng <code>&gt;</code> thay vì <code>&gt;=</code> khi so với <code>minCustomers</code>.'],
    ],
    gt: [
      '<p>Saying "customers keep asking for Excel import" sounds like a feeling. Handing the product team a clean list of distinct customers turns field notes into product evidence.</p>',
      '<p>Nói "khách hay hỏi nhập Excel lắm" nghe chỉ như cảm giác. Đưa nhóm sản phẩm danh sách rõ từng khách khác nhau biến ghi chép hiện trường thành bằng chứng sản phẩm.</p>',
    ],
    tns: [tn('product pattern', 'nhu cầu lặp lại thành tính năng sản phẩm')],
    dau: '/** Returns needs requested by at least minCustomers distinct customers */\nfunction productPatterns(customers, needs, minCustomers) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function productPatterns(customers, needs, minCustomers) {\n  const byNeed = new Map();\n  for (let i = 0; i < needs.length; i++) {\n    if (!byNeed.has(needs[i])) byNeed.set(needs[i], new Set());\n    byNeed.get(needs[i]).add(customers[i]);\n  }\n  const result = [];\n  for (const [need, set] of byNeed.entries()) {\n    if (set.size >= minCustomers) result.push([need, set.size]);\n  }\n  result.sort((a, b) => {\n    if (b[1] !== a[1]) return b[1] - a[1];\n    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;\n  });\n  return result.map((entry) => entry[0]);\n}\n',
    cases: [
      { args: [['CoTrang', 'AnKhang', 'NamBooks', 'CoTrang', 'MinhBakery', 'AnKhang'], ['excel-import', 'excel-import', 'excel-import', 'cod-alert', 'excel-import', 'cod-alert'], 2] },
      { args: [['CoTrang', 'CoTrang', 'CoTrang', 'CoTrang'], ['excel-import', 'excel-import', 'excel-import', 'excel-import'], 2] },
      { args: [['CoTrang', 'VyShop', 'CoTrang', 'VyShop'], ['sms-alert', 'sms-alert', 'cod-export', 'cod-export'], 2] },
      { args: [[], [], 1], an: true },
      { args: [['CoTrang', 'AnKhang', 'VyShop', 'CoTrang', 'NamBooks', 'VyShop'], ['zebra-tag', 'zebra-tag', 'api-log', 'api-log', 'api-log', 'zebra-tag'], 3], an: true },
      { args: [['CoTrang', 'AnKhang', 'NamBooks'], ['excel-import', 'cod-export', 'sms-alert'], 1], an: true },
      { args: [['CoTrang', 'coTrang', 'CoTrang'], ['scan-fix', 'scan-fix', 'scan-fix'], 2], an: true },
    ],
    saiMau: [
      {
        ten: ['Counts total mentions instead of distinct customers', 'Đếm tổng số lần nhắc thay vì số khách khác nhau'],
        ma: 'function productPatterns(customers, needs, minCustomers) {\n  const counts = {};\n  for (const n of needs) counts[n] = (counts[n] || 0) + 1;\n  return Object.entries(counts)\n    .filter(([, c]) => c >= minCustomers)\n    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))\n    .map(([n]) => n);\n}\n',
      },
      {
        ten: ['Uses > instead of >= for minCustomers', 'Dùng > thay vì >= khi so với minCustomers'],
        ma: 'function productPatterns(customers, needs, minCustomers) {\n  const byNeed = new Map();\n  for (let i = 0; i < needs.length; i++) {\n    if (!byNeed.has(needs[i])) byNeed.set(needs[i], new Set());\n    byNeed.get(needs[i]).add(customers[i]);\n  }\n  const res = [];\n  for (const [need, set] of byNeed.entries()) {\n    if (set.size > minCustomers) res.push([need, set.size]);\n  }\n  res.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n  return res.map((x) => x[0]);\n}\n',
      },
      {
        ten: ['Omits alphabetical tie-breaker', 'Thiếu quy tắc xếp theo chữ cái khi bằng nhau'],
        ma: 'function productPatterns(customers, needs, minCustomers) {\n  const byNeed = new Map();\n  for (let i = 0; i < needs.length; i++) {\n    if (!byNeed.has(needs[i])) byNeed.set(needs[i], new Set());\n    byNeed.get(needs[i]).add(customers[i]);\n  }\n  const res = [];\n  for (const [need, set] of byNeed.entries()) {\n    if (set.size >= minCustomers) res.push([need, set.size]);\n  }\n  res.sort((a, b) => b[1] - a[1]);\n  return res.map((x) => x[0]);\n}\n',
      },
    ],
  }),
]);
