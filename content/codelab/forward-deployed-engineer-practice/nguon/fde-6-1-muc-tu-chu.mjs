/** FDE 6.1 — trần tự chủ và bằng chứng. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-6-1-muc-tu-chu', '6.1 How much may it do alone?', [
  bai({
    ten: 'Is there enough evidence to move up?', kho: 'MEDIUM', phut: 12, ham: 'mayMoveUp', kieu: '(int[] results, int allowedPerHundred) -> bool', kn: ['rule of three'],
    en: '<p><code>results</code> are answers in the order they were sent: 1 = right, 0 = wrong. Look only at the flawless run at the <strong>end</strong>. After <em>n</em> flawless answers the true error rate may still be 3 / n. Return <code>true</code> if that is at most <code>allowedPerHundred</code> percent.</p>',
    vi: '<p><code>results</code> là các câu trả lời theo thứ tự đã gửi: 1 = đúng, 0 = sai. Chỉ nhìn chuỗi không sai ở <strong>cuối</strong>. Sau <em>n</em> câu không sai, tỷ lệ sai thật vẫn có thể là 3 / n. Trả về <code>true</code> nếu con số đó nhiều nhất là <code>allowedPerHundred</code> phần trăm.</p>',
    yc: [['No answers, or a mistake at the very end: <code>false</code>.', 'Chưa có câu nào, hoặc câu cuối cùng sai: <code>false</code>.']],
    goiY: [['Count from the back until the first 0.', 'Đếm từ cuối về tới số 0 đầu tiên.'], ['3 / n ≤ p / 100 is the same as 300 ≤ p × n. No division needed.', '3 / n ≤ p / 100 cũng là 300 ≤ p × n. Khỏi phải chia.']],
    loi: [['Counting all right answers, also those before the last mistake.', 'Đếm mọi câu đúng, kể cả những câu trước lần sai gần nhất.'], ['Dividing by zero when the list is empty.', 'Chia cho 0 khi danh sách rỗng.']],
    gt: ['<p>One mistake sets you back to the start. That feels hard, and it is honest: something was wrong, and you do not know yet whether it still is.</p>', '<p>Một lần sai đưa bạn về vạch xuất phát. Nghe thì gắt, nhưng thật: đã có gì đó sai, và bạn chưa biết nó còn sai không.</p>'],
    tns: [tn('evidence', 'bằng chứng')],
    dau: "/** results: 1 = right, 0 = wrong, oldest first; allowedPerHundred: percent */\nfunction mayMoveUp(results, allowedPerHundred) {\n  // Write your solution here\n  return true;\n}\n",
    giai: "function mayMoveUp(results, allowedPerHundred) {\n  let n = 0;\n  for (let i = results.length - 1; i >= 0 && results[i] === 1; i--) n++;   // flawless run at the end\n  return n > 0 && 300 <= allowedPerHundred * n;                             // 3 / n <= p / 100\n}\n",
    cases: [{ args: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 30] }, { args: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 0], 30] }, { args: [[0, 1, 1, 1], 100] }, { args: [[], 100], an: true }, { args: [[1, 1, 1, 0, 1, 1], 100], an: true }],
  }),
]);
