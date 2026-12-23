/** 7.1 — Bộ mẫu có nhãn: ba phần, một phần khoá lại; hai người gán cùng phiếu, chỗ lệch là chỗ quy định chưa rõ. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-1-bo-mau', chuong: 7, so: '7.1',
  en: 'Building the labelled set', vi: 'Dựng bộ mẫu có nhãn',
  moTa: '{{e_bo}} real tickets with the right answer next to them, a part that stays locked, and two people who label the same tickets and disagree.|||{{e_bo}} phiếu thật có sẵn đáp án, một phần phải khoá lại, và hai người cùng gán một xấp phiếu mà không giống nhau.',
  L: (t, en) => `
<p class="lead">${t(
    'Dung asks one short question: "Does it work?" You say yes. "How do you know?" You read a day of drafts and two were wrong. That is a story, not a measurement. This chapter turns it into a measurement, and it begins with the dullest object of the whole project: a list of tickets with the right answer next to each one.',
    'Anh Dũng hỏi một câu ngắn: "Nó chạy tốt không?" Bạn nói có. "Sao em biết?" Bạn đã đọc câu nháp của một ngày và thấy hai câu sai. Đó là một câu chuyện, chưa phải phép đo. Chương này biến nó thành phép đo, và mọi thứ bắt đầu từ món chán nhất cả dự án: một danh sách phiếu, cạnh mỗi phiếu là đáp án đúng.')}</p>

<h3>${t('A mock exam and the real exam', 'Đề thi thử và đề thi thật')}</h3>
<p>${t('You practise with old papers until you score full marks. Does that mean you will pass? Only the real paper tells you, because you have never seen it. If somebody shows you the real paper the night before, your mark is worth nothing, although you feel wonderful.', 'Bạn luyện đề cũ tới khi được điểm tối đa. Vậy đã chắc đậu chưa? Chỉ đề thật mới trả lời được, vì bạn chưa thấy nó bao giờ. Nếu tối hôm trước có người đưa bạn xem đề thật, điểm của bạn chẳng còn giá trị gì, dù bạn thấy rất vui.')}</p>
<p>${t('Tickets work the same way. Some are for practice: read them, repair the prompt, read them again. Others stay locked until you believe you are finished.', 'Phiếu cũng vậy. Một phần để luyện: đọc, sửa lời hỏi, đọc lại. Một phần khoá kín cho tới khi bạn tin là mình đã xong.')}</p>

<h3>${t('What goes into the set', 'Bộ mẫu gồm những gì')}</h3>
${bang([t('Part', 'Phần'), t('Tickets', 'Số phiếu'), t('How they were chosen', 'Chọn thế nào'), t('What it is for', 'Để làm gì')], [
    [t('<code>khoa</code> (locked)', '<code>khoa</code>'), '{{e_khoa}}', t('At random from the whole month', 'Bốc ngẫu nhiên trong cả tháng'), t('One honest number at the end', 'Một con số thật thà ở cuối')],
    [t('<code>sua</code> (for repairs), random', '<code>sua</code>, ngẫu nhiên'), '100', t('At random as well', 'Cũng bốc ngẫu nhiên'), t('What a normal day looks like', 'Một ngày bình thường trông ra sao')],
    [t('<code>sua</code> (for repairs), difficult', '<code>sua</code>, ca khó'), '100', t('Tickets on which the rules gave up, and eight that Linh says she often mixes up', 'Những phiếu mà luật chịu thua, và tám phiếu Linh kể là hay bị lẫn'), t('Where mistakes hide', 'Chỗ lỗi hay trốn')],
  ])}
<p>${t('Two kinds were left out on purpose: the 50 tickets from Chapter 1, because the examples in your prompt were written with them in mind, and everything from 24 November, because you have read that day three times. They are the paper you have already seen.', 'Có hai loại cố ý bỏ ra: 50 phiếu của Chương 1, vì các ví dụ trong lời hỏi được viết khi bạn đang nhìn chúng, và mọi phiếu ngày 24/11, vì ngày đó bạn đã đọc ba lần. Chúng là đề đã lộ.')}</p>
<p>${t(`The set is in the <a href="/tai-lieu/fde-co-trang-v1.zip">customer folder</a> as <code>bo-mau.csv</code>. Save the reader as <code>bo_mau.py</code>. Look at what happens when somebody opens the locked part:`, `Bộ mẫu nằm trong <a href="/tai-lieu/fde-co-trang-v1.zip">bộ hồ sơ khách</a>, tệp <code>bo-mau.csv</code>. Lưu phần đọc nó thành <code>bo_mau.py</code>. Để ý chuyện gì xảy ra khi có người mở phần khoá:`)}</p>
${py(CODE['bo_mau.py'])}
<p>${t('The lock is only a notebook: date and name. Nobody is stopped. But whoever has opened it five times this week knows that the number at the end is no longer honest, and so does everybody who reads the notebook.', 'Cái khoá chỉ là một cuốn sổ: ngày và tên. Không ai bị chặn. Nhưng ai đã mở năm lần trong tuần thì biết con số cuối cùng không còn thật thà nữa, và người đọc sổ cũng biết.')}</p>

<h3>${t('Who decides what is right?', 'Ai quyết thế nào là đúng?')}</h3>
<p>${t('Not you. You ask Hanh to label. She is quick, and you are tempted to stop there. Instead you give {{e_cap}} of the same tickets to Mai, who has worked in customer care for four years, and you tell neither of them what the other has written. Then you compare. Save <code>thong_ke.py</code>, a small box of tools for the whole chapter, and <code>nguoi_nhan.py</code>:', 'Không phải bạn. Bạn nhờ chị Hạnh gán nhãn. Chị làm nhanh, và bạn muốn dừng ở đó. Nhưng bạn đưa {{e_cap}} phiếu trong số đó cho Mai, người đã làm chăm sóc khách bốn năm, và không cho ai biết người kia ghi gì. Rồi bạn so. Lưu <code>thong_ke.py</code>, một hộp đồ nghề nhỏ dùng cả chương, và <code>nguoi_nhan.py</code>:')}</p>
${py(CODE['thong_ke.py'])}
${py(CODE['nguoi_nhan.py'])}
${bash('python3 nguoi_nhan.py')}
${ra(OUT['nguoi_nhan.py'])}
${en ? '<p class="ghi-chu">{{e_cap}} tickets, {{e_giong}} the same. Biggest group: Hanh says "where is my order", Mai says "cancel", for messages like "if it is not here this afternoon, cancel it". Next: the system says delivered, the customer has not received it. Hanh: "where is my order", Mai: "damaged or lost".</p>' : ''}
<p>${t('Two experienced people, the same office, the same {{e_cap}} tickets, and they agree on {{e_giong_pct}} percent. So a model that scores {{e_giong_pct}} percent against Hanh may be as good as Mai. Before you demand more from the machine, the people have to agree on what they want.', 'Hai người có kinh nghiệm, cùng văn phòng, cùng {{e_cap}} phiếu, mà giống nhau {{e_giong_pct}} phần trăm. Vậy một mô hình được {{e_giong_pct}} phần trăm so với chị Hạnh có thể giỏi ngang Mai. Muốn đòi máy hơn thế thì con người phải thống nhất mình muốn gì trước đã.')}</p>
<p>${t('The second number, <em>kappa</em>, is stricter. Suppose nine of ten tickets were "where is my order". Two sleepy people who always write that label would agree on every ticket, and it would mean nothing. Kappa removes the part of the agreement that luck would give. 1 is perfect, 0 is what guessing gives. When one label is rare, kappa jumps because of one or two tickets, so always look at the tickets as well. {{kp_nguoi}} is good, with something left to discuss.', 'Con số thứ hai, <em>kappa</em>, khó tính hơn. Giả sử mười phiếu thì chín phiếu là "đơn ở đâu". Hai người ngủ gật cứ ghi nhãn đó sẽ giống nhau hoàn toàn, mà chẳng nói lên điều gì. Kappa trừ đi phần giống nhau do may rủi. 1 là giống hệt, 0 là như đoán mò. Khi một nhãn hiếm gặp, kappa nhảy mạnh chỉ vì một hai phiếu, nên luôn xem luôn cả các phiếu đó. {{kp_nguoi}} là khá, còn vài chỗ phải bàn.')}</p>

<h3>${t('Forty minutes that improve everything', 'Bốn mươi phút làm mọi thứ tốt lên')}</h3>
<p>${t('Print the {{e_lech}} tickets on which they differ. Put both at one table. Do not ask "who is right?" Ask "what should happen next with this ticket?"', 'In {{e_lech}} phiếu mà hai người ghi khác nhau. Mời cả hai ngồi một bàn. Đừng hỏi "ai đúng?". Hãy hỏi "phiếu này rồi phải làm gì tiếp?"')}</p>
${chu(t(`Mai:   "Not here this afternoon, then cancel." He says cancel. So: cancel.
Hanh:  And what would you do with it?
Mai:   Look where the parcel is, and call him.
Hanh:  So he wants his parcel. If you cancel it, he is angry twice.
Mai:   ... True. But then please write that down. I have done it wrong for four years.`, `Mai:   "Chiều nay không tới là huỷ luôn". Người ta nói huỷ mà. Thì là huỷ.
Hạnh:  Rồi em làm gì với phiếu đó?
Mai:   Em xem hàng đang ở đâu, rồi gọi cho người ta.
Hạnh:  Vậy là người ta muốn nhận hàng. Em mà huỷ thật thì họ giận hai lần.
Mai:   ... Ừ ha. Nhưng vậy chị ghi ra giùm. Bốn năm nay em làm sai.`))}
<p>${t('The label is the name of the next action. With this one question most disagreements disappear, and what remains goes into the table with the name of the person who decided. Save the second version as <code>nhan-7b.csv</code>:', 'Nhãn là tên của việc phải làm tiếp. Chỉ với câu hỏi đó, phần lớn chỗ lệch tự biến mất, và phần còn lại được ghi vào bảng kèm tên người quyết. Lưu bản hai thành <code>nhan-7b.csv</code>:')}</p>
${chu(CODE['nhan-7b.csv'])}
${en ? '<p class="ghi-chu">New in this version, each decided by Hanh: a threat to cancel still counts as "where is my order"; "when does the money come" is COD even without the word; "is it lost?" is damaged or lost; asking for another delivery day belongs to change of address.</p>' : ''}
<p>${t('This table is the prompt from lesson 5.2, only better. You have improved the machine without touching the machine.', 'Bảng này chính là lời hỏi ở bài 5.2, chỉ là rõ hơn. Bạn vừa làm cái máy tốt lên mà không đụng vào cái máy.')}</p>
${bay(t('Trap — showing the machine’s answer to the person who labels.', 'Bẫy — cho người gán nhãn xem trước câu trả lời của máy.'), t(
    'It is faster: Hanh only has to correct. But a tired person nods. Then you measure how often Hanh agrees with the machine when the machine speaks first, and that number is always beautiful. Label blind, compare afterwards.',
    'Làm vậy nhanh hơn: chị Hạnh chỉ việc sửa. Nhưng người mệt thì gật. Lúc đó bạn đang đo xem chị Hạnh đồng ý với máy bao nhiêu lần khi máy nói trước, và con số đó lúc nào cũng đẹp. Gán nhãn mà không nhìn, so sau.'))}
${cl('warn', `<p>${t('<strong>A limit of this course.</strong> Co Trang does not exist, and its tickets were produced by a program from a list of sentences, with typing errors added. So tickets in the two parts resemble each other more than real ones would: {{tr_trung}} of the {{e_khoa}} locked tickets reuse a sentence that also stands in the open part. Expect lower numbers with a real customer. The method is the same.', '<strong>Một giới hạn của khoá này.</strong> Cò Trắng không có thật, và các phiếu do một chương trình sinh ra từ một danh sách câu, thêm lỗi gõ. Vì vậy phiếu ở hai phần giống nhau hơn ngoài đời: {{tr_trung}} trên {{e_khoa}} phiếu khoá dùng lại một câu đã có ở phần sửa. Với khách thật, hãy chờ đợi những con số thấp hơn. Cách làm thì không đổi.')}</p>`)}
${cl('info', `<p>${t(`Why a prompt needs a test set at all: ${cs('llm-apps', 'llm-2-4-do-luong-prompt', 'measuring a prompt')}. Sets for agents that take several steps: ${cs('ai-agents', 'agt-7-2-xay-bo-eval', 'building an eval set')} (being written). Here we stay with the part that only a person at the customer can do: getting two colleagues to agree.`, `Vì sao lời hỏi nào cũng cần một bộ thử: ${cs('llm-apps', 'llm-2-4-do-luong-prompt', 'đo lường prompt')}. Bộ thử cho agent làm nhiều bước: ${cs('ai-agents', 'agt-7-2-xay-bo-eval', 'xây bộ eval')} (đang soạn). Ở đây mình chỉ làm phần mà chỉ người ngồi ở chỗ khách mới làm được: khiến hai đồng nghiệp thống nhất với nhau.`)}</p>`)}
${cauAnh([
    ['Please label these without looking at each other’s answers.', 'Hai người gán nhãn giúp em, đừng nhìn bài của nhau.', 'Handing out the tickets', 'Lúc phát phiếu'],
    ['What should happen next with this ticket?', 'Phiếu này rồi phải làm gì tiếp?', 'Two people disagree about a label', 'Khi hai người cãi nhau về một nhãn'],
    ['You two agree on four of five. I cannot ask more from the software yet.', 'Hai người giống nhau bốn trên năm. Em chưa thể đòi phần mềm hơn thế.', 'Somebody demands 99 percent on the first day', 'Khi có người đòi 99 phần trăm ngay ngày đầu'],
  ], en)}
${tap(en, t('a label for the clinic', 'một cái nhãn cho phòng khám'), 25, `<p>${t('The clinic sorts messages into "book", "move", "cancel" and "question for the doctor". Two receptionists label these four: (a) "I cannot come on Friday." (b) "My fever is back, do I need to come earlier?" (c) "Is Dr Lan there on Sunday?" (d) "Forget Friday, I went somewhere else." Where will they differ, and which question settles it?', 'Phòng khám xếp tin nhắn vào "đặt lịch", "dời lịch", "huỷ" và "hỏi bác sĩ". Hai người ở quầy gán nhãn bốn câu: (a) "Thứ Sáu em không tới được." (b) "Em sốt lại rồi, có cần tới sớm hơn không?" (c) "Chủ nhật có bác sĩ Lan không ạ?" (d) "Thôi khỏi thứ Sáu, em khám chỗ khác rồi." Họ sẽ lệch nhau ở đâu, và câu hỏi nào giải quyết được?')}</p>`,
    t('you have written at least one rule with an example and the name of the person who decides.', 'bạn viết được ít nhất một quy định có ví dụ và tên người quyết.'),
    `<p>${t('(a) and (b). For (a), one writes "cancel", the other "move". Next action: call and offer another day, so "move". For (b), "move" would be dangerous: a person has to look at the fever first, so "question for the doctor", and it goes to the front of the queue. The doctor decides that rule, not the reception, and not you.', '(a) và (b). Câu (a), người ghi "huỷ", người ghi "dời lịch". Việc tiếp theo là gọi lại mời ngày khác, vậy là "dời lịch". Câu (b) mà ghi "dời lịch" thì nguy hiểm: phải có người xem chuyện sốt trước, vậy là "hỏi bác sĩ", và đưa lên đầu hàng. Quy định đó do bác sĩ quyết, không phải quầy, cũng không phải bạn.')}</p>`)}
${thuatNgu([
    [t('Golden set', 'Golden set (bộ mẫu có nhãn)'), t('Examples with an agreed right answer', 'Các ví dụ kèm đáp án đã thống nhất')],
    [t('Held-out set', 'Held-out set (bộ khoá)'), t('Examples nobody uses for repairs', 'Phần không ai dùng để sửa')],
    ['Kappa', t('Agreement after luck has been taken out', 'Mức giống nhau sau khi trừ phần may rủi')],
  ], en)}
${tomTat([
    t('Practice on one part, keep the other part locked.', 'Luyện trên một phần, khoá kín phần kia.'),
    t('A label is the name of the next action.', 'Nhãn là tên của việc phải làm tiếp.'),
    t('Where people disagree, the rule is unclear, not the machine.', 'Chỗ con người lệch nhau là chỗ quy định chưa rõ, không phải lỗi của máy.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-2-do-dung', t('7.2 which mistake is expensive', '7.2 lỗi nào đắt'))}.</p>`,
});
