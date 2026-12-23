/** 12.3 — Bài làm ở nhà: xưởng thép Đại Phong (ĐẶT RA, _khach/tao_bai_o_nha.py). Bẫy: khách nói ca đêm lấy thép; thật ra cân B cộng thừa. Con số từ thep.py. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, da, fd, ma, py, ra, tap, thuatNgu, tomTat, TAI } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-12-3-take-home', chuong: 12, so: '12.3',
  en: 'The take-home task with messy data', vi: 'Bài làm ở nhà với dữ liệu bẩn',
  moTa: 'A steel owner says the night shift steals. Two weighing lists, four hours. Find the trap, build something small, and write a README that he can read.|||Chủ xưởng thép bảo ca đêm lấy trộm. Hai sổ cân, bốn giờ. Tìm ra cái bẫy, dựng một thứ nhỏ, và viết README mà anh ấy đọc được.',
  L: (t, en) => `
<p class="lead">${t(
    'Friday, 17:10, an email: "Here is our small task. Four hours, please send it by Monday." Attached are two files and three sentences from a customer. One of the three sentences is wrong. Nobody tells you that.',
    'Thứ Sáu, 17:10, có email: "Đây là bài nhỏ của bên mình. Bốn giờ, bạn gửi trước thứ Hai nhé." Kèm hai tệp và ba câu của khách. Một trong ba câu đó sai. Không ai nói cho bạn biết.')}</p>
${cl('info', `<p>${t(`Scope, one command to start, tests, running a stranger’s code safely: ${cs('interview-prep', 'pv-7-4-take-home', 'take-home projects')} in the interview course. Here only what is special for FDEs: data that lies, and a reader who does not program.`, `Phạm vi, chạy bằng một lệnh, viết test, chạy mã của người lạ cho an toàn: ${cs('interview-prep', 'pv-7-4-take-home', 'dự án làm ở nhà')} của khoá phỏng vấn. Ở đây chỉ phần riêng của FDE: dữ liệu biết nói dối, và người đọc không biết lập trình.`)}</p>`)}

<h3>${t('The task', 'Đề bài')}</h3>
${chu(t(`Customer: Dai Phong, a steel cutting workshop, sixty people, two shifts. (invented)
Phong, the owner, writes:

  "We weigh the steel after cutting and once more in the warehouse. The warehouse is
   always short. The night shift takes steel. Build me something that tells me at once
   when they do it."

can-cat.csv   tickets at the cutting table: lot, time, shift, scale, person, kg
can-kho.csv   tickets in the warehouse: lot, time, person, kg

Send back: something small that runs with one command · a README that Phong can read ·
a few lines on what you left out, and what you used AI for.`, `Khách: xưởng cắt thép Đại Phong, sáu mươi người, hai ca. (đặt ra)
Anh Phong, chủ xưởng, viết:

  "Thép cắt xong thì cân, vào kho lại cân lần nữa. Kho lúc nào cũng thiếu so với bàn cắt.
   Ca đêm lấy thép. Làm giúp anh cái gì đó báo ngay khi ca đêm lấy."

can-cat.csv   phiếu cân ở bàn cắt: lô, giờ, ca, cân, người, kg
can-kho.csv   phiếu cân ở kho: lô, giờ, người, kg

Gửi lại: một thứ nhỏ chạy bằng một lệnh · một README anh Phong đọc được ·
vài dòng: đã bỏ lại gì, và đã dùng AI vào việc gì.`))}
<p>${t(`Both files are in the <a href="${TAI}">customer folder</a>, in <code>bai-o-nha/</code>. <strong>Stop here and do it first.</strong> Four hours, with a clock. What follows is one solution, and it gives away the trap.`, `Hai tệp nằm trong <a href="${TAI}">bộ hồ sơ khách</a>, thư mục <code>bai-o-nha/</code>. <strong>Dừng ở đây và tự làm trước.</strong> Bốn giờ, có bấm giờ. Phần dưới là một lời giải, và nó nói ra cái bẫy.`)}</p>

<h3>${t('A broken scale and a brother', 'Cái cân hỏng và cậu em trai')}</h3>
<p>${t('Every morning your bathroom scale shows two kilos more than at the doctor’s. You could suspect your dinner. You could suspect your brother of putting stones into your pockets. Or you put a packet of rice on it that says 5 kg. Suspecting people is quick. Testing the scale takes a minute, and hurts nobody.', 'Sáng nào cái cân ở nhà cũng báo nhiều hơn ở phòng khám hai ký. Bạn có thể nghi bữa tối. Có thể nghi em trai nhét đá vào túi mình. Hoặc bạn đặt lên đó một túi gạo ghi 5 kg. Nghi người thì nhanh. Thử cái cân mất một phút, và không làm ai đau.')}</p>

<h3>${t('First hour: does the number exist?', 'Giờ đầu: con số đó có thật không?')}</h3>
<p>${t('Not the alarm. First the claim: how much is missing? Add both columns, then look at what makes the sum wrong, one thing at a time, and write the effect of each down. Save as <code>thep.py</code> in the same folder:', 'Chưa làm cái báo động. Trước hết là lời khẳng định: thiếu bao nhiêu? Cộng hai cột, rồi tìm xem cái gì làm tổng đó sai, mỗi lần một thứ, và ghi lại mỗi thứ làm lệch bao nhiêu. Lưu thành <code>thep.py</code> trong cùng thư mục:')}</p>
${da('<code>thep.py</code>', py(CODE['thep.py']))}
${bash('python3 thep.py')}
${ra(OUT['12_thep'])}
${en ? '<p class="ghi-chu">Block 1, how much the warehouse is short: adding both columns {{t_tho}}% · tonnes turned into kg {{t_tan}}% ({{t_dong_tan}} lines) · tickets printed twice removed {{t_in}}% ({{t_dong_in}} lines) · lots that had not reached the warehouse removed {{t_kho}}% ({{t_lo_cho}} lots). Block 2: the same by shift (ngày = day, đêm = night) and by scale, with the number of lots. Block 3: how many kg one lot differs, the middle lot, light and heavy lots, scale A and scale B.</p>' : ''}
<p>${t('From {{t_tho}} to {{t_kho}} percent, and nobody has caught a thief yet. One person in the warehouse writes tonnes ("0,770"). The printer jams, and the ticket comes twice. The last lots of the last night were still on their way. Three ordinary mornings.', 'Từ {{t_tho}} xuống {{t_kho}} phần trăm, mà chưa bắt được tên trộm nào. Một người ở kho ghi bằng tấn ("0,770"). Máy in kẹt giấy, phiếu ra hai lần. Mấy lô cuối của đêm cuối còn đang trên đường. Toàn chuyện thường ngày.')}</p>

<h3>${t('Second hour: is it the night shift?', 'Giờ thứ hai: có phải ca đêm không?')}</h3>
<p>${t('Look only at the right column, "both scales": day {{t_ngay}} percent, night {{t_dem}}. More than three times as much! Here most applicants stop and build the alarm for the night shift. The owner would be delighted. And {{t_dem_lo}} lots seem to prove it.', 'Chỉ nhìn cột phải, "cả hai": ca ngày {{t_ngay}} phần trăm, ca đêm {{t_dem}}. Hơn gấp ba! Tới đây nhiều người dừng lại và dựng luôn cái báo động cho ca đêm. Ông chủ sẽ mừng lắm. Và có tới {{t_dem_lo}} lô trông như bằng chứng.')}</p>
<p>${t('Now the two columns to the left. On scale A nothing is missing, by day or by night. On scale B about two percent is missing, <strong>by day as well</strong>: {{t_ngay_b}} and {{t_dem_b}}. The night shift is not different. It only uses scale B more often: for {{t_dem_b_pct}} of 100 lots, the day shift for {{t_ngay_b_pct}}.', 'Giờ nhìn hai cột bên trái. Trên cân A không thiếu gì, cả ngày lẫn đêm. Trên cân B thiếu chừng hai phần trăm, <strong>ban ngày cũng thiếu</strong>: {{t_ngay_b}} và {{t_dem_b}}. Ca đêm chẳng khác gì. Họ chỉ dùng cân B nhiều hơn: {{t_dem_b_pct}} trên 100 lô, còn ca ngày {{t_ngay_b_pct}}.')}</p>
<p>${t('And the last block says what kind of fault it is. {{t_lech_b}} kg, for a light lot and for a heavy one. A thief does not take exactly {{t_lech_b}} kg from every lot, by day and by night. A scale that has not been set to zero does, for example because a pallet of {{t_lech_b}} kg is weighed along. (The pallet is a guess. Go and look.)', 'Và khối cuối cho biết hỏng kiểu gì. {{t_lech_b}} kg, lô nhẹ cũng vậy mà lô nặng cũng vậy. Không tên trộm nào lấy đúng {{t_lech_b}} kg ở mỗi lô, cả ngày lẫn đêm. Một cái cân chưa về số không thì có, ví dụ vì cân luôn cả tấm pallet nặng {{t_lech_b}} kg. (Tấm pallet là phỏng đoán. Phải tới tận nơi mà nhìn.)')}</p>
${cl('warn', `<p>${t('<strong>What these files do not show.</strong> They do not prove that nobody has ever taken anything. Steel that was never weighed is in neither file. They show: in these three weeks, for {{t_lo}} lots, the whole difference is explained by scale B. More you must not claim, less neither.', '<strong>Hai tệp này không cho thấy điều gì.</strong> Chúng không chứng minh là chưa từng có ai lấy gì. Thép chưa cân thì không nằm trong tệp nào cả. Chúng cho thấy: trong ba tuần này, với {{t_lo}} lô, toàn bộ phần lệch đến từ cân B. Không được nói quá điều đó, cũng đừng nói ít hơn.')}</p>`)}

<h3>${t('Third hour: the small thing that runs', 'Giờ thứ ba: thứ nhỏ mà chạy')}</h3>
<p>${t('He asked for an alarm against the night shift. You do not build it, and you say so. What you build is what he needs: one command that he can start every Friday, and that prints the table above. A Friday without scale B, because it is away for adjusting, prints 0 and a dash. If on some Friday scale B stands at zero and a shift is short all the same, <em>then</em> he has a reason to ask.', 'Anh ấy xin cái báo động ca đêm. Bạn không dựng, và nói rõ là không. Thứ bạn dựng là thứ anh cần: một lệnh, thứ Sáu nào cũng chạy được, in ra cái bảng ở trên. Tuần nào cân B đem đi chỉnh thì cột đó in 0 và dấu gạch. Nếu có thứ Sáu nào cân B đã về không mà một ca vẫn thiếu, <em>lúc đó</em> anh mới có lý do để hỏi.')}</p>

<h3>${t('Fourth hour: the README', 'Giờ thứ tư: README')}</h3>
${ma('markdown', t(`# Dai Phong: why the warehouse is short

**Please do not talk to the night shift yet.** The two lists show no
missing steel: most likely scale B shows {{t_lech_b}} kg too much, by day and by night. Ten
minutes on Monday will tell.

What to do on Monday:
1. Put nothing on scale B. What does it show?
2. Weigh one lot on A, then on B.
3. If B shows more: have it adjusted, or weigh the pallet alone and subtract it.

Why I think so: on scale A the warehouse is short by 0%. On scale B by about 2%, in both
shifts. The night shift uses scale B more often, so it looked guilty.

Every Friday: \`python3 thep.py\` in the folder with the two files. Each column of the
second table should be near 0.

I did not build the alarm. It would have rung for the wrong people.

Not known: why B shows more (a pallet?), and steel that nobody weighed.
Left out: a web page, automatic emails. Time: 4 hours.
AI: helped with a first version of the function that reads the numbers. I compared every
result with the two files by hand.`, `# Đại Phong: vì sao kho bị thiếu

**Anh khoan nói gì với ca đêm.** Theo hai sổ thì chưa thấy mất lô nào: nhiều khả
năng cân B báo thừa {{t_lech_b}} kg, cả ban ngày lẫn ban đêm. Mười phút thứ Hai sẽ cho biết chắc.

Thứ Hai anh làm giúp em:
1. Để trống cân B. Nó báo bao nhiêu?
2. Cân một lô trên cân A, rồi trên cân B.
3. Nếu B báo nhiều hơn: gọi người chỉnh, hoặc cân riêng tấm pallet rồi trừ ra.

Vì sao em nghĩ vậy: lô nào cân bằng cân A thì kho thiếu 0%. Cân bằng cân B thì thiếu chừng
2%, ca nào cũng vậy. Ca đêm dùng cân B nhiều hơn, nên trông như có lỗi.

Thứ Sáu hằng tuần: chạy \`python3 thep.py\` trong thư mục có hai tệp. Cột nào ở bảng thứ
hai cũng phải gần 0.

Em không làm cái báo động. Nó sẽ réo nhầm người.

Chưa biết: vì sao B báo thừa (có phải tấm pallet không?), và phần thép không ai cân.
Bỏ lại: trang web, email tự động. Thời gian: 4 giờ.
AI: viết giúp bản đầu của hàm đọc số. Em đã dò lại kết quả với hai tệp gốc bằng tay.`))}
<p>${t('Read the first line again. It is not about the program. It protects people who have done nothing, and it protects Phong from an accusation that he could never have taken back. Whoever reads this README at the company knows how you will behave at their customer.', 'Đọc lại dòng đầu. Nó không nói về chương trình. Nó che cho những người không làm gì sai, và che cho anh Phong khỏi một lời buộc tội không bao giờ rút lại được. Người ở công ty đọc README này sẽ biết bạn cư xử ra sao ở chỗ khách của họ.')}</p>

<h3>${t('The talk about it', 'Buổi nói chuyện về bài')}</h3>
<p>${t('Half an hour to an hour, and more important than the code. They will change something and watch you.', 'Nửa tiếng tới một tiếng, và quan trọng hơn cả mã. Họ sẽ đổi một thứ và nhìn bạn xoay xở.')}</p>
${bang([t('They ask', 'Họ hỏi'), t('A good answer', 'Câu trả lời tốt')], [
    [t('"I am Phong. You mean I have insulted my people for nothing?"', '"Anh là Phong đây. Ý em là anh trách oan người của anh à?"'), t('"You saw a real difference, and it was in the files. Only the reason was another one. Test the scale on Monday, then you have something to tell them."', '"Anh thấy đúng là có lệch, trong sổ có thật. Chỉ là lý do khác. Thứ Hai anh thử cái cân, rồi anh sẽ có chuyện để nói với anh em."')],
    [t('"How sure are you?"', '"Em chắc bao nhiêu?"'), t('"That scale B is the difference: very sure, {{t_lo}} lots. That it is the pallet: not at all, I have not been there."', '"Chắc là do cân B: rất chắc, {{t_lo}} lô. Chắc là do tấm pallet: chưa, em chưa tới đó."')],
    [t('"And with ten times as many files?"', '"Nhiều gấp mười lần tệp thì sao?"'), t('"The same program is enough. What breaks first is the format: somebody will write \'tons\' in a third way."', '"Vẫn chương trình này là đủ. Thứ hỏng trước là cách ghi: sẽ có người ghi tấn theo kiểu thứ ba."')],
    [t('"Which part did the AI write?"', '"Phần nào AI viết?"'), t('The true one, and how you checked it', 'Trả lời đúng sự thật, và bạn đã kiểm lại bằng cách nào')],
  ])}

<h3>${t('Scale for yourself (10 points, pass at 7)', 'Thang tự chấm (10 điểm, đạt từ 7)')}</h3>
${bang([t('Criterion', 'Tiêu chí'), t('Points', 'Điểm')], [
    [t('Runs in an empty folder with the one command from the README', 'Chạy được trong một thư mục trống, bằng đúng một lệnh trong README'), '2'],
    [t('Found tonnes, double tickets and lots on their way, with the effect of each', 'Tìm ra dòng ghi tấn, phiếu in hai lần, lô còn trên đường, và mỗi thứ làm lệch bao nhiêu'), '2'],
    [t('Divided by shift <em>and</em> by scale before saying anything about people', 'Chia theo ca <em>và</em> theo cân trước khi nói gì về con người'), '2'],
    [t('The first line of the README is something the owner can do', 'Dòng đầu của README là một việc ông chủ làm được'), '1'],
    [t('Says plainly what was asked for and not built, and why', 'Nói thẳng điều khách xin mà mình không làm, và vì sao'), '1'],
    [t('A section "not known"', 'Có mục "chưa biết"'), '1'],
    [t('Time and AI stated honestly', 'Ghi thật thời gian và phần dùng AI'), '1'],
  ])}
${bay(t('Trap — twelve hours instead of four.', 'Bẫy — bốn giờ mà làm mười hai giờ.'), t(
    'You add a web page, a login and a chart, and write "4 hours". In the talk they ask for a small change, and it takes you twenty minutes to find the place. If you took six, write six. If it is a week of real work for a real customer of theirs, unpaid: ask whom it is for. You may decline.',
    'Bạn thêm trang web, thêm đăng nhập, thêm biểu đồ, rồi ghi "4 giờ". Tới buổi nói chuyện, họ xin sửa một chỗ nhỏ, và bạn mất hai mươi phút mới tìm ra chỗ đó. Làm sáu giờ thì ghi sáu. Còn nếu đề là cả tuần việc thật cho một khách thật của họ, không trả tiền: hãy hỏi làm cho ai. Bạn được phép từ chối.'))}
${cauAnh([
    ['The number is real. The reason is different.', 'Con số là thật, nhưng lý do thì khác.', 'The customer has blamed somebody', 'Khi khách đã đổ lỗi cho ai đó'],
    ['I did not build the alarm. It would have rung for the wrong people.', 'Em không làm cái báo động. Nó sẽ réo nhầm người.', 'Explaining what you left out', 'Khi giải thích điều mình không làm'],
    ['I am sure about the scale. I am not sure about the pallet.', 'Em chắc về cái cân. Em chưa chắc về tấm pallet.', '"How sure are you?"', '"Em chắc bao nhiêu?"'],
  ], en)}
${tap(en, t('hide a trap for somebody else', 'giấu một cái bẫy cho người khác'), 45, `<p>${t('Take 60 lines about anything: visitors of a café, bus delays, marks of two classes. One group must look guilty in the total and innocent as soon as you divide by a second column. Give it to a friend, with the sentence "Group B is worse, find out why".', 'Lấy 60 dòng về bất cứ chuyện gì: khách quán cà phê, xe buýt trễ, điểm của hai lớp. Nhìn tổng thì một nhóm phải trông như có lỗi, mà chia thêm theo cột thứ hai thì hết lỗi. Đưa cho bạn bè, kèm câu "Nhóm B tệ hơn, tìm xem vì sao".')}</p>`,
    t('you can explain in one sentence why the total deceives.', 'bạn giải thích được trong một câu vì sao con số tổng đánh lừa.'),
    `<p>${t('Two classes, one test in two versions. Version 2 is harder. Class B got version 2 for 24 of 30 pupils, class A for 6 of 30. Within each version both classes are equal, in the total class B is worse. One sentence: "Class B did not learn less, it got the harder paper more often."', 'Hai lớp, một bài kiểm tra có hai đề. Đề 2 khó hơn. Lớp B có 24 trên 30 bạn làm đề 2, lớp A có 6 trên 30. Trong từng đề thì hai lớp ngang nhau, cộng lại thì lớp B tệ hơn. Một câu: "Lớp B không học kém hơn, lớp B chỉ gặp đề khó nhiều hơn."')}</p>`)}
${thuatNgu([
    [t('Confounder', 'Confounder (yếu tố gây nhiễu)'), t('A second cause that hides behind the first, here the scale behind the shift', 'Nguyên nhân thứ hai nấp sau nguyên nhân thứ nhất, ở đây là cái cân nấp sau ca làm')],
    [t('Tare', 'Tare (trừ bì)'), t('Weight of the pallet or box, which has to be subtracted', 'Trọng lượng của pallet hay thùng, phải trừ ra')],
    ['README', t('The page that is read before everything else', 'Trang được đọc trước mọi thứ khác')],
  ], en)}
${tomTat([
    t('Check the claim before you build the thing.', 'Kiểm lời khẳng định trước khi dựng thứ được xin.'),
    t('Before you blame a group, divide by one more column.', 'Trước khi đổ lỗi cho một nhóm, hãy chia thêm một cột nữa.'),
    t('First line of the README: what the customer does on Monday.', 'Dòng đầu README: thứ Hai khách làm gì.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-12-4-dong-vai-khach', t('12.4 the interviewer plays the customer', '12.4 người phỏng vấn đóng vai khách'))}.</p>`,
});
