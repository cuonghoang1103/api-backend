/** 3.4 — Lớp dữ liệu sạch: bảng quy đổi có người ký, từ chối giá trị lạ, bản gốc không đụng tới. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-4-lam-sach', chuong: 3, so: '3.4',
  en: 'Cleaning without changing the original', vi: 'Làm sạch mà không đụng bản gốc',
  moTa: 'A mapping table that the customer signs, a clean copy rebuilt every morning, and a program that refuses what it does not know.|||Bảng quy đổi có khách ký, bản sạch dựng lại mỗi sáng, và một chương trình từ chối thứ nó không biết.',
  L: (t, en) => `
<p class="lead">${t(
    'Eighteen spellings of a status, two date formats, money with and without dots. You could repair the customer’s tables with one UPDATE. Never do that. Build a clean copy next to them instead, and let the customer decide what each spelling means.',
    'Mười tám cách viết trạng thái, hai kiểu ngày, tiền lúc có dấu chấm lúc không. Bạn có thể sửa bảng của khách bằng một câu UPDATE. Đừng bao giờ làm vậy. Hãy dựng một bản sạch bên cạnh, và để khách quyết mỗi cách viết nghĩa là gì.')}</p>

<h3>${t('Subtitles', 'Phụ đề phim')}</h3>
<p>${t('Subtitles make a film understandable without cutting a single frame. If a translation is wrong, you change the subtitle. The film stays what it was. Your clean layer is the subtitle of the customer’s database.', 'Phụ đề giúp người ta hiểu bộ phim mà không cắt một khung hình nào. Dịch sai thì sửa phụ đề. Phim vẫn nguyên. Lớp dữ liệu sạch của bạn là phụ đề cho CSDL của khách.')}</p>
${ve(t(`flowchart TD
  A[cotrang.db, read only] --> C[lam_sach.py]
  B[Mapping table, signed by Khoa and Hanh] --> C
  C -- unknown value --> X[Stops and says which one]
  C -- all known --> D[sach.db, rebuilt every morning]
  D --> E[Order screen]
  D --> F[Reports]`, `flowchart TD
  A[cotrang.db, chỉ đọc] --> C[lam_sach.py]
  B[Bảng quy đổi, anh Khoa và chị Hạnh ký] --> C
  C -- gặp giá trị lạ --> X[Dừng và nói rõ giá trị nào]
  C -- biết hết --> D[sach.db, dựng lại mỗi sáng]
  D --> E[Màn hình đơn]
  D --> F[Báo cáo]`))}

<h3>${t('The table that settles arguments', 'Tấm bảng chấm dứt tranh cãi')}</h3>
<p>${t('Does "Đi giao" mean the driver has left, or will leave? You cannot know. Print the list, sit down with Khoa and Hanh for ten minutes, and write the name of the person behind every line. File <code>quy-doi-trang-thai.csv</code>:', '"Đi giao" nghĩa là tài xế đã đi, hay sắp đi? Bạn không thể tự biết. In danh sách ra, ngồi với anh Khoa và chị Hạnh mười phút, và ghi tên người xác nhận ở từng dòng. Tệp <code>quy-doi-trang-thai.csv</code>:')}</p>
${chu(CODE['quy-doi-trang-thai.csv'])}
<p>${t('It is a file and not an <code>if</code> in your code, for three reasons. Hanh can read and correct it. Git shows who changed what. And when somebody asks "Who said that <em>Trả lại</em> counts as returned?", the answer is in the third column.', 'Nó là một tệp chứ không phải <code>if</code> trong code, vì ba lý do. Chị Hạnh đọc và sửa được. Git cho thấy ai đổi gì. Và khi có người hỏi "Ai nói <em>Trả lại</em> tính là đã hoàn?", câu trả lời nằm ở cột thứ ba.')}</p>

<h3>${t('The cleaner', 'Chương trình làm sạch')}</h3>
<p>${t('Save as <code>lam_sach.py</code>, next to <code>shop_that.py</code> from lesson 3.2.', 'Lưu thành <code>lam_sach.py</code>, cạnh <code>shop_that.py</code> của bài 3.2.')}</p>
${py(CODE['lam_sach.py'])}
${bash('python3 lam_sach.py')}
${ra(OUT['lam_sach.py'])}
${en ? '<p class="ghi-chu">DA_GIAO = delivered, DANG_GIAO = on the way, DA_HOAN = returned, DA_HUY = cancelled.</p>' : ''}
<p>${t('{{sach_da_giao}} delivered parcels. If you had counted only <code>DELIVERED</code>, you would have reported {{delivered}}. Four decisions in this code are worth stealing:', '{{sach_da_giao}} đơn đã giao. Chỉ đếm <code>DELIVERED</code> thì bạn đã báo {{delivered}}. Trong đoạn code này có bốn quyết định đáng học theo:')}</p>
<ol>
<li>${t('<strong>The raw value travels along.</strong> <code>trang_thai_goc</code> keeps what the database really said. When a number looks wrong, you can go back.', '<strong>Giá trị gốc đi kèm.</strong> <code>trang_thai_goc</code> giữ đúng điều CSDL đã ghi. Con số nào trông lạ thì lần ngược lại được.')}</li>
<li>${t('<strong>Unknown means stop.</strong> A nineteenth spelling will come. The same for dates and for money: <code>19000.50</code> or <code>-5000</code> raises an error, because guessing would turn them into 1,900,050 and 5,000. Better no report at 7 am than a wrong one that everybody believes.', '<strong>Lạ thì dừng.</strong> Rồi sẽ có cách viết thứ mười chín. Ngày và tiền cũng vậy: <code>19000.50</code> hay <code>-5000</code> thì báo lỗi, vì đoán bừa sẽ ra 1.900.050 và 5.000. Thà 7 giờ sáng không có báo cáo, còn hơn có một báo cáo sai mà ai cũng tin.')}</li>
<li>${t('<strong>Written aside, then renamed.</strong> While the new file is being written, the screen still reads yesterday’s. Nobody ever sees half a table. One warning for Windows: the swap fails while another program holds the file open, so the screen should open it, read, and close it again at once.', '<strong>Ghi ra tệp tạm rồi mới đổi tên.</strong> Trong lúc tệp mới đang ghi, màn hình vẫn đọc tệp hôm qua. Không ai thấy nửa cái bảng. Riêng Windows: việc đổi tên báo lỗi nếu có chương trình đang mở tệp đó, nên màn hình hãy mở ra, đọc xong là đóng ngay.')}</li>
<li>${t('<strong>Rebuilt from zero.</strong> No updating of single rows. If something goes wrong, you delete the file and run again.', '<strong>Dựng lại từ đầu.</strong> Không cập nhật lắt nhắt từng dòng. Có gì sai thì xoá tệp, chạy lại.')}</li>
</ol>
${cl('info', `<p>${t(
    `In a PostgreSQL of your own you could use ${cs('postgresql', 'postgresql-12-3-view', 'views')} or ${cs('postgresql', 'postgresql-12-4-materialized-view', 'materialized views')} for the same idea. At Co Trang you have a read-only account and may not create anything in their database. A file on your side needs nobody’s permission.`,
    `Nếu là PostgreSQL của riêng bạn thì ${cs('postgresql', 'postgresql-12-3-view', 'view')} hoặc ${cs('postgresql', 'postgresql-12-4-materialized-view', 'materialized view')} làm được đúng ý này. Ở Cò Trắng bạn chỉ có tài khoản đọc, không được tạo gì trong CSDL của họ. Một tệp ở phía mình thì không cần xin phép ai.`)}</p>`)}

<h3>${t('A check that runs before anybody drinks coffee', 'Phép kiểm chạy trước ly cà phê sáng')}</h3>
<p>${t('It builds the new copy under another name and swaps it in only when every check passes. If one is red, <code>sach.db</code> is still yesterday’s, and the program names up to three lines to ask about.', 'Nó dựng bản mới dưới một tên khác, đạt hết mọi phép kiểm mới thay bản đang dùng. Có một phép đỏ thì <code>sach.db</code> vẫn là bản hôm qua, và chương trình nêu ra tối đa ba dòng để đi hỏi.')}</p>
${py(CODE['kiem_sang.py'])}
${ra(OUT['kiem_sang.py'])}
<p>${t('Suppose somebody types a new status on the next day:', 'Giả sử hôm sau có người gõ một trạng thái mới:')}</p>
${ra(OUT.kiem_sang_la)}
${en ? '<p class="ghi-chu">First run: four checks pass (same number of orders, none delivered before it was created, new orders today, amounts between 0 and 2 million). Second run: "FAILED Status missing from the mapping table: [\'Giao rồi\']".</p>' : ''}
<p>${t('You see it at 7:05. You ask Hanh what "Giao rồi" means, she says "delivered, of course", and you add one line to the table with her name on it. That is a five-minute repair. Without the check, the same word costs a week of wrong numbers.', '7:05 bạn thấy ngay. Bạn hỏi chị Hạnh "Giao rồi" là gì, chị đáp "thì đã giao chứ gì", bạn thêm một dòng vào bảng, ghi tên chị. Sửa hết năm phút. Không có phép kiểm này, cũng hai chữ đó làm sai số liệu cả tuần.')}</p>
${bay(t('Trap — cleaning too much.', 'Bẫy — làm sạch quá tay.'), t(
    'You see an amount of 2,650,000 and "correct" it to 265,000 because it looks too high. Perhaps it was a sewing machine. Cleaning means writing the same fact in one form. Changing a fact is the customer’s job, so put it on a list and ask.',
    'Bạn thấy số tiền 2.650.000 và "sửa" thành 265.000 vì trông cao quá. Có khi đó là cái máy may. Làm sạch là viết cùng một sự thật theo một kiểu. Đổi sự thật là việc của khách, nên hãy ghi vào danh sách rồi hỏi.'))}
${cauAnh([
    ['Could you confirm what this status means, and may I write your name next to it?', 'Chị xác nhận giúp trạng thái này nghĩa là gì, và cho em ghi tên chị bên cạnh nhé?', 'Going through the mapping table', 'Khi soát bảng quy đổi'],
    ['I stopped the report on purpose. There is a value I do not know.', 'Em cố ý dừng báo cáo. Có một giá trị em chưa biết.', 'At 7:05 in the morning', 'Lúc 7:05 sáng'],
  ], en)}
${tap(en, t('the nineteenth spelling', 'cách viết thứ mười chín'), 20, `<p>${t('Delete the line "Đi giao" from your copy of the mapping table and run <code>kiem_sang.py</code>. Then put it back, but with the meaning <code>DA_GIAO</code>. Which of the four checks notices the second mistake?', 'Xoá dòng "Đi giao" trong bảng quy đổi của bạn rồi chạy <code>kiem_sang.py</code>. Sau đó thêm lại, nhưng ghi nghĩa là <code>DA_GIAO</code>. Phép kiểm nào trong bốn phép phát hiện lỗi thứ hai?')}</p>`,
    t('you have invented a fifth check that catches it.', 'bạn nghĩ ra được phép kiểm thứ năm bắt được lỗi đó.'),
    `<p>${t('None of them notices. A wrong meaning is still a known meaning. A fifth check that works: every order with <code>DA_GIAO</code> must have a delivery time, and an order on its way must not have one. This is why the mapping needs a person’s signature and not only a test.', 'Không phép nào phát hiện. Nghĩa sai thì vẫn là nghĩa đã biết. Phép kiểm thứ năm bắt được: đơn <code>DA_GIAO</code> nào cũng phải có giờ giao, còn đơn đang đi giao thì không được có. Vì vậy bảng quy đổi cần chữ ký của người, không chỉ cần test.')}</p>`)}
${thuatNgu([
    [t('Mapping table', 'Mapping table (bảng quy đổi)'), t('Which raw value means which clean value, and who said so', 'Giá trị thô nào ứng với giá trị sạch nào, và ai nói vậy')],
    [t('Atomic replace', 'Atomic replace (thay một lần)'), t('Prepare the new file aside, then swap it in one step', 'Chuẩn bị tệp mới ở bên cạnh rồi đổi chỗ trong một bước')],
  ], en)}
${tomTat([
    t('Never repair the original. Build a clean copy beside it.', 'Không bao giờ sửa bản gốc. Dựng bản sạch bên cạnh.'),
    t('People decide meanings. Programs apply them and refuse the unknown.', 'Người quyết nghĩa. Chương trình áp dụng và từ chối thứ lạ.'),
    t('Keep the raw value next to the clean one.', 'Giữ giá trị gốc cạnh giá trị sạch.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-5-doi-chieu', t('3.5 making two sources agree', '3.5 làm hai nguồn khớp nhau'))}.</p>`,
});
