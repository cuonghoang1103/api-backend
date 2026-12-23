/** 12.1 — Vòng phỏng vấn FDE. Tin tuyển và hai bài hướng dẫn mở đọc 23/12/2026. Không công ty Việt Nam nào trong bốn tin ghi quy trình phỏng vấn. */
import { bai, bang, bay, cauAnh, chu, cl, cs, fd, ng, tap, thuatNgu, tomTat } from '../_chung.mjs';

const VMAP = 'https://freehire.me/jobs/forward-deployed-engineer-fde-vietmap-7risfqrh';
const ROCK = 'https://vn.joboko.com/viec-lam-forward-deployed-engineer-fde-xvi6842483';
const HEAL = 'https://vn.joboko.com/viec-lam-forward-deployed-engineer-fde-ai-operation-engineer-xvi6854061';
const GREEN = 'https://vn.joboko.com/viec-lam-ai-engineer-forward-deployed-xvi6688826';
const PLT = 'https://jobs.lever.co/palantir/7ea66860-ae93-4139-9388-b7284cb33f37';
const OAI = 'https://openai.com/careers/forward-deployed-engineer-(fde)-sf-san-francisco/';
const ACED = 'https://www.aced.io/blog/forward-deployed-engineer-interview-the-definitive-2026-guide-fde';
const ACEDP = 'https://www.aced.io/guides/palantir-forward-deployed-engineer-interview';
const PLTQ = 'https://www.palantir.com/careers/getting-hired/navigating-open-ended-questions/';
const DG = 'https://www.designgurus.io/answers/detail/what-is-the-forward-deployed-engineer-interview-process-like-round-by-round';

export default bai({
  slug: 'fde-12-1-vong-phong-van', chuong: 12, so: '12.1',
  en: 'What an FDE interview looks like', vi: 'Một buổi phỏng vấn FDE trông ra sao',
  moTa: 'Four Vietnamese ads and two from America side by side, three rounds that are typical of this job, and questions that you ask them.|||Bốn tin tuyển ở Việt Nam và hai tin ở Mỹ đặt cạnh nhau, ba vòng đặc trưng của nghề, và những câu bạn hỏi lại họ.',
  L: (t, en) => `
<p class="lead">${t(
    'You have finished a project for Co Trang. Nobody will hire you for that. They hire you because, in one hour, a stranger comes to believe that you would do the same for <em>their</em> customer. This chapter practises that hour.',
    'Bạn đã làm xong một dự án cho Cò Trắng. Không ai tuyển bạn vì điều đó. Họ tuyển vì trong một giờ, một người lạ tin được rằng bạn sẽ làm như vậy cho khách của <em>họ</em>. Chương này tập đúng một giờ đó.')}</p>

<h3>${t('A trial shift', 'Buổi làm thử')}</h3>
<p>${t('A restaurant looks for a cook. It does not ask for the definition of an omelette. It says: "Here is the kitchen, here are eggs, there are guests at table four, and one of them is in a bad mood." FDE interviews are more like a trial shift than like an exam. Whoever has only learned definitions stands there with an egg in the hand.', 'Quán ăn tìm người nấu bếp. Họ không hỏi định nghĩa món trứng chiên. Họ nói: "Bếp đây, trứng đây, bàn số bốn đang có khách, và có một ông đang bực." Phỏng vấn FDE giống buổi làm thử hơn là giống bài thi. Ai chỉ học thuộc định nghĩa thì sẽ đứng đó, tay cầm quả trứng.')}</p>

<h3>${t('Six ads next to each other', 'Sáu tin đặt cạnh nhau')}</h3>
<p>${t('All read on 23 December 2026. Three of the four Vietnamese ones no longer took applications on that day; they still show what is asked for.', 'Đọc cả sáu ngày 23/12/2026. Ba trong bốn tin Việt Nam hôm đó đã ngừng nhận hồ sơ, nhưng vẫn cho thấy người ta đòi gì.')}</p>
${bang([t('Company', 'Công ty'), t('Experience', 'Kinh nghiệm'), t('What is special', 'Có gì riêng'), t('Status', 'Tình trạng')], [
    [ng(VMAP, 'Vietmap') + t(', maps, HCMC', ', bản đồ, TP.HCM'), t('No number of years. A project with real users and a measured result', 'Không ghi số năm. Một dự án có người dùng thật và kết quả đo được'), t('Works for its own departments: accounting, HR, logistics', 'Làm cho chính các phòng của họ: kế toán, nhân sự, hậu cần'), t('open', 'đang mở')],
    [ng(ROCK, 'Rockship') + t(', software, HCMC', ', phần mềm, TP.HCM'), t('from 1 year', 'từ 1 năm'), t('Sits full time at a steel manufacturer. Working English', 'Ngồi hẳn ở một nhà sản xuất thép. Tiếng Anh làm việc được'), t('closed', 'đã đóng')],
    [ng(HEAL, 'Healthy Care Vietnam') + t(', online trade, HCMC', ', bán hàng online, TP.HCM'), t('2–3 years', '2–3 năm'), t('Internal tools for sales, marketing, HR, finance; trains the teams', 'Công cụ nội bộ cho bán hàng, marketing, nhân sự, tài chính; dạy lại các nhóm'), t('closed', 'đã đóng')],
    [ng(GREEN, 'GreenNode') + t(', cloud (VNG group)', ', cloud (nhóm VNG)'), t('3–5 years, 2 of them with AI', '3–5 năm, có 2 năm làm AI'), t('Workshops, acceptance, runbooks at big customers. Fluent English', 'Workshop, nghiệm thu, sổ tay vận hành ở khách lớn. Tiếng Anh thành thạo'), t('closed', 'đã đóng')],
    [ng(PLT, 'Palantir') + ', Chicago', t('from 1 year after university', 'từ 1 năm sau khi ra trường'), t('Travel up to 25%', 'Đi lại tới 25%'), t('open', 'đang mở')],
    [ng(OAI, 'OpenAI') + ', San Francisco', t('5 years or more', 'từ 5 năm'), t('Travel up to 50%', 'Đi lại tới 50%'), t('open', 'đang mở')],
  ])}
<p>${t('What does this mean for a student? Today one door is realistic: Vietmap, the one without years. Rockship’s (from one year on) is closed, but it is the kind to watch for: next time you will be ready. For the others you now know what is missing. And look at the third column: three of the four Vietnamese jobs sit in accounting, HR, sales or a factory hall. That is why the cases of lesson 12.2 come from there.', 'Với một sinh viên thì điều này nghĩa là sao? Hôm nay chỉ còn một cánh thực tế: Vietmap, tin không ghi số năm. Tin của Rockship (từ một năm) đã đóng, nhưng là loại tin nên canh: lần sau họ tuyển thì bạn đã sẵn sàng. Với các cánh còn lại, giờ bạn biết mình thiếu gì. Và nhìn cột thứ ba: ba trong bốn việc ở Việt Nam nằm ở phòng kế toán, nhân sự, bán hàng, hoặc trong xưởng. Vì vậy các đề ở bài 12.2 lấy từ đó.')}</p>

<h3>${t('Three rounds that are typical of this job', 'Ba vòng đặc trưng của nghề này')}</h3>
<p>${t(`None of the six ads describes its interviews. The table comes from two preparation guides (${ng(ACED, 'Aced')}, ${ng(DG, 'Design Gurus')}, read on 23 December 2026). They sell courses and preparation, they are not the companies, and they speak mainly of American firms.`, `Cả sáu tin đều không ghi sẽ phỏng vấn thế nào. Bảng dưới lấy từ hai bài hướng dẫn luyện thi (${ng(ACED, 'Aced')}, ${ng(DG, 'Design Gurus')}, xem 23/12/2026). Họ bán khoá học, họ không phải các công ty đó, và chủ yếu nói về hãng Mỹ.`)}</p>
${bang([t('Round', 'Vòng'), t('Usual length', 'Thường dài'), t('What they look at', 'Họ nhìn gì'), t('Practise in', 'Tập ở')], [
    [t('Call with a recruiter', 'Gọi với người tuyển dụng'), t('30 minutes', '30 phút'), t('Why this job and not ordinary programming?', 'Sao lại nghề này, không phải lập trình bình thường?'), t('below', 'bên dưới')],
    [t('Coding', 'Viết mã'), t('60 minutes', '60 phút'), t('Small, practical, messy input; often a requirement changes', 'Nhỏ, thực tế, dữ liệu bẩn; hay đổi yêu cầu giữa chừng'), '12.4'],
    [t('<strong>Decomposition</strong>', '<strong>Phân rã</strong>'), t('45–60 minutes', '45–60 phút'), t('A vague problem. Do you ask before you solve?', 'Một bài toán mơ hồ. Bạn có hỏi trước khi giải không?'), '12.2'],
    [t('<strong>Task at home</strong> (some firms)', '<strong>Bài làm ở nhà</strong> (một số hãng)'), t('one guide: 4–8 hours of work; the other: several days to a week', 'một bài ghi 4–8 giờ làm; bài kia ghi vài ngày tới một tuần'), t('Does it run, and could the customer read it?', 'Có chạy không, và khách đọc có hiểu không?'), '12.3'],
    [t('<strong>The interviewer plays the customer</strong>', '<strong>Người phỏng vấn đóng vai khách</strong>'), t('45 minutes', '45 phút'), t('Bad news, pressure, saying no', 'Báo tin xấu, bị ép, nói không'), '12.4'],
    [t('Your own projects', 'Dự án của bạn'), t('45–60 minutes', '45–60 phút'), t('What did <em>you</em> decide, and who used it?', 'Chính <em>bạn</em> đã quyết gì, và ai dùng?'), '12.5'],
  ])}
<p>${t(`One firm speaks for itself. Palantir has a page about open questions, and its advice fits every firm in the table: weigh the alternatives, but arrive at something concrete. In their words: "Deliver a functioning idea first, then expand it afterwards." And to prepare: "Build an app that solves a problem in your personal life." (${ng(PLTQ, 'Palantir, read on 24 December 2026')})`, `Có một hãng tự nói về mình. Palantir có một trang riêng về câu hỏi mở, và lời khuyên ở đó hợp với mọi công ty trong bảng: cân nhắc các cách khác nhau, nhưng phải đi tới một cách cụ thể. Nguyên văn: "Deliver a functioning idea first, then expand it afterwards", tức là đưa ra một ý chạy được trước, rồi hãy mở rộng. Còn để chuẩn bị: "Build an app that solves a problem in your personal life", hãy làm một ứng dụng giải quyết chuyện có thật trong đời bạn. (${ng(PLTQ, 'Palantir, xem ngày 24/12/2026')})`)}</p>
<p>${t(`On AI, one guide on Palantir reports a rule that surprises many: no help from an AI in any round (${ng(ACEDP, 'Aced on Palantir')}). Another firm may want to see how you work with one. Never guess. Ask: "May I use an AI assistant in this round?"`, `Về AI, một bài hướng dẫn viết về Palantir ghi một luật làm nhiều người bất ngờ: không được nhờ AI ở bất cứ vòng nào (${ng(ACEDP, 'Aced viết về Palantir')}). Hãng khác có khi lại muốn xem bạn làm việc cùng AI ra sao. Đừng đoán. Hãy hỏi: "Vòng này em có được dùng trợ lý AI không ạ?"`)}</p>
<p>${t('And in a Vietnamese firm of twenty people? We have found no published description. Our guess: two conversations and perhaps a small task, and the one who interviews you is the one you will work for. Then the three special rounds come mixed into one talk, without being announced. "And what would you do if the accountant refuses?" That was the customer round.', 'Còn ở một công ty Việt Nam hai chục người? Bọn mình không tìm thấy mô tả nào được công bố. Phỏng đoán: hai buổi nói chuyện, có thể thêm một bài nhỏ, và người phỏng vấn chính là người bạn sẽ làm cùng. Khi đó ba vòng riêng kia trộn vào một cuộc nói chuyện, và không ai báo trước. "Thế chị kế toán không chịu thì em làm sao?" Đó, vừa rồi là vòng đóng vai khách.')}</p>

<h3>${t('The ad as a checklist', 'Tin tuyển là danh sách kiểm')}</h3>
<p>${t('In lesson 0.3 you had three columns, and the second was nearly empty. Fill it in again. Every line has to be something that you can <em>open</em> in one minute.', 'Ở bài 0.3 bạn có ba cột, và cột thứ hai gần như trống. Giờ điền lại. Dòng nào cũng phải là thứ <em>mở ra</em> được trong một phút.')}</p>
${bang([t('Vietmap asks for', 'Vietmap đòi'), t('They will ask', 'Họ sẽ hỏi'), t('You open', 'Bạn mở')], [
    [t('Mapping processes with accounting, HR, logistics', 'Khảo sát quy trình với kế toán, nhân sự, hậu cần'), t('"How did you find out where the time goes?"', '"Em biết thời gian mất ở đâu bằng cách nào?"'), t('the table with {{qs}} timed tickets (1.3)', 'bảng bấm giờ {{qs}} phiếu (1.3)')],
    [t('Checking that the data exists', 'Kiểm dữ liệu có thật'), t('"Tell me about a column that lied."', '"Kể một cột dữ liệu nói dối đi."'), t('the mapping table with signatures (3.4)', 'bảng quy đổi có người xác nhận (3.4)')],
    [t('Accept, edit or reject', 'Nhận, sửa, từ chối'), t('"What happens when the model is wrong?"', '"Mô hình sai thì chuyện gì xảy ra?"'), t('two minutes of video, the page refuses (6.7)', 'hai phút video, trang không cho gửi (6.7)')],
    [t('Guardrails, emergency stop', 'Rào chắn, dừng khẩn cấp'), t('"Show me how to stop it."', '"Dừng nó lại cho anh xem."'), t('the security note, with "NOT safe" (11.6)', 'bản ghi bảo mật, có mục "CHƯA an toàn" (11.6)')],
    [t('Weekly accuracy on labelled tickets', 'Đo độ đúng hằng tuần'), t('"Is 95% good?"', '"95% là tốt chưa?"'), t('the page with the gate that said no (7.7)', 'trang giấy có cái cửa đã nói không (7.7)')],
    [t('Real users and a measured result', 'Người dùng thật và kết quả đo được'), t('"Who used it?"', '"Ai đã dùng?"'), t('<strong>the page of results from lesson 12.6</strong>', '<strong>trang kết quả của bài 12.6</strong>')],
  ])}
<p>${t('Only the last line cannot come from Co Trang, because Co Trang does not exist. That is why this course ends with a real customer.', 'Chỉ dòng cuối là không lấy từ Cò Trắng được, vì Cò Trắng không có thật. Đó là lý do khoá này kết thúc bằng một khách thật.')}</p>

<h3>${t('"Why this job?"', '"Vì sao là nghề này?"')}</h3>
${bang(['', t('Sounds like this', 'Nghe như vầy')], [
    [t('Weak', 'Yếu'), t('"I like technology and I like talking to people." (So does everybody.)', '"Em thích công nghệ và thích giao tiếp." (Ai chẳng vậy.)')],
    [t('Weak', 'Yếu'), t('"FDEs earn well, and AI is the future."', '"FDE lương cao, mà AI là tương lai."')],
    [t('Strong', 'Mạnh'), t('"In a course project I wanted to build a chatbot. Then I sat next to an agent and saw that {{phut_cho_mo}} of {{cho}} minutes were waiting. So the first thing worth building was a sound, not an AI. I liked that moment more than writing the code."', '"Trong một dự án khoá học, em định dựng chatbot. Rồi em ngồi cạnh một nhân viên và thấy {{phut_cho_mo}} trong {{cho}} phút là nằm chờ. Việc đáng làm trước là một tiếng chuông, chưa phải AI. Em thích khoảnh khắc đó hơn cả lúc viết mã."')],
  ])}
<p>${t('The strong one has a scene, a number and a feeling. It takes twenty seconds. Find your own scene.', 'Câu mạnh có một cảnh, một con số và một cảm xúc. Nói hết hai mươi giây. Hãy tìm cảnh của riêng bạn.')}</p>

<h3>${t('What you ask them', 'Bạn hỏi lại họ')}</h3>
<p>${t(`General questions about team and learning: ${cs('interview-prep', 'pv-2-4-cau-hoi-lai', 'lesson 2.4 of the interview course')}. These five belong to this job:`, `Câu hỏi chung về đội và việc học: ${cs('interview-prep', 'pv-2-4-cau-hoi-lai', 'bài 2.4 của khoá phỏng vấn')}. Năm câu dưới là của riêng nghề này:`)}</p>
${bang([t('Question', 'Câu hỏi'), t('Good sign', 'Dấu hiệu tốt'), t('Bad sign', 'Dấu hiệu xấu')], [
    [t('Who reviews my code?', 'Ai review mã của em ạ?'), t('a name', 'một cái tên'), t('"You are independent"', '"Em tự chủ mà"')],
    [t('Who tells the customer no?', 'Ai là người nói không với khách?'), t('"You, and I stand behind you"', '"Em, và anh đứng sau em"'), t('"We never say no"', '"Bên anh không bao giờ nói không"')],
    [t('What happened to the last project after the engineer left?', 'Dự án gần nhất, sau khi kỹ sư rời đi thì ra sao ạ?'), t('a story, also a sad one', 'một câu chuyện, buồn cũng được'), t('Nobody knows', 'Không ai biết')],
    [t('How many days a month at the customer’s?', 'Mỗi tháng em ở chỗ khách mấy ngày?'), t('a number, and who pays for the travel', 'một con số, và ai trả tiền đi lại'), t('"It depends", with a smile', '"Tuỳ em ơi", kèm nụ cười')],
    [t('How do you know that a project has worked?', 'Bên mình biết một dự án thành công bằng cách nào?'), t('a number from before', 'có con số đo từ trước'), t('"The customer was satisfied"', '"Khách hài lòng"')],
  ])}
${bay(t('Trap — claiming real customers.', 'Bẫy — nhận là có khách thật.'), t(
    '"I built an AI for a delivery company with 60 people." One question later ("Which one? I know some people there") it is over, and rightly so. Say it in your first sentence: "Co Trang is a simulated customer from a course. The program is real, and every number comes from its data set." If this sentence costs you the job, the lie would have cost it as well, only later.',
    '"Em đã làm AI cho một công ty chuyển phát sáu chục người." Thêm một câu hỏi nữa ("Công ty nào? Anh có quen mấy người bên đó") là xong, và đáng đời. Hãy nói ngay câu đầu: "Cò Trắng là khách mô phỏng trong một khoá học. Chương trình thì thật, và con số nào cũng lấy từ bộ dữ liệu." Nếu câu thật này làm bạn mất việc, thì lời nói dối cũng sẽ làm mất, chỉ là muộn hơn.'))}
${cauAnh([
    ['Co Trang is a simulated customer from a course. The program is real.', 'Cò Trắng là khách mô phỏng trong khoá học. Chương trình thì thật.', 'The first sentence about your project', 'Câu đầu tiên khi nói về dự án'],
    ['May I use an AI assistant in this round?', 'Vòng này em có được dùng trợ lý AI không ạ?', 'Before coding or a task at home', 'Trước khi viết mã hoặc làm bài ở nhà'],
    ['What happened to your last project after the engineer left?', 'Dự án gần nhất của bên mình ra sao sau khi kỹ sư rời đi?', 'Your turn to ask', 'Khi tới lượt bạn hỏi'],
  ], en)}
${tap(en, t('one page for one ad', 'một trang cho một tin'), 45, `<ol>
<li>${t('Take an ad that is open today. Write link and date.', 'Lấy một tin đang mở hôm nay. Ghi link và ngày.')}</li>
<li>${t('Fill in the three columns for six lines: they ask for, they will ask, I open.', 'Điền ba cột cho sáu dòng: họ đòi, họ sẽ hỏi, mình mở.')}</li>
<li>${t('Open each thing, with a stopwatch. More than one minute: it does not count.', 'Mở từng thứ, có bấm giờ. Quá một phút thì không tính.')}</li>
<li>${t('Say your "why this job" aloud in twenty seconds. Record it.', 'Nói to câu "vì sao là nghề này" trong hai mươi giây. Ghi âm lại.')}</li>
</ol>`, t('six things open within six minutes, and your answer contains a number that you can explain.', 'sáu thứ mở xong trong sáu phút, và câu trả lời của bạn có một con số mà bạn giải thích được.'), null)}
${chu(t(`The week before
Mon  one page for this ad                 Thu  role-play (12.4), once in English
Tue  one case with a clock (12.2)         Fri  the whole hour with a friend (12.7)
Wed  six stories, aloud (12.5)            Sat  repair the weakest point, then stop`, `Tuần trước buổi phỏng vấn
T2   một trang cho tin này                T5   đóng vai (12.4), một lần bằng tiếng Anh
T3   một đề có bấm giờ (12.2)             T6   trọn một giờ với một người bạn (12.7)
T4   sáu câu chuyện, nói to (12.5)        T7   sửa chỗ yếu nhất, rồi nghỉ`))}
${thuatNgu([
    [t('Interview loop', 'Interview loop'), t('All rounds together', 'Cả chuỗi vòng phỏng vấn')],
    [t('Client simulation', 'Client simulation'), t('The interviewer plays a customer', 'Người phỏng vấn đóng vai khách')],
    [t('Recruiter screen', 'Recruiter screen'), t('The first short call, often with somebody who does not program', 'Cuộc gọi ngắn đầu tiên, thường với người không lập trình')],
  ], en)}
${tomTat([
    t('It is a trial shift, not an exam.', 'Đây là buổi làm thử, không phải bài thi.'),
    t('For each line of the ad: something that opens in one minute.', 'Mỗi dòng trong tin: một thứ mở ra được trong một phút.'),
    t('Say "simulated customer" before they ask.', 'Nói "khách mô phỏng" trước khi họ hỏi.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-2-case-phan-ra', t('12.2 decomposition cases', '12.2 đề phân rã'))}.</p>`,
});
