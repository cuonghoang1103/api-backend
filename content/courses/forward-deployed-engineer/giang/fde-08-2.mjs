/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-08-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-08-2', 'Installing where there is no internet', 'Cài ở nơi không có internet', [
  [1, 'Installing where there is no internet', 'Cài ở nơi không có internet',
    '<p>Khoa installs it from a USB stick, on a machine without internet. No git clone, no pip install, no “let me quickly fix that”.</p>',
    '<p>Anh Khoa sẽ cài, từ một cái USB, trên một máy không ra được internet. Không git clone, không pip install, không có chuyện “để em vào sửa nhanh cái”.</p>'],
  [2, 'Three days in the forest', 'Đi rừng ba ngày',
    '<p>34 files, 524 KB, and a code to read on the phone. Pack twice, or on another machine: the same sixteen characters. Your code differs if one character in one file differs.</p>',
    '<p>Đóng gói hai lần, hoặc trên máy khác, thì mã không đổi. Mã của bạn sẽ khác nếu có một tệp khác dù chỉ một chữ.</p>'],
  [3, 'File and code travel on two roads', 'Tệp và mã đi bằng hai đường',
    '<p>⏸ Why is a list of checksums inside the file worth nothing? Whoever changes the file changes the list, too. The output says: not installed, the code does not match, do not try again, call the sender.</p>',
    '<p>⏸ Vì sao danh sách mã kiểm nằm bên trong tệp thì chẳng chứng minh gì? Vì ai sửa được tệp thì sửa luôn danh sách.</p>'],
  [4, 'Installing is not yet using', 'Cài chưa phải là dùng',
    '<p>The output: version 1.0 installed, seven files added to the data, not in use yet. Then: version 1.0 in use, switch off and on. Our first version named the folder too early: after a power cut it said “exists already”, with half of the files.</p>',
    '<p>Bản đầu của bọn mình đặt tên thư mục sớm quá: mất điện xong nó báo “đã có”, trong khi thiếu cả nửa số tệp.</p>'],
  [5, 'In March somebody edits on the server', 'Tháng ba, có người sửa thẳng trên máy chủ',
    '<p>Hanh’s handbook is copied only if there is none yet. If your default has changed, the program says so, and you ask her.</p>',
    '<p>Sổ tay của chị Hạnh chỉ được chép khi ở đó chưa có. Bản mặc định mới có khác thì chương trình nói ra, để hỏi chị.</p>'],
  [6, 'When you really need a library', 'Khi thật sự cần một thư viện',
    '<p>System and Python version: exactly two lines that hoi_may.py has printed. The best library here is the one that you do not need: the whole tool uses only what comes with Python.</p>',
    '<p>Hệ máy và bản Python: đúng hai dòng mà hoi_may.py đã in ra. Còn thư viện tốt nhất ở đây là thư viện không cần tới: cả công cụ này chỉ dùng thứ có sẵn trong Python.</p>'],
  [7, 'Trap: "it runs fine", with the network on', 'Bẫy: "chạy ngon mà", vì lúc đó có mạng',
    '<p>The expensive one is the empty chart: no error, only an empty box, and the customer thinks that there is no data.</p>',
    '<p>Cái đắt nhất là biểu đồ trống trơn: không báo gì, chỉ là một ô trống, và khách tưởng là không có dữ liệu.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: 8.3, secrets and rights that end when the work ends.</p>',
    '<p>Bài tiếp: 8.3, bí mật và quyền, hết việc là hết.</p>'],
]);
