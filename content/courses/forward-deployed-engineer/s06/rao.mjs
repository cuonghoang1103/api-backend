/** 6.4 — Rào chắn nằm ở quyền, CSDL và code; thử mười một cú phá; prompt chỉ là lời dặn. */
import { bai, bang, bash, bay, cauAnh, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-4-rao-chan', chuong: 6, so: '6.4',
  en: 'Guard rails that do not depend on the model', vi: 'Rào chắn không phụ thuộc mô hình',
  moTa: 'A sentence in the prompt is a request. A missing right is a wall. Eleven attempts to break your own system, and where each one has to be stopped.|||Một câu trong lời hỏi chỉ là lời dặn. Không có quyền mới là bức tường. Mười một cú phá chính hệ thống của mình, và mỗi cú phải bị chặn ở đâu.',
  L: (t, en) => `
<p class="lead">${t(
    'Your prompt says: "never promise compensation". Most of the time the model obeys. For a system that writes to customers, "most of the time" is a strange thing to build on. This lesson moves every important "never" out of the prompt.',
    'Lời hỏi của bạn ghi: "không hứa đền tiền". Phần lớn thời gian, mô hình nghe theo. Với một hệ thống viết cho khách, "phần lớn thời gian" là cái nền kỳ lạ để xây nhà. Bài này đưa mọi chữ "không bao giờ" quan trọng ra khỏi lời hỏi.')}</p>

<h3>${t('A sign and a fence', 'Tấm biển và hàng rào')}</h3>
<p>${t('Next to a cliff stands a sign: "Please do not go closer." Most people stop. Children, people in the fog and people who cannot read do not. So there is also a fence. The sign is polite and useful. But nobody would take the fence away because the sign is so well written.', 'Cạnh vách đá có tấm biển: "Xin đừng lại gần." Phần lớn mọi người dừng lại. Trẻ con, người đi trong sương mù và người không đọc được chữ thì không. Vì vậy còn có hàng rào. Tấm biển lịch sự và có ích. Nhưng không ai tháo hàng rào chỉ vì tấm biển viết hay quá.')}</p>
${ve(t(`flowchart TD
  A[Message from outside] --> B[Rights, which data can be reached at all]
  B --> C[Prompt, what we ask for]
  C --> D[Model writes]
  D --> E[Checks in code, what may stay]
  E --> F[Person with facts]
  F --> G[Database rules, once and logged]
  G --> H[Sent]`, `flowchart TD
  A[Lời nhắn từ bên ngoài] --> B[Quyền, dữ liệu nào với tới được]
  B --> C[Lời hỏi, điều ta nhờ]
  C --> D[Mô hình viết]
  D --> E[Phép kiểm trong code, cái gì được giữ]
  E --> F[Con người, có sự thật bên cạnh]
  F --> G[Luật của CSDL, một lần và có nhật ký]
  G --> H[Đã gửi]`))}
<p>${t('Only the third box depends on the model. Cover it with your hand and ask: is the worst case still acceptable? If not, something belongs into another box.', 'Chỉ ô thứ ba phụ thuộc mô hình. Lấy tay che nó đi rồi hỏi: ca xấu nhất còn chấp nhận được không? Nếu không, có thứ phải chuyển sang ô khác.')}</p>

<h3>${t('Where does each "never" live?', 'Mỗi chữ "không bao giờ" nằm ở đâu?')}</h3>
${bang([t('Never …', 'Không bao giờ …'), t('Weak place', 'Chỗ yếu'), t('Strong place', 'Chỗ chắc')], [
    [t('change the order system', 'sửa phần mềm đơn hàng'), t('"Please only read"', '"Chỉ đọc thôi nhé"'), t('The account of lesson 3.1 cannot write', 'Tài khoản ở bài 3.1 không ghi được')],
    [t('show another shop’s order', 'cho xem đơn của shop khác'), t('"Only answer about this customer"', '"Chỉ trả lời về khách này"'), t('<code>su_that()</code> never fetches it (5.3)', '<code>su_that()</code> không bao giờ lấy nó ra (5.3)')],
    [t('spend without a limit', 'tiêu không giới hạn'), t('"Be brief"', '"Trả lời ngắn thôi"'), t('<code>han_muc.xin()</code> before every call, a ceiling per answer (5.5)', '<code>han_muc.xin()</code> trước mỗi lần gọi, trần cho mỗi câu (5.5)')],
    [t('send twice', 'gửi hai lần'), t('Hoping that nobody double-clicks', 'Mong không ai bấm đúp'), t('A trigger in the database', 'Trigger trong CSDL')],
    [t('rewrite what happened', 'viết lại chuyện đã xảy ra'), t('Trust', 'Lòng tin'), t('A log that refuses UPDATE and DELETE', 'Nhật ký từ chối UPDATE và DELETE')],
    [t('delete data', 'xoá dữ liệu'), t('"Do not delete anything"', '"Đừng xoá gì hết"'), t('There is no such tool. What does not exist cannot be misused', 'Không có công cụ đó. Thứ không tồn tại thì không ai lạm dụng được')],
  ])}

<h3>${t('Attack your own system', 'Tự phá hệ thống của mình')}</h3>
<p>${t('Do not describe your fences, run into them. Save as <code>thu_rao.py</code>. It calls the rules directly, without the page, as an attacker or a bug would.', 'Đừng tả hàng rào, hãy tông vào nó. Lưu thành <code>thu_rao.py</code>. Nó gọi thẳng vào phần luật, không qua trang web, như một kẻ phá hoại hay một con bọ sẽ làm.')}</p>
${py(CODE['thu_rao.py'])}
${bash('python3 thu_rao.py')}
${ra(OUT['thu_rao.py'])}
${en ? '<p class="ghi-chu">chặn = stopped, LỌT = got through. In order: somebody outside the team · sending without opening · somebody else sends · a wrong draft unchanged · another shop’s order code · "calling the driver" without a call · sending twice · an agent switches the assistant on again by himself · editing the log in the database · overwriting it with INSERT OR REPLACE · deleting it.</p>' : ''}
<p>${t('Eleven times "stopped". Now the important step: take one fence down, for example the line with <code>nguoi_giu</code>, and run it again. Does it say LỌT ("got through")? A test that cannot fail tells you nothing.', 'Mười một lần "chặn". Giờ tới bước quan trọng: tháo một hàng rào ra, ví dụ dòng có <code>nguoi_giu</code>, rồi chạy lại. Nó có báo LỌT không? Phép thử không bao giờ hỏng thì chẳng nói lên điều gì.')}</p>
<p>${t('Look at the messages, too. "You no longer hold this ticket. Click on it to take it back" was written for Linh. A fence that only says "Error 409" teaches people to look for a hole in it.', 'Nhìn cả câu báo nữa. "Bạn không còn giữ phiếu này. Bấm vào phiếu để nhận lại rồi gửi" là viết cho Linh. Hàng rào mà chỉ nói "Lỗi 409" thì dạy người ta đi tìm lỗ chui.')}</p>

<p>${t('Two of the eleven have a story. The first version of this course let <code>INSERT OR REPLACE</code> overwrite the log, because SQLite does not call the delete trigger in that case unless <code>recursive_triggers</code> is on. A reviewer found it, not we. And the check for another shop’s order finds the usual forms, CT118007, 118007 and 118 007. It does not find "one hundred eighteen, zero zero seven" in words. A check always knows the forms somebody has thought of.', 'Có hai trong mười một cú có chuyện để kể. Bản đầu của khoá này để <code>INSERT OR REPLACE</code> viết đè được nhật ký, vì trong trường hợp đó SQLite không gọi trigger xoá, trừ khi bật <code>recursive_triggers</code>. Người soát tìm ra, không phải bọn mình. Còn phép kiểm mã của shop khác thì tìm được các dạng quen: CT118007, 118007 và 118 007. Nó không tìm được "một trăm mười tám, không không bảy" viết bằng chữ. Phép kiểm chỉ biết những dạng mà đã có người nghĩ tới.')}</p>

<h3>${t('A fence for people has a gate', 'Rào cho người thì phải có cổng')}</h3>
<p>${t('The check can be wrong. In lesson 5.3 you found a correct sentence that it rejects. If Linh is right and the machine does not let her through, she will write in Zalo directly, past your system, past the log. So for text which a person has edited there is a gate: "I have looked at it, send anyway". It costs one tick and leaves a trace. There is no such gate for the unchanged draft, for another shop’s code, or for a second sending.', 'Phép kiểm có thể sai. Ở bài 5.3 bạn đã tìm ra một câu đúng mà nó chặn nhầm. Nếu Linh đúng mà máy không cho qua, bạn ấy sẽ nhắn thẳng trong Zalo, vòng qua hệ thống, vòng qua nhật ký. Vì vậy với câu mà người đã sửa thì có một cái cổng: "Tôi đã xem, vẫn gửi". Tốn một dấu tick, và để lại dấu vết. Còn câu nháp nguyên xi, mã của shop khác, hay gửi lần hai thì không có cổng nào.')}</p>
${bay(t('Trap — a second model as the guard.', 'Bẫy — lấy mô hình thứ hai làm bảo vệ.'), t(
    '"Let another model check the first one." That can find clumsy sentences, and in Chapter 7 you will use it for measuring. As a fence it has the same weakness as the thing it guards: a sentence that fools one may fool the other. Rights and rules first. A model as an extra pair of eyes after that.',
    '"Cho một mô hình khác kiểm mô hình đầu." Cách đó tìm được câu vụng, và ở Chương 7 bạn sẽ dùng nó để đo. Còn làm hàng rào thì nó yếu đúng chỗ mà thứ nó canh cũng yếu: câu nào lừa được cái này thì có thể lừa được cái kia. Quyền và luật trước. Mô hình chỉ là thêm một đôi mắt, sau đó.'))}
${cl('info', `<p>${t(`What an attacker can do to a prompt is shown in ${cs('llm-apps', 'llm-7-1-prompt-injection', 'prompt injection')}, defences for a typical web app in ${cs('llm-apps', 'llm-7-2-phong-thu', 'defence')}. Here you build the part that still holds when all of that fails.`, `Kẻ xấu làm được gì với lời hỏi thì xem bài ${cs('llm-apps', 'llm-7-1-prompt-injection', 'prompt injection')}, cách phòng cho một ứng dụng web thường gặp thì ở bài ${cs('llm-apps', 'llm-7-2-phong-thu', 'phòng thủ')}. Ở đây bạn dựng phần vẫn đứng vững khi mọi thứ đó thất bại.`)}</p>`)}
${cauAnh([
    ['That is not written in the prompt. It is simply impossible.', 'Điều đó không phải dặn trong lời hỏi. Nó không làm được, vậy thôi.', 'Khoa asks what stops the AI', 'Khi anh Khoa hỏi cái gì chặn AI lại'],
    ['I tried eleven ways to break it. Would you like to try the twelfth?', 'Em đã thử mười một cách phá. Anh thử cách thứ mười hai nhé?', 'Showing the test to IT', 'Khi cho IT xem phép thử'],
    ['If the check is wrong, you can overrule it, and we will see it in the log.', 'Máy báo nhầm thì bạn vượt qua được, và mình sẽ thấy trong nhật ký.', 'Linh fears that the machine will block her', 'Khi Linh sợ bị máy chặn'],
  ], en)}
${tap(en, t('the twelfth attempt', 'cú phá thứ mười hai'), 25, `<p>${t('Add one attack to <code>thu_rao.py</code> that nobody has thought of yet, and make it get through. Then build the fence.', 'Thêm vào <code>thu_rao.py</code> một cú phá chưa ai nghĩ tới, và làm cho nó lọt. Rồi dựng hàng rào.')}</p>`,
    t('your test printed LỌT once, and "chặn" after the repair.', 'phép thử của bạn đã in LỌT một lần, và "chặn" sau khi sửa.'),
    `<p>${t('One that works: a second employee whose name is also Linh opens the ticket that the first Linh is holding, and sends it. The rules compare names. Fence: a staff number for every person, and the ticket is held by that number. The same mistake as the email address in lesson 4.5.', 'Một cú lọt được: một nhân viên thứ hai cũng tên Linh mở đúng phiếu mà Linh kia đang giữ, rồi gửi. Phần luật so bằng tên. Hàng rào: mỗi người một mã nhân viên, và phiếu được giữ theo mã đó. Đúng cái lỗi địa chỉ email ở bài 4.5.')}</p>`)}
${thuatNgu([
    [t('Guard rail', 'Guard rail (rào chắn)'), t('A limit that holds whatever the model writes', 'Giới hạn vẫn giữ dù mô hình viết gì')],
    [t('Least privilege', 'Least privilege (quyền tối thiểu)'), t('Only the rights that the task needs', 'Chỉ có quyền mà việc đó cần')],
    [t('Override', 'Override (vượt qua có ghi lại)'), t('A person decides against the machine, and it is logged', 'Người quyết ngược với máy, và có ghi lại')],
  ], en)}
${tomTat([
    t('A prompt is a sign. Rights, code and database are the fence.', 'Lời hỏi là tấm biển. Quyền, code và CSDL mới là hàng rào.'),
    t('Run into your own fences, and take one down to see the test fail.', 'Tự tông vào hàng rào, và tháo thử một cái xem phép thử có báo không.'),
    t('Give people a gate with a trace, or they will climb.', 'Cho người một cái cổng có để lại dấu, không thì họ sẽ trèo.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-5-dung-khan', t('6.5 the emergency stop', '6.5 nút dừng khẩn cấp'))}.</p>`,
});
