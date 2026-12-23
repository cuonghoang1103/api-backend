/** 2.1 — Phân rã bài toán mơ hồ thành các bước có đầu vào, đầu ra, cách kiểm. */
import { bai, bang, bay, cauAnh, chu, fd, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';

const BUOC = {
  en: `flowchart TD
  A[1 Receive message] --> B[2 Find the order]
  B --> C[3 What does the customer want?]
  C --> D[4 Fetch the facts]
  D --> E[5 Write a draft]
  E --> F[6 Agent checks]
  F --> G[7 Send and record]`,
  vi: `flowchart TD
  A[1 Nhận lời nhắn] --> B[2 Tìm đơn]
  B --> C[3 Khách muốn gì?]
  C --> D[4 Lấy sự thật]
  D --> E[5 Soạn câu nháp]
  E --> F[6 Nhân viên kiểm]
  F --> G[7 Gửi và ghi lại]`,
};

export default bai({
  slug: 'fde-2-1-phan-ra', chuong: 2, so: '2.1',
  en: 'Break a vague request into parts you can build', vi: 'Phân rã yêu cầu mơ hồ thành phần làm được',
  moTa: 'Decomposition: steps with an input, an output and a check. The skill every FDE interview tests.|||Phân rã: các bước có đầu vào, đầu ra và cách kiểm. Kỹ năng mà buổi phỏng vấn FDE nào cũng hỏi.',
  L: (t, en) => `
<p class="lead">${t(
    '"Answer customers automatically" is too big to build, test or price. This lesson cuts it into pieces so small that each one can be checked on its own. Interviewers call this <strong>decomposition</strong>, and it is the most typical FDE interview question.',
    '"Trả lời khách tự động" thì quá to để dựng, để thử, để báo giá. Bài này cắt nó thành những miếng nhỏ tới mức miếng nào cũng kiểm riêng được. Người phỏng vấn gọi việc này là <strong>decomposition (phân rã)</strong>, và đó là câu hỏi FDE điển hình nhất.')}</p>

<h3>${t('Moving house', 'Chuyển nhà')}</h3>
<p>${t('"Move house" frightens everyone. "Pack the kitchen, book a van for Saturday at 8, tell the internet company" frightens nobody. Nothing got easier. It only became visible, and you can see which part must start today.', '"Chuyển nhà" thì ai nghe cũng ngại. "Đóng thùng đồ bếp, đặt xe 8 giờ sáng thứ Bảy, báo bên mạng" thì không ai ngại. Việc không hề dễ đi. Nó chỉ hiện ra rõ ràng, và bạn thấy phần nào phải làm ngay hôm nay.')}</p>

<h3>${t('First cut: where in the story can you act?', 'Nhát cắt đầu: can thiệp ở khúc nào của câu chuyện?')}</h3>
<p>${t('Before you improve the answer, ask whether the question had to be asked at all.', 'Trước khi làm câu trả lời tốt hơn, hãy hỏi câu hỏi đó có cần phải xảy ra không.')}</p>
${bang([t('Level', 'Tầng'), t('Idea for Co Trang', 'Ý cho Cò Trắng'), t('Evidence from Chapter 1', 'Bằng chứng ở Chương 1')], [
    [t('<strong>Prevent</strong> the problem', '<strong>Ngăn</strong> vấn đề xảy ra'), t('Replace six phones so that scans exist', 'Thay sáu điện thoại để có lượt quét'), t('{{app_cu}}% against {{app_moi}}% scans', '{{app_cu}}% so với {{app_moi}}% lượt quét')],
    [t('<strong>Answer before</strong> they ask', '<strong>Báo trước</strong> khi khách hỏi'), t('Message the shop when an order will be late', 'Nhắn cho shop khi biết đơn sẽ trễ'), t('Vy: "Write to me first"', 'Chị Vy: "Trễ thì nhắn chị trước"')],
    [t('<strong>Notice sooner</strong>', '<strong>Thấy sớm hơn</strong>'), t('A sound after five minutes, one person on duty', 'Chuông sau năm phút, mỗi giờ một bạn trực'), t('{{phut_cho_mo}} of the {{cho}} minutes are waiting', '{{phut_cho_mo}} trong {{cho}} phút là nằm chờ')],
    [t('<strong>Let them look</strong> themselves', '<strong>Để khách tự xem</strong>'), t('A tracking link in the first Zalo reply', 'Gửi link tra đơn ngay tin Zalo đầu'), t('About half ask where the parcel is. But is there a tracking page? Ask Khoa', 'Khoảng một nửa hỏi đơn ở đâu. Nhưng có trang tra đơn chưa? Hỏi anh Khoa')],
    [t('<strong>Help the agent</strong>', '<strong>Giúp nhân viên</strong>'), t('Prepare the order and a draft reply', 'Dọn sẵn thông tin đơn và câu nháp'), t('Searching is {{pct_tim}}% of the work', 'Tìm kiếm chiếm {{pct_tim}}% giờ công')],
    [t('<strong>Replace the agent</strong>', '<strong>Thay nhân viên</strong>'), t('A bot that answers alone', 'Bot tự trả lời một mình'), t('Data has something for {{pct_tl}}%; Hanh "would not dare"', 'Dữ liệu có điều để nói cho {{pct_tl}}%; chị Hạnh "không dám"')],
  ])}
<p>${t('The customer asked for the bottom row. The rows above are usually cheaper and safer. A good FDE knows all six and says so.', 'Khách hỏi đúng dòng cuối cùng. Các dòng phía trên thường rẻ hơn và an toàn hơn. FDE giỏi biết cả sáu dòng và nói ra điều đó.')}</p>

<h3>${t('Second cut: the steps of one level', 'Nhát cắt thứ hai: các bước trong một tầng')}</h3>
<p>${t('Take "help the agent" and follow one message from beginning to end.', 'Lấy tầng "giúp nhân viên" và đi theo một lời nhắn từ đầu tới cuối.')}</p>
${ve(t(BUOC.en, BUOC.vi))}
<p>${t('Then write one line for each step. The last two columns are what beginners leave out.', 'Rồi viết một dòng cho mỗi bước. Hai cột cuối là chỗ người mới hay bỏ trống.')}</p>
${bang([t('Step', 'Bước'), t('In → out', 'Vào → ra'), t('How do I check it alone?', 'Kiểm riêng bằng cách nào?'), t('If it fails', 'Nếu hỏng')], [
    [t('2 Find the order', '2 Tìm đơn'), t('text, phone → order code or nothing', 'lời nhắn, số điện thoại → mã đơn hoặc không có'), t('{{noi_sau}} of {{phieu}} found (lesson 1.6)', 'tìm ra {{noi_sau}} trên {{phieu}} (bài 1.6)'), t('Ask the customer for the code', 'Hỏi khách xin mã')],
    [t('3 What do they want?', '3 Khách muốn gì?'), t('text → one of 7 labels', 'lời nhắn → một trong 7 nhãn'), t('Your 50 labelled tickets', '50 phiếu bạn đã gán nhãn'), t('Label "other", goes to a person', 'Nhãn "khác", chuyển cho người')],
    [t('4 Fetch the facts', '4 Lấy sự thật'), t('code → status, last scan, promised date', 'mã đơn → trạng thái, lượt quét cuối, ngày hẹn'), t('Compare 20 orders with the software', 'So 20 đơn với phần mềm'), t('Say "no scan today"', 'Nói "hôm nay chưa có lượt quét"')],
    [t('5 Write a draft', '5 Soạn câu nháp'), t('label, facts → two sentences', 'nhãn, sự thật → hai câu'), t('Agents mark drafts as fine or not', 'Nhân viên đánh dấu nháp dùng được hay không'), t('Agent writes by hand, as today', 'Nhân viên tự viết, như hôm nay')],
    [t('6 Agent checks', '6 Nhân viên kiểm'), t('draft → send, edit or reject', 'câu nháp → gửi, sửa hoặc bỏ'), t('Count edits and rejections', 'Đếm số lần sửa và bỏ'), t('Nothing is sent', 'Không có gì được gửi')],
  ])}
<p>${t('Look at the right column: at every step the worst case is what happens today. That property is worth more than any clever model.', 'Nhìn cột bên phải: ở bước nào, trường hợp tệ nhất cũng chỉ bằng hôm nay. Tính chất đó đáng giá hơn mọi mô hình thông minh.')}</p>

<h3>${t('Three tests for a good piece', 'Ba phép thử cho một miếng cắt tốt')}</h3>
<ol>
<li>${t('<strong>You can check it without the others.</strong> Step 2 works on a plain list of messages, with no AI running.', '<strong>Kiểm được mà không cần các miếng khác.</strong> Bước 2 chạy trên một danh sách lời nhắn, không cần AI nào.')}</li>
<li>${t('<strong>It is useful even if the project stops tomorrow.</strong> Finding order codes already saves searching.', '<strong>Vẫn có ích nếu mai dự án dừng.</strong> Riêng việc tìm ra mã đơn đã đỡ công tra cứu.')}</li>
<li>${t('<strong>Someone can finish it in a few days.</strong> "Understand customers" fails this test.', '<strong>Một người làm xong trong vài ngày.</strong> "Hiểu khách hàng" thì trượt phép thử này.')}</li>
</ol>
<p>${t('Then choose the order. Start with the step that is <strong>most uncertain and least expensive to try</strong>. Here that was the data check, which is why it came before any code.', 'Rồi chọn thứ tự. Bắt đầu từ bước <strong>bấp bênh nhất mà thử lại rẻ nhất</strong>. Ở đây đó là phép kiểm dữ liệu, nên nó đứng trước mọi dòng code.')}</p>
${bay(t('Trap — cutting by technology.', 'Bẫy — cắt theo công nghệ.'), t(
    '"Front end, back end, database, AI" is a list of tools. None of the four helps Linh when finished alone. Cut along the path of one ticket instead, so that every piece ends with something she can see.',
    '"Front end, back end, CSDL, AI" là danh sách đồ nghề. Làm xong riêng một thứ trong bốn thứ đó thì Linh chẳng được gì. Hãy cắt dọc theo đường đi của một phiếu, để xong mỗi miếng Linh đều thấy được một thứ.'))}

<h3>${t('In the interview', 'Trong buổi phỏng vấn')}</h3>
<p>${t('You get one vague sentence and 45 minutes. This order works:', 'Bạn nhận một câu mơ hồ và 45 phút. Thứ tự sau dùng được:')}</p>
${chu(t(` 5 min  Ask: who has the problem, how often, what happens today, what is "good"?
 5 min  Say the goal back in one sentence, with a number
10 min  Draw the path of one case; mark where time or money is lost
10 min  Cut into steps: input, output, check, failure
 5 min  Choose the first version and say what you leave out
 5 min  Name the biggest risk and how you would test it cheaply
 5 min  Questions`, ` 5 phút  Hỏi: ai gặp vấn đề, bao lâu một lần, hôm nay làm sao, thế nào là "tốt"?
 5 phút  Nhắc lại mục tiêu trong một câu, có con số
10 phút  Vẽ đường đi của một ca; đánh dấu chỗ mất thời gian hay mất tiền
10 phút  Cắt thành bước: vào, ra, cách kiểm, khi hỏng
 5 phút  Chọn bản đầu tiên và nói rõ bỏ lại những gì
 5 phút  Nêu rủi ro lớn nhất và cách thử rẻ nhất
 5 phút  Hỏi đáp`))}
<p>${t('Think aloud. The interviewer is looking for the questions you ask, not for one correct picture.', 'Hãy nghĩ thành tiếng. Người phỏng vấn nhìn vào câu bạn hỏi, chứ không chờ một hình vẽ đúng duy nhất.')}</p>
${cauAnh([
    ['Let me check that I understand the goal.', 'Để em nhắc lại xem đã hiểu đúng mục tiêu chưa.', 'Before you draw anything', 'Trước khi vẽ bất cứ gì'],
    ['I would start with the riskiest assumption.', 'Em sẽ bắt đầu từ giả định rủi ro nhất.', 'Explaining your order', 'Giải thích thứ tự làm'],
    ['For version one, I would leave this out.', 'Ở bản đầu tiên, em sẽ chưa làm phần này.', 'Choosing', 'Khi chọn phạm vi'],
  ], en)}
${tap(en, t('a school library', 'thư viện trường'), 45, `<p>${t('"Students do not return books. We want an AI that solves this." Set a timer to 45 minutes and follow the plan above. Ask CuongMini to play the librarian and to answer only what you ask.', '"Sinh viên không trả sách. Bên chị muốn có AI giải quyết việc này." Đặt giờ 45 phút và đi theo kế hoạch trên. Nhờ CuongMini đóng vai thủ thư, chỉ trả lời đúng điều bạn hỏi.')}</p>`,
    t('your table has at least five steps, and every step has a check and a failure case.', 'bảng của bạn có ít nhất năm bước, bước nào cũng có cách kiểm và trường hợp hỏng.'),
    `<p>${t('Questions worth asking: how many books, late by how many days, which books, how do students learn that a book is due? Levels: <em>prevent</em> (longer loans outside exam weeks), <em>tell first</em> (a message two days before), <em>let them look</em> (a page with my loans), <em>help staff</em> (a morning list of late books with phone numbers), <em>replace</em> (a bot that chases students). First version: a daily message two days before the date. Steps: read loans due in two days → find the contact → fill in a sentence → send → record. Not one of them needs AI. Biggest risk: the phone numbers are out of date. Cheap test: send 20 messages by hand and count the replies.',
      'Câu nên hỏi: bao nhiêu cuốn, trễ mấy ngày, sách nào, sinh viên biết hạn trả bằng cách nào? Các tầng: <em>ngăn</em> (cho mượn lâu hơn ngoài mùa thi), <em>báo trước</em> (nhắn trước hai ngày), <em>tự xem</em> (trang sách tôi đang mượn), <em>giúp nhân viên</em> (mỗi sáng có danh sách sách trễ kèm số điện thoại), <em>thay thế</em> (bot đi đòi sách). Bản đầu: mỗi ngày nhắn cho người sắp tới hạn hai ngày. Các bước: đọc phiếu mượn sắp tới hạn → tìm liên lạc → điền câu mẫu → gửi → ghi lại. Không bước nào cần AI. Rủi ro lớn nhất: số điện thoại đã cũ. Cách thử rẻ: nhắn tay 20 tin rồi đếm số người trả lời.')}</p>`)}
${thuatNgu([
    ['Decomposition', t('Cutting a problem into parts that can be solved and checked separately', 'Cắt bài toán thành phần có thể giải và kiểm riêng')], [t('Assumption', 'Assumption (giả định)'), t('Something you treat as true without having checked it', 'Điều bạn coi là đúng dù chưa kiểm')],
  ], en)}
${tomTat([
    t('First ask where in the story to act: prevent, tell first, let them look, help, replace.', 'Trước hết hỏi nên can thiệp ở khúc nào: ngăn, báo trước, để tự xem, giúp, thay.'),
    t('Each step has an input, an output, a check and a safe failure.', 'Mỗi bước có đầu vào, đầu ra, cách kiểm, và cách hỏng an toàn.'),
    t('Try the riskiest cheap thing first.', 'Thử trước thứ rủi ro nhất mà rẻ nhất.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-2-chon-cong-cu', t('2.2 rule, query, AI or person?', '2.2 luật, truy vấn, AI hay con người?'))}</p>`,
});
