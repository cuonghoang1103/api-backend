/** FDE 6.5 — tự dừng. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-6-5-dung-khan', '6.5 Stopping by itself', [
  bai({
    ten: 'After which draft does it stop?', kho: 'MEDIUM', phut: 14, ham: 'stopsAfter', kieu: '(int[] reasons, int window, int limit) -> int', kn: ['sliding window'],
    en: '<p><code>reasons[i]</code> tells why draft <em>i</em> was rejected: 1 = wrong facts, 2 to 4 = other reasons, 0 = it was sent. The assistant stops as soon as at least <code>limit</code> of the last <code>window</code> drafts were rejected for <strong>wrong facts</strong>. Return how many drafts had been handled at that moment, or -1.</p>',
    vi: '<p><code>reasons[i]</code> cho biết vì sao câu nháp thứ <em>i</em> bị bỏ: 1 = sai sự thật, 2 tới 4 = lý do khác, 0 = đã gửi. Trợ lý dừng ngay khi trong <code>window</code> câu gần nhất có ít nhất <code>limit</code> câu bị bỏ vì <strong>sai sự thật</strong>. Trả về lúc đó đã xử lý bao nhiêu câu, hoặc -1.</p>',
    yc: [['Before <code>window</code> drafts have come, look at those that exist.', 'Chưa đủ <code>window</code> câu thì xét những câu đang có.'], ['Only reason 1 counts.', 'Chỉ lý do 1 được tính.']],
    goiY: [['Add the new draft, remove the one that falls out of the window.', 'Cộng câu mới, trừ câu vừa rơi ra khỏi cửa sổ.'], ['The one that falls out at position i is i - window.', 'Ở vị trí i, câu rơi ra là i - window.']],
    loi: [['Counting all mistakes since January: sooner or later it always stops.', 'Đếm mọi lỗi từ đầu năm: sớm muộn gì cũng dừng.'], ['Returning the position instead of the number of drafts.', 'Trả về vị trí thay vì số câu.']],
    gt: ['<p>The window forgets. That is its purpose: old mistakes that have been repaired must not stop the work of today.</p>', '<p>Cửa sổ biết quên. Đó là công dụng của nó: lỗi cũ đã sửa không được làm dừng việc của hôm nay.</p>'],
    tns: [tn('sliding window', 'cửa sổ trượt')],
    dau: "/** reasons: 1 = wrong facts, 2..4 = other, 0 = sent. Returns the number of drafts handled when it stops, or -1 */\nfunction stopsAfter(reasons, window, limit) {\n  // Write your solution here\n  return -1;\n}\n",
    giai: "function stopsAfter(reasons, window, limit) {\n  let wrong = 0;\n  for (let i = 0; i < reasons.length; i++) {\n    if (reasons[i] === 1) wrong++;                          // enters the window\n    if (i >= window && reasons[i - window] === 1) wrong--;  // falls out of it\n    if (wrong >= limit) return i + 1;\n  }\n  return -1;\n}\n",
    cases: [{ args: [[0, 1, 0, 3, 0, 0, 1, 0, 2, 0, 0, 1, 0], 20, 3] }, { args: [[1, 0, 0, 0, 1, 0, 0, 0, 1], 5, 3] }, { args: [[3, 3, 3, 2, 4], 5, 3] }, { args: [[1, 1, 1], 3, 3], an: true }, { args: [[1, 0, 0, 1, 1], 4, 3], an: true }, { args: [[], 20, 3], an: true }],
  }),
]);
