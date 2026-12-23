/** 3.5 — Đối chiếu tiền thu hộ: sổ chị Tâm và hệ thống. Lệch ròng nhỏ che nhiều lỗi lớn ngược chiều. */
import { bai, bang, bash, bay, cauAnh, chu, cl, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-5-doi-chieu', chuong: 3, so: '3.5',
  en: 'Reconciliation: making two sources agree', vi: 'Đối chiếu: làm hai nguồn khớp nhau',
  moTa: 'Compare the accountant’s sheet with the system line by line, sort every difference by its cause, and tell her in a way that she thanks you for.|||So sổ của kế toán với hệ thống từng dòng, xếp mỗi chỗ lệch theo nguyên nhân, và nói với chị theo cách khiến chị cảm ơn bạn.',
  L: (t, en) => `
<p class="lead">${t(
    'Tam says the system is wrong. Khoa says the sheet is wrong. In lesson 1.7 you wrote "not settled yet". Today you settle it, and the answer will surprise both of them.',
    'Chị Tâm nói hệ thống sai. Anh Khoa nói sổ sai. Ở bài 1.7 bạn đã ghi "chưa phân xử". Hôm nay bạn phân xử, và đáp án sẽ làm cả hai bất ngờ.')}</p>

<h3>${t('Two people, one wallet', 'Hai người, một ví tiền')}</h3>
<p>${t('A couple keeps two lists of the monthly expenses. The totals differ by only 20,000 VND, so they shrug. In fact he forgot the electricity bill and she wrote the rent twice. Two big mistakes happened to cancel each other. A small difference is not good news. It is only a small difference.', 'Một cặp vợ chồng mỗi người ghi một sổ chi tiêu. Cuối tháng hai tổng chỉ lệch 20.000 đồng nên họ cho qua. Thật ra anh quên tiền điện, còn chị ghi tiền nhà hai lần. Hai lỗi lớn tình cờ bù cho nhau. Lệch ít không phải là tin tốt. Nó chỉ là lệch ít thôi.')}</p>

<h3>${t('Compare line by line, not total by total', 'So từng dòng, đừng so tổng')}</h3>
<p>${t('The rule for a good comparison: every line falls into exactly one group, and the groups add up to the whole difference. Save as <code>doi_chieu.py</code>:', 'Luật của một phép đối chiếu tốt: mỗi dòng rơi vào đúng một nhóm, và các nhóm cộng lại ra đúng toàn bộ phần lệch. Lưu thành <code>doi_chieu.py</code>:')}</p>
${py(CODE['doi_chieu.py'])}
${bash('python3 doi_chieu.py')}
${ra(OUT['doi_chieu.py'])}
${en ? '<p class="ghi-chu">Groups, from top to bottom: equal · one zero missing · lower, reason unknown · higher, reason unknown · entered twice · in the sheet but not delivered in the system · delivered in the system but not in the sheet. Last line: system total, sheet total, difference.</p>' : ''}
<p>${t(
    'The totals differ by {{dc_lech}} million VND. Somebody who compares only totals writes "about one percent, fine". Look at the groups: <strong>{{dc_goc}} million</strong> are in the wrong place. The errors point in opposite directions and hide each other. And {{dc_khop}} of {{so_dong}} lines are perfect, which you should say first when you talk to Tam.',
    'Hai tổng lệch nhau {{dc_lech}} triệu đồng. Ai chỉ so tổng sẽ ghi "chừng một phần trăm, ổn". Hãy nhìn các nhóm: <strong>{{dc_goc}} triệu</strong> đang nằm sai chỗ. Các lỗi đi ngược chiều nên che cho nhau. Còn {{dc_khop}} trên {{so_dong}} dòng thì khớp hoàn toàn, và đó là câu bạn nên nói đầu tiên khi gặp chị Tâm.')}</p>

<h3>${t('Every group has its own cause and its own owner', 'Mỗi nhóm có nguyên nhân riêng, và người lo riêng')}</h3>
${bang([t('Group', 'Nhóm'), t('Likely cause', 'Nguyên nhân có thể'), t('Who can settle it', 'Ai phân xử được')], [
    [t('One zero missing: {{dc_thieu0}} lines, {{dc_thieu0_tien}} million', 'Gõ thiếu một số 0: {{dc_thieu0}} dòng, {{dc_thieu0_tien}} triệu'), t('Typing. Tam told you about it herself', 'Gõ nhầm. Chính chị Tâm đã kể'), t('Tam, today', 'Chị Tâm, ngay hôm nay')],
    [t('A little lower: {{dc_thap}} lines, {{dc_thap_tien}} million', 'Thấp hơn một chút: {{dc_thap}} dòng, {{dc_thap_tien}} triệu'), t('Fees she subtracted and keeps in her head', 'Phí chị trừ và nhớ trong đầu'), t('Tam. Not an error, but the reason is written nowhere', 'Chị Tâm. Không phải lỗi, nhưng lý do chưa ghi ở đâu')],
    [t('Entered twice: {{dc_hai}} lines, {{dc_hai_tien}} million', 'Nhập hai lần: {{dc_hai}} dòng, {{dc_hai_tien}} triệu'), t('Copy and paste', 'Chép rồi dán'), t('Tam', 'Chị Tâm')],
    [t('Sheet yes, system not delivered: {{dc_thua}} lines, {{dc_thua_tien}} million', 'Sổ có, hệ thống chưa giao: {{dc_thua}} dòng, {{dc_thua_tien}} triệu'), t('The driver brought money for a parcel that the system still shows on its way', 'Tài xế nộp tiền cho đơn mà hệ thống vẫn ghi đang đi giao'), t('Khoa and the driver', 'Anh Khoa và tài xế')],
    [t('Delivered, not in the sheet: {{dc_quen}} lines, {{dc_quen_tien}} million', 'Đã giao, sổ không có: {{dc_quen}} dòng, {{dc_quen_tien}} triệu'), t('Forgotten, or the money never arrived', 'Quên ghi, hoặc tiền chưa hề về'), t('Dung should know about this group', 'Nhóm này anh Dũng cần được biết')],
  ])}
<p>${t('So who was right, the sheet or the system? Neither. Each one is right about things the other cannot see. The sheet knows the fees. The system knows the forgotten parcels.', 'Vậy sổ đúng hay hệ thống đúng? Không bên nào. Mỗi bên đúng ở chỗ bên kia không thấy được. Sổ biết các khoản phí. Hệ thống biết những đơn bị quên.')}</p>

<h3>${t('Telling an accountant that her sheet has mistakes', 'Nói với kế toán rằng sổ của chị có chỗ sai')}</h3>
${chu(t(`You:  Tam, I compared last week for the South depot. {{dc_khop}} of {{so_dong}} lines match to
      the last dong.
Tam:  I told you my sheet is correct.
You:  It is, and it knows something the system does not: you subtract fees in {{dc_thap}}
      lines. Nobody could ever find that out from the software.
      There are {{dc_thieu0}} lines where I think one zero is missing. Would you look at them
      with me? Here is the first one: line {{dc_vd_dong}},
      {{dc_vd_so}} in the sheet, {{dc_vd_he}} in the system.
Tam:  Oh. Yes, that is my typing.
You:  The list has the line numbers. I have not touched your file.`, `Bạn:  Chị Tâm ơi, em so xong tuần rồi của kho Nam. {{dc_khop}} trên {{so_dong}} dòng khớp tới từng đồng.
Tâm:  Chị nói rồi, sổ của chị đúng.
Bạn:  Dạ đúng, mà sổ còn biết thứ hệ thống không biết: chị trừ phí ở {{dc_thap}} dòng. Nhìn
      phần mềm thì không ai tìm ra được.
      Có {{dc_thieu0}} dòng em nghĩ là thiếu một số 0. Chị xem với em được không? Dòng đầu tiên
      đây ạ: dòng {{dc_vd_dong}}, sổ ghi {{dc_vd_so}}, hệ thống ghi {{dc_vd_he}}.
Tâm:  Ừ. Đúng rồi, chị gõ nhầm.
Bạn:  Trong danh sách có số dòng luôn chị. Em chưa đụng vào tệp của chị.`))}
<p>${t('Start with what is right. Show that her knowledge matters. Then one concrete line, not a statistic. And leave the correction to her.', 'Bắt đầu bằng phần đúng. Cho thấy điều chị biết là quan trọng. Rồi một dòng cụ thể, không phải một con số thống kê. Và để chị tự sửa.')}</p>
${cl('warn', `<p>${t(
    '<strong>When it may be theft.</strong> Parcels that are delivered but never paid can be a forgotten line, or a driver who keeps money. You do not know, and it is not your job to accuse anybody. Do not write a name into a report or a chat. Tell Dung in person: "{{dc_quen}} delivered parcels have no money in the sheet. I do not know why. Who should look at this?"',
    '<strong>Khi có thể là chuyện lấy tiền.</strong> Đơn đã giao mà không có tiền thì có khi là quên ghi, có khi là tài xế giữ lại. Bạn không biết, và buộc tội ai không phải việc của bạn. Đừng ghi tên ai vào báo cáo hay tin nhắn. Hãy nói trực tiếp với anh Dũng: "Có {{dc_quen}} đơn đã giao mà sổ không có tiền. Em chưa biết vì sao. Ai nên xem chuyện này ạ?"')}</p>`)}
${bay(t('Trap — repairing until it fits.', 'Bẫy — sửa cho tới khi khớp.'), t(
    'It is easy to add a rule for each difference until the program reports zero. Then the program has learned to hide mistakes. Keep a group called "reason unknown" and be proud of it: that is where the interesting things are.',
    'Rất dễ thêm một luật cho mỗi chỗ lệch tới khi chương trình báo số 0. Lúc đó chương trình đã học cách giấu lỗi. Hãy giữ một nhóm tên "chưa rõ vì sao" và tự hào về nó: chuyện đáng xem nằm ở đó.'))}
${cauAnh([
    ['The totals are close, but the mistakes cancel each other out.', 'Hai tổng gần nhau, nhưng các lỗi đang bù cho nhau.', 'Somebody says that one percent is fine', 'Khi có người nói lệch một phần trăm là ổn'],
    ['I do not know why. Who should look at this?', 'Em chưa biết vì sao. Ai nên xem chuyện này ạ?', 'A finding that could hurt somebody', 'Khi phát hiện có thể làm hại ai đó'],
  ], en)}
${tap(en, t('a class fund', 'quỹ lớp'), 20, `<p>${t('The treasurer has a list of who paid, the bank has the transfers. Write down the six groups for this case, and who settles each of them.', 'Thủ quỹ có danh sách ai đã đóng, ngân hàng có lịch sử chuyển khoản. Viết sáu nhóm cho trường hợp này, và ai phân xử từng nhóm.')}</p>`,
    t('no transfer can belong to two groups, and none is left over.', 'không khoản nào thuộc hai nhóm, và không khoản nào bị bỏ lại.'),
    `<p>${t('Equal · different amount · in the list but not in the bank (paid in cash? promised only?) · in the bank but not in the list (a transfer without a name) · in the list twice · in the bank twice (paid for a friend). The treasurer settles the first three, the person who paid settles the others. The transfer without a name is your "reason unknown".', 'Khớp · khác số tiền · có trong danh sách mà ngân hàng không có (đóng tiền mặt? mới hứa?) · ngân hàng có mà danh sách không (chuyển khoản không ghi tên) · danh sách ghi hai lần · ngân hàng có hai lần (đóng giùm bạn). Thủ quỹ phân xử ba nhóm đầu, người chuyển phân xử phần còn lại. Khoản không ghi tên chính là nhóm "chưa rõ vì sao" của bạn.')}</p>`)}
${thuatNgu([
    [t('Reconciliation', 'Reconciliation (đối chiếu, đối soát)'), t('Explaining every difference between two records of the same thing', 'Giải thích mọi chỗ lệch giữa hai bản ghi của cùng một việc')],
    [t('Net and gross difference', 'Lệch ròng và lệch gộp'), t('Net: plus and minus cancel. Gross: every error counts', 'Ròng: cộng trừ bù nhau. Gộp: lỗi nào cũng tính')],
  ], en)}
${tomTat([
    t('Compare lines, not totals. {{dc_lech}} million can hide {{dc_goc}}.', 'So dòng, đừng so tổng. Lệch {{dc_lech}} triệu che được {{dc_goc}} triệu.'),
    t('One line, one group, and the groups add up.', 'Một dòng một nhóm, và các nhóm cộng lại vừa đủ.'),
    t('Begin with what is right, show one line, let the owner correct it.', 'Mở đầu bằng phần đúng, chỉ một dòng cụ thể, để chủ sổ tự sửa.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-6-du-lieu-ca-nhan', t('3.6 personal data in your hands', '3.6 dữ liệu cá nhân trong tay bạn'))}.</p>`,
});
