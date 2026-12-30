import { chuong } from './_ch1.mjs';

export const ds = [
  {
    ten: 'The mark after the name',
    kn: ['ls -F', 'directory', 'symbolic link'],
    canh: [
      'A teammate asks you to enter a directory in a folder with three entries. You want the directory itself, without following a link. The first listing shows the names. The second adds a mark to each name.',
      'Bạn cùng nhóm nhờ bạn vào một thư mục trong nơi có ba mục. Bạn muốn vào chính thư mục đó, không đi qua liên kết. Danh sách đầu hiện tên. Danh sách thứ hai thêm ký hiệu sau mỗi tên.',
    ],
    xem: [['ls', 'latest\nlogs\nstart'], ['ls -F', 'latest@\nlogs/\nstart*']],
    hoi: ['Which command enters the directory directly?', 'Lệnh nào vào thẳng thư mục đó?'],
    chon: ['cd logs', 'cd latest', 'cd start'],
    kiem: [['cd logs\npwd', '…/loai/logs'], ['cd latest\npwd', '…/loai/latest']],
    loi: ['cd start'],
    goiY: [
      ['Compare the two listings. Which characters were added?', 'So hai danh sách. Ký tự nào được thêm vào?'],
      ['The slash marks a directory. The at sign marks a link.', 'Dấu gạch chéo đánh dấu thư mục. Dấu @ đánh dấu liên kết.'],
      ['Use cd with the original name beside the slash.', 'Dùng cd với tên gốc đứng trước dấu gạch chéo.'],
    ],
    lyDo: [
      ['cd logs enters the directory marked by /. The first listing confirms that its name is logs.', 'cd logs vào thư mục được đánh dấu bằng /. Danh sách đầu xác nhận tên thư mục là logs.'],
      ['cd latest works in this example, but @ tells you it goes through a symbolic link.', 'cd latest chạy được trong ví dụ này, nhưng @ cho biết bạn đi qua liên kết tượng trưng.'],
      ['The star marks start as executable. Here it is a file, so cd start cannot enter it.', 'Dấu sao cho biết start là file chạy được. Ở đây nó là file nên cd start không thể vào đó.'],
    ],
  },
  {
    ten: 'A report with a misleading suffix',
    kn: ['file', 'extension', 'content'],
    canh: [
      'A classmate sent report.pdf. The PDF reader refuses it. Before asking for another copy, you run file on the download to see what its contents look like.',
      'Bạn cùng lớp gửi report.pdf. Trình đọc PDF không mở được. Trước khi xin bản khác, bạn chạy file trên bản tải về để xem nội dung có dạng gì.',
    ],
    xem: [['file report.pdf', 'report.pdf: ASCII text']],
    hoi: ['What can you conclude from this result?', 'Bạn rút ra được điều gì từ kết quả này?'],
    chon: [['ASCII text', 'Văn bản ASCII'], ['PDF document', 'Tài liệu PDF'], ['Empty file', 'File rỗng']],
    goiY: [
      ['Read the words after the colon.', 'Đọc phần sau dấu hai chấm.'],
      ['The name came from the sender. The type came from inspecting the contents.', 'Tên do người gửi đặt. Loại file do lệnh kiểm tra nội dung nhận dạng.'],
      ['Use the type reported by file even if the suffix suggests something else.', 'Dựa vào loại mà file báo, dù phần đuôi tên gợi ý điều khác.'],
    ],
    lyDo: [
      ['file identifies the contents as ASCII text. You can inspect the first few lines as text to see what was sent.', 'file nhận dạng nội dung là văn bản ASCII. Bạn có thể xem vài dòng đầu dưới dạng văn bản để biết bạn mình đã gửi gì.'],
      ['The suffix .pdf alone cannot establish that the contents form a PDF document.', 'Chỉ riêng đuôi .pdf không đủ để kết luận nội dung là tài liệu PDF.'],
      ['A failed attempt to open a PDF does not imply an empty file. Here file found text.', 'Trình đọc PDF mở thất bại không có nghĩa file rỗng. Ở đây file đã nhận ra văn bản.'],
    ],
  },
  {
    ten: 'Which log takes the most space?',
    kn: ['ls -S', 'size', 'sort order'],
    canh: [
      'You need to inspect the largest of three regular log files first. All three have different sizes. A teammate shows you two listings from the same folder. The second uses a capital S.',
      'Bạn cần kiểm tra file log lớn nhất trước. Cả ba đều là file thường và có kích thước khác nhau. Bạn cùng nhóm cho xem hai danh sách từ cùng thư mục. Danh sách thứ hai dùng chữ S hoa.',
    ],
    xem: [['ls', 'api.log\njob.log\nweb.log'], ['ls -S', 'web.log\napi.log\njob.log']],
    hoi: ['Which log has the largest size in bytes?', 'Log nào có kích thước tính theo byte lớn nhất?'],
    chon: ['web.log', 'api.log', 'job.log'],
    goiY: [
      ['Which listing answers a question about size?', 'Danh sách nào trả lời câu hỏi về kích thước?'],
      ['Capital S sorts by size. There is no -r here.', 'Chữ S hoa sắp theo kích thước. Ở đây không có -r.'],
      ['Read the first name in the second listing.', 'Đọc tên đầu tiên của danh sách thứ hai.'],
    ],
    lyDo: [
      ['ls -S puts the largest file first, so web.log has the most bytes. You can compare positions without seeing the byte counts.', 'ls -S đặt file lớn nhất lên đầu, nên web.log có nhiều byte nhất. Bạn có thể so thứ tự mà không cần thấy số byte.'],
      ['api.log comes first in the plain listing because of its name. In the size listing it comes second.', 'api.log đứng đầu danh sách thường vì tên của nó. Trong danh sách theo kích thước, nó đứng thứ hai.'],
      ['job.log is at the bottom of the size listing, so it is the smallest of the three.', 'job.log ở cuối danh sách theo kích thước, nên nó nhỏ nhất trong ba file.'],
    ],
  },
  {
    ten: 'The newest log next to the prompt',
    kn: ['ls -t', 'ls -r', 'mtime'],
    canh: [
      'Three log files have distinct sizes and modification times. In this lab, ls shows one name per line. You want the most recently modified file last, just above the prompt. A single ls command must work even when the next update changes the order.',
      'Ba file log có kích thước và thời điểm sửa nội dung khác nhau. Trong sân tập này, ls hiện mỗi dòng một tên. Bạn muốn file mới sửa nhất nằm cuối, ngay trên dấu nhắc. Một lệnh ls phải làm được việc đó kể cả khi lần cập nhật sau làm đổi thứ tự.',
    ],
    xem: [['ls -t', 'job.log\nweb.log\napi.log']],
    hoi: ['Which command gives the required order?', 'Lệnh nào cho thứ tự cần tìm?'],
    chon: ['ls -tr', 'ls -t', 'ls -r', 'ls -Sr'],
    kiem: [['ls -tr', 'api.log\nweb.log\njob.log'], ['ls -r', 'web.log\njob.log\napi.log'], ['ls -Sr', 'job.log\napi.log\nweb.log']],
    goiY: [
      ['Which name is newest in the listing you have?', 'Tên nào mới nhất trong danh sách đang có?'],
      ['Keep the time sort and reverse its direction.', 'Giữ cách sắp theo thời gian và đảo chiều.'],
      ['Combine t and r. Check that job.log moves to the bottom.', 'Ghép t với r. Kiểm tra xem job.log có xuống cuối không.'],
    ],
    lyDo: [
      ['ls -tr sorts by modification time and reverses that order. The result is api.log, web.log, job.log from oldest to newest.', 'ls -tr sắp theo thời điểm sửa nội dung rồi đảo thứ tự. Kết quả là api.log, web.log, job.log từ cũ nhất tới mới nhất.'],
      ['ls -t alone puts job.log first, as the supplied listing shows.', 'Chỉ dùng ls -t thì job.log đứng đầu, đúng như danh sách đã cho.'],
      ['ls -r reverses the name order here. The last name would be api.log, the oldest file.', 'ls -r ở đây đảo thứ tự theo tên. Tên cuối sẽ là api.log, file cũ nhất.'],
      ['ls -Sr reverses the size order. It puts the largest file, web.log, last even though job.log was modified more recently.', 'ls -Sr đảo thứ tự theo kích thước. Nó đặt file lớn nhất là web.log ở cuối dù job.log mới được sửa hơn.'],
    ],
  },
];

const moduleCu = chuong('lnx-1-4-nhin-ky-mot-file', 'Looking closely at a file', ds);

import { themLuyen } from "./_tu-luyen.mjs";
export default themLuyen("lnx-1-4-nhin-ky-mot-file", moduleCu);
