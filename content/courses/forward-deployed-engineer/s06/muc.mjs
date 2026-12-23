/** 6.1 — Sáu mức tự chủ; trần do "sai thì sao" quyết, lên mức do bằng chứng quyết; 22 câu không sai chưa nói lên nhiều. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-1-muc-tu-chu', chuong: 6, so: '6.1',
  en: 'How much may it do alone?', vi: 'Nó được tự làm tới đâu?',
  moTa: 'Six levels from "a person does it" to "it acts alone", a ceiling set by the cost of a mistake, and how many flawless answers count as evidence.|||Sáu mức, từ "người làm" tới "tự làm", cái trần do giá của một lần sai quyết định, và bao nhiêu câu không sai thì mới gọi là bằng chứng.',
  L: (t, en) => `
<p class="lead">${t(
    'After Lab 5 Dung is impressed. "Then why do we still need somebody to press the button?" Two weeks earlier Hanh said: "I would not dare to let it talk to customers." Both are asking the same question, and you should not answer it with a feeling.',
    'Sau Lab 5, anh Dũng rất ưng. "Vậy sao còn phải có người bấm nút?" Hai tuần trước, chị Hạnh nói: "Để nó tự nói với khách thì chị không dám." Cả hai đang hỏi cùng một câu, và bạn không nên trả lời bằng cảm giác.')}</p>

<h3>${t('A new driver', 'Một tài xế mới')}</h3>
<p>${t('On his first day a new driver rides along. Then he drives while somebody sits next to him. After a month he drives alone in his own district, and a year later through the mountains at night. Nobody asks "do we trust him, yes or no?" They ask: trust him with what, and what have we seen so far?', 'Ngày đầu, tài xế mới ngồi ghế phụ. Rồi anh lái, có người ngồi cạnh. Một tháng sau anh chạy một mình trong quận quen, và một năm sau thì chạy đèo ban đêm. Không ai hỏi "có tin anh ta không, có hay không?". Người ta hỏi: tin anh ta làm việc gì, và tới giờ mình đã thấy những gì?')}</p>

<h3>${t('Six levels', 'Sáu mức')}</h3>
${bang([t('Level', 'Mức'), t('What the software does', 'Phần mềm làm gì'), t('At Co Trang', 'Ở Cò Trắng')], [
    ['0', t('Nothing. A person does it', 'Không gì cả. Người làm'), t('Calling a driver, calming an angry customer', 'Gọi tài xế, xoa dịu khách đang giận')],
    ['1', t('Shows the facts', 'Hiện sự thật'), t('Lost parcels: Linh sees the last scan and writes herself', 'Hàng mất: Linh thấy lượt quét cuối rồi tự viết')],
    ['2', t('Suggests what to do', 'Gợi ý nên làm gì'), t('"Old scan, better call the driver"', '"Lượt quét đã cũ, nên gọi tài xế"')],
    ['3', t('Prepares it, a person approves every single one', 'Soạn sẵn, người duyệt từng cái'), t('<strong>Replies to "where is my order"</strong>', '<strong>Trả lời "đơn ở đâu"</strong>')],
    ['4', t('Acts alone, a person checks samples afterwards', 'Tự làm, người xem lại vài mẫu'), t('Nothing yet', 'Chưa có gì')],
    ['5', t('Acts alone', 'Tự làm'), t('Finding the order code, sorting, fetching the scan', 'Tìm mã đơn, gán nhãn, lấy lượt quét')],
  ])}
<p>${t('Give every <em>step</em> a level, never the whole system. The steps from lesson 2.1 now sit on three different levels, and that is normal.', 'Đặt mức cho từng <em>bước</em>, đừng đặt cho cả hệ thống. Các bước ở bài 2.1 giờ nằm ở ba mức khác nhau, và đó là chuyện bình thường.')}</p>

<h3>${t('The ceiling: what if it is wrong?', 'Cái trần: lỡ sai thì sao?')}</h3>
<p>${t('Three questions set the highest level that is allowed at all, however good the software is: How bad is a mistake? Can it be undone? Will somebody notice? Save as <code>muc_tu_chu.py</code>:', 'Ba câu hỏi định ra mức cao nhất được phép, dù phần mềm có giỏi tới đâu: sai thì hại cỡ nào? Có lùi lại được không? Có ai nhận ra không? Lưu thành <code>muc_tu_chu.py</code>:')}</p>
${py(CODE['muc_tu_chu.py'])}
${bash('python3 muc_tu_chu.py')}
${ra(OUT['muc_tu_chu.py'])}
${en ? '<p class="ghi-chu">First block, highest level for: finding the code (5, acts alone), sorting (5), last scan (5), answering "where is my order" (3, prepared, a person approves), promising compensation (1, shows facts). Second block: after n answers in a row without a mistake, the true error rate may still be as high as …</p>' : ''}
<p>${t('A sent message cannot be taken back, and Vy repeats it to her own customer. So "where is my order" stays at level 3, even if the drafts were perfect. This is not distrust of the model. It is the same reason why a surgeon counts the sponges.', 'Tin đã gửi thì không rút lại được, và chị Vy nói lại với khách của chị. Nên "đơn ở đâu" dừng ở mức 3, kể cả khi câu nháp hoàn hảo. Đây không phải là không tin mô hình. Cũng như bác sĩ mổ vẫn đếm lại bông gạc.')}</p>

<h3>${t('Evidence: how often did it go well?', 'Bằng chứng: bao nhiêu lần trót lọt?')}</h3>
<p>${t('Look at the second block. Suppose Linh sends {{d_nhap}} drafts in one day and all are right. It feels like proof. But a system that is wrong in 12 of 100 cases also produces such a lucky day now and then. To say "at most 1 in 100", the number in your scope document, you need about 300 in a row without a mistake.', 'Nhìn khối thứ hai. Giả sử trong một ngày Linh gửi {{d_nhap}} câu nháp và câu nào cũng đúng. Cảm giác như đã chứng minh xong. Nhưng một hệ thống cứ 100 câu sai 12 câu thỉnh thoảng cũng có một ngày may mắn như vậy. Muốn nói "nhiều nhất 1 trên 100", con số trong bản phạm vi, bạn cần chừng 300 câu liền không sai.')}</p>
<p>${t('There is a rule for the back of an envelope: after <em>n</em> flawless cases, the error rate may still be about 3 divided by <em>n</em>. Ten cases: 30 percent. A hundred: 3 percent. Tell this to Dung with his own numbers, and "two weeks of parallel running" stops sounding like an excuse.', 'Có một mẹo tính nhẩm: sau <em>n</em> ca không sai, tỷ lệ sai thật vẫn có thể tới chừng 3 chia cho <em>n</em>. Mười ca: 30 phần trăm. Một trăm ca: 3 phần trăm. Nói điều này với anh Dũng bằng chính con số của anh, thì "chạy song song hai tuần" không còn nghe như một cái cớ.')}</p>

<h3>${t('Moving up, and moving down', 'Lên mức, và xuống mức')}</h3>
${chu(t(`Levels at Co Trang                                 agreed with Hanh, 14 December

Step                     Now   May rise to   Needs                      Decides
Sort the ticket           5         5        -                          -
Reply "where is it"       3         3        ceiling: cannot be undone  -
Reply "we have no         3         4        300 sent unchanged, none   Hanh
 scan yet, we are                            wrong, and a way to
 looking into it"                            correct it within an hour
Anything about money      1         1        Dung's rule                Dung

Down again: at once, by anybody in the team, without a reason.
Up again: only Hanh, only on a Monday, only with the numbers on the table.`, `Các mức ở Cò Trắng                              thống nhất với chị Hạnh, 14/12

Bước                      Nay   Được lên tới   Cần gì                      Ai quyết
Gán nhãn phiếu             5         5         -                           -
Trả lời "đơn ở đâu"        3         3         trần: không rút lại được    -
Trả lời "chưa có lượt      3         4         300 câu gửi nguyên, không   chị Hạnh
 quét mới, em đang                              câu nào sai, và có cách
 kiểm tra"                                      đính chính trong một giờ
Mọi thứ dính tới tiền      1         1         luật của anh Dũng           anh Dũng

Xuống mức: ngay lập tức, ai trong nhóm cũng được, không cần lý do.
Lên mức: chỉ chị Hạnh, chỉ vào thứ Hai, chỉ khi có con số trên bàn.`))}
<p>${t('Notice how different the last two lines are. Going down has to be easy, or people hide their doubts. Going up has to be a decision, or it simply happens one busy Friday.', 'Để ý hai dòng cuối khác nhau thế nào. Xuống mức phải thật dễ, không thì người ta giấu nỗi nghi ngờ. Lên mức phải là một quyết định, không thì nó tự xảy ra vào một chiều thứ Sáu bận rộn.')}</p>
${bay(t('Trap — "a person is always in the loop".', 'Bẫy — "lúc nào cũng có người duyệt mà".'), t(
    'Many companies write this sentence and feel safe. But a person who approves 200 drafts an hour is not a check, she is a machine with a pulse. Level 3 is only real if the person has the facts, the time and the right to say no. The next lesson builds exactly that.',
    'Nhiều công ty viết câu này rồi yên tâm. Nhưng một người duyệt 200 câu mỗi giờ thì không phải là chốt kiểm, chỉ là cái máy biết thở. Mức 3 chỉ có thật khi người duyệt có sự thật, có thời gian và có quyền nói không. Bài sau dựng đúng thứ đó.'))}
${cl('info', `<p>${t(`Agents that choose their own steps need the same table, only with more rows: ${cs('ai-agents', 'agt-6-2-xac-nhan-nguoi', 'human confirmation')} in AI Agents & LLM Evaluation (being written).`, `Agent tự chọn bước đi cũng cần đúng cái bảng này, chỉ là nhiều dòng hơn: bài ${cs('ai-agents', 'agt-6-2-xac-nhan-nguoi', 'xác nhận của con người')} trong khoá AI Agents & LLM Evaluation (đang soạn).`)}</p>`)}
${cauAnh([
    ['The question is not whether we trust it. It is what we trust it with.', 'Câu hỏi không phải là có tin nó không. Là tin nó làm việc gì.', 'Two people argue about "AI, yes or no"', 'Khi hai người cãi nhau "có AI hay không"'],
    ['Twenty good answers are a good day, not a proof.', 'Hai mươi câu đúng là một ngày tốt, chưa phải bằng chứng.', 'Somebody wants to skip the approval', 'Khi có người muốn bỏ bước duyệt'],
    ['Anybody may switch it down. Only Hanh may switch it up.', 'Ai cũng được hạ mức. Chỉ chị Hạnh được nâng.', 'Explaining the rule to the team', 'Khi nói luật cho cả nhóm'],
  ], en)}
${tap(en, t('levels for the clinic', 'các mức cho phòng khám'), 20, `<p>${t('The clinic’s tool can (a) remind patients of tomorrow’s appointment, (b) move an appointment when a patient asks for it, (c) answer "may I eat before the blood test?". Give each its ceiling and the evidence for one step up.', 'Công cụ của phòng khám có thể (a) nhắc lịch hẹn ngày mai, (b) dời lịch khi bệnh nhân nhờ, (c) trả lời "xét nghiệm máu có được ăn trước không?". Cho mỗi việc một cái trần, và bằng chứng để lên một mức.')}</p>`,
    t('at least one of them has a low ceiling, although it would be easy to automate.', 'ít nhất một việc có trần thấp, dù tự động hoá nó rất dễ.'),
    `<p>${t('(a) 5: a wrong reminder is annoying and the desk notices. (b) 3, later 4: two patients in one slot can be repaired, but somebody must look every day. (c) 1: a wrong answer can spoil a treatment and nobody would notice. Show the leaflet that a doctor has written, word for word, as in lesson 5.4.', '(a) 5: nhắc sai thì khó chịu, và quầy sẽ thấy. (b) 3, sau này 4: hai người trùng một giờ thì sửa được, nhưng mỗi ngày phải có người xem. (c) 1: trả lời sai có thể hỏng cả đợt điều trị mà không ai biết. Chỉ hiện tờ hướng dẫn do bác sĩ viết, nguyên văn, như bài 5.4.')}</p>`)}
${thuatNgu([
    [t('Autonomy', 'Autonomy (mức tự chủ)'), t('How much a system may do without asking', 'Hệ thống được làm tới đâu mà không phải hỏi')],
    [t('Human in the loop', 'Human in the loop (người trong vòng)'), t('A person decides before anything happens', 'Có người quyết trước khi việc gì xảy ra')],
    [t('Ceiling', 'Trần (ceiling)'), t('The highest level allowed, whatever the quality', 'Mức cao nhất được phép, dù chất lượng ra sao')],
  ], en)}
${tomTat([
    t('Levels belong to steps, not to systems.', 'Mức là của từng bước, không phải của cả hệ thống.'),
    t('The cost of a mistake sets the ceiling, evidence sets the pace.', 'Giá của một lần sai đặt ra cái trần, bằng chứng đặt ra tốc độ.'),
    t('Three divided by n: what n flawless cases really prove.', 'Ba chia cho n: n ca không sai thật ra chứng minh được chừng đó.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-2-man-hinh-duyet', t('6.2 designing the approval screen with Linh', '6.2 thiết kế màn hình duyệt cùng Linh'))}.</p>`,
});
