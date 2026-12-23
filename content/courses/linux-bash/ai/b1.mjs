/** 18.1 — Ai làm gì trên máy: quán ăn, tám vai, cửa sổ nào chạy ở máy nào, nhìn lỗi biết hỏng ở tầng nào. */
import { b, bai, bang, bay, chay, cl, dong, moPhong, the, thucHanh, thuatNgu, tomTat, tuKiem } from './_chung.mjs';

export default bai({
  so: '18.1', slug: 'lnx-18-1-ai-lam-gi-tren-may',
  ten: ['Who does what on your computer', 'Ai làm gì trên máy của bạn'],
  moTa: 'Terminal, shell, kernel, chương trình, tiến trình, file, quyền, biến môi trường, mỗi thứ một vai trong một quán ăn; cửa sổ nào chạy trên máy nào; đóng cửa sổ thì mất gì; nhìn dòng lỗi biết hỏng ở tầng nào.',
  L: (t, en) => `
<h2>${t('Who does what on your computer', 'Ai làm gì trên máy của bạn')}</h2>
<p class="lead">${t('You ask an AI: “Please tidy up this folder.” Text runs across the window, and a few files are gone. Who deleted them? Not the AI, and not the black window. This lesson introduces everybody who was involved. Once you know them, you know whom to ask when something goes wrong.', 'Bạn bảo AI: “Dọn giúp mình thư mục này.” Chữ chạy qua cửa sổ, rồi vài file biến mất. Ai vừa xoá chúng? Không phải AI, cũng không phải cái cửa sổ đen. Bài này giới thiệu từng người có mặt trong chuyện đó. Biết họ rồi thì lúc có chuyện, bạn biết phải hỏi ai.')}</p>

<h3>${t('Six questions before we start', 'Sáu câu hỏi trước khi vào chương')}</h3>
${bang([t('Question', 'Câu hỏi'), t('Answer', 'Trả lời')], [
    [t('What is this chapter?', 'Chương này là gì?'), t('How to read a command that an AI wants to run, decide yes or no, and check the result yourself.', 'Cách đọc một lệnh mà AI muốn chạy, quyết cho hay không cho, rồi tự kiểm kết quả.')],
    [t('How is it different from the rest?', 'Khác gì các chương trước?'), t('The other chapters teach you to write commands. Here somebody else writes them and you are the one who signs.', 'Các chương trước dạy bạn viết lệnh. Ở đây người khác viết, còn bạn là người ký.')],
    [t('What do I need first?', 'Cần biết gì trước?'), t(`Moving around and looking at files (Chapter 1 and 2). Everything else is linked when it is needed.`, `Đi lại và xem file (Chương 1 và 2). Những thứ khác, cần tới đâu có link tới đó.`)],
    [t('What can I do afterwards?', 'Học xong làm được gì?'), t('Take apart a long command, spot the dangerous part, try it safely, and prove what it did.', 'Mổ được một lệnh dài, chỉ ra chỗ nguy hiểm, chạy thử an toàn, và chứng minh nó đã làm gì.')],
    [t('Where is it used?', 'Ngoài đời dùng ở đâu?'), t('Every time Claude Code, Codex or a similar tool asks “May I run this?”. The same skill helps when a colleague sends you a command.', 'Mỗi lần Claude Code, Codex hay công cụ tương tự hỏi “Cho tôi chạy lệnh này nhé?”. Đồng nghiệp gửi cho bạn một lệnh thì cũng dùng đúng kỹ năng này.')],
    [t('What goes well with it?', 'Học kèm gì?'), t('The Git course: Git is the best undo button you will have.', 'Khoá Git: Git là nút hoàn tác tốt nhất bạn có.')],
  ])}

<h3>${t('A small restaurant', 'Một quán ăn nhỏ')}</h3>
<p>${t('Think of a restaurant. You sit at a table and write your order on a slip of paper. The waiter reads the slip, understands it, and calls the right cook. The cook cooks, but he may not go into the storeroom himself. The storeroom has one manager with the only key. The cook asks, the manager looks at the list of who may take what, and hands it over or refuses. Then the dish comes back to your table.', 'Hãy nghĩ tới một quán ăn. Bạn ngồi ở bàn và viết món vào tờ giấy. Người phục vụ đọc tờ giấy, hiểu bạn muốn gì, rồi gọi đúng đầu bếp. Đầu bếp nấu, nhưng không được tự vào kho. Kho có một người quản lý giữ chiếc chìa khoá duy nhất. Đầu bếp phải xin. Người quản lý xem danh sách ai được lấy gì, rồi đưa, hoặc từ chối. Sau đó món ăn quay về bàn bạn.')}</p>
${bang([t('In the restaurant', 'Trong quán'), t('On the computer', 'Trên máy'), t('What it really does', 'Nó thật sự làm gì'), t('What it cannot do', 'Nó không làm được gì')], [
    [t('The table and the slip of paper', 'Cái bàn và tờ giấy gọi món'), '<strong>Terminal</strong>', t('Shows letters and passes on the keys you press.', 'Hiện chữ và chuyển đi những phím bạn bấm.'), t('It understands no command at all.', 'Nó không hiểu một lệnh nào cả.')],
    [t('The waiter', 'Người phục vụ'), '<strong>Shell</strong> (bash, zsh)', t('Reads the line, replaces stars and variables, finds the right program, waits, and reports back.', 'Đọc dòng chữ, thay dấu sao và biến, tìm đúng chương trình, đứng chờ, rồi báo lại.'), t('It does not know what the program does inside.', 'Nó không biết bên trong chương trình làm gì.')],
    [t('The cook', 'Đầu bếp'), t('<strong>Program</strong> (ls, git, rm)', '<strong>Chương trình</strong> (ls, git, rm)'), t('Does one job.', 'Làm đúng một việc.'), t('It cannot touch the disk by itself. It has to ask.', 'Nó không tự chạm vào đĩa được. Nó phải xin.')],
    [t('The manager with the key', 'Người quản lý kho giữ chìa khoá'), t('<strong>Kernel</strong>', '<strong>Kernel</strong> (nhân)'), t('The only one who touches disk, memory, network and screen. Checks the rights every time.', 'Người duy nhất chạm vào đĩa, bộ nhớ, mạng và màn hình. Lần nào cũng kiểm quyền.'), t('It does not know what you meant. It only checks whether it is allowed.', 'Nó không biết bạn định làm gì. Nó chỉ xét có được phép hay không.')],
  ])}
<p>${t('Four more words complete the picture:', 'Thêm bốn chữ nữa là đủ bức tranh:')}</p>
${bang([t('In the restaurant', 'Trong quán'), t('On the computer', 'Trên máy'), t('In one sentence', 'Nói trong một câu')], [
    [t('A cook at work right now', 'Một đầu bếp đang đứng nấu'), t('<strong>Process</strong>', '<strong>Tiến trình</strong> (process)'), t('A program that is running. The recipe is one, the cooks following it can be many.', 'Một chương trình đang chạy. Công thức chỉ có một, còn người nấu theo nó thì có thể nhiều.')],
    [t('A box in the storeroom', 'Một thùng hàng trong kho'), '<strong>File</strong>', t('Data with a name. It stays when everybody has gone home.', 'Dữ liệu có tên. Mọi người về hết thì nó vẫn còn đó.')],
    [t('The list: who may take what', 'Danh sách ai được lấy gì'), t('<strong>Permission</strong>', '<strong>Quyền</strong> (permission)'), t(`Who may read, change or run a file. ${b('lnx-4-1-mo-hinh-quyen', 'Lesson 4.1')} explains it.`, `Ai được đọc, sửa, chạy một file. ${b('lnx-4-1-mo-hinh-quyen', 'Bài 4.1')} giải thích kỹ.`)],
    [t('A note in the cook’s pocket: “table 5 eats no peanuts”', 'Mẩu giấy trong túi đầu bếp: “bàn 5 không ăn đậu phộng”'), t('<strong>Environment variable</strong>', '<strong>Biến môi trường</strong>'), t(`A small note that a program receives when it starts. ${b('lnx-8-3-bien-moi-truong-bi-mat', 'Lesson 8.3')}.`, `Mẩu ghi chú nhỏ mà chương trình nhận lúc khởi động. ${b('lnx-8-3-bien-moi-truong-bi-mat', 'Bài 8.3')}.`)],
  ])}
${cl('ok', `<p>${t('And the AI? It is a friend who writes the order slip for you. It never enters the kitchen. But the waiter cannot see who wrote the slip: it lies on your table, so it counts as your order, with your rights. That one sentence is the reason for this whole chapter.', 'Còn AI? Nó là người bạn viết hộ tờ giấy gọi món. Nó không bao giờ bước vào bếp. Nhưng người phục vụ không biết ai đã viết: tờ giấy nằm trên bàn bạn, nên nó được tính là bạn gọi, với đúng quyền của bạn. Cả chương này có mặt là vì câu đó.')}</p>`)}

<h3>${t('Press Enter and watch them work', 'Bấm Enter và xem họ làm việc')}</h3>
<p>${t('Take the command <code>lss a.txt</code> first, the one with the typing mistake. Guess who writes the error message. Then try <code>cat secret.conf</code>, where somebody else says no.', 'Chọn <code>lss a.txt</code> trước, lệnh bị gõ sai tên. Đoán xem ai viết dòng báo lỗi. Rồi thử <code>cat secret.conf</code>, lần này người nói “không” là người khác.')}</p>
${moPhong(en, 'enter', 'typo', 'five commands, each stops at a different worker', 'năm lệnh, mỗi lệnh dừng ở một người khác nhau')}

<h3>${t('One recipe, two cooks: see it yourself', 'Một công thức, hai đầu bếp: tự nhìn thấy')}</h3>
<p>${t('This starts the program <code>sleep</code> twice. It does nothing except wait five seconds.', 'Đoạn này chạy chương trình <code>sleep</code> hai lần. Nó chẳng làm gì ngoài việc chờ năm giây.')} ${t('(Every result in this chapter was really produced, on a Mac with bash. Only the computer name and the paths were changed to “an”. On Linux a few words differ. In the output you will meet two Vietnamese words: “ma thoat” means exit code, “may” means machine.)', '(Mọi kết quả trong chương này đều chạy thật, trên máy Mac với bash. Chỉ tên máy và đường dẫn được đổi thành “an”. Trên Linux có vài chữ khác đi.)')}</p>
${chay('1-hai-luot')}
<p>${t('One program, two processes. Each has its own number (PID). In the PPID column both have the same parent, and the last line tells you who that is: the shell you are typing in.', 'Một chương trình, hai tiến trình. Mỗi cái có số riêng (PID). Cột PPID cho biết cha của chúng, cả hai giống nhau, và dòng cuối nói đó là ai: chính cái shell bạn đang gõ.')} ${t(`More in ${b('lnx-5-1-tien-trinh-la-gi', 'lesson 5.1')}.`, `Xem thêm ${b('lnx-5-1-tien-trinh-la-gi', 'bài 5.1')}.`)}</p>
<p>${t('The note in the pocket works the same way. A cook only sees a note if you give it to him with <code>export</code>:', 'Mẩu giấy trong túi cũng vậy. Đầu bếp chỉ thấy tờ nào bạn đưa bằng <code>export</code>:')}</p>
${chay('1-bien')}

<h3>${t('Which window works on which computer?', 'Cửa sổ nào đang chạy trên máy nào?')}</h3>
<p>${t('There are many black windows and they look alike. What matters is not the window. It is the computer on which the shell runs.', 'Có nhiều loại cửa sổ đen và chúng trông giống nhau. Quan trọng không phải cái cửa sổ. Quan trọng là shell đang chạy trên máy nào.')}</p>
${bang([t('Window', 'Cửa sổ'), t('What it is', 'Nó là gì'), t('The shell runs on', 'Shell chạy ở'), t('You close it, then', 'Đóng nó lại thì')], [
    ['Terminal, iTerm, Windows Terminal', t('A normal app on your desktop', 'Một app bình thường trên máy'), t('your computer', 'máy của bạn'), t('the shell and its programs end', 'shell và các chương trình của nó kết thúc')],
    [t('Terminal in VS Code', 'Terminal trong VS Code'), t('The same thing, drawn inside the editor. It starts in your project folder', 'Cũng là nó, chỉ vẽ bên trong trình soạn thảo. Nó mở sẵn ở thư mục dự án'), t('your computer', 'máy của bạn'), t('the same', 'như trên')],
    ['<code>ssh an@may-chu</code>', t('A long cable to another computer', 'Sợi dây dài nối tới một máy khác'), t('<strong>the other computer</strong>', '<strong>máy ở đầu kia</strong>'), t('the shell over there ends too', 'shell ở đầu kia cũng kết thúc')],
    ['Console', t('Screen and keyboard connected directly to the machine, or the emergency screen on a cloud provider’s website', 'Màn hình và bàn phím cắm thẳng vào máy, hoặc màn hình cứu hộ trên trang của nhà cung cấp máy chủ'), t('that machine', 'chính máy đó'), t('you have to log in again', 'phải đăng nhập lại')],
  ])}
<p>${t('Never guess. Four short questions tell you where you are and who you are:', 'Đừng đoán. Bốn câu hỏi ngắn cho biết bạn đang ở đâu và là ai:')}</p>
${chay('1-dau-may')}
<p>${t('If the brackets after SSH are empty, this shell was not opened through SSH. If there are addresses inside, you are on another computer, and <code>rm</code> deletes over there.', 'Trong ngoặc sau chữ SSH mà trống thì shell này không mở qua SSH. Có địa chỉ bên trong nghĩa là bạn đang ở máy khác, và <code>rm</code> sẽ xoá ở máy đó.')} ${t('Empty is not a proof, though: after <code>sudo -i</code>, or in an old tmux window, the brackets can be empty on a server too. The word to trust is <code>hostname</code>.', 'Nhưng trống chưa phải bằng chứng: sau <code>sudo -i</code>, hoặc trong một cửa sổ tmux mở từ trước, chỗ đó vẫn có thể trống dù bạn đang ở máy chủ. Chữ đáng tin là <code>hostname</code>.')}</p>
${bay(t('Trap: the right command on the wrong computer.', 'Bẫy: đúng lệnh, sai máy.'), t(`Two windows side by side, one is your laptop, one is the server. This is how GitLab lost about 300 GB in 2017 (${b('lnx-0-6-bat-dau-khi-khong-co', 'the story')}). Before every command that deletes or restarts something, read the name in front of the prompt. An AI makes the same mistake, because it cannot see your two windows.`, `Hai cửa sổ cạnh nhau, một cái là laptop, một cái là máy chủ. Năm 2017 GitLab mất khoảng 300 GB cũng vì vậy (${b('lnx-0-6-bat-dau-khi-khong-co', 'chuyện kể ở đây')}). Trước mỗi lệnh xoá hay khởi động lại thứ gì, hãy đọc cái tên đứng trước dấu nhắc. AI cũng nhầm y như thế, vì nó không nhìn thấy hai cửa sổ của bạn.`))}

<h3>${t('What happens when you close the window?', 'Đóng cửa sổ thì chuyện gì xảy ra?')}</h3>
${dong(
    [t('The table is taken away', 'Cái bàn bị dọn đi'), t('The terminal is gone. The kernel tells the shell: nobody is listening any more (signal SIGHUP).', 'Terminal biến mất. Kernel báo cho shell: không còn ai nghe nữa (tín hiệu SIGHUP).')],
    [t('The waiter sends the cooks home', 'Người phục vụ cho đầu bếp về'), t('The shell passes the signal to the programs it started. Most of them stop, even in the middle of the work.', 'Shell chuyển tín hiệu cho các chương trình nó đã chạy. Phần lớn dừng lại, kể cả đang làm dở.')],
    [t('The notes are thrown away', 'Các mẩu giấy bị vứt'), t('Variables that you typed are lost.', 'Những biến bạn đã gõ mất hết.')],
    [t('The boxes stay in the storeroom', 'Thùng hàng trong kho vẫn còn'), t('Files stay. Also a half-written one.', 'File thì còn. Kể cả file mới ghi được một nửa.')])}
<p>${t(`So do not close the window while an AI, an installation or a database backup is still working. Programs that must survive need <code>tmux</code> or a service: ${b('lnx-5-4-job-chay-nen', 'lesson 5.4')}.`, `Vì vậy đừng đóng cửa sổ khi AI, lệnh cài đặt hay lệnh sao lưu còn đang chạy. Chương trình nào phải sống tiếp thì dùng <code>tmux</code> hoặc chạy như dịch vụ: ${b('lnx-5-4-job-chay-nen', 'bài 5.4')}.`)}</p>

<h3>${t('Read the error: who is speaking?', 'Đọc dòng lỗi: ai đang nói?')}</h3>
<p>${t('Here are eight failures in a row, run for real on a Mac. Look at the word before the first colon. It is the name of the speaker.', 'Đây là tám lần hỏng liên tiếp, chạy thật trên máy Mac. Hãy nhìn chữ đứng trước dấu hai chấm đầu tiên. Đó là tên người đang nói.')}</p>
${chay('1-loi')}
${bang([t('What you see', 'Bạn thấy gì'), t('Where it broke', 'Hỏng ở đâu'), t('Exit code', 'Mã thoát'), t('What to do', 'Làm gì tiếp')], [
    [t('Nothing appears when you type', 'Gõ mà không thấy phản hồi'), t('Terminal, or a program that is still running and waiting', 'Terminal, hoặc một chương trình còn đang chạy và đang chờ'), '–', t('<code>Ctrl-C</code> stops the program. <code>q</code> leaves a reader such as <code>less</code>. Strange signs on the screen: <code>reset</code>.', '<code>Ctrl-C</code> dừng chương trình. <code>q</code> thoát khỏi trình đọc như <code>less</code>. Màn hình đầy ký tự lạ: gõ <code>reset</code>.')],
    ['<code>bash: lss: command not found</code>', t('Shell: found no program with this name', 'Shell: không tìm thấy chương trình tên này'), '127', t(`Check the spelling, then PATH: ${b('lnx-8-1-path', 'lesson 8.1')}.`, `Xem lại chính tả, rồi tới PATH: ${b('lnx-8-1-path', 'bài 8.1')}.`)],
    ['<code>bash: ./chay.sh: Permission denied</code>', t('Shell: found the file, but it may not be run', 'Shell: thấy file rồi, nhưng file không được phép chạy'), '126', t('<code>ls -l chay.sh</code>: is there an <code>x</code>?', '<code>ls -l chay.sh</code>: có chữ <code>x</code> không?')],
    ['<code>cat: khong-co.txt: No such file or directory</code>', t('Program asked, kernel answered: there is no such box', 'Chương trình hỏi, kernel trả lời: không có thùng nào tên đó'), '1', t('<code>pwd</code> and <code>ls</code>: are you in the right folder?', '<code>pwd</code> và <code>ls</code>: bạn có đang đứng đúng thư mục không?')],
    ['<code>cat: secret.conf: Permission denied</code>', t('Program asked, kernel refused', 'Chương trình xin, kernel từ chối'), '1', t(`Read ${b('lnx-4-5-chan-doan-permission-denied', 'lesson 4.5')} before you think of <code>sudo</code>.`, `Đọc ${b('lnx-4-5-chan-doan-permission-denied', 'bài 4.5')} trước khi nghĩ tới <code>sudo</code>.`)],
    ['<code>ls: unrecognized option</code>', t('Program: it does not know this flag', 'Chương trình: nó không biết cờ này'), '1 (Linux: 2)', t(`An AI often writes a Linux flag on a Mac: ${b('lnx-15-1-macos-zsh-bsd', 'lesson 15.1')}.`, `AI hay viết cờ của Linux trên máy Mac: ${b('lnx-15-1-macos-zsh-bsd', 'bài 15.1')}.`)],
    [t('<code>grep</code> prints nothing', '<code>grep</code> không in gì'), t('Nothing broke: it found nothing', 'Không hỏng gì: nó không tìm thấy'), '1', t('For grep, 1 means “no hit”, 2 means a real error.', 'Với grep, 1 nghĩa là “không có dòng nào khớp”, 2 mới là lỗi thật.')],
    ['<code>curl: (6) Could not resolve host</code>', t('Network: the name of the computer is unknown', 'Mạng: không biết tên máy đó'), '6', t(`Typing mistake, or no internet: ${b('lnx-9-1-giao-dien-cong-dns', 'lesson 9.1')}.`, `Gõ sai, hoặc mất mạng: ${b('lnx-9-1-giao-dien-cong-dns', 'bài 9.1')}.`)],
    ['<code>Killed: 9</code>', t('Kernel ended the program by force', 'Kernel buộc chương trình dừng'), '137', t(`Often the memory was full: ${b('lnx-12-3-no-cham', 'lesson 12.3')}.`, `Hay gặp khi hết bộ nhớ: ${b('lnx-12-3-no-cham', 'bài 12.3')}.`)],
  ])}
<p>${t('The exit code is the short answer a program leaves behind: 0 means fine, anything else means “not as planned”. The shell keeps the last one in <code>$?</code>. An AI reads this number as well. When it says “it worked”, you may ask for the exit code.', 'Mã thoát là câu trả lời ngắn mà chương trình để lại: 0 là ổn, số khác là “không như ý”. Shell giữ số cuối cùng trong <code>$?</code>. AI cũng đọc con số này. Khi nó nói “chạy được rồi”, bạn có quyền hỏi lại mã thoát.')}</p>
${bay(t('Trap: <code>sudo</code> as a cure for everything.', 'Bẫy: <code>sudo</code> chữa bách bệnh.'), t('“Permission denied” is the manager telling you that something does not fit. <code>sudo</code> does not answer the question, it borrows the master key. If an AI proposes <code>sudo</code> after such a message, ask first: which file, whose is it, and why do we need it?', '“Permission denied” là lúc người giữ kho báo có chỗ không khớp. <code>sudo</code> không trả lời câu hỏi đó, nó mượn chìa khoá vạn năng. AI đề nghị <code>sudo</code> ngay sau dòng này thì hỏi lại trước: file nào, của ai, và vì sao cần tới nó?'))}

${tuKiem(t, [
    [t('A program prints <code>rm: a.txt: Permission denied</code>. Who refused, and who wrote the line?', 'Màn hình hiện <code>rm: a.txt: Permission denied</code>. Ai từ chối, và ai viết dòng đó?'), t('The kernel refused. <code>rm</code> wrote the line: its name stands in front.', 'Kernel từ chối. <code>rm</code> viết dòng đó: tên nó đứng đầu.')],
    [t('You close the laptop window of an SSH session. Where does the shell end?', 'Bạn đóng cửa sổ của một phiên SSH trên laptop. Shell nào kết thúc?'), t('The one on the other computer. The window was only the end of the cable.', 'Shell ở máy đầu kia. Cửa sổ chỉ là đầu sợi dây.')],
    [t('The AI deletes a file on your computer. Whose rights did it use?', 'AI xoá một file trên máy bạn. Nó dùng quyền của ai?'), t('Yours. It wrote the slip, but the slip lay on your table.', 'Của bạn. Nó viết tờ giấy, nhưng tờ giấy nằm trên bàn bạn.')],
  ])}

${thucHanh(t, '10–15', `<p>${t('Work in the practice folder:', 'Làm trong thư mục sân tập:')} <code>mkdir -p ~/thu-linux/c18 && cd ~/thu-linux/c18</code></p><ol>
<li>${t('Answer the four questions “where am I, who am I” with the four commands above. Do it in the Terminal app and in the terminal of VS Code. What is different?', 'Trả lời “tôi ở đâu, tôi là ai” bằng bốn lệnh ở trên. Làm trong app Terminal và trong terminal của VS Code. Có gì khác?')}</li>
<li>${t('Cause three different errors on purpose: 127, “No such file”, “Permission denied”. After each one run <code>echo $?</code>.', 'Cố ý gây ra ba lỗi khác nhau: 127, “No such file”, “Permission denied”. Sau mỗi lỗi chạy <code>echo $?</code>.')} <code>touch khoa.txt; chmod 000 khoa.txt; cat khoa.txt</code></li>
<li>${t('Type <code>cat</code> alone and press Enter. Nothing happens. Who is waiting for whom? Leave with <code>Ctrl-C</code>.', 'Gõ mỗi chữ <code>cat</code> rồi bấm Enter. Không có gì xảy ra. Ai đang chờ ai? Thoát bằng <code>Ctrl-C</code>.')}</li>
</ol><p><strong>${t('Done when:', 'Đạt khi:')}</strong> ${t('for each of the three errors you can name the speaker and the one who said no. For step 3: <code>cat</code> is waiting for you, because without a file name it reads the keyboard.', 'với mỗi lỗi, bạn nói được ai là người viết dòng báo và ai là người từ chối. Ở bước 3: <code>cat</code> đang chờ bạn, vì không có tên file thì nó đọc từ bàn phím.')}</p>`)}

${thuatNgu(t, [
    ['Terminal', t('The window. Shows letters, passes keys on.', 'Cái cửa sổ. Hiện chữ, chuyển phím.')],
    ['Shell', t('The program that reads your line and starts others.', 'Chương trình đọc dòng bạn gõ rồi khởi động chương trình khác.')],
    [t('Kernel', 'Kernel (nhân)'), t('The core of the system. The only one that touches the hardware.', 'Phần lõi của hệ điều hành. Chỉ nó chạm vào phần cứng.')],
    [t('Process', 'Process (tiến trình)'), t('A program that is running, with its own number.', 'Một chương trình đang chạy, có số riêng.')],
    [t('Exit code', 'Exit code (mã thoát)'), t('The number a program leaves behind. 0 = fine.', 'Con số chương trình để lại khi kết thúc. 0 = ổn.')],
    [t('Prompt', 'Prompt (dấu nhắc)'), t('The text in front of your cursor. Often shows user, computer and folder.', 'Dòng chữ trước con trỏ. Thường ghi người dùng, máy và thư mục.')],
  ])}

${tomTat(t, [
    t('The terminal shows, the shell understands, the program works, the kernel decides.', 'Terminal để hiện, shell để hiểu, chương trình để làm, kernel để quyết.'),
    t('The word before the first colon tells you who is speaking.', 'Chữ trước dấu hai chấm đầu tiên cho biết ai đang nói.'),
    t('What counts is the computer on which the shell runs, not the window.', 'Quan trọng là shell chạy ở máy nào, không phải cửa sổ nào.'),
    t('Closing the window ends the programs. Files stay.', 'Đóng cửa sổ thì chương trình dừng. File thì còn.'),
    t('An AI writes the slip. The order counts as yours.', 'AI viết tờ giấy. Món được tính là bạn gọi.'),
  ])}

${the('https://man7.org/linux/man-pages/man1/bash.1.html', '📄', 'bash(1)', t('The manual of the shell. Look for “EXIT STATUS”: there you find 126, 127 and 128+n.', 'Sách hướng dẫn của shell. Tìm “EXIT STATUS”: ở đó có 126, 127 và 128+n.'))}
${the('/dev-lab?sim=enter&preset=glob', '🔬', t('You press Enter: what happens?', 'Bấm Enter thì chuyện gì xảy ra?'), t('The simulation in full size.', 'Mô phỏng ở cỡ lớn.'))}
<p class="note-ct">${t(`Next: ${b('lnx-18-2-ai-cham-vao-may', '18.2, how an AI reaches your computer')}.`, `Bài tiếp: ${b('lnx-18-2-ai-cham-vao-may', '18.2, AI chạm vào máy bạn bằng cách nào')}.`)}</p>
`,
});
