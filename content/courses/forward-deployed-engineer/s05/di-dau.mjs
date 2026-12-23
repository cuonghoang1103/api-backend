/** 5.1 — Ba câu phải chốt trước khi một chữ nào rời công ty; che trước khi gửi, thay lại sau; mô hình chạy trong nhà. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-1-duoc-gui-di-dau', chuong: 5, so: '5.1',
  en: 'Where may the text go?', vi: 'Lời nhắn được phép gửi đi đâu?',
  moTa: 'Three questions to settle before one word leaves the company, a mask that can be taken off again, and what a model inside the building costs.|||Ba câu phải chốt trước khi một chữ nào rời công ty, cách che mà sau đó gỡ lại được, và giá của một mô hình chạy trong nhà.',
  L: (t, en) => `
<p class="lead">${t(
    'In a tutorial you paste a text into a model and enjoy the answer. Here the text belongs to a shop that trusted Co Trang, which trusted you. Before the first call somebody at the customer has to be able to say where the words go, who can read them, and when they disappear.',
    'Trong bài hướng dẫn, bạn dán một đoạn chữ vào mô hình rồi ngắm câu trả lời. Ở đây, đoạn chữ là của một shop đã tin Cò Trắng, và Cò Trắng đã tin bạn. Trước lời gọi đầu tiên, phải có người bên khách nói được: chữ đi đâu, ai đọc được, và bao giờ biến mất.')}</p>

<h3>${t('The interpreter at the doctor’s', 'Người phiên dịch ở phòng khám')}</h3>
<p>${t('You bring an interpreter to a doctor. She must hear the illness, otherwise she cannot help. She does not need your name, your address or your boss. A good interpreter says so herself: "Tell me only what I have to translate."', 'Bạn nhờ một người phiên dịch đi khám bệnh cùng. Cô phải nghe về cái bệnh, không thì không giúp được. Cô không cần biết tên, địa chỉ hay sếp của bạn. Người phiên dịch giỏi tự nói luôn: "Chị chỉ kể cho em phần cần dịch thôi."')}</p>

<h3>${t('Three questions, answered in writing', 'Ba câu hỏi, trả lời bằng văn bản')}</h3>
${bang([t('Question', 'Câu hỏi'), t('Where you find the answer', 'Tìm câu trả lời ở đâu'), t('Example, read on 23 December 2026', 'Ví dụ, xem ngày 23/12/2026')], [
    [t('Is our text used to train models?', 'Chữ của mình có bị dùng để huấn luyện không?'), t('The terms for the <strong>API</strong>, not for the free chat', 'Điều khoản của <strong>API</strong>, không phải của trang chat miễn phí'), t('OpenAI and Anthropic both say: not by default for API customers (<a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener">OpenAI</a>, <a href="https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" target="_blank" rel="noopener">Anthropic</a>)', 'OpenAI và Anthropic đều ghi: mặc định là không, với khách dùng API (<a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener">OpenAI</a>, <a href="https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" target="_blank" rel="noopener">Anthropic</a>)')],
    [t('How long is it stored?', 'Lưu bao lâu?'), t('The page about retention, including the exceptions', 'Trang nói về thời gian lưu, đọc cả phần ngoại lệ'), t('Both say 30 days as a rule. Exceptions can be much longer: Anthropic says up to 2 years for content flagged as a violation (<a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener">OpenAI</a>, <a href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data" target="_blank" rel="noopener">Anthropic</a>)', 'Cả hai ghi thông thường là 30 ngày. Ngoại lệ có thể dài hơn nhiều: Anthropic ghi tới 2 năm với nội dung bị đánh dấu vi phạm (<a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener">OpenAI</a>, <a href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data" target="_blank" rel="noopener">Anthropic</a>)')],
    [t('In which country is it processed?', 'Xử lý ở nước nào?'), t('The page about data residency. Often it costs extra or needs a contract', 'Trang nói về nơi lưu dữ liệu. Thường phải trả thêm hoặc ký hợp đồng riêng'), t('If the text leaves Vietnam, Vietnamese law has a say. Chapter 11 does that part', 'Chữ ra khỏi Việt Nam thì luật Việt Nam có quy định. Chương 11 làm phần đó')],
  ])}
<p>${t('Terms change. Write the date next to each answer, and let the customer sign the page. Khoa’s signature is not decoration: it is the reason why nobody can later say "we did not know".', 'Điều khoản hay đổi. Ghi ngày cạnh từng câu trả lời, và để khách ký vào trang đó. Chữ ký của anh Khoa không phải cho đẹp: nhờ nó mà sau này không ai nói được "bên anh đâu có biết".')}</p>

<h3>${t('The best protection: do not send it', 'Cách giữ an toàn nhất: đừng gửi')}</h3>
<p>${t('In lesson 2.2 the rules sorted most tickets for nothing. Now they pay a second time: a message that a rule can sort never leaves the building. On 24 November that is {{d_luat}} of {{d_phieu}} messages. For the other {{d_mh}} you remove what the model does not need.', 'Ở bài 2.2, luật đã xếp phần lớn phiếu mà không tốn gì. Giờ nó có lợi thêm lần nữa: lời nhắn nào luật xếp được thì không bao giờ rời công ty. Ngày 24/11, đó là {{d_luat}} trên {{d_phieu}} lời nhắn. Với {{d_mh}} lời nhắn còn lại, bạn bỏ đi những gì mô hình không cần.')}</p>
${ve(t(`flowchart TD
  A[Message] --> B{Can a rule sort it?}
  B -- yes --> C[Stays in the building]
  B -- no --> D[Replace codes, phones, shop names]
  D --> E[Model outside]
  E --> F[Put the real values back, inside]
  D -. table of real values .-> F`, `flowchart TD
  A[Lời nhắn] --> B{Luật xếp được không?}
  B -- được --> C[Ở lại trong công ty]
  B -- không --> D[Thay mã đơn, số điện thoại, tên shop]
  D --> E[Mô hình ở bên ngoài]
  E --> F[Điền lại giá trị thật, ở trong nhà]
  D -. bảng giá trị thật .-> F`))}
<p>${t('<code>che.py</code> from lesson 3.6 made aliases for ever. Here you want something else: numbered blanks that you can fill in again as soon as the answer is back. Save as <code>ra_ngoai.py</code>:', '<code>che.py</code> ở bài 3.6 tạo bí danh dùng mãi. Ở đây bạn cần thứ khác: những chỗ trống có số, điền lại được ngay khi câu trả lời quay về. Lưu thành <code>ra_ngoai.py</code>:')}</p>
${py(CODE['ra_ngoai.py'])}
${bash('python3 ra_ngoai.py')}
${ra(OUT['ra_ngoai.py'])}
${en ? '<p class="ghi-chu">Gửi đi = sent out, Giữ lại = kept inside, Thay lại = filled in again.</p>' : ''}
<p>${t('The order code appears twice, written in two ways, and becomes the same blank. That is important: the model still sees that both places mean one parcel. And "chị Hoa" went through again. You know this limit from lesson 3.6, so write it into the paper that Khoa signs.', 'Mã đơn xuất hiện hai lần, viết hai kiểu, mà ra cùng một chỗ trống. Điều đó quan trọng: mô hình vẫn thấy hai chỗ nói về một đơn. Còn "chị Hoa" thì lại lọt. Bạn đã biết giới hạn này từ bài 3.6, nên hãy ghi nó vào tờ giấy mà anh Khoa ký.')}</p>

<h3>${t('What about a model inside the building?', 'Còn mô hình chạy ngay trong nhà thì sao?')}</h3>
<p>${t('Khoa asks: "Why not run one on our own server? Then nothing leaves." A fair question. Answer it with a table, not with an opinion.', 'Anh Khoa hỏi: "Sao không chạy một cái trên máy chủ mình? Khỏi gửi đi đâu." Câu hỏi hợp lý. Hãy trả lời bằng một cái bảng, đừng bằng ý kiến.')}</p>
${bang(['', t('Provider outside', 'Nhà cung cấp bên ngoài'), t('Open model inside', 'Mô hình mở chạy trong nhà')], [
    [t('Text leaves the company', 'Chữ rời công ty'), t('Yes, masked', 'Có, đã che'), t('No', 'Không')],
    [t('Money per month', 'Tiền mỗi tháng'), t('About {{gh_thang}} VND for Co Trang, calculated in lesson 5.5', 'Chừng {{gh_thang}} đồng với Cò Trắng, tính ở bài 5.5'), t('Assumption: a machine for 60 million over three years, plus electricity: more than 2 million', 'Giả định: máy 60 triệu dùng ba năm, cộng tiền điện: hơn 2 triệu')],
    [t('Who repairs it at night?', 'Đêm hỏng thì ai sửa?'), t('The provider', 'Nhà cung cấp'), t('Khoa', 'Anh Khoa')],
    [t('Quality in Vietnamese without accents', 'Chất lượng với tiếng Việt không dấu'), t('Measure it (5.2)', 'Phải đo (5.2)'), t('Measure it, with the same tickets', 'Phải đo, trên cùng bộ phiếu')],
  ])}
<p>${t('At Co Trang’s size, the money speaks clearly for a provider. A hospital or a bank may decide the other way round, and rightly so: there the first line counts more than the second. Your program should not care. It asks one function, <code>hoi()</code>, and that function knows where the model lives. You build it in the next lesson.', 'Với quy mô của Cò Trắng thì tiền nói rõ: dùng nhà cung cấp. Bệnh viện hay ngân hàng có thể chọn ngược lại, và họ đúng: ở đó dòng đầu nặng hơn dòng hai. Chương trình của bạn không cần bận tâm. Nó chỉ gọi một hàm <code>hoi()</code>, và hàm đó biết mô hình nằm ở đâu. Bài sau bạn sẽ viết nó.')}</p>
${bay(t('Trap — "just for testing" in the free chat.', 'Bẫy — "thử chút thôi" trong trang chat miễn phí.'), t(
    'You want to see quickly whether a model understands the messages, so you paste thirty real ones into a chat website with your private account. The rules for private accounts are different from the API: the text may be kept longer, and in some products it is used for training unless you switch that off. For a quick test use invented messages, or masked ones and a tool the customer has agreed to.',
    'Muốn xem nhanh mô hình có hiểu lời nhắn không, bạn dán ba mươi tin thật vào một trang chat bằng tài khoản riêng. Luật cho tài khoản cá nhân khác với API: chữ có thể bị lưu lâu hơn, và ở vài sản phẩm, nó được dùng để huấn luyện nếu bạn không tự tắt. Muốn thử nhanh thì dùng tin tự bịa, hoặc tin đã che trên công cụ mà khách đã đồng ý.'))}
${chu(t(`What leaves Co Trang, and what does not (page 1 of 1)      3 December 2026

Leaves:      messages that the rules cannot sort (about a quarter), and the
             facts about ONE parcel, when a draft is written
Removed:     order codes, phone numbers, shop names
Not caught:  first names, streets. We accept this / we do not accept this
Goes to:     ____________ (API, not the free chat)
Training:    no, according to the terms of ____________ (date read: ______)
Stored:      ____ days, exceptions: ____________
Stop:        Khoa may block the connection at any time.
                                    Signed: Khoa ____________`, `Thứ gì rời Cò Trắng, thứ gì không (trang 1 trên 1)          3/12/2026

Rời đi:       lời nhắn luật không xếp được (chừng một phần tư), và sự thật
              về MỘT đơn hàng, lúc soạn câu nháp
Đã bỏ:        mã đơn, số điện thoại, tên shop
Không bắt được: tên người, tên đường. Chấp nhận / không chấp nhận
Gửi tới:      ____________ (API, không phải trang chat miễn phí)
Huấn luyện:   không, theo điều khoản của ____________ (ngày xem: ______)
Lưu:          ____ ngày, ngoại lệ: ____________
Dừng:         anh Khoa được chặn kết nối bất cứ lúc nào.
                                    Ký: Khoa ____________`))}
${cl('info', `<p>${t(`More about secrets and personal data in AI applications: ${cs('llm-apps', 'llm-7-4-du-lieu-nguoi-dung', 'user data')} in Building AI Apps with LLMs. How to call an API at all: ${cs('llm-apps', 'llm-0-1-goi-api-dau-tien', 'your first call')}.`, `Thêm về bí mật và dữ liệu người dùng trong ứng dụng AI: bài ${cs('llm-apps', 'llm-7-4-du-lieu-nguoi-dung', 'dữ liệu người dùng')} của khoá Building AI Apps with LLMs. Chưa từng gọi API thì đọc bài ${cs('llm-apps', 'llm-0-1-goi-api-dau-tien', 'lời gọi đầu tiên')}.`)}</p>`)}
${cauAnh([
    ['Only one in four messages leaves the company, and never with a phone number.', 'Cứ bốn tin chỉ một tin rời công ty, và không bao giờ kèm số điện thoại.', 'Khoa asks what is sent', 'Khi anh Khoa hỏi gửi đi những gì'],
    ['These are the terms for the API. The free website has other rules.', 'Đây là điều khoản của API. Trang miễn phí có luật khác.', 'Somebody mentions a news story', 'Khi có người nhắc một vụ trên báo'],
    ['Nothing is sent until this page is signed.', 'Trang này chưa ký thì chưa gửi gì đi cả.', 'You are asked to hurry', 'Khi bị giục làm nhanh'],
  ], en)}
${tap(en, t('fill in the page for the clinic', 'điền trang giấy cho phòng khám'), 25, `<p>${t('The clinic from Lab 2 wants reminders that sound friendly: "Dear Mr An, your check-up is tomorrow at 9." Fill in the page above. What has to leave the building at all?', 'Phòng khám ở Lab 2 muốn tin nhắc nghe thân thiện: "Chào anh An, mai 9 giờ mình có lịch tái khám." Điền trang giấy ở trên. Rốt cuộc có thứ gì phải rời phòng khám không?')}</p>`,
    t('you questioned whether anything has to leave.', 'bạn đã tự hỏi xem có cần gửi gì đi không.'),
    `<p>${t('Nothing. A template with two blanks writes this sentence: name and time. If Lan wants warmer words, a model can write ten versions of the template once, without any patient in it. That is the pattern to look for: use the model at the desk, not in the daily run.', 'Không có gì cả. Một câu mẫu với hai chỗ trống là viết được: tên và giờ. Chị Lan muốn lời ấm hơn thì nhờ mô hình viết mười phiên bản câu mẫu, một lần duy nhất, không có bệnh nhân nào trong đó. Đó là cách nên tìm trước tiên: dùng mô hình lúc chuẩn bị, không dùng trong lượt chạy hằng ngày.')}</p>`)}
${thuatNgu([
    ['API', t('The way programs talk to a model. It has its own terms and prices', 'Cách chương trình nói chuyện với mô hình. Có điều khoản và giá riêng')],
    [t('Retention', 'Retention (thời gian lưu)'), t('How long the provider keeps what you sent', 'Nhà cung cấp giữ thứ bạn gửi trong bao lâu')],
    [t('Open model', 'Open model (mô hình mở)'), t('A model you can download and run on your own machine', 'Mô hình tải về chạy trên máy mình được')],
  ], en)}
${tomTat([
    t('Training, storage, country: answered, dated, signed.', 'Huấn luyện, lưu trữ, quốc gia: có câu trả lời, có ngày, có chữ ký.'),
    t('What a rule can do never leaves the building.', 'Việc gì luật làm được thì chữ không rời công ty.'),
    t('Mask with blanks that you can fill in again.', 'Che bằng chỗ trống mà sau đó điền lại được.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-2-dau-ra-co-cau-truc', t('5.2 seven labels that seven people understand', '5.2 bảy nhãn mà bảy người hiểu giống nhau'))}.</p>`,
});
