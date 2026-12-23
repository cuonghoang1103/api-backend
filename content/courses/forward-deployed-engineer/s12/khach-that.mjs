/** 12.6 — Dự án cuối: một khách thật, nhỏ. Bắt buộc trang đồng ý bằng văn bản; mặc định dữ liệu giả hoặc bỏ tên; vào AI chỉ khi đồng ý riêng và đã bỏ thông tin nhận dạng; không lên web, GitHub công khai, hồ sơ. Đường thay thế: khách giả do bạn học đóng. bo_ten.py chạy thật, khach-mau.csv là đặt ra. */
import { bai, bang, bash, bay, cauAnh, chu, cl, da, fd, ma, py, ra, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-12-6-khach-that', chuong: 12, so: '12.6', type: 'EXERCISE',
  en: '🧪 Final project: one real small customer', vi: '🧪 Dự án cuối: một khách thật, nhỏ',
  moTa: 'Four weeks, one person who has a real annoyance, one signed page before you see any data, and one number that both of you believe.|||Bốn tuần, một người đang bực một chuyện có thật, một trang giấy ký trước khi bạn thấy dữ liệu, và một con số mà cả hai cùng tin.',
  L: (t, en) => `
<p class="lead">${t(
    'Co Trang waited for you as long as you wanted. A real person has a shop to open at eight. This project is small on purpose: four weeks, about six hours each, one annoyance, one number. It is the line in your application that nobody can take from a course.',
    'Cò Trắng chờ bạn bao lâu cũng được. Người thật thì tám giờ phải mở cửa tiệm. Dự án này cố ý nhỏ: bốn tuần, mỗi tuần chừng sáu giờ, một chuyện bực mình, một con số. Đây là dòng trong hồ sơ mà không khoá học nào cho sẵn được.')}</p>
${bang([t('You have', 'Bạn đang có'), t('Take this way', 'Đi đường này')], [
    [t('Labs 1, 2, 6 and 8 done, and somebody who says "you may look over my shoulder"', 'Đã làm Lab 1, 2, 6, 8, và có người bảo "em cứ ngồi xem"'), t('<strong>Way A: a real customer</strong>', '<strong>Đường A: khách thật</strong>')],
    [t('Not all of these labs, or nobody has said yes, or you feel unsure', 'Chưa làm đủ các lab đó, hoặc chưa ai gật, hoặc bạn thấy chưa vững'), t('<strong>Way B: a customer played by a fellow student</strong>, at the end of this page. It counts in full', '<strong>Đường B: khách do bạn học đóng</strong>, ở cuối trang. Tính điểm đầy đủ')],
  ])}

<h3>${t('Whom to ask', 'Hỏi ai')}</h3>
${bang([t('Good', 'Nên'), t('Not now', 'Lúc này thì đừng')], [
    [t('A shop, a club, a sports team, the office of your department, a small workshop', 'Một tiệm nhỏ, câu lạc bộ, đội bóng, văn phòng khoa, xưởng nhỏ'), t('Clinics, schools with children, banks, loans. The data there is sensitive, and a mistake hurts', 'Phòng khám, trường có trẻ em, ngân hàng, cho vay. Dữ liệu ở đó nhạy cảm, sai một chút là có người chịu')],
    [t('Somebody whom you can visit within half an hour', 'Người mà bạn tới gặp được trong nửa tiếng'), t('Somebody whom you have only met online', 'Người bạn mới quen trên mạng')],
    [t('An annoyance that comes at least ten times a week', 'Chuyện bực mình xảy ra ít nhất mười lần một tuần'), t('"An app for everything"', '"Một cái app làm hết mọi thứ"')],
  ])}
${chu(t(`Good morning Ms Hang. I am learning to make small tools for shops. I need one real case.
May I watch for one hour how you write down the orders? I ask, I do not sell anything.
If I find something that saves you time, I build it for free, within four weeks.
If not, I tell you so after one week. You can stop at any time, without a reason.`, `Em chào cô Hằng. Em đang học làm công cụ nhỏ cho cửa hàng, và cần một trường hợp có thật.
Cô cho em ngồi xem một tiếng cách cô ghi đơn được không ạ? Em chỉ hỏi, không bán gì.
Nếu tìm ra thứ gì đỡ được giờ của cô, em làm miễn phí, trong bốn tuần.
Nếu không, sau một tuần em nói thật với cô. Cô muốn dừng lúc nào cũng được, không cần lý do.`))}

<h3>${t('Before you see any data: the page', 'Trước khi thấy dữ liệu: tờ giấy')}</h3>
${cl('warn', `<p>${t('<strong>No signature, no data.</strong> Watching and asking is allowed after a friendly yes. But no file, no photograph of a list and no copy before this page is signed by both. That is not politeness: whoever processes data for somebody else may receive it only after an agreement (lesson 11.3). This page is a proposal for a small student project, not legal advice.', '<strong>Chưa ký thì chưa nhận dữ liệu.</strong> Ngồi xem và hỏi chuyện thì chỉ cần cô gật. Nhưng chưa có trang này với đủ hai chữ ký thì không tệp nào, không tấm hình chụp sổ nào, không bản chép nào. Đây không phải phép lịch sự: ai xử lý dữ liệu giùm người khác thì chỉ được nhận sau khi có thoả thuận (bài 11.3). Trang này là bản đề nghị cho một dự án sinh viên nhỏ, không phải tư vấn pháp lý.')}</p>`)}
${chu(t(`AGREEMENT ABOUT DATA                                     two copies, one for each of us

Between    ______________________ (shop)   and   ______________________ (student)

1 Which data     order list of October, columns: date, goods, quantity
                 NOT: names, telephone numbers, addresses, prices paid, photos of people
2 Whose          customers of the shop. This list contains no names.
3 What for       to find out how many orders are written twice, and to build one small tool
                 for that. For nothing else.
4 Why we may     the shop looks at its own orders. If in doubt, we ask before the file is
                 handed over.
5 Where          on one encrypted laptop. Not in a cloud, not in a chat, not on GitHub.
                 Only I see it. My teacher sees results without names.
6 How long       until __/__/____ (four weeks). Then deleted, also in the backup and the
                 bin. I send you a message on that day: "deleted".
7 A customer     wants to see, correct or delete something: they ask you, you tell me,
  of yours       I do it within two days.
8 Stopping       You can stop at any time, without a reason. Then I delete within two days,
                 and the tool stays with you if you want it.
9 If something   I tell you on the same day and keep the traces. You decide who else is
  goes wrong     told, and I help you with it.

Separate decisions. Empty means NO.
[ ] I may send text without names to an AI service: ____________ servers in: ____________
[ ] I may tell others about the project, without the name of the shop
[ ] I may mention the name of the shop

Date, signatures   ______________________        ______________________`, `THOẢ THUẬN VỀ DỮ LIỆU                                  làm hai bản, mỗi bên giữ một

Giữa       ______________________ (cửa hàng)   và   ______________________ (sinh viên)

1 Dữ liệu nào    danh sách đơn tháng Mười, các cột: ngày, món, số lượng
                 KHÔNG lấy: tên, số điện thoại, địa chỉ, số tiền, hình có mặt người
2 Của ai         khách mua của cửa hàng. Bản này không ghi tên ai.
3 Để làm gì      đếm xem bao nhiêu đơn bị ghi hai lần, và làm một công cụ nhỏ cho việc đó.
                 Không dùng cho việc nào khác.
4 Vì sao được    cửa hàng xem lại đơn của chính mình. Chưa chắc thì hỏi trước khi đưa tệp.
  dùng
5 Để ở đâu       trên một laptop có mã hoá. Không lên cloud, không gửi qua chat, không GitHub.
                 Chỉ em được xem. Thầy cô của em chỉ thấy kết quả không có tên.
6 Giữ bao lâu    tới ngày __/__/____ (bốn tuần). Rồi xoá, xoá cả bản sao lưu và thùng rác.
                 Hôm đó em nhắn cô: "đã xoá".
7 Khách của cô   muốn xem, sửa hay xoá: họ hỏi cô, cô nhắn em, em làm trong hai ngày.
8 Quyền dừng     Cô dừng lúc nào cũng được, không cần lý do. Em xoá trong hai ngày,
                 còn công cụ thì cô giữ nếu muốn.
9 Có chuyện      em báo cô ngay trong ngày và giữ lại dấu vết. Cô quyết báo tiếp cho ai,
                 em làm cùng cô.

Quyết riêng từng dòng. Để trống nghĩa là KHÔNG.
[ ] Em được gửi chữ đã bỏ tên tới dịch vụ AI: ____________ máy chủ ở nước: ____________
[ ] Em được kể về dự án này, không nêu tên cửa hàng
[ ] Em được nêu tên cửa hàng

Ngày, chữ ký       ______________________        ______________________`))}
<p>${t('Read it aloud together. If Ms Hang asks "and what does encrypted mean?", you have to be able to answer. Change every line until it is true for your case, above all number 1: take only what you need for the one number. And if an AI service has its servers abroad, the question about transfers from lesson 11.3 is on the table as well.', 'Hãy đọc to cùng nhau. Cô Hằng hỏi "mã hoá là sao em?" thì bạn phải trả lời được. Sửa từng dòng cho tới khi đúng với trường hợp của bạn, nhất là dòng 1: chỉ lấy đúng thứ cần cho một con số. Còn nếu dịch vụ AI có máy chủ ở nước ngoài thì câu hỏi về chuyển dữ liệu ở bài 11.3 cũng nằm trên bàn.')}</p>
<p>${t('A check for yourself: where on this page are the seven points of lesson 11.3? Point at each one before you open.', 'Tự kiểm: bảy điểm của bài 11.3 nằm ở đâu trong tờ này? Chỉ ra từng điểm rồi hãy mở.')}</p>
${da(t('Seven points, nine lines', 'Bảy điểm, chín dòng'), `<ol>
${[['purpose: line 3', 'mục đích: dòng 3'], ['whose data, which kinds: lines 2 and 1', 'dữ liệu của ai, loại nào: dòng 2 và 1'], ['how long, deletion: line 6', 'giữ bao lâu, xoá ra sao: dòng 6'], ['legal basis: line 4. This is the weakest one, so ask when in doubt', 'cơ sở pháp lý: dòng 4. Đây là dòng yếu nhất, nên chưa chắc thì hỏi'], ['who protects the data: line 5', 'ai bảo vệ dữ liệu: dòng 5'], ['rights of the people: line 7', 'quyền của những người trong dữ liệu: dòng 7'], ['when something goes wrong: line 9', 'khi có chuyện: dòng 9']].map(([a, b]) => `<li>${t(a, b)}</li>`).join('\n')}
</ol>
<p>${t('Line 8 is not one of the seven. It is there because a shop owner has to be able to say no.', 'Dòng 8 không nằm trong bảy điểm. Nó có mặt vì chủ tiệm phải được quyền nói không.')}</p>`)}

<h3>${t('Four rules for the data', 'Bốn luật cho dữ liệu')}</h3>
<ol>
<li>${t('<strong>Normally you work with invented data</strong> in the same form, or with data from which the names are gone. The real file is opened once, on the day of the count.', '<strong>Bình thường thì làm với dữ liệu bịa</strong> cùng khuôn, hoặc dữ liệu đã bỏ tên. Tệp thật chỉ mở một lần, vào ngày đếm.')}</li>
<li>${t('<strong>Into an AI only if two things are true:</strong> the first box above is ticked, <em>and</em> everything that points to a person is out. That includes coding assistants which read your folder: the real file does not lie there.', '<strong>Đưa vào AI chỉ khi đủ hai điều:</strong> ô đầu tiên ở trên được đánh dấu, <em>và</em> mọi thứ chỉ tới một con người đã bỏ ra. Tính cả trợ lý viết mã đọc thư mục của bạn: tệp thật không nằm trong thư mục đó.')}</li>
<li>${t('<strong>Never on the web, never on a public GitHub, never in your portfolio.</strong> Not even without names, not even as a screenshot. There you only show invented data.', '<strong>Không bao giờ lên web, lên GitHub công khai, hay vào hồ sơ cá nhân.</strong> Bỏ tên rồi cũng không, ảnh chụp màn hình cũng không. Ở đó chỉ cho xem dữ liệu bịa.')}</li>
<li>${t('<strong>On the last day you delete</strong>, and you say so in writing.', '<strong>Ngày cuối thì xoá</strong>, và báo lại bằng chữ.')}</li>
</ol>

<h3>${t('Taking the names out', 'Bỏ tên ra')}</h3>
<p>${t('An invented example, a motorbike workshop. Save as <code>khach-mau.csv</code>. Where are the names? Count before you read on.', 'Một ví dụ đặt ra, tiệm sửa xe. Lưu thành <code>khach-mau.csv</code>. Tên người nằm ở những đâu? Đếm trước khi đọc tiếp.')}</p>
${ma('text', CODE['khach-mau.csv'])}
<p>${t('Two columns, that is clear. And the notes: three names, a second telephone number, an address, an email. Save as <code>bo_ten.py</code>:', 'Hai cột thì rõ rồi. Còn trong ghi chú: ba cái tên, một số điện thoại thứ hai, một địa chỉ, một email. Lưu thành <code>bo_ten.py</code>:')}</p>
${da('<code>bo_ten.py</code>', py(CODE['bo_ten.py']))}
${bash('python3 bo_ten.py khach-mau.csv sach.csv --thay ten,dien_thoai --chu ghi_chu --giu ngay --bo ma\npython3 bo_ten.py khach-mau.csv sach.csv --thay ten,dien_thoai --chu ghi_chu --giu ngay,dich_vu --bo ma')}
${ra(OUT['12_ten_dung'] + '\n\n' + OUT['12_ten'] + '\n\n' + OUT['12_ten_sach'])}
${en ? '<p class="ghi-chu">First call: STOP, nobody has said what happens to the column dich_vu (service). Options: --thay replace by a number · --chu free text, clean it · --giu keep · --bo drop. Second call: 5 lines written, column ma dropped. For every column that is kept it shows the values, because names can hide there, too. 5 lines still contain free text, read every one: "Ms … needs it urgently, call 30 minutes before" · "moved from Monday, other number [number]" · "give the motorbike to Hùng at the back gate" · "child of Ms Lan from the school, house 12 … Lợi" · "wants an invoice, send to [email]". Then the clean file.</p>' : ''}
<p>${t('Good: a forgotten column stops everything, a column that is kept shows its values, the same person keeps the same number (line 1 and 3, although the telephone is written differently), and the table of names is never saved. Not good: <strong>Hùng at the back gate</strong> and <strong>"child of Ms Lan from the school, house 12"</strong> are still there. No program knows that Hùng is a person. A neighbour does. That is why this one never says "clean". It shows every line in which there is still text, and you read all of them.', 'Được: quên khai một cột thì dừng hẳn, cột nào giữ nguyên thì cho xem trong đó có gì, cùng một người thì cùng một số (dòng 1 và 3, dù số điện thoại viết khác nhau), và bảng tên không được lưu lại ở đâu. Chưa được: <strong>Hùng ở cổng sau</strong> và <strong>"con chị Lan bên trường, nhà 12"</strong> vẫn còn đó. Không chương trình nào biết Hùng là một con người. Hàng xóm thì biết. Vì vậy chương trình này không bao giờ nói "sạch rồi". Nó đưa ra mọi dòng còn chữ, và bạn đọc hết.')}</p>
<p>${t('So the rule is: <strong>drop free text completely, unless you need it.</strong> And even after reading, the file is not anonymous. "Oil change on 1 December, urgent" is enough for somebody who stood in the queue. Treat it as personal data until the end.', 'Vì vậy luật là: <strong>bỏ hẳn cột chữ tự do, trừ khi thật sự cần.</strong> Và kể cả khi đã đọc hết, tệp vẫn chưa phải là ẩn danh. "Thay nhớt ngày 1/12, cần gấp" là đủ cho người đứng chờ cạnh đó nhận ra. Cứ coi nó là dữ liệu cá nhân tới ngày cuối.')}</p>

<h3>${t('Four weeks', 'Bốn tuần')}</h3>
${bang([t('Week', 'Tuần'), t('You do', 'Bạn làm'), t('On paper at the end', 'Cuối tuần có trên giấy'), t('Stop if', 'Dừng nếu')], [
    ['1', t('Watch one hour, twice. Ten timed cases. The five questions of 12.2', 'Ngồi xem một tiếng, hai lần. Bấm giờ mười ca. Năm câu hỏi ở 12.2'), t('One page: what happens, one number from today, signed agreement', 'Một trang: chuyện gì xảy ra, một con số của hôm nay, thoả thuận đã ký'), t('A sheet of paper or a new order of steps solves it. Then do that, and it counts', 'Một tờ giấy hay đổi thứ tự việc là xong. Vậy thì làm vậy, và vẫn được tính')],
    ['2', t('Scope on half a page (2.5). First version with invented data', 'Phạm vi trên nửa trang (2.5). Bản đầu với dữ liệu bịa'), t('What it does, what it does not do, when it is finished', 'Nó làm gì, không làm gì, xong khi nào'), t('You need a second kind of data. Ask again first', 'Bạn cần thêm loại dữ liệu khác. Hỏi lại trước')],
    ['3', t('The customer uses it, you sit beside and keep your hands still. Repair', 'Khách tự dùng, bạn ngồi cạnh và để yên hai tay. Sửa'), t('List: where did he or she hesitate?', 'Danh sách: chỗ nào khách ngập ngừng?'), t('It has been used only while you were there', 'Chỉ khi có bạn ngồi đó thì mới được dùng')],
    ['4', t('Count again in the same way. Hand over: guide of one page, how to stop it', 'Đếm lại đúng cách cũ. Bàn giao: hướng dẫn một trang, cách tắt nó'), t('The page of results. Message "deleted"', 'Trang kết quả. Tin nhắn "đã xoá"'), '—'],
  ])}
<p>${t('No AI needed. A small table, a message at the right time, a form with three fields: if the number moves, you have done FDE work. If you do use a model, a person confirms, as in Chapter 6.', 'Không bắt buộc có AI. Một cái bảng nhỏ, một tin nhắn đúng lúc, một biểu mẫu ba ô: con số nhúc nhích thì bạn đã làm việc của FDE. Còn nếu dùng mô hình thì phải có người xác nhận, như Chương 6.')}</p>

<h3>${t('The page of results', 'Trang kết quả')}</h3>
${chu(t(`RESULT                                 order book of a flower shop      (example, invented)

Before     11 of 80 orders written twice           counted by hand, 2 weeks in October
After       2 of 74                                same way of counting, 2 weeks in November
What        a form with three fields instead of two notebooks
Used by     the owner on 11 of 12 days, her daughter on 3 days
Not shown   November is quieter. A part of the difference may come from that.
Did not work  the reminder by email, nobody opened it. Taken out.
Data        deleted on 30 November, message sent.
The owner agrees with this page:   yes / with this change: ____________    signature`, `KẾT QUẢ                                sổ đơn của một tiệm hoa          (ví dụ, đặt ra)

Trước       11 trên 80 đơn bị ghi hai lần          đếm tay, 2 tuần tháng Mười
Sau          2 trên 74                             cùng cách đếm, 2 tuần tháng Mười Một
Làm gì      một biểu mẫu ba ô thay cho hai cuốn sổ
Ai dùng     cô chủ 11 trên 12 ngày, con gái cô 3 ngày
Chưa chắc   tháng Mười Một vắng khách hơn. Một phần chênh lệch có thể do vậy.
Không ổn    tin nhắc qua email, không ai mở. Đã bỏ.
Dữ liệu     đã xoá ngày 30/11, đã nhắn cô.
Cô chủ đồng ý với trang này:   đồng ý / sửa chỗ này: ____________    chữ ký`))}
<p>${t('This page is what you show in an interview, with invented names, and only if the second box was ticked. It contains no line from the customer’s data. Let the customer read it before anybody else does.', 'Trang này là thứ bạn đưa ra khi phỏng vấn, với tên đã đổi, và chỉ khi ô thứ hai được đánh dấu. Trong đó không có dòng nào từ dữ liệu của khách. Hãy để khách đọc trước mọi người khác.')}</p>

<h3>${t('Way B: a fellow student plays the customer', 'Đường B: bạn học đóng vai khách')}</h3>
<p>${t('No second-class way. You learn the same, and nobody’s data is at risk. It works if the player takes it seriously:', 'Không phải đường hạng hai. Bạn học được như nhau, mà không dữ liệu của ai gặp rủi ro. Muốn vậy thì người đóng vai phải làm cho thật:')}</p>
<ol>
<li>${t('<strong>The player prepares alone, one hour:</strong> a business, one annoyance, 80 invented lines in a table with three hidden problems (doubles, two ways of writing, an empty column), and one thing that he or she only tells when asked.', '<strong>Người đóng vai chuẩn bị một mình, một tiếng:</strong> một việc làm ăn, một chuyện bực mình, 80 dòng bịa trong một cái bảng có giấu ba vấn đề (dòng trùng, hai cách viết, một cột trống), và một điều chỉ nói khi được hỏi.')}</li>
<li>${t('<strong>You do everything of Way A</strong>, with the page about data as well. Practise it where a mistake costs nothing.', '<strong>Bạn làm đủ mọi việc của đường A</strong>, kể cả trang giấy về dữ liệu. Hãy tập ở nơi sai không ai bị sao.')}</li>
<li>${t('<strong>In week 3 the player changes his mind</strong> about one thing, without warning.', '<strong>Tuần 3, người đóng vai đổi ý</strong> một chuyện, không báo trước.')}</li>
<li>${t('<strong>Then you change places.</strong> Playing the customer teaches you as much.', '<strong>Xong thì đổi vai.</strong> Đóng khách cũng học được nhiều như vậy.')}</li>
</ol>
<p>${t('Say so in interviews: "The customer was played by a fellow student, the counting is real." Then look for a real one when you are ready.', 'Khi phỏng vấn thì nói thẳng: "Khách do bạn học của em đóng, còn phép đếm là thật." Rồi khi thấy đã sẵn sàng thì đi tìm khách thật.')}</p>

<h3>${t('Rubric (20 points, pass at 14)', 'Thang điểm (20 điểm, đạt từ 14)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Agreement signed <em>before</em> the first file; only the columns that are needed', 'Thoả thuận ký <em>trước</em> tệp đầu tiên; chỉ lấy các cột cần'), t('4, without it 0 for everything', '4, không có thì cả bài 0 điểm')],
    [t('Number before, with at least ten real cases, and how it was counted', 'Con số trước, ít nhất mười ca thật, và cách đếm'), '3'],
    [t('Scope with a line "does not do"', 'Phạm vi có dòng "không làm"'), '2'],
    [t('Used by the customer on at least three days without you', 'Khách tự dùng ít nhất ba ngày khi không có bạn'), '4'],
    [t('Number after, same way of counting, with what it does not show', 'Con số sau, cùng cách đếm, có ghi điều chưa chắc'), '3'],
    [t('Guide of one page and a way to stop it', 'Hướng dẫn một trang và cách tắt'), '1'],
    [t('Page of results read and agreed by the customer', 'Trang kết quả đã được khách đọc và đồng ý'), '2'],
    [t('Message "deleted", with date', 'Tin nhắn "đã xoá", có ngày'), '1'],
  ])}
${bay(t('Trap — the customer is nice.', 'Bẫy — khách tốt bụng.'), t(
    'Ms Hang says "great, thank you", and on Monday the two notebooks are back. She did not want to hurt you. So do not ask "do you like it?". Ask "may I see the last five orders?" And if the notebooks are back, write that into the result. A failed project with a true page is worth more in an interview than a wonderful one without a number.',
    'Cô Hằng bảo "hay lắm, cảm ơn em", và thứ Hai hai cuốn sổ lại nằm trên bàn. Cô không muốn làm bạn buồn. Vậy đừng hỏi "cô thấy thích không?". Hãy hỏi "cô cho em xem năm đơn gần nhất nhé?". Và nếu hai cuốn sổ quay lại thì ghi điều đó vào trang kết quả. Dự án hỏng mà có một trang nói thật thì đi phỏng vấn đáng giá hơn dự án tuyệt vời mà không có con số.'))}
${cauAnh([
    ['One shop, one problem, one number before and after.', 'Một tiệm, một vấn đề, một con số trước và sau.', 'Your project in ten seconds', 'Dự án của bạn trong mười giây'],
    ['I cannot show you the data, but I can show you how I counted.', 'Em không cho xem dữ liệu được, nhưng cho xem cách đếm thì được.', 'Somebody wants to see the real file', 'Khi có người muốn xem tệp thật'],
    ['You can stop at any time, without giving a reason.', 'Cô muốn dừng lúc nào cũng được, không cần lý do.', 'Asking for a yes', 'Khi xin khách đồng ý'],
  ], en)}
${cl('ok', `<p><strong>${t('For your portfolio', 'Cho hồ sơ của bạn')}:</strong> ${t('the page of results, the scope, the empty agreement form, and the program with invented data. Three sentences on top: who, which number before and after, and what you would do differently today.', 'trang kết quả, bản phạm vi, mẫu thoả thuận để trống, và chương trình với dữ liệu bịa. Trên cùng ba câu: cho ai, con số nào trước và sau, và giờ làm lại thì bạn đổi điều gì.')}</p>`)}
${cl('info', `<p>${t('Single steps with automatic checking: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab for this course</a>, the modules of Chapter 12.', 'Tập từng bước có máy chấm: <a href="/code-lab/forward-deployed-engineer-practice">Code Lab của khoá này</a>, các phần của Chương 12.')}</p>`)}
${tomTat([
    t('First the signature, then the data. Only the columns you need.', 'Chữ ký trước, dữ liệu sau. Chỉ lấy cột cần dùng.'),
    t('Count in the same way before and after.', 'Trước và sau đếm cùng một cách.'),
    t('Nothing of the customer’s data ever becomes public.', 'Dữ liệu của khách không bao giờ ra công khai.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-7-quiz', t('final exam and mock interview', 'thi cuối khoá và phỏng vấn thử'))}.</p>`,
});
