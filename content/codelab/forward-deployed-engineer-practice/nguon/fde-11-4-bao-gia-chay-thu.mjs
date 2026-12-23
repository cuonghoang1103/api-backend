/** FDE 11.4 — kết cục nào làm mình đau: tiền nhận được chia cho số ngày đã làm. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-11-4-bao-gia-chay-thu', '11.4 The endings that hurt', [
  bai({
    ten: 'Which endings pay too little?', kho: 'EASY', phut: 10, ham: 'painful', kieu: '(int[] paid, int[] days, int dayPrice) -> int[]', kn: ['comparison without division'],
    en: '<p>Ending <em>i</em> brings you <code>paid[i]</code> thousand VND for <code>days[i]</code> days of work. One of your days is worth <code>dayPrice</code> thousand. Return the numbers (from 0) of all endings in which you earn <strong>less than half</strong> of your day’s price per day, in order.</p>',
    vi: '<p>Kết cục thứ <em>i</em> mang về <code>paid[i]</code> nghìn đồng cho <code>days[i]</code> ngày công. Một ngày công của bạn đáng <code>dayPrice</code> nghìn. Trả về số thứ tự (từ 0) của mọi kết cục mà mỗi ngày bạn được <strong>chưa tới một nửa</strong> giá ngày công, theo đúng thứ tự.</p>',
    yc: [['Exactly half does not hurt yet.', 'Vừa đúng một nửa thì chưa tính.'], ['With 0 days of work nothing hurts.', 'Làm 0 ngày thì không có gì để xót.']],
    goiY: [['Less than half per day: <code>paid / days &lt; dayPrice / 2</code>.', 'Chưa tới một nửa mỗi ngày: <code>paid / days &lt; dayPrice / 2</code>.'], ['Multiply both sides by 2 and by the days. Then there is no division, and no 0 below the line.', 'Nhân hai vế với 2 và với số ngày. Khi đó hết phép chia, cũng không lo chia cho 0.']],
    loi: [['Dividing whole numbers and losing the rest. In Java 5 / 2 is 2.', 'Chia hai số nguyên rồi mất phần dư. Trong Java, 5 / 2 là 2.'], ['Comparing only what is paid. 36 million for 25 days and for 60 days are not the same.', 'Chỉ so tiền nhận được. 36 triệu cho 25 ngày và cho 60 ngày là hai chuyện khác nhau.']],
    gt: ['<p>Do this before you send the offer. For every ending in the list one sentence belongs into the contract, or you accept it knowingly.</p>', '<p>Hãy làm phép tính này trước khi gửi báo giá. Mỗi kết cục trong danh sách cần một câu trong hợp đồng, còn không thì bạn chấp nhận nó khi đã biết rõ.</p>'],
    tns: [tn('worst case', 'trường hợp xấu nhất')],
    dau: "/** Returns the indexes of the endings that pay less than half a day's price per day */\nfunction painful(paid, days, dayPrice) {\n  // Write your solution here\n  return [-1];\n}\n",
    giai: "function painful(paid, days, dayPrice) {\n  const result = [];\n  for (let i = 0; i < paid.length; i++) {\n    if (2 * paid[i] < dayPrice * days[i]) result.push(i);\n  }\n  return result;\n}\n",
    cases: [{ args: [[36000, 36000, 6000], [25, 40, 25], 1200] }, { args: [[15000, 14999], [25, 25], 1200] }, { args: [[0, 0], [0, 1], 1200] }, { args: [[], [], 1000], an: true }, { args: [[5, 5, 7], [3, 4, 5], 3], an: true }, { args: [[12000, 11000, 6000], [9, 60, 9], 1200], an: true }],
  }),
]);
