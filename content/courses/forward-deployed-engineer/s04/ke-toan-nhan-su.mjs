/** 4.8 — Đủ kế toán và nhân sự để không phá: bốn bước của tiền, nhịp tháng, lịch cấm đụng, ba sự thật về lương. */
import { bai, bang, bay, cauAnh, chu, cl, cs, fd, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';

export default bai({
  slug: 'fde-4-8-ke-toan-nhan-su', chuong: 4, so: '4.8',
  en: 'How accounting and HR really work', vi: 'Kế toán và nhân sự thật ra làm việc thế nào',
  moTa: 'Just enough about invoices, closing the month, attendance and payroll to understand Tam, and a calendar of days on which you touch nothing.|||Vừa đủ về hoá đơn, chốt sổ, chấm công và tính lương để hiểu chị Tâm, và một cuốn lịch những ngày không đụng vào thứ gì.',
  L: (t, en) => `
<p class="lead">${t(
    'On the second of the month you proudly switch on a new version. Tam does not say hello. She is closing November, the numbers have to stand still, and yours are moving. You do not need to become an accountant. You need to know her calendar.',
    'Ngày mùng hai, bạn hào hứng bật bản mới. Chị Tâm không buồn chào. Chị đang chốt sổ tháng Mười Một, con số phải đứng yên, mà số của bạn thì đang chạy. Bạn không cần thành kế toán. Bạn cần biết cuốn lịch của chị.')}</p>

<h3>${t('The four stations of money', 'Bốn trạm của một đồng tiền')}</h3>
<p>${t('Follow one parcel of a shop. It carries 350,000 dong that the receiver must pay, and the shop owes a delivery fee.', 'Đi theo một đơn hàng của shop. Người nhận phải trả 350.000 đồng, còn shop nợ một khoản phí giao hàng.')}</p>
${ve(t(`flowchart TD
  A[Delivered, the driver holds cash] --> B[Receipt, the depot takes the cash]
  B --> C[Reconciliation, list and cash agree]
  C --> D[Payment, the shop gets its money minus the fee]
  D --> E[Invoice for the fee]
  E --> F[Closing, the month is locked]`, `flowchart TD
  A[Đã giao, tài xế cầm tiền mặt] --> B[Phiếu thu, kho nhận tiền]
  B --> C[Đối soát, danh sách khớp với tiền]
  C --> D[Thanh toán, shop nhận tiền đã trừ phí]
  D --> E[Hoá đơn cho phần phí]
  E --> F[Chốt sổ, khoá tháng]`))}
${bang([t('Two words that sound the same', 'Hai chữ nghe giống nhau'), t('The difference', 'Khác ở đâu')], [
    [t('Cash collected and revenue', 'Tiền thu hộ và doanh thu'), t('The 350,000 belong to the shop. Co Trang earns only the fee. A chart that adds up cash on delivery and calls it "sales" is wrong', '350.000 là tiền của shop. Cò Trắng chỉ kiếm được phần phí. Biểu đồ nào cộng tiền thu hộ rồi gọi là "doanh số" là biểu đồ sai')],
    [t('Invoice and payment', 'Hoá đơn và thanh toán'), t('An invoice says "you owe". A payment says "I have paid". Between them lie days, sometimes months', 'Hoá đơn nói "anh nợ". Thanh toán nói "tôi đã trả". Giữa hai cái là nhiều ngày, có khi nhiều tháng')],
    [t('Delete and reverse', 'Xoá và ghi đảo'), t('Accountants do not delete. They add a second entry that cancels the first, so that everybody can see the mistake and the repair', 'Kế toán không xoá. Họ ghi thêm một bút toán triệt tiêu cái đầu, để ai cũng thấy cả lỗi lẫn chỗ sửa')],
    [t('Date of the event and date of the entry', 'Ngày xảy ra và ngày ghi sổ'), t('Collected on 30 November, typed on 1 December. Which month? Ask Tam, and store both dates', 'Thu ngày 30/11, gõ ngày 1/12. Tính vào tháng nào? Hỏi chị Tâm, và lưu cả hai ngày')],
  ])}

<h3>${t('Closing the month', 'Chốt sổ tháng')}</h3>
<p>${t('For a few days after the end of the month, Tam brings every number to rest: bank, cash, receipts, invoices. Then she locks the month. From then on nothing with a November date may be added, not even something true. If your sync sends a late receipt for 30 November on 5 December, the software refuses it, or worse, accepts it.', 'Vài ngày sau khi hết tháng, chị Tâm cho mọi con số đứng yên: ngân hàng, tiền mặt, phiếu thu, hoá đơn. Rồi chị khoá tháng. Từ đó không được thêm gì mang ngày tháng Mười Một, kể cả thứ có thật. Nếu ngày 5/12 bộ đồng bộ của bạn gửi một phiếu thu muộn của 30/11 thì phần mềm từ chối, hoặc tệ hơn, nó nhận.')}</p>
<p>${t('So build two rules into the sender. It asks "is this month still open?" before it writes. And late receipts go to Tam’s list, because where they belong is her decision.', 'Vì vậy chương trình gửi cần hai luật. Trước khi ghi, nó hỏi "tháng này còn mở không?". Và phiếu thu muộn thì vào danh sách của chị Tâm, vì tính vào đâu là chị quyết.')}</p>
<p>${t('Then comes the tax office. Taxes declared by the month are due by the 20th of the next month, taxes declared by the quarter by the last day of the first month of the next quarter. (Decree 252/2026/NĐ-CP, as reported by <a href="http://vov.vn/kinh-te/10-moc-thoi-han-nop-ho-so-khai-thue-nguoi-nop-thue-can-luu-y-tu-172026-post1315704.vov" target="_blank" rel="noopener">VOV</a>, read 23 December 2026. The rules changed on 1 July 2026, so ask Tam which dates hold for her company.)', 'Rồi tới cơ quan thuế. Thuế khai theo tháng thì hạn là ngày 20 của tháng sau, khai theo quý thì hạn là ngày cuối của tháng đầu quý sau. (Nghị định 252/2026/NĐ-CP, theo <a href="http://vov.vn/kinh-te/10-moc-thoi-han-nop-ho-so-khai-thue-nguoi-nop-thue-can-luu-y-tu-172026-post1315704.vov" target="_blank" rel="noopener">VOV</a>, xem ngày 23/12/2026. Quy định vừa đổi từ 1/7/2026, nên hãy hỏi chị Tâm công ty mình theo mốc nào.)')}</p>

<h3>${t('People: leave, attendance, pay', 'Con người: nghỉ phép, chấm công, lương')}</h3>
<p>${t('You will be asked for "a small thing for HR" sooner than you think. Three facts protect you.', 'Sẽ có lúc người ta nhờ bạn "làm một chút cho nhân sự", sớm hơn bạn nghĩ. Ba điều sau giúp bạn không vấp.')}</p>
<ul>
<li>${t('<strong>The rule has exceptions, and they are agreements.</strong> The law gives 12 working days of leave a year under normal conditions, 14 or 16 in harder jobs, and a share of it for those who started during the year (<a href="https://hethongphapluat.com/bo-luat-lao-dong-2019/dieu-113" target="_blank" rel="noopener">Labour Code 2019, article 113</a>, read 23 December 2026). Dung also promised two extra days to three drivers, in a chat message.', '<strong>Luật có ngoại lệ, và ngoại lệ là lời hứa.</strong> Luật cho 12 ngày phép mỗi năm với việc bình thường, 14 hoặc 16 ngày với việc nặng nhọc hơn, và tính theo tỷ lệ với người vào làm giữa năm (<a href="https://hethongphapluat.com/bo-luat-lao-dong-2019/dieu-113" target="_blank" rel="noopener">Bộ luật Lao động 2019, Điều 113</a>, xem ngày 23/12/2026). Anh Dũng còn hứa thêm hai ngày cho ba tài xế, trong một tin nhắn.')}</li>
<li>${t('<strong>Attendance is not pay.</strong> A forgotten check-out is not eight hours of absence. Somebody corrects it by hand, and that person is a step in your process.', '<strong>Chấm công chưa phải là lương.</strong> Quên bấm giờ ra không có nghĩa là nghỉ tám tiếng. Có người sửa tay chuyện đó, và người đó là một bước trong quy trình của bạn.')}</li>
<li>${t('<strong>Pay is the one number that everybody checks.</strong> A chatbot may be 90% right. A payroll may not. Do not calculate pay in a pilot. Deliver a list to the person who does.', '<strong>Lương là con số ai cũng tự kiểm.</strong> Chatbot đúng 90% còn được. Bảng lương thì không. Đừng tính lương trong giai đoạn chạy thử. Hãy đưa danh sách cho người đang tính.')}</li>
</ul>

<h3>${t('The calendar of untouchable days', 'Lịch những ngày không được đụng')}</h3>
<p>${t('Make it together with Tam and Hanh in ten minutes, hang it on the wall, and put it into your release checklist.', 'Làm cùng chị Tâm và chị Hạnh trong mười phút, dán lên tường, và đưa vào danh sách kiểm trước khi lên bản mới.')}</p>
${chu(t(`Co Trang: no changes on these days (agreed 1 December 2026)

1st to 5th of each month    closing        receipts, reports, accounting
18th to 20th                tax return     anything Tam exports
28th to the end             pay            attendance, driver lists
Every day 7:00 to 8:00      delivery lists everything on Khoa's server
Fridays after 15:00         nobody is there on Saturday to notice
16 January to Tet holidays  peak           everything (Tet: 6 February 2027)`, `Cò Trắng: những ngày không thay đổi gì (thống nhất 1/12/2026)

Mùng 1 tới 5 hằng tháng     chốt sổ         phiếu thu, báo cáo, kế toán
18 tới 20                   khai thuế       mọi thứ chị Tâm xuất ra
28 tới cuối tháng           tính lương      chấm công, danh sách tài xế
Mỗi ngày 7:00 tới 8:00      in danh sách    mọi thứ trên máy chủ anh Khoa
Thứ Sáu sau 15:00           thứ Bảy không có ai để phát hiện
16/1 tới hết Tết            cao điểm        tất cả (Tết: 6/2/2027)`))}
<p>${t('What remains are about ten good days a month. That sounds little until you know it in advance.', 'Còn lại chừng mười ngày đẹp mỗi tháng. Nghe thì ít, nhưng biết trước thì đủ.')}</p>
${bay(t('Trap — "we can correct it later".', 'Bẫy — "sai thì sửa sau".'), t(
    'In software, a wrong number is a bug and tomorrow it is gone. In accounting, a wrong number has already been sent to a shop, printed, signed and declared. Correcting it needs a new entry, a reason and an awkward phone call. Test on a copy, and let Tam approve the first real day line by line.',
    'Trong phần mềm, số sai là một lỗi và ngày mai nó biến mất. Trong kế toán, số sai đã được gửi cho shop, in ra, ký tên và khai thuế. Muốn sửa phải có bút toán mới, lý do, và một cuộc gọi khó xử. Hãy thử trên bản sao, và để chị Tâm duyệt từng dòng của ngày chạy thật đầu tiên.'))}
${cl('info', `<p>${t(`Money as a number: amounts are whole dong here, and in other currencies you store cents as integers, never as floating point. If this is new, read ${cs('postgresql', 'postgresql-2-1-so', 'number types')}.`, `Tiền dưới dạng số: ở đây là số đồng nguyên, còn tiền tệ khác thì lưu số xu dạng số nguyên, đừng bao giờ dùng số thực. Chưa rõ thì đọc bài ${cs('postgresql', 'postgresql-2-1-so', 'kiểu số')}.`)}</p>`)}
${cauAnh([
    ['Which days should I leave you alone?', 'Những ngày nào em không nên làm phiền chị ạ?', 'First talk with accounting', 'Buổi đầu nói chuyện với kế toán'],
    ['Is November already closed?', 'Tháng Mười Một đã khoá sổ chưa ạ?', 'Before anything with an old date is written', 'Trước khi ghi bất cứ gì mang ngày cũ'],
    ['The tool prepares the list. You decide which month it belongs to.', 'Công cụ chuẩn bị danh sách. Tính vào tháng nào là chị quyết.', 'Late entries', 'Khi có phiếu tới muộn'],
  ], en)}
${tap(en, t('explain it back', 'giảng lại cho đúng người'), 25, `<p>${t('Ask CuongMini to play Tam: tired, second of the month, short answers. Your goal: three days for a trial and one person who checks the first day. Give it this fact, which it must only reveal when you ask about closing: "the auditors come on the 8th".', 'Nhờ CuongMini đóng vai chị Tâm: đang mệt, ngày mùng hai, trả lời ngắn. Mục tiêu của bạn: xin ba ngày chạy thử và một người kiểm ngày đầu. Đưa cho nó dữ kiện này, chỉ được nói ra khi bạn hỏi về chốt sổ: "ngày 8 có kiểm toán tới".')}</p>`,
    t('you found out about the auditors and moved your own date without being told.', 'bạn hỏi ra chuyện kiểm toán, và tự dời ngày của mình mà không đợi ai bảo.'),
    `<p>${t('A good opening: "I can see that today is a bad day. One question, and I am gone: when are you free of the closing?" Then: "Is anything else coming in the days after it?" That second question finds the auditors.', 'Câu mở đầu tốt: "Em biết hôm nay chị bận. Em hỏi một câu rồi đi ngay: khi nào chị chốt sổ xong ạ?" Rồi: "Sau đó mấy ngày có việc gì nữa không chị?" Chính câu thứ hai tìm ra vụ kiểm toán.')}</p>`)}
${thuatNgu([
    [t('Receipt', 'Phiếu thu (receipt)'), t('Proof that cash has come in', 'Chứng từ là đã nhận tiền')],
    [t('Reconciliation', 'Đối soát (reconciliation)'), t('Two lists are compared until every difference is explained', 'So hai danh sách tới khi giải thích được mọi chỗ lệch')],
    [t('Closing', 'Chốt sổ (closing)'), t('The month is locked, its numbers do not move any more', 'Khoá tháng lại, con số không đổi nữa')],
    [t('Reversal', 'Bút toán đảo (reversal)'), t('A second entry that cancels a wrong one', 'Bút toán thứ hai, triệt tiêu cái sai')],
  ], en)}
${tomTat([
    t('Cash on delivery is not revenue, and entries are reversed, not deleted.', 'Tiền thu hộ không phải doanh thu, và bút toán thì ghi đảo, không xoá.'),
    t('Know the days on which numbers must stand still.', 'Biết những ngày con số phải đứng yên.'),
    t('Never calculate pay in a pilot.', 'Đừng bao giờ tính lương trong lúc chạy thử.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-9-lab-noi-erp', t('Lab 4: connect to the accounting system', 'Lab 4: nối vào phần mềm kế toán'))}.</p>`,
});
