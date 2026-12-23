/** 4.7 — Thêm vào đồ nghề của khách thay vì thay thế: đọc/ghi một bản ghi Odoo (JSON-2, Odoo 19), một phiếu Jira. Máy giả mô phỏng theo tài liệu. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-7-odoo-jira', chuong: 4, so: '4.7',
  en: 'Living inside Odoo and Jira', vi: 'Sống bên trong Odoo và Jira',
  moTa: 'Read and write one Odoo record, turn a decision into a Jira ticket, and add to the customer’s tools instead of replacing them.|||Đọc và ghi một bản ghi Odoo, biến một quyết định thành phiếu Jira, và thêm vào đồ nghề của khách thay vì thay thế.',
  L: (t, en) => `
<p class="lead">${t(
    'Nobody at a customer wakes up wishing for one more screen. The best tool is often invisible: a line that appears in the software they already have open. For small companies in Vietnam that is often Odoo or MISA, for technical teams it is Jira. This lesson teaches the pattern on two of them.',
    'Không ai ở chỗ khách thức dậy mà ước có thêm một màn hình nữa. Công cụ tốt nhất thường vô hình: một dòng chữ hiện ra trong đúng phần mềm họ đang mở. Với công ty nhỏ ở Việt Nam thì đó hay là Odoo hoặc MISA, với nhóm kỹ thuật thì là Jira. Bài này dạy cách làm trên hai cái.')}</p>

<h3>${t('A new kitchen, or a hook on the wall', 'Bếp mới, hay cái móc trên tường')}</h3>
<p>${t('Your aunt complains that she can never find the ladle. You could plan a new kitchen for her. Or you put a hook next to the stove. She will use the hook this evening. She has cooked in that kitchen for twenty years and has no wish to learn another one.', 'Cô bạn than là chẳng bao giờ tìm thấy cái muôi. Bạn có thể thiết kế cho cô một căn bếp mới. Hoặc đóng một cái móc cạnh bếp. Tối nay cô dùng cái móc luôn. Cô đã nấu trong căn bếp đó hai mươi năm, và không hề muốn học lại một căn bếp khác.')}</p>

<h3>${t('One pattern for every system', 'Một cách làm cho mọi hệ thống')}</h3>
<ol>
<li>${t('<strong>An account for the program</strong>, not yours and not Khoa’s, with rights for exactly the records it needs.', '<strong>Một tài khoản cho chương trình</strong>, không phải của bạn hay của anh Khoa, có quyền với đúng những bản ghi nó cần.')}</li>
<li>${t('<strong>Read one record</strong> which you also have open on the screen. Compare field by field.', '<strong>Đọc một bản ghi</strong> mà bạn cũng đang mở trên màn hình. So từng ô.')}</li>
<li>${t('<strong>Write one harmless field</strong> on a test record, and look at it on the screen.', '<strong>Ghi một ô vô hại</strong> trên bản ghi thử, rồi nhìn nó trên màn hình.')}</li>
<li>${t('<strong>Ask for something forbidden</strong> and make sure that you get a "no".', '<strong>Xin một thứ bị cấm</strong> và chắc chắn rằng mình nhận được chữ "không".')}</li>
<li>${t('Only then think about features.', 'Xong bốn bước đó mới nghĩ tới tính năng.')}</li>
</ol>

<h3>Odoo</h3>
<p>${t('Odoo keeps everything as records of a <em>model</em>: <code>res.partner</code> are contacts, <code>account.move</code> are invoices and entries. Since version 19 there is a JSON interface: <code>POST /json/2/&lt;model&gt;/&lt;method&gt;</code> with an API key. The older XML-RPC interface, which you find in most tutorials, is announced to disappear with Odoo 22, and already with version 21.1 in Odoo Online.', 'Odoo lưu mọi thứ thành bản ghi của một <em>model</em>: <code>res.partner</code> là danh bạ, <code>account.move</code> là hoá đơn và bút toán. Từ bản 19 có giao diện JSON: <code>POST /json/2/&lt;model&gt;/&lt;method&gt;</code> kèm một khoá API. Giao diện XML-RPC cũ, thứ bạn gặp trong đa số bài hướng dẫn, đã được báo là sẽ gỡ bỏ ở Odoo 22, riêng Odoo Online thì sớm hơn, từ bản 21.1.')}</p>
${bang([t('Ask before you promise anything', 'Hỏi trước khi hứa'), t('Because', 'Vì')], [
    [t('Which version, and which price plan?', 'Bản nào, gói giá nào ạ?'), t('API access exists only in the Custom plan, not in One App Free or Standard', 'Chỉ gói Custom mới được dùng API, gói One App Free và Standard thì không')],
    [t('Who renews the key?', 'Ai sẽ gia hạn khoá?'), t('A key lives for three months at most. Write the date into Khoa’s calendar, or the tool dies quietly in spring', 'Mỗi khoá sống nhiều nhất ba tháng. Ghi ngày vào lịch của anh Khoa, không thì mùa xuân công cụ lặng lẽ chết')],
    [t('May we have a user for the program?', 'Cho em một người dùng riêng cho chương trình được không?'), t('Odoo recommends this itself. Leave its password empty, then nobody can log in with it', 'Chính Odoo khuyên vậy. Để trống mật khẩu thì không ai đăng nhập bằng nó được')],
  ])}
<p class="ghi-chu">${t('Source: <a href="https://www.odoo.com/documentation/19.0/developer/reference/external_api.html" target="_blank" rel="noopener">Odoo 19 documentation, External JSON-2 API</a>, read 23 December 2026.', 'Nguồn: <a href="https://www.odoo.com/documentation/19.0/developer/reference/external_api.html" target="_blank" rel="noopener">tài liệu Odoo 19, External JSON-2 API</a>, xem ngày 23/12/2026.')}</p>

<h3>Jira</h3>
<p>${t('In Jira you create a ticket with <code>POST /rest/api/3/issue</code>. A script logs in with an email address and an API token, and a token expires after one year at the latest. Two things surprise everybody: the description is not text but a small document in JSON, and every project has its own list of required fields. Atlassian now recommends tokens with a limited scope. Those are called through another address, <code>https://api.atlassian.com/ex/jira/…</code>, so check which kind Khoa has created.', 'Trong Jira, tạo phiếu bằng <code>POST /rest/api/3/issue</code>. Script đăng nhập bằng địa chỉ email và một API token, và token hết hạn chậm nhất sau một năm. Có hai điều ai cũng bất ngờ: phần mô tả không phải là chữ mà là một tài liệu nhỏ dạng JSON, và mỗi dự án có danh sách ô bắt buộc riêng. Atlassian nay khuyên dùng token có phạm vi giới hạn. Loại đó gọi qua địa chỉ khác, <code>https://api.atlassian.com/ex/jira/…</code>, nên hãy xem anh Khoa tạo loại nào.')}</p>
<p class="ghi-chu">${t('Sources: <a href="https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/" target="_blank" rel="noopener">Atlassian, basic auth</a> and <a href="https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/" target="_blank" rel="noopener">API tokens</a>, read 23 December 2026.', 'Nguồn: <a href="https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/" target="_blank" rel="noopener">Atlassian, basic auth</a> và <a href="https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/" target="_blank" rel="noopener">API token</a>, xem ngày 23/12/2026.')}</p>

<h3>${t('Both in forty lines', 'Cả hai trong bốn mươi dòng')}</h3>
<p>${t('<code>he_thong_gia.py</code> from lesson 4.1 also plays a small Odoo and a small Jira. They follow the documentation for addresses, login and the shape of answers. The wording of errors in the real products may differ, so record it there again, as in lesson 4.1. Save as <code>odoo_jira.py</code>:', '<code>he_thong_gia.py</code> của bài 4.1 cũng đóng vai một Odoo nhỏ và một Jira nhỏ. Địa chỉ, cách đăng nhập và dạng câu trả lời làm theo tài liệu. Câu báo lỗi của sản phẩm thật có thể khác, nên tới đó hãy ghi mẫu lại như bài 4.1. Lưu thành <code>odoo_jira.py</code>:')}</p>
${py(CODE['odoo_jira.py'])}
${bash('python3 odoo_jira.py')}
${ra(OUT['odoo_jira.py'])}
<p>${t('Read it as a conversation. "Do you know Vy?" Yes, record 9, and its comment field is empty. "Then write a note into it." Done. If somebody had already written there, the program would have left it alone. "Show me the invoices." No, 403. That "no" is good news, and it belongs into your report to Khoa. Then a ticket, <code>CT-1</code>. And the last answer names the field that is missing, which is more than the accounting software ever did for you.', 'Đọc như một cuộc nói chuyện. "Có biết chị Vy không?" Có, bản ghi 9, và ô ghi chú đang trống. "Vậy ghi giúp một dòng." Xong. Nếu ở đó đã có chữ của ai thì chương trình không đụng vào. "Cho xem hoá đơn." Không, 403. Chữ "không" đó là tin vui, và nên có trong báo cáo gửi anh Khoa. Rồi một phiếu, <code>CT-1</code>. Câu trả lời cuối nói rõ ô nào còn thiếu, điều mà phần mềm kế toán chưa bao giờ làm cho bạn.')}</p>

<h3>${t('A ticket that a stranger can work on', 'Một phiếu mà người lạ cũng làm được')}</h3>
<p>${t('You turn decisions into tickets because you will leave and the ticket will stay. The test is simple: can somebody who has never met Linh finish it?', 'Bạn biến quyết định thành phiếu vì rồi bạn sẽ đi, còn phiếu ở lại. Phép thử rất đơn giản: một người chưa từng gặp Linh có làm xong được không?')}</p>
${chu(t(`CT-1  Never answer "this afternoon" when the last scan is older than 24 hours

Happened:  24 Nov, order CT120750. Last scan 21 Nov, 17:36, East depot.
           The agent answered "this afternoon". The shop asked again, angrily.
Decided:   Hanh, 2 December. Old scan = say so, and call the driver.
Do:        the draft must use the sentence from the rules file, point 4.
Done when: 5 orders with an old scan give 5 drafts without a promised time.
Not part:  changing the scanning app.`, `CT-1  Lượt quét cuối quá 24 giờ thì không được trả lời "chiều nay"

Chuyện gì:  24/11, đơn CT120750. Lượt quét cuối 21/11, 17:36, kho Đông.
            Nhân viên trả lời "chiều nay". Shop hỏi lại, bực hơn.
Đã quyết:   chị Hạnh, 2/12. Lượt quét cũ = nói thật, và gọi tài xế.
Việc:       câu nháp phải dùng câu ở điểm 4 trong tệp quy định.
Xong khi:   5 đơn có lượt quét cũ ra 5 câu nháp không hứa giờ.
Không gồm:  sửa app quét mã.`))}
${bay(t('Trap — writing into 3,000 records on the first day.', 'Bẫy — ngày đầu đã ghi vào 3.000 bản ghi.'), t(
    'The loop is so short: read all contacts, tidy up the phone numbers, write them back. And Odoo remembers who changed each of them: your program, 3,000 times, on a field that sales people had filled with "call after 5 pm". Write to one record, show it, wait a day. Then ten. Then ask.',
    'Vòng lặp ngắn quá mà: đọc hết danh bạ, sửa số điện thoại cho đẹp, ghi lại. Rồi Odoo nhớ ai đã đổi từng cái: chương trình của bạn, 3.000 lần, ngay trên ô mà người bán hàng đã ghi "gọi sau 5 giờ chiều". Hãy ghi một bản ghi, cho người ta xem, chờ một ngày. Rồi mười. Rồi hỏi.'))}
${cl('info', `<p>${t(`Designing such an interface yourself, with versions and clear errors, is taught in ${cs('api-design', 'api-1-2-phuong-thuc', 'API & System Design')}. The FDE skill is the other side: becoming a polite guest in one that exists.`, `Tự thiết kế một giao diện như vậy, có phiên bản và báo lỗi rõ ràng, thì khoá ${cs('api-design', 'api-1-2-phuong-thuc', 'API & System Design')} dạy. Kỹ năng của FDE là phía bên kia: làm một vị khách lịch sự trong giao diện đã có.`)}</p>`)}
${cauAnh([
    ['Which screen do your people have open all day?', 'Cả ngày mọi người mở màn hình nào nhiều nhất ạ?', 'Deciding where your tool should appear', 'Khi chọn chỗ để công cụ xuất hiện'],
    ['Could you create a separate user for the program?', 'Anh tạo giúp em một người dùng riêng cho chương trình nhé?', 'Before the first call', 'Trước lần gọi đầu tiên'],
    ['The key expires in March. Who will renew it when I am gone?', 'Tháng Ba khoá hết hạn. Lúc em không còn ở đây thì ai gia hạn ạ?', 'Planning the handover early', 'Khi lo bàn giao từ sớm'],
  ], en)}
${tap(en, t('from a chat message to a ticket', 'từ một tin nhắn thành một phiếu'), 20, `<p>${t('Hanh writes on Zalo: "the shops with two accounts always get half an answer, please fix". Write the ticket in the five parts above. You know the facts from lesson 3.2.', 'Chị Hạnh nhắn Zalo: "mấy shop có hai tài khoản toàn nhận câu trả lời thiếu một nửa, em sửa giúp chị". Viết thành phiếu theo năm phần ở trên. Dữ kiện bạn đã có từ bài 3.2.')}</p>`,
    t('"Done when" can be checked by somebody without asking you.', 'phần "Xong khi" có người khác kiểm được mà không phải hỏi bạn.'),
    `<p>${t('Happened: {{shop_trung}} shops have several records with the same phone number, and a search shows the orders of only one. Decided: Hanh confirms the list of pairs. Do: search by cleaned phone number, show the orders of all records. Done when: for 5 shops on the list, all their open orders appear. Not part: merging the records in the database.', 'Chuyện gì: {{shop_trung}} shop có nhiều hồ sơ cùng một số điện thoại, tìm thì chỉ hiện đơn của một hồ sơ. Đã quyết: chị Hạnh xác nhận danh sách từng cặp. Việc: tìm theo số điện thoại đã làm sạch, hiện đơn của mọi hồ sơ. Xong khi: với 5 shop trong danh sách, mọi đơn đang mở đều hiện. Không gồm: gộp hồ sơ trong CSDL.')}</p>`)}
${thuatNgu([
    [t('ERP', 'ERP'), t('One software for sales, stock, accounting and staff, such as Odoo', 'Một phần mềm cho cả bán hàng, kho, kế toán, nhân sự, ví dụ Odoo')],
    [t('Record', 'Record (bản ghi)'), t('One customer, one invoice, one ticket', 'Một khách, một hoá đơn, một phiếu')],
    [t('API token', 'API token (khoá API)'), t('A password for a program. It has an end date', 'Mật khẩu của một chương trình. Nó có ngày hết hạn')],
  ], en)}
${tomTat([
    t('Appear where people already are.', 'Xuất hiện ở nơi người ta đang có mặt.'),
    t('Own account, read one, write one, be refused once.', 'Tài khoản riêng, đọc một, ghi một, bị từ chối một lần.'),
    t('Every key has an end date and a name next to it.', 'Khoá nào cũng có ngày hết hạn và một cái tên bên cạnh.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-8-ke-toan-nhan-su', t('4.8 how accounting and HR really work', '4.8 kế toán và nhân sự thật ra làm việc thế nào'))}.</p>`,
});
