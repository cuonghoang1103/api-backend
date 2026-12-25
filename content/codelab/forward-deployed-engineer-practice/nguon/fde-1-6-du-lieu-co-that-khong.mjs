/** FDE 1.6 — kiểm dữ liệu có thật không: rút mã đơn hợp lệ từ lời nhắn và đếm phễu lượt quét mới. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-1-6-du-lieu-co-that-khong', '1.6 Is the data really there?', [
  bai({
    ten: 'Pull the real order code out of the message', kho: 'EASY', phut: 12, ham: 'findRealOrder', kieu: '(string codeField, string message, string[] knownOrders) -> string', kn: ['text scanning', 'validation', 'set'],
    en: '<p>At Co Trang, over 40% of tickets have a blank order-code field even when the customer typed the code in the message. Search <code>codeField</code> first, then <code>message</code>, from left to right. A candidate code is the letters <code>CT</code> (any letter case), followed by zero or more spaces (<code>\' \'</code>) or hyphens (<code>\'-\'</code>), followed by <strong>exactly 6 digits</strong> (the character right after the 6th digit, if any, must not be a digit). Normalize each candidate to <code>"CT"</code> plus its 6 digits, and return the <strong>first</strong> candidate that exists in <code>knownOrders</code>, or <code>""</code> if none matches.</p>',
    vi: '<p>Ở Cò Trắng, hơn 40% số phiếu để trống ô mã đơn dù khách đã gõ mã ngay trong lời nhắn. Tìm trong <code>codeField</code> trước, rồi tới <code>message</code>, từ trái sang phải. Một mã ứng viên gồm chữ <code>CT</code> (không phân biệt hoa thường), theo sau là không hoặc nhiều dấu cách (<code>\' \'</code>) hoặc gạch ngang (<code>\'-\'</code>), rồi <strong>đúng 6 chữ số</strong> (ký tự ngay sau chữ số thứ 6, nếu có, không được là chữ số). Chuẩn hoá mỗi ứng viên thành <code>"CT"</code> kèm 6 chữ số đó, và trả về ứng viên <strong>đầu tiên</strong> có thật trong <code>knownOrders</code>, hoặc <code>""</code> nếu không khớp mã nào.</p>',
    yc: [
      ['Every entry in <code>knownOrders</code> is already normalized (<code>"CT"</code> plus 6 digits).', 'Mọi phần tử trong <code>knownOrders</code> đã chuẩn hoá sẵn (<code>"CT"</code> kèm 6 chữ số).'],
      ['If <code>codeField</code> holds a typo not in <code>knownOrders</code>, keep scanning the rest of <code>codeField</code> and then <code>message</code>.', 'Nếu <code>codeField</code> chứa mã gõ nhầm không có trong <code>knownOrders</code>, tiếp tục tìm phần còn lại của <code>codeField</code> rồi sang <code>message</code>.'],
      ['A run of 7 or more digits after <code>CT</code> (such as <code>CT1180029</code>) is not a valid 6-digit code.', 'Chuỗi 7 chữ số trở lên sau <code>CT</code> (như <code>CT1180029</code>) không phải mã 6 số hợp lệ.'],
      ['If <code>knownOrders</code> is empty, return <code>""</code>.', 'Nếu <code>knownOrders</code> rỗng, trả về <code>""</code>.'],
    ],
    goiY: [
      ['Put <code>knownOrders</code> in a Set for fast lookup, then scan <code>codeField</code> and <code>message</code> in that order.', 'Đưa <code>knownOrders</code> vào một Set để tra nhanh, rồi quét lần lượt <code>codeField</code> và <code>message</code>.'],
      ['A case-insensitive regex such as <code>/ct[ -]*([0-9]{6})(?![0-9])/gi</code> checks both the separator and that no 7th digit follows.', 'Biểu thức chính quy không phân biệt hoa thường như <code>/ct[ -]*([0-9]{6})(?![0-9])/gi</code> kiểm luôn dấu nối lẫn điều kiện không có chữ số thứ 7 phía sau.'],
    ],
    loi: [
      ['Returning the first pattern match without verifying that it exists in <code>knownOrders</code>.', 'Trả ngay chuỗi khớp đầu tiên mà không kiểm xem mã đó có thật trong <code>knownOrders</code> hay không.'],
      ['Skipping <code>message</code> whenever <code>codeField</code> is non-empty, even if <code>codeField</code> has a typo.', 'Bỏ qua <code>message</code> hễ <code>codeField</code> khác rỗng, kể cả khi <code>codeField</code> bị gõ sai.'],
      ['Matching only uppercase <code>CT</code>, or taking the first 6 digits of a 7-digit number.', 'Chỉ khớp chữ hoa <code>CT</code>, hoặc cắt lấy 6 số đầu của một dãy 7 chữ số.'],
    ],
    gt: [
      'Linking tickets to real orders is the first check in the data chain. At Co Trang, a small script like this lifted matched tickets from 55% to 77% with zero AI cost.',
      'Nối phiếu với đơn có thật là phép kiểm đầu tiên của chuỗi dữ liệu. Ở Cò Trắng, vài dòng code thế này nâng tỉ lệ nối được từ 55% lên 77% mà không tốn đồng chi phí AI nào.',
    ],
    tns: [tn('coverage', 'độ phủ dữ liệu'), tn('regular expression', 'biểu thức chính quy')],
    dau: '/** Finds the first normalized "CT######" code in codeField then message that exists in knownOrders, or "" */\nfunction findRealOrder(codeField, message, knownOrders) {\n  // Write your solution here\n  return \'\';\n}\n',
    giai: 'function findRealOrder(codeField, message, knownOrders) {\n  const valid = new Set(knownOrders);\n  if (valid.size === 0) return \'\';\n  const pattern = /ct[ -]*([0-9]{6})(?![0-9])/gi;\n  for (const text of [codeField, message]) {\n    pattern.lastIndex = 0;\n    let m;\n    while ((m = pattern.exec(text)) !== null) {\n      const code = \'CT\' + m[1];\n      if (valid.has(code)) return code;\n    }\n  }\n  return \'\';\n}\n',
    cases: [
      { args: ['', 'Don ct-118002 toi dau roi', ['CT118001', 'CT118002']] },
      { args: ['CT999999', 'Sorry, meant CT 118001', ['CT118001', 'CT118002']] },
      { args: ['', 'When will my parcel arrive?', ['CT118001']] },
      { args: ['CT 118002', 'Also check CT118001', ['CT118001', 'CT118002']], an: true },
      { args: ['', 'Ref CT1180029 and Ct--118003!', ['CT118002', 'CT118003']], an: true },
      { args: ['CT118001', 'CT118001', []], an: true },
      { args: ['ct118009 ct118004', 'CT118001', ['CT118001', 'CT118004']], an: true },
    ],
    saiMau: [
      {
        ten: ['Does not check membership in knownOrders', 'Không kiểm tra mã có trong knownOrders'],
        ma: 'function findRealOrder(codeField, message, knownOrders) {\n  const pattern = /ct[ -]*([0-9]{6})(?![0-9])/gi;\n  for (const text of [codeField, message]) {\n    pattern.lastIndex = 0;\n    const m = pattern.exec(text);\n    if (m) return \'CT\' + m[1];\n  }\n  return \'\';\n}\n',
      },
      {
        ten: ['Case-sensitive match misses lowercase ct', 'Phân biệt hoa thường nên sót chữ ct viết thường'],
        ma: 'function findRealOrder(codeField, message, knownOrders) {\n  const valid = new Set(knownOrders);\n  const pattern = /CT[ -]*([0-9]{6})(?![0-9])/g;\n  for (const text of [codeField, message]) {\n    pattern.lastIndex = 0;\n    let m;\n    while ((m = pattern.exec(text)) !== null) {\n      const code = \'CT\' + m[1];\n      if (valid.has(code)) return code;\n    }\n  }\n  return \'\';\n}\n',
      },
      {
        ten: ['Accepts the first 6 digits of a 7-digit number', 'Lấy 6 chữ số đầu của một dãy 7 chữ số'],
        ma: 'function findRealOrder(codeField, message, knownOrders) {\n  const valid = new Set(knownOrders);\n  const pattern = /ct[ -]*([0-9]{6})/gi;\n  for (const text of [codeField, message]) {\n    pattern.lastIndex = 0;\n    let m;\n    while ((m = pattern.exec(text)) !== null) {\n      const code = \'CT\' + m[1];\n      if (valid.has(code)) return code;\n    }\n  }\n  return \'\';\n}\n',
      },
    ],
  }),
  bai({
    ten: 'How many tickets have a fresh scan?', kho: 'MEDIUM', phut: 15, ham: 'coverageBreakdown', kieu: '(string[] ticketOrders, int[] askedAt, string[] scanOrders, int[] scanAt, int maxAge) -> int[]', kn: ['grouping', 'binary search', 'time windows'],
    en: '<p>To measure how many late-order questions Co Trang’s database can actually answer, you check the full chain at the exact minute each customer asked. Given tickets (<code>ticketOrders[i]</code> and opening minute <code>askedAt[i]</code>), scan events (<code>scanOrders[j]</code> and scan minute <code>scanAt[j]</code>), and a freshness limit <code>maxAge</code> (in minutes), classify every ticket into one of four counts and return <code>[fresh, stale, noScan, unknown]</code>:</p><ul><li><strong>unknown</strong>: <code>ticketOrders[i]</code> is <code>""</code>.</li><li><strong>noScan</strong>: <code>ticketOrders[i]</code> is non-empty, but no scan for that order has <code>scanAt[j] &lt;= askedAt[i]</code> (scans after <code>askedAt[i]</code> are in the future and do not count).</li><li><strong>fresh</strong>: there is at least one scan at or before <code>askedAt[i]</code>, and the latest such scan satisfies <code>askedAt[i] - latestScan &lt;= maxAge</code>.</li><li><strong>stale</strong>: there is at least one scan at or before <code>askedAt[i]</code>, but the latest such scan is older than <code>maxAge</code>.</li></ul>',
    vi: '<p>Để đo xem CSDL của Cò Trắng thật sự trả lời được bao nhiêu phiếu hỏi đơn, bạn kiểm cả chuỗi tại đúng phút khách đặt câu hỏi. Cho danh sách phiếu (<code>ticketOrders[i]</code> và phút mở <code>askedAt[i]</code>), nhật ký quét (<code>scanOrders[j]</code> và phút quét <code>scanAt[j]</code>), cùng giới hạn độ mới <code>maxAge</code> (phút), hãy phân loại từng phiếu vào bốn nhóm và trả về <code>[fresh, stale, noScan, unknown]</code>:</p><ul><li><strong>unknown</strong>: <code>ticketOrders[i]</code> là <code>""</code>.</li><li><strong>noScan</strong>: <code>ticketOrders[i]</code> khác rỗng, nhưng không có lượt quét nào của đơn đó có <code>scanAt[j] &lt;= askedAt[i]</code> (lượt quét sau <code>askedAt[i]</code> thuộc tương lai nên không tính).</li><li><strong>fresh</strong>: có ít nhất một lượt quét trước hoặc đúng <code>askedAt[i]</code>, và lượt gần nhất trong số đó thoả <code>askedAt[i] - latestScan &lt;= maxAge</code>.</li><li><strong>stale</strong>: có ít nhất một lượt quét trước hoặc đúng <code>askedAt[i]</code>, nhưng lượt gần nhất đã cũ hơn <code>maxAge</code>.</li></ul>',
    yc: [
      ['All timestamps (<code>askedAt</code>, <code>scanAt</code>) and <code>maxAge</code> are non-negative integers.', 'Mọi mốc thời gian (<code>askedAt</code>, <code>scanAt</code>) và <code>maxAge</code> đều là số nguyên không âm.'],
      ['<code>scanOrders</code> and <code>scanAt</code> are <strong>not</strong> guaranteed to be sorted, and an order may have zero, one, or many scans.', '<code>scanOrders</code> và <code>scanAt</code> <strong>không</strong> chắc đã sắp theo giờ, và một đơn có thể có 0, 1 hoặc nhiều lượt quét.'],
      ['A scan at <code>scanAt[j] === askedAt[i]</code> or exactly <code>maxAge</code> minutes earlier counts as <strong>fresh</strong>.', 'Lượt quét đúng phút <code>askedAt[i]</code> hoặc sớm hơn đúng <code>maxAge</code> phút đều tính là <strong>fresh</strong>.'],
      ['If <code>ticketOrders</code> is empty, return <code>[0, 0, 0, 0]</code>.', 'Nếu <code>ticketOrders</code> rỗng, trả về <code>[0, 0, 0, 0]</code>.'],
    ],
    goiY: [
      ['Group <code>scanAt</code> values by order code and sort each order’s scan times in ascending order.', 'Gom các mốc <code>scanAt</code> theo mã đơn rồi sắp tăng dần theo thời gian cho từng đơn.'],
      ['For each ticket with a non-empty order code, find the largest scan time <code>&lt;= askedAt[i]</code> (with binary search or a loop) and ignore all scans strictly after <code>askedAt[i]</code>.', 'Với mỗi phiếu có mã đơn khác rỗng, tìm mốc quét lớn nhất <code>&lt;= askedAt[i]</code> (bằng tìm nhị phân hoặc duyệt) và bỏ qua mọi lượt quét sau <code>askedAt[i]</code>.'],
      ['Check <code>ticketOrders[i] === ""</code> first, before looking up scans.', 'Kiểm <code>ticketOrders[i] === ""</code> trước khi tra bảng lượt quét.'],
    ],
    loi: [
      ['Counting a scan that happened <em>after</em> the customer asked: a scan two hours later cannot help answer the ticket on time.', 'Tính luôn lượt quét xảy ra <em>sau</em> lúc khách hỏi: lượt quét hai tiếng sau không giúp trả lời đúng lúc đó.'],
      ['Checking only the earliest scan of an order instead of the latest scan at or before <code>askedAt[i]</code>.', 'Chỉ kiểm lượt quét sớm nhất của đơn thay vì lượt quét gần nhất trước hoặc đúng <code>askedAt[i]</code>.'],
      ['Using <code>&lt;</code> instead of <code>&lt;=</code> on <code>maxAge</code>, or forgetting to handle <code>""</code> before scanning.', 'Dùng <code>&lt;</code> thay vì <code>&lt;=</code> cho <code>maxAge</code>, hoặc quên xử lý <code>""</code> trước khi tra quét.'],
    ],
    gt: [
      'This four-bucket breakdown is the ceiling for any assistant before you write a single prompt. At Co Trang it showed why only half of late-order tickets were answerable, and separated missing scans from missing order codes.',
      'Phễu bốn nhóm này là mức trần của mọi trợ lý trước khi bạn viết một dòng prompt nào. Ở Cò Trắng, nó chỉ ra vì sao chỉ một nửa phiếu hỏi đơn trả lời được, và tách bạch thiếu lượt quét khỏi thiếu mã đơn.',
    ],
    tns: [tn('freshness', 'độ mới của dữ liệu'), tn('data coverage', 'độ phủ dữ liệu')],
    dau: '/** Classifies tickets into [fresh, stale, noScan, unknown] using scans at or before askedAt */\nfunction coverageBreakdown(ticketOrders, askedAt, scanOrders, scanAt, maxAge) {\n  // Write your solution here\n  return [0, 0, 0, 0];\n}\n',
    giai: 'function coverageBreakdown(ticketOrders, askedAt, scanOrders, scanAt, maxAge) {\n  const scans = new Map();\n  for (let j = 0; j < scanOrders.length; j++) {\n    const ord = scanOrders[j];\n    if (!scans.has(ord)) scans.set(ord, []);\n    scans.get(ord).push(scanAt[j]);\n  }\n  for (const list of scans.values()) list.sort((a, b) => a - b);\n\n  let fresh = 0;\n  let stale = 0;\n  let noScan = 0;\n  let unknown = 0;\n  for (let i = 0; i < ticketOrders.length; i++) {\n    const ord = ticketOrders[i];\n    if (ord === \'\') {\n      unknown++;\n      continue;\n    }\n    const list = scans.get(ord);\n    if (!list) {\n      noScan++;\n      continue;\n    }\n    const t = askedAt[i];\n    let lo = 0;\n    let hi = list.length;\n    while (lo < hi) {\n      const mid = (lo + hi) >> 1;\n      if (list[mid] <= t) lo = mid + 1;\n      else hi = mid;\n    }\n    if (lo === 0) noScan++;\n    else if (t - list[lo - 1] <= maxAge) fresh++;\n    else stale++;\n  }\n  return [fresh, stale, noScan, unknown];\n}\n',
    cases: [
      { args: [['CT118001', 'CT118002', 'CT118003', ''], [2000, 2000, 2000, 2000], ['CT118001', 'CT118002', 'CT118003'], [1500, 300, 2120], 1440] },
      { args: [['CT118005', 'CT118005'], [2000, 2000], ['CT118005', 'CT118005', 'CT118005'], [2500, 100, 1900], 1440] },
      { args: [['CT118006', 'CT118007'], [1440, 500], ['CT118006', 'CT118007'], [0, 500], 1440] },
      { args: [[], [], ['CT118001'], [100], 1440], an: true },
      { args: [['CT118008', 'CT118009'], [1000, 1000], [], [], 1440], an: true },
      { args: [['', 'CT118010', 'CT118010'], [1000, 1500, 1501], ['', 'CT118010'], [900, 60], 1440], an: true },
      { args: [['CT118011', 'CT118011', 'CT118011'], [50, 100, 200], ['CT118011', 'CT118011'], [100, 250], 0], an: true },
    ],
    saiMau: [
      {
        ten: ['Counts future scans after askedAt', 'Tính luôn lượt quét xảy ra sau lúc khách hỏi'],
        ma: 'function coverageBreakdown(ticketOrders, askedAt, scanOrders, scanAt, maxAge) {\n  let fresh = 0, stale = 0, noScan = 0, unknown = 0;\n  for (let i = 0; i < ticketOrders.length; i++) {\n    const ord = ticketOrders[i];\n    if (ord === \'\') { unknown++; continue; }\n    let found = false, bestDiff = Infinity;\n    for (let j = 0; j < scanOrders.length; j++) {\n      if (scanOrders[j] === ord) {\n        found = true;\n        const d = Math.abs(askedAt[i] - scanAt[j]);\n        if (d < bestDiff) bestDiff = d;\n      }\n    }\n    if (!found) noScan++;\n    else if (bestDiff <= maxAge) fresh++;\n    else stale++;\n  }\n  return [fresh, stale, noScan, unknown];\n}\n',
      },
      {
        ten: ['Uses < instead of <= for maxAge', 'Dùng < thay vì <= cho maxAge'],
        ma: 'function coverageBreakdown(ticketOrders, askedAt, scanOrders, scanAt, maxAge) {\n  let fresh = 0, stale = 0, noScan = 0, unknown = 0;\n  for (let i = 0; i < ticketOrders.length; i++) {\n    const ord = ticketOrders[i];\n    if (ord === \'\') { unknown++; continue; }\n    let latest = -1;\n    for (let j = 0; j < scanOrders.length; j++) {\n      if (scanOrders[j] === ord && scanAt[j] <= askedAt[i] && scanAt[j] > latest) latest = scanAt[j];\n    }\n    if (latest === -1) noScan++;\n    else if (askedAt[i] - latest < maxAge) fresh++;\n    else stale++;\n  }\n  return [fresh, stale, noScan, unknown];\n}\n',
      },
      {
        ten: ['Does not check empty ticket order before matching scans', 'Không tách phiếu trống mã trước khi khớp lượt quét'],
        ma: 'function coverageBreakdown(ticketOrders, askedAt, scanOrders, scanAt, maxAge) {\n  let fresh = 0, stale = 0, noScan = 0, unknown = 0;\n  for (let i = 0; i < ticketOrders.length; i++) {\n    const ord = ticketOrders[i];\n    let latest = -1;\n    for (let j = 0; j < scanOrders.length; j++) {\n      if (scanOrders[j] === ord && scanAt[j] <= askedAt[i] && scanAt[j] > latest) latest = scanAt[j];\n    }\n    if (latest !== -1) { if (askedAt[i] - latest <= maxAge) fresh++; else stale++; }\n    else if (ord === \'\') unknown++;\n    else noScan++;\n  }\n  return [fresh, stale, noScan, unknown];\n}\n',
      },
    ],
  }),
]);
