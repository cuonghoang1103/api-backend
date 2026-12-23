/** FDE 5.5 — hạn mức ngày. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-5-5-chi-phi-do-tre', '5.5 A limit that holds', [
  bai({
    ten: 'Which calls are still allowed?', kho: 'MEDIUM', phut: 12, ham: 'allowed', kieu: '(int[] costs, int limit) -> int', kn: ['running total'],
    en: '<p>Each call to the model has a cost in dong. A call is made only if the total of the day stays at or below <code>limit</code>. A call that is too expensive is skipped, a cheaper one after it may still fit. Return how many calls are made.</p>',
    vi: '<p>Mỗi lần hỏi mô hình tốn một số đồng. Chỉ được hỏi nếu tổng trong ngày không vượt <code>limit</code>. Lần nào quá đắt thì bỏ qua, lần sau rẻ hơn vẫn có thể còn đủ tiền. Trả về số lần được hỏi.</p>',
    yc: [['Skipped calls cost nothing.', 'Lần bị bỏ qua thì không tốn tiền.'], ['Exactly reaching the limit is allowed.', 'Chạm đúng hạn mức thì vẫn được.']],
    goiY: [['Check before you add, not after.', 'Kiểm trước khi cộng, không phải sau khi cộng.'], ['One running total, one counter.', 'Một biến tổng, một biến đếm.']],
    loi: [['Adding first and checking later: the limit is broken once every day.', 'Cộng trước rồi mới kiểm: ngày nào cũng vượt hạn mức một lần.'], ['Stopping for good at the first call that does not fit.', 'Gặp lần đầu tiên không đủ tiền là dừng hẳn.']],
    gt: ['<p>A limit is checked before the money is spent. Afterwards it is only a report.</p>', '<p>Hạn mức phải kiểm trước khi tiêu. Kiểm sau thì chỉ còn là báo cáo.</p>'],
    tns: [tn('hard limit', 'hạn mức cứng')],
    dau: "/** costs: dong per call, in order; limit: dong per day. Returns the number of calls made */\nfunction allowed(costs, limit) {\n  // Write your solution here\n  return costs.length;\n}\n",
    giai: "function allowed(costs, limit) {\n  let spent = 0, calls = 0;\n  for (const cost of costs) {\n    if (spent + cost > limit) continue;   // ask before spending\n    spent += cost;\n    calls++;\n  }\n  return calls;\n}\n",
    cases: [{ args: [[8, 8, 8, 8], 20] }, { args: [[5, 5], 10] }, { args: [[8, 50, 8], 20], an: true }, { args: [[], 100], an: true }, { args: [[3, 3], 0], an: true }],
  }),
]);
