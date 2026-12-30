import { chuong } from './_ch1.mjs';

export const ds = [
  {
    ten: 'The same name in two folders',
    kn: ['absolute path', 'relative path', 'working directory'],
    canh: [
      'Your practice folder has two copies of notes.txt. One is in api and the other is in api/src. You are standing in api/src. You want to identify the copy that ls will show for the path below.',
      'Sân tập có hai bản notes.txt. Một bản ở api, bản kia ở api/src. Bạn đang đứng trong api/src. Bạn muốn biết ls sẽ chỉ tới bản nào với đường dẫn dưới đây.',
    ],
    xem: [['ls ./notes.txt', './notes.txt']],
    hoi: ['Which copy does ./notes.txt point to?', 'Đường dẫn ./notes.txt chỉ tới bản nào?'],
    chon: ['api/src/notes.txt', 'api/notes.txt', '/notes.txt'],
    goiY: [
      ['Read the first component before the slash.', 'Đọc phần đầu tiên trước dấu gạch chéo.'],
      ['A single dot leaves you where you are.', 'Một dấu chấm giữ bạn ở nguyên chỗ đứng.'],
      ['Start in api/src and add the file name.', 'Bắt đầu từ api/src rồi thêm tên file.'],
    ],
    lyDo: [
      ['The dot in ./notes.txt stands for api/src, so ls finds api/src/notes.txt. The output keeps the spelling you supplied.', 'Dấu chấm trong ./notes.txt chỉ api/src, nên ls tìm thấy api/src/notes.txt. Kết quả giữ cách viết bạn đã gõ.'],
      ['The copy in api is one level up. You would need ../notes.txt for that one.', 'Bản ở api nằm cao hơn một cấp. Muốn chỉ tới bản đó, bạn cần ../notes.txt.'],
      ['A path starting with / starts at the filesystem root. Here the first character is a dot.', 'Đường dẫn bắt đầu bằng / đi từ gốc hệ thống file. Ở đây ký tự đầu tiên là dấu chấm.'],
    ],
  },
  {
    ten: 'A tilde in a message',
    kn: ['tilde expansion', 'quotes', 'echo'],
    canh: [
      'You are writing a note for a classmate. The first command printed your own home path. You add double quotes in the second command. In the output below, … stands for the full path to the practice account’s home directory.',
      'Bạn viết hướng dẫn cho bạn cùng lớp. Lệnh đầu in đường dẫn tới thư mục nhà của bạn. Bạn thêm nháy kép ở lệnh thứ hai. Trong kết quả dưới đây, … thay cho đường dẫn đầy đủ tới thư mục nhà của tài khoản thực hành.',
    ],
    xem: [['echo ~/api', '…/api']],
    hoi: ['What does Bash print for the second line, <code>echo "~/api"</code>?', 'Bash in gì cho dòng thứ hai, <code>echo "~/api"</code>?'],
    chon: ['~/api', '…/api', '"~/api"'],
    kiem: [['echo "~/api"', '~/api']],
    goiY: [
      ['Which character can Bash expand before echo runs?', 'Bash có thể khai triển ký tự nào trước khi echo chạy?'],
      ['Double quotes protect the tilde here.', 'Trong trường hợp này, nháy kép giữ nguyên dấu ngã.'],
      ['Bash removes the quotes before passing the text to echo.', 'Bash bỏ dấu nháy trước khi chuyển chữ cho echo.'],
    ],
    lyDo: [
      ['In echo "~/api", the quotes keep ~ literal. Bash removes the quotes and echo receives ~/api.', 'Trong echo "~/api", nháy kép giữ nguyên ~. Bash bỏ dấu nháy và echo nhận ~/api.'],
      ['The result …/api belongs to the first line. Bash expands an unquoted ~ at the start of the path.', 'Kết quả …/api thuộc dòng đầu. Bash khai triển ~ ở đầu đường dẫn khi nó nằm ngoài nháy.'],
      ['The output does not include the double quotes. They tell Bash how to read the argument.', 'Kết quả không chứa dấu nháy kép. Chúng chỉ cho Bash cách đọc tham số.'],
    ],
  },
  {
    ten: 'Two jobs for one path',
    kn: ['basename', 'dirname', 'path components'],
    canh: [
      'A teammate sends you a relative path to a test report. You want the folder for a later cd command. The first command below gave you the file name. You need to keep the entire folder path.',
      'Bạn cùng nhóm gửi đường dẫn tương đối tới báo cáo kiểm thử. Bạn cần lấy đường dẫn thư mục để lát nữa dùng với cd. Lệnh đầu tiên dưới đây cho tên file. Bạn cần giữ trọn phần đường dẫn thư mục.',
    ],
    xem: [['basename api/tests/run.log', 'run.log']],
    hoi: ['Which command prints exactly api/tests?', 'Lệnh nào in đúng api/tests?'],
    chon: ['dirname api/tests/run.log', 'basename api/tests/run.log', 'dirname api/tests'],
    kiem: [['dirname api/tests/run.log', 'api/tests'], ['dirname api/tests', 'api']],
    goiY: [
      ['Find the last slash.', 'Tìm dấu gạch chéo cuối cùng.'],
      ['basename kept the part to its right. You need the part to its left.', 'basename giữ phần bên phải. Bạn cần phần bên trái.'],
      ['Give dirname the original path, including run.log.', 'Đưa cho dirname đường dẫn ban đầu, gồm cả run.log.'],
    ],
    lyDo: [
      ['dirname api/tests/run.log removes the last component, run.log, leaving api/tests.', 'dirname api/tests/run.log bỏ thành phần cuối là run.log, để lại api/tests.'],
      ['basename api/tests/run.log keeps only run.log, as the terminal already showed.', 'basename api/tests/run.log chỉ giữ run.log, đúng như kết quả trên màn hình.'],
      ['dirname api/tests removes tests because it is now the last component. That leaves api.', 'dirname api/tests bỏ tests vì lúc này tests là thành phần cuối. Kết quả chỉ còn api.'],
    ],
  },
  {
    ten: 'A report folder two levels up',
    kn: ['parent directory', 'relative path', 'quoting'],
    canh: [
      'You are in api/src. The parent of api contains a folder named Bao cao. There is no Bao cao inside api. Your partner tried cd ../../Bao cao and Bash rejected it. Fix it with a single relative cd command.',
      'Bạn đang ở api/src. Thư mục cha của api có thư mục tên Bao cao. Bên trong api không có Bao cao. Bạn cùng nhóm thử cd ../../Bao cao và Bash báo lỗi. Hãy sửa bằng một lệnh cd dùng đường dẫn tương đối.',
    ],
    hoi: ['Which command takes you to Bao cao?', 'Lệnh nào đưa bạn tới Bao cao?'],
    chon: ['cd "../../Bao cao"', 'cd "../Bao cao"', 'cd ../../Bao cao', 'cd "./Bao cao"'],
    kiem: [['cd "../../Bao cao"\npwd', '…/Bao cao']],
    loi: ['cd "../Bao cao"', 'cd ../../Bao cao', 'cd "./Bao cao"'],
    goiY: [
      ['Count the moves from src to the folder containing api.', 'Đếm số lần đi lên từ src tới thư mục chứa api.'],
      ['Each .. moves up one level. The space in Bao cao must stay inside one argument.', 'Mỗi .. đi lên một cấp. Dấu cách trong Bao cao phải nằm trong cùng một tham số.'],
      ['Start with ../../ and quote the full path through cao.', 'Bắt đầu bằng ../../ và bọc nháy cả đường dẫn đến hết chữ cao.'],
    ],
    lyDo: [
      ['In cd "../../Bao cao", the first .. reaches api and the second reaches its parent. The quotes keep Bao cao together as one name.', 'Trong cd "../../Bao cao", .. đầu tiên lên api, .. thứ hai lên thư mục cha của api. Nháy kép giữ Bao cao thành một tên.'],
      ['cd "../Bao cao" goes up only once and looks inside api.', 'cd "../Bao cao" chỉ lên một cấp rồi tìm bên trong api.'],
      ['cd ../../Bao cao splits the path into ../../Bao and cao at the space. Bash on Linux then says too many arguments. The older Bash on macOS says No such file or directory. Same cause, two messages.', 'cd ../../Bao cao tách đường dẫn thành ../../Bao và cao ở dấu cách. Bash trên Linux báo too many arguments. Bash đời cũ có sẵn trên macOS báo No such file or directory. Cùng một nguyên nhân, hai câu báo lỗi.'],
      ['cd "./Bao cao" keeps the name intact but looks inside src. The dot means the current folder.', 'cd "./Bao cao" giữ nguyên tên nhưng lại tìm bên trong src. Dấu chấm chỉ thư mục hiện tại.'],
    ],
  },
];

const moduleCu = chuong('lnx-1-2-duong-dan', 'Absolute and relative paths', ds);

import { themLuyen } from "./_tu-luyen.mjs";
export default themLuyen("lnx-1-2-duong-dan", moduleCu);
