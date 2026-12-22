/** OSG202 · 9.C — ôn Chương 9: ORDER BY, least privilege, thời gian dò mật khẩu · umask (tính bằng mã) · kiểm quyền rwx kiểu UNIX. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const quyen = (goc, um) => (goc & ~um).toString(8).padStart(3, '0');
export default modun('osg202-on-ch9', '9.4 Practice: umask, permission checks, injection, least privilege', [
  tn({
    ten: ['Fix it properly: four review comments', 'Sửa cho đúng: bốn nhận xét khi review'], kho: 'MEDIUM', phut: 10,
    mo: ['Each pull request closes a security ticket. Which repair really works?', 'Mỗi pull request đóng một phiếu bảo mật. Cách sửa nào thật sự hiệu quả?'],
    cau: [
      [`A list is sorted by a column from the URL: ${c('"… ORDER BY " + col')}. Placeholders cannot hold a column name. What is the right repair?`, `Danh sách sắp theo cột lấy từ URL: ${c('"… ORDER BY " + col')}. Tham số ? không chứa được tên cột. Sửa thế nào cho đúng?`,
        [['Accept only names from a fixed list', 'Chỉ nhận các tên trong danh sách cố định'], ['Remove quotes and semicolons from the text', 'Xoá dấu nháy và chấm phẩy khỏi chuỗi'], ['Limit the text to 20 characters', 'Giới hạn chuỗi còn 20 ký tự'], ['Write the column name in upper case', 'Viết hoa tên cột']],
        ['The allow-list turns the free text into one of a few known values. Filters always miss a trick.', 'Danh sách cho phép biến chữ tự do thành một trong vài giá trị đã biết. Bộ lọc ký tự lúc nào cũng sót một mẹo.']],
      ['A leaked table contains unsalted fast hashes. The attacker tries 10¹⁰ guesses per second. How long do all 26⁸ passwords of eight small letters take?', 'Bảng bị lộ chứa hàm băm nhanh, không muối. Kẻ tấn công thử 10¹⁰ lần mỗi giây. Dò hết 26⁸ mật khẩu tám chữ thường mất bao lâu?',
        [['About 21 seconds', 'Khoảng 21 giây'], ['About 6 hours', 'Khoảng 6 giờ'], ['About 8 months', 'Khoảng 8 tháng'], ['About 70 years or more', 'Khoảng 70 năm trở lên']],
        ['26⁸ ≈ 2.09 × 10¹¹, divided by 10¹⁰ is about 21 s. A deliberately slow hash and longer passwords change this number, small tricks do not.', '26⁸ ≈ 2,09 × 10¹¹, chia 10¹⁰ là khoảng 21 giây. Hàm băm cố ý chậm và mật khẩu dài hơn mới đổi được con số này.']],
      [`A Dockerfile ends with ${c('USER 1000')}. What can the process still do?`, `Dockerfile kết thúc bằng ${c('USER 1000')}. Tiến trình vẫn làm được gì?`,
        [['Read every file that is readable for others', 'Đọc mọi tệp cho phép người khác đọc'], ['Listen on port 80, whatever the configuration of the server says', 'Nghe cổng 80, bất kể cấu hình của máy chủ ghi gì'], ['Install packages into /usr', 'Cài gói vào /usr'], ['Change the owner of any file', 'Đổi chủ của tệp bất kỳ']],
        ['A normal user is still a user. Secrets need mode 600 or must stay out of the image.', 'Người dùng thường vẫn là một người dùng. Bí mật cần quyền 600 hoặc không được nằm trong ảnh.']],
      ['Which change follows the principle of least privilege?', 'Thay đổi nào theo đúng nguyên tắc quyền tối thiểu?',
        [['The report job gets a database account that can only read', 'Job báo cáo dùng tài khoản cơ sở dữ liệu chỉ được đọc'], ['All jobs share the account of the administrator', 'Mọi job dùng chung tài khoản quản trị'], ['Every developer gets sudo on the server, but promises to be careful with it', 'Mỗi lập trình viên có sudo trên máy chủ, nhưng hứa sẽ cẩn thận khi dùng'], ['The web server runs as root so that nothing fails', 'Máy chủ web chạy bằng root để không lỗi gì']],
        ['If the job is taken over, the damage ends where its rights end.', 'Nếu job bị chiếm, thiệt hại dừng ở đúng chỗ quyền của nó dừng.']],
    ],
    goi: [['Ask what remains possible after the repair.', 'Hỏi: sửa xong thì còn làm được gì?'], ['26⁸ is about 200 billion.', '26⁸ khoảng 200 tỷ.']],
    loi: [['Repairing the one example from the ticket instead of the kind of mistake.', 'Sửa đúng ví dụ trong phiếu thay vì sửa cả loại lỗi.'], ['Counting on nobody finding the hole.', 'Trông mong không ai tìm ra lỗ hổng.']], kn: ['allow-list', 'password entropy', 'least privilege'],
  }),
  bang({
    ten: ['umask: which rights does a new file get?', 'umask: tệp mới nhận quyền gì?'], kho: 'EASY', phut: 8,
    mo: ['A program asks for 666 when it creates a file and for 777 when it creates a directory. The bits that are set in the umask are taken away.', 'Chương trình xin quyền 666 khi tạo tệp và 777 khi tạo thư mục. Các bit có trong umask bị lấy đi.'],
    hoi: ['Write the octal modes, three digits.', 'Viết quyền dạng bát phân, ba chữ số.'], cot: [['u', 'umask'], ['f', 'new file'], ['d', 'new directory']],
    hang: [0o026, 0o037, 0o113, 0o007].map((u) => ({ u: u.toString(8).padStart(3, '0'), f: quyen(0o666, u), d: quyen(0o777, u) })), dien: ['f', 'd'],
    giai: ['It is not a subtraction but "and not": 666 with umask 037 is 640, because the last digit 6 without the bits of 7 is 0. With 113 the file loses w for others and nothing for x, which it never had.', 'Đây không phải phép trừ mà là "và không": 666 với umask 037 là 640, vì chữ số cuối 6 bỏ các bit của 7 thì còn 0. Với 113, tệp mất w của người khác, còn x thì vốn không có nên không mất gì.'],
    goi: [['Work digit by digit: r = 4, w = 2, x = 1.', 'Làm từng chữ số: r = 4, w = 2, x = 1.'], ['6 without 1 stays 6.', '6 bỏ 1 vẫn là 6.']],
    loi: [['Computing 666 − 037 = 627.', 'Tính 666 − 037 = 627.'], ['Expecting x on a new file.', 'Trông có x ở tệp mới.']], kn: ['umask', 'permission bits'],
  }),
  ham({
    ten: ['May this user open the file? The UNIX check', 'Người này mở được tệp không? Phép kiểm của UNIX'], kho: 'HARD', phut: 25,
    mo: [`<p>Write ${c('mayAccess(user, file, want)')}. ${c('user')} is ${c('{ uid, groups }')}, ${c('file')} is ${c('{ uid, gid, mode }')} with ${c('mode')} as an octal text such as ${c('"640"')}, ${c('want')} is made of the letters ${c('r')}, ${c('w')}, ${c('x')}. Exactly <b>one</b> class counts: the owner when the uid is equal, else the group when one of the groups matches, else the others. All wanted rights must be there. Root (uid 0) may always read and write, but may execute only when at least one x bit is set.</p>`,
      `<p>Viết ${c('mayAccess(user, file, want)')}. ${c('user')} là ${c('{ uid, groups }')}, ${c('file')} là ${c('{ uid, gid, mode }')} với ${c('mode')} là chuỗi bát phân như ${c('"640"')}, ${c('want')} gồm các chữ ${c('r')}, ${c('w')}, ${c('x')}. Chỉ đúng <b>một</b> lớp được tính: chủ khi uid bằng nhau, không thì nhóm khi có nhóm khớp, không thì những người còn lại. Phải có đủ mọi quyền được hỏi. Root (uid 0) luôn đọc và ghi được, nhưng chỉ chạy được khi có ít nhất một bit x.</p>`],
    dau: `function mayAccess(user, file, want) {
  const bits = { r: 4, w: 2, x: 1 };
  // TODO: this only looks at the last digit
  const digit = Number(file.mode[2]);
  return [...want].every((ch) => (digit & bits[ch]) !== 0);
}
`,
    giai: `function mayAccess(user, file, want) {
  const bits = { r: 4, w: 2, x: 1 };
  const [owner, group, others] = [...file.mode].map(Number);
  if (user.uid === 0) return !want.includes('x') || ((owner | group | others) & 1) !== 0;
  // the FIRST matching class decides, even when a later one would allow more
  const digit = user.uid === file.uid ? owner : user.groups.includes(file.gid) ? group : others;
  return [...want].every((ch) => (digit & bits[ch]) !== 0);
}
`,
    ca: [["mayAccess({ uid: 501, groups: [20, 30] }, { uid: 500, gid: 30, mode: '640' }, 'r')", ['A member of the group reads', 'Thành viên nhóm đọc']], ["mayAccess({ uid: 500, groups: [30] }, { uid: 500, gid: 30, mode: '077' }, 'r')", ['The owner has less than the others', 'Chủ có ít quyền hơn người khác']], ["mayAccess({ uid: 501, groups: [30] }, { uid: 500, gid: 30, mode: '750' }, 'rw')", ['One of two rights is missing', 'Thiếu một trong hai quyền']], ["mayAccess({ uid: 0, groups: [0] }, { uid: 500, gid: 30, mode: '000' }, 'rw')", ['Root', 'Root']], ["mayAccess({ uid: 0, groups: [0] }, { uid: 500, gid: 30, mode: '644' }, 'x')"], ["mayAccess({ uid: 0, groups: [0] }, { uid: 500, gid: 30, mode: '654' }, 'rx')"], ["mayAccess({ uid: 9, groups: [30] }, { uid: 500, gid: 30, mode: '604' }, 'r')"], ["mayAccess({ uid: 9, groups: [] }, { uid: 500, gid: 30, mode: '604' }, 'r')"]], an: 4,
    sai: [['cộng dồn mọi lớp khớp', 'user.uid === file.uid ? owner : user.groups.includes(file.gid) ? group : others', '(user.uid === file.uid ? owner : 0) | (user.groups.includes(file.gid) ? group : 0) | others'], ['chỉ cần một quyền', '[...want].every(', '[...want].some('], ['root chạy được mọi thứ', "!want.includes('x') || ((owner | group | others) & 1) !== 0", 'true'], ['chỉ xét nhóm đầu', 'user.groups.includes(file.gid)', 'user.groups[0] === file.gid']],
    dung: [['đếm bit bằng parseInt', null, `function mayAccess(user, file, want) {
  const mode = parseInt(file.mode, 8);
  if (user.uid === 0) return want.includes('x') ? (mode & 0o111) > 0 : true;
  let shift = 0;
  if (user.uid === file.uid) shift = 6;
  else if (user.groups.some((g) => g === file.gid)) shift = 3;
  const have = (mode >> shift) & 7;
  let need = 0;
  for (const ch of want) need |= { r: 4, w: 2, x: 1 }[ch];
  return (have & need) === need;
}`]],
    goi: [['Choose the digit first, then test the bits.', 'Chọn chữ số trước, rồi mới thử các bit.'], ['A mode like 077 locks the owner out although strangers may read.', 'Quyền kiểu 077 khoá chính chủ trong khi người lạ đọc được.']],
    loi: [['Giving the best right of all matching classes.', 'Lấy quyền cao nhất trong mọi lớp khớp.'], ['Forgetting that root needs an x bit to run a program.', 'Quên rằng root cũng cần có bit x mới chạy được chương trình.']],
    gt: ['The kernel makes one decision with one digit, which is fast and easy to predict. Everything finer needs ACLs.', 'Kernel ra một quyết định bằng một chữ số, vừa nhanh vừa dễ đoán. Muốn mịn hơn thì phải dùng ACL.'], kn: ['permission check', 'owner / group / other', 'root'],
  }),
]);
