/** OSG202 · 8.A — bộ nhớ dùng chung: UMA/NUMA, SMP, khoá, gang scheduling · định tuyến omega · xếp bảng gang. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const bit = (d) => d.toString(2).padStart(3, '0');
const cua = (b) => (b === '0' ? 'upper' : 'lower');
export default modun('osg202-slide-osg8-1', '8.2 Shared-memory machines: NUMA, SMP, locks, gang scheduling', [
  tn({
    ten: ['Many CPUs, one memory: five decisions of the kernel', 'Nhiều CPU, một bộ nhớ: năm quyết định của kernel'], kho: 'EASY', phut: 10,
    mo: ['A server with 64 cores runs one Linux kernel. Choose the statement that explains each observation.', 'Một máy chủ 64 nhân chạy một kernel Linux. Chọn câu giải thích đúng từng hiện tượng.'],
    cau: [
      ['On one CPU the kernel protected a short table update by switching interrupts off. Why is that not enough now?', 'Trên một CPU, kernel bảo vệ đoạn sửa bảng ngắn bằng cách tắt ngắt. Vì sao giờ không đủ?',
        [['The other CPUs keep running and can enter the same code', 'Các CPU khác vẫn chạy và có thể vào cùng đoạn mã'], ['Interrupts cannot be switched off on a server', 'Trên máy chủ không tắt được ngắt'], ['Switching interrupts off also stops the other CPUs for too long', 'Tắt ngắt cũng làm các CPU khác dừng quá lâu'], ['The table is copied to the memory of each CPU', 'Bảng được chép vào bộ nhớ của từng CPU']],
        ['Disabling interrupts silences one CPU only. With several CPUs in the kernel a lock in shared memory is needed.', 'Tắt ngắt chỉ làm im một CPU. Nhiều CPU cùng ở trong kernel thì cần một khoá nằm trong bộ nhớ chung.']],
      ['TSL reads a word and writes it back. What must the hardware guarantee so that two CPUs never both get the lock?', 'TSL đọc một từ rồi ghi lại. Phần cứng phải bảo đảm gì để hai CPU không cùng lấy được khoá?',
        [['No other CPU can access the word between the read and the write', 'Không CPU nào khác chạm được vào từ đó giữa lần đọc và lần ghi'], ['The read and the write take exactly the same time on every CPU of the machine', 'Lần đọc và lần ghi mất đúng bằng nhau trên mọi CPU của máy'], ['The word is stored in the registers of both CPUs', 'Từ đó nằm trong thanh ghi của cả hai CPU'], ['The CPU with the lower number always goes first', 'CPU có số nhỏ hơn luôn đi trước']],
        ['The bus (or the cache line) is locked for both steps. Otherwise both CPUs can read 0 before either writes 1.', 'Bus (hoặc dòng cache) bị khoá suốt cả hai bước. Không thế thì cả hai CPU cùng đọc được 0 trước khi có ai ghi 1.']],
      ['A program runs slower when its thread is moved to another socket, although nothing else changed. Which property of the machine shows here?', 'Chương trình chạy chậm hơn khi luồng của nó bị chuyển sang socket khác, dù không gì khác đổi. Đặc tính nào của máy lộ ra?',
        [['NUMA: remote memory has the same addresses but takes longer', 'NUMA: bộ nhớ ở xa dùng cùng kiểu địa chỉ nhưng chậm hơn'], ['UMA: every word takes the same time from every CPU', 'UMA: từ nhớ nào cũng mất thời gian như nhau từ mọi CPU'], ['A crossbar: only one CPU can use the memory at a time', 'Crossbar: mỗi lúc chỉ một CPU dùng được bộ nhớ'], ['Master and slave: programs on the new socket may not make system calls', 'Chủ và tớ: chương trình ở socket mới không được gọi hệ thống']],
        ['The data stayed in the memory of the first socket. LOAD and STORE still work, only slower; that is why schedulers try to keep a thread near its memory.', 'Dữ liệu vẫn nằm ở bộ nhớ của socket đầu. LOAD và STORE vẫn chạy, chỉ chậm hơn; vì thế bộ lập lịch cố giữ luồng gần bộ nhớ của nó.']],
      ['What limits the master-slave design when more CPUs are added?', 'Thiết kế chủ-tớ bị giới hạn bởi điều gì khi thêm CPU?',
        [['Every system call has to go through the one master', 'Mọi lời gọi hệ thống đều phải qua một CPU chủ'], ['Each CPU needs its own copy of all user programs', 'Mỗi CPU cần bản sao riêng của mọi chương trình'], ['Slaves cannot read the shared memory', 'CPU tớ không đọc được bộ nhớ chung'], ['Locks must be taken for every user instruction', 'Phải lấy khoá cho từng lệnh của người dùng']],
        ['If 10% of the time goes to system calls, ten CPUs already keep the master fully busy. SMP lets any CPU run the kernel.', 'Nếu 10% thời gian dành cho lời gọi hệ thống thì mười CPU đã làm CPU chủ bận hoàn toàn. SMP cho CPU nào cũng chạy được kernel.']],
      ['Two threads of one job answer each other all the time, but run in different time slices. What does gang scheduling change?', 'Hai luồng của một việc trả lời nhau liên tục nhưng chạy ở các lát thời gian khác nhau. Gang scheduling thay đổi gì?',
        [['Both run at the same time on two CPUs, slice after slice', 'Cả hai chạy cùng lúc trên hai CPU, lát này qua lát khác'], ['Both run on the same CPU, one directly after the other, without a pause', 'Cả hai chạy trên cùng CPU, cái này ngay sau cái kia, không nghỉ'], ['Each gets a time slice that is twice as long', 'Mỗi luồng được lát thời gian dài gấp đôi'], ['The first thread waits until the second has finished', 'Luồng đầu chờ tới khi luồng hai xong hẳn']],
        ['Out of phase each question waits a whole slice for its answer. Scheduled as a unit, they talk within one slice.', 'Lệch pha thì mỗi câu hỏi phải chờ trọn một lát mới có trả lời. Được xếp cùng nhau, chúng nói chuyện trong một lát.']],
    ],
    goi: [['Ask what the other CPUs do while one CPU executes the instruction.', 'Hỏi: trong lúc một CPU chạy lệnh đó thì các CPU khác làm gì?'], ['Shared address space does not mean equal speed.', 'Chung không gian địa chỉ không có nghĩa là nhanh như nhau.']],
    loi: [['Calling every multi-core machine UMA. Two sockets already make it NUMA.', 'Gọi mọi máy nhiều nhân là UMA. Có hai socket là đã thành NUMA.'], ['Using a spin lock for a long wait: the CPU works hard and does nothing.', 'Dùng spin lock cho lần chờ dài: CPU làm hết sức mà chẳng được việc gì.']],
    kn: ['NUMA', 'SMP', 'TSL', 'gang scheduling'],
  }),
  bang({
    ten: ['Send four messages through an 8 × 8 omega network', 'Gửi bốn tin nhắn qua mạng omega 8 × 8'], kho: 'MEDIUM', phut: 10,
    mo: ['Three stages of 2 × 2 switches join 8 CPUs to 8 memories. At stage 1 a switch looks at the first (highest) bit of the module number, at stage 2 at the second, at stage 3 at the third: 0 leaves through the upper output, 1 through the lower.', 'Ba tầng công tắc 2 × 2 nối 8 CPU với 8 bộ nhớ. Ở tầng 1 công tắc nhìn bit đầu (cao nhất) của số module, tầng 2 nhìn bit thứ hai, tầng 3 nhìn bit thứ ba: 0 thì ra cửa trên, 1 thì ra cửa dưới.'],
    hoi: ['Which output does the message take at each stage?', 'Ở mỗi tầng tin nhắn đi ra cửa nào?'],
    cot: [['cpu', 'from CPU'], ['mem', 'to memory'], ['s1', 'stage 1', ['upper', 'lower']], ['s2', 'stage 2', ['upper', 'lower']], ['s3', 'stage 3', ['upper', 'lower']]],
    hang: [[3, 6], [1, 1], [7, 5], [0, 4]].map(([a, m]) => ({ cpu: `${a} (${bit(a)})`, mem: m, s1: cua(bit(m)[0]), s2: cua(bit(m)[1]), s3: cua(bit(m)[2]) })), dien: ['s1', 's2', 's3'],
    giai: ['Write the memory number in binary: 6 = 110 is lower, lower, upper. The number of the CPU does not matter for the outputs; it only decides where the message enters.', 'Viết số bộ nhớ dạng nhị phân: 6 = 110 là dưới, dưới, trên. Số của CPU không ảnh hưởng cửa ra; nó chỉ quyết định tin nhắn vào ở đâu.'],
    goi: [['Three bits, three stages, from left to right.', 'Ba bit, ba tầng, từ trái sang phải.'], ['5 is 101 and 4 is 100.', '5 là 101 và 4 là 100.']],
    loi: [['Routing by the number of the CPU.', 'Định tuyến theo số của CPU.'], ['Starting with the lowest bit.', 'Bắt đầu từ bit thấp nhất.']], kn: ['omega network', 'multistage switching'],
  }),
  ham({
    ten: ['Build the gang-scheduling table', 'Dựng bảng gang scheduling'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>Write ${c('gangTable(cpus, jobs)')}. ${c('jobs')} is a list of ${c('[name, threads]')} in arrival order. Rows of the table are time slots. A gang goes into the <b>first</b> slot in which all its threads still find a CPU; if there is none, a new slot is opened. Return ${c('{ slots, idle }')}: the names per slot, and the number of empty cells of the whole table. A job with more threads than CPUs can never run: return ${c('null')}.</p>`,
      `<p>Viết ${c('gangTable(cpus, jobs)')}. ${c('jobs')} là danh sách ${c('[tên, số luồng]')} theo thứ tự tới. Mỗi hàng của bảng là một lát thời gian. Một gang vào lát <b>đầu tiên</b> mà mọi luồng của nó còn CPU; không có thì mở lát mới. Trả ${c('{ slots, idle }')}: tên việc ở từng lát, và số ô trống của cả bảng. Việc có nhiều luồng hơn số CPU thì không bao giờ chạy được: trả ${c('null')}.</p>`],
    dau: `function gangTable(cpus, jobs) {
  // TODO: every job gets its own slot, that wastes CPUs
  return { slots: jobs.map(([name]) => [name]), idle: 0 };
}
`,
    giai: `function gangTable(cpus, jobs) {
  const slots = [];   // { names, free }
  for (const [name, threads] of jobs) {
    if (threads > cpus) return null;
    let slot = slots.find((s) => s.free >= threads);   // all threads together, or not at all
    if (!slot) { slot = { names: [], free: cpus }; slots.push(slot); }
    slot.names.push(name);
    slot.free -= threads;
  }
  return { slots: slots.map((s) => s.names), idle: slots.reduce((sum, s) => sum + s.free, 0) };
}
`,
    ca: [["gangTable(6, [['A', 4], ['B', 3], ['C', 2], ['D', 3]])"], ["gangTable(4, [['A', 4], ['B', 1], ['C', 3]])"], ["gangTable(4, [['A', 5]])", ['Too big for the machine', 'Lớn hơn cả máy']], ["gangTable(8, [['A', 5], ['B', 5], ['C', 3], ['D', 3], ['E', 1]])"], ['gangTable(2, [])']], an: 2,
    sai: [['chỉ xét lát cuối', 'slots.find((s) => s.free >= threads)', 'slots.slice(-1).find((s) => s.free >= threads)'], ['tách gang', 's.free >= threads', 's.free > 0'], ['quên việc quá lớn', 'if (threads > cpus) return null;', '']],
    dung: [['đếm bằng bảng ô', null, `function gangTable(cpus, jobs) {
  const names = [], used = [];
  for (const [name, threads] of jobs) {
    if (threads > cpus) return null;
    let i = 0;
    while (i < used.length && used[i] + threads > cpus) i++;
    names[i] = (names[i] || []).concat(name);
    used[i] = (used[i] || 0) + threads;
  }
  let idle = 0;
  for (const u of used) idle += cpus - u;
  return { idle, slots: names };
}`]],
    goi: [['Keep the number of free CPUs next to the names of each slot.', 'Giữ số CPU trống bên cạnh danh sách tên của mỗi lát.'], ['Array.prototype.find returns the first slot that fits or undefined.', 'Array.prototype.find trả lát đầu tiên vừa, hoặc undefined.']],
    loi: [['Filling the last holes with half a gang: then the threads run out of phase again.', 'Nhét nửa gang vào chỗ trống: các luồng lại chạy lệch pha.'], ['Looking only at the newest slot: earlier rows may still have room.', 'Chỉ nhìn lát mới nhất: các hàng trước có thể còn chỗ.']],
    gt: ['This is first-fit bin packing. It is quick, not always the best: finding the table with the fewest slots is a hard problem, so real schedulers use such simple rules.', 'Đây là bài xếp thùng kiểu first-fit. Nó nhanh nhưng không phải lúc nào cũng tối ưu: tìm bảng ít lát nhất là bài khó, nên bộ lập lịch thật dùng những luật đơn giản như vậy.'], kn: ['gang scheduling', 'first fit'],
  }),
]);
