/** 6.3 — Trang duyệt nhỏ: Python có sẵn + một trang HTML. Hai người một phiếu, nháp cũ khi có tin mới, chữ của khách là chữ. */
import { bai, bang, bash, bay, cauAnh, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-6-3-dung-trang-duyet', chuong: 6, so: '6.3',
  en: 'Building the approval page', vi: 'Dựng trang duyệt trên web',
  moTa: 'A small web page with nothing to install, two agents who open the same ticket, a draft that has become old, and a keyboard that saves an hour a week.|||Một trang web nhỏ không phải cài gì, hai nhân viên cùng mở một phiếu, câu nháp đã cũ, và cái bàn phím tiết kiệm một giờ mỗi tuần.',
  L: (t, en) => `
<p class="lead">${t(
    'Now the paper becomes a page. Khoa still allows no new software on his server, so the whole thing runs with Python’s own library and one HTML file. The interesting part is not the page. It is what happens when two people, an old draft and a hostile message meet on it.',
    'Giờ tờ giấy thành trang web. Anh Khoa vẫn không cho cài gì mới lên máy chủ, nên tất cả chạy bằng thư viện có sẵn của Python và một tệp HTML. Phần đáng học không phải là cái trang. Là chuyện xảy ra khi hai người, một câu nháp đã cũ và một lời nhắn có ý xấu gặp nhau trên đó.')}</p>
${cl('info', `<p>${t(`This lesson does not teach web development. If <code>fetch</code> or a request handler is new to you, take ${cs('nodejs', 'nodejs-3-5-http-server', 'the HTTP server')} or ${cs('react', 'rx-6-1-fetch', 'fetching data')} first. For a bigger screen you would use exactly those tools.`, `Bài này không dạy làm web. Nếu <code>fetch</code> hay hàm xử lý yêu cầu còn lạ với bạn thì học ${cs('nodejs', 'nodejs-3-5-http-server', 'HTTP server')} hoặc ${cs('react', 'rx-6-1-fetch', 'lấy dữ liệu')} trước. Màn hình lớn hơn thì dùng chính những công cụ đó.`)}</p>`)}

<h3>${t('One counter ticket, two clerks', 'Một số thứ tự, hai quầy')}</h3>
<p>${t('At the bank a number appears above one counter, and only one. If two counters called the same number, two clerks would start the same form. In November Linh told you exactly this: she answered on Zalo while Phuc was calling the same customer.', 'Ở ngân hàng, một con số chỉ hiện trên một quầy. Hai quầy cùng gọi một số thì hai người cùng điền một tờ đơn. Hồi tháng Mười Một, Linh đã kể đúng chuyện này: bạn ấy vừa trả lời Zalo xong thì Phúc đang gọi lại cho chính khách đó.')}</p>

<h3>${t('Four files', 'Bốn tệp')}</h3>
${bang([t('File', 'Tệp'), t('Knows about', 'Biết về')], [
    ['<code>kho_duyet.py</code>', t('Every rule: who holds a ticket, what may be sent, the log. The page cannot get around it', 'Mọi luật: ai giữ phiếu, cái gì được gửi, nhật ký. Trang web không đi vòng qua nó được')],
    ['<code>trang_duyet.py</code>', t('HTTP: takes requests, hands them to the rules, returns the answer', 'HTTP: nhận yêu cầu, đưa cho phần luật, trả câu trả lời')],
    ['<code>trang.html</code>, <code>trang.js</code>', t('What Linh sees and presses', 'Những gì Linh nhìn và bấm')],
    ['<code>nhap-2026-11-24.json</code>', t('The day you prepared in Lab 5', 'Một ngày bạn đã chuẩn bị ở Lab 5')],
  ])}
${cl('warn', `<p>${t('<strong>This page is for practice.</strong> Send only changes the ticket and writes the log; no message reaches a customer, and anybody can claim to be Linh. Two things are missing before real use: the login (lesson 4.5) and the message channel, sent without duplicates as in lesson 4.4. The page says so in red at the top. Do not remove that line before both are done. And this version still has two real mistakes that no test here shows. Chapter 8 finds and repairs them, so do not use this code for real before then.', '<strong>Trang này là bản tập.</strong> Bấm Gửi chỉ đổi trạng thái phiếu và ghi nhật ký, chưa có tin nào tới khách, và ai cũng nhận là Linh được. Muốn dùng thật thì còn thiếu hai thứ: đăng nhập (bài 4.5) và nối kênh nhắn tin, với cách gửi không trùng của bài 4.4. Trang có ghi điều này bằng chữ đỏ ở trên cùng. Chưa xong cả hai thì đừng bỏ dòng đó. Ngoài ra, bản này còn hai lỗi thật mà không phép thử nào ở đây làm lộ ra. Chương 8 sẽ tìm và sửa, nên trước lúc đó đừng mang mã này đi dùng thật.')}</p>`)}
<p>${t('Save the rules as <code>kho_duyet.py</code>. It is the longest file of the course, so read it with the four questions below it.', 'Lưu phần luật thành <code>kho_duyet.py</code>. Đây là tệp dài nhất khoá, nên hãy đọc nó cùng bốn câu hỏi bên dưới.')}</p>
${py(CODE['kho_duyet.py'])}
<ol>
<li>${t('<strong>Who gets the ticket?</strong> In <code>giu_phieu</code> a single <code>UPDATE … WHERE</code> decides. You know the idea from lesson 4.4. Whoever changes one row has it for three minutes, or ten if the draft says that a driver has to be called. While she types, the page asks for more time every minute (<code>giu_them</code>). If she walks away, the ticket becomes free by itself. And what she typed is never thrown away: it stays in the box, and it is there again when she comes back.', '<strong>Ai được cầm phiếu?</strong> Trong <code>giu_phieu</code>, đúng một câu <code>UPDATE … WHERE</code> quyết định. Bạn đã gặp ý này ở bài 4.4. Ai đổi được một dòng thì giữ phiếu trong ba phút, hoặc mười phút nếu câu nháp nói phải gọi tài xế. Khi Linh còn đang gõ, trang tự xin thêm giờ mỗi phút (<code>giu_them</code>). Linh đi mất thì phiếu tự được thả ra. Còn chữ đã gõ thì không bao giờ bị vứt đi: nó vẫn nằm trong ô, và quay lại vẫn thấy.')}</li>
<li>${t('<strong>Is the draft still true?</strong> It was written when the message arrived. Linh opens it half an hour later, and meanwhile the parcel may have been delivered. <code>lam_moi</code> fetches the facts again. If they have changed, the draft is thrown away, and she is told why.', '<strong>Câu nháp còn đúng không?</strong> Nó được soạn lúc tin tới. Nửa tiếng sau Linh mới mở, và trong lúc đó hàng có thể đã giao. <code>lam_moi</code> lấy lại sự thật. Có gì đổi thì bỏ câu nháp, và cho Linh biết vì sao.')}</li>
<li>${t('<strong>Can it be sent twice?</strong> No: the ticket is <code>xong</code> after the first time, and a trigger in the database refuses any change to a finished ticket, even if the Python code above it has a bug.', '<strong>Có gửi hai lần được không?</strong> Không: gửi lần đầu xong thì phiếu là <code>xong</code>, và một trigger trong CSDL từ chối mọi thay đổi trên phiếu đã xong, kể cả khi phần Python bên trên có lỗi.')}</li>
<li>${t('<strong>What if it breaks between sending and logging?</strong> Both stand between <code>BEGIN</code> and <code>COMMIT</code>: both happen or neither.', '<strong>Hỏng giữa lúc gửi và lúc ghi nhật ký thì sao?</strong> Cả hai nằm giữa <code>BEGIN</code> và <code>COMMIT</code>: cùng được, hoặc cùng không.')}</li>
</ol>
<p>${t('Twenty people press the same ticket in the same moment. Save as <code>hai_nguoi.py</code>:', 'Hai mươi người bấm cùng một phiếu trong cùng một khoảnh khắc. Lưu thành <code>hai_nguoi.py</code>:')}</p>
${py(CODE['hai_nguoi.py'])}
${ra(OUT['hai_nguoi.py'])}
${en ? '<p class="ghi-chu">"Allowed to send: 1. Refused: 19. Number of sends in the log: 1."</p>' : ''}
<p>${t('(You need <code>trang_duyet.py</code> below, <code>tu_dung.py</code> from lesson 6.5 and <code>quyen.py</code> from lesson 4.5 in the same folder.)', '(Cần có <code>trang_duyet.py</code> ở dưới, <code>tu_dung.py</code> của bài 6.5 và <code>quyen.py</code> của bài 4.5 trong cùng thư mục.)')}</p>

<h3>${t('The server and the page', 'Máy chủ và trang web')}</h3>
${da('<code>trang_duyet.py</code>', py(CODE['trang_duyet.py']))}
${da('<code>trang.html</code>', ma('html', CODE['trang.html']))}
${da('<code>trang.js</code>', ma('javascript', CODE['trang.js']))}
<p>${t('Start it and open the address. The clock of the exercise begins on 24 November at 10:36, and everything that had arrived by then is waiting.', 'Chạy rồi mở địa chỉ đó. Đồng hồ của bài tập bắt đầu lúc 10:36 ngày 24/11, và mọi phiếu tới trước giờ đó đang chờ.')}</p>
${bash('python3 trang_duyet.py                    # http://127.0.0.1:8098\nNHANH=60 python3 trang_duyet.py           # macOS, Linux: một giây là một phút / one second is one minute')}
<p>${t('Open it twice, once as Linh and once as Phuc. Let both open the same ticket. Then find the one from 09:56 and try to send its draft unchanged.', 'Mở hai cửa sổ, một cái là Linh, một cái là Phúc. Cho cả hai mở cùng một phiếu. Rồi tìm phiếu lúc 09:56 và thử gửi nguyên câu nháp của nó.')}</p>

<h3>${t('Keyboard first', 'Bàn phím trước')}</h3>
<p>${t('Suppose each ticket needs four trips to the mouse of about three seconds each (an assumption, time Linh to check it). With {{d_phieu}} tickets that is {{chuot_phut}} minutes a day, or {{chuot_tuan}} minutes in a week of six days. So: arrows to move, Enter to open, Ctrl+Enter to send, Escape for later, Alt and a digit to write it herself. One line in <code>trang.js</code> deserves attention: <code>if (e.isComposing) return</code>. While somebody types Vietnamese accents, some keys belong to the input method and not to you.', 'Giả sử mỗi phiếu phải với tay ra chuột bốn lần, mỗi lần chừng ba giây (giả định, hãy bấm giờ Linh để kiểm). Với {{d_phieu}} phiếu thì mất {{chuot_phut}} phút một ngày, tức {{chuot_tuan}} phút trong một tuần sáu ngày. Vì vậy: mũi tên để đi, Enter để mở, Ctrl+Enter để gửi, Escape để sau, Alt và một chữ số để tự viết. Có một dòng trong <code>trang.js</code> đáng để ý: <code>if (e.isComposing) return</code>. Khi đang gõ dấu tiếng Việt, vài phím là của bộ gõ chứ không phải của bạn.')}</p>

<h3>${t('The customer’s text is text', 'Chữ của khách chỉ là chữ')}</h3>
<p>${t(`Somebody writes <code>&lt;img src=x onerror=…&gt;</code> into Zalo. If your page puts the message into <code>innerHTML</code>, that code runs in Linh’s browser with Linh’s rights. The page here uses <code>textContent</code> everywhere, and the server sends a header that forbids foreign scripts. The same holds for the draft: a model can repeat what a customer wrote. More in ${cs('nodejs', 'nodejs-9-2-xss-va-sanitize', 'XSS')}.`, `Có người nhắn <code>&lt;img src=x onerror=…&gt;</code> qua Zalo. Nếu trang của bạn đưa lời nhắn vào <code>innerHTML</code> thì đoạn mã đó chạy trong trình duyệt của Linh, với quyền của Linh. Trang ở đây dùng <code>textContent</code> ở mọi chỗ, và máy chủ gửi kèm một header cấm script lạ. Câu nháp cũng vậy: mô hình có thể lặp lại đúng thứ khách đã viết. Xem thêm bài ${cs('nodejs', 'nodejs-9-2-xss-va-sanitize', 'XSS')}.`)}</p>

<h3>${t('A bell that really rings', 'Cái chuông kêu thật')}</h3>
<p>${t('Remember where the waiting comes from: {{phut_cho_mo}} minutes until somebody opens a ticket. The bell after five minutes attacks that, not the draft. Browsers play sound only after somebody has clicked on the page, so there is a button "Bật chuông" that each agent presses in the morning. It rings only for tickets that nobody holds. Test it with <code>NHANH=60</code>.', 'Nhớ xem khách phải chờ vì đâu: {{phut_cho_mo}} phút mới có người mở phiếu. Thứ đánh vào chỗ đó là tiếng chuông sau năm phút, không phải câu nháp. Trình duyệt chỉ cho phát tiếng sau khi có người bấm vào trang, nên có nút "Bật chuông" để sáng nào mỗi người cũng bấm một lần. Nó chỉ kêu với phiếu chưa ai giữ. Thử bằng <code>NHANH=60</code>.')}</p>
${bay(t('Trap — believing the name in the request.', 'Bẫy — tin cái tên trong yêu cầu.'), t(
    'In this exercise the page simply says "I am Linh". Anybody can say that. It is marked in the code, and it must not survive the exercise: at the customer the name comes from the login of lesson 4.5, read by the server from its own session. Tickets are also held by that name, so two people called Linh would share one: the real thing needs a staff number. Until then the program listens only on <code>127.0.0.1</code> and checks the <code>Host</code> header, so that neither a neighbour nor a foreign website can reach it.',
    'Trong bài tập này, trang web chỉ nói "tôi là Linh". Ai cũng nói được câu đó. Trong code có ghi rõ, và nó không được sống sót qua khỏi bài tập: ở chỗ khách, cái tên lấy từ đăng nhập của bài 4.5, do máy chủ đọc trong phiên của chính nó. Phiếu cũng được giữ theo cái tên đó, nên hai người cùng tên Linh sẽ giữ chung một phiếu: bản thật phải dùng mã nhân viên. Tới lúc đó, chương trình chỉ nghe ở <code>127.0.0.1</code> và kiểm header <code>Host</code>, nên người ngồi bên hay trang web lạ đều không vào được.'))}
${cauAnh([
    ['Phuc is already on this one. It becomes free when he has not typed for a few minutes.', 'Phúc đang làm phiếu này. Vài phút không gõ gì thì nó tự thả ra.', 'Explaining the lock', 'Khi giải thích chuyện giữ phiếu'],
    ['There was a new scan, so the old draft was thrown away.', 'Có lượt quét mới nên câu nháp cũ đã bị bỏ.', 'Linh asks where her draft went', 'Khi Linh hỏi câu nháp đâu rồi'],
    ['The page only asks. The server decides.', 'Trang web chỉ hỏi. Máy chủ mới quyết.', 'Khoa asks what happens if somebody changes the page', 'Khi anh Khoa hỏi lỡ có người sửa trang thì sao'],
  ], en)}
${tap(en, t('go around the page', 'đi vòng qua trang web'), 20, `<p>${t('Do not use the browser. With <code>curl</code>, send an answer for a ticket you have not opened, as Khoa, and with the code of another order. You need the headers <code>X-Nguoi</code> and <code>Content-Type: application/json</code>.', 'Đừng dùng trình duyệt. Bằng <code>curl</code>, gửi câu trả lời cho một phiếu bạn chưa mở, với tên anh Khoa, và với mã của đơn khác. Cần hai header <code>X-Nguoi</code> và <code>Content-Type: application/json</code>.')}</p>`,
    t('all three attempts get a sentence that Linh could understand.', 'cả ba lần đều nhận được một câu mà Linh đọc hiểu.'),
    `${bash("curl -s http://127.0.0.1:8098/api/gui -H 'X-Nguoi: linh' -H 'Content-Type: application/json' -d '{\"so\": 6044, \"cau\": \"Dạ em chào shop ạ.\"}'")}<p>${t('It answers that you no longer hold this ticket. If you leave out the content type, you get 415: a foreign website cannot send this kind of request from Linh’s browser without asking first.', 'Nó trả lời rằng bạn không còn giữ phiếu này. Bỏ content type đi thì nhận 415: một trang web lạ không gửi được kiểu yêu cầu này từ trình duyệt của Linh nếu chưa xin phép.')}</p>`)}
${thuatNgu([
    [t('Lock with expiry', 'Lock có hạn (giữ phiếu có hạn)'), t('Somebody holds a thing for a limited time', 'Một người giữ một thứ trong thời gian có hạn')],
    [t('Trigger', 'Trigger'), t('A rule inside the database that runs by itself', 'Một luật nằm trong CSDL, tự chạy')],
    ['XSS', t('Foreign text that runs as code in somebody’s browser', 'Chữ của người lạ chạy thành mã trong trình duyệt của người khác')],
  ], en)}
${tomTat([
    t('Rules live behind the page, never in it.', 'Luật nằm phía sau trang web, không bao giờ nằm trong nó.'),
    t('Fetch the facts again when the ticket is opened.', 'Mở phiếu thì lấy lại sự thật.'),
    t('Keys for the hands, a bell for the ears, plain text for the eyes.', 'Phím cho tay, chuông cho tai, chữ thường cho mắt.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-6-4-rao-chan', t('6.4 guard rails that do not depend on the model', '6.4 rào chắn không phụ thuộc mô hình'))}.</p>`,
});
