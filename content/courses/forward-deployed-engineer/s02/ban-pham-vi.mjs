/** 2.5 — Bản phạm vi hai trang, mẫu đầy đủ cho Cò Trắng, và cách trả lời yêu cầu thêm. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

const MAU = {
  en: `CO TRANG DELIVERY: REPLY ASSISTANT, VERSION 1                      1 December 2026

1. PROBLEM
   Customers wait 36.7 minutes for a first reply (tickets 2-28 Nov). About half of
   the 54 tickets a day ask where a parcel is. Agents spend 43% of the time per
   ticket searching (stopwatch, 40 tickets).

2. GOAL
   First reply to "where is my order" in under 10 minutes, on average, in week 8.

3. WHAT WE DO
   a. Find the order code in the message, or by phone number.
   b. Show the agent: status, last scan, promised date.
   c. Suggest a two-sentence reply. The agent sends, edits or rejects it.
   d. Count these decisions and report them every Friday.

4. WHAT WE DO NOT DO IN VERSION 1
   - No message goes out without an agent.
   - No answers about cash on delivery, damage or compensation.
   - No changes in the order system: we only read.
   - No Facebook and no phone calls. Zalo and email only.

5. WHAT WE NEED FROM CO TRANG
   Khoa     read-only account                        by 4 December
   Hanh     20 good example replies, 30 min a week   by 4 December
   Dung     decision on six phones for the East depot  by 8 December

6. SUCCESS AND STOP
   Result      under 10 minutes (today 36.7)
   Watch       second questions not above 81 a month; wrong facts at most 1 in 100
   Quality     70 of 100 drafts sent unchanged
   Stop        Hanh may switch it off at any time. Under 40 of 100 after four weeks:
               we stop and keep what is useful.

7. TIME AND PRICE
   Three steps, each ends with something agents can use:
   week 1-2 order facts on one screen | week 3-5 drafts | week 6-8 measure, improve
   Price: <amount>, one third after each step.

8. CHANGES
   New wishes are welcome. We write each one down, say what it costs in days, and
   you decide what moves out in exchange.

   Signed: ____________________ (Dung)        ____________________ (you)`,
  vi: `CHUYỂN PHÁT CÒ TRẮNG: TRỢ LÝ SOẠN TRẢ LỜI, BẢN 1                        1/12/2026

1. VẤN ĐỀ
   Khách chờ 36,7 phút mới có câu trả lời đầu tiên (phiếu 2-28/11). Khoảng một nửa
   trong 54 phiếu mỗi ngày hỏi đơn ở đâu. Nhân viên mất 43% thời gian mỗi phiếu để
   tìm kiếm (bấm giờ, 40 phiếu).

2. MỤC TIÊU
   Ở tuần thứ 8, phiếu "đơn ở đâu" có câu trả lời đầu tiên trung bình dưới 10 phút.

3. BÊN EM LÀM
   a. Tìm mã đơn trong lời nhắn, hoặc theo số điện thoại.
   b. Hiện cho nhân viên: trạng thái, lượt quét cuối, ngày hẹn.
   c. Gợi ý câu trả lời hai câu. Nhân viên gửi, sửa hoặc bỏ.
   d. Đếm các quyết định đó và báo cáo mỗi thứ Sáu.

4. BẢN 1 KHÔNG LÀM
   - Không tin nào được gửi mà không qua nhân viên.
   - Không trả lời về tiền thu hộ, hàng hư, đền bù.
   - Không sửa gì trong phần mềm đơn hàng: chỉ đọc.
   - Chưa có Facebook và điện thoại. Chỉ Zalo và email.

5. CẦN TỪ CÒ TRẮNG
   Anh Khoa   tài khoản chỉ đọc                          trước 4/12
   Chị Hạnh   20 câu trả lời mẫu tốt, 30 phút mỗi tuần   trước 4/12
   Anh Dũng   quyết việc thay sáu điện thoại kho Đông    trước 8/12

6. THÀNH CÔNG VÀ DỪNG
   Kết quả       dưới 10 phút (hôm nay 36,7)
   Canh chừng    hỏi lại không quá 81 lần một tháng; sai sự thật nhiều nhất 1 trên 100
   Chất lượng    70 trên 100 câu nháp gửi đi không phải sửa
   Dừng          Chị Hạnh được tắt bất cứ lúc nào. Sau bốn tuần dưới 40 trên 100:
                 bên em dừng và giữ lại phần có ích.

7. THỜI GIAN VÀ GIÁ
   Ba chặng, hết mỗi chặng nhân viên đều có thứ dùng được:
   tuần 1-2 thông tin đơn trên một màn hình | tuần 3-5 câu nháp | tuần 6-8 đo, cải tiến
   Giá: <số tiền>, trả một phần ba sau mỗi chặng.

8. THAY ĐỔI
   Có mong muốn mới thì cứ nói. Bên em ghi lại, báo tốn thêm mấy ngày, và anh chọn
   phần nào nhường chỗ.

   Ký: ____________________ (Dũng)        ____________________ (bạn)`,
};

export default bai({
  slug: 'fde-2-5-ban-pham-vi', chuong: 2, so: '2.5',
  en: 'The two-page scope document', vi: 'Bản phạm vi hai trang',
  moTa: 'Problem, goal, what we do, what we do not do, who gives what by when: a full example, and how to answer "could you also…".|||Vấn đề, mục tiêu, làm gì, không làm gì, ai đưa gì trước ngày nào: một bản mẫu đầy đủ, và cách trả lời câu "làm thêm giúp anh…".',
  L: (t, en) => `
<p class="lead">${t(
    'A scope document is a memory that both sides share. In week six, when somebody says "I thought Facebook was included", you do not argue. You open page one.',
    'Bản phạm vi là trí nhớ chung của hai bên. Tới tuần thứ sáu, khi có người nói "anh tưởng có cả Facebook", bạn không phải cãi. Bạn mở trang một.')}</p>

<h3>${t('Building a kitchen', 'Đóng tủ bếp')}</h3>
<p>${t('You order a kitchen: "nice, with enough cupboards". The carpenter nods. On the last day you ask where the oven goes. He never heard about an oven. Both of you are honest, and both of you are angry. A drawing with one line, "oven not included", would have cost ten minutes.', 'Bạn đặt đóng tủ bếp: "đẹp đẹp, đủ ngăn". Thợ gật đầu. Ngày cuối bạn hỏi lò nướng để đâu. Thợ chưa hề nghe tới lò nướng. Hai người đều thật thà, và hai người đều bực. Một bản vẽ có dòng "không gồm lò nướng" chỉ tốn mười phút.')}</p>

<h3>${t('Eight parts, two pages', 'Tám phần, hai trang')}</h3>
${chu(t(MAU.en, MAU.vi))}

<h3>${t('What each part protects you from', 'Mỗi phần giúp tránh chuyện gì')}</h3>
${bang([t('Part', 'Phần'), t('Without it', 'Thiếu nó thì')], [
    [t('1 Problem, with sources', '1 Vấn đề, có nguồn'), t('After a month somebody asks "why are we doing this?"', 'Một tháng sau có người hỏi "làm cái này để làm gì?"')],
    [t('4 What we do not do', '4 Không làm gì'), t('Every wish was "of course included"', 'Mong muốn nào cũng thành "tất nhiên là có rồi"')],
    [t('5 What we need, with names and dates', '5 Cần gì, có tên và ngày'), t('You are late because the account came three weeks late, and it is your fault', 'Bạn trễ vì tài khoản tới muộn ba tuần, mà lỗi lại thành của bạn')],
    [t('6 Stop', '6 Dừng'), t('Nobody dares to end what does not work', 'Không ai dám kết thúc thứ không hiệu quả')],
    [t('8 Changes', '8 Thay đổi'), t('Twenty small favours, one missed deadline', 'Hai mươi việc nhỏ làm giùm, một lần trễ hạn')],
  ])}
<p>${t('Part 4 is the most important and the one people leave out, because it feels unfriendly. It is the friendliest part: it says what will disappoint them <em>before</em> they are disappointed.', 'Phần 4 quan trọng nhất và cũng hay bị bỏ nhất, vì nghe có vẻ thiếu thân thiện. Thật ra nó thân thiện nhất: nó nói ra điều sẽ làm khách thất vọng <em>trước khi</em> khách thất vọng.')}</p>

<h3>${t('"Could you also…"', '"Em làm thêm giúp anh…"')}</h3>
<p>${t('Week three. Dung writes: "Could it also answer on Facebook? It is the same thing, isn’t it?" Three possible answers:', 'Tuần thứ ba. Anh Dũng nhắn: "Cho nó trả lời luôn Facebook nhé? Cũng vậy thôi mà em." Có ba cách trả lời:')}</p>
${bang([t('Answer', 'Trả lời'), t('What happens', 'Chuyện gì xảy ra')], [
    [t('"Sure!"', '"Dạ được anh!"'), t('Four days disappear. The drafts are late. In week eight nobody remembers why', 'Mất bốn ngày. Phần câu nháp trễ. Tới tuần tám không ai nhớ vì sao')],
    [t('"That is not in the scope."', '"Cái đó không có trong phạm vi."'), t('Correct, and cold. Next time he does not ask, he complains', 'Đúng, mà lạnh. Lần sau anh không hỏi nữa, anh phàn nàn')],
    [t('"Good idea. Facebook has 149 of 1,296 tickets, about 11%. It needs four days. Shall we move the weekly report to later, or do Facebook in version 2?"', '"Ý hay đó anh. Facebook có 149 trên 1.296 phiếu, chừng 11%. Cần bốn ngày. Mình lùi báo cáo tuần lại, hay để Facebook sang bản 2 ạ?"'), t('He decides with the facts in front of him. Usually: version 2', 'Anh quyết khi đã có đủ sự thật trước mặt. Thường là: để bản 2')],
  ])}
<p>${t('The pattern: <strong>thank, size, trade</strong>. Thank for the idea, say how big it is, ask what should move out. Then write it down in a list called "later", which you read together once a month.', 'Khuôn chung: <strong>cảm ơn, nói cỡ, đổi chỗ</strong>. Cảm ơn ý tưởng, nói nó lớn cỡ nào, hỏi phần nào nhường chỗ. Rồi ghi vào danh sách "để sau", mỗi tháng cùng đọc lại một lần.')}</p>
${bay(t('Trap — thirty pages.', 'Bẫy — ba mươi trang.'), t(
    'A long document feels safe and is read by nobody. If Dung cannot explain it to his own boss from memory, it does not protect either of you. Put details into an appendix.',
    'Tài liệu dài cho cảm giác an toàn, và không ai đọc. Nếu anh Dũng không thể tự kể lại nó cho sếp của mình, thì nó chẳng bảo vệ được ai. Chi tiết hãy đưa vào phụ lục.'))}
${cl('warn', `<p>${t(
    '<strong>A scope is not a contract.</strong> Payment, liability, ownership of the code and personal data belong in the contract, and a lawyer should read that one. Chapter 11 lists what to look for. Never start work for a stranger on a scope document alone.',
    '<strong>Bản phạm vi không phải hợp đồng.</strong> Thanh toán, trách nhiệm, quyền sở hữu code và dữ liệu cá nhân nằm ở hợp đồng, và hợp đồng nên có người hiểu luật đọc. Chương 11 liệt kê những điểm cần xem. Đừng bao giờ bắt tay làm cho người lạ chỉ với một bản phạm vi.')}</p>`)}
<h3>${t('What a dishonest partner does', 'Đối tác không ngay thẳng sẽ làm gì')}</h3>
<p>${t('Some customers collect free work: a "small test", then "one more change", then silence. Your protection is in parts 7 and 8: steps that are short, each paid when it ends, and every change written down. The other direction exists too. A supplier who will not write down what is <em>not</em> included is planning to charge you for it later.', 'Có khách chuyên gom việc miễn phí: "làm thử một chút", rồi "sửa thêm một chỗ", rồi im lặng. Phần 7 và 8 bảo vệ bạn: chặng ngắn, xong chặng nào trả tiền chặng đó, thay đổi nào cũng ghi lại. Chiều ngược lại cũng có. Bên cung cấp nào không chịu viết ra những gì <em>không</em> gồm thì đang tính sẽ tính thêm tiền bạn sau.')}</p>
${cauAnh([
    ['This is not included in version 1.', 'Phần này không có trong bản 1.', 'Said early and calmly', 'Nói sớm và nói nhẹ nhàng'],
    ['Good idea. It needs about four days. What should we move?', 'Ý hay ạ. Cần chừng bốn ngày. Mình dời phần nào?', 'A new wish in the middle of the work', 'Có mong muốn mới giữa chừng'],
    ['We depend on Khoa for this by Friday.', 'Việc này bên em chờ anh Khoa trước thứ Sáu.', 'Making a dependency visible', 'Làm rõ chỗ phụ thuộc'],
  ], en)}
${tap(en, t('part 4 for the library', 'phần 4 cho thư viện'), 15, `<p>${t('Write five lines "version 1 does not…" for the library message project. For each, imagine the person who would be disappointed.', 'Viết năm dòng "bản 1 không…" cho dự án nhắn tin của thư viện. Với mỗi dòng, hình dung ai sẽ thất vọng.')}</p>`,
    t('at least two of your lines are things somebody has really asked for.', 'ít nhất hai dòng là điều đã có người thật sự đòi.'),
    `<ul><li>${t('No fines are calculated.', 'Không tính tiền phạt.')}</li><li>${t('No messages after 8 pm.', 'Không nhắn sau 20 giờ.')}</li><li>${t('Students cannot extend a loan by answering the message.', 'Sinh viên không gia hạn được bằng cách trả lời tin.')}</li><li>${t('Lecturers’ loans are not included.', 'Chưa gồm sách giảng viên mượn.')}</li><li>${t('No statistics page.', 'Chưa có trang thống kê.')}</li></ul>`)}
${thuatNgu([
    ['Scope', t('What belongs to the project and what does not', 'Những gì thuộc dự án và những gì không')], ['Scope creep', t('The scope grows through many small wishes', 'Phạm vi phình ra vì nhiều mong muốn nhỏ')],
    [t('Dependency', 'Dependency (chỗ phụ thuộc)'), t('Something you need from somebody else before you can go on', 'Thứ bạn phải chờ người khác đưa mới làm tiếp được')],
  ], en)}
${tomTat([
    t('Two pages, eight parts, two signatures.', 'Hai trang, tám phần, hai chữ ký.'),
    t('"What we do not do" is the friendliest part.', '"Không làm gì" là phần thân thiện nhất.'),
    t('Answer new wishes with: thank, size, trade.', 'Trả lời mong muốn mới bằng: cảm ơn, nói cỡ, đổi chỗ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-6-noi-chuyen-kho', t('2.6 the difficult conversations', '2.6 những cuộc nói chuyện khó'))}.</p>`,
});
