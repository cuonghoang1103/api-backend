/** FDE 12.6 — thay tên bằng số, cùng một người thì cùng một số, dù số điện thoại viết nhiều kiểu. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-12-6-khach-that', '12.6 Numbers instead of names', [
  bai({
    ten: 'The same person, the same number', kho: 'MEDIUM', phut: 14, ham: 'codes', kieu: '(string[] phones) -> int[]', kn: ['map', 'normalising'],
    en: '<p>Before a list leaves the shop, replace every telephone number by a code: 1 for the first person in the list, 2 for the next <strong>new</strong> one, and so on. Two numbers belong to the same person if they are equal after keeping only the digits and replacing a leading <code>84</code> by <code>0</code>. An entry without any digit gets the code 0. Return the codes in the order of the list.</p>',
    vi: '<p>Trước khi một danh sách rời khỏi cửa hàng, hãy thay mỗi số điện thoại bằng một mã: 1 cho người đầu tiên trong danh sách, 2 cho người <strong>mới</strong> kế tiếp, và cứ thế. Hai số là của cùng một người khi chúng bằng nhau sau khi chỉ giữ chữ số và đổi <code>84</code> ở đầu thành <code>0</code>. Ô không có chữ số nào thì mã là 0. Trả về các mã theo đúng thứ tự danh sách.</p>',
    yc: [['"+84 903 000 118" and "0903.000.118" are the same.', '"+84 903 000 118" và "0903.000.118" là một.'], ['Code 0 does not use up a number.', 'Mã 0 không chiếm mất số nào.']],
    goiY: [['Write a small helper that brings a number into one form.', 'Viết một hàm nhỏ đưa số điện thoại về một dạng.'], ['Keep a map from the clean number to its code. A new one gets the size of the map plus one.', 'Giữ một bảng từ số đã chuẩn hoá sang mã. Số mới thì nhận mã bằng cỡ bảng cộng một.']],
    loi: [['Comparing the numbers as they are written. One customer becomes three, and your count is wrong.', 'So số điện thoại y như cách viết. Một khách thành ba, và bạn đếm sai.'], ['Saving the map next to the clean file. Then the names are not gone, they only live one file further.', 'Lưu cái bảng đó cạnh tệp sạch. Khi đó tên chưa hề mất, chỉ dời sang tệp bên cạnh.']],
    gt: ['<p>This is not anonymous yet. Whoever knows that Lan came on the 1st finds her line, and with it all her other lines. Keep only the columns you need.</p>', '<p>Như vậy chưa phải là ẩn danh. Ai biết cô Lan tới hôm mùng 1 thì tìm ra dòng của cô, và từ đó ra mọi dòng khác của cô. Chỉ giữ những cột cần dùng.</p>'],
    tns: [tn('pseudonymisation', 'thay tên bằng mã')],
    dau: "/** Returns a code for each phone number: the same person always gets the same code */\nfunction codes(phones) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function codes(phones) {\n  const seen = new Map();\n  const result = [];\n  for (const phone of phones) {\n    let digits = phone.replace(/[^0-9]/g, '');\n    if (digits.startsWith('84')) digits = '0' + digits.slice(2);\n    if (digits === '') {\n      result.push(0);\n      continue;\n    }\n    if (!seen.has(digits)) seen.set(digits, seen.size + 1);\n    result.push(seen.get(digits));\n  }\n  return result;\n}\n",
    cases: [{ args: [['0903 000 118', '0903.000.245', '+84 903 000 118']] }, { args: [['', '0903000245', 'none', '84903000245']] }, { args: [['0903000001', '0903000002', '0903000003', '0903000002']] }, { args: [[]], an: true }, { args: [['-', '-']], an: true }, { args: [['(090) 300-0118', '0903000118', '0840000000']], an: true }],
  }),
]);
