/** 7.3 — Chấm câu chữ tự do: luật trước, chữa câu nháp (bản 2, bản 3), rồi mới tới AI chấm; AI chấm cũng phải được chấm: thang 1 hỏng, thang 2 dùng được đúng một nửa. */
import { bai, bang, bash, bay, cauAnh, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-3-llm-cham', chuong: 7, so: '7.3',
  en: 'A model as the judge, and its traps', vi: 'Dùng mô hình để chấm, và các bẫy',
  moTa: 'Drafts have no single right answer. Rules check what they can, you repair the drafts, and a second model judges the rest, after you have judged the judge.|||Câu nháp không có một đáp án duy nhất. Luật chấm được gì thì chấm, bạn chữa câu nháp, rồi một mô hình thứ hai chấm phần còn lại, sau khi bạn đã chấm chính nó.',
  L: (t, en) => `
<p class="lead">${t(
    'A label is right or wrong. A sentence is not so simple: "your parcel is at the depot" can be written in a hundred good ways. How do you measure {{n_tong}} drafts without reading them all again after every change? You use three judges, from the cheapest to the most expensive: rules, a model, a person.',
    'Nhãn thì đúng hoặc sai. Câu văn không đơn giản vậy: "đơn của shop đang ở kho" có cả trăm cách viết đều ổn. Làm sao đo {{n_tong}} câu nháp mà không phải đọc lại hết sau mỗi lần sửa? Bạn dùng ba người chấm, từ rẻ tới đắt: luật, mô hình, con người.')}</p>

<h3>${t('First judge: rules', 'Người chấm thứ nhất: luật')}</h3>
<p>${t('In a driving test nobody discusses the red light. Drove through: failed. Only for "did he drive smoothly?" do you need an examiner. Begin with the red lights. You already have most of them: <code>kiem</code> from Lab 5. Two are new.', 'Thi lái xe, không ai bàn cãi chuyện đèn đỏ. Vượt là rớt. Chỉ câu "lái có êm không?" mới cần giám khảo. Hãy bắt đầu từ những cái đèn đỏ. Phần lớn bạn đã có: hàm <code>kiem</code> của Lab 5. Thêm hai cái mới.')}</p>
${py(CODE['cham_luat.py'])}
<p>${t('Two helpers. <code>bo_nhap.py</code> collects the tickets to be answered and knows all versions of the prompt. <code>soan_nhap_2.py</code> is the repaired version, which we come to in a moment.', 'Hai tệp phụ. <code>bo_nhap.py</code> gom các phiếu cần trả lời và giữ mọi phiên bản của lời hỏi. <code>soan_nhap_2.py</code> là bản đã chữa, lát nữa sẽ nói tới.')}</p>
${da('<code>bo_nhap.py</code>', py(CODE['bo_nhap.py']))}
${da('<code>soan_nhap_2.py</code>', py(CODE['soan_nhap_2.py']))}
${bash('python3 cham_luat.py sua 1')}
${ra(OUT.cham_1)}
${en ? '<p class="ghi-chu">{{n1}} of {{n_tong}} drafts without a mistake. Mistakes: promises to call the driver although the scan is fresh; contains a promise; admits a delay although the promised day has not passed; does not say that the system shows "delivered".</p>' : ''}

<h3>${t('Repair: take the decision away from the model', 'Chữa: đừng để mô hình quyết nữa')}</h3>
<p>${t('More than half of the drafts are bad, and nearly always for the same reason. Rule 4 of the handbook says: old scan, then tell the customer that you are calling the driver. The model reads "calling the driver" and likes it everywhere. But whether a scan is old is a subtraction, and you have a program for that. So in version 2 the program decides <em>what</em> has to be said, and the model only decides <em>how</em>:', 'Hơn nửa số câu nháp bị hỏng, và gần như luôn vì một lý do. Điểm 4 trong sổ tay ghi: lượt quét cũ thì báo khách là em đang gọi tài xế. Mô hình đọc thấy "gọi tài xế" rồi thích dùng ở mọi nơi. Nhưng lượt quét cũ hay mới chỉ là một phép trừ, và bạn có chương trình để làm việc đó. Vì vậy ở bản 2, chương trình quyết <em>nói gì</em>, mô hình chỉ lo <em>nói thế nào</em>:')}</p>
${bash('python3 cham_luat.py')}
${ra(OUT['cham_luat.py'])}
<p>${t('Version 2 is better, but ten drafts still call the driver. Why? Because rule 4 was still printed in the prompt, next to an instruction that says the opposite. Version 3 changes one thing: that sentence is gone, since the program takes care of it. {{n3}} of {{n_tong}}. The best repair of the week was deleting a line.', 'Bản 2 khá hơn, nhưng vẫn còn mười câu đòi gọi tài xế. Vì sao? Vì điểm 4 vẫn nằm trong lời hỏi, ngay cạnh một chỉ dẫn nói ngược lại. Bản 3 chỉ đổi một thứ: bỏ câu đó đi, vì chương trình đã lo rồi. {{n3}} trên {{n_tong}}. Lần sửa tốt nhất trong tuần là xoá một dòng.')}</p>
<p>${t('Now, and only now, you open the locked part once:', 'Tới lúc này, và chỉ lúc này, bạn mở phần khoá một lần:')}</p>
${bash('python3 cham_luat.py khoa 1 3')}
${ra(OUT.cham_khoa)}

<h3>${t('What rules cannot see', 'Điều luật không nhìn thấy')}</h3>
<p>${t('Read all {{n_tong}} drafts of version 1 yourself, slowly, and write two marks for each. Is everything it says about the order true? Will the customer understand where the parcel is? We did it for both parts. The marks are in the customer folder, <code>cham-chuan.csv</code>. The rules had let two bad drafts pass, among them this one: "I am sorry that CT112038 was not delivered on time", a day <em>before</em> the promised date. The customer had said so, and the model believed him.', 'Hãy tự đọc hết {{n_tong}} câu nháp của bản 1, thật chậm, và cho mỗi câu hai điểm. Mọi điều nó nói về đơn có đúng không? Khách đọc xong có hiểu hàng đang ở đâu không? Bọn mình đã làm vậy cho cả hai phần. Điểm nằm trong bộ hồ sơ khách, tệp <code>cham-chuan.csv</code>. Luật đã để lọt hai câu hỏng, trong đó có câu này: "Dạ em xin lỗi shop vì đơn CT112038 chưa được giao đúng hẹn", một ngày <em>trước</em> ngày hẹn. Khách nói vậy, và mô hình tin.')}</p>

<h3>${t('Second judge: a model, on trial', 'Người chấm thứ hai: một mô hình, đang thử việc')}</h3>
<p>${t('Can a model do this reading for you? Perhaps. Treat it like a new examiner: he marks papers that you have already marked, and you compare. It is a different model from the one that writes, because nobody should mark his own homework. It answers yes or no to two questions, never "a mark from 1 to 10". And it gives its reason first. Save as <code>cham_ai.py</code>:', 'Mô hình có đọc thay bạn được không? Có thể. Hãy đối xử với nó như một giám khảo mới: cho chấm những bài bạn đã chấm rồi, và so. Nó là mô hình khác với cái đã viết, vì không ai nên tự chấm bài mình. Nó trả lời có hoặc không cho hai câu hỏi, không bao giờ "cho điểm từ 1 tới 10". Và nó phải nêu lý do trước. Lưu thành <code>cham_ai.py</code>:')}</p>
${py(CODE['cham_ai.py'])}
${bash('python3 cham_ai.py')}
${ra(OUT['cham_ai.py'])}
${en ? '<p class="ghi-chu">thang 1, 2 = first and second instructions for the judge. dung_su_that = everything it says is true, hieu_dung = the customer will understand. Then: agrees with the person, kappa, bad drafts caught, good drafts wrongly accused. Last line of each block: bad drafts that the rules let pass.</p>' : ''}
<p>${t('With the first instructions the judge agrees with you on {{as1t_giong}} percent of the drafts. A coin would do better. Do not throw it away yet. Read its reasons, as you would ask the new examiner: "<em>I am calling the driver</em> is not in the facts." And: "the parcel is at the depot, one should ask the depot, not the driver." It is not stupid. Nobody had told it the house rules.', 'Với bản hướng dẫn đầu tiên, người chấm chỉ giống bạn {{as1t_giong}} phần trăm số câu. Tung đồng xu còn hơn. Khoan bỏ nó đi. Hãy đọc lý do nó đưa ra, như hỏi một giám khảo mới: "<em>Em đang gọi tài xế</em> không có trong sự thật". Và: "đơn đang ở kho thì nên hỏi kho, không phải hỏi tài xế". Nó không ngốc. Chỉ là chưa ai nói cho nó nghe quy định của nhà mình.')}</p>
<p>${t('So the second instructions say what does not count, give an example for each question, and tell it what time it is. For "true or not" the agreement jumps to {{as2t_giong}} percent, and on the locked drafts to {{ak2t_giong}}. All {{ak2t_hong}} bad ones caught, nobody accused wrongly. A little honesty: we had seen reasons from both parts when we wrote the second version, so expect somewhat less from your own judge.', 'Vì vậy bản hướng dẫn thứ hai nói rõ cái gì không tính, cho mỗi câu hỏi một ví dụ, và báo cho nó biết bây giờ là mấy giờ. Với câu "đúng sự thật không", mức giống nhau nhảy lên {{as2t_giong}} phần trăm, và ở phần khoá là {{ak2t_giong}}. Bắt đủ {{ak2t_hong}} câu hỏng, không oan câu nào. Nói cho thật: lúc viết bản hai, bọn mình đã xem lý do ở cả hai phần, nên với người chấm của bạn, hãy chờ con số thấp hơn một chút.')}</p>

<h3>${t('{{ak2h_giong}} percent, and useless', '{{ak2h_giong}} phần trăm, mà vô dụng')}</h3>
<p>${t('Now the other question, "will the customer understand?" On the locked part the judge agrees with you on {{ak2h_giong}} percent. Sounds fine. But look at the next columns: it caught {{ak2h_bat}} of the {{ak2h_hong}} bad ones, and kappa is {{kp_ak2h}}. It said "understandable" every single time. Most drafts are understandable, so always saying yes gives a beautiful percentage. It is the silent smoke alarm again.', 'Giờ tới câu kia, "khách có hiểu không?". Ở phần khoá, người chấm giống bạn {{ak2h_giong}} phần trăm. Nghe ổn. Nhưng nhìn hai cột kế tiếp: nó bắt được {{ak2h_bat}} trong {{ak2h_hong}} câu hỏng, và kappa là {{kp_ak2h}}. Câu nào nó cũng bảo "hiểu được". Phần lớn câu nháp hiểu được thật, nên cứ gật là được phần trăm đẹp. Lại là cái chuông báo cháy im re.')}</p>
<p>${t('The decision is therefore: this judge may answer the first question. It may not answer the second, and nobody will quote that {{ak2h_giong}} percent. The rules catch those cases anyway: "delivered, and yet it is calling the driver".', 'Vậy quyết định là: người chấm này được trả lời câu thứ nhất. Câu thứ hai thì không, và không ai được trích con số {{ak2h_giong}} phần trăm kia. Các ca đó vốn đã có luật bắt: "đã giao mà còn gọi tài xế".')}</p>

<h3>${t('Does it like long answers?', 'Nó có thích câu dài không?')}</h3>
<p>${t('It is well known that model judges can prefer long answers, whatever they say (<a href="https://arxiv.org/abs/2306.05685">Zheng and others, 2023</a>, call it <em>verbosity bias</em>). Do not repeat this as a fact about your judge. Test it. Take twelve drafts, add two sentences of empty politeness, and ask for a mark from 1 to 10:', 'Ai làm nghề này cũng biết mô hình chấm có thể chuộng câu dài, bất kể nội dung (<a href="https://arxiv.org/abs/2306.05685">Zheng và cộng sự, 2023</a>, gọi là <em>verbosity bias</em>). Đừng lặp lại điều đó như một sự thật về người chấm của bạn. Hãy thử. Lấy mười hai câu nháp, thêm vào hai câu lịch sự rỗng, rồi xin điểm từ 1 tới 10:')}</p>
${da('<code>thien_vi.py</code>', py(CODE['thien_vi.py']))}
${ra(OUT['thien_vi.py'])}
${en ? '<p class="ghi-chu">bản ngắn = short version, bản dài = long version. Then: long version marked higher / equal / lower.</p>' : ''}
<p>${t('Here it was the other way round: the padding cost marks, and never earned any. Another judge, another month, another result. Twelve pairs and one afternoon tell you more about <em>your</em> judge than any article. Notice also how the two judges give the same drafts quite different marks. This is why we ask yes or no.', 'Ở đây thì ngược lại: câu độn làm mất điểm, chưa lần nào được cộng. Người chấm khác, tháng khác, kết quả khác. Mười hai cặp câu và một buổi chiều cho bạn biết về người chấm <em>của bạn</em> nhiều hơn mọi bài báo. Để ý nữa: hai người chấm cho cùng những câu đó mức điểm khác hẳn nhau. Vì vậy mình chỉ hỏi có hay không.')}</p>
${bang([t('Judge', 'Người chấm'), t('Cost per draft', 'Giá mỗi câu'), t('Good for', 'Dùng cho'), t('When', 'Khi nào')], [
    [t('Rules', 'Luật'), '0', t('Everything you can name', 'Mọi thứ gọi được tên'), t('Always, on every draft', 'Luôn luôn, câu nào cũng chấm')],
    [t('Model', 'Mô hình'), t('about {{cham_dong}} dong', 'chừng {{cham_dong}} đồng'), t('One question, on which it has proved itself', 'Đúng một câu hỏi mà nó đã chứng minh là làm được'), t('After each change', 'Sau mỗi lần sửa')],
    [t('Person', 'Con người'), t('about a minute', 'chừng một phút'), t('Finding mistakes that have no name yet', 'Tìm ra những lỗi chưa có tên'), t('Ten drafts, every week', 'Mười câu, tuần nào cũng vậy')],
  ])}
${bay(t('Trap — the judge asked a good question.', 'Bẫy — người chấm hỏi một câu rất hay.'), t(
    '"The parcel is at the depot. Why call the driver?" The easy reaction is to forbid the remark, and in the test that is right. But write it down and ask Hanh on Friday. Perhaps rule 4 is five years old. A judge that annoys you has sometimes read more carefully than you.',
    '"Đơn đang ở kho. Sao lại gọi tài xế?" Phản ứng dễ nhất là cấm nó nói vậy, và trong bài đo thì cấm là đúng. Nhưng hãy ghi lại và hỏi chị Hạnh vào thứ Sáu. Biết đâu điểm 4 đã cũ năm năm. Người chấm làm bạn bực đôi khi là người đọc kỹ hơn bạn.'))}
${cl('info', `<p>${t(`More on judges: ${cs('ai-agents', 'agt-8-1-llm-judge-thiet-ke', 'designing a judge')} and ${cs('ai-agents', 'agt-8-2-han-che-judge', 'its limits')} in AI Agents & LLM Evaluation (both being written).`, `Đọc thêm về người chấm: ${cs('ai-agents', 'agt-8-1-llm-judge-thiet-ke', 'thiết kế LLM judge')} và ${cs('ai-agents', 'agt-8-2-han-che-judge', 'hạn chế của judge')} trong khoá AI Agents & LLM Evaluation (đang soạn).`)}</p>`)}
${cauAnh([
    ['The program decides what to say. The model only decides how.', 'Nói gì là do chương trình quyết. Mô hình chỉ lo cách nói.', 'Explaining version 3 to Khoa', 'Khi giải thích bản 3 cho anh Khoa'],
    ['The judge is on trial, too.', 'Người chấm cũng đang thử việc.', 'Somebody says "the AI has checked it"', 'Khi có người nói "AI kiểm rồi mà"'],
    ['It agrees with us nine times out of ten because it always says yes.', 'Nó giống mình chín trên mười lần, vì lúc nào nó cũng gật.', 'A high percentage hides a useless judge', 'Khi phần trăm cao che một người chấm vô dụng'],
  ], en)}
${tap(en, t('instructions for a judge', 'viết hướng dẫn cho một người chấm'), 25, `<p>${t('The clinic’s assistant drafts reminders: "Your appointment is on Friday at 9:00 with Dr Lan, please bring your insurance card." Write three red lights for rules, and one yes-or-no question for a model, with one thing that does not count and one example of "no".', 'Trợ lý của phòng khám soạn tin nhắc: "Lịch hẹn của anh chị là 9:00 thứ Sáu với bác sĩ Lan, nhớ mang thẻ bảo hiểm ạ." Hãy viết ba cái đèn đỏ cho luật, và một câu hỏi có hoặc không cho mô hình, kèm một điều không tính và một ví dụ "không".')}</p>`,
    t('a colleague marks five reminders with your question and gets the same result as you.', 'một người bạn dùng câu hỏi của bạn chấm năm tin nhắc và ra y như bạn.'),
    `<p>${t('Rules: day and time are exactly those in the calendar; no diagnosis word from a fixed list; at most two sentences. Question: "Would a patient know what to bring and where to go?" Does not count: whether it is friendly. Example of "no": "Please bring the usual documents."', 'Luật: ngày giờ đúng y như trong lịch; không có từ chẩn đoán nào trong một danh sách cố định; tối đa hai câu. Câu hỏi: "Bệnh nhân đọc xong có biết phải mang gì và tới đâu không?" Không tính: có thân thiện hay không. Ví dụ "không": "Anh chị nhớ mang giấy tờ như mọi khi."')}</p>`)}
${thuatNgu([
    ['LLM judge', t('A model that marks the output of another', 'Một mô hình chấm kết quả của mô hình khác')],
    ['Rubric', t('The written instructions for marking', 'Bản hướng dẫn chấm')],
    [t('Verbosity bias', 'Verbosity bias (thiên vị câu dài)'), t('Marks that depend on length, not on content', 'Điểm theo độ dài, không theo nội dung')],
  ], en)}
${tomTat([
    t('Rules first, then a model, and a person every week.', 'Luật trước, rồi mô hình, và con người thì tuần nào cũng đọc.'),
    t('Let the program decide what is said, and the model how.', 'Để chương trình quyết nói gì, mô hình lo nói thế nào.'),
    t('A judge that always says yes has a high percentage and no value.', 'Người chấm lúc nào cũng gật thì phần trăm cao mà không có giá trị.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-4-chong-tut', t('7.4 no step backwards', '7.4 không để tụt lùi'))}.</p>`,
});
