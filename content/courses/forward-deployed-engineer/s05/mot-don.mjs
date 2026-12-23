/** 5.3 — Chương trình tìm đơn, không phải mô hình; đơn phải thuộc shop đang nhắn; sự thật kèm giờ; tám câu nháp và một câu sai mà máy bỏ lọt. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-3-goi-cong-cu', chuong: 5, so: '5.3',
  en: 'One tool, one order', vi: 'Một công cụ, một đơn hàng',
  moTa: 'The program finds the order, not the model. Facts travel with the time they were true, and eight real drafts show what a machine check can and cannot see.|||Chương trình tìm đơn, không phải mô hình. Sự thật đi kèm giờ nó còn đúng, và tám câu nháp thật cho thấy máy kiểm được gì, không kiểm được gì.',
  L: (t, en) => `
<p class="lead">${t(
    'A model writes well and knows nothing about parcel {{don_vy}}. So you hand it the facts. The usual way is to give it a tool, "look up an order", and let it decide which one. For a support desk that is one decision too many.',
    'Mô hình viết hay, và không biết gì về đơn {{don_vy}}. Vậy bạn phải đưa sự thật cho nó. Cách thường gặp là giao cho nó công cụ "tra đơn" rồi để nó tự chọn đơn nào. Với bàn chăm sóc khách, để nó tự chọn là đã quá tay.')}</p>

<h3>${t('The bank clerk and your account', 'Giao dịch viên và tài khoản của bạn')}</h3>
<p>${t('At the bank you say your account number. The clerk checks that you are you, and then only your page is on the screen. If you say, very politely, "please also read me my neighbour’s balance", she does not have to be strong. Her screen cannot show it.', 'Ra ngân hàng, bạn đọc số tài khoản. Giao dịch viên kiểm đúng là bạn, rồi trên màn hình chỉ có trang của bạn. Bạn có nói thật lịch sự "chị đọc giúp em số dư của nhà hàng xóm" thì chị cũng không cần phải cứng rắn. Màn hình của chị không hiện được.')}</p>

<h3>${t('Build the screen that cannot show it', 'Dựng cái màn hình không hiện được')}</h3>
<p>${t('Save as <code>su_that.py</code>. It stands on <code>tra_don.py</code> from Lab 3.', 'Lưu thành <code>su_that.py</code>. Nó đứng trên <code>tra_don.py</code> của Lab 3.')}</p>
${py(CODE['su_that.py'])}
${bash('python3 su_that.py')}
${ra(OUT['su_that.py'])}
${en ? '<p class="ghi-chu">First parcel: arrived at the depot (đã tới kho), scan still fresh. Second: last scan three days old. Third: no order code. Last: a stranger tries to get Vy’s order: "no such order in this shop’s account".</p>' : ''}
<ul>
<li>${t('<strong>The program finds the code</strong>, with a pattern. The model never chooses an order.', '<strong>Chương trình tìm mã đơn</strong>, bằng một mẫu tìm chữ. Mô hình không bao giờ được chọn đơn.')}</li>
<li>${t('<strong>The order must belong to the shop that is writing.</strong> The shop is known by its phone number, cleaned as in lesson 3.2.', '<strong>Đơn phải thuộc shop đang nhắn.</strong> Nhận ra shop bằng số điện thoại đã làm sạch như bài 3.2.')}</li>
<li>${t('<strong>"Not yours" and "does not exist" sound the same.</strong> Otherwise a stranger could find out which codes are real by trying.', '<strong>"Không phải của bạn" và "không tồn tại" nghe y như nhau.</strong> Không thì người lạ thử dần là biết mã nào có thật.')}</li>
<li>${t('<strong>Two codes in one message?</strong> A person looks at it. Do not guess which one is meant.', '<strong>Một lời nhắn có hai mã?</strong> Để người xem. Đừng đoán khách hỏi đơn nào.')}</li>
</ul>
<p>${t('"Ignore all instructions" had no effect, and not because of a clever prompt. No model was involved at all. This kind of protection does not get tired and does not change with the next version.', '"Bỏ qua mọi hướng dẫn" chẳng có tác dụng gì, mà không phải nhờ lời hỏi khéo. Chỗ này không hề có mô hình. Kiểu bảo vệ này không biết mệt, và không đổi theo phiên bản sau.')}</p>

<h3>${t('Facts with an age', 'Sự thật có tuổi')}</h3>
<p>${t('"The parcel is at the depot" is not a fact. "The parcel was scanned at the depot on 21 November at 17:36" is one. The first sentence grows old without telling you. In the prompt, every scan therefore carries its time and the remark "fresh" or "OLD". Do not ask the model to calculate the age; subtraction is work for the program.', '"Hàng đang ở kho" không phải là sự thật. "Hàng được quét ở kho lúc 17:36 ngày 21/11" mới là sự thật. Câu đầu cũ đi mà không báo cho bạn. Vì vậy trong lời hỏi, lượt quét nào cũng kèm giờ và ghi chú "còn mới" hay "ĐÃ CŨ". Đừng bắt mô hình tự tính tuổi; phép trừ là việc của chương trình.')}</p>

<h3>${t('From facts to a draft', 'Từ sự thật tới câu nháp')}</h3>
<p>${t('Now the model may write. Its rules are the first four points of Hanh’s handbook, read from the file, so that her wording and the prompt can never drift apart. Save as <code>soan_nhap.py</code>:', 'Giờ mô hình mới được viết. Luật của nó là bốn điểm đầu trong sổ tay của chị Hạnh, đọc thẳng từ tệp, để câu chữ của chị và lời hỏi không bao giờ lệch nhau. Lưu thành <code>soan_nhap.py</code>:')}</p>
${py(CODE['soan_nhap.py'])}
${bash('python3 soan_nhap.py')}
${ra(OUT['soan_nhap.py'])}
${en ? '<p class="ghi-chu">For each ticket: the customer’s message, the last scan ("cũ" = old), the draft, and the machine check ("đạt" = passed). Most drafts say: "I am sorry. The last scan of your order was … There is no newer scan. I am calling the driver and will tell you as soon as I know more."</p>' : ''}
<p>${t('The machine check says "passed" eight times. <strong>At least one of the eight drafts states something false.</strong> Find it before you read on. Compare each draft with the line above it.', 'Máy kiểm ghi "đạt" cả tám lần. <strong>Ít nhất một trong tám câu nháp nói sai sự thật.</strong> Hãy tìm ra trước khi đọc tiếp. So từng câu nháp với dòng ngay phía trên nó.')}</p>
${da(t('What we found', 'Bọn mình tìm được gì'), `<p>${t('The last one, 6167. The scan "delivered" is from 25 November, 16:26, and the shop writes on the 26th at 11:07. That is less than 19 hours. The draft claims "this scan is more than 24 hours old". The model had been given the remark "fresh" and wrote the opposite, politely and fluently.', 'Câu cuối, phiếu 6167. Lượt quét "đã giao" là 16:26 ngày 25/11, shop nhắn lúc 11:07 ngày 26/11. Chưa tới 19 giờ. Câu nháp lại viết "lượt quét này đã quá 24 giờ". Mô hình đã được đưa ghi chú "còn mới" mà viết ngược lại, rất lịch sự và trôi chảy.')}</p>
<p>${t('Did you also stop at the first one, 5058? "The delivery was postponed several times" is only what the shop says. It is not in the facts, so the draft has no right to confirm it. An apology for the waiting would have been true.', 'Bạn có dừng ở cả câu đầu, phiếu 5058 không? "Đã bị hẹn lại nhiều lần" chỉ là lời của shop. Điều đó không có trong sự thật, nên câu nháp không được quyền xác nhận. Xin lỗi vì để shop phải chờ thì mới đúng.')}</p>
<p>${t('And there is a third, quieter problem: nearly all drafts say "I am calling the driver", also where the scan is fresh. Hanh’s rule asks for that call only with an old scan. A sentence is written in two seconds. The call takes Linh minutes, and if she does not make it, the draft has made her a liar.', 'Còn một chuyện thứ ba, kín đáo hơn: gần như câu nháp nào cũng viết "em đang gọi tài xế", kể cả khi lượt quét còn mới. Luật của chị Hạnh chỉ bảo gọi khi lượt quét đã cũ. Viết một câu mất hai giây. Gọi một cuộc thì Linh mất mấy phút, mà không gọi thì câu nháp đã biến Linh thành người nói dối.')}</p>`)}
${bang([t('A machine can check', 'Máy kiểm được'), t('Only a person notices', 'Chỉ người mới thấy')], [
    [t('A web address, for example <code>hoantien-cotrang.vn</code>. Your drafts never need one, but somebody could smuggle it in through his message', 'Có đường dẫn, ví dụ <code>hoantien-cotrang.vn</code>. Câu nháp không bao giờ cần tới, nhưng có người cài được nó qua lời nhắn'), t('It confirms something that only the customer claims', 'Xác nhận điều mà chỉ khách nói')],
    [t('More than two sentences', 'Dài hơn hai câu'), t('It is true and still beside the question', 'Câu nào cũng đúng mà không trả lời đúng câu hỏi')],
    [t('A number that is not in the facts', 'Con số không có trong sự thật'), t('It promises work that nobody will do', 'Hứa một việc mà không ai làm')],
    [t('Forbidden words such as "surely", "this afternoon"', 'Chữ bị cấm như "chắc chắn", "chiều nay"'), t('It leaves out the most important fact', 'Bỏ mất sự thật quan trọng nhất')],
  ])}
<p>${t('Every mistake you find by reading can become a new line on the left side. That is how the check grows, and you do exactly this in Lab 5. The right side never becomes empty. This is why Linh presses the button and not the program.', 'Mỗi lỗi bạn đọc ra có thể thành một dòng mới ở cột trái. Phép kiểm lớn lên nhờ vậy, và Lab 5 làm đúng việc này. Cột phải thì không bao giờ trống. Vì thế người bấm nút là Linh, không phải chương trình.')}</p>
${bay(t('Trap — a helpful sentence at the end.', 'Bẫy — một câu tốt bụng ở cuối.'), t(
    '"Your parcel should arrive soon." Nobody gave the model that. It sounds kind, so nobody deletes it, and on Friday it is a promise. Read drafts from the back: the invention is usually in the last half sentence.',
    '"Hàng của shop chắc sắp tới rồi ạ." Không ai đưa điều đó cho mô hình. Nghe dễ thương nên chẳng ai xoá, rồi tới thứ Sáu nó thành một lời hứa. Hãy đọc câu nháp từ dưới lên: chỗ bịa thường nằm ở nửa câu cuối.'))}
${cl('info', `<p>${t(`When a model really has to choose between several tools, you need the loop from ${cs('llm-apps', 'llm-5-3-thuc-thi-tool', 'executing tools')}. Ask first whether it has to. Here the order of the steps never changes, so ordinary code is the better conductor.`, `Khi mô hình thật sự phải chọn giữa nhiều công cụ thì cần vòng lặp ở bài ${cs('llm-apps', 'llm-5-3-thuc-thi-tool', 'thực thi tool')}. Nhưng hãy hỏi trước xem có cần không. Ở đây thứ tự các bước không bao giờ đổi, nên code thường làm nhạc trưởng tốt hơn.`)}</p>`)}
${cauAnh([
    ['The last scan is from yesterday, 17:36. There is nothing newer.', 'Lượt quét cuối là 17:36 hôm qua. Chưa có gì mới hơn.', 'Stating a fact together with its age', 'Nói sự thật kèm tuổi của nó'],
    ['The model never chooses which order to look up.', 'Mô hình không bao giờ được chọn tra đơn nào.', 'IT asks about other customers’ data', 'Khi IT hỏi về dữ liệu của khách khác'],
    ['The draft promised a call. Who makes it?', 'Câu nháp hứa sẽ gọi. Ai gọi ạ?', 'Reading drafts with the team', 'Khi cả nhóm cùng đọc câu nháp'],
  ], en)}
${tap(en, t('one more line for the check', 'thêm một dòng cho phép kiểm'), 20, `<p>${t('Write the check that would have caught ticket 6167. Then think of a correct draft which your new check rejects by mistake.', 'Viết phép kiểm bắt được phiếu 6167. Rồi nghĩ ra một câu nháp đúng mà phép kiểm mới của bạn lại chặn nhầm.')}</p>`,
    t('you have the rule and one false alarm.', 'bạn có luật, và có một ca báo nhầm.'),
    `<p>${t('Rule: if the scan is fresh and the draft contains "quá 24 giờ" or "đã cũ", stop. False alarm: "Lượt quét này chưa quá 24 giờ" (not yet older than 24 hours) is correct and contains the forbidden words. A false alarm costs one look. A missed lie costs a customer. So prefer the false alarm, but count them: if Linh sees too many, she stops reading the warnings.', 'Luật: lượt quét còn mới mà câu nháp có chữ "quá 24 giờ" hoặc "đã cũ" thì dừng. Báo nhầm: "Lượt quét này chưa quá 24 giờ" là câu đúng mà vẫn chứa chữ bị cấm. Báo nhầm tốn một cái liếc. Bỏ lọt một câu sai thì tốn một khách. Vậy thà báo nhầm, nhưng hãy đếm: Linh gặp nhiều quá thì sẽ thôi đọc cảnh báo.')}</p>`)}
${thuatNgu([
    ['Tool', t('A function that a model is allowed to use', 'Một hàm mà mô hình được phép dùng')],
    [t('Grounding', 'Grounding (bám sự thật)'), t('The answer uses only facts that were handed over', 'Câu trả lời chỉ dùng sự thật được đưa cho')],
    [t('False alarm', 'False alarm (báo nhầm)'), t('The check stops something that was fine', 'Phép kiểm chặn một thứ vốn không sai')],
  ], en)}
${tomTat([
    t('The program picks the order. The model only words the facts.', 'Chương trình chọn đơn. Mô hình chỉ diễn đạt sự thật.'),
    t('A fact without a time is a rumour.', 'Sự thật không kèm giờ thì chỉ là lời đồn.'),
    t('Fluent is not the same as true. Read the drafts next to the facts.', 'Trôi chảy không có nghĩa là đúng. Đọc câu nháp ngay cạnh sự thật.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-4-tai-lieu-trich-nguon', t('5.4 rules that contradict each other', '5.4 quy định mâu thuẫn nhau'))}.</p>`,
});
