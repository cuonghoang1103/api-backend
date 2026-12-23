/**
 * Lõi mô phỏng "bấm Enter thì chuyện gì xảy ra": terminal đưa chữ cho shell, shell tách và khai triển, tìm chương trình trong PATH, nhờ kernel
 * tạo tiến trình, chương trình xin kernel mở tệp, chữ quay về terminal, mã thoát về shell. Năm lệnh, mỗi lệnh dừng hoặc rẽ ở một tầng khác nhau.
 * `enter.test.ts` chạy đúng năm lệnh bằng bash thật trong một thư mục tạm và so chữ in ra, chữ sau khai triển (set -x), chỗ tìm thấy trong PATH, mã thoát.
 */
import type { Hai } from './js';

export type Lop = 'terminal' | 'shell' | 'kernel' | 'program';
export interface ChuongTrinh { ten: string; argv: string[]; vao: 'keyboard' | 'pipe'; ra: 'screen' | 'pipe'; xong: number | null }
export interface AnhS {
  lop: Lop | null; go: string; ra: { chu: string; loi: boolean }[]; dau2: boolean; tu: { chu: string; moi: boolean }[][]; giai: 0 | 1 | 2; path: { noi: string; co: boolean }[] | null;
  xin: { gi: Hai; kq: 'ok' | 'no' }[]; ct: ChuongTrinh[]; ma: number | null; ev: Hai;
}
export interface BaiEnter { ma: string; lenh: string; hoi: Hai; dap: Hai[]; dung: number; tho: string[][]; sau: string[][]; coSan?: boolean }

export const NHA = '/home/an'; export const NOI = ['/usr/local/bin', '/usr/bin'];
/** Thư mục đang đứng: tên, nội dung, có đọc được không. */
export const TEP: readonly { ten: string; chu: string; doc: boolean }[] = [
  { ten: 'a.txt', chu: 'mot\nhai\nba\n', doc: true }, { ten: 'b.txt', chu: 'bon\n', doc: true }, { ten: 'photo.png', chu: 'x', doc: true }, { ten: 'secret.conf', chu: 'k=1\n', doc: false },
];
const TANG: Hai[] = [['The terminal', 'Terminal'], ['The shell', 'Shell'], ['The kernel', 'Kernel'], ['The program', 'Chương trình']];
export const BAI_ENTER: readonly BaiEnter[] = [
  { ma: 'glob', lenh: 'ls *.txt', hoi: ['What does the program ls receive?', 'Chương trình ls nhận được chữ gì?'], dap: [['*.txt', '*.txt'], ['a.txt b.txt', 'a.txt b.txt'], ['the whole folder', 'cả thư mục']], dung: 1, tho: [['ls', '*.txt']], sau: [['ls', 'a.txt', 'b.txt']] },
  { ma: 'typo', lenh: 'lss a.txt', hoi: ['There is no program called lss. Who tells you?', 'Không có chương trình nào tên lss. Ai báo cho bạn biết?'], dap: TANG, dung: 1, tho: [['lss', 'a.txt']], sau: [['lss', 'a.txt']] },
  { ma: 'denied', lenh: 'cat secret.conf', hoi: ['You may not read secret.conf. Who refuses?', 'Bạn không được đọc secret.conf. Ai là người từ chối?'], dap: TANG, dung: 2, tho: [['cat', 'secret.conf']], sau: [['cat', 'secret.conf']] },
  { ma: 'quotes', lenh: `echo "$HOME" '$HOME'`, hoi: ['What is printed?', 'In ra gì?'], dap: [[`${NHA} ${NHA}`, `${NHA} ${NHA}`], [`${NHA} $HOME`, `${NHA} $HOME`], ['$HOME $HOME', '$HOME $HOME']], dung: 1, tho: [['echo', '"$HOME"', "'$HOME'"]], sau: [['echo', NHA, '$HOME']], coSan: true },
  { ma: 'pipe', lenh: 'cat a.txt | wc -l', hoi: ['How many programs does this start?', 'Lệnh này khởi động mấy chương trình?'], dap: [['1', '1'], ['2', '2'], ['3', '3']], dung: 1, tho: [['cat', 'a.txt'], ['wc', '-l']], sau: [['cat', 'a.txt'], ['wc', '-l']] },
];

export function chayEnter(b: BaiEnter): AnhS[] {
  const anh: AnhS[] = []; let lop: Lop | null = null; let go = ''; const ra: AnhS['ra'] = []; let dau2 = false; let tu: AnhS['tu'] = []; let giai: AnhS['giai'] = 0; let path: AnhS['path'] = null; const xin: AnhS['xin'] = []; let ct: ChuongTrinh[] = []; let ma: number | null = null;
  const chup = (l: Lop | null, en: string, vi: string) => { lop = l; anh.push({ lop, go, ra: ra.map((x) => ({ ...x })), dau2, tu: tu.map((x) => x.map((y) => ({ ...y }))), giai, path: path && path.map((x) => ({ ...x })), xin: xin.map((x) => ({ ...x })), ct: ct.map((x) => ({ ...x })), ma, ev: [en, vi] }); };
  const nhom = (d: string[][], cu?: string[][]) => d.map((x, i) => x.map((chu) => ({ chu, moi: !!cu && !cu[i].includes(chu) })));
  const t0 = b.sau[0][0]; const so = b.sau.length;

  chup(null, 'The shell has printed the prompt and is waiting. In this folder: a.txt, b.txt, photo.png, and secret.conf, which you may not read.', 'Shell đã in dấu nhắc và đang chờ. Trong thư mục này có a.txt, b.txt, photo.png, và secret.conf mà bạn không được đọc.');
  go = b.lenh; chup('terminal', 'You type and press Enter. The terminal only draws letters and passes your keys on. It does not know what ls or cat is.', 'Bạn gõ rồi bấm Enter. Terminal chỉ vẽ chữ và chuyển phím bạn gõ đi. Nó không biết ls hay cat là gì.');
  tu = nhom(b.tho); giai = 1;
  if (so > 1) chup('shell', 'The shell reads the line. It first cuts at |, so this is two commands, and then cuts each one at the spaces.', 'Shell đọc dòng chữ. Trước hết nó cắt ở dấu |, nên đây là hai lệnh, rồi cắt mỗi lệnh theo dấu cách.');
  else chup('shell', `The shell cuts the line into words at the spaces. The first word is the command: ${t0}.`, `Shell cắt dòng chữ thành từng từ theo dấu cách. Từ đầu tiên là lệnh: ${t0}.`);
  giai = 2; tu = nhom(b.sau, b.tho);
  if (b.ma === 'glob') chup('shell', 'The shell sees the star and replaces *.txt with the names that match. ls will never see a star.', 'Shell thấy dấu sao nên thay *.txt bằng các tên khớp. ls sẽ không bao giờ thấy dấu sao.');
  else if (b.ma === 'quotes') chup('shell', 'Double quotes: the variable is still replaced by its value. Single quotes: everything stays as it is. Then the shell removes the quotes.', 'Nháy kép: biến vẫn được thay bằng giá trị. Nháy đơn: giữ nguyên từng chữ. Sau đó shell bỏ dấu nháy đi.');
  else chup('shell', 'No star, no variable, no quotes: the words stay as they are.', 'Không có dấu sao, không có biến, không có dấu nháy: các từ giữ nguyên.');

  if (b.coSan) {
    chup('shell', 'echo is built into the shell itself. No search, no new process, the kernel does not have to start anything.', 'echo nằm sẵn trong shell. Không phải tìm, không có tiến trình mới, kernel không phải khởi động gì cả.');
    xin.push({ gi: ['write to the screen', 'ghi ra màn hình'], kq: 'ok' }); ra.push({ chu: b.sau[0].slice(1).join(' '), loi: false }); chup('kernel', 'The shell asks the kernel to write one line to the screen. The terminal draws it.', 'Shell nhờ kernel ghi một dòng ra màn hình. Terminal vẽ dòng đó.');
  } else {
    const co = b.ma !== 'typo'; path = NOI.map((n) => ({ noi: `${n}/${t0}`, co: co && n === '/usr/bin' }));
    if (!co) {
      chup('shell', 'The shell looks for a file called lss in every folder of PATH. There is none.', 'Shell tìm tệp tên lss trong từng thư mục của PATH. Không thư mục nào có.');
      ra.push({ chu: 'bash: lss: command not found', loi: true }); ma = 127; dau2 = true; chup('shell', 'So the shell itself writes the message. Look at its first word: bash. The kernel was never asked to start a program. Exit code 127 means “not found”.', 'Vì vậy chính shell viết dòng báo lỗi. Nhìn chữ đầu tiên: bash. Kernel chưa hề được nhờ chạy chương trình nào. Mã thoát 127 nghĩa là “không tìm thấy”.');
      return anh;
    }
    chup('shell', so > 1 ? 'The shell looks up both programs in the folders of PATH, one folder after another. Shown here: cat.' : `The shell looks for ${t0} in the folders of PATH, one after another, and stops at the first hit.`, so > 1 ? 'Shell tìm cả hai chương trình trong các thư mục của PATH, lần lượt từng thư mục. Ở đây hiện cat.' : `Shell tìm ${t0} trong các thư mục của PATH, lần lượt từng cái, gặp cái đầu tiên thì dừng.`);
    if (so > 1) { xin.push({ gi: ['make a pipe', 'tạo một ống dẫn'], kq: 'ok' }); chup('kernel', 'The shell asks the kernel for a pipe: what goes in at one end comes out at the other.', 'Shell xin kernel một ống dẫn: thứ gì vào đầu này thì ra ở đầu kia.'); }
    xin.push({ gi: so > 1 ? ['fork twice: two new processes', 'fork hai lần: hai tiến trình mới'] : ['fork: one new process', 'fork: một tiến trình mới'], kq: 'ok' });
    ct = b.sau.map((x, i) => ({ ten: 'bash', argv: x, vao: i ? 'pipe' : 'keyboard', ra: i < so - 1 ? 'pipe' : 'screen', xong: null }));
    chup('kernel', so > 1 ? 'The shell cannot turn into another program, it must stay for you. So the kernel makes two copies of it. The pipe connects them.' : 'The shell cannot turn into another program, it must stay for you. So the kernel makes a copy of it, a child process.', so > 1 ? 'Shell không thể tự biến thành chương trình khác, nó phải ở lại với bạn. Nên kernel tạo hai bản sao của nó. Ống dẫn nối hai bản đó.' : 'Shell không thể tự biến thành chương trình khác, nó phải ở lại với bạn. Nên kernel tạo một bản sao của nó, gọi là tiến trình con.');
    xin.push({ gi: so > 1 ? ['exec: /usr/bin/cat and /usr/bin/wc', 'exec: /usr/bin/cat và /usr/bin/wc'] : [`exec: /usr/bin/${t0}`, `exec: /usr/bin/${t0}`], kq: 'ok' }); ct = ct.map((x) => ({ ...x, ten: x.argv[0] }));
    chup('kernel', `The kernel loads the program into the ${so > 1 ? 'copies' : 'copy'}. The shell only waits now.`, `Kernel nạp chương trình vào ${so > 1 ? 'hai bản sao' : 'bản sao'} đó. Giờ shell chỉ còn chờ.`);
    if (b.ma === 'glob') { xin.push({ gi: ['look at a.txt, b.txt', 'xem a.txt, b.txt'], kq: 'ok' }); chup('program', 'ls asks the kernel about each name it was given. A program cannot touch the disk itself, it always has to ask.', 'ls hỏi kernel về từng cái tên nó nhận được. Chương trình không tự chạm vào đĩa được, lúc nào cũng phải xin.'); ra.push({ chu: 'a.txt  b.txt', loi: false }); }
    if (b.ma === 'denied') {
      xin.push({ gi: ['open secret.conf', 'mở secret.conf'], kq: 'no' }); chup('kernel', 'cat asks to open the file. The kernel compares your name with the rights of the file and says no.', 'cat xin mở tệp. Kernel so tên bạn với quyền của tệp rồi trả lời: không.');
      ra.push({ chu: 'cat: secret.conf: Permission denied', loi: true }); ct[0].xong = 1; chup('program', 'The kernel refused, but cat writes the message, so the line starts with cat. The answer goes to stderr, the channel for errors.', 'Người từ chối là kernel, nhưng người viết dòng báo là cat, nên dòng đó mở đầu bằng cat. Nó đi ra stderr, kênh dành cho lỗi.');
    }
    if (so > 1) { xin.push({ gi: ['open a.txt', 'mở a.txt'], kq: 'ok' }); chup('program', 'cat opens a.txt and writes three lines, not to the screen but into the pipe. wc reads them at the other end and counts.', 'cat mở a.txt rồi ghi ba dòng, không phải ra màn hình mà vào ống dẫn. wc đọc ở đầu kia và đếm.'); ct[0].xong = 0; ra.push({ chu: '3', loi: false }); }
    if (b.ma !== 'denied') { xin.push({ gi: ['write to the screen', 'ghi ra màn hình'], kq: 'ok' }); chup('terminal', `${so > 1 ? 'wc' : t0} writes its result, the kernel hands it to the terminal, and the terminal draws it.`, `${so > 1 ? 'wc' : t0} ghi kết quả, kernel chuyển cho terminal, và terminal vẽ ra.`); ct[ct.length - 1].xong = 0; }
  }
  ma = b.ma === 'denied' ? 1 : 0; dau2 = true;
  chup('shell', b.ma === 'denied' ? 'cat ends with exit code 1: something went wrong. The shell keeps it in $? and shows the prompt again.' : b.coSan ? 'Exit code 0: it worked. The shell keeps it in $? and shows the prompt again.' : `${so > 1 ? 'Both programs have ended. The exit code of the last one counts: 0.' : `${t0} ends with exit code 0: it worked.`} The shell wakes up, keeps the code in $? and shows the prompt again.`,
    b.ma === 'denied' ? 'cat kết thúc với mã thoát 1: có gì đó hỏng. Shell cất nó vào $? rồi hiện lại dấu nhắc.' : b.coSan ? 'Mã thoát 0: chạy được. Shell cất nó vào $? rồi hiện lại dấu nhắc.' : `${so > 1 ? 'Cả hai chương trình đã xong. Mã thoát tính theo cái cuối cùng: 0.' : `${t0} kết thúc với mã thoát 0: chạy được.`} Shell thức dậy, cất mã đó vào $? rồi hiện lại dấu nhắc.`);
  return anh;
}
