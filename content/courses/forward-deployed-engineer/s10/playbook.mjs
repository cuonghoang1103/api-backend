/** 10.4 — Chung và riêng: đếm từng tệp; khuôn tám tuần cho khách thứ hai; luật ba lần; mang gì đi được, gì không. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-10-4-playbook', chuong: 10, so: '10.4',
  en: 'From one customer to a playbook', vi: 'Từ một khách thành playbook',
  moTa: 'A program counts what was only Co Trang. The rest becomes two pages for the second customer, with the mistakes in them.|||Một chương trình đếm xem phần nào chỉ là chuyện riêng của Cò Trắng. Phần còn lại thành hai trang cho khách thứ hai, có cả những lần sai.',
  L: (t, en) => `
<p class="lead">${t(
    'Wednesday, 27 January. The second customer has called: a chain of six bookshops. "You did something with customer messages, right?" You nod, and in your head you already copy the folder. Wait. How much of it is a tool, and how much is Co Trang?',
    'Thứ Tư, 27/1. Khách thứ hai gọi tới: một chuỗi sáu nhà sách. "Nghe nói bên em làm gì đó với tin nhắn của khách phải không?" Bạn gật, và trong đầu đã chép cả thư mục qua. Khoan. Trong đó bao nhiêu là công cụ, bao nhiêu là Cò Trắng?')}</p>

<h3>${t('Grandmother’s recipe', 'Công thức của bà')}</h3>
<p>${t('"Take some flour, add water until it is right." That is experience, and nobody else can cook with it. Somebody stands next to her for a day, weighs everything, and also writes down where it went wrong: "with the new oven ten minutes less". Now it is a recipe. The mistakes are the most valuable part of it.', '"Lấy ít bột, thêm nước tới khi vừa." Đó là kinh nghiệm, và không ai khác nấu theo được. Có người đứng cạnh bà cả ngày, cân từng thứ, và ghi luôn chỗ từng hỏng: "lò mới thì bớt mười phút". Lúc đó nó mới thành công thức. Những lần hỏng là phần quý nhất.')}</p>

<h3>${t('Counting instead of feeling', 'Đếm, đừng đoán')}</h3>
<p>${t('Save as <code>chung_rieng.py</code>. In every program it counts the lines that talk about parcels, drivers, depots or people of Co Trang. Comments do not count, you rewrite those anyway:', 'Lưu thành <code>chung_rieng.py</code>. Trong từng tệp, nó đếm những dòng nói tới đơn hàng, tài xế, kho hay người của Cò Trắng. Chú thích thì không tính, đằng nào cũng viết lại:')}</p>
${da('<code>chung_rieng.py</code>', py(CODE['chung_rieng.py']))}
${bash('python3 chung_rieng.py')}
${ra(OUT['10_chung_rieng'])}
${en ? '<p class="ghi-chu">TAKE ALONG: {{r_mang}} files, {{r_mang_dong}} lines. TAKE ALONG, CHANGE SOME PLACES: {{r_sua}} files, {{r_sua_dong}} lines. WRITE AGAIN: {{r_viet}} files, {{r_viet_dong}} lines. The percentage is the share of lines about Co Trang. Then: {{r_nghe}}% of the lines are in "take along" files if our own tools are counted, {{r_goi}}% in the customer’s package alone. Line by line: {{r_dong}}% contain no word from the list.</p>' : ''}
<p>${t('Nearly half of the lines, {{r_nghe}} of 100, are in files that you can take along almost unchanged. But the number depends on which files you count. We added our own tools, and tools are nearly always general. In the package for the customer alone it is {{r_goi}} of 100. And counted line by line, {{r_dong}} of 100 lines contain no word of Co Trang at all: what is special sits in a few lines of many files. Three true numbers for one question. So never say "we can reuse half" without saying half of what.</p>\n<p>Look instead at <em>which</em> files: installing, backing up, the gate, the book of access, counting, the page itself. Nearly everything that took you so long in Chapters 6 to 8. What you have to write again is small, and it is the part that everybody would call "the AI": how one looks up an order, and what a good answer has to contain.', 'Gần một nửa số dòng, {{r_nghe}} trên 100, nằm trong những tệp mang đi gần như nguyên. Nhưng con số này tuỳ mình chọn đếm tệp nào. Bọn mình đếm cả đồ nghề của mình, mà đồ nghề thì gần như cái nào cũng dùng chung. Chỉ tính gói giao cho khách thì còn {{r_goi}} trên 100. Còn đếm theo từng dòng thì {{r_dong}} trên 100 dòng không có chữ nào của Cò Trắng: phần riêng nằm rải trong vài dòng của nhiều tệp. Ba con số đều đúng, cho cùng một câu hỏi. Vậy đừng bao giờ nói "dùng lại được một nửa" mà không nói một nửa của cái gì.</p>\n<p>Hãy nhìn xem <em>những tệp nào</em>: cài đặt, sao lưu, cái cửa, sổ ghi quyền, phần đếm, chính cái trang. Gần như mọi thứ làm bạn mất công ở Chương 6 tới 8. Phần phải viết lại thì nhỏ, và lại đúng là phần ai cũng gọi là "AI": tra một đơn thế nào, và câu trả lời tốt phải có gì.')}</p>
<p>${t('Do not trust the program too far: it counts words, it does not understand. The three columns of a table may be tailored to Co Trang without one of the words in it. It tells you where to begin to look.', 'Đừng tin chương trình này quá: nó đếm chữ, nó không hiểu nghĩa. Ba cột của một cái bảng có thể may đo riêng cho Cò Trắng mà không có chữ nào lộ ra. Nó chỉ cho bạn biết nên nhìn từ đâu.')}</p>

<h3>${t('Two pages for the second customer', 'Hai trang cho khách thứ hai')}</h3>
${chu(t(`PLAYBOOK: suggested answers with approval                  version 1, after 1 customer

Fits when     more than 30 messages a day · one kind makes up a third of them ·
              the facts for the answer already lie in a system · one person decides
Does not fit  no system with facts · every message is different · "it must run by itself"

WEEK   QUESTION                         YOU LEAVE WITH                  STOP WHEN
1      What do they really do?          40 tickets watched, with times  nobody lets you watch
1      Is the data there?               a count, a gap with a name      facts in under half
2      Which steps are for AI?          four piles, two pages, signed   nobody signs
3      May we read it?                  account, dictionary             no account in week 3
4      Rules first, then the model      labels, first drafts            -
5      The page, with the team          drawn with them, then built     nobody comes
6      How good? Who says so?           100 locked examples, a gate     over 15 of 100 wrong
7      Their machine, their rules       package, runbook tried          -
8      One, half, all. Then leave       five practice tickets, handover -

IT TOOK LONGER THAN WE THOUGHT
  Keys and accounts of other firms. Ask in the first meeting who can give them.
  "Good answer": two people agreed on "correct", hardly on "understandable".
  The East depot. The fault was not in our software, and we found it anyway.
WE WOULD NOT DO AGAIN
  Look into the locked examples while writing rules.
  Print "done" before checking (journal file, start page, change request).
  Leave without a new duty plan for the time after the holidays.
NUMBERS THAT ARE ONLY CO TRANG'S: 15 minutes, 24 hours, 8 seconds. Measure again.`, `PLAYBOOK: gợi ý câu trả lời, có người duyệt                 bản 1, sau 1 khách

Hợp khi       hơn 30 tin nhắn một ngày · một loại chiếm một phần ba ·
              sự thật để trả lời đã nằm sẵn trong một hệ thống · có một người quyết
Không hợp     không có hệ thống nào chứa sự thật · tin nào cũng khác nhau ·
              "nó phải tự chạy luôn"

TUẦN   CÂU HỎI                          RA VỀ VỚI                       DỪNG KHI
1      Thật ra họ làm gì?               40 phiếu ngồi xem, có bấm giờ   không ai cho ngồi xem
1      Dữ liệu có thật không?           một con số, một chỗ hở có tên   chưa tới nửa có sự thật
2      Bước nào để cho AI?              bốn chồng, hai trang có ký      không ai ký
3      Mình được đọc không?             tài khoản, từ điển dữ liệu      tuần 3 chưa có tài khoản
4      Luật trước, mô hình sau          nhãn, những câu nháp đầu        -
5      Cái trang, làm cùng cả nhóm      vẽ cùng họ, rồi mới dựng        không ai tới
6      Tốt cỡ nào? Ai nói vậy?          100 ca khoá lại, một cái cửa    sai quá 15 trên 100
7      Máy của họ, luật của họ          gói cài, sổ tay đã thử          -
8      Một người, nửa, cả nhóm. Rồi đi  năm phiếu tập, bàn giao         -

LÂU HƠN MÌNH TƯỞNG
  Khoá và tài khoản của hãng khác. Hỏi ngay buổi đầu xem ai cấp được.
  "Câu trả lời tốt": hai người đồng ý về "đúng", gần như không về "dễ hiểu".
  Kho Đông. Lỗi không nằm ở phần mềm của mình, mà mình vẫn là người tìm ra.
KHÔNG LÀM LẠI NỮA
  Nhìn vào bộ khoá trong lúc viết luật.
  In chữ "xong" trước khi kiểm (tệp journal, trang chủ, phiếu thay đổi).
  Rời đi mà chưa có lịch trực mới cho sau kỳ nghỉ.
CON SỐ CHỈ CỦA RIÊNG CÒ TRẮNG: 15 phút, 24 giờ, 8 giây. Khách khác thì đo lại.`))}
<p>${t('Read the part "fits when" to the bookshops before you promise anything. Where do the facts for their answers lie? Perhaps in six Excel files, one for each shop. Then week 1 ends with "not yet", and that is the cheapest result this playbook can give you.', 'Đọc phần "hợp khi" cho nhà sách nghe trước khi hứa gì. Sự thật để trả lời của họ nằm ở đâu? Có khi trong sáu tệp Excel, mỗi cửa hàng một tệp. Vậy thì tuần 1 kết thúc bằng "chưa được", và đó là kết quả rẻ nhất mà playbook này cho bạn.')}</p>

<h3>${t('When does code become shared?', 'Khi nào thì mã thành của chung?')}</h3>
${bang([t('Time', 'Lần'), t('What you do', 'Bạn làm gì'), t('Why not earlier', 'Sao không sớm hơn')], [
    [t('1st customer', 'Khách thứ 1'), t('Write it for this customer', 'Viết cho đúng khách này'), t('You do not know yet what will be different', 'Bạn chưa biết chỗ nào sẽ khác')],
    [t('2nd', 'Khách thứ 2'), t('Copy it, change it, and <strong>write down every change</strong>', 'Chép sang, sửa, và <strong>ghi lại từng chỗ đã sửa</strong>'), t('Two examples show a difference, but not which one is the rule', 'Hai ví dụ cho thấy có khác, chưa cho thấy đâu là quy luật')],
    [t('3rd', 'Khách thứ 3'), t('Now build one version. The places that you changed twice become settings', 'Giờ mới làm một bản chung. Chỗ nào đã sửa hai lần thì thành tuỳ chọn'), '—'],
  ])}
<p>${t('Exceptions are the things that must never be wrong: installing, backing up, restoring. Share them from the second customer on. The mistake with the journal file should be made only once in your life.', 'Ngoại lệ là những thứ không được phép sai: cài đặt, sao lưu, khôi phục. Dùng chung ngay từ khách thứ hai. Cái lỗi tệp journal thì cả đời chỉ nên mắc một lần.')}</p>

<h3>${t('What may leave the building', 'Cái gì được mang ra khỏi cửa')}</h3>
${bang([t('Yes', 'Được'), t('Only if the contract says so', 'Chỉ khi hợp đồng cho'), t('Never', 'Không bao giờ')], [
    [t('What you have learned. The questions. The order of the weeks', 'Điều bạn học được. Những câu hỏi. Thứ tự các tuần'), t('The programs. Who owns them? Clear it before you write the first line (lesson 11.5)', 'Các chương trình. Ai sở hữu? Hỏi cho rõ trước khi viết dòng đầu (bài 11.5)'), t('Data, also "just for testing". Customers’ messages. Answers with names in them', 'Dữ liệu, kể cả "để thử thôi". Lời nhắn của khách. Câu trả lời có tên người')],
  ])}
<p>${t(`Before you copy the folder for the bookshops, run <code>tim_con_sot.py</code> over it (lesson 8.3). The recorded answers and the examples with labels are data as well, even if they look like code. What you may tell others about a customer: ${cs('agile-teamwork', 'agl-10-1-nda', 'the lesson on NDAs')}.`, `Trước khi chép thư mục sang cho nhà sách, chạy <code>tim_con_sot.py</code> trên đó (bài 8.3). Câu trả lời ghi sẵn và bộ phiếu có nhãn cũng là dữ liệu, dù trông như mã. Được kể gì về một khách: ${cs('agile-teamwork', 'agl-10-1-nda', 'bài về NDA')}.`)}</p>
${bay(t('Trap — the platform.', 'Bẫy — làm luôn cái nền tảng.'), t(
    'After one customer you see the big picture: a configurable platform for every industry! Three months later it can do everything that no customer has asked for, and the bookshops have bought something else. One customer is a story. Two are a coincidence. Begin to generalise at three.',
    'Xong một khách là bạn thấy ngay bức tranh lớn: một nền tảng cấu hình được cho mọi ngành! Ba tháng sau nó làm được mọi thứ mà chưa khách nào hỏi, còn nhà sách thì đã mua của người khác. Một khách là một câu chuyện. Hai khách là một sự tình cờ. Tới khách thứ ba hãy bắt đầu tổng quát hoá.'))}
${cauAnh([
    ['A good part of it we can reuse. The rest is why you should hire us.', 'Một phần khá lớn dùng lại được. Phần còn lại mới là lý do anh chị nên thuê bọn em.', 'The second customer asks for a discount', 'Khách thứ hai xin giảm giá'],
    ['It fits if the facts are already in a system. Are they?', 'Hợp nếu sự thật đã nằm trong một hệ thống. Bên mình có chưa ạ?', 'The first call with a new customer', 'Cuộc gọi đầu với khách mới'],
    ['We made this mistake once. It is on page two.', 'Lỗi này bọn em mắc rồi. Có ghi ở trang hai.', 'Showing your playbook', 'Khi cho xem playbook'],
  ], en)}
${tap(en, t('your own playbook', 'playbook của chính bạn'), 30, `<p>${t('Take any project that you have finished, also a school project. Fill in: fits when, does not fit, three weeks with "stop when", two things that took longer, two that you would not do again. One page.', 'Lấy một dự án bất kỳ bạn đã làm xong, đồ án ở trường cũng được. Điền: hợp khi, không hợp khi, ba tuần có cột "dừng khi", hai việc lâu hơn mình tưởng, hai việc không làm lại nữa. Một trang.')}</p>`,
    t('a classmate can say after reading for which project it would <em>not</em> work.', 'một bạn cùng lớp đọc xong nói được dự án nào thì <em>không</em> dùng được.'),
    `<p>${t('Good entries are uncomfortable: "It took longer: agreeing who writes the report." "Not again: testing on the evening before." If your list contains only technical things, you have forgotten half of the project.', 'Mục nào hay thì đọc hơi ngượng: "Lâu hơn: thống nhất xem ai viết báo cáo." "Không làm lại: để tối hôm trước mới test." Danh sách mà chỉ có chuyện kỹ thuật thì bạn đã quên mất nửa dự án.')}</p>`)}
${thuatNgu([
    ['Playbook', t('How we do this kind of project, with the mistakes', 'Cách mình làm loại dự án này, có cả những lần sai')],
    [t('Rule of three', 'Luật ba lần (rule of three)'), t('Generalise only when you need it the third time', 'Lần thứ ba cần tới thì mới làm bản chung')],
    [t('Configuration', 'Cấu hình'), t('What may differ from customer to customer without new code', 'Chỗ khác nhau giữa các khách mà không phải viết thêm mã')],
  ], en)}
${tomTat([
    t('Count what is shared. Do not guess.', 'Đếm phần dùng chung. Đừng đoán.'),
    t('The mistakes are the most valuable page.', 'Trang ghi những lần sai là trang quý nhất.'),
    t('Take your experience with you, never their data.', 'Mang kinh nghiệm đi, đừng bao giờ mang dữ liệu.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-5-phan-hoi-san-pham', t('10.5 bringing it back to the product', '10.5 mang về cho sản phẩm'))}.</p>`,
});
