/** OSG202 · 10.D — ôn Chương 10: mã thoát, tệp đã xoá còn mở, buddy, set-uid · phần CPU theo nice (tính) · tách địa chỉ ảo 48 bit thành chỉ số bốn bảng trang. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const W = { 0: 1024, 3: 526, 5: 335 };
const NICE = [['A', 0], ['B', 0], ['C', 3], ['D', 5]]; const tong = NICE.reduce((s, [, n]) => s + W[n], 0);
export default modun('osg202-on-ch10', '10.4 Practice: CPU shares, page-table indices, links, buddy', [
  tn({
    ten: ['Four incidents on a Linux server', 'Bốn sự cố trên máy chủ Linux'], kho: 'MEDIUM', phut: 10,
    mo: ['Explain each incident with one mechanism of the kernel.', 'Giải thích mỗi sự cố bằng một cơ chế của kernel.'],
    cau: [
      ['The disk is full. You delete a 30 GB log file, but df shows no change. What is the most likely reason?', 'Đĩa đầy. Bạn xoá tệp log 30 GB nhưng df không đổi. Lý do dễ xảy ra nhất là gì?',
        [['A process still has the file open', 'Một tiến trình vẫn đang mở tệp đó'], ['df only counts files that have more than one link', 'df chỉ đếm tệp có hơn một liên kết'], ['rm moves deleted files to the swap space first', 'rm chuyển tệp đã xoá vào vùng swap trước'], ['The i-node table is written once per hour', 'Bảng i-node mỗi giờ mới ghi một lần']],
        ['The name is gone, the i-node lives as long as somebody uses it. Restart the process, or next time empty the file instead of deleting it.', 'Cái tên đã mất, còn i-node sống chừng nào có người dùng. Hãy khởi động lại tiến trình, hoặc lần sau làm rỗng tệp thay vì xoá.']],
      ['A job in the shell ends with exit status 139. What happened?', 'Một việc trong shell kết thúc với mã thoát 139. Chuyện gì đã xảy ra?',
        [['Signal 11 killed it: a memory access error', 'Tín hiệu 11 giết nó: lỗi truy cập bộ nhớ'], ['Signal 9 killed it: somebody used kill -9', 'Tín hiệu 9 giết nó: có người dùng kill -9'], ['The shell did not find the program file', 'Shell không tìm thấy tệp chương trình'], ['It was still running when the shell asked', 'Nó vẫn đang chạy lúc shell hỏi']],
        ['139 = 128 + 11, SIGSEGV. 137 would be signal 9, and 127 is what the shell reports for a missing command.', '139 = 128 + 11, SIGSEGV. 137 mới là tín hiệu 9, còn 127 là mã shell báo khi không có lệnh.']],
      ['A buddy allocator manages 64 free pages. A request for 9 pages arrives. How large is the block it gets?', 'Bộ cấp phát buddy quản lý 64 trang trống. Có yêu cầu 9 trang. Khối được cấp lớn bao nhiêu?',
        [['16 pages', '16 trang'], ['9 pages', '9 trang'], ['12 pages', '12 trang'], ['64 pages', '64 trang']],
        ['Requests are rounded up to a power of two. 64 is split into 32 + 32, one of them into 16 + 16; 7 pages of the block are wasted.', 'Yêu cầu được làm tròn lên luỹ thừa của hai. 64 tách thành 32 + 32, một nửa lại tách 16 + 16; 7 trang của khối bị bỏ phí.']],
      [`${c('ls -l')} shows ${c('-rwsr-xr-x root')} for a program. A normal user starts it. With whose rights does it run?`, `${c('ls -l')} hiện ${c('-rwsr-xr-x root')} cho một chương trình. Người dùng thường chạy nó. Nó chạy với quyền của ai?`,
        [['root, the owner of the file', 'root, chủ của tệp'], ['The user who started it', 'Người đã chạy nó'], ['The group of the file', 'Nhóm của tệp'], ['Nobody: the s bit forbids running it', 'Không ai: bit s cấm chạy']],
        ['The s is the set-uid bit. passwd needs it, and every bug in such a program is a way to root.', 'Chữ s là bit set-uid. passwd cần nó, và mỗi lỗi trong chương trình như vậy là một lối lên root.']],
    ],
    goi: [['Subtract 128 from a large exit status.', 'Mã thoát lớn thì trừ đi 128.'], ['A buddy can only be cut in half, again and again.', 'Khối buddy chỉ có thể chẻ đôi, rồi lại chẻ đôi.']],
    loi: [['Deleting more and more files while the process keeps its descriptor.', 'Xoá thêm nhiều tệp trong khi tiến trình vẫn giữ descriptor.'], ['Setting the s bit on a program "to make it work".', 'Đặt bit s cho chương trình "cho nó chạy được".']], kn: ['link count', 'exit status', 'buddy allocator', 'set-uid'],
  }),
  bang({
    ten: ['Four tasks, one second, one CPU', 'Bốn tác vụ, một giây, một CPU'], kho: 'MEDIUM', phut: 12,
    mo: [`Four tasks that never sleep share one CPU for 1,000 ms. A task gets the share weight ÷ sum of all weights; the sum here is ${tong}.`, `Bốn tác vụ không bao giờ ngủ chia nhau một CPU trong 1.000 ms. Mỗi tác vụ nhận phần trọng số ÷ tổng mọi trọng số; ở đây tổng là ${tong}.`],
    hoi: ['How many milliseconds does each task get? Round to whole numbers.', 'Mỗi tác vụ nhận bao nhiêu mili giây? Làm tròn tới số nguyên.'], cot: [['t', 'task'], ['n', 'nice'], ['w', 'weight'], ['ms', 'ms']],
    hang: NICE.map(([t, n]) => ({ t, n, w: W[n], ms: Math.round((W[n] / tong) * 1000) })), dien: ['ms'],
    giai: ['A and B get equal parts. C and D are "nicer" and get less, but never nothing: a low priority slows a task down, it does not stop it.', 'A và B nhận phần bằng nhau. C và D "tử tế" hơn nên nhận ít hơn, nhưng không bao giờ bằng không: ưu tiên thấp làm chậm tác vụ chứ không dừng nó.'],
    goi: [['Compute the factor 1000 ÷ sum once and multiply.', 'Tính hệ số 1000 ÷ tổng một lần rồi nhân.'], ['The four results add up to about 1,000.', 'Bốn kết quả cộng lại khoảng 1.000.']],
    loi: [['Dividing the time by the nice values.', 'Chia thời gian theo giá trị nice.'], ['Giving a higher nice value more time.', 'Cho giá trị nice cao hơn nhiều thời gian hơn.']], kn: ['nice', 'CPU share'],
  }),
  ham({
    ten: ['Split a virtual address into its page-table indices', 'Tách địa chỉ ảo thành các chỉ số bảng trang'], kho: 'HARD', phut: 25,
    mo: [`<p>On x86-64 Linux with 4 KiB pages a virtual address has 48 used bits: 9 bits for each of the four tables, 12 for the offset. Write ${c('split(hex)')} for a text such as ${c('"0x401abc"')} (shorter ones have leading zeros, only the last 12 hex digits count). Return ${c('{ pgd, pud, pmd, pte, offset }')} as numbers. The bit operators of JavaScript work with 32 bits only; use division or ${c('BigInt')}.</p>`,
      `<p>Trên Linux x86-64 với trang 4 KiB, địa chỉ ảo dùng 48 bit: mỗi bảng trong bốn bảng 9 bit, offset 12 bit. Viết ${c('split(hex)')} cho chuỗi như ${c('"0x401abc"')} (ngắn hơn thì coi như có số 0 ở đầu, chỉ 12 chữ số hex cuối được tính). Trả ${c('{ pgd, pud, pmd, pte, offset }')} dạng số. Toán tử bit của JavaScript chỉ làm việc với 32 bit; hãy dùng phép chia hoặc ${c('BigInt')}.</p>`],
    dau: `function split(hex) {
  const a = parseInt(hex, 16);
  // TODO: >> cuts the address to 32 bits
  return { pgd: (a >> 39) & 511, pud: (a >> 30) & 511, pmd: (a >> 21) & 511, pte: (a >> 12) & 511, offset: a & 4095 };
}
`,
    giai: `function split(hex) {
  const a = parseInt(hex.replace(/^0x/i, '').slice(-12), 16);       // 48 bits fit exactly into a number
  const part = (shift, size) => Math.floor(a / 2 ** shift) % size;  // like (a >> shift) & (size - 1), without the 32-bit limit
  return { pgd: part(39, 512), pud: part(30, 512), pmd: part(21, 512), pte: part(12, 512), offset: part(0, 4096) };
}
`,
    ca: [["split('0x401abc')", ['The code of a small program', 'Mã của một chương trình nhỏ']], ["split('0x7f1234567abc')", ['An address of a shared library', 'Địa chỉ của một thư viện dùng chung']], ["split('0x1000')"], ["split('0xffff888000001fff')", ['A kernel address with 16 digits', 'Địa chỉ kernel dài 16 chữ số']], ["split('0x0')"], ["split('0x7fffffffffff')"]], an: 3,
    sai: [['dùng toán tử bit', 'Math.floor(a / 2 ** shift) % size', '(a >> shift) & (size - 1)'], ['không cắt phần đầu', '.slice(-12)', ''], ['lệch một bit ở bảng hai', 'part(30, 512)', 'part(31, 512)']],
    dung: [['dùng BigInt', null, `function split(hex) {
  const a = BigInt(hex) & 0xffffffffffffn;
  const at = (s) => Number((a >> BigInt(s)) & 511n);
  return { pgd: at(39), pud: at(30), pmd: at(21), pte: at(12), offset: Number(a & 4095n) };
}`]],
    goi: [['Dividing by 2¹² removes the offset. What removes the upper indices?', 'Chia cho 2¹² là bỏ offset. Còn phép nào bỏ được các chỉ số phía trên?'], ['12 + 4 × 9 = 48.', '12 + 4 × 9 = 48.']],
    loi: [['Using >> on a number above 2³²: the upper bits disappear without a warning.', 'Dùng >> với số trên 2³²: các bit cao biến mất mà không báo.'], ['Mixing up the order: the highest bits belong to the first table.', 'Lẫn thứ tự: các bit cao nhất thuộc bảng đầu tiên.']],
    gt: ['Each step of the walk uses nine bits to choose one of 512 entries, because a table of 4,096 bytes holds 512 entries of 8 bytes. The offset is never translated.', 'Mỗi bước tra dùng chín bit để chọn một trong 512 mục, vì một bảng 4.096 byte chứa 512 mục 8 byte. Offset thì không bao giờ bị dịch.'], kn: ['four-level page table', 'virtual address'],
  }),
]);
