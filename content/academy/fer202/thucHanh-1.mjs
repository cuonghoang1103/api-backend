/** FER202 · phần làm từng bước cho Exercise 1, 3, 5, 6, 7, 8, 9, 10, 11. Mã: ./thucHanh-ma.mjs (đã chạy thật 26/12/2026). */
import { dung, js, bash, html, out, tep } from './_thucHanh.mjs';
import { MA } from './thucHanh-ma.mjs';

const bai = (slug, chu) => `<a href="/courses/front-end-web-development-with-react/learn?lessonSlug=${slug}">${chu}</a>`;
const NEN = ['Work inside a React project (Vite or Create React App). With Create React App the files are named <code>.js</code> instead of <code>.jsx</code>; the code is the same.',
  'Làm trong một dự án React (Vite hoặc Create React App). Với Create React App, file có đuôi <code>.js</code> thay vì <code>.jsx</code>; mã bên trong giống nhau.'];

export default {
  'fer202-1-ex1-nodejs': dung({
    de: [
      ['Install Node.js and npm, then prove that both work.', 'Cài Node.js và npm, rồi chứng minh cả hai chạy được.'],
      ['This lesson adds one more thing: run your first JavaScript file outside the browser, because every React tool is started this way.', 'Bài này thêm một việc: chạy file JavaScript đầu tiên bên ngoài trình duyệt, vì mọi công cụ React đều khởi động theo cách đó.'],
    ],
    buoc: [
      ['<p><b>1.</b> Node.js runs JavaScript on your machine. npm downloads packages and runs the commands of a project. Installing Node installs npm too. Take the version marked <b>LTS</b>. Vite 8 needs Node 20.19 or newer, or 22.12 or newer.</p><p><b>2.</b> Open a <b>new</b> terminal. In VS Code: menu Terminal, New Terminal. Create a folder and enter it:</p>',
        '<p><b>1.</b> Node.js chạy JavaScript trên máy bạn. npm tải các gói và chạy lệnh của dự án. Cài Node là có luôn npm. Hãy lấy bản ghi <b>LTS</b>. Vite 8 cần Node từ 20.19, hoặc từ 22.12 trở lên.</p><p><b>2.</b> Mở một terminal <b>mới</b>. Trong VS Code: menu Terminal, New Terminal. Tạo một thư mục rồi đi vào đó:</p>'],
      bash('mkdir hello\ncd hello'),
      ['<p><b>3.</b> Create the file below and run it with <code>node hello.js</code>.</p>', '<p><b>3.</b> Tạo file dưới đây rồi chạy bằng <code>node hello.js</code>.</p>'],
      tep('hello.js', js(MA.ex1['hello.js'])),
      ['<p><b>4.</b> Turn the folder into an npm project and give the command a name. <code>package.json</code> is the identity card of the project: its name, its packages and its commands.</p>',
        '<p><b>4.</b> Biến thư mục thành một dự án npm và đặt tên cho lệnh. <code>package.json</code> là "căn cước" của dự án: tên, các gói đang dùng và các lệnh.</p>'],
      bash('npm init -y\nnpm pkg set scripts.hello="node hello.js"\nnpm run hello'),
      ['<p>Now open <code>package.json</code> and find the block <code>"scripts"</code>. The commands <code>npm start</code> and <code>npm run dev</code> of a React project live in exactly this block.</p>',
        '<p>Mở <code>package.json</code> và tìm khối <code>"scripts"</code>. Các lệnh <code>npm start</code> hay <code>npm run dev</code> của dự án React nằm đúng ở khối này.</p>'],
    ],
    kq: [
      ['<p>Real output on Node 22.23.3. Your version numbers may be different.</p>', '<p>Kết quả thật trên Node 22.23.3. Số phiên bản của bạn có thể khác.</p>'],
      out('$ node -v\nv22.23.3\n$ npm -v\n10.9.9\n$ npm run hello\n\n> hello@1.0.0 hello\n> node hello.js\n\nHello from Node\nNode version: v22.23.3\n2 + 3 = 5'),
    ],
    loi: [
      ['<code>command not found: node</code>', 'The terminal was opened before the installation. Close it, or close all of VS Code, and open it again.', 'Terminal mở từ trước khi cài. Đóng nó, hoặc đóng hẳn VS Code, rồi mở lại.'],
      ['<code>Cannot find module …/helo.js</code>', 'The file name is wrong, or you are in another folder. Run <code>ls</code> to see the files here.', 'Sai tên file, hoặc bạn đang ở thư mục khác. Gõ <code>ls</code> để xem các file ở đây.'],
      ['<code>npm error Missing script: "helo"</code>', 'That name is not in <code>"scripts"</code>. Run <code>npm run</code> with nothing after it to list the real names.', 'Tên đó không có trong <code>"scripts"</code>. Gõ <code>npm run</code> không kèm gì để xem các tên có thật.'],
      ['<code>npm.ps1 cannot be loaded because running scripts is disabled</code> (Windows PowerShell)', 'Use the Command Prompt terminal in VS Code, or run once: <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code>.', 'Dùng terminal Command Prompt trong VS Code, hoặc chạy một lần: <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code>.'],
    ],
    kiem: [
      ['<code>node -v</code> and <code>npm -v</code> both print a number in a new terminal.', '<code>node -v</code> và <code>npm -v</code> đều in ra số trong terminal mới.'],
      ['You can say what <code>node</code> does and what <code>npm</code> does, in one sentence each.', 'Bạn nói được <code>node</code> làm gì và <code>npm</code> làm gì, mỗi cái một câu.'],
    ],
    tu: [
      ['Make <code>hello.js</code> print <code>Hello An</code> when you run <code>node hello.js An</code>.', 'The words after the file name are in <code>process.argv</code>. Print the whole array first and find the position of your word.',
        'Sửa để khi chạy <code>node hello.js An</code>, file in ra <code>Hello An</code>.', 'Các chữ sau tên file nằm trong <code>process.argv</code>. In cả mảng ra trước, tìm vị trí của chữ bạn vừa gõ.'],
      ['Add a script named <code>start</code> that runs the same file, then run it with <code>npm start</code>.', '<code>start</code> is a special name: npm lets you leave out the word <code>run</code>. Other names need it.',
        'Thêm lệnh tên <code>start</code> chạy cùng file, rồi gọi bằng <code>npm start</code>.', '<code>start</code> là tên đặc biệt: npm cho phép bỏ chữ <code>run</code>. Các tên khác thì phải có.'],
    ],
  }),

  'fer202-1-ex3-git': dung({
    de: [
      ['Put a project into Git, make a first commit and push it to GitHub.', 'Đưa dự án vào Git, tạo commit đầu tiên và đẩy lên GitHub.'],
      ['You will use this in every lab and in the group project, so this lesson also covers branches and the four errors you are most likely to meet.', 'Bạn sẽ dùng việc này trong mọi lab và cả dự án nhóm, nên bài có thêm phần nhánh và bốn lỗi dễ gặp nhất.'],
    ],
    buoc: [
      ['<p><b>1.</b> Three places to remember. Your <b>working folder</b> holds the files you edit. The <b>staging area</b> holds what will go into the next commit. The <b>repository</b> holds the commits. <code>git add</code> moves a change from the first place to the second, <code>git commit</code> moves it to the third, <code>git push</code> copies the commits to GitHub.</p><p><b>2.</b> Write <code>.gitignore</code> <b>before</b> the first <code>git add</code>:</p>',
        '<p><b>1.</b> Cần nhớ ba nơi. <b>Thư mục làm việc</b> chứa file bạn đang sửa. <b>Vùng chờ (staging)</b> chứa những gì sẽ vào commit tới. <b>Kho (repository)</b> chứa các commit. <code>git add</code> đưa thay đổi từ nơi một sang nơi hai, <code>git commit</code> đưa sang nơi ba, <code>git push</code> chép các commit lên GitHub.</p><p><b>2.</b> Viết <code>.gitignore</code> <b>trước</b> lần <code>git add</code> đầu tiên:</p>'],
      tep('.gitignore', bash('node_modules/\ndist/\nbuild/\n.env.local')),
      ['<p><b>3.</b> Run <code>git init -b main</code>, then <code>git status</code>. Read the list: <code>node_modules</code> must not be there.</p>', '<p><b>3.</b> Chạy <code>git init -b main</code>, rồi <code>git status</code>. Đọc danh sách: không được thấy <code>node_modules</code>.</p>'],
      out('On branch main\n\nNo commits yet\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\t.gitignore\n\tindex.html'),
      ['<p><b>4.</b> Commit, connect the empty GitHub repository and push:</p>', '<p><b>4.</b> Commit, nối với kho rỗng trên GitHub rồi đẩy lên:</p>'],
      bash('git add --all\ngit commit -m "Initial commit"\ngit remote add origin https://github.com/your-name/my-app.git\ngit push -u origin main'),
      ['<p>GitHub no longer accepts your account password here. The first push opens a browser window to sign in (Git Credential Manager), or you run <code>gh auth login</code> once. <code>-u</code> remembers the branch, so from now on <code>git push</code> is enough.</p><p><b>5.</b> New work goes on its own branch, so <code>main</code> always runs:</p>',
        '<p>GitHub không còn nhận mật khẩu tài khoản ở bước này. Lần đẩy đầu sẽ mở trình duyệt để đăng nhập (Git Credential Manager), hoặc bạn chạy <code>gh auth login</code> một lần. <code>-u</code> ghi nhớ nhánh, nên từ sau chỉ cần <code>git push</code>.</p><p><b>5.</b> Việc mới làm trên nhánh riêng để <code>main</code> lúc nào cũng chạy được:</p>'],
      bash('git switch -c feature/title\n# edit index.html, then look at what changed\ngit diff\ngit commit -am "Change the title"\ngit switch main\ngit merge feature/title\ngit log --oneline --graph'),
      ['<p><code>git switch -c</code> does the same job as the older <code>git checkout -b</code> in the slides.</p>', '<p><code>git switch -c</code> làm cùng việc với lệnh cũ <code>git checkout -b</code> trong slide.</p>'],
    ],
    kq: [
      ['<p>Real output of the push and of the log (Git 2.51, pushed to a local test repository; with GitHub the first line shows your GitHub address):</p>', '<p>Kết quả thật của lệnh push và log (Git 2.51, đẩy lên một kho thử trên máy; với GitHub thì dòng đầu là địa chỉ GitHub của bạn):</p>'],
      out(" * [new branch]      main -> main\nbranch 'main' set up to track 'origin/main'.\n\n* af5d90e Change the title\n* c6cf1b6 Initial commit"),
    ],
    loi: [
      ['<code>error: src refspec main does not match any</code>', 'There is no commit yet, or your branch has another name. Commit first, then check with <code>git branch</code>.', 'Chưa có commit nào, hoặc nhánh của bạn tên khác. Commit trước, rồi xem lại bằng <code>git branch</code>.'],
      ['<code>error: remote origin already exists.</code>', 'You already added an address. Replace it: <code>git remote set-url origin &lt;new address&gt;</code>.', 'Bạn đã thêm địa chỉ rồi. Thay nó: <code>git remote set-url origin &lt;địa chỉ mới&gt;</code>.'],
      ['<code>! [rejected] main -&gt; main (fetch first)</code>', 'GitHub has a commit that you do not have, for example a README made on the site. Run <code>git pull --rebase</code>, then push again. Do not use <code>--force</code> on a shared branch.', 'GitHub có commit mà máy bạn chưa có, ví dụ README tạo trên web. Chạy <code>git pull --rebase</code> rồi đẩy lại. Đừng dùng <code>--force</code> trên nhánh chung.'],
      ['<code>CONFLICT (content): Merge conflict in index.html</code>', 'Two branches changed the same line. Open the file, keep the right text, delete the three marker lines, then <code>git add</code> and <code>git commit</code>. To give up: <code>git merge --abort</code>.', 'Hai nhánh sửa cùng một dòng. Mở file, giữ phần đúng, xoá ba dòng đánh dấu, rồi <code>git add</code> và <code>git commit</code>. Muốn bỏ: <code>git merge --abort</code>.'],
    ],
    kiem: [
      ['The GitHub page shows your files and does <b>not</b> show <code>node_modules</code>.', 'Trang GitHub có các file của bạn và <b>không</b> có <code>node_modules</code>.'],
      ['Clone the repository into another folder, run <code>npm install</code> and start the app. If it runs there, your lecturer can run it too.', 'Clone kho sang thư mục khác, chạy <code>npm install</code> rồi mở app. Chạy được ở đó thì giảng viên cũng chạy được.'],
      ['<code>git status</code> says <code>working tree clean</code>.', '<code>git status</code> báo <code>working tree clean</code>.'],
    ],
    tu: [
      ['Create a conflict on purpose and solve it.', 'Change line 1 on branch <code>a</code> and commit. Go back to <code>main</code>, change the same line differently and commit. Then run <code>git merge a</code>.',
        'Cố ý tạo một xung đột rồi tự giải.', 'Sửa dòng 1 trên nhánh <code>a</code> và commit. Về <code>main</code>, sửa đúng dòng đó theo cách khác và commit. Sau đó chạy <code>git merge a</code>.'],
      ['You already committed <code>node_modules</code>. Remove it from Git but keep it on your disk.', '<code>git rm -r --cached node_modules</code> stops tracking the folder. Add the line to <code>.gitignore</code> in the same commit.',
        'Bạn lỡ commit <code>node_modules</code>. Hãy bỏ nó khỏi Git nhưng vẫn giữ trên máy.', '<code>git rm -r --cached node_modules</code> làm Git thôi theo dõi thư mục. Thêm dòng đó vào <code>.gitignore</code> trong cùng commit.'],
      ['Push a branch and open a Pull Request to your own <code>main</code>.', 'Push with <code>git push -u origin feature/title</code>. GitHub then shows a button to compare and open the request.',
        'Đẩy một nhánh lên và mở Pull Request vào <code>main</code> của chính bạn.', 'Đẩy bằng <code>git push -u origin feature/title</code>. GitHub sẽ hiện nút để so sánh và mở yêu cầu.'],
    ],
  }),

  'fer202-4-ex5-bootstrap-setup': dung({
    mo: [['<p>Bootstrap is a ready-made CSS file with hundreds of classes, plus a small JavaScript file for the parts that open and close. You connect both files once, then use the class names.</p>',
      '<p>Bootstrap là một file CSS làm sẵn với hàng trăm class, kèm một file JavaScript nhỏ cho những phần đóng mở. Bạn nối hai file đó một lần, sau đó chỉ việc dùng tên class.</p>']],
    de: [
      ['Install Bootstrap 5 with npm and load it in a page.', 'Cài Bootstrap 5 bằng npm và nạp nó vào trang.'],
      ['Show one blue button and prove that both the CSS and the JavaScript work.', 'Hiện một nút xanh và chứng minh cả CSS lẫn JavaScript đều chạy.'],
    ],
    buoc: [
      ['<h4>Way 1: a React project</h4><p>In the project folder run <code>npm install bootstrap</code>. Then add two import lines to the entry file. Vite: <code>src/main.jsx</code>. Create React App: <code>src/index.js</code>.</p>', '<h4>Cách 1: dự án React</h4><p>Trong thư mục dự án, chạy <code>npm install bootstrap</code>. Sau đó thêm hai dòng import vào file khởi động. Vite: <code>src/main.jsx</code>. Create React App: <code>src/index.js</code>.</p>'],
      tep('src/main.jsx', js(MA.ex5['main.jsx'])), tep('src/App.jsx', js(MA.ex5['App.jsx'])),
      ['<p><code>btn btn-primary</code> tests the CSS. The two <code>data-bs-*</code> attributes test the JavaScript: they open and close the paragraph without any code of yours. Your own <code>index.css</code> must be imported <b>after</b> Bootstrap, so that your rules win.</p><h4>Way 2: a plain HTML page</h4><p>Run <code>npm init -y</code> and <code>npm install bootstrap</code>, then create this file next to <code>node_modules</code> and open it with Live Server.</p>',
        '<p><code>btn btn-primary</code> kiểm CSS. Hai thuộc tính <code>data-bs-*</code> kiểm JavaScript: chúng mở và đóng đoạn văn mà bạn không phải viết mã. File <code>index.css</code> của bạn phải import <b>sau</b> Bootstrap thì luật của bạn mới thắng.</p><h4>Cách 2: trang HTML thuần</h4><p>Chạy <code>npm init -y</code> và <code>npm install bootstrap</code>, rồi tạo file này nằm cạnh <code>node_modules</code> và mở bằng Live Server.</p>'],
      tep('index.html', html(MA.ex5['index.html'])),
    ],
    kq: [
      ['<p>The button is blue: its computed background is <code>rgb(13, 110, 253)</code>. The paragraph is hidden at first and appears after one click. Tested with Bootstrap 5.3.3 in both ways.</p>',
        '<p>Nút màu xanh: màu nền tính ra là <code>rgb(13, 110, 253)</code>. Đoạn văn lúc đầu ẩn, bấm một lần thì hiện. Đã thử với Bootstrap 5.3.3 ở cả hai cách.</p>'],
    ],
    loi: [
      [['The button is grey', 'Nút màu xám'], 'The CSS is not loaded. Check the import line and its place: the entry file, not a file nobody imports.', 'CSS chưa được nạp. Kiểm dòng import và chỗ đặt nó: phải ở file khởi động, không phải một file không ai import.'],
      ['<code>Failed to resolve import "bootstrap/dist/css/…"</code>', 'You forgot <code>npm install bootstrap</code>, or ran it in the wrong folder. It must appear in <code>package.json</code>.', 'Bạn quên <code>npm install bootstrap</code>, hoặc chạy sai thư mục. Nó phải có trong <code>package.json</code>.'],
      [['Blue button, but nothing opens', 'Nút xanh nhưng không mở gì'], 'The JavaScript bundle is missing, or the value of <code>data-bs-target</code> does not match the <code>id</code>.', 'Thiếu file JavaScript, hoặc giá trị <code>data-bs-target</code> không khớp <code>id</code>.'],
      ['<code>Invalid DOM property &#96;class&#96;</code>', 'In JSX write <code>className</code>. In a plain HTML file write <code>class</code>.', 'Trong JSX viết <code>className</code>. Trong file HTML thuần viết <code>class</code>.'],
    ],
    kiem: [
      ['Open DevTools (F12), select the button, look at the Styles tab: the rule <code>.btn-primary</code> must be there.', 'Mở DevTools (F12), chọn nút, xem thẻ Styles: phải thấy luật <code>.btn-primary</code>.'],
      ['Remove the CSS import, save, look at the page, then put it back. Now you know what "not loaded" looks like.', 'Bỏ dòng import CSS, lưu, nhìn trang, rồi trả lại. Bây giờ bạn biết "chưa nạp" trông thế nào.'],
    ],
    tu: [
      ['Show the eight button colours of Bootstrap in one row, from a single array.', 'The names are primary, secondary, success, danger, warning, info, light, dark. Use <code>map</code> and join the class name with <code>+</code>.',
        'Hiện tám màu nút của Bootstrap trên một hàng, lấy từ một mảng.', 'Các tên là primary, secondary, success, danger, warning, info, light, dark. Dùng <code>map</code> và ghép tên class bằng <code>+</code>.'],
      ['Change the main colour of your page to green without touching <code>node_modules</code>.', 'Write a rule for <code>.btn-primary</code> in your own CSS file that sets the variables <code>--bs-btn-bg</code> and <code>--bs-btn-hover-bg</code>. Import it after Bootstrap.',
        'Đổi màu chính của trang sang xanh lá mà không đụng vào <code>node_modules</code>.', 'Viết luật <code>.btn-primary</code> trong file CSS của bạn, đặt hai biến <code>--bs-btn-bg</code> và <code>--bs-btn-hover-bg</code>. Import sau Bootstrap.'],
    ],
  }),

  'fer202-4-ex6-grid-layout': dung({
    mo: [['<p>The frame above shows the idea. Below is a complete component that you can paste and run, with the widths measured in a real browser.</p>', '<p>Khung ở trên cho thấy ý tưởng. Dưới đây là component đầy đủ, dán vào là chạy, kèm bề rộng đo trong trình duyệt thật.</p>']],
    de: [
      ['Header and footer take the full width.', 'Header và footer chiếm hết bề ngang.'],
      ['On a phone the main part and the sidebar stand one above the other. From 768 px they stand side by side, 8 parts and 4 parts of 12.', 'Trên điện thoại, phần chính và sidebar xếp chồng lên nhau. Từ 768 px chúng nằm cạnh nhau, 8 phần và 4 phần trên 12.'],
      ['Three boxes: one column on a phone, three columns from 768 px.', 'Ba ô: một cột trên điện thoại, ba cột từ 768 px.'],
    ],
    buoc: [
      ['<p><b>1.</b> Three levels, always in this order: <code>container</code> gives the page its width and side space, <code>row</code> makes a line, <code>col-*</code> takes a share of 12. Only columns may be direct children of a row.</p><p><b>2.</b> Write the phone first: <code>col-12</code>. Then add what changes on a wider screen: <code>col-md-8</code>. <code>md</code> means "768 px and wider".</p><p><b>3.</b> For equal boxes do not count parts. Put the number of columns on the row: <code>row-cols-1 row-cols-md-3</code>, and give every box the class <code>col</code>. <code>g-3</code> is the gap.</p>',
        '<p><b>1.</b> Ba tầng, luôn theo thứ tự này: <code>container</code> cho trang bề rộng và lề hai bên, <code>row</code> tạo một hàng, <code>col-*</code> lấy một phần của 12. Chỉ cột mới được là con trực tiếp của row.</p><p><b>2.</b> Viết cho điện thoại trước: <code>col-12</code>. Sau đó thêm phần thay đổi khi màn hình rộng hơn: <code>col-md-8</code>. <code>md</code> nghĩa là "từ 768 px trở lên".</p><p><b>3.</b> Với các ô bằng nhau thì không cần tính phần. Đặt số cột lên row: <code>row-cols-1 row-cols-md-3</code>, và mỗi ô mang class <code>col</code>. <code>g-3</code> là khoảng cách.</p>'],
      tep('src/App.jsx', js(MA.ex6['App.jsx'])),
    ],
    kq: [
      ['<p>Measured in Chromium with Bootstrap 5.3.3:</p><table><thead><tr><th>Window</th><th>container</th><th>main</th><th>sidebar</th><th>Placement</th></tr></thead><tbody><tr><td>375 px</td><td>375</td><td>375</td><td>375</td><td>stacked</td></tr><tr><td>767 px</td><td>540</td><td>540</td><td>540</td><td>stacked</td></tr><tr><td>768 px</td><td>720</td><td>480</td><td>240</td><td>side by side</td></tr><tr><td>1200 px</td><td>1140</td><td>760</td><td>380</td><td>side by side</td></tr></tbody></table><p>One pixel, from 767 to 768, changes the whole layout. That is a breakpoint.</p>',
        '<p>Đo trong Chromium với Bootstrap 5.3.3:</p><table><thead><tr><th>Cửa sổ</th><th>container</th><th>main</th><th>sidebar</th><th>Vị trí</th></tr></thead><tbody><tr><td>375 px</td><td>375</td><td>375</td><td>375</td><td>xếp chồng</td></tr><tr><td>767 px</td><td>540</td><td>540</td><td>540</td><td>xếp chồng</td></tr><tr><td>768 px</td><td>720</td><td>480</td><td>240</td><td>cạnh nhau</td></tr><tr><td>1200 px</td><td>1140</td><td>760</td><td>380</td><td>cạnh nhau</td></tr></tbody></table><p>Chỉ một pixel, từ 767 sang 768, đổi cả bố cục. Đó là breakpoint.</p>'],
    ],
    loi: [
      [['A thin horizontal scroll bar', 'Có thanh cuộn ngang nhỏ'], 'A <code>row</code> stands outside a <code>container</code>. A row has negative side margins that need the padding of the container.', 'Có <code>row</code> nằm ngoài <code>container</code>. Row có lề âm hai bên, cần phần đệm của container bù lại.'],
      [['Columns never sit side by side', 'Các cột không bao giờ nằm cạnh nhau'], 'You wrote <code>col-12</code> only, or the parts add up to more than 12, so the last one goes to the next line.', 'Bạn chỉ viết <code>col-12</code>, hoặc tổng các phần quá 12 nên cột cuối xuống dòng.'],
      [['Colours touch, no gap', 'Các màu dính nhau, không có khoảng cách'], 'The gap is padding <b>inside</b> the column. Put the border or background on a box inside <code>col</code>, as the three boxes do.', 'Khoảng cách là phần đệm <b>bên trong</b> cột. Hãy đặt viền hoặc màu nền lên một hộp nằm trong <code>col</code>, như ba ô ở trên.'],
      [['Fine on the laptop, wrong on a real phone', 'Trên laptop đúng, trên điện thoại thật thì sai'], 'The <code>viewport</code> meta tag is missing in the HTML file.', 'File HTML thiếu thẻ meta <code>viewport</code>.'],
    ],
    kiem: [
      ['In DevTools press Ctrl+Shift+M (Mac: Cmd+Shift+M), type width 767, then 768. The sidebar must jump.', 'Trong DevTools bấm Ctrl+Shift+M (Mac: Cmd+Shift+M), gõ bề rộng 767 rồi 768. Sidebar phải nhảy chỗ.'],
      ['Without looking: how wide is <code>col-md-4</code> when the container is 720 px? (720 × 4 / 12 = 240)', 'Không nhìn lại: <code>col-md-4</code> rộng bao nhiêu khi container là 720 px? (720 × 4 / 12 = 240)'],
    ],
    tu: [
      ['Make the boxes 1 column on a phone, 2 from 576 px and 4 from 992 px.', 'The names for 576 and 992 are <code>sm</code> and <code>lg</code>. You need three <code>row-cols-*</code> classes, and no <code>md</code>.',
        'Cho các ô thành 1 cột trên điện thoại, 2 cột từ 576 px và 4 cột từ 992 px.', 'Tên của mốc 576 và 992 là <code>sm</code> và <code>lg</code>. Bạn cần ba class <code>row-cols-*</code>, không cần <code>md</code>.'],
      ['On a wide screen put the sidebar on the left, but keep the main part first on a phone.', 'Do not change the order in the JSX. Look up <code>order-md-1</code> and <code>order-md-2</code>.',
        'Trên màn hình rộng, đưa sidebar sang trái, nhưng trên điện thoại phần chính vẫn đứng trước.', 'Đừng đổi thứ tự trong JSX. Tra <code>order-md-1</code> và <code>order-md-2</code>.'],
      ['Hide the sidebar completely below 768 px.', 'Two classes: one hides at every width, one shows again from <code>md</code>. Search the Bootstrap docs for "Display".',
        'Ẩn hẳn sidebar khi hẹp hơn 768 px.', 'Hai class: một cái ẩn ở mọi bề rộng, một cái hiện lại từ <code>md</code>. Tìm mục "Display" trong tài liệu Bootstrap.'],
    ],
  }),

  'fer202-4-ex7-cards': dung({
    mo: [['<p>The piece above uses <code>items</code> without saying where it comes from. Here is the whole small project: data, one card component, and the page.</p>', '<p>Đoạn ở trên dùng <code>items</code> mà chưa nói lấy từ đâu. Đây là trọn dự án nhỏ: dữ liệu, một component thẻ, và trang.</p>']],
    de: [
      ['Show a list of products as cards: picture area, name, description, price, button.', 'Hiện danh sách sản phẩm dạng thẻ: vùng ảnh, tên, mô tả, giá, nút.'],
      ['One column on a phone, three columns from 768 px, and equal heights in a row.', 'Một cột trên điện thoại, ba cột từ 768 px, các thẻ cùng hàng cao bằng nhau.'],
    ],
    buoc: [
      ['<p><b>1.</b> Put the data in its own file. Later it comes from an API and only this file changes.</p>', '<p><b>1.</b> Để dữ liệu ở file riêng. Sau này dữ liệu đến từ API thì chỉ phải đổi file này.</p>'],
      tep('src/products.js', js(MA.ex7['products.js'])),
      ['<p><b>2.</b> Write one card. It receives one product as a prop and knows nothing about the list. <code>h-100</code> makes the card fill its column. <code>d-flex flex-column</code> on the body and <code>mt-auto</code> on the button push every button to the bottom.</p>', '<p><b>2.</b> Viết một thẻ. Nó nhận một sản phẩm qua prop và không biết gì về cả danh sách. <code>h-100</code> làm thẻ cao kín cột. <code>d-flex flex-column</code> ở thân thẻ và <code>mt-auto</code> ở nút đẩy mọi nút xuống đáy.</p>'],
      tep('src/ProductCard.jsx', js(MA.ex7['ProductCard.jsx'])),
      ['<p>The coloured box stands in for a picture. For a real one use <code>&lt;img className="card-img-top" src={product.img} alt={product.title} style={{ height: 120, objectFit: "cover" }} /&gt;</code>; <code>objectFit</code> stops pictures of different sizes from being stretched.</p><p><b>3.</b> The page makes one column per product. The <code>key</code> goes on the outermost element inside <code>map</code>.</p>',
        '<p>Ô màu tạm thay cho ảnh. Với ảnh thật, dùng <code>&lt;img className="card-img-top" src={product.img} alt={product.title} style={{ height: 120, objectFit: "cover" }} /&gt;</code>; <code>objectFit</code> giữ cho ảnh khác cỡ không bị kéo méo.</p><p><b>3.</b> Trang tạo mỗi sản phẩm một cột. <code>key</code> đặt ở thẻ ngoài cùng bên trong <code>map</code>.</p>'],
      tep('src/App.jsx', js(MA.ex7['App.jsx'])),
    ],
    kq: [
      ['<p>Measured at 1200 px. Look at the middle product, which has a long description:</p><table><thead><tr><th></th><th>Card heights (px)</th><th>Top of the buttons (px)</th></tr></thead><tbody><tr><td>as written</td><td>352, 352, 352</td><td>377, 377, 377</td></tr><tr><td>without <code>mt-auto</code></td><td>352, 352, 352</td><td>329, 377, 329</td></tr><tr><td>also without <code>h-100</code></td><td>304, 352, 304</td><td>uneven</td></tr></tbody></table><p>At 375 px the three cards stand in one column.</p>',
        '<p>Đo ở bề rộng 1200 px. Chú ý sản phẩm giữa, có mô tả dài:</p><table><thead><tr><th></th><th>Chiều cao thẻ (px)</th><th>Mép trên của nút (px)</th></tr></thead><tbody><tr><td>đúng như mã trên</td><td>352, 352, 352</td><td>377, 377, 377</td></tr><tr><td>bỏ <code>mt-auto</code></td><td>352, 352, 352</td><td>329, 377, 329</td></tr><tr><td>bỏ thêm <code>h-100</code></td><td>304, 352, 304</td><td>lệch nhau</td></tr></tbody></table><p>Ở 375 px, ba thẻ xếp thành một cột.</p>'],
    ],
    loi: [
      ['<code>Each child in a list should have a unique "key" prop</code>', 'The key is on the card, not on the <code>div className="col"</code> that <code>map</code> returns.', 'Key đang đặt ở thẻ, không phải ở <code>div className="col"</code> mà <code>map</code> trả về.'],
      [['Nothing appears, no error', 'Không hiện gì, cũng không báo lỗi'], 'You wrote <code>=&gt; { … }</code> without <code>return</code>. Use round brackets, or add <code>return</code>.', 'Bạn viết <code>=&gt; { … }</code> mà không có <code>return</code>. Dùng ngoặc tròn, hoặc thêm <code>return</code>.'],
      ['<code>Cannot read properties of undefined (reading "title")</code>', 'The prop name differs: you pass <code>item=</code> but the card reads <code>product</code>.', 'Tên prop lệch nhau: bạn truyền <code>item=</code> nhưng thẻ đọc <code>product</code>.'],
    ],
    kiem: [
      ['Add a fourth product to <code>products.js</code>. If a fourth card appears and no other file changed, your structure is right.', 'Thêm sản phẩm thứ tư vào <code>products.js</code>. Nếu thẻ thứ tư hiện ra mà không phải sửa file nào khác, cấu trúc của bạn đúng.'],
      ['The Console has no red or yellow line.', 'Console không có dòng đỏ hay vàng.'],
    ],
    tu: [
      ['Show a red "Sale" badge only on products that have <code>sale: true</code>.', '<code>{product.sale &amp;&amp; &lt;span className="badge bg-danger"&gt;Sale&lt;/span&gt;}</code>. The products without the field simply show nothing.',
        'Hiện nhãn đỏ "Sale" chỉ ở sản phẩm có <code>sale: true</code>.', '<code>{product.sale &amp;&amp; &lt;span className="badge bg-danger"&gt;Sale&lt;/span&gt;}</code>. Sản phẩm không có trường này thì không hiện gì.'],
      ['Add a box to search by name.', 'Keep only the text in state and compute the filtered list while rendering, as in ' + bai('fer202-5-ex11-component-2', 'Exercise 11') + '.',
        'Thêm ô tìm theo tên.', 'Chỉ giữ chữ đang gõ trong state và tính danh sách đã lọc lúc render, như ở ' + bai('fer202-5-ex11-component-2', 'Exercise 11') + '.'],
      ['Sort by price with a select: low to high, high to low.', 'Sort a copy: <code>[...products].sort(…)</code>. <code>sort</code> changes the array it is called on.',
        'Sắp theo giá bằng một ô chọn: thấp đến cao, cao đến thấp.', 'Sắp trên bản sao: <code>[...products].sort(…)</code>. <code>sort</code> làm đổi chính mảng gọi nó.'],
    ],
  }),

  'fer202-4-ex8-form-controls': dung({
    mo: [['<p>The form above has one field. Exams and labs ask for five or six, with error messages. The version below handles any number of fields with one state object and one <code>change</code> function.</p>', '<p>Form ở trên có một ô. Đề thi và lab thường đòi năm sáu ô kèm thông báo lỗi. Bản dưới đây xử lý bao nhiêu ô cũng được với một object state và một hàm <code>change</code>.</p>']],
    de: [
      ['A form with an email, a select, two radio buttons, a textarea and a checkbox, styled with Bootstrap.', 'Một form gồm email, ô chọn, hai nút radio, ô nhập nhiều dòng và ô tích, dùng kiểu Bootstrap.'],
      ['Show the error under the wrong field. When everything is right, show the data and empty the form.', 'Hiện lỗi ngay dưới ô sai. Khi mọi thứ đúng, hiện dữ liệu và làm trống form.'],
    ],
    buoc: [
      ['<p><b>1.</b> Learn four class names: <code>form-label</code>, <code>form-control</code> (text boxes), <code>form-select</code>, and <code>form-check</code> with <code>form-check-input</code> (radio and checkbox).</p><p><b>2.</b> Give each field a <code>name</code> equal to its key in the state object. Then one function serves all of them: <code>[name]: value</code> writes to the key whose name is in the variable.</p><p><b>3.</b> A checkbox is different: read <code>checked</code>, not <code>value</code>.</p><p><b>4.</b> <code>validate</code> is an ordinary function: it takes the form and returns an object with the errors. An empty object means "all good".</p>',
        '<p><b>1.</b> Nhớ bốn tên class: <code>form-label</code>, <code>form-control</code> (ô chữ), <code>form-select</code>, và <code>form-check</code> đi với <code>form-check-input</code> (radio và ô tích).</p><p><b>2.</b> Cho mỗi ô một <code>name</code> trùng với khoá trong object state. Khi đó một hàm phục vụ tất cả: <code>[name]: value</code> ghi vào khoá có tên nằm trong biến.</p><p><b>3.</b> Ô tích thì khác: đọc <code>checked</code>, không đọc <code>value</code>.</p><p><b>4.</b> <code>validate</code> là một hàm bình thường: nhận form và trả về object chứa lỗi. Object rỗng nghĩa là "không có lỗi".</p>'],
      tep('src/App.jsx', js(MA.ex8['App.jsx'])),
      ['<p><code>noValidate</code> turns off the messages of the browser so that yours are shown. <code>is-invalid</code> gives the red border and makes the <code>invalid-feedback</code> right after the field visible.</p>', '<p><code>noValidate</code> tắt thông báo có sẵn của trình duyệt để hiện thông báo của bạn. <code>is-invalid</code> cho viền đỏ và làm <code>invalid-feedback</code> đứng sau ô đó hiện ra.</p>'],
    ],
    kq: [
      ['<p>Press Send on the empty form: four messages appear. Fill in everything and press Send again: the form is empty and this appears under it.</p>', '<p>Bấm Send khi form trống: hiện bốn thông báo. Điền đủ rồi bấm Send lần nữa: form trống trở lại và phần này hiện bên dưới.</p>'],
      out('{\n  "email": "an@fpt.vn",\n  "topic": "react",\n  "level": "advanced",\n  "message": "I like React forms",\n  "agree": true\n}'),
    ],
    loi: [
      [['You type, but nothing appears in the box', 'Gõ mà ô không hiện chữ'], '<code>value</code> comes from state but there is no <code>onChange</code>, or the <code>name</code> does not match the key.', '<code>value</code> lấy từ state nhưng thiếu <code>onChange</code>, hoặc <code>name</code> không khớp khoá.'],
      ['<code>changing an uncontrolled input to be controlled</code>', 'The first value was <code>undefined</code>. Every key needs a start value, at least an empty string.', 'Giá trị đầu là <code>undefined</code>. Khoá nào cũng cần giá trị khởi đầu, ít nhất là chuỗi rỗng.'],
      [['The page reloads when you press Send', 'Bấm Send thì trang tải lại'], '<code>e.preventDefault()</code> is missing in <code>submit</code>.', 'Thiếu <code>e.preventDefault()</code> trong <code>submit</code>.'],
      [['The checkbox gives <code>"on"</code>', 'Ô tích cho ra <code>"on"</code>'], 'You read <code>value</code>. Read <code>checked</code>.', 'Bạn đọc <code>value</code>. Hãy đọc <code>checked</code>.'],
    ],
    kiem: [
      ['Click on the word "Email": the box must get the focus. That proves <code>htmlFor</code> matches <code>id</code>.', 'Bấm vào chữ "Email": con trỏ phải nhảy vào ô. Điều đó chứng minh <code>htmlFor</code> khớp <code>id</code>.'],
      ['Press Enter in the email box: it must do the same as the Send button.', 'Bấm Enter trong ô email: phải giống hệt bấm nút Send.'],
    ],
    tu: [
      ['Add a phone number: 10 digits, starting with 0.', 'Test with <code>/^0\\d{9}$/.test(form.phone)</code>. You touch three places: <code>EMPTY</code>, <code>validate</code> and the JSX.',
        'Thêm số điện thoại: 10 chữ số, bắt đầu bằng 0.', 'Kiểm bằng <code>/^0\\d{9}$/.test(form.phone)</code>. Bạn sửa ba chỗ: <code>EMPTY</code>, <code>validate</code> và phần JSX.'],
      ['Remove the message of a field as soon as the user starts to correct it.', 'In <code>change</code>, also set <code>errors</code> to a copy in which that key is <code>undefined</code>.',
        'Xoá thông báo của một ô ngay khi người dùng bắt đầu sửa ô đó.', 'Trong <code>change</code>, đặt luôn <code>errors</code> thành bản sao mà khoá đó là <code>undefined</code>.'],
      ['Show the number of characters written, for example 17/200, and turn it red above 200.', 'Compute it from <code>form.message.length</code>. No new state is needed.',
        'Hiện số ký tự đã viết, ví dụ 17/200, và đổi sang đỏ khi quá 200.', 'Tính từ <code>form.message.length</code>. Không cần thêm state.'],
    ],
  }),

  'fer202-4-ex10-react-bootstrap': dung({
    mo: [['<p>The demo above opens the same window for every product. A real shop must show the product that was clicked. Here is the full version, with a small cart.</p>', '<p>Bản demo ở trên mở cùng một cửa sổ cho mọi sản phẩm. Cửa hàng thật phải hiện đúng sản phẩm vừa bấm. Đây là bản đầy đủ, có thêm giỏ hàng nhỏ.</p>']],
    de: [
      ['A navigation bar, a responsive row of cards, and a modal opened by a button, all from React-Bootstrap.', 'Thanh điều hướng, một hàng thẻ co giãn, và cửa sổ modal mở bằng nút, đều dùng React-Bootstrap.'],
      ['The modal shows the clicked product. "Add to cart" closes it and raises the number in the bar.', 'Modal hiện sản phẩm vừa bấm. "Add to cart" đóng modal và tăng số trên thanh.'],
    ],
    buoc: [
      ['<p><b>1.</b> Install both packages and import the CSS once in the entry file. React-Bootstrap brings components, not CSS. You do <b>not</b> need the JavaScript bundle of Bootstrap: React does that work.</p>', '<p><b>1.</b> Cài cả hai gói và import CSS một lần ở file khởi động. React-Bootstrap cho bạn component, không kèm CSS. Bạn <b>không</b> cần file JavaScript của Bootstrap: React làm việc đó.</p>'],
      bash("npm install react-bootstrap bootstrap\n# src/main.jsx (Vite) or src/index.js (Create React App):\n# import 'bootstrap/dist/css/bootstrap.min.css';"),
      ['<p><b>2.</b> Choose the state. Do not store "is the modal open" and "which product" in two places. One value is enough: <code>selected</code> is <code>null</code> (closed) or a product (open).</p><p><b>3.</b> Write the page:</p>', '<p><b>2.</b> Chọn state. Đừng lưu "modal có mở không" và "sản phẩm nào" ở hai nơi. Một giá trị là đủ: <code>selected</code> bằng <code>null</code> (đóng) hoặc bằng một sản phẩm (mở).</p><p><b>3.</b> Viết trang:</p>'],
      tep('src/App.jsx', js(MA.ex10['App.jsx'])),
      ['<p><code>selected?.name</code> reads the name only if there is a product. Without <code>?.</code> the page breaks while the modal is closed, because the title is computed even then.</p>', '<p><code>selected?.name</code> chỉ đọc tên khi có sản phẩm. Thiếu <code>?.</code> thì trang hỏng ngay lúc modal đang đóng, vì phần tiêu đề vẫn được tính.</p>'],
    ],
    kq: [
      ['<p>Clicking Details on the second card opens a window with "Mouse" and "Wireless, 60 grams." After Add to cart the window is gone and the badge shows 1. The Esc key also closes it, and then the badge does not change. Tested with React-Bootstrap 2.10.6 and Bootstrap 5.3.3.</p>', '<p>Bấm Details ở thẻ thứ hai mở cửa sổ có "Mouse" và "Wireless, 60 grams." Sau khi bấm Add to cart, cửa sổ biến mất và số hiện 1. Phím Esc cũng đóng được, và khi đó số không đổi. Đã thử với React-Bootstrap 2.10.6 và Bootstrap 5.3.3.</p>'],
    ],
    loi: [
      [['Everything is plain text, no style', 'Mọi thứ chỉ là chữ, không có kiểu'], 'The CSS import is missing.', 'Thiếu dòng import CSS.'],
      [['The modal cannot be closed', 'Modal không đóng được'], '<code>onHide</code> is missing. The X, the Esc key and a click outside only call that function; your state must change there.', 'Thiếu <code>onHide</code>. Dấu X, phím Esc và bấm ra ngoài chỉ gọi hàm đó; state phải đổi ở trong hàm.'],
      ['<code>Element type is invalid … got: undefined</code>', 'A wrong name in the import, for example <code>NavBar</code> instead of <code>Navbar</code>.', 'Sai tên khi import, ví dụ <code>NavBar</code> thay vì <code>Navbar</code>.'],
      [['The text vanishes just before the modal closes', 'Chữ biến mất ngay trước khi modal đóng xong'], 'The product becomes <code>null</code> while the closing animation runs. It is harmless. To avoid it, keep a separate <code>show</code> state and clear the product in <code>onExited</code>.', 'Sản phẩm thành <code>null</code> trong lúc hiệu ứng đóng còn chạy. Không gây hại. Muốn tránh, giữ state <code>show</code> riêng và xoá sản phẩm trong <code>onExited</code>.'],
    ],
    kiem: [
      ['Open two different products one after the other: the title must change.', 'Mở lần lượt hai sản phẩm khác nhau: tiêu đề phải đổi.'],
      ['Narrow the window to a phone width: the cards stand in one column.', 'Thu cửa sổ về cỡ điện thoại: các thẻ xếp một cột.'],
    ],
    tu: [
      ['Show the total price of the cart in the bar.', 'Compute it: <code>cart.reduce((sum, p) =&gt; sum + p.price, 0)</code>. Do not keep a second state for it.',
        'Hiện tổng tiền của giỏ trên thanh.', 'Tính ra: <code>cart.reduce((sum, p) =&gt; sum + p.price, 0)</code>. Đừng tạo thêm state cho nó.'],
      ['Adding the same product twice should give one line with quantity 2.', 'Store <code>{ id, qty }</code>. If the id is already there, use <code>map</code> to raise its <code>qty</code>; if not, add a new object.',
        'Thêm cùng một sản phẩm hai lần thì ra một dòng với số lượng 2.', 'Lưu <code>{ id, qty }</code>. Nếu id đã có, dùng <code>map</code> để tăng <code>qty</code>; nếu chưa, thêm object mới.'],
      ['After adding, show a message at the corner for two seconds.', 'React-Bootstrap has <code>Toast</code> with the props <code>show</code>, <code>onClose</code>, <code>delay</code> and <code>autohide</code>.',
        'Sau khi thêm, hiện một thông báo ở góc trong hai giây.', 'React-Bootstrap có <code>Toast</code> với các prop <code>show</code>, <code>onClose</code>, <code>delay</code> và <code>autohide</code>.'],
    ],
  }),

  'fer202-5-ex9-component-1': dung({
    mo: [['<p>Below are the four parts as complete files. ' + NEN[0] + '</p>', '<p>Dưới đây là cả bốn phần thành file đầy đủ. ' + NEN[1] + '</p>']],
    de: [
      ['Four small components: a profile, a "Hello, World!", a counter with two buttons, and a card made of smaller parts.', 'Bốn component nhỏ: phần giới thiệu, "Hello, World!", bộ đếm có hai nút, và một thẻ ghép từ các phần nhỏ hơn.'],
      ['Data goes in through props. Nothing about a person or a card is written inside the component.', 'Dữ liệu đi vào qua props. Không viết cứng thông tin về người hay thẻ bên trong component.'],
    ],
    buoc: [
      ['<p><b>1. Profile.</b> A component is a function whose name starts with a capital letter and which returns JSX. <code>{ name, about }</code> takes two values out of the props object.</p>', '<p><b>1. Profile.</b> Component là một hàm có tên viết hoa chữ đầu và trả về JSX. <code>{ name, about }</code> lấy hai giá trị ra khỏi object props.</p>'],
      tep('src/Profile.jsx', js(MA.ex9['Profile.jsx'])),
      ['<p><b>2. Counter.</b> The number changes over time, so it is state. <code>start</code> and <code>min</code> come from outside, so they are props, each with a default value.</p>', '<p><b>2. Counter.</b> Con số thay đổi theo thời gian nên là state. <code>start</code> và <code>min</code> do bên ngoài đưa vào nên là props, mỗi cái có giá trị mặc định.</p>'],
      tep('src/Counter.jsx', js(MA.ex9['Counter.jsx'])),
      ['<p><b>3. SimpleCard.</b> Build from the bottom up: first the three smallest parts, then the card that puts them together. Only the card is exported, because nobody else needs the parts yet.</p>', '<p><b>3. SimpleCard.</b> Dựng từ dưới lên: ba phần nhỏ nhất trước, rồi tới thẻ ghép chúng lại. Chỉ export thẻ, vì chưa ai khác cần các phần nhỏ.</p>'],
      tep('src/SimpleCard.jsx', js(MA.ex9['SimpleCard.jsx'])),
      ['<p><b>4. The page.</b> Put two pictures into the folder <code>public</code>; a file <code>public/hoi-an.jpg</code> has the address <code>/hoi-an.jpg</code>. The same <code>Counter</code> is used twice and each copy has its own number.</p>', '<p><b>4. Trang.</b> Đặt hai ảnh vào thư mục <code>public</code>; file <code>public/hoi-an.jpg</code> có địa chỉ <code>/hoi-an.jpg</code>. Cùng một <code>Counter</code> được dùng hai lần và mỗi bản giữ số riêng của nó.</p>'],
      tep('src/App.jsx', js(MA.ex9['App.jsx'])),
    ],
    kq: [
      ['<p>The first counter shows 0 and its minus button is locked, because 0 is the minimum. The second shows 5. Press plus twice on the first: 2. Press minus twice on the second: 3, and now that button is locked. The first counter still shows 2.</p>', '<p>Bộ đếm đầu hiện 0 và nút trừ bị khoá, vì 0 là mức thấp nhất. Bộ thứ hai hiện 5. Bấm cộng hai lần ở bộ đầu: 2. Bấm trừ hai lần ở bộ hai: 3, và nút đó bị khoá. Bộ đầu vẫn là 2.</p>'],
    ],
    loi: [
      ['<code>The tag &lt;profile&gt; is unrecognized in this browser</code>', 'The component name starts with a small letter, so React reads it as an HTML tag and the page shows nothing. Write <code>&lt;Profile /&gt;</code>.', 'Tên component viết thường nên React hiểu là thẻ HTML và trang không hiện gì. Viết <code>&lt;Profile /&gt;</code>.'],
      ['<code>does not provide an export named &#39;Counter&#39;</code>', 'You wrote <code>import { Counter }</code> for a default export. Remove the braces.', 'Bạn viết <code>import { Counter }</code> cho một default export. Bỏ ngoặc nhọn đi.'],
      ['<code>Too many re-renders</code>', 'You wrote <code>onClick={setCount(count + 1)}</code>, which runs while rendering. Write <code>onClick={() =&gt; setCount(count + 1)}</code>.', 'Bạn viết <code>onClick={setCount(count + 1)}</code> nên nó chạy ngay lúc render. Viết <code>onClick={() =&gt; setCount(count + 1)}</code>.'],
      [['<code>start={5}</code> works, <code>start="5"</code> gives 51', '<code>start={5}</code> đúng, <code>start="5"</code> ra 51'], 'Quotes pass text, and text plus 1 joins. Numbers go in braces.', 'Dấu nháy truyền chữ, mà chữ cộng 1 là nối chuỗi. Số phải nằm trong ngoặc nhọn.'],
    ],
    kiem: [
      ['Point at each value in the page and say "prop" or "state". The number of the counter is the only state.', 'Chỉ vào từng giá trị trên trang và nói "prop" hay "state". Chỉ có con số của bộ đếm là state.'],
      ['Write <code>Profile</code> again in an empty file without looking.', 'Viết lại <code>Profile</code> trong một file trống mà không nhìn.'],
    ],
    tu: [
      ['Add a prop <code>step</code> to the counter so that each press adds 5 instead of 1.', 'Default value 1. Think about the lock of the minus button: the check must be <code>count - step &lt; min</code>.',
        'Thêm prop <code>step</code> cho bộ đếm để mỗi lần bấm cộng 5 thay vì 1.', 'Mặc định là 1. Nghĩ lại điều kiện khoá nút trừ: phải là <code>count - step &lt; min</code>.'],
      ['Give the card a "Like" button that counts likes, separately for each card.', 'Put the state inside <code>SimpleCard</code>. Each card on the page then has its own number.',
        'Cho thẻ một nút "Like" đếm lượt thích, mỗi thẻ đếm riêng.', 'Đặt state bên trong <code>SimpleCard</code>. Khi đó mỗi thẻ trên trang có con số riêng.'],
      ['Show the total likes of all cards at the top of the page.', 'Now the page needs the numbers, so the state moves up to <code>App</code> and the card receives <code>likes</code> and <code>onLike</code> as props. This move is called "lifting state up".',
        'Hiện tổng lượt thích của mọi thẻ ở đầu trang.', 'Bây giờ trang cần các con số, nên state chuyển lên <code>App</code> và thẻ nhận <code>likes</code> cùng <code>onLike</code> qua props. Việc này gọi là "nâng state lên" (lifting state up).'],
    ],
  }),

  'fer202-5-ex11-component-2': dung({
    mo: [['<p>Three classic small apps, complete. They appear again and again in labs and practical exams, so type them by hand instead of copying.</p>', '<p>Ba app nhỏ kinh điển, bản đầy đủ. Chúng lặp đi lặp lại trong lab và đề thực hành, nên hãy tự gõ thay vì chép.</p>']],
    de: [
      ['A to-do list with add and delete.', 'Danh sách việc cần làm, có thêm và xoá.'],
      ['A calculator with + - * / that refuses to divide by 0.', 'Máy tính + - * / và không cho chia cho 0.'],
      ['A list that filters while you type.', 'Danh sách tự lọc trong lúc gõ.'],
    ],
    buoc: [
      ['<h4>1. To-do list</h4><p>Two states: the array and the text in the box. Three changes, and none of them touches the old array: add with a copy <code>[...todos, item]</code>, delete with <code>filter</code>, change one item with <code>map</code>. React only sees a change when it gets a <b>new</b> array.</p>', '<h4>1. To-do list</h4><p>Hai state: mảng việc và chữ trong ô nhập. Ba kiểu thay đổi, và không kiểu nào sửa mảng cũ: thêm bằng bản sao <code>[...todos, item]</code>, xoá bằng <code>filter</code>, sửa một mục bằng <code>map</code>. React chỉ nhận ra thay đổi khi nhận một mảng <b>mới</b>.</p>'],
      tep('src/TodoList.jsx', js(MA.ex11['TodoList.jsx'])),
      ['<p>The number of tasks left is not a state. It is computed from the array, so it can never be wrong.</p><h4>2. Calculator</h4><p>An input always gives text, even with <code>type="number"</code>. Convert with <code>Number()</code> before calculating, otherwise <code>2 + 3</code> gives <code>23</code>. The object <code>OPS</code> replaces a chain of four <code>if</code>.</p>', '<p>Số việc còn lại không phải là state. Nó được tính từ mảng nên không bao giờ lệch.</p><h4>2. Máy tính</h4><p>Ô nhập luôn cho ra chữ, kể cả khi <code>type="number"</code>. Đổi bằng <code>Number()</code> trước khi tính, nếu không <code>2 + 3</code> ra <code>23</code>. Object <code>OPS</code> thay cho bốn cái <code>if</code> nối nhau.</p>'],
      tep('src/Calculator.jsx', js(MA.ex11['Calculator.jsx'])),
      ['<h4>3. Search filter</h4><p>Only the text is state. The visible list is computed at every render. Turning both sides into small letters makes the search ignore capitals.</p>', '<h4>3. Lọc khi gõ</h4><p>Chỉ chữ đang gõ là state. Danh sách hiện ra được tính lại ở mỗi lần render. Đổi cả hai bên về chữ thường để không phân biệt hoa thường.</p>'],
      tep('src/SearchList.jsx', js(MA.ex11['SearchList.jsx'])), tep('src/App.jsx', js(MA.ex11['App.jsx'])),
    ],
    kq: [
      ['<table><thead><tr><th>You do</th><th>You see</th></tr></thead><tbody><tr><td>add Read, Code and three spaces</td><td>two tasks, "2 left"; the spaces are ignored</td></tr><tr><td>tick Read</td><td>"1 left"</td></tr><tr><td>7 / 2</td><td>3.5</td></tr><tr><td>7 / 0</td><td>Cannot divide by 0</td></tr><tr><td>0.1 + 0.2</td><td>0.30000000000000004 (this is how computers store decimals; round it with <code>toFixed</code>)</td></tr><tr><td>search APPLE</td><td>Apple, Pineapple</td></tr><tr><td>search zz</td><td>No result</td></tr></tbody></table>',
        '<table><thead><tr><th>Bạn làm</th><th>Bạn thấy</th></tr></thead><tbody><tr><td>thêm Read, Code và ba dấu cách</td><td>hai việc, "2 left"; ba dấu cách bị bỏ qua</td></tr><tr><td>tích vào Read</td><td>"1 left"</td></tr><tr><td>7 / 2</td><td>3.5</td></tr><tr><td>7 / 0</td><td>Cannot divide by 0</td></tr><tr><td>0.1 + 0.2</td><td>0.30000000000000004 (máy tính lưu số thập phân như vậy; làm tròn bằng <code>toFixed</code>)</td></tr><tr><td>tìm APPLE</td><td>Apple, Pineapple</td></tr><tr><td>tìm zz</td><td>No result</td></tr></tbody></table>'],
    ],
    loi: [
      [['You add a task and the list does not change', 'Thêm việc mà danh sách không đổi'], 'You used <code>todos.push(…)</code>. It changes the same array, so React sees nothing new.', 'Bạn dùng <code>todos.push(…)</code>. Nó sửa chính mảng cũ nên React không thấy gì mới.'],
      [['Deleting one task removes the wrong one, or ticks jump', 'Xoá một việc lại mất việc khác, hoặc dấu tích nhảy chỗ'], 'You use the array index as id or as <code>key</code>. Use an id that stays with the item.', 'Bạn dùng chỉ số mảng làm id hoặc <code>key</code>. Hãy dùng id đi theo mục đó.'],
      [['Everything is deleted at once when the page opens', 'Mở trang ra là xoá sạch'], '<code>onClick={remove(t.id)}</code> runs immediately. Wrap it: <code>() =&gt; remove(t.id)</code>.', '<code>onClick={remove(t.id)}</code> chạy ngay. Bọc lại: <code>() =&gt; remove(t.id)</code>.'],
    ],
    kiem: [
      ['Set a timer: write the to-do list from an empty file in 15 minutes.', 'Bấm giờ: viết lại to-do list từ file trống trong 15 phút.'],
      ['Explain why <code>shown</code> is not a state.', 'Giải thích vì sao <code>shown</code> không phải là state.'],
    ],
    tu: [
      ['Three buttons over the to-do list: All, Active, Done.', 'One new state <code>filter</code> with three values. Compute the visible tasks from <code>todos</code> and <code>filter</code>.',
        'Thêm ba nút trên to-do list: All, Active, Done.', 'Thêm một state <code>filter</code> có ba giá trị. Tính các việc hiện ra từ <code>todos</code> và <code>filter</code>.'],
      ['Keep the tasks after the page is reloaded.', 'Start with <code>useState(() =&gt; JSON.parse(localStorage.getItem("todos")) ?? [])</code> and save in a <code>useEffect</code> that depends on <code>todos</code>.',
        'Giữ lại các việc sau khi tải lại trang.', 'Khởi đầu bằng <code>useState(() =&gt; JSON.parse(localStorage.getItem("todos")) ?? [])</code> và lưu trong một <code>useEffect</code> phụ thuộc <code>todos</code>.'],
      ['Search without Vietnamese accents: "chuoi" must find "Chuối".', 'Normalise both sides: <code>s.normalize("NFD").replace(/\\p{M}/gu, "")</code>. The letter đ needs its own <code>replace</code>.',
        'Tìm không cần dấu: gõ "chuoi" phải ra "Chuối".', 'Chuẩn hoá cả hai bên: <code>s.normalize("NFD").replace(/\\p{M}/gu, "")</code>. Riêng chữ đ cần một lệnh <code>replace</code> nữa.'],
    ],
  }),
};
