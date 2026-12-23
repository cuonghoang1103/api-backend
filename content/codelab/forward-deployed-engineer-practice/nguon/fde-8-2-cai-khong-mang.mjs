/** FDE 8.2 — đi theo import. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-8-2-cai-khong-mang', '8.2 Pack only what is needed', [
  bai({
    ten: 'Follow the imports', kho: 'MEDIUM', phut: 15, ham: 'filesToPack', kieu: '(int[][] imports, int[] entry) -> int[]', kn: ['graph search'],
    en: '<p>Your folder has the files 0, 1, 2, … <code>imports[i]</code> lists the files that file <em>i</em> imports. The customer will only start the files in <code>entry</code>. Return every file that has to be in the package, sorted from small to large.</p>',
    vi: '<p>Thư mục của bạn có các tệp 0, 1, 2, … <code>imports[i]</code> liệt kê những tệp mà tệp <em>i</em> import. Khách chỉ gọi các tệp trong <code>entry</code>. Trả về mọi tệp phải có trong gói, sắp từ nhỏ tới lớn.</p>',
    yc: [['A file that is imported by an imported file is needed, too.', 'Tệp được import bởi một tệp đã import thì cũng cần.'], ['Two files may import each other.', 'Hai tệp có thể import lẫn nhau.']],
    goiY: [['Keep a list of files still to look at, and remember which ones you have seen.', 'Giữ một danh sách tệp còn phải xem, và nhớ những tệp đã xem.'], ['Sort numbers as numbers: 10 comes after 9.', 'Sắp số theo số: 10 đứng sau 9.']],
    loi: [['Looking only one level deep. It works here, and fails at the customer with "No module named …".', 'Chỉ nhìn một tầng. Ở đây thì chạy, tới chỗ khách thì "No module named …".'], ['Running in circles when two files import each other.', 'Chạy vòng mãi khi hai tệp import lẫn nhau.']],
    gt: ['<p>What is not in the answer stays at home: the notes, yesterday’s experiments, and the database with the phone numbers.</p>', '<p>Thứ gì không có trong đáp án thì để ở nhà: ghi chú, mấy thứ thử nghiệm hôm qua, và CSDL có số điện thoại.</p>'],
    tns: [tn('dependency', 'thứ mà chương trình cần tới')],
    dau: "/** imports[i]: files imported by file i. entry: files the customer starts. Returns the needed files, sorted */\nfunction filesToPack(imports, entry) {\n  // Write your solution here\n  return entry;\n}\n",
    giai: "function filesToPack(imports, entry) {\n  const seen = new Set();\n  const open = [...entry];\n  while (open.length) {\n    const f = open.pop();\n    if (seen.has(f)) continue;          // also ends circles\n    seen.add(f);\n    open.push(...imports[f]);\n  }\n  return [...seen].sort((a, b) => a - b);\n}\n",
    cases: [{ args: [[[1, 2], [3], [], [], [0]], [0]] }, { args: [[[1], [0], []], [0]] }, { args: [[[], [], []], [2, 0]] }, { args: [[[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [], [0]], [0]], an: true }, { args: [[[], [1, 1]], [1, 1]], an: true }, { args: [[[1]  , []], []], an: true }],
  }),
]);
