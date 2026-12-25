/** FDE 1.3 — ngồi cạnh bấm giờ: phần nào ngốn thời gian nhất, và trung bình có bị vài ca kéo lên không. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-1-3-ngoi-canh', '1.3 Sit next to the work', [
  bai({
    ten: 'Where does the ticket time go?', kho: 'EASY', phut: 10, ham: 'biggestPart', kieu: '(int[] search, int[] call, int[] typing) -> string', kn: ['summing', 'comparison'],
    en: '<p>You sat next to Linh with a stopwatch and split each ticket into three parts (in seconds): searching (<code>search[i]</code>), calling (<code>call[i]</code>), and typing the reply (<code>typing[i]</code>). Return which part took the largest <strong>total</strong> time across all timed tickets: <code>"search"</code>, <code>"call"</code>, or <code>"typing"</code>. If there are no tickets, return <code>""</code>.</p>',
    vi: '<p>Bạn ngồi cạnh Linh bấm giờ và tách mỗi phiếu thành ba phần (tính bằng giây): tìm kiếm (<code>search[i]</code>), gọi điện (<code>call[i]</code>), và gõ câu trả lời (<code>typing[i]</code>). Trả về phần chiếm <strong>tổng</strong> thời gian lớn nhất trên toàn bộ phiếu đã đo: <code>"search"</code>, <code>"call"</code>, hoặc <code>"typing"</code>. Nếu không có phiếu nào, trả về <code>""</code>.</p>',
    yc: [
      ['All three lists have the same length, and every value is 0 or greater.', 'Cả ba danh sách cùng độ dài, và mọi giá trị đều từ 0 trở lên.'],
      ['On a tie for the largest total, break ties in this order: <code>"search"</code> first, then <code>"call"</code>, then <code>"typing"</code>.', 'Nếu hai hoặc ba phần có tổng bằng nhau, ưu tiên theo thứ tự: <code>"search"</code> trước, rồi <code>"call"</code>, rồi <code>"typing"</code>.'],
    ],
    goiY: [
      ['Keep three running sums — one for each part — and walk through the tickets once.', 'Giữ ba biến tổng — mỗi phần một biến — rồi đi qua danh sách phiếu một lượt.'],
      ['Handle the empty list first. Compare with strict <code>&gt;</code> in priority order so ties stay with the earlier part.', 'Xử lý danh sách rỗng trước. So bằng dấu <code>&gt;</code> ngặt theo đúng thứ tự ưu tiên để khi bằng nhau thì giữ phần đứng trước.'],
    ],
    loi: [
      ['Counting how many tickets each part won instead of summing the seconds across all tickets.', 'Đếm xem mỗi phần dài nhất ở bao nhiêu phiếu thay vì cộng tổng số giây trên mọi phiếu.'],
      ['Using <code>&gt;=</code> when comparing totals, which lets a later part beat <code>"search"</code> on a tie.', 'Dùng <code>&gt;=</code> khi so tổng, khiến phần đứng sau thắng <code>"search"</code> khi bằng nhau.'],
    ],
    gt: [
      'At Co Trang, searching took 46% of Linh’s time while typing took only 31%. Summing the parts across your stopwatch sheet stops you from building a reply writer when lookup is the bigger bottleneck.',
      'Ở Cò Trắng, tìm kiếm chiếm 46% thời gian của Linh còn gõ trả lời chỉ 31%. Cộng tổng từng phần từ tờ bấm giờ giúp bạn không vội làm công cụ soạn chữ trong khi nút thắt lớn hơn nằm ở chỗ tra cứu.',
    ],
    tns: [tn('bottleneck', 'nút thắt'), tn('time study', 'bấm giờ công việc')],
    dau: '/** search, call, typing: seconds per ticket. Returns "search", "call", "typing", or "" if empty */\nfunction biggestPart(search, call, typing) {\n  // Write your solution here\n  return \'\';\n}\n',
    giai: 'function biggestPart(search, call, typing) {\n  if (search.length === 0) return \'\';\n  let totalSearch = 0;\n  let totalCall = 0;\n  let totalTyping = 0;\n  for (let i = 0; i < search.length; i++) {\n    totalSearch += search[i];\n    totalCall += call[i];\n    totalTyping += typing[i];\n  }\n  let bestName = \'search\';\n  let bestTotal = totalSearch;\n  if (totalCall > bestTotal) {\n    bestName = \'call\';\n    bestTotal = totalCall;\n  }\n  if (totalTyping > bestTotal) {\n    bestName = \'typing\';\n  }\n  return bestName;\n}\n',
    cases: [
      { args: [[140, 110, 150, 90], [0, 120, 0, 180], [80, 75, 95, 70]] },
      { args: [[40, 50], [180, 160], [60, 70]] },
      { args: [[30, 40], [0, 0], [85, 95]] },
      { args: [[], [], []], an: true },
      { args: [[100, 50], [75, 75], [150, 0]], an: true },
      { args: [[20, 20], [100, 50], [70, 80]], an: true },
      { args: [[10, 10, 10, 200], [0, 0, 0, 0], [40, 40, 40, 40]], an: true },
      { args: [[0, 0], [0, 0], [0, 0]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses >= on ties', 'Dùng >= khi bằng nhau'],
        ma: 'function biggestPart(search, call, typing) {\n  if (search.length === 0) return \'\';\n  let s = 0, c = 0, t = 0;\n  for (let i = 0; i < search.length; i++) { s += search[i]; c += call[i]; t += typing[i]; }\n  let best = \'search\', v = s;\n  if (c >= v) { best = \'call\'; v = c; }\n  if (t >= v) { best = \'typing\'; }\n  return best;\n}\n',
      },
      {
        ten: ['Counts per-ticket winners instead of total seconds', 'Đếm số phiếu thắng của từng phần thay vì cộng tổng giây'],
        ma: 'function biggestPart(search, call, typing) {\n  if (search.length === 0) return \'\';\n  let ws = 0, wc = 0, wt = 0;\n  for (let i = 0; i < search.length; i++) {\n    if (search[i] >= call[i] && search[i] >= typing[i]) ws++;\n    else if (call[i] >= typing[i]) wc++;\n    else wt++;\n  }\n  if (ws >= wc && ws >= wt) return \'search\';\n  return wc >= wt ? \'call\' : \'typing\';\n}\n',
      },
      {
        ten: ['Forgets empty list check', 'Quên kiểm danh sách rỗng'],
        ma: 'function biggestPart(search, call, typing) {\n  let s = 0, c = 0, t = 0;\n  for (let i = 0; i < search.length; i++) { s += search[i]; c += call[i]; t += typing[i]; }\n  if (c > s && c >= t) return \'call\';\n  if (t > s && t > c) return \'typing\';\n  return \'search\';\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Are a few bad tickets pulling up the mean?', kho: 'MEDIUM', phut: 14, ham: 'skewedByOutliers', kieu: '(int[] seconds, int minPct) -> bool', kn: ['median', 'sorting', 'integer math'],
    en: '<p>On Linh’s 40 timed tickets, the mean is 279 seconds and the median is 244 because a few painful tickets pull the average up. Given <code>seconds</code> (non-negative ticket durations in seconds) and an integer threshold <code>minPct</code> (0 to 100), return <code>true</code> if the mean is <strong>strictly greater</strong> than <code>median × (100 + minPct) / 100</code>, and <code>false</code> otherwise.</p>',
    vi: '<p>Trong 40 phiếu bấm giờ của Linh, trung bình là 279 giây còn trung vị là 244 vì vài phiếu rất dài kéo số trung bình lên. Cho mảng <code>seconds</code> (thời gian mỗi phiếu tính bằng giây, không âm) và ngưỡng phần trăm nguyên <code>minPct</code> (từ 0 tới 100), trả về <code>true</code> nếu trung bình <strong>lớn hơn hẳn</strong> <code>trung vị × (100 + minPct) / 100</code>, ngược lại trả về <code>false</code>.</p>',
    yc: [
      ['If <code>seconds</code> has fewer than 3 tickets, return <code>false</code>.', 'Nếu <code>seconds</code> có ít hơn 3 phiếu, trả về <code>false</code>.'],
      ['For an even number of tickets, the median is the average of the two middle values after sorting.', 'Khi số phiếu chẵn, trung vị là trung bình cộng của hai giá trị ở giữa sau khi sắp xếp.'],
      ['Do not modify <code>seconds</code>. Avoid decimals by cross-multiplying: let <code>twoMed</code> be <code>2 × median</code> (always a whole number); check <code>200 × sum &gt; n × twoMed × (100 + minPct)</code>.', 'Không sửa mảng <code>seconds</code>. Tránh số lẻ bằng cách nhân chéo: đặt <code>twoMed</code> là <code>2 × trung vị</code> (luôn là số nguyên); kiểm tra <code>200 × sum &gt; n × twoMed × (100 + minPct)</code>.'],
      ['<code>seconds</code> has at most 100 items, each from 0 to 3600.', '<code>seconds</code> có nhiều nhất 100 phần tử, mỗi số từ 0 tới 3600.'],
    ],
    goiY: [
      ['Copy the list and sort numerically with <code>(a, b) =&gt; a - b</code> so you neither mutate the input nor sort numbers as text.', 'Chép mảng rồi sắp theo số bằng <code>(a, b) =&gt; a - b</code> để không sửa đầu vào và không sắp số theo kiểu chữ.'],
      ['Compute <code>twoMed</code> without dividing: <code>2 * sorted[(n - 1) / 2]</code> when <code>n</code> is odd, or <code>sorted[n / 2 - 1] + sorted[n / 2]</code> when <code>n</code> is even.', 'Tính <code>twoMed</code> mà không cần chia: <code>2 * sorted[(n - 1) / 2]</code> khi <code>n</code> lẻ, hoặc <code>sorted[n / 2 - 1] + sorted[n / 2]</code> khi <code>n</code> chẵn.'],
      ['Check <code>200 * sum &gt; n * twoMed * (100 + minPct)</code>. This also handles a median of 0 cleanly.', 'Kiểm <code>200 * sum &gt; n * twoMed * (100 + minPct)</code>. Công thức này xử lý gọn luôn cả trường hợp trung vị bằng 0.'],
    ],
    loi: [
      ['Calling <code>.sort()</code> with no comparator in JavaScript, which puts <code>1000</code> before <code>90</code>.', 'Gọi <code>.sort()</code> không có hàm so sánh trong JavaScript, khiến <code>1000</code> đứng trước <code>90</code>.'],
      ['Taking only one middle element when <code>n</code> is even instead of averaging the two middle values.', 'Chỉ lấy một phần tử giữa khi <code>n</code> chẵn thay vì lấy trung bình hai số giữa.'],
      ['Using <code>&gt;=</code> instead of <code>&gt;</code> when the mean equals the exact threshold.', 'Dùng <code>&gt;=</code> thay vì <code>&gt;</code> khi trung bình chạm đúng ngưỡng.'],
    ],
    gt: [
      'Whenever someone quotes an average at a customer site, ask for the median right away. A wide gap warns you that a handful of extreme cases are driving the total while a typical ticket looks very different.',
      'Mỗi khi có người ở chỗ khách đưa ra con số trung bình, hãy hỏi thêm trung vị ngay. Khoảng cách lớn báo hiệu vài ca quá tệ đang kéo tổng lên, trong khi một phiếu điển hình trông khác hẳn.',
    ],
    tns: [tn('median', 'trung vị'), tn('outlier', 'ca ngoại lệ')],
    dau: '/** Returns true if mean(seconds) > median(seconds) * (100 + minPct) / 100, false if n < 3 */\nfunction skewedByOutliers(seconds, minPct) {\n  // Write your solution here\n  return false;\n}\n',
    giai: 'function skewedByOutliers(seconds, minPct) {\n  const n = seconds.length;\n  if (n < 3) return false;\n  const sorted = [...seconds].sort((a, b) => a - b);\n  let sum = 0;\n  for (let i = 0; i < n; i++) sum += sorted[i];\n  const mid = Math.floor(n / 2);\n  const twoMed = n % 2 === 1 ? 2 * sorted[mid] : sorted[mid - 1] + sorted[mid];\n  return 200 * sum > n * twoMed * (100 + minPct);\n}\n',
    cases: [
      { args: [[210, 240, 248, 250, 447], 10] },
      { args: [[210, 240, 248, 250, 447], 15] },
      { args: [[100, 100, 130], 10] },
      { args: [[100, 600], 10], an: true },
      { args: [[], 0], an: true },
      { args: [[1000, 1000, 200, 300, 90], 80], an: true },
      { args: [[100, 100, 200, 260], 5], an: true },
      { args: [[0, 0, 0, 0], 0], an: true },
    ],
    saiMau: [
      {
        ten: ['Sorts numbers as strings', 'Sắp số theo kiểu chữ'],
        ma: 'function skewedByOutliers(seconds, minPct) {\n  const n = seconds.length;\n  if (n < 3) return false;\n  const sorted = [...seconds].sort();\n  let sum = 0;\n  for (let i = 0; i < n; i++) sum += sorted[i];\n  const mid = Math.floor(n / 2);\n  const twoMed = n % 2 === 1 ? 2 * sorted[mid] : sorted[mid - 1] + sorted[mid];\n  return 200 * sum > n * twoMed * (100 + minPct);\n}\n',
      },
      {
        ten: ['Uses upper middle element for even length', 'Lấy một phần tử giữa khi độ dài chẵn'],
        ma: 'function skewedByOutliers(seconds, minPct) {\n  const n = seconds.length;\n  if (n < 3) return false;\n  const sorted = [...seconds].sort((a, b) => a - b);\n  let sum = 0;\n  for (let i = 0; i < n; i++) sum += sorted[i];\n  const twoMed = 2 * sorted[Math.floor(n / 2)];\n  return 200 * sum > n * twoMed * (100 + minPct);\n}\n',
      },
      {
        ten: ['Uses >= instead of > on the exact threshold', 'Dùng >= thay vì > ngay tại ngưỡng'],
        ma: 'function skewedByOutliers(seconds, minPct) {\n  const n = seconds.length;\n  if (n < 3) return false;\n  const sorted = [...seconds].sort((a, b) => a - b);\n  let sum = 0;\n  for (let i = 0; i < n; i++) sum += sorted[i];\n  const mid = Math.floor(n / 2);\n  const twoMed = n % 2 === 1 ? 2 * sorted[mid] : sorted[mid - 1] + sorted[mid];\n  return 200 * sum >= n * twoMed * (100 + minPct);\n}\n',
      },
    ],
  }),
]);
