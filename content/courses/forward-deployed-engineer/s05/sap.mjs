/** 5.6 — Sập thì lùi về cách làm hôm nay, báo trong một phút; đổi mô hình là đổi nhân viên: thử trên phiếu của chính khách. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-6-doi-nha-cung-cap', chuong: 5, so: '5.6',
  en: 'When the provider is down or changes', vi: 'Khi nhà cung cấp sập hoặc thay đổi',
  moTa: 'Fall back to today’s way of working within seconds, tell the agents once, and test a new model on this customer’s own tickets before anybody switches.|||Lùi về cách làm như hôm nay trong vài giây, báo nhân viên đúng một lần, và thử mô hình mới trên phiếu của chính khách trước khi đổi.',
  L: (t, en) => `
<p class="lead">${t(
    'Every provider has bad days, and every model is replaced one day. Neither is your fault. What Linh sees on such a day is.',
    'Nhà cung cấp nào cũng có ngày xấu, và mô hình nào rồi cũng có ngày bị thay. Cả hai đều không phải lỗi của bạn. Còn hôm đó Linh nhìn thấy gì thì là chuyện của bạn.')}</p>

<h3>${t('The lift is out of order', 'Thang máy hỏng')}</h3>
<p>${t('A good building has stairs. When the lift stops, a note hangs on the door within minutes, people grumble and climb. In a bad building there are no stairs, and forty people press the button again and again.', 'Toà nhà tử tế có cầu thang bộ. Thang máy hỏng thì vài phút sau có tờ giấy dán ở cửa, mọi người càu nhàu rồi leo bộ. Toà nhà tồi thì không có cầu thang, và bốn mươi người đứng bấm nút hết lần này tới lần khác.')}</p>
<p>${t('Your stairs are the way they work today: look at the facts, write the reply by hand. They must stay usable all the time, not only in an emergency. So the screen always shows the facts first, and the draft is something that appears next to them, or does not.', 'Cầu thang của bạn là cách họ đang làm hôm nay: nhìn sự thật, tự gõ câu trả lời. Nó phải dùng được mọi lúc, không chỉ khi có sự cố. Vì vậy màn hình luôn hiện sự thật trước, còn câu nháp là thứ hiện thêm bên cạnh, hoặc không.')}</p>

<h3>${t('A switch that looks after itself', 'Một cầu dao tự biết đóng mở')}</h3>
${py(CODE['du_phong.py'])}
<p>${t('Save as <code>du_phong.py</code>. The example simulates twenty minutes with a ticket every twenty seconds. The provider is down from second 60 to second 700.', 'Lưu thành <code>du_phong.py</code>. Ví dụ giả lập hai mươi phút, cứ hai mươi giây có một phiếu. Nhà cung cấp sập từ giây 60 tới giây 700.')}</p>
${bash('python3 du_phong.py')}
${ra(OUT['du_phong.py'])}
${en ? '<p class="ghi-chu">Second 100: "No drafts at the moment. The facts are still there, please write as before." Second 700: "Drafts are back." Then: {{dp_phieu}} tickets, {{dp_co}} with a draft, only {{dp_hoi}} questions to the provider.</p>' : ''}
<p>${t('Three failures in a row, then it stops asking for five minutes and tries once. Without this switch, every ticket would first wait for a timeout of twenty seconds and then show nothing. And look at the messages: one when it breaks, one when it is over. Not one per ticket.', 'Hỏng ba lần liền thì nó thôi hỏi trong năm phút, rồi thử lại một lần. Không có cầu dao này thì phiếu nào cũng phải đợi hết hai mươi giây rồi mới hiện ra chỗ trống. Và để ý các tin báo: một tin lúc hỏng, một tin lúc xong. Không phải mỗi phiếu một tin.')}</p>
<p>${t('This switch is for a program that runs all day, such as the screen in Chapter 6. A program that runs once and ends, such as your Lab 5, has a simpler one inside <code>mo_hinh.py</code>: after three failures in a row it stops asking until it ends.', 'Cầu dao này dành cho chương trình chạy cả ngày, như màn hình ở Chương 6. Chương trình chạy một lượt rồi thôi, như Lab 5, thì có cái đơn giản hơn nằm sẵn trong <code>mo_hinh.py</code>: hỏng ba lần liền thì thôi hỏi cho tới khi kết thúc.')}</p>
<p>${t('The bell after five minutes, the search for the order and the list of old scans do not need a model. They go on. This is a second reason, next to money, to let rules and queries do everything they can.', 'Tiếng chuông sau năm phút, việc tìm đơn và danh sách lượt quét cũ đều không cần mô hình. Chúng vẫn chạy. Đây là lý do thứ hai, bên cạnh tiền, để luật và truy vấn làm hết những gì chúng làm được.')}</p>

<h3>${t('A second provider?', 'Có cần nhà cung cấp thứ hai không?')}</h3>
${bang([t('Fallback', 'Phương án lùi'), t('Good', 'Được'), t('Price', 'Cái giá')], [
    [t('Facts without a draft', 'Chỉ có sự thật, không có nháp'), t('Always works, everybody knows it', 'Lúc nào cũng chạy, ai cũng quen'), t('Linh types for an hour', 'Linh gõ tay một tiếng')],
    [t('Another model of the same provider', 'Mô hình khác của cùng nhà cung cấp'), t('One line to change', 'Đổi một dòng'), t('Often down at the same time', 'Thường sập cùng lúc')],
    [t('A second provider', 'Nhà cung cấp thứ hai'), t('Independent', 'Độc lập'), t('A second page for Khoa to sign (5.1), a second set of tests, a second bill', 'Thêm một trang cho anh Khoa ký (5.1), thêm một bộ kiểm, thêm một hoá đơn')],
  ])}
<p>${t('For Co Trang the first line is enough: an hour without drafts costs less than looking after a second provider all year. For an ambulance service the answer would be different. Decide with the price of one hour, not with a feeling.', 'Với Cò Trắng, dòng đầu là đủ: một tiếng không có nháp rẻ hơn chăm một nhà cung cấp thứ hai suốt cả năm. Với tổng đài cấp cứu thì câu trả lời khác. Hãy quyết theo giá của một tiếng, đừng theo cảm giác.')}</p>

<h3>${t('A new model is a new colleague', 'Mô hình mới là một nhân viên mới')}</h3>
<p>${t('The provider announces: "Our new model is better at everything." Better on their tests, on average, mostly in English. Your customer is not an average. Ask both models the same difficult tickets, <code>so_model.py</code>:', 'Nhà cung cấp thông báo: "Mô hình mới giỏi hơn về mọi mặt." Giỏi hơn trên bài kiểm của họ, tính trung bình, phần lớn là tiếng Anh. Khách của bạn không phải là con số trung bình. Hỏi cả hai mô hình cùng những phiếu khó đó, <code>so_model.py</code>:')}</p>
${py(CODE['so_model.py'])}
${ra(OUT['so_model.py'])}
${en ? '<p class="ghi-chu">Columns: right, VND per question, slowest answer in seconds. Last line: ticket 5136, the larger model said "unclear", the answer key says DON_O_DAU.</p>' : ''}
<p>${t('The larger and dearer model got one ticket less. Its reason was honest: "blames us for answering late, does not name an order clearly". It saw <code>[DON_1]</code>, because we had masked the code. Perhaps the mask confused it. That is a guess, and you would have to test it.', 'Mô hình lớn hơn và đắt hơn lại đúng ít hơn một phiếu. Lý do nó đưa ra rất thật: "Trách chậm trả lời, không nêu rõ đơn". Nó chỉ thấy <code>[DON_1]</code>, vì ta đã che mã đơn. Có thể chính chỗ che làm nó lúng túng. Đó là phỏng đoán, muốn biết thì phải thử.')}</p>
<p>${t('Is the small model better, then? No. {{m_mh}} tickets cannot tell {{m_mh}} from {{m_lon}}, and the examples in the table were written with these tickets in mind. What this comparison does show: "larger" and "newer" are not arguments. Chapter 7 gives you enough tickets for a real verdict.', 'Vậy mô hình nhỏ giỏi hơn? Không phải. {{m_mh}} phiếu thì không phân biệt được {{m_mh}} với {{m_lon}}, mà các ví dụ trong bảng lại viết ra từ chính những phiếu này. Điều phép so này cho thấy là: "lớn hơn" và "mới hơn" không phải là lý lẽ. Chương 7 cho bạn đủ phiếu để kết luận thật.')}</p>
<p>${t('Therefore: write down the exact name of the model, never "the latest". Read the provider’s list of retirement dates once a month. And change the model as you would change a colleague: a week in parallel, compared on the same tickets, with Hanh saying yes.', 'Vì vậy: ghi đúng tên đầy đủ của mô hình, đừng bao giờ ghi "bản mới nhất". Mỗi tháng xem một lần danh sách mô hình sắp bị ngừng. Và đổi mô hình như đổi nhân viên: chạy song song một tuần, so trên cùng bộ phiếu, chị Hạnh gật mới đổi.')}</p>
${ve(t(`flowchart TD
  A[New model announced] --> B[Same tickets, both models]
  B --> C{Better on OUR tickets?}
  C -- no --> D[Stay, note the date and result]
  C -- yes --> E[One week in parallel, only the old one is shown]
  E --> F{Hanh reads 30 drafts of each}
  F -- agrees --> G[Switch, keep the old name for going back]
  F -- does not agree --> D`, `flowchart TD
  A[Có mô hình mới] --> B[Cùng bộ phiếu, hỏi cả hai]
  B --> C{Tốt hơn trên phiếu CỦA MÌNH không?}
  C -- không --> D[Giữ nguyên, ghi ngày và kết quả]
  C -- có --> E[Chạy song song một tuần, chỉ hiện bản cũ]
  E --> F{Chị Hạnh đọc mỗi bên 30 câu nháp}
  F -- đồng ý --> G[Đổi, giữ tên bản cũ để quay lại]
  F -- không --> D`))}
${bay(t('Trap — a silent fallback.', 'Bẫy — lùi mà không nói.'), t(
    'The main model fails, the program quietly uses a weaker one, and for three weeks the drafts are worse. Nobody knows why, and Hanh loses her trust in the whole tool. A fallback always shows itself: on the screen, in the log, in Friday’s report.',
    'Mô hình chính hỏng, chương trình lặng lẽ dùng một cái yếu hơn, và suốt ba tuần câu nháp tệ đi. Không ai hiểu vì sao, và chị Hạnh mất lòng tin vào cả công cụ. Đã lùi thì phải cho thấy là đang lùi: trên màn hình, trong nhật ký, trong báo cáo thứ Sáu.'))}
${chu(t(`On the screen, one line, no red, no exclamation mark:

  No drafts at the moment (since 10:42). The order facts are up to date.
  Please write as usual. This line disappears when the drafts are back.`, `Trên màn hình, một dòng, không màu đỏ, không dấu chấm than:

  Tạm thời chưa có câu nháp (từ 10:42). Thông tin đơn vẫn đúng và mới.
  Mọi người trả lời như bình thường. Có nháp lại thì dòng này tự mất.`))}
${cl('info', `<p>${t(`Which errors of a provider may be repeated, and how long to wait: ${cs('llm-apps', 'llm-1-3-xu-ly-loi', 'handling errors')} and ${cs('llm-apps', 'llm-6-3-rate-limit', 'rate limits')}. You know the principle from lesson 4.2.`, `Lỗi nào của nhà cung cấp được thử lại, chờ bao lâu: bài ${cs('llm-apps', 'llm-1-3-xu-ly-loi', 'xử lý lỗi')} và ${cs('llm-apps', 'llm-6-3-rate-limit', 'rate limit')}. Nguyên tắc thì bạn đã biết từ bài 4.2.`)}</p>`)}
${cauAnh([
    ['If it fails, you work exactly as you do today. Nothing gets worse.', 'Nó hỏng thì mọi người làm y như hôm nay. Không có gì tệ đi.', 'Linh asks "and if it breaks?"', 'Khi Linh hỏi "lỡ nó hỏng thì sao?"'],
    ['The new model may be better on average. We test it on your tickets first.', 'Mô hình mới có thể giỏi hơn nói chung. Bên em thử trên phiếu của mình trước.', 'Somebody has read an announcement', 'Khi có người vừa đọc thông báo'],
    ['We have been using the fallback since 10:42. I will write again when it is over.', 'Từ 10:42 đang dùng phương án lùi. Xong em nhắn lại ạ.', 'The first minute of an outage', 'Phút đầu tiên của một lần sập'],
  ], en)}
${tap(en, t('switch it off on purpose', 'cố ý tắt nó'), 15, `<p>${t('With <code>han-muc.json</code> from lesson 5.5 in the folder, run <code>FDE_MO_HINH=that LLM_URL=http://127.0.0.1:9 LLM_KHOA=x python3 soan_nhap.py</code>. Nothing listens at that address. What does the user of your program see, and what should she see?', 'Có <code>han-muc.json</code> của bài 5.5 trong thư mục rồi, chạy <code>FDE_MO_HINH=that LLM_URL=http://127.0.0.1:9 LLM_KHOA=x python3 soan_nhap.py</code>. Địa chỉ đó không có ai nghe. Người dùng chương trình của bạn thấy gì, và đáng lẽ nên thấy gì?')}</p>`,
    t('you have seen the ugly version once, on your own machine.', 'bạn đã một lần thấy bản xấu xí đó, trên máy của mình.'),
    `<p>${t('She sees a page of technical lines that ends with <code>TamThoi: URLError</code>. She should see the facts of the order and one calm sentence. In Lab 5 you catch this error for each ticket, so that one failure does not stop the other fifty.', 'Người dùng thấy cả trang chữ kỹ thuật, kết thúc bằng <code>TamThoi: URLError</code>. Đáng lẽ phải thấy sự thật về đơn và một câu bình tĩnh. Ở Lab 5 bạn sẽ bắt lỗi này cho từng phiếu, để một phiếu hỏng không làm đứng năm mươi phiếu kia.')}</p>`)}
${thuatNgu([
    [t('Fallback', 'Fallback (phương án lùi)'), t('What happens when the first choice is not available', 'Làm gì khi lựa chọn đầu không dùng được')],
    [t('Circuit breaker', 'Circuit breaker (cầu dao)'), t('Stops asking for a while after several failures', 'Hỏng vài lần liền thì ngừng hỏi một lúc')],
    [t('Deprecation', 'Deprecation (sắp ngừng)'), t('The provider announces the end of a model', 'Nhà cung cấp báo trước ngày một mô hình bị ngừng')],
  ], en)}
${tomTat([
    t('The fallback is today’s way of working, and it is always visible.', 'Phương án lùi là cách làm hôm nay, và lúc nào cũng nhìn thấy được.'),
    t('Tell people twice: when it breaks and when it is over.', 'Báo hai lần: lúc hỏng và lúc xong.'),
    t('Test a new model on your customer’s tickets, not on the announcement.', 'Thử mô hình mới trên phiếu của khách, đừng tin thông báo.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-7-lab-soan-nhap', t('Lab 5: draft replies for Co Trang', 'Lab 5: soạn câu trả lời nháp cho Cò Trắng'))}.</p>`,
});
