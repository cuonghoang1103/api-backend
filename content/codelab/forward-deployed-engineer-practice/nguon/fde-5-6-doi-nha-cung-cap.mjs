/** FDE 5.6 — cầu dao. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-5-6-doi-nha-cung-cap', '5.6 A switch that looks after itself', [
  bai({
    ten: 'When does the switch open?', kho: 'MEDIUM', phut: 12, ham: 'opensAt', kieu: '(int[] results, int allowedFailures) -> int', kn: ['circuit breaker'],
    en: '<p><code>results</code> are the answers of the provider in order: 1 = fine, 0 = failed. The switch opens as soon as <code>allowedFailures</code> calls <strong>in a row</strong> have failed. Return the position (starting at 0) of the call at which it opens, or -1 if it never does.</p>',
    vi: '<p><code>results</code> là các lần trả lời của nhà cung cấp theo thứ tự: 1 = được, 0 = hỏng. Cầu dao mở ngay khi đã hỏng <code>allowedFailures</code> lần <strong>liền nhau</strong>. Trả về vị trí (đếm từ 0) của lần gọi làm cầu dao mở, hoặc -1 nếu không bao giờ mở.</p>',
    yc: [['One success sets the counter back to zero.', 'Một lần được thì bộ đếm về 0.'], ['<code>allowedFailures</code> is at least 1.', '<code>allowedFailures</code> ít nhất là 1.']],
    goiY: [['Count failures, reset on success.', 'Đếm số lần hỏng, thành công thì đặt lại.'], ['Return inside the loop.', 'Trả về ngay trong vòng lặp.']],
    loi: [['Counting all failures of the day: a provider that fails once an hour is switched off by noon.', 'Đếm mọi lần hỏng trong ngày: nhà cung cấp mỗi giờ hỏng một lần thì tới trưa đã bị ngắt.'], ['Returning the number of calls instead of the position.', 'Trả về số lần gọi thay vì vị trí.']],
    gt: ['<p>Single failures are weather. Several in a row are a storm, and then nobody should have to wait at the window.</p>', '<p>Hỏng lẻ tẻ là thời tiết. Hỏng liền mấy lần là bão, và khi đó đừng bắt ai đứng chờ bên cửa sổ.</p>'],
    tns: [tn('circuit breaker', 'cầu dao')],
    dau: "/** results: 1 = fine, 0 = failed. Returns the position at which the switch opens, or -1 */\nfunction opensAt(results, allowedFailures) {\n  // Write your solution here\n  return 0;\n}\n",
    giai: "function opensAt(results, allowedFailures) {\n  let inARow = 0;\n  for (let i = 0; i < results.length; i++) {\n    inARow = results[i] === 1 ? 0 : inARow + 1;   // success wipes the slate\n    if (inARow === allowedFailures) return i;\n  }\n  return -1;\n}\n",
    cases: [{ args: [[1, 0, 0, 0, 1], 3] }, { args: [[0, 0, 1, 0, 0], 3] }, { args: [[0], 1], an: true }, { args: [[1, 0, 1, 0, 1, 0], 2], an: true }, { args: [[], 3], an: true }],
  }),
]);
