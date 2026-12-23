/** 18.3 — Mổ một lệnh dài: năm nhát cắt theo thứ tự cố định, bảng ký hiệu, mười hai lệnh AI hay viết. */
import { b, bai, bang, bay, chay, cl, dong, ma, the, thucHanh, thuatNgu, tomTat, tuKiem } from './_chung.mjs';

const MAU = 'grep -rl "TODO" src | xargs wc -l | sort -n > bao-cao.txt 2>/dev/null';
const SSH = `ssh an@may-chu.example.com 'cd /srv/app && git pull && docker compose up -d'`;
const DOCKER = `docker exec -i web sh -c 'ls /app/uploads | wc -l'`;

export default bai({
  so: '18.3', slug: 'lnx-18-3-mo-mot-lenh-dai',
  ten: ['Take a long command apart', 'Mổ một lệnh dài'],
  moTa: 'Một quy trình cố định năm nhát cắt cho mọi lệnh lạ, bảng ký hiệu một trang, và mười hai lệnh AI hay viết, mổ từng cái: find, xargs, sed, awk, jq, curl, heredoc, python -c, git, vòng lặp, ssh, docker exec.',
  L: (t) => {
    const lenh = (ten, id, doc, manh, ghi) => `<h4>${ten} ${ghi ? `· ${t('writes', 'có ghi')}` : `· ${t('only reads', 'chỉ đọc')}`}</h4>\n${id.startsWith('$') ? ma(id.slice(1)) : chay(id)}\n<p>${doc}</p>\n${bang([t('Piece', 'Mảnh'), t('Meaning', 'Nghĩa là')], manh)}`;
    return `
<h2>${t('Take a long command apart', 'Mổ một lệnh dài')}</h2>
<p class="lead">${t('An AI often writes a line that is wider than your window. Nobody reads such a line from left to right, not even professionals. They cut it. In this lesson you learn five cuts, always in the same order, and then you use them on twelve commands you will really meet.', 'AI hay viết một dòng dài hơn cả cửa sổ. Không ai đọc dòng như thế từ trái sang phải, kể cả người trong nghề. Họ cắt nó ra. Bài này dạy bạn năm nhát cắt, lúc nào cũng theo đúng một thứ tự, rồi dùng chúng trên mười hai lệnh mà bạn sẽ gặp thật.')}</p>

<h3>${t('A long order slip', 'Một tờ gọi món dài')}</h3>
<p>${t('“Two noodle soups, no onion, then fry what is left with an egg, and put it in a box.” The waiter does not try to understand this in one breath. He first cuts it into dishes. For every dish he asks: who cooks it? How should it be? On which plate? Do the same.', '“Hai bát phở không hành, còn dư thì chiên với trứng, rồi cho vào hộp.” Người phục vụ không cố hiểu hết trong một hơi. Trước tiên anh ta cắt thành từng món. Với mỗi món, anh ta hỏi: ai nấu? Nấu thế nào? Để vào đâu? Bạn làm y như vậy.')}</p>
${dong(
    [t('Cut into orders', 'Cắt thành từng món'), t('At <code>;</code> <code>&&</code> <code>||</code> <code>|</code>, at a single <code>&</code> and at line ends. But never inside quotes.', 'Ở <code>;</code> <code>&&</code> <code>||</code> <code>|</code>, ở dấu <code>&</code> đứng một mình và chỗ xuống dòng. Nhưng không cắt bên trong dấu nháy.')],
    [t('Find the cook', 'Tìm đầu bếp'), t('The first word of every piece is the program. Skip <code>sudo</code>, <code>time</code> and <code>NAME=value</code> in front of it, but remember that they were there.', 'Chữ đầu của mỗi mảnh là chương trình. Bỏ qua <code>sudo</code>, <code>time</code> và <code>TEN=giatri</code> đứng trước nó, nhưng nhớ là có chúng.')],
    [t('Flags and arguments', 'Cờ và đối số'), t('Words with <code>-</code> say how. The others say on what.', 'Chữ có dấu <code>-</code> nói làm thế nào. Chữ còn lại nói làm trên cái gì.')],
    [t('Where does it go?', 'Đổ đi đâu?'), t('Every <code>&gt;</code> writes a file. Look at the name behind it.', 'Dấu <code>&gt;</code> nào cũng ghi ra một file. Nhìn cái tên đứng sau nó.')],
    [t('Open the quotes', 'Mở dấu nháy'), t('Single quotes: the shell leaves everything alone. The text can still be a small program for awk, Python or another computer. Double quotes: the shell <strong>still runs</strong> <code>$( )</code> and backticks inside. Found a command? Start again with cut 1.', 'Nháy đơn thì shell không đụng vào. Nhưng chữ trong đó có thể là cả một chương trình nhỏ, cho awk, Python hay cho máy khác. Nháy kép thì shell <strong>vẫn chạy</strong> <code>$( )</code> và dấu huyền ở bên trong. Gặp lệnh thì quay lại nhát cắt 1.')])}

<h3>${t('Watch it once, slowly', 'Xem một lần, thật chậm')}</h3>
${ma(MAU)}
${bang([t('Cut', 'Nhát cắt'), t('Result', 'Được gì')], [
    ['1', t('Two <code>|</code>, so three pieces: <code>grep …</code>, <code>xargs …</code>, <code>sort …</code>. The first one hands its text to the second, and so on.', 'Có hai dấu <code>|</code>, nên có ba mảnh: <code>grep …</code>, <code>xargs …</code>, <code>sort …</code>. Mảnh trước đưa chữ cho mảnh sau.')],
    ['2', t('Cooks: <code>grep</code> (search text), <code>xargs</code> (turns lines into arguments, the real cook is <code>wc</code>), <code>sort</code>.', 'Đầu bếp: <code>grep</code> (tìm chữ), <code>xargs</code> (biến từng dòng thành đối số, đầu bếp thật là <code>wc</code>), <code>sort</code>.')],
    ['3', t('<code>-r</code> all subfolders, <code>-l</code> only file names, <code>"TODO"</code> what to search, <code>src</code> where. <code>wc -l</code> counts lines. <code>sort -n</code> sorts as numbers.', '<code>-r</code> vào mọi thư mục con, <code>-l</code> chỉ in tên file, <code>"TODO"</code> là chữ cần tìm, <code>src</code> là nơi tìm. <code>wc -l</code> đếm dòng. <code>sort -n</code> sắp theo số.')],
    ['4', t('<code>&gt; bao-cao.txt</code>: a file is written, and an old one with this name is gone. <code>2&gt;/dev/null</code>: the error messages of <code>sort</code> are thrown away. Only of sort, because it stands in the third piece. Errors of <code>grep</code> still appear.', '<code>&gt; bao-cao.txt</code>: ghi ra một file, và file cũ trùng tên sẽ mất. <code>2&gt;/dev/null</code>: vứt thông báo lỗi của <code>sort</code>. Chỉ của sort thôi, vì nó đứng trong mảnh thứ ba. Lỗi của <code>grep</code> vẫn hiện.')],
    ['5', t('The quotes hold only one word. Nothing hidden.', 'Trong nháy chỉ có một chữ. Không giấu gì.')],
  ])}
<p>${t('Now say it in one sentence: “Which files in src contain TODO, and how long are they, shortest first; the list goes to bao-cao.txt.” If you can say the sentence, you have understood the command.', 'Giờ nói lại bằng một câu: “Trong src, những file nào có chữ TODO, mỗi file dài mấy dòng, ngắn xếp trước; danh sách ghi vào bao-cao.txt.” Nói được câu đó là bạn đã hiểu lệnh.')}</p>
${chay('3-mau', 'ra')}

<h3>${t('All the signs on one page', 'Mọi ký hiệu trên một trang')}</h3>
${bang([t('Sign', 'Ký hiệu'), t('Read it as', 'Đọc là'), t('Watch out', 'Để ý')], [
    ['<code>a ; b</code>', t('a, and then b in any case', 'làm a, rồi làm b, bất kể thế nào'), t('b also runs when a failed', 'a hỏng thì b vẫn chạy')],
    ['<code>a && b</code>', t('b only if a worked', 'a được thì mới làm b'), t('the safe way to connect', 'cách nối an toàn')],
    ['<code>a || b</code>', t('b only if a failed', 'a hỏng thì mới làm b'), t('<code>|| true</code> hides a failure', '<code>|| true</code> là giấu lỗi')],
    ['<code>a | b</code>', t('what a prints goes into b', 'chữ a in ra chảy vào b'), t(`the exit code comes from b: ${b('lnx-3-2-ong-dan', 'lesson 3.2')}`, `mã thoát lấy của b: ${b('lnx-3-2-ong-dan', 'bài 3.2')}`)],
    ['<code>a &</code>', t('a works in the background', 'a chạy ngầm'), t('the next line does not wait', 'dòng sau không chờ nó')],
    ['<code>$( a )</code>', t('run a first, put its text here', 'chạy a trước, lấy chữ nó in ra đặt vào đây'), t('a whole command hides inside another', 'cả một lệnh nằm trong lệnh khác')],
    ['<code>`a`</code>', t('the same as <code>$( a )</code>, old spelling', 'giống <code>$( a )</code>, kiểu viết cũ'), t('two backticks, easy to mistake for quotes', 'hai dấu huyền, dễ nhìn nhầm thành dấu nháy')],
    ['<code>&gt; f</code>', t('write to f, from the beginning', 'ghi vào f, ghi lại từ đầu'), t('<strong>the old content is gone</strong>', '<strong>nội dung cũ mất</strong>')],
    ['<code>&gt;&gt; f</code>', t('add at the end of f', 'thêm vào cuối f'), t('twice run = twice added', 'chạy hai lần là thêm hai lần')],
    ['<code>&lt; f</code>', t('read from f instead of the keyboard', 'đọc từ f thay vì bàn phím'), ''],
    ['<code>2&gt;&1</code> · <code>2&gt;/dev/null</code>', t('errors go the same way · errors go into the bin', 'lỗi đi cùng đường · lỗi đổ vào thùng rác'), t(`${b('lnx-3-1-dong-chuan-chuyen-huong', 'lesson 3.1')}`, `${b('lnx-3-1-dong-chuan-chuyen-huong', 'bài 3.1')}`)],
    [t('<code>\\</code> at the end of a line', '<code>\\</code> ở cuối dòng'), t('the command goes on in the next line', 'lệnh còn tiếp ở dòng dưới'), t('read both lines as one', 'đọc cả hai dòng như một')],
    ['<code># …</code>', t('a note for people, not a command', 'ghi chú cho người đọc, không phải lệnh'), t('<strong>only in scripts and in bash.</strong> Typed or pasted into zsh, the shell of the Mac, the words after <code>#</code> become arguments. Behind <code>rm</code> they become targets. Leave the note out', '<strong>chỉ trong script và trong bash.</strong> Gõ hay dán vào zsh, shell của máy Mac, thì các chữ sau <code>#</code> thành đối số. Đứng sau <code>rm</code> thì thành mục tiêu bị xoá. Bỏ phần ghi chú đi rồi hãy dán')],
  ])}
<p>${t('And a space separates words. This is the smallest sign and the most dangerous one. The same line, once with quotes and once without:', 'Còn dấu cách thì ngăn các từ. Đó là ký hiệu nhỏ nhất mà nguy hiểm nhất. Cùng một dòng, một lần có nháy, một lần không:')}</p>
${chay('3-ngoac')}
<p>${t(`Every bracket is one argument, as the program receives it. Without quotes <code>rm</code> would look for two files. Put <code>printf '[%s]\\n'</code> in front of any command when you are not sure where the words end. More in ${b('lnx-6-2-dau-nhay', 'lesson 6.2')}.`, `Mỗi ngoặc vuông là một đối số, đúng như chương trình nhận được. Không có nháy thì <code>rm</code> đi tìm hai file. Không chắc chữ nào dính với chữ nào thì đặt <code>printf '[%s]\\n'</code> trước lệnh mà xem. Thêm ở ${b('lnx-6-2-dau-nhay', 'bài 6.2')}.`)}</p>

<p>${t('Quotes hide one more thing. Look at the two lines below, only the quotes are different:', 'Dấu nháy còn giấu một chuyện nữa. Nhìn hai dòng dưới đây, chỉ khác dấu nháy:')}</p>
${chay('3-nhay-kep')}
<p>${t('In double quotes your shell ran <code>date</code> first and put its answer into the text. Here it was harmless. In a commit message such as <code>git commit -m "fix $(…)"</code> any command can stand there, and it runs on your computer before Git even starts. So in every pair of double quotes, look for <code>$(</code> and for backticks.', 'Trong nháy kép, shell của bạn chạy <code>date</code> trước rồi đặt kết quả vào câu chữ. Ở đây thì vô hại. Nhưng trong lời ghi commit kiểu <code>git commit -m "sua $(…)"</code>, chỗ đó có thể là bất cứ lệnh nào, và nó chạy trên máy bạn trước cả khi Git khởi động. Vì vậy gặp nháy kép là tìm <code>$(</code> và dấu huyền.')}</p>

<h3>${t('Twelve commands an AI likes to write', 'Mười hai lệnh AI hay viết')}</h3>
<p>${t('Cover the table under each command with your hand and try the five cuts first. Ten of them were really run for this lesson. The two for a server and for Docker were not; they are explained from the documentation.', 'Lấy tay che bảng bên dưới mỗi lệnh và thử năm nhát cắt trước. Mười lệnh đã chạy thật cho bài này. Hai lệnh cho máy chủ và Docker thì không chạy, chỉ giải thích theo tài liệu.')}</p>

${lenh('1. find … -exec', '3-find', t('Find files, then run a command for each of them.', 'Tìm file, rồi chạy một lệnh cho từng file.'), [
    ['<code>find logs</code>', t('search in the folder logs, and in everything below it', 'tìm trong thư mục logs và mọi thứ bên dưới')],
    ['<code>-name \'*.log\'</code>', t('only these names. The quotes keep the star away from the shell', 'chỉ những tên này. Dấu nháy giữ dấu sao lại cho find, không để shell thay mất')],
    ['<code>-size +1k</code>', t('larger than one kilobyte', 'lớn hơn một kilobyte')],
    ['<code>-exec du -h {} \\;</code>', t('run <code>du -h</code>; <code>{}</code> is the file that was found, <code>\\;</code> ends the inner command', 'chạy <code>du -h</code>; <code>{}</code> là file vừa tìm thấy, <code>\\;</code> là hết lệnh bên trong')],
  ])}
${cl('warn', t('Look at the word after <code>-exec</code>. With <code>du</code> the line only reads. With <code>rm</code> in the same place it deletes. <code>-delete</code> does so without any further word.', 'Hãy nhìn chữ đứng sau <code>-exec</code>. Là <code>du</code> thì cả dòng chỉ đọc. Là <code>rm</code> ở đúng chỗ đó thì nó xoá. Còn <code>-delete</code> thì xoá luôn, không cần thêm chữ nào.'))}
${bay(t('Trap: <code>find</code> works from left to right.', 'Bẫy: <code>find</code> làm từ trái sang phải.'), t('<code>find . -name \'*.log\' -delete</code> deletes the logs. <code>find . -delete -name \'*.log\'</code> deletes <strong>everything</strong>: the name is tested after the file is gone. Conditions first, action last.', '<code>find . -name \'*.log\' -delete</code> xoá các file log. <code>find . -delete -name \'*.log\'</code> thì xoá <strong>tất cả</strong>: tên chỉ được xét sau khi file đã mất. Điều kiện đứng trước, hành động đứng cuối.'))}

${lenh('2. find … | xargs', '3-xargs', t('The names go through the pipe and become arguments of <code>rm</code>.', 'Tên file chảy qua ống rồi thành đối số của <code>rm</code>.'), [
    ['<code>-print0</code>, <code>-0</code>', t('the names are separated by a zero byte, so a name with a space stays whole. Both must be there', 'các tên được ngăn bằng byte 0, nên tên có dấu cách vẫn nguyên vẹn. Phải có đủ cả hai')],
    ['<code>rm -v</code>', t('delete, and say what', 'xoá, và nói đã xoá gì')],
  ], true)}
<p>${t(`And if <code>find</code> finds nothing? Mac and Linux behave differently then: ${b('lnx-15-1-macos-zsh-bsd', 'lesson 15.1')}.`, `Nếu <code>find</code> không tìm thấy gì thì sao? Lúc đó Mac và Linux làm khác nhau: ${b('lnx-15-1-macos-zsh-bsd', 'bài 15.1')}.`)}</p>

${lenh('3. sed -i.bak', '3-sed', t('Replace text inside a file.', 'Thay chữ ngay trong file.'), [
    ['<code>-i.bak</code>', t('change the file itself, keep the old one as <code>config.js.bak</code>', 'sửa thẳng vào file, giữ bản cũ ở <code>config.js.bak</code>')],
    ['<code>s|A|B|g</code>', t('replace A with B, <code>g</code> = every hit in the line. Any sign may separate the parts; <code>|</code> is handy when there are slashes', 'thay A bằng B, <code>g</code> = mọi chỗ khớp trong dòng. Ký tự ngăn chọn gì cũng được; có dấu gạch chéo thì dùng <code>|</code> cho dễ')],
    ['<code>diff</code>', t('shows the change: <code>&lt;</code> before, <code>&gt;</code> after', 'cho thấy chỗ đổi: <code>&lt;</code> trước, <code>&gt;</code> sau')],
  ], true)}

${lenh('4. awk', '3-awk', t('Which pages answered with an error, and how often?', 'Trang nào trả lỗi, và bao nhiêu lần?'), [
    ['<code>$8 &gt;= 500</code>', t('only lines whose 8th column is 500 or more', 'chỉ lấy dòng có cột thứ 8 từ 500 trở lên')],
    ['<code>{print $6}</code>', t('print the 6th column. <code>$6</code> belongs to awk here, not to the shell: single quotes protect it', 'in cột thứ 6. <code>$6</code> ở đây là của awk, không phải của shell: nháy đơn che cho nó')],
    ['<code>sort | uniq -c | sort -rn</code>', t('the usual trio: count equal lines, most frequent first', 'bộ ba quen thuộc: đếm dòng giống nhau, nhiều xếp trước')],
  ])}

${lenh('5. jq', '3-jq', t('Take one thing out of a JSON file.', 'Lấy đúng một thứ ra khỏi file JSON.'), [
    ['<code>.users[]</code>', t('every entry of the list users', 'từng phần tử của danh sách users')],
    ['<code>select(.active)</code>', t('only those with active = true', 'chỉ giữ ai có active = true')],
    ['<code>|</code>', t('this pipe is inside the quotes, so it belongs to jq. Do not cut here', 'dấu ống này nằm trong nháy, nên là của jq. Đừng cắt ở đây')],
    ['<code>-r</code>', t('without quotation marks around the result', 'kết quả không kèm dấu nháy')],
  ])}

${lenh('6. curl', '3-curl', t('Download a file. Here from a small server on my own computer.', 'Tải một file về. Ở đây là từ một máy chủ nhỏ chạy ngay trên máy mình.'), [
    ['<code>-f</code>', t('fail with an exit code when the server says 404, instead of saving the error page', 'máy chủ trả 404 thì báo hỏng bằng mã thoát, không lưu trang lỗi')],
    ['<code>-sS</code>', t('no progress bar, but do show errors', 'không hiện thanh tiến độ, nhưng vẫn báo lỗi')],
    ['<code>-L</code>', t('follow when the address has moved', 'địa chỉ chuyển đi đâu thì đi theo đó')],
    ['<code>-o install.sh</code>', t('save under this name', 'lưu dưới tên này')],
  ], true)}
${bay(t('Trap: <code>curl … | bash</code>.', 'Bẫy: <code>curl … | bash</code>.'), t('This line runs a text from the internet that nobody has read, with your rights. Many official pages propose it. Split it: download with <code>-o</code>, open the file, then run it.', 'Dòng này chạy một đoạn chữ từ trên mạng mà chưa ai đọc, bằng quyền của bạn. Nhiều trang chính thức cũng hướng dẫn thế. Hãy tách ra: tải về bằng <code>-o</code>, mở file ra xem, rồi mới chạy.'))}

${lenh('7. Heredoc', '3-heredoc', t('Write a file with several lines, straight from the command line.', 'Viết cả một file nhiều dòng ngay từ dòng lệnh.'), [
    ['<code>&lt;&lt;\'HET\'</code> … <code>HET</code>', t('everything up to the word HET is the text', 'mọi thứ cho tới chữ HET là nội dung')],
    [t('quotes around HET', 'nháy quanh chữ HET'), t('nothing is replaced: <code>$PORT</code> stays. Without the quotes there would be 3000', 'không thay gì cả: <code>$PORT</code> giữ nguyên. Không có nháy thì chỗ đó thành 3000')],
    ['<code>&gt; mau.env</code>', t('an existing file is overwritten. Always look at this name first', 'file có sẵn sẽ bị ghi đè. Lúc nào cũng nhìn cái tên này trước')],
  ], true)}

${lenh('8. python3 -c', '3-python', t('A small Python program in one line. It counts the users in the file.', 'Một chương trình Python nhỏ gói trong một dòng. Nó đếm số người dùng trong file.'), [
    ['<code>-c \'…\'</code>', t('the program is in the quotes. The <code>;</code> in there belongs to Python', 'chương trình nằm trong nháy. Dấu <code>;</code> ở trong là của Python')],
    ['<code>&lt; users.json</code>', t('the file comes in through the keyboard channel (stdin)', 'file đi vào bằng đường của bàn phím (stdin)')],
  ])}
<p>${t('Long code in quotes is hard to check. Look for these words: <code>open(…, "w")</code>, <code>remove</code>, <code>unlink</code>, <code>rmtree</code>, <code>write_text</code>, <code>os.system</code>, <code>subprocess</code>, <code>urllib</code>, <code>requests</code>. None of them there? That is still no proof. If you find one, or the line is long, ask the AI to put the code into a file so that you can read it properly.', 'Mã dài nằm trong nháy thì khó kiểm. Tìm mấy chữ này: <code>open(…, "w")</code>, <code>remove</code>, <code>unlink</code>, <code>rmtree</code>, <code>write_text</code>, <code>os.system</code>, <code>subprocess</code>, <code>urllib</code>, <code>requests</code>. Không thấy chữ nào cũng chưa chắc là an toàn. Gặp một chữ trong đó, hoặc dòng quá dài, thì bảo AI để mã ra một file riêng cho bạn đọc tử tế.')}</p>

${lenh('9. git add -A && git commit', '3-git', t('Put everything into the next save point, and save.', 'Đưa mọi thứ vào điểm lưu kế tiếp, rồi lưu.'), [
    ['<code>git add -A</code>', t('all changes, also new files', 'mọi thay đổi, kể cả file mới')],
    ['<code>-m "sua a"</code>', t('the message', 'lời ghi chú')],
    ['<code>git show --stat</code>', t('what exactly went in', 'đúng những gì vừa được lưu')],
  ], true)}
${bay(t('Trap: look at the first line of the list.', 'Bẫy: nhìn dòng đầu trong danh sách.'), t('The message says “sua a”, but <code>.env</code> with the key went in as well. <code>-A</code> takes everything. Prefer <code>git add a.txt</code>, and read <code>git status</code> before each commit.', 'Lời ghi là “sua a”, vậy mà <code>.env</code> chứa khoá cũng bị lưu theo. <code>-A</code> là vơ hết. Nên dùng <code>git add a.txt</code>, và đọc <code>git status</code> trước mỗi lần commit.'))}

${lenh('10. for … do … done', '3-for', t('The same small job for many files.', 'Cùng một việc nhỏ cho nhiều file.'), [
    ['<code>for f in *.jpeg</code>', t('f is one file name after another', 'f lần lượt là từng tên file')],
    ['<code>"${f%.jpeg}.jpg"</code>', t(`the name without <code>.jpeg</code> at the end, plus <code>.jpg</code>: ${b('lnx-6-3-khai-trien-tham-so', 'lesson 6.3')}`, `tên đã bỏ <code>.jpeg</code> ở cuối, rồi thêm <code>.jpg</code>: ${b('lnx-6-3-khai-trien-tham-so', 'bài 6.3')}`)],
    ['<code>mv -v -n</code>', t('rename, say it, never overwrite (<code>-n</code>)', 'đổi tên, nói ra, không bao giờ ghi đè (<code>-n</code>)')],
  ], true)}

${lenh(t('11. ssh … \'…\' (not run here)', '11. ssh … \'…\' (không chạy ở đây)'), `$${SSH}`, t('Everything in the quotes happens on the other computer.', 'Mọi thứ trong nháy xảy ra ở máy bên kia.'), [
    ['<code>an@may-chu.example.com</code>', t('who and where. Read this name twice', 'là ai, ở máy nào. Cái tên này phải đọc hai lần')],
    ['<code>\'cd … && git pull && …\'</code>', t('a complete command line. Apply all five cuts to it again', 'cả một dòng lệnh đầy đủ. Dùng lại đủ năm nhát cắt cho nó')],
  ], true)}
<p>${t('Here the kind of quotes decides on which computer a variable is replaced. You can see it without a server, a second bash is enough:', 'Ở đây loại dấu nháy quyết định biến được thay ở máy nào. Không cần máy chủ vẫn thấy được, chỉ cần một bash thứ hai:')}</p>
${chay('3-may-nao')}
<p>${t('With double quotes <em>your</em> shell already filled in “laptop”. With single quotes the inner one did it. For <code>ssh</code>, single quotes are nearly always what you want.', 'Với nháy kép, shell <em>của bạn</em> đã điền sẵn “laptop”. Với nháy đơn, shell bên trong mới điền. Dùng <code>ssh</code> thì gần như lúc nào cũng cần nháy đơn.')}</p>

${lenh(t('12. docker exec (not run here)', '12. docker exec (không chạy ở đây)'), `$${DOCKER}`, t('Run a command in a container that is already running.', 'Chạy một lệnh trong container đang chạy.'), [
    ['<code>-i</code>', t('keep the keyboard channel open; <code>-it</code> for a real conversation', 'giữ mở đường bàn phím; <code>-it</code> khi muốn gõ qua lại')],
    ['<code>web</code>', t('the name of the container', 'tên container')],
    ['<code>sh -c \'…\'</code>', t('a shell inside, because the pipe should work inside', 'một shell ở bên trong, vì dấu ống phải chạy ở bên trong')],
  ])}
<p>${t('Without <code>sh -c \'…\'</code> your own shell would cut at <code>|</code>, and <code>wc</code> would run on your computer. Often the result is the same. With <code>&gt;</code> it is not: the file would be written in the wrong place.', 'Không có <code>sh -c \'…\'</code> thì chính shell của bạn cắt ở dấu <code>|</code>, và <code>wc</code> chạy trên máy bạn. Nhiều khi kết quả vẫn thế. Nhưng với <code>&gt;</code> thì khác: file sẽ được ghi nhầm chỗ.')}</p>

<h3>${t('When you do not know a word', 'Khi gặp một chữ lạ')}</h3>
${bang([t('Tool', 'Công cụ'), t('Question it answers', 'Trả lời câu hỏi'), t('Example', 'Ví dụ')], [
    ['<code>type</code>', t('What is this word?', 'Chữ này là gì?'), '<code>type rg</code>'],
    ['<code>--help</code>', t('Which flags are there?', 'Có những cờ nào?'), '<code>rsync --help</code>'],
    ['<code>man</code>', t('What exactly does this flag do on <em>this</em> computer?', 'Chính xác thì cờ này làm gì trên <em>máy này</em>?'), t('<code>man xargs</code>, then <code>/-0</code>', '<code>man xargs</code>, rồi gõ <code>/-0</code>')],
    ['explainshell.com', t('Explain the whole line', 'Giải thích cả dòng'), t('Paste it, but <strong>without passwords or keys</strong>. It explains the Linux versions, not those of the Mac', 'Dán vào, nhưng <strong>bỏ mật khẩu và khoá ra trước</strong>. Nó giải thích bản Linux, không phải bản trên Mac')],
  ])}
<p>${t(`The complete routine for an unknown program is in ${b('lnx-17-3-hoc-lenh-moi-5-phut', 'lesson 17.3')}. You may also ask the AI: “Explain each piece in one line.” But then check one piece yourself in <code>man</code>. An explanation can be wrong in the same way as the command.`, `Quy trình đầy đủ cho một chương trình lạ nằm ở ${b('lnx-17-3-hoc-lenh-moi-5-phut', 'bài 17.3')}. Bạn cũng có thể bảo AI: “Giải thích từng mảnh, mỗi mảnh một dòng.” Nhưng hãy tự tra một mảnh trong <code>man</code>. Lời giải thích cũng có thể sai giống như lệnh.`)}</p>

${tuKiem(t, [
    [t('How many programs run in <code>cd app && npm test || echo hong</code>, and which of them do you see when the tests pass?', 'Trong <code>cd app && npm test || echo hong</code> có mấy lệnh, và khi test đạt thì lệnh nào không chạy?'), t('Three commands. <code>echo hong</code> does not run: <code>||</code> only acts after a failure (also after a failed <code>cd</code>).', 'Ba lệnh. <code>echo hong</code> không chạy: <code>||</code> chỉ làm khi phía trước hỏng (kể cả <code>cd</code> hỏng).')],
    [t('Where do you cut <code>awk \'{print $1 "|" $2}\' f.txt | sort</code>?', 'Cắt <code>awk \'{print $1 "|" $2}\' f.txt | sort</code> ở đâu?'), t('Only at the second <code>|</code>. The first one is text inside the quotes.', 'Chỉ ở dấu <code>|</code> thứ hai. Dấu đầu là chữ nằm trong nháy.')],
    [t('<code>sort data.csv &gt; data.csv</code>: what is left in the file?', '<code>sort data.csv &gt; data.csv</code>: trong file còn gì?'), t(`Nothing. The shell empties the file for <code>&gt;</code> before sort reads it: ${b('lnx-3-1-dong-chuan-chuyen-huong', 'lesson 3.1')}.`, `Không còn gì. Shell làm trống file cho dấu <code>&gt;</code> trước khi sort kịp đọc: ${b('lnx-3-1-dong-chuan-chuyen-huong', 'bài 3.1')}.`)],
  ])}

${thucHanh(t, '15–20', `<p>${t('Take these three lines apart on paper, with the five cuts. End each one with a single sentence, and write “reads” or “writes” next to it. Do not run them.', 'Mổ ba dòng này trên giấy, bằng năm nhát cắt. Mỗi dòng chốt lại bằng một câu, và ghi bên cạnh “đọc” hay “ghi”. Đừng chạy chúng.')}</p>
${ma(`find . -type d -name node_modules -prune -exec rm -rf {} +
ps aux | awk '$3 > 50 {print $2, $11}' | sort -u
tar -czf sao-luu-$(date +%F).tar.gz du-an && ls -lh sao-luu-*.tar.gz`)}
<details><summary>${t('Solution', 'Lời giải')}</summary>
<ol><li>${t('<strong>Writes.</strong> One command. Find every folder called node_modules (<code>-prune</code>: do not go into it), and delete it with everything inside. <code>+</code> instead of <code>\\;</code>: many names in one go.', '<strong>Ghi.</strong> Một lệnh. Tìm mọi thư mục tên node_modules (<code>-prune</code>: không đi vào trong), rồi xoá nó cùng mọi thứ bên trong. <code>+</code> thay cho <code>\\;</code>: đưa nhiều tên một lượt.')}</li>
<li>${t('<strong>Reads.</strong> Three pieces. Which processes use more than 50 percent CPU (column 3), show number and name.', '<strong>Đọc.</strong> Ba mảnh. Tiến trình nào dùng hơn 50 phần trăm CPU (cột 3), hiện số và tên.')}</li>
<li>${t('<strong>Writes</strong> one new file. <code>$(date +%F)</code> runs first and puts today’s date into the name. Then the folder du-an is packed, and if that worked the archives are listed.', '<strong>Ghi</strong> một file mới. <code>$(date +%F)</code> chạy trước và đặt ngày hôm nay vào tên. Rồi nén thư mục du-an, nén được thì liệt kê các bản nén.')}</li></ol></details>
<p><strong>${t('Done when:', 'Đạt khi:')}</strong> ${t('your three sentences say the same as the solution, and you found the one that deletes without looking at the solution.', 'ba câu của bạn nói cùng ý với lời giải, và bạn tự tìm ra dòng nào xoá mà chưa cần mở lời giải.')}</p>`)}

${thuatNgu(t, [
    [t('Argument', 'Argument (đối số)'), t('A word handed to a program: a file, a name, a number.', 'Một chữ đưa cho chương trình: tên file, cái tên, con số.')],
    [t('Flag, option', 'Flag, option (cờ)'), t('An argument with <code>-</code> that changes the behaviour.', 'Đối số có dấu <code>-</code>, đổi cách chương trình làm việc.')],
    [t('Redirection', 'Redirection (chuyển hướng)'), t('Send the text to a file instead of the screen.', 'Cho chữ đi vào file thay vì ra màn hình.')],
    ['Heredoc', t('Several lines of text inside a command, up to an end word.', 'Nhiều dòng chữ nằm ngay trong lệnh, cho tới một chữ báo hết.')],
    [t('One-liner', 'One-liner (lệnh một dòng)'), t('A whole small program in one line.', 'Cả một chương trình nhỏ gói trong một dòng.')],
  ])}

${tomTat(t, [
    t('Five cuts, always in this order: orders, cook, flags, where to, quotes.', 'Năm nhát cắt, luôn theo thứ tự: món, đầu bếp, cờ, đổ đi đâu, dấu nháy.'),
    t('Do not cut inside quotes, but look inside: in double quotes <code>$( )</code> and backticks run in your own shell.', 'Không cắt bên trong nháy, nhưng phải nhìn vào: trong nháy kép, <code>$( )</code> và dấu huyền chạy ngay ở shell của bạn.'),
    t('Look first at every <code>&gt;</code> and at the word after <code>-exec</code> and <code>xargs</code>.', 'Nhìn trước hết mọi dấu <code>&gt;</code>, và chữ đứng sau <code>-exec</code> và <code>xargs</code>.'),
    t('You have understood a command when you can say it in one sentence.', 'Nói lại được bằng một câu là bạn đã hiểu lệnh.'),
    t('Too long? Ask the AI for smaller steps. That is a normal wish.', 'Dài quá? Bảo AI chia thành từng bước nhỏ. Đòi vậy là bình thường.'),
  ])}

${the('https://explainshell.com', '🔎', 'explainshell.com', t('Paste a line, see an explanation for every piece.', 'Dán một dòng, xem lời giải thích cho từng mảnh.'))}
${the('https://man7.org/linux/man-pages/man1/xargs.1.html', '📄', 'xargs(1)', t('Why -0 exists, in the words of the authors.', 'Vì sao có cờ -0, theo lời người viết ra nó.'))}
${the('https://docs.docker.com/reference/cli/docker/container/exec/', '📄', 'docker exec', t('Official page, with the example that needs sh -c.', 'Trang chính thức, có ví dụ cần tới sh -c.'))}
<p class="note-ct">${t(`Next: ${b('lnx-18-4-nam-cau-hoi', '18.4, five questions before you say yes')}.`, `Bài tiếp: ${b('lnx-18-4-nam-cau-hoi', '18.4, năm câu hỏi trước khi gật đầu')}.`)}</p>
`; },
});
