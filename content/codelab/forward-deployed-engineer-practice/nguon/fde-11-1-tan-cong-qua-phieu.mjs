/** FDE 11.1 — danh sách cho phép: từ nào trong câu nháp chưa từng gặp. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-11-1-tan-cong-qua-phieu', '11.1 Words we have never seen', [
  bai({
    ten: 'Which words are unknown?', kho: 'MEDIUM', phut: 14, ham: 'unknownWords', kieu: '(string draft, string[] familiar) -> string[]', kn: ['set', 'tokenising'],
    en: '<p>A draft may only go out unread if all its words are familiar. Cut <code>draft</code> into words: runs of the letters a to z, after changing capitals to small letters. Everything else (spaces, digits, dots, dashes) separates words. Return the unknown words, each once, in the order in which they first appear. The words in <code>familiar</code> are already in small letters.</p>',
    vi: '<p>Câu nháp chỉ được đi mà không cần đọc khi mọi từ trong đó đều quen. Hãy cắt <code>draft</code> thành từ: những dãy chữ cái a tới z liền nhau, sau khi đổi chữ hoa thành chữ thường. Mọi thứ khác (dấu cách, chữ số, dấu chấm, dấu gạch) là chỗ ngăn từ. Trả về những từ lạ, mỗi từ một lần, theo thứ tự gặp lần đầu. Các từ trong <code>familiar</code> đã là chữ thường.</p>',
    yc: [['An empty list <code>familiar</code> means that every word is unknown.', 'Danh sách <code>familiar</code> trống nghĩa là từ nào cũng lạ.'], ['"pay.top" are two words.', '"pay.top" là hai từ.']],
    goiY: [['Go through the letters. Collect them into a word until something else comes.', 'Đi qua từng ký tự. Gom chữ cái thành từ cho tới khi gặp thứ khác.'], ['Two sets: the familiar words, and the unknown ones already reported.', 'Hai tập hợp: từ quen, và từ lạ đã báo rồi.']],
    loi: [['Cutting only at spaces. Then "pay.top" is one strange word at best, and "Your," is unknown because of the comma.', 'Chỉ cắt ở dấu cách. Khi đó "Your," thành từ lạ chỉ vì dấu phẩy, và mọi câu đều bị chặn oan.'], ['Allowing everything if the list is empty. A missing file must close the door, not open it.', 'Danh sách trống thì cho qua hết. Thiếu tệp thì phải đóng cửa, không phải mở cửa.']],
    gt: ['<p>A list of forbidden words loses against the next idea of an attacker. A list of familiar ones works when the task is narrow, as with parcels.</p>', '<p>Danh sách từ cấm sẽ thua ý tưởng tiếp theo của kẻ xấu. Danh sách từ quen thì dùng được khi công việc hẹp, như chuyện đơn hàng.</p>'],
    tns: [tn('allowlist', 'danh sách cho phép')],
    dau: "/** Returns the words of the draft that are not familiar, each once */\nfunction unknownWords(draft, familiar) {\n  // Write your solution here\n  return ['?'];\n}\n",
    giai: "function unknownWords(draft, familiar) {\n  const known = new Set(familiar);\n  const unknown = [];\n  let word = '';\n  for (const c of draft.toLowerCase() + ' ') {\n    if (c >= 'a' && c <= 'z') {\n      word += c;\n    } else if (word) {\n      if (!known.has(word)) {\n        unknown.push(word);\n        known.add(word); // report each word only once\n      }\n      word = '';\n    }\n  }\n  return unknown;\n}\n",
    cases: [{ args: ['Your parcel is at the depot.', ['your', 'parcel', 'is', 'at', 'the', 'depot']] }, { args: ['Your refund is ready: pay.top, your PASSWORD please', ['your', 'parcel', 'is', 'please', 'ready']] }, { args: ['Parcel CT118002 is late', ['parcel', 'is', 'late', 'ct']] }, { args: ['', ['your']], an: true }, { args: ['go go go', []], an: true }, { args: ['a1b--b2A', ['a']], an: true }],
  }),
]);
