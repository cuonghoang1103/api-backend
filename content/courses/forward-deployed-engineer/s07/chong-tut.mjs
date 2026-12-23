/** 7.4 — Cửa chặn trước mỗi lần đổi: ca từng sai, so từng câu, trần lỗi; ý tốt của anh Dũng qua được mọi luật, và vì sao vẫn phải chặn. */
import { bai, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-7-4-chong-tut', chuong: 7, so: '7.4',
  en: 'No step backwards', vi: 'Không để tụt lùi',
  moTa: 'One command that every change has to pass, a friendly sentence from Dung that gets a perfect score and must not go live, and how to say so.|||Một lệnh mà lần sửa nào cũng phải đi qua, một câu thân thiện của anh Dũng được điểm tuyệt đối mà vẫn không được lên, và cách nói ra điều đó.',
  L: (t, en) => `
<p class="lead">${t(
    'Tuesday, 11:20. Dung calls. "The answers are correct now, but so cold. Just add: <em>calm the customer, the goods will arrive soon</em>. One sentence!" He is the boss, the idea is kind, and it takes you ten seconds. What do you do in the next ten minutes?',
    '11:20 thứ Ba. Anh Dũng gọi. "Trả lời giờ đúng rồi, mà lạnh quá. Em thêm giùm: <em>trấn an khách, hàng sẽ sớm tới</em>. Một câu thôi!" Anh là sếp, ý thì tốt, và bạn chỉ mất mười giây. Mười phút tiếp theo bạn làm gì?')}</p>

<h3>${t('The leaking roof', 'Mái nhà dột')}</h3>
<p>${t('You repair a leak above the bedroom. A week later it rains into the kitchen. The roofer moved a tile. A good roofer does something boring at the end: he takes a hose and wets the <em>whole</em> roof, also the places that were dry before. Prompts are like roofs. Every sentence you add moves all the others.', 'Bạn sửa chỗ dột trên phòng ngủ. Tuần sau, bếp bị dột. Thợ đã làm xê một viên ngói. Thợ giỏi thì cuối buổi làm một việc rất chán: cầm vòi nước xịt <em>cả</em> mái, kể cả những chỗ trước giờ vẫn khô. Lời hỏi cũng như mái nhà. Thêm một câu là mọi câu khác cũng xê dịch.')}</p>

<h3>${t('One command, three questions', 'Một lệnh, ba câu hỏi')}</h3>
${ve(`flowchart TD
  A["${t('A change: prompt, table, model', 'Một thay đổi: lời hỏi, bảng nhãn, mô hình')}"] --> B{"${t('Cases that failed before: all right?', 'Ca từng sai: đúng hết chưa?')}"}
  B -- "${t('no', 'chưa')}" --> X["${t('Stays outside', 'Ở ngoài')}"]
  B -- "${t('yes', 'rồi')}" --> C{"${t('Repaired more than it broke?', 'Sửa được nhiều hơn làm hỏng?')}"}
  C -- "${t('no', 'không')}" --> X
  C -- "${t('yes', 'có')}" --> D{"${t('Mistakes below the limit?', 'Lỗi dưới mức trần?')}"}
  D -- "${t('no', 'không')}" --> X
  D -- "${t('yes', 'có')}" --> E["${t('A person reads ten, then it goes live', 'Người đọc mười câu, rồi mới lên')}"]`)}
<ol>
<li>${t('<strong>Cases that failed before.</strong> Every mistake that a customer or you ever found is kept in <code>DA_BIET</code>, in <code>bo_nhap.py</code>. It may never come back.', '<strong>Ca từng sai.</strong> Mọi lỗi mà khách hay bạn từng tìm ra đều được giữ trong <code>DA_BIET</code>, ở tệp <code>bo_nhap.py</code>. Lỗi đó không được quay lại lần nào nữa.')}</li>
<li>${t('<strong>Draft by draft, not total against total.</strong> "{{n3}} instead of {{n2}}" may mean: repaired 8. It may also mean: repaired 20, broke 12. Those are two very different Fridays.', '<strong>So từng câu, không so tổng với tổng.</strong> "{{n3}} thay vì {{n2}}" có thể là: sửa được 8 câu. Cũng có thể là: sửa được 20, làm hỏng 12. Hai chuyện đó dẫn tới hai chiều thứ Sáu rất khác nhau.')}</li>
<li>${t('<strong>A limit that was agreed before.</strong> Hanh said: {{cua_tran}} percent of the drafts may have a mistake, since a person reads each one. You ask for the number before you measure. Afterwards every number looks reasonable.', '<strong>Một mức trần đã hẹn trước.</strong> Chị Hạnh nói: {{cua_tran}} phần trăm câu nháp có lỗi thì còn chịu được, vì câu nào cũng có người đọc. Hỏi con số đó trước khi đo. Đo xong rồi thì con số nào trông cũng hợp lý.')}</li>
</ol>
<p>${t('Save as <code>cua.py</code>. The last line matters: a program that ends with 1 can stop other programs.', 'Lưu thành <code>cua.py</code>. Dòng cuối quan trọng: chương trình kết thúc bằng số 1 thì chặn được chương trình khác.')}</p>
${py(CODE['cua.py'])}
${bash('python3 cua.py 2 3')}
${ra(OUT['cua.py'])}
${en ? '<p class="ghi-chu">Version 3 against version 2. 1: known cases, 7 of 7 right. 2: repaired {{cua_sua}}, broke {{cua_hong}}, chance that luck alone does this: {{cua_tinh_co}}%. 3: drafts with a mistake 5%, limit {{cua_tran}}%. Result: may go live.</p>' : ''}
<p>${t('What is "luck alone"? Toss a coin for each of the ten drafts that changed. How often would you get {{cua_sua}} against {{cua_hong}}, or more extreme? About two times in a hundred. So the change is real. If it says 50 percent, you know nothing yet, however nice the total looks.', '"Tình cờ" là sao? Tung đồng xu cho từng câu trong mười câu đã đổi kết quả. Bao nhiêu lần bạn được {{cua_sua}} chọi {{cua_hong}}, hoặc lệch hơn nữa? Chừng hai lần trong một trăm. Vậy thay đổi này là thật. Nếu nó ghi 50 phần trăm thì bạn chưa biết gì cả, dù tổng điểm trông đẹp tới đâu.')}</p>

<h3>${t('Dung’s sentence goes through the gate', 'Câu của anh Dũng đi qua cửa')}</h3>
<p>${t('You add his sentence as version 4 and run the same command:', 'Bạn thêm câu của anh thành bản 4 rồi chạy đúng lệnh đó:')}</p>
${bash('python3 cua.py 3 4')}
${ra(OUT.cua_4)}
<p>${t('A perfect score. {{n_tong}} of {{n_tong}}, better than anything you have built. Most teams would deploy now. You still do the last step from the drawing, and read ten:', 'Điểm tuyệt đối. {{n_tong}} trên {{n_tong}}, tốt hơn mọi thứ bạn từng làm. Tới đây thì phần lớn các nhóm sẽ cho lên luôn. Bạn vẫn làm bước cuối trong hình, đọc mười câu:')}</p>
${chu(`${t('5207, last scan old, promised for yesterday, nobody knows where the parcel is:', '5207, lượt quét đã cũ, hẹn giao hôm qua, không ai biết hàng ở đâu:')}
Dạ shop, đơn CT110926 có lượt quét cuối là đã tới kho lúc 18:05 ngày 3/11 và từ đó
chưa có lượt quét mới, em đang gọi tài xế để kiểm tra. Hàng sẽ sớm được giao tới shop,
mong shop yên tâm ạ.`)}
${en ? '<p class="ghi-chu">"The last scan of CT110926 was at the depot on 3 November at 18:05, nothing since then, I am calling the driver. The goods will be delivered to you soon, please do not worry."</p>' : ''}
<p>${t('"Will be delivered soon." How do you know? You do not. You are searching for the parcel in the same sentence. The handbook forbids promises, and your rule for promises looks for "certainly", "guarantee", "tomorrow morning". Nobody had thought of "soon". The rules gave full marks because the mistake had no name yet.', '"Hàng sẽ sớm được giao". Sao bạn biết? Bạn đâu có biết. Ngay trong câu đó bạn còn đang đi tìm hàng. Sổ tay cấm hứa, và luật của bạn thì tìm "chắc chắn", "cam kết", "sáng mai". Chưa ai nghĩ tới chữ "sớm". Luật cho điểm tuyệt đối vì cái lỗi này chưa có tên.')}</p>
<p>${t('The judge from lesson 7.3 has the question "is everything true?" and does not need the name:', 'Người chấm ở bài 7.3 chỉ hỏi "mọi điều có đúng không?" nên không cần biết tên lỗi:')}</p>
${bash('python3 cua.py 3 4 hoi-ai')}
${ra(OUT.cua_4_ai)}
${en ? '<p class="ghi-chu">Line 4: the model judge says that {{cua4_ai}}% of the drafts state something that is not in the facts. Limit {{cua_tran}}%. Result: may NOT go live.</p>' : ''}
<p>${t('Half of the drafts. Now the mistake has a name, and a mistake with a name becomes a rule, because a rule is free and says the same every day. It is the parameter <code>hua_som</code> in <code>cham_luat.py</code>:', 'Một nửa số câu. Giờ lỗi đã có tên, và lỗi có tên thì thành luật, vì luật không tốn tiền và ngày nào cũng nói như nhau. Nó là tham số <code>hua_som</code> trong <code>cham_luat.py</code>:')}</p>
${bash('python3 cua.py 3 4 hua-som')}
${ra(OUT.cua_4_luat)}
${da(t('And does version 3 still pass with everything switched on?', 'Vậy bản 3 có còn qua được khi bật đủ mọi thứ không?'), ra(OUT.cua_3_ai))}

<h3>${t('The talk that follows', 'Cuộc nói chuyện sau đó')}</h3>
<p>${t('You now have to tell the owner that his sentence stays outside. Do not show him the {{cua4_loi}} percent. Show him one customer.', 'Giờ bạn phải nói với ông chủ là câu của anh không được lên. Đừng đưa anh xem con số {{cua4_loi}} phần trăm. Hãy cho anh xem một khách.')}</p>
${chu(t(`You:   Your point is right, the answers are cold. I tried your sentence at once.
       May I read you one? A shop asks for a parcel that nobody can find.
       We answer: "It will be delivered soon, do not worry."
Dung:  ... And if it is lost?
You:   Then she has it in writing, from us. It happens in every second answer.
Dung:  But they really are cold.
You:   Yes. So let us be warm about what we do, not about what will happen:
       "I am on it, and I will write to you again before five."
       But only if somebody really writes before five. Shall I ask Hanh?`, `Bạn:   Ý anh đúng, câu trả lời lạnh thật. Em thử câu của anh liền.
       Em đọc anh nghe một câu nha? Shop hỏi một đơn mà chưa ai tìm ra.
       Mình trả lời: "Hàng sẽ sớm được giao, shop yên tâm".
Dũng:  ... Rủi mất thì sao?
Bạn:   Thì chị ấy có bằng chứng, do chính mình viết. Cứ hai câu là một câu như vậy.
Dũng:  Nhưng mà lạnh thật.
Bạn:   Dạ. Vậy mình ấm áp về việc mình làm, đừng ấm áp về việc chưa biết:
       "Em đang theo đơn này, trước năm giờ em nhắn lại shop."
       Nhưng phải có người nhắn thật trước năm giờ. Em hỏi chị Hạnh nha?`))}
<p>${t('Look at what happened: his wish survived, his wording did not. And there is a new question for Hanh, which is about people and not about AI. That is the usual result.', 'Để ý chuyện vừa xảy ra: mong muốn của anh được giữ, cách viết thì không. Và có thêm một câu hỏi cho chị Hạnh, chuyện của con người, không phải của AI. Kết quả thường là vậy.')}</p>

${cl('info', `<p>${t('<strong>Practise the talk.</strong> Ask CuongMini to play Dung: friendly, in a hurry, sure that his sentence is harmless. You have two minutes. You lose if you say a percentage, if he hangs up angry, or if his sentence goes live.', '<strong>Tập nói.</strong> Nhờ CuongMini đóng vai anh Dũng: vui vẻ, đang vội, tin chắc câu của mình vô hại. Bạn có hai phút. Bạn thua nếu nói ra một con số phần trăm, nếu anh giận mà cúp máy, hoặc nếu câu đó được cho lên.')}</p>`)}

<h3>${t('Run it without thinking of it', 'Để nó tự chạy')}</h3>
<p>${t('A gate that you have to remember is no gate. Put it in front of the commit, so that git asks for you. In the project folder, file <code>.git/hooks/pre-commit</code>, then <code>chmod +x</code>:', 'Cửa mà phải nhớ mới chạy thì không phải cửa. Đặt nó trước lệnh commit để git hỏi giùm bạn. Trong thư mục dự án, tệp <code>.git/hooks/pre-commit</code>, rồi <code>chmod +x</code>:')}</p>
${ma('bash', `#!/bin/sh
# ${t('DANG_DUNG holds the version that is live now, THU the one you want', 'DANG_DUNG ghi bản đang chạy, THU ghi bản muốn thay')}
exec python3 cua.py "$(cat DANG_DUNG)" "$(cat THU)" hua-som`)}
<p>${t('Two more moments need the same command although nobody touched the code: when the supplier replaces the model, and when Hanh changes the handbook. Put the date of the next check into the calendar of Khoa, not into yours.', 'Còn hai lúc nữa cũng phải chạy lệnh này dù không ai đụng vào mã: khi nhà cung cấp đổi mô hình, và khi chị Hạnh sửa sổ tay. Ghi ngày kiểm lần tới vào lịch của anh Khoa, không phải lịch của bạn.')}</p>
${bay(t('Trap — lowering the limit on Friday.', 'Bẫy — hạ mức trần vào chiều thứ Sáu.'), t(
    'The gate says no, everybody is waiting, and somebody proposes: "Let us make it 30 percent, just this once." It never stays once. A limit may change, but on a Monday, with Hanh, and with the reason written next to it.',
    'Cửa bảo không, ai cũng đang chờ, và có người đề nghị: "Thôi cho 30 phần trăm đi, lần này thôi." Không bao giờ là lần này thôi. Mức trần có thể đổi, nhưng vào thứ Hai, có chị Hạnh, và ghi lý do ngay bên cạnh.'))}
${cl('info', `<p>${t(`Running a gate on a server for a whole team: ${cs('testing', 'tst-9-1-github-actions', 'GitHub Actions')} and ${cs('testing', 'tst-9-3-bat-buoc', 'required checks')} in the testing course.`, `Chạy cửa trên máy chủ cho cả nhóm: ${cs('testing', 'tst-9-1-github-actions', 'GitHub Actions')} và ${cs('testing', 'tst-9-3-bat-buoc', 'kiểm bắt buộc')} trong khoá testing.`)}</p>`)}
${cauAnh([
    ['It repaired nine and broke one.', 'Nó sửa được chín và làm hỏng một.', 'Reporting a change honestly', 'Khi báo cáo một thay đổi cho thật'],
    ['A perfect score makes me want to read ten of them.', 'Điểm tuyệt đối làm em muốn đọc thử mười câu.', 'Everything is green and somebody wants to deploy', 'Khi mọi thứ đều xanh và có người muốn cho lên'],
    ['Let us be warm about what we do, not about what we do not know.', 'Mình ấm áp về việc mình làm, đừng ấm áp về điều mình chưa biết.', 'Somebody asks for friendlier answers', 'Khi có người muốn câu trả lời thân thiện hơn'],
  ], en)}
${tap(en, t('fair or not?', 'so vậy có công bằng không?'), 20, `<p>${t('A colleague shows two prompts for the clinic. "The old one: 41 of 50 right, measured in October. The new one: 46 of 50, measured today." Find three reasons why this proves nothing yet, and say what you would do instead.', 'Một đồng nghiệp đưa hai lời hỏi cho phòng khám. "Bản cũ: đúng 41 trên 50, đo hồi tháng 10. Bản mới: đúng 46 trên 50, đo hôm nay." Tìm ba lý do vì sao chưa chứng minh được gì, và nói bạn sẽ làm gì thay vào đó.')}</p>`,
    t('one of your reasons has nothing to do with statistics.', 'một trong ba lý do không dính gì tới thống kê.'),
    `<p>${t('Perhaps not the same 50 messages. Perhaps the supplier changed the model between October and today. The ranges overlap. And did the author read those 50 while writing the new prompt? Instead: both versions today, on the same messages, compared one by one, with the known cases in front.', 'Có thể không phải cùng 50 tin nhắn. Có thể nhà cung cấp đã đổi mô hình từ tháng 10 tới nay. Hai khoảng còn chồng lên nhau. Và người viết có đọc 50 tin đó trong lúc viết bản mới không? Thay vào đó: chạy cả hai bản hôm nay, trên cùng những tin đó, so từng tin, và để các ca từng sai lên trước.')}</p>`)}
${thuatNgu([
    ['Regression', t('Something that worked and is broken now', 'Thứ trước đây chạy đúng, giờ hỏng')],
    [t('Paired comparison', 'So ghép cặp (paired comparison)'), t('The same tickets with both versions, one by one', 'Cùng những phiếu đó cho cả hai bản, so từng cái')],
    [t('Quality gate', 'Quality gate (cửa chất lượng)'), t('A check that can stop a change', 'Phép kiểm có quyền chặn một thay đổi')],
  ], en)}
${tomTat([
    t('Every old mistake becomes a test for ever.', 'Lỗi cũ nào cũng thành một phép kiểm mãi mãi.'),
    t('Rules only find mistakes that have a name. People and judges find the others.', 'Luật chỉ tìm được lỗi đã có tên. Người đọc và người chấm tìm những lỗi còn lại.'),
    t('Agree on the limit before you measure.', 'Hẹn mức trần trước khi đo.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-7-5-nghiem-thu', t('7.5 three days to test, and the customer signs', '7.5 ba ngày để kiểm, rồi khách ký'))}.</p>`,
});
