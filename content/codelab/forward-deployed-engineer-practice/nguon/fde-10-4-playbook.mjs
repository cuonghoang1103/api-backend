/** FDE 10.4 — luật ba lần: phần nào đã cần tới ở ít nhất ba khách khác nhau. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-10-4-playbook', '10.4 The third time', [
  bai({
    ten: 'Ready to be shared', kho: 'MEDIUM', phut: 12, ham: 'readyToShare', kieu: '(string[] customer, string[] part, int times) -> string[]', kn: ['map', 'distinct count'],
    en: '<p>Your notebook: in line <em>i</em> you needed the part <code>part[i]</code> at <code>customer[i]</code>. Return all parts that were needed at <strong>at least <code>times</code> different customers</strong>, in alphabetical order.</p>',
    vi: '<p>Sổ tay của bạn: ở dòng <em>i</em>, bạn cần phần <code>part[i]</code> tại <code>customer[i]</code>. Trả về mọi phần đã cần tới ở <strong>ít nhất <code>times</code> khách khác nhau</strong>, theo thứ tự chữ cái.</p>',
    yc: [['Five times at the same customer is one customer.', 'Năm lần ở cùng một khách thì chỉ là một khách.'], ['All names are lower-case letters and hyphens.', 'Mọi tên chỉ gồm chữ thường và dấu gạch nối.']],
    goiY: [['For every part keep a set of customers.', 'Với mỗi phần, giữ một tập hợp các khách.'], ['The size of the set decides, not the number of lines.', 'Kích thước của tập hợp mới quyết định, không phải số dòng.']],
    loi: [['Counting lines. The most annoying customer then decides what becomes shared.', 'Đếm số dòng. Khi đó khách phiền nhất sẽ quyết định cái gì thành của chung.'], ['Returning the parts in the order of the notebook.', 'Trả về theo thứ tự trong sổ tay.']],
    gt: ['<p>One customer is a story, two are a coincidence. With three different ones you know which places have to be settings.</p>', '<p>Một khách là một câu chuyện, hai khách là tình cờ. Có ba khách khác nhau thì bạn mới biết chỗ nào phải thành tuỳ chọn.</p>'],
    tns: [tn('rule of three', 'luật ba lần')],
    dau: "/** Returns the parts needed at enough different customers, sorted */\nfunction readyToShare(customer, part, times) {\n  // Write your solution here\n  return ['?'];\n}\n",
    giai: "function readyToShare(customer, part, times) {\n  const seen = new Map();\n  for (let i = 0; i < part.length; i++) {\n    if (!seen.has(part[i])) seen.set(part[i], new Set());\n    seen.get(part[i]).add(customer[i]);\n  }\n  return [...seen.keys()].filter((p) => seen.get(p).size >= times).sort();\n}\n",
    cases: [{ args: [['co-trang', 'books', 'clinic', 'co-trang', 'co-trang', 'co-trang'], ['installer', 'installer', 'installer', 'depot-switch', 'depot-switch', 'depot-switch'], 3] }, { args: [['a', 'b', 'a', 'b'], ['gate', 'gate', 'backup', 'backup'], 2] }, { args: [[], [], 1] }, { args: [['a', 'a', 'b', 'c'], ['z', 'z', 'z', 'y'], 2], an: true }, { args: [['a', 'b', 'c'], ['log', 'csv', 'app'], 1], an: true }, { args: [['a', 'b'], ['log', 'log'], 3], an: true }],
  }),
]);
