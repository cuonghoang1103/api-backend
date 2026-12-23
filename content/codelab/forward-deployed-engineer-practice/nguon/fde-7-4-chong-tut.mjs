/** FDE 7.4 — cửa chặn trước mỗi lần đổi. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-7-4-chong-tut', '7.4 The gate', [
  bai({
    ten: 'May the new version go live?', kho: 'MEDIUM', phut: 16, ham: 'mayGoLive', kieu: '(int[] oldOk, int[] newOk, int[] known, int maxBadPercent) -> bool', kn: ['paired comparison'],
    en: '<p>The same tickets were answered by the version that is live and by the new one. <code>oldOk[i]</code> and <code>newOk[i]</code> are 1 for a good draft and 0 for a bad one. <code>known</code> holds the positions of tickets that failed at some time in the past. The new version may go live only if <strong>all three</strong> hold:</p><ol><li>every ticket in <code>known</code> is good now,</li><li>it repaired at least as many drafts as it broke,</li><li>at most <code>maxBadPercent</code> percent of its drafts are bad.</li></ol>',
    vi: '<p>Cùng những phiếu đó, bản đang chạy và bản mới đều đã trả lời. <code>oldOk[i]</code> và <code>newOk[i]</code> là 1 nếu câu nháp tốt, 0 nếu hỏng. <code>known</code> chứa vị trí của các phiếu từng sai trong quá khứ. Bản mới chỉ được lên khi đủ <strong>cả ba</strong> điều:</p><ol><li>mọi phiếu trong <code>known</code> giờ đều tốt,</li><li>nó sửa được ít nhất bằng số câu nó làm hỏng,</li><li>nhiều nhất <code>maxBadPercent</code> phần trăm câu của nó bị hỏng.</li></ol>',
    yc: [['No tickets at all: <code>false</code>. Nothing was tested.', 'Không có phiếu nào: <code>false</code>. Chưa kiểm được gì.']],
    goiY: [['Repaired: old 0, new 1. Broken: old 1, new 0.', 'Sửa được: cũ 0, mới 1. Làm hỏng: cũ 1, mới 0.'], ['bad / n ≤ p / 100 is the same as 100 × bad ≤ p × n.', 'bad / n ≤ p / 100 cũng là 100 × bad ≤ p × n.']],
    loi: [['Comparing only the totals, so that nobody sees how many good drafts were broken.', 'Chỉ so tổng, nên không ai thấy đã làm hỏng bao nhiêu câu tốt.'], ['Letting an empty test pass. A gate without tickets says yes to everything.', 'Để phép kiểm rỗng đi qua. Cửa mà không có phiếu nào thì cái gì cũng cho qua.']],
    gt: ['<p>Three simple questions, and each of them has stopped a release that looked good in the total.</p>', '<p>Ba câu hỏi đơn giản, và câu nào cũng từng chặn một bản mà nhìn tổng thì đẹp.</p>'],
    tns: [tn('regression', 'thứ đang chạy đúng thì bị làm hỏng'), tn('quality gate', 'cửa chất lượng')],
    dau: "/** oldOk[i], newOk[i]: 1 = good draft, 0 = bad; known: positions that failed in the past */\nfunction mayGoLive(oldOk, newOk, known, maxBadPercent) {\n  // Write your solution here\n  return newOk.length > 0;\n}\n",
    giai: "function mayGoLive(oldOk, newOk, known, maxBadPercent) {\n  const n = newOk.length;\n  if (n === 0) return false;                            // nothing was tested\n  for (const i of known) if (newOk[i] !== 1) return false;\n  let repaired = 0, broken = 0, bad = 0;\n  for (let i = 0; i < n; i++) {\n    if (oldOk[i] === 0 && newOk[i] === 1) repaired++;\n    if (oldOk[i] === 1 && newOk[i] === 0) broken++;\n    if (newOk[i] === 0) bad++;\n  }\n  return repaired >= broken && 100 * bad <= maxBadPercent * n;\n}\n",
    cases: [{ args: [[0, 0, 1, 1, 1], [1, 1, 1, 1, 0], [0], 20] }, { args: [[0, 1, 1, 1], [1, 1, 1, 0], [3], 50] }, { args: [[1, 1, 1, 0, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 1, 1, 1, 1, 1], [], 20] }, { args: [[0, 0, 0, 1], [1, 0, 0, 1], [0], 40], an: true }, { args: [[], [], [], 100], an: true }, { args: [[1, 1], [1, 1], [0, 1], 0], an: true }],
  }),
]);
