/** OSG202 ⭐ CS.2 — file descriptor trong backend: chuyển hướng, pipe, EMFILE, fsync · số fd nhỏ nhất còn trống (mô phỏng) · nối stdout/stderr theo thứ tự chuyển hướng. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const LENH = [['a = open("a.txt")', 'open'], ['b = open("b.txt")', 'open'], ['s = socket()', 'open'], ['close(b)', 'close', 'b'], ['p = dup(a)', 'open'], ['close(0)', 'close', 0], ['q = open("q.txt")', 'open'], ['r = open("r.txt")', 'open']];
const HANG = (() => {
  const mo = new Set([0, 1, 2]), ten = {}, ra = [];
  for (const [l, loai, x] of LENH) {
    if (loai === 'close') { mo.delete(typeof x === 'number' ? x : ten[x]); ra.push([l, null]); continue; }
    let n = 0; while (mo.has(n)) n++;
    mo.add(n); ten[l[0]] = n; ra.push([l, n]);
  }
  return ra;
})();
export default modun('osg202-cs2-on', '14.2 Practice: descriptor numbers, redirection, leaks', [
  tn({
    ten: ['Descriptors in daily work: five cases', 'Descriptor trong việc hằng ngày: năm ca'], kho: 'MEDIUM', phut: 12,
    mo: ['Each answer follows from the picture "table of numbers → open file".', 'Mỗi câu trả lời đều suy ra từ hình "bảng số → tệp đang mở".'],
    cau: [
      [`Cron runs ${c('backup.sh 2>&1 > backup.log')}. The error messages still arrive by e-mail. Why?`, `Cron chạy ${c('backup.sh 2>&1 > backup.log')}. Thông báo lỗi vẫn tới qua email. Vì sao?`,
        [['2 was pointed at the old target of 1, before 1 was moved', 'Số 2 trỏ vào đích cũ của 1, trước khi 1 được dời'], ['Cron ignores redirections in its commands', 'Cron bỏ qua các chuyển hướng trong lệnh'], ['Error messages cannot be written to a file', 'Thông báo lỗi không ghi vào tệp được'], ['backup.log was not writable for the user under which cron runs', 'cron chạy dưới một người dùng không ghi được vào backup.log']],
        ['Redirections are done from left to right, and 2>&1 copies the present target of 1. Write > backup.log 2>&1.', 'Chuyển hướng làm từ trái sang phải, và 2>&1 chép đích hiện tại của 1. Hãy viết > backup.log 2>&1.']],
      ['A parent creates a pipe, forks a child that writes into it, and reads until end of file. The child has ended, but the parent waits forever. What was forgotten?', 'Tiến trình cha tạo pipe, fork con để ghi vào, rồi đọc tới hết tệp. Con đã kết thúc mà cha vẫn chờ mãi. Quên điều gì?',
        [['The parent must close its own write end', 'Cha phải đóng đầu ghi của chính nó'], ['The child must send an end-of-file character', 'Con phải gửi ký tự kết thúc tệp'], ['The parent must read faster than the child writes', 'Cha phải đọc nhanh hơn con ghi'], ['The pipe needs a name in the file system', 'Pipe cần có tên trong hệ thống tệp']],
        ['End of file comes when no write end is open any more. After the fork there are two, and one of them belongs to the reader.', 'Hết tệp chỉ xảy ra khi không còn đầu ghi nào mở. Sau fork có hai đầu ghi, và một cái nằm ở chính bên đọc.']],
      [`A Node service answers ${c('EMFILE: too many open files')} after two days. The limit is 1,024. What is the first step?`, `Dịch vụ Node báo ${c('EMFILE: too many open files')} sau hai ngày. Giới hạn là 1.024. Bước đầu tiên là gì?`,
        [['Look at /proc/PID/fd to see which kind grows', 'Xem /proc/PID/fd để biết loại nào đang tăng'], ['Raise the limit to 1,000,000 and close the ticket', 'Nâng giới hạn lên 1.000.000 rồi đóng phiếu'], ['Restart the service each night', 'Mỗi đêm khởi động lại dịch vụ'], ['Give the container more memory', 'Cấp thêm bộ nhớ cho container']],
        ['A leak passes every limit sooner or later. The targets of the links show whether files, sockets or pipes pile up, and that leads to the code.', 'Đã rò thì giới hạn nào rồi cũng vượt. Đích của các liên kết cho thấy tệp, socket hay pipe đang chất đống, từ đó lần ra đoạn code.']],
      ['Two processes write lines into one log file; each has opened it by itself. Lines overwrite each other. Which flag of open cures this?', 'Hai tiến trình cùng ghi vào một tệp log, mỗi bên tự mở. Các dòng ghi đè lên nhau. Cờ nào của open chữa được?',
        [['O_APPEND', 'O_APPEND'], ['O_TRUNC', 'O_TRUNC'], ['O_CLOEXEC', 'O_CLOEXEC'], ['O_CREAT', 'O_CREAT']],
        ['Each open has its own position, so both begin at 0. With O_APPEND every write goes to the present end of the file, as one step.', 'Mỗi lần open có vị trí riêng nên cả hai cùng bắt đầu từ 0. Với O_APPEND, mỗi lần ghi đều vào cuối tệp tại lúc đó, trong một bước.']],
      ['write() returned without an error, then the power failed. Is the text on the disk?', 'write() trả về không lỗi, rồi mất điện. Chữ đã nằm trên đĩa chưa?',
        [['Not certain: it may only have been in the page cache', 'Chưa chắc: có thể nó mới nằm trong page cache'], ['Yes, write waits for the disk', 'Rồi, write chờ đĩa xong mới trả về'], ['Yes, if the file was opened by root', 'Rồi, nếu tệp do root mở'], ['No, data is only written when the process ends', 'Chưa, dữ liệu chỉ được ghi khi tiến trình kết thúc']],
        ['Only fsync waits for the disk. It is slow, so databases collect several commits for one fsync.', 'Chỉ fsync mới chờ đĩa. Nó chậm nên cơ sở dữ liệu gom nhiều commit cho một lần fsync.']],
    ],
    goi: [['Read redirections from left to right with a pencil.', 'Cầm bút lần theo chuyển hướng từ trái sang phải.'], ['Count who holds which end of the pipe.', 'Đếm xem ai giữ đầu nào của pipe.']],
    loi: [['Raising a limit instead of finding the leak.', 'Nâng giới hạn thay vì tìm chỗ rò.'], ['Believing that close() also means "on disk".', 'Tin rằng close() cũng có nghĩa là "đã xuống đĩa".']], kn: ['redirection', 'pipe EOF', 'EMFILE', 'O_APPEND', 'fsync'],
  }),
  bang({
    ten: ['Which number does the kernel hand out?', 'Kernel phát ra số nào?'], kho: 'EASY', phut: 10,
    mo: ['The process starts with 0, 1 and 2 open. The lines run from top to bottom. Every new descriptor gets the lowest free number.', 'Tiến trình bắt đầu với 0, 1, 2 đang mở. Các dòng chạy từ trên xuống. Descriptor mới luôn nhận số nhỏ nhất còn trống.'],
    hoi: ['Fill in the new number; write - for a line that returns none.', 'Điền số mới; dòng không trả số nào thì ghi dấu -.'], cot: [['l', 'call'], ['n', 'new descriptor']],
    hang: HANG.map(([l, n]) => ({ l, n: n === null ? ['-', '−', '–'] : n })), dien: ['n'],
    giai: ['After close(b) the number 4 is free, so dup takes it. After close(0) the next open gets 0, and from then on whatever reads "standard input" reads q.txt. That is exactly how a shell builds sort < file.', 'Sau close(b) số 4 trống nên dup lấy nó. Sau close(0), lần open kế tiếp nhận số 0, và từ đó thứ gì đọc "đầu vào chuẩn" là đọc q.txt. Shell dựng lệnh sort < tệp đúng theo cách này.'],
    goi: [['Keep a list of the numbers in use and update it after each line.', 'Giữ danh sách các số đang dùng và cập nhật sau mỗi dòng.'], ['Files, sockets and copies share one table.', 'Tệp, socket và bản sao dùng chung một bảng.']],
    loi: [['Continuing with the highest number + 1.', 'Lấy số lớn nhất cộng 1.'], ['Giving sockets numbers of their own.', 'Cho socket một dãy số riêng.']], kn: ['lowest free descriptor', 'dup'],
  }),
  ham({
    ten: ['Where do stdout and stderr go?', 'stdout và stderr đi về đâu?'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>Write ${c('wire(redirections)')}. At the beginning descriptor 1 and descriptor 2 both lead to ${c('"terminal"')}. The list holds redirections as text, done from left to right: ${c('">file"')} (same as ${c('"1>file"')}), ${c('"2>file"')}, and ${c('"M>&N"')}: M gets the target that N has <b>at this moment</b>. Return ${c('{ stdout, stderr }')} with the targets. File names contain neither ${c('>')} nor ${c('&')}.</p>`,
      `<p>Viết ${c('wire(redirections)')}. Lúc đầu descriptor 1 và 2 cùng dẫn tới ${c('"terminal"')}. Danh sách giữ các chuyển hướng dạng chuỗi, làm từ trái sang phải: ${c('">file"')} (giống ${c('"1>file"')}), ${c('"2>file"')}, và ${c('"M>&N"')}: M nhận đích mà N đang có <b>tại lúc đó</b>. Trả ${c('{ stdout, stderr }')} với các đích. Tên tệp không chứa ${c('>')} hay ${c('&')}.</p>`],
    dau: `function wire(redirections) {
  let stdout = 'terminal', stderr = 'terminal';
  for (const r of redirections) {
    if (r.startsWith('>')) stdout = r.slice(1);
    // TODO: 1>file, 2>file, 2>&1, 1>&2
  }
  return { stdout, stderr };
}
`,
    giai: `function wire(redirections) {
  const table = { 1: 'terminal', 2: 'terminal' };
  for (const r of redirections) {
    const [, fd, target] = /^(\\d?)>(.+)$/.exec(r);
    const number = fd || '1';                                               // ">file" means "1>file"
    table[number] = target[0] === '&' ? table[target.slice(1)] : target;    // a copy of the present value, not a link
  }
  return { stdout: table[1], stderr: table[2] };
}
`,
    ca: [["wire(['>app.log', '2>&1'])", ['Both into the file', 'Cả hai vào tệp']], ["wire(['2>&1', '>app.log'])", ['The wrong order', 'Sai thứ tự']], ["wire(['1>out.txt', '2>err.txt'])"], ['wire([])'], ["wire(['>a', '1>&2', '2>b'])"], ["wire(['2>/dev/null', '>&2'])"], ["wire(['2>x', '2>&1', '>2.txt'])"]], an: 4,
    sai: [['2>&1 thành liên kết sống', "return { stdout: table[1], stderr: table[2] };", "return { stdout: table[1], stderr: redirections.includes('2>&1') ? table[1] : table[2] };"], ['bỏ qua 1>&2', "table[target.slice(1)]", "(number === '2' ? table[1] : table[1])"], ['thiếu số thì coi là 2', "fd || '1'", "fd || '2'"]],
    dung: [['không dùng biểu thức chính quy', null, `function wire(redirections) {
  let out = 'terminal', err = 'terminal';
  redirections.forEach((r) => {
    const at = r.indexOf('>');
    const to = r.slice(at + 1);
    const value = to === '&1' ? out : to === '&2' ? err : to;
    if (r.slice(0, at) === '2') err = value; else out = value;
  });
  return { stderr: err, stdout: out };
}`]],
    goi: [['Keep a small table { 1: …, 2: … } like the kernel does.', 'Giữ một bảng nhỏ { 1: …, 2: … } như kernel.'], ['Copy the text of the target. If 1 moves later, 2 stays.', 'Chép chuỗi đích. Sau đó 1 có dời thì 2 vẫn ở lại.']],
    loi: [['Thinking that 2>&1 ties the two together for good.', 'Tưởng 2>&1 buộc hai cái vào nhau mãi mãi.'], ['Reading >2.txt as descriptor 2: the number has to stand before the sign.', 'Đọc >2.txt thành descriptor 2: con số phải đứng trước dấu.']],
    gt: ['2>&1 is dup2(1, 2): the entry of 2 is overwritten with what stands in entry 1 now. After that the two entries know nothing of each other.', '2>&1 chính là dup2(1, 2): mục 2 bị ghi đè bằng thứ đang nằm ở mục 1. Sau đó hai mục không biết gì về nhau nữa.'], kn: ['dup2', 'redirection order'],
  }),
]);
