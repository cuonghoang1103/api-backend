/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-08-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-08-1', 'Where will it run?', 'Nó sẽ chạy ở đâu?', [
  [1, 'Where will it run?', 'Nó sẽ chạy ở đâu?',
    '<p>This chapter does not teach deployment from zero: that is in the courses VPS and Docker. Here you learn what changes when the machine, the rules and the button belong to somebody else.</p>',
    '<p>Chương này không dạy triển khai từ đầu: phần đó có ở khoá Deploy lên VPS và khoá Docker. Ở đây bạn học phần khác đi khi cái máy, luật lệ và cái nút bấm đều là của người khác.</p>'],
  [2, 'One plant, four places', 'Một chậu cây, bốn chỗ để',
    '<p>Co Trang takes the third place. Khoa’s rule comes with it: install nothing, no Docker, no internet, except the addresses that you ask for.</p>',
    '<p>Cò Trắng chọn chỗ thứ ba. Đổi lại là luật của anh Khoa: không cài thêm gì, không Docker, không internet, trừ đúng những địa chỉ bạn xin.</p>'],
  [3, 'Ask the machine', 'Hỏi cái máy',
    '<p>The rows: system, Python, SQLite, free disk, can it write here, does it run as administrator, is the port free, proxy, clock, Docker. It comes from a real Linux machine without network.</p>',
    '<p>Kết quả này lấy từ một máy Linux thật, trong một góc riêng không có mạng. Máy bạn sẽ in ra khác, và đó chính là mục đích.</p>'],
  [4, 'What you do with each line', 'Mỗi dòng thì bạn làm gì',
    '<p>⏸ Stop: which of these lines would you have forgotten to ask about?</p>',
    '<p>⏸ Dừng lại: dòng nào trong đây bạn vốn sẽ quên hỏi?</p>'],
  [5, 'Ask Khoa: eight questions', 'Hỏi anh Khoa: tám câu',
    '<p>The other six: power cut, does it start again by itself, hours that are forbidden (7 to 8, the delivery list), who else gets in, who stands in for you, how a new version reaches you.</p>',
    '<p>Sáu câu còn lại: mất điện thì sao, có tự bật lại không, giờ nào cấm đụng vào (7 tới 8 giờ, in danh sách giao), còn ai vào được, anh ốm thì ai làm, bản mới đưa bằng cách nào.</p>'],
  [6, 'Trap: "only for the test, on my machine"', 'Bẫy: "thử thôi mà, để tạm trên máy em"',
    '<p>Choosing between a platform, a server and Kubernetes for your own product: lesson 14.3 of the VPS course.</p>',
    '<p>Chọn giữa nền tảng có sẵn, một máy chủ và Kubernetes cho sản phẩm của chính bạn: bài 14.3 của khoá VPS.</p>'],
  [7, 'Practice: a place for the clinic', 'Thực hành: chỗ chạy cho phòng khám',
    '<p>One good answer: a small cloud account in the name of the clinic, paid with its card. Reminders still go out when the network at the desk is down.</p>',
    '<p>Một đáp án tốt: một tài khoản đám mây nhỏ đứng tên phòng khám, trả bằng thẻ của phòng khám. Tin nhắc vẫn đi dù mạng ở quầy đang rớt.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: 8.2, installing where there is no internet.</p>',
    '<p>Bài tiếp: 8.2, cài ở nơi không có internet.</p>'],
]);
