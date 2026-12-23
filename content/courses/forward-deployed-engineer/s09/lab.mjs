/** Lab 9 — quay demo năm phút tiếng Việt, hai phút tiếng Anh; gọi cho anh Dũng nóng ruột; ba tin nhắn; tự chấm rồi nhờ người khác chấm. */
import { bai, bang, bash, bay, chu, cl, da, fd, ra, TAI, tomTat } from '../_chung.mjs';
import { OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-7-lab-buoi-demo', chuong: 9, so: '9.7', type: 'EXERCISE',
  en: '🧪 Lab 9: record your demo and your update', vi: '🧪 Lab 9: quay buổi demo và bản cập nhật',
  moTa: 'Two recordings, one difficult call and three messages. You mark yourself first, and then somebody who may say no.|||Hai đoạn quay, một cuộc gọi khó và ba tin nhắn. Bạn tự chấm trước, rồi tới một người được phép nói không.',
  L: (t, en) => `
<p class="lead">${t('About three and a half hours, best on two days. You will not enjoy your own voice. Nobody does. After the third recording it becomes a tool.', 'Chừng ba tiếng rưỡi, chia hai ngày thì tốt hơn. Bạn sẽ không thích giọng của mình. Ai cũng vậy. Tới lần quay thứ ba thì nó thành công cụ.')}</p>
<p>${t(`Needed: the page of Chapters 6 to 8, the scripts of this chapter, the <a href="${TAI}">customer folder</a>, and any program that records your screen with sound. (Mac: Cmd+Shift+5. Windows 11: the Snipping Tool.) On screen only the invented data of this course, never the data of a real customer.`, `Cần có: trang của Chương 6 tới 8, các tệp của chương này, <a href="${TAI}">bộ hồ sơ khách</a>, và một chương trình quay được màn hình có tiếng. (Mac: Cmd+Shift+5. Windows 11: Snipping Tool.) Trên màn hình chỉ có dữ liệu bịa của khoá này, không bao giờ là dữ liệu của khách thật.`)}</p>

<h3>${t('Task 1: five minutes in Vietnamese (70 minutes)', 'Việc 1: năm phút tiếng Việt (70 phút)')}</h3>
<ol>
<li>${t('Choose three other tickets, not those of lesson 9.1. One must be refused by the page. In the morning there are no others of this kind, so let your demo begin at 14:30 with <code>GIO_DAU</code>. <code>chuan_bi_demo.py</code> tells you which tickets fit.', 'Chọn ba phiếu khác, không lấy phiếu của bài 9.1. Phải có một phiếu mà trang từ chối. Buổi sáng không còn phiếu nào như vậy, nên hãy cho buổi demo bắt đầu lúc 14:30 bằng <code>GIO_DAU</code>. <code>chuan_bi_demo.py</code> cho bạn biết phiếu nào hợp.')}</li>
<li>${t('Write your last sentence. Then the other scenes, as <code>kich-ban-demo.md</code>.', 'Viết câu cuối cùng. Rồi mới viết các cảnh còn lại, theo dạng của <code>kich-ban-demo.md</code>.')}</li>
<li>${t('Measure your own speed first: read any scene aloud for a minute and count. Put the number at the top of <code>do_loi_noi.py</code>.', 'Đo tốc độ của chính bạn trước: đọc to một cảnh trong một phút rồi đếm chữ. Thay con số đó vào đầu tệp <code>do_loi_noi.py</code>.')}</li>
<li>${t('Record. Watch it <strong>without sound</strong> once: can one still see what happens? Then only the sound: does one understand it without the picture? Record again.', 'Quay. Xem lại một lần <strong>tắt tiếng</strong>: còn hiểu chuyện gì đang diễn ra không? Rồi chỉ nghe tiếng: không có hình thì còn hiểu không? Quay lại.')}</li>
</ol>
${bash('python3 soan_ngay.py\nexport GIO_DAU="2026-11-24 14:30:00"      # Windows PowerShell: $env:GIO_DAU = "2026-11-24 14:30:00"\npython3 chuan_bi_demo.py 6072 6071 6068    # số phiếu của bạn\npython3 do_loi_noi.py kich-ban-cua-em.md')}

<h3>${t('Task 2: two minutes in English (50 minutes)', 'Việc 2: hai phút tiếng Anh (50 phút)')}</h3>
<p>${t('For somebody who visits the company and knows nothing. Begin with <code>kich-ban-en.md</code> and change it until it sounds like you. No sentence longer than 18 words. Practise with the <a href="/tai-lieu/fde-luyen-noi.html">sixty sentences</a> first, then record without reading from the paper. A small mistake that you correct calmly may stay in.', 'Cho một người ghé thăm công ty và chưa biết gì. Bắt đầu từ <code>kich-ban-en.md</code>, sửa tới khi nghe giống bạn. Không câu nào quá 18 chữ. Tập với <a href="/tai-lieu/fde-luyen-noi.html">sáu mươi câu</a> trước, rồi quay mà không nhìn giấy đọc. Lỡ nói sai một chút rồi bình tĩnh sửa lại thì cứ để nguyên.')}</p>

<h3>${t('Task 3: Dung is impatient (30 minutes)', 'Việc 3: anh Dũng đang nóng ruột (30 phút)')}</h3>
<p>${t('Ask a friend or CuongMini to play him. Give this card, and do not read it yourself more than once:', 'Nhờ một người bạn hoặc CuongMini đóng vai anh. Đưa tấm thẻ này, còn bạn chỉ đọc nó một lần thôi:')}</p>
${chu(t(`You are Dung, owner of a delivery company. You have four minutes and a bad day.
You have seen the demo. You interrupt after about 20 seconds.
You say, in any order:
 - "Nice. And when does it answer by itself?"
 - "My friend's company has a chatbot that does everything."
 - "Can you do the money questions by Friday as well?"
You become friendly when somebody gives you one clear number, and says what he will
NOT do and why. You hang up if you hear the word "algorithm".`, `Bạn là anh Dũng, chủ một công ty giao hàng. Bạn có bốn phút và một ngày tồi tệ.
Bạn đã xem demo. Người ta nói chừng 20 giây là bạn cắt lời.
Bạn nói, thứ tự nào cũng được:
 - "Hay. Rồi bao giờ nó tự trả lời luôn?"
 - "Bên công ty bạn anh có con chatbot làm được hết."
 - "Thứ Sáu này làm luôn mấy câu hỏi tiền được không?"
Bạn dịu xuống khi người ta đưa đúng một con số rõ ràng, và nói mình sẽ KHÔNG làm gì,
vì sao. Bạn cúp máy nếu nghe thấy chữ "thuật toán".`))}
<p>${t('Afterwards write down in one line each: which number did you give? What did you refuse? What did you promise, and until when? If you cannot answer the third question, you have promised too much.', 'Xong thì ghi mỗi ý một dòng: bạn đã đưa con số nào? Bạn đã từ chối gì? Bạn đã hứa gì, hạn khi nào? Không trả lời được câu thứ ba nghĩa là bạn hứa nhiều quá rồi.')}</p>

<h3>${t('Task 4: three messages (30 minutes)', 'Việc 4: ba tin nhắn (30 phút)')}</h3>
<p>${t('It is Friday, 29 January. Take the output of <code>ba_nguoi_doc.py</code>, but this time the six SIM cards have arrived and you will be two days late with the address changes. Write to Dung, Hanh and Khoa, at most 60 words each. Read each message aloud and ask: what does this person do <em>next</em>?', 'Hôm nay là thứ Sáu 29/1. Lấy kết quả của <code>ba_nguoi_doc.py</code>, nhưng lần này sáu cái SIM đã về, còn bạn sẽ trễ hai ngày với phần đổi địa chỉ. Viết cho anh Dũng, chị Hạnh, anh Khoa, mỗi tin nhiều nhất 60 chữ. Đọc to từng tin rồi hỏi: người này sẽ làm gì <em>tiếp theo</em>?')}</p>

<h3>${t('Rubric (10 points, pass at 7)', 'Thang điểm (10 điểm, đạt từ 7)')}</h3>
<p>${t('Mark yourself before anybody else does. Then ask somebody who has never seen the project, and compare. Where you differ by two points, watch the recording together.', 'Tự chấm trước khi có ai chấm. Rồi nhờ một người chưa từng thấy dự án, và đem ra so. Chỗ nào lệch nhau hai điểm thì cùng xem lại đoạn quay.')}</p>
${bang([t('Criterion', 'Tiêu chí'), t('How to check', 'Kiểm thế nào'), t('Points', 'Điểm')], [
    [t('A customer’s ticket is on the screen within 30 seconds', 'Trong 30 giây đầu đã thấy phiếu của khách'), t('stopwatch', 'đồng hồ bấm giờ'), '1'],
    [t('The tool refuses something, and you say why', 'Công cụ từ chối một việc, và bạn nói vì sao'), t('see the recording', 'xem đoạn quay'), '2'],
    [t('You name a limit yourself', 'Bạn tự nói ra một giới hạn'), t('before anybody asks', 'trước khi có ai hỏi'), '1'],
    [t('The last sentence is a question that can be answered with yes or no', 'Câu cuối là câu hỏi trả lời được bằng có hoặc không'), t('<code>do_loi_noi.py</code> prints it', '<code>do_loi_noi.py</code> in ra'), '1'],
    [t('English: not read, no sentence longer than 18 words, no apology', 'Tiếng Anh: không đọc giấy, không câu nào quá 18 chữ, không xin lỗi'), t('listener with closed eyes', 'người nghe nhắm mắt'), '2'],
    [t('Dung: one number, one clear no, one promise with a date', 'Anh Dũng: một con số, một câu từ chối rõ, một lời hứa có ngày'), t('your three lines', 'ba dòng bạn ghi'), '2'],
    [t('Three messages, exchanged they would be useless', 'Ba tin nhắn, gửi nhầm người là vô dụng'), t('exchange them', 'thử tráo'), '1'],
  ])}
${da(t('What a script looks like that is in time and good', 'Một kịch bản vừa đúng giờ vừa tốt trông ra sao'), `${ra(OUT['9_demo'])}
<p>${t('This is the one from lesson 9.1. Yours will have other numbers. Look only at the column with the longest sentence and at the last line.', 'Đây là bản ở bài 9.1. Bản của bạn sẽ ra số khác. Chỉ cần nhìn cột câu dài nhất và dòng cuối cùng.')}</p>`)}
${bay(t('Trap — recording until it is perfect.', 'Bẫy — quay tới khi hoàn hảo.'), t(
    'The eleventh version is smooth and dead. Three recordings are enough: one to be shocked, one to repair, one to keep. The customer will see you live anyway, and there you have exactly one.',
    'Bản thứ mười một thì trơn tru mà vô hồn. Ba lần quay là đủ: một lần để giật mình, một lần để sửa, một lần để giữ. Đằng nào khách cũng gặp bạn trực tiếp, và lúc đó bạn chỉ có đúng một lần.'))}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the two minutes in English, with subtitles, as the first thing on your project page. Under it one line: "Invented company, real program, all numbers come from the data set." Few applicants show how they talk to a customer. For this job it is what people want to see first.', 'đoạn hai phút tiếng Anh, có phụ đề, đặt trên cùng trang dự án. Bên dưới một dòng: "Công ty hư cấu, chương trình thật, mọi con số lấy từ bộ dữ liệu." Ít người nộp đơn cho thấy mình nói chuyện với khách ra sao. Với nghề này, đó là thứ người ta muốn xem đầu tiên.')}</p>`)}
${cl('info', `<p>${t('Practise single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 9.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 9.')}</p>`)}
${tomTat([
    t('Watch once without sound, listen once without a picture.', 'Xem một lần tắt tiếng, nghe một lần không hình.'),
    t('One number, one no, one promise with a date.', 'Một con số, một câu không, một lời hứa có ngày.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-8-quiz', t('Chapter 9 quiz', 'Quiz Chương 9'))}.</p>`,
});
