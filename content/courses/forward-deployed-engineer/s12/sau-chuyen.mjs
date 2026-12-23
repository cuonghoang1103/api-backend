/** 12.5 — Chất liệu của sáu câu chuyện và câu bị hỏi xoáy. Khuôn STAR: link sang interview-prep, không dạy lại. Con số lấy từ _so.mjs. */
import { bai, bang, bay, cauAnh, chu, cl, cs, da, fd, tap, thuatNgu, tomTat } from '../_chung.mjs';

/** Một câu chuyện: tên, sự thật, điều mình làm, câu hỏi xoáy [hỏi, đáp]. */
const chuyen = (t, { ten, suThat, lam, xoay, xem }) => `
<h4>${t(...ten)}</h4>
<ul>
<li><strong>${t('Facts', 'Sự thật')}:</strong> ${t(...suThat)}</li>
<li><strong>${t('What you did', 'Bạn đã làm gì')}:</strong> ${t(...lam)}</li>
<li><strong>${t('Open for it', 'Mở ra cho xem')}:</strong> ${t(...xem)}</li>
</ul>
${da(t('They dig deeper. Answer aloud before you open', 'Họ hỏi xoáy. Trả lời thành tiếng rồi hãy mở'), xoay.map(([h, d]) => `<p><strong>${t(...h)}</strong><br>${t(...d)}</p>`).join('\n'))}`;

export default bai({
  slug: 'fde-12-5-sau-cau-chuyen', chuong: 12, so: '12.5',
  en: 'Six stories from this course', vi: 'Sáu câu chuyện từ khoá này',
  moTa: 'Raw material with numbers, and the nasty second question for each. Then your own project in the same form, with one real failure.|||Chất liệu có con số, và câu hỏi xoáy thứ hai cho từng chuyện. Rồi tới đồ án của bạn theo cùng khuôn, có một lần thất bại thật.',
  L: (t, en) => `
<p class="lead">${t(
    '"Tell me about a time when the data was wrong." You have lived through six such moments with Co Trang. But a story that you have lived is not yet one that you can tell. And the first answer is never the problem. The second question is.',
    '"Kể một lần dữ liệu bị sai đi." Với Cò Trắng, bạn đã trải qua sáu khoảnh khắc như vậy. Nhưng chuyện đã trải qua chưa phải là chuyện kể được. Và câu trả lời đầu tiên không bao giờ là vấn đề. Vấn đề là câu hỏi thứ hai.')}</p>
${cl('info', `<p>${t(`The form for telling (situation, task, action, result) stands in ${cs('interview-prep', 'pv-2-2-star', 'STAR stories')}, telling about failure in ${cs('interview-prep', 'pv-2-3-su-co', 'lesson 2.3')}, model answers in ${cs('interview-prep', 'pv-10-3-nam-cau-chuyen', 'five stories')}. Here you get the material and the questions that hurt.`, `Khuôn để kể (tình huống, nhiệm vụ, hành động, kết quả) nằm ở ${cs('interview-prep', 'pv-2-2-star', 'câu chuyện STAR')}, kể về thất bại ở ${cs('interview-prep', 'pv-2-3-su-co', 'bài 2.3')}, bài mẫu ở ${cs('interview-prep', 'pv-10-3-nam-cau-chuyen', 'năm câu chuyện')}. Ở đây bạn nhận chất liệu, và những câu hỏi làm mình đau.`)}</p>`)}

<h3>${t('Photos from a trip', 'Ảnh chuyến đi chơi')}</h3>
<p>${t('Somebody shows you 400 photos of his holiday. After ten you look for the door. Another one shows a single picture: "Here the bus broke down, and this woman cooked for all of us." You ask what happened then. One moment, one person, one turn. The interviewer wants to ask further. Give him a handle.', 'Có người cho bạn xem 400 tấm ảnh đi chơi. Tới tấm thứ mười bạn đã nhìn ra cửa. Người khác chỉ đưa một tấm: "Chỗ này xe hỏng, và cô này nấu cơm cho cả xe." Bạn hỏi rồi sao nữa. Một khoảnh khắc, một con người, một chỗ rẽ. Người phỏng vấn muốn được hỏi tiếp. Hãy chìa cho họ cái tay cầm.')}</p>

<h3>${t('Six stories', 'Sáu câu chuyện')}</h3>
<p>${t('Before each of them, always: "a simulated customer from a course".', 'Trước chuyện nào cũng nói: "một khách mô phỏng trong khoá học".')}</p>
${chuyen(t, { ten: ['1. The sound (found the real problem)', '1. Tiếng chuông (tìm ra vấn đề thật)'],
    suThat: ['Customers waited {{cho}} minutes. Work was {{phut_xu_ly}} of them, {{phut_cho_mo}} were waiting for somebody to open the ticket. The owner had asked for a chatbot.', 'Khách chờ {{cho}} phút. Làm việc chỉ {{phut_xu_ly}} phút, còn {{phut_cho_mo}} phút là chờ có người mở phiếu. Ông chủ thì xin chatbot.'],
    lam: ['Sat next to an agent on four mornings, timed {{qs}} tickets, drew the path, suggested a sound and a duty plan before any AI.', 'Ngồi cạnh một nhân viên bốn buổi sáng, bấm giờ {{qs}} phiếu, vẽ đường đi, đề nghị chuông và lịch trực trước khi nói tới AI.'],
    xem: ['the sheet with the times (1.3) and the process (1.4)', 'bảng bấm giờ (1.3) và sơ đồ quy trình (1.4)'],
    xoay: [[['"{{qs}} tickets from one agent. Is that enough?"', '"{{qs}} phiếu của một nhân viên. Đủ không em?"'], ['For the waiting time I used all {{phieu}} tickets of the month from the database. The {{qs}} only tell what the hands do. For another agent I do not know it.', 'Thời gian chờ thì em lấy từ cả {{phieu}} phiếu trong tháng, trong cơ sở dữ liệu. {{qs}} phiếu kia chỉ cho biết tay làm những gì. Với nhân viên khác thì em chưa biết.']],
      [['"So was it the sound that helped?"', '"Vậy chính tiếng chuông có tác dụng à?"'], ['I cannot say. Sound, duty plan and drafts came together. To know it, one of them should have started two weeks earlier. I would do that today.', 'Em không nói được. Chuông, lịch trực và câu nháp vào cùng một lúc. Muốn biết thì phải cho một thứ vào trước hai tuần. Giờ làm lại em sẽ làm vậy.']]] })}
${chuyen(t, { ten: ['2. Ten receipts too many (a bug that shows no error)', '2. Dư mười phiếu thu (lỗi mà không báo lỗi)'],
    suThat: ['An old accounting interface answers "maybe later". Trying again blindly made {{gui_tho}} receipts instead of {{gui_can}}, {{gui_thua_tien}} million dong too much. No error message.', 'Phần mềm kế toán cũ hay trả lời "để sau". Cứ gửi lại một cách ngây thơ thì ra {{gui_tho}} phiếu thay vì {{gui_can}}, dư {{gui_thua_tien}} triệu đồng. Không có dòng báo lỗi nào.'],
    lam: ['Gave each receipt its own mark, read back before sending again, and compared both sides at the end.', 'Đánh dấu riêng cho từng phiếu, đọc lại trước khi gửi lại, và cuối cùng so hai bên với nhau.'],
    xem: ['the output of both programs (4.2)', 'kết quả của cả hai chương trình (4.2)'],
    xoay: [[['"Who would have noticed it without you?"', '"Không có em thì ai phát hiện?"'], ['The accountant, at the end of the month, by hand. That is why the program compares both sides itself.', 'Chị kế toán, cuối tháng, dò bằng tay. Vì vậy chương trình phải tự so hai bên.']],
      [['"And if the reading back fails too?"', '"Đọc lại mà cũng hỏng thì sao?"'], ['It waits and tries again, six times. Then it stops with the code of the parcel, and a person looks. It never sends without having asked first.', 'Nó đợi rồi thử lại, sáu lần. Rồi dừng, ghi mã đơn đó ra, và có người vào xem. Chưa hỏi được thì nó không bao giờ gửi.']]] })}
${chuyen(t, { ten: ['3. The owner’s friendly sentence (saying no)', '3. Câu thân thiện của ông chủ (nói không)'],
    suThat: ['The owner wanted friendlier answers. By the rules the new version got {{n_tong}} of {{n_tong}}. Read closely, a part of the drafts promised things that nobody knew.', 'Ông chủ muốn câu trả lời thân thiện hơn. Theo luật thì bản mới được {{n_tong}} trên {{n_tong}}. Đọc kỹ thì có những câu hứa điều chẳng ai biết chắc.'],
    lam: ['Read ten drafts although the score was perfect. One said "will be delivered soon" about a parcel that nobody could find. Showed him this one customer, not a percentage.', 'Vẫn đọc mười câu, dù điểm tuyệt đối. Có câu ghi "sẽ sớm được giao" cho một đơn chưa ai tìm ra. Cho anh xem đúng một khách đó, không đưa phần trăm.'],
    xem: ['the page from Lab 7: score, draft, the command that stopped it', 'trang giấy của Lab 7: điểm số, câu nháp, cái lệnh đã chặn'],
    xoay: [[['"He pays you. Why do you not simply do it?"', '"Người ta trả tiền mà. Sao em không làm luôn?"'], ['Because he pays for fewer angry customers. The friendly part stayed, the promise went out.', 'Vì anh ấy trả tiền để bớt khách giận. Phần thân thiện giữ lại, phần hứa thì bỏ.']],
      [['"Your rules gave full marks. So your rules were bad?"', '"Luật của em chấm điểm tối đa. Vậy luật dở à?"'], ['Yes, for this mistake they were blind. That is why somebody reads ten drafts before every new version.', 'Dạ, với lỗi này thì luật bị mù. Vì vậy trước mỗi bản mới phải có người đọc mười câu.']]] })}
${chuyen(t, { ten: ['4. Green averages, one depot on fire (data)', '4. Trung bình xanh, một kho đang cháy (dữ liệu)'],
    suThat: ['On Friday every average was green. But {{b2_sai}} drafts with wrong facts were rejected, {{b2_dong_sai}} of them from the East depot.', 'Thứ Sáu, số trung bình nào cũng xanh. Nhưng có {{b2_sai}} câu nháp sai sự thật bị gạt đi, {{b2_dong_sai}} câu là của kho Đông.'],
    lam: ['Divided by depot, read the {{b2_dong_sai}}, found new telephones without a SIM card. The model was right, the system was wrong.', 'Chia theo kho, đọc {{b2_dong_sai}} câu đó, tìm ra mấy điện thoại mới chưa có SIM. Mô hình nói đúng, hệ thống ghi sai.'],
    xem: ['the weekly report with the line "one decision" (7.6)', 'báo cáo tuần có dòng "một quyết định" (7.6)'],
    xoay: [[['"Why did you not find it earlier?"', '"Sao không phát hiện sớm hơn?"'], ['It began on Wednesday, and I only looked closely on Friday. Since then the report shows the three depots next to each other.', 'Nó bắt đầu từ thứ Tư, mà thứ Sáu em mới nhìn kỹ. Từ đó báo cáo để ba kho cạnh nhau.']],
      [['"Six SIM cards. Is that engineering?"', '"Sáu cái SIM. Đó mà là kỹ thuật à?"'], ['It was the cheapest repair. A better model would have repeated the wrong fact more nicely.', 'Đó là cách sửa rẻ nhất. Mô hình xịn hơn thì chỉ nhắc lại điều sai cho hay hơn.']]] })}
${chuyen(t, { ten: ['5. The page believed it was three in the morning (a failure, and yours)', '5. Trang tưởng đang ba giờ sáng (thất bại, và là của bạn)'],
    suThat: ['On a new server the list was empty in the morning. {{v_den}} shops waited, the longest 1 hour 39 minutes. The server ran on another time zone, and the program had taken the clock of the machine for granted.', 'Trên máy chủ mới, sáng ra danh sách trống trơn. {{v_den}} shop phải chờ, lâu nhất 1 giờ 39 phút. Máy chủ chạy múi giờ khác, còn chương trình thì cứ tin đồng hồ của máy.'],
    lam: ['First the old way: the mailbox, oldest message first. Then the cause. Then the program got its own time zone, instead of trusting the machine.', 'Trước hết quay về cách cũ: hộp thư, tin cũ nhất trước. Rồi mới tìm nguyên nhân. Rồi chương trình tự đặt múi giờ, không tin đồng hồ của máy nữa.'],
    xem: ['the report of one page without a guilty person (8.8)', 'báo cáo một trang, không có người có lỗi (8.8)'],
    xoay: [[['"Whose fault was it?"', '"Lỗi của ai?"'], ['Mine. Khoa moved a server, that is his job. My program should have asked which clock it lives on.', 'Của em. Anh Khoa chuyển máy chủ, đó là việc của anh ấy. Chương trình của em đáng ra phải hỏi nó đang chạy theo giờ nào.']],
      [['"What would have been worse?"', '"Còn có thể tệ hơn thế nào?"'], ['The afternoon. The list would have looked full, with old facts on it. An empty list shouts, a wrong one is silent.', 'Buổi chiều. Danh sách trông đầy đủ, mà sự thật trên đó đã cũ. Danh sách trống thì la lên, danh sách sai thì im lặng.']]] })}
${chuyen(t, { ten: ['6. The number that stood still (honest with yourself)', '6. Con số đứng yên (thật với chính mình)'],
    suThat: ['Five weeks after the handover "sent unchanged" stood at {{q5_nguyen}} of 100, as good as ever. Only {{q5_nhin}} of them had been looked at for 8 seconds or longer, in the first week {{q1_nhin}}. (Simulated weeks.)', 'Năm tuần sau bàn giao, "gửi nguyên" vẫn là {{q5_nguyen}} trên 100, đẹp như cũ. Nhưng chỉ {{q5_nhin}} câu được nhìn từ 8 giây trở lên, tuần đầu là {{q1_nhin}}. (Các tuần giả lập.)'],
    lam: ['Did not celebrate. Looked at the time between opening and sending, told the head of the team, without names.', 'Không ăn mừng. Xem khoảng thời gian từ lúc mở tới lúc gửi, báo cho trưởng nhóm, không nêu tên ai.'],
    xem: ['the table of five weeks (10.2)', 'bảng năm tuần (10.2)'],
    xoay: [[['"So people have stopped reading?"', '"Vậy là mọi người không đọc nữa?"'], ['I only know that they are faster. Why, one has to ask them.', 'Em chỉ biết là họ nhanh hơn. Vì sao thì phải hỏi họ.']],
      [['"Why did you not give the names to the boss?"', '"Sao em không đưa tên cho sếp?"'], ['We had promised the team that the log is not for that. With names they would learn to wait eight seconds, not to read.', 'Bọn em đã hứa với cả nhóm là nhật ký không dùng cho việc đó. Có tên thì họ sẽ học cách đợi tám giây, không phải cách đọc.']]] })}

<h3>${t('Which story for which question?', 'Câu hỏi nào dùng chuyện nào?')}</h3>
${bang([t('They ask for', 'Họ hỏi về'), t('Story', 'Chuyện')], [
    [t('a vague problem that you made clear', 'một vấn đề mơ hồ mà bạn làm rõ'), '1, 4'],
    [t('bad data', 'dữ liệu tệ'), '4, 2'],
    [t('saying no to somebody important', 'nói không với người quan trọng'), '3'],
    [t('a failure', 'một lần thất bại'), t('5, and then one of your own', '5, rồi một chuyện của chính bạn')],
    [t('how you know that it works', 'sao biết nó có tác dụng'), '6, 1'],
    [t('working with people who did not want to', 'làm việc với người không muốn'), t('your real customer (12.6)', 'khách thật của bạn (12.6)')],
  ])}

<h3>${t('Your own project', 'Đồ án của chính bạn')}</h3>
<p>${t('Course stories are a rehearsal. The one they remember is yours. Six lines, nothing more:', 'Chuyện trong khoá học là để tập. Chuyện họ nhớ là chuyện của bạn. Sáu dòng, không hơn:')}</p>
${chu(t(`Who           the booking page for lab rooms, my class of 32
Turn          in week two, two groups stood in front of the same door
Number        9 double bookings among 71 (counted by hand, afterwards)
I did         a rule in the database, not in the page. I, not "we"
Now           0 in the four weeks after that. Then the term ended
Wrong of me   I had tested alone, with one browser`, `Ai            trang đặt phòng lab, lớp mình 32 người
Chỗ rẽ        tuần thứ hai, hai nhóm cùng đứng trước một cửa
Con số        9 lần trùng trong 71 lượt đặt (đếm tay, về sau)
Mình làm      đặt luật trong cơ sở dữ liệu, không đặt ở trang. "Mình", không phải "nhóm"
Giờ           bốn tuần sau đó 0 lần. Rồi hết học kỳ
Mình sai      chỉ tự thử một mình, bằng một trình duyệt`))}
<p>${t('(An example, invented.) The last line is the one that makes the other five believable.', '(Ví dụ, đặt ra.) Dòng cuối là dòng làm năm dòng kia đáng tin.')}</p>
${bay(t('Trap — a failure that is a compliment.', 'Bẫy — thất bại mà hoá ra tự khen.'), t(
    '"My weakness is that I am too careful." Everybody sees through it. A failure has a date, somebody who had trouble because of it, and something you do differently since. If nobody had trouble, it is another story.',
    '"Điểm yếu của em là em cẩn thận quá." Ai cũng nhìn ra. Một lần thất bại phải có ngày, có người chịu phiền vì nó, và có một điều từ đó bạn làm khác đi. Nếu không ai phiền gì thì đó là chuyện khác rồi.'))}
<p>${t('And one rule for all numbers: only say a number if you can answer "how did you measure that?" in one sentence. Otherwise say "I did not measure it". That sentence is rare, and it sounds like an engineer.', 'Và một luật cho mọi con số: chỉ nói con số nào mà bạn trả lời được "đo bằng cách nào?" trong một câu. Không thì nói "em chưa đo". Câu đó hiếm khi nghe thấy, và nghe rất ra kỹ sư.')}</p>
${cauAnh([
    ['The number was green, but one depot was on fire.', 'Con số thì xanh, mà một kho đang cháy.', 'Story 4 in one sentence', 'Chuyện 4 trong một câu'],
    ['That was my mistake. The program trusted the clock.', 'Đó là lỗi của em. Chương trình cứ tin cái đồng hồ.', 'Story 5', 'Chuyện 5'],
    ['I can\'t tell which one helped. Next time I would test them one by one.', 'Em không biết chắc cái nào có tác dụng. Lần sau em sẽ thử từng cái một.', '"So what helped?"', '"Vậy cái gì có tác dụng?"'],
    ['I did not measure that.', 'Cái đó em chưa đo.', 'Always allowed', 'Lúc nào cũng được nói'],
  ], en)}
${tap(en, t('three levels deep', 'ba tầng câu hỏi'), 45, `<ol>
<li>${t('Choose two stories from above and one of your own. Tell each aloud in 90 seconds, recorded.', 'Chọn hai chuyện ở trên và một chuyện của bạn. Kể to từng chuyện trong 90 giây, có ghi âm.')}</li>
<li>${t('Ask CuongMini: "Here is my story. Ask three questions, each about my last answer. Do not be polite."', 'Nhờ CuongMini: "Đây là chuyện của tôi. Hỏi ba câu, câu sau hỏi vào câu trả lời trước. Đừng nể."')}</li>
<li>${t('Where you hesitate for more than five seconds: go back to the lesson and look it up.', 'Chỗ nào ngập ngừng quá năm giây thì quay lại bài đó mà xem.')}</li>
</ol>`, t('the third answer is still true, and you have said "I do not know" at least once.', 'câu trả lời thứ ba vẫn là sự thật, và bạn đã nói "em không biết" ít nhất một lần.'), null)}
${thuatNgu([
    [t('Follow-up question', 'Follow-up (câu hỏi xoáy)'), t('A question into your last answer', 'Câu hỏi khoét vào câu trả lời vừa rồi')],
    [t('Trade-off', 'Trade-off (đánh đổi)'), t('What you gave up in order to get something', 'Bạn bỏ cái gì để được cái gì')],
    [t('Ownership', 'Ownership (nhận trách nhiệm)'), t('"That was my decision", also when it was wrong', '"Đó là quyết định của em", kể cả khi nó sai')],
  ], en)}
${tomTat([
    t('One moment, one number, one turn.', 'Một khoảnh khắc, một con số, một chỗ rẽ.'),
    t('Prepare the second question, not the first answer.', 'Chuẩn bị cho câu hỏi thứ hai, không phải câu trả lời đầu.'),
    t('No number without "how did you measure it".', 'Không nói con số nào mà không biết nó đo bằng cách nào.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-6-khach-that', t('🧪 the final project', '🧪 dự án cuối'))}.</p>`,
});
