/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-08-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-08-3', 'Secrets, and rights that end', 'Bí mật và quyền, hết việc là hết', [
  [1, 'Secrets, and rights that end when the work ends', 'Bí mật và quyền, hết việc là hết',
    '<p>Your laptop knows the database password of Co Trang, a key that spends Mr Dung’s money, and a copy of November with thousands of phone numbers.</p>',
    '<p>Máy bạn đang biết mật khẩu CSDL của Cò Trắng, một cái khoá tiêu tiền của anh Dũng, và một bản sao tháng Mười Một có hàng nghìn số điện thoại.</p>'],
  [2, 'The plumber’s key', 'Chìa khoá của anh thợ nước',
    '<p>At Co Trang: read orders, ask the model, write receipts. Three jobs, three keys.</p>',
    '<p>Ở Cò Trắng: đọc đơn, hỏi mô hình, ghi phiếu thu. Ba việc, ba khoá.</p>'],
  [3, 'A small file that only the tool can read', 'Một tệp nhỏ, chỉ công cụ đọc được',
    '<p>On Windows this check does nothing: rights live in the properties of the file there, and we have not tried it.</p>',
    '<p>Trên Windows, phép kiểm này không làm gì: ở đó quyền nằm trong thuộc tính của tệp, và bọn mình chưa thử.</p>'],
  [4, 'Change the key while people work', 'Đổi khoá trong lúc mọi người đang làm',
    '<p>40 questions in a row. Cancel first: 9 of 40 fail, from question 15 to 23. Create first: 0 of 40 fail, and the old key is last seen at question 14. The provider is a fake inside the program. ⏸ The key has leaked: what now? Then there is no time for step 3. Cancel at once, nine failed questions are the smaller damage.</p>',
    '<p>Nhà cung cấp ở đây là giả, chạy ngay trong tệp. ⏸ Còn khi khoá đã lộ thì sao? Không có thời gian cho bước 3: huỷ ngay, 9 câu hỏi hỏng là cái hại nhỏ hơn.</p>'],
  [5, 'A register of rights', 'Sổ ghi quyền',
    '<p>The output: the key of the accounting software and the VPN have no end date. Then the list for your last day: server account, VPN, group chat, copy of the database, each with a name that confirms.</p>',
    '<p>Bên dưới là danh sách trả lại cho ngày cuối, mỗi dòng có tên người xác nhận.</p>'],
  [6, 'The last day: what is left on your laptop?', 'Ngày cuối: máy bạn còn sót gì?',
    '<p>A model of a laptop after eight weeks: an old database in the bin, a file with 37 order codes in the downloads, and the project database. Three files.</p>',
    '<p>Thử trên mô hình một chiếc máy sau tám tuần. Tìm xong, hãy tự nhìn qua tên các thư mục nữa.</p>'],
  [7, 'Trap: a copy "in case they call"', 'Bẫy: giữ một bản "lỡ họ gọi lại"',
    '<p>An API key in a repository that is public now? Cancel the key first, clean the repository afterwards.</p>',
    '<p>Có khoá API nằm trong kho mã giờ đã công khai? Huỷ khoá trước, dọn kho mã sau.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: 8.4, CI/CD when you may not deploy yourself.</p>',
    '<p>Bài tiếp: 8.4, CI/CD khi bạn không được tự deploy.</p>'],
]);
