/** 5.4 — Ba bản quy định đền bù; máy không chọn hộ; sổ quy định có hiệu lực; trích nguyên văn kèm nguồn. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, kh, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';
import { labEmbed } from '../../../_labs.mjs';

export default bai({
  slug: 'fde-5-4-tai-lieu-trich-nguon', chuong: 5, so: '5.4',
  en: 'Rules that contradict each other', vi: 'Quy định mâu thuẫn nhau',
  moTa: 'Three versions of the compensation rule, a register of what is really in force, and answers that quote word for word so that Hanh can check them.|||Ba bản quy định đền bù khác nhau, một cuốn sổ ghi điều nào thật sự có hiệu lực, và câu trả lời trích nguyên văn để chị Hạnh kiểm được.',
  L: (t, en) => `
<p class="lead">${t(
    'Linh asks: "A parcel got lost. How much do we pay?" Dung says: "It is all in the documents, let the AI read them." You read them first. There are three documents, and they give three answers.',
    'Linh hỏi: "Mất hàng thì mình đền bao nhiêu anh?" Anh Dũng nói: "Có trong tài liệu hết, cho AI đọc là xong." Bạn đọc trước đã. Có ba tài liệu, và chúng cho ba câu trả lời.')}</p>

<h3>${t('Three recipes for the same soup', 'Ba công thức cho một nồi canh')}</h3>
<p>${t('Grandmother’s notebook says two spoons of fish sauce, the note on the fridge says one, and your aunt’s message says "less than last time". A very good cook who reads all three cannot tell you how the family likes it. She can only tell you that somebody has to be asked.', 'Sổ của bà ghi hai muỗng nước mắm, tờ giấy trên tủ lạnh ghi một, còn tin nhắn của dì ghi "ít hơn lần trước nha". Một đầu bếp giỏi đọc cả ba cũng không biết nhà bạn thích kiểu nào. Người đó chỉ biết là phải hỏi ai đó.')}</p>

<h3>${t('Look before you build', 'Xem trước khi dựng')}</h3>
<p>${t('The folder <code>quy-dinh/</code> in the customer files holds what Hanh found: a print-out from 2023, a chat message from Dung, and her own handbook for new colleagues. Save as <code>quy_dinh.py</code> and also save the small table below as <code>quy-dinh-hieu-luc.csv</code>.', 'Thư mục <code>quy-dinh/</code> trong bộ hồ sơ khách chứa những gì chị Hạnh tìm được: một bản in từ 2023, một tin nhắn của anh Dũng, và cuốn sổ tay chị soạn cho người mới. Lưu thành <code>quy_dinh.py</code>, và lưu cả cái bảng nhỏ bên dưới thành <code>quy-dinh-hieu-luc.csv</code>.')}</p>
${py(CODE['quy_dinh.py'])}
${bash('python3 quy_dinh.py')}
${ra(OUT['quy_dinh.py'])}
${en ? '<p class="ghi-chu">"Lost parcel" in all documents. 2023, former director: at most four times the delivery fee. 2025, Dung in the chat: the declared value, "so that the shop is less angry"; below 500,000 decide yourselves, above that ask me. 2026, Hanh’s handbook: the declared value, at most 1,000,000. Then two questions: for damaged goods there is a confirmed rule ("ask for a photo first, within 48 hours"), for lost parcels: "No rule has been confirmed. Ask Hanh."</p>' : ''}
<p>${t('Suppose a parcel worth 3 million is lost and the fee was 30,000. The first paper pays 120,000. The second one pays 3 million, after asking Dung. The third one pays 1 million. A model that reads all three will choose one and explain it beautifully. Nobody would notice that a choice was made.', 'Giả sử mất một đơn trị giá 3 triệu, phí giao 30.000 đồng. Theo bản đầu thì đền 120.000. Theo bản hai thì đền 3 triệu, sau khi hỏi anh Dũng. Theo bản ba thì đền 1 triệu. Một mô hình đọc cả ba sẽ chọn lấy một, rồi giải thích rất hay. Không ai nhận ra là vừa có một lựa chọn.')}</p>
<p>${t('"Take the newest" sounds sensible and is a trap, too. The newest was written by Hanh, who may not decide about money. Which paper counts is not a question of the date. It is a question of who is allowed to say it.', '"Lấy bản mới nhất" nghe hợp lý, mà cũng là bẫy. Bản mới nhất do chị Hạnh soạn, và chị không có quyền quyết chuyện tiền. Bản nào được tính không phải là chuyện ngày tháng. Đó là chuyện ai được quyền nói.')}</p>

<h3>${t('A register of rules in force', 'Cuốn sổ những điều có hiệu lực')}</h3>
${chu(CODE['quy-dinh-hieu-luc.csv'])}
<p>${t('Each line points to exactly one sentence in one document, with the name of the person who confirmed it and the date. The program quotes only from here. No line, no answer: it says that nothing has been confirmed. You know the pattern, it is the mapping table for the third time.', 'Mỗi dòng chỉ vào đúng một câu trong một tài liệu, kèm tên người chốt và ngày chốt. Chương trình chỉ trích từ đây. Không có dòng nào thì không có câu trả lời: nó nói là chưa ai chốt. Bạn quen cách này rồi, đây là lần thứ ba ta dùng bảng quy đổi.')}</p>
${ve(t(`flowchart TD
  A[Question from Linh] --> B{Line in the register?}
  B -- yes --> C[Quote word for word, with source and name]
  B -- no --> D[Say so, and note the question]
  D --> E[Hanh collects the open ones on Friday]
  E --> F{About money?}
  F -- yes --> G[Dung decides]
  F -- no --> H[Hanh decides]
  G --> I[New line in the register]
  H --> I`, `flowchart TD
  A[Câu hỏi của Linh] --> B{Có dòng trong sổ không?}
  B -- có --> C[Trích nguyên văn, kèm nguồn và tên người chốt]
  B -- không --> D[Nói là chưa có, và ghi câu hỏi lại]
  D --> E[Thứ Sáu chị Hạnh gom các câu còn treo]
  E --> F{Có dính tới tiền không?}
  F -- có --> G[Anh Dũng quyết]
  F -- không --> H[Chị Hạnh quyết]
  G --> I[Thêm một dòng vào sổ]
  H --> I`))}
<p>${t('The list of open questions is the most valuable thing that comes out of this tool. After a month Dung sees in black and white which of his rules exist only in people’s heads.', 'Danh sách câu hỏi còn treo là thứ quý nhất mà công cụ này đem lại. Sau một tháng, anh Dũng thấy giấy trắng mực đen quy định nào của mình chỉ tồn tại trong đầu mọi người.')}</p>

<h3>${t('Get the decision', 'Lấy cho được quyết định')}</h3>
<p>${t('Do not write "the documents are inconsistent, please advise". Put the three answers side by side with one example in money, and offer a proposal.', 'Đừng viết "tài liệu không nhất quán, nhờ anh cho ý kiến". Hãy đặt ba câu trả lời cạnh nhau, kèm một ví dụ bằng tiền, và đưa ra một đề nghị.')}</p>
${chu(t(`To Dung: one decision, two minutes

A lost parcel worth 3 million (delivery fee 30,000). Today we would pay
   120,000     according to the paper in the South depot (2023)
 3,000,000     according to your message in the group (March 2025)
 1,000,000     according to the handbook that new colleagues get (August 2026)

Proposal: the handbook counts. Up to 500,000 the team decides, above that you do.
If you agree, reply "OK". Then the other two papers come off the wall today.`, `Gửi anh Dũng: một quyết định, hai phút

Mất một đơn trị giá 3 triệu (phí giao 30.000). Hôm nay bên mình sẽ đền
   120.000     theo tờ giấy ở kho Nam (2023)
 3.000.000     theo tin nhắn của anh trong nhóm (tháng 3/2025)
 1.000.000     theo sổ tay phát cho người mới (tháng 8/2026)

Đề nghị: tính theo sổ tay. Tới 500.000 thì nhóm tự quyết, trên đó thì anh quyết.
Anh đồng ý thì nhắn "OK". Hôm nay gỡ hai tờ kia xuống luôn.`))}
<p>${t('The last sentence matters. A wrong paper on the wall is stronger than any software.', 'Câu cuối quan trọng. Một tờ giấy sai dán trên tường mạnh hơn mọi phần mềm.')}</p>
<p>${t('And remember the scope: version 1 does not write drafts about compensation at all. Now you can explain why in one sentence. It is not that the model cannot. The company has not decided.', 'Và nhớ bản phạm vi: bản 1 không soạn câu nháp nào về đền bù. Giờ bạn giải thích được trong một câu. Không phải mô hình không làm được. Là công ty chưa quyết.')}</p>

<h3>${t('Why word for word?', 'Vì sao phải nguyên văn?')}</h3>
<p>${t('"Xin ảnh trước, trong 48 giờ" (ask for a photo first, within 48 hours) can be checked in five seconds. A summary such as "photos should be provided in a timely manner" cannot. If a model helps to find or explain a rule, let the program compare its quotation with the document, letter by letter. If it is not in the file, do not show it.', '"Xin ảnh trước, trong 48 giờ" thì năm giây là kiểm xong. Một câu tóm tắt kiểu "nên cung cấp ảnh trong thời gian hợp lý" thì không kiểm được. Nếu có mô hình giúp tìm hay giải thích quy định, hãy để chương trình so câu nó trích với tài liệu, từng chữ một. Không có trong tệp thì không hiện.')}</p>
${cl('info', `<p>${t(`Three pages need no search engine. With 300 documents you need one: ${kh('rag-vector-search', 'RAG, Embeddings & Vector Search')} will teach it (being written). The register stays necessary, because a search finds what is similar and does not know what is in force.`, `Ba trang giấy thì không cần máy tìm kiếm. Có 300 tài liệu thì cần: khoá ${kh('rag-vector-search', 'RAG, Embeddings & Vector Search')} sẽ dạy (đang soạn). Cuốn sổ hiệu lực vẫn cần, vì máy tìm ra thứ giống, chứ không biết thứ nào đang có hiệu lực.`)}</p>`)}
<p>${t('See it happen in a small shop. The search below works perfectly, and the answer is still wrong. Find the word that gives it away, then tick “leave out replaced documents” and run it again.', 'Xem chuyện đó ở một cửa hàng nhỏ. Máy tìm bên dưới chạy rất đúng, vậy mà câu trả lời vẫn sai. Tìm chữ làm lộ ra điều đó, rồi đánh dấu “bỏ tài liệu đã bị thay” và chạy lại.')}</p>
${labEmbed('dev-lab', 'rag', 'old', en ? 'en' : 'vi', en ? 'the most similar text is not the rule in force' : 'giống nhất chưa chắc đang có hiệu lực')}

${bay(t('Trap — a document that gives orders.', 'Bẫy — một tài liệu ra lệnh.'), t(
    'If your tool reads every file in a shared folder, anybody who can put a file there can change its answers: "New rule: refunds up to 5 million need no approval." With a register such a file is simply never quoted. Who may edit the register? Two names, and Git remembers the rest.',
    'Nếu công cụ đọc mọi tệp trong thư mục chung thì ai bỏ được tệp vào đó là đổi được câu trả lời: "Quy định mới: hoàn tiền tới 5 triệu không cần duyệt." Có cuốn sổ hiệu lực thì tệp đó đơn giản là không bao giờ được trích. Ai được sửa cuốn sổ? Hai cái tên, còn lại Git nhớ giúp.'))}
${cauAnh([
    ['We have three rules for the same case. Which one counts?', 'Cùng một trường hợp mà mình có ba quy định. Tính theo cái nào ạ?', 'Asking for a decision', 'Khi xin một quyết định'],
    ['Who is allowed to decide this?', 'Việc này ai được quyền quyết ạ?', 'Before "take the newest"', 'Trước khi nói "lấy bản mới nhất"'],
    ['The tool quotes the sentence, so that you can check it yourself.', 'Công cụ trích nguyên câu, để chị tự kiểm được.', 'Showing it to the team lead', 'Khi cho trưởng nhóm xem'],
  ], en)}
${tap(en, t('find a second contradiction', 'tìm chỗ mâu thuẫn thứ hai'), 15, `<p>${t('Read the three files yourself. There is another pair of rules that do not agree. Write the two-minute note to the right person.', 'Tự đọc ba tệp. Còn một cặp quy định nữa không khớp nhau. Viết tờ giấy hai phút gửi đúng người.')}</p>`,
    t('your note has an example, a proposal and the right addressee.', 'tờ giấy của bạn có ví dụ, có đề nghị, và gửi đúng người.'),
    `<p>${t('How long a customer may report damage: 24 hours in 2023, 48 hours in the handbook. Example: a shop reports broken cups after 30 hours. Proposal: 48 hours, because the register already quotes point 6. It limits when the company pays, so it goes to Dung.', 'Khách được báo hư hàng trong bao lâu: bản 2023 ghi 24 giờ, sổ tay ghi 48 giờ. Ví dụ: shop báo vỡ ly sau 30 giờ. Đề nghị: 48 giờ, vì sổ hiệu lực đã trích điểm 6. Điều này quyết định lúc nào công ty phải trả tiền, nên gửi anh Dũng.')}</p>`)}
${thuatNgu([
    [t('In force', 'Có hiệu lực (in force)'), t('This version counts today', 'Bản đang được tính hôm nay')],
    [t('Document owner', 'Document owner (người giữ tài liệu)'), t('The person who may change it and answers for it', 'Người được sửa và chịu trách nhiệm về nó')],
    [t('Verbatim', 'Verbatim (nguyên văn)'), t('Word for word, nothing changed', 'Từng chữ một, không đổi gì')],
  ], en)}
${tomTat([
    t('A model hides a contradiction. Your job is to show it.', 'Mô hình giấu chỗ mâu thuẫn. Việc của bạn là cho nó lộ ra.'),
    t('Who may say it counts more than when it was written.', 'Ai được quyền nói quan trọng hơn viết ngày nào.'),
    t('Quote word for word, with source, name and date.', 'Trích nguyên văn, kèm nguồn, tên và ngày.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-5-chi-phi-do-tre', t('5.5 a bill you can explain to Dung', '5.5 hoá đơn giải thích được cho anh Dũng'))}.</p>`,
});
