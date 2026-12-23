/** FDE 4.2 — thử lại mà không ghi hai lần: chấm được JavaScript, Java, Python. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-4-2-thu-lai-chong-trung', '4.2 Safe retries in code', [
  bai({
    ten: 'What does this answer allow?', kho: 'EASY', phut: 10, ham: 'nextStep', kieu: '(int status, int ok, int attempt) -> string', kn: ['error handling'],
    en: '<p>You sent a receipt. <code>status</code> is the HTTP code, <strong>0 means the time ran out</strong>. <code>ok</code> is 1 or 0 from the body. <code>attempt</code> counts from 1. Return <code>DONE</code>, <code>LOOK</code> (nobody knows whether it was written: a timeout, or any code from 500 up except 503), <code>WAIT</code> (429 or 503, fewer than 5 attempts) or <code>PERSON</code> (refused, or 5 attempts used).</p>',
    vi: '<p>Bạn vừa gửi một phiếu thu. <code>status</code> là mã HTTP, <strong>0 nghĩa là hết giờ chờ</strong>. <code>ok</code> là 1 hoặc 0, lấy từ phần thân. <code>attempt</code> đếm từ 1. Trả về <code>DONE</code>, <code>LOOK</code> (không ai biết đã ghi chưa: hết giờ chờ, hoặc mọi mã từ 500 trở lên trừ 503), <code>WAIT</code> (429 hoặc 503, chưa đủ 5 lần) hoặc <code>PERSON</code> (bị từ chối, hoặc đã đủ 5 lần).</p>',
    yc: [['A timeout is always <code>LOOK</code>, also on attempt 5.', 'Hết giờ chờ luôn là <code>LOOK</code>, kể cả ở lần 5.'], ['500, 502 and 504 are <code>LOOK</code> too: the software may have failed after writing.', '500, 502 và 504 cũng là <code>LOOK</code>: phần mềm có thể hỏng sau khi đã ghi.'], ['Status 200 with <code>ok = 0</code> is a refusal.', 'Mã 200 mà <code>ok = 0</code> là bị từ chối.']],
    goiY: [['Collect everything that means "unknown" first.', 'Gom mọi thứ có nghĩa "chưa biết" lên trước.'], ['429 "too fast" and 503 "busy" say that the software did not even begin.', '429 "nhanh quá" và 503 "đang bận" nói rằng phần mềm còn chưa bắt tay vào làm.']],
    loi: [['Treating every 200 as success.', 'Cứ thấy 200 là coi như thành công.'], ['Sending again after a timeout: this is how money is booked twice.', 'Hết giờ chờ là gửi lại ngay: tiền bị ghi hai lần chính là từ đây.']],
    gt: ['<p>Four outcomes, four different duties. Only 429 and 503 may be repeated without looking, because the software turned you away at the door. Even that is a promise of the software: test it once, as in lesson 4.1.</p>', '<p>Bốn kết cục, bốn việc phải làm khác nhau. Chỉ 429 và 503 được gửi lại mà không cần nhìn, vì phần mềm đã chặn bạn ngay từ cửa. Ngay cả điều đó cũng là lời hứa của phần mềm: hãy thử một lần, như bài 4.1.</p>'],
    tns: [tn('timeout', 'hết giờ chờ')],
    dau: "/** status: HTTP code, 0 = timeout; ok: 1 or 0; attempt: 1, 2, 3 ... */\nfunction nextStep(status, ok, attempt) {\n  // Write your solution here\n  return 'DONE';\n}\n",
    giai: "function nextStep(status, ok, attempt) {\n  if (status === 0 || (status >= 500 && status !== 503)) return 'LOOK';   // unknown: look before you repeat\n  if (status === 429 || status === 503) return attempt < 5 ? 'WAIT' : 'PERSON';   // turned away at the door\n  if (status >= 400 || ok === 0) return 'PERSON';        // refused, repeating is useless\n  return 'DONE';\n}\n",
    cases: [{ args: [200, 1, 1] }, { args: [0, 0, 1] }, { args: [200, 0, 1] }, { args: [503, 0, 2] }, { args: [504, 0, 1] }, { args: [503, 0, 5], an: true }, { args: [429, 0, 1], an: true }, { args: [400, 0, 1], an: true }, { args: [500, 0, 5], an: true }, { args: [0, 0, 5], an: true }],
  }),
  bai({
    ten: 'Pauses that grow, with a limit', kho: 'EASY', phut: 8, ham: 'pauses', kieu: '(int first, int limit, int count) -> int[]', kn: ['backoff'],
    en: '<p>The accounting software answers 503, so your program waits before it asks again. Asking faster and faster only keeps the machine busy.</p><p>Return the <code>count</code> pauses in milliseconds: the first one is <code>first</code>, each next one is twice as long, but none is longer than <code>limit</code>.</p>',
    vi: '<p>Phần mềm kế toán trả về 503, nên chương trình của bạn nghỉ một chút rồi mới hỏi lại. Hỏi dồn dập chỉ làm máy bận thêm.</p><p>Trả về <code>count</code> quãng nghỉ tính bằng mili giây: quãng đầu là <code>first</code>, mỗi quãng sau dài gấp đôi, nhưng không quãng nào dài hơn <code>limit</code>.</p>',
    yc: [['<code>count</code> can be 0: return an empty list.', '<code>count</code> có thể bằng 0: trả về danh sách rỗng.']],
    goiY: [['Keep the current pause in a variable and double it.', 'Giữ quãng nghỉ hiện tại trong một biến rồi nhân đôi.'], ['Math.min(pause, limit)', 'Math.min(quãng nghỉ, limit)']],
    loi: [['Doubling without a limit: after 20 tries the program sleeps for days.', 'Nhân đôi mà không có trần: sau 20 lần chương trình ngủ nhiều ngày.'], ['Forgetting that the first pause can already be above the limit.', 'Quên rằng quãng đầu cũng có thể đã vượt trần.']],
    gt: ['<p>A busy machine needs quiet, not pressure. The limit makes sure that your program is awake again when the other side is.</p>', '<p>Máy đang bận cần yên tĩnh, không cần thúc ép. Cái trần bảo đảm chương trình của bạn thức dậy khi bên kia đã khoẻ lại.</p>'],
    tns: [tn('backoff', 'nghỉ dài dần')],
    dau: "/** first, limit in milliseconds. Returns a list with count pauses */\nfunction pauses(first, limit, count) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function pauses(first, limit, count) {\n  const result = [];\n  let pause = Math.min(first, limit);\n  for (let i = 0; i < count; i++) {\n    result.push(pause);\n    pause = Math.min(pause * 2, limit);     // grows, but never above the limit\n  }\n  return result;\n}\n",
    cases: [{ args: [50, 1000, 4] }, { args: [100, 500, 5] }, { args: [900, 500, 2], an: true }, { args: [50, 1000, 0], an: true }],
  }),
  bai({
    ten: 'How much money was booked twice?', kho: 'MEDIUM', phut: 12, ham: 'bookedTwice', kieu: '(string[] marks, int[] amounts) -> long', kn: ['sets'],
    en: '<p>The accounting software returns all receipts. <code>marks[i]</code> is the mark in the comment field, <code>amounts[i]</code> the amount. The first receipt with a mark is right, every further one with the same mark is a duplicate. Return the sum of the duplicates. An empty mark means that Ms Tam typed it by hand: never a duplicate.</p>',
    vi: '<p>Phần mềm kế toán trả về mọi phiếu thu. <code>marks[i]</code> là dấu trong ô ghi chú, <code>amounts[i]</code> là số tiền. Phiếu đầu tiên mang một dấu là đúng, các phiếu sau cùng dấu là bị trùng. Trả về tổng tiền của các phiếu trùng. Dấu rỗng nghĩa là chị Tâm nhập tay: không bao giờ tính là trùng.</p>',
    yc: [['Both lists have the same length.', 'Hai danh sách dài bằng nhau.']],
    goiY: [['Remember the marks you have already seen.', 'Nhớ những dấu đã gặp.'], ['Skip the empty marks before you compare.', 'Bỏ qua dấu rỗng trước khi so.']],
    loi: [['Comparing amounts instead of marks: two shops may both owe 45,000.', 'So số tiền thay vì so dấu: hai shop có thể cùng là 45.000.'], ['Counting the first receipt as well.', 'Tính luôn cả phiếu đầu tiên.']],
    gt: ['<p>A mark says "this is the same fact". An amount only says "this is the same number".</p>', '<p>Dấu nói "đây là cùng một sự việc". Số tiền chỉ nói "đây là cùng một con số".</p>'],
    tns: [tn('duplicate', 'bản trùng')],
    dau: "/** marks[i], amounts[i]: one receipt. Returns the sum of all duplicates */\nfunction bookedTwice(marks, amounts) {\n  // Write your solution here\n  return 0;\n}\n",
    giai: "function bookedTwice(marks, amounts) {\n  const seen = new Set();\n  let sum = 0;\n  for (let i = 0; i < marks.length; i++) {\n    if (marks[i] === '') continue;              // typed by hand\n    if (seen.has(marks[i])) sum += amounts[i];  // the same fact again\n    seen.add(marks[i]);\n  }\n  return sum;\n}\n",
    cases: [{ args: [['CT1', 'CT2', 'CT1'], [45000, 45000, 45000]] }, { args: [['CT1', 'CT2'], [100, 200]] }, { args: [['', '', 'CT1'], [500, 500, 100]], an: true }, { args: [['A', 'A', 'A'], [10, 10, 10]], an: true }, { args: [[], []], an: true }],
  }),
]);
