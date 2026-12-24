/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-00-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-00-3', 'Your lab: data, a small model and Python 3.14, without a paid key', 'Phòng thí nghiệm của bạn: dữ liệu, một mô hình nhỏ và Python 3.14, không cần khoá trả tiền', [
  [1, 'Your lab: data, a small model and Python 3.14', 'Phòng thí nghiệm: dữ liệu, mô hình nhỏ và Python 3.14',
    '<p>Everything in this course runs on your computer: no account, no card, no graphics card needed. You need about one gigabyte of free disk, and the first download takes a few minutes. After that you can learn on a train without a network.</p>',
    '<p>Mọi thứ trong khoá này chạy trên máy của bạn: không tài khoản, không thẻ, không cần card đồ hoạ. Bạn cần khoảng một gigabyte đĩa trống, và lần tải đầu mất vài phút. Sau đó ngồi trên tàu không có mạng vẫn học được.</p>'],
  [2, 'The data', 'Dữ liệu',
    '<p>The text of laws is free to use in Vietnam; comments of commercial law sites are not, so they are not in the folder. Articles 59, 61, 139 and 154 are there twice, each version with the days for which it is valid.</p>',
    '<p>Văn bản luật thì được dùng tự do; phần bình luận của các trang luật thương mại thì có bản quyền, nên trong thư mục không có. Các Điều 59, 61, 139 và 154 có mặt hai lần, mỗi bản ghi rõ áp dụng từ ngày nào tới ngày nào.</p>'],
  [3, 'Python 3.14 next to yours', 'Python 3.14 bên cạnh bản bạn đang có',
    '<p>Your other projects keep their version.</p>',
    '<p>Các dự án khác của bạn vẫn giữ bản của chúng.</p>'],
  [4, 'The model: fixed version, checked byte by byte', 'Mô hình: ghim phiên bản, kiểm từng byte',
    '<p>The model is multilingual-e5-small by researchers of Microsoft, with the MIT licence. A model file is a program that somebody else wrote. The hash says: these are exactly the bytes this course was tried with.</p>',
    '<p>Mô hình là multilingual-e5-small của các nhà nghiên cứu Microsoft, giấy phép MIT. Tệp mô hình là chương trình do người khác viết. Mã băm nói rằng: đây đúng là những byte mà khoá này đã thử.</p>'],
  [5, 'The first index', 'Chỉ mục đầu tiên',
    '<p>Three small files that every lesson uses from now on. The seconds depend on your computer; a weak laptop may need a minute or two.</p>',
    '<p>Ba tệp nhỏ được dùng trong mọi bài từ đây. Số giây tuỳ máy bạn; laptop yếu có thể mất một hai phút.</p>'],
  [6, '⏸ The first search by meaning', '⏸ Lần tìm theo nghĩa đầu tiên',
    '<p>Two troubles of the next weeks already show. Search finds what is similar. It does not know what is valid, and it does not know who is asking.</p>',
    '<p>Hai rắc rối của mấy tuần tới đã lộ ra rồi. Tìm kiếm thì tìm thứ giống nhau. Nó không biết điều gì đang có hiệu lực, và không biết ai đang hỏi.</p>'],
  [7, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>And look at .gitignore: why are .venv, model and index in it, but not uv.lock? The first three are results. uv.lock is the recipe.</p>',
    '<p>Và xem tệp .gitignore: vì sao có .venv, model, index, mà không có uv.lock? Ba thứ đầu là kết quả, làm lại được. uv.lock là công thức.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: the ruler, before anything gets better.</p>',
    '<p>Bài tiếp: cây thước, trước khi cải tiến bất cứ thứ gì.</p>'],
]);
