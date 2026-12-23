/** 10.1 — Dạy người ở lại: hai loại người dùng, hai trang giấy; chương trình soát chữ trên nút; năm phiếu tập; chị Ngân dạy; tuần cuối bạn ngồi yên. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-10-1-dao-tao', chuong: 10, so: '10.1',
  en: 'Teaching the people who stay', vi: 'Dạy cho người ở lại',
  moTa: 'Two kinds of user, one page each, five real tickets to practise on, and a last week in which you sit on your hands.|||Hai loại người dùng, mỗi loại một trang, năm phiếu thật để tập, và một tuần cuối bạn chỉ ngồi yên mà nhìn.',
  L: (t, en) => `
<p class="lead">${t(
    'Thursday, 21 January. On Tuesday your contract ends. Mai still asks you what the red text means, and Hanh has never switched the assistant on again herself. They like you, and they learned to ask you. On Wednesday there will be nobody to ask.',
    'Thứ Năm, 21/1. Thứ Ba tới là hết hợp đồng. Mai vẫn hỏi bạn dòng chữ đỏ nghĩa là gì, và chị Hạnh chưa từng tự bật lại trợ lý. Mọi người quý bạn, và họ đã quen hỏi bạn. Tới thứ Tư thì không còn ai để hỏi.')}</p>
${cl('info', `<p>${t(`How to write a complete user manual with screenshots and an installation part: ${cs('du-an-mot-minh-5-vai', 'dm5-10-5-report6-user-guides', 'the lesson about user guides')}. How a team makes a README that runs: ${cs('agile-teamwork', 'agl-5-1-readme', 'lesson 5.1')}. Here we need something smaller: one page that somebody reads during work.`, `Viết sổ hướng dẫn đầy đủ, có ảnh màn hình và phần cài đặt: ${cs('du-an-mot-minh-5-vai', 'dm5-10-5-report6-user-guides', 'bài hướng dẫn sử dụng')}. README mà ai cũng chạy được: ${cs('agile-teamwork', 'agl-5-1-readme', 'bài 5.1')}. Ở đây cần thứ nhỏ hơn: một trang mà người ta đọc ngay trong lúc làm.`)}</p>`)}

<h3>${t('Learning to ride a bicycle', 'Tập đi xe đạp')}</h3>
<p>${t('Nobody learned it from a lecture about balance. Somebody ran beside you, one hand on the saddle, and at some point the hand was gone and you did not notice. The good teacher does not hold tighter when you wobble. He runs a little further away each day.', 'Không ai biết đi xe đạp nhờ nghe giảng về thăng bằng. Có người chạy bên cạnh, một tay vịn yên, và tới lúc nào đó bàn tay ấy đã buông ra mà bạn không hay. Người dạy giỏi không vịn chặt hơn khi bạn loạng choạng. Mỗi ngày họ chạy xa ra một chút.')}</p>

<h3>${t('Two kinds of user', 'Hai loại người dùng')}</h3>
${bang(['', t('Works with it', 'Người làm việc với nó'), t('Keeps it good', 'Người giữ cho nó tốt')], [
    [t('Who', 'Ai'), 'Linh, Phúc, Mai, Ngân', t('Hanh, and Ngan when Hanh is away', 'chị Hạnh, chị vắng thì chị Ngân')],
    [t('Opens it', 'Mở nó'), t('fifty times a day', 'năm chục lần một ngày'), t('half an hour on Friday', 'nửa tiếng vào thứ Sáu')],
    [t('Must be able to', 'Phải làm được'), t('read, decide, and press stop', 'đọc, quyết, và bấm dừng'), t('notice that it is getting worse, switch it on again, bring in a new person', 'nhận ra nó đang tệ đi, bật lại, đưa người mới vào')],
    [t('Does not need', 'Không cần biết'), t('how it works', 'nó chạy thế nào'), t('commands. Those are Khoa’s, in the runbook of lesson 8.7', 'các lệnh. Phần đó của anh Khoa, trong sổ tay ở bài 8.7')],
  ])}
<p>${t('One manual for both would be read by neither. So: two pages.', 'Viết một cuốn cho cả hai thì không ai đọc. Vậy nên: hai trang giấy.')}</p>

<h3>${t('The first version, written at home', 'Bản đầu, viết ở nhà')}</h3>
${chu(CODE['huong-dan-dau.md'])}
${en ? '<p class="ghi-chu">"The system uses a language model to generate answers on the basis of normalised shipment data. The user selects a ticket, checks the generated content and presses «Approve». If the content is not suitable, press «Reject» and choose the reason …"</p>' : ''}
<p>${t('It sounds professional. Now ask Mai to press «Duyệt». There is no such button. You wrote from memory, and in your memory the page still looks as it did in November. The same will happen to the good version after your next change, so a program compares the page of paper with the page on the screen. Save as <code>thu_huong_dan.py</code>. Everything that stands on the screen is written between « and »:', 'Nghe rất chuyên nghiệp. Giờ bảo Mai bấm «Duyệt» đi. Không có nút nào như vậy. Bạn viết theo trí nhớ, mà trong trí nhớ của bạn thì trang vẫn như hồi tháng Mười Một. Bản tốt cũng sẽ bị vậy sau lần sửa tới, nên một chương trình sẽ so trang giấy với trang trên màn hình. Lưu thành <code>thu_huong_dan.py</code>. Chữ nào có trên màn hình thì viết giữa hai dấu « »:')}</p>
${da('<code>thu_huong_dan.py</code>', py(CODE['thu_huong_dan.py']))}
${bash('python3 thu_huong_dan.py huong-dan-dau.md')}
${ra(OUT['10_huong_dan_dau'])}
${en ? '<p class="ghi-chu">"There is no button «Approve». There is no button «Reject». A sentence of 23 words: The system uses …"</p>' : ''}
<p>${t('(Our own first check looked for the word anywhere on the page. It found «Duyệt» in the title and was content. The title is not a button.)', '(Bản kiểm đầu tiên của chính bọn mình chỉ tìm chữ đó ở bất kỳ đâu trên trang. Nó thấy «Duyệt» trong tiêu đề và hài lòng. Tiêu đề thì không bấm được.)')}</p>

<h3>${t('Two pages that people read', 'Hai trang mà người ta chịu đọc')}</h3>
${chu(CODE['huong-dan-nhan-vien.md'])}
${en ? '<p class="ghi-chu">Answering tickets with the assistant. One page, next to the screen. Teacher: Ngan. Each ticket, three things: read the facts first; read the draft to the end, your name stands behind it; right: send, almost right: change it, wrong: write yourself. When the machine does not let you send: call the driver, then tick. When there is no draft: answer as before. When it talks nonsense: press «Tắt trợ lý», everybody may do that, then call Hanh.</p>' : ''}
${da(t('The page for Hanh, <code>huong-dan-nguoi-giu.md</code>', 'Trang cho chị Hạnh, <code>huong-dan-nguoi-giu.md</code>'), chu(CODE['huong-dan-nguoi-giu.md']))}
${en ? '<p class="ghi-chu">Keeping the assistant good, thirty minutes each Friday. Ten minutes reading ten answers that were sent unchanged. Ten minutes for three numbers: waiting, wrong ones, sent in under 8 seconds. Ten minutes with a person: "Which ticket annoyed you this week?" Only Hanh: switch on again; bring in a new person with five practice tickets first.</p>' : ''}
${bash('python3 thu_huong_dan.py')}
${ra(OUT['10_huong_dan'])}
<p>${t('Each heading is a moment, not a function: "when the machine does not let you send", "when there is no draft". People do not look for the name of a feature. They look for the situation in which they are stuck.', 'Mỗi đề mục là một lúc, không phải một chức năng: "khi máy không cho gửi", "khi không có câu nháp". Người ta không đi tìm tên tính năng. Người ta tìm đúng cái cảnh mà mình đang kẹt.')}</p>

<h3>${t('Five tickets instead of a lecture', 'Năm phiếu thay cho một buổi giảng')}</h3>
<p>${t('What does somebody have to have experienced once? Not all functions: all <em>situations</em>. <code>phieu_tap.py</code> tries every ticket of the morning on a copy and keeps the first of each kind:', 'Người mới cần từng gặp qua những gì? Không phải mọi chức năng, mà là mọi <em>tình huống</em>. <code>phieu_tap.py</code> thử từng phiếu của buổi sáng trên bản sao, và giữ lại phiếu đầu tiên của mỗi loại:')}</p>
${da('<code>phieu_tap.py</code>', py(CODE['phieu_tap.py']))}
${bash('python3 soan_ngay.py\npython3 phieu_tap.py')}
${ra(OUT['10_phieu_tap'])}
${en ? '<p class="ghi-chu">Five situations: can be sent at once · something has to be done first (call the driver) · newer scan, the draft was dropped · no order code · a kind that the assistant does not touch. Next to each: what the new person learns, and the customer’s message.</p>' : ''}
<p>${t('The page is the practice version and sends nothing, so nobody can break anything. That sentence is worth saying aloud at the beginning. People who are afraid of breaking something do not learn, they watch.', 'Trang này là bản tập, không gửi gì tới khách, nên không ai làm hỏng được gì. Câu đó đáng nói to ngay từ đầu. Người sợ làm hỏng thì không học, họ chỉ đứng xem.')}</p>

<h3>${t('The teacher is Ngan', 'Người dạy là chị Ngân')}</h3>
<p>${t('You know the program best, so you should teach it? You will be gone. And you explain what the buttons do, while Ngan explains when <em>not</em> to believe the machine. She was the sceptic of lesson 9.6. Exactly such a person is asked for advice when you are not there.', 'Bạn rành chương trình nhất, vậy bạn dạy chứ? Nhưng bạn sắp đi. Mà bạn thì giảng nút nào làm gì, còn chị Ngân giảng lúc nào <em>đừng</em> tin máy. Chị là người hoài nghi ở bài 9.6. Chính những người như vậy là người mà cả nhóm sẽ hỏi khi không có bạn.')}</p>
${bang([t('Day', 'Ngày'), t('Hands on the keyboard', 'Ai cầm bàn phím'), t('You', 'Bạn')], [
    [t('Thu 21', 'Thứ Năm 21'), t('Ngan, five tickets. She says aloud what she thinks', 'chị Ngân, năm phiếu. Chị nói ra điều chị đang nghĩ'), t('sit beside her and answer questions', 'ngồi cạnh, trả lời câu hỏi')],
    [t('Fri 22', 'Thứ Sáu 22'), t('Mai. Ngan teaches', 'Mai. Chị Ngân dạy'), t('sit behind, write down, say nothing', 'ngồi phía sau, ghi lại, không nói')],
    [t('Sat 23', 'Thứ Bảy 23'), t('Hanh: stop, start, a new name in <code>bac.json</code>', 'chị Hạnh: tắt, bật lại, thêm một tên vào <code>bac.json</code>'), t('in another room, telephone on', 'ở phòng khác, điện thoại mở')],
    [t('Mon 25', 'Thứ Hai 25'), t('all four, a normal day', 'cả bốn người, một ngày bình thường'), t('at home. Nobody calls? Good. Somebody calls? Even better: one line more on the page', 'ở nhà. Không ai gọi thì tốt. Có người gọi còn tốt hơn: thêm được một dòng vào trang giấy')],
  ])}
${chu(t(`What I wrote down on Friday, without helping                     Mai, 5 tickets, 14 minutes

1  Reads the draft first, then the facts.          -> page: number them 1, 2, 3
2  Looks for the word "Zalo", wants to answer there. -> page: "answer here, not in Zalo"
3  6037: ticks "driver called" without calling. Ngan: "And if the shop asks what he said?"
                                                   -> nothing to write. Ngan is the page.
4  Does not dare to press stop.                    -> we press it together, on purpose`, `Mình ghi hôm thứ Sáu, không giúp gì cả                           Mai, 5 phiếu, 14 phút

1  Đọc câu nháp trước, rồi mới đọc thông tin.       -> trang giấy: đánh số 1, 2, 3
2  Đi tìm chữ "Zalo", muốn trả lời ở bên đó.        -> trang giấy: "trả lời ở đây, không qua Zalo"
3  6037: đánh dấu "đã gọi" mà chưa gọi. Chị Ngân: "Rồi shop hỏi tài xế nói gì thì sao?"
                                                    -> không cần ghi. Chị Ngân chính là trang giấy.
4  Không dám bấm tắt.                               -> cả hai cùng bấm thử, cố ý`))}
<p>${t('(Mai’s morning is invented. Line 3 is the reason why no page replaces a colleague.)', '(Buổi tập của Mai là đặt ra. Dòng 3 là lý do vì sao không trang giấy nào thay được một đồng nghiệp.)')}</p>
${bay(t('Trap — "any questions?"', 'Bẫy — "có ai hỏi gì không ạ?"'), t(
    'You show everything for forty minutes, very clearly, and ask. Silence. You believe that they have understood. Silence means: I do not know what I do not know. Give them a ticket and be quiet. The first question comes after ninety seconds, and it is a real one.',
    'Bạn trình bày bốn mươi phút, rất rõ ràng, rồi hỏi. Im lặng. Bạn tưởng là ai cũng hiểu. Im lặng nghĩa là: em không biết mình chưa biết gì. Hãy đưa một phiếu rồi ngồi im. Chín mươi giây sau sẽ có câu hỏi đầu tiên, và đó là câu hỏi thật.'))}
${cauAnh([
    ['You drive, I just watch.', 'Chị làm đi, em chỉ ngồi xem thôi.', 'Handing over the keyboard', 'Khi trao bàn phím'],
    ['You cannot break anything here. This is a copy.', 'Ở đây chị không làm hỏng gì được đâu. Đây là bản sao.', 'Somebody hardly dares to click', 'Khi có người không dám bấm'],
    ['Tell me what you are thinking while you do it.', 'Chị vừa làm vừa nói ra chị đang nghĩ gì nhé.', 'Watching a person learn', 'Khi ngồi xem một người học'],
  ], en)}
${tap(en, t('teach the reception', 'dạy cho quầy'), 35, `<p>${t('The clinic’s reception will look after the reminders alone. Write: the two kinds of user; one page for one of them, with headings that are moments; four practice cases, each a different situation. Then let somebody who does not know the program explain your page to you.', 'Quầy của phòng khám sẽ tự lo phần nhắc lịch. Hãy viết: hai loại người dùng; một trang cho một trong hai loại, đề mục là những "lúc"; bốn ca tập, mỗi ca một tình huống. Rồi nhờ một người chưa biết chương trình giảng lại trang đó cho bạn nghe.')}</p>`,
    t('no heading is the name of a function, and the other person got stuck at least once.', 'không đề mục nào là tên một chức năng, và người kia bị kẹt ít nhất một lần.'),
    `<p>${t('Moments: "A patient calls: the time is wrong." "The list of the evening is empty." "Somebody does not want messages any more." "The program says: 3 not sent." Practice cases: a normal evening, a wrong number, a patient with two appointments, a day without electricity. If the other person never gets stuck, your cases were too easy.', 'Các lúc: "Bệnh nhân gọi: sai giờ rồi." "Danh sách buổi tối trống trơn." "Có người không muốn nhận tin nữa." "Chương trình ghi: 3 tin chưa gửi được." Ca tập: một buổi tối bình thường, một số điện thoại sai, một bệnh nhân có hai lịch hẹn, một ngày mất điện. Người kia mà không kẹt lần nào thì các ca của bạn dễ quá.')}</p>`)}
${thuatNgu([
    [t('Power user', 'Power user (người rành nhất)'), t('The colleague whom everybody asks', 'Đồng nghiệp mà ai cũng tới hỏi')],
    [t('Train the trainer', 'Train the trainer (dạy người dạy)'), t('You teach one person, who teaches the others', 'Bạn dạy một người, người đó dạy những người còn lại')],
    [t('Teach-back', 'Teach-back (giảng lại)'), t('The learner explains it to you', 'Người học giảng lại cho bạn nghe')],
  ], en)}
${tomTat([
    t('Two kinds of user, two pages.', 'Hai loại người dùng, hai trang giấy.'),
    t('Let them do it. Write down where they stop.', 'Để họ tự làm. Ghi lại chỗ họ dừng.'),
    t('Every day, run a little further away.', 'Mỗi ngày, chạy xa ra thêm một chút.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-10-2-co-dung-that-khong', t('10.2 is it really used?', '10.2 có ai dùng thật không?'))}.</p>`,
});
