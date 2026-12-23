/** OSG202 · N1.A — Ảo hoá và đám mây: cờ ngắt ảo, thiết bị giả lập, virtio, KVM · chạy thẳng hay phải dịch (bảng) · đường đi của một lần ghi đĩa · trap-and-emulate có ngắt chờ · dịch nhị phân với cache. */
import { tn, bang, thuTu, ham, modun, c } from './_bai.mjs';
const LAN = ['direct execution', 'binary translation'];
/** [đoạn mã đang chạy, kernel ảo?, tắt được ngắt hoặc làm I/O?, real mode?] — cần dịch khi có ít nhất một điều đúng */
const MA = [['a database sorts rows · cơ sở dữ liệu đang sắp hàng', 0, 0, 0], ['the guest kernel handles a page fault · kernel guest xử lý lỗi trang', 1, 1, 0], ['the 16-bit boot loader of the guest · bộ nạp khởi động 16 bit của guest', 0, 0, 1], ['a compiler parses a source file · trình biên dịch phân tích tệp mã nguồn', 0, 0, 0], ['a user program with I/O privilege writes to a port · chương trình người dùng có quyền I/O ghi ra cổng', 0, 1, 0], ['a browser draws a page · trình duyệt vẽ trang', 0, 0, 0]];

export default modun('osg202-slide-osg7-1', '15.1 Virtualization: hypervisors, translation, virtual devices', [
  tn({
    ten: ['Inside the hypervisor: five why-questions', 'Bên trong hypervisor: năm câu hỏi vì sao'], kho: 'EASY', phut: 12,
    mo: ['Each question is about one figure of the chapter.', 'Mỗi câu hỏi ứng với một hình trong chương.'],
    cau: [
      [`Under trap-and-emulate a guest kernel executes ${c('CLI')} (disable interrupts). What happens to the interrupt flag of the real CPU?`, `Với trap-and-emulate, kernel của guest chạy ${c('CLI')} (tắt ngắt). Cờ ngắt của CPU thật thay đổi thế nào?`,
        [['It stays on; only the virtual flag of this VM changes', 'Vẫn bật; chỉ cờ ảo của máy ảo này đổi'], ['It is switched off until the guest executes STI again', 'Bị tắt tới khi guest chạy STI'], ['It is switched off, but only for the current time slice', 'Bị tắt, nhưng chỉ trong lát thời gian hiện tại'], ['It stays on, and the guest gets an error message', 'Vẫn bật, và guest nhận thông báo lỗi']],
        ['The hypervisor edits the record it keeps for this VM. The timer still interrupts the real CPU, so no guest can keep the machine for itself.', 'Hypervisor chỉ sửa bản ghi nó giữ cho máy ảo này. Bộ định thời vẫn ngắt được CPU thật, nên không guest nào chiếm luôn được máy.']],
      ['Why did the first VMware Workstation imitate a common old network card and not a new, fast one?', 'Vì sao VMware Workstation đời đầu giả lập một card mạng cũ, phổ biến chứ không phải loại mới, nhanh?',
        [['Every guest OS already had a driver for it', 'Hệ điều hành guest nào cũng có sẵn trình điều khiển cho nó'], ['Its real chip was built into every host machine', 'Con chip thật của nó có sẵn trong mọi máy chủ'], ['Old cards can be imitated without any trap', 'Card cũ thì giả lập được mà không cần trap nào'], ['New cards were protected by licences', 'Card mới bị bản quyền bảo vệ']],
        ['The guest should run without changes, so it must find hardware it knows. The price is speed: every access to a register of the card traps.', 'Guest phải chạy được mà không cần sửa, nên nó phải gặp phần cứng nó quen. Cái giá là tốc độ: mỗi lần chạm vào thanh ghi của card là một lần trap.']],
      ['Before nested page tables, the hypervisor kept shadow page tables. Which cost did the new hardware remove?', 'Trước khi có bảng trang lồng, hypervisor phải giữ bảng trang bóng (shadow). Phần cứng mới bỏ được chi phí nào?',
        [['A trap each time the guest changes its page tables', 'Một lần trap mỗi khi guest sửa bảng trang của nó'], ['The reads of the page tables after a TLB miss', 'Các lần đọc bảng trang sau khi trượt TLB'], ['The memory that the guest page tables need', 'Phần bộ nhớ mà bảng trang của guest cần'], ['The switch from user mode to the guest kernel', 'Bước chuyển từ chế độ người dùng sang kernel của guest']],
        ['The guest now edits its tables freely and the MMU combines both sets. A TLB miss even became dearer, because two sets have to be walked.', 'Giờ guest tự do sửa bảng của mình và MMU ghép hai bộ bảng lại. Trượt TLB thậm chí còn đắt hơn, vì phải đi qua cả hai bộ.']],
      ['A guest sends 100 network packets. Why is a virtio device so much faster than an emulated old card?', 'Guest gửi 100 gói tin. Vì sao thiết bị virtio nhanh hơn nhiều so với card cũ được giả lập?',
        [['Many requests go into shared memory, with one notification', 'Nhiều yêu cầu đặt vào bộ nhớ chung, chỉ báo một lần'], ['virtio packets reach the real card without passing the hypervisor', 'Gói tin virtio tới thẳng card thật, không qua hypervisor'], ['virtio sends the packets over a faster cable', 'virtio gửi gói tin qua dây cáp nhanh hơn'], ['The guest does not need a driver for virtio', 'Guest không cần trình điều khiển cho virtio']],
        ['An emulated card needs several trapped register accesses for each packet. The virtio driver knows that it runs in a VM and collects the requests in a ring.', 'Card giả lập cần vài lần truy cập thanh ghi bị trap cho mỗi gói. Trình điều khiển virtio biết mình đang ở trong máy ảo nên gom các yêu cầu vào một vòng đệm.']],
      ['A Linux server runs three virtual machines with KVM and QEMU. What do you find in the process list of the server?', 'Một máy chủ Linux chạy ba máy ảo bằng KVM và QEMU. Trong danh sách tiến trình của máy chủ có gì?',
        [['Three QEMU processes, one for each VM', 'Ba tiến trình QEMU, mỗi máy ảo một cái'], ['All processes that run inside the three VMs', 'Mọi tiến trình đang chạy bên trong ba máy ảo'], ['Nothing, because the VMs run below the kernel', 'Không có gì, vì các máy ảo chạy bên dưới kernel'], ['One process called hypervisor for all of them', 'Một tiến trình tên hypervisor cho tất cả']],
        ['With KVM the Linux kernel itself is the hypervisor. A VM is an ordinary process whose threads are the virtual CPUs; the processes inside belong to another kernel.', 'Với KVM, chính kernel Linux là hypervisor. Một máy ảo là một tiến trình bình thường, các luồng của nó là CPU ảo; tiến trình bên trong thuộc về một kernel khác.']],
    ],
    goi: [['Separate what the guest believes from what the real machine does.', 'Tách điều guest tin khỏi điều máy thật làm.'], ['Count the traps: fewer crossings mean more speed.', 'Đếm số lần trap: ít lần băng qua thì nhanh hơn.']],
    loi: [['Believing that a VM may switch off the interrupts of the real machine.', 'Tin rằng máy ảo tắt được ngắt của máy thật.'], ['Explaining virtio with faster hardware: it is a better agreement between two programs.', 'Giải thích virtio bằng phần cứng nhanh hơn: thật ra nó là cách thoả thuận tốt hơn giữa hai chương trình.']], kn: ['trap-and-emulate', 'nested paging', 'virtio', 'KVM'],
  }),
  bang({
    ten: ['Green lane or X-ray? The decision of the monitor', 'Đi thẳng hay qua máy soi? Quyết định của bộ giám sát'], kho: 'EASY', phut: 8,
    mo: ['An x86 CPU without hardware support for virtualization. The monitor of VMware must translate the code when the virtual machine runs in kernel mode, or can disable interrupts and issue I/O instructions, or runs in real mode. Everything else runs directly.', 'CPU x86 chưa có hỗ trợ ảo hoá bằng phần cứng. Bộ giám sát của VMware phải dịch code khi máy ảo đang ở kernel mode, hoặc tắt được ngắt và ra lệnh I/O, hoặc đang ở real mode. Mọi thứ còn lại thì chạy thẳng.'],
    hoi: ['Which way does this code take?', 'Đoạn code này đi đường nào?'], cot: [['m', 'what the guest is doing'], ['d', 'way', LAN]],
    hang: MA.map(([m, ...dk]) => ({ m, d: LAN[dk.some(Boolean) ? 1 : 0] })), dien: ['d'],
    giai: ['Ordinary programs cannot hurt the monitor, so they run at full speed. That is most of the work of a VM. The fifth line is the trap: a user program, but with the right to use I/O instructions.', 'Chương trình thường không hại được bộ giám sát nên chạy hết tốc lực, mà đó là phần lớn công việc của máy ảo. Dòng năm là chỗ dễ nhầm: chương trình người dùng, nhưng có quyền dùng lệnh I/O.'],
    goi: [['Check the three conditions one after the other; one is enough.', 'Kiểm lần lượt ba điều kiện; đúng một điều là đủ.'], ['In which mode does a PC start?', 'PC khởi động ở chế độ nào?']],
    loi: [['Translating all code of the guest: then everything would be slow.', 'Dịch mọi code của guest: thế thì cái gì cũng chậm.'], ['Deciding by the program name instead of by its rights.', 'Quyết định theo tên chương trình thay vì theo quyền của nó.']], kn: ['direct execution', 'binary translation'],
  }),
  thuTu({
    ten: ['One disk write, two worlds', 'Một lần ghi đĩa, hai thế giới'], kho: 'MEDIUM', phut: 10,
    mo: ['VMware Workstation runs on an ordinary host OS. The virtual disk is a file of the host. The guest writes one block.', 'VMware Workstation chạy trên một hệ điều hành chủ bình thường. Đĩa ảo là một tệp của máy chủ. Guest ghi một khối.'], hoi: ['Order the steps.', 'Xếp thứ tự các bước.'],
    buoc: [['The guest kernel executes an I/O instruction for its virtual disk', 'Kernel của guest chạy một lệnh I/O cho đĩa ảo'], ['The monitor (VMM) catches the instruction', 'Bộ giám sát (VMM) bắt được lệnh đó'], ['First world switch: the driver brings the CPU back to the host OS', 'Chuyển thế giới lần một: driver đưa CPU về hệ điều hành chủ'], ['The VMX process writes to the file with an ordinary system call', 'Tiến trình VMX ghi vào tệp bằng một lời gọi hệ thống bình thường'], ['Second world switch: the driver brings the CPU back to the monitor', 'Chuyển thế giới lần hai: driver đưa CPU về bộ giám sát'], ['The guest gets a virtual interrupt: the write is done', 'Guest nhận một ngắt ảo: đã ghi xong']],
    giai: ['The monitor cannot call the host OS directly, because it runs with its own address space and tables. Two world switches per I/O are the price for using the drivers of the host. ESX has no host OS and does not need them.', 'Bộ giám sát không gọi thẳng hệ điều hành chủ được vì nó có không gian địa chỉ và các bảng riêng. Hai lần chuyển thế giới cho mỗi I/O là cái giá để dùng được trình điều khiển của máy chủ. ESX không có hệ điều hành chủ nên không cần các bước này.'],
    goi: [['Who is able to write to a file of the host?', 'Ai ghi được vào tệp của máy chủ?'], ['Every way out needs a way back.', 'Có đường ra thì phải có đường về.']],
    loi: [['Letting the monitor write the file itself.', 'Cho bộ giám sát tự ghi tệp.'], ['Mixing up a world switch and a context switch: the world switch exchanges the kernel part as well.', 'Lẫn chuyển thế giới với chuyển ngữ cảnh: chuyển thế giới đổi luôn cả phần kernel.']], kn: ['hosted architecture', 'world switch', 'VMX'],
  }),
  ham({
    ten: ['Binary translation with a cache', 'Dịch nhị phân có cache'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>The monitor translates the code of a guest kernel block by block. An instruction is sensitive when its <b>first word</b> is ${c('CLI')}, ${c('STI')}, ${c('PUSHF')} or ${c('POPF')}; it becomes ${c('"CALL emulate_CLI"')} and so on. All other instructions are copied. A block is translated only the first time it is run; after that the copy from the cache is used.</p><p>Write ${c('runBlocks(blocks, trace)')}. ${c('blocks')} maps an address to a list of instructions, ${c('trace')} is the list of addresses in the order in which they run. Return ${c('{ cache, translations, monitorCalls, direct }')}: the translated blocks by address, the number of translations, and how many executed instructions were calls into the monitor or ran directly.</p>`,
      `<p>Bộ giám sát dịch code của kernel guest theo từng khối. Một lệnh là nhạy cảm khi <b>từ đầu tiên</b> của nó là ${c('CLI')}, ${c('STI')}, ${c('PUSHF')} hoặc ${c('POPF')}; nó được đổi thành ${c('"CALL emulate_CLI"')}, tương tự với các lệnh kia. Mọi lệnh khác được chép nguyên. Mỗi khối chỉ được dịch ở lần chạy đầu; sau đó dùng bản trong cache.</p><p>Viết ${c('runBlocks(blocks, trace)')}. ${c('blocks')} ánh xạ địa chỉ tới danh sách lệnh, ${c('trace')} là danh sách địa chỉ theo thứ tự chạy. Trả ${c('{ cache, translations, monitorCalls, direct }')}: các khối đã dịch theo địa chỉ, số lần dịch, và trong các lệnh đã chạy có bao nhiêu lệnh gọi vào bộ giám sát, bao nhiêu lệnh chạy thẳng.</p>`],
    dau: `function runBlocks(blocks, trace) {
  const cache = {};
  let translations = 0, monitorCalls = 0, direct = 0;
  for (const address of trace) {
    cache[address] = blocks[address];   // TODO: nothing is translated, and the cache is never used
    translations += 1;
    direct += blocks[address].length;
  }
  return { cache, translations, monitorCalls, direct };
}
`,
    giai: `const SENSITIVE = ['CLI', 'STI', 'PUSHF', 'POPF'];
const word = (instruction) => instruction.split(' ')[0];

function runBlocks(blocks, trace) {
  const cache = {};
  let translations = 0, monitorCalls = 0, direct = 0;
  for (const address of trace) {
    if (!cache[address]) {                                   // paid once per block
      cache[address] = blocks[address].map((i) => (SENSITIVE.includes(word(i)) ? 'CALL emulate_' + word(i) : i));
      translations += 1;
    }
    for (const instruction of cache[address]) {              // paid at every run
      if (instruction.startsWith('CALL emulate_')) monitorCalls += 1;
      else direct += 1;
    }
  }
  return { cache, translations, monitorCalls, direct };
}
`,
    ca: [["runBlocks({ k1: ['PUSHF', 'CLI', 'ADD r1,1', 'POPF'] }, ['k1'])", ['A critical section of the guest kernel', 'Một đoạn găng của kernel guest']], ["runBlocks({ k1: ['CLI', 'ADD r1,1', 'STI'], k2: ['MOV r1,0', 'JMP k1'] }, ['k2', 'k1', 'k1', 'k1'])", ['A loop: one translation, three runs', 'Vòng lặp: dịch một lần, chạy ba lần']], ["runBlocks({ a: ['POP r1', 'MOV STI,r2', 'CLIP r3'] }, ['a'])", ['Names that only look dangerous', 'Tên chỉ trông có vẻ nguy hiểm']], ["runBlocks({ a: ['STI'], b: ['CLI'] }, ['a'])", ['A block that is never run', 'Khối không bao giờ chạy']], ["runBlocks({ a: ['STI 0'], b: ['ADD r1,r1', 'POPF 1'] }, ['a', 'b', 'a', 'b'])"], ["runBlocks({ a: ['CLI'] }, [])"]], an: 3,
    sai: [['dịch lại mỗi lần chạy', 'if (!cache[address]) {', 'if (true) {'], ['tìm chữ ở bất kỳ đâu', 'SENSITIVE.includes(word(i))', 'SENSITIVE.some((s) => i.includes(s))'], ['quên POPF', "'PUSHF', 'POPF']", "'PUSHF']"], ['chỉ đếm ở lần dịch', '      translations += 1;\n    }', '      translations += 1;\n    } else continue;'], ['dịch sẵn mọi khối', '  for (const address of trace) {', '  for (const address of Object.keys(blocks)) if (!trace.includes(address)) { cache[address] = blocks[address]; translations += 1; }\n  for (const address of trace) {'], ['phải khớp cả dòng', 'SENSITIVE.includes(word(i))', 'SENSITIVE.includes(i)']],
    dung: [['Map và biểu thức chính quy', null, `function runBlocks(blocks, trace) {
  const done = new Map();
  let m = 0, d = 0;
  trace.forEach((a) => {
    if (!done.has(a)) done.set(a, blocks[a].map((x) => x.replace(/^(CLI|STI|PUSHF|POPF)( .*)?$/, 'CALL emulate_$1')));
    const calls = done.get(a).filter((x) => /^CALL emulate_/.test(x)).length;
    m += calls;
    d += blocks[a].length - calls;
  });
  return { translations: done.size, monitorCalls: m, direct: d, cache: Object.fromEntries(done) };
}`]],
    goi: [['Two different things are counted: work per block and work per run.', 'Có hai thứ khác nhau cần đếm: việc tính theo khối và việc tính theo lần chạy.'], ['Take the first word of the instruction before you compare.', 'Lấy từ đầu tiên của lệnh rồi mới so sánh.']],
    loi: [['Searching for the letters anywhere in the line: MOV STI,r2 is harmless in this toy language.', 'Tìm chữ ở bất kỳ đâu trong dòng: trong ngôn ngữ đồ chơi này, MOV STI,r2 là lệnh vô hại.'], ['Translating all blocks in advance: most kernel code never runs.', 'Dịch sẵn mọi khối: phần lớn code kernel không bao giờ chạy tới.']],
    gt: ['A loop pays for the translation once and then runs almost at full speed. The dangerous instruction never reaches the CPU, so it does not matter that the old x86 did not trap on POPF.', 'Vòng lặp chỉ trả công dịch một lần rồi chạy gần hết tốc lực. Lệnh nguy hiểm không bao giờ tới được CPU, nên việc x86 cũ không trap ở POPF không còn quan trọng.'], kn: ['binary translation', 'translation cache'],
  }),
  ham({
    ten: ['Trap-and-emulate: the guest switches off its own interrupts', 'Trap-and-emulate: guest tắt ngắt của chính nó'], kho: 'HARD', phut: 30,
    mo: [`<p>Play the hypervisor for one virtual CPU. It keeps the <b>virtual</b> interrupt flag (at the beginning ${c('1')} = on) and the stack of the guest. ${c('events')} is a list of texts:</p><ul><li>${c('"CLI"')} sets the virtual flag to 0, ${c('"STI"')} to 1;</li><li>${c('"PUSHF"')} pushes the virtual flag on the stack, ${c('"POPF"')} takes the top value off and makes it the flag;</li><li>${c('"TIMER"')}: a real interrupt for this guest. When the virtual flag is 1 it is delivered at once, otherwise it waits. As soon as the flag becomes 1 again, all waiting interrupts are delivered;</li><li>anything else runs directly on the CPU.</li></ul><p>Assume a CPU that keeps the rule of Popek and Goldberg: all four instructions CLI, STI, PUSHF and POPF trap (the old x86 did not: PUSHF and POPF were silent). Write ${c('virtualCpu(events)')} and return ${c('{ flag, traps, delivered, waiting }')}: the flag at the end, the number of traps, and the interrupts delivered and still waiting. POPF is never used with an empty stack.</p>`,
      `<p>Hãy đóng vai hypervisor cho một CPU ảo. Nó giữ cờ ngắt <b>ảo</b> (lúc đầu là ${c('1')} = bật) và ngăn xếp của guest. ${c('events')} là danh sách chuỗi:</p><ul><li>${c('"CLI"')} đặt cờ ảo thành 0, ${c('"STI"')} thành 1;</li><li>${c('"PUSHF"')} đẩy cờ ảo vào ngăn xếp, ${c('"POPF"')} lấy giá trị trên cùng ra làm cờ;</li><li>${c('"TIMER"')}: một ngắt thật dành cho guest này. Cờ ảo đang là 1 thì giao ngay, không thì cho chờ. Hễ cờ trở lại 1 là giao hết các ngắt đang chờ;</li><li>mọi thứ khác chạy thẳng trên CPU.</li></ul><p>Giả sử CPU giữ đúng luật Popek và Goldberg: cả bốn lệnh CLI, STI, PUSHF, POPF đều gây trap (x86 cũ thì không: PUSHF và POPF im lặng). Viết ${c('virtualCpu(events)')}, trả ${c('{ flag, traps, delivered, waiting }')}: cờ lúc cuối, số lần trap, số ngắt đã giao và số ngắt còn chờ. Không bao giờ gặp POPF khi ngăn xếp rỗng.</p>`],
    dau: `function virtualCpu(events) {
  let flag = 1, traps = 0, delivered = 0, waiting = 0;
  for (const event of events) {
    if (event === 'CLI') { flag = 0; traps += 1; }
    if (event === 'STI') { flag = 1; traps += 1; }
    if (event === 'TIMER') delivered += 1;
    // TODO: PUSHF, POPF, and interrupts that have to wait
  }
  return { flag, traps, delivered, waiting };
}
`,
    giai: `function virtualCpu(events) {
  let flag = 1, traps = 0, delivered = 0, waiting = 0;
  const stack = [];
  for (const event of events) {
    if (event === 'TIMER') {
      waiting += 1;                       // the real CPU was interrupted; the guest may not know it yet
    } else if (event === 'CLI' || event === 'STI' || event === 'PUSHF' || event === 'POPF') {
      traps += 1;
      if (event === 'CLI') flag = 0;
      if (event === 'STI') flag = 1;
      if (event === 'PUSHF') stack.push(flag);
      if (event === 'POPF') flag = stack.pop();
    }
    if (flag === 1) {                     // the same rule after every event
      delivered += waiting;
      waiting = 0;
    }
  }
  return { flag, traps, delivered, waiting };
}
`,
    ca: [["virtualCpu(['TIMER', 'CLI', 'TIMER', 'TIMER', 'ADD', 'STI'])", ['Two interrupts have to wait', 'Hai ngắt phải chờ']], ["virtualCpu(['PUSHF', 'CLI', 'TIMER', 'POPF'])", ['The pattern of every critical section', 'Khuôn của mọi đoạn găng']], ["virtualCpu(['CLI', 'PUSHF', 'STI', 'POPF', 'TIMER'])", ['POPF switches the interrupts off again', 'POPF tắt ngắt trở lại']], ["virtualCpu(['CLI', 'PUSHF', 'CLI', 'POPF', 'TIMER', 'STI', 'TIMER'])", ['A critical section inside another one', 'Đoạn găng nằm trong đoạn găng khác']], ["virtualCpu(['ADD', 'MOV', 'ADD'])"], ["virtualCpu(['PUSHF', 'CLI', 'PUSHF', 'POPF', 'TIMER', 'POPF', 'CLI'])"], ["virtualCpu(['PUSHF', 'CLI', 'PUSHF', 'CLI', 'POPF', 'TIMER', 'POPF'])", ['The value pushed last comes off first', 'Giá trị đẩy vào sau cùng được lấy ra trước']], ["virtualCpu(['PUSHF', 'TIMER', 'CLI', 'TIMER'])", ['PUSHF does not change the flag', 'PUSHF không làm đổi cờ']], ['virtualCpu([])']], an: 6,
    sai: [['hàng đợi thay ngăn xếp', 'stack.pop();', 'stack.shift();'], ['PUSHF tắt luôn cờ', 'stack.push(flag);', '{ stack.push(flag); flag = 0; }'], ['ngắt đến lúc tắt thì mất', 'waiting += 1;                       //', 'if (flag === 1) waiting += 1;  //'], ['POPF luôn bật cờ', 'flag = stack.pop();', '{ stack.pop(); flag = 1; }'], ['POPF bị bỏ qua như x86 cũ', "if (event === 'POPF') flag = stack.pop();", ''], ['PUSHF lộ cờ thật', 'stack.push(flag);', 'stack.push(1);'], ['chỉ STI mới giao ngắt chờ', 'if (flag === 1) {   ', "if (flag === 1 && event !== 'POPF') {   "], ['lệnh thường cũng tính là trap', 'waiting = 0;\n    }', 'waiting = 0;\n    }\n    if (event === "ADD") traps += 1;'], ['PUSHF không tính trap', 'traps += 1;\n', "if (event !== 'PUSHF') traps += 1;\n"]],
    dung: [['switch và hàm giao ngắt', null, `function virtualCpu(events) {
  const vm = { flag: 1, traps: 0, delivered: 0, waiting: 0 };
  let saved = [];
  const set = (v) => { vm.flag = v; if (v) { vm.delivered += vm.waiting; vm.waiting = 0; } };
  events.forEach((e) => {
    switch (e) {
      case 'CLI': vm.traps++; set(0); break;
      case 'STI': vm.traps++; set(1); break;
      case 'PUSHF': vm.traps++; saved = [vm.flag, ...saved]; break;
      case 'POPF': { vm.traps++; const [top, ...rest] = saved; saved = rest; set(top); break; }
      case 'TIMER': if (vm.flag) vm.delivered++; else vm.waiting++; break;
      default:
    }
  });
  return vm;
}`]],
    goi: [['There are two ways to switch the flag on again. Do both deliver the waiting interrupts?', 'Có hai cách bật cờ trở lại. Cả hai có giao các ngắt đang chờ không?'], ['Take a list for the stack: critical sections can be nested.', 'Dùng một danh sách làm ngăn xếp: các đoạn găng có thể lồng nhau.']],
    loi: [['Throwing away an interrupt that comes at the wrong moment: the guest would wait forever for its disk.', 'Vứt ngắt đến không đúng lúc: guest sẽ chờ đĩa của nó mãi mãi.'], ['Setting the flag to 1 at POPF: inside a nested section it must stay 0.', 'Đặt cờ thành 1 khi gặp POPF: trong đoạn găng lồng nhau nó phải giữ là 0.']],
    gt: ['The guest believes that it has switched off the interrupts of a machine, and from its point of view this is true. The hypervisor never lost control. On the old x86 POPF did not trap, and exactly this flag got lost.', 'Guest tin rằng nó đã tắt ngắt của một cỗ máy, và từ góc nhìn của nó thì đúng là vậy. Hypervisor không lúc nào mất quyền kiểm soát. Ở x86 cũ, POPF không trap, và chính cái cờ này bị mất.'], kn: ['trap-and-emulate', 'virtual interrupt flag'],
  }),
]);
