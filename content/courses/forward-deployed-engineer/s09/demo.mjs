/** 9.1 — Demo để ra quyết định: bản đầu đúng giờ mà tệ, bản sau ba phút bằng phiếu thật; để nó từ chối trước mặt khách; ba tầng dự phòng. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-1-demo', chuong: 9, so: '9.1',
  en: 'A demo that helps to decide', vi: 'Buổi demo giúp ra quyết định',
  moTa: 'Three minutes with their own tickets, one moment in which the tool says no, and a last sentence that somebody has to answer.|||Ba phút với chính phiếu của họ, một lúc công cụ nói không, và một câu cuối mà phải có người trả lời.',
  L: (t, en) => `
<p class="lead">${t(
    'Thursday, 14 January, 15:00. Dung has invited two more people: Tam from accounting, and Phong, who runs the East depot. You have five minutes. Most people use them to show what they have built. You need them for something else: from the 25th the whole team should get the drafts, and this last step (lesson 8.5) needs a yes from Dung.',
    'Thứ Năm, 14/1, 15:00. Anh Dũng rủ thêm hai người: chị Tâm bên kế toán, và anh Phong, trưởng kho Đông. Bạn có năm phút. Phần lớn mọi người dùng năm phút đó để khoe thứ mình đã làm. Bạn cần nó cho việc khác: từ ngày 25, cả nhóm phải được dùng câu nháp, và bậc cuối này (bài 8.5) cần cái gật của anh Dũng.')}</p>
${cl('info', `<p>${t(`How to structure a demo for a sprint review, sentence by sentence in English: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-6-2-demo', 'lesson 6.2 of Technical English')}. Here we stay with what is special at a customer’s: their data, their decision, their doubts.`, `Dựng một buổi demo cuối sprint, từng câu bằng tiếng Anh: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-6-2-demo', 'bài 6.2 của khoá Tiếng Anh kỹ thuật')}. Ở đây chỉ nói phần riêng khi demo cho khách: dữ liệu của họ, quyết định của họ, nỗi nghi ngờ của họ.`)}</p>`)}

<h3>${t('Trying on a shoe', 'Thử giày')}</h3>
<p>${t('A bad shoe seller explains the sole, the seam and the factory. A good one asks "where does your old one hurt?", puts one shoe on that foot and says: "Walk to the window." The customer decides while walking. Your demo is the walk to the window, not the talk about the factory.', 'Người bán giày dở thì giảng về đế, về đường may, về nhà máy. Người giỏi hỏi "đôi cũ đau chỗ nào?", xỏ một chiếc vào đúng chân đó rồi nói: "Anh đi thử ra tới cửa sổ." Khách quyết trong lúc đi. Buổi demo của bạn là mấy bước ra tới cửa sổ, không phải bài nói về nhà máy.')}</p>

<h3>${t('The first version, written at 11 p.m.', 'Bản đầu, viết lúc 11 giờ đêm')}</h3>
<p>${t('Write every word down, then let a program read it. <code>do_loi_noi.py</code> counts the words of each scene, adds the seconds in which your hands work, and prints your last sentence. The speaking speed is an assumption: read aloud for one minute, count, and put your own number in.', 'Viết ra từng chữ, rồi để một chương trình đọc. <code>do_loi_noi.py</code> đếm chữ của mỗi cảnh, cộng số giây tay bạn phải làm, và in ra câu cuối cùng. Tốc độ nói là giả định: hãy đọc thành tiếng một phút, đếm, rồi thay con số của bạn vào.')}</p>
${da('<code>do_loi_noi.py</code>', py(CODE['do_loi_noi.py']))}
${da(t('The first script, <code>kich-ban-dau.md</code> (in Vietnamese)', 'Kịch bản đầu, <code>kich-ban-dau.md</code>'), chu(CODE['kich-ban-dau.md']))}
${bash('python3 do_loi_noi.py kich-ban-dau.md')}
${ra(OUT['9_dau'])}
${en ? '<p class="ghi-chu">Scenes: introduction, architecture (seven components), presentation ("this is the send button, this is the bell …"), end. For each: words, seconds needed, seconds allowed, longest sentence. Last sentence: "Thank you for listening."</p>' : ''}
<p>${t('Every scene is in time. The program is content, and the demo is still bad. Look at the other two columns. One sentence has 58 words, nobody can breathe through it. And after 76 seconds, a quarter of your time, Dung has seen seven boxes and not one of his customers. At the end he may clap. There is nothing for him to decide.', 'Cảnh nào cũng đúng giờ. Chương trình hài lòng, mà buổi demo vẫn tệ. Nhìn hai cột còn lại. Có một câu dài 58 chữ, không ai đủ hơi mà đọc. Và sau 76 giây, một phần tư thời gian của bạn, anh Dũng đã thấy bảy cái hộp và chưa thấy một khách nào của mình. Cuối cùng anh có thể vỗ tay. Không có gì để anh quyết cả.')}</p>

<h3>${t('Begin at the end', 'Bắt đầu từ câu cuối')}</h3>
<p>${t('Write the last sentence first: "If next week goes well, I would like to open it for all four. Dung, do you agree?" Now throw out everything he does not need for this answer. The architecture goes. Four scenes remain:', 'Viết câu cuối trước: "Tuần sau mà ổn thì em xin mở cho cả bốn bạn. Anh Dũng đồng ý không ạ?" Giờ thì bỏ hết những gì anh không cần để trả lời câu đó. Kiến trúc ra đi. Còn lại bốn cảnh trước câu hỏi:')}</p>
${bang([t('Scene', 'Cảnh'), t('What they think', 'Họ nghĩ gì'), t('Why it is there', 'Vì sao có nó')], [
    [t('Yesterday', 'Hôm qua'), t('"Yes, that is how it was."', '"Ừ, đúng là vậy."'), t('A real ticket, 10:17, "I have been asking since the morning". Their problem, in their words', 'Một phiếu thật, 10:17, "chị hỏi từ sáng rồi đó". Vấn đề của họ, bằng lời của họ')],
    [t('Now', 'Bây giờ'), t('"That is faster."', '"Vậy nhanh hơn thật."'), t('The same ticket on the new page', 'Đúng phiếu đó, trên trang mới')],
    [t('It stops', 'Nó biết dừng'), t('"Oh. It does not let her."', '"Ủa, nó không cho."'), t('The strongest half minute: you make a mistake on purpose, and the page refuses', 'Nửa phút mạnh nhất: bạn cố ý làm sai, và trang từ chối')],
    [t('It cannot', 'Chưa làm được'), t('"At least he says so."', '"Ít ra em nó nói thẳng."'), t('Three limits, one of which needs Phong', 'Ba giới hạn, trong đó có một cái cần anh Phong')],
  ])}
${chu(CODE['kich-ban-demo.md'])}
${en ? '<p class="ghi-chu">The script. Yesterday: "On 24 November at 10:17 a shop wrote: I have been asking since the morning. Linh opened four windows and called a driver. Such a ticket takes more than five minutes on average. Today I show you only this kind, with exactly this ticket." Now: facts on top, suggested answer below, "it sends nothing by itself". It stops: "Linh is in a hurry and presses send. It refuses: the answer promises a call to the driver, and nobody has called. This is the place where I would like you to look closely." It cannot: no order code, no money, no missing scans, "for the third we need Phong". Question: "This week only Linh uses it. On Monday Ngan joins, Hanh has agreed. If by the end of that week not more than 15 of 100 are wrong, I would like to open it for all four. Dung, do you agree?"</p>' : ''}
${bash('python3 do_loi_noi.py kich-ban-demo.md')}
${ra(OUT['9_demo'])}
<p>${t('About half of the three minutes is silence. That is not empty time. People read the screen, and nobody can read and listen at once. The other two minutes of your five belong to their questions.', 'Chừng một nửa của ba phút là im lặng. Đó không phải thời gian bỏ trống. Mọi người đọc màn hình, mà không ai vừa đọc vừa nghe được. Hai phút còn lại trong năm phút là để họ hỏi.')}</p>

<h3>${t('Ten minutes before', 'Mười phút trước giờ')}</h3>
<p>${t('Press every button once, on a copy. <code>chuan_bi_demo.py</code> opens your three tickets in memory and tells you what the page will say. (It needs today’s drafts, so run <code>soan_ngay.py</code> first. That overwrites <code>nhap-2026-11-24.json</code> of Lab 5, keep a copy if you want one. If you have already built version 1.1 of lesson 8.4 in this folder, it also needs a <code>bac.json</code> with step 3, or the drafts stay hidden. The program tells you.)', 'Bấm thử mọi nút một lần, trên bản sao. <code>chuan_bi_demo.py</code> mở ba phiếu của bạn trong bộ nhớ và cho biết trang sẽ nói gì. (Nó cần câu nháp của bản đang dùng, nên chạy <code>soan_ngay.py</code> trước. Lệnh đó ghi đè <code>nhap-2026-11-24.json</code> của Lab 5, muốn giữ thì chép ra trước. Nếu bạn đã dựng bản 1.1 của bài 8.4 ngay trong thư mục này thì phải có thêm tệp <code>bac.json</code> ở bậc 3, không thì câu nháp bị ẩn. Chương trình sẽ báo cho bạn.)')}</p>
${da('<code>chuan_bi_demo.py</code>', py(CODE['chuan_bi_demo.py']))}
${bash('python3 soan_ngay.py\npython3 chuan_bi_demo.py')}
${ra(OUT['9_chuan_bi'])}
${en ? '<p class="ghi-chu">6046: at the depot, has a draft. Pressing send at once: "This answer says that you are calling the driver. Call, then tick the box, or remove the sentence." 6044: delivered, can be sent. 6037: refused as well. Last line: people in the room will be able to read {{n_ten}} shop names and {{n_ma}} order codes, no telephone numbers. "Is anybody in the room who may not know these?"</p>' : ''}
<p>${t('The last line is a real question. Dung, Tam and Phong work here, so it is fine. For a visitor, a shop owner or your own LinkedIn it is not: then you use the invented data of this course, never the customer’s with a black bar over it.', 'Dòng cuối là một câu hỏi thật. Anh Dũng, chị Tâm, anh Phong là người nhà, nên được. Còn với khách tham quan, chủ shop, hay trang LinkedIn của bạn thì không: lúc đó hãy dùng dữ liệu bịa của khoá này, đừng bao giờ dùng dữ liệu của khách rồi bôi đen vài chỗ.')}</p>

<h3>${t('When it breaks', 'Khi nó hỏng giữa chừng')}</h3>
${bang([t('Floor', 'Tầng'), t('You have', 'Bạn có sẵn'), t('You say', 'Bạn nói')], [
    ['1', t('The page on your own laptop, from the package of lesson 8.2. No network needed', 'Trang trên chính máy bạn, từ gói ở bài 8.2. Không cần mạng'), t('nothing, nobody notices', 'không nói gì, không ai biết')],
    ['2', t('A film of 90 seconds, recorded this morning, with exactly these tickets', 'Một đoạn quay 90 giây, quay sáng nay, đúng mấy phiếu này'), t('"This is from this morning, the same tickets."', '"Đây là bản quay sáng nay, vẫn mấy phiếu này ạ."')],
    ['3', t('The paper drawing from lesson 6.2', 'Bản vẽ giấy ở bài 6.2'), t('"Then I show it to you as we first drew it."', '"Vậy em cho anh chị xem như hồi mình mới vẽ."')],
  ])}
<p>${t('Whatever happens, never repair in front of people. Give it ten seconds, then go one floor down. The question at the end needs no screen at all.', 'Chuyện gì xảy ra thì cũng đừng sửa trước mặt mọi người. Cho nó mười giây, rồi xuống một tầng. Câu hỏi ở cuối thì không cần màn hình nào cả.')}</p>
${bay(t('Trap — hiding the weak place.', 'Bẫy — giấu chỗ yếu.'), t(
    'Somebody will ask "and if there is no order code?" If you had hoped nobody asks, your face says it. Show the weak place yourself, in the fourth scene. Then the same question sounds like interest, and your answer is ready.',
    'Thế nào cũng có người hỏi "không có mã đơn thì sao?". Nếu bạn đang mong không ai hỏi, mặt bạn sẽ nói ra hết. Hãy tự chỉ chỗ yếu, ở cảnh thứ tư. Lúc đó cũng câu hỏi ấy nghe như quan tâm, và bạn đã có câu trả lời.'))}
${cauAnh([
    ['This is a real ticket from November. Do you remember it?', 'Đây là một phiếu thật hồi tháng Mười Một. Anh chị còn nhớ không?', 'The first sentence of a demo', 'Câu mở đầu buổi demo'],
    ['Now I will do something wrong on purpose.', 'Giờ em sẽ cố ý làm sai một thứ.', 'Before the scene in which it refuses', 'Trước cảnh công cụ từ chối'],
    ['What would you want to see before you say yes?', 'Anh cần thấy thêm gì thì mới đồng ý được?', 'The decision does not come', 'Khi người ta chưa quyết được'],
  ], en)}
${tap(en, t('three minutes for the clinic', 'ba phút cho phòng khám'), 30, `<p>${t('You show the reminder tool to the owner and to a doctor who thinks that patients hate machines. Write the last sentence first. Then four scenes, one of them a refusal. Run your text through <code>do_loi_noi.py</code>.', 'Bạn cho chủ phòng khám xem công cụ nhắc lịch, có cả một bác sĩ nghĩ rằng bệnh nhân ghét máy móc. Viết câu cuối trước. Rồi bốn cảnh, trong đó có một cảnh nó từ chối. Cho lời của bạn chạy qua <code>do_loi_noi.py</code>.')}</p>`,
    t('no sentence is longer than 20 words, and the last one ends with a question mark.', 'không câu nào dài quá 20 chữ, và câu cuối cùng kết thúc bằng dấu hỏi.'),
    `<p>${t('Last sentence: "May we send it to your ten patients of next Tuesday, doctor?" Refusal: you try to send a reminder with a diagnosis in it, and the tool does not let you. That scene is for the doctor, not for the owner. He has come to see whether his patients are safe.', 'Câu cuối: "Mình gửi thử cho mười bệnh nhân thứ Ba tới của bác sĩ được không ạ?" Cảnh từ chối: bạn thử gửi một tin nhắc có ghi chẩn đoán, và công cụ không cho. Cảnh đó dành cho bác sĩ, không phải cho chủ. Ông tới để xem bệnh nhân của mình có an toàn không.')}</p>`)}
${thuatNgu([
    ['Demo', t('Showing a working thing to somebody who has to decide', 'Cho người phải quyết xem một thứ đang chạy')],
    [t('Call to action', 'Call to action (câu chốt)'), t('The one thing you ask for at the end', 'Đúng một điều bạn xin ở cuối')],
    [t('Fallback', 'Phương án dự phòng (fallback)'), t('What you show when the first way fails', 'Thứ bạn đưa ra khi cách đầu hỏng')],
  ], en)}
${tomTat([
    t('Write the last sentence first.', 'Viết câu cuối trước tiên.'),
    t('Let the tool refuse once, on purpose.', 'Cố ý để công cụ từ chối một lần.'),
    t('Do not repair in front of people. Go one floor down.', 'Đừng sửa trước mặt mọi người. Xuống một tầng dự phòng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-2-cap-nhat-tuan', t('9.2 updates for three readers', '9.2 cập nhật cho ba người đọc'))}.</p>`,
});
