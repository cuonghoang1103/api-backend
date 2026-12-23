/** FDE 10.3 — việc nào chưa giao được: người giữ là phòng ban, là người sắp đi, hoặc không có ai thay. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-10-3-ban-giao', '10.3 Nobody has it', [
  bai({
    ten: 'Which things are not handed over?', kho: 'MEDIUM', phut: 14, ham: 'notHandedOver', kieu: '(string[] owner, string[] deputy, string[] staying) -> int[]', kn: ['set', 'validation'],
    en: '<p>Thing <em>i</em> belongs to <code>owner[i]</code>, and <code>deputy[i]</code> stands in. <code>staying</code> are the names of the <strong>people</strong> who are still there tomorrow. Return the numbers (from 0) of all things that are not handed over yet, in order. A thing is handed over if owner and deputy are both in <code>staying</code> and are two different people.</p>',
    vi: '<p>Việc thứ <em>i</em> do <code>owner[i]</code> giữ, người thay là <code>deputy[i]</code>. <code>staying</code> là tên những <strong>con người</strong> ngày mai vẫn còn ở đó. Trả về số thứ tự (từ 0) của mọi việc chưa giao xong, theo đúng thứ tự. Một việc là đã giao khi người giữ và người thay đều có trong <code>staying</code>, và là hai người khác nhau.</p>',
    yc: [['An empty name is nobody.', 'Tên trống nghĩa là không có ai.'], ['"IT" is only a person if it stands in <code>staying</code>, and it never does.', '"IT" chỉ là người khi có trong <code>staying</code>, mà nó không bao giờ có ở đó.']],
    goiY: [['Turn <code>staying</code> into a set, then every check is one question.', 'Đổi <code>staying</code> thành tập hợp, rồi mỗi phép kiểm là một câu hỏi.'], ['Collect the bad ones: owner missing, deputy missing, or both the same.', 'Gom những việc hỏng: thiếu người giữ, thiếu người thay, hoặc hai người là một.']],
    loi: [['Checking only whether the field is empty. "IT" is not empty and still nobody.', 'Chỉ kiểm ô có trống không. "IT" thì không trống, mà vẫn không phải ai cả.'], ['Forgetting yourself: your name stands in the list, and from tomorrow you are gone.', 'Quên chính mình: tên bạn nằm trong danh sách, mà từ mai bạn không còn ở đó.']],
    gt: ['<p>A list of names is cheap to check, and the meeting becomes short. What no program can check: whether the person knows about it. So read it aloud.</p>', '<p>Danh sách tên thì kiểm rất rẻ, và buổi họp ngắn hẳn đi. Điều không chương trình nào kiểm được: người đó có biết việc này là của mình không. Vì vậy hãy đọc to lên.</p>'],
    tns: [tn('bus factor', 'vắng mấy người thì việc đứng lại')],
    dau: "/** Returns the indexes of the things that nobody really has */\nfunction notHandedOver(owner, deputy, staying) {\n  // Write your solution here\n  return [-1];\n}\n",
    giai: "function notHandedOver(owner, deputy, staying) {\n  const people = new Set(staying);\n  const open = [];\n  for (let i = 0; i < owner.length; i++) {\n    const ok = people.has(owner[i]) && people.has(deputy[i]) && owner[i] !== deputy[i];\n    if (!ok) open.push(i);\n  }\n  return open;\n}\n",
    cases: [{ args: [['Khoa', 'IT', 'Hanh'], ['me', '', 'Ngan'], ['Khoa', 'Hanh', 'Ngan', 'Dung']] }, { args: [['Dung', 'Ngan'], ['Dung', 'Hanh'], ['Khoa', 'Hanh', 'Ngan', 'Dung']] }, { args: [[], [], ['Khoa']] }, { args: [['me', 'Khoa'], ['Khoa', 'Hanh'], ['Khoa', 'Hanh']], an: true }, { args: [['Khoa', 'Khoa'], ['IT', 'Hanh'], ['Hanh', 'Khoa']], an: true }, { args: [['Khoa'], ['Hanh'], []], an: true }],
  }),
]);
