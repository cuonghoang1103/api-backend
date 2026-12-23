/** Lab 3 — lớp dữ liệu sạch dùng lại ở Chương 5, 6: lam_sach + kiem_sang + tra_don + bản danh sách cho chị Tâm. */
import { bai, bang, bash, bay, cl, cs, da, fd, py, ra, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-7-lab-du-lieu-sach', chuong: 3, so: '3.7', type: 'EXERCISE',
  en: '🧪 Lab 3: a clean, read-only data layer', vi: '🧪 Lab 3: lớp dữ liệu sạch, chỉ đọc',
  moTa: 'Four small programs that the assistant in Chapters 5 and 6 stands on, a list that Ms Tam can use tomorrow, and a rubric of 10 points.|||Bốn chương trình nhỏ mà trợ lý ở Chương 5 và 6 đứng lên trên, một danh sách chị Tâm dùng được ngay ngày mai, và thang 10 điểm.',
  L: (t, en) => `
<p class="lead">${t('About three hours. Everything you build here is used again. When the assistant writes "last scan yesterday 17:36", that sentence starts in this lab.', 'Chừng ba giờ. Mọi thứ bạn làm ở đây đều dùng lại. Khi trợ lý viết "lượt quét cuối lúc 17:36 hôm qua", câu đó bắt đầu từ lab này.')}</p>

<h3>${t('Task 1: put the pieces together (40 minutes)', 'Việc 1: ghép các mảnh lại (40 phút)')}</h3>
<p>${t('Make a folder <code>du-an-co-trang/du-lieu</code> with <code>shop_that.py</code>, <code>quy-doi-trang-thai.csv</code>, <code>lam_sach.py</code>, <code>kiem_sang.py</code>, <code>doc_xlsx.py</code>, <code>doc_so.py</code> and <code>doi_chieu.py</code>. Change the paths so that they read the customer’s folder and write <code>sach.db</code> next to your code. Add <code>*.db*</code> and <code>*.csv</code> with customer data to <code>.gitignore</code>, but keep the mapping table in Git.', 'Tạo thư mục <code>du-an-co-trang/du-lieu</code> có <code>shop_that.py</code>, <code>quy-doi-trang-thai.csv</code>, <code>lam_sach.py</code>, <code>kiem_sang.py</code>, <code>doc_xlsx.py</code>, <code>doc_so.py</code> và <code>doi_chieu.py</code>. Sửa đường dẫn để chúng đọc thư mục của khách và ghi <code>sach.db</code> cạnh code của bạn. Đưa <code>*.db*</code> và các <code>*.csv</code> có dữ liệu khách vào <code>.gitignore</code>, riêng bảng quy đổi thì giữ trong Git.')}</p>
<p>${t('Then add the fifth check from the practice in lesson 3.4: delivered orders have a delivery time, orders on their way do not.', 'Rồi thêm phép kiểm thứ năm ở phần thực hành bài 3.4: đơn đã giao thì có giờ giao, đơn đang đi thì không.')}</p>

<h3>${t('Task 2: one function that tells the truth about one order (50 minutes)', 'Việc 2: một hàm nói sự thật về một đơn (50 phút)')}</h3>
<p>${t('Write <code>tra_don(ma, luc)</code>. It gets an order code as a customer types it and a moment in time. It returns depot, promised date, the last scan <em>before that moment</em>, and whether that scan is at most 24 hours old. Rules:', 'Viết <code>tra_don(ma, luc)</code>. Hàm nhận mã đơn đúng như khách gõ, và một thời điểm. Hàm trả về kho, ngày hẹn, lượt quét cuối <em>trước thời điểm đó</em>, và lượt quét đó có trong vòng 24 giờ không. Luật:')}</p>
<ul>
<li>${t('It answers for exactly one order. There is no function "all orders of this customer".', 'Chỉ trả lời cho đúng một đơn. Không có hàm "mọi đơn của khách này".')}</li>
<li>${t('Unknown code, wrong form, no scan: three different answers, and none of them is an exception.', 'Mã không có, mã sai dạng, chưa có lượt quét: ba câu trả lời khác nhau, và không câu nào là lỗi văng ra.')}</li>
<li>${t('It never returns the receiver’s name or phone.', 'Không bao giờ trả về tên hay số điện thoại người nhận.')}</li>
</ul>
<p>${t('Test it with Vy’s order at the moment she wrote: <code>{{don_vy}}</code>, 24 November, 13:41:08. What could Linh have told her?', 'Thử với đơn của chị Vy đúng lúc chị nhắn: <code>{{don_vy}}</code>, ngày 24/11, 13:41:08. Lúc đó Linh có thể nói gì với chị?')}</p>

<h3>${t('Task 3: a list for Ms Tam (40 minutes)', 'Việc 3: một danh sách cho chị Tâm (40 phút)')}</h3>
<p>${t('Write <code>cho-chi-tam.csv</code>: line in her sheet, order code, her amount, system amount, and a short request in her language. No statistics, no colours. She must be able to work through it with a pencil in twenty minutes.', 'Ghi ra <code>cho-chi-tam.csv</code>: số dòng trong sổ, mã đơn, số tiền chị ghi, số tiền hệ thống ghi, và một lời nhờ ngắn bằng ngôn ngữ của chị. Không thống kê, không tô màu. Chị cầm bút chì dò hết trong hai mươi phút được thì đạt.')}</p>

<h3>${t('Task 4: the next morning (20 minutes)', 'Việc 4: sáng hôm sau (20 phút)')}</h3>
<p>${t('Copy <code>cotrang.db</code> to <code>ngay-mai.db</code>, change it with one <code>UPDATE</code> of your choice (a new status, a date like <code>28-11-2026</code>, an amount of 99 million) and check that copy: <code>python3 kiem_sang.py ngay-mai.db thu.db</code>. The first name is the file to read, the second one the file to write, so your good <code>sach.db</code> stays untouched. Then write three lines for <code>du-lieu/README.md</code>: what to do when the check fails, whom to ask, and what the screen shows meanwhile.', 'Chép <code>cotrang.db</code> thành <code>ngay-mai.db</code>, tự sửa bằng một câu <code>UPDATE</code> (một trạng thái mới, một ngày kiểu <code>28-11-2026</code>, một số tiền 99 triệu) rồi kiểm bản đó: <code>python3 kiem_sang.py ngay-mai.db thu.db</code>. Tên đầu là tệp để đọc, tên sau là tệp để ghi, nên <code>sach.db</code> đang tốt không bị đụng tới. Sau đó viết ba dòng vào <code>du-lieu/README.md</code>: phép kiểm đỏ thì làm gì, hỏi ai, và trong lúc đó màn hình hiện gì.')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('One command rebuilds everything; the original files are never written', 'Một lệnh dựng lại tất cả; tệp gốc không bao giờ bị ghi'), '2'],
    [t('<code>tra_don</code> gives three different answers for "not found", "wrong form" and "no scan"', '<code>tra_don</code> trả ba câu khác nhau cho "không có", "sai dạng" và "chưa quét"'), '2'],
    [t('No receiver data anywhere: not in the result, not in a log', 'Không có dữ liệu người nhận ở đâu cả: không trong kết quả, không trong nhật ký'), '1'],
    [t('Every line of Tam’s list names the line number in her sheet', 'Dòng nào trong danh sách của chị Tâm cũng ghi số dòng trong sổ'), '2'],
    [t('Your change in Task 4 turns a check red, with a message that names the wrong value', 'Chỗ bạn sửa ở Việc 4 làm phép kiểm đỏ, lời báo nêu đúng giá trị sai'), '2'],
    [t('No customer data in Git; the mapping table is there', 'Không có dữ liệu khách trong Git; bảng quy đổi thì có'), '1'],
  ])}
${da(t('Sample for Task 2 (open after your own)', 'Lời giải mẫu Việc 2 (mở sau khi tự làm)'), `${py(CODE['tra_don.py'])}
${ra(OUT['tra_don.py'])}
<p>${t('For Vy: the parcel reached the East depot three days earlier and nothing has been scanned since. The honest answer was: "Your parcel has been at our depot since Saturday. There is no newer scan, so I am calling the driver." Compare it with "this afternoon". In the second example the code was typed with a space and in small letters. The third code does not exist, and the function says so.', 'Với chị Vy: hàng tới kho Đông từ ba ngày trước, từ đó không có lượt quét nào. Câu trả lời trung thực là: "Hàng của chị nằm ở kho từ thứ Bảy. Chưa có lượt quét mới, nên em đang gọi tài xế." Hãy so với câu "chiều nay". Ví dụ thứ hai, mã được gõ có dấu cách và chữ thường. Mã thứ ba không tồn tại, và hàm nói đúng như vậy.')}</p>`)}
${da(t('Sample for Task 3', 'Lời giải mẫu Việc 3'), `${py(CODE['cho_chi_tam.py'])}
${ra(OUT['cho_chi_tam.py'])}
<p>${t('{{dc_can_xem}} lines for her. The {{dc_quen}} delivered parcels without a line in the sheet are not in this list: they go to Dung, for the reason in lesson 3.5.', '{{dc_can_xem}} dòng cho chị. Còn {{dc_quen}} đơn đã giao mà sổ không có thì không nằm trong danh sách này: chuyển cho anh Dũng, lý do ở bài 3.5.')}</p>`)}
${da(t('Sample for Task 4', 'Lời giải mẫu Việc 4'), `${py("import shutil, sqlite3\nshutil.copy('cotrang.db', 'ngay-mai.db')\ncon = sqlite3.connect('ngay-mai.db')\ncon.execute(\"UPDATE orders SET cod_amount = '99000000' WHERE code = 'CT118007'\")\ncon.commit()")}
${bash('python3 kiem_sang.py ngay-mai.db thu.db')}
${ra(OUT.kiem_sang_tien)}
<p>${t('Last line: the order and the amount. README: "Red check: do not touch sach.db, it is still yesterday’s. Unknown status: ask Hanh. Strange amount: ask Tam, with the order code. Meanwhile the screen shows yesterday’s data and says so."', 'Dòng cuối nêu đúng đơn và số tiền. README: "Phép kiểm đỏ: đừng đụng sach.db, nó vẫn là bản hôm qua. Trạng thái lạ: hỏi chị Hạnh. Số tiền lạ: hỏi chị Tâm, kèm mã đơn. Trong lúc đó màn hình hiện dữ liệu hôm qua và ghi rõ là hôm qua."')}</p>`)}
${bay(t('Trap — a function that is too helpful.', 'Bẫy — hàm tốt bụng quá mức.'), t(
    '"While I am here, it could also return the driver’s phone number." In Chapter 6 a language model will call this function on behalf of anybody who writes a message. Every field you return today is a field that a stranger can ask for tomorrow.',
    '"Tiện tay cho nó trả luôn số điện thoại tài xế." Tới Chương 6, một mô hình ngôn ngữ sẽ gọi hàm này thay cho bất kỳ ai nhắn tin. Trường nào hôm nay bạn trả về thì ngày mai người lạ hỏi được.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the mapping table with its signatures, and one screenshot-free paragraph: "Totals differed by one percent. Line by line I found {{dc_thieu0}} missing zeros, {{dc_hai}} duplicates and {{dc_quen}} unpaid parcels, and wrote a list the accountant could finish in twenty minutes."', 'bảng quy đổi có tên người xác nhận, và một đoạn không cần ảnh chụp: "Hai tổng chỉ lệch một phần trăm. So từng dòng, tôi tìm ra {{dc_thieu0}} dòng thiếu số 0, {{dc_hai}} dòng trùng và {{dc_quen}} đơn chưa thu tiền, rồi viết một danh sách mà kế toán dò xong trong hai mươi phút."')}</p>`)}
${cl('info', `<p>${t(`Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>. Need the SQL basics again? ${cs('postgresql', 'postgresql-5-2-outer-join', 'Outer joins')} and ${cs('postgresql', 'postgresql-6-2-group-by', 'GROUP BY')}.`, `Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>. Cần ôn lại SQL cơ bản? ${cs('postgresql', 'postgresql-5-2-outer-join', 'OUTER JOIN')} và ${cs('postgresql', 'postgresql-6-2-group-by', 'GROUP BY')}.`)}</p>`)}
${tomTat([
    t('You own a clean copy that rebuilds itself and refuses surprises.', 'Bạn có một bản sạch tự dựng lại và từ chối thứ lạ.'),
    t('One function answers for one order and never guesses.', 'Một hàm trả lời cho một đơn và không bao giờ đoán.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-8-quiz', t('Chapter 3 quiz', 'Quiz Chương 3'))}.</p>`,
});
