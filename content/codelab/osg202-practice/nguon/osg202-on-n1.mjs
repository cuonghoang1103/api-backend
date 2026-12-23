/** OSG202 · N1.B — ôn Nâng cao 1: vDSO, pids.max, Wine, huge page, tốc độ ghi · lệnh nào phá trap-and-emulate · số lần đọc bảng trang lồng (tính) · balloon khi hứa quá RAM · di trú pre-copy có hãm guest. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const CK = ['yes', 'no'];
/** x86 trước VT-x: [lệnh, bẫy ngoài ring 0?, nhạy cảm?] */
const LENH = [['ADD r1, r2', 0, 0], ['CLI', 1, 1], ['MOV CR3, r1', 1, 1], ['POPF', 0, 1], ['SGDT [mem]', 0, 1]];
const di = (n, m) => n * m + n + m;
export default modun('osg202-on-n1', '15.3 Practice: page walks, ballooning, live migration', [
  tn({
    ten: ['Measured, now explain it', 'Đã đo rồi, giờ hãy giải thích'], kho: 'MEDIUM', phut: 12,
    mo: ['Each question starts from an observation like the ones in the exercises of the lesson.', 'Mỗi câu bắt đầu từ một quan sát giống trong các bài tập của bài học.'],
    cau: [
      [`${c('clock_gettime')} through the C library takes 78 ns, the same call forced through ${c('syscall()')} 392 ns. Why is the first one faster?`, `${c('clock_gettime')} qua thư viện C mất 78 ns, còn ép đi qua ${c('syscall()')} mất 392 ns. Vì sao cách đầu nhanh hơn?`,
        [['It reads a page that the kernel maps into the process', 'Nó đọc một trang mà kernel ánh xạ sẵn vào tiến trình'], ['The library remembers the time of the first call', 'Thư viện nhớ lại giờ của lần gọi đầu'], ['The library asks a clock on the internet', 'Thư viện hỏi một đồng hồ trên mạng'], ['The second one starts a new process each time', 'Cách thứ hai mỗi lần lại mở một tiến trình mới']],
        ['This page is the vDSO: no trap, no change of mode. virtio follows the same idea for a guest: leave the expensive crossing out of the common case.', 'Trang đó là vDSO: không trap, không đổi chế độ. virtio cũng theo ý đó cho guest: để trường hợp thường gặp khỏi phải băng qua ranh giới đắt đỏ.']],
      [`A cgroup has ${c('pids.max = 10')}. A program is moved into it as the only process and calls ${c('fork()')} twenty times; the children stay alive. How many calls succeed?`, `Một cgroup có ${c('pids.max = 10')}. Một chương trình được đưa vào làm tiến trình duy nhất rồi gọi ${c('fork()')} hai mươi lần; các con đều còn sống. Bao nhiêu lần gọi thành công?`,
        [['9', '9'], ['10', '10'], ['11', '11'], ['20', '20']],
        ['The program itself is one of the ten. The other eleven calls fail with "Resource temporarily unavailable", and the rest of the machine does not notice the fork bomb.', 'Bản thân chương trình đã là một trong mười. Mười một lần gọi còn lại báo "Resource temporarily unavailable", và phần còn lại của máy không hề hấn gì.']],
      ['Wine runs a Windows program on Linux. How many Windows kernels are running?', 'Wine chạy một chương trình Windows trên Linux. Có bao nhiêu kernel Windows đang chạy?',
        [['None: Wine translates the calls of the program', 'Không có: Wine dịch các lời gọi của chương trình'], ['One: Wine starts a small virtual machine in the background', 'Một: Wine âm thầm mở một máy ảo nhỏ chạy nền'], ['One for each window of the program', 'Mỗi cửa sổ của chương trình một kernel'], ['One, but it runs inside a container', 'Một, nhưng nằm trong container']],
        ['This is process virtualization: Windows calls become Linux calls for one program. WSL 2 is the opposite case and really runs a Linux kernel in a light VM.', 'Đây là ảo hoá mức tiến trình: lời gọi Windows thành lời gọi Linux cho một chương trình. WSL 2 là trường hợp ngược lại và chạy kernel Linux thật trong một máy ảo nhẹ.']],
      ['The host backs the memory of a guest with pages of 2 MiB instead of 4 KiB. What gets better?', 'Máy chủ cấp bộ nhớ cho guest bằng trang 2 MiB thay vì 4 KiB. Cái gì tốt lên?',
        [['A TLB miss reads fewer page-table entries', 'Trượt TLB thì đọc ít mục bảng trang hơn'], ['The guest gets more memory than before', 'Guest có nhiều bộ nhớ hơn trước'], ['The guest no longer needs page tables', 'Guest không cần bảng trang nữa'], ['Live migration sends fewer dirty bytes', 'Di trú trực tiếp gửi ít byte bẩn hơn']],
        ['The walk through the host tables loses one level, and this walk is repeated for each level of the guest: 4 + 4 levels need 24 reads, 4 + 3 only 19.', 'Đường đi qua bảng của máy chủ bớt một tầng, mà đường này lặp lại cho mỗi tầng của guest: 4 + 4 tầng cần 24 lần đọc, 4 + 3 chỉ cần 19.']],
      ['The live migration of a busy database does not come to an end: it writes 1,100 MiB/s and the link carries 1,000 MiB/s. What helps?', 'Di trú trực tiếp một cơ sở dữ liệu đang bận mãi không xong: nó ghi 1.100 MiB/s mà đường truyền chỉ gửi 1.000 MiB/s. Cách nào giúp được?',
        [['Migrate at night, when it writes much less', 'Di trú ban đêm, lúc nó ghi ít hơn nhiều'], ['Give the VM twice as much memory first', 'Trước hết cấp cho máy ảo gấp đôi bộ nhớ'], ['Allow more rounds and keep everything else', 'Cho phép nhiều vòng hơn, giữ nguyên mọi thứ khác'], ['Give the VM more virtual CPUs for the copy', 'Cấp thêm CPU ảo cho máy ảo để chép']],
        ['While one round is being sent, at least as much is written again, so the rest never shrinks, however many rounds you allow. The ratio of writing to sending decides; it should be a half or less.', 'Trong lúc gửi một vòng, lượng bị ghi lại ít nhất cũng bằng chừng đó, nên phần còn lại không bao giờ nhỏ đi, cho phép bao nhiêu vòng cũng vậy. Tỉ lệ giữa tốc độ ghi và tốc độ gửi mới quyết định; nên là một nửa hoặc ít hơn.']],
    ],
    goi: [['For question 2 count everybody who lives in the group.', 'Câu 2: đếm tất cả những ai đang ở trong nhóm.'], ['Which crossing is avoided?', 'Tránh được lần băng qua ranh giới nào?']],
    loi: [['Forgetting the first process when a limit is counted.', 'Quên tiến trình đầu tiên khi tính giới hạn.'], ['Trying to solve a ratio problem with patience.', 'Lấy sự kiên nhẫn để giải bài toán về tỉ lệ.']], kn: ['vDSO', 'pids.max', 'process virtualization', 'huge pages', 'pre-copy'],
  }),
  bang({
    ten: ['Which instruction breaks trap-and-emulate?', 'Lệnh nào phá hỏng trap-and-emulate?'], kho: 'MEDIUM', phut: 10,
    mo: ['An x86 CPU from before 2005, the guest kernel runs outside ring 0 with IOPL = 0. CLI disables interrupts, CR3 holds the address of the page tables, POPF loads the flags with the interrupt flag, SGDT stores where the descriptor table of the kernel really is.', 'CPU x86 trước 2005, kernel của guest chạy ngoài ring 0 với IOPL = 0. CLI tắt ngắt, CR3 giữ địa chỉ bảng trang, POPF nạp các cờ trong đó có cờ ngắt, SGDT lưu lại nơi thật sự đặt bảng mô tả của kernel.'],
    hoi: ['Is the instruction sensitive (does it read or change privileged state)? Does it trap? Does it break trap-and-emulate?', 'Lệnh có nhạy cảm không (có đọc hay đổi trạng thái đặc quyền không)? Có gây trap không? Có phá hỏng trap-and-emulate không?'],
    cot: [['l', 'instruction'], ['n', 'sensitive', CK], ['t', 'traps', CK], ['h', 'breaks it', CK]],
    hang: LENH.map(([l, t, n]) => ({ l, n: CK[n ? 0 : 1], t: CK[t ? 0 : 1], h: CK[n && !t ? 0 : 1] })), dien: ['n', 't', 'h'],
    giai: ['The rule of Popek and Goldberg: every sensitive instruction must trap. An instruction is a problem only when it is sensitive and silent. ADD is silent, too, but it harms nobody. POPF simply ignored the interrupt flag, and SGDT told the guest the truth about the real machine.', 'Luật của Popek và Goldberg: mọi lệnh nhạy cảm đều phải trap. Lệnh chỉ là vấn đề khi vừa nhạy cảm vừa im lặng. ADD cũng im lặng nhưng không hại ai. POPF lặng lẽ bỏ qua cờ ngắt, còn SGDT kể cho guest biết sự thật về máy thật.'],
    goi: [['Fill in the first two columns; the third follows from them.', 'Điền hai cột đầu; cột thứ ba suy ra từ chúng.'], ['Reading secret state is sensitive as well.', 'Đọc trạng thái kín cũng là nhạy cảm.']],
    loi: [['Thinking that an instruction that does not trap must be harmless.', 'Nghĩ rằng lệnh không trap thì vô hại.'], ['Thinking that a trap is the problem: it is what the hypervisor needs.', 'Nghĩ rằng trap là vấn đề: đó chính là thứ hypervisor cần.']], kn: ['sensitive instruction', 'privileged instruction', 'Popek and Goldberg'],
  }),
  bang({
    ten: ['Page tables in two dimensions', 'Bảng trang hai chiều'], kho: 'MEDIUM', phut: 12,
    mo: ['Guest tables with n levels, host tables with m levels, the TLB misses and nothing is cached. The address of every guest table has to be translated through the host tables (m reads) before the guest entry can be read (1 read). At the end the address of the data page is translated as well.', 'Bảng của guest có n tầng, bảng của máy chủ có m tầng, trượt TLB và không có gì trong cache. Địa chỉ của mỗi bảng guest phải được đổi qua bảng của máy chủ (m lần đọc) rồi mới đọc được mục của guest (1 lần đọc). Cuối cùng địa chỉ trang dữ liệu cũng phải đổi như vậy.'],
    hoi: ['How many page-table entries are read, and how many would it be without virtualization (n)?', 'Đọc bao nhiêu mục bảng trang, và nếu không ảo hoá (n) thì là bao nhiêu?'],
    cot: [['n', 'guest levels'], ['m', 'host levels'], ['r', 'reads in the VM'], ['g', 'extra reads']],
    hang: [[2, 2], [3, 2], [4, 2], [3, 4], [5, 5]].map(([n, m]) => ({ n, m, r: di(n, m), g: di(n, m) - n })), dien: ['r', 'g'],
    giai: ['n × (m + 1) + m = n × m + n + m. The extra reads are m × (n + 1): one trip through the host tables for each guest level and one for the data page. This is why a good TLB and large pages matter even more in a VM.', 'n × (m + 1) + m = n × m + n + m. Phần đọc thêm là m × (n + 1): mỗi tầng của guest một lượt qua bảng của máy chủ, cộng một lượt cho trang dữ liệu. Vì vậy TLB tốt và trang lớn càng quan trọng trong máy ảo.'],
    goi: [['Extra reads = reads in the VM − n.', 'Phần đọc thêm = số lần đọc trong máy ảo − n.'], ['Do not forget the last translation, the one for the data page.', 'Đừng quên lần đổi cuối cùng, dành cho trang dữ liệu.']],
    loi: [['Adding the levels: n + m.', 'Cộng hai số tầng: n + m.'], ['Multiplying only: n × m leaves out the guest entries and the data page.', 'Chỉ nhân: n × m bỏ sót các mục của guest và trang dữ liệu.']], kn: ['nested page tables', 'TLB miss'],
  }),
  ham({
    ten: ['Promised too much: let the balloons rise', 'Hứa quá tay: bơm bóng lấy lại bộ nhớ'], kho: 'MEDIUM', phut: 25,
    mo: [`<p><b>This is a simplified model for practice.</b> A real hypervisor takes memory back only when the host is really running short, spreads the demand by its own policy, and the guest picks the pages it gives up. Here we assume that every VM is about to claim its full promise, and use this rule.</p><p>A host has ${c('hostGiB')} of memory and has promised more. ${c('vms')} is a list of ${c('{ name, promised, used }')} in GiB; what is promised but not used is idle. While the promised memory that has not been taken back is larger than the host, the balloon driver takes idle memory: first from the VM with the <b>most</b> idle memory (at a tie the one that stands first in the list), as much as is still needed but never more than its idle memory, then from the next one. Each VM is asked at most once.</p><p>Write ${c('balloon(hostGiB, vms)')} and return ${c('{ promised, taken, fits }')}: the sum of the promises, an object ${c('{ name: GiB }')} with the VMs that had to give something, and whether the rest fits into the host.</p>`,
      `<p><b>Đây là mô hình đơn giản hoá để luyện viết hàm.</b> Hypervisor thật chỉ lấy lại bộ nhớ khi máy chủ sắp thiếu thật, chia mức lấy theo chính sách riêng, và guest tự chọn trang nào trả. Ở đây ta giả sử mọi máy ảo sắp đòi đủ phần đã hứa, và dùng luật sau.</p><p>Máy chủ có ${c('hostGiB')} bộ nhớ và đã hứa nhiều hơn thế. ${c('vms')} là danh sách ${c('{ name, promised, used }')} tính bằng GiB; phần đã hứa mà chưa dùng là phần nhàn rỗi. Chừng nào phần đã hứa còn chưa lấy lại vẫn lớn hơn máy chủ, balloon driver lấy bộ nhớ nhàn rỗi: trước hết từ máy ảo có <b>nhiều</b> phần nhàn rỗi nhất (bằng nhau thì máy đứng trước trong danh sách), lấy vừa đủ phần còn thiếu nhưng không quá phần nhàn rỗi của nó, rồi tới máy kế tiếp. Mỗi máy ảo chỉ bị hỏi một lần.</p><p>Viết ${c('balloon(hostGiB, vms)')}, trả ${c('{ promised, taken, fits }')}: tổng đã hứa, object ${c('{ tên: GiB }')} gồm các máy ảo đã phải trả lại, và phần còn lại có vừa máy chủ không.</p>`],
    dau: `function balloon(hostGiB, vms) {
  const promised = vms.reduce((sum, v) => sum + v.promised, 0);
  // TODO: take idle memory back until the rest fits
  return { promised, taken: {}, fits: promised <= hostGiB };
}
`,
    giai: `function balloon(hostGiB, vms) {
  const promised = vms.reduce((sum, v) => sum + v.promised, 0);
  let missing = promised - hostGiB;                                  // more than 0: the promises do not fit
  const taken = {};
  const idle = (v) => v.promised - v.used;
  for (const vm of [...vms].sort((a, b) => idle(b) - idle(a))) {     // a copy, most idle first; sort keeps the order at a tie
    const give = Math.min(idle(vm), missing);
    if (give <= 0) break;
    taken[vm.name] = give;
    missing -= give;
  }
  return { promised, taken, fits: missing <= 0 };
}
`,
    ca: [["balloon(64, [{ name: 'web', promised: 32, used: 20 }, { name: 'db', promised: 32, used: 30 }, { name: 'ci', promised: 32, used: 4 }])", ['One VM gives, the second only a part', 'Một máy trả hết phần rỗi, máy kế chỉ trả một phần']], ["balloon(64, [{ name: 'web', promised: 16, used: 2 }, { name: 'db', promised: 32, used: 30 }])", ['Everything fits, nobody is asked', 'Vừa cả, không máy nào bị hỏi']], ["balloon(32, [{ name: 'a', promised: 24, used: 20 }, { name: 'b', promised: 24, used: 22 }])", ['Not enough idle memory', 'Không đủ phần nhàn rỗi']], ["balloon(30, [{ name: 'a', promised: 16, used: 10 }, { name: 'b', promised: 16, used: 10 }])", ['The same amount of idle memory', 'Phần nhàn rỗi bằng nhau']], ["balloon(20, [{ name: 'a', promised: 10, used: 9 }, { name: 'b', promised: 16, used: 4 }])"], ["balloon(20, [{ name: 'a', promised: 12, used: 12 }, { name: 'b', promised: 12, used: 8 }])"], ["balloon(20, [{ name: 'a', promised: 12, used: 12 }, { name: 'b', promised: 12, used: 10 }])", ['A VM without idle memory gives nothing', 'Máy ảo không có phần rỗi thì không trả gì']], ["balloon(35, [{ name: 'a', promised: 8, used: 2 }, { name: 'b', promised: 32, used: 20 }])", ['The amount counts, not the share', 'Tính theo lượng, không theo tỉ lệ']], ["(() => { const vms = [{ name: 'a', promised: 10, used: 9 }, { name: 'b', promised: 16, used: 4 }]; balloon(20, vms); return vms.map((v) => v.name + v.used); })()", ['The list of the caller is unchanged', 'Danh sách của nơi gọi giữ nguyên']]], an: 6,
    sai: [['ghi cả máy không trả gì', 'if (give <= 0) break;', 'if (missing <= 0) break;'], ['xếp theo tỉ lệ rỗi', 'idle(b) - idle(a)', 'idle(b) / b.promised - idle(a) / a.promised'], ['lấy theo thứ tự trong danh sách', '.sort((a, b) => idle(b) - idle(a))', ''], ['lấy hết phần rỗi dù không cần', 'Math.min(idle(vm), missing)', '(missing > 0 ? idle(vm) : 0)'], ['lấy cả phần đang dùng', 'Math.min(idle(vm), missing)', 'Math.min(vm.promised, missing)'], ['máy hứa nhiều nhất bị hỏi trước', 'idle(b) - idle(a)', 'b.promised - a.promised'], ['hoà thì lấy máy sau', '[...vms].sort(', '[...vms].reverse().sort('], ['làm xáo trộn danh sách gốc', '[...vms].sort(', 'vms.sort('], ['luôn báo vừa', 'fits: missing <= 0', 'fits: true'], ['so với máy chủ trước khi lấy lại', 'fits: missing <= 0', 'fits: promised <= hostGiB']],
    dung: [['chọn máy rỗi nhất trong vòng lặp', null, `function balloon(hostGiB, vms) {
  const rows = vms.map((v) => ({ name: v.name, idle: v.promised - v.used }));
  let total = 0;
  for (const v of vms) total += v.promised;
  let now = total;
  const taken = {};
  while (now > hostGiB) {
    let best = null;
    for (const r of rows) if (r.idle > 0 && (best === null || r.idle > best.idle)) best = r;
    if (!best) break;
    const g = now - hostGiB < best.idle ? now - hostGiB : best.idle;
    taken[best.name] = g;
    now -= g;
    best.idle = 0;
  }
  return { fits: now <= hostGiB, taken, promised: total };
}`]],
    goi: [['Keep one number: how many GiB are still missing.', 'Giữ một con số: còn thiếu bao nhiêu GiB.'], ['What a VM gives is the smaller of two amounts.', 'Phần một máy ảo trả lại là số nhỏ hơn trong hai số.']],
    loi: [['Taking memory that is in use: the guest would have to swap at once.', 'Lấy cả bộ nhớ đang dùng: guest sẽ phải swap ngay.'], ['Taking everything that is idle although nothing is missing: the guest loses its file cache.', 'Lấy hết phần rỗi dù không thiếu gì: guest mất cache tệp của nó.']],
    gt: ['Promising more than there is works because the guests are rarely busy at the same time. If the balloons are not enough, the host has to swap, or a VM must move to another machine.', 'Hứa nhiều hơn mình có vẫn ổn vì các guest hiếm khi bận cùng lúc. Bơm bóng không đủ thì máy chủ phải swap, hoặc một máy ảo phải chuyển sang máy khác.'], kn: ['overcommit', 'ballooning'],
  }),
  ham({
    ten: ['Live migration that slows the guest down', 'Di trú trực tiếp có hãm guest'], kho: 'HARD', phut: 35,
    mo: [`<p><b>A simplified model:</b> a real hypervisor takes CPU time away from the guest step by step, so the writing speed does not drop by exactly half. When the rounds run out it may also force a stop and copy the rest instead of giving up.</p><p>Pre-copy in rounds. Round 1 sends the whole memory. Before each round look at the amount ${c('todo')} (MiB) that has to be sent; it takes ${c('todo / link')} seconds.</p><ol><li>If that is at most ${c('stopMs')} milliseconds, the VM is paused, the rest is sent, and the migration has succeeded in this round.</li><li>Otherwise the round is sent while the VM runs. Meanwhile the guest writes ${c('dirty × seconds')} MiB, but never more than its whole memory: that is the ${c('todo')} of the next round.</li><li>If the next ${c('todo')} is <b>more than half</b> of the present one, the hypervisor slows the guest: ${c('dirty')} is halved, beginning with the next round.</li></ol><p>After ${c('maxRounds')} rounds without success it gives up. Write ${c('migrate({ mem, link, dirty, stopMs, maxRounds })')} and return ${c('{ ok, rounds, slowed, sent, pauseMs }')}: success or not, the rounds used, how often the guest was slowed, the MiB sent (on success with the last part), and the pause in milliseconds rounded to a whole number (${c('null')} without success).</p>`,
      `<p><b>Mô hình đơn giản hoá:</b> hypervisor thật bớt dần thời gian CPU của guest, nên tốc độ ghi không giảm đúng một nửa. Hết số vòng, nó cũng có thể buộc dừng máy để chép nốt thay vì bỏ cuộc.</p><p>Chép trước (pre-copy) theo từng vòng. Vòng 1 gửi toàn bộ bộ nhớ. Trước mỗi vòng, xem lượng ${c('todo')} (MiB) phải gửi; gửi hết mất ${c('todo / link')} giây.</p><ol><li>Nếu không quá ${c('stopMs')} mili giây thì máy ảo bị dừng, phần còn lại được gửi, và việc di trú thành công ngay ở vòng này.</li><li>Nếu không, vòng này được gửi trong lúc máy ảo vẫn chạy. Trong thời gian đó guest ghi ${c('dirty × số giây')} MiB, nhưng không bao giờ nhiều hơn toàn bộ bộ nhớ của nó: đó là ${c('todo')} của vòng sau.</li><li>Nếu ${c('todo')} của vòng sau <b>lớn hơn một nửa</b> của vòng hiện tại thì hypervisor hãm guest: ${c('dirty')} giảm một nửa, bắt đầu từ vòng sau.</li></ol><p>Hết ${c('maxRounds')} vòng mà chưa thành công thì bỏ cuộc. Viết ${c('migrate({ mem, link, dirty, stopMs, maxRounds })')}, trả ${c('{ ok, rounds, slowed, sent, pauseMs }')}: có thành công không, số vòng đã dùng, số lần hãm guest, số MiB đã gửi (thành công thì gồm cả phần cuối), và thời gian dừng tính bằng mili giây làm tròn tới số nguyên (${c('null')} nếu không thành công).</p>`],
    dau: `function migrate({ mem, link, dirty, stopMs, maxRounds }) {
  // TODO: this pauses the VM for the whole copy
  return { ok: true, rounds: 1, slowed: 0, sent: mem, pauseMs: Math.round((mem / link) * 1000) };
}
`,
    giai: `function migrate({ mem, link, dirty, stopMs, maxRounds }) {
  let todo = mem, sent = 0, slowed = 0;
  for (let round = 1; round <= maxRounds; round++) {
    const seconds = todo / link;
    sent += todo;
    if (seconds * 1000 <= stopMs) return { ok: true, rounds: round, slowed, sent, pauseMs: Math.round(seconds * 1000) };
    const next = Math.min(mem, dirty * seconds);     // written while we were sending
    if (next > todo / 2) {                           // shrinks too slowly
      dirty /= 2;
      slowed += 1;
    }
    todo = next;
  }
  return { ok: false, rounds: maxRounds, slowed, sent, pauseMs: null };
}
`,
    ca: [['migrate({ mem: 8192, link: 1024, dirty: 256, stopMs: 100, maxRounds: 30 })', ['A calm web server', 'Một máy chủ web yên ả']], ['migrate({ mem: 8192, link: 1024, dirty: 1024, stopMs: 100, maxRounds: 30 })', ['It writes as fast as the link: slow it down', 'Ghi nhanh bằng đường truyền: phải hãm lại']], ['migrate({ mem: 8192, link: 1024, dirty: 4096, stopMs: 100, maxRounds: 3 })', ['Not enough rounds', 'Không đủ số vòng']], ['migrate({ mem: 4096, link: 1024, dirty: 512, stopMs: 250, maxRounds: 30 })', ['Exactly half, and exactly the allowed pause', 'Đúng một nửa, và đúng mức dừng cho phép']], ['migrate({ mem: 64, link: 1024, dirty: 5000, stopMs: 100, maxRounds: 5 })'], ['migrate({ mem: 1024, link: 1024, dirty: 3072, stopMs: 200, maxRounds: 30 })'], ['migrate({ mem: 1024, link: 1024, dirty: 256, stopMs: 250, maxRounds: 2 })']], an: 3,
    sai: [['đúng một nửa cũng hãm', 'next > todo / 2', 'next >= todo / 2'], ['đúng mức cho phép mà chưa dừng', 'seconds * 1000 <= stopMs', 'seconds * 1000 < stopMs'], ['ghi được nhiều hơn cả bộ nhớ', 'Math.min(mem, dirty * seconds)', 'dirty * seconds'], ['không bao giờ hãm', 'next > todo / 2', 'false'], ['hãm có hiệu lực ngay vòng này', '    todo = next;', '    todo = next > todo / 2 ? next / 2 : next;'], ['quên phần cuối trong tổng đã gửi', 'slowed, sent, pauseMs: Math.round', 'slowed, sent: sent - todo, pauseMs: Math.round'], ['thiếu một vòng', 'round <= maxRounds', 'round < maxRounds'], ['chỉ hãm một lần', 'if (next > todo / 2) {', 'if (next > todo / 2 && slowed === 0) {'], ['bỏ cuộc vẫn báo thời gian dừng', 'pauseMs: null', 'pauseMs: Math.round((todo / link) * 1000)']],
    dung: [['đệ quy theo vòng', null, `function migrate({ mem, link, dirty, stopMs, maxRounds }) {
  const go = (n, todo, rate, sent, slowed) => {
    if (n > maxRounds) return { ok: false, pauseMs: null, sent, slowed, rounds: maxRounds };
    const ms = (todo * 1000) / link;
    if (ms <= stopMs) return { ok: true, pauseMs: Math.round(ms), sent: sent + todo, slowed, rounds: n };
    let next = (rate * todo) / link;
    if (next > mem) next = mem;
    const brake = next * 2 > todo;
    return go(n + 1, next, brake ? rate / 2 : rate, sent + todo, slowed + (brake ? 1 : 0));
  };
  return go(1, mem, dirty, 0, 0);
}`]],
    goi: [['Three variables change from round to round: what is left to send, the total, and the writing speed.', 'Ba biến đổi qua từng vòng: phần còn phải gửi, tổng đã gửi, và tốc độ ghi.'], ['Compare the next amount with the present one before you overwrite it.', 'So lượng của vòng sau với vòng này trước khi ghi đè lên nó.']],
    loi: [['Pausing the VM at the beginning: correct, but the users wait for the whole copy.', 'Dừng máy ảo ngay từ đầu: vẫn đúng, nhưng người dùng phải chờ hết cả lượt chép.'], ['Hoping that more rounds help when the guest writes faster than the link sends.', 'Mong thêm vòng sẽ xong khi guest ghi nhanh hơn đường truyền gửi.']],
    gt: ['The users notice only the pause, here about a tenth of a second or less. The price is paid elsewhere: some memory crosses the link more than once, and a busy guest gets slower for a while.', 'Người dùng chỉ thấy lúc dừng, ở đây khoảng một phần mười giây hoặc ít hơn. Cái giá trả ở chỗ khác: một phần bộ nhớ phải gửi nhiều lần, và guest đang bận thì chậm đi một lúc.'], kn: ['live migration', 'pre-copy', 'dirty rate'],
  }),
]);
