/** 8.5 — Bốn bậc: chạy ngầm, một người, nửa nhóm, cả nhóm; con số mở cửa; lùi mà không ngại. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, ma, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-5-chay-thu-tung-buoc', chuong: 8, so: '8.5',
  en: 'Rolling out in steps', vi: 'Đưa vào dùng từng bước',
  moTa: 'First nobody sees it, then one person, then half the team. Which number opens the next door, and how do you go back without shame?|||Đầu tiên không ai thấy nó, rồi một người, rồi nửa nhóm. Con số nào mở cánh cửa kế tiếp, và lùi lại thế nào cho khỏi ngại?',
  L: (t, en) => `
<p class="lead">${t(
    'Dung would like to announce it on Monday to everybody, with cake. Hanh would like to try it "a little" first. Both are right about something: cake is good, and so is a small beginning. What is missing is a rule for getting from little to everybody.',
    'Anh Dũng muốn thứ Hai công bố cho cả nhóm, có bánh kem. Chị Hạnh muốn thử "một chút" trước đã. Ai cũng đúng một phần: bánh kem thì ngon, và bắt đầu nhỏ thì khôn. Cái còn thiếu là luật để đi từ một chút tới tất cả.')}</p>

<h3>${t('A new bridge', 'Cây cầu mới')}</h3>
<p>${t('Before the first bus crosses, engineers park loaded trucks on the bridge and measure how far it bends. Nobody calls this a lack of trust. Then one lane opens, then all. And at each step the number that has to be reached was written down before the truck drove up.', 'Trước khi chiếc xe buýt đầu tiên qua cầu, kỹ sư cho xe tải chất đầy đá lên đỗ, rồi đo xem cầu võng bao nhiêu. Không ai bảo như vậy là thiếu tin tưởng. Rồi mở một làn, rồi mở hết. Và ở mỗi bước, con số phải đạt đã được viết ra trước khi xe tải lăn bánh.')}</p>
${bang([t('Step', 'Bậc'), t('Who sees drafts', 'Ai thấy câu nháp'), t('What you learn', 'Bạn học được gì'), t('What a mistake costs', 'Sai thì mất gì')], [
    [t('0 silent', '0 chạy ngầm'), t('Nobody. They are written into a file', 'Không ai. Chỉ ghi ra tệp'), t('Does it survive real days? Which mistakes appear?', 'Nó có sống qua ngày thật không? Lỗi nào hiện ra?'), t('Nothing', 'Không gì cả')],
    [t('1 one person', '1 một người'), 'Linh', t('Does it help? Is she faster?', 'Có giúp được không? Linh có nhanh hơn không?'), t('One pair of eyes sees it', 'Có một cặp mắt nhìn thấy')],
    [t('2 half the team', '2 nửa nhóm'), t('Linh, Phuc', 'Linh, Phúc'), t('Does it help people who did not design it?', 'Có giúp được người không tham gia thiết kế không?'), t('The other half can go on', 'Nửa kia vẫn làm được')],
    [t('3 everybody', '3 cả nhóm'), t('all four', 'cả bốn người'), t('What happens on a bad Monday?', 'Một thứ Hai tồi tệ thì ra sao?'), t('Now you need lesson 8.6', 'Giờ thì bạn cần bài 8.6')],
  ])}

<h3>${t('Step 0: four real days in silence', 'Bậc 0: bốn ngày thật, trong im lặng')}</h3>
<p>${t('The program does its full work and shows it to nobody. This costs a few hundred dong and no nerves. We let version 1.0 go through 25 to 28 November, four days it had never answered as a whole. Save as <code>chay_ngam.py</code>:', 'Chương trình làm đủ mọi việc, mà không cho ai xem. Cách này tốn vài trăm đồng và không tốn thần kinh. Bọn mình cho bản 1.0 chạy qua 25 tới 28/11, bốn ngày mà nó chưa từng trả lời trọn vẹn. Lưu thành <code>chay_ngam.py</code>:')}</p>
${py(CODE['chay_ngam.py'])}
${bash('python3 chay_ngam.py')}
${ra(OUT['chay_ngam.py'])}
${en ? '<p class="ghi-chu">For each day: tickets, drafts, criticised by the rules, model could not be asked. Then the ticket numbers with the reason: contains a promise (twice), admits a delay too early (once). Last line: {{v_ngam_cau}} drafts, {{v_ngam_sai}} with a mistake, may go UP: {{v_ngam_pct}}% wrong, at worst {{v_ngam_cao}}%.</p>' : ''}
<p>${t('{{v_ngam_cau}} drafts, {{v_ngam_sai}} criticised. Read them, as always. Two are false alarms: the draft repeats the customer’s own words "this afternoon", and the rule thinks it is a promise. The third is real: it says sorry for a delay on the promised day, number 1 on your list of known mistakes. So nothing new. That is exactly what you hope for from a silent run: boredom.', '{{v_ngam_cau}} câu nháp, {{v_ngam_sai}} câu bị chê. Đọc chúng, như mọi khi. Hai câu là báo nhầm: câu nháp nhắc lại chữ "chiều nay", "tối nay" của chính khách, và luật tưởng đó là lời hứa. Câu thứ ba thì sai thật: xin lỗi vì trễ ngay trong ngày hẹn, số 1 trong danh sách lỗi đã biết của bạn. Vậy là không có gì mới. Chạy ngầm thì chỉ mong đúng như vậy: chán.')}</p>
<p>${t('What a silent run cannot show: whether anybody would have used the drafts. A few of the locked tickets of Chapter 7 are also among these days, so it is not a new exam, only a test of endurance.', 'Điều mà chạy ngầm không cho thấy: có ai dùng câu nháp hay không. Vài phiếu khoá của Chương 7 cũng nằm trong mấy ngày này, nên đây không phải một kỳ thi mới, chỉ là một phép thử sức bền.')}</p>

<h3>${t('The number that opens the door', 'Con số mở cửa')}</h3>
<p>${t('You saved <code>bac_thang.py</code> in the last lesson. It has two halves. The first decides who sees drafts, from a file that Hanh can edit:', 'Bạn đã lưu <code>bac_thang.py</code> ở bài trước. Nó có hai nửa. Nửa đầu quyết định ai thấy câu nháp, đọc từ một tệp mà chị Hạnh tự sửa được:')}</p>
${ma('json', `{"bac": 1, "ai": ["Linh"], "ai_quyet": "${t('Hanh', 'chị Hạnh')}", "tu_ngay": "2027-01-11"}`)}
<p>${t('No new version, no Khoa, no waiting: step 2 is one more name in this file. And if the file is missing or half written, nobody sees drafts. The second half looks at the numbers of a step and suggests: up, stay or down. We gave it four invented situations:', 'Không cần bản mới, không cần anh Khoa, không phải chờ: lên bậc 2 là thêm một cái tên vào tệp này. Còn tệp mà thiếu hoặc viết dở thì không ai thấy câu nháp nào. Nửa sau nhìn con số của một bậc rồi gợi ý: lên, ở lại, hay lùi. Bọn mình cho nó bốn tình huống đặt ra:')}</p>
${bash('python3 bac_thang.py')}
${ra(OUT['bac_thang.py'])}
${en ? '<p class="ghi-chu">1. Linh, two days: 22 drafts, none wrong → STAY, too few. 2. Linh, one week: 57, 2 wrong → may go UP. 3. Half the team, three days: 60, 6 wrong → STAY: measured 10%, but it may really be 20%. 4. Half the team, Wednesday: 31, 7 wrong → DOWN one step. Then: step 1 shows drafts to Linh only, and a broken file shows them to nobody.</p>' : ''}
<p>${t('Look at the first and the third line. Zero mistakes, and it says "stay". Ten percent, below the limit of 15, and it says "stay" again. The program does not trust small numbers, you know why from lessons 6.1 and 7.2. It also has no vote. It suggests, Hanh decides, and she writes her name into the file.', 'Nhìn dòng đầu và dòng thứ ba. Không sai câu nào, mà nó bảo "ở lại". Mười phần trăm, dưới mức trần 15, mà nó vẫn bảo "ở lại". Chương trình không tin số nhỏ, và bạn biết vì sao từ bài 6.1 và 7.2. Nó cũng không có quyền biểu quyết. Nó gợi ý, chị Hạnh quyết, và chị ghi tên mình vào tệp.')}</p>
${chu(t(`Plan of steps                                        agreed on 8 January

Step              From       Earliest up   Needs                      Decides
0 silent          4 January  8 January     50 drafts, wrong at most   Hanh
                                           15 of 100, also at worst
1 Linh            11 January 14 January    the same, and Linh says    Hanh
                                           "I would miss it"
2 Linh, Phuc      open       + 3 days      the same                   Hanh
3 everybody       open       -             a week without a step down Hanh, Dung

Down: at once, by anybody, one step or to zero. No meeting. One line in the log.
Cake: at step 3.`, `Các bậc                                              thống nhất ngày 8/1

Bậc               Từ         Lên sớm nhất   Cần gì                     Ai quyết
0 chạy ngầm       4/1        8/1            50 câu nháp, sai không quá chị Hạnh
                                            15 trên 100, kể cả xấu nhất
1 Linh            11/1       14/1           như trên, và Linh nói      chị Hạnh
                                            "thiếu nó là em tiếc"
2 Linh, Phúc      để ngỏ     + 3 ngày       như trên                   chị Hạnh
3 cả nhóm         để ngỏ     -              một tuần không phải lùi    chị Hạnh, anh Dũng

Lùi: ngay lập tức, ai cũng được, một bậc hoặc về 0. Không cần họp. Ghi một dòng.
Bánh kem: ở bậc 3.`))}
<p>${t('(The two simulated weeks of lesson 7.6 leave the steps out, so that you had more numbers to practise with.)', '(Hai tuần giả lập ở bài 7.6 bỏ qua các bậc này, để bạn có nhiều con số hơn mà tập.)')}</p>

<h3>${t('Down without shame', 'Lùi mà không ngại')}</h3>
<p>${t('On Wednesday 7 of 31 drafts are wrong, and it is step 2. What do you write to Dung? If you begin with "unfortunately", he learns that going back is a defeat, and next time somebody will hide it. Write it as what it is, the plan doing its job:', 'Thứ Tư, 7 trong 31 câu nháp sai, và đang ở bậc 2. Bạn viết gì cho anh Dũng? Nếu bạn mở đầu bằng "rất tiếc", anh sẽ học được rằng lùi là thua, và lần sau sẽ có người giấu. Hãy viết đúng như nó là, kế hoạch đang làm việc của nó:')}</p>
${chu(t(`We went back to step 1 at 10:40, as planned for more than 15 wrong in 100.
Phuc answers without drafts, nothing else has changed for him or for the shops.
All 7 wrong drafts were stopped by a person. Six come from the East depot.
Tomorrow at 10:00 I know why. Then Hanh decides about step 2.`, `Từ 10:40 bên em về lại bậc 1, đúng như đã hẹn khi quá 15 câu sai trên 100.
Phúc tự trả lời, không có câu nháp. Ngoài ra không có gì đổi, kể cả với các shop.
Cả 7 câu sai đều được người chặn lại. Sáu câu là của kho Đông.
10:00 mai em biết vì sao. Rồi chị Hạnh quyết chuyện lên lại bậc 2.`))}
${bay(t('Trap — the pilot group loves you.', 'Bẫy — nhóm chạy thử quý bạn quá.'), t(
    'Linh helped to draw the page. She knows its moods, she forgives it, and she wants it to succeed. If she is happy, you know little about the others. Choose for step 2 the colleague who said "I am faster without it". If he stays, you have a product.',
    'Linh đã cùng vẽ ra cái trang. Linh biết tính nó, bỏ qua cho nó, và muốn nó thành công. Linh vui thì bạn chưa biết gì nhiều về những người khác. Hãy chọn cho bậc 2 người đã nói "không có nó em còn nhanh hơn". Người đó mà ở lại dùng thì bạn có một sản phẩm.'))}
${cl('info', `<p>${t(`Moving web traffic step by step, with two versions side by side: ${cs('deploy-vps', 'deploy-3-3-xanh-lam', 'blue-green')} in the VPS course. Here the steps are people, not requests.`, `Chuyển lưu lượng web từng bước, hai bản chạy cạnh nhau: ${cs('deploy-vps', 'deploy-3-3-xanh-lam', 'xanh-lam')} ở khoá VPS. Ở đây, mỗi bước là con người, không phải lượt truy cập.`)}</p>`)}
${cauAnh([
    ['Let it run silently first. Nobody will see anything.', 'Cho nó chạy ngầm trước. Không ai thấy gì hết.', 'People are nervous about the first day', 'Khi mọi người lo về ngày đầu'],
    ['We agreed on this number last week.', 'Con số này mình đã hẹn từ tuần trước.', 'Somebody wants to skip a step', 'Khi có người muốn bỏ qua một bậc'],
    ['We went back to stage one, as planned.', 'Mình về lại bậc một, đúng như kế hoạch.', 'Reporting a step back', 'Khi báo là đã lùi một bậc'],
  ], en)}
${tap(en, t('steps for the clinic', 'các bậc cho phòng khám'), 20, `<p>${t('The clinic’s program sends reminders to patients by itself. Design four steps. What is "silent" here? Who is the first group? Which number opens each door, and who may go back at 7 in the morning?', 'Chương trình của phòng khám tự gửi tin nhắc cho bệnh nhân. Hãy thiết kế bốn bậc. Ở đây, "chạy ngầm" là gì? Nhóm đầu tiên là ai? Con số nào mở mỗi cánh cửa, và 7 giờ sáng thì ai được lùi?')}</p>`,
    t('in none of your steps a real patient is the first to notice a mistake.', 'không có bậc nào mà bệnh nhân thật là người đầu tiên phát hiện lỗi.'),
    `<p>${t('0: messages go into a list that the reception compares with the calendar each morning, 100 without a wrong time. 1: only to the telephones of the staff who have an appointment themselves. 2: patients of one doctor who have agreed. 3: everybody. Back: the reception, with one switch, before the messages leave at 8.', '0: tin được ghi vào một danh sách, mỗi sáng quầy so với lịch, 100 tin không sai giờ nào. 1: chỉ gửi vào điện thoại của nhân viên, người nào có lịch hẹn. 2: bệnh nhân của một bác sĩ, đã đồng ý. 3: tất cả. Lùi: người ở quầy, một công tắc, trước khi tin bay đi lúc 8 giờ.')}</p>`)}
${thuatNgu([
    [t('Shadow mode', 'Shadow mode (chạy ngầm)'), t('It does all the work, and nobody sees the result', 'Làm đủ mọi việc, mà không ai thấy kết quả')],
    [t('Pilot group', 'Pilot group (nhóm chạy thử)'), t('The first few people who really use it', 'Mấy người đầu tiên dùng thật')],
    [t('Gate', 'Gate (cửa)'), t('A number, agreed before, that opens the next step', 'Một con số hẹn trước, đạt thì mở bậc kế tiếp')],
  ], en)}
${tomTat([
    t('Silent, one, half, all. Each step teaches something else.', 'Ngầm, một người, nửa nhóm, cả nhóm. Mỗi bậc dạy một điều khác.'),
    t('The number is agreed before the step begins.', 'Con số được hẹn trước khi bậc đó bắt đầu.'),
    t('Going down is part of the plan, so write it like that.', 'Lùi là một phần của kế hoạch, nên hãy viết đúng như vậy.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-6-giam-sat', t('8.6 knowing before the customer calls', '8.6 biết trước khi khách gọi'))}.</p>`,
});
