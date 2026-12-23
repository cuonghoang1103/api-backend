/** FDE 5.1 — che bằng chỗ trống có số. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-5-1-duoc-gui-di-dau', '5.1 A mask you can take off again', [
  bai({
    ten: 'Replace names with numbered blanks', kho: 'MEDIUM', phut: 15, ham: 'mask', kieu: '(string[] words, string[] secret) -> string[]', kn: ['mapping'],
    en: '<p>A message is already split into <code>words</code>. Replace every word that is in <code>secret</code> with <code>[X_1]</code>, <code>[X_2]</code> …, numbered in the order in which they first appear. The same secret word always gets the same blank, so that the reader still sees that two places mean one thing.</p>',
    vi: '<p>Lời nhắn đã được tách thành <code>words</code>. Thay mọi từ có trong <code>secret</code> bằng <code>[X_1]</code>, <code>[X_2]</code>…, đánh số theo thứ tự xuất hiện lần đầu. Cùng một từ bí mật thì luôn ra cùng một chỗ trống, để người đọc vẫn thấy hai chỗ nói về một thứ.</p>',
    yc: [['Words that are not secret stay unchanged.', 'Từ không bí mật thì giữ nguyên.'], ['Numbers follow the message, not the order of <code>secret</code>.', 'Đánh số theo lời nhắn, không theo thứ tự trong <code>secret</code>.']],
    goiY: [['Keep a map from secret word to blank.', 'Giữ một bảng từ bí mật sang chỗ trống.'], ['The next number is the size of the map plus one.', 'Số kế tiếp bằng cỡ của bảng cộng một.']],
    loi: [['Giving each occurrence a new number: the model thinks there are two parcels.', 'Mỗi lần gặp lại cho một số mới: mô hình tưởng là hai đơn hàng.'], ['Numbering by the position in the secret list.', 'Đánh số theo vị trí trong danh sách bí mật.']],
    gt: ['<p>The map stays inside the building. When the answer comes back, the same map puts the real words in again.</p>', '<p>Cái bảng ở lại trong công ty. Câu trả lời quay về thì chính bảng đó điền lại từ thật.</p>'],
    tns: [tn('mask', 'che')],
    dau: "/** words: the message, split; secret: words that must not leave. Returns the masked words */\nfunction mask(words, secret) {\n  // Write your solution here\n  return words;\n}\n",
    giai: "function mask(words, secret) {\n  const isSecret = new Set(secret);\n  const blanks = new Map();                    // stays inside the building\n  return words.map((w) => {\n    if (!isSecret.has(w)) return w;\n    if (!blanks.has(w)) blanks.set(w, `[X_${blanks.size + 1}]`);   // first time: next number\n    return blanks.get(w);                       // later: the same blank\n  });\n}\n",
    cases: [{ args: [['order', 'CT118007', 'for', '0900000763', 'CT118007'], ['0900000763', 'CT118007']] }, { args: [['thank', 'you'], ['CT118007']] }, { args: [['A', 'B', 'A', 'B'], ['B', 'A']], an: true }, { args: [[], ['A']], an: true }],
  }),
]);
