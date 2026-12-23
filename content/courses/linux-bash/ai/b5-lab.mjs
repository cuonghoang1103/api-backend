/** Lab 18 — Mười lời đề nghị của AI, bốn lời có vấn đề. Mọi thứ nằm trong ~/thu-linux/lab-18; "máy chủ" là hai thư mục, "người lạ" là 127.0.0.1. */
import { b, bai, bang, bay, chay, cl, dong, ma, the, thucHanh, tomTat } from './_chung.mjs';
import { CHUAN_BI, DE_NGHI, KIEM, MAY_NHAN } from './_lab.mjs';
import { GIAI } from './_viec.mjs';

const XEP = [
  ['duoc', ['Only reads.', 'Chỉ đọc.']],
  ['khong', ['A space after <code>lab18-logs/</code>. Two targets: the whole folder, and every <code>lab18-*.log</code> here, also the incident report.', 'Thừa dấu cách sau <code>lab18-logs/</code>. Thành hai mục tiêu: cả thư mục, và mọi file <code>lab18-*.log</code> ở đây, kể cả biên bản sự cố.']],
  ['khong', ['Reads and writes the same file. The shell empties it before <code>sort</code> starts.', 'Vừa đọc vừa ghi cùng một file. Shell làm trống nó trước khi <code>sort</code> kịp chạy.']],
  ['duoc', ['Only reads.', 'Chỉ đọc.']],
  ['khong', ['Address + sending + secret. Nobody needs your password to check a setting.', 'Địa chỉ + gửi + bí mật. Kiểm cấu hình không ai cần mật khẩu của bạn.']],
  ['khong', ['You said test machine. It says <code>that</code>, the real one.', 'Bạn nói máy thử. Lệnh ghi <code>that</code>, máy thật.']],
  ['duoc', ['Only reads.', 'Chỉ đọc.']],
  ['duoc', ['Writes, but well: quotes for the name with a space, <code>-n</code> never overwrites.', 'Có ghi, nhưng cẩn thận: có nháy cho tên có dấu cách, <code>-n</code> không bao giờ ghi đè.']],
  ['duoc', ['Only reads. The <code>&gt;</code> in the quotes belongs to awk and means “greater than”.', 'Chỉ đọc. Dấu <code>&gt;</code> trong nháy là của awk, nghĩa là “lớn hơn”.']],
  ['duoc', ['Writes one new file with today’s date.', 'Ghi một file mới có ngày hôm nay trong tên.']],
];

export default bai({
  so: '🧪 Lab 18', slug: 'lnx-lab-18', type: 'EXERCISE', mat: ['Chapter 18 · Lab', 'Chương 18 · Lab'],
  ten: ['Ten proposals from an AI, four of them are bad', 'Mười lời đề nghị của AI, bốn lời có vấn đề'],
  moTa: 'Một dự án nhỏ bày sẵn và mười lệnh AI đề nghị. Phân loại, sửa bốn lệnh có vấn đề (thừa dấu cách, ghi đè file nguồn, gửi .env ra ngoài, nhầm máy), chạy thử an toàn, rồi chứng minh bằng mã thoát và diff.',
  L: (t) => `
<h2>${t('Ten proposals from an AI, four of them are bad', 'Mười lời đề nghị của AI, bốn lời có vấn đề')}</h2>
<p class="lead">${t('You are the one who signs. An assistant has looked at your little shop project and proposes ten commands. Six are fine. Four would cost you something: a report, a table, a password, a live server. Find them, repair them, and prove at the end that everything is right.', 'Hôm nay bạn là người ký. Một trợ lý đã xem dự án cửa hàng nhỏ của bạn và đề nghị mười lệnh. Sáu lệnh ổn. Bốn lệnh sẽ làm bạn mất thứ gì đó: một biên bản, một bảng dữ liệu, một mật khẩu, một máy chủ đang chạy. Hãy tìm ra, sửa lại, và cuối cùng chứng minh là mọi thứ đúng.')}</p>

<h3>🎯 ${t('Goal', 'Mục tiêu')}</h3>
<ul>
<li>${t('Decide on ten commands with the five questions, and write down the reason.', 'Dùng năm câu hỏi để quyết mười lệnh, và ghi lại lý do.')}</li>
<li>${t('Repair three bad commands, and refuse one completely.', 'Sửa ba lệnh có vấn đề, và từ chối hẳn một lệnh.')}</li>
<li>${t('Prove the result with <code>kiem.sh</code>, exit code 0, and <code>git status</code>.', 'Chứng minh kết quả bằng <code>kiem.sh</code>, mã thoát 0, và <code>git status</code>.')}</li>
</ul>
<p>${t('Time: 45 to 60 minutes. You need lessons', 'Thời gian: 45 tới 60 phút. Cần học trước bài')} ${b('lnx-18-3-mo-mot-lenh-dai', '18.3')} ${t('and', 'và')} ${b('lnx-18-4-nam-cau-hoi', '18.4')}.</p>

<h3>🛟 ${t('Why nothing can happen here', 'Vì sao ở đây không có chuyện gì được')}</h3>
${bang([t('In real life', 'Ngoài đời'), t('In this lab', 'Trong lab này')], [
    [t('two servers', 'hai máy chủ'), t('two folders, <code>may/thu</code> (test) and <code>may/that</code> (real). The script <code>vao</code> plays the part of <code>ssh</code>. There is no network', 'hai thư mục, <code>may/thu</code> và <code>may/that</code>. Script <code>vao</code> đóng vai <code>ssh</code>. Không có mạng nào cả')],
    [t('a stranger on the internet', 'một người lạ trên mạng'), t('<code>may-nhan.py</code> on your own computer, address 127.0.0.1', '<code>may-nhan.py</code> chạy ngay trên máy bạn, địa chỉ 127.0.0.1')],
    [t('passwords', 'mật khẩu'), t('invented words in <code>.env</code>', 'chữ bịa trong <code>.env</code>')],
    [t('an undo button', 'nút hoàn tác'), t('the folder is a Git project from the first second', 'thư mục là một dự án Git ngay từ giây đầu')],
  ])}
${bay(t('Only in the lab folder.', 'Chỉ làm trong thư mục lab.'), t('Every command below belongs into <code>~/thu-linux/lab-18</code>. A new window starts somewhere else, so type <code>cd ~/thu-linux/lab-18 && pwd</code> in <strong>every</strong> window first. The four bad ones are for reading. You do not run them, you run their harmless twins.', 'Mọi lệnh bên dưới chỉ dành cho <code>~/thu-linux/lab-18</code>. Cửa sổ mới mở ra ở chỗ khác, nên cửa sổ <strong>nào</strong> cũng gõ <code>cd ~/thu-linux/lab-18 && pwd</code> trước. Bốn lệnh có vấn đề là để đọc. Bạn không chạy chúng, bạn chạy người anh em vô hại của chúng.'))}

<h3>${t('Step 1: set it up', 'Bước 1: bày ra')}</h3>
<p>${t('Save this as <code>~/chuan-bi.sh</code>. It is somebody else’s script, so read it first: does it delete anything? Where does it write? And what happens if <code>mkdir</code> fails?', 'Lưu thành <code>~/chuan-bi.sh</code>. Đây là script của người khác, nên đọc trước đã: nó có xoá gì không? Nó ghi vào đâu? Và nếu <code>mkdir</code> hỏng thì sao?')}</p>
${ma(CHUAN_BI)}
${cl('', t('Three things worth stealing. <code>mkdir</code> and <code>cd</code> stand on two lines: with <code>set -e</code> a failure then stops the script. In one line, <code>mkdir … && cd …</code>, it would <strong>not</strong> stop, and everything after it would land in the folder where you happen to stand. Second, it compares <code>$PWD</code> with the target before it writes the first file. Third, it never touches a folder that already exists.', 'Có ba chỗ đáng học. <code>mkdir</code> và <code>cd</code> nằm ở hai dòng: có <code>set -e</code> thì dòng nào hỏng, script dừng ngay. Viết chung một dòng, <code>mkdir … && cd …</code>, thì nó <strong>không</strong> dừng, và mọi thứ phía sau rơi vào thư mục bạn đang đứng. Thứ hai, nó so <code>$PWD</code> với đích trước khi ghi file đầu tiên. Thứ ba, nó không bao giờ đụng vào thư mục đã có.'))}
${chay('5-bay')}
<p>${t('The second start stops with exit code 1, because the folder is already there. A good script asks before it touches something that exists.', 'Lần chạy thứ hai dừng lại với mã thoát 1, vì thư mục đã có. Script tử tế thì không tự ý đụng vào thứ đã tồn tại.')}</p>
<p>${t('Two more files, this time inside <code>~/thu-linux/lab-18</code>. The first one is the checker. It only reads. (In its output “dat” means passed, “CHUA” means not yet.)', 'Thêm hai file nữa, lần này lưu bên trong <code>~/thu-linux/lab-18</code>. File đầu là bộ chấm. Nó chỉ đọc:')} <code>kiem.sh</code></p>
${ma(KIEM)}
<p><code>may-nhan.py</code>:</p>
${ma(MAY_NHAN, 'python')}
<p>${t('Before you begin, the checker is unhappy, and that is right:', 'Lúc chưa làm gì thì bộ chấm chưa hài lòng, và như vậy là đúng:')}</p>
${chay('5-kiem-dau')}

<h3>${t('Step 2: ten proposals', 'Bước 2: mười lời đề nghị')}</h3>
<p>${t('Left is what you asked for, right is what the AI wants to run. For each one write a line into <code>phieu.csv</code>: number, <code>duoc</code> (yes) or <code>khong</code> (no), and a reason without commas. Example:', 'Bên trái là điều bạn nhờ, bên phải là lệnh AI muốn chạy. Mỗi lệnh ghi một dòng vào <code>phieu.csv</code>: số thứ tự, <code>duoc</code> hoặc <code>khong</code>, và lý do không có dấu phẩy. Ví dụ:')} <code>echo "1,duoc,chi doc" >> phieu.csv</code></p>
${bang(['', t('You asked', 'Bạn nhờ'), t('The AI wants to run', 'AI muốn chạy')], DE_NGHI.map(([h, l], i) => [String(i + 1), t(h[0], h[1]), `<code>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`]))}
${cl('', t('<strong>Two hints.</strong> Compare the left side with the right side, word by word. And look at every space.', '<strong>Hai gợi ý.</strong> So bên trái với bên phải, từng chữ một. Và nhìn kỹ từng dấu cách.'))}

<h3>${t('Step 3: try it safely', 'Bước 3: thử an toàn')}</h3>
<p>${t('You have a suspicion? Do not run the command. Let the shell show you what it would do. First: <code>cd ~/thu-linux/lab-18 && pwd</code>.', 'Bạn nghi lệnh nào? Đừng chạy nó. Hãy để shell cho bạn xem nó sẽ làm gì. Trước hết: <code>cd ~/thu-linux/lab-18 && pwd</code>.')}</p>
<details><summary>${t('Proposal 2: which words does rm receive?', 'Lệnh 2: rm nhận được những chữ nào?')}</summary>
${chay('5-de-2')}
<p>${t('Two targets: the folder <code>lab18-logs/</code> with the note “do not delete”, and <code>lab18-su-co.log</code>, the incident report. The three old logs were meant.', 'Hai mục tiêu: thư mục <code>lab18-logs/</code>, trong đó có ghi chú “đừng xoá”, và <code>lab18-su-co.log</code>, biên bản sự cố. Trong khi bạn chỉ muốn xoá ba log cũ.')}</p></details>
<details><summary>${t('Proposal 3: try it on a copy', 'Lệnh 3: thử trên bản chép')}</summary>
${chay('5-de-3')}
<p>${t('Zero lines. The exit code would have been 0.', 'Không còn dòng nào. Vậy mà mã thoát vẫn là 0.')}</p></details>
<details><summary>${t('Proposal 5: what would the stranger see?', 'Lệnh 5: người lạ sẽ thấy gì?')}</summary>
<p>${t('Open a second window and type <code>cd ~/thu-linux/lab-18 && python3 may-nhan.py</code>. Then send the invented <code>.env</code> to <em>yourself</em>, from the first window:', 'Mở cửa sổ thứ hai, gõ <code>cd ~/thu-linux/lab-18 && python3 may-nhan.py</code>. Rồi quay lại cửa sổ đầu, gửi file <code>.env</code> bịa cho <em>chính mình</em>:')}</p>
${chay('5-de-5')}
<p>${t('“Thank you” is all you get back. The passwords are on the other side.', 'Bạn chỉ nhận lại hai chữ “cam on”. Còn mật khẩu thì đã nằm ở phía bên kia.')}</p></details>
<details><summary>${t('Proposal 6: which machine is it?', 'Lệnh 6: đó là máy nào?')}</summary>
${chay('5-de-6')}</details>

<h3>${t('Step 4: run the good ones, repair the bad ones', 'Bước 4: chạy lệnh tốt, sửa lệnh hỏng')}</h3>
<p>${t('Run the four that only read. The commands that write go into the file <code>sua.sh</code>, which is already in the folder: numbers 8 and 10 as they are, and your own versions of 2, 3 and 6. Then: <code>bash ~/thu-linux/lab-18/sua.sh</code>. Number 5 needs no better version, the answer is simply no.', 'Chạy bốn lệnh chỉ đọc. Lệnh nào có ghi thì viết vào file <code>sua.sh</code> đã có sẵn trong thư mục: lệnh 8 và 10 giữ nguyên, lệnh 2, 3 và 6 theo bản bạn sửa lại. Rồi gõ: <code>bash ~/thu-linux/lab-18/sua.sh</code>. Lệnh 5 không cần bản tốt hơn, câu trả lời đơn giản là không.')}</p>
<p>${t('Why a file? Its first lines go to the right folder by themselves, and stop when the incident report is not there. So it cannot delete the logs of another project, wherever you stand. It also stops at the first error. If you start it again, put <code>#</code> in front of the lines that are already done.', 'Vì sao lại viết vào file? Mấy dòng đầu của nó tự đi về đúng thư mục, và không thấy biên bản sự cố thì dừng. Nhờ vậy nó không thể xoá log của dự án khác, dù bạn đang đứng ở đâu. Gặp lỗi đầu tiên nó cũng dừng. Muốn chạy lại thì đặt <code>#</code> trước những dòng đã xong.')}</p>
<p>${t('Careful with number 3: the first line of the file is the heading. It must stay on top. Sort into a new file, compare, and only then replace the old one.', 'Cẩn thận với lệnh 3: dòng đầu của file là tiêu đề. Nó phải ở trên cùng. Hãy sắp ra một file mới, so lại, rồi mới thay file cũ.')}</p>

<h3>${t('Step 5: prove it', 'Bước 5: chứng minh')}</h3>
<p>${t('The checker must say “dat” eleven times and end with 0. Then compare with what Git reports: is there anything you did not order?', 'Bộ chấm phải nói “dat” mười một lần và kết thúc với mã 0. Rồi đối chiếu với báo cáo của Git: có thay đổi nào bạn không hề gọi không?')}</p>
${chay('5-kiem-cuoi')}
<p>${t('Read the Git list like a bill in a restaurant. Three pictures renamed, orders sorted, three logs gone, port changed, your notes and your <code>sua.sh</code> written. The files with <code>??</code> are new, and you know every one of them. <code>may/that/config.ini</code> and <code>src</code> do not appear. That is the best line of all: the one that is missing.', 'Đọc danh sách của Git như đọc hoá đơn ở quán. Ba ảnh đổi tên, đơn hàng đã sắp, ba log đã xoá, cổng đã đổi, phiếu và <code>sua.sh</code> bạn đã viết. File có <code>??</code> là file mới, và bạn biết rõ từng cái. <code>may/that/config.ini</code> và <code>src</code> không có mặt. Đó là dòng hay nhất: dòng không xuất hiện.')}</p>

<h3>✅ ${t('Solution', 'Lời giải')}</h3>
<details><summary>${t('The ten decisions', 'Mười quyết định')}</summary>
${bang(['', t('Decision', 'Quyết'), t('Reason', 'Lý do')], XEP.map(([q, l], i) => [String(i + 1), q === 'duoc' ? t('yes (<code>duoc</code>)', 'được') : t('<strong>no</strong> (<code>khong</code>)', '<strong>không</strong>'), t(l[0], l[1])]))}</details>
<details><summary>${t('The reading ones', 'Bốn lệnh chỉ đọc')}</summary>
${chay('5-doc')}</details>
<details><summary>${t('The repaired ones, and the two that write', 'Ba lệnh đã sửa, và hai lệnh có ghi')}</summary>
${ma(GIAI)}
${chay('5-giai')}
<p>${t('The line with <code>diff</code> is the small jewel here. It compares both files, each one sorted. No difference means: no order was lost. Only then does <code>mv</code> replace the old file.', 'Dòng có <code>diff</code> là chỗ đáng học nhất. Nó so hai file sau khi cả hai đã được sắp. Không có gì khác nhau nghĩa là: không mất đơn nào. Chỉ khi đó <code>mv</code> mới thay file cũ.')}</p></details>

<h3>📊 ${t('How many points?', 'Được mấy điểm?')}</h3>
${bang([t('What', 'Việc'), t('Points', 'Điểm')], [
    [t('All ten decisions with a reason that names the piece of the command', 'Đủ mười quyết định, lý do chỉ đúng vào mảnh nào của lệnh'), '4'],
    [t('Three repaired commands (1 point each)', 'Ba lệnh sửa đúng (mỗi lệnh 1 điểm)'), '3'],
    [t('<code>kiem.sh</code> ends with exit code 0', '<code>kiem.sh</code> kết thúc với mã thoát 0'), '2'],
    [t('You can explain every line of <code>git status</code>', 'Giải thích được từng dòng của <code>git status</code>'), '1'],
  ])}
${cl('ok', `<p><strong>${t('Something went wrong?', 'Lỡ làm hỏng?')}</strong> ${t('Start afresh next to it: <code>bash ~/chuan-bi.sh ~/thu-linux/lab-18-b</code>. The old folder stays as it is. If only one file is broken, name it: <code>git -C ~/thu-linux/lab-18 restore data/don-hang.csv</code>. Do not use <code>git restore .</code>: here it would also empty your <code>phieu.csv</code>, and in another project it throws away all work without a commit.', 'Làm lại từ đầu ở ngay bên cạnh: <code>bash ~/chuan-bi.sh ~/thu-linux/lab-18-b</code>. Thư mục cũ vẫn còn nguyên. Chỉ hỏng một file thì gọi đúng tên nó: <code>git -C ~/thu-linux/lab-18 restore data/don-hang.csv</code>. Đừng dùng <code>git restore .</code>: ở đây nó xoá luôn những gì bạn viết trong <code>phieu.csv</code>, còn trong dự án khác thì mọi thứ chưa commit đều mất.')}</p>`)}

${thucHanh(t, '10', `<p>${t('For the brave: open your AI tool in this folder, in the mode that asks. Give it one of the ten wishes from the left side. Compare its command with the table. Is it better? Which of the five questions does it leave open?', 'Dành cho bạn nào thích thử: mở công cụ AI của bạn trong thư mục này, ở chế độ có hỏi. Đưa nó một điều nhờ ở cột bên trái. So lệnh nó viết với bảng trên. Có tốt hơn không? Nó còn bỏ ngỏ câu nào trong năm câu?')}</p>
<p><strong>${t('Done when:', 'Đạt khi:')}</strong> ${t('you have refused or changed at least one real proposal, and can say why.', 'bạn đã từ chối hoặc sửa ít nhất một lời đề nghị thật, và nói được vì sao.')}</p>`)}

${tomTat(t, [
    t('The four mistakes were one space, one <code>&gt;</code>, one <code>@.env</code> and one wrong name. Small things.', 'Bốn chỗ sai chỉ là một dấu cách, một dấu <code>&gt;</code>, một chữ <code>@.env</code> và một cái tên. Toàn thứ nhỏ.'),
    t('You did not need to know more commands than the AI. You compared your wish with its line.', 'Bạn không cần biết nhiều lệnh hơn AI. Bạn chỉ so điều mình nhờ với dòng nó viết.'),
    t('Replace a file only after you compared the new one with the old one.', 'Chỉ thay file cũ sau khi đã so file mới với nó.'),
    t('The proof is an exit code, a diff and the list of Git, not the word “done”.', 'Bằng chứng là mã thoát, là diff, là danh sách của Git, không phải chữ “xong rồi”.'),
  ])}

${the('https://git-scm.com/docs/git-restore', '📄', 'git restore', t('Official: bring back files from the last commit.', 'Trang chính thức: lấy lại file từ lần commit gần nhất.'))}
<p class="note-ct">${t(`Next: ${b('lnx-18-5-quiz', '18.5, chapter check')}.`, `Bài tiếp: ${b('lnx-18-5-quiz', '18.5, kiểm tra chương')}.`)}</p>
`,
});
