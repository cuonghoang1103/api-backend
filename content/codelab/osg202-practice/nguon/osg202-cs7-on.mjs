/** OSG202 ⭐ CS.7 — công cụ chẩn đoán: chọn công cụ theo câu hỏi · đọc vmstat/ps và gọi tên nguyên nhân (bảng) · load average theo công thức kernel. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const NN = ['CPU is the bottleneck', 'the disk is the bottleneck', 'memory is short', 'the program waits for others'];
const NHIN = [
  ['r 14, us 92, wa 0, si/so 0', NN[0]],
  ['r 1, b 9, us 4, wa 71, si/so 0', NN[1]],
  ['r 2, wa 40, si 5200, so 4800', NN[2]],
  ['r 0, us 2, id 97, latency 3 s', NN[3]],
  ['r 11, us 30, sy 64, wa 0, si/so 0', NN[0]],
];
export default modun('osg202-cs7-on', '14.7 Practice: load average, vmstat, choosing the tool', [
  tn({
    ten: ['One question, one tool', 'Một câu hỏi, một công cụ'], kho: 'EASY', phut: 12,
    mo: ['A 4-core server is slow. Choose the tool that answers the question directly.', 'Máy chủ 4 nhân chạy chậm. Chọn công cụ trả lời thẳng câu hỏi.'],
    cau: [
      ['The process hangs without using the CPU. In which system call does it sit?', 'Tiến trình treo mà không dùng CPU. Nó đang nằm trong lời gọi hệ thống nào?',
        [[c('strace -p PID'), c('strace -p PID')], [c('top'), c('top')], [c('df -h'), c('df -h')], [c('perf top'), c('perf top')]],
        ['strace attaches to the running process and shows the call that does not return. perf samples only what runs on the CPU, and this process does not.', 'strace gắn vào tiến trình đang chạy và hiện lời gọi chưa trả về. perf chỉ lấy mẫu thứ đang chạy trên CPU, mà tiến trình này thì không.']],
      ['Which function of the program burns the CPU?', 'Hàm nào của chương trình đang đốt CPU?',
        [[c('perf record -g'), c('perf record -g')], [c('ss -s'), c('ss -s')], [c('free -m'), c('free -m')], [c('vmstat 1'), c('vmstat 1')]],
        ['Sampling shows where the time goes, function by function. vmstat only says that the CPU is busy.', 'Lấy mẫu cho thấy thời gian đi đâu, theo từng hàm. vmstat chỉ nói CPU đang bận.']],
      ['Who talks to the database on port 5432, and with how many connections?', 'Ai đang nối tới cơ sở dữ liệu ở cổng 5432, và bao nhiêu kết nối?',
        [[c('ss -tnp'), c('ss -tnp')], [c('ltrace'), c('ltrace')], [c('iostat -x 1'), c('iostat -x 1')], [c('uptime'), c('uptime')]],
        ['ss lists the sockets with state, both addresses and the process.', 'ss liệt kê socket kèm trạng thái, hai địa chỉ và tiến trình.']],
      ['The load average is 12 on 4 cores, but us + sy is only 8%. What do you suspect?', 'Load average là 12 trên 4 nhân, mà us + sy chỉ 8%. Bạn nghi điều gì?',
        [['Many tasks wait for the disk (state D)', 'Nhiều tác vụ đang chờ đĩa (trạng thái D)'], ['The CPU has to do three times the work it can', 'CPU phải làm gấp ba khối lượng nó kham nổi'], ['The clock of the server is wrong', 'Đồng hồ máy chủ bị sai'], ['There are twelve users on the machine', 'Có mười hai người dùng trên máy']],
        ['On Linux the load counts tasks that run or want to run (R) and tasks in uninterruptible sleep (D). A slow disk or network drive raises it without any CPU work.', 'Trên Linux, load đếm tác vụ đang hoặc muốn chạy (R) và tác vụ ngủ không ngắt được (D). Đĩa chậm hay ổ mạng chậm làm nó tăng mà không tốn CPU.']],
      ['You have three ideas to make the service faster. How do you proceed?', 'Bạn có ba ý tưởng để dịch vụ nhanh hơn. Làm thế nào?',
        [['Change one thing, measure, then the next one', 'Đổi một thứ, đo lại, rồi mới tới thứ kế tiếp'], ['Change all three, so that the users notice it at once', 'Đổi cả ba để người dùng thấy khác ngay'], ['Choose the idea that is most popular on the internet', 'Chọn ý tưởng được nhắc nhiều nhất trên mạng'], ['Change nothing until the server fails', 'Không đổi gì tới khi máy chủ hỏng']],
        ['After three changes at once nobody knows which one helped and which one did harm.', 'Đổi ba thứ cùng lúc thì không ai biết cái nào có ích, cái nào gây hại.']],
    ],
    goi: [['Is the process on the CPU or waiting? That already divides the tools into two groups.', 'Tiến trình đang trên CPU hay đang chờ? Câu đó đã chia công cụ thành hai nhóm.'], ['Which states does the load average count?', 'Load average đếm những trạng thái nào?']],
    loi: [['Leaving strace attached to a busy production process: it slows it down a lot.', 'Để strace bám mãi vào tiến trình bận rộn trên máy thật: nó làm chậm đi rất nhiều.'], ['Comparing the load with 1 instead of the number of cores.', 'So load với 1 thay vì với số nhân.']], kn: ['strace', 'perf', 'ss', 'load average'],
  }),
  bang({
    ten: ['Name the bottleneck', 'Gọi tên nút thắt'], kho: 'MEDIUM', phut: 10,
    mo: [`Excerpts from ${c('vmstat 1')} on a machine with 4 cores: r = running or ready, b = blocked, us/sy/id/wa in percent, si/so = swapped in/out in KB per second.`, `Trích từ ${c('vmstat 1')} trên máy 4 nhân: r = đang chạy hoặc sẵn sàng, b = bị chặn, us/sy/id/wa tính bằng phần trăm, si/so = swap vào/ra tính bằng KB mỗi giây.`],
    hoi: ['What limits the machine?', 'Cái gì đang giới hạn máy?'], cot: [['s', 'what you see'], ['k', 'diagnosis', NN]],
    hang: NHIN.map(([s, k]) => ({ s, k })), dien: ['k'],
    giai: ['wa alone is not enough: in line three the disk is busy only because pages are swapped, so more disk would not help. In line four the machine is idle; look for a lock, a slow service or a database. In line five the kernel does the work, often because of far too many system calls or lock fights.', 'Chỉ nhìn wa thì chưa đủ: ở dòng ba, đĩa bận chỉ vì đang swap, nên đĩa nhanh hơn cũng không giúp. Ở dòng bốn máy đang rảnh; hãy tìm khoá, dịch vụ chậm hay cơ sở dữ liệu. Ở dòng năm kernel đang làm việc, thường do quá nhiều lời gọi hệ thống hoặc tranh khoá.'],
    goi: [['Look at si and so first.', 'Nhìn si và so trước.'], ['Compare r with the number of cores.', 'So r với số nhân.']],
    loi: [['Buying a faster disk while the machine is swapping.', 'Mua đĩa nhanh hơn trong khi máy đang swap.'], ['Adding cores to a program that waits.', 'Thêm nhân cho chương trình đang ngồi chờ.']], kn: ['vmstat', 'saturation', 'iowait'],
  }),
  ham({
    ten: ['Load average: a memory that fades', 'Load average: trí nhớ phai dần'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>Every 5 seconds the kernel counts the active tasks (states R and D) and computes ${c('load = load × e + active × (1 − e)')} with ${c('e = 1884 / 2048')} for the 1-minute value and ${c('e = 2037 / 2048')} for the 15-minute value. (The kernel uses integers; here you use ordinary numbers.)</p><p>Write ${c('loadAverage(phases)')}. Both values start at 0. A phase ${c('[active, seconds]')} says how many tasks are active for how long; ${c('seconds')} is a multiple of 5. Return ${c('{ load1, load15 }')} at the end, rounded to two decimals.</p>`,
      `<p>Cứ 5 giây kernel đếm số tác vụ hoạt động (trạng thái R và D) rồi tính ${c('load = load × e + active × (1 − e)')} với ${c('e = 1884 / 2048')} cho số 1 phút và ${c('e = 2037 / 2048')} cho số 15 phút. (Kernel dùng số nguyên; ở đây bạn dùng số thường.)</p><p>Viết ${c('loadAverage(phases)')}. Cả hai giá trị bắt đầu từ 0. Một giai đoạn ${c('[active, seconds]')} cho biết bao nhiêu tác vụ hoạt động trong bao lâu; ${c('seconds')} là bội số của 5. Trả ${c('{ load1, load15 }')} ở cuối, làm tròn hai chữ số thập phân.</p>`],
    dau: `function loadAverage(phases) {
  // TODO: this is the plain average, the kernel does it differently
  const seconds = phases.reduce((s, [, t]) => s + t, 0);
  const sum = phases.reduce((s, [n, t]) => s + n * t, 0);
  const load = Math.round((sum / seconds) * 100) / 100;
  return { load1: load, load15: load };
}
`,
    giai: `function loadAverage(phases) {
  const run = (e) => {
    let load = 0;
    for (const [active, seconds] of phases) {
      for (let t = 0; t < seconds; t += 5) load = load * e + active * (1 - e);
    }
    return Math.round(load * 100) / 100;
  };
  return { load1: run(1884 / 2048), load15: run(2037 / 2048) };
}
`,
    ca: [['loadAverage([[12, 60]])', ['One minute with 12 tasks', 'Một phút với 12 tác vụ']], ['loadAverage([[12, 900]])', ['A quarter of an hour', 'Mười lăm phút']], ['loadAverage([[12, 900], [0, 120]])', ['Two minutes after the storm', 'Hai phút sau cơn bão']], ['loadAverage([])'], ['loadAverage([[4, 5]])'], ['loadAverage([[2, 300], [20, 30]])']], an: 3,
    sai: [['đổi chỗ hai hệ số', 'load * e + active * (1 - e)', 'load * (1 - e) + active * e'], ['tính mỗi giây', 't += 5', 't += 1'], ['dùng chung một hệ số', 'run(2037 / 2048)', 'run(1884 / 2048)']],
    dung: [['công thức luỹ thừa', null, `function loadAverage(phases) {
  let a = 0, b = 0;
  phases.forEach(([n, s]) => {
    a = n + (a - n) * Math.pow(1884 / 2048, s / 5);
    b = n + (b - n) * Math.pow(2037 / 2048, s / 5);
  });
  return { load15: Number(b.toFixed(2)), load1: Number(a.toFixed(2)) };
}`]],
    goi: [['One loop over the phases, inside it one step per 5 seconds.', 'Một vòng lặp qua các giai đoạn, bên trong mỗi 5 giây một bước.'], ['The same function with another e gives the second value.', 'Cùng hàm đó với e khác cho giá trị thứ hai.']],
    loi: [['Expecting load1 to be 12 after one minute: it has reached about 63%.', 'Mong load1 bằng 12 sau một phút: nó mới tới khoảng 63%.'], ['Reading a high 15-minute value as a problem that exists now.', 'Đọc số 15 phút cao rồi tưởng sự cố đang diễn ra.']],
    gt: ['Compare the two values: load1 above load15 means that it is getting worse, below means that the storm is over. In a container you see the load of the whole host.', 'Hãy so hai số: load1 cao hơn load15 nghĩa là đang xấu đi, thấp hơn nghĩa là cơn bão đã qua. Trong container, bạn thấy load của cả máy chủ.'], kn: ['load average', 'exponential decay'],
  }),
]);
