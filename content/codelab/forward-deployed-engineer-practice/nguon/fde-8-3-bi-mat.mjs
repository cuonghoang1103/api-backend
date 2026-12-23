/** FDE 8.3 — đổi khoá: bao nhiêu lần hỏi hỏng. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-8-3-bi-mat', '8.3 Changing a key', [
  bai({
    ten: 'How many questions fail?', kho: 'EASY', phut: 12, ham: 'failedCalls', kieu: '(int calls, int created, int replaced, int cancelled) -> int', kn: ['simulation'],
    en: '<p>A program asks a supplier <code>calls</code> times, numbered 1, 2, 3, … Before question number <code>created</code> the new key is created, before <code>replaced</code> the program begins to use it, before <code>cancelled</code> the old key is cancelled. How many questions fail because the key in use is not valid?</p>',
    vi: '<p>Một chương trình hỏi nhà cung cấp <code>calls</code> lần, đánh số 1, 2, 3, … Ngay trước lần hỏi số <code>created</code>, khoá mới được tạo; ngay trước <code>replaced</code>, chương trình bắt đầu dùng nó; ngay trước <code>cancelled</code>, khoá cũ bị huỷ. Bao nhiêu lần hỏi hỏng vì khoá đang dùng không có hiệu lực?</p>',
    yc: [['The old key is valid until it is cancelled, the new key from the moment it is created.', 'Khoá cũ có hiệu lực tới khi bị huỷ, khoá mới có hiệu lực từ lúc được tạo.'], ['An event later than the last question never matters.', 'Sự kiện nào sau lần hỏi cuối thì không ảnh hưởng gì.']],
    goiY: [['Go through the questions one by one. Which key is used now? Is it valid now?', 'Đi qua từng lần hỏi. Lúc này dùng khoá nào? Nó còn hiệu lực không?'], ['From question number replaced on, only the birthday of the new key matters. Before it, only the end of the old one.', 'Từ lần hỏi replaced trở đi chỉ cần xem khoá mới đã được tạo chưa. Trước đó chỉ cần xem khoá cũ đã bị huỷ chưa.']],
    loi: [['Thinking only of "cancelled too early". Using the new key before it exists fails, too.', 'Chỉ nghĩ tới "huỷ quá sớm". Dùng khoá mới trước khi nó được tạo cũng hỏng.'], ['Calculating with one formula: when the events come in a strange order, the difference becomes negative.', 'Tính bằng một công thức: các sự kiện tới theo thứ tự lạ thì hiệu số ra âm.']],
    gt: ['<p>Create, replace, wait, cancel gives 0 for every number of calls. Every other order can cost something.</p>', '<p>Tạo, thay, chờ, huỷ thì luôn ra 0, bao nhiêu lần hỏi cũng vậy. Mọi thứ tự khác đều có thể phải trả giá.</p>'],
    tns: [tn('rotation', 'thay khoá')],
    dau: "/** Events happen just before the question with that number */\nfunction failedCalls(calls, created, replaced, cancelled) {\n  // Write your solution here\n  return calls;\n}\n",
    giai: "function failedCalls(calls, created, replaced, cancelled) {\n  let failed = 0;\n  for (let n = 1; n <= calls; n++) {\n    const valid = n >= replaced ? n >= created : n < cancelled;   // new key : old key\n    if (!valid) failed++;\n  }\n  return failed;\n}\n",
    cases: [{ args: [40, 15, 24, 15] }, { args: [40, 10, 15, 30] }, { args: [10, 6, 3, 9] }, { args: [5, 99, 99, 1], an: true }, { args: [0, 1, 1, 1], an: true }, { args: [20, 8, 5, 3], an: true }],
  }),
]);
