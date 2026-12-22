/** OSG202 · 10.A — Linux: fork/exec, tín hiệu, clone, khởi động · thứ tự khi gõ "ls" · mô phỏng CFS (vruntime). */
import { tn, thuTu, ham, modun, c } from './_bai.mjs';
export default modun('osg202-slide-osg10-1', '10.1 Linux: processes, signals, threads, scheduling, booting', [
  tn({
    ten: ['Read five lines of a Linux log', 'Đọc năm dòng log Linux'], kho: 'EASY', phut: 10,
    mo: ['You look after a small Linux server.', 'Bạn trông một máy chủ Linux nhỏ.'],
    cau: [
      [`A program calls ${c('fork()')} and prints the result. It prints two lines, 0 and 4711. Which process printed 0?`, `Chương trình gọi ${c('fork()')} rồi in kết quả. Nó in hai dòng, 0 và 4711. Tiến trình nào in số 0?`,
        [['The child', 'Tiến trình con'], ['The parent', 'Tiến trình cha'], ['The shell', 'Shell'], ['Process 0 of the kernel', 'Tiến trình 0 của kernel']],
        ['fork returns twice: 0 in the child, the PID of the child in the parent. −1 would mean that it failed.', 'fork trả về hai lần: 0 ở tiến trình con, PID của con ở tiến trình cha. −1 nghĩa là thất bại.']],
      [`A process ignores ${c('kill 812')} but disappears with ${c('kill -9 812')}. Why?`, `Tiến trình lờ ${c('kill 812')} nhưng biến mất với ${c('kill -9 812')}. Vì sao?`,
        [['SIGTERM can be caught or ignored, SIGKILL cannot', 'SIGTERM bắt hoặc bỏ qua được, SIGKILL thì không'], ['kill without a number sends no signal', 'kill không kèm số thì không gửi tín hiệu nào'], ['Signal 9 is sent to the parent process, signal 15 to the child', 'Tín hiệu 9 gửi tới tiến trình cha, tín hiệu 15 gửi tới con'], ['Signals with one digit are faster', 'Tín hiệu một chữ số thì nhanh hơn']],
        ['With SIGKILL the program gets no chance to close files or finish a request, so it is the last resort.', 'Với SIGKILL, chương trình không kịp đóng tệp hay làm xong request, nên đó là cách cuối cùng.']],
      ['Linux makes threads and processes with the same call. What decides whether the new task shares memory with the old one?', 'Linux tạo luồng và tiến trình bằng cùng một lời gọi. Điều gì quyết định tác vụ mới có dùng chung bộ nhớ với tác vụ cũ?',
        [[`The flag ${c('CLONE_VM')} of ${c('clone()')}`, `Cờ ${c('CLONE_VM')} của ${c('clone()')}`], ['The size of the stack', 'Kích thước stack'], ['The nice value of the parent', 'Giá trị nice của tiến trình cha'], ['The number of CPUs', 'Số CPU']],
        ['clone has one flag for each thing that can be shared: memory, open files, directories, signal handlers.', 'clone có mỗi cờ cho một thứ dùng chung được: bộ nhớ, tệp đang mở, thư mục, trình xử lý tín hiệu.']],
      ['A real-time FIFO thread contains an endless loop. What happens to normal threads on the same CPU?', 'Một luồng thời gian thực FIFO bị lặp vô tận. Luồng thường trên cùng CPU ra sao?',
        [['They hardly run, because real-time threads go first', 'Hầu như không chạy, vì luồng thời gian thực được ưu tiên trước'], ['They get at least half of the CPU, because the scheduler is fair', 'Chúng nhận ít nhất nửa CPU, vì bộ lập lịch công bằng'], ['They are moved to swap', 'Chúng bị chuyển vào swap'], ['They become real-time threads, too', 'Chúng cũng trở thành luồng thời gian thực']],
        ['A FIFO thread runs until it blocks or gives up the CPU. That is why Linux reserves a small share for the rest by default.', 'Luồng FIFO chạy tới khi bị chặn hoặc tự nhường. Vì thế Linux mặc định để dành một phần nhỏ cho phần còn lại.']],
      ['Which process is the ancestor of all your shells and services?', 'Tiến trình nào là tổ tiên của mọi shell và dịch vụ?',
        [['Process 1, init (today usually systemd)', 'Tiến trình 1, init (nay thường là systemd)'], ['The first login shell', 'Shell đăng nhập đầu tiên'], ['The boot loader', 'Trình nạp khởi động'], ['The desktop environment', 'Môi trường desktop']],
        ['The kernel starts it last during booting. It also adopts processes whose parent has died.', 'Kernel khởi động nó ở bước cuối lúc boot. Nó còn nhận nuôi các tiến trình có cha đã chết.']],
    ],
    goi: [['fork is the only call that returns in two processes.', 'fork là lời gọi duy nhất trả về ở hai tiến trình.'], ['Two signals can never be caught: SIGKILL and SIGSTOP.', 'Có hai tín hiệu không bao giờ bắt được: SIGKILL và SIGSTOP.']],
    loi: [['Using kill -9 as the first attempt.', 'Dùng kill -9 ngay từ đầu.'], ['Thinking that fork loads another program. That is exec.', 'Tưởng fork nạp chương trình khác. Đó là exec.']], kn: ['fork', 'signal', 'clone', 'init'],
  }),
  thuTu({
    ten: ['You type ls and press Enter', 'Bạn gõ ls rồi nhấn Enter'], kho: 'EASY', phut: 6,
    mo: ['Put the steps in order, from the key press to the next prompt.', 'Xếp các bước theo thứ tự, từ lúc nhấn phím tới dấu nhắc kế tiếp.'],
    hoi: ['Order the steps.', 'Xếp thứ tự.'],
    buoc: [['The shell reads the line and expands wildcards', 'Shell đọc dòng lệnh và mở rộng ký tự đại diện'], ['The shell calls fork; a child with the same code appears', 'Shell gọi fork; một tiến trình con cùng mã xuất hiện'], ['The child calls exec; its memory now holds the program ls', 'Con gọi exec; bộ nhớ của nó giờ chứa chương trình ls'], ['ls writes the file names to descriptor 1', 'ls ghi tên tệp ra descriptor 1'], ['ls calls exit; it is a zombie for a moment', 'ls gọi exit; nó thành zombie trong chốc lát'], ['waitpid returns in the shell, which prints the prompt', 'waitpid trả về trong shell, shell in dấu nhắc']],
    giai: ['Between fork and exec the child is still the shell; this is the moment in which redirections are set up. The exit status waits in the zombie until the parent collects it.', 'Giữa fork và exec, tiến trình con vẫn là shell; đó là lúc thiết lập chuyển hướng. Mã thoát nằm chờ trong zombie tới khi cha lấy.'],
    goi: [['The program cannot run before it has been loaded.', 'Chương trình chưa nạp thì chưa chạy được.'], ['Who expands *.txt, the shell or ls?', 'Ai mở rộng *.txt, shell hay ls?']],
    loi: [['Putting exec before fork: the shell itself would be gone.', 'Đặt exec trước fork: chính shell sẽ biến mất.'], ['Letting ls expand the wildcard.', 'Cho rằng ls mở rộng ký tự đại diện.']], kn: ['fork', 'exec', 'waitpid', 'zombie'],
  }),
  ham({
    ten: ['A fair scheduler in twenty lines', 'Bộ lập lịch công bằng trong hai mươi dòng'], kho: 'HARD', phut: 30,
    mo: [`<p>The Completely Fair Scheduler always runs the task with the smallest virtual runtime. Write ${c('cfs(tasks, slices)')}. ${c('tasks')} is a list of ${c('[name, weight]')}, all start with vruntime 0. In each of the ${c('slices')} time slices: pick the smallest vruntime (at a tie the task that comes first in the list), let it run for 1 ms, and add ${c('1024 / weight')} to its vruntime. Return ${c('{ order, ran }')}: the names in running order as one text, and the milliseconds each task got.</p>`,
      `<p>Completely Fair Scheduler luôn chạy tác vụ có thời gian chạy ảo nhỏ nhất. Viết ${c('cfs(tasks, slices)')}. ${c('tasks')} là danh sách ${c('[tên, trọng số]')}, tất cả bắt đầu với vruntime 0. Trong mỗi lát của ${c('slices')} lát: chọn vruntime nhỏ nhất (bằng nhau thì lấy tác vụ đứng trước trong danh sách), cho chạy 1 ms, rồi cộng ${c('1024 / weight')} vào vruntime của nó. Trả ${c('{ order, ran }')}: tên theo thứ tự chạy nối thành một chuỗi, và số mili giây mỗi tác vụ nhận được.</p>`],
    dau: `function cfs(tasks, slices) {
  // TODO: this is round robin, it ignores the weights
  let order = '';
  const ran = Object.fromEntries(tasks.map(([name]) => [name, 0]));
  for (let i = 0; i < slices; i++) {
    const [name] = tasks[i % tasks.length];
    order += name;
    ran[name] += 1;
  }
  return { order, ran };
}
`,
    giai: `function cfs(tasks, slices) {
  const list = tasks.map(([name, weight]) => ({ name, weight, vruntime: 0, ran: 0 }));
  let order = '';
  for (let i = 0; i < slices; i++) {
    let next = list[0];
    for (const t of list) if (t.vruntime < next.vruntime) next = t;   // strict <: the first one wins a tie
    order += next.name;
    next.ran += 1;
    next.vruntime += 1024 / next.weight;                              // a heavy task ages slowly
  }
  return { order, ran: Object.fromEntries(list.map((t) => [t.name, t.ran])) };
}
`,
    ca: [["cfs([['A', 1024], ['B', 1024]], 6)", ['Equal weights', 'Trọng số bằng nhau']], ["cfs([['A', 2048], ['B', 1024]], 9)", ['A has double weight', 'A nặng gấp đôi']], ["cfs([['A', 512], ['B', 1024], ['C', 2048]], 14)"], ["cfs([['X', 4096]], 3)"], ["cfs([['A', 1024], ['B', 256]], 0)"]], an: 2,
    sai: [['nhân thay vì chia trọng số', '1024 / next.weight', 'next.weight / 1024'], ['hoà thì lấy tác vụ sau', 't.vruntime < next.vruntime', 't.vruntime <= next.vruntime'], ['bỏ qua trọng số', '1024 / next.weight', '1']],
    dung: [['sắp xếp ổn định', null, `function cfs(tasks, slices) {
  const v = tasks.map(() => 0), ran = {};
  tasks.forEach(([name]) => { ran[name] = 0; });
  const order = [];
  while (order.length < slices) {
    const i = v.indexOf(Math.min(...v));
    order.push(tasks[i][0]);
    ran[tasks[i][0]]++;
    v[i] += 1024 / tasks[i][1];
  }
  return { ran, order: order.join('') };
}`]],
    goi: [['Keep name, weight, vruntime and the time it ran together in one object.', 'Giữ tên, trọng số, vruntime và thời gian đã chạy trong một object.'], ['Check with the weights 2048 and 1024: the first must get two thirds of the time.', 'Thử với 2048 và 1024: tác vụ đầu phải nhận hai phần ba thời gian.']],
    loi: [['Giving heavy tasks longer slices and the same vruntime.', 'Cho tác vụ nặng lát dài hơn mà vruntime vẫn như nhau.'], ['Searching the maximum instead of the minimum.', 'Tìm giá trị lớn nhất thay vì nhỏ nhất.']],
    gt: ['Nobody computes shares here; they follow from always helping the task that is furthest behind. The kernel keeps the tasks in a red-black tree, so finding the smallest vruntime stays cheap with thousands of tasks.', 'Ở đây không ai tính phần chia; nó tự ra từ việc luôn giúp tác vụ bị tụt lại xa nhất. Kernel giữ tác vụ trong cây đỏ-đen nên tìm vruntime nhỏ nhất vẫn rẻ dù có hàng nghìn tác vụ.'], kn: ['CFS', 'vruntime', 'weight'],
  }),
]);
