/** OSG202 · 10.B — Linux: bộ nhớ, thiết bị, ext2, liên kết, mount · byte thứ n nằm ở loại địa chỉ nào của i-node (tính) · khoá theo khoảng byte. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const K = 1024, N = K / 4;
const LOAI = ['direct', 'single indirect', 'double indirect', 'triple indirect'];
const noi = (off) => { const b = Math.floor(off / K); const n = b < 12 ? 0 : b < 12 + N ? 1 : b < 12 + N + N * N ? 2 : 3; return [LOAI[n], n]; };
export default modun('osg202-slide-osg10-2', '10.2 Linux: memory, devices, ext2, links, NFS', [
  tn({
    ten: ['Files, names and devices: five puzzles from the shell', 'Tệp, tên và thiết bị: năm câu đố từ shell'], kho: 'EASY', phut: 10,
    mo: ['Nearly everything here can be tried on a Linux machine in a minute.', 'Gần như mọi thứ ở đây đều thử được trên máy Linux trong một phút.'],
    cau: [
      [`${c('ln report.txt copy.txt')}, then ${c('rm report.txt')}. What does ${c('cat copy.txt')} show?`, `${c('ln report.txt copy.txt')}, rồi ${c('rm report.txt')}. ${c('cat copy.txt')} hiện gì?`,
        [['The full content', 'Toàn bộ nội dung'], ['An error: no such file or directory', 'Lỗi: không có tệp này'], ['An empty file with the old name', 'Tệp rỗng mang tên cũ'], ['Only the changes made after ln', 'Chỉ các thay đổi sau khi ln']],
        ['Both names lead to the same i-node. rm removes one name and lowers the link count; the data go when the count is 0 and nobody has the file open.', 'Hai tên cùng dẫn tới một i-node. rm bỏ một tên và giảm số liên kết; dữ liệu chỉ mất khi số đó bằng 0 và không ai đang mở tệp.']],
      [`${c('ls -l /dev/sda1')} shows ${c('brw-rw---- 1 root disk 8, 1')}. What does the 8 tell the kernel?`, `${c('ls -l /dev/sda1')} hiện ${c('brw-rw---- 1 root disk 8, 1')}. Số 8 cho kernel biết gì?`,
        [['Which driver is responsible', 'Trình điều khiển nào phụ trách'], ['How many blocks the file has', 'Tệp có bao nhiêu khối'], ['How many links point to it', 'Có bao nhiêu liên kết trỏ tới nó'], ['How fast the device can work', 'Thiết bị chạy nhanh tới đâu']],
        ['8 is the major number (the driver), 1 the minor number (which device or partition of that driver).', '8 là số major (trình điều khiển), 1 là số minor (thiết bị hay phân vùng nào của trình điều khiển đó).']],
      [`A process asks for 1 GB of private memory with ${c('mmap')}, but its resident memory grows by almost nothing. Why?`, `Tiến trình xin 1 GB bộ nhớ riêng bằng ${c('mmap')} nhưng bộ nhớ thường trú gần như không tăng. Vì sao?`,
        [['Pages get a frame only when they are touched', 'Trang chỉ được cấp khung khi bị chạm tới'], ['The kernel compressed the memory in advance', 'Kernel đã nén sẵn vùng nhớ đó'], ['mmap reserves space on the disk instead of RAM', 'mmap giữ chỗ trên đĩa thay cho RAM'], ['The request failed and the program did not notice', 'Yêu cầu thất bại mà chương trình không để ý']],
        ['mmap hands out addresses. The first access causes a page fault, and only then a frame is taken.', 'mmap phát địa chỉ. Lần truy cập đầu gây lỗi trang, lúc đó mới lấy một khung.']],
      ['Parent and child share a file that was opened before the fork. The parent reads 100 bytes with read(). From where does the child read next?', 'Cha và con dùng chung một tệp đã mở trước khi fork. Cha đọc 100 byte bằng read(). Con đọc tiếp từ đâu?',
        [['From byte 100, because they share the file position', 'Từ byte 100, vì chúng dùng chung vị trí trong tệp'], ['From byte 0, because each process has its own descriptor table', 'Từ byte 0, vì mỗi tiến trình có bảng descriptor riêng'], ['From byte 200, because both have to read the first part', 'Từ byte 200, vì cả hai đều phải đọc phần đầu'], ['It cannot read: fork closes the descriptor in the child', 'Không đọc được: fork đóng descriptor ở con']],
        ['The descriptor tables are separate, but both entries point to the same open file description, and the position lives there.', 'Bảng descriptor thì riêng, nhưng hai mục cùng trỏ tới một open file description, và vị trí nằm ở đó.']],
      ['An NFS version 3 server restarts while a client is reading. What must the client do?', 'Máy chủ NFS phiên bản 3 khởi động lại trong lúc client đang đọc. Client phải làm gì?',
        [['Only repeat its request', 'Chỉ cần gửi lại yêu cầu'], ['Mount the remote directory again', 'Mount lại thư mục ở xa'], ['Open all its files again', 'Mở lại mọi tệp của mình'], ['Restart, because its cache is no longer valid', 'Khởi động lại, vì cache không còn đúng']],
        ['Each request carries everything: file handle, position, length. The server had remembered nothing, so nothing was lost.', 'Mỗi yêu cầu mang đủ mọi thứ: file handle, vị trí, độ dài. Máy chủ vốn không nhớ gì nên cũng không mất gì.']],
    ],
    goi: [['Separate three things: the name, the i-node, the open file.', 'Tách ba thứ: cái tên, i-node, và tệp đang mở.'], ['Promised memory is not used memory.', 'Bộ nhớ được hứa chưa phải bộ nhớ đã dùng.']],
    loi: [['Treating a hard link like a copy: a change through one name is visible through the other.', 'Coi hard link như bản sao: sửa qua tên này thì tên kia cũng thấy.'], ['Confusing the descriptor table with the open file description.', 'Lẫn bảng descriptor với open file description.']], kn: ['hard link', 'major/minor', 'mmap', 'open file description', 'NFS'],
  }),
  bang({
    ten: ['Where in the i-node is the address of this byte?', 'Địa chỉ của byte này nằm ở đâu trong i-node?'], kho: 'MEDIUM', phut: 12,
    mo: ['An ext2 file system has blocks of 1 KB and block addresses of 4 bytes. The i-node holds 12 direct addresses, then one single, one double and one triple indirect block.', 'Hệ tệp ext2 có khối 1 KB và địa chỉ khối 4 byte. I-node giữ 12 địa chỉ trực tiếp, rồi một khối gián tiếp đơn, một kép, một bậc ba.'],
    hoi: ['Which kind of address leads to the byte, and how many extra blocks are read before the data block? The i-node is in memory, nothing else is cached.', 'Loại địa chỉ nào dẫn tới byte đó, và phải đọc thêm bao nhiêu khối trước khối dữ liệu? I-node đã ở trong bộ nhớ, ngoài ra không có gì trong cache.'],
    cot: [['off', 'byte offset (from 0)'], ['l', 'address', LOAI], ['n', 'extra blocks']],
    hang: [12287, 12288, 274431, 274432, 70000000].map((off) => ({ off, l: noi(off)[0], n: noi(off)[1] })), dien: ['l', 'n'],
    giai: ['Direct addresses cover 12 KB, that is bytes 0 to 12,287. One indirect block holds 1,024 ÷ 4 = 256 addresses, so the single one reaches to byte 274,431. The double one adds 256 × 256 KB = 64 MB, up to byte 67,383,295. 70,000,000 is beyond that.', 'Địa chỉ trực tiếp phủ 12 KB, tức byte 0 tới 12.287. Một khối gián tiếp giữ 1.024 ÷ 4 = 256 địa chỉ, nên khối đơn tới byte 274.431. Khối kép thêm 256 × 256 KB = 64 MB, tới byte 67.383.295. 70.000.000 nằm ngoài khoảng đó.'],
    goi: [['Divide the offset by 1,024 to get the block number.', 'Chia vị trí cho 1.024 để ra số khối.'], ['Blocks are counted from 0: which number has the first block without a direct address?', 'Khối đếm từ 0: khối đầu tiên không có địa chỉ trực tiếp mang số mấy?']],
    loi: [['Counting blocks from 1.', 'Đếm khối từ 1.'], ['Forgetting that the double indirect way reads two extra blocks.', 'Quên rằng đường gián tiếp kép đọc thêm hai khối.']], kn: ['ext2 i-node', 'indirect block'],
  }),
  ham({
    ten: ['Byte-range locks: who stands in the way?', 'Khoá theo khoảng byte: ai đang cản đường?'], kho: 'MEDIUM', phut: 20,
    mo: [`<p>Write ${c('blockers(locks, request)')}. A lock is ${c('{ pid, type, from, to }')} with the type ${c('"shared"')} or ${c('"exclusive"')}; both ends belong to the range. Two locks are in conflict when their ranges have a byte in common and at least one of them is exclusive. A process is never in conflict with itself. Return the pids that block the request, each once, in ascending order; an empty list means that the lock is granted.</p>`,
      `<p>Viết ${c('blockers(locks, request)')}. Khoá có dạng ${c('{ pid, type, from, to }')} với loại ${c('"shared"')} hoặc ${c('"exclusive"')}; cả hai đầu đều thuộc khoảng. Hai khoá xung đột khi có chung ít nhất một byte và ít nhất một khoá là exclusive. Tiến trình không bao giờ xung đột với chính mình. Trả các pid đang cản yêu cầu, mỗi pid một lần, tăng dần; danh sách rỗng nghĩa là được cấp khoá.</p>`],
    dau: `function blockers(locks, request) {
  // TODO: every other lock blocks, even a shared one far away
  return locks.map((l) => l.pid);
}
`,
    giai: `function blockers(locks, request) {
  const pids = locks
    .filter((l) => l.pid !== request.pid)
    .filter((l) => l.from <= request.to && request.from <= l.to)              // at least one common byte
    .filter((l) => l.type === 'exclusive' || request.type === 'exclusive')    // shared + shared is fine
    .map((l) => l.pid);
  return [...new Set(pids)].sort((a, b) => a - b);
}
`,
    ca: [["blockers([{ pid: 10, type: 'shared', from: 4, to: 7 }, { pid: 11, type: 'shared', from: 6, to: 9 }], { pid: 12, type: 'shared', from: 2, to: 11 })", ['Three shared locks that overlap', 'Ba khoá shared chồng lên nhau']], ["blockers([{ pid: 10, type: 'shared', from: 4, to: 7 }, { pid: 9, type: 'shared', from: 6, to: 9 }], { pid: 12, type: 'exclusive', from: 7, to: 7 })", ['One byte, exclusive', 'Một byte, exclusive']], ["blockers([{ pid: 10, type: 'exclusive', from: 0, to: 3 }], { pid: 12, type: 'shared', from: 4, to: 9 })", ['Neighbours do not overlap', 'Cạnh nhau thì không trùng']], ["blockers([{ pid: 5, type: 'exclusive', from: 0, to: 9 }], { pid: 5, type: 'exclusive', from: 0, to: 9 })"], ["blockers([{ pid: 100, type: 'exclusive', from: 0, to: 1 }, { pid: 20, type: 'exclusive', from: 5, to: 6 }, { pid: 100, type: 'exclusive', from: 8, to: 9 }], { pid: 1, type: 'shared', from: 0, to: 99 })"]], an: 2,
    sai: [['chạm mép không tính', 'l.from <= request.to && request.from <= l.to', 'l.from < request.to && request.from < l.to'], ['tự cản mình', '.filter((l) => l.pid !== request.pid)', '.filter(() => true)'], ['sắp theo chữ', '.sort((a, b) => a - b)', '.sort()'], ['shared cũng cản shared', "l.type === 'exclusive' || request.type === 'exclusive'", 'true']],
    dung: [['vòng lặp và Set', null, `function blockers(locks, request) {
  const found = new Set();
  for (const l of locks) {
    if (l.pid === request.pid) continue;
    if (l.type === 'shared' && request.type === 'shared') continue;
    const from = Math.max(l.from, request.from), to = Math.min(l.to, request.to);
    if (from <= to) found.add(l.pid);
  }
  return Array.from(found).sort((x, y) => x - y);
}`]],
    goi: [['Three questions per lock: another process? a common byte? one of the two exclusive?', 'Ba câu hỏi cho mỗi khoá: tiến trình khác? có byte chung? một trong hai là exclusive?'], ['Numbers need a compare function in sort.', 'Sắp số thì sort cần hàm so sánh.']],
    loi: [['Sorting pids as text: 100 comes before 20.', 'Sắp pid theo chữ: 100 đứng trước 20.'], ['Locking the whole file when ten bytes are enough.', 'Khoá cả tệp trong khi mười byte là đủ.']],
    gt: ['This is the readers-and-writers rule, applied to ranges: many may read the same bytes, a writer needs its bytes alone.', 'Đây là luật người đọc và người ghi, áp cho từng khoảng: nhiều người cùng đọc các byte đó được, người ghi thì phải có riêng các byte của mình.'], kn: ['file locking', 'shared / exclusive'],
  }),
]);
