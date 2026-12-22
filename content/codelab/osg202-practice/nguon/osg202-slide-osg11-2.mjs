/** OSG202 · 11.B — Windows: job/luồng, bộ nhớ, NTFS, bảo mật · bảng ưu tiên cơ sở lớp × mức (tính) · NTFS: khối ảo → khối đĩa qua các run. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const LOP = { High: 13, 'Above normal': 10, Normal: 8, 'Below normal': 6, Idle: 4 };
const MUC = { Highest: 2, 'Above normal': 1, Normal: 0, 'Below normal': -1, Lowest: -2 };
const uuTien = (l, m) => (m === 'Time critical' ? 15 : m === 'Idle' ? 1 : LOP[l] + MUC[m]);
export default modun('osg202-slide-osg11-2', '11.2 Windows: jobs, priorities, memory, NTFS, access tokens', [
  tn({
    ten: ['Threads, memory, files, rights: five short cases', 'Luồng, bộ nhớ, tệp, quyền: năm ca ngắn'], kho: 'MEDIUM', phut: 12,
    mo: ['Each case can be explained with one figure of the chapter.', 'Mỗi ca giải thích được bằng một hình của chương.'],
    cau: [
      ['A build starts twenty helper processes. You want one memory limit for all of them together. Which object do you use?', 'Một lượt build mở hai mươi tiến trình phụ. Bạn muốn một giới hạn bộ nhớ chung cho tất cả. Dùng đối tượng nào?',
        [['A job', 'Job'], ['A fiber', 'Fiber'], ['A thread pool', 'Thread pool'], ['An access token', 'Access token']],
        ['A job is a group of processes that share limits, like a cgroup on Linux. Fibers and thread pools live inside one process, a token carries identity.', 'Job là nhóm tiến trình dùng chung giới hạn, giống cgroup bên Linux. Fiber và thread pool nằm trong một tiến trình, token thì mang danh tính.']],
      ['A thread of priority 12 waits for a semaphore. Its owner has priority 4 and is ready, but a thread of priority 8 computes without a break. What does Windows do so that the thread of priority 12 gets on?', 'Luồng ưu tiên 12 chờ semaphore. Luồng đang giữ nó có ưu tiên 4 và sẵn sàng chạy, nhưng một luồng ưu tiên 8 tính toán không nghỉ. Windows làm gì để luồng ưu tiên 12 đi tiếp được?',
        [['It boosts a ready thread that has waited too long', 'Nó nâng ưu tiên cho luồng sẵn sàng đã chờ quá lâu'], ['It stops the thread of priority 8 for good', 'Nó dừng hẳn luồng ưu tiên 8'], ['It takes the semaphore away from its owner', 'Nó lấy lại semaphore từ luồng đang giữ'], ['It gives all three threads the same priority from then on', 'Từ đó về sau nó cho cả ba luồng cùng một ưu tiên']],
        ['The owner gets priority 15 for a short time, runs, and releases the semaphore. The boost does not know who waits for whom; it only cures starvation.', 'Luồng đang giữ được lên ưu tiên 15 trong chốc lát, chạy và nhả semaphore. Việc nâng này không biết ai chờ ai; nó chỉ chữa nạn đói CPU.']],
      ['VirtualAlloc reserved 1 GB, but nothing was committed. The program writes to the first byte. What happens?', 'VirtualAlloc đã giữ chỗ (reserve) 1 GB nhưng chưa cam kết (commit) phần nào. Chương trình ghi vào byte đầu tiên. Chuyện gì xảy ra?',
        [['An access violation', 'Lỗi vi phạm truy cập'], ['A soft page fault, then the write works', 'Lỗi trang nhẹ, rồi ghi được'], ['The page comes from the paging file', 'Trang được lấy từ tệp phân trang'], ['Windows commits the whole gigabyte', 'Windows cam kết luôn cả gigabyte']],
        ['Reserve only keeps the addresses free. A page has to be committed before it may be used; after that the first touch is an ordinary page fault.', 'Reserve chỉ giữ riêng dải địa chỉ. Trang phải được commit rồi mới dùng được; sau đó lần chạm đầu tiên mới là lỗi trang bình thường.']],
      ['The data attribute of a file holds the runs (20, 4), (64, 2), (80, 3), each as first disk block and length. On which disk block is virtual block 5 (counted from 0)?', 'Thuộc tính data của tệp giữ các run (20, 4), (64, 2), (80, 3), mỗi run gồm khối đĩa đầu và độ dài. Khối ảo số 5 (đếm từ 0) nằm ở khối đĩa nào?',
        [['65', '65'], ['25', '25'], ['64', '64'], ['81', '81']],
        ['The first run holds virtual blocks 0 to 3, the second 4 and 5. Block 5 is the second one of that run: 64 + 1.', 'Run đầu giữ khối ảo 0 tới 3, run hai giữ 4 và 5. Khối 5 là khối thứ hai của run đó: 64 + 1.']],
      ['Two processes run the same DLL. How often are its code pages in RAM?', 'Hai tiến trình cùng chạy một DLL. Các trang mã của nó nằm trong RAM mấy bản?',
        [['Once, mapped into both address spaces', 'Một bản, ánh xạ vào cả hai không gian địa chỉ'], ['Twice, once for each process', 'Hai bản, mỗi tiến trình một bản'], ['Never, code is always read from the disk', 'Không bản nào, mã luôn đọc từ đĩa'], ['Once, but only the first process may use it', 'Một bản, nhưng chỉ tiến trình đầu được dùng']],
        ['Both regions are backed by the same file, so both page tables point to the same frames.', 'Hai vùng cùng dựa trên một tệp, nên hai bảng trang cùng trỏ tới những khung đó.']],
    ],
    goi: [['Reserve and commit are two steps.', 'Reserve và commit là hai bước.'], ['Write down which virtual blocks each run covers.', 'Ghi ra mỗi run phủ những khối ảo nào.']],
    loi: [['Counting the length of a run as its last block.', 'Coi độ dài của run là khối cuối.'], ['Expecting the boost to repair a deadlock: it only gives CPU time.', 'Mong việc nâng ưu tiên gỡ được deadlock: nó chỉ cho thời gian CPU.']], kn: ['job', 'priority inversion', 'reserve / commit', 'NTFS run', 'shared DLL'],
  }),
  bang({
    ten: ['Base priority from class and level', 'Ưu tiên cơ sở tính từ lớp và mức'], kho: 'EASY', phut: 10,
    mo: ['The middle of the classes: High 13, Above normal 10, Normal 8, Below normal 6, Idle 4. The levels add +2, +1, 0, −1, −2. Two levels ignore the class (below Real-time): Time critical is always 15, Idle always 1.', 'Mức giữa của các lớp: High 13, Above normal 10, Normal 8, Below normal 6, Idle 4. Các mức cộng thêm +2, +1, 0, −1, −2. Hai mức không phụ thuộc lớp (với các lớp dưới Real-time): Time critical luôn là 15, Idle luôn là 1.'],
    hoi: ['Which base priority does the thread get?', 'Luồng nhận ưu tiên cơ sở nào?'], cot: [['l', 'process class'], ['m', 'thread level'], ['p', 'base priority']],
    hang: [['Normal', 'Normal'], ['High', 'Lowest'], ['Below normal', 'Highest'], ['Idle', 'Time critical'], ['Above normal', 'Below normal'], ['High', 'Idle']].map(([l, m]) => ({ l, m, p: uuTien(l, m) })), dien: ['p'],
    giai: ['The class is chosen for the process, the level for each thread. A time-critical thread of an Idle process (15) runs before every normal thread, which surprises many people.', 'Lớp được chọn cho tiến trình, mức cho từng luồng. Luồng time-critical của tiến trình lớp Idle (15) chạy trước mọi luồng thường, điều làm nhiều người bất ngờ.'],
    goi: [['Start with the number of the class, then add the level.', 'Bắt đầu từ số của lớp, rồi cộng mức.'], ['Look for the two levels that are fixed.', 'Để ý hai mức có giá trị cố định.']],
    loi: [['Mixing up "Idle" as a class (4) and as a level (1).', 'Lẫn "Idle" là lớp (4) với "Idle" là mức (1).'], ['Reading a small number as important, as on UNIX: in Windows 31 is the highest.', 'Đọc số nhỏ là quan trọng như bên UNIX: ở Windows, 31 mới là cao nhất.']], kn: ['priority class', 'base priority'],
  }),
  ham({
    ten: ['NTFS: from virtual block to disk block', 'NTFS: từ khối ảo tới khối đĩa'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>The data attribute of an NTFS file is a list of runs ${c('[start, length]')}. A run with ${c('null')} as start is a hole: it takes no disk space and reads as zeros. Write ${c('diskBlocks(runs, first, count)')} for a read of ${c('count')} blocks beginning at the virtual block ${c('first')} (counted from 0). Return the disk blocks in file order, ${c('0')} for a block inside a hole. The read ends at the end of the file.</p>`,
      `<p>Thuộc tính data của tệp NTFS là danh sách run ${c('[start, length]')}. Run có start là ${c('null')} là lỗ hổng: không chiếm đĩa và đọc ra số 0. Viết ${c('diskBlocks(runs, first, count)')} cho lượt đọc ${c('count')} khối bắt đầu từ khối ảo ${c('first')} (đếm từ 0). Trả các khối đĩa theo thứ tự trong tệp, khối nằm trong lỗ hổng thì ghi ${c('0')}. Lượt đọc dừng ở cuối tệp.</p>`],
    dau: `function diskBlocks(runs, first, count) {
  // TODO: works only when the file is one single run
  const [start] = runs[0];
  return Array.from({ length: count }, (_, i) => start + first + i);
}
`,
    giai: `function diskBlocks(runs, first, count) {
  const out = [];
  let begin = 0;                                   // first virtual block of the current run
  for (const [start, length] of runs) {
    const from = Math.max(first, begin);
    const to = Math.min(first + count, begin + length);
    for (let v = from; v < to; v++) out.push(start === null ? 0 : start + (v - begin));
    begin += length;
  }
  return out;
}
`,
    ca: [['diskBlocks([[20, 4], [64, 2], [80, 3]], 3, 4)', ['The file of the figure, across three runs', 'Tệp trong hình, đi qua ba run']], ['diskBlocks([[30, 8], [null, 8], [40, 4]], 6, 4)', ['Into a hole', 'Đi vào lỗ hổng']], ['diskBlocks([[20, 4], [64, 2]], 4, 100)', ['The read ends with the file', 'Lượt đọc dừng ở cuối tệp']], ['diskBlocks([[null, 2], [7, 1]], 1, 2)'], ['diskBlocks([[5, 3]], 3, 2)'], ['diskBlocks([[10, 1], [9, 1], [8, 1]], 0, 3)']], an: 3,
    sai: [['lỗ hổng tính như run thường', 'start === null ? 0 : start + (v - begin)', 'start + (v - begin)'], ['quên dời đầu run', 'begin += length;', 'begin += 1;'], ['đọc quá cuối run', 'Math.min(first + count, begin + length)', 'first + count']],
    dung: [['trải hết các khối rồi cắt', null, `const diskBlocks = (runs, first, count) => runs
  .flatMap(([s, n]) => Array.from({ length: n }, (_, i) => (s === null ? 0 : s + i)))
  .slice(first, first + count);`]],
    goi: [['Keep the number of the first virtual block of each run while you walk through the list.', 'Vừa đi qua danh sách vừa giữ số khối ảo đầu tiên của mỗi run.'], ['The wanted blocks of a run are the overlap of two ranges.', 'Các khối cần đọc của một run là phần giao của hai khoảng.']],
    loi: [['Treating a hole as an error: sparse and compressed files are full of holes.', 'Coi lỗ hổng là lỗi: tệp thưa và tệp nén có rất nhiều lỗ hổng.'], ['Expecting the runs to be sorted by disk block.', 'Tưởng các run được sắp theo khối đĩa.']],
    gt: ['A file in one piece needs one run, however large it is; that is much shorter than one address per block as in ext2. The price: to find a block, the runs before it have to be added up.', 'Tệp liền một mảnh chỉ cần một run, dù to đến đâu; ngắn hơn nhiều so với mỗi khối một địa chỉ như ext2. Cái giá: muốn tìm một khối thì phải cộng dồn các run đứng trước.'], kn: ['NTFS run', 'sparse file'],
  }),
]);
