/** 11.3 — Luật Việt Nam về dữ liệu cá nhân và AI. Đọc bản Công báo và văn bản trên cổng Chính phủ ngày 23/12/2026. Không phải tư vấn pháp lý.
 *  Điều nào không mở được bản gốc thì không viết. Số điều, khoản: đối chiếu lại khi sửa. */
import { bai, bang, bash, bay, cauAnh, chu, cl, da, fd, ng, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

const V = (id) => `https://vanban.chinhphu.vn/?pageid=27160&docid=${id}`;
const L91 = V(214590), N356 = V(216387), N330 = V(219266), L134 = V(216334);
const N142 = 'https://congbaocdn.chinhphu.vn/180507251028987904/2026/5/18/469480-1778814202_v1_1779067280_signed.pdf';

export default bai({
  slug: 'fde-11-3-luat-du-lieu', chuong: 11, so: '11.3',
  en: 'Vietnamese law on personal data', vi: 'Luật Việt Nam về dữ liệu cá nhân',
  moTa: 'What the rules in force say about Co Trang, read in the official text on 23 December 2026, and the questions that only a lawyer may answer.|||Quy định đang có hiệu lực nói gì về Cò Trắng, đọc ở bản gốc ngày 23/12/2026, và những câu chỉ luật sư mới được trả lời.',
  L: (t, en) => `
<p class="lead">${t(
    'Hanh asks at 9:50: "Do we have to report this to somebody?" You are not a lawyer, and you must not play one. But you have to know that the question exists, that a clock may be running, and in which text the answer stands.',
    'Lúc 9:50 chị Hạnh hỏi: "Chuyện này có phải báo cho ai không?" Bạn không phải luật sư, và đừng đóng vai luật sư. Nhưng bạn phải biết là có câu hỏi đó, biết đồng hồ có thể đang chạy, và câu trả lời nằm ở văn bản nào.')}</p>
${cl('warn', `<p>${t(
    '<strong>This is not legal advice. Ask the customer’s lawyer.</strong> We read the official texts on 23 December 2026 and say which article each line comes from. We have left out what we could not open. Laws change: open the links and look for newer texts before you rely on a line.',
    '<strong>Đây không phải tư vấn pháp lý. Hãy hỏi luật sư của khách.</strong> Bọn mình đọc bản gốc ngày 23/12/2026 và ghi rõ mỗi dòng lấy từ điều nào. Thứ gì không mở được bản gốc thì bọn mình bỏ ra. Luật hay đổi: trước khi dựa vào dòng nào, hãy mở link và tìm xem có văn bản mới hơn không.')}</p>`)}
${bang([t('Text', 'Văn bản'), t('In force since', 'Có hiệu lực từ')], [
    [ng(L91, t('Law on Personal Data Protection, 91/2025/QH15', 'Luật Bảo vệ dữ liệu cá nhân, 91/2025/QH15')), t('01/01/2026 (Art. 38)', '01/01/2026 (Điều 38)')],
    [ng(N356, t('Decree 356/2025/NĐ-CP, details of that law; replaces Decree 13/2023', 'Nghị định 356/2025/NĐ-CP, quy định chi tiết luật trên; thay Nghị định 13/2023')), t('01/01/2026 (Art. 42)', '01/01/2026 (Điều 42)')],
    [ng(N330, t('Decree 330/2026/NĐ-CP, fines', 'Nghị định 330/2026/NĐ-CP, xử phạt hành chính')), t('19/08/2026 (Art. 80)', '19/08/2026 (Điều 80)')],
    [ng(L134, t('Law on Artificial Intelligence, 134/2025/QH15', 'Luật Trí tuệ nhân tạo, 134/2025/QH15')), t('01/03/2026 (Art. 34)', '01/03/2026 (Điều 34)')],
    [ng(N142, t('Decree 142/2026/NĐ-CP, details of the AI law', 'Nghị định 142/2026/NĐ-CP, quy định chi tiết Luật Trí tuệ nhân tạo')), t('01/05/2026 (Art. 45)', '01/05/2026 (Điều 45)')],
  ])}

<h3>${t('The key of the flat', 'Chìa khoá căn hộ')}</h3>
<p>${t('You give a friend your key, so that she can water the plants. She may go in. She may not have a party, not copy the key, not lend it to her brother, and in September she gives it back. Nobody had to explain that to her. Data protection law says little more than this, only with article numbers: a purpose, no more than needed, an end, and you say so when the key is lost.', 'Bạn đưa chìa khoá nhà cho một người bạn để cô ấy tưới cây. Cô được vào. Cô không được mở tiệc, không được đánh thêm chìa, không được cho em trai mượn, và tháng Chín thì trả lại. Chẳng ai phải giảng cho cô điều đó. Luật bảo vệ dữ liệu cũng gần như chỉ nói vậy, thêm số điều vào: có mục đích, không quá mức cần, có ngày kết thúc, và mất chìa thì phải nói.')}</p>

<h3>${t('Who are we in this law?', 'Trong luật này, mình là ai?')}</h3>
${bang([t('Role', 'Vai'), t('The law says', 'Luật ghi'), t('At Co Trang, as we read it', 'Ở Cò Trắng, theo cách bọn mình đọc')], [
    [t('Controlling (and processing) party', 'Bên kiểm soát (và xử lý)'), t('decides the purpose and the means (Law, Art. 2.7, 2.9)', 'quyết định mục đích và phương tiện (Luật, Điều 2 khoản 7, 9)'), t('Co Trang', 'Cò Trắng')],
    [t('Processing party', 'Bên xử lý'), t('processes at the request of the other, by contract (Art. 2.8)', 'xử lý theo yêu cầu của bên kia, thông qua hợp đồng (Điều 2 khoản 8)'), t('you', 'bạn')],
    [t('The person', 'Chủ thể dữ liệu'), t('the one whom the data describes (Art. 2.5)', 'người được dữ liệu phản ánh (Điều 2 khoản 5)'), t('the shop owner, the person who receives the parcel, and Linh, too', 'chủ shop, người nhận hàng, và cả Linh')],
  ])}
<p>${t('One consequence comes early: the processing party may receive the data only <em>after</em> there is an agreement about it (Law, Art. 37.2a). The "just send me a copy so that I can have a look" of the first week was the wrong way round.', 'Có một hệ quả tới rất sớm: bên xử lý chỉ được nhận dữ liệu <em>sau khi</em> đã có thoả thuận về việc đó (Luật, Điều 37 khoản 2 điểm a). Câu "anh gửi em một bản xem thử" ở tuần đầu là làm ngược.')}</p>
<p>${t('The Decree lists what an agreement of this kind has to name (Decree 356, Art. 7.1). Seven points:', 'Nghị định kể ra một thoả thuận như vậy phải nêu những gì (Nghị định 356, Điều 7 khoản 1). Bảy điểm:')}</p>
<ol>
${[['the purpose', 'mục đích'], ['whose data, and which kinds', 'dữ liệu của ai, loại nào'], ['how long, and deletion afterwards', 'xử lý trong bao lâu, xong thì xoá ra sao'], ['the legal basis', 'cơ sở pháp lý'], ['who protects it, on the way and during the work', 'ai bảo vệ dữ liệu, lúc chuyển và lúc xử lý'], ['who acts when a person uses his or her rights', 'ai lo khi một người dùng tới quyền của họ'], ['who does what when something goes wrong', 'có vi phạm thì ai làm gì']].map(([a, b]) => `<li>${t(a, b)}</li>`).join('\n')}
</ol>
<p>${t('You have worked on nearly all of them since Chapter 3, only never on one page. That is a task of Lab 11.', 'Từ Chương 3 tới giờ bạn đã làm gần hết, chỉ là chưa bao giờ nằm trên một trang. Đó là một việc của Lab 11.')}</p>

<h3>${t('Six questions at Co Trang', 'Sáu câu hỏi ở Cò Trắng')}</h3>
${bang([t('Question', 'Câu hỏi'), t('What stands there', 'Văn bản ghi gì'), t('What it means for your work', 'Với việc của bạn thì sao')], [
    [t('Is this personal data at all?', 'Đây có phải dữ liệu cá nhân không?'), t('What identifies a person or helps to (Law, Art. 2.1). The list of the Decree names, among others, name, contact address and telephone number (Decree 356, Art. 3)', 'Thông tin xác định hoặc giúp xác định một người cụ thể (Luật, Điều 2 khoản 1). Danh mục trong Nghị định có họ tên, địa chỉ liên hệ, số điện thoại… (Nghị định 356, Điều 3)'), t('Yes: the parcels are full of it. A shop’s name can be the name of a person', 'Có: đơn hàng đầy những thứ đó. Tên shop cũng có khi là tên một người')],
    [t('Do we have to ask everybody first?', 'Có phải xin phép từng người không?'), t('Consent is needed, for each purpose, and silence is not consent (Art. 9.4). Not needed, among other cases, to carry out an agreement with that person (Art. 19.1d)', 'Phải có sự đồng ý, cho từng mục đích, và im lặng không phải là đồng ý (Điều 9 khoản 4). Một trong các trường hợp không cần: thực hiện thoả thuận với chính người đó (Điều 19 khoản 1 điểm d)'), t('Delivering the parcel is one purpose. Letting a machine draft an answer: is that the same purpose? And the person who receives the parcel has no agreement with Co Trang at all. A question for the lawyer', 'Giao hàng là một mục đích. Cho máy soạn câu trả lời thì có còn là mục đích đó không? Mà người nhận hàng thì chưa từng thoả thuận gì với Cò Trắng. Hỏi luật sư')],
    [t('May the text go to a model abroad?', 'Chữ có được gửi tới mô hình ở nước ngoài không?'), t('Using a platform outside Vietnam to process data collected here is a transfer abroad (Art. 20.1c). It needs an impact file. The file has to exist when the transfer begins; the original is handed in within 60 days of the first day (Art. 20.2; Decree 330, Art. 56.1). There are exceptions (Art. 20.6; Decree 356, Art. 17.3), one of them for the paperwork of cross-border transport and logistics', 'Dùng nền tảng ở ngoài lãnh thổ để xử lý dữ liệu thu thập tại Việt Nam là chuyển dữ liệu xuyên biên giới (Điều 20 khoản 1 điểm c). Phải lập hồ sơ đánh giá tác động. Hồ sơ phải có từ lúc bắt đầu chuyển, bản chính nộp trong 60 ngày kể từ ngày đầu tiên (Điều 20 khoản 2; Nghị định 330, Điều 56 khoản 1). Có ngoại lệ (Điều 20 khoản 6; Nghị định 356, Điều 17 khoản 3), trong đó có thủ tục vận chuyển xuyên biên giới, hậu cần'), t('Your masking (5.1) makes it less. Whether it is then still personal data: "chị Hoa" slipped through once. Treat it as if it were. Whether an exception fits, ask the lawyer', 'Phần che ở bài 5.1 làm nó ít đi. Che rồi thì còn là dữ liệu cá nhân không? Đã có lần "chị Hoa" lọt. Hãy coi như còn. Có rơi vào ngoại lệ nào không thì hỏi luật sư')],
    [t('We are a small firm. Does it apply?', 'Công ty nhỏ thì có phải làm không?'), t('Small firms may choose for five years whether they do Art. 21, 22 and 33.2, except firms that process personal data <em>as their business</em>, handle sensitive data directly, or have reached 100,000 people (Art. 38.2; Decree, Art. 41). Household businesses and micro firms do not have to do these at all, with the same exceptions (Art. 38.3). Art. 20 is not in that list', 'Doanh nghiệp nhỏ được chọn làm hay không Điều 21, 22 và khoản 2 Điều 33 trong năm năm, trừ doanh nghiệp <em>kinh doanh</em> dịch vụ xử lý dữ liệu cá nhân, trực tiếp xử lý dữ liệu nhạy cảm, hoặc đã tới 100 nghìn người (Điều 38 khoản 2; Nghị định, Điều 41). Hộ kinh doanh và doanh nghiệp siêu nhỏ thì khỏi phải làm hẳn, cũng trừ các trường hợp đó (Điều 38 khoản 3). Điều 20 không nằm trong danh sách đó'), t('"We are small" does not answer the question about the model abroad. And the first exception could mean <em>you</em>', '"Mình nhỏ mà" chưa trả lời được câu về mô hình ở nước ngoài. Và ngoại lệ đầu tiên có thể chính là <em>bạn</em>')],
    [t('A customer says: delete my data', 'Khách nói: xoá dữ liệu của tôi đi'), t('Answer within 2 working days, delete within 20 days, 30 if others process it, once longer if there is a reason (Decree, Art. 5.4). Not in every case (Law, Art. 14.2)', 'Phản hồi trong 2 ngày làm việc, xoá trong 20 ngày, 30 ngày nếu phải nhờ bên khác, có lý do thì gia hạn một lần (Nghị định, Điều 5 khoản 4). Không phải trường hợp nào cũng xoá (Luật, Điều 14 khoản 2)'), t('Can you find all places? Your map from 11.2 is the answer', 'Bạn có tìm ra hết mọi chỗ không? Tấm bản đồ ở 11.2 là câu trả lời')],
    [t('May Dung see who types slowly?', 'Anh Dũng có được xem ai gõ chậm không?'), t('Technical means for managing employees only if the employees know about them (Law, Art. 25.3a)', 'Biện pháp công nghệ để quản lý người lao động chỉ được dùng khi người lao động biết rõ (Luật, Điều 25 khoản 3 điểm a)'), t('In lesson 6.6 the rules of the log were read to the team. That was not only polite', 'Ở bài 6.6, quy định của nhật ký đã được đọc cho cả nhóm. Đó không chỉ là phép lịch sự')],
  ])}

<h3>${t('Back to 9:50', 'Quay lại 9:50')}</h3>
<p>${t('For a leak the law speaks of several duties (Art. 23):', 'Khi lộ dữ liệu, luật nói tới mấy nghĩa vụ (Điều 23):')}</p>
<ul>
<li>${t('<strong>You, the processing party,</strong> tell the controlling party "in good time" (paragraph 1). Done at 9:25.', '<strong>Bạn, bên xử lý,</strong> báo "kịp thời" cho bên kiểm soát (khoản 1). Lúc 9:25 đã báo rồi.')}</li>
<li>${t('<strong>Co Trang, the controlling party,</strong> writes a record that confirms the breach (paragraph 2). Today, while everybody still remembers.', '<strong>Cò Trắng, bên kiểm soát,</strong> lập biên bản xác nhận vi phạm (khoản 2). Lập ngay hôm nay, lúc ai cũng còn nhớ.')}</li>
<li>${t('<strong>Co Trang tells the responsible authority</strong> at the latest 72 hours after discovery, if the breach may harm, among other things, life, health, honour or property of the people (paragraph 1).', '<strong>Cò Trắng báo cơ quan chuyên trách,</strong> chậm nhất 72 giờ kể từ khi phát hiện, nếu vi phạm có thể xâm phạm tới tính mạng, sức khoẻ, danh dự, tài sản… của những người liên quan (khoản 1).')}</li>
<li>${t('<strong>Paragraph 3 asks for a notice in more cases,</strong> among them simply the discovery of a breach, and says nothing there about harm.', '<strong>Khoản 3 đòi thông báo rộng hơn,</strong> trong đó có cả việc phát hiện hành vi vi phạm, và ở đó không kèm điều kiện gây hại.')}</li>
</ul>
<p>${t('So do not decide yourself that "nobody was harmed, so nobody has to know". Whether forty shop owners who saw {{d_phieu}} messages have to be reported, the lawyer says, not you and not Hanh. But the calculation you can do. Save as <code>han_luat.py</code>:', 'Vậy đừng tự kết luận "không ai bị hại nên khỏi báo". Bốn chục chủ shop nhìn thấy {{d_phieu}} lời nhắn thì có phải báo không, luật sư nói, không phải bạn, cũng không phải chị Hạnh. Nhưng phép tính thì bạn làm được. Lưu thành <code>han_luat.py</code>:')}</p>
${da('<code>han_luat.py</code>', py(CODE['han_luat.py']))}
${bash('python3 han_luat.py "2027-02-03 09:20" lo\npython3 han_luat.py 2027-02-03 xoa')}
${ra(OUT['11_han_lo'] + '\n\n' + OUT['11_han_xoa'])}
${en ? '<p class="ghi-chu">Leak, Wednesday 3 February 9:20. You tell the customer: now. The customer writes the record: now. Last moment for telling the authority (ask the lawyer whether it has to be): Saturday 6 February, 9:20. Deletion asked for on 3 February: answer within 2 working days (ask for the holidays of that year), done by 23 February, or by 5 March if the processing party has to help.</p>' : ''}
<p>${t('Look at the Saturday. 6 February 2027 is the first day of Tet. 72 hours are hours, not working days. Whoever looks for a lawyer on the 6th will not find one. This is why the telephone number of the lawyer belongs into the runbook, next to that of the person on duty.', 'Nhìn ngày thứ Bảy đó. 6/2/2027 là mùng Một Tết. 72 giờ là giờ, không phải ngày làm việc. Mùng Một mới đi tìm luật sư thì tìm không ra. Vì vậy số điện thoại của luật sư phải nằm trong sổ tay, cạnh số của người trực.')}</p>
<p>${t('What can it cost? For most breaches of the data law the highest fine is 3 billion VND for an organisation, half for a person; for transfers abroad up to 5% of the last year’s turnover (Law, Art. 8.4 to 8.6). These are the ceilings. For our case Decree 330 has smaller figures (for organisations; a person pays half, Art. 7):', 'Có thể mất bao nhiêu? Với phần lớn vi phạm về dữ liệu cá nhân, mức phạt cao nhất là 3 tỷ đồng với tổ chức, cá nhân thì một nửa; riêng vi phạm khi chuyển ra nước ngoài có thể tới 5% doanh thu năm trước (Luật, Điều 8 khoản 4 tới 6). Đó là mức trần. Với đúng ca này thì Nghị định 330 có số nhỏ hơn (cho tổ chức; cá nhân một nửa, Điều 7):')}</p>
${bang([t('What went wrong', 'Sai ở đâu'), t('Fine', 'Mức phạt')], [
    [t('The processing party notices a breach and does not tell in good time (Art. 54.1a)', 'Bên xử lý phát hiện vi phạm mà không báo kịp thời (Điều 54 khoản 1 điểm a)'), t('10 to 20 million VND', '10 tới 20 triệu đồng')],
    [t('No record of the breach (Art. 54.1b)', 'Không lập biên bản xác nhận (Điều 54 khoản 1 điểm b)'), t('10 to 20 million VND', '10 tới 20 triệu đồng')],
    [t('The authority is told later than 72 hours, where paragraph 1 applies (Art. 54.3)', 'Báo cơ quan chuyên trách chậm hơn 72 giờ, khi thuộc khoản 1 (Điều 54 khoản 3)'), t('40 to 60 million VND', '40 tới 60 triệu đồng')],
    [t('No impact file for a transfer abroad (Art. 56.1)', 'Không lập hồ sơ khi chuyển ra nước ngoài (Điều 56 khoản 1)'), t('30 to 50 million VND', '30 tới 50 triệu đồng')],
  ])}

<h3>${t('And the machine that answers', 'Còn cái máy trả lời')}</h3>
<p>${t('Since 1 March 2026 there is a law on artificial intelligence. One sentence of it touches your design: a system that talks directly with people must be built so that they can tell they are talking with such a system (Law 134, Art. 11.1). Today Linh writes, with a suggestion next to her. On the day on which Dung says "let it answer by itself", this sentence is on the table, together with the level of lesson 6.1. For the customer Vy it is a question of respect anyway: does she know who is speaking?', 'Từ 1/3/2026 đã có Luật Trí tuệ nhân tạo. Một câu trong đó đụng tới thiết kế của bạn: hệ thống nói chuyện trực tiếp với con người phải được làm sao để người ta nhận biết mình đang nói với một hệ thống như vậy (Luật 134, Điều 11 khoản 1). Hôm nay người viết là Linh, bên cạnh có câu gợi ý. Ngày anh Dũng nói "cho nó tự trả lời luôn", câu luật này sẽ nằm trên bàn, cùng với mức tự chủ ở bài 6.1. Mà với chị Vy, đằng nào đó cũng là chuyện tôn trọng: chị có biết ai đang nói với mình không?')}</p>
<p>${t('The law puts this duty on the "provider", and that is whoever brings the system into use under its own name (Art. 3.4). At Co Trang this may be Co Trang, not you. One more question for the list.', 'Luật đặt nghĩa vụ này lên "nhà cung cấp", tức là bên đưa hệ thống vào sử dụng dưới tên của mình (Điều 3 khoản 4). Ở đây đó có thể là Cò Trắng, không phải bạn. Thêm một câu cho danh sách hỏi.')}</p>
<p>${t('Decree 356 adds one more duty, and it is the one nearest to our assistant: when personal data are processed automatically, the controlling party has to tell the person, explain how the algorithm works and what it means for him or her, and offer a way not to take part (Art. 10.3). Whether a draft that a person checks falls under this is a question for the lawyer. But think it through already today: if a shop says "no machine for my messages", what does the page do? One line in a table, and this shop gets no drafts.', 'Nghị định 356 còn một điều nữa, và là điều sát với trợ lý này nhất: khi dữ liệu cá nhân được xử lý tự động, bên kiểm soát phải báo cho người đó biết, giải thích cách thuật toán làm việc và ảnh hưởng tới họ, và cho họ lựa chọn không tham gia (Điều 10 khoản 3). Câu nháp có người duyệt có thuộc trường hợp này không thì hỏi luật sư. Nhưng hãy nghĩ sẵn từ hôm nay: có shop bảo "tin của chị thì đừng cho máy đọc", trang của bạn làm gì? Thêm một dòng trong một cái bảng, và shop đó không có câu nháp nữa.')}</p>
<p>${t('There are more duties, by level of risk. Decree 142 names systems that are not put into the medium level, for example a tool for office work which its user clearly knows to be AI, or a system that gives nothing directly to the public (Art. 9.3 b, c). This is about the level, not a freedom from all duties. Where does a draft for Linh belong? We have a guess. It goes onto the list of questions.', 'Còn nhiều nghĩa vụ khác, tuỳ mức rủi ro. Nghị định 142 kể những hệ thống không bị xếp vào mức trung bình, ví dụ công cụ hỗ trợ việc văn phòng mà người dùng biết rõ là AI, hay hệ thống không cung cấp gì trực tiếp ra công chúng (Điều 9 khoản 3 điểm b, c). Đó là chuyện xếp mức, không phải được miễn mọi nghĩa vụ. Câu nháp cho Linh thuộc loại nào? Bọn mình có phỏng đoán. Nó vào danh sách câu hỏi.')}</p>

<h3>${t('One page for the lawyer', 'Một trang cho luật sư')}</h3>
${chu(t(`Questions for the lawyer of Co Trang                       prepared by us, answers by him

What we do      A program drafts answers to shops. An employee reads and sends.
Data            names of shops, telephone numbers, order codes, addresses in messages
Where           server at Co Trang; masked text to a model supplier abroad (which country?)
How long        90 days, then deleted. Map with all places attached.

1  Are we the processing party? Is our agreement complete (Decree 356, Art. 7.1)?
2  Which legal basis covers drafting answers: the delivery contract, or consent?
3  Is our masked text still personal data? Do we need the impact file of Art. 20?
4  Does the choice for small firms (Art. 38.2) apply to Co Trang, and to us?
5  When something happens: what has to be reported under Art. 23, paragraphs 1 and 3?
   Who writes the record, who tells the shops?
6  What do we have to say to the shops about the AI, today and if it answers alone? And
   if a shop does not want it (Decree 356, Art. 10.3)? Who is the "provider", you or we?
Answered on ____________   by ____________   Read again when the law or the program changes.`, `Câu hỏi cho luật sư của Cò Trắng                      bọn em soạn câu hỏi, anh chị trả lời

Làm gì          Chương trình soạn câu trả lời cho shop. Nhân viên đọc rồi mới gửi.
Dữ liệu         tên shop, số điện thoại, mã đơn, địa chỉ nằm trong lời nhắn
Ở đâu           máy chủ tại Cò Trắng; chữ đã che gửi tới nhà cung cấp mô hình (nước nào?)
Bao lâu         90 ngày rồi xoá. Kèm bản đồ mọi chỗ có dữ liệu.

1  Bọn em có phải là bên xử lý không? Thoả thuận đã đủ chưa (Nghị định 356, Điều 7.1)?
2  Soạn câu trả lời thì dựa vào đâu: hợp đồng giao hàng, hay phải xin đồng ý?
3  Chữ đã che có còn là dữ liệu cá nhân? Có phải lập hồ sơ theo Điều 20 không?
4  Quyền lựa chọn của doanh nghiệp nhỏ (Điều 38.2) có áp dụng cho Cò Trắng, và cho bọn em?
5  Có chuyện thì những gì phải báo theo Điều 23 khoản 1 và khoản 3? Ai lập biên bản, ai
   báo cho các shop?
6  Phải nói gì với các shop về AI, hôm nay, và nếu sau này nó tự trả lời? Shop nào không
   muốn thì làm sao (Nghị định 356, Điều 10.3)? Ai là "nhà cung cấp", anh chị hay bọn em?
Trả lời ngày ____________   người trả lời ____________   Luật hay chương trình đổi thì hỏi lại.`))}
<p>${t('Six questions with facts cost the lawyer an hour. "Is our AI legal?" costs a month and brings the answer "it depends".', 'Sáu câu hỏi có kèm sự thật thì luật sư mất một giờ. "AI của bên em có hợp pháp không?" thì mất một tháng, và nhận về câu "còn tuỳ".')}</p>
${bay(t('Trap — "we are compliant".', 'Bẫy — "bên em tuân thủ đầy đủ".'), t(
    'It sounds good in an offer, and you cannot know it. You can say what you do: "Telephone numbers are masked, everything is deleted after 90 days, here is the map." Whether that is enough, somebody else signs.',
    'Viết vào báo giá thì nghe hay, mà bạn không thể biết chắc. Bạn nói được mình làm gì: "Số điện thoại được che, sau 90 ngày thì xoá hết, đây là bản đồ." Còn như vậy đã đủ chưa thì người khác ký.'))}
${cauAnh([
    ['I am not a lawyer, but I can tell you what we store and for how long.', 'Em không phải luật sư, nhưng em nói được bên em lưu gì, bao lâu.', 'Somebody asks "Is that legal?"', 'Khi có người hỏi "Vậy có đúng luật không?"'],
    ['We should ask your lawyer today. There may be a deadline.', 'Hôm nay mình nên hỏi luật sư. Có thể có thời hạn.', 'Something has happened', 'Khi vừa xảy ra chuyện'],
    ['Which article says that?', 'Điều nào ghi vậy ạ?', 'Somebody quotes the law from memory', 'Khi có người trích luật theo trí nhớ'],
  ], en)}
${tap(en, t('read one article yourself', 'tự đọc một điều luật'), 30, `<p>${t('Open the Law on Personal Data Protection and read Article 9 (consent). Then look at the last form you filled in on the web. Which purposes did it name? Was there one tick for everything? Was a tick already set?', 'Mở Luật Bảo vệ dữ liệu cá nhân và đọc Điều 9 (sự đồng ý). Rồi nhìn lại biểu mẫu gần nhất bạn điền trên mạng. Nó nêu những mục đích nào? Có phải một ô đánh dấu cho tất cả không? Có ô nào được đánh dấu sẵn không?')}</p>`,
    t('you can name the paragraph on which your judgement rests.', 'bạn nêu được khoản nào làm căn cứ cho nhận xét của mình.'),
    `<p>${t('Typical: one tick "I agree to the terms and to receiving offers". Two purposes in one tick; Article 9.4a asks for consent to each purpose, 9.4b forbids tying them together. A tick that is already set: Decree 356, Article 6.3, forbids consent by default. Whether this form breaks the law, you do not decide. But you would build yours differently.', 'Hay gặp: một ô "Tôi đồng ý với điều khoản và nhận tin khuyến mãi". Hai mục đích trong một ô; Điều 9 khoản 4 điểm a đòi đồng ý cho từng mục đích, điểm b không cho buộc kèm. Ô đánh dấu sẵn: Nghị định 356, Điều 6 khoản 3 không cho đặt mặc định là đồng ý. Biểu mẫu đó có vi phạm không thì bạn không phải người phán. Nhưng biểu mẫu của bạn sẽ làm khác.')}</p>`)}
${thuatNgu([
    [t('Processing party', 'Bên xử lý dữ liệu cá nhân'), t('Works with the data for somebody else, by contract', 'Làm việc với dữ liệu cho bên khác, theo hợp đồng')],
    [t('Consent', 'Sự đồng ý'), t('Freely given, for a named purpose, can be taken back', 'Tự nguyện, cho một mục đích nêu rõ, rút lại được')],
    [t('De-identification', 'Khử nhận dạng'), t('Changing data so that nobody can be recognised any more', 'Biến đổi dữ liệu để không còn nhận ra ai được nữa')],
  ], en)}
${tomTat([
    t('An agreement first, then the data.', 'Có thoả thuận rồi mới nhận dữ liệu.'),
    t('Tell the customer at once. The clock may be running, also at Tet.', 'Báo khách ngay. Đồng hồ có thể đang chạy, kể cả ngày Tết.'),
    t('You bring facts and questions. The lawyer brings the answers.', 'Bạn mang sự thật và câu hỏi tới. Luật sư mang câu trả lời.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-11-4-bao-gia-chay-thu', t('11.4 prices and the paid trial', '11.4 báo giá và chạy thử có trả tiền'))}.</p>`,
});
