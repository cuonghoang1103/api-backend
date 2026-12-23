/** FDE 9.1 — cảnh nào quá giờ: chữ, việc tay làm, và số giây cho phép. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-9-1-demo', '9.1 Three minutes are three minutes', [
  bai({
    ten: 'Which scenes are too long?', kho: 'EASY', phut: 8, ham: 'tooLong', kieu: '(int[] words, int[] hands, int[] limits, int perMinute) -> int[]', kn: ['ceiling division'],
    en: '<p>A demo has scenes. Scene <em>i</em> has <code>words[i]</code> words, your hands need <code>hands[i]</code> seconds, and it may last <code>limits[i]</code> seconds. You speak <code>perMinute</code> words per minute. Speaking time is rounded <strong>up</strong> to a whole second for each scene. Return the numbers of all scenes (from 0) that are too long, in order.</p>',
    vi: '<p>Một buổi demo có nhiều cảnh. Cảnh <em>i</em> có <code>words[i]</code> chữ, tay bạn mất <code>hands[i]</code> giây, và được phép dài <code>limits[i]</code> giây. Bạn nói <code>perMinute</code> chữ mỗi phút. Thời gian nói của mỗi cảnh làm tròn <strong>lên</strong> thành giây nguyên. Trả về số thứ tự (từ 0) của mọi cảnh quá giờ, theo đúng thứ tự.</p>',
    yc: [['You do not speak while your hands work: add both times.', 'Lúc tay làm thì bạn không nói: cộng cả hai lại.'], ['Exactly the limit is still in time.', 'Vừa đúng số giây cho phép thì vẫn đạt.']],
    goiY: [['Seconds for speaking: words times 60, divided by words per minute.', 'Số giây để nói: số chữ nhân 60, chia cho số chữ mỗi phút.'], ['Rounding up without decimals: <code>(a + b - 1) / b</code> as a whole-number division.', 'Làm tròn lên mà không cần số lẻ: <code>(a + b - 1) / b</code>, chia lấy phần nguyên.']],
    loi: [['Rounding down. In five scenes that gives away several seconds, and always in the direction you like.', 'Làm tròn xuống. Năm cảnh là hụt mất mấy giây, và luôn hụt theo chiều mình thích.'], ['Forgetting the seconds in which the page loads and you click.', 'Quên mấy giây chờ trang mở và bấm chuột.']],
    gt: ['<p>In time does not mean good. But a demo that is too long loses its last sentence, and the last sentence is the question.</p>', '<p>Đúng giờ chưa phải là hay. Nhưng demo quá giờ thì mất câu cuối, mà câu cuối chính là câu hỏi.</p>'],
    tns: [tn('time budget', 'quỹ thời gian')],
    dau: "/** Returns the indexes of the scenes that are too long */\nfunction tooLong(words, hands, limits, perMinute) {\n  // Write your solution here\n  return [-1];\n}\n",
    giai: "function tooLong(words, hands, limits, perMinute) {\n  const late = [];\n  for (let i = 0; i < words.length; i++) {\n    const speaking = Math.ceil((words[i] * 60) / perMinute);\n    if (speaking + hands[i] > limits[i]) late.push(i);\n  }\n  return late;\n}\n",
    cases: [{ args: [[60, 90, 45], [0, 10, 15], [30, 35, 30], 200] }, { args: [[100, 101], [0, 0], [30, 30], 200] }, { args: [[], [], [], 125] }, { args: [[1, 1], [0, 1], [1, 1], 125], an: true }, { args: [[50, 50, 50], [6, 5, 7], [30, 30, 30], 125], an: true }],
  }),
]);
