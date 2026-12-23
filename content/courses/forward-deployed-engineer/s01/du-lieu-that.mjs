/** 1.6 — Dữ liệu cần để trả lời có thật trong hệ thống không? Kết quả chạy thật từ _ma.mjs. */
import { bai, bang, bash, bay, cauAnh, cl, fd, py, ra, sql, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-1-6-du-lieu-co-that-khong', chuong: 1, so: '1.6',
  en: 'Is the data really there?', vi: 'Dữ liệu có thật không?',
  moTa: 'Before you promise an answer to every question, check how many questions the system can answer at all.|||Trước khi hứa trả lời mọi câu hỏi, hãy kiểm xem hệ thống trả lời nổi bao nhiêu câu.',
  L: (t, en) => `
<p class="lead">${t(
    'An assistant can only answer from data that exists. "It is in the system" is a hope until you have counted. This check takes one hour, and it is the one most often skipped.',
    'Trợ lý chỉ trả lời được từ dữ liệu có thật. "Có trong hệ thống hết" chỉ là hy vọng cho tới khi bạn đếm. Phép kiểm này mất một giờ, và là bước hay bị bỏ qua nhất.')}</p>

<h3>${t('Before you cook', 'Trước khi nấu')}</h3>
<p>${t('You promise your friends a hotpot. A good cook opens the fridge first and does not read the recipe aloud. The recipe is your AI model. The fridge is the customer’s database.', 'Bạn hứa đãi bạn bè một nồi lẩu. Người nấu giỏi mở tủ lạnh trước, chứ không đọc to công thức. Công thức là mô hình AI. Tủ lạnh là CSDL của khách.')}</p>

<h3>${t('Four checks for every question', 'Bốn phép kiểm cho mỗi câu hỏi')}</h3>
<p>${t('Take the question customers ask most: "Where is my order?" To answer it, you need four things in a row.', 'Lấy câu khách hỏi nhiều nhất: "Đơn của tôi ở đâu?" Muốn trả lời, bạn cần đủ bốn thứ nối tiếp nhau.')}</p>
${ve(t(`flowchart LR
  A[Which order?] --> B[Is it in the table?]
  B --> C[Is there a scan?]
  C --> D[Is the scan fresh?]
  D --> E([Now we can answer])`, `flowchart LR
  A[Đơn nào?] --> B[Có trong bảng không?]
  B --> C[Có lượt quét không?]
  C --> D[Lượt quét còn mới không?]
  D --> E([Giờ mới trả lời được])`))}
<p>${t('Each arrow loses some tickets. We count what is left at the end.', 'Qua mỗi mũi tên lại rơi mất vài phiếu. Ta đếm xem cuối cùng còn bao nhiêu.')}</p>

<h3>${t('Check 1: which order?', 'Kiểm 1: đơn nào?')}</h3>
${sql(CODE['c16-ma-don.sql'])}
${ra(OUT['c16-ma-don.sql'])}
<p>${t(
    '560 of 1,296 tickets have an empty order field. But in 259 of those the customer did write the code, inside the message: "Đơn CT111306 …". The agent read it, used it, and never copied it into the field. A few lines of ordinary Python get most of it back. Save them as <code>ghep_ma.py</code>:',
    '560 trên 1.296 phiếu để trống ô mã đơn. Nhưng trong 259 phiếu đó, khách có ghi mã ngay trong lời nhắn: "Đơn CT111306 …". Nhân viên đã đọc, đã dùng, mà không chép vào ô. Vài dòng Python bình thường lấy lại được phần lớn. Lưu thành <code>ghep_ma.py</code>:')}</p>
${py(CODE['ghep_ma.py'])}
${bash('python3 ghep_ma.py')}
${ra(OUT['ghep_ma.py'])}
<p>${t(
    'The pattern <code>CT[\\s-]*(\\d{6})</code> means: the letters CT, then any spaces or dashes, then six digits. The function accepts a code only if it exists in the <code>orders</code> table. From 55% to 77% with no AI at all, and it costs nothing per ticket.',
    'Mẫu <code>CT[\\s-]*(\\d{6})</code> nghĩa là: chữ CT, rồi dấu cách hay gạch ngang tuỳ ý, rồi sáu chữ số. Hàm chỉ nhận mã khi mã đó có thật trong bảng <code>orders</code>. Từ 55% lên 77% mà không cần AI, và mỗi phiếu không tốn đồng nào.')}${en ? ' (The program prints: matched by the code field; matched when the message is read too.)' : ''}</p>

<h3>${t('Check 2: is there a scan?', 'Kiểm 2: có lượt quét không?')}</h3>
<p>${t('Khoa: "Drivers scan at every step." Linh: "The East depot is often empty." The table decides. We count the orders that have a scan "out for delivery", without the cancelled ones.', 'Anh Khoa: "Bước nào tài xế cũng quét." Linh: "Kho Đông hay trống." Để bảng phân xử. Ta đếm những đơn có lượt quét "đang đi giao", bỏ các đơn đã huỷ.')}</p>
${sql(CODE['c16-quet.sql'])}
${ra(OUT['c16-quet.sql'])}
<p>${t('Both were telling the truth about what they see. The North and South are at 90% and 89%, the East at 48%. Why the East? Split by driver app version:', 'Cả hai đều nói thật về điều mình thấy. Kho Bắc 90%, kho Nam 89%, kho Đông 48%. Vì sao lại là kho Đông? Tách theo phiên bản app của tài xế:')}</p>
${sql(CODE['c16-app.sql'])}
${ra(OUT['c16-app.sql'])}
<p>${t(
    'The three East drivers with app 2.3 scan as well as everybody else: 85.5%. The six with app 1.4 are at 28%. This is not a careless depot. It is <strong>six old phones</strong> on which the scan screen freezes, exactly as Khoa said when asked a second time.',
    'Ba tài xế kho Đông dùng app 2.3 quét tốt như mọi người: 85,5%. Sáu tài xế dùng app 1.4 chỉ 28%. Đây không phải một kho cẩu thả. Đây là <strong>sáu cái điện thoại cũ</strong> bị treo ở màn hình quét, đúng như anh Khoa kể khi được hỏi lần thứ hai.')}</p>
${cl('ok', `<p>${t(
    '<strong>This is what an FDE is paid for.</strong> The customer asked for AI. The study says: replace six phones, and the question customers ask most becomes answerable at the East depot, with or without AI. You will put that first in your report.',
    '<strong>Khách trả tiền cho FDE chính vì những điều thế này.</strong> Khách hỏi mua AI. Kết quả khảo sát nói: thay sáu cái điện thoại, và câu hỏi khách hay hỏi nhất sẽ trả lời được ở kho Đông, có AI hay không cũng vậy. Bạn sẽ ghi điều đó lên đầu báo cáo.')}</p>`)}

<h3>${t('Checks 3 and 4: at the moment the customer asks', 'Kiểm 3 và 4: đúng lúc khách hỏi')}</h3>
<p>${t('A scan that arrives two hours after the question does not help. So we look only at scans before <code>opened_at</code>, and call one fresh if it is at most 24 hours old. Which tickets ask about a late order? For now we use the five spellings the agents typed.', 'Lượt quét tới sau câu hỏi hai tiếng thì không giúp gì. Vì vậy ta chỉ xét lượt quét trước <code>opened_at</code>, và coi là còn mới nếu chưa quá 24 giờ. Phiếu nào hỏi về đơn trễ? Tạm thời ta dùng năm cách viết mà nhân viên đã gõ.')}</p>
${sql(CODE['c16-tra-loi-duoc.sql'])}
${ra(OUT['c16-tra-loi-duoc.sql'])}
<p>${t('126 of 338, or 37%, can be answered from the system. Now the same check, but with the codes found in the messages:', '126 trên 338, tức 37%, trả lời được từ hệ thống. Giờ kiểm lại y như vậy, nhưng dùng cả mã tìm được trong lời nhắn:')}</p>
${py(CODE['tra_loi_duoc.py'])}
${ra(OUT['tra_loi_duoc.py'])}
<p>${t(
    'About <strong>half</strong>. This is the ceiling for any assistant today, however clever. For the other half the honest answer is "I will ask the driver". An assistant that answers 100% of these questions is inventing half of them, and Vy told us what an invented answer does to her.',
    'Khoảng <strong>một nửa</strong>. Đây là mức trần cho mọi trợ lý lúc này, dù thông minh tới đâu. Với nửa còn lại, câu trả lời trung thực là "để em hỏi tài xế". Trợ lý nào trả lời đủ 100% các câu này là đang bịa một nửa, và chị Vy đã kể câu trả lời bịa khiến chị ra sao.')}</p>
${bay(t('Trap — testing on the clean example.', 'Bẫy — thử trên ví dụ sạch.'), t(
    'A demo with one North-depot order works beautifully. Then Monday comes, and every second question gets a wrong answer. Always take your test cases from real tickets, chosen at random, including the ugly ones.',
    'Demo bằng một đơn kho Bắc thì chạy rất đẹp. Rồi thứ Hai tới, cứ hai câu lại có một câu trả lời sai. Luôn lấy ca thử từ phiếu thật, chọn ngẫu nhiên, gồm cả những phiếu xấu xí.'))}

<h3>${t('The data table for your report', 'Bảng dữ liệu cho báo cáo')}</h3>
${bang([t('To answer this', 'Muốn trả lời'), t('We need', 'Cần có'), t('Is it there?', 'Có không?'), t('What to do', 'Làm gì')], [
    [t('Where is my order?', 'Đơn của tôi ở đâu?'), t('Code, fresh scan', 'Mã đơn, lượt quét mới'), t('About 51%', 'Chừng 51%'), t('Read codes from messages; replace six phones', 'Đọc mã từ lời nhắn; thay sáu điện thoại')],
    [t('Where is my money?', 'Tiền thu hộ đâu?'), t('Tam’s sheet', 'Sổ của chị Tâm'), t('In Excel, differs from the system', 'Nằm ở Excel, lệch với hệ thống'), t('Leave it to people for now', 'Tạm để người xử lý')],
    [t('How much to District 7?', 'Giao đi Quận 7 bao nhiêu?'), t('Price list', 'Bảng giá'), t('Only as a picture on Linh’s phone', 'Chỉ có tấm ảnh trong máy Linh'), t('Type it into a table once', 'Gõ thành bảng một lần')],
    [t('Change the address', 'Đổi địa chỉ'), t('Permission to write', 'Quyền ghi'), t('We have read-only', 'Mình chỉ có quyền đọc'), t('Agent does it; the assistant prepares it', 'Nhân viên làm; trợ lý soạn sẵn')],
  ])}
<h3>${t('Do we even have the right to use it?', 'Mình có được phép dùng dữ liệu này không?')}</h3>
<p>${t('Data can exist and still be off limits. Phone numbers and addresses are personal data. Before anything goes to an AI provider, ask three things: may it leave the company, can the names be removed first, and who signs for it? Chapter 11 covers Vietnamese law. For now, write the question into your report.', 'Dữ liệu có mà vẫn có thể không được dùng. Số điện thoại và địa chỉ là dữ liệu cá nhân. Trước khi gửi bất cứ gì cho nhà cung cấp AI, hãy hỏi ba điều: có được đưa ra khỏi công ty không, bỏ tên trước được không, và ai ký cho phép? Chương 11 nói về luật Việt Nam. Lúc này, hãy ghi câu hỏi đó vào báo cáo.')}</p>
${cauAnh([
    ['The data covers about half of these questions today.', 'Hiện dữ liệu trả lời được chừng một nửa số câu hỏi này.', 'Setting expectations with a number', 'Đặt kỳ vọng bằng con số'],
    ['For the rest, the honest answer is "let me check".', 'Phần còn lại, câu trả lời trung thực là "để em kiểm".', 'Explaining why the assistant says "I don’t know"', 'Giải thích vì sao trợ lý nói "không biết"'],
  ], en)}
${tap(en, t('what would six phones change?', 'thay sáu điện thoại thì được gì?'), 25, `<p>${t('Suppose the six drivers with app 1.4 scan as well as their three colleagues. How many more East orders would have a scan "out for delivery"? Then name one thing this number does not tell you.', 'Giả sử sáu tài xế dùng app 1.4 quét tốt như ba đồng nghiệp. Sẽ có thêm bao nhiêu đơn kho Đông có lượt quét "đang đi giao"? Sau đó nói ra một điều mà con số này không cho bạn biết.')}</p>`,
    t('you wrote down the calculation, the number, and one doubt.', 'bạn ghi được phép tính, con số, và một điều còn nghi.'),
    `<p>${t('1,335 × (85.5% − 28.0%)', '1.335 × (85,5% − 28,0%)')} ≈ <strong>768</strong> ${t('more orders in 24 days, about 32 a day. It does not tell you whether the phones are the only reason. Try it with one new phone for a week before anybody buys six.', 'đơn nữa trong 24 ngày, chừng 32 đơn một ngày. Con số không cho biết điện thoại có phải lý do duy nhất không. Hãy thử một máy mới trong một tuần rồi hẵng mua sáu.')}</p>`)}
${thuatNgu([
    ['Coverage', t('The share of cases the data can answer', 'Phần trường hợp mà dữ liệu trả lời được')], [t('Regular expression', 'Regular expression (biểu thức chính quy)'), t('A pattern for finding text, such as "CT and six digits"', 'Mẫu để tìm chữ, ví dụ "CT và sáu chữ số"')],
    ['<code>LEFT JOIN</code>', t('Keeps every ticket, also those without a matching order', 'Giữ lại mọi phiếu, kể cả phiếu không nối được với đơn nào')],
  ], en)}
${tomTat([
    t('Check the chain for each question: identified, stored, recorded, fresh.', 'Kiểm cả chuỗi cho từng câu hỏi: nhận ra được, có lưu, có ghi nhận, còn mới.'),
    t('Coverage is the ceiling for every assistant.', 'Phần dữ liệu phủ được là mức trần của mọi trợ lý.'),
    t('The cheapest fix may be a phone and not a model.', 'Cách sửa rẻ nhất có thể là cái điện thoại, không phải mô hình.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-7-lab-bao-cao-khao-sat', t('Lab 1: the discovery report', 'Lab 1: báo cáo khảo sát'))}.</p>`,
});
