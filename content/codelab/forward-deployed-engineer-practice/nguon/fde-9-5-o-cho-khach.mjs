/** FDE 9.5 — mười lời hứa nhỏ: cái nào tới hạn mà chưa giữ. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-9-5-o-cho-khach', '9.5 Ten small promises', [
  bai({
    ten: 'What do I still owe?', kho: 'EASY', phut: 10, ham: 'openPromises', kieu: '(int[] due, int[] kept, int today) -> int[]', kn: ['sorting', 'filter'],
    en: '<p>Promise <em>i</em> is due on day <code>due[i]</code>; <code>kept[i]</code> is the day on which you kept it, or 0 if you have not. It is the evening of day <code>today</code>. Return the numbers (from 0) of all open promises that are due <strong>today, tomorrow or earlier</strong>: the most overdue first, on the same day the smaller number first.</p>',
    vi: '<p>Lời hứa thứ <em>i</em> có hạn là ngày <code>due[i]</code>; <code>kept[i]</code> là ngày bạn đã giữ lời, hoặc 0 nếu chưa. Bây giờ là tối ngày <code>today</code>. Trả về số thứ tự (từ 0) của mọi lời hứa còn mở mà hạn là <strong>hôm nay, ngày mai, hoặc đã qua</strong>: quá hạn lâu nhất đứng trước, cùng ngày thì số nhỏ đứng trước.</p>',
    yc: [['A promise that was kept late is kept. It does not appear.', 'Giữ trễ thì vẫn là đã giữ. Nó không hiện ra nữa.'], ['Day numbers begin with 1.', 'Ngày bắt đầu từ 1.']],
    goiY: [['First collect the open ones, then sort their numbers by due date.', 'Gom những cái còn mở trước, rồi sắp số thứ tự theo hạn.'], ['Two conditions: not kept, and due not later than tomorrow.', 'Hai điều kiện: chưa giữ, và hạn không muộn hơn ngày mai.']],
    loi: [['Sorting the due dates instead of the numbers: then you know the day but not the promise.', 'Sắp các ngày hạn thay vì số thứ tự: biết ngày mà không biết đã hứa gì.'], ['Showing only what is overdue. In the evening you want to see tomorrow, while you can still do something.', 'Chỉ hiện cái đã quá hạn. Buổi tối thì cần thấy cả ngày mai, lúc còn làm kịp.']],
    gt: ['<p>In three days at a customer you promise ten small things without noticing. The list takes five minutes in the evening. Being the person who keeps all ten is worth more than one brilliant idea.</p>', '<p>Ba ngày ở chỗ khách, bạn hứa mười việc nhỏ mà không để ý. Ghi lại mỗi tối mất năm phút. Là người giữ đủ cả mười thì đáng giá hơn một ý tưởng xuất sắc.</p>'],
    tns: [tn('commitment', 'lời đã hứa')],
    dau: "/** Returns the indexes of open promises that are due by tomorrow */\nfunction openPromises(due, kept, today) {\n  // Write your solution here\n  return [-1];\n}\n",
    giai: "function openPromises(due, kept, today) {\n  const open = [];\n  for (let i = 0; i < due.length; i++) {\n    if (kept[i] === 0 && due[i] <= today + 1) open.push(i);\n  }\n  return open.sort((a, b) => due[a] - due[b] || a - b);\n}\n",
    cases: [{ args: [[2, 1, 3, 5], [0, 0, 0, 0], 2] }, { args: [[1, 2, 2], [2, 0, 0], 2] }, { args: [[], [], 1] }, { args: [[4, 4, 1, 3], [0, 0, 0, 3], 3], an: true }, { args: [[9, 8], [0, 0], 3], an: true }, { args: [[10, 2, 2], [0, 0, 0], 9], an: true }],
  }),
]);
