/** 2.3 — Có đáng tiền không: tính bằng gia_tri.py (chạy thật), giả định ghi rõ. */
import { bai, bang, bash, bay, cauAnh, cl, fd, py, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-2-3-dang-tien-khong', chuong: 2, so: '2.3',
  en: 'Is it worth the money?', vi: 'Có đáng tiền không?',
  moTa: 'Work out the value with your own measurements, mark every assumption, tell revenue from profit, and be ready for an answer nobody expected.|||Tính giá trị bằng chính số mình đo, đánh dấu mọi giả định, phân biệt doanh thu với lợi nhuận, và sẵn sàng cho một đáp án không ai ngờ.',
  L: (t, en) => `
<p class="lead">${t(
    'An honest calculation on one page protects both sides: the customer from paying too much, and you from building something that will be switched off in spring.',
    'Một phép tính trung thực trên một trang giấy bảo vệ cả hai bên: khách không trả thừa tiền, còn bạn không dựng một thứ mà sang xuân sẽ bị tắt.')}</p>

<h3>${t('The machine that saves ten minutes', 'Cái máy tiết kiệm mười phút')}</h3>
<p>${t('A dishwasher that costs 15 million and saves you ten minutes a day is a fine purchase for some and nonsense for others. It depends on what you do with the ten minutes, and on whether you hate washing dishes. Software is the same: hours are only half of the value.', 'Cái máy rửa chén giá 15 triệu, mỗi ngày đỡ cho bạn mười phút, với người này là đáng, với người kia là vô lý. Còn tuỳ bạn làm gì với mười phút đó, và bạn ghét rửa chén tới đâu. Phần mềm cũng vậy: giờ công mới là một nửa giá trị.')}</p>

<h3>${t('The formula', 'Công thức')}</h3>
<div class="formula">${t('value = how often × share we can help × time of such a case × share we really save × price of an hour', 'giá trị = số lần × phần giúp được × thời gian của đúng loại đó × phần thật sự bớt được × giá một giờ')}</div>
<p>${t('Most of the inputs come from Chapter 1. Two of them are guesses, and the code says so in capital letters. Save it as <code>gia_tri.py</code>.', 'Phần lớn các số này lấy từ Chương 1. Hai số bên dưới là phỏng đoán, và đoạn code ghi rõ điều đó bằng chữ in hoa. Lưu thành <code>gia_tri.py</code>.')}</p>
<p>${t(
    '<strong>Careful with the average.</strong> A "where is my order" ticket takes {{giay_don}} seconds on average. But that mixes two kinds: {{giay_don_goi}} seconds when Linh has to call a driver and {{giay_don_khong_goi}} when she does not. She calls exactly when the data is missing, and there our tool cannot help. So the right number is <strong>{{giay_don_khong_goi}}</strong>. With {{giay_don}} the result would look half as good again, and it would be wrong.',
    '<strong>Cẩn thận với số trung bình.</strong> Một phiếu "đơn ở đâu" mất trung bình {{giay_don}} giây. Nhưng số đó trộn hai loại: {{giay_don_goi}} giây khi Linh phải gọi tài xế, {{giay_don_khong_goi}} giây khi không phải gọi. Bạn ấy gọi chính là lúc thiếu dữ liệu, mà chỗ đó công cụ của ta không giúp được. Vậy con số đúng là <strong>{{giay_don_khong_goi}}</strong>. Dùng {{giay_don}} thì kết quả đẹp hơn gần một nửa, và sai.')}</p>
${py(CODE['gia_tri.py'])}
${bash('python3 gia_tri.py')}
${ra(OUT['gia_tri.py'])}
${en ? '<p class="ghi-chu">The output: tickets the tool can help with, per day · hours those tickets take today · hours saved per day · worth per month, in million VND · hours saved per day at Tet, with three times the tickets.</p>' : ''}
<p>${t(
    '<strong>{{tien_thang}} million VND a month.</strong> Dung is ready to spend up to 30 million. If saved hours were the whole story, you would have to tell him: do not build this. Many projects skip the calculation because they are afraid of exactly this moment.',
    '<strong>{{tien_thang}} triệu đồng một tháng.</strong> Anh Dũng sẵn sàng chi tới 30 triệu. Nếu giá trị chỉ nằm ở giờ công, bạn sẽ phải nói với anh: đừng làm. Nhiều dự án bỏ qua phép tính này chính vì sợ khoảnh khắc đó.')}</p>

<h3>${t('Look for the other half', 'Tìm nửa còn lại')}</h3>
<p>${t('Go back to the interviews and ask: what hurts that is not hours?', 'Quay lại các cuộc phỏng vấn và hỏi: điều gì làm họ đau mà không phải giờ công?')}</p>
${bang([t('Who', 'Ai'), t('What they said', 'Đã nói gì'), t('What it is worth', 'Đáng giá bao nhiêu')], [
    [t('Dung', 'Anh Dũng'), t('A shop with 40 parcels a day threatened to leave', 'Một shop gửi 40 đơn một ngày doạ chuyển đi'), t('Calculated below', 'Tính ngay dưới đây')],
    [t('Dung', 'Anh Dũng'), t('Five temporary staff last Tet, trained too late', 'Tết năm ngoái thuê năm bạn thời vụ, dạy chưa xong đã hết Tết'), t('Ask him what that cost. A screen with the facts and a draft helps a new person on the first day', 'Hỏi anh đã tốn bao nhiêu. Màn hình có sẵn thông tin và câu nháp giúp được người mới ngay ngày đầu')],
    [t('Vy', 'Chị Vy'), t('She was told "this afternoon", and it came to nothing', 'Chị được trả lời "chiều nay", rồi không có gì tới'), t('Reputation; hard to count, easy to lose', 'Uy tín; khó đếm mà dễ mất')],
  ])}
<p>${t('First check that the big shop exists. People exaggerate, and this one carries your whole argument.', 'Trước hết kiểm xem shop lớn đó có thật không. Người ta hay nói quá, mà cả lập luận của bạn đang dựa vào nó.')}</p>
${sql(CODE['c23-shop.sql'])}
${ra(OUT['c23-shop.sql'])}
<p>${t('It exists, and Vy’s shop is the second largest. Everybody else sends about two parcels a day. So each of these two matters more than any other customer, and one of them is thinking of leaving.', 'Có thật, và shop của chị Vy đứng thứ hai. Những shop khác mỗi ngày gửi chừng hai đơn. Vậy mỗi khách trong hai khách này quan trọng hơn bất kỳ khách nào khác, và một trong hai đang tính bỏ đi.')}</p>
<h4>${t('Revenue is not profit', 'Doanh thu không phải lợi nhuận')}</h4>
<div class="formula">${t('40 parcels × 26 days × 20,000 VND = about {{doanh_thu_shop}} million a month (fee assumed)', '40 đơn × 26 ngày × 20.000 đồng = chừng {{doanh_thu_shop}} triệu một tháng (phí là giả định)')}</div>
<p>${t(
    'It is tempting to stop here and write "the project protects {{doanh_thu_shop}} million". That is <strong>revenue</strong>: the money that comes in. If the shop leaves, the fuel and the driver’s time for its parcels disappear too. What counts is what is left after costs. Ask Dung. If it is 20%, the loss is about <strong>{{con_lai_shop}} million a month</strong>. Still about {{shop_gap}} times the saved hours, and now it is a number that survives a question from his accountant.',
    'Rất dễ dừng ở đây và viết "dự án giữ được {{doanh_thu_shop}} triệu". Đó là <strong>doanh thu</strong>: tiền đi vào. Shop bỏ đi thì tiền xăng và giờ của tài xế cho các đơn đó cũng mất theo. Điều đáng kể là phần còn lại sau chi phí. Hãy hỏi anh Dũng. Nếu là 20% thì mất chừng <strong>{{con_lai_shop}} triệu một tháng</strong>. Vẫn gấp chừng {{shop_gap}} lần giờ công tiết kiệm được, và giờ nó là con số đứng vững khi kế toán của anh hỏi lại.')}</p>
<p>${t(
    'So the real case is trust: an answer that comes soon and is correct. Now be strict with yourself. <strong>Which part of that does the AI tool deliver?</strong> Not "soon": {{phut_cho_mo}} of the {{cho}} minutes are spent waiting for somebody to open the ticket, and a draft does not open tickets. A sound and a person on duty do. The tool delivers "correct": it shows the last scan, so that nobody writes "this afternoon" without a reason.',
    'Vậy lý do thật là lòng tin: câu trả lời tới sớm và đúng. Giờ hãy nghiêm với chính mình. <strong>Công cụ AI mang lại phần nào trong hai chữ đó?</strong> Không phải "sớm": {{phut_cho_mo}} trong {{cho}} phút là chờ có người mở phiếu, mà câu nháp thì không mở phiếu. Tiếng chuông và người trực mới làm được. Công cụ mang lại chữ "đúng": nó bày ra lượt quét cuối, để không ai viết "chiều nay" mà không có căn cứ.')}</p>
<p>${t('Say this to the customer before he finds it out. Many FDE projects fail exactly here: the tool works, the number that was promised does not move, and nobody had said why.', 'Hãy nói điều này với khách trước khi khách tự phát hiện. Nhiều dự án hỏng đúng ở chỗ này: công cụ chạy tốt, con số đã hứa đứng yên, và chưa ai từng nói vì sao.')}</p>
${cl('warn', `<p>${t(
    '<strong>Two guesses are left.</strong> The fee of 20,000 VND is invented, and the threat to leave may have been a bad mood. Ask Dung for the fee, for what is left after costs, and for how many shops left last quarter. Write "assumed" next to the figure until he answers.',
    '<strong>Vẫn còn hai chỗ phỏng đoán.</strong> Phí 20 nghìn là bạn tự đặt ra, và lời doạ bỏ đi có khi chỉ do bực mình. Hãy hỏi anh Dũng mức phí thật, còn lại bao nhiêu sau chi phí, và quý trước có bao nhiêu shop bỏ đi. Khi chưa có câu trả lời, ghi chữ "giả định" cạnh con số.')}</p>`)}

<h3>${t('And the costs', 'Còn chi phí')}</h3>
${bang([t('Cost', 'Khoản'), t('How to estimate', 'Ước lượng thế nào'), t('Often forgotten', 'Hay bị quên')], [
    [t('Building', 'Dựng'), t('Days × your daily rate', 'Số ngày × giá một ngày của bạn'), t('Waiting for access', 'Thời gian chờ cấp quyền')],
    [t('AI calls', 'Tiền gọi AI'), t('Tickets × tokens × price on the provider’s page', 'Số phiếu × số token × giá trên trang của nhà cung cấp'), t('Tests and retries call it too', 'Lúc thử và gọi lại cũng tốn')],
    [t('Running', 'Vận hành'), t('Server, monitoring, somebody who answers', 'Máy chủ, giám sát, người trực'), t('Who gets the call on Tet morning?', 'Sáng mồng Một ai nghe máy?')],
    [t('People', 'Con người'), t('Training, checking drafts', 'Đào tạo, đọc câu nháp'), t('The first weeks are slower, not faster', 'Mấy tuần đầu chậm hơn chứ không nhanh hơn')],
  ])}
<p>${t('An example for the AI calls, with made-up round prices: {{hoi_don_ngay}} tickets × 26 days = {{goi_ai_thang}} a month. Each call reads 3,000 tokens and writes 300. At an assumed 3 USD per million tokens read and 15 USD per million written, that is {{goi_ai_thang}} × (0.009 + 0.0045) ≈ {{tien_ai}} USD a month. Small. The people and the running cost far more than the model. Always look up today’s price before you quote one.', 'Ví dụ tiền gọi AI, với mức giá tròn tự đặt: {{hoi_don_ngay}} phiếu × 26 ngày = {{goi_ai_thang}} phiếu một tháng. Mỗi lần gọi đọc 3.000 token và viết 300. Giả định 3 USD cho một triệu token đọc và 15 USD cho một triệu token viết, vậy là {{goi_ai_thang}} × (0,009 + 0,0045) ≈ {{tien_ai}} USD một tháng. Nhỏ thôi. Con người và vận hành tốn hơn mô hình rất nhiều. Luôn tra giá hiện tại trước khi báo ai con số.')}</p>

<h3>${t('Three options, not one', 'Ba phương án, không phải một')}</h3>
<p>${t('A single offer can only be accepted or refused. Three let the customer choose, and show that you are not selling.', 'Một đề nghị thì chỉ có nhận hoặc từ chối. Ba phương án để khách được chọn, và cho thấy bạn không cố bán hàng.')}</p>
${bang(['', t('A: repair', 'A: sửa gốc'), t('B: assist', 'B: trợ giúp'), t('C: automate', 'C: tự động')], [
    [t('What', 'Làm gì'), t('A sound and a person on duty; six phones; read codes from messages', 'Tiếng chuông và người trực; sáu điện thoại; đọc mã từ lời nhắn'), t('A, plus order facts and a draft reply for the agent', 'A, thêm thông tin đơn và câu nháp cho nhân viên'), t('B, plus a bot that sends alone', 'B, thêm bot tự gửi')],
    [t('Time', 'Thời gian'), t('1–2 weeks', '1–2 tuần'), t('5–6 weeks to build, 2 to measure; ends 11 days before Tet', '5–6 tuần dựng, 2 tuần đo; xong trước Tết 11 ngày'), t('Not before Tet', 'Không kịp trước Tết')],
    [t('Moves which number?', 'Đẩy con số nào?'), t('The wait: {{cho}} min', 'Thời gian chờ: {{cho}} phút'), t('Correct answers; work per ticket; new staff at Tet', 'Trả lời đúng; giờ công một phiếu; người mới dịp Tết'), t('Answers at night', 'Trả lời ban đêm')],
    [t('Risk', 'Rủi ro'), t('Low', 'Thấp'), t('Medium; a person checks', 'Vừa; có người kiểm'), t('High; for {{pct_khong_tl}}% there is no data', 'Cao; {{pct_khong_tl}}% câu hỏi không có dữ liệu')],
    [t('We recommend', 'Đề nghị'), t('Start now', 'Bắt đầu ngay'), t('<strong>Yes, after A</strong>', '<strong>Nên làm, sau A</strong>'), t('Decide in March with real numbers', 'Tháng Ba hãy quyết, bằng số thật')],
  ])}
<p class="ghi-chu">${t('The weeks are estimates for this exercise. Tet 2027 begins on 6 February; the scope is signed on 1 December 2026. What about a tracking link for customers? A good idea for later: nobody knows yet whether Co Trang has such a page, orders without a scan would look empty on it, and codes that count upwards let strangers look up each other’s parcels (lesson 1.4).', 'Số tuần là ước lượng cho bài tập này. Mồng Một Tết 2027 là ngày 6/2; bản phạm vi ký ngày 1/12/2026. Còn việc gửi link tra đơn cho khách? Ý hay, để sau: chưa ai biết Cò Trắng có trang đó không, đơn chưa quét thì khách mở ra cũng trống, và mã tăng dần thì người lạ dò được đơn của nhau (bài 1.4).')}</p>
${bay(t('Trap — precision as decoration.', 'Bẫy — con số lẻ để trang trí.'), t(
    '"The project will save {{tien_le}} VND a month" sounds scientific. With two guessed inputs, "less than one million" is the honest figure. Round until the number is as sure as its weakest input.',
    '"Dự án sẽ tiết kiệm {{tien_le}} đồng một tháng" nghe rất khoa học. Với hai số phỏng đoán ở đầu vào thì "chưa tới một triệu" mới là con số trung thực. Hãy làm tròn cho tới khi nó chắc bằng đúng số yếu nhất đưa vào.'))}
${cauAnh([
    ['On saved hours alone, this project does not pay off.', 'Nếu chỉ tính giờ công tiết kiệm thì dự án này không đáng.', 'Saying the unexpected result', 'Nói ra kết quả không ai chờ'],
    ['This figure is an assumption. Can you help me check it?', 'Con số này là giả định. Anh giúp em kiểm lại được không?', 'Turning a weak number into a shared one', 'Biến con số yếu thành con số chung'],
    ['We recommend option B, and here is why.', 'Bên em đề nghị phương án B, lý do như sau.', 'Closing the comparison', 'Kết phần so sánh'],
  ], en)}
${tap(en, t('which guess matters most?', 'phỏng đoán nào quan trọng nhất?'), 20, `<p>${t('Change one input of <code>gia_tri.py</code> at a time: halve it, then double it. Which input moves the result most? Which one could you check tomorrow for free?', 'Mỗi lần chỉ đổi một số trong <code>gia_tri.py</code>: chia đôi, rồi nhân đôi. Số nào làm kết quả đổi nhiều nhất? Số nào ngày mai kiểm được mà không tốn tiền?')}</p>`,
    t('you can say which question you will ask first, and why.', 'bạn nói được sẽ hỏi câu nào trước, và vì sao.'),
    `<p>${t('All inputs are multiplied, so doubling any of them doubles the result: the formula treats them alike. What differs is how wrong each one may be. The salary is roughly known. The share really saved (0.7) could easily be 0.3, and nobody can check it without a trial. So the first experiment is small: give Linh the order facts for one afternoon and use the stopwatch again.',
      'Mọi số đều nhân với nhau, nên nhân đôi số nào thì kết quả cũng nhân đôi: công thức coi chúng như nhau. Khác ở chỗ mỗi số có thể sai tới đâu. Lương thì biết gần đúng. Còn phần thật sự bớt được (0,7) rất có thể chỉ là 0,3, và không thử thì không ai kiểm được. Vậy thí nghiệm đầu tiên nên nhỏ thôi: đưa sẵn thông tin đơn cho Linh trong một buổi chiều rồi bấm giờ lại.')}</p>`)}
${thuatNgu([
    ['ROI', t('Return on investment: what comes back compared with what it cost', 'Thu về được bao nhiêu so với tiền bỏ ra')], ['Token', t('The piece of text that a language model counts and charges for, often shorter than a word', 'Mẩu chữ mà mô hình ngôn ngữ dùng để đếm và tính tiền, thường ngắn hơn một từ')],
  ], en)}
${tomTat([
    t('Calculate with measured numbers and mark the guesses.', 'Tính bằng số đo được và đánh dấu chỗ phỏng đoán.'),
    t('Revenue is not profit. Compare what is left after costs.', 'Doanh thu không phải lợi nhuận. So phần còn lại sau chi phí.'),
    t('Say which part of the problem the tool does not solve, before the customer finds out.', 'Nói rõ phần nào của vấn đề mà công cụ không giải quyết, trước khi khách tự phát hiện.'),
    t('Offer three options and recommend one.', 'Đưa ba phương án và đề nghị một.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-4-tieu-chi-thanh-cong', t('2.4 what counts as success', '2.4 thế nào là thành công'))}.</p>`,
});
