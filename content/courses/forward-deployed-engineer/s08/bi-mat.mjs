/** 8.3 — Khoá là của khách, không phải của bạn; đổi khoá mà không dừng; ngày cuối trả lại tất cả. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-3-bi-mat', chuong: 8, so: '8.3',
  en: 'Secrets and access that end with you', vi: 'Bí mật và quyền, hết việc là hết',
  moTa: 'Whose key is it, where does it live, how is it changed while everything runs, and what do you give back on the last day?|||Khoá của ai, cất ở đâu, đổi thế nào khi mọi thứ vẫn chạy, và ngày cuối bạn trả lại những gì?',
  L: (t, en) => `
<p class="lead">${t(
    'Your laptop knows the password of Co Trang’s database, a key that spends Dung’s money, and a copy of November with thousands of phone numbers. On 26 January the project ends. What of this ends too?',
    'Máy bạn đang biết mật khẩu CSDL của Cò Trắng, một cái khoá tiêu tiền của anh Dũng, và một bản sao tháng Mười Một có hàng nghìn số điện thoại. Ngày 26/1 dự án kết thúc. Những thứ đó có kết thúc theo không?')}</p>

<h3>${t('The plumber’s key', 'Chìa khoá của anh thợ nước')}</h3>
<p>${t('For two weeks the plumber has a key to your flat. You do not mind, there is work to do. It becomes strange when he still has it in summer. Not because he is a thief. Because nobody knows any more how many keys exist, and the day something is missing, everybody looks at him.', 'Trong hai tuần, anh thợ nước giữ một chìa khoá nhà bạn. Không sao, đang có việc mà. Chuyện bắt đầu kỳ khi tới hè anh vẫn còn giữ. Không phải vì anh là kẻ trộm. Mà vì không ai còn biết có bao nhiêu chìa, và hôm nào nhà mất đồ thì ai cũng nhìn anh.')}</p>

<h3>${t('Three rules before the first key', 'Ba luật trước khi có cái khoá đầu tiên')}</h3>
${bang([t('Rule', 'Luật'), t('At Co Trang', 'Ở Cò Trắng'), t('Otherwise', 'Không vậy thì')], [
    [t('The customer owns the account', 'Tài khoản đứng tên khách'), t('Dung signs up with the model’s supplier, his card, his limit', 'Anh Dũng đăng ký với nhà cung cấp mô hình, thẻ của anh, hạn mức của anh'), t('You leave, and their assistant stops. Or you go on paying', 'Bạn đi thì trợ lý của họ tắt. Hoặc bạn trả tiền mãi')],
    [t('You never receive it in a chat', 'Không bao giờ nhận khoá qua tin nhắn'), t('Khoa types it into the file on the server himself', 'Anh Khoa tự gõ nó vào tệp trên máy chủ'), t('It lives for ever in two phones and a backup', 'Nó sống mãi trong hai cái điện thoại và một bản sao lưu')],
    [t('One key for one purpose', 'Mỗi việc một khoá'), t('Reading orders, asking the model, writing receipts: three', 'Đọc đơn, hỏi mô hình, ghi phiếu thu: ba khoá'), t('One leak closes everything, on a Friday', 'Lộ một cái là phải đóng tất cả, đúng chiều thứ Sáu')],
  ])}
<p>${t('Where does the key live? Co Trang has no vault for secrets, so: one small file in <code>bi-mat/</code>, readable by the account of the tool and by nobody else. The program checks this and refuses otherwise. Save as <code>bi_mat.py</code>:', 'Khoá cất ở đâu? Cò Trắng không có két bí mật, nên: một tệp nhỏ trong <code>bi-mat/</code>, chỉ tài khoản của công cụ đọc được. Chương trình tự kiểm điều đó, không đúng thì không chạy. Lưu thành <code>bi_mat.py</code>:')}</p>
${py(CODE['bi_mat.py'])}
${ra(OUT['bi_mat.py'])}
${en ? '<p class="ghi-chu">644: "others on this machine can read it too, type chmod 600 …". 600: "readable, 19 characters (it never prints the key itself)".</p>' : ''}
<p>${t('Notice the comment in the function: the file is read each time it is needed. That small decision makes the next part easy. (On Windows this check does nothing: there the rights are set in the properties of the file, and we have not tested that. And <code>mo_hinh.py</code> of Chapter 5 still takes its key from the environment. In real mode, change that one line to <code>bi_mat.doc(\'llm.txt\')</code>.)', 'Để ý câu chú thích trong hàm: tệp được đọc lại mỗi lần cần. Quyết định nhỏ đó làm phần kế tiếp trở nên dễ. (Trên Windows, phép kiểm này không làm gì: ở đó quyền được đặt trong thuộc tính của tệp, và bọn mình chưa thử. Còn <code>mo_hinh.py</code> của Chương 5 vẫn lấy khoá từ biến môi trường. Khi gọi thật, hãy đổi đúng dòng đó thành <code>bi_mat.doc(\'llm.txt\')</code>.)')}</p>

<h3>${t('Changing a key while people work', 'Đổi khoá trong lúc mọi người đang làm')}</h3>
<p>${t('A key has to be replaced now and then, and at once when somebody has sent it to the wrong person. The natural order is: cancel the old one, then enter the new one. Let us count what that costs. <code>doi_khoa.py</code> plays a supplier and a program that asks it 40 times in a row:', 'Thỉnh thoảng phải thay khoá, và phải thay ngay khi có ai lỡ gửi nó nhầm người. Thứ tự tự nhiên là: huỷ cái cũ, rồi nhập cái mới. Hãy đếm xem làm vậy tốn gì. <code>doi_khoa.py</code> đóng vai nhà cung cấp, và một chương trình hỏi nó 40 lần liền:')}</p>
${da('<code>doi_khoa.py</code>', py(CODE['doi_khoa.py']))}
${ra(OUT['doi_khoa.py'])}
${en ? '<p class="ghi-chu">"Cancel first, replace later: {{v_khoa_hong}} of 40 questions failed." "Create, replace, wait, then cancel: 0 of 40." Below each: when the old key was seen for the last time.</p>' : ''}
<ol>
<li>${t('<strong>Create</strong> the new key. Now both are valid.', '<strong>Tạo</strong> khoá mới. Lúc này cả hai đều dùng được.')}</li>
<li>${t('<strong>Replace</strong> it in the file. The program picks it up at the next question.', '<strong>Thay</strong> trong tệp. Lần hỏi kế tiếp, chương trình tự lấy khoá mới.')}</li>
<li>${t('<strong>Wait</strong> and look: many suppliers show when a key was last used. Is the old one still in use? Then there is a second program that nobody told you about.', '<strong>Chờ</strong> và nhìn: nhiều nhà cung cấp cho xem khoá được dùng lần cuối lúc nào. Khoá cũ vẫn còn người dùng? Vậy là còn một chương trình nữa mà chưa ai kể với bạn.')}</li>
<li>${t('<strong>Cancel</strong> the old one, on a quiet morning.', '<strong>Huỷ</strong> khoá cũ, vào một buổi sáng vắng.')}</li>
</ol>
<p>${t('Step 3 is the one people skip, and the only one that finds surprises. If a key has leaked, there is no time for step 3: cancel at once, and {{v_khoa_hong}} failed questions are the smaller damage.', 'Bước 3 là bước người ta hay bỏ, và là bước duy nhất tìm ra bất ngờ. Còn khi khoá đã lộ thì không có thời gian cho bước 3: huỷ ngay, {{v_khoa_hong}} câu hỏi hỏng là cái hại nhỏ hơn.')}</p>

<h3>${t('A book of access', 'Sổ ghi quyền')}</h3>
<p>${t('Every door that opens for you or for the tool gets one line, on the day it opens. The two important columns are the last ones: until when, and how is it closed? Save as <code>so-quyen.csv</code>, and <code>so_quyen.py</code> next to it:', 'Cánh cửa nào mở cho bạn hoặc cho công cụ thì ghi một dòng, ngay hôm nó được mở. Hai cột quan trọng là hai cột cuối: tới bao giờ, và đóng bằng cách nào? Lưu thành <code>so-quyen.csv</code>, và <code>so_quyen.py</code> bên cạnh:')}</p>
${chu(CODE['so-quyen.csv'])}
${en ? '<p class="ghi-chu">Columns: what · who holds it · what for · who gave it · since · until · how to close it. Lines: read account of the database, key of the model, key of the accounting software (no end date), account on the server, VPN (no end date), chat group, copy of the November database. "bạn" = you, "trợ lý" = the assistant.</p>' : ''}
${py(CODE['so_quyen.py'])}
${bash('python3 so_quyen.py')}
${ra(OUT['so_quyen.py'])}
${en ? '<p class="ghi-chu">First part: two entries have no end date (the accounting key and your VPN), and whom to ask. Second part: your last day, a list to give back, each line with the person who confirms it.</p>' : ''}
<p>${t('Two doors without an end date. The VPN was opened "for a moment" in December. Nobody was careless, nobody had asked the question. Now it has a date.', 'Hai cánh cửa không có ngày đóng. VPN được mở "một chút thôi" từ tháng Mười Hai. Không ai cẩu thả cả, chỉ là chưa ai hỏi. Giờ thì nó có ngày.')}</p>

<h3>${t('The last day', 'Ngày cuối')}</h3>
<p>${t('Accounts are closed by Khoa. What nobody can close from outside is your own laptop. Do not trust your memory, search. <code>tim_con_sot.py</code> opens every file and looks for order codes, phone numbers and databases. We let it loose on a small model of a laptop after eight weeks:', 'Tài khoản thì anh Khoa đóng. Thứ mà không ai đóng giùm được từ bên ngoài là chính máy của bạn. Đừng tin trí nhớ, hãy tìm. <code>tim_con_sot.py</code> mở từng tệp và tìm mã đơn, số điện thoại, CSDL. Bọn mình thử nó trên mô hình một chiếc máy sau tám tuần:')}</p>
${da('<code>tim_con_sot.py</code>', py(CODE['tim_con_sot.py']))}
${ra(OUT['tim_con_sot.py'])}
${en ? '<p class="ghi-chu">The bin (a database), a file "thu-1.json" in Downloads, and the project folder. "3 files still contain data of the customer."</p>' : ''}
<p>${t('The bin and the downloads. Nobody would have thought of them. And be honest about the tool: there was one more file on that laptop, a text file with notes, holding {{e_bo}} ticket numbers and labels. It was not reported, because ticket numbers look like any number. A search finds what you describe to it. Look through the folder names yourself as well.', 'Thùng rác và thư mục tải về. Chẳng ai nhớ tới hai chỗ đó. Và nói thật về công cụ này: trên máy đó còn một tệp nữa, <code>ghi chú.txt</code>, chứa {{e_bo}} số phiếu kèm nhãn. Nó không được báo, vì số phiếu trông như mọi con số khác. Tìm kiếm chỉ thấy thứ mà bạn đã tả cho nó. Hãy tự nhìn qua tên các thư mục nữa.')}</p>
${bay(t('Trap — keeping a copy "in case they call".', 'Bẫy — giữ một bản "lỡ họ gọi lại".'), t(
    'They will call, and it feels helpful to have the data at hand. But from 27 January on, a stolen laptop is no longer their incident. It is yours, with your name in the letter to their customers. If they call, they give you access again. That takes one day and leaves a line in the book.',
    'Họ sẽ gọi thật, và có sẵn dữ liệu trong tay thì thấy mình chu đáo. Nhưng từ 27/1, một chiếc máy bị mất cắp không còn là sự cố của họ. Đó là sự cố của bạn, và tên bạn nằm trong lá thư gửi khách của họ. Họ gọi thì họ cấp quyền lại. Mất một ngày, và sổ có thêm một dòng.'))}
${cl('info', `<p>${t(`Changing a key that signs logins, where every user would be thrown out: ${cs('deploy-vps', 'deploy-4-5-xoay-bi-mat', 'lesson 4.5 of the VPS course')}. A secret in the git history: ${cs('deploy-vps', 'deploy-4-4-bi-mat-trong-lich-su-git', 'lesson 4.4')}.`, `Đổi khoá ký phiên đăng nhập, loại mà đổi sai là mọi người dùng bị văng ra: ${cs('deploy-vps', 'deploy-4-5-xoay-bi-mat', 'bài 4.5 của khoá VPS')}. Bí mật nằm trong lịch sử git: ${cs('deploy-vps', 'deploy-4-4-bi-mat-trong-lich-su-git', 'bài 4.4')}.`)}</p>`)}
${cauAnh([
    ['Please type it in yourself. I do not want to see it.', 'Anh tự gõ vào giúp em. Em không muốn thấy nó.', 'Somebody is about to send you a password', 'Khi có người sắp gửi mật khẩu cho bạn'],
    ['Until when do I need this, and who closes it?', 'Em cần cái này tới bao giờ, và ai đóng?', 'You are given any access', 'Mỗi khi được cấp quyền gì đó'],
    ['Everything of yours is deleted. Here is the list, please sign.', 'Dữ liệu của bên anh em xoá hết rồi. Đây là danh sách, anh ký giúp em.', 'The last afternoon', 'Buổi chiều cuối cùng'],
  ], en)}
${tap(en, t('your own book', 'cuốn sổ của chính bạn'), 25, `<p>${t('Take a real project: a course, a club, a job. Write one line for each access you still have: shared folders, chat groups, a server, a page you may edit. Fill in the two last columns. Close two of them today.', 'Lấy một dự án thật: một môn học, một câu lạc bộ, một chỗ làm. Ghi mỗi quyền bạn còn giữ thành một dòng: thư mục chia sẻ, nhóm chat, máy chủ, trang web bạn sửa được. Điền hai cột cuối. Đóng hai cái ngay hôm nay.')}</p>`,
    t('you have found one access that surprised you.', 'bạn tìm ra một quyền làm chính bạn bất ngờ.'),
    `<p>${t('Typical finds: the shared drive of a group project from two years ago, administrator rights for a club’s page, and an API key in a repository that is public by now. For the last one: cancel the key first, tidy the repository second.', 'Những thứ hay gặp: thư mục chung của nhóm bài tập hai năm trước, quyền quản trị trang của câu lạc bộ, và một khoá API nằm trong một kho mã giờ đã công khai. Với thứ cuối: huỷ khoá trước, dọn kho mã sau.')}</p>`)}
${thuatNgu([
    [t('Rotation', 'Rotation (thay khoá)'), t('Replacing a secret with a new one', 'Thay một bí mật bằng cái mới')],
    [t('Least privilege', 'Least privilege (vừa đủ quyền)'), t('Exactly the access that the work needs', 'Đúng những quyền mà công việc cần')],
    ['Offboarding', t('Closing every access when somebody leaves, you included', 'Đóng mọi quyền khi có người đi, kể cả bạn')],
  ], en)}
${tomTat([
    t('The customer owns the account, the key and the bill.', 'Tài khoản, khoá và hoá đơn đều đứng tên khách.'),
    t('Create, replace, wait, cancel. In this order.', 'Tạo, thay, chờ, huỷ. Đúng thứ tự đó.'),
    t('Every access gets a date on the day it is opened.', 'Quyền nào cũng có ngày hết, ghi ngay hôm được mở.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-4-cicd-qua-nguoi-duyet', t('8.4 CI/CD when you may not deploy', '8.4 CI/CD khi bạn không được tự deploy'))}.</p>`,
});
