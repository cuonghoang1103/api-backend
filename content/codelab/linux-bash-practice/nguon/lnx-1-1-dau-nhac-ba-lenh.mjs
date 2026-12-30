import { chuong } from './_ch1.mjs';

export const ds = [
  {
    ten: 'Which terminal is the lab?',
    kn: ['prompt', 'hostname', 'user'],
    canh: [
      'You have three terminals open. Your partner asks you to check the api folder on lab as the ordinary user an. All three prompts follow the Ubuntu Bash pattern from the lesson.',
      'Bạn mở ba cửa sổ terminal. Bạn cùng nhóm nhờ kiểm tra thư mục api trên máy lab bằng tài khoản thường an. Cả ba dấu nhắc đều theo mẫu Bash trên Ubuntu trong bài.',
    ],
    hoi: ['Which terminal should you use?', 'Bạn nên dùng cửa sổ nào?'],
    chon: ['an@lab:~/api$', 'an@prod:~/api$', 'root@lab:~/api#'],
    goiY: [
      ['Read the name after @ first.', 'Đọc tên sau @ trước.'],
      ['Compare the name before @ and the last character.', 'So tên trước @ và ký tự cuối dòng.'],
      ['Look for lab, an and a final $.', 'Tìm máy lab, tài khoản an và dấu $ ở cuối.'],
    ],
    lyDo: [
      ['In an@lab:~/api$, an is the user, lab is the host and ~/api is the folder. The $ marks an ordinary user here.', 'Trong an@lab:~/api$, an là người dùng, lab là máy, ~/api là thư mục. Dấu $ ở đây chỉ tài khoản thường.'],
      ['an@prod:~/api$ has the right user and folder on the wrong machine.', 'an@prod:~/api$ đúng người và thư mục nhưng nhầm máy prod.'],
      ['root@lab:~/api# is on lab, but root and # indicate the administrator account.', 'root@lab:~/api# đúng máy lab nhưng tên root và dấu # cho biết bạn đang dùng tài khoản quản trị.'],
    ],
  },
  {
    ten: 'The missing draft',
    kn: ['ls', 'dotfiles', 'options'],
    canh: [
      'Linh saved a draft as .notes beside the README. She ran ls and saw only README.md. You want to check for .notes without adding the two directory entries . and .. to the list.',
      'Linh lưu bản nháp tên .notes cạnh README. Bạn ấy chạy ls và chỉ thấy README.md. Bạn muốn kiểm tra có .notes hay không mà vẫn bỏ qua hai mục . và .. trong danh sách.',
    ],
    xem: [['ls', 'README.md']],
    hoi: ['Which command shows the draft without listing . and ..?', 'Lệnh nào hiện bản nháp mà bỏ qua . và ..?'],
    chon: ['ls -A', 'ls -a', 'ls -l'],
    kiem: [['ls -A', '.notes\nREADME.md'], ['ls -a', '.\n..\n.notes\nREADME.md']],
    goiY: [
      ['Look at the first character of .notes.', 'Nhìn ký tự đầu của .notes.'],
      ['Two flags show hidden names. Only one skips . and ..', 'Hai cờ hiện tên ẩn. Chỉ một cờ bỏ qua . và ..'],
      ['Compare uppercase A with lowercase a.', 'So chữ A hoa với chữ a thường.'],
    ],
    lyDo: [
      ['ls -A shows .notes and README.md. The capital A includes hidden names except . and ..', 'ls -A hiện .notes và README.md. Cờ A hoa lấy cả tên ẩn, trừ . và ..'],
      ['ls -a also shows the draft, but adds both . and ..', 'ls -a cũng hiện bản nháp nhưng thêm cả . và ..'],
      ['ls -l gives more detail about README.md while still hiding .notes.', 'ls -l cho thêm chi tiết về README.md nhưng vẫn giấu .notes.'],
    ],
  },
  {
    ten: 'A silent change of folder',
    kn: ['cd', 'pwd', 'working directory'],
    canh: [
      'You start in api. It contains src and logs. The src folder contains only app.ts. After cd src the prompt returns without a message. You run ls and see the following.',
      'Bạn bắt đầu ở api, bên trong có src và logs. Thư mục src chỉ có app.ts. Sau cd src, dấu nhắc trở lại mà không có thông báo. Bạn chạy ls và thấy kết quả sau.',
    ],
    xem: [['cd src', ''], ['ls', 'app.ts']],
    hoi: ['Which command now prints the full path of the folder you are in?', 'Lệnh nào bây giờ in đường dẫn đầy đủ của thư mục bạn đang đứng?'],
    chon: ['pwd', 'ls -A', 'cd ..'],
    kiem: [['cd src\npwd', '…/api/src']],
    goiY: [
      ['A successful cd usually prints nothing.', 'Lệnh cd thành công thường không in gì.'],
      ['The name app.ts tells you what is inside. What tells you where you are?', 'Tên app.ts cho biết bên trong có gì. Lệnh nào cho biết bạn đang ở đâu?'],
      ['Use the command that prints the working directory.', 'Dùng lệnh in thư mục làm việc.'],
    ],
    lyDo: [
      ['pwd prints the full path ending in /api/src. The quiet cd succeeded, as the listing of app.ts confirms.', 'pwd in đường dẫn đầy đủ kết thúc bằng /api/src. Lệnh cd chạy êm và kết quả ls có app.ts xác nhận bạn đã vào src.'],
      ['ls -A lists names inside src, including hidden ones. It does not print the path of src.', 'ls -A liệt kê tên bên trong src, kể cả tên ẩn. Nó không in đường dẫn của src.'],
      ['cd .. moves up to api and normally prints nothing. You would leave the folder you meant to check.', 'cd .. đưa bạn lên api và thường không in gì. Bạn sẽ rời thư mục đang muốn kiểm tra.'],
    ],
  },
  {
    ten: 'Check the source and return',
    kn: ['cd', 'ls', 'previous directory'],
    canh: [
      'A fresh Bash session starts in a folder containing api. Inside api there is a src folder with app.ts. You need to enter api, list the contents of src from inside it, then return to api and see its full path printed.',
      'Phiên Bash mới bắt đầu ở thư mục chứa api. Trong api có thư mục src chứa app.ts. Bạn cần vào api, đứng trong src để liệt kê nội dung, rồi quay về api và thấy đường dẫn đầy đủ của api được in ra.',
    ],
    hoi: ['Arrange the four commands to do this in one session.', 'Sắp xếp bốn lệnh để làm việc này trong cùng một phiên.'],
    buoc: ['cd api', 'cd src', 'ls', 'cd -'],
    kiem: [['cd api\ncd src\nls\ncd -', 'app.ts\n…/api']],
    goiY: [
      ['Which folder contains src?', 'Thư mục nào chứa src?'],
      ['Run ls while standing next to app.ts.', 'Chạy ls khi đang đứng cùng thư mục với app.ts.'],
      ['After entering src, the previous directory is api. Which command prints it as you return?', 'Vào src xong thì thư mục trước đó là api. Lệnh nào in đường dẫn khi bạn quay lại?'],
    ],
    lyDo: [
      ['cd api puts you one level above src. cd src takes you inside. ls prints app.ts. Finally cd - returns to api and prints its path.', 'cd api đưa bạn đến thư mục cha của src. cd src đưa bạn vào trong. ls in app.ts. Cuối cùng cd - quay về api và in đường dẫn của nó.'],
      ['Starting with cd src fails because src is inside api. Using cd - before entering src would take you away from api.', 'Gõ cd src trước sẽ lỗi vì src nằm trong api. Gõ cd - trước khi vào src sẽ đưa bạn rời api.'],
      ['Running ls before cd src or after cd - lists the wrong folder. In api you see src itself.', 'Chạy ls trước cd src hoặc sau cd - sẽ liệt kê nhầm thư mục. Ở api bạn thấy tên src.'],
    ],
  },
];

const moduleCu = chuong('lnx-1-1-dau-nhac-ba-lenh', 'The prompt and three commands', ds);

import { themLuyen } from "./_tu-luyen.mjs";
export default themLuyen("lnx-1-1-dau-nhac-ba-lenh", moduleCu);
