/** FDE 3.5 — hàm nhỏ của phép đối chiếu: chấm được JavaScript, Java, Python. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-3-5-doi-chieu', '3.5 Reconciliation in code', [
  bai({
    ten: 'One phone number, five spellings', kho: 'EASY', phut: 8, ham: 'cleanPhone', kieu: '(string text) -> string', kn: ['normalising'],
    en: '<p>Return the phone number in the form <code>0900000060</code>. Dots, spaces and dashes disappear, a leading <code>+84</code> or <code>84</code> becomes <code>0</code>. If the result does not have exactly 10 digits, return an empty string: a wrong number is worse than none.</p>',
    vi: '<p>Trả về số điện thoại dạng <code>0900000060</code>. Bỏ dấu chấm, dấu cách, gạch ngang; <code>+84</code> hoặc <code>84</code> ở đầu đổi thành <code>0</code>. Nếu kết quả không đúng 10 chữ số thì trả về chuỗi rỗng: số sai còn tệ hơn không có số.</p>',
    yc: [['Always 10 digits or an empty string.', 'Luôn là 10 chữ số hoặc chuỗi rỗng.']],
    goiY: [['Remove all non-digits first.', 'Bỏ mọi ký tự không phải chữ số trước.'], ['Only then look at the beginning.', 'Rồi mới xét phần đầu.']],
    loi: [['Replacing every 84 in the number, also in the middle.', 'Thay mọi chỗ có 84, kể cả ở giữa số.'], ['Returning a 9-digit number as if it were fine.', 'Trả về số có 9 chữ số như thể nó đúng.']],
    gt: ['<p>Clean, then check. The check is what makes the function safe to use as a key.</p>', '<p>Làm sạch, rồi kiểm. Chính bước kiểm làm hàm này dùng làm khoá được.</p>'],
    tns: [tn('key', 'khoá để nối hai nguồn')],
    dau: "/** text: a phone number as people type it. Returns 10 digits starting with 0, or '' */\nfunction cleanPhone(text) {\n  // Write your solution here\n  return text;\n}\n",
    giai: "function cleanPhone(text) {\n  let digits = text.replace(/\\D/g, '');              // 1. keep digits only\n  if (digits.startsWith('84') && digits.length === 11) digits = '0' + digits.slice(2);   // 2. country code -> 0\n  return /^0\\d{9}$/.test(digits) ? digits : '';      // 3. anything else is not a phone number\n}\n",
    cases: [{ args: ['0900 000 060'] }, { args: ['+84900000060'] }, { args: ['0900.000.060'] }, { args: ['0900-840-084'], an: true }, { args: ['090000006'], an: true }, { args: [''], an: true }],
  }),
  bai({
    ten: 'Sort one line of the sheet into its group', kho: 'MEDIUM', phut: 12, ham: 'compareLine', kieu: '(long sheet, long system) -> string', kn: ['classification'],
    en: '<p>Compare the amount in Ms Tam’s sheet with the amount in the system. <code>system = -1</code> means: the system has no delivered order with this code. Return one of <code>MATCH</code>, <code>ZERO_MISSING</code> (the sheet is exactly one tenth), <code>LOWER</code>, <code>HIGHER</code>, <code>NOT_DELIVERED</code>.</p>',
    vi: '<p>So số tiền trong sổ chị Tâm với số tiền trong hệ thống. <code>system = -1</code> nghĩa là hệ thống không có đơn đã giao nào mang mã này. Trả về một trong <code>MATCH</code>, <code>ZERO_MISSING</code> (sổ đúng bằng một phần mười), <code>LOWER</code>, <code>HIGHER</code>, <code>NOT_DELIVERED</code>.</p>',
    yc: [['Every pair belongs to exactly one group.', 'Mỗi cặp thuộc đúng một nhóm.']],
    goiY: [['Check the special value -1 first.', 'Xét giá trị đặc biệt -1 trước.'], ['ZERO_MISSING: compare sheet * 10 with system.', 'ZERO_MISSING: so sheet * 10 với system.']],
    loi: [['Testing LOWER before ZERO_MISSING: the missing zero is never found.', 'Xét LOWER trước ZERO_MISSING: không bao giờ thấy lỗi thiếu số 0.'], ['0 and 0: that is a match, not a missing zero.', '0 và 0: đó là khớp, không phải thiếu số 0.']],
    gt: ['<p>The order of the questions decides. Go from the most special case to the most general one, and the groups cannot overlap.</p>', '<p>Thứ tự câu hỏi quyết định tất cả. Đi từ ca đặc biệt nhất tới ca chung nhất thì các nhóm không chồng lên nhau.</p>'],
    tns: [tn('reconciliation', 'đối chiếu')],
    dau: "/** sheet, system: amounts in VND; system is -1 when there is no such delivered order */\nfunction compareLine(sheet, system) {\n  // Write your solution here\n  return 'MATCH';\n}\n",
    giai: "function compareLine(sheet, system) {\n  if (system === -1) return 'NOT_DELIVERED';     // nothing to compare with\n  if (sheet === system) return 'MATCH';\n  if (sheet * 10 === system) return 'ZERO_MISSING';   // before LOWER, because it is also lower\n  return sheet < system ? 'LOWER' : 'HIGHER';\n}\n",
    cases: [{ args: [580000, 580000] }, { args: [79000, 790000] }, { args: [605000, 610000] }, { args: [300000, -1], an: true }, { args: [700000, 650000], an: true }, { args: [0, 0], an: true }],
  }),
  bai({
    ten: 'Net difference and gross difference', kho: 'MEDIUM', phut: 15, ham: 'differences', kieu: '(int[] sheet, int[] system) -> long[]', kn: ['net and gross'],
    en: '<p><code>sheet[i]</code> and <code>system[i]</code> are the two amounts of the same parcel (0 = missing on that side). Return <code>[net, gross]</code>: net is the sum of <code>sheet − system</code>, gross is the sum of the absolute differences.</p>',
    vi: '<p><code>sheet[i]</code> và <code>system[i]</code> là hai số tiền của cùng một đơn (0 = bên đó không có). Trả về <code>[net, gross]</code>: net là tổng của <code>sheet − system</code>, gross là tổng các độ lệch lấy giá trị tuyệt đối.</p>',
    yc: [['Both lists have the same length.', 'Hai danh sách dài bằng nhau.']],
    goiY: [['One loop is enough.', 'Một vòng lặp là đủ.'], ['Math.abs, or max minus min.', 'Math.abs, hoặc lấy lớn trừ nhỏ.']],
    loi: [['Taking the absolute value of the final sum: opposite errors have already cancelled.', 'Lấy giá trị tuyệt đối của tổng cuối: các lỗi ngược chiều đã bù nhau mất rồi.'], ['Stopping at the first zero.', 'Dừng lại ở số 0 đầu tiên.']],
    gt: ['<p>A net difference near zero says nothing. Report both numbers, and people ask the right question.</p>', '<p>Lệch ròng gần bằng 0 không nói lên điều gì. Báo cả hai con số thì người ta sẽ hỏi đúng câu cần hỏi.</p>'],
    tns: [tn('net / gross', 'ròng / gộp')],
    dau: "/** sheet[i], system[i]: two amounts of the same parcel. Returns [net, gross] */\nfunction differences(sheet, system) {\n  // Write your solution here\n  return [0, 0];\n}\n",
    giai: "function differences(sheet, system) {\n  let net = 0, gross = 0;\n  for (let i = 0; i < sheet.length; i++) {\n    const d = sheet[i] - system[i];\n    net += d;                 // plus and minus cancel here\n    gross += Math.abs(d);     // every error counts here\n  }\n  return [net, gross];\n}\n",
    cases: [{ args: [[100, 50, 0], [100, 0, 50]] }, { args: [[79000, 605000], [790000, 610000]] }, { args: [[], []], an: true }, { args: [[5, 5, 5], [6, 4, 5]], an: true }],
  }),
]);
