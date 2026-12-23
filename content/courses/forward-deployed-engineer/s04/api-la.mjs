/** 4.1 — Tài liệu API năm 2016 sai chỗ nào: dò bằng một tệp nhỏ, ghi câu trả lời thật thành mẫu để test, viết cho bên cung cấp. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, TAI, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-1-goi-api-la', chuong: 4, so: '4.1',
  en: 'An API with an old manual', vi: 'Một API có tài liệu cũ',
  moTa: 'Ask the system itself, keep its real answers as test samples, and write to a vendor who does not reply.|||Hỏi thẳng hệ thống, giữ câu trả lời thật làm mẫu để test, và viết cho bên cung cấp mãi không trả lời.',
  L: (t, en) => `
<p class="lead">${t(
    'Tam keeps the cash in Excel, although the company has accounting software. Typing about {{thu_ngay}} receipts a day into it would eat her evenings. After the reconciliation in Chapter 3, Dung asks: "Can your program enter them?" It is a new wish, so you write it down as a change, exactly as in Chapter 2. Then Khoa sends you the manual, with the warning he gave you in the interview: it is very old. Last update: March 2016.',
    'Chị Tâm vẫn ghi tiền thu hộ bằng Excel, dù công ty có phần mềm kế toán. Gõ tay chừng {{thu_ngay}} phiếu thu mỗi ngày vào đó thì hết cả buổi tối. Sau lần đối chiếu ở Chương 3, anh Dũng hỏi: "Chương trình của em nhập luôn được không?" Đây là việc mới, nên bạn ghi thành một thay đổi, đúng như Chương 2. Rồi anh Khoa gửi tài liệu, kèm lời anh đã nói lúc phỏng vấn: nó cũ lắm. Cập nhật lần cuối: tháng 3 năm 2016.')}</p>

<h3>${t('The address on an old invitation', 'Địa chỉ trên tấm thiệp cũ')}</h3>
<p>${t('An invitation from ten years ago says "blue gate, second floor". You do not argue with the card. You go there and look: the gate is green now and the office has moved to the third floor. A manual is such a card. The running system is the house.', 'Tấm thiệp mười năm trước ghi "cổng xanh dương, tầng hai". Bạn không cãi nhau với tấm thiệp. Bạn tới tận nơi mà nhìn: cổng đã sơn xanh lá, văn phòng dời lên tầng ba. Tài liệu là tấm thiệp. Hệ thống đang chạy mới là căn nhà.')}</p>

<h3>${t('Start the software on your machine', 'Chạy phần mềm trên máy bạn')}</h3>
<p>${t(`The customer folder (<a href="${TAI}">download</a>, again if yours is older than this chapter) now holds <code>ke-toan/</code>: a stand-in for the accounting software, with the manual that came with it. It misbehaves on purpose. Leave it running in its own terminal window.`, `Bộ hồ sơ khách (<a href="${TAI}">tải ở đây</a>, tải lại nếu bản của bạn cũ hơn chương này) nay có thư mục <code>ke-toan/</code>: một phần mềm kế toán đóng thế, kèm tài liệu của nó. Nó cố ý khó chịu. Cứ để nó chạy trong một cửa sổ terminal riêng.`)}</p>
${bash('cd khach-co-trang/ke-toan\npython3 he_thong_gia.py')}
<p>${t('Now read the manual. It is short:', 'Giờ đọc tài liệu. Nó ngắn thôi:')}</p>
${chu(CODE['tai-lieu-api-2016.md'])}

<h3>${t('Ask the system, one change at a time', 'Hỏi hệ thống, mỗi lần đổi một thứ')}</h3>
<p>${t('Begin with the example from the manual, copied exactly. If that fails, the manual is wrong and not you. Then change one thing per call. Save as <code>do_api.py</code> in the customer folder:', 'Bắt đầu bằng ví dụ trong tài liệu, chép y nguyên. Nó mà hỏng thì tài liệu sai chứ không phải bạn. Sau đó mỗi lần gọi chỉ đổi một thứ. Lưu thành <code>do_api.py</code> trong thư mục hồ sơ khách:')}</p>
${py(CODE['do_api.py'])}
${bash('python3 do_api.py')}
${ra(OUT['do_api.py'])}
${en ? '<p class="ghi-chu">The calls, from top to bottom: exactly as in the manual · Vietnamese date · amount as text · the same again · zero dong · third to seventh time · wrong key · list. Errors: "ngay sai" = wrong date, "soTien phai la chuoi" = the amount must be text, "may ban" = machine busy. CHẬM = slow.</p>' : ''}
${bang([t('The manual says', 'Tài liệu nói'), t('The system does', 'Hệ thống làm'), t('What it would have cost you', 'Không biết thì mất gì')], [
    [t('Date <code>2026-11-19</code>', 'Ngày <code>2026-11-19</code>'), t('Only <code>19/11/2026</code>', 'Chỉ nhận <code>19/11/2026</code>'), t('An hour', 'Một giờ')],
    [t('The amount is a number', 'Số tiền là số'), t('It must be text', 'Phải là chuỗi'), t('Another hour', 'Thêm một giờ')],
    [t('Errors come with status 500', 'Lỗi thì trả mã 500'), t('Errors come with status 200 and <code>"ok": false</code>', 'Lỗi mà vẫn trả mã 200, kèm <code>"ok": false</code>'), t('Receipts that were never written, and nobody notices', 'Phiếu không hề được ghi mà chẳng ai biết')],
    [t('One order, one receipt', 'Mỗi đơn chỉ một phiếu'), t('Six receipts for one order, without a complaint', 'Sáu phiếu cho một đơn, không một lời than'), t('Money booked twice', 'Tiền bị ghi hai lần')],
    [t('Nothing about load', 'Không nhắc gì tới tải'), t('Sometimes slow, sometimes 503', 'Lúc chậm, lúc trả 503'), t('Lesson 4.2', 'Xem bài 4.2')],
  ])}
<p>${t('Rows three and four are the dangerous ones. A wrong date shouts. A lie whispers. So test the promises of a manual, not only its examples: "only one receipt per order" is a promise, and it took you two calls to find out that nobody keeps it.', 'Dòng ba và dòng bốn mới nguy hiểm. Sai ngày thì nó la lên. Nói dối thì nó im lặng. Vì vậy hãy thử cả lời hứa trong tài liệu, đừng chỉ thử ví dụ: "mỗi đơn chỉ một phiếu" là một lời hứa, và chỉ hai lần gọi là bạn biết chẳng ai giữ nó.')}</p>
${bay(t('Trap — trying it out on the real books.', 'Bẫy — thử luôn trên sổ thật.'), t(
    'This probe created six receipts. On your machine that is a restart. In Tam’s real books it is six wrong entries which she must cancel one by one, each with a reason. Ask first: "Is there a test company or a copy?" Accounting software often has one. If there is none, agree on one receipt over 1,000 dong which Tam cancels while you watch.',
    'Lần dò này tạo ra sáu phiếu thu. Trên máy bạn thì khởi động lại là xong. Trong sổ thật của chị Tâm thì đó là sáu bút toán sai, chị phải huỷ từng cái, mỗi cái kèm lý do. Hãy hỏi trước: "Có công ty thử hay bản sao nào không ạ?" Phần mềm kế toán thường có. Không có thì thống nhất một phiếu 1.000 đồng, chị Tâm huỷ ngay trước mặt bạn.'))}

<h3>${t('Keep the real answers', 'Giữ lại câu trả lời thật')}</h3>
<p>${t('The program wrote every answer to <code>mau.json</code>. These samples are worth more than the manual, because they are true. First the module that you will use all chapter long. Save as <code>ke_toan.py</code>:', 'Chương trình đã ghi mọi câu trả lời vào <code>mau.json</code>. Mấy mẫu này quý hơn tài liệu, vì chúng là thật. Trước hết là mô-đun bạn sẽ dùng suốt chương. Lưu thành <code>ke_toan.py</code>:')}</p>
${py(CODE['ke_toan.py'])}
<p>${t('Three kinds of errors come out of <code>hieu</code>: "try again later" (<code>TamThoi</code>), "this one is wrong, trying again is useless" (<code>TuChoi</code>), and "nothing works, stop everything" (<code>SaiKhoa</code>). The difference between the last two is worth a lot: a wrong date concerns one receipt, a wrong key concerns all of them. Everything strange about this software stays inside this file. The rest of your code never learns that the date is written the other way round. Now test it against the samples, <code>thu_mau.py</code>:', 'Từ <code>hieu</code> đi ra ba loại lỗi: "lát nữa thử lại" (<code>TamThoi</code>), "riêng việc này sai, thử lại cũng vô ích" (<code>TuChoi</code>), và "không gì chạy được, dừng hết" (<code>SaiKhoa</code>). Phân biệt hai loại sau rất đáng công: sai ngày là chuyện của một phiếu, sai khoá là chuyện của mọi phiếu. Mọi chỗ kỳ quặc của phần mềm này nằm gọn trong một tệp. Phần còn lại của chương trình không bao giờ biết rằng ngày bị viết ngược. Giờ thử nó với các mẫu, <code>thu_mau.py</code>:')}</p>
${py(CODE['thu_mau.py'])}
${ra(OUT['thu_mau.py'])}
${en ? '<p class="ghi-chu">"5 sample answers understood correctly, without a connection to the customer’s machine."</p>' : ''}
<p>${t('This runs on the train, at night, and in your build. When the vendor changes something next year, you record again and the test shows what moved.', 'Phép thử này chạy được trên tàu, lúc nửa đêm, và trong bước build. Sang năm bên cung cấp đổi gì, bạn ghi mẫu lại là thấy ngay chỗ nào đã khác.')}</p>
${cl('info', `<p>${t(
    `<strong>Foundations, if you need them:</strong> what each status code should mean is in ${cs('api-design', 'api-1-3-status', 'status codes')}; how a good error answer looks is in ${cs('api-design', 'api-2-1-problem-details', 'problem details')}. At a customer you meet the APIs that never read those chapters.`,
    `<strong>Phần nền, nếu bạn cần:</strong> mỗi mã trạng thái đáng lẽ nghĩa là gì thì ở bài ${cs('api-design', 'api-1-3-status', 'mã trạng thái')}; câu báo lỗi tử tế trông ra sao thì ở bài ${cs('api-design', 'api-2-1-problem-details', 'problem details')}. Ở chỗ khách, bạn gặp những API chưa bao giờ đọc hai bài đó.`)}</p>`)}

<h3>${t('Write to a vendor who does not reply', 'Viết cho bên cung cấp mãi không trả lời')}</h3>
<p>${t('Their support answers those who are easy to answer. Send three facts, one question, and a way to go on without them.', 'Bộ phận hỗ trợ trả lời những ai dễ trả lời. Hãy gửi ba sự việc, một câu hỏi, và một cách để bạn đi tiếp dù họ im lặng.')}</p>
${chu(t(`Subject: KT-Pro 3.1, POST /api/phieu-thu accepts the same order twice

Hello,

we connect Co Trang Delivery (customer of yours) to KT-Pro 3.1.
1. Manual, page 1: "Only one receipt can be created per order code."
2. We sent the same maDon twice on a test copy and got PT00001 and PT00002.
3. Request and both answers are attached.

Question: is there a setting that makes the software refuse the second one?

Unless we hear from you by Friday, we will search for our own mark in "ghiChu"
before we create a receipt. Please tell us if that is a bad idea.`, `Tiêu đề: KT-Pro 3.1, POST /api/phieu-thu nhận cùng một đơn hai lần

Chào anh chị,

Bên em đang nối Chuyển phát Cò Trắng (khách của anh chị) vào KT-Pro 3.1.
1. Tài liệu, trang 1: "Mỗi mã đơn chỉ tạo được một phiếu thu."
2. Bên em gửi cùng một maDon hai lần trên bản thử, nhận được PT00001 và PT00002.
3. Yêu cầu và hai câu trả lời em đính kèm.

Câu hỏi: có thiết lập nào để phần mềm từ chối phiếu thứ hai không ạ?

Nếu tới thứ Sáu chưa có tin, bên em sẽ tìm dấu của mình trong ô "ghiChu" trước khi
tạo phiếu. Cách đó có gì không ổn thì anh chị nhắn giúp em.`))}
<p>${t('The last paragraph is the important one. Your project does not wait, and silence becomes agreement that you can show later.', 'Đoạn cuối mới quan trọng. Dự án của bạn không phải đứng chờ, và sự im lặng trở thành sự đồng ý mà sau này bạn đưa ra được.')}</p>
${cauAnh([
    ['The manual and the system disagree. I attached what the system really answers.', 'Tài liệu và hệ thống nói khác nhau. Em gửi kèm câu trả lời thật của hệ thống.', 'Writing to a vendor', 'Khi viết cho bên cung cấp'],
    ['Is there a test company in your accounting software?', 'Phần mềm kế toán bên mình có công ty thử không ạ?', 'Before the first writing call', 'Trước lần gọi đầu tiên có ghi dữ liệu'],
    ['Unless I hear otherwise by Friday, I will do it this way.', 'Tới thứ Sáu chưa có tin gì thì em làm theo cách này.', 'Moving on without an answer', 'Để đi tiếp khi chưa có câu trả lời'],
  ], en)}
${tap(en, t('three more questions for the machine', 'ba câu nữa cho cái máy'), 25, `<p>${t('Extend <code>do_api.py</code>. What happens with an empty <code>maDon</code>? With a date in the future, 31/12/2030? With 45.5 dong? Write down the answer and what you would tell Tam.', 'Viết thêm vào <code>do_api.py</code>. <code>maDon</code> để trống thì sao? Ngày ở tương lai, 31/12/2030? Số tiền 45.5 đồng? Ghi lại câu trả lời, và điều bạn sẽ nói với chị Tâm.')}</p>`,
    t('you found at least one wrong input that the software accepts.', 'bạn tìm ra ít nhất một dữ liệu sai mà phần mềm vẫn nhận.'),
    `<p>${t('45.5 is refused. An empty order code and the year 2030 are accepted without a word. So your own program must check both before it sends anything: this software will not protect Tam.', '45.5 bị từ chối. Mã đơn trống và năm 2030 thì được nhận, không một lời. Vậy chính chương trình của bạn phải kiểm hai thứ đó trước khi gửi: phần mềm này không bảo vệ chị Tâm.')}</p>`)}
${thuatNgu([
    [t('Vendor', 'Vendor (bên cung cấp)'), t('The company that made or sold the customer’s software', 'Công ty làm ra hoặc bán phần mềm mà khách đang dùng')],
    [t('Recorded response', 'Recorded response (câu trả lời ghi lại)'), t('A real answer saved in a file, used later as a test sample', 'Câu trả lời thật lưu vào tệp, sau này dùng làm mẫu để test')],
    [t('Adapter', 'Adapter (lớp chuyển đổi)'), t('The one file that knows all oddities of a foreign system', 'Tệp duy nhất biết hết những chỗ kỳ quặc của hệ thống lạ')],
  ], en)}
${tomTat([
    t('Try the example from the manual first, then change one thing per call.', 'Thử ví dụ trong tài liệu trước, rồi mỗi lần gọi đổi một thứ.'),
    t('Test promises too. The quiet errors cost money.', 'Thử cả lời hứa. Lỗi im lặng mới là lỗi tốn tiền.'),
    t('Real answers become samples, oddities stay in one file.', 'Câu trả lời thật thành mẫu, chỗ kỳ quặc nằm trong một tệp.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-2-thu-lai-chong-trung', t('4.2 retry when money is involved', '4.2 thử lại khi có dính tới tiền'))}.</p>`,
});
