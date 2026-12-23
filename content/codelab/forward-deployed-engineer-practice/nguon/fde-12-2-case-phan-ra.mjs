/** FDE 12.2 — đi theo một ca, tìm chỗ nằm chờ lâu nhất. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-12-2-case-phan-ra', '12.2 Where does the time go?', [
  bai({
    ten: 'The longest waiting', kho: 'EASY', phut: 10, ham: 'longestWait', kieu: '(int[] start, int[] end) -> int[]', kn: ['scan', 'maximum'],
    en: '<p>One case goes through several steps. Step <em>i</em> begins at minute <code>start[i]</code> and ends at minute <code>end[i]</code>. The steps are in order and do not overlap. Between two steps the case lies on a table and <strong>waits</strong>. Return <code>[i, w]</code>: after which step (from 0) the case waits longest, and how many minutes <code>w</code>. If there are several, take the first.</p>',
    vi: '<p>Một ca đi qua nhiều bước. Bước thứ <em>i</em> bắt đầu ở phút <code>start[i]</code> và xong ở phút <code>end[i]</code>. Các bước đã xếp theo thứ tự và không chồng lên nhau. Giữa hai bước, ca đó nằm trên bàn và <strong>chờ</strong>. Trả về <code>[i, w]</code>: sau bước nào (từ 0) thì chờ lâu nhất, và chờ bao nhiêu phút <code>w</code>. Có nhiều chỗ bằng nhau thì lấy chỗ đầu.</p>',
    yc: [['With fewer than two steps return <code>[-1, 0]</code>.', 'Ít hơn hai bước thì trả về <code>[-1, 0]</code>.'], ['A waiting time of 0 is allowed.', 'Có thể chờ 0 phút.']],
    goiY: [['Waiting after step i: <code>start[i + 1] - end[i]</code>.', 'Chờ sau bước i: <code>start[i + 1] - end[i]</code>.'], ['Begin with <code>[-1, -1]</code> as the best so far, so that a waiting time of 0 also counts.', 'Khởi đầu với giá trị tốt nhất là -1, để chỗ chờ 0 phút cũng được tính.']],
    loi: [['Looking for the longest step instead of the longest gap. Then you speed up the work and nobody waits less.', 'Đi tìm bước dài nhất thay vì khoảng trống dài nhất. Khi đó bạn làm cho việc nhanh hơn, mà không ai bớt chờ.'], ['Using <code>&gt;=</code>: with equal gaps you return the last one.', 'Dùng <code>&gt;=</code>: hai khoảng bằng nhau thì trả về khoảng sau.']],
    gt: ['<p>In a decomposition case you do this with a pencil: one case, the times, the gaps. At Co Trang the gap was the whole story.</p>', '<p>Trong đề phân rã, bạn làm việc này bằng bút chì: một ca, các mốc giờ, các khoảng trống. Ở Cò Trắng, khoảng trống chính là cả câu chuyện.</p>'],
    tns: [tn('lead time', 'thời gian từ đầu tới cuối')],
    dau: "/** Returns [step, minutes] for the longest waiting after a step */\nfunction longestWait(start, end) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function longestWait(start, end) {\n  if (start.length < 2) return [-1, 0];\n  let where = 0;\n  let longest = -1;\n  for (let i = 0; i + 1 < start.length; i++) {\n    const wait = start[i + 1] - end[i];\n    if (wait > longest) {\n      longest = wait;\n      where = i;\n    }\n  }\n  return [where, longest];\n}\n",
    cases: [{ args: [[0, 32, 37], [0, 36, 38]] }, { args: [[0, 10, 30, 50], [5, 20, 40, 60]] }, { args: [[7], [9]] }, { args: [[], []], an: true }, { args: [[0, 5, 9], [5, 9, 12]], an: true }, { args: [[0, 60, 61, 200], [50, 61, 100, 201]], an: true }],
  }),
]);
