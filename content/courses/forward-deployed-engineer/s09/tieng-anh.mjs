/** 9.4 — Tiếng Anh ở chỗ khách: sáu mươi câu của khoá có tiếng, hỏi lại bằng nửa câu đã nghe được, một cuộc gọi hai phút với hãng phần mềm kế toán. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-9-4-tieng-anh-tai-cho', chuong: 9, so: '9.4',
  en: 'English on site', vi: 'Tiếng Anh ở chỗ khách',
  moTa: 'Sixty sentences that you have already met in this course, now aloud. How to ask again without shame, and one call of two minutes, word by word.|||Sáu mươi câu bạn đã gặp trong khoá này, giờ đọc thành tiếng. Hỏi lại thế nào cho khỏi ngại, và một cuộc gọi hai phút, từng chữ một.',
  L: (t, en) => `
<p class="lead">${t(
    'The accounting software of Co Trang comes from a firm in Singapore. Its key has no end date in your book (lesson 8.3), and somebody has to ask them. Khoa pushes the telephone over to you: "Your English is better." You know every word you need. You have never said one of them aloud.',
    'Phần mềm kế toán của Cò Trắng là của một hãng ở Singapore. Cái khoá của nó chưa có ngày hết trong sổ của bạn (bài 8.3), và phải có người gọi hỏi. Anh Khoa đẩy điện thoại qua: "Tiếng Anh em giỏi hơn." Bạn biết hết mọi từ cần dùng. Bạn chưa từng nói thành tiếng từ nào trong đó.')}</p>
${cl('info', `<p>${t(`One hundred patterns for daily work and how to check an email: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-7-3-mau-cau', 'Technical English at Work, lesson 7.3')}. Pronouncing technical words: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-7-2-phat-am', 'lesson 7.2')}. Here you only train the sentences of <em>this</em> job, with your mouth.`, `Một trăm mẫu câu cho việc hằng ngày và cách soát email: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-7-3-mau-cau', 'bài 7.3 khoá Tiếng Anh kỹ thuật')}. Phát âm thuật ngữ: ${cs('tieng-anh-ky-thuat-di-lam', 'tak-7-2-phat-am', 'bài 7.2')}. Ở đây chỉ tập những câu của <em>nghề này</em>, và tập bằng miệng.`)}</p>`)}

<h3>${t('Swimming on dry land', 'Tập bơi trên cạn')}</h3>
<p>${t('You can read three books about swimming and explain every movement. In the water your body does what it has done before, which is nothing. Speaking is the same. The sentence must have come out of your mouth ten times before the day on which you are nervous.', 'Bạn có thể đọc ba cuốn sách về bơi và giải thích từng động tác. Xuống nước thì cơ thể làm đúng những gì nó từng làm, tức là chẳng gì cả. Nói cũng vậy. Câu đó phải ra khỏi miệng bạn mười lần trước cái ngày mà bạn run.')}</p>

<h3>${t('Sixty sentences with sound', 'Sáu mươi câu có tiếng')}</h3>
<p>${t('We collected sixty sentences from the lessons you have done, ten for each of six situations. Nothing is new, that is the point: you know when they are used. Open the page and begin with the ten short ones. Listen, stop, say it, record yourself, listen to yourself.', 'Bọn mình gom sáu mươi câu từ những bài bạn đã học, sáu tình huống, mỗi tình huống mười câu. Không có câu nào mới, và đó là điều hay: bạn đã biết khi nào dùng chúng. Mở trang, bắt đầu từ mười câu ngắn. Nghe, dừng, nói theo, ghi âm, rồi nghe lại chính mình.')}</p>
<p><a href="/tai-lieu/fde-luyen-noi.html">${t('Open the practice page (in Vietnamese and English)', 'Mở trang luyện nói')}</a></p>
${bang([t('Day', 'Ngày'), t('10 minutes', '10 phút')], [
    [t('1 to 6', '1 tới 6'), t('One group a day. Listen, stop, repeat three times. Only when it flows: speak together with the voice', 'Mỗi ngày một nhóm. Nghe, dừng, nói theo ba lần. Trôi rồi mới nói cùng lúc với giọng đọc')],
    ['7', t('Press "Che tiếng Anh" (hide the English). Read the Vietnamese, say the English, then turn the card', 'Bấm "Che tiếng Anh". Nhìn tiếng Việt, nói tiếng Anh, rồi lật')],
    ['8', t('"Bốc 10 câu bất kỳ": ten at random. Record all ten and listen while you walk', '"Bốc 10 câu bất kỳ". Ghi âm cả mười, vừa đi bộ vừa nghe')],
    ['9, 10', t('The call below, with a friend or with CuongMini', 'Cuộc gọi bên dưới, với một người bạn hoặc với CuongMini')],
  ])}
<p>${t('The page uses only a voice that is installed on your computer, American if there is one, so it sounds different on every machine. If there is none, the page says so. Your recording stays in the open page and is gone when you close it. We tested the page in Chromium, also in the width of a telephone, but have not listened to the voices on every system.', 'Trang chỉ dùng giọng đã cài sẵn trong máy bạn, ưu tiên giọng Mỹ, nên mỗi máy nghe một khác. Máy chưa có giọng nào thì trang báo cho bạn. Bản ghi âm chỉ nằm trong trang đang mở, đóng trang là mất. Bọn mình đã thử trang trên Chromium, cả ở khổ điện thoại, nhưng chưa nghe giọng trên mọi hệ máy.')}</p>

${cl('info', `<p>${t('<strong>Vietnamese names abroad.</strong> Dũng without its marks is the English word for what a cow leaves in the field, and Phúc has the same kind of problem. So on the phone say the title, "our director", "the IT manager", or the full name with a "Mr" or "Ms": "Mr Nguyen Van Dung". In writing many people use "Dzung". Do the same with your own name: decide today how you want to be called, and say it slowly at the beginning.', '<strong>Tên người Việt khi nói với khách nước ngoài.</strong> Dũng mà bỏ dấu thì trùng với một từ tiếng Anh chỉ phân bò, và Phúc cũng gặp chuyện tương tự. Vì vậy, khi nói điện thoại hãy dùng chức danh, "our director", "the IT manager", hoặc cả họ và tên kèm "Mr", "Ms": "Mr Nguyen Van Dung". Khi viết, nhiều người ghi "Dzung". Với tên bạn cũng vậy: hôm nay hãy chọn cách mình muốn được gọi, và nói thật chậm ở đầu cuộc gọi.')}</p>`)}

<h3>${t('Asking again without shame', 'Hỏi lại mà không ngại')}</h3>
<p>${t('"Sorry, I did not understand" throws everything back, and the other person says all of it again, only louder. Say what you <em>did</em> catch, and ask for the hole.', '"Sorry, I did not understand" là trả lại hết, và bên kia nói lại từ đầu, chỉ to hơn. Hãy nói phần bạn <em>đã</em> nghe được, rồi hỏi đúng chỗ thủng.')}</p>
${bang([t('You heard', 'Bạn nghe thành'), t('Instead of "Sorry?"', 'Thay cho "Sorry?"'), t('What it does', 'Tác dụng')], [
    ['"The key ... until ... then you have to ..."', 'The key is valid until when?', t('They answer with one word', 'Bên kia trả lời bằng đúng một từ')],
    ['"You need to ... it in the portal"', 'I need to do what in the portal?', t('Your question ends exactly at the hole', 'Câu hỏi của bạn dừng đúng ở chỗ thủng')],
    ['"Fifteen? Fifty?"', 'One-five or five-zero?', t('Numbers always digit by digit', 'Số thì luôn đọc từng chữ số')],
    [t('a word you do not know', 'một từ bạn không biết'), 'How do you spell that?', t('You get it in writing, and time to breathe', 'Có được mặt chữ, và có giờ để thở')],
    [t('nothing at all', 'không nghe được gì'), 'I missed that. Could you send it to me by email?', t('Honest, and you get it in writing', 'Nói thật, và có được bằng chữ')],
  ])}
<p>${t('Then close the circle: "Let me say it back to make sure I got it right." You know it from lesson 1.2, and it saves whole weeks.', 'Rồi khép vòng lại: "Let me say it back to make sure I got it right." Câu đó ở bài 1.2, và nó cứu được cả tuần làm việc.')}</p>

<h3>${t('Two minutes with Ms Lim', 'Hai phút với chị Lim')}</h3>
<p>${t('Before you dial, write three things on a card: what you want at the end, two questions, one number. The firm and Ms Lim are invented.', 'Trước khi bấm số, ghi ba thứ lên một tấm thẻ: cuối cuộc gọi mình muốn có gì, hai câu hỏi, một con số. Hãng này và chị Lim là đặt ra.')}</p>
${chu(`Card   Want: the end date of our key, in writing.
       Ask:  1. When does it expire?  2. Who gets the reminder?
       Number: customer number 4471

Lim    Good morning, support, Lim speaking.
You    Good morning. This is Minh. I am calling for Co Trang Delivery in Vietnam,
       customer number four four seven one. Is this a good moment for two questions?
Lim    Sure, go ahead.
You    We use a key for your API. When does it expire?
Lim    Let me see. That one was issued in December, so it's good for a year, and
       then you'd have to roll it over in the portal.
You    It is good for one year. And I have to do what in the portal?
Lim    Roll it over. Create a new one.
You    Create a new one, thank you. Who gets the reminder before it expires?
Lim    The admin contact. That's a Mr ... Tam?
You    Ms Tam, yes. Could you add a second person? T, H, U, at our domain.
Lim    I can do that if Ms Tam sends us an email.
You    Good. Let me say it back. The key ends in December. We create a new one in the
       portal. Ms Tam writes to you today, and then two people get the reminder.
Lim    Perfect.
You    Could you send me the exact date by email? That is all. Thank you, Ms Lim.`)}
${t('', `<p class="ghi-chu">Tấm thẻ: muốn có ngày hết hạn bằng chữ; hỏi khi nào hết và ai nhận tin nhắc; mã khách 4471. Trong cuộc gọi: "roll it over" là chỗ thủng, bạn hỏi lại đúng chỗ đó và chị Lim giải thích là tạo khoá mới. Chị Lim đọc nhầm chị Tâm thành "Mr", bạn sửa nhẹ. Cuối cùng bạn nói lại cả ba điều, rồi xin một email.</p>`)}
${bang([t('Place', 'Chỗ'), t('What happened', 'Chuyện gì vừa xảy ra')], [
    ['Is this a good moment for two questions?', t('She knows how long it takes, and you have slowed the conversation down', 'Chị biết sẽ mất bao lâu, và bạn vừa kéo nhịp cuộc nói chuyện chậm lại')],
    ['And I have to do what in the portal?', t('"Roll it over" was the hole. No apology, no "my English is bad"', '"Roll it over" là chỗ thủng. Không xin lỗi, không "my English is bad"')],
    ['Ms Tam, yes.', t('A mistake corrected in two words, and the call goes on', 'Sửa một chỗ nhầm bằng hai chữ, rồi nói tiếp')],
    ['Could you send me the exact date by email?', t('What is only spoken did not happen', 'Chuyện chỉ nói miệng thì coi như chưa có')],
  ])}
<p>${t('Hang up, and within five minutes write her two lines: "Thank you for the call. As agreed: …". If you have misunderstood something, she will correct it now, not in December.', 'Gác máy, và trong năm phút viết cho chị hai dòng: "Thank you for the call. As agreed: …". Có hiểu sai chỗ nào thì chị sửa ngay bây giờ, không phải đợi tới tháng Mười Hai.')}</p>

<h3>${t('And one or two minutes of your own', 'Và một, hai phút của chính bạn')}</h3>
<p>${t('Somebody visits Co Trang and asks what this screen is. No time to prepare. So prepare it today. Short sentences, one fact in each:', 'Có khách ghé Cò Trắng và hỏi màn hình này là gì. Lúc đó không kịp chuẩn bị. Vậy chuẩn bị hôm nay. Câu ngắn, mỗi câu một điều:')}</p>
${chu(CODE['kich-ban-en.md'])}
${bash('python3 do_loi_noi.py kich-ban-en.md')}
${ra(OUT['9_en'])}
${t('', `<p class="ghi-chu">Bản tiếng Anh nói chậm hơn: chương trình giả định 125 chữ mỗi phút. Câu dài nhất 14 chữ, và câu cuối là một câu hỏi.</p>`)}
${bay(t('Trap — "Sorry for my bad English".', 'Bẫy — "Sorry for my bad English".'), t(
    'It is meant politely. But from now on she listens for mistakes instead of for your question. You are the only person in this call who speaks two languages. Begin with your name, your company and what you want.',
    'Ý là lịch sự. Nhưng từ lúc đó người ta nghe xem bạn sai chỗ nào thay vì nghe bạn hỏi gì. Trong cuộc gọi này, bạn là người duy nhất nói được hai thứ tiếng. Hãy mở đầu bằng tên bạn, công ty bạn, và điều bạn muốn.'))}
${cauAnh([
    ['Is this a good moment for two questions?', 'Giờ có tiện cho em hỏi hai câu không ạ?', 'The first sentence after your name', 'Câu đầu tiên sau khi xưng tên'],
    ['And I have to do what in the portal?', 'Rồi em phải làm gì trong cổng quản trị ạ?', 'You missed one word and ask for exactly that one', 'Khi lỡ một từ và hỏi đúng từ đó'],
    ['Could you send me the exact date by email?', 'Chị gửi em ngày chính xác qua email được không?', 'Turning spoken words into something written', 'Khi biến lời nói thành chữ viết'],
  ], en)}
${tap(en, t('call CuongMini', 'gọi cho CuongMini'), 25, `<p>${t('Ask CuongMini, in English: "Play Ms Lim from the support of an accounting software. Speak in short turns. Use one expression per turn that a learner may not know. Do not translate." Write your card first. Speak your part aloud before you type it. Ask again at least twice with the method above.', 'Nhờ CuongMini, bằng tiếng Anh: "Play Ms Lim from the support of an accounting software. Speak in short turns. Use one expression per turn that a learner may not know. Do not translate." Viết tấm thẻ trước. Nói thành tiếng phần của mình rồi mới gõ. Hỏi lại ít nhất hai lần theo cách ở trên.')}</p>`,
    t('you can write the three-line email afterwards without scrolling up.', 'gọi xong, bạn viết được email ba dòng mà không phải cuộn lên xem lại.'),
    `<p>${t('A good email: "Dear Ms Lim, thank you for the call. As agreed: our key (customer 4471) ends in December. Ms Tam will write to you today so that a second person gets the reminder. Could you please confirm the exact date? Best regards, Minh". Forty words, and everything that matters can be checked.', 'Một email tốt: "Dear Ms Lim, thank you for the call. As agreed: our key (customer 4471) ends in December. Ms Tam will write to you today so that a second person gets the reminder. Could you please confirm the exact date? Best regards, Minh". Chừng bốn mươi chữ, và mọi điều quan trọng đều kiểm lại được.')}</p>`)}
${thuatNgu([
    [t('Shadowing', 'Shadowing (nói theo)'), t('Repeating what you hear: first after a pause, later at the same time as the voice', 'Nhắc lại điều mình nghe: lúc đầu là dừng rồi nói, quen rồi thì nói cùng lúc')],
    [t('Echo question', 'Câu hỏi lặp'), t('Repeating what you heard, with a question word in the hole', 'Lặp lại phần nghe được, đặt từ để hỏi vào chỗ thủng')],
    [t('To roll over a key', 'Roll over a key'), t('To replace a key with a new one', 'Thay khoá bằng cái mới')],
  ], en)}
${tomTat([
    t('Say each sentence ten times before you need it.', 'Nói mỗi câu mười lần trước khi cần tới nó.'),
    t('Repeat what you caught, ask for the hole.', 'Lặp lại phần đã nghe được, hỏi đúng chỗ thủng.'),
    t('What was only spoken did not happen. Write two lines.', 'Chỉ nói miệng thì coi như chưa có. Viết lại hai dòng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-9-5-o-cho-khach', t('9.5 three days at the customer', '9.5 ba ngày ở chỗ khách'))}.</p>`,
});
