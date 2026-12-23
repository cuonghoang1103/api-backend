/** FDE 7.2 — precision và recall của một nhãn. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-7-2-do-dung', '7.2 Two kinds of mistakes', [
  bai({
    ten: 'Precision and recall for one label', kho: 'MEDIUM', phut: 14, ham: 'precisionRecall', kieu: '(int[] truth, int[] guess, int label) -> int[]', kn: ['precision and recall'],
    en: '<p><code>truth[i]</code> is the right label of ticket <em>i</em>, <code>guess[i]</code> is what the machine wrote. For one <code>label</code> return <code>[precision, recall]</code> in whole percent, <strong>rounded down</strong>. Precision: of all tickets that the machine gave this label, how many deserve it? Recall: of all tickets that deserve it, how many did the machine find?</p>',
    vi: '<p><code>truth[i]</code> là nhãn đúng của phiếu <em>i</em>, <code>guess[i]</code> là nhãn máy ghi. Với một <code>label</code>, trả về <code>[precision, recall]</code> tính bằng phần trăm nguyên, <strong>làm tròn xuống</strong>. Precision: trong mọi phiếu máy ghi nhãn này, bao nhiêu phiếu đúng vậy? Recall: trong mọi phiếu thật sự mang nhãn này, máy tìm ra bao nhiêu?</p>',
    yc: [['If the machine never used the label, precision is <code>-1</code>. If no ticket deserves it, recall is <code>-1</code>.', 'Máy chưa dùng nhãn này lần nào thì precision là <code>-1</code>. Không phiếu nào mang nhãn này thì recall là <code>-1</code>.']],
    goiY: [['Three counters are enough: right ones, all that the machine marked, all that deserve it.', 'Ba bộ đếm là đủ: số đúng, số máy đã ghi, số phiếu thật sự mang nhãn.'], ['Both fractions have the same top. Only the bottom differs.', 'Hai phân số có cùng tử số. Chỉ khác mẫu số.']],
    loi: [['Dividing by the number of all tickets: that gives neither of the two.', 'Chia cho tổng số phiếu: ra một thứ không phải cái nào trong hai cái.'], ['Returning 0 when there is nothing to divide by. "No data" and "always wrong" are different news.', 'Trả về 0 khi không có gì để chia. "Chưa có dữ liệu" và "lúc nào cũng sai" là hai tin khác nhau.']],
    gt: ['<p>One number cannot tell the noisy smoke alarm from the silent one. These two can.</p>', '<p>Một con số không phân biệt được cái chuông báo cháy kêu bậy với cái chuông im re. Hai con số này thì được.</p>'],
    tns: [tn('precision', 'trong số nó chọn, bao nhiêu đúng'), tn('recall', 'trong số cần tìm, nó tìm ra bao nhiêu')],
    dau: "/** Returns [precision, recall] in whole percent, rounded down; -1 when there is nothing to divide by */\nfunction precisionRecall(truth, guess, label) {\n  // Write your solution here\n  return [0, 0];\n}\n",
    giai: "function precisionRecall(truth, guess, label) {\n  let right = 0, marked = 0, deserve = 0;\n  for (let i = 0; i < truth.length; i++) {\n    if (guess[i] === label) marked++;\n    if (truth[i] === label) deserve++;\n    if (guess[i] === label && truth[i] === label) right++;\n  }\n  return [marked ? Math.floor(100 * right / marked) : -1, deserve ? Math.floor(100 * right / deserve) : -1];\n}\n",
    cases: [{ args: [[1, 1, 1, 2, 3], [1, 1, 2, 1, 3], 1] }, { args: [[1, 1, 2], [2, 2, 2], 1] }, { args: [[2, 2], [1, 2], 1] }, { args: [[1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 2, 2, 2, 2], 1], an: true }, { args: [[], [], 1], an: true }, { args: [[5, 5, 1, 1], [5, 5, 5, 5], 5], an: true }],
  }),
]);
