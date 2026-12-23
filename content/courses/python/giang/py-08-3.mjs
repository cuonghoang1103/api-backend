/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-08-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-08-3', 'Keys and tokens', 'Khoá và token', [
  [1, 'Keys and tokens', 'Khoá và token',
    '<p>The key goes into a header. That is one line. This lesson is about the other twenty: where the key comes from, what happens when it expires at midnight, and six ways to lose it.</p>',
    '<p>Khoá nằm trong header. Việc đó là một dòng. Bài này nói về hai mươi dòng còn lại: khoá lấy ở đâu, nửa đêm nó hết hạn thì sao, và sáu cách làm lộ nó.</p>'],
  [2, 'Once, in the client', 'Một lần, ở client',
    '<p>Some partners want <code>X-API-Key</code> or a name with a password. The place is the same: the client.</p>',
    '<p>Đối tác khác đòi <code>X-API-Key</code> hoặc tên kèm mật khẩu. Vẫn đặt ở đúng chỗ đó: client.</p>'],
  [3, 'Know it before midnight', 'Biết trước nửa đêm',
    '<p>⏸ Which cheap call does your partner offer?</p>',
    '<p>⏸ Đối tác của bạn có lời gọi rẻ tiền nào như vậy?</p>'],
  [4, 'A token that expires', 'Token có hạn',
    '<p>If you know when the token expires, renew it a minute earlier.</p>',
    '<p>Biết trước hạn dùng thì làm mới sớm một phút, để khỏi gặp 401.</p>'],
  [5, 'How keys get lost', 'Khoá lộ ra bằng đường nào',
    '<p>httpx drops <code>Authorization</code> when it is sent to another machine and hides it in <code>repr</code>. A private header is not protected. Recorded test data contains headers, too.</p>',
    '<p>httpx bỏ <code>Authorization</code> khi chuyển sang máy khác, và giấu nó trong <code>repr</code>. Header riêng thì không được bảo vệ. Dữ liệu test ghi lại từ lời gọi thật cũng có cả header.</p>'],
  [6, 'Trap: a client as a global variable', 'Bẫy: client làm biến toàn cục',
    '<p>Write down how to replace a key: create the new one, switch, watch for a day, delete the old one. Practise it once before you must.</p>',
    '<p>Viết sẵn cách thay khoá: tạo khoá mới, chuyển sang, theo dõi một ngày, xoá khoá cũ. Tập một lần trước khi phải làm thật.</p>'],
  [7, 'Practice: connect, or a clear sentence', 'Thực hành: kết nối được, hoặc một câu rõ ràng',
    '<p>Thirty minutes. The fourth key ends with a line break, and it must work.</p>',
    '<p>Ba mươi phút. Khoá thứ tư có ký tự xuống dòng ở cuối, và nó phải chạy được.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: ten calls in the time of one.</p>',
    '<p>Bài sau: mười lời gọi trong thời gian của một.</p>'],
]);
