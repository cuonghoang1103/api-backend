/** 2.5 — Bản phạm vi hai trang, mẫu đầy đủ cho Cò Trắng, và cách trả lời yêu cầu thêm. */
import { bai, bang, bay, cauAnh, chu, cl, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

const MAU = {
  en: `CO TRANG DELIVERY: FASTER AND CORRECT REPLIES, VERSION 1             1 December 2026

1. PROBLEM
   Customers wait {{cho}} minutes for a first reply (tickets, 2-28 Nov). Only {{phut_xu_ly}} of
   these are work (stopwatch, {{qs}} tickets). In the rest nobody has opened the ticket:
   there is no sound, and the box is opened about every {{cach_mo_hop}} minutes.
   About half of the {{phieu_ngay}} tickets a day ask where a parcel is. For {{pct_tl}}% of those the
   system has something to say.

2. GOAL
   Week 8: first reply to "where is my order" in under 15 minutes on average.

3. WHAT WE DO
   a. A sound when a ticket is 5 minutes old and nobody has taken it.
   b. One screen: order code found in the message or by phone number, status,
      last scan, promised date.
   c. A suggested reply of two sentences. The agent sends, edits or rejects it.
   d. Every Friday: waiting time, share of drafts sent unchanged, wrong facts.

4. WHAT WE DO NOT DO IN VERSION 1
   - No message goes out without an agent.
   - No answers about cash on delivery, damage or compensation.
   - No changes in the order system: we only read.
   - No Facebook and no phone calls. Zalo and email only.
   - The drafts do NOT shorten the wait for somebody to open the ticket.
     The sound and the duty plan do.

5. WHAT WE NEED FROM CO TRANG
   Hanh     duty plan: one person per hour           from 7 December
   Hanh     20 good example replies, 30 min a week   by 4 December
   Khoa     read-only account                        by 4 December
   Dung     decision on six phones, East depot       by 8 December

6. SUCCESS AND STOP
   Result      under 15 minutes (today {{cho_hoi_don}} for these tickets)
   Watch       second questions not above {{hoi_lai}} a month; wrong facts at most 1 in 100
   Quality     70 of 100 drafts sent unchanged
   Gate        after week 2 we look at the numbers together. Dung decides whether
               the drafts are still worth building.
   Stop        Hanh may switch it off at any time. Under 40 of 100 after four weeks
               of drafts: we stop and keep what is useful.

7. TIME AND PRICE
   week 1-2 sound and order screen | week 3-6 drafts | week 7-8 measure, improve
   Ends 26 January 2027, 11 days before Tet.
   Price: 36 million VND, 12 after each step. After that 3.2 million a month.

8. CHANGES
   New wishes are welcome. We write each one down, say what it costs in days, and
   you decide what moves out in exchange.

   Signed: ____________________ (Dung)        ____________________ (you)`,
  vi: `CHUYỂN PHÁT CÒ TRẮNG: TRẢ LỜI SỚM VÀ ĐÚNG, BẢN 1                         1/12/2026

1. VẤN ĐỀ
   Khách chờ {{cho}} phút mới có câu trả lời đầu tiên (phiếu 2-28/11). Chỉ {{phut_xu_ly}} phút
   trong đó là làm việc (bấm giờ, {{qs}} phiếu). Phần còn lại là chưa ai mở phiếu:
   phiếu mới không kêu, và hộp phiếu chừng {{cach_mo_hop}} phút mới được mở một lần.
   Khoảng một nửa trong {{phieu_ngay}} phiếu mỗi ngày hỏi đơn ở đâu. Với {{pct_tl}}% số đó, hệ thống
   có điều để báo khách.

2. MỤC TIÊU
   Tuần thứ 8: phiếu "đơn ở đâu" có câu trả lời đầu tiên trung bình dưới 15 phút.

3. BÊN EM LÀM
   a. Chuông kêu khi phiếu đã 5 phút mà chưa ai nhận.
   b. Một màn hình: mã đơn tìm trong lời nhắn hoặc theo số điện thoại, trạng thái,
      lượt quét cuối, ngày hẹn.
   c. Gợi ý câu trả lời hai câu. Nhân viên gửi, sửa hoặc bỏ.
   d. Mỗi thứ Sáu: thời gian chờ, tỷ lệ câu nháp gửi không phải sửa, số câu sai.

4. BẢN 1 KHÔNG LÀM
   - Không tin nào được gửi mà không qua nhân viên.
   - Không trả lời về tiền thu hộ, hàng hư, đền bù.
   - Không sửa gì trong phần mềm đơn hàng: chỉ đọc.
   - Chưa có Facebook và điện thoại. Chỉ Zalo và email.
   - Câu nháp KHÔNG rút ngắn thời gian chờ có người mở phiếu.
     Tiếng chuông và lịch trực mới làm được việc đó.

5. CẦN TỪ CÒ TRẮNG
   Chị Hạnh   lịch trực: mỗi giờ một bạn                 từ 7/12
   Chị Hạnh   20 câu trả lời mẫu tốt, 30 phút mỗi tuần   trước 4/12
   Anh Khoa   tài khoản chỉ đọc                          trước 4/12
   Anh Dũng   quyết việc thay sáu điện thoại kho Đông    trước 8/12

6. THÀNH CÔNG VÀ DỪNG
   Kết quả       dưới 15 phút (hôm nay {{cho_hoi_don}} với loại phiếu này)
   Canh chừng    hỏi lại không quá {{hoi_lai}} lần một tháng; sai sự thật nhiều nhất 1 trên 100
   Chất lượng    70 trên 100 câu nháp gửi đi không phải sửa
   Cửa quyết     hết tuần 2 hai bên cùng xem số. Anh Dũng quyết có còn nên làm
                 phần câu nháp không.
   Dừng          Chị Hạnh được tắt bất cứ lúc nào. Sau bốn tuần có câu nháp mà
                 dưới 40 trên 100: bên em dừng và giữ lại phần có ích.

7. THỜI GIAN VÀ GIÁ
   tuần 1-2 chuông và màn hình đơn | tuần 3-6 câu nháp | tuần 7-8 đo, cải tiến
   Xong ngày 26/1/2027, trước Tết 11 ngày.
   Giá: 36 triệu đồng, mỗi chặng trả 12 triệu. Sau đó 3,2 triệu một tháng.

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

<h3>${t('Where does 36 million come from?', '36 triệu ở đâu ra?')}</h3>
<p>${t('Never send a price that you cannot take apart. All the prices below are assumed for the exercise.', 'Đừng gửi mức giá mà chính bạn không tách ra được. Mọi đơn giá dưới đây là giả định cho bài tập.')}</p>
${bang([t('Item', 'Khoản'), t('Calculation', 'Cách tính'), t('Million VND', 'Triệu đồng')], [
    [t('Building, 25 working days', 'Dựng, 25 ngày công'), '25 × 1.2'.replace('.', en ? '.' : ','), '30'],
    [t('Reserve for surprises, 20%', 'Dự phòng cho chuyện bất ngờ, 20%'), '30 × 0.2'.replace('.', en ? '.' : ','), '6'],
    [t('<strong>One-time total</strong>', '<strong>Tổng trả một lần</strong>'), '', '<strong>36</strong>'],
    [t('Then each month: two days of care', 'Sau đó mỗi tháng: hai ngày chăm sóc'), '2 × 1.2'.replace('.', en ? '.' : ','), '2.4'.replace('.', en ? '.' : ',')],
    [t('Server and AI calls', 'Máy chủ và tiền gọi AI'), t('0.5 + 0.3', '0,5 + 0,3'), '0.8'.replace('.', en ? '.' : ',')],
    [t('<strong>Per month</strong>', '<strong>Mỗi tháng</strong>'), '', `<strong>${'3.2'.replace('.', en ? '.' : ',')}</strong>`],
  ])}
<p>${t('Now hold it next to lesson 2.3: saved hours are worth {{tien_thang}} million a month. On hours alone the drafts never pay. That is why the scope has a gate after week 2. By then the sound and the order screen are running, they cost a third, and Dung decides with real numbers whether correct drafts, the big shop and Tet are worth the rest. An offer with a door in the middle is easier to sign and harder to regret.', 'Giờ đặt cạnh bài 2.3: giờ công tiết kiệm đáng {{tien_thang}} triệu một tháng. Nếu chỉ tính giờ công, phần câu nháp không bao giờ hoàn vốn. Vì vậy bản phạm vi có cửa quyết sau tuần 2. Lúc đó tiếng chuông và màn hình đơn đã chạy, mới tốn một phần ba, và anh Dũng quyết bằng số thật xem câu trả lời đúng, shop lớn và dịp Tết có đáng phần còn lại không. Một đề nghị có cửa ở giữa thì dễ ký hơn và khó hối hận hơn.')}</p>

<h3>${t('The risk list', 'Bảng rủi ro')}</h3>
<p>${t('Keep it next to the scope and read it aloud every Friday. A risk that has a name and an owner is half as dangerous.', 'Để cạnh bản phạm vi và đọc lại mỗi thứ Sáu. Rủi ro có tên và có người giữ thì bớt nguy hiểm một nửa.')}</p>
${bang([t('Risk or assumption', 'Rủi ro, giả định'), t('We notice it when', 'Nhận ra khi'), t('Then we', 'Thì làm gì'), t('Owner', 'Người giữ')], [
    [t('The duty plan is dropped on busy days', 'Ngày bận thì bỏ lịch trực'), t('the wait on Mondays goes above 20 min', 'thứ Hai thời gian chờ vượt 20 phút'), t('Hanh and we change the hours, not the software', 'Cùng chị Hạnh sửa giờ trực, không sửa phần mềm'), t('Hanh', 'chị Hạnh')],
    [t('The read-only account comes late', 'Tài khoản chỉ đọc tới trễ'), t('nothing by 4 December', 'tới 4/12 chưa có'), t('Work on the November copy; tell Dung the same day', 'Làm trên bản sao tháng 11; báo anh Dũng ngay trong ngày'), 'Khoa'],
    [t('Drafts sound right but state a wrong fact', 'Câu nháp nghe hay mà sai sự thật'), t('more than 1 in 100 on Friday', 'thứ Sáu đếm được hơn 1 trên 100'), t('Drafts off, order screen stays', 'Tắt câu nháp, giữ màn hình đơn'), t('you', 'bạn')],
    [t('Agents fear for their jobs and avoid the tool', 'Nhân viên sợ mất việc nên né công cụ'), t('fewer than 3 of 4 open it daily', 'mỗi ngày chưa tới 3 trong 4 người mở'), t('Talk first; see lesson 2.6', 'Nói chuyện trước; xem bài 2.6'), t('Dung', 'anh Dũng')],
    [t('Customer data may not go to an AI provider', 'Dữ liệu khách không được gửi cho bên cung cấp AI'), t('the answer to that question is no', 'câu trả lời cho câu hỏi đó là không'), t('Drafts from templates, without a model', 'Soạn nháp bằng câu mẫu, không dùng mô hình'), t('Dung', 'anh Dũng')],
  ])}

<h3>${t('"Could you also…"', '"Em làm thêm giúp anh…"')}</h3>
<p>${t('Week three. Dung writes: "Could it also answer on Facebook? It is the same thing, isn’t it?" Three possible answers:', 'Tuần thứ ba. Anh Dũng nhắn: "Cho nó trả lời luôn Facebook nhé? Cũng vậy thôi mà em." Có ba cách trả lời:')}</p>
${bang([t('Answer', 'Trả lời'), t('What happens', 'Chuyện gì xảy ra')], [
    [t('"Sure!"', '"Dạ được anh!"'), t('Four days disappear. The drafts are late. In week eight nobody remembers why', 'Mất bốn ngày. Phần câu nháp trễ. Tới tuần tám không ai nhớ vì sao')],
    [t('"That is not in the scope."', '"Cái đó không có trong phạm vi."'), t('Correct, and cold. Next time he does not ask, he complains', 'Đúng, mà lạnh. Lần sau anh không hỏi nữa, anh phàn nàn')],
    [t('"Good idea. Facebook has {{kenh_facebook}} of {{phieu}} tickets, about {{pct_facebook}}%. It needs four days. Shall we move the weekly report to later, or do Facebook in version 2?"', '"Ý hay đó anh. Facebook có {{kenh_facebook}} trên {{phieu}} phiếu, chừng {{pct_facebook}}%. Cần bốn ngày. Mình lùi báo cáo tuần lại, hay để Facebook sang bản 2 ạ?"'), t('He decides with the facts in front of him. Usually: version 2', 'Anh quyết khi đã có đủ sự thật trước mặt. Thường là: để bản 2')],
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
    t('Every price can be taken apart, and every risk has an owner.', 'Giá nào cũng tách ra được, rủi ro nào cũng có người giữ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-6-noi-chuyen-kho', t('2.6 the difficult conversations', '2.6 những cuộc nói chuyện khó'))}.</p>`,
});
