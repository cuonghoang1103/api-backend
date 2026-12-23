/** 3.6 — Che dữ liệu cá nhân mà vẫn dùng được, giới hạn của việc che, trả lại và xoá. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-6-du-lieu-ca-nhan', chuong: 3, so: '3.6',
  en: 'Personal data in your hands', vi: 'Dữ liệu cá nhân trong tay bạn',
  moTa: 'Replace phone numbers and codes with stable aliases, know what masking does not catch, and give everything back at the end.|||Thay số điện thoại và mã đơn bằng bí danh không đổi, biết việc che không bắt được gì, và cuối cùng trả lại tất cả.',
  L: (t, en) => `
<p class="lead">${t(
    'Your laptop now holds names, phone numbers, districts and the amounts people paid. None of it is yours. This lesson is the practical half: how to keep only what you need. The law is in Chapter 11.',
    'Trong máy bạn lúc này có tên người, số điện thoại, quận huyện và số tiền họ đã trả. Không có gì là của bạn. Bài này là nửa thực hành: làm sao chỉ giữ thứ mình cần. Phần luật ở Chương 11.')}</p>

<h3>${t('The cloakroom', 'Quầy gửi đồ')}</h3>
<p>${t('At a theatre you hand over your coat and get number 47. The staff can bring back the right coat all evening without knowing your name. Good test data works like that. The same person always has the same number, and the number says nothing about the person.', 'Ở rạp hát, bạn gửi áo khoác và nhận thẻ số 47. Cả buổi tối nhân viên đưa đúng áo cho bạn mà không cần biết tên. Dữ liệu thử tốt cũng vậy. Cùng một người luôn mang cùng một số, và con số đó không nói gì về người ấy.')}</p>

<h3>${t('First question: do you need it at all?', 'Câu hỏi đầu tiên: có cần không đã?')}</h3>
${bang([t('Field', 'Trường'), t('Needed for the order screen?', 'Màn hình đơn có cần không?'), t('So', 'Vậy thì')], [
    [t('Order code, status, scans', 'Mã đơn, trạng thái, lượt quét'), t('Yes', 'Có'), t('Read it', 'Đọc')],
    [t('Phone number of the shop', 'Số điện thoại của shop'), t('Yes, to find the order', 'Có, để tìm đơn'), t('Read it, never store it in logs', 'Đọc, không bao giờ ghi vào nhật ký')],
    [t('Name and phone of the receiver', 'Tên và số của người nhận'), t('No', 'Không'), t('Do not even select it', 'Đừng SELECT ra')],
    [t('Message text', 'Lời nhắn'), t('Yes, for the draft', 'Có, để soạn nháp'), t('Mask before it goes anywhere else', 'Che trước khi gửi đi bất cứ đâu')],
  ])}
<p>${t('The receiver’s name is the best example. It is there, it is free, and you can always "keep it for later". Data that you never copied cannot leak from you.', 'Tên người nhận là ví dụ rõ nhất. Nó nằm sẵn đó, lấy không tốn gì, và lúc nào cũng có thể "giữ lại phòng khi cần". Dữ liệu bạn chưa từng chép thì không thể lộ từ chỗ bạn.')}</p>

<h3>${t('Mask, but stay useful', 'Che mà vẫn dùng được')}</h3>
<p>${t('Replacing every number with <code>***</code> is safe and useless: you can no longer see that the same shop wrote twice. An alias keeps that. Save as <code>che.py</code>:', 'Thay mọi số bằng <code>***</code> thì an toàn mà vô dụng: bạn không còn thấy cùng một shop đã nhắn hai lần. Bí danh thì giữ được điều đó. Lưu thành <code>che.py</code>:')}</p>
${py(CODE['che.py'])}
<p>${t('The program refuses to start without a secret key. To get the same output as below, use the practice key of this lesson:', 'Chưa có khoá bí mật thì chương trình không chạy. Muốn ra đúng kết quả bên dưới, dùng khoá tập của bài này:')}</p>
${bash("CHE_BI_MAT=chi-dung-de-hoc python3 che.py                      # macOS, Linux\n$env:CHE_BI_MAT='chi-dung-de-hoc'; python che.py              # Windows PowerShell")}
${ra(OUT['che.py'])}
<p>${t('Compare the first two lines. The code was written in two ways and the phone number in two ways, and both lines got the same aliases. That is <code>so_sach</code> from lesson 3.2 at work. For a real customer make your own key once, with <code>python3 -c "import secrets; print(secrets.token_hex(16))"</code>, and keep it outside Git: this one is printed on a public page. Now read the third line.', 'So hai dòng đầu. Mã đơn viết hai kiểu, số điện thoại viết hai kiểu, mà hai dòng ra cùng bí danh. Đó là nhờ <code>so_sach</code> của bài 3.2. Với khách thật, hãy tự tạo khoá một lần bằng <code>python3 -c "import secrets; print(secrets.token_hex(16))"</code> và giữ ngoài Git, vì khoá ở trên đã in công khai trên trang này. Giờ đọc dòng thứ ba.')}</p>
<p>${t('<strong>"Chị Hoa số 12 đường Lê Lợi" went straight through.</strong> Patterns catch numbers. They do not catch names, streets or "the pharmacy opposite the school". So a masked text is <em>less</em> personal, not anonymous, and you still may not publish it.', '<strong>"Chị Hoa số 12 đường Lê Lợi" lọt qua nguyên vẹn.</strong> Mẫu tìm chữ bắt được con số. Nó không bắt được tên người, tên đường, hay "nhà thuốc đối diện trường học". Vậy văn bản đã che chỉ <em>bớt</em> riêng tư, chưa phải vô danh, và bạn vẫn không được công khai nó.')}</p>
${cl('info', `<p>${t(
    `<strong>Why a secret and not a simple hash?</strong> There are only about a billion phone numbers. Anybody can hash all of them in minutes and look yours up. The secret key makes that impossible for people who do not have it. Keep it outside the code (${cs('web-security', 'sec-7-1-env', 'environment variables')}).`,
    `<strong>Vì sao cần bí mật mà không băm thường?</strong> Chỉ có chừng một tỷ số điện thoại. Ai cũng băm hết được trong vài phút rồi tra ra số của bạn. Khoá bí mật làm việc đó thành không thể với người không có khoá. Để khoá ngoài code (${cs('web-security', 'sec-7-1-env', 'biến môi trường')}).`)}</p>`)}

<h3>${t('Four places where it leaks anyway', 'Bốn chỗ vẫn lộ như thường')}</h3>
<ol>
<li>${t('<strong>The screenshot</strong> you send to a friend: "Look, it works!"', '<strong>Ảnh chụp màn hình</strong> bạn gửi khoe bạn bè: "Chạy rồi nè!"')}</li>
<li>${t('<strong>The log file</strong> with the complete message of every failed request.', '<strong>Tệp nhật ký</strong> ghi trọn lời nhắn của mọi yêu cầu bị lỗi.')}</li>
<li>${t('<strong>The AI chat</strong> into which you paste twenty rows to ask why the query is slow.', '<strong>Khung chat AI</strong> nơi bạn dán hai mươi dòng dữ liệu để hỏi vì sao truy vấn chậm.')}</li>
<li>${t('<strong>The old folder</strong> <code>khach-co-trang-final-2</code> on a laptop you sell next year.', '<strong>Thư mục cũ</strong> <code>khach-co-trang-final-2</code> trong cái máy tính sang năm bạn bán đi.')}</li>
</ol>

<h3>${t('Give it back', 'Trả lại')}</h3>
<p>${t('Your data agreement from lesson 1.1 has an end date. Keep the promise in writing. Customers remember this email for years, because almost nobody sends it.', 'Bản thoả thuận dữ liệu ở bài 1.1 có ngày hết hạn. Hãy giữ lời bằng văn bản. Khách nhớ email này nhiều năm, vì hầu như không ai gửi.')}</p>
${chu(t(`Subject: November data deleted

Hi Khoa,

As agreed on 24 November, I have deleted the copy of your data today:
- cotrang.db, the ticket export and Tam's sheet on my laptop
- the backup on my external disk
What I keep: the report, and 300 masked messages for quality tests. You have
approved this list; Hanh has the same file. They will be deleted in June.

Please remove my account fde_doc as well. I no longer need it.`, `Tiêu đề: Đã xoá dữ liệu tháng 11

Chào anh Khoa,

Theo thoả thuận ngày 24/11, hôm nay em đã xoá bản sao dữ liệu của bên anh:
- cotrang.db, bản xuất phiếu và sổ của chị Tâm trong máy em
- bản sao lưu trên ổ cứng ngoài
Em giữ lại: báo cáo, và 300 lời nhắn đã che để kiểm chất lượng. Danh sách này anh
đã duyệt; chị Hạnh có cùng tệp đó. Tháng Sáu em xoá nốt.

Anh gỡ giúp em tài khoản fde_doc luôn nhé. Em không cần nữa ạ.`))}
${bay(t('Trap — "it is only test data".', 'Bẫy — "dữ liệu thử thôi mà".'), t(
    'Test data that was copied from the real system is real data. It is usually less protected, because everybody calls it test data.',
    'Dữ liệu thử mà chép từ hệ thống thật thì là dữ liệu thật. Nó thường được giữ lỏng lẻo hơn, vì ai cũng gọi nó là dữ liệu thử.'))}
${cauAnh([
    ['I do not need the receivers’ names, so please leave them out.', 'Em không cần tên người nhận, anh bỏ ra giúp em.', 'You are offered more than you need', 'Khi được đưa nhiều hơn mức cần'],
    ['The copy has been deleted. Here is what I kept, and until when.', 'Bản sao đã xoá. Đây là phần em giữ lại, và giữ tới khi nào.', 'At the end of the project', 'Khi xong dự án'],
  ], en)}
${tap(en, t('what still gives a person away?', 'còn gì làm lộ một người?'), 20, `<p>${t('Mask 20 random messages from <code>tickets</code> with <code>che()</code>. Read them. Mark everything that could still lead a neighbour to the right person.', 'Dùng <code>che()</code> che 20 lời nhắn ngẫu nhiên trong bảng <code>tickets</code>. Đọc lại. Đánh dấu mọi thứ vẫn có thể giúp một người hàng xóm đoán ra đúng người.')}</p>`,
    t('you decided for each of them: delete, replace, or keep with a reason.', 'với mỗi chỗ, bạn quyết được: xoá, thay, hay giữ kèm lý do.'), null)}
${thuatNgu([
    [t('Personal data', 'Personal data (dữ liệu cá nhân)'), t('Anything that leads to a particular person, alone or together with other data', 'Mọi thứ dẫn tới một người cụ thể, tự nó hoặc khi ghép với dữ liệu khác')],
    [t('Pseudonym', 'Pseudonym (bí danh)'), t('A stable replacement. Whoever has the key can go back', 'Tên thay thế không đổi. Ai có khoá thì lần ngược được')],
    ['HMAC', t('A fingerprint of a text that needs a secret key', 'Dấu vân tay của một đoạn chữ, cần khoá bí mật mới tạo được')],
  ], en)}
${tomTat([
    t('The safest data is the data you never copied.', 'Dữ liệu an toàn nhất là dữ liệu bạn chưa từng chép.'),
    t('Aliases keep the pattern and hide the person, but names in free text slip through.', 'Bí danh giữ được quy luật và giấu được người, nhưng tên trong lời nhắn tự do vẫn lọt.'),
    t('Delete on the promised day, and say so in writing.', 'Xoá đúng ngày đã hứa, và báo bằng văn bản.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-7-lab-du-lieu-sach', t('Lab 3: a clean, read-only data layer', 'Lab 3: lớp dữ liệu sạch, chỉ đọc'))}.</p>`,
});
