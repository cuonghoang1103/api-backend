/** 6.5 — Nút dừng: ai bấm, sau đó ra sao; tự dừng khi con số xấu; diễn tập có bấm giờ. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-5-dung-khan', chuong: 6, so: '6.5',
  en: 'The emergency stop', vi: 'Nút dừng khẩn cấp',
  moTa: 'Who may press it, what the others see two seconds later, how it stops by itself when the numbers go wrong, and why you rehearse it.|||Ai được bấm, hai giây sau mọi người thấy gì, nó tự dừng thế nào khi con số xấu đi, và vì sao phải diễn tập.',
  L: (t, en) => `
<p class="lead">${t(
    'In the scope document you promised: "Hanh may switch it off at any time." It is Friday, 16:40, something is wrong, Hanh has gone home, and you are on a train. Is that promise enough?',
    'Trong bản phạm vi, bạn đã hứa: "Chị Hạnh được tắt bất cứ lúc nào." Giờ là 16:40 thứ Sáu, có gì đó không ổn. Bạn đang trên tàu. Câu hứa đó có chạy không?')}</p>

<h3>${t('The red button on the escalator', 'Nút đỏ ở thang cuốn')}</h3>
<p>${t('Every escalator has one. Everybody can reach it, nobody needs a key, and it does exactly one thing: it stops. The stairs are still there, so people walk. Nobody has to explain first why he pressed it. Starting again is different: for that, somebody comes with a key and looks.', 'Thang cuốn nào cũng có. Ai cũng với tới, không cần chìa, và nó làm đúng một việc: dừng. Bậc thang vẫn còn đó nên người ta đi bộ. Không ai phải giải thích trước rồi mới được bấm. Chạy lại thì khác: phải có người cầm chìa tới xem đã.')}</p>

<h3>${t('Three decisions before you write any code', 'Ba quyết định trước khi viết code')}</h3>
${bang([t('Question', 'Câu hỏi'), t('Co Trang decided', 'Cò Trắng đã quyết'), t('Why', 'Vì sao')], [
    [t('What exactly stops?', 'Dừng cái gì?'), t('The drafts. The list, the facts and the bell go on', 'Câu nháp. Danh sách phiếu, sự thật và chuông vẫn chạy'), t('Otherwise nobody presses it on a busy Monday', 'Không vậy thì thứ Hai bận rộn chẳng ai dám bấm')],
    [t('Who presses?', 'Ai được bấm?'), t('Off: anybody in the team, at once, then tell Hanh. On again: only Hanh, or her deputy when she is away', 'Tắt: ai trong nhóm cũng được, ngay lập tức, rồi báo chị Hạnh. Bật lại: chỉ chị Hạnh, chị vắng thì người thay chị'), t('Stopping by mistake costs comfort. Stopping late costs a customer', 'Tắt nhầm chỉ mất tiện. Tắt chậm thì mất khách')],
    [t('What happens to open drafts?', 'Câu nháp đang mở thì sao?'), t('They stay on the screen, new tickets have none', 'Vẫn ở trên màn hình, phiếu mở sau thì không có'), t('Text must not disappear under somebody’s hands', 'Chữ không được biến mất ngay dưới tay người đang gõ')],
  ])}
<p>${t('The switch is one row in the database, read each time a ticket is opened. No restart, no deployment, no waiting for a cache. You have already used it: the button "Tắt trợ lý" in lesson 6.3.', 'Công tắc là một dòng trong CSDL, đọc lại mỗi lần mở phiếu. Không khởi động lại, không lên bản mới, không chờ bộ nhớ đệm. Bạn đã dùng nó rồi: nút "Tắt trợ lý" ở bài 6.3.')}</p>

<h3>${t('Stopping by itself', 'Tự dừng')}</h3>
<p>${t('At 16:40 on a Friday nobody is looking at charts. But Linh leaves a signal with every draft that she rejects: key 1 means "wrong facts". Three of those among the last twenty, and the assistant switches itself off. Save as <code>tu_dung.py</code>:', '16:40 thứ Sáu thì không ai nhìn biểu đồ. Nhưng mỗi lần bỏ một câu nháp, Linh để lại một tín hiệu: phím 1 nghĩa là "sai sự thật". Có ba câu như vậy trong hai mươi câu gần nhất thì trợ lý tự tắt. Lưu thành <code>tu_dung.py</code>:')}</p>
${py(CODE['tu_dung.py'])}
${bash('python3 tu_dung.py')}
${ra(OUT['tu_dung.py'])}
${en ? '<p class="ghi-chu">"Stopped after draft number 12: 3 of the last 12 drafts were rejected because of wrong facts."</p>' : ''}
<p>${t('Only reason 1 counts. An unfriendly tone (3) is a topic for Friday, not an emergency. And after somebody has switched it on again, counting starts from zero, or it would stop again at once.', 'Chỉ lý do 1 được tính. Giọng không ổn (3) là chuyện để thứ Sáu bàn, không phải khẩn cấp. Và khi có người bật lại thì đếm từ đầu, không thì nó tắt lại ngay.')}</p>
<p>${t('Why three of twenty? Your goal is at most 1 wrong in 100. If that were true, three among twenty would almost never happen by chance. When it does happen, something has changed: a new app version, a renamed status, a new model. You do not need to know what, in order to stop.', 'Vì sao là ba trong hai mươi? Mục tiêu của bạn là nhiều nhất 1 câu sai trong 100. Nếu đúng như vậy thì hầu như không bao giờ tình cờ có ba câu sai trong hai mươi câu. Đã xảy ra thì tức là có gì đó đổi rồi: bản app mới, trạng thái bị đổi tên, mô hình mới. Muốn dừng thì chưa cần biết là cái gì.')}</p>
<p>${t('But be careful: 1 in 100 is the goal for messages that were <em>sent</em>. Drafts are worse than that. On 24 November, {{d_sai_that}} of {{d_nhap}} drafts had wrong facts. At such a rate, the first twenty drafts already have a chance of {{tu_dung_pct}} percent to trigger the stop. So measure for one week how many drafts are rejected, and only then fix the threshold together with Hanh.', 'Nhưng cẩn thận: 1 trên 100 là mục tiêu cho tin <em>đã gửi</em>. Câu nháp thì sai nhiều hơn. Ngày 24/11, {{d_sai_that}} trong {{d_nhap}} câu nháp sai sự thật. Với tỷ lệ đó, chỉ hai mươi câu đầu đã có {{tu_dung_pct}} phần trăm khả năng làm nó tự dừng. Vì vậy hãy đo một tuần xem bao nhiêu câu nháp bị bỏ, rồi mới chốt ngưỡng cùng chị Hạnh.')}</p>

<h3>${t('The rehearsal', 'Diễn tập')}</h3>
<p>${t('A fire extinguisher that nobody has ever held is a decoration. Practise with the whole team, on an ordinary Tuesday, with a stopwatch.', 'Bình chữa cháy mà chưa ai từng cầm thì chỉ là đồ trang trí. Hãy tập với cả nhóm, vào một thứ Ba bình thường, có đồng hồ bấm giờ.')}</p>
${chu(t(`Stop rehearsal, Co Trang                         Tuesday, 15 December, 14:00

1. You call out: "A draft has promised 2 million!"      stopwatch starts
2. Whoever is nearest presses the button, then tells Hanh. ___ seconds
3. Everybody opens a new ticket: no draft, facts there?  ___ seconds
4. Everybody answers one ticket by hand.                 ___ minutes
5. Who tells the shop that got the wrong message, and what exactly do we write?
6. Linh tries to switch it on again: refused. Hanh does it. Why is it right now?

Hanh is off sick: who may switch it on again today? Write the name here: ______
Goal: under one minute from the shout to the last screen without a draft.`, `Diễn tập nút dừng, Cò Trắng                        thứ Ba 15/12, 14:00

1. Bạn hô: "Có câu nháp hứa đền 2 triệu!"                 bấm giờ
2. Ai gần nhất bấm nút, rồi báo chị Hạnh.                 ___ giây
3. Mọi người mở phiếu mới: hết nháp, còn sự thật không?   ___ giây
4. Mỗi người tự trả lời một phiếu bằng tay.               ___ phút
5. Ai báo cho shop đã nhận tin sai, và viết đúng câu gì?
6. Linh thử bật lại: bị từ chối. Chị Hạnh bật. Vì sao lúc này bật là đúng?

Chị Hạnh nghỉ ốm: hôm nay ai được bật lại? Ghi tên vào đây: ______
Mục tiêu: dưới một phút, từ lúc hô tới lúc màn hình cuối cùng hết nháp.`))}
<p>${t('Step 5 is where most teams fall silent. Write the sentence now, while nobody is upset: "The message we sent at 14:02 about your order was wrong. Correct is: … We are sorry." Hanh approves it, and it goes into the handbook.', 'Tới bước 5 thì phần lớn các nhóm im lặng. Hãy viết sẵn câu đó ngay bây giờ, lúc chưa ai bực: "Tin bên em gửi lúc 14:02 về đơn của shop bị sai. Đúng là: … Em xin lỗi shop." Chị Hạnh duyệt, và nó vào sổ tay.')}</p>
${bay(t('Trap — a stop that only you can press.', 'Bẫy — nút dừng chỉ mình bạn bấm được.'), t(
    '"Just call me, I can switch it off in a minute." It sounds like service. It means that the customer’s safety depends on your battery. If a stop needs your laptop, your password or your knowledge, it is not a stop.',
    '"Cứ gọi em, em tắt trong một phút." Nghe thì chu đáo. Nhưng nghĩa là sự an toàn của khách phụ thuộc vào cục pin của bạn. Nút dừng mà cần máy của bạn, mật khẩu của bạn hay hiểu biết của bạn thì không phải là nút dừng.'))}
${cl('info', `<p>${t(`Severity levels, on-call and writing about an incident are the subject of ${cs('incident-response', 'ir-1-3-phan-muc', 'Incident Response')} (being written). For a pilot with four agents this one page is enough.`, `Mức nghiêm trọng, trực ca và cách viết về một sự cố là việc của khoá ${cs('incident-response', 'ir-1-3-phan-muc', 'Incident Response')} (đang soạn). Với bản chạy thử bốn nhân viên thì một trang này là đủ.`)}</p>`)}
${cauAnh([
    ['Press it first. We talk about the reason afterwards.', 'Cứ bấm trước. Lý do nói sau.', 'Giving people the courage to stop', 'Để mọi người dám bấm'],
    ['The drafts are off. The facts and the bell still work.', 'Câu nháp đã tắt. Sự thật và chuông vẫn chạy.', 'The first message to the team', 'Tin đầu tiên gửi cả nhóm'],
    ['It stopped by itself at 16:40. Three of the last twelve had wrong facts.', 'Nó tự dừng lúc 16:40. Ba trong mười hai câu gần nhất sai sự thật.', 'Reporting without drama', 'Báo cáo mà không làm to chuyện'],
  ], en)}
${tap(en, t('when is it safe to switch on again?', 'bao giờ thì được bật lại?'), 15, `<p>${t('The assistant stopped by itself. Hanh asks: "May I switch it on again?" Write the three things that have to be true first.', 'Trợ lý vừa tự dừng. Chị Hạnh hỏi: "Chị bật lại được chưa em?" Viết ba điều phải đúng trước đã.')}</p>`,
    t('none of your three points is "we have restarted it".', 'không điểm nào trong ba điểm là "bên em khởi động lại rồi".'),
    `<p>${t('1. We know which kind of tickets went wrong, and have seen the three drafts. 2. The cause is repaired or that kind is excluded, and the three tickets now come out right. 3. The shops that received a wrong message have been told. Then Hanh presses, not you.', '1. Biết loại phiếu nào bị sai, và đã xem ba câu nháp đó. 2. Đã sửa nguyên nhân, hoặc tạm loại phiếu đó ra, và ba phiếu ấy giờ ra kết quả đúng. 3. Shop nào nhận tin sai thì đã được báo. Rồi chị Hạnh bấm, không phải bạn.')}</p>`)}
${thuatNgu([
    [t('Kill switch', 'Kill switch (nút dừng khẩn)'), t('One action that stops one function at once', 'Một thao tác làm dừng ngay một chức năng')],
    [t('Threshold', 'Threshold (ngưỡng)'), t('The number at which something happens by itself', 'Con số mà chạm tới thì việc gì đó tự xảy ra')],
    [t('Drill', 'Drill (diễn tập)'), t('Practising an emergency when there is none', 'Tập tình huống khẩn cấp lúc chưa có gì xảy ra')],
  ], en)}
${tomTat([
    t('Stopping is easy and open to the customer. Starting again needs reasons.', 'Dừng thì dễ, và khách tự làm được. Bật lại thì phải có lý do.'),
    t('Let the rejected drafts trigger the stop.', 'Để chính những câu nháp bị bỏ kích hoạt việc dừng.'),
    t('An unrehearsed stop is a decoration.', 'Nút dừng chưa diễn tập chỉ là đồ trang trí.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-6-nhat-ky-quyet-dinh', t('6.6 the decision log', '6.6 nhật ký quyết định'))}.</p>`,
});
