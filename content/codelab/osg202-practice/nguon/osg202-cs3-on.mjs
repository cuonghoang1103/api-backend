/** OSG202 ⭐ CS.3 — luồng & vòng lặp sự kiện: virtual thread, pinning, volatile, UV pool · thứ tự in (đã chạy thật bằng Node 22) · độ trễ trên một luồng khi có việc tốn CPU. */
import { tn, thuTu, ham, modun, c, pre } from './_bai.mjs';
const CODE = `fs.readFile(__filename, () => {
  log('start');
  setTimeout(() => log('timeout'), 0);
  setImmediate(() => {
    log('immediate');
    Promise.resolve().then(() => log('promise of immediate'));
  });
  Promise.resolve().then(() => log('promise'));
  process.nextTick(() => log('nextTick'));
  log('end');
});`;
export default modun('osg202-cs3-on', '14.3 Practice: event-loop order, blocked loops, shared balances', [
  tn({
    ten: ['Threads in Java and Node: which cure fits?', 'Luồng trong Java và Node: thuốc nào hợp?'], kho: 'MEDIUM', phut: 12,
    mo: ['Read the symptom, then choose the change that touches the cause.', 'Đọc triệu chứng, rồi chọn thay đổi chạm đúng nguyên nhân.'],
    cau: [
      ['While one user exports a PDF (2 s of JavaScript), even /health does not answer. The machine has 8 cores and 7 of them are idle. What helps?', 'Khi một người dùng xuất PDF (2 giây JavaScript), ngay cả /health cũng không trả lời. Máy có 8 nhân và 7 nhân đang rảnh. Cách nào giúp được?',
        [['Move the export to a worker thread or a job queue', 'Chuyển việc xuất sang worker thread hoặc hàng đợi công việc'], ['Declare the route handler as async', 'Khai báo hàm xử lý route là async'], ['Raise UV_THREADPOOL_SIZE to 16', 'Nâng UV_THREADPOOL_SIZE lên 16'], ['Wrap the loop in a Promise, so that it runs beside the other requests', 'Bọc vòng lặp trong một Promise để nó chạy bên cạnh các request khác']],
        ['All JavaScript of the process runs on one thread. async and Promise only change when the code runs, not where. The pool of libuv serves fs, dns and crypto, not your own loops.', 'Mọi JavaScript của tiến trình chạy trên một luồng. async và Promise chỉ đổi lúc chạy, không đổi nơi chạy. Pool của libuv phục vụ fs, dns, crypto chứ không phải vòng lặp của bạn.']],
      ['Four calls of crypto.pbkdf2 (callback version) at the same time take 1 s together, eight take 2 s. The machine has 8 cores. Why?', 'Bốn lời gọi crypto.pbkdf2 (bản callback) cùng lúc mất 1 giây, tám lời gọi mất 2 giây. Máy có 8 nhân. Vì sao?',
        [['The libuv pool has four threads by default', 'Pool của libuv mặc định có bốn luồng'], ['pbkdf2 runs on the main thread', 'pbkdf2 chạy trên luồng chính'], ['The kernel gives Node only four cores', 'Kernel chỉ cho Node bốn nhân'], ['JavaScript numbers are too slow for eight', 'Số trong JavaScript quá chậm cho tám việc']],
        ['The fifth call waits for a free thread. UV_THREADPOOL_SIZE changes the number, up to the cores it makes sense.', 'Lời gọi thứ năm phải chờ luồng trống. UV_THREADPOOL_SIZE đổi được con số này, tăng tới bằng số nhân thì còn có ích.']],
      [`Four Java threads run ${c('balance += x')} on a ${c('volatile long')}. The final sum is wrong. Which change is correct?`, `Bốn luồng Java chạy ${c('balance += x')} trên một ${c('volatile long')}. Tổng cuối bị sai. Sửa thế nào mới đúng?`,
        [['Use AtomicLong.addAndGet', 'Dùng AtomicLong.addAndGet'], ['Use volatile double, which is wider', 'Dùng volatile double, vì nó rộng hơn'], ['Call Thread.sleep(1) after each step', 'Gọi Thread.sleep(1) sau mỗi bước'], ['Read the variable twice before writing', 'Đọc biến hai lần trước khi ghi']],
        ['+= is read, add, write. volatile makes each single read and write visible, but another thread can still come between them.', '+= gồm đọc, cộng, ghi. volatile làm từng lần đọc, ghi được nhìn thấy ngay, nhưng luồng khác vẫn chen vào giữa được.']],
      ['A service with virtual threads calls three slow services per request and is fine. A second one computes prime numbers and got no faster. Why?', 'Một dịch vụ dùng virtual thread, mỗi request gọi ba dịch vụ chậm, chạy tốt. Dịch vụ thứ hai tính số nguyên tố thì không nhanh hơn. Vì sao?',
        [['Virtual threads save waiting time, not computing time', 'Virtual thread đỡ được thời gian chờ, không đỡ được thời gian tính'], ['Virtual threads always run on one single core, whatever the machine offers', 'Virtual thread luôn chạy trên đúng một nhân, dù máy có bao nhiêu nhân'], ['Prime numbers need a larger stack', 'Tính số nguyên tố cần ngăn xếp lớn hơn'], ['The JVM turns them off for loops', 'JVM tắt chúng khi gặp vòng lặp']],
        ['While a virtual thread waits, its carrier serves another one. A computing thread never leaves its carrier, so the number of cores is the limit as before.', 'Khi virtual thread chờ, luồng mang nó phục vụ việc khác. Luồng đang tính thì không rời luồng mang, nên giới hạn vẫn là số nhân như trước.']],
      ['Two transfers, A to B and B to A, lock "from" first and "to" second. Sometimes both hang. What is the usual cure?', 'Hai lượt chuyển tiền, A sang B và B sang A, đều khoá "from" trước, "to" sau. Đôi khi cả hai treo. Cách chữa thường dùng là gì?',
        [['Always lock the account with the smaller id first', 'Luôn khoá tài khoản có id nhỏ hơn trước'], ['Lock only the account "from"', 'Chỉ khoá tài khoản "from"'], ['Make both locks volatile', 'Khai báo hai khoá là volatile'], ['Start the second transfer one second after the first one', 'Cho lượt thứ hai bắt đầu trễ hơn lượt đầu một giây']],
        ['With one global order no circle of waiting can arise. A delay only makes the deadlock rarer.', 'Có một thứ tự chung thì không thể sinh vòng chờ. Làm trễ chỉ khiến deadlock hiếm hơn.']],
    ],
    goi: [['Is the thread computing or waiting?', 'Luồng đang tính hay đang chờ?'], ['Ask on which thread the code runs.', 'Hỏi đoạn code chạy trên luồng nào.']],
    loi: [['Believing that async makes a loop run in the background.', 'Tin rằng async làm vòng lặp chạy nền.'], ['Curing a race with sleep.', 'Chữa tranh chấp bằng sleep.']], kn: ['event loop', 'libuv pool', 'atomic', 'virtual thread', 'lock order'],
  }),
  thuTu({
    ten: ['What is printed, and in which order?', 'In ra những gì, theo thứ tự nào?'], kho: 'MEDIUM', phut: 12,
    mo: [`${pre(CODE)}The code runs inside an I/O callback, so the order is the same on every run.`, `${pre(CODE)}Đoạn code chạy trong một callback I/O nên lần nào thứ tự cũng như nhau.`], hoi: ['Order the lines as they are printed.', 'Xếp các dòng theo thứ tự in ra.'],
    buoc: [['start', 'start'], ['end', 'end'], ['nextTick', 'nextTick'], ['promise', 'promise'], ['immediate', 'immediate'], ['promise of immediate', 'promise of immediate'], ['timeout', 'timeout']],
    giai: ['First the callback runs to its end. Then the nextTick queue, then the promises. After the poll phase comes the check phase with setImmediate, and the promise made there runs right after its callback. The timer has to wait for the next round.', 'Trước hết callback chạy tới hết. Rồi hàng đợi nextTick, rồi promise. Sau pha poll là pha check với setImmediate, và promise tạo ở đó chạy ngay sau callback của nó. Bộ định thời phải chờ vòng sau.'],
    goi: [['Nothing interrupts a running callback.', 'Không gì cắt ngang được callback đang chạy.'], ['Which phase follows poll?', 'Sau poll là pha nào?']],
    loi: [['Putting the timeout before setImmediate because it has 0 ms.', 'Đặt timeout trước setImmediate vì nó là 0 ms.'], ['Letting all promises wait until the end.', 'Cho mọi promise chờ tới cuối.']], kn: ['nextTick', 'microtask', 'setImmediate'],
  }),
  ham({
    ten: ['One slow request, many victims', 'Một request chậm, nhiều nạn nhân'], kho: 'HARD', phut: 30,
    mo: [`<p>A Node server handles requests in the order in which they arrive. A request is ${c('{ at, cpu, offload }')}: arrival time and the CPU time it needs (ms). Normally the event loop does the work and is blocked for ${c('cpu')} ms. With ${c('offload: true')} the loop only hands the work over (0 ms, as soon as the loop is free) and one of the <b>4</b> pool threads does it, first come, first served.</p><p>Write ${c('latencies(requests)')}: for each request the time from its arrival to the end of its work. ${c('requests')} is sorted by ${c('at')}. The time for sending the answer is ignored.</p>`,
      `<p>Máy chủ Node xử lý request theo thứ tự tới. Request có dạng ${c('{ at, cpu, offload }')}: thời điểm tới và thời gian CPU cần (ms). Bình thường vòng lặp sự kiện làm việc đó và bị chặn ${c('cpu')} ms. Với ${c('offload: true')}, vòng lặp chỉ giao việc (0 ms, ngay khi rảnh) và một trong <b>4</b> luồng của pool làm, tới trước làm trước.</p><p>Viết ${c('latencies(requests)')}: với mỗi request, thời gian từ lúc tới tới lúc xong việc. ${c('requests')} đã sắp theo ${c('at')}. Bỏ qua thời gian gửi câu trả lời.</p>`],
    dau: `function latencies(requests) {
  // TODO: this pretends that every request has the server for itself
  return requests.map((r) => r.cpu);
}
`,
    giai: `function latencies(requests) {
  let loopFree = 0;
  const pool = [0, 0, 0, 0];                       // when each pool thread is free again
  return requests.map(({ at, cpu, offload }) => {
    const seen = Math.max(at, loopFree);           // the loop has to be free to notice the request
    if (!offload) {
      loopFree = seen + cpu;
      return loopFree - at;
    }
    const thread = pool.indexOf(Math.min(...pool));
    pool[thread] = Math.max(seen, pool[thread]) + cpu;
    return pool[thread] - at;
  });
}
`,
    ca: [['latencies([{ at: 0, cpu: 2000 }, { at: 100, cpu: 1 }, { at: 1500, cpu: 1 }])', ['The export blocks everybody', 'Việc xuất tệp chặn mọi người']], ['latencies([{ at: 0, cpu: 2000, offload: true }, { at: 100, cpu: 1 }, { at: 1500, cpu: 1 }])', ['The same work in the pool', 'Cùng việc đó nhưng ở pool']], ['latencies([1, 2, 3, 4, 5].map(() => ({ at: 0, cpu: 100, offload: true })))', ['Five jobs for four threads', 'Năm việc cho bốn luồng']], ['latencies([400, 100, 200, 300, 50].map((cpu) => ({ at: 0, cpu, offload: true })))', ['The first free thread takes the job', 'Luồng rảnh trước nhận việc']], ['latencies([{ at: 0, cpu: 50 }, { at: 10, cpu: 30, offload: true }, { at: 20, cpu: 5 }])'], ['latencies([{ at: 0, cpu: 10 }, { at: 100, cpu: 10 }])'], ['latencies([1, 2, 3, 4, 5, 6].map((n) => ({ at: 0, cpu: n * 100, offload: true })))']], an: 3,
    sai: [['chia việc xoay vòng', 'pool.indexOf(Math.min(...pool))', '(pool.next = (pool.next ?? -1) + 1) % 4'], ['pool không cần chờ vòng lặp', 'Math.max(seen, pool[thread]) + cpu', 'Math.max(at, pool[thread]) + cpu'], ['pool vô hạn', 'Math.max(seen, pool[thread]) + cpu', 'seen + cpu'], ['tính từ lúc bắt đầu làm', 'return loopFree - at;', 'return cpu;'], ['vòng lặp không bao giờ nghỉ', 'Math.max(at, loopFree)', 'loopFree']],
    dung: [['sắp lại pool sau mỗi việc', null, `function latencies(requests) {
  let loop = 0, pool = [0, 0, 0, 0];
  const out = [];
  for (const r of requests) {
    if (loop < r.at) loop = r.at;
    if (r.offload === true) {
      const [first, ...rest] = pool.sort((a, b) => a - b);
      const end = (first > loop ? first : loop) + r.cpu;
      pool = [...rest, end];
      out.push(end - r.at);
    } else { loop += r.cpu; out.push(loop - r.at); }
  }
  return out;
}`]],
    goi: [['Keep one number for the loop and four for the pool: the times when they are free again.', 'Giữ một số cho vòng lặp và bốn số cho pool: thời điểm chúng rảnh lại.'], ['A request cannot be handed over while the loop is blocked.', 'Vòng lặp đang bị chặn thì không giao việc được.']],
    loi: [['Measuring from the start of the work: the user counts from the click.', 'Đo từ lúc bắt đầu làm: người dùng tính từ lúc bấm.'], ['Offloading everything: the pool is shared with file access and DNS.', 'Đẩy mọi thứ sang pool: pool còn dùng chung cho đọc tệp và DNS.']],
    gt: ['In the first example a request of 1 ms takes 1,901 ms, although nothing is wrong with it. In the second it takes 1 ms. The export itself is not faster; it only stopped being everybody’s problem.', 'Ở ví dụ đầu, request 1 ms mất 1.901 ms dù bản thân nó không có lỗi gì. Ở ví dụ hai nó mất 1 ms. Việc xuất tệp không nhanh hơn; nó chỉ thôi làm phiền mọi người.'], kn: ['blocked event loop', 'thread pool', 'latency'],
  }),
]);
