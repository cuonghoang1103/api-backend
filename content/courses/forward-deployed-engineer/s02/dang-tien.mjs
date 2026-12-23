/** 2.3 — Có đáng tiền không: tính bằng gia_tri.py (chạy thật), giả định ghi rõ. */
import { bai, bang, bash, bay, cauAnh, cl, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-2-3-dang-tien-khong', chuong: 2, so: '2.3',
  en: 'Is it worth the money?', vi: 'Có đáng tiền không?',
  moTa: 'Work out the value with your own measurements, mark every assumption, and be ready for an answer nobody expected.|||Tính giá trị bằng chính số mình đo, đánh dấu mọi giả định, và sẵn sàng cho một đáp án không ai ngờ.',
  L: (t, en) => `
<p class="lead">${t(
    'An honest calculation on one page protects both sides: the customer from paying too much, and you from building something that will be switched off in spring.',
    'Một phép tính trung thực trên một trang giấy bảo vệ cả hai bên: khách không trả thừa tiền, còn bạn không dựng một thứ mà sang xuân sẽ bị tắt.')}</p>

<h3>${t('The machine that saves ten minutes', 'Cái máy tiết kiệm mười phút')}</h3>
<p>${t('A dishwasher that costs 15 million and saves you ten minutes a day is a fine purchase for some and nonsense for others. It depends on what you do with the ten minutes, and on whether you hate washing dishes. Software is the same: hours are only half of the value.', 'Cái máy rửa chén giá 15 triệu, mỗi ngày đỡ cho bạn mười phút, với người này là đáng, với người kia là vô lý. Còn tuỳ bạn làm gì với mười phút đó, và bạn ghét rửa chén tới đâu. Phần mềm cũng vậy: giờ công mới là một nửa giá trị.')}</p>

<h3>${t('The formula', 'Công thức')}</h3>
<div class="formula">${t('value = how often × time each × share we can help × share we really save × price of an hour', 'giá trị = số lần × thời gian mỗi lần × phần giúp được × phần thật sự bớt được × giá một giờ')}</div>
<p>${t('Four of these five come from Chapter 1. Two inputs below are guesses, and the code says so in capital letters. Save it as <code>gia_tri.py</code>.', 'Phần lớn các số này lấy từ Chương 1. Hai số bên dưới là phỏng đoán, và đoạn code ghi rõ điều đó bằng chữ in hoa. Lưu thành <code>gia_tri.py</code>.')}</p>
${py(CODE['gia_tri.py'])}
${bash('python3 gia_tri.py')}
${ra(OUT['gia_tri.py'])}
${en ? '<p class="ghi-chu">The output: tickets about orders per day · hours of work per day now · hours saved per day · worth per month, in million VND · at Tet with three times the tickets.</p>' : ''}
<p>${t(
    '<strong>1.1 million VND a month.</strong> Dung is ready to spend up to 30 million. If saved hours were the whole story, you would have to tell him: do not build this. Many projects skip the calculation because they are afraid of exactly this moment.',
    '<strong>1,1 triệu đồng một tháng.</strong> Anh Dũng sẵn sàng chi tới 30 triệu. Nếu giá trị chỉ nằm ở giờ công, bạn sẽ phải nói với anh: đừng làm. Nhiều dự án bỏ qua phép tính này chính vì sợ khoảnh khắc đó.')}</p>

<h3>${t('Look for the other half', 'Tìm nửa còn lại')}</h3>
<p>${t('Go back to the interviews and ask: what hurts that is not hours?', 'Quay lại các cuộc phỏng vấn và hỏi: điều gì làm họ đau mà không phải giờ công?')}</p>
${bang([t('Who', 'Ai'), t('What they said', 'Đã nói gì'), t('What it is worth', 'Đáng giá bao nhiêu')], [
    [t('Dung', 'Anh Dũng'), t('A shop with 40 parcels a day threatened to leave', 'Một shop gửi 40 đơn một ngày doạ chuyển đi'), t('40 × 26 days × fee per parcel. With an <em>assumed</em> fee of 20,000 VND: about 21 million a month, for one shop', '40 × 26 ngày × phí mỗi đơn. Nếu <em>giả định</em> phí 20 nghìn: chừng 21 triệu một tháng, chỉ riêng một shop')],
    [t('Dung', 'Anh Dũng'), t('Five temporary staff last Tet', 'Tết năm ngoái thuê năm bạn thời vụ'), t('Ask him what that cost', 'Hỏi anh đã tốn bao nhiêu')],
    [t('Vy', 'Chị Vy'), t('She learns about delays from her own customers', 'Chị biết đơn trễ từ chính khách của chị'), t('Reputation; hard to count, easy to lose', 'Uy tín; khó đếm mà dễ mất')],
  ])}
<p>${t(
    'So the real case is speed and trust: customers wait 36.7 minutes, and one lost shop costs about as much as twenty months of saved hours. <strong>This changes what you build.</strong> The goal is no longer "fewer agent hours". It is "a correct first answer within minutes, also at Tet".',
    'Vậy lý do thật là tốc độ và lòng tin: khách chờ 36,7 phút, và mất một shop tốn ngang gần hai mươi tháng giờ công tiết kiệm được. <strong>Điều này đổi luôn thứ bạn sẽ dựng.</strong> Mục tiêu không còn là "bớt giờ của nhân viên". Mục tiêu là "có câu trả lời đúng trong vài phút, kể cả dịp Tết".')}</p>
${cl('warn', `<p>${t(
    '<strong>Do not stop at a pleasant number.</strong> 21 million rests on a fee you invented and on a threat that may have been a bad mood. Ask Dung for the fee and for how many shops left last quarter. Write "assumed" next to the figure until he answers.',
    '<strong>Đừng dừng lại ở con số dễ chịu.</strong> 21 triệu dựa trên mức phí bạn tự đặt ra, và một lời doạ có khi chỉ do bực mình. Hãy hỏi anh Dũng mức phí thật, và quý trước có bao nhiêu shop bỏ đi. Khi chưa có câu trả lời, ghi chữ "giả định" cạnh con số.')}</p>`)}

<h3>${t('And the costs', 'Còn chi phí')}</h3>
${bang([t('Cost', 'Khoản'), t('How to estimate', 'Ước lượng thế nào'), t('Often forgotten', 'Hay bị quên')], [
    [t('Building', 'Dựng'), t('Days × your daily rate', 'Số ngày × giá một ngày của bạn'), t('Waiting for access', 'Thời gian chờ cấp quyền')],
    [t('AI calls', 'Tiền gọi AI'), t('Tickets × tokens × price on the provider’s page', 'Số phiếu × số token × giá trên trang của nhà cung cấp'), t('Tests and retries call it too', 'Lúc thử và gọi lại cũng tốn')],
    [t('Running', 'Vận hành'), t('Server, monitoring, somebody who answers', 'Máy chủ, giám sát, người trực'), t('Who gets the call on Tet morning?', 'Sáng mồng Một ai nghe máy?')],
    [t('People', 'Con người'), t('Training, checking drafts', 'Đào tạo, đọc câu nháp'), t('The first weeks are slower, not faster', 'Mấy tuần đầu chậm hơn chứ không nhanh hơn')],
  ])}
<p>${t('An example for the AI calls, with made-up round prices: 27 tickets × 26 days = 702 a month. Each call reads 3,000 tokens and writes 300. At an assumed 3 USD per million tokens read and 15 USD per million written, that is 702 × (0.009 + 0.0045) ≈ 9.5 USD a month. Small. The people and the running cost far more than the model. Always look up today’s price before you quote one.', 'Ví dụ tiền gọi AI, với mức giá tròn tự đặt: 27 phiếu × 26 ngày = 702 phiếu một tháng. Mỗi lần gọi đọc 3.000 token và viết 300. Giả định 3 USD cho một triệu token đọc và 15 USD cho một triệu token viết, vậy là 702 × (0,009 + 0,0045) ≈ 9,5 USD một tháng. Nhỏ thôi. Con người và vận hành tốn hơn mô hình rất nhiều. Luôn tra giá hiện tại trước khi báo ai con số.')}</p>

<h3>${t('Three options, not one', 'Ba phương án, không phải một')}</h3>
<p>${t('A single offer can only be accepted or refused. Three let the customer choose, and show that you are not selling.', 'Một đề nghị thì chỉ có nhận hoặc từ chối. Ba phương án để khách được chọn, và cho thấy bạn không cố bán hàng.')}</p>
${bang(['', t('A: repair', 'A: sửa gốc'), t('B: assist', 'B: trợ giúp'), t('C: automate', 'C: tự động')], [
    [t('What', 'Làm gì'), t('Six phones; read codes from messages; tracking link in the first reply', 'Sáu điện thoại; đọc mã từ lời nhắn; gửi link tra đơn ở tin đầu'), t('A, plus order facts and a draft reply for the agent', 'A, thêm thông tin đơn và câu nháp cho nhân viên'), t('B, plus a bot that sends alone', 'B, thêm bot tự gửi')],
    [t('Time', 'Thời gian'), t('1–2 weeks', '1–2 tuần'), t('5–6 weeks, before Tet', '5–6 tuần, kịp trước Tết'), t('Not before Tet', 'Không kịp trước Tết')],
    [t('Risk', 'Rủi ro'), t('Low', 'Thấp'), t('Medium; a person checks', 'Vừa; có người kiểm'), t('High; half of the answers have no data', 'Cao; một nửa câu trả lời không có dữ liệu')],
    [t('We recommend', 'Đề nghị'), t('Start now', 'Bắt đầu ngay'), t('<strong>Yes, after A</strong>', '<strong>Nên làm, sau A</strong>'), t('Decide in March with real numbers', 'Tháng Ba hãy quyết, bằng số thật')],
  ])}
<p class="ghi-chu">${t('The weeks are estimates for this exercise.', 'Số tuần là ước lượng cho bài tập này.')}</p>
${bay(t('Trap — precision as decoration.', 'Bẫy — con số lẻ để trang trí.'), t(
    '"The project will save 1,109,062 VND a month" sounds scientific. With two guessed inputs, "about one million" is the honest figure. Round until the number is as sure as its weakest input.',
    '"Dự án sẽ tiết kiệm 1.109.062 đồng một tháng" nghe rất khoa học. Với hai số phỏng đoán ở đầu vào thì "chừng một triệu" mới là con số trung thực. Hãy làm tròn cho tới khi nó chắc bằng đúng số yếu nhất đưa vào.'))}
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
    t('If saved hours do not justify it, look for speed, trust and peaks. If those do not either, say so.', 'Giờ công không đủ bù thì xét tốc độ, lòng tin và mùa cao điểm. Vẫn không đủ thì nói thẳng.'),
    t('Offer three options and recommend one.', 'Đưa ba phương án và đề nghị một.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-2-4-tieu-chi-thanh-cong', t('2.4 what counts as success', '2.4 thế nào là thành công'))}.</p>`,
});
