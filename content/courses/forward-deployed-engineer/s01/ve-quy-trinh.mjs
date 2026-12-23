/** 1.4 — Vẽ quy trình hiện tại (as-is). Sơ đồ Mermaid, không ảnh. */
import { bai, bang, bay, cauAnh, chu, fd, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';

const HIEN = {
  en: `flowchart TD
  A([Customer asks]) --> B{Order code given?}
  B -- no --> C[Search by phone number, up to 3 times]
  B -- yes --> D[Paste code into the system]
  C --> D
  D --> E{Scan in the last day?}
  E -- yes --> H[Type the reply]
  E -- no --> F[Find driver in the paper notebook]
  F --> G[Call, wait, call again]
  G --> H
  H --> I[Ticket stays open]
  I --> K([17:30, all tickets closed together])`,
  vi: `flowchart TD
  A([Khách hỏi]) --> B{Có mã đơn không?}
  B -- không --> C[Tìm theo số điện thoại, tới 3 lần]
  B -- có --> D[Dán mã vào phần mềm]
  C --> D
  D --> E{Có lượt quét trong ngày?}
  E -- có --> H[Gõ câu trả lời]
  E -- không --> F[Tìm tài xế trong sổ giấy]
  F --> G[Gọi, chờ, gọi lại]
  G --> H
  H --> I[Phiếu vẫn để mở]
  I --> K([17 giờ 30, đóng tất cả một lượt])`,
};
const BA_NOI = {
  en: `sequenceDiagram
  participant L as Linh
  participant V as Vy (shop)
  participant P as Phuc
  V->>L: Zalo, order {{don_vy}} is late?
  Note over L: {{vy_cho}} minutes, no answer
  V->>P: Phone call, same order
  L->>V: Zalo, it arrives this afternoon
  P->>V: Phone, I will check and call back
  Note over V: Two answers to one question`,
  vi: `sequenceDiagram
  participant L as Linh
  participant V as Vy (chủ shop)
  participant P as Phúc
  V->>L: Zalo, đơn {{don_vy}} trễ rồi?
  Note over L: {{vy_cho}} phút, chưa ai trả lời
  V->>P: Gọi điện, cũng đơn đó
  L->>V: Zalo, chiều nay tới chị nhé
  P->>V: Điện thoại, để em kiểm rồi gọi lại
  Note over V: Một câu hỏi, hai câu trả lời`,
};

export default bai({
  slug: 'fde-1-4-ve-quy-trinh', chuong: 1, so: '1.4',
  en: 'Draw the process as it is today', vi: 'Vẽ quy trình đang có hôm nay',
  moTa: 'Turn interviews and observations into one picture that the customer corrects with a pen.|||Biến phỏng vấn và quan sát thành một hình để khách cầm bút sửa.',
  L: (t, en) => `
<p class="lead">${t(
    'A page of text is read once and forgotten. A picture on the table makes three people lean over it and say "no, before that I…". That sentence is why you draw.',
    'Một trang chữ đọc xong là quên. Một hình đặt trên bàn thì ba người cùng cúi xuống và nói "không, trước đó tụi chị còn…". Bạn vẽ hình chính là để nghe được câu đó.')}</p>

<h3>${t('Six symbols are enough', 'Sáu ký hiệu là đủ')}</h3>
${bang([t('Symbol', 'Ký hiệu'), t('Means', 'Nghĩa'), t('In Mermaid', 'Trong Mermaid')], [
    [t('Rounded box', 'Ô bo tròn'), t('Start or end', 'Bắt đầu hoặc kết thúc'), '<code>A([Customer asks])</code>'],
    [t('Box', 'Ô chữ nhật'), t('Somebody does something: begin with a verb', 'Ai đó làm gì: bắt đầu bằng động từ'), '<code>B[Type the reply]</code>'],
    [t('Diamond', 'Hình thoi'), t('A question with two or more answers', 'Câu hỏi có từ hai câu trả lời'), '<code>C{Code given?}</code>'],
    [t('Arrow', 'Mũi tên'), t('What happens next', 'Việc tiếp theo'), '<code>A --&gt; B</code>'],
    [t('Arrow with a word', 'Mũi tên có chữ'), t('Which answer leads here', 'Câu trả lời nào dẫn tới đây'), '<code>C -- no --&gt; D</code>'],
    [t('Note', 'Ghi chú'), t('Time, number or pain, written beside the box', 'Thời gian, con số, chỗ đau, ghi cạnh ô'), t('add it by hand', 'viết tay thêm vào')],
  ])}
<p>${t('Mermaid is text that turns into a picture. It lives in Git next to your code, and one changed word means one changed line. Paste it into <a href="https://mermaid.live" target="_blank" rel="noopener">mermaid.live</a> to see it.', 'Mermaid là chữ biến thành hình. Nó nằm trong Git cạnh code, đổi một chữ là đổi một dòng. Dán vào <a href="https://mermaid.live" target="_blank" rel="noopener">mermaid.live</a> để xem hình.')}</p>

<h3>${t('One ticket at Co Trang, today', 'Một phiếu ở Cò Trắng, hôm nay')}</h3>
${ve(t(HIEN.en, HIEN.vi))}
<details><summary>${t('Mermaid source', 'Mã Mermaid')}</summary>${chu(t(HIEN.en, HIEN.vi))}</details>
<p>${t('Follow the hard path: no code, no scan. That customer waits for three searches and two phone calls. Now follow the easy path: code given, scan present, no call. In our {{qs}} timed tickets, those without a call took {{phut_khong_goi}} minutes on average and those with a call about {{phut_goi}}. The average hides two very different tickets.', 'Đi theo nhánh khó: không có mã, không có lượt quét. Khách đó phải chờ ba lần tìm và hai cuộc gọi. Giờ đi theo nhánh dễ: có mã, có lượt quét, không phải gọi. Trong {{qs}} phiếu bấm giờ, phiếu không gọi mất trung bình {{phut_khong_goi}} phút, phiếu có gọi chừng {{phut_goi}} phút. Con số trung bình đang che hai loại phiếu rất khác nhau.')}</p>

<h3>${t('How to draw it', 'Vẽ thế nào')}</h3>
<ol>
<li>${t('<strong>Start with one real ticket</strong>, the one you watched at 08:44. Draw only that.', '<strong>Bắt đầu từ một phiếu thật</strong>, phiếu bạn xem lúc 08:44. Chỉ vẽ đúng nó.')}</li>
<li>${t('<strong>Add the branches</strong>: what if there is a code? What if there is a scan?', '<strong>Thêm nhánh</strong>: nếu có mã thì sao? Nếu có lượt quét thì sao?')}</li>
<li>${t('<strong>Mark the waits.</strong> Work and waiting are different problems. Faster typing never shortens a driver’s silence.', '<strong>Đánh dấu chỗ chờ.</strong> Làm và chờ là hai vấn đề khác nhau. Gõ nhanh hơn không làm tài xế nghe máy sớm hơn.')}</li>
<li>${t('<strong>Mark every copy by hand</strong> between two systems, and every private tool: the notebook, the saved picture of the price list.', '<strong>Đánh dấu mọi chỗ chép tay</strong> giữa hai hệ thống, và mọi đồ nghề riêng: cuốn sổ, tấm ảnh bảng giá lưu trong máy.')}</li>
<li>${t('<strong>Take it back on paper.</strong> Give Linh a red pen: "Where is this wrong?"', '<strong>In ra giấy mang trở lại.</strong> Đưa Linh cây bút đỏ: "Chỗ nào sai vậy bạn?"')}</li>
</ol>
<p>${t('A drawing without red marks usually means nobody looked at it.', 'Một hình không có vết bút đỏ nào thường nghĩa là chưa ai nhìn kỹ.')}</p>

<h3>${t('When several people are involved', 'Khi có nhiều người tham gia')}</h3>
<p>${t('A sequence diagram shows who talks to whom, from top to bottom in time. Here is the case that annoys Linh most:', 'Sơ đồ tuần tự cho thấy ai nói với ai, theo thời gian từ trên xuống. Đây là ca làm Linh bực nhất:')}</p>
${ve(t(BA_NOI.en, BA_NOI.vi))}
<p>${t('Both tickets are in your copy of the data: {{phieu_vy_1}} and {{phieu_vy_2}}. Look at the order too. There was no scan that day, so Linh’s "this afternoon" was a guess. The driver tried on the {{vy_ngay_that}}th, the delivery failed, and the parcel went back. Two things are missing here: a scan, and a place where Linh and Phuc can see that they have the same customer. No language model supplies either of them.', 'Cả hai phiếu có thật trong bản sao dữ liệu: {{phieu_vy_1}} và {{phieu_vy_2}}. Xem luôn cái đơn. Hôm đó không có lượt quét nào, nên câu "chiều nay" của Linh là đoán. Ngày {{vy_ngay_that}} tài xế mới đi giao, giao hỏng, và hàng quay về. Ở đây thiếu hai thứ: một lượt quét, và một chỗ để Linh với Phúc thấy mình đang có cùng một khách. Không mô hình ngôn ngữ nào cho bạn hai thứ đó.')}</p>
${bay(t('Trap — drawing how it should be.', 'Bẫy — vẽ quy trình đáng lẽ phải có.'), t(
    'The official document says "check the status, reply, close the ticket". Your picture must show the notebook and the 17:30 habit. If you automate the official version, agents will keep using the notebook next to your software.',
    'Tài liệu chính thức ghi "kiểm trạng thái, trả lời, đóng phiếu". Hình của bạn phải có cuốn sổ và thói quen 17:30. Nếu tự động hoá theo bản chính thức, nhân viên sẽ tiếp tục dùng cuốn sổ ngay cạnh phần mềm của bạn.'))}
<h3>${t('Look at it like a thief', 'Nhìn nó bằng mắt kẻ trộm')}</h3>
<p>${t(
    'The process map also shows where data leaks. A paper notebook with drivers’ phone numbers lies open on a desk. An agent gives order details to anyone who writes on Zalo with an order code, and codes simply count upwards: somebody can try {{do_1}}, {{do_2}}, {{do_3}} one after the other. In our data the first two exist, and each would reveal who receives what. Write such findings down now; they return in Chapter 11.',
    'Hình quy trình cũng cho thấy dữ liệu rò ở đâu. Cuốn sổ ghi số tài xế nằm mở trên bàn. Nhân viên đọc thông tin đơn cho bất kỳ ai nhắn Zalo kèm mã, mà mã lại là số tăng dần: có người có thể thử lần lượt {{do_1}}, {{do_2}}, {{do_3}}. Trong dữ liệu này hai mã đầu có thật, và mỗi mã cho biết ai nhận hàng gì. Ghi những điều này lại ngay; Chương 11 sẽ quay lại.')}</p>
${cauAnh([
    ['This is how I understood it. Where is it wrong?', 'Tôi hiểu như thế này. Chỗ nào sai ạ?', 'You show the picture', 'Khi đưa hình ra'],
    ['What happens if there is no code?', 'Nếu không có mã thì sao?', 'Looking for missing branches', 'Khi tìm nhánh còn thiếu'],
    ['Who has to wait here, and for whom?', 'Ở chỗ này ai phải chờ ai?', 'Finding waits', 'Khi tìm chỗ chờ'],
  ], en)}
${tap(en, t('draw the "cash on delivery" ticket', 'vẽ phiếu "tiền thu hộ"'), 30, `<p>${t('Read <code>5-tam.en.md</code> again. Draw what happens when a shop asks why its cash-on-delivery money is missing. Include the agent, Tam and her Excel sheet.', 'Đọc lại <code>5-tam.vi.md</code>. Vẽ chuyện xảy ra khi một shop hỏi vì sao thiếu tiền thu hộ. Có nhân viên, chị Tâm và sổ Excel của chị.')}</p>`,
    t('the picture has at least one diamond, one wait, and one place where knowledge exists only in someone’s head.', 'hình có ít nhất một hình thoi, một chỗ chờ, và một chỗ mà kiến thức chỉ nằm trong đầu một người.'),
    ve(t(`flowchart TD
  A([Shop asks about money]) --> B[Agent asks Tam]
  B --> C[Wait until Tam is free]
  C --> D[Tam searches her Excel sheet]
  D --> E{Same amount as the system?}
  E -- yes --> F[Agent replies]
  E -- no --> G[Tam remembers a fee she subtracted]
  G --> F`, `flowchart TD
  A([Shop hỏi tiền thu hộ]) --> B[Nhân viên hỏi chị Tâm]
  B --> C[Chờ tới khi chị Tâm rảnh]
  C --> D[Chị Tâm tra sổ Excel]
  D --> E{Khớp với hệ thống?}
  E -- có --> F[Nhân viên trả lời]
  E -- không --> G[Chị Tâm nhớ ra khoản phí đã trừ]
  G --> F`)))}
${thuatNgu([
    ['As-is', t('The process as it really runs today', 'Quy trình đang thật sự chạy hôm nay')], ['To-be', t('The process after your change', 'Quy trình sau khi thay đổi')],
    ['Handoff', t('Work passes from one person to another; delays and mistakes gather there', 'Việc chuyển từ người này sang người kia; chậm trễ và sai sót hay dồn ở đó')],
  ], en)}
${tomTat([
    t('Draw one real case, then add branches.', 'Vẽ một ca có thật, rồi thêm nhánh.'),
    t('Waits, hand copying and private notebooks are the interesting parts.', 'Chỗ chờ, chỗ chép tay và cuốn sổ riêng mới là phần đáng xem.'),
    t('The map is finished when the people in it stop correcting it.', 'Hình xong khi những người trong đó không còn sửa gì nữa.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-1-5-do-muc-hien-tai', t('1.5 measuring today', '1.5 đo mức hiện tại'))}.</p>`,
});
