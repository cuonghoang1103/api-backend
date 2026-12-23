/** 7.2 — Lỗi nào đắt: precision và recall bằng phút của Linh; 82 trên 100 chắc tới đâu; bản hai của bảng nhãn; mô hình lớn có hơn không. */
import { bai, bang, bash, bay, cauAnh, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-2-do-dung', chuong: 7, so: '7.2',
  en: 'Which mistake is expensive?', vi: 'Lỗi nào đắt?',
  moTa: 'Rules against a model on the same {{e_sua}} tickets, two kinds of mistakes with two different prices, and how much {{ek1_luat}} out of 100 really tells you.|||Luật đấu với mô hình trên cùng {{e_sua}} phiếu, hai loại lỗi với hai cái giá khác nhau, và {{ek1_luat}} trên 100 thật ra nói được tới đâu.',
  L: (t, en) => `
<p class="lead">${t(
    'Today you measure the first step of the machine: does it recognise what a ticket is about? The easy way is one number, "{{e1_mh}} of {{e_sua}} right". The honest way asks a second question: and the wrong ones, what do they cost?',
    'Hôm nay bạn đo bước đầu tiên của cái máy: nó có nhận ra phiếu nói về chuyện gì không? Cách dễ là một con số, "đúng {{e1_mh}} trên {{e_sua}}". Cách thật thà thì hỏi thêm: còn mấy phiếu sai, chúng tốn bao nhiêu?')}</p>

<h3>${t('Two smoke alarms', 'Hai cái chuông báo cháy')}</h3>
<p>${t('One rings whenever you make toast. The other is silent when the kitchen burns. Both are "wrong now and then", and nobody would call them equally bad. The first one costs you nerves. The second one costs you the house. Yet if you count only "how often was it right", the silent one wins, because on most days nothing burns.', 'Một cái kêu mỗi lần bạn nướng bánh mì. Cái kia im re khi bếp cháy. Cả hai đều "thỉnh thoảng sai", nhưng không ai nói chúng tệ như nhau. Cái đầu làm bạn bực. Cái sau làm bạn mất nhà. Vậy mà nếu chỉ đếm "đúng bao nhiêu lần" thì cái im re lại thắng, vì phần lớn các ngày chẳng cháy gì cả.')}</p>

<h3>${t('Three ways, the same tickets', 'Ba cách, cùng một xấp phiếu')}</h3>
<p>${t('Rules alone, the model alone, and what you built in Chapter 5: rules first, the model only for what they leave. Save as <code>do_nhan.py</code>:', 'Chỉ luật, chỉ mô hình, và thứ bạn đã dựng ở Chương 5: luật trước, phần nào luật chịu thua mới hỏi mô hình. Lưu thành <code>do_nhan.py</code>:')}</p>
${py(CODE['do_nhan.py'])}
${bash('python3 do_nhan.py sua 1')}
${ra(OUT['do_nhan.py'])}
${en ? '<p class="ghi-chu">chỉ luật = rules only, chỉ mô hình = model only, luật trước = rules first. "Riêng phần kho / ngau-nhien" = only the difficult / only the random tickets. Below: which label was written as which other label.</p>' : ''}
<p>${t('Read the lines about the two parts. On normal tickets, "rules first" gets {{e1_ngau}} of 100. On the difficult ones {{e1_kho}}. If you report only the average, a customer with difficult tickets will feel cheated, and one with easy tickets will wonder why you worry.', 'Đọc hai dòng nói riêng từng phần. Với phiếu bình thường, "luật trước" đúng {{e1_ngau}} trên 100. Với phiếu khó thì {{e1_kho}}. Nếu chỉ báo con số trung bình, khách có nhiều phiếu khó sẽ thấy bị lừa, còn khách toàn phiếu dễ thì không hiểu bạn lo cái gì.')}</p>

<h3>${t('Two mistakes, two prices', 'Hai loại lỗi, hai cái giá')}</h3>
<p>${t('Follow one ticket through the page from Chapter 6. Only tickets labelled "where is my order" get a draft. So there are two ways to be wrong:', 'Đi theo một phiếu qua trang ở Chương 6. Chỉ phiếu mang nhãn "đơn ở đâu" mới có câu nháp. Vậy có hai cách sai:')}</p>
${bang([t('Mistake', 'Lỗi'), t('What happens to Linh', 'Linh gặp chuyện gì'), t('Name', 'Tên gọi')], [
    [t('It <strong>misses</strong> a question about an order', '<strong>Sót</strong> một phiếu hỏi đơn'), t('No draft. She searches and writes, as she did before you came', 'Không có câu nháp. Linh tự tra, tự viết, như trước khi có bạn'), t('low <em>recall</em>', '<em>recall</em> thấp')],
    [t('It <strong>grabs</strong> a ticket about something else', '<strong>Vơ nhầm</strong> một phiếu nói chuyện khác'), t('A useless draft. She reads it, rejects it, then starts', 'Một câu nháp vô dụng. Linh đọc, bỏ, rồi mới bắt đầu làm'), t('low <em>precision</em>', '<em>precision</em> thấp')],
  ])}
<p>${t('<em>Recall</em>: of all tickets that really ask about an order, how many did it find? <em>Precision</em>: of all tickets that it calls so, how many really are? You need not remember the words. Remember the two questions, and put minutes behind them. Save as <code>loi_dat.py</code>:', '<em>Recall</em>: trong mọi phiếu thật sự hỏi đơn, nó tìm ra bao nhiêu? <em>Precision</em>: trong mọi phiếu nó bảo là hỏi đơn, bao nhiêu phiếu đúng vậy? Không cần nhớ hai chữ đó. Hãy nhớ hai câu hỏi, rồi gắn số phút vào chúng. Lưu thành <code>loi_dat.py</code>:')}</p>
${py(CODE['loi_dat.py'])}
${bash('python3 loi_dat.py')}
${ra(OUT['loi_dat.py'])}
${en ? '<p class="ghi-chu">Block 1: how sure is {{kl_do}} out of 100? Block 2, for 100 random tickets: precision, recall, wrongly grabbed (nhầm), missed (sót), minutes lost (mất … phút). Block 3: the tickets that were wrongly taken for "where is my order".</p>' : ''}
<p>${t('The rules never grab a wrong ticket, and they miss one question in three. That is the silent alarm, only cheap: at worst Linh works as she always did. So at Co Trang a miss costs more minutes, but a wrong grab costs trust. For "damaged or lost" it is the other way round: a shop whose goods arrived broken and who is told "your parcel is at the depot" loses the 48 hours in which it may complain. That label needs high recall, whatever it costs in precision.', 'Luật không bao giờ vơ nhầm, và cứ ba phiếu hỏi đơn thì sót một. Đó là cái chuông im re, nhưng rẻ: tệ nhất thì Linh làm như xưa nay vẫn làm. Vậy ở Cò Trắng, sót thì tốn nhiều phút hơn, còn vơ nhầm thì mất lòng tin. Với nhãn "hư hỏng, mất" thì ngược lại: shop nhận hàng vỡ mà được trả lời "đơn đang ở kho" sẽ lỡ mất 48 giờ được khiếu nại. Nhãn đó cần recall cao, dù precision có thấp đi.')}</p>

<h3>${t('How sure is {{kl_do}} out of 100?', '{{kl_do}} trên 100 thì chắc tới đâu?')}</h3>
<p>${t('Look at the first block again. If you measure {{kl_do}} of 100, the truth may be anywhere between {{kl_lo}} and {{kl_hi}} percent. With 50 tickets the range is twenty points wide, and with 1,000 it is five. Rule of thumb: 100 tickets give you about ten points to each side at worst. So "we went from 82 to 85" with 100 tickets is not an improvement. It is weather.', 'Nhìn lại khối đầu tiên. Bạn đo được {{kl_do}} trên 100 thì con số thật có thể nằm bất kỳ đâu từ {{kl_lo}} tới {{kl_hi}} phần trăm. Với 50 phiếu, khoảng đó rộng hai mươi điểm, và với 1.000 phiếu thì còn năm điểm. Mẹo nhớ: 100 phiếu thì xê dịch tối đa chừng mười điểm mỗi bên. Vì vậy "từ 82 lên 85" đo trên 100 phiếu chưa phải là tiến bộ. Đó là thời tiết.')}</p>

<h3>${t('Repair, measure, then open the lock', 'Sửa, đo, rồi mới mở khoá')}</h3>
<p>${t('Now use the table that Hanh and Mai agreed on in lesson 7.1, and one new rule for "not here, then cancel":', 'Giờ dùng bảng nhãn mà chị Hạnh và Mai đã thống nhất ở bài 7.1, và thêm một luật cho câu "không tới là huỷ":')}</p>
${bash('python3 do_nhan.py sua 2\npython3 do_nhan.py khoa 1\npython3 do_nhan.py khoa 2')}
${bang([t('Rules first, then the model', 'Luật trước, rồi mô hình'), t('Old table', 'Bảng nhãn cũ'), t('New table', 'Bảng nhãn mới')], [
    [t('{{e_sua}} tickets used for repairs', '{{e_sua}} phiếu dùng để sửa'), '{{e1_gop}}', '{{e2_gop}}'],
    [t('{{e_khoa}} locked tickets', '{{e_khoa}} phiếu khoá'), '{{ek1_gop}}', '{{ek2_gop}}'],
  ])}
${da(t('Full output of the third command', 'Kết quả đầy đủ của lệnh thứ ba'), ra(OUT.do_khoa))}
<p>${t('What do you tell Dung? Not "from {{e1_gop}} to {{e2_gop}}". You had read those tickets while you wrote the table. The locked part says: from {{ek1_gop}} to {{ek2_gop}} of 100, which is nothing you could prove. Both sentences are true together: the table repaired the difficult tickets, and on a normal day difficult tickets are rare. The honest sentence is: "On ordinary tickets it was already good. We have repaired the kinds that annoyed Linh most."', 'Bạn nói gì với anh Dũng? Không phải "từ {{e1_gop}} lên {{e2_gop}}". Bạn đã đọc những phiếu đó trong lúc viết bảng. Phần khoá thì nói: từ {{ek1_gop}} lên {{ek2_gop}} trên 100, tức là chẳng chứng minh được gì. Cả hai đều đúng: bảng mới đã chữa được phiếu khó, và trong một ngày bình thường thì phiếu khó không nhiều. Câu thật thà là: "Phiếu thường thì trước giờ nó đã làm tốt. Tụi em vừa chữa mấy loại làm Linh bực nhất."')}</p>

<h3>${t('Is the locked part really new?', 'Phần khoá có thật sự lạ không?')}</h3>
<p>${t('{{ek2_gop}} of 100 sounds wonderful. So you try to destroy it before somebody else does. How many locked tickets are only old sentences with another order code? <code>trung_cau.py</code> removes codes, accents and greetings, and compares:', '{{ek2_gop}} trên 100 nghe thật thích. Vậy hãy tự tìm cách phá nó trước khi có người khác phá. Bao nhiêu phiếu khoá chỉ là câu cũ, thay mã đơn? <code>trung_cau.py</code> bỏ mã, dấu, lời chào, rồi so:')}</p>
${da('<code>trung_cau.py</code>', py(CODE['trung_cau.py']))}
${ra(OUT['trung_cau.py'])}
${en ? '<p class="ghi-chu">{{tr_trung}} of 100 locked tickets reuse a sentence from the open part. Then for each table: familiar sentences (câu quen) and new ones (câu lạ), how many right, and the range.</p>' : ''}
<p>${t('So {{ek2_gop}} mostly says that the table handles sentences it has met. Only {{tr_la_tong}} tickets were really new. All {{tr_la}} of them were right, and that is good news, but with {{tr_la_tong}} tickets the truth may be as low as {{tr_la_lo}} percent. This is the number for Dung: "on new kinds of sentences between {{tr_la_lo}} and 100, we need more of them." We found this only because a reviewer counted. A program made our tickets, but real customers copy their own messages too. Always compare the sentences, not only the ticket numbers.', 'Vậy {{ek2_gop}} chủ yếu cho biết bảng nhãn xử được câu nó đã gặp. Chỉ có {{tr_la_tong}} phiếu là lạ thật. Cả {{tr_la}} phiếu đều đúng, đó là tin vui, nhưng với {{tr_la_tong}} phiếu thì con số thật có thể chỉ là {{tr_la_lo}} phần trăm. Đây mới là con số để nói với anh Dũng: "với câu kiểu mới thì đâu đó từ {{tr_la_lo}} tới 100, bọn em cần thêm phiếu." Bọn mình chỉ biết chuyện này nhờ có người soát ngồi đếm. Phiếu ở đây do chương trình sinh ra, nhưng khách thật cũng hay chép lại tin nhắn của chính họ. Luôn so câu chữ, đừng chỉ so số phiếu.')}</p>

<h3>${t('Would a bigger model help?', 'Đổi mô hình lớn hơn thì sao?')}</h3>
<p>${t('Somebody will ask, so measure it once. The large model from lesson 5.5, alone, with the old table: {{eks_mh}} of 100 on the locked tickets. The small one: {{ek1_mh}}. No difference that you could prove, at about {{g_lan}} times the price. The table was the problem, not the size of the model. That is usual.', 'Thế nào cũng có người hỏi, nên đo một lần cho xong. Mô hình lớn ở bài 5.5, làm một mình, với bảng nhãn cũ: đúng {{eks_mh}} trên 100 phiếu khoá. Mô hình nhỏ: {{ek1_mh}}. Không có khác biệt nào chứng minh được, mà giá gấp chừng {{g_lan}} lần. Vấn đề nằm ở bảng nhãn, không nằm ở cỡ mô hình. Chuyện này rất thường gặp.')}</p>
${bay(t('Trap — one number for the boss.', 'Bẫy — một con số cho sếp.'), t(
    '"{{e1_mh}} of {{e_sua}} right, so 82 percent" sounds clear and hides everything: which tickets, which mistakes, how sure. Always give three things: the number, the range, and the worst mistake in the words of a customer.',
    '"Đúng {{e1_mh}} trên {{e_sua}}, vậy là 82 phần trăm" nghe rõ ràng mà giấu hết: phiếu loại nào, sai kiểu gì, chắc tới đâu. Luôn đưa đủ ba thứ: con số, khoảng của nó, và lỗi tệ nhất kể bằng lời của một khách.'))}
${cl('info', `<p>${t(`Where the range comes from, step by step: ${cs('statistics-data-science', 'stats-ds-4-4-khoang-tin-cay', 'confidence intervals')} (being written). For this project the function <code>khoang</code> is enough.`, `Cái khoảng đó tính ra sao, từng bước một: ${cs('statistics-data-science', 'stats-ds-4-4-khoang-tin-cay', 'khoảng tin cậy')} (đang soạn). Với dự án này thì hàm <code>khoang</code> là đủ.`)}</p>`)}
${cauAnh([
    ['It rarely grabs the wrong ticket, but it misses some.', 'Nó ít khi vơ nhầm, nhưng có sót.', 'Explaining the two mistakes without the technical words', 'Khi giải thích hai loại lỗi mà không dùng thuật ngữ'],
    ['Eighty-two out of a hundred means somewhere between {{kl_lo}} and {{kl_hi}}.', '{{kl_do}} trên 100 nghĩa là đâu đó từ {{kl_lo}} tới {{kl_hi}}.', 'Somebody celebrates three points more', 'Khi có người ăn mừng vì tăng ba điểm'],
    ['I have read those tickets, so that number does not count.', 'Mấy phiếu đó em đọc rồi, nên con số đó không tính.', 'You are asked for the better of two numbers', 'Khi được hỏi con số đẹp hơn'],
  ], en)}
${tap(en, t('which one hurts at the clinic?', 'ở phòng khám, lỗi nào đau hơn?'), 20, `<p>${t('A program marks messages as "urgent" so that a nurse reads them at once. On 200 messages: 10 are really urgent. It marks 25, among them 9 of the 10. Calculate precision and recall. Is it good? Then the same for a program that marks 7, all of them correct.', 'Một chương trình đánh dấu tin nhắn "khẩn" để y tá đọc ngay. Trong 200 tin có 10 tin khẩn thật. Nó đánh dấu 25 tin, trong đó có 9 trên 10 tin khẩn. Tính precision và recall. Vậy có tốt không? Rồi tính cho một chương trình chỉ đánh dấu 7 tin, đúng cả 7.')}</p>`,
    t('you can say in one sentence, without technical words, which program you would switch on.', 'bạn nói được trong một câu, không thuật ngữ, là sẽ bật chương trình nào.'),
    `<p>${t('First program: precision 9 of 25, 36 percent, recall 9 of 10. Second: precision 100 percent, recall 7 of 10. Switch on the first. Sixteen unnecessary looks cost a nurse perhaps ten minutes, one missed fever may cost a life. And the one that it missed? Read that message today.', 'Chương trình đầu: precision 9 trên 25, tức 36 phần trăm, recall 9 trên 10. Chương trình sau: precision 100 phần trăm, recall 7 trên 10. Bật cái đầu. Mười sáu lần xem thừa tốn của y tá chừng mười phút, còn sót một ca sốt có thể mất một mạng người. Còn tin mà nó đã sót? Hãy đọc tin đó ngay hôm nay.')}</p>`)}
${thuatNgu([
    ['Precision', t('Of what it calls X, how much is X', 'Trong những gì nó gọi là X, bao nhiêu đúng là X')],
    ['Recall', t('Of all X, how much it found', 'Trong mọi X, nó tìm ra bao nhiêu')],
    [t('Confidence interval', 'Confidence interval (khoảng tin cậy)'), t('Where the true value probably lies', 'Nơi con số thật có lẽ đang nằm')],
  ], en)}
${tomTat([
    t('Count the two kinds of mistakes separately, and give each a price.', 'Đếm riêng hai loại lỗi, và gắn cho mỗi loại một cái giá.'),
    t('A hundred tickets cannot prove three points.', 'Một trăm phiếu không chứng minh được ba điểm.'),
    t('Better rules for people beat a bigger model.', 'Quy định rõ hơn cho con người thắng mô hình lớn hơn.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-3-llm-cham', t('7.3 a model as the judge, and its traps', '7.3 dùng mô hình để chấm, và các bẫy'))}.</p>`,
});
