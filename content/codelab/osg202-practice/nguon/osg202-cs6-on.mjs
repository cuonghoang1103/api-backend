/** OSG202 ⭐ CS.6 — container là tiến trình: namespace, layer, pids · cờ docker run → tệp cgroup v2 (tính) · thời gian thật dưới cpu.max. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const MB = 1024 * 1024;
const CO = [
  ['--memory 512m', 'memory.max', String(512 * MB)],
  ['--memory 512m --memory-swap 1g', 'memory.swap.max', String(1024 * MB - 512 * MB)],
  ['--cpus 0.5', 'cpu.max', `${0.5 * 100000} 100000`],
  ['--cpus 2', 'cpu.max', `${2 * 100000} 100000`],
  ['--pids-limit 200', 'pids.max', '200'],
];
export default modun('osg202-cs6-on', '14.6 Practice: cgroup files, throttling, layers, namespaces', [
  tn({
    ten: ['What a container is, and what it is not', 'Container là gì, và không là gì'], kho: 'EASY', phut: 12,
    mo: ['Say whether the picture in the head of your colleague is right.', 'Hãy cho biết hình dung của đồng nghiệp có đúng không.'],
    cau: [
      ['Two containers, one from debian and one from alpine, run on the same Linux server. What do they have in common?', 'Hai container, một từ debian, một từ alpine, chạy trên cùng máy chủ Linux. Chúng có gì chung?',
        [['The kernel of the server', 'Kernel của máy chủ'], ['The C library', 'Thư viện C'], ['The list of processes', 'Danh sách tiến trình'], ['The package manager', 'Trình quản lý gói']],
        ['uname -r shows the same version in both. The C library and the package manager come from the image, the process list is separated by the pid namespace.', 'uname -r hiện cùng phiên bản ở cả hai. Thư viện C và trình quản lý gói nằm trong image, còn danh sách tiến trình được tách bằng pid namespace.']],
      [`In a container with ${c('--memory 128m')}, ${c('free -m')} shows 7,934 MB. What is the reason?`, `Trong container có ${c('--memory 128m')}, ${c('free -m')} hiện 7.934 MB. Lý do là gì?`,
        [['free reads /proc/meminfo, which describes the host', 'free đọc /proc/meminfo, tệp này mô tả máy chủ'], ['The limit begins only after a restart', 'Giới hạn chỉ có tác dụng sau khi khởi động lại'], ['Swap is added to the limit', 'Swap được cộng vào giới hạn'], ['The option was ignored, the container has no limit', 'Tuỳ chọn bị bỏ qua, container không có giới hạn']],
        ['The limit stands in /sys/fs/cgroup/memory.max and works. Programs that size themselves by free or os.totalmem() plan with memory they will never get.', 'Giới hạn nằm trong /sys/fs/cgroup/memory.max và có tác dụng. Chương trình tự định cỡ theo free hay os.totalmem() là tính trên bộ nhớ sẽ không bao giờ có.']],
      [`A Dockerfile downloads 300 MB in one ${c('RUN')} and deletes it in the next one. How large is the effect on the image?`, `Dockerfile tải 300 MB trong một ${c('RUN')} rồi xoá ở ${c('RUN')} kế tiếp. Image bị ảnh hưởng thế nào?`,
        [['It stays 300 MB larger', 'Nó vẫn lớn thêm 300 MB'], ['No effect, the file is gone', 'Không ảnh hưởng, tệp đã mất'], ['It is larger until the container starts', 'Nó lớn hơn cho tới khi container khởi động'], ['It is 600 MB larger', 'Nó lớn thêm 600 MB']],
        ['The lower layer still contains the file; the upper one only hides it with a whiteout. Download, use and delete in the same RUN, or use a multi-stage build.', 'Layer dưới vẫn chứa tệp; layer trên chỉ che nó bằng một whiteout. Hãy tải, dùng và xoá trong cùng một RUN, hoặc dùng multi-stage build.']],
      ['Java reports "unable to create native thread" in a container that uses 30% of its memory. Which file do you read first?', 'Java báo "unable to create native thread" trong container mới dùng 30% bộ nhớ. Bạn đọc tệp nào trước?',
        [['pids.max', 'pids.max'], ['memory.max', 'memory.max'], ['cpu.max', 'cpu.max'], ['/etc/hosts', '/etc/hosts']],
        ['The pids controller counts threads as well as processes. At the limit clone fails with EAGAIN, and the JVM reports it as a kind of OutOfMemoryError.', 'Bộ điều khiển pids đếm cả luồng lẫn tiến trình. Chạm giới hạn thì clone lỗi EAGAIN, và JVM báo nó dưới dạng một kiểu OutOfMemoryError.']],
      ['Which kernel feature gives a container its own IP address and its own port 80?', 'Tính năng nào của kernel cho container địa chỉ IP riêng và cổng 80 riêng?',
        [['The net namespace', 'net namespace'], ['The mnt namespace', 'mnt namespace'], ['The memory cgroup', 'cgroup bộ nhớ'], ['The overlay file system', 'Hệ thống tệp overlay']],
        ['Namespaces decide what a process sees, cgroups how much it may use, overlayfs which files it finds.', 'Namespace quyết định tiến trình nhìn thấy gì, cgroup quyết định được dùng bao nhiêu, overlayfs quyết định thấy những tệp nào.']],
    ],
    goi: [['See, use, files: three questions, three kernel features.', 'Nhìn thấy, được dùng, tệp: ba câu hỏi, ba tính năng của kernel.'], ['Layers are only added, never changed.', 'Layer chỉ được thêm, không bao giờ bị sửa.']],
    loi: [['Calling a container a small virtual machine.', 'Gọi container là máy ảo nhỏ.'], ['Deleting secrets in a later layer: they can still be read.', 'Xoá bí mật ở layer sau: vẫn đọc lại được.']], kn: ['namespace', 'cgroup', 'overlayfs', 'pids.max'],
  }),
  bang({
    ten: ['From docker run to the files of the cgroup', 'Từ docker run tới các tệp của cgroup'], kho: 'MEDIUM', phut: 12,
    mo: [`Docker writes the limits into files under ${c('/sys/fs/cgroup')}. ${c('m')} and ${c('g')} mean 1024² and 1024³ bytes. ${c('cpu.max')} holds two numbers: microseconds of CPU time allowed per period, and the period, here 100000. ${c('--memory-swap')} is memory and swap together.`, `Docker ghi các giới hạn vào những tệp dưới ${c('/sys/fs/cgroup')}. ${c('m')} và ${c('g')} là 1024² và 1024³ byte. ${c('cpu.max')} giữ hai số: số micro giây CPU được dùng mỗi chu kỳ, và chu kỳ, ở đây là 100000. ${c('--memory-swap')} là bộ nhớ cộng swap.`],
    hoi: ['What stands in the file?', 'Trong tệp ghi gì?'], cot: [['o', 'options'], ['f', 'file'], ['v', 'content']],
    hang: CO.map(([o, f, v]) => ({ o, f, v })), dien: ['v'],
    giai: ['Containers are configured with plain text files. Because memory-swap includes the memory, 1g − 512m leaves 512 MiB of swap. For --cpus 2 the allowance is larger than the period: two threads can run all the time.', 'Container được cấu hình bằng tệp văn bản thường. Vì memory-swap đã gồm bộ nhớ nên 1g − 512m còn 512 MiB swap. Với --cpus 2, phần được dùng lớn hơn chu kỳ: hai luồng chạy được liên tục.'],
    goi: [['512 × 1024 × 1024.', '512 × 1024 × 1024.'], ['Half a CPU means half of the period.', 'Nửa CPU nghĩa là nửa chu kỳ.']],
    loi: [['Calculating with 1,000 instead of 1,024.', 'Tính với 1.000 thay vì 1.024.'], ['Taking --memory-swap for the size of the swap alone.', 'Tưởng --memory-swap chỉ là phần swap.']], kn: ['cgroup v2', 'cpu.max', 'memory.max'],
  }),
  ham({
    ten: ['Why a 30 ms request takes 110 ms', 'Vì sao request 30 ms lại mất 110 ms'], kho: 'HARD', phut: 30,
    mo: [`<p>A single-threaded service has a CPU limit: in every period of ${c('period')} ms it may compute for at most ${c('quota')} ms; then it is stopped until the next period begins. Periods start at 0, period, 2 × period and so on. The requests come back to back from time 0; ${c('needs')} holds the CPU time of each one.</p><p>Write ${c('wallTimes(needs, quota, period)')}: the real time from the beginning to the end of each request. A request begins when the one before has ended. If the quota is used up at this moment, the waiting belongs to the new request. ${c('quota')} is greater than 0 and may be larger than ${c('period')}.</p>`,
      `<p>Một dịch vụ một luồng có giới hạn CPU: trong mỗi chu kỳ ${c('period')} ms nó được tính tối đa ${c('quota')} ms, sau đó bị dừng tới khi chu kỳ kế tiếp bắt đầu. Các chu kỳ bắt đầu ở 0, period, 2 × period… Các request nối đuôi nhau từ thời điểm 0; ${c('needs')} giữ thời gian CPU của từng cái.</p><p>Viết ${c('wallTimes(needs, quota, period)')}: thời gian thật từ lúc bắt đầu tới lúc xong của mỗi request. Request bắt đầu khi cái trước đã xong. Nếu đúng lúc đó hết quota thì thời gian chờ tính cho request mới. ${c('quota')} lớn hơn 0 và có thể lớn hơn ${c('period')}.</p>`],
    dau: `function wallTimes(needs, quota, period) {
  // TODO: this is a machine without a limit
  return needs;
}
`,
    giai: `function wallTimes(needs, quota, period) {
  let time = 0;
  let used = 0;                                            // CPU time in the present period
  return needs.map((need) => {
    const begin = time;
    while (need > 0) {
      const end = (Math.floor(time / period) + 1) * period;  // when the next period begins
      const run = Math.min(need, Math.max(0, quota - used), end - time);
      time += run;
      used += run;
      need -= run;
      if (time === end) used = 0;                          // a new period, a new quota
      else if (need > 0) { time = end; used = 0; }         // throttled: sleep until then
    }
    return time - begin;
  });
}
`,
    ca: [['wallTimes([30, 30, 30, 30, 30], 20, 100)', ['The numbers of the lesson: 200m CPU', 'Số của bài học: 200m CPU']], ['wallTimes([30, 30, 30], 100, 100)', ['A whole CPU: no waiting', 'Trọn một CPU: không phải chờ']], ['wallTimes([5, 5, 5, 5], 10, 100)', ['Short requests hide the problem at first', 'Request ngắn che được vấn đề lúc đầu']], ['wallTimes([250], 50, 100)'], ['wallTimes([150, 70], 200, 100)'], ['wallTimes([20, 1], 20, 100)'], ['wallTimes([50, 50, 30], 100, 100)']], an: 4,
    sai: [['sang chu kỳ mới mà quota không đầy lại', 'if (time === end) used = 0;', 'if (time < 0) used = 0;'], ['mỗi request được quota mới', 'const begin = time;', 'const begin = time; used = 0;'], ['chia trung bình', 'let time = 0;', 'if (quota < period) return needs.map((n) => (n * period) / quota);\n  let time = 0;']],
    dung: [['đi từng mili giây', null, `function wallTimes(needs, quota, period) {
  let t = 0, left = quota;
  const out = [];
  for (const need of needs) {
    let todo = need;
    const from = t;
    while (todo > 0) {
      if (left > 0) { todo--; left--; }
      t++;
      if (t % period === 0) left = quota;
    }
    out.push(t - from);
  }
  return out;
}`]],
    goi: [['Remember two things between the requests: the time and what has been used in this period.', 'Giữa các request cần nhớ hai thứ: thời điểm và phần đã dùng trong chu kỳ này.'], ['Run until one of three things happens: finished, quota used up, period over.', 'Chạy tới khi gặp một trong ba điều: xong việc, hết quota, hết chu kỳ.']],
    loi: [['Dividing: 30 ÷ 0.2 = 150 ms is only right on average, and users feel the single request.', 'Lấy phép chia: 30 ÷ 0,2 = 150 ms chỉ đúng tính trung bình, còn người dùng cảm nhận từng request.'], ['Looking at the CPU usage only: 20% looks relaxed while every request is throttled.', 'Chỉ nhìn mức dùng CPU: 20% trông nhàn nhã trong khi request nào cũng bị chặn.']],
    gt: ['The counter nr_throttled in cpu.stat proves the cause. The cure is a higher limit or less work per request; a second replica does not shorten the single request.', 'Bộ đếm nr_throttled trong cpu.stat chứng minh nguyên nhân. Cách chữa là nâng giới hạn hoặc bớt việc cho mỗi request; thêm một bản sao thì từng request vẫn không ngắn đi.'], kn: ['cpu.max', 'throttling', 'tail latency'],
  }),
]);
