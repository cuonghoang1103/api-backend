/** 11.5 — Đọc hợp đồng: chín điều khoản đặt ra; mã thuộc về ai (Luật Sở hữu trí tuệ, Điều 39, bản hợp nhất 160/2026, đọc 23/12/2026); bảo mật giữ được thật. */
import { bai, bang, bay, cauAnh, chu, cl, cs, fd, ng, tap, thuatNgu, tomTat } from '../_chung.mjs';

const SHTT = 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/160-vbhn-vpqh.signed.pdf';

export default bai({
  slug: 'fde-11-5-hop-dong', chuong: 11, so: '11.5',
  en: 'Reading a contract', vi: 'Đọc hợp đồng',
  moTa: 'Nine clauses that look harmless. When do you get your money, who owns the code, and what have you promised to keep secret forever?|||Chín điều khoản trông vô hại. Khi nào bạn được trả tiền, mã thuộc về ai, và bạn đã hứa giữ kín điều gì suốt đời?',
  L: (t, en) => `
<p class="lead">${t(
    'The bookshops say yes. In the evening a file arrives: "Our standard contract, please sign, it is only a formality." Eleven pages. You want to begin on Monday. This is the hour that decides about your summer.',
    'Nhà sách gật đầu. Tối đó có tệp gửi tới: "Hợp đồng mẫu của bên anh, em ký giúp, thủ tục thôi mà." Mười một trang. Bạn muốn thứ Hai bắt đầu luôn. Một giờ đọc lúc này sẽ quyết định cả mùa hè của bạn.')}</p>
${cl('warn', `<p>${t('<strong>Not legal advice.</strong> The clauses are invented. You learn to find the places about which you have to ask. A contract that is worth more to you than a month of work should be read by a lawyer before you sign.', '<strong>Không phải tư vấn pháp lý.</strong> Các điều khoản là đặt ra. Bạn học cách tìm ra những chỗ phải hỏi. Hợp đồng nào đáng giá với bạn hơn một tháng công thì nên nhờ luật sư đọc trước khi ký.')}</p>`)}

<h3>${t('The rented motorbike', 'Thuê xe máy')}</h3>
<p>${t('Two pages, small letters, the sea is waiting. You sign. In the evening there is a scratch, and it was there before. Who can show that? The contract was never about the scratch. It was about the question: what do we do if we no longer agree? One reads it on the good day, for the bad one.', 'Hai trang giấy, chữ nhỏ xíu, mà biển thì đang chờ. Bạn ký. Tối về có vết xước, mà nó có từ trước rồi. Ai chứng minh được? Hợp đồng chưa bao giờ là chuyện vết xước. Nó trả lời câu hỏi: khi hai bên không còn đồng ý với nhau thì làm sao? Người ta đọc nó vào ngày đẹp trời, để dành cho ngày xấu trời.')}</p>

<h3>${t('Nine clauses', 'Chín điều khoản')}</h3>
<p>${t('Cover the right side with your hand. For each one: what could happen in September?', 'Lấy tay che cột bên phải. Với mỗi điều: tới tháng Chín có thể xảy ra chuyện gì?')}</p>
${bang([t('As written', 'Ghi trong hợp đồng'), t('What it can mean', 'Có thể nghĩa là'), t('What you ask for', 'Bạn xin đổi thành')], [
    [t('1. "Payment 60 days after final acceptance."', '1. "Thanh toán sau 60 ngày kể từ ngày nghiệm thu cuối cùng."'), t('You work for eight weeks and see the first money in month five', 'Bạn làm tám tuần, và tháng thứ năm mới thấy đồng đầu tiên'), t('A third at the start of each step, 15 days', 'Mỗi chặng trả một phần ba ngay khi bắt đầu, trong 15 ngày')],
    [t('2. "Accepted when the customer is satisfied."', '2. "Nghiệm thu khi bên A hài lòng."'), t('Never, if somebody does not want to pay', 'Không bao giờ, nếu có người không muốn trả'), t('The conditions of the scope document. No answer within 5 working days: accepted', 'Các điều kiện trong bản phạm vi. Quá 5 ngày làm việc không trả lời thì coi như nghiệm thu')],
    [t('3. "Small changes are included."', '3. "Các chỉnh sửa nhỏ đã bao gồm."'), t('Who says what is small?', 'Ai bảo thế nào là nhỏ?'), t('Up to two days per step, then a new price (2.5, part 8)', 'Tối đa hai ngày mỗi chặng, quá thì báo giá mới (bài 2.5, phần 8)')],
    [t('4. "The contractor is liable for all damage."', '4. "Bên B chịu mọi thiệt hại phát sinh."'), t('A wrong answer loses a big shop. That is more than you will earn in years', 'Một câu trả lời sai làm mất một khách lớn. Số tiền đó nhiều hơn mấy năm bạn kiếm được'), t('Limited to the price of the contract. For intent and for what the law does not let you exclude, more', 'Giới hạn trong giá trị hợp đồng. Trừ lỗi cố ý và những gì luật không cho loại trừ')],
    [t('5. "All results belong to the customer."', '5. "Mọi kết quả thuộc về bên A."'), t('Also your installer, your backup program, your playbook', 'Cả chương trình cài đặt, chương trình sao lưu, cả playbook của bạn'), t('see below', 'xem bên dưới')],
    [t('6. "Everything is confidential, without limit in time."', '6. "Mọi thông tin là bảo mật, vô thời hạn."'), t('You may not even say in an interview that you worked there', 'Đi phỏng vấn bạn cũng không được nói là từng làm ở đó'), t('see below', 'xem bên dưới')],
    [t('7. "Support is included."', '7. "Đã bao gồm hỗ trợ."'), t('Until when? At night?', 'Tới bao giờ? Cả ban đêm?'), t('30 days, by email, within two working days. Then 3.2 million a month', '30 ngày, qua email, trong hai ngày làm việc. Sau đó 3,2 triệu một tháng')],
    [t('8. "The contractor does not work for competitors for 3 years."', '8. "Bên B không làm cho đối thủ trong 3 năm."'), t('Who is a competitor of a bookshop? Every shop?', 'Đối thủ của nhà sách là ai? Mọi cửa hàng à?'), t('Take it out. Or: three names, six months', 'Bỏ ra. Hoặc: ba cái tên, sáu tháng')],
    [t('9. Nothing about personal data', '9. Không có dòng nào về dữ liệu cá nhân'), t('You may not even receive the data yet (11.3)', 'Bạn còn chưa được nhận dữ liệu (bài 11.3)'), t('One page with the seven points', 'Thêm một trang có bảy điểm')],
  ])}
<p>${t('Most of these are no wickedness. Somebody has copied them from a contract for office chairs. A friendly question changes nearly all of them: "Clause 4 frightens me a little. Could we write the price of the contract as the limit?"', 'Phần lớn những điều này không phải do ai ác ý. Chỉ là có người chép từ một hợp đồng mua ghế văn phòng. Hỏi nhẹ một câu là đổi được gần hết: "Điều 4 làm em hơi lo. Mình ghi giới hạn bằng giá trị hợp đồng được không ạ?"')}</p>

<h3>${t('Who owns the code?', 'Mã thuộc về ai?')}</h3>
<p>${t(`Many developers believe: what I wrote is mine, unless it says otherwise. In Vietnam it is nearer to the opposite. Whoever commissions an author by contract owns the economic rights in the work and the right to publish it, <em>unless something else has been agreed</em>. The same holds for a firm and its employees. (${ng(SHTT, 'Law on Intellectual Property, Art. 39')}, consolidated text of 29 September 2026, read on 23 December 2026. Programs are protected as literary works, Art. 22.)`, `Nhiều lập trình viên tin: mình viết thì là của mình, trừ khi có ghi khác. Ở Việt Nam thì gần như ngược lại. Ai giao kết hợp đồng với tác giả thì là chủ sở hữu các quyền tài sản và quyền công bố tác phẩm, <em>trừ khi có thoả thuận khác</em>. Công ty với nhân viên của mình cũng vậy. (${ng(SHTT, 'Luật Sở hữu trí tuệ, Điều 39')}, văn bản hợp nhất ngày 29/9/2026, đọc ngày 23/12/2026. Chương trình máy tính được bảo hộ như tác phẩm văn học, Điều 22.)`)}</p>
<p>${t('Your name as the author stays yours; what moves over is the money side and the right to publish (Art. 19.3 and 20). So silence in the contract works for the customer. Remember lesson 10.4: you wanted to take the installer and the backup program along to the next one. Then it must be written down, before the first line:', 'Quyền đứng tên tác giả vẫn là của bạn; thứ chuyển sang họ là quyền tài sản và quyền công bố (khoản 3 Điều 19, Điều 20). Vậy hợp đồng mà im lặng thì có lợi cho khách. Nhớ lại bài 10.4: bạn định mang chương trình cài đặt và sao lưu sang khách sau. Muốn vậy thì phải ghi ra, trước khi viết dòng mã đầu tiên:')}</p>
${chu(t(`Results and tools                                     (a proposal, have it checked)

Yours     What we make only for you: the way to look up your orders, the labels, the rules
          of your handbook, all your data, and every text written from it.
Ours      Tools that we bring along or that fit any customer: installing, backing up,
          measuring, counting. List attached, by file name.
          You may use them in your firm without limit in time, change them, and let
          others maintain them.
Both      What we have learned. Neither of us may name the other without asking.`, `Kết quả và đồ nghề                                    (bản đề nghị, nhờ người kiểm lại)

Của anh chị   Thứ bọn em làm riêng cho mình: cách tra đơn, bộ nhãn, quy định trong sổ tay,
              mọi dữ liệu, và mọi câu chữ viết ra từ dữ liệu đó.
Của bọn em    Đồ nghề mang theo, hoặc dùng cho khách nào cũng được: cài đặt, sao lưu, đo,
              đếm. Kèm danh sách theo tên tệp.
              Anh chị được dùng trong công ty mình không giới hạn thời gian, được sửa, và
              được nhờ người khác bảo trì.
Cả hai        Điều đã học được. Không bên nào nêu tên bên kia khi chưa hỏi.`))}
<p>${t('The third paragraph under "ours" is the important one for the customer: he is not chained to you. With it, almost everybody agrees. And the list by file name you already have, <code>chung_rieng.py</code> prints it.', 'Đoạn cuối trong phần "của bọn em" mới là điều khách cần: họ không bị cột vào bạn. Có đoạn đó thì gần như ai cũng đồng ý. Còn danh sách theo tên tệp thì bạn có sẵn rồi, <code>chung_rieng.py</code> in ra.')}</p>
<p>${t('And with Co Trang? In our story nobody has ever written a line about the code, so by this rule the installer and the backup program are probably already theirs. It is late, not too late: ask Dung for one written line that you may use the general tools again.', 'Còn với Cò Trắng? Trong câu chuyện của mình chưa ai viết dòng nào về mã, nên theo đúng luật này thì chương trình cài đặt và sao lưu nhiều khả năng đã là của họ. Trễ rồi, nhưng chưa muộn hẳn: xin anh Dũng một dòng bằng văn bản, cho bạn dùng lại phần đồ nghề chung.')}</p>
<p>${t('If you are employed, what you make <em>as part of the work you have been given</em> belongs to your firm in the same way (paragraph 1 of Art. 39). A tool that you wrote on Sunday for yourself is another question, and an arguable one: settle it before you bring it to work. And in both cases ask before you leave: may you show it in an interview?', 'Nếu bạn là nhân viên thì những gì bạn làm <em>theo việc được giao</em> cũng thuộc về công ty như vậy (Điều 39 khoản 1). Còn công cụ bạn viết cho riêng mình hôm Chủ nhật là chuyện khác, và dễ cãi nhau: hãy nói rõ trước khi mang nó vào công ty. Và cả hai trường hợp, hãy hỏi trước khi nghỉ việc: đi phỏng vấn có được cho xem không?')}</p>

<h3>${t('A promise that you can keep', 'Lời hứa giữ được thật')}</h3>
<p>${t(`What an NDA is and what you may say about work: ${cs('agile-teamwork', 'agl-10-1-nda', 'lesson 10.1')}. Here only one test. Read the clause and ask for every sentence: <em>how would I do that on a Tuesday?</em>`, `NDA là gì và được kể gì về công việc: ${cs('agile-teamwork', 'agl-10-1-nda', 'bài 10.1')}. Ở đây chỉ một phép thử. Đọc điều khoản, và với mỗi câu hãy hỏi: <em>một ngày thứ Ba bình thường thì mình làm điều đó thế nào?</em>`)}</p>
${bang([t('Promised', 'Đã hứa'), t('On a Tuesday', 'Ngày thứ Ba')], [
    [t('"destroys all copies at the end"', '"huỷ mọi bản sao khi kết thúc"'), t('Also those in the backup of your laptop? In the chat? Write: within 30 days, backups when they run out', 'Cả trong bản sao lưu của laptop? Trong khung chat? Hãy ghi: trong 30 ngày, còn bản sao lưu thì tới khi hết hạn')],
    [t('"does not pass anything on to third parties"', '"không chuyển cho bên thứ ba"'), t('And the supplier of the model? Name him in the contract', 'Vậy nhà cung cấp mô hình thì sao? Hãy ghi tên họ vào hợp đồng')],
    [t('"takes all necessary measures"', '"áp dụng mọi biện pháp cần thiết"'), t('Say which: encrypted disk, book of access, deleting after 90 days', 'Ghi rõ là biện pháp nào: ổ đĩa mã hoá, sổ ghi quyền, xoá sau 90 ngày')],
  ])}
${bay(t('Trap — "we have worked like this for years".', 'Bẫy — "xưa giờ bên anh vẫn ký vậy".'), t(
    'Then it will be easy to explain clause 8. If somebody gets angry because you want to read before you sign, you have learned something about September. You may say no. The best project of your life will not come with a deadline of tonight.',
    'Vậy thì giải thích điều 8 chắc cũng dễ. Ai nổi giận chỉ vì bạn muốn đọc trước khi ký thì bạn vừa biết trước tháng Chín sẽ ra sao. Bạn được phép từ chối. Dự án hay nhất đời bạn sẽ không đòi ký ngay trong tối nay.'))}
${cauAnh([
    ['Could we write down when it counts as accepted?', 'Mình ghi rõ khi nào thì coi là nghiệm thu được không ạ?', 'Clause 2 is vague', 'Khi điều 2 mơ hồ'],
    ['Our general tools stay ours, and you may use them for good.', 'Đồ nghề chung là của bọn em, còn anh chị được dùng mãi mãi.', 'Talking about the code', 'Khi nói về mã'],
    ['I will read it tonight and send you my questions tomorrow.', 'Tối nay em đọc, mai em gửi câu hỏi.', 'Somebody wants a signature at once', 'Khi có người muốn ký ngay'],
  ], en)}
${tap(en, t('a contract that you have already signed', 'một hợp đồng bạn đã ký'), 30, `<p>${t('Take one: the rent, a part-time job, an app that you use every day. Look for five things: when is money paid, how does it end, who is liable up to what, what may you not do afterwards, what happens to your data. Write each in one sentence of your own.', 'Lấy một cái: hợp đồng thuê phòng, việc làm thêm, một ứng dụng bạn dùng hằng ngày. Tìm năm điều: khi nào trả tiền, kết thúc thế nào, ai chịu trách nhiệm tới mức nào, sau đó không được làm gì, dữ liệu của bạn đi đâu. Mỗi điều viết lại bằng một câu của bạn.')}</p>`,
    t('one of the five surprised you, and you know whom to ask about it.', 'một trong năm điều làm bạn bất ngờ, và bạn biết phải hỏi ai.'),
    `<p>${t('Often: the deposit has no day on which it is returned; the app may change its terms and tells you only by email; the part-time job forbids "similar work" and does not say what that is. You will not change the app. The landlord you can still ask, today, in writing.', 'Hay gặp: tiền cọc không ghi ngày trả lại; ứng dụng được đổi điều khoản và chỉ báo qua email; việc làm thêm cấm "công việc tương tự" mà không nói là gì. Ứng dụng thì bạn không đổi được. Còn chủ nhà thì vẫn hỏi được, hôm nay, bằng văn bản.')}</p>`)}
${thuatNgu([
    [t('Liability cap', 'Trần trách nhiệm (liability cap)'), t('The most you have to pay if something goes wrong', 'Mức cao nhất bạn phải đền khi có chuyện')],
    [t('Licence', 'Quyền sử dụng (licence)'), t('You may use it, it does not belong to you', 'Được dùng, nhưng không phải là chủ')],
    [t('Deemed acceptance', 'Coi như nghiệm thu'), t('No answer in time counts as yes', 'Hết hạn mà không trả lời thì tính là đồng ý')],
  ], en)}
${tomTat([
    t('Read it on the good day, for the bad one.', 'Đọc vào ngày đẹp trời, để dành cho ngày xấu trời.'),
    t('If the contract is silent about the code, it is probably theirs.', 'Hợp đồng im lặng về mã thì nhiều khả năng mã là của họ.'),
    t('Only promise what you can do on a Tuesday.', 'Chỉ hứa điều làm được vào một ngày thứ Ba bình thường.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-11-6-lab-ra-soat', '🧪 Lab 11')}.</p>`,
});
