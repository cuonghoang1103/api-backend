/** Mục 0 — Vì sao Python: cài đặt, script đầu tiên, bản đồ JavaScript → Python, kiểm tra. Hai bài "Bắt đầu tại đây" nằm ở _chung/mo-dau/python.mjs. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, moPhong, giai } from './_chung.mjs';

const B1 = bai({
  so: '0.1', slug: 'py-0-1-cai-dat', ten: ['Installing Python and choosing an editor', 'Cài đặt Python và chọn trình soạn thảo'],
  h2: ['One computer, several Pythons: know which one answers', 'Một máy, nhiều bản Python: phải biết bản nào đang trả lời'],
  moTa: 'Cài Python 3.15 trên Windows, macOS và Linux; phân biệt python, python3 và py; PATH quyết định bản nào chạy; vì sao không dùng bản có sẵn của hệ điều hành; môi trường riêng cho từng dự án; VS Code với phần mở rộng Python và REPL.',
  lead: ['With Node.js you probably installed one version and forgot about it. With Python the first evening is often lost to one question: “I installed it, why does the terminal say something else?” This lesson answers that question once, for all three operating systems.', 'Với Node.js, có lẽ bạn cài một bản rồi quên luôn. Với Python, buổi tối đầu tiên thường mất vào một câu hỏi: “Mình cài rồi mà, sao terminal lại báo khác?” Bài này trả lời dứt điểm câu đó cho cả ba hệ điều hành.'],
  khoi: [
    h('An everyday picture: several people called An', 'Hình dung đời thường: trong lớp có nhiều bạn tên An'),
    p('You shout “An!” in a room with three people of that name. The one nearest to the door answers. Your terminal does the same: it walks through a list of folders, the `PATH`, and starts the first program called `python3` that it finds. The other ones are still there; they simply did not answer.', 'Bạn gọi “An ơi!” trong phòng có ba người tên An. Người đứng gần cửa nhất trả lời. Terminal cũng vậy: nó đi lần lượt qua một danh sách thư mục tên là `PATH` và chạy chương trình `python3` đầu tiên nó gặp. Các bản kia vẫn nằm đó, chỉ là không được gọi tới.'),
    dong(['1', ['You type', 'Bạn gõ'], '`python3 app.py`'], ['2', ['The shell walks through PATH', 'Shell đi dọc PATH'], ['folder by folder, from left to right', 'từng thư mục, từ trái sang phải']], ['3', ['The first match wins', 'Gặp đầu tiên là chọn'], ['perhaps not the one you installed today', 'có thể không phải bản bạn vừa cài']], ['4', ['That Python runs your file', 'Bản đó chạy tệp của bạn'], ['with its own version and its own packages', 'với phiên bản và gói riêng của nó']]),

    h('1. Install it', '1. Cài đặt'),
    p('This course was written and run with **Python 3.15.3** (December 2026). Any version from 3.13 on works for the first chapters. Every October a new minor version appears and is supported for about five years; the list is on [devguide.python.org](https://devguide.python.org/versions/).', 'Khoá này soạn và chạy bằng **Python 3.15.3** (tháng 12/2026). Từ 3.13 trở lên là học được các chương đầu. Mỗi tháng 10 có một bản mới và được hỗ trợ khoảng năm năm; danh sách xem ở [devguide.python.org](https://devguide.python.org/versions/).'),
    bang([['System', 'Hệ điều hành'], ['Simple way', 'Cách đơn giản'], ['Command afterwards', 'Lệnh dùng sau đó']],
      ['Windows 10/11', ['Installer from [python.org](https://www.python.org/downloads/) (the Python install manager), or `winget install 9NQ7512CXL7T`', 'Bộ cài ở [python.org](https://www.python.org/downloads/) (Python install manager), hoặc `winget install 9NQ7512CXL7T`'], '`py` · `python`'],
      ['macOS', ['Installer from python.org, or `brew install python`', 'Bộ cài ở python.org, hoặc `brew install python`'], '`python3`'],
      ['Ubuntu / Debian', ['`sudo apt install python3 python3-venv` (the version of the distribution, often older)', '`sudo apt install python3 python3-venv` (bản của hệ điều hành, thường cũ hơn)'], '`python3`'],
      [['All three', 'Cả ba'], ['Install [uv](https://docs.astral.sh/uv/getting-started/installation/) first (`winget install astral-sh.uv`, `brew install uv`), then `uv python install 3.15`. Chapter 6 explains uv', 'Cài [uv](https://docs.astral.sh/uv/getting-started/installation/) trước (`winget install astral-sh.uv`, `brew install uv`), rồi `uv python install 3.15`. Chương 6 giải thích uv'], '`uv run python`']),
    o('Ubuntu 24.04 installs Python 3.12. If your version is older than 3.13, use the uv line of the table.\nOn Windows type `python` wherever the course says `python3`. The other differences stand below each command.', 'Ubuntu 24.04 cài ra Python 3.12. Ra bản cũ hơn 3.13 thì dùng dòng uv trong bảng.\nTrên Windows, chỗ nào khoá viết `python3` thì gõ `python`. Những khác biệt còn lại ghi ngay dưới từng lệnh.'),
    p('Then ask two questions: which version, and which file? Do this on every new machine, and in every “it works on my machine” discussion.', 'Rồi hỏi hai câu: phiên bản nào, và là tệp nào? Làm vậy trên mọi máy mới, và mỗi lần nghe câu “máy em chạy được mà”.'),
    chay({ id: '0-1-phien-ban', tep: { 'who.py': `
import sys
print("version :", sys.version.split()[0])
print("3.13 or newer:", sys.version_info >= (3, 13))
` }, lenh: ['python3 --version', 'python3 who.py'] }),
    p('To see the file itself, print `sys.executable`. On Windows use `py --list` to see all installed versions, on macOS and Linux `which -a python3` lists every match in `PATH`, and the first line is the one that runs.', 'Muốn biết chính xác là tệp nào, in `sys.executable`. Trên Windows, `py --list` liệt kê mọi bản đã cài; trên macOS và Linux, `which -a python3` liệt kê mọi bản có trong `PATH`, dòng đầu là bản sẽ chạy.'),
    js([['`node --version`', '`node --version`'], '`python3 --version`', ['On Windows often `python` or `py`; on macOS there may be no `python` at all.', 'Trên Windows thường là `python` hoặc `py`; trên macOS có khi không có lệnh `python`.']],
      ['`nvm use 22`', '`uv python pin 3.15`', ['Several versions side by side are normal.', 'Nhiều bản nằm cạnh nhau là chuyện bình thường.']],
      ['`node_modules/`', '`.venv/`', ['Not automatic! Without a virtual environment, packages go into the shared Python.', 'Không tự có! Không tạo môi trường ảo thì gói cài thẳng vào bản Python dùng chung.']]),

    h('2. Why you leave the system Python alone', '2. Vì sao đừng đụng vào Python của hệ điều hành'),
    p('Linux and macOS use Python for their own tools. If you install packages into that copy, an update of yours can break a tool of the system. Modern systems therefore refuse: `pip install` stops with `error: externally-managed-environment`. That is protection, not a fault. The answer is a **virtual environment**: a folder `.venv` in the project with its own packages.', 'Linux và macOS dùng Python cho công cụ của chính chúng. Cài gói vào bản đó thì một lần nâng cấp của bạn có thể làm hỏng công cụ của hệ thống. Vì vậy hệ điều hành đời mới từ chối: `pip install` dừng lại với `error: externally-managed-environment`. Đó là lớp bảo vệ, không phải lỗi. Cách làm đúng là **môi trường ảo (virtual environment)**: một thư mục `.venv` trong dự án, có gói riêng.'),
    chay({ id: '0-1-venv', tep: { 'where.py': `
import sys
print("in a virtual environment:", sys.prefix != sys.base_prefix)
` }, lenh: ['python3 -m venv .venv', '.venv/bin/python where.py', 'ls .venv'], win: ['python -m venv .venv', '.venv\\Scripts\\python where.py', 'dir .venv'] }),
    p('Activate it with `source .venv/bin/activate` (macOS, Linux) or `.venv\\Scripts\\activate` (Windows). The prompt then begins with `(.venv)`. Do not commit the folder; it can always be made again.\nPowerShell refuses to run scripts? Run this once: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`, then activate again.', 'Bật bằng `source .venv/bin/activate` (macOS, Linux) hoặc `.venv\\Scripts\\activate` (Windows). Khi đó dấu nhắc bắt đầu bằng `(.venv)`. Đừng commit thư mục này; lúc nào cũng tạo lại được.\nPowerShell báo không được chạy script? Chạy một lần `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`, rồi bật lại.'),
    bay(['`sudo pip install`', '`sudo pip install`'], 'It “works” because sudo removes the protection: now a package from the internet writes into the system with administrator rights. If a guide tells you to use it, take a virtual environment instead.', 'Nó “chạy được” vì sudo gỡ lớp bảo vệ: một gói trên mạng giờ ghi vào hệ thống bằng quyền quản trị. Hướng dẫn nào bảo làm vậy thì hãy tạo môi trường ảo thay thế.'),

    h('3. The editor and the REPL', '3. Trình soạn thảo và REPL'),
    p('**VS Code** with the extension “Python” from Microsoft is enough: it brings Pylance (completion and type hints) and the debugger. After opening a project, press Ctrl/Cmd+Shift+P, choose **Python: Select Interpreter**, and pick the one inside `.venv`. If imports are underlined in red although the package is installed, the editor is looking at another An.', '**VS Code** cộng phần mở rộng “Python” của Microsoft là đủ: có sẵn Pylance (gợi ý code và kiểu) và trình gỡ lỗi. Mở dự án xong, bấm Ctrl/Cmd+Shift+P, chọn **Python: Select Interpreter** rồi chọn bản nằm trong `.venv`. Nếu đã cài gói mà dòng import vẫn gạch đỏ, tức là trình soạn thảo đang hỏi nhầm một bạn An khác.'),
    p('The **REPL** is for questions of ten seconds. Start it with `python3`, leave it with `exit`. `help(x)` explains, `dir(x)` lists what an object can do.', '**REPL** dành cho những câu hỏi mười giây. Mở bằng `python3`, thoát bằng `exit`. `help(x)` để đọc giải thích, `dir(x)` để xem một đối tượng làm được gì.'),
    repl('0-1-repl', '2 ** 10', '"giao hàng".upper()', '_ + "!"', 'len(dir(str)) > 50'),
    p('The underscore `_` holds the last result. `python3 -i app.py` runs a file and then leaves you in the REPL with all its variables, which is handy for looking around after an error.', 'Dấu gạch dưới `_` giữ kết quả vừa rồi. `python3 -i app.py` chạy tệp xong rồi để bạn ở lại REPL với mọi biến của nó, rất tiện để xem xét sau khi gặp lỗi.'),
    kexau('Attackers count on the first evening of a beginner. Search results and advertisements lead to copies of the download page with an infected installer, and “paste this line into your terminal” guides do the rest.\nDefence: type python.org yourself, never paste a command you cannot read, and be careful with command lines that end in `| bash`. For packages the same rule applies in Chapter 6: one wrong letter in the name can install somebody else’s program.', 'Kẻ xấu trông vào chính buổi tối đầu tiên của người mới. Kết quả tìm kiếm và quảng cáo dẫn tới trang tải giả với bộ cài đã nhiễm, phần còn lại do các hướng dẫn kiểu “dán dòng này vào terminal” làm nốt.\nCách phòng: tự gõ python.org, không dán lệnh mình không đọc hiểu, và cẩn thận với các lệnh kết thúc bằng `| bash`. Với gói cài thêm, Chương 6 dùng lại đúng luật này: gõ sai một chữ cái trong tên là có thể cài chương trình của người khác.'),
  ],
  lab: { phut: 15, viec: [
    ['Install Python and write down the version and `sys.executable`.', 'Cài Python rồi ghi lại phiên bản và `sys.executable`.'],
    ['Make a folder `hoc-python`, create `.venv` in it, activate it, and print `sys.executable` again. What changed?', 'Tạo thư mục `hoc-python`, tạo `.venv` trong đó, bật lên rồi in lại `sys.executable`. Khác gì?'],
    ['Open the folder in VS Code, select the interpreter of `.venv`, and run `who.py` with the play button.', 'Mở thư mục bằng VS Code, chọn bản Python của `.venv`, rồi chạy `who.py` bằng nút ▶.'],
    ['Delete `.venv` and make it again. How long did it take?', 'Xoá `.venv` rồi tạo lại. Mất bao lâu?'],
  ], dat: ['the path in step 2 ends inside `.venv`, and you can say in one sentence why the folder is not in git.', 'đường dẫn ở bước 2 nằm trong `.venv`, và bạn nói được trong một câu vì sao thư mục này không đưa vào git.'] },
  tu: [['interpreter', 'The program that reads and runs Python code.', 'Chương trình đọc và chạy mã Python.', 'trình thông dịch'], ['PATH', 'The list of folders in which the shell looks for commands.', 'Danh sách thư mục mà shell tìm lệnh trong đó.'], ['virtual environment', 'A folder with its own packages for one project.', 'Thư mục chứa gói riêng cho một dự án.', 'môi trường ảo'], ['REPL', 'Read, evaluate, print, loop: the prompt >>> that answers at once.', 'Đọc, tính, in, lặp lại: dấu nhắc >>> trả lời ngay.'], ['pip', 'The classic tool that installs packages.', 'Công cụ cài gói truyền thống.']],
  chot: [['`python3 --version` and `sys.executable` tell you which Python answers.', '`python3 --version` và `sys.executable` cho biết bản Python nào đang trả lời.'], ['The first match in `PATH` wins.', 'Bản gặp đầu tiên trong `PATH` được chọn.'], ['One project, one `.venv`; never `sudo pip install`.', 'Mỗi dự án một `.venv`; không bao giờ `sudo pip install`.'], ['The editor needs the interpreter of `.venv`, too.', 'Trình soạn thảo cũng phải chọn bản Python trong `.venv`.']],
  lien: [[['VS Code: your workshop', 'VS Code: xưởng làm việc của bạn'], ['Shortcuts, settings and the terminal in the editor, in Web Foundations.', 'Phím tắt, cài đặt và terminal trong trình soạn thảo, ở khoá Web Foundations.'], '/courses/web-foundations/learn?lessonSlug=wf-1-2-vscode']],
  nguon: [['Python Setup and Usage', ['The official guide for Windows, macOS and Unix.', 'Hướng dẫn chính thức cho Windows, macOS và Unix.'], 'https://docs.python.org/3/using/index.html'], ['venv', ['Creation of virtual environments.', 'Tạo môi trường ảo.'], 'https://docs.python.org/3/library/venv.html'], ['Python in VS Code', ['Tutorial of the editor.', 'Hướng dẫn của trình soạn thảo.'], 'https://code.visualstudio.com/docs/python/python-tutorial']],
});

const B2 = bai({
  so: '0.2', slug: 'py-0-2-script-dau-tien', ten: ['Your first script: input, print, and running files', 'Script đầu tiên: input, print, và chạy file'],
  h2: ['A file that asks, calculates and answers', 'Một tệp biết hỏi, biết tính và biết trả lời'],
  moTa: 'Chạy tệp .py từ terminal; print với sep, end; input luôn trả về chuỗi; f-string; đối số dòng lệnh sys.argv; thụt lề là cú pháp; đọc IndentationError, TypeError và ValueError đầu tiên; mã thoát của script.',
  lead: ['A script is the smallest useful thing in Python: one file, no project, no build step. In this lesson you write one that calculates a delivery fee, break it in the five ways beginners break it, and learn to read what Python says about it.', 'Script là thứ nhỏ nhất mà đã dùng được của Python: một tệp, không cần dự án, không cần bước dựng. Trong bài này bạn viết một script tính phí giao hàng, làm nó hỏng theo năm kiểu người mới hay gặp, và tập đọc lời Python nói về từng lỗi.'],
  khoi: [
    h('1. Print, and nothing around it', '1. In ra, không cần gì bao quanh'),
    chay({ id: '0-2-in', tep: { 'hello.py': `
print("Sao Mai Express")
print("orders:", 12, "late:", 3)          # ⟦a space between the values|||tự có dấu cách giữa các giá trị⟧
print("HN", "DN", "HCM", sep=" -> ")
print("loading", end="...")               # ⟦no new line at the end|||không xuống dòng ở cuối⟧
print("done")
` }, lenh: 'python3 hello.py' }),
    p('No `main`, no semicolon, no import. The file runs from the first line to the last. `#` begins a comment.', 'Không `main`, không dấu chấm phẩy, không import. Tệp chạy từ dòng đầu tới dòng cuối. `#` mở đầu một chú thích.'),
    h('2. Ask, calculate, answer', '2. Hỏi, tính, trả lời'),
    chay({ id: '0-2-phi', tep: { 'fee.py': `
name = input("Customer: ")
weight = float(input("Weight in kg: "))
fee = 15000 + weight * 4000
print(f"{name}: {weight} kg, fee {fee:,.0f} VND")
` }, lenh: 'python3 fee.py', go: 'Lan\n2.5\n' }),
    ul(['`name = …` creates a name. There is no `let` or `const`; the first assignment is the declaration.', '`name = …` tạo ra một cái tên. Không có `let` hay `const`; lần gán đầu tiên chính là khai báo.'], ['`input()` waits for one line and **always returns text**. `float(...)` turns it into a number.', '`input()` chờ một dòng và **luôn trả về chuỗi**. `float(...)` đổi nó thành số.'], ['`f"..."` is the template string of Python. Braces hold an expression; after the colon comes the format: `,.0f` means thousands separators and no decimals.', '`f"..."` là template string của Python. Trong ngoặc nhọn là một biểu thức; sau dấu hai chấm là định dạng: `,.0f` nghĩa là có dấu phân cách hàng nghìn và không có phần lẻ.']),
    js(['`console.log(a, b)`', '`print(a, b)`', ['Writes to standard output.', 'Ghi ra đầu ra chuẩn.']], [['template string: `Hi ${name}` between backticks', 'template string: `Hi ${name}` đặt giữa hai dấu huyền'], '`f"Hi {name}"`', ['Forget the `f` and the braces are printed as they are.', 'Quên chữ `f` thì ngoặc nhọn bị in nguyên.']], ['`prompt()` / readline', '`input()`', ['Always a string.', 'Luôn là chuỗi.']], ['`process.argv[2]`', '`sys.argv[1]`', ['Position 0 is the script itself.', 'Vị trí 0 là chính tên script.']]),
    h('3. The first five errors', '3. Năm lỗi đầu đời'),
    p('Read a traceback from the bottom: the last line names the error, the line above it shows the place.', 'Đọc traceback từ dưới lên: dòng cuối gọi tên lỗi, dòng ngay trên chỉ chỗ.'),
    chay({ id: '0-2-loi-kieu', tep: { 'bug1.py': `
weight = input("Weight in kg: ")
print(15000 + weight * 4000)
` }, lenh: 'python3 bug1.py', go: '2\n' }),
    p('The text `"2"` was repeated 4000 times, and then Python refused to add a number and a text. JavaScript turns the text into a number here and answers 23000. That looks friendly until somebody changes `*` to `+`: then `"2" + 4000` is the text `"24000"`. Python stops instead of guessing.', 'Chuỗi `"2"` bị lặp 4000 lần, rồi Python từ chối cộng số với chuỗi. JavaScript ở đây tự đổi chuỗi thành số và ra 23000. Nghe thì tiện, cho tới khi có người đổi `*` thành `+`: `"2" + 4000` thành chuỗi `"24000"`. Python dừng lại chứ không đoán.'),
    chay({ id: '0-2-loi-gia-tri', tep: { 'bug2.py': `
weight = float(input("Weight in kg: "))
print(weight)
` }, lenh: 'python3 bug2.py', go: '2,5\n' }),
    p('The type is right (text), the value cannot be read as a number: Vietnamese users type a comma. Chapter 5 catches this error; here it is enough to know its name.', 'Kiểu thì đúng (chuỗi), nhưng giá trị không đọc thành số được: người Việt hay gõ dấu phẩy. Chương 5 sẽ bắt lỗi này; ở đây chỉ cần biết tên nó.'),
    chay({ id: '0-2-loi-thut', tep: { 'bug3.py': `
weight = 2
if weight > 1:
print("heavy")
` }, lenh: 'python3 bug3.py' }),
    p('In JavaScript the braces form the block and the indentation is decoration. In Python **the indentation is the block**. Four spaces per level, and never a mixture of tabs and spaces. Notice that this error comes before the program starts: not even the first line has run. If a file mixes tabs and spaces, the same happens with the name `TabError`: let the editor convert tabs to spaces.', 'Trong JavaScript, ngoặc nhọn tạo thành khối còn thụt lề chỉ để đẹp. Trong Python, **thụt lề chính là khối**. Mỗi tầng bốn dấu cách, không trộn tab với dấu cách. Để ý: lỗi này báo trước khi chương trình chạy, dòng đầu tiên cũng chưa được chạy. Tệp trộn tab với dấu cách cũng vậy, tên lỗi là `TabError`: hãy bảo trình soạn thảo đổi tab thành dấu cách.'),
    chay({ id: '0-2-loi-ten', tep: { 'bug4.py': `
weight = 2
print(wieght * 4000)
` }, lenh: 'python3 bug4.py' }),
    p('A name that was never assigned is a `NameError`. Nearly always it is a typing mistake, and Python often suggests the right word.', 'Dùng một cái tên chưa từng được gán là `NameError`. Gần như lúc nào cũng do gõ sai, và Python thường gợi ý luôn chữ đúng.'),
    h('4. Arguments instead of questions', '4. Đối số thay cho câu hỏi'),
    p('A program that asks cannot run at night by itself. For automation, give the values on the command line.', 'Chương trình cứ phải hỏi thì không tự chạy ban đêm được. Muốn tự động hoá thì đưa giá trị ngay trên dòng lệnh.'),
    chay({ id: '0-2-argv', tep: { 'fee_cli.py': `
import sys

if len(sys.argv) != 3:
    sys.exit("usage: python3 fee_cli.py NAME WEIGHT_KG")
name, weight = sys.argv[1], float(sys.argv[2])
print(f"{name}: {15000 + weight * 4000:,.0f} VND")
` }, lenh: ['python3 fee_cli.py "Chị Hoa" 3', 'python3 fee_cli.py; echo "exit code $?"'], win: ['python fee_cli.py; echo $LASTEXITCODE'] }),
    p('`sys.exit("text")` writes the text to standard error and ends with exit code 1. Other programs look at that number: 0 means success, everything else means trouble. A nightly job without honest exit codes is a job that fails in silence.', '`sys.exit("chuỗi")` ghi chuỗi ra đầu ra lỗi và kết thúc với mã thoát 1. Chương trình khác nhìn vào con số này: 0 là thành công, còn lại là có chuyện. Việc chạy đêm mà mã thoát không trung thực thì hỏng trong im lặng.'),
    bay(['naming your file after a module', 'đặt tên tệp trùng với module'], 'Do not call your file `random.py`, `json.py` or `email.py`. Python looks in the folder of the script first, finds your file instead of the library, and the error message sounds absurd. Lesson 2.3 shows it.', 'Đừng đặt tên tệp là `random.py`, `json.py` hay `email.py`. Python tìm trong thư mục của script trước, thấy tệp của bạn thay vì thư viện, và thông báo lỗi nghe rất vô lý. Bài 2.3 sẽ cho xem tận mắt.'),
  ],
  lab: { phut: 20, viec: [
    ['Write `receipt.py`: it takes a name, a number of items and a price per item from the command line and prints one line such as `Lan: 3 x 45,000 = 135,000 VND`.', 'Viết `receipt.py`: nhận tên, số món và giá mỗi món từ dòng lệnh, in một dòng kiểu `Lan: 3 x 45,000 = 135,000 VND`.'],
    ['Without the right number of arguments it prints a usage line and ends with exit code 1.', 'Thiếu hoặc thừa đối số thì in dòng cách dùng và kết thúc với mã thoát 1.'],
    ['Give it `three` instead of 3. Which error, which line?', 'Đưa `three` thay cho 3. Lỗi gì, ở dòng nào?'],
  ], dat: ['the three commands below give this output.', 'ba lệnh dưới đây cho đúng output này.'],
  giai: [chay({ id: '0-2-lab', tep: { 'receipt.py': `
import sys

if len(sys.argv) != 4:
    sys.exit("usage: python3 receipt.py NAME ITEMS PRICE")
name, items, price = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
print(f"{name}: {items} x {price:,} = {items * price:,} VND")
` }, lenh: ['python3 receipt.py Lan 3 45000', 'python3 receipt.py Lan; echo "exit code $?"', 'python3 receipt.py Lan three 45000'], win: ['python receipt.py Lan; echo $LASTEXITCODE'] })] },
  tu: [['script', 'A file that is run from top to bottom.', 'Một tệp được chạy từ trên xuống dưới.'], ['f-string', 'Text with expressions in braces: f"…{x}…".', 'Chuỗi chứa biểu thức trong ngoặc nhọn: f"…{x}…".'], ['indentation', 'The spaces at the beginning of a line; in Python they form blocks.', 'Dấu cách ở đầu dòng; trong Python chúng tạo thành khối.', 'thụt lề'], ['traceback', 'The report of an error; read it from the bottom.', 'Bản tường trình một lỗi; đọc từ dưới lên.'], ['exit code', 'A number for the caller: 0 is success.', 'Con số trả cho nơi gọi: 0 là thành công.', 'mã thoát']],
  chot: [['`input()` and `sys.argv` give text; convert it yourself.', '`input()` và `sys.argv` đều cho chuỗi; phải tự đổi kiểu.'], ['The indentation is the block.', 'Thụt lề chính là khối.'], ['`TypeError`: wrong kind of value. `ValueError`: right kind, impossible value.', '`TypeError`: sai loại giá trị. `ValueError`: đúng loại nhưng giá trị không dùng được.'], ['Scripts for automation take arguments and return honest exit codes.', 'Script để tự động hoá thì nhận đối số và trả mã thoát trung thực.']],
  lien: [[['Exit codes and conditions in the shell', 'Mã thoát và điều kiện trong shell'], ['What other programs do with the number, in Linux & Bash.', 'Chương trình khác làm gì với con số đó, ở khoá Linux & Bash.'], '/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien'], [['Reading long tracebacks', 'Đọc traceback dài'], ['Nested exceptions and real cases, in the debugging course.', 'Ngoại lệ lồng nhau và ca thật, ở khoá Debug có phương pháp.'], '/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-4-python']],
  nguon: [['An Informal Introduction to Python', ['The official tutorial, chapter 3.', 'Tài liệu nhập môn chính thức, chương 3.'], 'https://docs.python.org/3/tutorial/introduction.html'], ['Format specification', ['What may stand after the colon of an f-string.', 'Những gì được viết sau dấu hai chấm của f-string.'], 'https://docs.python.org/3/library/string.html#format-specification-mini-language']],
});

const B3 = bai({
  so: '0.3', slug: 'py-0-3-js-sang-python', ten: ['From JavaScript to Python: the map', 'Từ JavaScript sang Python: tấm bản đồ'],
  h2: ['You already know most of it; here is what bites', 'Phần lớn bạn đã biết rồi; đây là những chỗ sẽ cắn'],
  moTa: 'Bản đồ từ JavaScript sang Python: cú pháp tương ứng, null và undefined thành None, == và is, mảng rỗng là falsy, phép cộng không tự đổi kiểu, this và self, một chương trình viết hai thứ tiếng chạy cạnh nhau, và bảy thói quen JS phải bỏ.',
  lead: ['You can already program: variables, loops, functions and arrays are the same ideas. What costs time is the small set of places where Python looks like JavaScript and behaves differently. This lesson puts them on one page, so that you can come back to it during the whole course.', 'Bạn biết lập trình rồi: biến, vòng lặp, hàm, mảng vẫn là những ý tưởng đó. Thứ tốn thời gian là vài chỗ Python trông giống JavaScript mà chạy lại khác. Bài này gom hết vào một trang để bạn quay lại tra trong suốt khoá.'],
  khoi: [
    h('1. The same program twice', '1. Cùng một chương trình, viết hai lần'),
    chay({ id: '0-3-js', tep: { 'late.js': `
const orders = [
  { id: 1, city: "HN", minutes: 35 },
  { id: 2, city: "DN", minutes: 80 },
  { id: 3, city: "HN", minutes: 95 },
];

function late(list, limit = 60) {
  return list.filter((o) => o.minutes > limit).map((o) => o.id);
}

for (const o of orders) {
  if (o.city === "HN" && o.minutes > 60) {
    console.log(\`order \${o.id} is late\`);
  }
}
console.log(late(orders));
` }, lenh: 'node late.js' }),
    chay({ id: '0-3-py', tep: { 'late.py': `
orders = [
    {"id": 1, "city": "HN", "minutes": 35},
    {"id": 2, "city": "DN", "minutes": 80},
    {"id": 3, "city": "HN", "minutes": 95},
]


def late(orders, limit=60):
    return [o["id"] for o in orders if o["minutes"] > limit]


for o in orders:
    if o["city"] == "HN" and o["minutes"] > 60:
        print(f"order {o['id']} is late")
print(late(orders))
` }, lenh: 'python3 late.py' }),
    p('Read them line by line next to each other. Braces became indentation, `filter` + `map` became one comprehension, `&&` became the word `and`, and `o.city` became `o["city"]`, because a dict is not an object with properties.', 'Đọc từng dòng cạnh nhau. Ngoặc nhọn thành thụt lề, `filter` + `map` gộp thành một comprehension, `&&` thành chữ `and`, còn `o.city` thành `o["city"]`, vì dict không phải là đối tượng có thuộc tính.'),
    h('2. The dictionary', '2. Từ điển hai chiều'),
    js(['`let x = 1; const y = 2`', '`x = 1`', ['No keyword. Constants are written in CAPITALS by agreement only.', 'Không có từ khoá. Hằng số viết HOA, chỉ là quy ước.']],
      ['`null`, `undefined`', '`None`', ['Only one “nothing”. A missing key or argument is an error, not undefined.', 'Chỉ có một kiểu “không có gì”. Thiếu khoá hay thiếu đối số là lỗi, không phải undefined.']],
      ['`true`, `false`', '`True`, `False`', ['Capital letters.', 'Viết hoa chữ đầu.']],
      ['`===`', '`==`', ['`==` never converts text to numbers. `is` asks “the same object?”; use it for `None` only.', '`==` không bao giờ đổi chuỗi thành số. `is` hỏi “có phải cùng một đối tượng?”; chỉ dùng với `None`.']],
      ['`&&`, `||`, `!`', '`and`, `or`, `not`', ['They return one of the values, as in JS.', 'Trả về một trong các giá trị, giống JS.']],
      ['`a ? b : c`', '`b if a else c`', ['The condition stands in the middle.', 'Điều kiện nằm ở giữa.']],
      ['`// note`, `/* … */`', '`# note`', ['A text in triple quotes, `"""…"""`, may run over several lines. As the first line of a function it is its description.', 'Chuỗi đặt trong ba nháy, `"""…"""`, được phép dài nhiều dòng. Đặt ở dòng đầu của hàm thì nó là lời mô tả hàm.']],
      ['`function f(a, b = 1) { return a + b }`', '`def f(a, b=1):` + `return a + b`', ['The indented lines are the body. Lesson 2.1.', 'Các dòng thụt vào là thân hàm. Bài 2.1.']],
      ['`for (const x of xs) { }`', '`for x in xs:`', ['Lesson 1.4.', 'Bài 1.4.']],
      ['`for (let i = 0; i < 3; i++)`', '`for i in range(3):`', ['i is 0, 1, 2. If the number itself is not needed, write `_`.', 'i là 0, 1, 2. Không cần tới con số thì viết `_`.']],
      ['`xs.filter(p).map(f)`', '`[f(x) for x in xs if p(x)]`', ['A list built by a loop in one line. Lesson 1.4.', 'List tạo bằng vòng lặp trong một dòng. Bài 1.4.']],
      ['`const [a, b] = pair`', '`a, b = pair`', ['The number of names must fit.', 'Số tên phải khớp số phần tử.']],
      ['`arr.length`', '`len(arr)`', ['A function, not a property. Also for text and dicts.', 'Là hàm, không phải thuộc tính. Dùng cho cả chuỗi và dict.']],
      ['`arr.push(x)`', '`arr.append(x)`', ['`push` gives AttributeError with a hint.', 'Gõ `push` sẽ gặp AttributeError kèm gợi ý.']],
      ['`arr.includes(x)`', '`x in arr`', ['Works for text, sets and dict keys, too.', 'Dùng được cho cả chuỗi, set và khoá của dict.']],
      ['`{ a: 1 }`, `obj.a`', '`{"a": 1}`, `d["a"]`', ['Keys need quotes; a missing key is a KeyError.', 'Khoá phải có nháy; thiếu khoá là KeyError.']],
      ['`[...a, 4]`, `{...o}`', '`[*a, 4]`, `{**d}`', ['Stars instead of dots.', 'Dấu sao thay cho ba chấm.']],
      ['`try { } catch (e) { }`', '`try: … except ValueError as e:`', ['Name the error that you expect.', 'Gọi tên đúng lỗi mình chờ.']],
      ['`throw new Error("x")`', '`raise ValueError("x")`', ['Only exceptions can be raised, never a plain text.', 'Chỉ ném được ngoại lệ, không ném được chuỗi trần.']],
      ['`this`', '`self`', ['Written out as the first parameter of each method.', 'Viết rõ ra, là tham số đầu của mỗi phương thức.']],
      ['`import x from "./x.js"`', '`import x`', ['No path, no extension. Lesson 2.3.', 'Không đường dẫn, không đuôi tệp. Bài 2.3.']],
      ['`import { a } from "./x.js"`', '`from x import a`', ['Takes one name out of the module.', 'Lấy đúng một cái tên trong module.']]),
    h('3. Same look, other behaviour', '3. Nhìn giống nhau, chạy khác nhau'),
    chay({ id: '0-3-khac', tep: { 'diff.js': `
console.log([] ? "empty array is true" : "empty array is false");
console.log("5" * 2, "5" + 2, 1 / 0);
console.log([1, 2] === [1, 2]);
console.log([10, 9, 1].sort());
console.log({}.missing);
`, 'diff.py': `
print("empty list is true" if [] else "empty list is false")
print("5" * 2)
print([1, 2] == [1, 2])
print(sorted([10, 9, 1]))
print({}.get("missing"))
for source in ('"5" + 2', "1 / 0", '{}["missing"]'):
    try:
        print(eval(source))
    except Exception as e:
        print(f"{source:16} {type(e).__name__}: {e}")
` }, lenh: ['node diff.js', 'python3 diff.py'] }),
    ul(['An **empty list, dict or text is false**. `if orders:` means “if there are any”.', '**List, dict hay chuỗi rỗng là false**. `if orders:` nghĩa là “nếu có đơn nào”.'], ['`==` on lists compares the **contents**. In JavaScript two arrays are never equal.', '`==` trên list so **nội dung**. Trong JavaScript hai mảng khác nhau không bao giờ bằng nhau.'], ['`sorted` compares numbers as numbers; JavaScript sorts them as text.', '`sorted` so số theo giá trị số; JavaScript lại sắp chúng như chuỗi.'], ['Python stops where JavaScript goes on with `undefined`, `NaN` or `Infinity`. The bug appears where it was made and not three functions later.', 'Python dừng lại ở chỗ JavaScript vẫn chạy tiếp với `undefined`, `NaN` hay `Infinity`. Lỗi hiện ra đúng nơi nó sinh ra, không phải ba hàm sau đó.']),
    o('`eval` in this example only serves to show three errors in one run. Never use it on text that comes from a user: it runs whatever stands there.', '`eval` trong ví dụ này chỉ để cho xem ba lỗi trong một lần chạy. Đừng bao giờ dùng nó với chuỗi do người dùng đưa vào: trong đó viết gì nó chạy nấy.', 'warn'),
    h('4. Names point at objects', '4. Tên trỏ tới đối tượng'),
    p('This one is the same as in JavaScript, and it bites in both. An assignment never copies a list.', 'Chỗ này giống hệt JavaScript, và cắn ở cả hai nơi. Phép gán không bao giờ chép một list.'),
    vet('0-3-vet', `
today = ["HN-01", "HN-02"]
backup = today
spare = today[:]
today.append("HN-03")
today = ["DN-01"]
`),
    p('After line 4 `backup` has three entries as well: it was the same list #1 all the time. `spare` is a list of its own, #2. The last line does not change #1; it only makes the name `today` point at a new list.', 'Sau dòng 4, `backup` cũng có ba phần tử: từ đầu tới giờ nó vẫn là list #1. `spare` là một list riêng, #2. Dòng cuối không sửa #1; nó chỉ cho cái tên `today` trỏ sang một list mới.'),
    p('The same rule as a picture. Guess what is printed first, then step through and watch the arrows. The second tab shows a difference that surprises many people: `b = b + [3]` against `b += [3]`.', 'Cùng quy tắc đó, vẽ thành hình. Hãy đoán chương trình in ra gì trước, rồi bấm từng bước và nhìn mũi tên. Thẻ thứ hai cho thấy một chỗ khác nhau làm nhiều người bất ngờ: `b = b + [3]` và `b += [3]`.'),
    moPhong('pyref', 'alias', ['two names, one list', 'hai cái tên, một list']),
    h('5. Seven habits to leave at the door', '5. Bảy thói quen để lại ngoài cửa'),
    ol(['Writing `;` and `{ }`.', 'Viết `;` và `{ }`.'], ['camelCase for everything. Python writes functions and variables in `snake_case`, classes in `CamelCase` ([PEP 8](https://peps.python.org/pep-0008/)).', 'camelCase cho mọi thứ. Python viết hàm và biến bằng `snake_case`, lớp bằng `CamelCase` ([PEP 8](https://peps.python.org/pep-0008/)).'], ['`for (let i = 0; …)`. You nearly always want the things themselves: `for order in orders`.', '`for (let i = 0; …)`. Hầu như lúc nào bạn cũng cần chính các phần tử: `for order in orders`.'], ['`x == null`. Write `x is None`.', '`x == null`. Hãy viết `x is None`.'], ['Expecting a missing key to be undefined. Use `d.get("a")` or let it fail.', 'Chờ khoá thiếu trả về undefined. Dùng `d.get("a")` hoặc cứ để nó báo lỗi.'], ['Making everything `async`. Ordinary Python waits for a file or a request by itself; Chapter 9 says when async pays.', 'Cái gì cũng `async`. Python thường tự chờ tệp hay request; Chương 9 nói khi nào async mới đáng.'], ['`npm install` before thinking. The standard library already has CSV, JSON, SQLite, HTTP, dates and command-line arguments.', '`npm install` trước rồi mới nghĩ. Thư viện chuẩn đã có sẵn CSV, JSON, SQLite, HTTP, ngày giờ và đối số dòng lệnh.']),
  ],
  lab: { phut: 25, viec: [
    ['Translate this function to Python: `const total = (xs) => xs.filter((x) => x.paid).reduce((s, x) => s + x.amount, 0)`. Hint: `sum(…)` adds up everything that a loop inside the brackets delivers.', 'Dịch hàm này sang Python: `const total = (xs) => xs.filter((x) => x.paid).reduce((s, x) => s + x.amount, 0)`. Gợi ý: `sum(…)` cộng mọi thứ mà vòng lặp trong ngoặc đưa ra.'],
    ['Add a function `city_of(order)` that returns the city, or `"unknown"` when the key is missing.', 'Thêm hàm `city_of(order)` trả về thành phố, hoặc `"unknown"` khi thiếu khoá.'],
    ['Try both with an empty list and with an order without a city.', 'Thử cả hai với danh sách rỗng và với một đơn không có thành phố.'],
  ], dat: ['you get the output below, and there is no `reduce`, no index variable and no `== None` in your code.', 'ra đúng kết quả bên dưới, và trong code không có `reduce`, không có biến chỉ số, không có `== None`.'],
  giai: [chay({ id: '0-3-lab', tep: { 'total.py': `
def total(orders):
    return sum(o["amount"] for o in orders if o["paid"])


def city_of(order):
    return order.get("city", "unknown")


#---
orders = [
    {"amount": 50, "paid": True, "city": "HN"},
    {"amount": 70, "paid": False},
    {"amount": 30, "paid": True},
]
print(total(orders), total([]))
print([city_of(o) for o in orders])
` }, lenh: 'python3 total.py' })] },
  tu: [['None', 'The single value for “nothing here”.', 'Giá trị duy nhất cho “không có gì”.'], ['dict', 'Key and value pairs; the counterpart of a JS object used as data.', 'Các cặp khoá và giá trị; tương ứng với object JS dùng làm dữ liệu.'], ['falsy', 'Counts as false in a condition: 0, "", [], {}, None.', 'Được coi là false trong điều kiện: 0, "", [], {}, None.'], ['snake_case', 'Words in small letters, joined by underscores.', 'Chữ thường nối bằng dấu gạch dưới.'], ['standard library', 'The modules that come with Python.', 'Các module đi kèm Python.', 'thư viện chuẩn']],
  chot: [['Indentation, `and`/`or`/`not`, `None`, `len(x)`, `x in y`: the daily vocabulary.', 'Thụt lề, `and`/`or`/`not`, `None`, `len(x)`, `x in y`: vốn từ dùng hằng ngày.'], ['Empty containers are false, and `==` compares contents.', 'Vật chứa rỗng là false, và `==` so nội dung.'], ['Python does not convert silently; it raises an error at the place of the mistake.', 'Python không lặng lẽ đổi kiểu; nó báo lỗi ngay tại chỗ sai.'], ['Assignment never copies.', 'Phép gán không bao giờ chép.']],
  nguon: [['Python for programmers', ['A collection for people who come from other languages.', 'Tập hợp tài liệu cho người đến từ ngôn ngữ khác.'], 'https://wiki.python.org/moin/BeginnersGuide/Programmers'], ['PEP 8', ['The style guide.', 'Quy ước viết mã.'], 'https://peps.python.org/pep-0008/']],
});

const B4 = quiz({
  so: '0.4', slug: 'py-0-4-quiz', ten: ['Section 0 quiz', 'Kiểm tra Mục 0'],
  moTa: '10 câu: bản Python nào đang chạy, môi trường ảo, input trả chuỗi, TypeError và ValueError, thụt lề, mã thoát, list rỗng, == trên list, None, và tên trỏ tới đối tượng.',
  lead: ['Ten questions from the first three lessons. Read the explanations, also for the ones you got right.', 'Mười câu từ ba bài đầu. Đọc cả phần giải thích của những câu bạn làm đúng.'],
  tuKiem: [['I can say which Python runs on my machine, and prove it.', 'Tôi nói được bản Python nào đang chạy trên máy mình, và chứng minh được.'], ['I can make a virtual environment without looking it up.', 'Tôi tạo được môi trường ảo mà không cần tra.'], ['I can read the last two lines of a traceback.', 'Tôi đọc được hai dòng cuối của một traceback.'], ['I know five places where Python and JavaScript differ.', 'Tôi biết năm chỗ Python và JavaScript khác nhau.']],
  cau: [
    [['You installed Python 3.15, but python3 --version prints 3.9.6. What is the most likely reason?', 'Bạn vừa cài Python 3.15 mà python3 --version in ra 3.9.6. Lý do dễ xảy ra nhất?'], [['Another python3 stands earlier in PATH', 'Có một python3 khác đứng trước trong PATH'], ['The installer always needs a restart of the computer', 'Bộ cài nào cũng đòi khởi động lại máy'], ['Python 3.15 reports itself as 3.9 for old programs', 'Python 3.15 tự xưng là 3.9 để hợp với chương trình cũ'], ['Version 3.9 is newer than 3.15', 'Bản 3.9 mới hơn 3.15']], ['The shell takes the first match in PATH. which -a python3 (or py --list on Windows) shows all of them. By the way, 3.9 is older: the numbers are 9 and 15, not decimals.', 'Shell lấy bản gặp đầu tiên trong PATH. which -a python3 (Windows: py --list) cho thấy tất cả. Tiện thể: 3.9 cũ hơn, vì đó là số 9 và số 15, không phải số thập phân.']],
    [['pip answers “error: externally-managed-environment”. What do you do?', 'pip báo “error: externally-managed-environment”. Bạn làm gì?'], [['Create a virtual environment and install there', 'Tạo môi trường ảo rồi cài vào đó'], ['Run the same command with sudo', 'Chạy lại đúng lệnh đó với sudo'], ['Delete the Python of the operating system', 'Xoá Python của hệ điều hành'], ['Download the package and copy it by hand into site-packages', 'Tải gói về rồi tự chép tay vào thư mục site-packages']], ['The system protects the Python that its own tools need. sudo would remove this protection, and deleting it can break the system.', 'Hệ thống đang bảo vệ bản Python mà công cụ của nó cần. sudo gỡ mất lớp bảo vệ, còn xoá đi thì có thể hỏng cả hệ thống.']],
    [['The user types 3. What does print(input() * 2) print?', 'Người dùng gõ 3. print(input() * 2) in ra gì?'], ['33', '6', ['A TypeError', 'Một TypeError'], '3 3'], ['input() returns the text "3", and text times 2 is the text twice. Use int(input()) to calculate.', 'input() trả về chuỗi "3", mà chuỗi nhân 2 là lặp chuỗi hai lần. Muốn tính thì dùng int(input()).']],
    [['float("2,5") fails. Which error is it?', 'float("2,5") bị lỗi. Đó là lỗi nào?'], ['ValueError', 'TypeError', 'SyntaxError', 'NameError'], ['The kind of value is right, a text is allowed here. Its content cannot be read as a number, and that is a ValueError.', 'Loại giá trị thì đúng, chỗ này được phép đưa chuỗi. Nội dung của nó không đọc thành số được, nên là ValueError.']],
    [['A file has a wrong indentation in line 40. What happens when you run it?', 'Một tệp thụt lề sai ở dòng 40. Chạy thì sao?'], [['Nothing runs, the error comes first', 'Không dòng nào chạy, lỗi báo ngay từ đầu'], ['Lines 1 to 39 run, then the error comes', 'Dòng 1 tới 39 chạy xong rồi mới báo lỗi'], ['The line is skipped with a warning', 'Dòng đó bị bỏ qua kèm cảnh báo'], ['It depends on whether line 40 is reached', 'Tuỳ xem chương trình có chạy tới dòng 40 không']], ['Python first reads the complete file. Syntax and indentation errors are found there, before the first line runs. A TypeError in line 40 would indeed appear only when the line is reached.', 'Python đọc hết cả tệp trước. Lỗi cú pháp và thụt lề bị phát hiện ở bước đó, trước khi dòng đầu chạy. Còn TypeError ở dòng 40 thì đúng là chỉ hiện khi chạy tới.']],
    [['A script for the night ends with sys.exit("file missing"). What does the scheduler see?', 'Script chạy đêm kết thúc bằng sys.exit("file missing"). Bộ lập lịch thấy gì?'], [['Exit code 1, so it can raise an alarm', 'Mã thoát 1, nên nó báo động được'], ['Exit code 0, because the script ended itself', 'Mã thoát 0, vì script tự kết thúc'], ['Exit code 12, the length of the text', 'Mã thoát 12, độ dài của chuỗi'], ['No exit code, only the text', 'Không có mã thoát, chỉ có dòng chữ']], ['A text as argument is written to standard error and the exit code becomes 1. sys.exit() without an argument gives 0.', 'Đối số là chuỗi thì chuỗi được ghi ra đầu ra lỗi và mã thoát là 1. sys.exit() không đối số thì cho 0.']],
    [['orders = []. What does “if orders:” do?', 'orders = []. “if orders:” làm gì?'], [['It skips the block, an empty list is false', 'Bỏ qua khối, vì list rỗng là false'], ['It runs the block, a list always exists', 'Chạy khối, vì list lúc nào cũng tồn tại'], ['It raises an error, a list is no condition', 'Báo lỗi, vì list không phải điều kiện'], ['It compares the list with None', 'So list với None']], ['Here Python differs from JavaScript, where every array is true. “if orders” is the usual way to ask whether there is anything.', 'Chỗ này Python khác JavaScript, nơi mảng nào cũng là true. “if orders” là cách quen dùng để hỏi có phần tử nào không.']],
    [['What is the value of [1, 2] == [1, 2] in Python?', 'Trong Python, [1, 2] == [1, 2] có giá trị gì?'], ['True', 'False', 'None', ['An error', 'Báo lỗi']], ['== compares the contents of lists. To ask whether two names mean the same object, there is “is”; for two separate lists it would be False.', '== so nội dung của list. Muốn hỏi hai cái tên có cùng một đối tượng không thì dùng “is”; với hai list riêng thì nó là False.']],
    [['Which line is the usual way to ask whether result is “nothing”?', 'Dòng nào là cách quen dùng để hỏi result có phải “không có gì” không?'], ['if result is None:', 'if result == undefined:', 'if result === null:', 'if not exists(result):'], ['There is exactly one None object, so “is” is right and safe. Note that “if not result” would also be true for 0, "" and [].', 'Chỉ có đúng một đối tượng None nên dùng “is” vừa đúng vừa an toàn. Lưu ý: “if not result” còn đúng cả với 0, "" và [].']],
    [['a = [1, 2]; b = a; b.append(3). What is a?', 'a = [1, 2]; b = a; b.append(3). a là gì?'], ['[1, 2, 3]', '[1, 2]', '[3]', ['An error', 'Báo lỗi']], ['b = a copies the reference, not the list. Both names mean the same object. a[:] or a.copy() makes a second list.', 'b = a chép tham chiếu chứ không chép list. Hai cái tên cùng chỉ một đối tượng. a[:] hoặc a.copy() mới tạo list thứ hai.']],
  ],
});

export default [B1, B2, B3, B4];
