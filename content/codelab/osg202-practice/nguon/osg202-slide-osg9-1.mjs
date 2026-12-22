/** OSG202 · 9.A — ACL/capability, muối, chữ ký, kênh ngầm · Bell–LaPadula và Biba (đáp án tính bằng luật) · mật mã thay thế QWERTY. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const P = 2;
const HANG = [['read', 1], ['read', 3], ['write', 1], ['write', 3], ['read', 2]].map(([op, lv]) => ({ op, lv, blp: (op === 'read' ? lv <= P : lv >= P) ? 'allowed' : 'denied', biba: (op === 'read' ? lv >= P : lv <= P) ? 'allowed' : 'denied' }));
export default modun('osg202-slide-osg9-1', '9.2 Protection, models, cryptography, authentication', [
  tn({
    ten: ['Who may do what, and how do you know who it is?', 'Ai được làm gì, và làm sao biết đó là ai?'], kho: 'EASY', phut: 10,
    mo: ['Five questions from the design review of a document server.', 'Năm câu hỏi trong buổi duyệt thiết kế một máy chủ tài liệu.'],
    cau: [
      ['An employee leaves. You must find everybody who may read file F today. Which way of storing rights answers this with one look?', 'Một nhân viên nghỉ việc. Bạn phải tìm mọi người đang được đọc tệp F. Cách lưu quyền nào trả lời được chỉ bằng một lần nhìn?',
        [['An access control list, stored with the file', 'Danh sách kiểm soát truy cập (ACL), lưu cùng tệp'], ['A list of capabilities, stored with each running process', 'Danh sách capability, lưu cùng từng tiến trình đang chạy'], ['The password file', 'Tệp mật khẩu'], ['The list of running processes', 'Danh sách tiến trình đang chạy']],
        ['An ACL is the column of the matrix that belongs to the file. With capabilities you would have to search the list of every process.', 'ACL là cột của ma trận ứng với tệp đó. Dùng capability thì phải lục danh sách của mọi tiến trình.']],
      ['Two users choose the same password. In the password file the stored values are different. What makes them different?', 'Hai người dùng chọn cùng một mật khẩu. Trong tệp mật khẩu, giá trị lưu lại khác nhau. Điều gì làm chúng khác?',
        [['A random salt that is hashed together with the password', 'Một chuỗi muối ngẫu nhiên được băm cùng mật khẩu'], ['The hash function adds the time of day', 'Hàm băm cộng thêm giờ trong ngày'], ['The password is encrypted with the key of the user', 'Mật khẩu được mã hoá bằng khoá của người dùng'], ['The kernel stores the second one in reverse', 'Kernel lưu mật khẩu thứ hai theo thứ tự ngược']],
        ['The salt is stored in the open. It does not make one password stronger; it makes a table computed in advance useless.', 'Muối được lưu công khai. Nó không làm một mật khẩu mạnh hơn; nó làm bảng tính sẵn thành vô dụng.']],
      ['You receive a program and a digital signature. Which key do you need to check it?', 'Bạn nhận một chương trình kèm chữ ký số. Cần khoá nào để kiểm?',
        [['The public key of the publisher', 'Khoá công khai của nhà phát hành'], ['The private key of the publisher', 'Khoá riêng của nhà phát hành'], ['Your own private key', 'Khoá riêng của chính bạn'], ['A key that both sides agreed on by phone', 'Một khoá hai bên thoả thuận qua điện thoại']],
        ['Only the publisher can make the signature, everybody can check it. A matching hash shows that nothing was changed on the way.', 'Chỉ nhà phát hành tạo được chữ ký, ai cũng kiểm được. Hash khớp cho thấy không gì bị đổi trên đường đi.']],
      ['A process may not send messages, but it can lock a file. A partner tests the lock every second and writes down 1 or 0. What is this called?', 'Một tiến trình không được gửi tin, nhưng khoá được một tệp. Đồng bọn thử khoá mỗi giây rồi ghi 1 hoặc 0. Cái này gọi là gì?',
        [['A covert channel', 'Kênh ngầm'], ['A digital signature', 'Chữ ký số'], ['A capability', 'Capability'], ['A boot-sector virus', 'Virus boot sector']],
        ['Every shared, observable effect can carry bits. Forbidding "messages" is not enough to confine a program.', 'Mọi tác động chung quan sát được đều chở được bit. Cấm "gửi tin" là chưa đủ để giam một chương trình.']],
      ['A login screen answers "invalid login name" at once and "invalid password" only later. Why is this a gift for an attacker?', 'Màn hình đăng nhập báo ngay "sai tên đăng nhập", còn "sai mật khẩu" thì báo sau. Vì sao đó là món quà cho kẻ tấn công?',
        [['He learns which names exist and only guesses passwords for those', 'Hắn biết tên nào có thật và chỉ đoán mật khẩu cho các tên đó'], ['He can read the password of another user while it is being typed in', 'Hắn đọc được mật khẩu của người khác ngay lúc họ đang gõ vào máy'], ['He can log in without a password', 'Hắn đăng nhập được mà không cần mật khẩu'], ['He can delete accounts that do not exist', 'Hắn xoá được các tài khoản không tồn tại']],
        ['The same answer after both fields gives nothing away.', 'Trả cùng một câu sau khi nhập cả hai ô thì không lộ gì.']],
    ],
    goi: [['Rows of the matrix belong to processes, columns to objects.', 'Hàng của ma trận thuộc về tiến trình, cột thuộc về đối tượng.'], ['Signing uses the secret half of a key pair, checking the open half.', 'Ký dùng nửa bí mật của cặp khoá, kiểm dùng nửa công khai.']],
    loi: [['Keeping the salt secret instead of the password safe.', 'Giấu muối thay vì bảo vệ mật khẩu.'], ['Confusing encryption (nobody else can read) with a signature (nobody else could have written it).', 'Lẫn mã hoá (người khác không đọc được) với chữ ký (người khác không thể viết ra).']], kn: ['ACL', 'capability', 'salt', 'digital signature', 'covert channel'],
  }),
  bang({
    ten: ['Bell–LaPadula and Biba: opposite answers', 'Bell–LaPadula và Biba: hai câu trả lời ngược nhau'], kho: 'MEDIUM', phut: 10,
    mo: ['Levels: 1 public, 2 internal, 3 secret. A process of level 2 makes five requests. Bell–LaPadula protects secrets, Biba protects correctness.', 'Các mức: 1 công khai, 2 nội bộ, 3 mật. Một tiến trình mức 2 gửi năm yêu cầu. Bell–LaPadula bảo vệ bí mật, Biba bảo vệ tính đúng đắn.'],
    hoi: ['Is each request allowed in each model?', 'Mỗi yêu cầu có được phép trong từng mô hình không?'], cot: [['op', 'operation'], ['lv', 'level of the object'], ['blp', 'Bell–LaPadula', ['allowed', 'denied']], ['biba', 'Biba', ['allowed', 'denied']]],
    hang: HANG, dien: ['blp', 'biba'],
    giai: ['Bell–LaPadula: no read up, no write down. Biba is the mirror image: no read down, no write up. On its own level the process may do everything in both models.', 'Bell–LaPadula: không đọc lên, không ghi xuống. Biba là ảnh gương: không đọc xuống, không ghi lên. Ở đúng mức của mình thì cả hai mô hình đều cho làm mọi thứ.'],
    goi: [['Ask where a secret could flow: from the object to a reader, from a writer to the object.', 'Hỏi bí mật có thể chảy đi đâu: từ đối tượng tới người đọc, từ người ghi tới đối tượng.'], ['For Biba replace "secret" by "wrong data".', 'Với Biba, thay "bí mật" bằng "dữ liệu sai".']],
    loi: [['Expecting that a higher level may do everything.', 'Tưởng mức cao hơn thì làm được mọi thứ.'], ['Applying both models at the same time: then only the own level remains.', 'Áp cả hai mô hình cùng lúc: khi đó chỉ còn đúng mức của mình.']], kn: ['Bell–LaPadula', 'Biba'],
  }),
  ham({
    ten: ['The keyboard cipher of the book', 'Mật mã bàn phím trong sách'], kho: 'EASY', phut: 15,
    mo: [`<p>A substitution cipher replaces each letter by a fixed other one. The key ${c('QWERTYUIOPASDFGHJKLZXCVBNM')} means A becomes Q, B becomes W and so on. Write ${c('crypt(text, key, decrypt)')}: encrypt, or decrypt when the third argument is ${c('true')}. Upper and lower case are kept, everything that is not one of the 26 letters stays as it is.</p>`,
      `<p>Mật mã thay thế đổi mỗi chữ cái thành một chữ cố định khác. Khoá ${c('QWERTYUIOPASDFGHJKLZXCVBNM')} nghĩa là A thành Q, B thành W, cứ thế. Viết ${c('crypt(text, key, decrypt)')}: mã hoá, hoặc giải mã khi đối số thứ ba là ${c('true')}. Giữ nguyên hoa thường, mọi thứ không thuộc 26 chữ cái thì để yên.</p>`],
    dau: `function crypt(text, key, decrypt) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // TODO: lower case, other characters, decryption
  return [...text].map((ch) => key[ABC.indexOf(ch)]).join('');
}
`,
    giai: `function crypt(text, key, decrypt) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const from = decrypt ? key : ABC;
  const to = decrypt ? ABC : key;
  return [...text].map((ch) => {
    const i = from.indexOf(ch.toUpperCase());
    if (i < 0) return ch;                       // spaces, digits, accents
    return ch === ch.toUpperCase() ? to[i] : to[i].toLowerCase();
  }).join('');
}
`,
    ca: [["crypt('ATTACK', 'QWERTYUIOPASDFGHJKLZXCVBNM', false)"], ["crypt('Meet at 9:00, An!', 'QWERTYUIOPASDFGHJKLZXCVBNM', false)"], ["crypt('Dttz qz 9:00, Qf!', 'QWERTYUIOPASDFGHJKLZXCVBNM', true)", ['Decrypt', 'Giải mã']], ["crypt(crypt('Operating Systems', 'ZYXWVUTSRQPONMLKJIHGFEDCBA', false), 'ZYXWVUTSRQPONMLKJIHGFEDCBA', true)"], ["crypt('Đại học 2026', 'QWERTYUIOPASDFGHJKLZXCVBNM', false)"]], an: 2,
    sai: [['giải mã dùng lại bảng mã hoá', 'const from = decrypt ? key : ABC;', 'const from = ABC;'], ['mất chữ thường', "ch === ch.toUpperCase() ? to[i] : to[i].toLowerCase()", 'to[i]'], ['ký tự lạ bị xoá', 'if (i < 0) return ch;', "if (i < 0) return '';"]],
    dung: [['thay bằng biểu thức chính quy', null, `function crypt(text, key, decrypt) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', map = {};
  for (let i = 0; i < 26; i++) {
    const [a, b] = decrypt ? [key[i], abc[i]] : [abc[i], key[i]];
    map[a] = b;
    map[a.toLowerCase()] = b.toLowerCase();
  }
  return text.replace(/[A-Za-z]/g, (ch) => map[ch]);
}`]],
    goi: [['Decryption is the same loop with the two alphabets exchanged.', 'Giải mã là chính vòng lặp đó với hai bảng chữ đổi chỗ.'], ['indexOf returns −1 for a character that is not in the alphabet.', 'indexOf trả −1 với ký tự không có trong bảng chữ.']],
    loi: [['Believing that 26! keys make it safe: letter frequencies give it away within minutes.', 'Tưởng có 26! khoá là an toàn: tần suất chữ cái làm lộ chỉ sau vài phút.'], ['Letting accented letters disappear.', 'Để chữ có dấu biến mất.']],
    gt: ['Key and algorithm are separate: anybody may know this function, only the 26-letter key must stay secret. That is Kerckhoffs’ principle, and it also holds for modern ciphers.', 'Khoá và thuật toán tách rời: ai cũng được biết hàm này, chỉ khoá 26 chữ phải giữ kín. Đó là nguyên lý Kerckhoffs, và mật mã hiện đại cũng theo nó.'], kn: ['substitution cipher', "Kerckhoffs' principle"],
  }),
]);
