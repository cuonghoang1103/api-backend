/** 0.5 — Gặp khách: tải bộ dữ liệu, chạy hoi.py, nhìn thấy sự bừa bộn. Kết quả chạy thật từ _ma.mjs. */
import { bai, bang, bash, bay, cl, da, fd, ra, sql, tap, TAI, tomTat, thuatNgu } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-0-5-gap-khach', chuong: 0, so: '0.5',
  en: 'Meet your customer: Co Trang Delivery', vi: 'Gặp khách của bạn: Chuyển phát Cò Trắng',
  moTa: 'Download the customer folder, run your first read-only queries, and see what real business data looks like.|||Tải thư mục của khách, chạy những truy vấn chỉ đọc đầu tiên, và thấy dữ liệu doanh nghiệp thật trông ra sao.',
  L: (t, en) => `
<p class="lead">${t(
    'In 30 minutes you will have the customer’s files on your machine and your first surprise. You need Python 3.9 or newer, nothing else.',
    'Trong 30 phút, bạn sẽ có hồ sơ của khách trên máy và gặp bất ngờ đầu tiên. Bạn chỉ cần Python 3.9 trở lên, không cần gì khác.')}</p>

<h3>${t('Step 1: get the folder', 'Bước 1: lấy thư mục')}</h3>
<p>📦 <a href="${TAI}" download>fde-co-trang-v1.zip</a> ${t('(1.1 MB)', '(1,1 MB)')}. ${t('Unpack it. You get a folder called', 'Giải nén ra, bạn có thư mục')} <code>khach-co-trang</code>.</p>
${bang([t('File', 'Tệp'), t('What it is', 'Là gì')], [
    ['<code>email-mo-dau.md</code>', t('The first email from Dung, head of operations', 'Email đầu tiên của anh Dũng, giám đốc vận hành')],
    ['<code>phong-van/</code>', t('Notes from six conversations. Read them in Chapter 1, not yet', 'Ghi chép sáu cuộc nói chuyện. Tới Chương 1 hãy đọc, khoan mở')],
    ['<code>cotrang.db</code>', t('A copy of the order system, 2–28 November 2026', 'Bản sao hệ thống đơn hàng, 2–28/11/2026')],
    ['<code>quan-sat-linh.csv</code>', t('40 tickets timed with a stopwatch', '40 phiếu được bấm giờ')],
    ['<code>so-cod-tuan-47.xlsx</code>', t('The accountant’s Excel sheet', 'Sổ Excel của kế toán')],
    ['<code>hoi.py</code>', t('A small tool that asks the database questions', 'Công cụ nhỏ để hỏi CSDL')],
  ])}
${cl('info', `<p>${t('The company, the people and the phone numbers are invented. Nothing here belongs to a real person.', 'Công ty, con người và số điện thoại đều bịa ra. Không có gì ở đây là của người thật.')}</p>`)}

<h3>${t('Step 2: ask the first question', 'Bước 2: hỏi câu đầu tiên')}</h3>
<p>${t('Open a terminal in that folder. On Windows, type <code>py</code> instead of <code>python3</code>.', 'Mở terminal trong thư mục đó. Trên Windows, gõ <code>py</code> thay cho <code>python3</code>.')}</p>
${bash('python3 hoi.py "SELECT channel, COUNT(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC"')}
${ra(OUT.kenh)}
<p>${t(
    'Read it aloud: "From the table of tickets, count the rows for each channel, biggest first." Most customers write on Zalo, the most used chat app in Vietnam. Email is only third. A chatbot on the website would miss nearly everybody.',
    'Đọc thành lời: "Từ bảng phiếu, đếm số dòng theo từng kênh, nhiều nhất lên trước." Phần lớn khách nhắn Zalo. Email chỉ đứng thứ ba. Một chatbot đặt trên trang web sẽ bỏ lỡ gần hết mọi người.')}</p>

<h3>${t('Step 3: try to break it', 'Bước 3: thử phá nó')}</h3>
${bash('python3 hoi.py "DELETE FROM tickets"')}
${ra(OUT.xoa)}
<p>${t(
    'The tool opens the file <strong>read-only</strong>. Your first rule at any customer: you cannot damage what you cannot write to. Khoa from IT will remember that you asked for read-only access yourself.',
    'Công cụ mở tệp ở chế độ <strong>chỉ đọc</strong>. Luật đầu tiên ở mọi khách: thứ gì bạn không ghi được thì bạn không làm hỏng được. Anh Khoa bên IT sẽ nhớ rằng chính bạn đã tự xin quyền chỉ đọc.')}</p>

<h3>${t('Step 4: see how big it is', 'Bước 4: xem nó lớn cỡ nào')}</h3>
<p>${t('For longer questions, save the SQL in a file and pass the file name.', 'Câu hỏi dài thì lưu SQL vào tệp rồi đưa tên tệp cho công cụ.')} <code>dem-dong.sql</code>:</p>
${sql(CODE['c05-dem-dong.sql'])}
${bash('python3 hoi.py dem-dong.sql')}
${ra(OUT['c05-dem-dong.sql'])}
${bang([t('Table', 'Bảng'), t('One row is', 'Mỗi dòng là')], [
    ['<code>customers</code>', t('a shop that sends parcels', 'một cửa hàng gửi hàng')], ['<code>drivers</code>', t('a driver, with depot and app version', 'một tài xế, có kho và phiên bản app')],
    ['<code>orders</code>', t('a parcel', 'một đơn hàng')], ['<code>scan_events</code>', t('one scan of a parcel, with the time', 'một lần quét mã đơn, có giờ')], ['<code>tickets</code>', t('one message or call from a customer', 'một tin nhắn hoặc cuộc gọi của khách')],
  ])}

<h3>${t('Step 5: the first surprise', 'Bước 5: bất ngờ đầu tiên')}</h3>
<p>${t('An order should have a handful of statuses. How many are there?', 'Một đơn hàng đáng lẽ chỉ có vài trạng thái. Ở đây có bao nhiêu?')}</p>
${sql(CODE['c05-trang-thai.sql'])}
${ra(OUT['c05-trang-thai.sql'])}
<p>${t(
    'Eighteen spellings for four situations. <code>DELIVERED</code>, <code>Đã giao</code>, <code>da giao</code>, <code>DA GIAO</code>, <code>Giao xong</code> and <code>delivered</code> all mean "delivered". Count only the first and you miss 2,511 delivered parcels.',
    'Mười tám cách viết cho bốn tình huống. <code>DELIVERED</code>, <code>Đã giao</code>, <code>da giao</code>, <code>DA GIAO</code>, <code>Giao xong</code> và <code>delivered</code> đều là "đã giao". Nếu chỉ đếm cách viết đầu, bạn bỏ sót 2.511 đơn đã giao.')}</p>
<p>${t('Dates and money are no better:', 'Ngày tháng và tiền cũng vậy:')}</p>
${sql(CODE['c05-ngay.sql'])}
${ra(OUT['c05-ngay.sql'])}
<p>${t(
    'Two date formats and two ways to write money in the same column. Sort by <code>created_at</code> as text and <code>02/11/2026</code> comes before every <code>2026-…</code>. Nobody did this on purpose. An old app, a new app and people typing by hand have shared one table for years.',
    'Cùng một cột mà có hai kiểu ngày và hai cách ghi tiền. Sắp xếp theo <code>created_at</code> dạng chữ thì <code>02/11/2026</code> đứng trước mọi dòng <code>2026-…</code>. Không ai cố ý cả. App cũ, app mới và người gõ tay dùng chung một bảng suốt nhiều năm.')}</p>
${bay(t('Trap — laughing at the customer’s data.', 'Bẫy — cười dữ liệu của khách.'), t(
    'The person who typed <code>da giao</code> may be sitting next to you, and that data has kept the company running. Say "I see several spellings, which one should I trust?" and you gain an ally.',
    'Người đã gõ <code>da giao</code> có thể đang ngồi ngay cạnh bạn, và chính dữ liệu đó đã nuôi công ty chạy tới giờ. Hãy hỏi "Em thấy có mấy cách viết, em nên tin cách nào ạ?", bạn sẽ có thêm một đồng minh.'))}

<h3>${t('Step 6: open a project folder', 'Bước 6: mở thư mục dự án')}</h3>
<p>${t('Everything you produce in this course goes here. Keep it outside the customer’s folder.', 'Mọi thứ bạn làm ra trong khoá nằm ở đây. Để nó ngoài thư mục của khách.')}</p>
${bash(`mkdir -p du-an-co-trang/khao-sat du-an-co-trang/pham-vi
cd du-an-co-trang
git init`)}
<p>${t(
    '<strong>Never commit the customer’s data.</strong> With a real customer, that folder holds names, phone numbers and money. One <code>git push</code> to a public repository is a data leak, and deleting the file later does not remove it from the history.',
    '<strong>Đừng bao giờ commit dữ liệu của khách.</strong> Ở khách thật, thư mục đó chứa tên, số điện thoại và tiền bạc. Một lần <code>git push</code> lên kho công khai là lộ dữ liệu, và xoá tệp sau đó cũng không xoá được khỏi lịch sử.')}</p>

${tap(en, t('three questions of your own', 'ba câu hỏi của riêng bạn'), 20, `<ol>
<li>${t('How many drivers does each depot have?', 'Mỗi kho có bao nhiêu tài xế?')}</li>
<li>${t('Which support agent has the most tickets?', 'Nhân viên nào nhận nhiều phiếu nhất?')}</li>
<li>${t('Read ten random messages. What do people ask?', 'Đọc mười lời nhắn ngẫu nhiên. Người ta hỏi gì?')}</li>
</ol>`, t('you have run all three and written one sentence about what surprised you.', 'bạn đã chạy cả ba câu và viết một câu về điều làm mình bất ngờ.'),
    `${sql(`SELECT depot, COUNT(*) AS n FROM drivers GROUP BY depot;
SELECT agent, COUNT(*) AS n FROM tickets GROUP BY agent ORDER BY n DESC;
SELECT body FROM tickets ORDER BY RANDOM() LIMIT 10;`)}
<p>${t('Run them one at a time. You will see spelling without accents, "ko" for "không", and questions without an order code. A program has to live with all of that.', 'Chạy từng câu một. Bạn sẽ thấy chữ không dấu, "ko", và câu hỏi không kèm mã đơn. Chương trình phải sống chung với tất cả những thứ đó.')}</p>`)}
${thuatNgu([
    ['SELECT … FROM', t('Which columns, from which table', 'Lấy cột nào, từ bảng nào')], ['GROUP BY', t('Put equal values together, usually to count them', 'Gom các giá trị giống nhau lại, thường để đếm')],
    ['SQLite', t('A database in one file; no server needed', 'CSDL gói trong một tệp, không cần máy chủ')], ['Read-only', t('You can look, you cannot change', 'Xem được, không sửa được')],
  ], en)}
${tomTat([
    t('Ask for read-only access first.', 'Xin quyền chỉ đọc trước tiên.'),
    t('Count the different values in a column before you trust it.', 'Đếm các giá trị khác nhau trong một cột rồi hãy tin cột đó.'),
    t('Customer data never goes into your repository.', 'Dữ liệu của khách không bao giờ vào kho code của bạn.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-1-truoc-khi-gap', t('Chapter 1: before the first meeting', 'Chương 1: trước buổi gặp đầu tiên'))}.</p>`,
});
