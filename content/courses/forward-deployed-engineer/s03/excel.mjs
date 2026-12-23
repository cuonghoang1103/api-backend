/** 3.3 — Sổ Excel của chị Tâm: đọc mà không đụng, không bỏ qua dòng lạ, tự cộng lại để kiểm. */
import { bai, bang, bash, bay, cauAnh, cl, fd, kh, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-3-excel-lon-xon', chuong: 3, so: '3.3',
  en: 'When the truth lives in a spreadsheet', vi: 'Khi sự thật nằm trong Excel',
  moTa: 'Read an accountant’s sheet full of titles, page totals and mixed dates without changing it, and prove that nothing was lost.|||Đọc sổ của kế toán đầy tiêu đề, dòng cộng trang và ngày lẫn lộn mà không đụng vào, rồi chứng minh không mất dòng nào.',
  L: (t, en) => `
<p class="lead">${t(
    'Ms Tam said: "My sheet is the correct one." She is the last person who touches the money, so take her seriously. Her sheet was made for eyes, not for programs. Your task is to read it as it is, every week, without asking her to change a single habit.',
    'Chị Tâm nói: "Sổ của chị mới đúng." Chị là người cuối cùng chạm vào đồng tiền, nên hãy tin chị một cách nghiêm túc. Sổ của chị làm cho mắt người đọc, không phải cho chương trình. Việc của bạn là đọc nó đúng như nó đang có, tuần nào cũng vậy, mà không bắt chị đổi thói quen nào.')}</p>

<h3>${t('Grandmother’s recipe', 'Công thức nấu ăn của bà')}</h3>
<p>${t('"A handful of sugar, then as usual." You do not send the recipe back and ask for grams. You stand next to her, learn what "as usual" means, and write it down for yourself. The recipe stays hers.', '"Một nhúm đường, rồi làm như mọi khi." Bạn không trả tờ công thức lại và đòi ghi bằng gam. Bạn đứng cạnh, học xem "như mọi khi" là thế nào, rồi ghi lại cho mình. Tờ công thức vẫn là của bà.')}</p>

<h3>${t('Look before you read', 'Nhìn trước khi đọc')}</h3>
<p>${t('An <code>.xlsx</code> file is a zip archive with XML inside, so Python can open it without any extra package. Save as <code>doc_xlsx.py</code>:', 'Tệp <code>.xlsx</code> là một gói zip, bên trong là XML, nên Python mở được mà không cần cài thêm gì. Lưu thành <code>doc_xlsx.py</code>:')}</p>
${py(CODE['doc_xlsx.py'])}
${bash('python3 doc_xlsx.py')}
${ra(OUT['doc_xlsx.py'])}
<p>${t('On your own laptop you would normally install <code>openpyxl</code> and write three lines. On a customer’s server you often may not install anything. Twenty-five lines that you can read are easier to get approved than a package from the internet.', 'Trên máy mình thì bình thường bạn cài <code>openpyxl</code> và viết ba dòng. Trên máy chủ của khách, nhiều khi bạn không được cài gì cả. Hai mươi lăm dòng đọc hiểu được thì dễ được duyệt hơn một gói tải từ internet.')}</p>
<p>${t('Six things in this sheet break a naive program:', 'Sáu thứ trong tờ này làm hỏng một chương trình ngây thơ:')}</p>
${bang([t('What you see', 'Nhìn thấy gì'), t('What a naive program does', 'Chương trình ngây thơ sẽ'), t('What we do', 'Ta làm gì')], [
    [t('Three lines of title before the header', 'Ba dòng tiêu đề trước dòng tên cột'), t('Takes the title as column names', 'Lấy tiêu đề làm tên cột'), t('Start at line 5', 'Bắt đầu từ dòng 5')],
    [t('"Cộng trang" every 46 lines', 'Cứ 46 dòng lại có "Cộng trang"'), t('Counts the money twice', 'Cộng tiền hai lần'), t('Skip these lines by name', 'Bỏ đúng những dòng có tên đó')],
    [t('<code>18/11/2026</code> next to <code>17/11</code>', '<code>18/11/2026</code> nằm cạnh <code>17/11</code>'), t('Fails, or guesses the wrong year', 'Lỗi, hoặc đoán sai năm'), t('Year from the name of the sheet; another year written there is an error', 'Lấy năm theo tuần của sổ; ghi năm khác thì báo lỗi')],
    [t('<code>ct117949</code>, <code>CT 117949</code>, a space at the end', '<code>ct117949</code>, <code>CT 117949</code>, dấu cách ở cuối'), t('Finds no such order', 'Tìm không ra đơn'), t('Six digits count, the rest is decoration', 'Chỉ sáu chữ số là đáng kể')],
    [t('An empty note column', 'Cột ghi chú có dòng trống'), t('Crashes on the missing cell', 'Sập vì thiếu ô'), t('Missing is allowed there, and only there', 'Chỗ đó được phép trống, và chỉ chỗ đó')],
    [t('The last line "TỔNG"', 'Dòng cuối "TỔNG"'), t('One order worth millions', 'Thành một đơn trị giá hàng trăm triệu'), t('This is our best friend, see below', 'Đây là người bạn tốt nhất, xem bên dưới')],
  ])}

<h3>${t('Read strictly, and let the sheet check you', 'Đọc cho nghiêm, và để chính tờ sổ kiểm bạn')}</h3>
<p>${t('Two rules. A line you do not understand is an error, never a line you skip quietly. And at the end your sum must equal her sum. Save as <code>doc_so.py</code>:', 'Hai luật. Dòng nào không hiểu là lỗi, không bao giờ lẳng lặng bỏ qua. Và cuối cùng tổng của bạn phải bằng tổng của chị. Lưu thành <code>doc_so.py</code>:')}</p>
${py(CODE['doc_so.py'])}
${ra(OUT['doc_so.py'])}
${en ? '<p class="ghi-chu">"{{so_dong}} money lines, total …, equal to the TOTAL line in the sheet."</p>' : ''}
<p>${t('That equality is worth more than any code review. If next week she inserts a column, adds a page or writes "17-11", the program stops with the number of the line. It does not deliver a wrong sum with a friendly face.', 'Phép bằng nhau đó đáng giá hơn mọi buổi review code. Tuần sau chị chèn thêm cột, thêm trang, hay viết "17-11", chương trình sẽ dừng và chỉ đúng số dòng. Nó không đưa ra một tổng sai với gương mặt thân thiện.')}</p>
${bay(t('Trap — try: … except: pass.', 'Bẫy — try: … except: pass.'), t(
    'The fastest way to make a stubborn sheet "work" is to ignore the lines that fail. It also is the way to lose 40 lines in January without anybody noticing. If something must be skipped, count it and print the count.',
    'Cách nhanh nhất để một tờ sổ cứng đầu "chạy được" là bỏ qua các dòng lỗi. Đó cũng là cách để tháng Giêng mất 40 dòng mà không ai hay. Nếu buộc phải bỏ dòng nào, hãy đếm và in con số đó ra.'))}

<h3>${t('Leave her sheet alone', 'Đừng đụng vào sổ của chị')}</h3>
<p>${t('She told you: "Looking is fine. Do not change anything in my sheet." So work on a copy, never open the original for writing, and put results into a file of your own. There is a technical reason as well. If a program saves an Excel file, formulas, colours and comments may disappear, and she will notice before you do.', 'Chị đã dặn: "Dò thì được. Đừng sửa vào sổ của chị." Vậy hãy làm trên bản chép, không bao giờ mở bản gốc để ghi, và để kết quả vào tệp riêng của mình. Còn có lý do kỹ thuật nữa: chương trình mà lưu đè tệp Excel thì công thức, màu và ghi chú có thể biến mất, và chị sẽ thấy trước bạn.')}</p>
${cl('info', `<p>${t(
    `<strong>More tools for spreadsheets</strong> (pandas, writing reports, schedules) belong to the ${kh('python', 'Python course')}. What you practise here is the part that no library does for you: deciding what each strange line means, and proving that nothing is missing.`,
    `<strong>Nhiều công cụ hơn cho bảng tính</strong> (pandas, ghi báo cáo, lịch chạy) nằm ở khoá ${kh('python', 'Python')}. Ở đây bạn tập phần không thư viện nào làm thay: quyết định mỗi dòng lạ nghĩa là gì, và chứng minh không thiếu dòng nào.`)}</p>`)}
${cauAnh([
    ['I only read a copy. Your file stays exactly as it is.', 'Em chỉ đọc bản chép. Tệp của chị giữ nguyên y như cũ.', 'The first sentence to any accountant', 'Câu đầu tiên với mọi kế toán'],
    ['What does this line mean to you?', 'Với chị, dòng này nghĩa là gì ạ?', 'A line that the program does not understand', 'Khi gặp dòng chương trình không hiểu'],
  ], en)}
${tap(en, t('break it on purpose', 'cố ý làm hỏng'), 25, `<p>${t('Copy the sheet to <code>thu.xlsx</code>, open it in Excel or LibreOffice and make three changes, one at a time: delete one amount, change one date to <code>17-11</code>, add 1,000 to the line "TỔNG". Call <code>doc_so(\'thu.xlsx\')</code> after each.', 'Chép tờ sổ thành <code>thu.xlsx</code>, mở bằng Excel hoặc LibreOffice và sửa ba chỗ, mỗi lần một chỗ: xoá một ô tiền, đổi một ngày thành <code>17-11</code>, cộng thêm 1.000 vào dòng "TỔNG". Sau mỗi lần gọi <code>doc_so(\'thu.xlsx\')</code>.')}</p>`,
    t('all three changes stop the program, and each message tells you where to look.', 'cả ba chỗ sửa đều làm chương trình dừng, và thông báo nào cũng chỉ cho bạn phải nhìn vào đâu.'),
    `<p>${t('The first two stop with the number of the line. The third stops with two sums that differ by 1,000. When Excel saves the file, it moves the texts to a shared list inside the archive; that is why <code>doc_xlsx.py</code> reads <code>sharedStrings.xml</code>.', 'Hai lần đầu dừng và nêu số dòng. Lần thứ ba dừng với hai tổng lệch nhau 1.000. Khi Excel lưu tệp, nó chuyển chữ sang một danh sách dùng chung trong gói; vì vậy <code>doc_xlsx.py</code> có đọc <code>sharedStrings.xml</code>.')}</p>`)}
${thuatNgu([
    [t('Control total', 'Control total (tổng kiểm)'), t('A sum calculated twice, by two different ways, that must agree', 'Một tổng được tính hai lần theo hai cách khác nhau, phải bằng nhau')],
    [t('Fail loudly', 'Fail loudly (hỏng cho to)'), t('Stop with a clear message instead of continuing with wrong data', 'Dừng với lời báo rõ ràng thay vì chạy tiếp với dữ liệu sai')],
  ], en)}
${tomTat([
    t('Adapt the program to the sheet, not Ms Tam to the program.', 'Chỉnh chương trình theo tờ sổ, đừng bắt chị Tâm theo chương trình.'),
    t('An unknown line is an error. A skipped line is counted.', 'Dòng lạ là lỗi. Dòng bị bỏ qua phải được đếm.'),
    t('Finish with a control total.', 'Luôn kết bằng tổng kiểm.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-4-lam-sach', t('3.4 cleaning without changing the original', '3.4 làm sạch mà không đụng bản gốc'))}.</p>`,
});
