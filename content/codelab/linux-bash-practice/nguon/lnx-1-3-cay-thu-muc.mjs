import { chuong } from './_ch1.mjs';

export const ds = [
  {
    ten: 'The port after a restart',
    kn: ['/etc', '/var/log', '/home'],
    canh: [
      'Atlas listens on the wrong port after a restart. The administrator set the port in a text file for the whole Linux machine. From the root of the practice tree you find three files with the same name. You need the setting itself.',
      'Atlas nghe sai cổng sau khi khởi động lại. Quản trị viên đặt cổng trong file văn bản dùng chung cho cả máy Linux. Từ gốc cây mẫu bạn tìm thấy ba file cùng tên. Bạn cần tìm chính thiết lập đó.',
    ],
    xem: [['ls etc/atlas', 'port.txt'], ['ls var/log/atlas', 'port.txt'], ['ls home/an/atlas', 'port.txt']],
    hoi: ['Where would you look first for the setting?', 'Bạn sẽ tìm thiết lập đó ở đâu trước?'],
    chon: ['/etc/atlas/port.txt', '/var/log/atlas/port.txt', '/home/an/atlas/port.txt'],
    goiY: [
      ['Who chose the port?', 'Ai chọn số cổng?'],
      ['Separate the setting from the events the service records.', 'Phân biệt thiết lập với các sự kiện dịch vụ ghi lại.'],
      ['Look for the branch for machine-wide configuration.', 'Tìm nhánh chứa cấu hình chung cho cả máy.'],
    ],
    lyDo: [
      ['/etc/atlas/port.txt fits a setting an administrator maintains for the whole machine. The value can be there before the service handles any requests.', '/etc/atlas/port.txt phù hợp với thiết lập do quản trị viên quản lý cho cả máy. Giá trị có thể đã ở đó từ trước khi dịch vụ nhận yêu cầu đầu tiên.'],
      ['/var/log/atlas is a good place to check what happened at startup. A log can report the port without being the source of the setting.', '/var/log/atlas giúp kiểm tra chuyện gì xảy ra khi khởi động. Log có thể ghi số cổng đã dùng nhưng không phải nơi đặt cấu hình.'],
      ['/home/an/atlas belongs to An’s personal tree. The request concerns the whole machine.', '/home/an/atlas thuộc cây thư mục riêng của An. Yêu cầu ở đây áp dụng cho cả máy.'],
    ],
  },
  {
    ten: 'A log and a database',
    kn: ['/var', 'logs', 'persistent data'],
    canh: [
      'A library service keeps a record of failed checkouts and a database of current loans. Both grow during the day. You are at the top of a practice copy of the Linux tree. Each of the two folders below contains a directory called books.',
      'Dịch vụ thư viện ghi lại các lần mượn thất bại và giữ cơ sở dữ liệu những lượt mượn đang mở. Cả hai đều lớn dần trong ngày. Bạn đứng ở gốc cây Linux mẫu. Mỗi thư mục dưới đây đều có một thư mục books.',
    ],
    xem: [['ls var/log', 'books'], ['ls var/lib', 'books']],
    hoi: ['Which path would you check for the loan database?', 'Bạn sẽ kiểm tra đường dẫn nào để tìm cơ sở dữ liệu lượt mượn?'],
    chon: ['/var/lib/books', '/var/log/books', '/etc/books'],
    goiY: [
      ['Both names end in books. Compare the middle components.', 'Cả hai tên đều kết thúc bằng books. So thành phần ở giữa.'],
      ['The service updates its loan records whenever a book goes out or comes back.', 'Dịch vụ cập nhật dữ liệu mỗi lần có người mượn hoặc trả sách.'],
      ['Look for the branch that holds application data under /var.', 'Tìm nhánh chứa dữ liệu ứng dụng bên dưới /var.'],
    ],
    lyDo: [
      ['/var/lib/books is the usual location for the service’s changing data. A loan stays in the database until the service updates it.', '/var/lib/books là nơi thường đặt dữ liệu thay đổi của dịch vụ. Một lượt mượn nằm trong cơ sở dữ liệu cho tới khi dịch vụ cập nhật nó.'],
      ['/var/log/books holds the history of events such as failed checkouts. Those entries serve a different purpose from the current loan records.', '/var/log/books giữ lịch sử sự kiện như các lần mượn thất bại. Các dòng log này có mục đích khác với dữ liệu lượt mượn đang mở.'],
      ['/etc/books would hold configuration such as the loan period. The list of current borrowers changes during normal use.', '/etc/books có thể chứa cấu hình như thời hạn mượn. Danh sách người đang mượn thay đổi khi dịch vụ hoạt động.'],
    ],
  },
  {
    ten: 'The next boot',
    kn: ['/run', '/tmp', '/var/tmp'],
    canh: [
      'A conversion job leaves an unfinished result on a Linux lab machine. You can recreate it later, but you want to resume after tomorrow’s reboot. Choose a temporary location intended to survive a reboot.',
      'Một công việc chuyển đổi dữ liệu để lại kết quả dở dang trên máy Linux thực hành. Bạn có thể làm lại sau này nhưng muốn tiếp tục sau lần khởi động lại ngày mai. Hãy chọn nơi lưu tạm được thiết kế để dùng qua lần khởi động lại.',
    ],
    hoi: ['Where would you save the unfinished result?', 'Bạn sẽ lưu kết quả dở dang ở đâu?'],
    chon: ['/var/tmp', '/tmp', '/run'],
    goiY: [
      ['The result is temporary, but you need it across two boots.', 'Kết quả chỉ dùng tạm nhưng bạn cần nó qua hai lần khởi động máy.'],
      ['Rule out the directory for state since the current boot.', 'Loại thư mục dành cho trạng thái từ lần khởi động hiện tại.'],
      ['Compare the two paths that end in tmp.', 'So hai đường dẫn kết thúc bằng tmp.'],
    ],
    lyDo: [
      ['/var/tmp is intended for temporary files that need to survive a reboot. It can still be cleaned up later.', '/var/tmp dành cho file tạm cần tồn tại qua lần khởi động lại. Hệ thống vẫn có thể dọn file này về sau.'],
      ['/tmp can be cleared during a reboot, so you could lose the unfinished result.', '/tmp có thể bị dọn khi khởi động lại, khiến bạn mất kết quả đang làm dở.'],
      ['/run holds state for the current boot, such as process IDs. A new boot starts that state afresh.', '/run giữ trạng thái của lần khởi động hiện tại, chẳng hạn mã tiến trình. Lần khởi động mới tạo lại trạng thái đó từ đầu.'],
    ],
  },
  {
    ten: 'Two copies of a command',
    kn: ['/usr/local/bin', '/usr/bin', 'relative paths'],
    canh: [
      'A package provides check in /usr/bin. Your team installed its own script of the same name in /usr/local/bin. In the practice tree, bin at the root links to usr/bin. You are standing in usr/bin. List the team script by its relative path without changing directories.',
      'Một gói phần mềm cung cấp check trong /usr/bin. Nhóm bạn tự cài script cùng tên vào /usr/local/bin. Trong cây mẫu, bin ở gốc là liên kết tới usr/bin. Bạn đang đứng ở usr/bin. Hãy liệt kê script của nhóm bằng đường dẫn tương đối mà vẫn đứng nguyên chỗ.',
    ],
    xem: [['ls', 'check'], ['ls ../local/bin', 'check']],
    hoi: ['Which path reaches the script in usr/local/bin?', 'Đường dẫn nào tới script trong usr/local/bin?'],
    chon: ['ls ../local/bin/check', 'ls ./check', 'ls ../../bin/check', 'ls ./local/bin/check'],
    kiem: [['ls ../local/bin/check', '../local/bin/check'], ['ls ./check', './check'], ['ls ../../bin/check', '../../bin/check']],
    loi: ['ls ./local/bin/check'],
    goiY: [
      ['Find the common parent of usr/bin and usr/local/bin.', 'Tìm thư mục cha chung của usr/bin và usr/local/bin.'],
      ['One .. takes you from usr/bin to usr.', 'Một .. đưa bạn từ usr/bin lên usr.'],
      ['From usr, follow local, then bin, then check.', 'Từ usr, đi qua local, rồi bin, rồi đến check.'],
    ],
    lyDo: [
      ['ls ../local/bin/check goes up to usr and then down into local/bin. That is the branch for the team’s manually installed script.', 'ls ../local/bin/check lên usr rồi đi xuống local/bin. Đây là nhánh chứa script nhóm tự cài.'],
      ['ls ./check names the packaged copy in the current usr/bin directory.', 'ls ./check chỉ bản do gói phần mềm cung cấp trong usr/bin hiện tại.'],
      ['ls ../../bin/check goes up to the root of the tree. Here bin is a link to usr/bin, so this reaches the packaged copy again.', 'ls ../../bin/check lên gốc cây. Ở đây bin là liên kết tới usr/bin, nên bạn lại gặp bản do gói phần mềm cung cấp.'],
      ['ls ./local/bin/check looks for local inside usr/bin. The local directory is beside bin under usr.', 'ls ./local/bin/check tìm local bên trong usr/bin. Thư mục local nằm cạnh bin dưới usr.'],
    ],
  },
];

const moduleCu = chuong('lnx-1-3-cay-thu-muc', 'The filesystem hierarchy', ds);

import { themLuyen } from "./_tu-luyen.mjs";
export default themLuyen("lnx-1-3-cay-thu-muc", moduleCu);
