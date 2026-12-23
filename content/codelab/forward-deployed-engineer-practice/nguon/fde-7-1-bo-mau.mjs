/** FDE 7.1 — hai người gán nhãn, chỗ lệch nào bàn trước. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-7-1-bo-mau', '7.1 Two people, the same tickets', [
  bai({
    ten: 'Which disagreement do you discuss first?', kho: 'MEDIUM', phut: 14, ham: 'biggestConflict', kieu: '(int[] hanh, int[] mai) -> int[]', kn: ['counting pairs'],
    en: '<p>Hanh and Mai labelled the same tickets. <code>hanh[i]</code> and <code>mai[i]</code> are their labels for ticket <em>i</em>, as numbers from 1 to 9. Find the pair (Hanh’s label, Mai’s label) with <strong>different</strong> labels that occurs most often. Return <code>[hanh, mai, count]</code>, or an empty list if they agree everywhere.</p>',
    vi: '<p>Chị Hạnh và Mai gán nhãn cùng một xấp phiếu. <code>hanh[i]</code> và <code>mai[i]</code> là nhãn của hai người cho phiếu <em>i</em>, là số từ 1 tới 9. Tìm cặp (nhãn của Hạnh, nhãn của Mai) <strong>khác nhau</strong> gặp nhiều nhất. Trả về <code>[hanh, mai, count]</code>, hoặc danh sách rỗng nếu hai người giống nhau hết.</p>',
    yc: [['(1, 4) and (4, 1) are two different pairs.', '(1, 4) và (4, 1) là hai cặp khác nhau.'], ['If two pairs occur equally often, take the one that appeared first.', 'Hai cặp gặp nhiều như nhau thì lấy cặp xuất hiện trước.']],
    goiY: [['One counter for each pair, for example under the key 10 × hanh + mai.', 'Mỗi cặp một bộ đếm, chẳng hạn khoá là 10 × hanh + mai.'], ['Count everything first. Then go through the tickets again in order and keep the first pair with the highest count.', 'Đếm hết trước. Rồi đi lại các phiếu theo thứ tự và giữ cặp đầu tiên có số đếm cao nhất.']],
    loi: [['Counting the tickets on which both agree.', 'Đếm luôn những phiếu mà hai người giống nhau.'], ['Mixing (1, 4) with (4, 1): the rule that is missing is a different one.', 'Gộp (1, 4) với (4, 1): quy định còn thiếu ở hai trường hợp không giống nhau.']],
    gt: ['<p>Fifteen disagreements look like fifteen problems. Usually they are three, and the biggest pair comes first on the agenda with Hanh.</p>', '<p>Mười lăm chỗ lệch trông như mười lăm vấn đề. Thường thì chỉ có ba, và cặp lớn nhất được đưa ra bàn trước với chị Hạnh.</p>'],
    tns: [tn('disagreement', 'chỗ lệch nhau')],
    dau: "/** hanh[i], mai[i]: labels 1..9 for ticket i. Returns [hanh, mai, count] or [] */\nfunction biggestConflict(hanh, mai) {\n  // Write your solution here\n  return [0, 0, 0];\n}\n",
    giai: "function biggestConflict(hanh, mai) {\n  const count = {};\n  for (let i = 0; i < hanh.length; i++) {\n    if (hanh[i] !== mai[i]) {\n      const key = 10 * hanh[i] + mai[i];\n      count[key] = (count[key] || 0) + 1;\n    }\n  }\n  let best = [];\n  for (let i = 0; i < hanh.length; i++) {          // in order, so that the earlier pair wins a tie\n    if (hanh[i] === mai[i]) continue;\n    const n = count[10 * hanh[i] + mai[i]];\n    if (best.length === 0 || n > best[2]) best = [hanh[i], mai[i], n];\n  }\n  return best;\n}\n",
    cases: [{ args: [[1, 1, 2, 1, 5, 1], [4, 1, 2, 4, 1, 4]] }, { args: [[1, 4, 1], [4, 1, 5]] }, { args: [[1, 2, 3], [1, 2, 3]] }, { args: [[5, 1, 1, 5, 1], [1, 4, 5, 1, 4]], an: true }, { args: [[], []], an: true }, { args: [[7, 1, 2, 1], [1, 7, 7, 7]], an: true }],
  }),
]);
