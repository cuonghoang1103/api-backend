/** 5.5 — Từ token tới đồng mỗi phiếu; Tết; hạn mức ngày anh Dũng tự chỉnh; tiền thật nằm ở con người. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-5-chi-phi-do-tre', chuong: 5, so: '5.5',
  en: 'A bill you can explain to Dung', vi: 'Hoá đơn giải thích được cho anh Dũng',
  moTa: 'From tokens to dong per ticket with measured numbers, a daily limit that Dung changes himself, and the costs that are not on the provider’s bill.|||Từ token ra tiền cho một phiếu bằng số đo thật, hạn mức ngày mà anh Dũng tự chỉnh, và những khoản không nằm trên hoá đơn của nhà cung cấp.',
  L: (t, en) => `
<p class="lead">${t(
    'Price lists say "2 dollars per million tokens". Dung asks: "And how much is that for one customer?" If you cannot answer in dong, he hears only that you do not know.',
    'Bảng giá ghi "2 đô la cho một triệu token". Anh Dũng hỏi: "Vậy một khách hết bao nhiêu?" Không trả lời được bằng đồng thì anh chỉ nghe ra một điều: bạn không biết.')}</p>

<h3>${t('Petrol for one delivery', 'Tiền xăng cho một chuyến giao')}</h3>
<p>${t('No driver thinks in litres per year. He knows: this trip costs about 9,000 dong of petrol. With that number he can say whether a parcel is worth it. Your unit is the ticket.', 'Không tài xế nào nghĩ theo lít xăng một năm. Anh biết: chuyến này tốn chừng 9.000 đồng tiền xăng. Có con số đó, anh nói được chở đơn này có đáng không. Đơn vị của bạn là một phiếu.')}</p>

<h3>${t('Measure, then multiply', 'Đo, rồi nhân')}</h3>
<p>${t('Every answer from a provider tells you how many tokens went in and came out. The recorded answers have these numbers, too. The prices come from the provider’s page, with the date on which you read them. Save this as <code>gia-mo-hinh.csv</code>:', 'Câu trả lời nào của nhà cung cấp cũng cho biết bao nhiêu token vào, bao nhiêu token ra. Các câu ghi sẵn cũng có những con số này. Giá thì lấy ở trang của nhà cung cấp, kèm ngày bạn xem. Lưu thành <code>gia-mo-hinh.csv</code>:')}</p>
${chu(CODE['gia-mo-hinh.csv'])}
<p>${t('And this as <code>tinh_tien.py</code>. Every assumption stands at the top where Dung can point at it:', 'Và đoạn này thành <code>tinh_tien.py</code>. Mọi giả định nằm ở trên cùng, để anh Dũng chỉ tay vào được:')}</p>
${py(CODE['tinh_tien.py'])}
${bash('python3 tinh_tien.py')}
${ra(OUT['tinh_tien.py'])}
${en ? '<p class="ghi-chu">For each model: VND for one label, VND for one draft; then per day, per month, and for the Tet month with three times the tickets.</p>' : ''}
<p>${t('About {{gh_thang}} dong a month with the small model. In the offer of lesson 2.5 you had planned 0.3 million a month for the calls. Even the larger model in the Tet month, {{gs_tet}} dong, fits into that. Say it plainly: <strong>at this size the AI bill is not a problem, and saving on it is not an achievement.</strong> The expensive items are elsewhere:', 'Chừng {{gh_thang}} đồng mỗi tháng với mô hình nhỏ. Trong bảng giá ở bài 2.5, bạn đã tính 0,3 triệu một tháng cho phần gọi AI. Ngay cả mô hình lớn hơn trong tháng Tết, {{gs_tet}} đồng, vẫn nằm trong số đó. Hãy nói thẳng: <strong>ở quy mô này, hoá đơn AI không phải là vấn đề, và tiết kiệm được nó cũng chẳng phải thành tích.</strong> Khoản đắt nằm ở chỗ khác:')}</p>
${bang([t('What costs money', 'Thứ tốn tiền'), t('Size', 'Cỡ bao nhiêu'), t('Who notices', 'Ai thấy')], [
    [t('The calls to the model', 'Gọi mô hình'), t('A few thousand to {{gs_tet}} dong a month', 'Vài nghìn tới {{gs_tet}} đồng một tháng'), t('Everybody, because it is on a bill', 'Ai cũng thấy, vì có hoá đơn')],
    [t('A driver call that a draft promised for nothing', 'Cuộc gọi tài xế mà câu nháp hứa thừa'), t('Minutes of Linh’s day, every time', 'Mỗi lần mất mấy phút của Linh'), t('Only somebody who sits next to Linh', 'Chỉ người ngồi cạnh Linh mới thấy')],
    [t('A wrong draft that was sent', 'Một câu sai đã gửi đi'), t('Perhaps a customer', 'Có khi mất một khách'), t('Vy', 'Chị Vy')],
    [t('Half an hour with Hanh every week', 'Nửa tiếng mỗi tuần của chị Hạnh'), t('Real working time', 'Giờ công thật'), t('Hanh', 'Chị Hạnh')],
  ])}
<p>${t('Why does the larger model cost {{g_lan}} times as much per month and not 20 times, as the price list suggests? Because in our recording the small one wrote more: it "thought" longer before it answered, and thinking is paid as output. Prices per token cannot be compared without counting the tokens on your own task.', 'Vì sao mô hình lớn hơn chỉ đắt gấp {{g_lan}} lần mỗi tháng, chứ không phải 20 lần như bảng giá? Vì trong lần ghi này, mô hình nhỏ viết nhiều hơn: nó "nghĩ" lâu hơn rồi mới trả lời, và phần nghĩ cũng tính tiền như phần viết ra. Giá mỗi token không so được với nhau nếu chưa đếm token trên chính việc của mình.')}</p>

<h3>${t('A limit that Dung can change himself', 'Hạn mức anh Dũng tự chỉnh được')}</h3>
<p>${t('The danger is not the normal day. It is the night on which a loop with a bug asks the model 200,000 times. So before each call the program asks for permission to spend. Save as <code>han_muc.py</code>:', 'Nguy hiểm không nằm ở ngày bình thường. Nó nằm ở cái đêm mà một vòng lặp bị lỗi hỏi mô hình 200.000 lần. Vì vậy trước mỗi lần gọi, chương trình phải xin phép tiêu tiền. Lưu thành <code>han_muc.py</code>:')}</p>
${py(CODE['han_muc.py'])}
${bash('python3 han_muc.py')}
${ra(OUT['han_muc.py'])}
${en ? '<p class="ghi-chu">"Stopped after {{hm_lan}} questions: 1000 of 1000 dong used today. Next morning: allowed again."</p>' : ''}
<p>${t('Now connect it to the only door. Look at <code>hoi()</code> in <code>mo_hinh.py</code> again: in live mode it calls <code>han_muc.xin(12, …)</code> before every question, 12 dong being the measured price of a draft, rounded up. (For the larger model set <code>LLM_DONG_MOI_LAN=130</code>.) Because there is only one door, no program can forget to ask. And each single answer has a ceiling, <code>max_completion_tokens</code>, so that one endless answer cannot eat the day. Create the real file yourself:', 'Giờ nối nó vào cửa duy nhất. Xem lại hàm <code>hoi()</code> trong <code>mo_hinh.py</code>: ở chế độ thật, nó gọi <code>han_muc.xin(12, …)</code> trước mỗi câu hỏi, 12 đồng là giá đo được của một câu nháp, làm tròn lên. (Dùng mô hình lớn thì đặt <code>LLM_DONG_MOI_LAN=130</code>.) Vì chỉ có một cửa nên không chương trình nào quên xin phép được. Mỗi câu trả lời cũng có trần riêng, <code>max_completion_tokens</code>, để một câu dài vô tận không ăn hết cả ngày. Bạn tự tạo tệp thật:')}</p>
${chu('han-muc.json\n{"dong_moi_ngay": 1000, "ai_dat": "anh Dũng", "ngay_dat": "2026-12-05"}')}
<p>${t('No file, no money: the program then refuses to ask at all. 1,000 dong a day is enough for {{hm_goi}} questions, about twice a normal day with {{ngay_hoi}}. Enough for a bad Monday, too little for a disaster. The number stands in a file with a name and a date, not in the code. Before Tet, when the need triples, Dung raises it himself without calling you. And when the limit is reached, nothing breaks. The drafts pause, the facts stay on the screen. Set a second limit at the provider as well, in case your own program is the thing that is broken.', 'Không có tệp thì không có tiền: chương trình sẽ không hỏi câu nào. 1.000 đồng một ngày đủ cho {{hm_goi}} câu hỏi, chừng gấp đôi một ngày bình thường có {{ngay_hoi}} câu. Đủ cho một thứ Hai tồi tệ, không đủ cho một tai nạn. Con số nằm trong một tệp có tên người và ngày đặt, không nằm trong code. Trước Tết nhu cầu gấp ba, anh Dũng tự nâng lên, khỏi gọi bạn. Chạm hạn mức thì không có gì hỏng. Câu nháp tạm nghỉ, sự thật vẫn hiện trên màn hình. Hãy đặt thêm một hạn mức nữa ở phía nhà cung cấp, phòng khi chính chương trình của bạn là thứ bị hỏng.')}</p>

<h3>${t('And waiting?', 'Còn chuyện phải chờ?')}</h3>
<p>${t('The slowest label in our recording took 4.4 seconds. If Linh opens a ticket and then waits for that, she has lost more than typing would cost her. So prepare the draft when the message arrives, not when it is opened. It has {{phut_cho_mo}} minutes on average until somebody looks at it. Latency that nobody waits for costs nothing.', 'Trong lần ghi này, câu chậm nhất mất 4,4 giây mới có nhãn. Nếu Linh mở phiếu rồi mới ngồi chờ, bạn ấy mất nhiều hơn là tự gõ. Vì vậy hãy soạn nháp lúc tin tới, không phải lúc phiếu được mở. Trung bình còn {{phut_cho_mo}} phút nữa mới có người xem. Sự chậm mà không ai phải chờ thì chẳng tốn gì.')}</p>
${bay(t('Trap — the average hides one ticket.', 'Bẫy — con số trung bình giấu một phiếu.'), t(
    'A shop pastes a chat of 40 pages into one message. That ticket costs as much as a hundred others, and it may even be too long for the model. Price lists have steps, too: the price of the small model above holds for up to 100,000 tokens per question, beyond that it is five times as high. Cut messages at a sensible length, tell the agent that you did, and look at the most expensive ticket of the week, not only at the average.',
    'Có shop dán cả đoạn chat 40 trang vào một tin nhắn. Phiếu đó tốn bằng cả trăm phiếu khác, có khi còn quá dài với mô hình. Bảng giá cũng có bậc: giá mô hình nhỏ ở trên tính cho lời hỏi tới 100.000 token, dài hơn thì đắt gấp năm. Hãy cắt lời nhắn ở một độ dài hợp lý, báo cho nhân viên biết là đã cắt, và mỗi tuần nhìn vào phiếu đắt nhất, đừng chỉ nhìn số trung bình.'))}
${chu(t(`To Dung: what the AI costs (measured on 24 November, prices of 23 December)

One label                       about {{gh_nhan}} dong
One draft                       about {{gh_nhap}} dong
A normal month                  about {{gh_thang}} dong
The month before Tet, x3        about {{gh_tet}} dong
Hard limit                      1,000 dong a day, in the file han-muc.json, yours

If the price doubled tomorrow, nothing would change for you.
What does cost you something: half an hour of Hanh's time a week. Please keep it free.`, `Gửi anh Dũng: AI tốn bao nhiêu (đo trên ngày 24/11, giá ngày 23/12)

Một nhãn                        chừng {{gh_nhan}} đồng
Một câu nháp                    chừng {{gh_nhap}} đồng
Một tháng bình thường           chừng {{gh_thang}} đồng
Tháng trước Tết, gấp ba         chừng {{gh_tet}} đồng
Hạn mức cứng                    1.000 đồng một ngày, trong tệp han-muc.json, của anh

Mai giá có tăng gấp đôi thì với anh cũng chẳng khác gì.
Thứ thật sự tốn: mỗi tuần nửa tiếng của chị Hạnh. Nhờ anh giữ giờ đó cho chị.`))}
${cl('info', `<p>${t(`<strong>Foundations:</strong> what a token is, and why Vietnamese needs more of them, is in ${cs('llm-apps', 'llm-6-1-token-la-gi', 'tokens')}; ways to spend less are in ${cs('llm-apps', 'llm-6-4-chon-model-theo-viec', 'choosing a model per task')}. The token numbers here were measured through a command-line tool; its own share was subtracted.`, `<strong>Phần nền:</strong> token là gì, vì sao tiếng Việt tốn nhiều token hơn thì ở bài ${cs('llm-apps', 'llm-6-1-token-la-gi', 'token')}; cách tiêu ít hơn thì ở bài ${cs('llm-apps', 'llm-6-4-chon-model-theo-viec', 'chọn model theo việc')}. Số token ở đây đo qua một công cụ dòng lệnh, đã trừ phần riêng của công cụ đó.`)}</p>`)}
${cauAnh([
    ['One ticket costs less than 20 dong. The limit is 1,000 a day.', 'Một phiếu chưa tới 20 đồng. Hạn mức là 1.000 đồng một ngày.', 'Dung asks for the price', 'Khi anh Dũng hỏi giá'],
    ['When the limit is reached, the drafts pause. Everything else keeps working.', 'Chạm hạn mức thì câu nháp tạm nghỉ. Mọi thứ khác vẫn chạy.', 'Somebody fears that it stops', 'Khi có người sợ nó ngừng'],
    ['The model is cheap. Wrong answers are not.', 'Mô hình thì rẻ. Câu trả lời sai mới đắt.', 'Somebody wants the cheapest model', 'Khi có người đòi mô hình rẻ nhất'],
  ], en)}
${tap(en, t('the bill for a hundred times the size', 'hoá đơn khi lớn gấp trăm'), 20, `<p>${t('A larger delivery company has 5,400 tickets a day, no rules yet, and wants everything to go through the larger model. Change the assumptions in <code>tinh_tien.py</code> and calculate its month. Which single change would save them the most?', 'Một công ty giao hàng lớn hơn có 5.400 phiếu mỗi ngày, chưa có luật nào, và muốn mọi thứ đi qua mô hình lớn. Đổi các giả định trong <code>tinh_tien.py</code> rồi tính một tháng của họ. Thay đổi duy nhất nào tiết kiệm được nhiều nhất?')}</p>`,
    t('you compared at least two savings in dong.', 'bạn đã so ít nhất hai cách tiết kiệm, tính bằng đồng.'),
    `<p>${t('Everything labelled by the model means a share of 1 instead of a quarter. Labels: 5,400 × {{gs_nhan}} dong × 26 days is about 7 million, drafts about as much again. The small model saves more than nine tenths of both. Rules save about three quarters of the labels and are also faster. But measure the quality first: at this size one percent more mistakes means 54 more wrong tickets a day.', 'Mọi phiếu đều nhờ mô hình gán nhãn thì tỷ lệ là 1 thay vì một phần tư. Nhãn: 5.400 × {{gs_nhan}} đồng × 26 ngày, chừng 7 triệu, câu nháp thêm chừng đó nữa. Mô hình nhỏ bớt được hơn chín phần mười của cả hai. Luật bớt được chừng ba phần tư phần nhãn, lại nhanh hơn. Nhưng phải đo chất lượng trước: ở cỡ này, sai thêm một phần trăm là mỗi ngày thêm 54 phiếu sai.')}</p>`)}
${thuatNgu([
    ['Token', t('A piece of text, often part of a word. Models are paid per token', 'Một mẩu chữ, thường là một phần của từ. Mô hình tính tiền theo token')],
    [t('Latency', 'Latency (độ trễ)'), t('Time between the question and the answer', 'Thời gian từ lúc hỏi tới lúc có câu trả lời')],
    [t('Hard limit', 'Hard limit (hạn mức cứng)'), t('Reached means stop, without discussion', 'Chạm tới là dừng, không bàn cãi')],
  ], en)}
${tomTat([
    t('Dong per ticket, measured, with a date next to the price.', 'Đồng cho một phiếu, đo thật, có ngày bên cạnh giá.'),
    t('The limit protects you from bugs, and the customer holds the key.', 'Hạn mức che bạn khỏi lỗi, và khách giữ chìa.'),
    t('The largest costs are not on the provider’s bill.', 'Khoản tốn nhất không nằm trên hoá đơn của nhà cung cấp.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-6-doi-nha-cung-cap', t('5.6 when the provider is down or changes', '5.6 khi nhà cung cấp sập hoặc thay đổi'))}.</p>`,
});
