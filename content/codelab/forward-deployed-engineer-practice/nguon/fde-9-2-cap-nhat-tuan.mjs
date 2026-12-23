/** FDE 9.2 — ba tin nhắn, một bộ số: tìm con số không có trong bảng. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-9-2-cap-nhat-tuan', '9.2 One set of numbers', [
  bai({
    ten: 'Numbers that nobody can explain', kho: 'MEDIUM', phut: 12, ham: 'strayNumbers', kieu: '(string[] messages, int[] facts) -> int[]', kn: ['text scanning', 'set'],
    en: '<p>You send several messages about the same week. Every whole number in them has to be in the list <code>facts</code>. Return all numbers that are <strong>not</strong> there, each only once, from small to large. A number is an unbroken run of digits, so <code>14:30</code> contains 14 and 30.</p>',
    vi: '<p>Bạn gửi nhiều tin về cùng một tuần. Mọi số nguyên trong đó phải có trong danh sách <code>facts</code>. Trả về mọi số <strong>không</strong> có trong đó, mỗi số một lần, từ nhỏ tới lớn. Một số là một dãy chữ số liền nhau, nên <code>14:30</code> có 14 và 30.</p>',
    yc: [['Leading zeros do not matter: <code>07</code> is 7.', 'Số 0 đứng đầu không tính: <code>07</code> là 7.'], ['The numbers have at most 9 digits.', 'Mỗi số có nhiều nhất 9 chữ số.']],
    goiY: [['Walk through the text once. While you see digits, build the number.', 'Đi qua chuỗi một lượt. Còn gặp chữ số thì dựng tiếp con số.'], ['Do not forget a number at the very end of a message.', 'Đừng quên con số nằm ngay cuối tin nhắn.'], ['A set removes the repetitions, then sort.', 'Dùng tập hợp để bỏ số lặp, rồi sắp thứ tự.']],
    loi: [['Sorting as text: then 100 stands before 9.', 'Sắp theo kiểu chữ: 100 đứng trước 9.'], ['Joining all messages without a gap: "…15" and "20…" become 1520.', 'Nối các tin liền nhau: "…15" và "20…" thành 1520.']],
    gt: ['<p>On Tuesday Dung and Khoa compare their messages. One number that differs is enough, and from then on every number is only an opinion.</p>', '<p>Thứ Ba, anh Dũng và anh Khoa đem hai tin ra so. Chỉ một con số lệch là đủ, và từ đó con số nào cũng chỉ còn là ý kiến.</p>'],
    tns: [tn('single source of truth', 'một nguồn sự thật')],
    dau: "/** Returns the numbers that are not in facts, ascending, without repetition */\nfunction strayNumbers(messages, facts) {\n  // Write your solution here\n  return [-1];\n}\n",
    giai: "function strayNumbers(messages, facts) {\n  const known = new Set(facts);\n  const stray = new Set();\n  for (const text of messages) {\n    for (const run of text.match(/[0-9]+/g) || []) {\n      const n = Number(run);\n      if (!known.has(n)) stray.add(n);\n    }\n  }\n  return [...stray].sort((a, b) => a - b);\n}\n",
    cases: [{ args: [['Customers wait 12 minutes, the goal is 15.', '41 drafts rejected, 35 from the East.', 'Needed: 6 SIM cards before 25/01.'], [12, 15, 41, 35, 6]] }, { args: [['wait 12', 'wait 13', 'wait 13'], [12]] }, { args: [['nothing to report'], []] }, { args: [['100 and 9 at 07:30', 'ends with 15', '20 more'], [7, 30]], an: true }, { args: [[''], [1]], an: true }, { args: [['0 wrong, 000 lost', '5'], [5]], an: true }],
  }),
]);
